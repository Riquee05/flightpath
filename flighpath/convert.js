const fs = require("fs");
const { parse } = require("csv-parse/sync");

const csv = fs.readFileSync("airports.csv", "utf8");

const records = parse(csv, {
    columns: true,
    skip_empty_lines: true
});

const airports = records
    .filter(a =>
        a.ident &&
        a.latitude_deg &&
        a.longitude_deg &&
        a.iso_country
    )
    .map(a => ({
        icao: a.ident,
        name: a.name,
        country: a.iso_country,
        lat: parseFloat(a.latitude_deg),
        lon: parseFloat(a.longitude_deg)
    }));

fs.writeFileSync("airports.json", JSON.stringify(airports, null, 2));

console.log("✔ airports.json gerado com sucesso:", airports.length);