# Spinning app (prototyp)

Cykelsimulator för inomhuscykel: träningspass och lopp mot datorstyrda ryttare på Alpe d'Huez och Passo dello Stelvio i 3D.

Öppna sidan via GitHub Pages. För Bluetooth (puls, watt, kadens) på iPhone: använd webbläsaren Bluefy.

Data: satellitbilder Copernicus Sentinel-2 (ESA), höjddata Mapzen Terrain Tiles (AWS Open Data).

Historik: varje pass sparas i webbläsarens localStorage (`spin-log`, tempolopp i `spin-tt-*`, demotider i `spin-ttdemo-*`). Säkerhetskopia tas och läses in under Min utveckling. Demo och framspolade pass räknas inte in i utvecklingen.
