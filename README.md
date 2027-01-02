# Pullaway

Cykelsimulator för inomhuscykel: träningspass och lopp mot datorstyrda ryttare på Alpe d'Huez och Passo dello Stelvio i 3D.

Öppna sidan via GitHub Pages. För Bluetooth (puls, watt, kadens) på iPhone: använd webbläsaren Bluefy.

Data: satellitbilder Copernicus Sentinel-2 (ESA), höjddata Mapzen Terrain Tiles (AWS Open Data).

Historik: varje pass sparas i webbläsarens localStorage (`spin-log`, tempolopp i `spin-tt-*`, demotider i `spin-ttdemo-*`). Säkerhetskopia tas och läses in under Min utveckling. Demo och framspolade pass räknas inte in i utvecklingen.

Omladdning mitt i passet (`resume.js`): dra ned för att uppdatera spärras medan man cyklar. Passet sparas dessutom var femte sekund, och när sidan lämnas, i `spin-live`. Startsidan frågar då om man vill fortsätta, inom sex timmar (`renderResume`, `resumeRide`, `restoreLive` i app.js). Hela `R` sparas utom det som står i `SKIP`. Värden som ett lopp håller utanför `R` måste läggas i `R.live` för att följa med. Ändras `R` så att gamla sparade pass inte passar: höj `LIVEV`.

Startsidan har tre flikar längst ned (`data-tab`): Cykla, Utveckling och Inställningar. Under Cykla väljer man Träna eller Tävla högst upp (`#modes`). Startknappen ligger fast ovanför flikarna (`#startbar`) och visar vad som är valt. Varje sak finns på ett ställe. Landsvägsrutterna delas in i platt, kuperat och berg (`KINDS`, efter `kindOf`), och ritas som rader med `routeRow`. I Träna visas de tre bästa (`TOPN`), resten bakom `rmore`. Inställningarna är hopfällda (`details.fold`); datakällan är öppen från start när puls eller Bluetooth är vald.

Lopp: startfält, dagsform och attacker lottas varje gång (`TYPES`, `makeField`, `runStage` i app.js). Banan kortas eller körs i flera varv efter vald tid (`courseFor`); resultat och rekord sparas per banlängd (`e.cut`, `spin-tt-adh@6500`).

Stadsrutter (Stockholm, Köpenhamn, Oslo, Sydney): slingor på riktiga gator. `city.js` ritar kvarter, vatten, broar, träd och landmärken från `data/<stad>-city.json`. Skripten som bygger datan ligger i `tools/stad/` (kör `get.py`, `route.py`, `build_city.py <stad> <datamapp>`). Kartdata © OpenStreetMap-bidragsgivare (ODbL) och Overture Maps Foundation.

Köpenhamn har dessutom riktiga gator: `tools/stad/gata.py kobenhavn <datamapp>` (körs efter `build_city.py`) räknar ut körbana, cykelbana, trottoar, torg, kajer, broar och möbler ur samma kartdata och skriver `data/kobenhavn-gata.bin` och `.json`. `kbh.js` ritar dem, tillsammans med lyktor, parkerade cyklar och bilar, cyklister och några landmärken. Används bara med den nya grafiken. Finns `<stad>-route.json` redan i datamappen behåller `build_city.py` rutten, så att gamla tider fortfarande går att jämföra.

Landsväg, MTB eller cross: `S.bike` väljs med tre knappar (`BIKES`, `data-bk`) ovanför banorna och gäller både Träna och Tävla. `bikeOf` räknar ut vilken cykel en rutt är till för av underlaget, eller läser `bike` i `ROUTES`. Terrängfiltret (`KINDS`) visas bara för landsväg. Crossbanorna (`hammarby`, `namur`) är egna slingor på riktig terräng, inte arrangörernas banor, och ritas med `surf:'gravel'`. De byggs av `tools/cross/build.py`, där punkterna ligger i `C`.

Kuperade landsvägsrutter (`valkenburg`, `flandern`, `ardennerna`) byggs av `tools/vag/build.py` på riktiga vägar. Kullersten står som `kb` (`[[från, till]]` i meter) i `<bana>-route.json`, hämtad ur kartans vägytor, och ritas av `NAT.road` och på crossbanor av `NAT.sten`. Den syns men ändrar inte rullmotståndet. `sn` är gatunamn och `lm` kort som visas vid backarna; på banor under 4 km visas korten bara första varvet.

Underlag: varje rutt är landsväg, MTB (`surf:'gravel'`) eller trail (`surf:'trail'`), se `RTYPES`. Leran i terrängen ritas av `mudMaterial`, `buildPuddles` och `mudSpray`.

MTB vid Hellasgården (`hellas`): riktiga stigar med namn, ritas som stig men räknas som MTB (`type:'gravel'`). Stignamnen (`sn`) och korten (`lm`) ligger i `data/hellas-route.json`, sjöarna i `hellas-mask.png`. Byggs med `tools/skog/` (kör `get.py`, `route_mtb.py`, `build.py <underlag> <datamapp>`).

4×4: målet `x4` kör testet (4×4 min, 85–95 % av maxpuls, 3 min lugnt emellan) eller något av stegen dit, se `X4`. `x4Next` föreslår nästa steg efter puls och RPE. Passet sparas med `lvl`, `blk` (puls och watt per block), `rpe` och `mw` (watt avläst på cykeln).

Velodromen (`velodrome.js`): 250 m träbana där allt byggs i kod, inga kartdata. Banans form ges av `curv` och `at`, höjden i doseringen av `pt(s,u)`. Banloppen ligger i `EV` (scratch, temporace, utslagning, poänglopp, parlopp, keirin, förföljelse, förföljelsecup, omnium) med egen motor i `run`. Omniet sparas mellan loppen i `spin-omnium`, cupen i `spin-cup` och tider i förföljelsen per distans i `spin-tt-velodrom@1000` till `@4000`. Varvning: `r.lg` är antal varv före (+) eller efter (−) klungan.

Parlopp (`madison`): åtta par, `r.mt` är partnern och `r.rest` är satt på den som vilar. Den vilande rullar högst upp tills partnern har kört ett varv och når fram (`rest`), och i `swap` tar hen över plats, varv och poäng. Allt som räknar lä, köer och ställning använder bara dem som tävlar (`on`).

Velodromens nya hall (`hall.js`) byggs när ny grafik är på, annars den gamla i `velodrome.js`. Trägolvet räknas ut i skuggaren och speglar en ritad bild av taklamporna (`lamps`, `REFL`). Publiken är riktiga modeller nära kameran och bilder på avstånd; bilderna fotograferas från modellerna när hallen byggs (`atlas`). Cyklister, människor och kvalitetsnivåer delas med `gfx.js` via `GFX.hall`.

Etapplopp: `TPROF` bestämmer vilka etapptyper som ingår (blandat, platt, kuperat, berg) och `tourPlan` lägger ut 2 till 21 etapper efter `S.tn`. Vilka rutter en etapptyp kan få styrs av `kindOf`: stadsrutter är platta, MTB och trail är terräng, övrig landsväg är berg. Sätt `kind:'flat'`, `'hill'`, `'mtb'` eller `'mtn'` i `ROUTES` om det inte stämmer. Nya rutter kommer med av sig själva.

Landsvägsrutter utan hus (Cauberg, Annecysjön) byggs med `python tools/vag/build.py <rutt> data` (kräver rasterio, pyarrow, shapely, pillow, numpy och requests).

Ny grafik (`gfx.js`, alla rutter): människor, träd, cyklister, ljus och väder. Ljuslägena ligger i `LIGHT`, kvalitetsnivåerna i `LV`. `S.gfx` är `auto`, `hi`, `lo` eller `off` (den gamla grafiken). Vatten, fönster och blöt väg speglar en liten kubkarta runt cyklisten som ritas om en sida i taget. Modellerna i `data/folk.*` och `data/trad.*` byggs av `tools/folk/build.mjs`. Licenser: `data/LICENSER-grafik.md`.

Mark och hus i samma läge: `mark.js` ritar väg, kantsten, trottoarer fram till husväggen, gatsten i Gamla stan och fasadernas fönsterdjup med sju fototexturer (`data/mark.webp`, `data/markh.webp`, byggda av `tools/mark/build.py`). Lister, markiser, balkonger och stuprör byggs i `city.js` för husen närmast vägen.

Berg, landsbygd och skog (`nat.js`): marken färgas av ruttens egen satellitbild men ritas med fototexturer (gräs, skogsbotten, grus, klippa, snö, åker, se `ground`). Nära vägen läggs ett finare nät med skärningar och slänter (`terrain`, `SURF`), och `grund(x,y)` ger markhöjden för allt som ställs ut. `road` ritar asfalten, `mud` och `puddle` stigen, `rails` räcken, murar och kantstolpar. Trädslag, räcken, snö och åkrar per rutt ligger i `CFG`; en ny rutt får standardvärden men mår bra av en egen rad. Granar, tallar, gräs, stenar och jordtextur byggs av `tools/natur/build.mjs` och `tex.py`, sjömask för en rutt (`mask:true`) av `sjo.py`. "Som förut" visar den gamla naturen, som ligger kvar i `app.js`.

Drönarvyn (`drone.js`): kvarvarande rutt som blått band, körd del i grått, du som orange pil, kilometerskyltar och mål. Kameran räknar ut läget (`fit`) så att vägen närmast framåt får plats mellan rutorna. Hela rutten visas några sekunder först och med knappen `Hela rutten`. Gäller alla rutter utom velodromen, som har sin egen kamera.

Min cyklist (`look.js`): färger och mönster på din egen ryttare och cykel. Valen ligger i `S.look`, går via `LOOK.get()` till `myRider` och gäller både den gamla cyklisten (`stdRider`) och den nya (`GFX.rider`). Ledartröjor i etapplopp går före den egna tröjan. Lagkamraten har samma lagfärger. Nya delar läggs till i `DEF` och `PARTS`.

Zoom (`ZOOM`, `zoomK`, `setZoom` i app.js): nyp på banan, +/− på skärmen, mushjul eller tangenterna + och −. `zoomK` är avståndet till cyklisten jämfört med grundläget 1 och används av alla kameror utom Sadeln, även `velodrome.js` och `drone.js`. `S.zoom` minns ett värde när du kör ensam (`solo`), ett i lopp med andra (`race`) och ett för drönaren.

Sällskap (`mate.js`, bara träningspass): `S.mate` är tomt, `side` (kör bredvid), `pace` (håller passets måltempo), `chase` (drar iväg i varje block och ska jagas ikapp), `turn` (turas om att dra) eller `pr`. Kamraten styrs av önskat avstånd till dig (`b.want`) och försvinner därför aldrig. `pr` kör om ditt bästa pass på rutten sekund för sekund: avstånden sparas i historiken som `c.d`, och för äldre pass räknas de fram ur wattkurvan (`trace`). `best` väljer det pass som kommit längst på dagens passlängd. Ryttaren ligger i `R.buddy` och `R.all`. Alla texter finns samlade i filen.

Språk (`i18n.js`): appen skrivs på svenska och översätts till engelska när texten visas. Knappen `langB` högst upp byter, valet ligger i `spin-lang`. Ny text behöver en rad i `EN`, "svenska → engelska", annars visas svenskan även i engelskt läge. `node tools/sprak/kolla.js` listar det som saknas (kräver `npm i --no-save acorn acorn-walk`).

Fälttest (`ftest.js`, målet `field`): uppvärmning, en fast sträcka med allt man har, nedvarvning. Blocket `test` tar slut vid mållinjen, inte efter en viss tid (`tick`). Bara själva testet sparas i loggen: `kind:'field'`, `cut` (meter), `kg`, `tot` (hela passets tid). Träningsmålet ligger i `spin-mal` och räknas i watt. Utan wattmätare skriver man in watten från cykeln (`mw`), och tiden räknas om från den (`T`), eftersom tid och watt ur pulsen inte visar form. Snabbaste testet på samma bana kör med som spökcyklist via `mate.js` (`bud:'test'`). Formen 2×8 min körs på tid: blocken har `set` i stället för `len`, `leave` stänger dem, och i loggen står `set:2` och `blk` i stället för `cut`.

Uppvärmning (`warmUp` i app.js): byggs i steg efter passets mål, se `WUHARD`. Alla steg har `wu:true` och `kind:'easy'`, så de räknas aldrig som träningsblock. `cutWu` och ⏭ tar bort dem.
