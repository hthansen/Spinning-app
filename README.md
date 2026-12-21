# Spinning app (prototyp)

Cykelsimulator för inomhuscykel: träningspass och lopp mot datorstyrda ryttare på Alpe d'Huez och Passo dello Stelvio i 3D.

Öppna sidan via GitHub Pages. För Bluetooth (puls, watt, kadens) på iPhone: använd webbläsaren Bluefy.

Data: satellitbilder Copernicus Sentinel-2 (ESA), höjddata Mapzen Terrain Tiles (AWS Open Data).

Historik: varje pass sparas i webbläsarens localStorage (`spin-log`, tempolopp i `spin-tt-*`, demotider i `spin-ttdemo-*`). Säkerhetskopia tas och läses in under Min utveckling. Demo och framspolade pass räknas inte in i utvecklingen.

Lopp: startfält, dagsform och attacker lottas varje gång (`TYPES`, `makeField`, `runStage` i app.js). Banan kortas eller körs i flera varv efter vald tid (`courseFor`); resultat och rekord sparas per banlängd (`e.cut`, `spin-tt-adh@6500`).

Livelopp: flera telefoner i samma lopp via Firebase Realtime Database. `live.js` sköter rummet (adressen står i `LIVE_DB`, tom adress döljer funktionen), spelreglerna ligger under "livelopp" i app.js. Databasens regler finns i `firebase-rules.json` och klistras in under Rules i Firebase. En telefon i taget styr de datorstyrda ryttarna; tappar den nätet tar nästa över.

Underlag: varje rutt är landsväg, MTB (`surf:'gravel'`) eller trail (`surf:'trail'`), se `RTYPES`. Leran i terrängen ritas av `mudMaterial`, `buildPuddles` och `mudSpray`.
