# FlightPath

**Visualização educacional de rotas aéreas com mapas interativos e dados de aeroportos.**

FlightPath Pro é um projeto independente que combina desenvolvimento web, geolocalização e interesse por aviação. Permite explorar aeroportos e visualizar ligações entre origem e destino, com estimativas de distância e duração.

> Ferramenta educacional. A rota exibida é uma representação geográfica, não um plano de voo operacional. Distâncias, tempos estimados e condições meteorológicas não substituem dados e ferramentas aeronáuticas oficiais.

## Demonstração visual

<img width="1898" height="947" alt="Captura da interface do FlightPath" src="https://github.com/user-attachments/assets/5f9ef2af-4cf1-452e-9a6f-7884ada64342" />

<img width="1893" height="946" alt="Outra visualização da interface do FlightPath" src="https://github.com/user-attachments/assets/9f69e0d0-7224-4f58-90c7-9fced7c1d36f" />

## Funcionalidades

- Busca de aeroportos por código ICAO, IATA ou nome.
- Mapa interativo com origem, destino, marcadores e enquadramento da rota.
- Distância geográfica calculada pela fórmula de Haversine.
- Estimativa de duração com base em uma velocidade média.
- Integração com OpenWeather para informações meteorológicas nos aeroportos.
- Consulta a uma base global de aeroportos e coordenadas.

## Tecnologias

| Área | Tecnologias |
| --- | --- |
| Interface | HTML, CSS e JavaScript |
| Mapas | Leaflet e OpenStreetMap |
| Dados | OurAirports e JSON |
| Integração | OpenWeather API |
| Cálculos | Geolocalização e fórmula de Haversine |

## Aprendizados

- Consumo de APIs e tratamento de dados externos.
- Manipulação de mapas e coordenadas geográficas.
- Organização da lógica de interface e cálculos.
- Pesquisa e exploração de bases aeronáuticas.

## Próximos passos

Ideias para futuras versões, ainda não apresentadas como funcionalidades prontas:

- Filtros por região, melhorias na busca e autocomplete.
- Visualização de waypoints e aerovias, dependente de fontes adequadas.
- Exploração de dados de tráfego aéreo e clima ao longo de trajetos.

## Fontes e atribuições

- [OurAirports](https://ourairports.com/data/) — dados de aeroportos.
- [OpenStreetMap](https://www.openstreetmap.org/copyright) — dados cartográficos.
- [Leaflet](https://leafletjs.com/) — biblioteca de mapas.
- [OpenWeather](https://openweathermap.org/) — informações meteorológicas.

## Sobre

Projeto desenvolvido por Henrique Oliveira Silva para aprendizado e exploração da interseção entre tecnologia e aviação, sem vínculo oficial com companhias aéreas, órgãos aeronáuticos ou plataformas de navegação.

**Status:** projeto em desenvolvimento.
