import test from "node:test";
import assert from "node:assert/strict";
import { distanceKm, findAirports, flightTime, getWeather } from "./flight-utils.mjs";

const a = { icao: "SBSP", iata: "CGH", name: "Congonhas", lat: -23.6261, lon: -46.6564 };
const b = { icao: "SBBR", iata: "BSB", name: "Brasília", lat: -15.8711, lon: -47.9186 };

test("busca códigos sem depender de maiúsculas", () => {
    assert.deepEqual(findAirports([a,b], " sbsp "), [a]);
    assert.deepEqual(findAirports([a,b], "cgh"), [a]);
});

test("busca nome sem acentos e não inventa códigos", () => {
    assert.deepEqual(findAirports([a,b], "brasilia"), [b]);
    assert.deepEqual(findAirports([a,b], "inexistente"), []);
});

test("não seleciona silenciosamente um nome ambíguo", () => {
    const another = { ...a, icao:"TEST", iata:null, name:"Congonhas auxiliar" };
    assert.equal(findAirports([a,another],"congon").length,2);
});

test("descarta coordenadas inválidas", () => {
    assert.deepEqual(findAirports([{...a,lat:null}], "SBSP"), []);
    assert.throws(() => distanceKm(a, {...b,lon:181}));
});

test("Haversine aproxima distância SP-Brasília e mantém simetria", () => {
    const km = distanceKm(a,b);
    assert.ok(km > 850 && km < 900);
    assert.ok(Math.abs(km-distanceKm(b,a)) < 0.00001);
    assert.equal(distanceKm(a,a),0);
});

test("distâncias no antimeridiano e antipodais são finitas", () => {
    assert.ok(distanceKm({lat:0,lon:179},{lat:0,lon:-179}) < 230);
    assert.ok(Number.isFinite(distanceKm({lat:0,lon:0},{lat:0,lon:180})));
});

test("estimativa arredonda minutos sem apresentar 60min", () => {
    assert.equal(flightTime(850),"1h 0min");
    assert.equal(flightTime(849),"1h 0min");
    assert.throws(() => flightTime(-1));
});

test("meteorologia converte resposta e não exige credenciais", async () => {
    const result = await getWeather(a, async url => {
        const parsed = new URL(url);
        assert.equal(parsed.hostname,"api.open-meteo.com");
        assert.equal(parsed.searchParams.get("latitude"),String(a.lat));
        assert.equal(parsed.searchParams.has("apikey"),false);
        return {ok:true,json:async()=>({current:{temperature_2m:24.5,weather_code:2}})};
    });
    assert.deepEqual(result,{temp:24.5,desc:"Parcialmente nublado"});
});

test("erro HTTP e falha de rede não interrompem rota", async () => {
    assert.equal((await getWeather(a,async()=>({ok:false}))).temp,null);
    assert.equal((await getWeather(a,async()=>{throw Error("offline")})).temp,null);
});

test("resposta ausente não inventa temperatura", async () => {
    assert.equal((await getWeather(a,async()=>({ok:true,json:async()=>({})}))).temp,null);
});
