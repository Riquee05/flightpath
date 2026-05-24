document.addEventListener("DOMContentLoaded", async () => {

    // ========================
    // MAPA
    // ========================
    const map = L.map('map').setView([-14.2350, -51.9253], 4);

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    // ========================
    // ELEMENTOS
    // ========================
    const fromInput = document.getElementById("fromAirport");
    const toInput = document.getElementById("toAirport");
    const btn = document.getElementById("searchBtn");
    const infoBox = document.getElementById("infoBox");

    // ========================
    // AIRPORTS
    // ========================
    let airports = [];

    try {
        const res = await fetch("airports.json");
        airports = await res.json();
        console.log("✔ Airports carregados:", airports.length);
    } catch (e) {
        console.error("Erro airports.json", e);
        return;
    }

    let routeLine = null;
    let markerA, markerB;

    // ========================
    // FIND AIRPORT
    // ========================
    function find(code) {
        code = code.toUpperCase();

        return airports.find(a =>
            (a.icao && a.icao === code) ||
            (a.iata && a.iata === code)
        );
    }

    // ========================
    // DISTÂNCIA
    // ========================
    function getDistance(a, b) {

        const R = 6371;

        const dLat = (b.lat - a.lat) * Math.PI / 180;
        const dLon = (b.lon - a.lon) * Math.PI / 180;

        const x =
            Math.sin(dLat / 2) ** 2 +
            Math.cos(a.lat * Math.PI / 180) *
            Math.cos(b.lat * Math.PI / 180) *
            Math.sin(dLon / 2) ** 2;

        return R * (2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x)));
    }

    // ========================
    // TEMPO DE VOO
    // ========================
    function getFlightTime(km) {
        const speed = 850;
        const h = km / speed;

        const hours = Math.floor(h);
        const mins = Math.round((h - hours) * 60);

        return `${hours}h ${mins}min`;
    }

    // ========================
    // CLIMA (CORRIGIDO + SEGURO)
    // ========================
    async function getWeather(lat, lon) {

        const apiKey = "767fbbd6abf1f7c9cc0779f9013f96ae";

        const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric&lang=pt_br`;

        try {
            const res = await fetch(url);

            // 🔴 trata erro 401 / 404
            if (!res.ok) {
                console.error("Erro OpenWeather:", res.status);
                return {
                    temp: "--",
                    desc: "clima indisponível"
                };
            }

            const data = await res.json();

            return {
                temp: data?.main?.temp ?? "--",
                desc: data?.weather?.[0]?.description ?? "indisponível"
            };

        } catch (err) {
            console.error("Erro clima:", err);
            return {
                temp: "--",
                desc: "erro de conexão"
            };
        }
    }

    // ========================
    // CLICK SEARCH
    // ========================
    btn.addEventListener("click", async () => {

        const a1 = find(fromInput.value.trim());
        const a2 = find(toInput.value.trim());

        if (!a1 || !a2) {
            alert("Aeroporto não encontrado");
            return;
        }

        // remove rota antiga
        if (routeLine) map.removeLayer(routeLine);
        if (markerA) map.removeLayer(markerA);
        if (markerB) map.removeLayer(markerB);

        // cálculo
        const dist = getDistance(a1, a2);
        const time = getFlightTime(dist);

        // clima (AGORA FUNCIONA SEM QUEBRAR)
        const weatherA = await getWeather(a1.lat, a1.lon);
        const weatherB = await getWeather(a2.lat, a2.lon);

        // rota
        routeLine = L.polyline(
            [[a1.lat, a1.lon], [a2.lat, a2.lon]],
            { color: "#00C2FF", weight: 4 }
        ).addTo(map);

        map.fitBounds(routeLine.getBounds());

        // ORIGEM
        markerA = L.marker([a1.lat, a1.lon])
            .addTo(map)
            .bindPopup(`
                ✈️ ORIGEM<br>
                <b>${a1.name}</b><br><br>
                🌡️ ${weatherA.temp}°C<br>
                ☁️ ${weatherA.desc}
            `);

        // DESTINO
        markerB = L.marker([a2.lat, a2.lon])
            .addTo(map)
            .bindPopup(`
                ✈️ DESTINO<br>
                <b>${a2.name}</b><br><br>
                📏 ${dist.toFixed(0)} km<br>
                ⏱️ ${time}<br><br>
                🌡️ ${weatherB.temp}°C<br>
                ☁️ ${weatherB.desc}
            `)
            .openPopup();

        // PAINEL
        infoBox.innerHTML = `
            <h3>🧭 Rota Ativa</h3>
            <p><b>Origem:</b> ${a1.name}</p>
            <p><b>Destino:</b> ${a2.name}</p>
            <p><b>Distância:</b> ${dist.toFixed(0)} km</p>
            <p><b>Tempo:</b> ${time}</p>
        `;
    });

});