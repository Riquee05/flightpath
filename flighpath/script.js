import { distanceKm, findAirports, flightTime, getWeather } from "./flight-utils.mjs";

document.addEventListener("DOMContentLoaded", async () => {
    const fromInput = document.getElementById("fromAirport");
    const toInput = document.getElementById("toAirport");
    const form = document.getElementById("routeForm");
    const button = document.getElementById("searchBtn");
    const infoBox = document.getElementById("infoBox");

    function show(title, messages = []) {
        const heading = document.createElement("h3");
        heading.textContent = title;
        infoBox.replaceChildren(heading);
        for (const message of messages) {
            const p = document.createElement("p");
            p.textContent = message;
            infoBox.append(p);
        }
    }

    if (!globalThis.L) {
        show("Mapa indisponível", ["Verifique a conexão e recarregue a página."]);
        return;
    }
    const map = L.map("map").setView([-14.2350, -51.9253], 4);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    let airports;
    try {
        const res = await fetch("airports.json");
        if (!res.ok) throw new Error("Base indisponível");
        airports = await res.json();
        if (!Array.isArray(airports)) throw new Error("Base inválida");
    } catch {
        show("Base de aeroportos indisponível", ["Recarregue a página e verifique o servidor local."]);
        return;
    }
    button.disabled = false;
    show("Explore uma rota", ["Informe o identificador do aeroporto ou seu nome."]);

    let routeLayer, originMarker, destinationMarker;
    const displayName = a => `${a.name} (${a.icao ?? a.iata ?? "sem código"})`;
    function resolve(input) {
        const matches = findAirports(airports, input.value);
        if (matches.length === 1) return matches[0];
        if (!matches.length) throw new Error(`Aeroporto não encontrado: ${input.value.trim()}`);
        throw new Error(`Busca ambígua. Escolha um identificador: ${matches.map(displayName).join("; ")}`);
    }

    const textWeather = weather => weather.temp === null
        ? weather.desc
        : `${weather.temp.toFixed(1)} °C · ${weather.desc}`;

    function popup(label, airport, lines = []) {
        const div = document.createElement("div");
        const title = document.createElement("strong");
        title.textContent = `${label}: ${displayName(airport)}`;
        div.append(title);
        for (const line of lines) {
            const p = document.createElement("p");
            p.textContent = line;
            div.append(p);
        }
        return div;
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();
        if (button.disabled) return;
        let origin, destination;
        try {
            origin = resolve(fromInput);
            destination = resolve(toInput);
            if (origin === destination) throw new Error("Escolha aeroportos diferentes.");
        } catch (error) {
            show("Verifique a busca", [error.message]);
            return;
        }
        button.disabled = true;
        button.textContent = "Consultando meteorologia…";
        try {
            for (const layer of [routeLayer, originMarker, destinationMarker]) {
                if (layer) map.removeLayer(layer);
            }
            const km = distanceKm(origin, destination);
            const time = flightTime(km);
            // Mantém o segmento curto quando a longitude atravessa o antimeridiano.
            const delta = ((destination.lon - origin.lon + 540) % 360) - 180;
            const endpoint = origin.lon + delta;
            routeLayer = L.polyline(
                [[origin.lat, origin.lon], [destination.lat, endpoint]],
                { color: "#00C2FF", weight: 4 },
            ).addTo(map);
            map.fitBounds(routeLayer.getBounds(), { padding: [24, 24], maxZoom: 12 });
            originMarker = L.marker([origin.lat, origin.lon]).addTo(map);
            destinationMarker = L.marker([destination.lat, endpoint]).addTo(map);

            const summary = [
                `Origem: ${displayName(origin)}`,
                `Destino: ${displayName(destination)}`,
                `Distância geográfica: ${km.toFixed(0)} km`,
                `Duração estimada a 850 km/h: ${time}`,
            ];
            show("Rota ilustrativa", [...summary, "Consultando meteorologia…"]);
            originMarker.bindPopup(popup("Origem", origin, ["Consultando meteorologia…"]));
            destinationMarker.bindPopup(popup("Destino", destination, ["Consultando meteorologia…"]));

            const [weatherOrigin, weatherDestination] = await Promise.all([
                getWeather(origin), getWeather(destination),
            ]);
            originMarker.setPopupContent(popup("Origem", origin, [textWeather(weatherOrigin)]));
            destinationMarker.setPopupContent(popup("Destino", destination, [
                `${km.toFixed(0)} km · ${time}`, textWeather(weatherDestination),
            ])).openPopup();
            show("Rota ilustrativa", [
                ...summary, `Meteorologia na origem: ${textWeather(weatherOrigin)}`,
                `Meteorologia no destino: ${textWeather(weatherDestination)}`,
            ]);
        } catch {
            show("Não foi possível concluir a visualização", ["Tente novamente."]);
        } finally {
            button.disabled = false;
            button.textContent = "Gerar rota";
        }
    });
});
