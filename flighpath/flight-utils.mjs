// Funções puras e integração meteorológica de uso educacional.
export function normalize(value) {
    return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().toUpperCase();
}

export function validAirport(airport) {
    return airport && airport.lat !== null && airport.lon !== null &&
        Number.isFinite(airport.lat) && Number.isFinite(airport.lon) &&
        Math.abs(airport.lat) <= 90 && Math.abs(airport.lon) <= 180;
}

export function findAirports(airports, query) {
    const term = normalize(query);
    if (!term) return [];
    const valid = airports.filter(validAirport);
    const byCode = valid.filter(a => normalize(a.icao) === term || normalize(a.iata) === term);
    if (byCode.length) return byCode;
    const exact = valid.filter(a => normalize(a.name) === term);
    if (exact.length) return exact;
    return valid.filter(a => normalize(a.name).includes(term)).slice(0, 8);
}

export function distanceKm(a, b) {
    if (!validAirport(a) || !validAirport(b)) throw new Error("Coordenadas inválidas");
    const rad = n => n * Math.PI / 180;
    const dLat = rad(b.lat - a.lat);
    const dLon = rad(b.lon - a.lon);
    const h = Math.sin(dLat / 2) ** 2 +
        Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLon / 2) ** 2;
    const clamped = Math.min(1, Math.max(0, h));
    return 6371 * 2 * Math.atan2(Math.sqrt(clamped), Math.sqrt(1 - clamped));
}

export function flightTime(km, speed = 850) {
    if (!Number.isFinite(km) || km < 0 || !Number.isFinite(speed) || speed <= 0) {
        throw new Error("Distância ou velocidade inválida");
    }
    const minutes = Math.round(km / speed * 60);
    return `${Math.floor(minutes / 60)}h ${minutes % 60}min`;
}

const conditions = new Map([
    [0, "Céu limpo"], [1, "Predomínio de sol"], [2, "Parcialmente nublado"],
    [3, "Nublado"], [45, "Nevoeiro"], [48, "Nevoeiro com geada"],
    [51, "Garoa leve"], [53, "Garoa"], [55, "Garoa intensa"],
    [56, "Garoa congelante leve"], [57, "Garoa congelante intensa"],
    [61, "Chuva leve"], [63, "Chuva"], [65, "Chuva forte"],
    [66, "Chuva congelante leve"], [67, "Chuva congelante forte"],
    [71, "Neve leve"], [73, "Neve"], [75, "Neve forte"], [77, "Grãos de neve"],
    [80, "Pancadas leves"], [81, "Pancadas de chuva"], [82, "Pancadas fortes"],
    [85, "Pancadas de neve leves"], [86, "Pancadas de neve fortes"],
    [95, "Trovoadas"], [96, "Trovoadas com granizo"], [99, "Trovoadas com granizo forte"],
]);

export async function getWeather(airport, fetcher = globalThis.fetch, timeoutMs = 8000) {
    const unavailable = { temp: null, desc: "Meteorologia indisponível" };
    if (!validAirport(airport)) return unavailable;
    const params = new URLSearchParams({
        latitude: String(airport.lat), longitude: String(airport.lon),
        current: "temperature_2m,weather_code", temperature_unit: "celsius",
    });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
        const res = await fetcher(`https://api.open-meteo.com/v1/forecast?${params}`, {
            signal: controller.signal,
        });
        if (!res.ok) return unavailable;
        const { current } = await res.json();
        if (!current || !Number.isFinite(current.temperature_2m)) return unavailable;
        return {
            temp: current.temperature_2m,
            desc: conditions.get(current.weather_code) ?? "Condição não informada",
        };
    } catch {
        return unavailable;
    } finally {
        clearTimeout(timer);
    }
}
