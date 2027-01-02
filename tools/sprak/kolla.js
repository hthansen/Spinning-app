// Listar svenska texter som saknar engelsk översättning i i18n.js.
// Kör: npm i --no-save acorn acorn-walk && node tools/sprak/kolla.js
// Mallar (`...${x}...`) provas med ett tal och med ett namn. Listan är en hjälp, inte ett facit.
const fs=require('fs'),path=require('path'),ac=require('acorn'),wk=require('acorn-walk'),R=path.join(__dirname,'../../');
const I=require(R+'i18n.js');I._test('en');
// Bitar som alltid sätts ihop med något annat innan de visas, hela meningen finns i i18n.js. Egennamn och loggtext
const DEL=new Set(`En backe på ungefär ¤ min|¤ backar på ungefär ¤¤ min|Passet är sparat som ¤ och räknas inte in i din utveckling.|Totalt ¤ km, ¤ höjdmeter och ungefär ¤¤, uppdelat på ¤ pass.|Col du Tourmalet|Col du Galibier|Hellasgården|Filmen är kopplad till|, eller gå ner till ¤|hela 4×4-testet|Du är redo för nästa steg: ¤.|, ¤ med pulsen i mål (minst ¤ slag)|(det här)|från pulsen|¤ slag =|(¤ mätningar¤).|Byt till svenska|Ditt ¤: etapp ¤ av ¤|FTP satt till|Sparat: FTP|Ansluten till|Lyssnar på|Kunde inte lyssna på|kopplades från|Återanslutning misslyckades:|Alla tjänster:|Kunde inte lista tjänster:|FTMS: begärde kontroll|Ingen enhet ansluten:|på|av|Watt från puls: ¤¤ % (sparas till nästa pass)|Du fortsätter från|Watt från puls ¤¤ %|· sedan|Öka trycket, pulsen ska upp|Snabbare tramptakt, sikta på|· appen följer din egen kurva|· gör testet igen med fler steg för en egen kurva|¤ om ¤ m|du tog det|du blev|¤: ¤:a, inga poäng|före|efter|¤ kilometer. Du ligger ¤ sekunder ¤ ¤|Mot|Plats|, bästa|två varv|ett varv|Fortsätt ¤|poängen|¤ har varvat klungan!¤|Före|Efter|till|¤ ¤ med ¤ s`.split('|'));
const out=new Map(),SV=/[åäöÅÄÖ]|(?<![\p{L}-])(av|och|att|du|din|ditt|dina|kvar|till|om|med|inte|ingen|inget|alla|visa|varv|plats|etapp|pass|lopp|bana|puls|slag|mot|spurt|klar|sedan|nu|ny|nytt|hela|sista|nästa|efter|vila|start[ae]|laddar|sparat|motorcykel\w*|klungan|tid|fart|watten)(?![\p{L}-])/iu;
const ok=t=>{I.miss.clear();const r=I.t(t);return![...I.miss].some(m=>SV.test(m))&&!(r===t&&SV.test(t))};
function add(f,line,q){q=q.trim();if(DEL.has(q)||!SV.test(q)||/[{};]|gl_|vec\d|\/\/|\.(jpg|txt|json|bin|webp)|^(spin|bana|data)[-:\/]/.test(q))return;
  if(![q.replace(/¤/g,'7'),q.replace(/¤/g,'Xenia'),q.replace(/¤/g,''),q.replace(/¤/,'7').replace(/¤/g,'Xenia'),q.replace(/¤/,'Xenia').replace(/¤/g,'7'),q.replace(/¤$/,'').replace(/¤/g,'7')].some(ok))out.set(q,f+':'+line)}
const html=(f,l,s)=>{s.split(/<[^>]*>/).forEach(x=>add(f,l,x));for(const m of s.matchAll(/(?:aria-label|placeholder|title|label)="([^"]+)"/g))add(f,l,m[1])};
for(const f of ['app.js','mate.js','ftest.js','velodrome.js','drone.js','look.js','resume.js','gfx.js','hall.js']){const src=fs.readFileSync(R+f,'utf8');
  wk.simple(ac.parse(src,{ecmaVersion:2022,locations:true}),{Literal(n){if(typeof n.value==='string')html(f,n.loc.start.line,n.value)},TemplateLiteral(n){html(f,n.loc.start.line,n.quasis.map(q=>q.value.cooked).join('¤'))}})}
html('index.html','',fs.readFileSync(R+'index.html','utf8').replace(/[\s\S]*<body>/,'').replace(/<script.*?<\/script>/g,''));
for(const c of fs.readdirSync(R+'data').filter(f=>/-(city|route)\.json$/.test(f)))for(const l of JSON.parse(fs.readFileSync(R+'data/'+c)).lm||[])add(c,'',l[2]);
for(const[q,w]of out)console.log(w+'\t'+q);console.log(out.size+' texter utan översättning');
