/* Språk: appen skrivs på svenska, och den här filen översätter det som visas till engelska.
   Texterna i övriga filer rörs inte. En MutationObserver byter text innan den hinner ritas, och
   canvas-texter går genom samma uppslag.

   Ny text i appen: lägg en rad i EN nedan, "svenska → engelska". Saknas raden visas svenskan.
     Siffror   alla tal är lika: "Kör etapp 3" täcker alla etapper. Står talen i annan ordning på engelska: $1, $2.
     {}        valfri text, till exempel ett namn. Översätts också om den finns i listan.
     §         ordningstal: "3:a → §" blir 3rd.
     [a|b]     a om talet före är 1, annars b: "5 varv → 5 [lap|laps]".
   Långa texter slås upp mening för mening, och delar med " · " emellan var för sig.
   Kontroll: node tools/sprak/kolla.js listar svenska texter som saknar översättning. */
const I18N=(()=>{
const EN=String.raw`
Mycket lätt → Very easy
Lätt → Easy
Lätt, kan prata obehindrat → Easy, can talk freely
Måttlig → Moderate
Lite ansträngande → Somewhat hard
RPE 1: {} → RPE 1: {}
Pass efter tid och mål → Sessions by time and goal
Ansträngande, korta meningar → Hard, short sentences only
Hårt → Hard
Mycket hårt, några ord → Very hard, a few words
Nästan max → Almost max
Le Bourg-d'Oisans, Frankrike → Le Bourg-d'Oisans, France
21 numrerade hårnålskurvor, jämn och brant → 21 numbered hairpins, steady and steep
Prato allo Stelvio, Italien → Prato allo Stelvio, Italy
48 hårnålar upp till 2 757 m bland glaciärer → 48 hairpins up to 2 757 m among the glaciers
Bédoin, Frankrike → Bédoin, France
Provences jätte, skog och sedan kalt månlandskap → The giant of Provence, forest and then a bare moonscape
Luz-Saint-Sauveur, Frankrike → Luz-Saint-Sauveur, France
Pyrenéernas mest kända pass → The most famous pass in the Pyrenees
Col du Lautaret, Frankrike → Col du Lautaret, France
Kort och högt, över 2 600 m → Short and high, above 2 600 m
Selva di Cadore, Italien → Selva di Cadore, Italy
29 hårnålar under Dolomiternas toppar → 29 hairpins beneath the peaks of the Dolomites
Monno, Italien → Monno, Italy
Smal, brant och vild → Narrow, steep and wild
Vesio vid Gardasjön, Italien → Vesio by Lake Garda, Italy
MTB-klassiker på lerig grusväg via Passo Nota upp till 1 665 m → MTB classic on a muddy gravel road via Passo Nota up to 1 665 m
Nackareservatet, Stockholm → Nacka nature reserve, Stockholm
MTB-runda runt Källtorpssjön på leriga stigar: Tresnåret, Russian BBQ, Stasi, CIA och Våta Vita → MTB loop around lake Källtorpssjön on muddy trails: Tresnåret, Russian BBQ, Stasi, CIA and Våta Vita
MÅL → FINISH
🏁 Mål → 🏁 Finish
Röda spåret Velamsund → Velamsund red trail
Trailslinga på lerig stig genom skogen, rötter, pölar och korta branta stick → Trail loop on a muddy path through the forest, with roots, puddles and short steep kicks
Björkhagen, Stockholm → Björkhagen in Stockholm
Crossbana med många korta varv: leriga skogsvägar, serpentiner uppför skidbacken och snabb utförskörning → Cyclocross course with many short laps: muddy forest tracks, switchbacks up the ski slope and a fast descent
Citadellet i Namur → Namur Citadel
Namur, Belgien → Namur, Belgium
Crossbana på kullen där världscupen brukar köras: brant utför genom skogen och lika brant upp igen → Cyclocross course on the hill that usually hosts the World Cup: steep down through the forest and just as steep back up
Start och mål söder om backen → Start and finish south of the hill
En sväng på skogsvägarna öster om backen → A loop on the forest tracks east of the hill
Foten av backen → Foot of the hill
Härifrån bär det uppåt i serpentiner → From here it goes up in switchbacks
Toppen → The top
Utför tillbaka till målet → Downhill back to the finish
Start och mål vid Esplanaden högst upp → Start and finish by the Esplanade at the top
Runt slottskullen → Around the castle hill
Skogsstigen under Château de Namur → The forest path below Château de Namur
Utför i skogen → Down through the forest
Banans brantaste parti nedåt → The steepest descent of the course
Vändningen → The turning point
Längst ner, nu går det uppåt igen → The lowest point, now it goes up again
Uppe på platån → Up on the plateau
Sista kurvorna in mot Esplanaden → The last corners towards the Esplanade
Koppenberg cross → Koppenberg cross
Melden, Belgien → Melden, Belgium
Crossbana på Flanderns mest kända backe: upp på kullerstenen, ut på ängen och halva backen en gång till → Cyclocross course on the most famous hill in Flanders: up the cobbles, out onto the meadow and halfway up the hill once more
Tábor, Tjeckien → Tábor, Czechia
Crossbana i staden där VM har körts fyra gånger: snabba gräsängar ovanför floden Lužnice med korta stigningar → Cyclocross course in the town that has hosted four World Championships: fast meadows above the Lužnice river with short climbs
Flandern runt → Tour of Flanders
Runda från Paterberg, Belgien → Loop from Paterberg, Belgium
Kullerstensbackarna som avgör Flandern runt: Koppenberg, Oude Kwaremont och Paterberg till mål → The cobbled climbs that decide the Tour of Flanders: Koppenberg, Oude Kwaremont and Paterberg to the finish
Remouchamps till Roche-aux-Faucons, Belgien → Remouchamps to Roche-aux-Faucons, Belgium
De avgörande backarna i Ardennerna: La Redoute, Sprimont och mål uppe på Roche-aux-Faucons → The decisive climbs in the Ardennes: La Redoute, Sprimont and the finish at the top of Roche-aux-Faucons
Start och mål på ängen nedanför backen → Start and finish on the meadow below the hill
Rakt upp på kullerstenen, samma backe som i Flandern runt → Straight up the cobbles, the same hill as in the Tour of Flanders
Ut på ängen → Out onto the meadow
Utför på gräs och lera → Downhill on grass and mud
Upp igen → Up again
Halva backen en gång till, nu i leran → Halfway up the hill once more, this time in the mud
Sista utförskörningen → The last descent
Snett längs sluttningen ner mot målet → Diagonally along the slope down to the finish
Start och mål på ängen ovanför floden Lužnice → Start and finish on the meadow above the Lužnice river
Skogskanten → The edge of the forest
Banans lägsta del, runt under träden → The lowest part of the course, around under the trees
Serpentinerna → The switchbacks
Kort och brant upp över ängen → Short and steep up across the meadow
Mot floden → Towards the river
Utför på gräs, håll farten → Downhill on grass, keep your speed
Sista stigningen → The last climb
Tillbaka upp till platån och målet → Back up to the plateau and the finish
Kullersten upp till 22 %. Här har proffsen fått kliva av och gå → Cobbles up to 22%. Pros have had to get off and walk here
Rundans högsta del, sedan bär det ner mot Schelde → The highest part of the loop, then down towards the Scheldt
Lång backe på kullersten upp genom byn → Long cobbled climb up through the village
Sista backen: kort, rak och brant på kullersten ända till mål → The last climb: short, straight and steep on cobbles all the way to the finish
Klassikerns mest kända backe, upp från Remouchamps → The most famous climb of the classic, up from Remouchamps
Ner genom byn och vidare mot nästa stigning → Down through the village and on to the next climb
Ner till Ourthe → Down to the Ourthe
Snabb utförskörning till floden. Vila, det värsta är kvar → Fast descent to the river. Rest, the worst is still to come
Sista backen, där loppet ofta avgörs. Mål på krönet → The last climb, where the race is often decided. Finish at the top
Vad vill du cykla? → What do you want to ride?
Landsväg → Road
Berg och städer → Mountains and cities
Stig och grusväg → Trails and gravel
Cross → Cyclocross
Korta leriga varv → Short muddy laps
Korta varv med branta stick, bra för fartväxling. → Short laps with steep kicks, good for changes of pace.
Korta branta stick om och om igen, du får ta i på varje varv. → Short steep kicks over and over, you have to dig in on every lap.
Köpenhamn → Copenhagen
Runda från Rådhuspladsen, Danmark → Loop from Rådhuspladsen, Denmark
Tivoli, Søerne, Den lille havfrue, Amalienborg, Nyhavn, Kongens Nytorv och Christianshavn → Tivoli, the Lakes, the Little Mermaid, Amalienborg, Nyhavn, Kongens Nytorv and Christianshavn
Runda från Slottet → Loop from the Royal Palace
Strandvägen, Djurgården, Stureplan, Kungsgatan, Sergels torg, Stadshuset och Stortorget → Strandvägen, Djurgården, Stureplan, Kungsgatan, Sergels torg, the City Hall and Stortorget
Runda från Rådhuset, Norge → Loop from the City Hall, Norway
Bjørvika med Operaen, Munch och Barcode, Karl Johan, Slottet, Vigelandsparken och Aker Brygge → Bjørvika with the Opera House, Munch and Barcode, Karl Johan, the Royal Palace, the Vigeland Park and Aker Brygge
Runda från Operahuset, Australien → Loop from the Opera House, Australia
Harbour Bridge åt båda hållen, Luna Park, The Rocks, Queen Victoria Building och Botaniska trädgården → Harbour Bridge in both directions, Luna Park, The Rocks, Queen Victoria Building and the Botanic Garden
Runda från Valkenburg, Nederländerna → Loop from Valkenburg, the Netherlands
Klassikerbackar som i Amstel Gold Race: Geulhemmerberg, Bemelerberg och Cauberg till mål → Classic climbs from the Amstel Gold Race: Geulhemmerberg, Bemelerberg and a finish on the Cauberg
Annecysjön → Lake Annecy
Faverges till Annecy, Frankrike → Faverges to Annecy, France
Snabb och platt längs sjön under alptopparna, gjord för tempo och klungspurt → Fast and flat along the lake beneath the Alps, made for time trials and bunch sprints
Velodromen → The velodrome
Inomhusbana → Indoor track
250 meter träbana med 42 graders dosering i kurvorna → 250 metre wooden track with 42 degree banking in the turns
Bana → Track
Återhämtning → Recovery
Lugn rullning i zon 1, kroppen får vila. → Easy spinning in zone 1, lets the body rest.
Lång jämn tid i zon 2. → Long steady time in zone 2.
Bygger grundkondition. → Builds your aerobic base.
Längre block i zon 3 med korta vilor. → Longer blocks in zone 3 with short rests.
Tröskel → Threshold
8-minutersblock i zon 4, precis under syra. → 8 minute blocks in zone 4, just below your limit.
Korta hårda intervaller i zon 5. → Short hard intervals in zone 5.
VO2-max → VO2 max
Norsk 4×4 → Norwegian 4×4
Det norska testet: fyra block på 4 minuter nära max. → The Norwegian test: four blocks of 4 minutes close to max.
Kör det som test, eller bygg upp dig dit steg för steg. → Ride it as a test, or build up to it step by step.
Backstyrka → Climbing strength
Låg kadens och tungt tryck, som i en riktig backe. → Low cadence and a heavy gear, like on a real climb.
Backintervaller → Hill intervals
Kalibrera puls → Calibrate heart rate
15 min: lugnt, medel och hårt. → 15 min: easy, medium and hard.
Skriv in vad cykeln visar när pulsen planat ut, så lär sig appen din puls och räknar fram FTP. → Enter what the bike shows once your heart rate has levelled off, and the app learns your heart rate and works out your FTP.
FTP-test → FTP test
Rampstest: +20 W varje minut tills du inte orkar. → Ramp test: +20 W every minute until you can't go on.
Kräver watt från cykeln. → Needs power from the bike.
Norskt 4×4-test → Norwegian 4×4 test
4×4 steg 1 → 4×4 step 1
Endagslopp → One-day race
Ett lopp, nytt startfält varje gång. → One race, a new field every time.
Först över linjen vinner. → First across the line wins.
Tempolopp → Time trial
Ensam mot klockan. → Alone against the clock.
Du kör mot en spökcyklist från ditt bästa försök. → You ride against a ghost rider from your best attempt.
Etapplopp → Stage race
Flera etapper med samma motståndare. → Several stages against the same opponents.
Du väljer hur många. → You choose how many.
Gul, grön och prickig tröja. → Yellow, green and polka dot jerseys.
Sparas mellan passen. → Saved between sessions.
Banlopp → Track race
Velodromen: scratch, poänglopp, parlopp, utslagning, keirin och de andra klassiska loppen på 250 meter träbana. → The velodrome: scratch, points race, madison, elimination, keirin and the other classic events on a 250 metre wooden track.
Prolog → Prologue
Sprintetapp → Sprint stage
Platt etapp → Flat stage
Kuperad etapp → Hilly stage
Terrängetapp → Off-road stage
Bergsetapp → Mountain stage
Bergstempo → Mountain time trial
Tempoetapp → Time trial stage
Blandat → Mixed
Lite av allt: sprint, tempo, kuperat, terräng och berg. → A bit of everything: sprint, time trial, hills, off-road and mountains.
Platt och snabbt → Flat and fast
Sprint och tempo, inga berg. → Sprints and time trials, no mountains.
Kuperat → Hilly
Korta backar, grus och stig. → Short climbs, gravel and trails.
Bra för den som gillar att attackera. → Good if you like to attack.
Bergen → Mountains
Grand Tour i Alperna och Pyrenéerna. → Grand Tour in the Alps and the Pyrenees.
En lagkamrat drar åt dig. → A teammate pulls for you.
Extra lätt → Extra easy
Medel → Medium
Svår → Hard
Klättrare → Climber
Attackerar när det blir brant → Attacks when it gets steep
Spurtare → Sprinter
Gömmer sig till sista 200 meterna → Hides until the last 200 metres
Attackerare → Attacker
Kan gå när som helst → Can go at any moment
Hjulsugare → Wheelsucker
Drar aldrig, sparar allt till slutet → Never pulls, saves it all for the end
Tempomaskin → Diesel engine
Drar långa förningar och kör bra själv → Takes long pulls and rides well alone
Kapten → Team leader
Stark överallt, slår till sent → Strong everywhere, strikes late
Uppvärmning → Warm-up
Vila → Rest
Lugnt → Easy
Lugn rullning → Easy spin
Tröskel 1/3 → Threshold 1/3
Tungt tryck 1/3 → Heavy gear 1/3
Steg 1 → Step 1
Steg 1 av 3 → Step 1 of 3
Nedvarvning → Cool-down
Aktiv vila → Active rest
Motionär → Recreational
Tränar ofta → Trains often
Vältränad → Very fit
Tävlar → Racer
Ingen puls just nu, anslut pulsbandet först. → No heart rate right now, connect the heart rate strap first.
Vad visar cykeln för watt? → What power does the bike show?
Hoppa över → Skip
Avbryt → Cancel
Skriv in watten som cykeln visar nu. → Enter the watts the bike shows now.
Håll jämnt en stund innan du skriver. → Hold steady for a while before you enter it.
Sparat: 140 slag = 180 W. → Saved: 140 bpm = 180 W.
140 slag = 180 W → 140 bpm = 180 W
Appen följer nu din egen kurva. → The app now follows your own curve.
Mät gärna en gång till vid en annan ansträngning, minst 12 slag ifrån. → Measure once more at a different effort, at least 12 bpm apart.
FTP uppskattad till 200 W. → FTP estimated at 200 W.
hela banan → the whole route
sista 5 km → last 5 km
1,5 varv → 1,5 [lap|laps]
5 km fram och tillbaka → 5 km out and back
Platt → Flat
Städer och sjö, hög fart → Cities and a lake, high speed
Korta backar → Short climbs
Berg → Mountains
Långa stigningar → Long climbs
Terräng → Off-road
MTB och trail → MTB and trail
Lägg till film från vägen → Add a video of the road
En film filmad från cykeln, från start till topp. → A video filmed from the bike, from start to summit.
Den spelas i takt med din fart. → It plays at the pace you ride.
Film: → Video:
Starten i filmen (sek) → Start in the video (sec)
Toppen i filmen (sek) → Summit in the video (sec)
Ta bort filmen → Remove the video
Filmen är kopplad till {}. → The video is linked to {}.
Den filmen går inte att spela i den här webbläsaren. → That video can't be played in this browser.
Prova MP4 (H.264). → Try MP4 (H.264).
Helt platt, välj ett berg för det här passet. → Completely flat, pick a mountain for this session.
Helt platt och jämnt utan vind, bra för intervaller och för att hålla exakt tryck. → Completely flat and even with no wind, good for intervals and for holding an exact effort.
Du ser varvtiden hela tiden. → You see your lap time all the way.
Du hinner ett helt varv och fortsätter på nästa. → You complete a full lap and carry on with the next.
Du hinner cirka 50 % av varvet (5 km) på 30 min i {}-tempo. → You cover about 50 % of the lap (5 km) in 30 min at {} pace.
Du hinner upp, sedan rullar du vidare från dalen igen. → You reach the top, then start again from the valley.
Du kommer cirka 50 % upp (5 km) på 30 min i {}-tempo. → You get about 50 % of the way up (5 km) in 30 min at {} pace.
Rutten är bara kuliss, testet styrs av watt. → The route is just scenery, the test is run by power.
Välj den du gillar. → Pick the one you like.
Rutten är bara kuliss. → The route is just scenery.
Platt är bäst, då är det lättare att hålla jämnt. → Flat is best, it makes it easier to hold steady.
Den här är platt. → This one is flat.
Brant, perfekt för hårda block. → Steep, perfect for hard blocks.
Lite flackare, bra men mindre intensiv. → A little flatter, good but less intense.
Kurvig stig där farten är låg, du jobbar mer mot underlaget än mot backen. → Winding trail at low speed, you work more against the surface than the slope.
Platt stadsrunda, bra för jämn kadens och lugnare pass. → Flat city loop, good for a steady cadence and easier sessions.
Korta backar med vila emellan, bra för fartväxling. → Short climbs with rest in between, good for changes of pace.
Platt och snabb, bra för jämnt tryck. → Flat and fast, good for steady effort.
Lerig grusväg ger tyngre rullmotstånd, varje meter kostar lite mer än på asfalt. → Muddy gravel means more rolling resistance, every metre costs a little more than on tarmac.
Lång och jämn, passar långa block. → Long and steady, suits long blocks.
Kortare och brantare, kräver att du håller igen. → Shorter and steeper, you need to hold back.
Puls → Heart rate
Wattmätare → Power meter
Kadens → Cadence
Träning → Training
Lopp → Race
Velodrom → Velodrome
Passet kunde inte sparas, lagringen i webbläsaren är full eller avstängd. → The session couldn't be saved, browser storage is full or turned off.
Alla block blev inte klara. → Not all blocks were completed.
Kör testet igen. → Do the test again.
Kör steget igen. → Do the step again.
Kör testet igen, eller gå ner till 4×3 min. → Do the test again, or step down to 4×3 min.
Kör steget igen, eller gå ner till 4×3 min. → Do the step again, or step down to 4×3 min.
Svara på hur tungt det var, så blir testet lättare att jämföra nästa gång. → Tell us how hard it was, so the test is easier to compare next time.
Svara på hur tungt det var, så får du ett förslag på nästa steg. → Tell us how hard it was and you'll get a suggestion for the next step.
Du är redo för nästa steg: hela 4×4-testet. → You're ready for the next step: the full 4×4 test.
Du är redo för nästa steg: 4×3 min. → You're ready for the next step: 4×3 min.
Det var maximalt tungt. → That was a maximal effort.
Ta 4×3 min nästa gång och bygg vidare därifrån. → Do 4×3 min next time and build from there.
Pulsen nådde inte målet i 2 av 4 block. → Your heart rate missed the target in 2 of 4 blocks.
Ta i lite mer nästa gång. → Push a little harder next time.
Det var ändå tungt, så kontrollera att maxpulsen i profilen stämmer. → It was still hard, so check that the max heart rate in your profile is right.
Hela 4×4 är klart. → The full 4×4 is done.
Gör om testet om 4–6 veckor och jämför. → Repeat the test in 4–6 weeks and compare.
Kör samma steg igen och ta i lite mer. → Do the same step again and push a little harder.
Kör samma steg igen, och kontrollera att maxpulsen i profilen stämmer. → Do the same step again, and check that the max heart rate in your profile is right.
Kör samma steg igen tills det känns som högst RPE 8. → Repeat the same step until it feels like RPE 8 at most.
4 av 4 block klara → 4 of 4 blocks done
4 av 4 block klara, 3 med pulsen i mål (minst 157 slag) → 4 of 4 blocks done, 3 with heart rate on target (at least 157 bpm)
Högst → Peak
Watt → Power
Puls är snittet i andra halvan av blocket, när den hunnit upp. → Heart rate is the average over the second half of the block, once it has caught up.
Hur tungt var det sista blocket? (RPE) → How hard was the last block? (RPE)
Snittwatt i blocken enligt cykelns display (valfritt) → Average watts in the blocks according to the bike (optional)
Tid → Time
Tid till mål. → Time to the finish.
Lägre är snabbare. → Lower is faster.
Så många slag faller pulsen första minuten efter ett hårt block. → How many beats your heart rate drops in the first minute after a hard block.
Stiger siffran över tid är det ett tecken på bättre kondition. → If the number rises over time, your fitness is improving.
Snittpuls → Avg heart rate
140 slag/min → 140 bpm
140 slag → 140 bpm
slag → bpm
slag. → bpm.
slag/min → bpm
Snittpuls för hela passet. → Average heart rate for the whole session.
Watt i blocken → Power in blocks
Snittwatt i de hårda blocken, från wattmätare eller avläst på cykeln. → Average power in the hard blocks, from a power meter or read off the bike.
Fler watt vid samma puls betyder bättre kondition. → More watts at the same heart rate means better fitness.
Puls i blocken → Heart rate in blocks
Snittpuls i andra halvan av blocken. → Average heart rate in the second half of the blocks.
Jämför med watten: lägre puls vid samma watt betyder bättre kondition. → Compare with power: a lower heart rate at the same watts means better fitness.
Snittwatt → Avg power
Bara pass med riktig wattmätare. → Only sessions with a real power meter.
{}, 5 pass, från {} till {} → {}, 5 [session|sessions], from {} to {}
{}: {} första gången, {} senast ({}). → {}: {} the first time, {} most recently ({}).
Kör samma pass en gång till, så ser du skillnaden här. → Do the same session once more and you'll see the difference here.
I pulsläget räknas farten fram från pulsen, så tiden visar hur hårt du tog i snarare än hur stark du är. → In heart rate mode, speed is worked out from your heart rate, so the time shows how hard you pushed rather than how strong you are.
Utveckling per passtyp → Progress by session type
Tryck på en punkt för att öppna passet. → Tap a point to open the session.
{} (det här) → {} (this one)
Puls under passet → Heart rate during the session
Minuter. → Minutes.
Dra över kurvan för att läsa av. → Drag across the curve to read it.
Pulskurva → Heart rate curve
Distans → Distance
Höjdmeter → Elevation gain
Maxpuls → Max heart rate
Passet → This session
Skillnad → Difference
* Watten är uppskattad från pulsen, inte uppmätt. → * Power is estimated from heart rate, not measured.
* Watten är uppskattad, inte uppmätt. → * Power is estimated, not measured.
framspolat → fast-forwarded
Passet är sparat som demo och räknas inte in i din utveckling. → The session is saved as a demo and doesn't count towards your progress.
Passet är sparat som framspolat och räknas inte in i din utveckling. → The session is saved as fast-forwarded and doesn't count towards your progress.
Passet avslutades i förtid. → The session ended early.
Det är sparat, men räknas inte med i utvecklingskurvorna. → It is saved, but isn't included in the progress charts.
Jämfört med förra gången → Compared with last time
Passet är sparat. → The session is saved.
Nästa gång du kör {} jämförs det med det här. → Next time you ride {}, it will be compared with this one.
avbrutet → stopped early
Jämför med → Compare with
Inget → Nothing
Samma sorts pass → Same type of session
Andra pass → Other sessions
Det här passet räknas inte in i din utveckling. → This session doesn't count towards your progress.
Räkna med passet → Count this session
Räkna inte med → Don't count
Radera passet → Delete session
Stäng → Close
Säkerhetskopian sparas bland dina hämtade filer. → The backup is saved in your downloads.
5 pass inlästa. → 5 [session|sessions] loaded.
Alla pass i filen fanns redan här. → All sessions in the file were already here.
Filen gick inte att läsa. → The file couldn't be read.
Välj en säkerhetskopia från den här appen. → Choose a backup from this app.
Senaste 7 dagarna → Last 7 days
5 pass → 5 [session|sessions]
300 hm → 300 m up
FTP nu → FTP now
nu → now
Träningstid per vecka (min) → Training time per week (min)
FTP över tid → FTP over time
Första mätningen: → First measurement:
Kurvan ritas när du har testat igen. → The chart appears once you've tested again.
Gör ett FTP-test (under Träna) eller ändra FTP i profilen, så ritas kurvan här. → Do an FTP test (under Train) or change FTP in your profile, and the chart appears here.
Personbästa, tempolopp → Personal bests, time trials
räknas inte → not counted
puls 140 → HR 140
Dina pass (tryck för att öppna och jämföra) → Your sessions (tap to open and compare)
Inga pass sparade än. → No sessions saved yet.
Varje pass längre än en minut sparas här automatiskt, även om du avbryter. → Every session longer than a minute is saved here automatically, even if you stop early.
Visa färre → Show fewer
Visa alla 12 → Show all 12
Säkerhetskopiera → Back up
Rensa historiken → Clear history
Senaste säkerhetskopia: {}. → Last backup: {}.
ingen än → none yet
Läs in kopia → Load backup
Passen ligger bara i den här webbläsaren på den här enheten och kan försvinna om appen eller webbdata raderas. → Sessions are only stored in this browser on this device and can be lost if the app or website data is deleted.
Demo och framspolade pass räknas inte in. → Demo and fast-forwarded sessions don't count.
Test: 4×4 min → Test: 4×4 min
nästa → next
Appen föreslår nästa steg efter hur det gick senast. → The app suggests the next step based on how it went last time.
Du kan alltid välja ett annat. → You can always choose another one.
Kör testet direkt om du är van vid hårda intervaller. → Go straight to the test if you're used to hard intervals.
Annars börja på steg 1, så föreslår appen när det är dags att gå vidare. → Otherwise start at step 1, and the app will suggest when it's time to move on.
Pulsmålen utgår från maxpulsen i din profil. → Heart rate targets are based on the max heart rate in your profile.
Passet är hårt: har du hjärtbesvär eller är osäker, prata med läkare först. → This is a hard session: if you have heart problems or are unsure, talk to a doctor first.
Tre steg på 4 min: lugnt, medel, hårt. → Three steps of 4 min: easy, medium, hard.
Håll jämnt; när pulsen planat ut frågar appen vad cykeln visar för watt. → Hold steady; once your heart rate levels off, the app asks what power the bike shows.
Start 100 W, +20 W per minut tills du inte orkar. → Start at 100 W, +20 W per minute until you can't go on.
FTP = 75 % av bästa minuten. → FTP = 75 % of your best minute.
ca 20–35 min → approx. 20–35 min
ca 20 min → approx. 20 min
RPE 7 i backarna → RPE 7 on the climbs
4×4 min på 157–175 slag (85–95 % av maxpuls) → 4×4 min at 157–175 bpm (85–95 % of max heart rate)
3 min lugnt emellan → 3 min easy in between
4 block → 4 blocks
60–70 % av maxpuls → 60–70 % of max heart rate
Simulerad data. → Simulated data.
Styr ansträngningen med knappar eller piltangenter. → Control the effort with buttons or arrow keys.
Bara puls → Heart rate only
Ingen wattmätare behövs. → No power meter needed.
Koppla pulsbandet eller Fenix 6 ("Sänd puls"), så räknas watten fram från pulsen. → Connect your heart rate strap or Fenix 6 ("Broadcast Heart Rate"), and power is worked out from your heart rate.
Technogym-cykel eller effektmätare (watt och kadens), pulsband eller Fenix 6 med "Sänd puls", kadenssensor. → Technogym bike or power meter (power and cadence), heart rate strap or Fenix 6 with "Broadcast Heart Rate", cadence sensor.
Tryck Anslut enhet och välj pulsbandet eller klockan (på Fenix 6: håll UP, Inställningar, Sensorer och tillbehör, Handledspuls, Sänd puls). → Tap Connect device and choose the strap or watch (on Fenix 6: hold UP, Settings, Sensors & Accessories, Wrist Heart Rate, Broadcast Heart Rate).
När rutan nedan visar en grön bock är du klar att köra. → When the box below shows a green tick you're ready to ride.
Watten räknas fram från din puls och profilen; tryck på wattrutan under passet för att rätta den mot cykelns skärm. → Power is worked out from your heart rate and profile; tap the power box during the session to correct it against the bike's display.
Pulsen ligger några sekunder efter, så spurter och attacker kommer lite trögt. → Heart rate lags a few seconds behind, so sprints and attacks respond a little slowly.
Fortsätt trampa så rullar du framåt; tappar appen pulsen pausas passet. → Keep pedalling and you keep rolling; if the app loses your heart rate, the session pauses.
FTP-testet kräver riktig watt. → The FTP test needs real power data.
Anslut en enhet i taget. → Connect one device at a time.
Webbläsarens Bluetooth fungerar i Chrome på Android och dator, men inte på iPhone eller iPad. → Browser Bluetooth works in Chrome on Android and computers, but not on iPhone or iPad.
Utan wattdata räknas watten fram från kadens och motståndet du ställer in i appen (samma nivå som ratten på cykeln). → Without power data, power is worked out from cadence and the resistance you set in the app (same level as the dial on the bike).
Pulsläget räknar så här: → Heart rate mode works like this:
. Kalibrerad mot cykeln → . Calibrated against the bike
Kalibrerad mot cykeln → Calibrated against the bike
(3 mätningar). → (3 [measurement|measurements]).
(3 mätningar, egen kurva). → (3 [measurement|measurements], own curve).
Rensa → Clear
Bäst: → Best:
under passet, håll jämn ansträngning en minut och tryck på wattrutan. → during the session, hold a steady effort for a minute and tap the power box.
Skriv in vad cykeln visar, gärna en lugn och en hård mätning. → Enter what the bike shows, ideally one easy and one hard measurement.
Stämmer det inte med hur det känns? → Doesn't match how it feels?
Kolla först att vilopuls, maxpuls, vikt och FTP stämmer. → First check that resting heart rate, max heart rate, weight and FTP are right.
Sätt gärna din tröskelpuls (Garmin visar den, eller snittpulsen de sista 20 minuterna i ett hårt 30-minuterspass). → Set your threshold heart rate if you can (Garmin shows it, or use the average of the last 20 minutes of a hard 30 minute session).
Finjustera sedan procenten. → Then fine-tune the percentage.
Du kan också trycka + och − under passet, det sparas. → You can also tap + and − during the session, it is saved.
maxpuls 185 → max HR 185
Engelsk sportchef → Sports director
Svensk speaker → Short announcer
Ingen röst → No voice
Automatisk → Automatic
Högsta → Highest
Som förut → Classic
Taktik, varningar och pepp, som från teambilen → Tactics, warnings and encouragement, as if from the team car
Korta besked på svenska → Short messages in English
Bara signaler och jubel i mål → Only signals, and cheering at the finish
Snyggast möjligt. → As good-looking as possible.
Dras ner av sig själv om telefonen inte hinner med. → Turns itself down if your phone can't keep up.
Alltid full kvalitet. → Always full quality.
Drar mest batteri. → Uses the most battery.
Färre träd och människor nära dig, lägre upplösning. → Fewer trees and people near you, lower resolution.
Sparar batteri. → Saves battery.
Den gamla grafiken, bra att jämföra med. → The old graphics, good for comparison.
Slumpa → Random
Alla → All
Visa färre rutter → Show fewer routes
Visa alla 12 rutter → Show all 12 routes
Kunde inte laddas → Couldn't be loaded
Laddar … → Loading …
250 m per varv → 250 m per lap
42° dosering → 42° banking
800 m upp → 800 m up
Bäst → Best
Starta med film → Start with video
Starta → Start
Så går det till → How it works
Etapper → Stages
Hela → Full
Hur många minuter per etapp? → How many minutes per stage?
Hur många minuter? → How many minutes?
Du kör hela banorna. → You ride the full routes.
Prolog och sprint är alltid korta. → Prologues and sprints are always short.
Du kör hela banan, hur lång tid det än tar. → You ride the full route, however long it takes.
Vanliga etapper blir ungefär 30 minuter. → Normal stages take about 30 minutes.
Prolog, sprint och tempo är kortare. → Prologues, sprints and time trials are shorter.
Loppet kortas så att det tar ungefär så lång tid. → The race is shortened to take about that long.
På bergen kör du sista biten upp till toppen. → In the mountains you ride the final part up to the summit.
Visa färre banor → Show fewer routes
Visa alla 12 banor → Show all 12 routes
Utmaning från {} → Challenge from {}
en vän → a friend
{} på 12:30. → {} in 12:30.
Kör tempolopp mot vännens spökcyklist och slå tiden. → Ride a time trial against your friend's ghost rider and beat the time.
Anta utmaningen → Accept the challenge
Ta bort → Remove
Starta loppet → Start the race
Bara ett etapplopp sparas åt gången. → Only one stage race is saved at a time.
Startar du ett nytt försvinner det pågående. → If you start a new one, the current one is lost.
Byt → Change
Byt etapp 3 → Change stage 3
Totalt 50 km, 900 höjdmeter och ungefär 2 h 30 min, uppdelat på 4 pass. → 50 km in total, 900 m of climbing and about 2 h 30 min, split into 4 sessions.
Totalt 50 km, 900 höjdmeter och ungefär 2 h, uppdelat på 4 pass. → 50 km in total, 900 m of climbing and about 2 h, split into 4 sessions.
Totalt 1 km, 1 höjdmeter och ungefär 30 min, uppdelat på 4 pass. → 1 km in total, 1 m of climbing and about 30 min, split into 4 sessions.
Blanda om etapperna → Shuffle the stages
Tempolopp körs ensam mot klockan. → Time trials are ridden alone against the clock.
Din partner i parloppet → Your madison partner
Din lagkamrat, drar åt dig → Your teammate, pulls for you
Du → You
Bara du → Just you
12 ryttare → 12 riders
4 etapper → 4 stages
etapper → stages
Ditt etapplopp: etapp 2 av 4 → Your stage race: stage 2 of 4
Ditt Grand Tour: etapp 2 av 4 → Your Grand Tour: stage 2 of 4
{}: {}, ca 20 min. → {}: {}, approx. 20 min.
{}: {}. → {}: {}.
Du leder med 0:12. → You lead by 0:12.
Du ligger 3:a, 0:12 efter ledaren. → You are §, $2 behind the leader.
Kör etapp 2 → Ride stage 2
Hej! → Hi!
Nu kör vi. → Let's ride.
FTP satt till 200 W. → FTP set to 200 W.
Gör FTP-testet när du har watt från en cykel för ett exakt värde. → Do the FTP test when you have power from a bike for an exact value.
Passet är sparat under Min utveckling. → The session is saved under My progress.
Passet var för kort för att sparas. → The session was too short to save.
Sparat: FTP 200 W → Saved: FTP 200 W
Tryck igen för att radera → Tap again to delete
Tryck igen för att börja om med nytt lopp → Tap again to start over with a new race
✓ Pulsen är ansluten: → ✓ Heart rate connected:
. Klart att köra! → . Ready to ride!
Klart att köra! → Ready to ride!
Watt räknas fram från pulsen: nu cirka 150 W. → Power is worked out from your heart rate: now about 150 W.
Watt räknas fram från pulsen: nu cirka → Power is worked out from your heart rate: now about
. Kadens behövs inte. → . Cadence isn't needed.
Kadens behövs inte. → Cadence isn't needed.
watt 150 → power 150
watt → watts
kadens 90 → cadence 90
Data från enheterna → Data from the devices
Logg → Log
Bluetooth går inte att nå i den här webbläsaren. → Bluetooth isn't available in this browser.
Kör Demo, eller öppna i Chrome på Android eller dator. → Use Demo, or open in Chrome on Android or a computer.
Enhet → Device
Ansluten till {} → Connected to {}
Valde {}, ansluter … → Selected {}, connecting …
Lyssnar på {} → Listening to {}
Kunde inte lyssna på {} → Couldn't listen to {}
{} kopplades från → {} was disconnected
Försöker ansluta igen … → Trying to reconnect …
{} ansluten igen → {} reconnected
Återanslutning misslyckades: {} → Reconnection failed: {}
Alla tjänster: {} → All services: {}
Tjänst {} → Service {}
Kunde inte lista tjänster: {} → Couldn't list services: {}
Inga standardtjänster för watt, kadens eller puls hittades. → No standard services for power, cadence or heart rate were found.
ingen data → no data
Ansluten: → Connected:
Ansluten: {}. → Connected: {}.
Pulsen är ansluten, klart att köra! → Heart rate connected, ready to ride!
Trampa så syns watt och kadens under Live. → Start pedalling and power and cadence appear under Live.
Ansluten: {} men inga kända datakällor. → Connected: {} but no known data sources.
Skicka en skärmbild på diagnosrutan. → Send a screenshot of the diagnostics box.
5 paket mottagna från {} → 5 packets received from {}
Inga paket från {} på 8 s. → No packets from {} in 8 s.
Fukta bandets elektroder och sätt det på bröstet. → Wet the strap's electrodes and put it on your chest.
Trampa och kontrollera att konsolen är i Bluetooth-läge. → Pedal, and check that the console is in Bluetooth mode.
Ingen enhet ansluten: {} → No device connected: {}
Fel: {} → Error: {}
SPURT → SPRINT
BERGSPRIS → KOM
Byt ljus. → Change light.
Nu: {} → Now: {}
Bakom → Behind
Sidan → Side
Drönare → Drone
Sadeln → Saddle
Rekommenderad ansträngning (RPE) → Recommended effort (RPE)
Spökcyklisten → Ghost rider
Dina tider → Your times
Kvar → To go
Lutning → Gradient
Fart → Speed
Höjd → Altitude
Lättare → Easier
Hårdare → Harder
Förbättrad → Enhanced
Den här webbläsaren har ingen talsyntes. → This browser has no speech synthesis.
Tryck Testa rösten så letar appen fram rösterna. → Tap Test the voice and the app will look up the voices.
Radioljud: på → Radio sound: on
Radioljud: av → Radio sound: off
Bara standardröster hittades. → Only standard voices were found.
Ladda ner en bättre röst så låter sportchefen mycket mer mänsklig, se nedan. → Download a better voice and the sports director sounds much more human, see below.
Sportchefens röst → The sports director's voice
Testa rösten → Test the voice
Spara .fit (Garmin/Strava) → Save .fit (Garmin/Strava)
Det finns ingen data att spara från passet. → There is no data to save from this session.
Filen sparas. → Saving the file.
Ladda upp den på connect.garmin.com (Importera data) eller strava.com/upload. → Upload it at connect.garmin.com (Import Data) or strava.com/upload.
En vän → A friend
Slå min tid på {}: 12:30 → Beat my time on {}: 12:30
Spinning-utmaning → Pullaway challenge
Länken är kopierad. → The link is copied.
Skicka den till en vän. → Send it to a friend.
Mål → Target
Laddar terräng … → Loading terrain …
Tänder lamporna … → Turning on the lights …
Laddar människor och träd … → Loading people and trees …
Watt från puls: +5 % (sparas till nästa pass) → Power from heart rate: +5 % (saved for next time)
Watt från puls: −5 % (sparas till nästa pass) → Power from heart rate: −5 % (saved for next time)
Watt från puls +5 % → Power from HR +5 %
Pulsen är tillbaka, kör igen! → Heart rate is back, go again!
Pausat → Paused
appen tappade pulsen → the app lost your heart rate
Kör igen! → Go again!
Autopaus → Auto-pause
trampa för att fortsätta → pedal to continue
från puls ✎ → from HR ✎
från puls → from HR
från kadens → from cadence
Bluetooth släpper när sidan laddas om, så anslut pulsband eller cykel igen först. → Bluetooth disconnects when the page reloads, so reconnect your strap or bike first.
Anslut en till → Connect another
Anslut enhet → Connect device
Visa alla enheter → Show all devices
Fortsätt passet? → Continue the session?
Sidan laddades om mitt i passet. → The page reloaded in the middle of your session.
Allt finns kvar. → Everything is still here.
Fortsätt passet → Continue the session
Avsluta och spara → Finish and save
Passet gick inte att ladda. → The session couldn't be loaded.
Försök igen, eller avsluta och spara. → Try again, or finish and save.
Trampa för att fortsätta → Pedal to continue
Du fortsätter från 12:30 → You continue from 12:30
saknas → missing
pulsläge → HR mode
Motstånd 10 → Resistance 10
Ansträngning → Effort
Nästa kilometer → Next kilometre
Film → Video
Backe! → Climb!
Tryck på → Push
Lugnt till nästa backe → Easy until the next climb
Testet är klart! → Test complete!
FTP cirka 200 watt → FTP about 200 watts
FTP cirka 200 W → FTP about 200 W
200 watt → 200 watts
En minut → One minute
En minut, zon 4 → One minute, zone 4
5 minuter → 5 minutes
5 minuter, zon 4 → 5 minutes, zone 4
Halva blocket klart, håll i → Halfway through the block, keep it up
Trettio sekunder kvar → Thirty seconds to go
Tio sekunder, gör dig redo → Ten seconds, get ready
Steg 1 av 3, lugnt. → Step 1 of 3, easy.
Steg 1 av 3, Lugnt. → Step 1 of 3, easy.
Steg 1 av 3, Medel. → Step 1 of 3, medium.
Steg 1 av 3, Hårt. → Step 1 of 3, hard.
Pulsen har planat ut. → Your heart rate has levelled off.
Läs av watten på cykeln och skriv in den → Read the watts on the bike and enter them
Varvet klart! → Lap complete!
Vi kör ett till. → Let's do another.
Toppen! → The summit!
Vi tar en runda till från dalen. → Let's go again from the valley.
12:30 kvar → 12:30 left
sedan {} 5:00 → then {} 5:00
Kvar av passet → Time left
Mål 120–130 → Target 120–130
Mål 200 W → Target 200 W
bpm · zon 2 → bpm · zone 2
zon 2 → zone 2
Mål 85–95 rpm → Target 85–95 rpm
Trampa igång → Start pedalling
Pulsen släpar efter. → Your heart rate is catching up.
Kör på känsla, RPE 8, så kommer den → Go by feel, RPE 8, and it will come
Lugnt, pulsen får gärna stiga lite → Easy, your heart rate can rise a little
Öka trycket, pulsen ska upp 12 slag → Push harder, heart rate needs to go up 12 bpm
Släpp lite, du ligger över målzonen → Ease off, you're above the target zone
Snabbare tramptakt, sikta på 90+ rpm → Spin faster, aim for 90+ rpm
Lugnare tramptakt, lägg på mer motstånd → Slower cadence, add resistance
Bra, håll det lugnt → Good, keep it easy
Perfekt, håll det här → Perfect, hold it here
Öka till 200 W (nu 180 W) → Increase to 200 W (now 180 W)
Lite lägre, sikta på 200 W → A little lower, aim for 200 W
Bra! → Good!
Håll 200 W → Hold 200 W
Testet behöver watt från cykeln. → The test needs power from the bike.
Brant parti om 200 m, gör dig redo! → Steep section in 200 m, get ready!
Nästa branta parti om 1,2 km → Next steep section in 1,2 km
Brant parti strax, gör dig redo → Steep section coming up, get ready
Backe på 8 %, håll zon 4 till toppen av partiet → Climb at 8 %, hold zone 4 to the top of the section
Fortsätt jämnt till nästa steg → Keep steady until the next step
Håll jämn ansträngning, RPE 5. → Hold a steady effort, RPE 5.
Appen frågar när pulsen planat ut → The app will ask once your heart rate levels off
Ingen puls → No heart rate
anslut pulsbandet eller klockan → connect the strap or watch
Mål watt → Target power
Mål puls → Target HR
appen följer din egen kurva. → the app follows your own curve.
gör testet igen med fler steg för en egen kurva. → do the test again with more steps for your own curve.
Din puls är kalibrerad → Your heart rate is calibrated
Sparat i profilen. → Saved in your profile.
Inga watt skrevs in, så inget sparades. → No watts were entered, so nothing was saved.
Gör testet igen och skriv in vad cykeln visar i varje steg. → Do the test again and enter what the bike shows at each step.
Din nya FTP → Your new FTP
förut 200 W → previously 200 W
Spara som min FTP → Save as my FTP
Testet avslutades innan rampen var klar, så ingen FTP räknades fram. → The test ended before the ramp was finished, so no FTP was calculated.
Bra kämpat! → Great effort!
Din FTP är 200 watt → Your FTP is 200 watts
Bra kört! → Well ridden!
FTP-test klart → FTP test complete
Kalibrering klar → Calibration complete
I målzon → In target zone
Till start → Back to start
Banan laddas fortfarande, försök igen om en stund. → The route is still loading, try again in a moment.
Spurtpris → Intermediate sprint
Bergspris → Mountain prize
Personbästa → Personal best
{} och {} till går loss! → {} and {} more go clear!
{} går i utbrytning! → {} goes on a breakaway!
{} går för seger! → {} goes for the win!
{} attackerar! → {} attacks!
Lagkamraten är slut. → Your teammate is spent.
Nu är du ensam! → You're on your own now!
{} är slut efter att ha dragit → {} is spent after pulling
{} är slut och tappar! → {} cracks and drops back!
{} höjer tempot → {} raises the pace
Klungan jagar utbrytningen → The bunch is chasing the breakaway
Utbrytningen är inkörd! → The breakaway is caught!
Spurtpris om 300 m → Intermediate sprint in 300 m
Bergspris om 300 m → Mountain prize in 300 m
Spurtpris: du tog det! → Intermediate sprint: you took it!
Bergspris: du tog det! → Mountain prize: you took it!
Spurtpris: du blev 3:a! → Intermediate sprint: you came §!
Bergspris: du blev 3:a! → Mountain prize: you came §!
+10 poäng → +10 points
Spurtpris: 8:a, inga poäng → Intermediate sprint: §, no points
Bergspris: 8:a, inga poäng → Mountain prize: §, no points
{} tog spurtpriset → {} took the sprint
{} tog bergspriset → {} took the mountain prize
Fem kilometer kvar → Five kilometres to go
Två kilometer kvar → Two kilometres to go
Sista kilometern! → Last kilometre!
Ge allt → Give it everything
Plats 3 av 12 → Place 3 of 12
5,2 km kvar → 5,2 km to go
Din tid → Your time
Loppets tid → Race time
Mot {} (12:30) → vs {} (12:30)
personbästa → personal best
Första försöket. → First attempt.
Din tid blir personbästa att jaga nästa gång. → Your time becomes the personal best to chase next time.
Ditt personbästa → Your personal best
Spöket 20 m före → Ghost 20 m ahead
Du leder med 20 m → You lead by 20 m
Ingen spökcyklist än → No ghost rider yet
före rekordet → ahead of the record
efter rekordet → behind the record
Sista kilometern, ge allt! → Last kilometre, give it everything!
Öka, {} ligger före → Speed up, {} is ahead
Öka lite, du ligger efter ditt rekord → Speed up a little, you're behind your record
Jämnt tempo vinner tempolopp → Steady pacing wins time trials
10 kilometer. → 10 kilometres.
Du ligger 5 sekunder före {} → You are 5 [second|seconds] ahead of {}
Du ligger 5 sekunder efter {} → You are 5 [second|seconds] behind {}
rekordet → the record
Mot rekordet → vs the record
Mot {} → vs {}
{} (lagkamrat) → {} (teammate)
(lagkamrat) → (teammate)
Plats 3 av 12 hittills → Place 3 of 12 so far
Mellantid → Split time
Mellantid 5 km → Split time 5 km
Mellantid. → Split time.
Plats 3. → Place 3.
5 sekunder efter {} → 5 [second|seconds] behind {}
5 sekunder före {} → 5 [second|seconds] ahead of {}
5 har inte kommit hit än → 5 haven't got here yet
{} 20 m framför, kör ikapp! → {} is 20 m ahead, chase them down!
Jämnt tempo hela vägen, ingen att ligga bakom → Steady pace all the way, no one to draft
Mot ledaren → vs the leader
Du leder → You lead
I mål → Finished
Klungan → Bunch
Utbrytningen → Breakaway
Täten → Front
Din grupp → Your group
Jagare → Chasers
Bakom {} → Behind {}
Håll hjulet! → Hold the wheel!
Tappade hjulet, 8 m → Lost the wheel, 8 m
Ingen lä → No draft
12 m fram → 12 m ahead
Du ligger först i vinden → You're at the front in the wind
Häng på hjulet framför → Stay on the wheel in front
Spurta! → Sprint!
Följ med {}! → Go with {}!
Öka till 280 W → Increase to 280 W
Du leder. → You're leading.
Håll farten jämn, eller släpp fram någon → Keep the pace even, or let someone through
Stäng luckan på 12 m → Close the 12 m gap
{} drar åt dig. → {} is pulling for you.
Sitt kvar på hjulet → Stay on the wheel
Du sitter på hjul och sparar kraft → You're drafting and saving energy
Ta i mer om du vill om, annars sitt kvar → Push harder to pass, otherwise stay put
Efter täten → Behind the front
Plats 3 → Place 3
Etapp 2 → Stage 2
{}, etapp 2 → {}, stage 2
Det du hann cykla är sparat under Min utveckling. → What you managed to ride is saved under My progress.
Loppet avbrutet → Race stopped
Du slog {}! → You beat {}!
{} vann den här gången → {} won this time
Nytt personbästa! → New personal best!
Första tiden satt! → First time set!
skillnad +0:12 → difference +0:12
skillnad −0:12 → difference −0:12
Mot förra rekordet → vs the previous record
Datakälla → Data source
Dina försök → Your attempts
Tiderna sparas i den här webbläsaren på den här enheten. → Times are saved in this browser on this device.
Utmana en vän: hen får en länk och kör mot din spökcyklist. → Challenge a friend: they get a link and ride against your ghost.
Utmana en vän → Challenge a friend
Seger! → Victory!
Pallplats! → Podium!
Plats 5 i mål → Place 5 at the finish
{} (slutlig) → {} (final)
(slutlig) → (final)
Poängtävlingen → Points classification
Bergspriset → Mountains classification
Ryttare → Rider
Poäng → Points
Inga poäng utdelade än. → No points awarded yet.
Nästa: etapp 3, {}. → Next: stage 3, {}.
platt etapp {} → flat stage {}
prolog {} → prologue {}
tempolopp {} → time trial {}
sprintetapp {} → sprint stage {}
kuperad etapp {} → hilly stage {}
terrängetapp {} → off-road stage {}
bergsetapp {} → mountain stage {}
bergstempo {} → mountain time trial {}
Loppet sparas, så du kan köra den nu eller en annan dag via Tävla. → The race is saved, so you can ride it now or another day via Race.
Totalen → General classification
Totalen efter 2 etapper → Overall after 2 [stage|stages]
Totalen efter etapp 2 → Overall after stage 2
Totalen (slutlig) → General classification (final)
Nästa etapp → Next stage
din tid 12:30 → your time 12:30
Etappresultat → Stage results
BANCYKEL → TRACK BIKE
HEJA HEJA → GO GO GO
HEJA → GO GO
250 METER → 250 METRES
FULL FART → FULL SPEED
42 GRADER → 42 DEGREES
VELODROMEN → VELODROME
SISTA VARVET → LAST LAP
20 VARV → 20 LAPS
VARV → LAPS
Varv 3 → Lap 3
Senaste varvet → Last lap time
Senaste varvet 15,2, bästa 14,8 → Last 15,2, best 14,8
250 meter per varv → 250 metres per lap
Bästa varvet → Best lap
Ditt varv → Your lap
Varvtid → Lap time
Bästa varv → Best lap
Varv nummer → Lap number
Sista varvet → Last lap
Sista varvet! → Last lap!
Varv kvar → Laps to go
Alla startar samtidigt, först över mållinjen vinner. → Everyone starts together, first across the line wins.
Den som varvar klungan leder. → Anyone who laps the bunch takes the lead.
Temporace → Tempo race
Från sjätte varvet får den som är först över linjen 1 poäng, varje varv. → From lap six, the first across the line gets 1 point, every lap.
Varva klungan och få 20. → Lap the bunch and get 20.
Utslagning → Elimination
Vartannat varv åker sista cyklisten över linjen ut. → Every second lap the last rider across the line is out.
De två sista spurtar om segern. → The last two sprint for the win.
Poänglopp → Points race
Spurt var tionde varv: 5, 3, 2 och 1 poäng, dubbelt i sista. → Sprint every ten laps: 5, 3, 2 and 1 points, double in the last.
Ett varvs försprång ger 20 poäng, tappat varv kostar 20. → Gaining a lap gives 20 points, losing a lap costs 20.
Parlopp → Madison
Som i sexdagarslopp. → As in six-day racing.
Du kör ett eller två varv för fullt, växlar med din partner och vilar tills det är din tur igen. → You ride one or two laps flat out, change with your partner and rest until it's your turn again.
Poängspurt var tionde varv. → Points sprint every ten laps.
Sex cyklister bakom en motorcykel som ökar farten. → Six riders behind a motorbike that gradually speeds up.
Den kör av med tre varv kvar, sedan är det full spurt. → It pulls off with three laps to go, then it's a full sprint.
Förföljelse → Pursuit
Du mot en motståndare, start på var sin sida av banan. → You against one opponent, starting on opposite sides of the track.
1, 2, 3 eller 4 km för fullt. → 1, 2, 3 or 4 km flat out.
Kör ikapp hen eller sätt bästa tiden. → Catch them or set the best time.
Förföljelsecup → Pursuit cup
Åtta cyklister, en mot en. → Eight riders, one on one.
Vinnaren går vidare från kvartsfinal till semifinal och final. → The winner goes from quarter-final to semi-final and final.
Sparas mellan heaten. → Saved between heats.
Fyra lopp samma dag: scratch, temporace, utslagning och poänglopp. → Four races on the same day: scratch, tempo race, elimination and points race.
Flest poäng totalt vinner. → Most points overall wins.
Sparas mellan loppen. → Saved between races.
Alla startar tillsammans och kör ett bestämt antal varv. → Everyone starts together and rides a set number of laps.
Bara ordningen i mål räknas. → Only the finishing order counts.
Kör du ifrån och kommer ikapp klungan bakifrån leder du med ett varv. → If you break away and catch the bunch from behind, you lead by a lap.
Ligg på hjul som trea till femma. → Draft in third to fifth place.
Där räcker ungefär 170 W. → About 170 W is enough there.
Hamnar du först, släpp lite på trycket så kör någon annan fram. → If you end up in front, ease off a little and someone else will come through.
Flytta fram med tre varv kvar och spurta när ungefär ett halvt varv återstår. → Move up with three laps to go and sprint with about half a lap left.
Att dra klungan i flera varv och vara tom när spurten börjar. → Pulling the bunch for several laps and being empty when the sprint starts.
De fem första varven är utan poäng. → There are no points on the first five laps.
Sedan får den som är först över linjen 1 poäng, varje varv. → After that the first across the line gets 1 point, every lap.
Varvar du klungan får du 20 poäng, blir du varvad förlorar du 20. → Lap the bunch and you get 20 points, get lapped and you lose 20.
Välj några varv att spurta på och vila på hjul däremellan. → Pick a few laps to sprint and rest on a wheel in between.
Gå gärna direkt efter att någon annan har spurtat, då är farten lägre. → Go right after someone else has sprinted, when the pace is lower.
Ett par poäng räcker ofta långt, så ta dem du kan få billigt. → A few points often go a long way, so take the cheap ones.
Att jaga varje poäng. → Chasing every point.
Då är benen slut efter halva loppet. → Your legs will be gone by halfway.
Vartannat varv åker den som är sist över linjen ut. → Every second lap the last across the line is out.
När två är kvar avgör sista spurten. → When two are left, the final sprint decides it.
Ligg i främre halvan men inte först. → Stay in the front half but not first.
På hjul räcker ungefär 170 W. → On a wheel, about 170 W is enough.
Titta på kartan: den visar hur långt det är till nästa utslagning och vem som ligger sist. → Watch the map: it shows how far it is to the next elimination and who is last.
Flytta fram ett halvt varv före linjen, innan alla andra gör det. → Move up half a lap before the line, before everyone else does.
Att vänta för länge. → Waiting too long.
Från sista plats måste du köra utanpå, och det är längre väg i kurvan. → From last place you have to go around the outside, which is further in the turn.
Spurt var tionde varv ger 5, 3, 2 och 1 poäng till de fyra första. → A sprint every ten laps gives 5, 3, 2 and 1 points to the first four.
Sista spurten ger dubbelt. → The last sprint counts double.
Klockan ringer när det är dags. → The bell rings when it's time.
Ta då ett bra hjul nära täten. → Then find a good wheel near the front.
Spurta de sista 150 till 200 metrarna, med minst 345 W om du kan. → Sprint the last 150 to 200 metres, at 345 W or more if you can.
Vila på hjul direkt efteråt, runt 170 W. → Rest on a wheel straight afterwards, around 170 W.
Hoppa över en spurt om du är trött. → Skip a sprint if you're tired.
Spara till sista spurten, den är värd mest. → Save something for the last sprint, it's worth the most.
Att ta allt i första spurten. → Giving everything in the first sprint.
Loppet vinns av den som orkar hela vägen. → The race is won by whoever lasts the distance.
Åtta par kör mot varandra, och bara en i varje par tävlar åt gången. → Eight pairs race each other, with only one rider from each pair racing at a time.
Du kör ett varv, kör ikapp din partner som rullar högt upp i banan och slungar in hen. → You ride one lap, catch your partner who is rolling high on the track and sling them in.
Du kör två varv, kör ikapp din partner som rullar högt upp i banan och slungar in hen. → You ride two laps, catch your partner who is rolling high on the track and sling them in.
Sedan vilar du tills partnern har kört ett varv. → Then you rest until your partner has done one lap.
Sedan vilar du tills partnern har kört två varv. → Then you rest until your partner has done two laps.
Spurt var tionde varv ger 5, 3, 2 och 1 poäng, dubbelt i sista. → A sprint every ten laps gives 5, 3, 2 and 1 points, double in the last.
Varvar ni klungan får ni 20 poäng, blir ni varvade förlorar ni 20. → Lap the bunch and you both get 20 points, get lapped and you lose 20.
Kör för fullt när det står KÖR, ungefär 300 W eller mer. → Go flat out when it says GO, about 300 W or more.
Det tar omkring 20 sekunder. → It takes about 20 seconds.
När du har kört ett varv håller du farten de sista metrarna fram till din partner. → After one lap, hold your speed for the last few metres up to your partner.
När du har kört två varv håller du farten de sista metrarna fram till din partner. → After two laps, hold your speed for the last few metres up to your partner.
Trampa riktigt lätt när det står VILA. → Pedal really easily when it says REST.
Rutan räknar ned till nästa växling. → The box counts down to the next change.
Partnern är lika stark som du och kör vidare där du lämnar över, så varje meter du vinner räknas. → Your partner is as strong as you and carries on where you hand over, so every metre you gain counts.
Att trampa hårt under vilan. → Pedalling hard during the rest.
Då räcker inte benen till de sista varven. → Your legs won't last for the final laps.
Sex cyklister ligger på rad bakom en motorcykel som ökar farten i tre varv. → Six riders line up behind a motorbike that speeds up over three laps.
Startplatsen lottas. → Starting positions are drawn at random.
När motorcykeln kör av är det tre varv kvar och fritt fram. → When the motorbike pulls off there are three laps to go and it's wide open.
Sitt lugnt på hjul bakom motorcykeln, det går inte att köra om där. → Sit calmly on the wheel behind the motorbike, there's no passing there.
Ligger du långt bak, börja flytta fram när det är två varv kvar. → If you're far back, start moving up with two laps to go.
Ligger du långt fram, vänta till sista varvet och ge sedan allt, 345 W eller mer. → If you're near the front, wait for the last lap and then give it everything, 345 W or more.
Att spurta så fort motorcykeln kör av. → Sprinting as soon as the motorbike pulls off.
Tre varv är för långt för full spurt. → Three laps is too long for a full sprint.
Du och en motståndare startar på var sin sida av banan och kör 4 km, 16 varv. → You and an opponent start on opposite sides of the track and ride 4 km, 16 laps.
Bäst tid vinner. → Best time wins.
Kör någon ikapp den andra är loppet slut. → If one catches the other, the race is over.
Starta kontrollerat. → Start under control.
Första varvet känns alltid lätt. → The first lap always feels easy.
Håll jämnt tryck, ungefär 230 W på den här distansen. → Hold a steady effort, about 230 W over this distance.
Det finns inget hjul att vila på. → There's no wheel to rest on.
Titta vid stoppuret: grönt med plus betyder att du leder, rött med minus att du ligger efter. → Look by the clock: green with a plus means you lead, red with a minus means you're behind.
Försök hålla varvtiderna lika. → Try to keep your lap times even.
Öka de sista två varven. → Speed up over the last two laps.
Att starta för hårt och tappa farten efter halva loppet. → Starting too hard and fading at halfway.
Åtta cyklister lottas i par och kör förföljelse över 4 km. → Eight riders are drawn in pairs and ride a pursuit over 4 km.
Vinnaren går vidare, förloraren åker ut. → The winner goes through, the loser is out.
Förlorar du semifinalen kör du om brons. → Lose the semi-final and you race for bronze.
Kör varje heat som en vanlig förföljelse, ungefär 230 W med jämnt tryck. → Ride each heat as a normal pursuit, about 230 W at a steady effort.
Leder du klart i slutet kan du släppa lite och spara ben till nästa heat. → If you're well ahead near the end, you can ease off and save your legs for the next heat.
Välj 1 eller 2 km om du vill köra hela turneringen i ett svep. → Choose 1 or 2 km if you want to ride the whole tournament in one go.
Annars kan du dela upp den, den sparas. → Otherwise you can split it up, it is saved.
Att tömma sig helt i kvartsfinalen fast du leder stort. → Emptying the tank in the quarter-final when you already have a big lead.
Scratch, temporace, utslagning och poänglopp i följd. → Scratch, tempo race, elimination and points race in a row.
Seger i något av de tre första ger 40 poäng, tvåan får 38, trean 36 och så vidare. → Winning any of the first three gives 40 points, second gets 38, third 36 and so on.
I poängloppet läggs spurtpoängen till, och flest poäng totalt vinner. → In the points race the sprint points are added, and most points overall wins.
Jämna placeringar slår en seger och ett dåligt lopp. → Consistent placings beat one win and one bad race.
Lägg krutet på utslagningen, där är det lätt att åka ut tidigt. → Put your effort into the elimination, where it's easy to go out early.
Räkna inför poängloppet: är du nära täten räcker det med några bra spurter. → Do the sums before the points race: if you're near the top, a few good sprints are enough.
Du kan vila mellan loppen, ställningen sparas. → You can rest between races, the standings are saved.
Att tömma sig helt i scratchen när tre lopp återstår. → Emptying the tank in the scratch race with three races to go.
Med bara puls: → With heart rate only:
pulsen hinner inte upp och ned på så kort tid, så appen räknar upp watten lite när det är din tur. → heart rate can't rise and fall that quickly, so the app boosts your power a little when it's your turn.
börja dina spurter lite tidigare, för pulsen ligger några sekunder efter benen. → start your sprints a little earlier, because heart rate lags a few seconds behind your legs.
Reglerna → The rules
Så kör du → How to ride it
Vanligaste misstaget: → Most common mistake:
Kort → Short
Halva distansen eller mindre → Half the distance or less
Full längd → Full length
Som på VM och OS → As at the Worlds and the Olympics
Du och {} → You and {}
DU OCH {} → YOU AND {}
{} och {} → {} and {}
Kvartsfinal → Quarter-final
Semifinal → Semi-final
Bronsheat → Bronze heat
Kvartsfinaler → Quarter-finals
Semifinaler → Semi-finals
Final och brons → Final and bronze
Final eller brons → Final or bronze
Dölj → Hide
Varje varv → Every lap
Vartannat varv → Every second lap
Hur långt? → How far?
Hur ofta vill ni växla? → How often do you want to change?
klar → done
Totalt ca 60 min cykling. → About 60 min of riding in total.
Plats 1 ger 40 poäng, sedan 38, 36 och så vidare i de tre första loppen. → Place 1 gives 40 points, then 38, 36 and so on in the first three races.
I poängloppet läggs poängen ihop. → In the points race the points are added up.
Motorcykelns fart anpassas efter din FTP, högst 50 km/h. → The motorbike's speed is adapted to your FTP, 50 km/h at most.
Du kör ungefär halva tiden och vilar resten, alltså intervaller på ungefär 25 sekunder. → You ride about half the time and rest the other half, so intervals of about 25 seconds.
Åker du ut är loppet slut för dig, så hur länge det varar beror på hur länge du klarar dig. → If you're eliminated your race is over, so how long it lasts depends on how long you survive.
Bästa tiden sparas för varje distans. → Your best time is saved for each distance.
Fortsätt cupen: {}, 4 km → Continue the cup: {}, 4 km
Fortsätt omnium: {} → Continue omnium: {}
Starta en ny cup → Start a new cup
Starta om från första loppet → Restart from the first race
Starta {} → Start {}
Förföljelsecup, {} → Pursuit cup, {}
Förföljelse 4 km → Pursuit 4 km
Förföljelsecup 4 km → Pursuit cup 4 km
Scratch 5 km → Scratch 5 km
Temporace 5 km → Tempo race 5 km
Utslagning 5 km → Elimination 5 km
Poänglopp 5 km → Points race 5 km
Parlopp 5 km → Madison 5 km
Omnium: {} → Omnium: {}
Kör! → Go!
KÖR! → GO!
KÖR → GO
Vila! → Rest!
VILA → REST
VILA! → REST!
{} försöker varva klungan! → {} is trying to lap the bunch!
Du är utslagen → You are eliminated
{} är utslagen. → {} is eliminated.
8 kvar → 8 left
+5 poäng! → +5 [point|points]!
{} tog 3 poäng åt er! → {} took 3 [point|points] for your pair!
{} tog poängen → {} took the point
{} tog spurten → {} took the sprint
Motorcykeln kör av. → The motorbike pulls off.
Tre varv kvar! → Three laps to go!
Sista spurten: dubbla poäng! → Final sprint: double points!
Poängspurt om ett varv → Points sprint in one lap
Du har varvat klungan! → You have lapped the bunch!
Ni har varvat klungan! → You have lapped the bunch!
{} har varvat klungan → {} has lapped the bunch
{} har varvat klungan, +20 poäng → {} has lapped the bunch, +20 points
Klungan varvade dig. → The bunch lapped you.
Klungan varvade er. → The bunch lapped you.
Klungan varvade dig, −20 poäng. → The bunch lapped you, −20 points.
Klungan varvade er, −20 poäng. → The bunch lapped you, −20 points.
Häng på! → Hang on!
Du körde ikapp! → You caught them!
Du blev upphunnen → You were caught
ut, 8:a → out, §
+1 varv → +1 [lap|laps]
−1 varv → −1 [lap|laps]
12 p → 12 pts
Håll dig på hjul och nära täten → Stay on a wheel and near the front
Före {} med 1,2 s → Ahead of {} by 1,2 s
Efter {} med 1,2 s → Behind {} by 1,2 s
du leder → you lead
du ligger efter → you're behind
Lugnare start, det är 4 km → Easier start, it's 4 km
Allt du har kvar! → Everything you have left!
Öka lite, du ligger efter → Speed up a little, you're behind
Jämnt tryck hela vägen → Steady effort all the way
Personbästa 4 km: 5:12 → Personal best 4 km: 5:12
Första tiden på 4 km blir ditt personbästa → Your first time over 4 km becomes your personal best
Plats 3 av 12 kvar → Place 3 of 12 left
Din plats → Your place
Bara ni två kvar. → Just the two of you left.
Vinn spurten! → Win the sprint!
Du ligger SIST, kör om någon! → You are LAST, pass someone!
Du ligger sist. → You're last.
Börja flytta dig framåt → Start moving up
Bara en bakom dig, ta en plats till → Only one behind you, gain another place
Håll din plats över linjen → Hold your place across the line
Bra läge, spara kraft på hjul → Good position, save energy on a wheel
Utslagning om 120 m → Elimination in 120 m
Sist nu: {} → Last now: {}
Vila. → Rest.
{} kör → {} is riding
NU → NOW
Din tur om → Your turn in
{} kommer, gör dig redo! → {} is coming, get ready!
{} spurtar mot mål! → {} is sprinting for the line!
Vila och trampa lätt. → Rest and spin easy.
Din tur om 12 s → Your turn in 12 s
Din tur → Your turn
BYT → SWAP
Till mål → To the finish
Kvar att köra → Left to ride
Växla → Change
Hela vägen in i mål! → All the way to the line!
Växlar! → Changing!
För fullt! → Flat out!
80 m kvar → 80 m to go
Håll farten, 40 m fram till {} → Hold your speed, 40 m up to {}
Växla med {} → Change with {}
Spurt om 120 m → Sprint in 120 m
Spurt om 3 varv → Sprint in 3 [lap|laps]
Ledare: {} 12 p → Leader: {} 12 pts
Ledare: {} → Leader: {}
ni → you
5 poäng → 5 [point|points]
Poäng om 120 m → Points in 120 m
Nästa spurt om 3 varv → Next sprint in 3 [lap|laps]
Första poängen om 3 varv → First point in 3 [lap|laps]
Rullande start → Rolling start
Spurta mot linjen! → Sprint for the line!
För långt bak, spara till nästa → Too far back, save it for the next one
Flytta fram, spurten kommer → Move up, the sprint is coming
Återhämta dig på hjul → Recover on a wheel
Sitt på hjul och välj dina spurter → Stay on a wheel and pick your sprints
Bakom motorcykeln, plats 3 → Behind the motorbike, place 3
Stanna på hjul, farten ökar → Stay on the wheel, the pace is rising
Välj rätt ögonblick och kör utanpå → Pick your moment and go around the outside
Motorcykeln kör av om 300 m → Motorbike pulls off in 300 m
300 m till mål → 300 m to the finish
Du lottades till startplats 3 → You were drawn in starting position 3
Flytta fram mot täten nu → Move up towards the front now
3 varv kvar → 3 [lap|laps] to go
Du drar klungan. → You're pulling the bunch.
Släpp lite så kör nästa fram → Ease off and the next rider comes through
motorcykeln → the motorbike
Startplats 3 → Starting position 3
Omniet ligger kvar, så du kan köra om det här loppet via Tävla. → The omnium is still saved, so you can redo this race via Race.
Cupen ligger kvar, så du kan köra om heatet via Tävla. → The cup is still saved, so you can redo the heat via Race.
Vinnare → Winner
Utslagen → Eliminated
Upphunnen → Caught
Så nära! → So close!
Nytt personbästa på 4 km, 1,2 s snabbare än förut. → New personal best over 4 km, 1,2 s faster than before.
Ditt personbästa på 4 km är 5:12. → Your personal best over 4 km is 5:12.
Din första tid på 4 km är satt. → Your first time over 4 km is set.
Du är i final! → You're in the final!
Du är vidare! → You're through!
Du kör om brons → You race for bronze
Nästa heat: {} mot {}. → Next heat: {} against {}.
Cupen sparas, så du kan vila och fortsätta när du vill via Tävla. → The cup is saved, so you can rest and continue whenever you like via Race.
Kör {} → Ride {}
Du vann cupen! → You won the cup!
Silver i cupen! → Silver in the cup!
Brons i cupen! → Bronze in the cup!
Fyra i cupen → Fourth in the cup
Utslagen i kvartsfinalen → Out in the quarter-final
Omnium efter 2 av 4 → Omnium after 2 of 4
Nästa lopp: {}. → Next race: {}.
Ställningen sparas, så du kan vila och fortsätta när du vill via Tävla. → The standings are saved, so you can rest and continue whenever you like via Race.
Nästa: {} → Next: {}
Du vann omniet! → You won the omnium!
Pallplats i omniet! → Podium in the omnium!
Plats 5 i omniet → Place 5 in the omnium
I poängloppet räknas poängen från de tre första loppen in, så det här är slutställningen. → The points race includes the points from the first three races, so these are the final standings.
Du körde 10 av parets 20 km och växlade in {} 12 gånger. → You rode 10 of your pair's 20 km and swapped {} in 12 [time|times].
du klarade 12 varv → you survived 12 [lap|laps]
Körde ikapp → Caught the opponent
Resultat → Results
Cyklist → Rider
Start och varvning → Start and lap line
Följ mig → Follow me
Hela rutten → Full route
Band → Band
Enfärgad → Plain
Delad → Split
Ränder → Hoops
Diagonal → Sash
Tröja → Jersey
Mönster → Pattern
Byxor → Shorts
Strumpor → Socks
Skor → Shoes
Hjälm → Helmet
Hud → Skin
Cykel → Bike
Ram → Frame
Gaffel och flaska → Fork and bottle
Fälgar → Rims
Styre och sadel → Bars and saddle
Svart → Black
Grå → Grey
Silver → Silver
Vit → White
Röd → Red
Vinröd → Burgundy
Gul → Yellow
Grön → Green
Mörkgrön → Dark green
Turkos → Turquoise
Ljusblå → Light blue
Blå → Blue
Marinblå → Navy
Lila → Purple
Rosa → Pink
Mycket ljus → Very light
Ljus → Light
Mellanljus → Medium light
Mellan → Medium
Mörk → Dark
Mycket mörk → Very dark
Himmel → Sky
Blågul → Blue and yellow
Skog → Forest
Kolsvart → Jet black
Tröjan är enfärgad. → The jersey is plain.
Välj ett mönster för att färgen ska synas. → Choose a pattern for the colour to show.
Egen färg → Custom colour
Egen färg: {} → Custom colour: {}
Tröjans mönster → Jersey pattern
Färg: {} → Colour: {}
Färdiga → Ready-made
3D-bilden kunde inte visas, men färgerna sparas. → The 3D view couldn't be shown, but your colours are saved.
Det sparade passet passar inte banan → The saved session doesn't match the route
Morgon → Morning
Dag → Day
Kvällssol → Evening sun
Dis → Haze
Regn → Rain
Min cyklist → My rider
Vad vill du träna? → What do you want to train?
Föreslagna rutter → Suggested routes
Vilket lopp? → Which race?
Vilken sorts etapplopp? → What kind of stage race?
Hur många etapper? → How many stages?
Färre etapper → Fewer stages
Fler etapper → More stages
Hur lång tid har du? → How much time do you have?
Vilken bana? → Which route?
Vilket banlopp? → Which track race?
Hur starkt motstånd? → How strong are your opponents?
Ryttarnas styrka utgår från din FTP och vikt. → The riders' strength is based on your FTP and weight.
På Medel är fältet ungefär lika starkt som du, på Extra lätt är det drygt 20 % svagare. → On Medium the field is about as strong as you, on Extra easy it's just over 20 % weaker.
Ditt lopp → Your race
Startfältet → The field
Lotta nytt startfält → Draw a new field
Dagsformen lottas när loppet startar, så samma ryttare kan vara stark en dag och tom nästa. → Form on the day is drawn when the race starts, so the same rider can be strong one day and empty the next.
Min utveckling → My progress
Inställningar → Settings
Din profil → Your profile
Vilopuls → Resting heart rate
Vikt inkl. cykel (kg) → Weight incl. bike (kg)
FTP, ungefär (W) → FTP, approx. (W)
Tröskelpuls (tom = räknas ut) → Threshold heart rate (empty = calculated)
Pulsläge: justera watt (%) → Heart rate mode: adjust power (%)
Namn (visas i utmaningar) → Name (shown in challenges)
Vet du inte din FTP? → Don't know your FTP?
Kör Kalibrera puls eller FTP-test under Träna. → Do Calibrate heart rate or FTP test under Train.
Eller välj det som passar bäst, så uppskattas den från vikten: → Or choose what fits you best, and it's estimated from your weight:
Röst under passet → Voice guide
Rösten är telefonens egen talsyntes, så den låter bara så bra som rösterna du har i telefonen. → The voice is your phone's own speech synthesis, so it only sounds as good as the voices on your phone.
På iPhone: Inställningar, Hjälpmedel, Uppläst innehåll, Röster, Engelska. → On iPhone: Settings, Accessibility, Spoken Content, Voices, English.
Ladda ner till exempel "Daniel (Förbättrad)" eller "Malcolm (Premium)". → Download for example "Daniel (Enhanced)" or "Malcolm (Premium)".
Ladda sedan om appen och välj rösten här ovanför. → Then reload the app and choose the voice above.
Grafik och film → Graphics and video
Gäller alla rutter. → Applies to all routes.
Ljuset går också att byta under passet, men inte i velodromen. → You can also change the light during the session, but not in the velodrome.
Film från vägen → Video of the road
Rutt → Route
Satellitbilder: Copernicus Sentinel-2 (ESA), sommaren 2023. → Satellite images: Copernicus Sentinel-2 (ESA), summer 2023.
Höjddata: Mapzen Terrain Tiles via AWS Open Data. → Elevation data: Mapzen Terrain Tiles via AWS Open Data.
Städernas hus, gator, vatten och träd samt stigarna vid Hellasgården: © OpenStreetMaps bidragsgivare och Overture Maps Foundation. → Buildings, streets, water and trees in the cities and the trails at Hellasgården: © OpenStreetMap contributors and Overture Maps Foundation.
Rutterna är bearbetade GPS-spår av de verkliga vägarna. → The routes are processed GPS tracks of the real roads.
Ryttarna är påhittade. → The riders are fictional.
Människorna i Stockholm: Microsoft Rocketbox (MIT), via rocketbox-threejs. → The people in Stockholm: Microsoft Rocketbox (MIT), via rocketbox-threejs.
Blad och bark: ez-tree av Daniel Greenheck (MIT). → Leaves and bark: ez-tree by Daniel Greenheck (MIT).
Sidor → Pages
Träna → Train
Träna eller tävla → Train or race
Lopp mot andra ryttare → Race against other riders
Hela sidan → Full page
Etapp → Stage
Sista → Last
Tävla → Race
Cykla → Ride
106 slag = → 106 bpm =
Ansluten till {} (watt/kadens). → Connected to {} (power/cadence).
Ansluten till {} (kadens). → Connected to {} (cadence).
Ansluten till {} (puls). → Connected to {} (heart rate).
Utveckling → Progress
Klar → Done
Laddar cyklisten … → Loading the rider …
Visa cyklisten som den ser ut i → Show the rider as it looks in
Nya grafiken → New graphics
Stora siffror → Big numbers
Ljud av eller på → Sound on or off
Byt ljus → Change light
Byt kamera → Change camera
Kamera → Camera
Byt vy → Change view
Spola fram → Fast-forward
Hoppa till nästa intervall → Skip to the next interval
Pausa → Pause
Avsluta → Stop
Zooma in → Zoom in
Zooma ut → Zoom out
Höjdprofil → Elevation profile
Avstånd i loppet. → Gaps in the race.
Tryck för hela ställningen. → Tap for the full standings.
Puls just nu: → Heart rate right now:
Spara → Save
Ungefär → About
Kungliga slottet → The Royal Palace
Ett av Europas största slott, över 600 rum → One of Europe's largest palaces, over 600 rooms
Nobelpristagarna bor här i december → The Nobel laureates stay here in December
Vit marmor och guld i jugend från 1908 → White marble and gold, Art Nouveau from 1908
Paradgatan som blev klar till utställningen 1897 → The grand avenue completed for the 1897 exhibition
Heimdall, Frigg, Freja och Tor vaktar bron → Heimdall, Frigg, Freyja and Thor guard the bridge
Nordiska museet → The Nordic Museum
Ser ut som ett renässansslott, öppnade 1907 → Looks like a Renaissance palace, opened in 1907
Vasamuseet → The Vasa Museum
Skeppet sjönk 1628 och bärgades 1961 → The ship sank in 1628 and was raised in 1961
Mitt emot Gröna Lund, öppnade 2013 → Opposite Gröna Lund, opened in 2013
Tivoli vid vattnet sedan 1883 → Amusement park by the water since 1883
Världens äldsta friluftsmuseum, 1891 → The world's oldest open-air museum, 1891
Rosendals slott → Rosendal Palace
Karl XIV Johans lustslott från 1820-talet → Karl XIV Johan's summer palace from the 1820s
155 meter högt, från 1967 → 155 metres tall, from 1967
Fontänen mitt på Östermalm → The fountain in the middle of Östermalm
Stureplan och Svampen → Stureplan and the Mushroom
Betongsvampen har varit mötesplats sedan 1937 → The concrete mushroom has been a meeting place since 1937
Två torn från 1920-talet, Nordens första skyskrapor → Two towers from the 1920s, the first skyscrapers in the Nordics
Konserthuset → The Concert Hall
Den blå byggnaden där Nobelprisen delas ut → The blue building where the Nobel Prizes are awarded
Fem höghus på rad från 1950- och 60-talen → Five high-rises in a row from the 1950s and 60s
Glasobelisken är 37 meter hög → The glass obelisk is 37 metres tall
Stadshuset → The City Hall
Tornet är 106 meter, med tre kronor i toppen → The tower is 106 metres, topped by three crowns
Riksdagen → The Parliament
På Helgeandsholmen mitt i strömmen → On Helgeandsholmen, in the middle of the stream
Sveriges kungar ligger begravda här → The kings of Sweden are buried here
Här står Sankt Göran och draken → Home of Saint George and the Dragon
Stadens äldsta torg, med de färgglada köpmanshusen → The oldest square in the city, with its colourful merchants' houses
Tyska kyrkan → The German Church
Spiran är 96 meter hög → The spire is 96 metres tall
Handelshusen från 1600-talet på rad längs kajen → 17th century trading houses lined up along the quay
Tivoli, huvudentrén → Tivoli, main entrance
Porten på Vesterbrogade är från 1890 → The gate on Vesterbrogade dates from 1890
Obelisken utanför Hovedbanegården, från 1797 → The obelisk outside the central station, from 1797
Den första av sjöarna, Planetariet ligger vid kanten → The first of the lakes, with the Planetarium at its edge
Svanbåtarna ligger vid Dronning Louises Bro → The swan boats are moored by Dronning Louises Bro
En av världens mest cyklade gator → One of the world's busiest streets for cycling
Den längsta sjön, stadens löparslinga → The longest lake, the city's running loop
Stjärnformad fästning från 1660-talet → Star-shaped fortress from the 1660s
Den lille havfrue → The Little Mermaid
Har suttit på sin sten sedan 1913 → Has been sitting on her rock since 1913
Gudinnan Gefion plöjer med sina fyra oxar → The goddess Gefion ploughs with her four oxen
Kungafamiljens fyra palats, Marmorkirken bakom → The royal family's four palaces, with the Marble Church behind
Solsidan med de färgglada husen från 1600- och 1700-talet → The sunny side with its colourful 17th and 18th century houses
Här bodde H.C. Andersen i nästan 20 år → Hans Christian Andersen lived here for almost 20 years
Christian V till häst mitt på torget → Christian V on horseback in the middle of the square
Det vita hotellet mot torget → The white hotel facing the square
Varuhuset från 1893, Det Kongelige Teater mittemot → The department store from 1893, opposite the Royal Danish Theatre
Folketinget, Köpenhamns högsta torn → The Danish parliament, the tallest tower in Copenhagen
Återuppbyggs efter branden 2024, här står drakspiran redan på plats → Being rebuilt after the fire in 2024, here the dragon spire is already back
400 trappsteg, de sista på utsidan av spiran → 400 steps, the last ones on the outside of the spire
Vallarna från 1600-talet → The ramparts from the 17th century
Över hamninloppet → Across the harbour
Öppnade 1843, åkturerna syns över trädtopparna → Opened in 1843, the rides rise above the treetops
Rådhuset → The City Hall
Tornet är 105,6 meter högt → The tower is 105,6 metres tall
Borgen har vaktat fjorden sedan omkring 1300 → The castle has guarded the fjord since around 1300
Här ligger Kvadraturen, rutnätsstaden från 1624 → This is Kvadraturen, the grid city from 1624
Operaen → The Opera House
Taket är ett marmorgolv som man får gå på, öppnade 2008 → The roof is a marble floor you can walk on, opened in 2008
Tolv smala höghus på rad som en streckkod → Twelve narrow high-rises in a row like a barcode
Från containerhamn till bostäder och havsbad → From container port to homes and sea bathing
13 våningar som lutar sig mot fjorden, öppnade 2021 → 13 floors leaning towards the fjord, opened in 2021
Huvudbiblioteket med sitt utskjutande tak, öppnade 2020 → The main library with its overhanging roof, opened in 2020
Tigern på torget är från stadens tusenårsjubileum → The tiger in the square dates from the city's thousandth anniversary
Invigd 1697 → Consecrated in 1697
Norges parlament sedan 1866 → Norway's parliament since 1866
Aulan har Edvard Munchs målningar → The ceremonial hall has Edvard Munch's paintings
Ibsen och Bjørnson står utanför → Ibsen and Bjørnson stand outside
Det kongelige slott → The Royal Palace
Karl Johan sitter till häst framför slottet → Karl Johan sits on horseback in front of the palace
Vigelandsparken → The Vigeland Park
Längst in står Monolitten, 121 människor i ett enda granitblock → At the far end stands the Monolith, 121 people in a single block of granite
Stadens långa shoppinggata → The city's long shopping street
Alla norska böcker finns här → Every Norwegian book is here
Ett gammalt varv som blev strandpromenad → An old shipyard turned waterfront promenade
Nordens största konstmuseum, här finns Skrik → The largest art museum in the Nordics, home of The Scream
Nobels fredspris delas ut här varje december → The Nobel Peace Prize is awarded here every December
Gamla tullhuset från 1845 → The old customs house from 1845
Här lägger färjorna till, och kryssningsfartygen på andra sidan → Where the ferries dock, with cruise ships on the other side
Den gula tidskulan faller klockan ett varje dag → The yellow time ball drops at one o'clock every day
Öppnade 1932. → Opened in 1932.
Sydneyborna kallar den Klädhängaren → Sydneysiders call it the Coathanger
Ansiktet har skrattat vid ingången sedan 1935 → The face has been laughing at the entrance since 1935
Viken med utsikt mot bron och city → The bay with a view of the bridge and the city
Operahuset → The Opera House
Ritat av dansken Jørn Utzon, öppnade 1973 → Designed by the Dane Jørn Utzon, opened in 1973
Stadens äldsta kvarter, från 1788 → The oldest quarter in the city, from 1788
Vridet glastorn på 271 meter, öppnade 2020 → Twisting glass tower of 271 metres, opened in 2020
Gamla ullmagasin på pålar som nu är teatrar → Old wool stores on piles, now theatres
Gammal containerhamn som blev park och skyskrapor → Old container port turned into a park and skyscrapers
Stadshuset från 1889 → The town hall from 1889
Saluhall från 1898 med kopparkupoler → Market hall from 1898 with copper domes
309 meter högt, stadens högsta torn → 309 metres tall, the city's tallest tower
Klocktornet togs ner under kriget och sattes upp igen → The clock tower was taken down during the war and put back up
Biblioteket öppnade 1826 → The library opened in 1826
Här bodde straffångarna på 1820-talet → The convicts lived here in the 1820s
S:t Mary's Cathedral → St Mary's Cathedral
Spirorna blev klara först år 2000 → The spires weren't finished until 2000
Delstatens konstmuseum → The state art museum
Utsikten som alla fotograferar, med Operahuset framför bron → The view everyone photographs, with the Opera House in front of the bridge
Ön var fängelse innan den blev fästning → The island was a prison before it became a fortress
Botaniska trädgården → The Botanic Garden
Australiens äldsta, från 1816 → Australia's oldest, from 1816
Operahusets segel → The sails of the Opera House
Över en miljon vita kakelplattor → More than a million white tiles
Nackareservatet → Nacka nature reserve
Friluftsgården i Nackareservatet, start och mål på varvet → The outdoor centre in the Nacka nature reserve, where the lap starts and finishes
Stigen går nära strandkanten → The trail runs close to the shore
Första stigen norr om vägen → The first trail north of the road
250 meter genom skogen → 250 metres through the forest
Norr om Källtorpssjön → North of lake Källtorpssjön
En av de längsta stigarna i området → One of the longest trails in the area
Ner mot Källtorpssjöns östra sida → Down towards the eastern side of lake Källtorpssjön
In bland stigarna öster om sjön → In among the trails east of the lake
Slingrar sig österut → Winds its way east
Första av flera stigar med agentnamn → The first of several trails with spy names
Täta kurvor, håll blicken långt fram → Tight turns, keep looking far ahead
Hela vägen tillbaka västerut → All the way back west
Mossad, Säpö och KGB följer tätt på varandra → Mossad, Säpö and KGB follow one after another
Sista stigen, en dryg kilometer hem till Hellasgården → The last trail, just over a kilometre home to Hellasgården
Kör ensam → Ride alone
Bara du och vägen. → Just you and the road.
Sällskap → Company
Kör bredvid dig i din takt och pratar lite på vägen. → Rides beside you at your pace and chats a little along the way.
Håller tempot → Sets the pace
Kör precis så hårt som passet kräver. → Rides exactly as hard as the session asks for.
Väntar in dig om du tappar. → Waits for you if you drop back.
Jaga ikapp → Chase it down
Drar iväg i varje block. → Rides off in every block.
Ligg i målzonen så hinner du ikapp innan blocket är slut. → Stay in the target zone and you'll catch up before the block ends.
Turas om att dra → Take turns pulling
Ni delar på jobbet i blocken: kamraten drar, sedan är det din tur. → You share the work in the blocks: your companion pulls, then it's your turn.
Jaga ditt PR → Chase your PR
Ditt bästa pass på rutten kör framför dig som en hare. → Your best ride on the route goes ahead of you as a pacer.
Vad heter kamraten? → What's your companion's name?
Du har inget PR på {} än. → You have no PR on {} yet.
Kör passet, så blir det haren nästa gång. → Ride the session and it becomes your pacer next time.
Ditt PR på {}: {} på {}, från den {}. → Your PR on {}: {} in {}, from {}.
Det är ett demopass. → It is a demo session.
Ditt längsta pass på {} är {} på {}, från den {}. → Your longest ride on {} is {} in {}, from {}.
Haren kör så långt, sedan är du ensam. → The pacer goes that far, then you're on your own.
Ditt PR → Your PR
Du är förbi ditt PR → You have passed your PR
Ditt PR är förbi dig, ta det tillbaka → Your PR has passed you, take it back
Ditt PR slutar här. → Your PR ends here.
Du är 5 m före. → You are 5 m ahead.
Du är 5 m efter. → You are 5 m behind.
Nu kör du längre än du gjort här förut! → You're now riding further than you ever have here!
Ta mig om du kan! → Catch me if you can!
Nu drar jag! → I'm off!
Häng på, jag sticker! → Come on, I'm going!
Du tog mig! → You got me!
Snyggt jobbat. → Nice work.
Ikapp! → Caught!
Starkt. → Strong.
Där satt den! → There it is!
Din tur att dra! → Your turn to pull!
Jag är bakom, kör du! → I'm behind you, go!
Jag tar över, sitt bakom. → I'll take over, sit in behind.
Min tur, vila benen lite. → My turn, rest your legs a little.
Jag höll undan. → I stayed away.
Nästa tar du! → You'll get the next one!
Nära! → Close!
En gång till. → One more time.
Skönt att köra ihop. → Nice to ride together.
Kul att du är med i dag! → Good to have you along today!
Då rullar vi i gång. → Let's get rolling.
Bra kört i dag! → Great riding today!
Nu rullar vi ner. → Let's cool down.
Klart! → Done!
Snurra benen lätt nu. → Spin the legs easy now.
Skönt, andas lite. → Nice, take a breath.
Snyggt block! → Nice block!
Drick något. → Have a drink.
Vila ordentligt nu. → Rest properly now.
Nu kör vi! → Here we go!
Jag är här. → I'm right here.
Kom igen, det här tar vi ihop. → Come on, we'll do this together.
Nytt block. → New block.
Hitta rytmen. → Find your rhythm.
Snart klart, håll i! → Nearly done, hold on!
Lite till, sedan vila! → A little more, then rest!
Brant här! → Steep here!
Korta tramptag. → Quick, light pedalling.
Uff, den här backen känns. → Ouch, I can feel this climb.
Fin väg det här. → Lovely road, this.
Hur känns benen? → How are the legs?
Glöm inte att dricka. → Remember to drink.
Du ser stark ut. → You look strong.
Jämnt och fint, precis så. → Nice and steady, just like that.
Släpp ner axlarna. → Drop your shoulders.
Vi håller det här tillsammans. → We'll hold this together.
mot ditt PR → vs your PR
Mot ditt PR → Against your PR
3 av 5 → 3 of 5
till {} → to {}
{} drar iväg! → {} is off!
Jaga {}! → Chase {}!
Din tur att dra, håll jämnt tryck → Your turn to pull, keep it steady
{} drar, häng med → {} is pulling, stay with it
5 m före → 5 m ahead
5 m efter → 5 m behind
Du tog haren! → You beat the pacer!
Haren höll undan den här gången. → The pacer stayed away this time.
När du slutade, efter {}. → When you stopped, after {}.
Du jagade {} → You chased {}
Ikapp 3 av 5 → Caught 3 of 5
Alla! → All of them!
Dags att höja målet? → Time to raise the target?
Ligg i målzonen hela blocket, så hinner du. → Stay in the target zone for the whole block and you'll make it.
Du och {} delade på jobbet → You and {} shared the work
3 förningar → 3 [pull|pulls]
Så många gånger var det din tur att dra. → That's how many times it was your turn to pull.
Nytt PR på {}: → New PR on {}:
{} på {}. → {} in {}.
Det kan du jaga nästa gång. → You can chase it next time.
Fälttest → Field test
En fast sträcka där du ger allt. → A fixed distance where you give it everything.
Sätt ett mål, träna några veckor och kör samma sträcka igen för att se hur mycket starkare du blivit. → Set a goal, train for a few weeks and ride the same distance again to see how much stronger you've become.
Watt per slag → Watts per beat
Watt i testet → Watts in the test
Tid på banan → Time on the course
Snittwatt i fälttestet, från wattmätare eller avläst på cykeln. → Average watts in the field test, from a power meter or read off the bike.
Fler watt betyder att du blivit starkare. → More watts means you've become stronger.
Snittwatt delat med snittpuls. → Average watts divided by average heart rate.
Stiger siffran får du ut mer kraft av varje hjärtslag. → If the number rises, you get more power out of every heartbeat.
10 min uppvärmning, testet och 5 min nedvarvning. → 10 min warm-up, the test and a 5 min cool-down.
Testet går inte att hoppa över. → The test can't be skipped.
Tryck ■ för att avsluta. → Press ■ to end.
Fälttest klart → Field test done
Ditt bästa test → Your best test
Ditt bästa test är i mål. → Your best test has finished.
Kör klart! → Finish the job!
mot bästa testet → vs your best test
Försiktigt → Cautious
Försiktigt +3 % → Cautious +3 %
Lagom +5 % → Moderate +5 %
Tufft +8 % → Tough +8 %
4 veckor → 4 weeks
Platt och utan tvära svängar, så tiden speglar det du orkar. → Flat with no sharp corners, so the time reflects what you can do.
Jämn stigning med låg fart, så varje extra watt syns i tiden. → Steady climb at low speed, so every extra watt shows in the time.
Svängar och backar gör att tiden varierar mer från gång till gång. → Corners and hills make the time vary more from one ride to the next.
Testet blir 5 km. → The test will be 5 km.
Testet blir 5 km på den valda rutten. → The test will be 5 km on the chosen route.
Banan är kortare än tiden du valt. → The course is shorter than the time you chose.
Längden ligger sedan fast, så att nästa test blir likadant. → The distance is then fixed, so your next test is the same.
Nästa test: {}, om 5 dagar. → Next test: {}, in 5 days.
Nästa test: {}, om 1 dag. → Next test: {}, in 1 day.
Dags att köra testet igen. → Time to ride the test again.
Dags för nytt fälttest → Time for a new field test
Samma bana varje gång, så att testerna går att jämföra. → The same course every time, so the tests can be compared.
Målet är nått! → Goal reached!
Sätt nytt mål härifrån → Set a new goal from here
Mål: 5 W → Goal: 5 W
cirka 5 → about 5
Utgångsläge {}: {} → Starting point {}: {}
Senast {}: watt saknas → Latest {}: watts missing
Senast {}: {} → Latest {}: {}
Senast {}. → Latest {}.
5 % av vägen till målet → 5 % of the way to the goal
Målet räknas i watt, och de saknas för ditt första test. → The goal is measured in watts, and they're missing for your first test.
Skriv in watten → Enter the watts
Du har kört 5 pass sedan sist. → You've done 5 [session|sessions] since then.
Hur mycket starkare vill du bli? → How much stronger do you want to get?
Testa igen efter → Test again after
Ditt träningsmål → Your training goal
Kör ett fälttest: en fast sträcka där du ger allt. → Ride a field test: a fixed distance where you give it everything.
Sedan sätter du ett mål och kör samma sträcka igen om några veckor, så ser du hur mycket starkare du blivit. → Then set a goal and ride the same distance again in a few weeks to see how much stronger you've become.
Kör testet igen → Ride the test again
Välj fälttest → Choose field test
Välj testet → Choose the test
Fälttest, {} 5 km → Field test, {} 5 km
5 W i snitt → 5 W average
5 W per slag → 5 W per beat
återhämtning 5 slag → recovery 5 beats
5 slag → 5 beats
Vad låg du på för watt under testet? → What watts did you hold during the test?
Läs av på cykeln → Read them off the bike
Tiden är omräknad från watten du skrev in, så den går att jämföra mellan testerna. → The time is recalculated from the watts you entered, so it can be compared between tests.
Utan wattmätare kommer farten från pulsen. → Without a power meter, your speed comes from your heart rate.
Den visar hur hårt du tog i, inte om du blivit starkare. → It shows how hard you pushed, not whether you've become stronger.
Skriv in watten så går testerna att jämföra. → Enter the watts so the tests can be compared.
I demoläget räknas testet inte in i din utveckling. → In demo mode the test doesn't count towards your progress.
Med bara puls behöver du läsa av watten på cykeln under testet och skriva in den efteråt, annars går testerna inte att jämföra. → With heart rate only, you need to read the watts off the bike during the test and enter them afterwards, otherwise the tests can't be compared.
Byt bana eller längd → Change course or distance
Tillbaka till mitt mål → Back to my goal
Testet är maximalt hårt. → The test is an all-out effort.
Har du hjärtbesvär eller är osäker, prata med läkare först. → If you have heart problems or are unsure, talk to a doctor first.
Testet börjar! → The test starts!
Allt du har till mål → Everything you've got to the finish
I mål på 5:00 → Finished in 5:00
Halva sträckan klar. → Halfway there.
Håll i! → Hold on!
Sista kilometern. → Last kilometre.
Allt du har nu! → Everything you've got now!
Håll igen lite i början, du ska hålla hela vägen → Hold back a little at first, you need to last all the way
Allt du har, hela vägen in! → Everything you've got, all the way in!
Hitta ett tryck du precis kan hålla → Find an effort you can only just hold
Håll trycket uppe, öka om du kan → Keep the pressure up, build if you can
Testtid → Test time
snitt 5 W → average 5 W
Block 1 av 2 → Block 1 of 2
Fälttest 2×8 min → Field test 2×8 min
Fälttest, {} 2×8 min → Field test, {} 2×8 min
Fälttest {} 2×8 min → Field test {} 2×8 min
Det bästa blocket räknas i jämförelsen. → The best block counts in the comparison.
Spara FTP 5 W → Save FTP 5 W
Uppskattad FTP är 90 % av watten i det bästa blocket. → Estimated FTP is 90 % of the watts in your best block.
Vad låg du på för watt i ditt bästa block? → What watts did you hold in your best block?
Två block på 8 minuter där du ger allt, med 10 minuter lugnt emellan. → Two 8-minute blocks where you give it everything, with 10 easy minutes in between.
Det bästa blocket räknas. → The best block counts.
Allt du har i 8 minuter → Everything you've got for 8 minutes
Testet är klart! → Test done!
En minut kvar. → One minute left.
Hoppa över uppvärmningen → Skip the warm-up
Gäller bara nästa pass. → Applies to your next session only.
Gör det bara om du redan är varm. → Only do this if you're already warm.
Testet och 5 min nedvarvning. → The test and a 5 min cool-down.
Hårt i zon 4 där vägen är brantast, lugnt däremellan. → Hard in zone 4 where the road is steepest, easy in between.
Bara bergsrutter, och sträckan anpassas efter tiden. → Mountain routes only, and the distance is fitted to your time.
Zon 4 i de brantaste backarna, zon 2 däremellan → Zone 4 on the steepest climbs, zone 2 in between
En backe på ungefär 2 min, i snitt 9 % brant. → One climb of about 2 min, averaging 9 %.
5 backar på ungefär 2 min, i snitt 9 % brant. → 5 climbs of about 2 min, averaging 9 %.
5 backar på ungefär 1–3 min, i snitt 9 % brant. → 5 climbs of about 1–3 min, averaging 9 %.
Berget är kortare än passet, så du börjar om nedifrån när du är uppe. → The mountain is shorter than the session, so you start again from the bottom once you reach the top.
Du startar en bit upp och kör mot toppen. → You start part of the way up and ride towards the top.
Du startar i dalen och kör mot toppen. → You start in the valley and ride towards the top.
Toppen! Vi kör samma bit en gång till. → The top! We'll ride the same stretch once more.
Lugn start → Easy start
Bygg upp → Build up
Snabba ben 1/3 → Fast legs 1/3
Rulla lätt → Roll easy
Snabba ben! → Fast legs!
Trampa så fort du kan utan att studsa → Pedal as fast as you can without bouncing
Tjugo sekunder → Twenty seconds
Upp i tempo → Up to tempo
Andas ut, snart börjar det på riktigt → Breathe out, the real work starts soon
Rulla lätt, snart nästa ryck → Roll easy, next burst soon
Uppvärmning 5:00, lugnt hela vägen. → Warm-up 5:00, easy all the way.
Uppvärmning 5:00: lugn start 5:00, bygg upp 5:00. → Warm-up 5:00: easy start 5:00, build up 5:00.
Uppvärmning 5:00: lugn start 5:00, bygg upp 5:00, tempo 5:00. → Warm-up 5:00: easy start 5:00, build up 5:00, tempo 5:00.
Uppvärmning 5:00: lugn start 5:00, bygg upp 5:00, tempo 5:00, 3 ryck med snabba ben. → Warm-up 5:00: easy start 5:00, build up 5:00, tempo 5:00, 3 fast-leg bursts.
Bra, precis så → Good, just like that
`;
// Samma svenska ord, olika engelska beroende på var det står
const CTX={'Lätt':['#gfxq,#foGfxV','Low']};
const NUM=/\d+(?:[.,:]\d+)*/g,norm=s=>s.replace(NUM,'#');
const D=new Map(),L=new Map(),P=[];
for(const row of EN.split('\n')){const k=row.indexOf(' → ');if(k<0)continue;const sv=row.slice(0,k).trim(),en=row.slice(k+3).trim();
  // tal i engelskan som också finns i svenskan blir platser, $1 och 20-talsfraser lämnas
  const key=norm(sv),out=en.replace(/\$\d|\d+(?:[.,:]\d+)*/g,m=>m[0]==='$'?m:'#');
  if(key.includes('{}'))P.push({names:key==='{} och {}',n:key.replace(/\{\}/g,'').length,out,re:new RegExp('^'+key.split(/(\{\}|#)/).map(x=>x==='{}'?'((?:(?![.!?] | · ).)+?)':x==='#'?'(\\d+(?:[.,:]\\d+)*)':x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$'),kinds:(key.match(/\{\}|#/g)||[])});
  else if(!D.has(key)){D.set(key,out);const l=key.toLowerCase();if(key!==key.toUpperCase()&&!L.has(l))L.set(l,out)}}
P.sort((a,b)=>b.n-a.n);
const ord=n=>{const t=n%100,u=n%10;return n+(t>10&&t<14?'th':u===1?'st':u===2?'nd':u===3?'rd':'th')};
const dec=s=>s.replace(/(\d),(?=\d)/g,'$1.');
function fill(out,nums,strs=[]){let i=0,j=0,last='';
  return out.replace(/#|§|\$(\d)|\{\}|\[([^|\]]*)\|([^\]]*)\]/g,(m,n,a,b)=>m==='{}'?strs[j++]??'':m[0]==='['?(last==='1'?a:b):m==='§'?ord(+nums[i++]):dec(last=(n?nums[n-1]:nums[i++])??''))}
const up1=s=>s[0].toUpperCase()+s.slice(1),low1=s=>/^[A-Z](?![A-Z\d])/.test(s)?s[0].toLowerCase()+s.slice(1):s;
function exact(s){const k=norm(s),nums=s.match(NUM)||[];let o=D.get(k);if(o!=null)return fill(o,nums);
  o=L.get(k.toLowerCase());if(o==null)return null;const r=fill(o,nums);
  return s===s.toUpperCase()?r.toUpperCase():s[0]===s[0].toLowerCase()?low1(r):up1(r)}
function pattern(s){for(const p of P){const m=p.re.exec(s);if(!m||p.names&&!/^\p{Lu}\S*( \S+){0,2} och \p{Lu}/u.test(s))continue;const nums=[],strs=[];p.kinds.forEach((k,i)=>k==='#'?nums.push(m[i+1]):strs.push(one(m[i+1])));return fill(p.out,nums,strs)}return null}
const miss=new Set(),LET=/\p{L}{2}/u;
function one(s,quiet){
  if(!LET.test(s)&&!/ [pm]$/.test(s))return dec(s);
  let r=exact(s);if(r!=null)return r;
  let m=/^([^\p{L}\d]+)(.+)$/u.exec(s);if(m&&(r=exact(m[2]))!=null)return m[1]+r;             // 🎲 Slumpa, (lagkamrat
  m=/^(.+?)([\s:;,.!?✓)…]+)$/u.exec(s);if(m&&(r=exact(m[1]))!=null)return r+m[2];            // Film:
  const q=s.split(/(?<=[.!?])\s+(?=[\p{Lu}\d+−])/u);if(q.length>1)return q.map(x=>one(x,quiet)).join(' ');
  r=pattern(s);if(r!=null)return r;
  const c=s.indexOf(': ');if(c>0){const a=exact(s.slice(0,c)),b=s.slice(c+2);if(a!=null)return a+': '+one(b,quiet)}
  if(!quiet&&miss.size<3000)miss.add(s);return dec(s)}
const cache=new Map();
function tr(s){if(lang!=='en'||!s)return s;s=String(s);let r=cache.get(s);if(r!==undefined)return r;
  const m=/^(\s*)([\s\S]*?)(\s*)$/.exec(s),t=m[2].replace(/\s+/g,' ');
  r=!t?s:m[1]+(exact(t)??t.split(/( ?· ?)/).map((x,i)=>i%2||!x?x:one(x)).join(''))+m[3];
  if(cache.size>6000)cache.clear();cache.set(s,r);return r}

/* --- sidan --- */
let lang='sv';const SRC=new WeakMap(),ATTR=['aria-label','placeholder','title','label'];
const skip=e=>!e||/^(SCRIPT|STYLE)$/.test(e.tagName)||e.closest('[lang="en"]:not(html),[data-raw]');
function text(n){const v=n.data,o=SRC.get(n);if(o&&o[1]===v)return;if(skip(n.parentElement)){return}
  const c=CTX[v.trim()],r=c&&n.parentElement.closest(c[0])?c[1]:tr(v);if(r!==v){SRC.set(n,[v,r]);n.data=r}}
function attrs(e){for(const a of ATTR){const v=e.getAttribute&&e.getAttribute(a);if(!v)continue;const o=SRC.get(e)||{};if(o[a]&&o[a][1]===v)continue;const r=tr(v);if(r!==v){o[a]=[v,r];SRC.set(e,o);e.setAttribute(a,r)}}}
function walk(n){if(n.nodeType===3)return text(n);if(n.nodeType!==1||/^(SCRIPT|STYLE)$/.test(n.tagName))return;attrs(n);for(let c=n.firstChild;c;c=c.nextSibling)walk(c)}
function back(n){if(n.nodeType===3){const o=SRC.get(n);if(o&&o[1]===n.data)n.data=o[0]}
  else if(n.nodeType===1){const o=SRC.get(n);if(o)for(const a in o)if(n.getAttribute(a)===o[a][1])n.setAttribute(a,o[a][0]);for(let c=n.firstChild;c;c=c.nextSibling)back(c)}}
const mo=typeof MutationObserver==='undefined'?null:new MutationObserver(M=>{for(const m of M){if(m.type==='childList')m.addedNodes.forEach(walk);else if(m.type==='characterData')text(m.target);else attrs(m.target)}});
function apply(l){if(l==='en'){lang=l;walk(document.body);mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTR})}
  else{mo.disconnect();lang=l;back(document.body)}
  document.documentElement.lang=l}
function set(l){try{localStorage.setItem('spin-lang',l)}catch(e){}if(l!==lang)apply(l)}
/* Telefonens språk avgör första gången. Den som redan har kört appen har kvar svenskan tills hen byter. */
if(typeof document!=='undefined'){
  const X=CanvasRenderingContext2D.prototype;for(const f of ['fillText','strokeText','measureText']){const g=X[f];X[f]=function(t,...a){return g.call(this,lang==='en'?tr(t):t,...a)}}
  let l=null,old=false;try{l=localStorage.getItem('spin-lang');old=!!localStorage.getItem('spin-settings')}catch(e){}
  if(l!=='sv'&&l!=='en')l=old||/^sv/i.test(navigator.language||'sv')?'sv':'en';
  if(l==='en')apply(l)}
return{t:tr,set,get lang(){return lang},get loc(){return lang==='en'?'en-GB':'sv-SE'},miss,_test(l){lang=l}}})();
if(typeof module!=='undefined')module.exports=I18N;
