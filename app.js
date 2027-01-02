{
const $=id=>document.getElementById(id);
const ZHEX=['#8fa3b0','#3fb4ff','#3ed48a','#ffb020','#ff3d5a'];
const ZB=[50,60,70,80,90,100];
const RPEC=['#7fd6a0','#8fdc8e','#b5e27a','#dbe36a','#f2d35a','#f7b54c','#f7913f','#f46b39','#ee4436','#d61f3a'];
const RPET=['Mycket lätt','Lätt','Lätt, kan prata obehindrat','Måttlig','Lite ansträngande','Ansträngande, korta meningar','Hårt','Mycket hårt, några ord','Nästan max','Max'];
const ROUTES=[
 {id:'adh',name:"Alpe d'Huez",where:"Le Bourg-d'Oisans, Frankrike",tag:'21 numrerade hårnålskurvor, jämn och brant',steep:8.1,pins:21,finish:'ARRIVÉE'},
 {id:'stelvio',name:'Passo dello Stelvio',where:'Prato allo Stelvio, Italien',tag:'48 hårnålar upp till 2 758 m bland glaciärer',steep:7.4,pins:48,finish:'ARRIVO'},
 {id:'ventoux',name:'Mont Ventoux',where:'Bédoin, Frankrike',tag:'Provences jätte, skog och sedan kalt månlandskap',steep:7.5,pins:0,finish:'ARRIVÉE'},
 {id:'tourmalet',name:'Col du Tourmalet',where:'Luz-Saint-Sauveur, Frankrike',tag:'Pyrenéernas mest kända pass',steep:7.4,pins:0,finish:'ARRIVÉE'},
 {id:'galibier',name:'Col du Galibier',where:'Col du Lautaret, Frankrike',tag:'Kort och högt, över 2 600 m',steep:6.9,pins:0,finish:'ARRIVÉE'},
 {id:'giau',name:'Passo Giau',where:'Selva di Cadore, Italien',tag:'29 hårnålar under Dolomiternas toppar',steep:9.3,pins:29,finish:'ARRIVO'},
 {id:'mortirolo',name:'Passo del Mortirolo',where:'Monno, Italien',tag:'Smal, brant och vild',steep:7.6,pins:0,finish:'ARRIVO'},
 {id:'tremalzo',name:'Passo Tremalzo',where:'Vesio vid Gardasjön, Italien',tag:'MTB-klassiker på lerig grusväg via Passo Nota upp till 1 835 m',steep:7.2,pins:0,finish:'ARRIVO',surf:'gravel',climb:true},
 {id:'hellas',name:'Hellasgården',where:'Nackareservatet, Stockholm',tag:'MTB-runda runt Källtorpssjön på leriga stigar: Tresnåret, Russian BBQ, Stasi, CIA och Våta Vita',steep:3,pins:0,finish:'MÅL',surf:'trail',type:'gravel',loop:true,mask:true},
 {id:'velamsund',name:'Röda spåret Velamsund',where:'Nacka, Stockholm',tag:'Trailslinga på lerig stig genom skogen, rötter, pölar och korta branta stick',steep:4,pins:0,finish:'MÅL',surf:'trail',loop:true},
 {id:'hammarby',name:'Hammarbybacken',where:'Björkhagen, Stockholm',tag:'Crossbana med många korta varv: leriga skogsvägar, serpentiner uppför skidbacken och snabb utförskörning',steep:5,pins:0,finish:'MÅL',surf:'gravel',bike:'cross',loop:true,mask:true},
 {id:'namur',name:'Citadellet i Namur',where:'Namur, Belgien',tag:'Crossbana på kullen där världscupen brukar köras: brant utför genom skogen och lika brant upp igen',steep:6,pins:0,finish:'FINISH',surf:'gravel',bike:'cross',loop:true,mask:true},
 {id:'koppenberg',name:'Koppenberg cross',where:'Melden, Belgien',tag:'Crossbana på Flanderns mest kända backe: upp på kullerstenen, ut på ängen och halva backen en gång till',steep:7,pins:0,finish:'FINISH',surf:'gravel',bike:'cross',loop:true,mask:true},
 {id:'tabor',name:'Tábor',where:'Tábor, Tjeckien',tag:'Crossbana i staden där VM har körts fyra gånger: snabba gräsängar ovanför floden Lužnice med korta stigningar',steep:4,pins:0,finish:'CÍL',surf:'gravel',bike:'cross',loop:true,mask:true},
 {id:'kobenhavn',name:'Köpenhamn',where:'Runda från Rådhuspladsen, Danmark',tag:'Tivoli, Søerne, Den lille havfrue, Amalienborg, Nyhavn, Kongens Nytorv och Christianshavn',steep:1,pins:0,finish:'MÅL',surf:'city',loop:true},
 {id:'stockholm',name:'Stockholm',where:'Runda från Slottet',tag:'Strandvägen, Djurgården, Stureplan, Kungsgatan, Sergels torg, Stadshuset och Stortorget',steep:1,pins:0,finish:'MÅL',surf:'city',loop:true},
 {id:'oslo',name:'Oslo',where:'Runda från Rådhuset, Norge',tag:'Bjørvika med Operaen, Munch och Barcode, Karl Johan, Slottet, Vigelandsparken och Aker Brygge',steep:2,pins:0,finish:'MÅL',surf:'city',loop:true},
 {id:'sydney',name:'Sydney',where:'Runda från Operahuset, Australien',tag:'Harbour Bridge åt båda hållen, Luna Park, The Rocks, Queen Victoria Building och Botaniska trädgården',steep:2,pins:0,finish:'MÅL',surf:'city',loop:true},
 {id:'valkenburg',name:'Cauberg',where:'Runda från Valkenburg, Nederländerna',tag:'Klassikerbackar som i Amstel Gold Race: Geulhemmerberg, Bemelerberg och Cauberg till mål',steep:4,pins:0,finish:'FINISH',loop:true,kind:'hill'},
 {id:'flandern',name:'Flandern runt',where:'Runda från Paterberg, Belgien',tag:'Kullerstensbackarna som avgör Flandern runt: Koppenberg, Oude Kwaremont och Paterberg till mål',steep:4,pins:0,finish:'FINISH',loop:true,kind:'hill'},
 {id:'ardennerna',name:'Liège–Bastogne–Liège',where:'Remouchamps till Roche-aux-Faucons, Belgien',tag:'De avgörande backarna i Ardennerna: La Redoute, Sprimont och mål uppe på Roche-aux-Faucons',steep:5,pins:0,finish:'ARRIVÉE',kind:'hill'},
 {id:'annecy',name:'Annecysjön',where:'Faverges till Annecy, Frankrike',tag:'Snabb och platt längs sjön under alptopparna, gjord för tempo och klungspurt',steep:1,pins:0,finish:'ARRIVÉE',kind:'flat',mask:true},
 {id:'velodrom',name:'Velodromen',where:'Inomhusbana',tag:'250 meter träbana med 42 graders dosering i kurvorna',steep:0,pins:0,finish:'MÅL',surf:'track',loop:true}
];
// underlag: rullmotstånd, maxfart (kurvor/stenar) och utseende
const SURF={road:{crr:.004,vmax:25,name:'Landsväg'},gravel:{crr:.009,vmax:14,name:'MTB'},trail:{crr:.013,vmax:9,name:'Trail'},city:{crr:.0045,vmax:13,name:'Landsväg'},track:{crr:.002,vmax:22,name:'Bana'}};
const isDirt=()=>SURFK==='gravel'||SURFK==='trail';
let SURFK='road';
function setSurf(id){const r=ROUTES.find(x=>x.id===id);SURFK=(r&&r.surf)||'road';CRR=SURF[SURFK].crr}
const GT_ORDER=['ventoux','tourmalet','galibier','adh','mortirolo','giau','stelvio'];
const GOALS=[
 {id:'rec',name:'Återhämtning',d:'Lugn rullning i zon 1, kroppen får vila.',z:1},
 {id:'end',name:'Endurance',d:'Lång jämn tid i zon 2. Bygger grundkondition.',z:2},
 {id:'tempo',name:'Tempo',d:'Längre block i zon 3 med korta vilor.',z:3},
 {id:'thr',name:'Tröskel',d:'8-minutersblock i zon 4, precis under syra.',z:4},
 {id:'vo2',name:'VO2-max',d:'Korta hårda intervaller i zon 5.',z:5},
 {id:'x4',name:'Norsk 4×4',d:'Det norska testet: fyra block på 4 minuter nära max. Kör det som test, eller bygg upp dig dit steg för steg.',z:5},
 {id:'climb',name:'Backstyrka',d:'Låg kadens och tungt tryck, som i en riktig backe.',z:3},
 {id:'hills',name:'Backintervaller',d:'Hårt i zon 4 där vägen är brantast, lugnt däremellan. Bara bergsrutter, och sträckan anpassas efter tiden.',z:4},
 {id:'field',name:'Fälttest',d:'En fast sträcka där du ger allt. Sätt ett mål, träna några veckor och kör samma sträcka igen för att se hur mycket starkare du blivit.',z:5},
 {id:'hrcal',name:'Kalibrera puls',d:'18 min: lugnt, medel och hårt. Skriv in vad cykeln visar när pulsen planat ut, så lär sig appen din puls och räknar fram FTP.',z:3},
 {id:'ftp',name:'FTP-test',d:'Rampstest: +20 W varje minut tills du inte orkar. Kräver watt från cykeln.',z:5}
];
// 4×4 och vägen dit: n block på w minuter med r minuter lugnt emellan. Sista steget är testet.
// Korta block hinner inte få upp pulsen lika högt, därför lägre pulsmål (z, % av maxpuls) där.
const X4=[{n:4,w:1,r:2,z:[80,90]},{n:4,w:2,r:2,z:[80,90]},{n:5,w:2,r:2,z:[80,90]},{n:4,w:3,r:3,z:[85,95]},{n:3,w:4,r:3,z:[85,95]},{n:4,w:4,r:3,z:[85,95]}];
const X4T=X4.length-1,x4Lvl=l=>Math.max(0,Math.min(X4T,Math.round(+l||0)));
const x4Dose=l=>`${X4[l].n}×${X4[l].w} min`,x4Name=l=>l===X4T?'Norskt 4×4-test':`4×4 steg ${l+1}: ${x4Dose(l)}`;
const DURS=[15,20,30,45,60,75,90];
const RDURS=[15,20,30,45,60,0]; // 0 = hela banan
const RKINDS=[
 {id:'one',name:'Endagslopp',d:'Ett lopp, nytt startfält varje gång. Först över linjen vinner.'},
 {id:'tt',name:'Tempolopp',d:'Ensam mot klockan. Du kör mot en spökcyklist från ditt bästa försök.'},
 {id:'tour',name:'Etapplopp',d:'Flera etapper med samma motståndare. Du väljer hur många. Gul, grön och prickig tröja. Sparas mellan passen.'},
 {id:'bana',name:'Banlopp',d:'Velodromen: scratch, poänglopp, parlopp, utslagning, keirin och de andra klassiska loppen på 250 meter träbana.'}
];
const FMT={prolog:'Prolog',itt:'Tempolopp',sprint:'Sprintetapp',flat:'Platt etapp',hill:'Kuperad etapp',mtb:'Terrängetapp',mtn:'Bergsetapp',mtt:'Bergstempo'};
const isITT=f=>f==='prolog'||f==='itt'||f==='mtt'; // ensam mot klockan
/* Sorts terräng en rutt har: flat, hill, mtb eller mtn. Räknas ut från underlaget, eller sätts med kind i ROUTES.
   En ny rutt i ROUTES kommer med i etapploppen av sig själv. */
const kindOf=id=>{const r=ROUTES.find(x=>x.id===id)||{};return r.kind||(r.surf==='city'?'flat':r.surf==='track'?'track':r.surf==='gravel'||r.surf==='trail'?'mtb':'mtn')};
// Cykeln rutten är till för: landsväg, MTB eller cross. Räknas ut från underlaget, eller sätts med bike i ROUTES
const bikeOf=id=>{const r=ROUTES.find(x=>x.id===id)||{};return r.bike||(r.surf==='gravel'||r.surf==='trail'?'mtb':'road')};
// Bergsrutter att köra backintervaller på: alla berg på landsväg, och de i terräng som är märkta med climb
const isClimb=r=>!!r.climb||kindOf(r.id)==='mtn';
const FKIND={prolog:'flat',itt:'flat',sprint:'flat',flat:'flat',hill:'hill',mtb:'mtb',mtn:'mtn',mtt:'mtn'};
/* ---------- etapplopp: vilka etapper som ingår ---------- */
// seq = i vilken ordning etapptyperna läggs till när loppet blir längre, first/last = första och sista etappen om de ingår
const TPROF=[
 {id:'mix',name:'Blandat',d:'Lite av allt: sprint, tempo, kuperat, terräng och berg.',seq:['mtn','sprint','itt','hill','mtb','prolog','flat','mtt','sprint','mtn'],first:'prolog',last:'mtn'},
 {id:'fast',name:'Platt och snabbt',d:'Sprint och tempo, inga berg.',seq:['sprint','itt','flat','sprint','prolog','flat','itt'],first:'prolog',last:'sprint'},
 {id:'punch',name:'Kuperat',d:'Korta backar, grus och stig. Bra för den som gillar att attackera.',seq:['hill','mtb','itt','mtb','hill','sprint'],first:'itt',last:'hill'},
 {id:'mtn',name:'Bergen',d:'Grand Tour i Alperna och Pyrenéerna. En lagkamrat drar åt dig.',seq:['mtn','mtn','mtt','mtn','mtn','mtn','mtn'],first:'',last:'mtn',gt:true}];
const TMIN=2,TMAX=21,tProf=()=>TPROF.find(p=>p.id===S.tprof)||TPROF[0],tN=()=>Math.max(TMIN,Math.min(TMAX,Math.round(S.tn)||4));
const poolOf=f=>ROUTES.filter(r=>kindOf(r.id)===FKIND[f]&&!routeErr[r.id]).map(r=>r.id);
// Samma frö ger samma lopp, så att etapperna ligger still medan man väljer
function seeded(s){let a=s*2654435761>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const newMix=()=>{S.tseed=(S.tseed||0)+1+Math.floor(Math.random()*12);S.tov={}};
function tourPlan(){
  const p=tProf(),n=tN(),rnd=seeded((S.tseed||0)+1),mix=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
  const decks={};for(const k of ['flat','hill','mtb','mtn'])decks[k]=mix(poolOf(Object.keys(FKIND).find(f=>FKIND[f]===k)));
  const left=Array.from({length:n},(_,i)=>p.seq[i%p.seq.length]).filter(f=>decks[FKIND[f]].length),take=f=>{const i=left.indexOf(f);return i<0?null:left.splice(i,1)[0]};
  const last=take(p.last),first=left.length>1||!last?take(p.first):null,mid=mix(left),f=first?[first]:[];
  while(mid.length){ // undvik två likadana etapper i rad
    const pr=f[f.length-1],cnt=t=>mid.filter(x=>x===t).length+(t===last?1:0);let i=0,best=-1e9;
    mid.forEach((t,k)=>{const v=cnt(t)*2-(t===pr?100:0)-(mid.length===1&&t===last?50:0)-k*.01;if(v>best){best=v;i=k}});f.push(mid.splice(i,1)[0])}
  if(last)f.push(last);
  const used={},out=f.map(t=>({f:t}));
  for(let i=0;i<out.length;i++){const D=decks[FKIND[out[i].f]],pr=i&&out[i-1].id;out[i].id=D.slice().sort((a,b)=>(used[a]||0)+(a===pr?9:0)-(used[b]||0)-(b===pr?9:0))[0];used[out[i].id]=(used[out[i].id]||0)+1}
  // etapper man har bytt själv
  Object.entries(S.tov||{}).forEach(([i,v])=>{const[t,id]=String(v).split(':');if(out[i]&&FMT[t]&&poolOf(t).includes(id))out[i]={f:t,id}});
  return{stages:out.map(x=>x.id),fmt:out.map(x=>x.f)}}
function getRT(){const k=S.rkind,r=ROUTES.find(x=>x.id===S.rroute)||ROUTES[0],dur=S.rdur;
  if(k==='bana')return{id:'bana',name:'Banlopp',stages:['velodrom'],fmt:['bana'],bana:true,dur:0};
  if(k==='tt')return{id:'tt-'+r.id,name:'Tempolopp: '+r.name,stages:[r.id],fmt:['tt'],tt:true,dur};
  if(k==='tour'){const p=tProf();return{id:'tour',name:p.gt?'Grand Tour':'Etapplopp',...tourPlan(),gt:!!p.gt,dur}}
  return{id:'one-'+r.id,name:'Endagslopp: '+r.name,stages:[r.id],fmt:[kindOf(r.id)],dur}}
// Pågående etapplopp, eller null. Sparade lopp från äldre versioner (tour4, gt) går att köra klart.
function savedTour(){const sv=LS.get('spin-tour',null);if(!sv||!Array.isArray(sv.field)||!sv.gc)return null;
  const gt=sv.gt??sv.rtId==='gt',st=sv.stages||(gt?GT_ORDER:null);if(!st||!st[sv.stage]||st.some(id=>!ROUTES.some(r=>r.id===id)))return null;
  return{sv,rt:{id:'tour',name:gt?'Grand Tour':'Etapplopp',stages:st,fmt:sv.fmt||st.map(kindOf),gt,dur:sv.dur??0}}}
const DIFFS=[{id:'xeasy',name:'Extra lätt',f:.78},{id:'easy',name:'Lätt',f:.9},{id:'mid',name:'Medel',f:1.0},{id:'hard',name:'Svår',f:1.07}];
const TEAMS=[['#e8202a','#ffffff'],['#1d4fd8','#ffd200'],['#111111','#36c06a'],['#ffd200','#111111'],['#00a7e1','#ffffff'],['#7a1fa2','#ff8ad8']];
const sur=r=>r.name.split(' ').slice(1).join(' ')||r.name;
const NAMES=[['Luc Moreau','FR'],['Matteo Rinaldi','IT'],['Jonas Lindqvist','SE'],['Pablo Ibarra','ES'],['Tom de Vries','NL'],['Sam Keller','CH'],['Elia Bassi','IT'],['Yann Rivière','FR'],['Kasper Holm','DK'],['Diego Arroyo','CO'],['Nils Brandt','DE'],['Owen Gale','GB'],
 ['Marek Novotny','CZ'],['Tomasz Wilk','PL'],['Bruno Salgado','PT'],['Aksel Berg','NO'],['Hugo Castel','FR'],['Finn Overgaard','DK'],['Ivo Kranjc','SI'],['Carlos Mejia','CO'],['Ewan Price','GB'],['Luca Ferretti','IT'],['Oskar Blom','SE'],['Thijs Bakker','NL'],['Jan Hofer','AT'],['Mikel Etxea','ES']];
/* Personligheter. up/flat = styrka i backe/på platten, sprint = spurtkraft (x FTP), att = hur gärna han attackerar,
   steep = extra attacklust när det är brant, pull = hur gärna han drar i gruppen, tt = tempolopp */
const TYPES={
 climb:{n:'Klättrare',d:'Attackerar när det blir brant',kg:[56,63],up:1.045,flat:.95,sprint:1.35,att:1,steep:2.4,pull:.6,tt:.97},
 sprint:{n:'Spurtare',d:'Gömmer sig till sista 200 meterna',kg:[71,80],up:.94,flat:1.02,sprint:1.85,att:.2,steep:.3,pull:.3,tt:.98},
 attack:{n:'Attackerare',d:'Kan gå när som helst',kg:[62,70],up:1,flat:1,sprint:1.45,att:2.3,steep:1.3,pull:.7,tt:.99},
 wheel:{n:'Hjulsugare',d:'Drar aldrig, sparar allt till slutet',kg:[62,72],up:1,flat:.99,sprint:1.6,att:.3,steep:1,pull:0,tt:.97},
 roul:{n:'Tempomaskin',d:'Drar långa förningar och kör bra själv',kg:[70,78],up:.96,flat:1.05,sprint:1.3,att:.9,steep:.4,pull:1.5,tt:1.04},
 all:{n:'Kapten',d:'Stark överallt, slår till sent',kg:[62,70],up:1.015,flat:1.01,sprint:1.5,att:.7,steep:1.5,pull:.8,tt:1.02}};
const TY=r=>TYPES[r.type]||TYPES.all;

let S={plthr:0,hrk:0,mode:'train',dur:60,goal:'end',src:'demo',pmax:185,prest:55,pkg:82,pftp:230,rkind:'one',rroute:'adh',diff:'mid',cam:0,rdur:30,tseed:0,tprof:'mix',tn:4,tov:{},sound:true,bign:false,name:'',voice:'ds',x4:X4T,gfx:'auto',light:'morgon'};
try{Object.assign(S,JSON.parse(localStorage.getItem('spin-settings')||'{}'))}catch(e){}
if(!S.bike)S.bike=bikeOf(S.mode==='race'?S.rroute:'')==='mtb'||S.mode!=='race'&&S.rfilt==='mtb'?'mtb':'road'; // sparat före valet av cykel
if(S.rtype&&!S.rkind0){const t=S.rtype;S.rkind=t==='tour'?'tour':t.startsWith('tt-')?'tt':'one';S.rroute=t.split('-')[1]||'adh';S.rkind0=1}
if(S.rkind==='gt'){S.rkind='tour';S.tprof='mtn';S.tn=7}
const LS={get:(k,d)=>{try{return JSON.parse(localStorage.getItem(k)||'null')??d}catch(e){return d}},set:(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const save=()=>{try{localStorage.setItem('spin-settings',JSON.stringify(S))}catch(e){}};
const routeData={},routeErr={};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=s=>{s=Math.max(0,Math.round(s));const h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=String(s%60).padStart(2,'0');return h?`${h}:${String(m).padStart(2,'0')}:${x}`:`${m}:${x}`};
const nf=(x,d=1)=>x.toFixed(d).replace('.',',');
const zoneOf=p=>p<ZB[1]?0:p<ZB[2]?1:p<ZB[3]?2:p<ZB[4]?3:4;
function toast(t){const m=document.createElement('div');m.className='msg';m.textContent=t;document.body.appendChild(m);setTimeout(()=>m.remove(),6000)}

/* ---------- workout plans ---------- */
function seg(name,min,z,rpe,cad,kind){return{name,sec:Math.round(min*60),z,rpe,cad,kind:kind||'work'}}
// Redan varm? Gäller bara nästa pass, så att man inte missar uppvärmningen av misstag en annan dag
let noWu=false;
const isWu=s=>!!s&&!!s.wu,cutWu=P=>noWu?P.filter(s=>!s.wu):P,wuSec=P=>P.reduce((a,s)=>a+(s.wu?s.sec:0),0);
/* Uppvärmning i steg: lugnt, bygg upp, tempo och till sist korta ryck med snabba ben. Hur långt den går beror på passet:
   lugna pass stannar vid bygg upp, hårda pass får rycken om det finns minst 8 minuter. wu = hör till uppvärmningen, wk = ett ryck. */
const WUHARD=['thr','vo2','x4','hills','field'];
function warmUp(goal,min){
  const T=min*60,o=[],add=(name,sec,z,rpe,cad,en,tip,wk)=>o.push({name,sec,z,rpe,cad,kind:'easy',wu:true,en,...(tip?{tip}:{}),...(wk?{wk}:{})});
  const soft=(n,sec,top)=>add(n,sec,[50,top||60],2,[85,95],"Warm up. Easy spin, light on the pedals."),build=(sec,z)=>add('Bygg upp',sec,z||[60,70],4,[90,100],"Build it up a little. Smooth and steady.");
  if(goal==='rec'||goal==='hrcal'){soft('Uppvärmning',T,goal==='rec'?58:65);return o}
  if(goal==='end'||goal==='ftp'){soft('Lugn start',T/2);build(T/2,goal==='end'?[58,66]:0);return o}
  const k=WUHARD.includes(goal)&&min>=8?3:0,m=T-(k?k*50+30:0),a=Math.round(m*.4/10)*10,b=Math.round(m*.35/10)*10;
  soft('Lugn start',a);build(b);add('Tempo',m-a-b,[70,80],5,[90,100],"Up to tempo now. Breathing deeper, still in control.");
  for(let i=0;i<k;i++){add(`Snabba ben ${i+1}/${k}`,20,[70,90],7,[105,120],"Fast feet! Twenty seconds!",'Snabba ben! Trampa så fort du kan utan att studsa',1);
    add('Rulla lätt',i===k-1?60:30,[55,80],2,[80,95],i===k-1?"Easy now. The real work is next.":"Easy. Shake it out.",i===k-1?'Andas ut, snart börjar det på riktigt':'Rulla lätt, snart nästa ryck')}
  return o}
const wuTxt=P=>{const W=P.filter(s=>s.wu);if(!W.length)return'';const k=W.filter(s=>s.wk).length;
  return`Uppvärmning ${fmt(wuSec(W))}`+(W.length<2?`, lugnt hela vägen.`:`: `+W.filter(s=>!s.tip).map(s=>`${s.name.toLowerCase()} ${fmt(s.sec)}`).join(', ')+(k?`, ${k} ryck med snabba ben`:'')+'.')};
function buildPlan(goal,dur,id){
  if(goal==='field')return FTEST.plan(id);
  const kort=dur<20; // 15 min: kortare uppvärmning, och blocken anpassas så att passet ryms
  const wu=dur>=45?10:dur>=30?8:kort?4:5,cd=dur>=45?5:dur>=30?4:3,main=dur-wu-cd;
  const P=warmUp(goal,wu);
  const reps=(w,r,mk)=>{const n=Math.max(1,Math.floor((main+r)/(w+r)));const extra=main-(n*w+(n-1)*r);
    for(let i=0;i<n;i++){P.push(mk(i,n));if(i<n-1)P.push(seg('Vila',r,[60,70],3,[85,95],'easy'))}
    if(extra>0)P.push(seg('Lugnt',extra,[60,70],3,[85,95],'easy'))};
  if(goal==='rec')P.push(seg('Lugn rullning',main,[50,60],2,[85,95]));
  else if(goal==='end')P.push(seg('Endurance',main,[62,70],4,[85,95]));
  else if(goal==='tempo'){const w=Math.min(12,main);reps(w,3,(i,n)=>seg(`Tempo ${i+1}/${n}`,w,[72,80],5,[85,95]))}
  else if(goal==='thr')reps(8,3,(i,n)=>seg(`Tröskel ${i+1}/${n}`,8,[82,89],7,[85,95]));
  else if(goal==='vo2')reps(3,kort?2:3,(i,n)=>seg(`VO2 ${i+1}/${n}`,3,[90,96],9,[95,105]));
  else if(goal==='climb'){const w=kort?3:6;reps(w,kort?2:3,(i,n)=>seg(`Tungt tryck ${i+1}/${n}`,w,[75,84],6,[60,70]))}
  else if(goal==='hills')P.push(seg('Backintervaller',main,[62,70],4,[85,95],'hills'));
  else if(goal==='ftp'){P.length=0;P.push(...warmUp(goal,6));const w0=Math.max(60,Math.round(S.pftp*.45/10)*10);
    for(let i=0;i<30;i++){const w=w0+i*20,f=w/S.pftp;const s1=seg(`Steg ${i+1}: ${w} W`,1,[Math.min(94,Math.round(48+f*40)),Math.min(100,Math.round(55+f*40))],Math.min(10,Math.max(3,Math.round(2+f*6))),[85,100],'ramp');s1.w=w;P.push(s1)}
    P.push(seg('Nedvarvning',6,[50,62],2,[85,95],'easy'));return P}
  else if(goal==='hrcal'){P.length=0;P.push(...warmUp(goal,3));
    [['Lugnt',[58,66],3],['Medel',[68,77],5],['Hårt',[78,87],7]].forEach(([n,z,r],i)=>{const c=seg(`Steg ${i+1} av 3: ${n}`,4,z,r,[85,95],'cal');c.calN=i;P.push(c)});
    P.push(seg('Nedvarvning',3,[50,62],2,[85,95],'easy'));return P}
  else if(goal==='x4'){const L=X4[x4Lvl(S.x4)];P.length=0;P.push(...warmUp(goal,10));
    for(let i=0;i<L.n;i++){P.push({...seg(`Block ${i+1}/${L.n}`,L.w,L.z,8,[85,100]),x4:true});if(i<L.n-1)P.push(seg('Aktiv vila',L.r,[60,70],3,[80,95],'easy'))}
    P.push(seg('Nedvarvning',5,[50,62],2,[85,95],'easy'));return P}
  P.push(seg('Nedvarvning',cd,[50,62],2,[85,95],'easy'));
  return P;
}

/* ---------- physics ---------- */
const hrToFtp=[[50,.40],[60,.55],[70,.70],[80,.86],[90,1.02],[100,1.25]];
function hrPower(hr,cad){
  if(cad<25)return 0;
  const p=hr/S.pmax*100;let f=hrToFtp[0][1];
  for(let i=1;i<hrToFtp.length;i++){const[a,fa]=hrToFtp[i-1],[b,fb]=hrToFtp[i];if(p>=a)f=p>=b?fb:fa+(fb-fa)*(p-a)/(b-a)}
  return S.pftp*f;
}
/* Pulsläge: uppskattad watt från puls (pulsreserv) med kompensation för att pulsen ligger efter.
   hrSS = pulsen den är på väg mot (puls + tau * lutning), så en attack syns efter några sekunder i stället för en halv minut. */
function hrEst(dt){
  const m=R.hrm||(R.hrm={hs:R.hr,sl:0,P:null});const h=R.hr;
  const prev=m.hs;m.hs+=(h-m.hs)*Math.min(1,dt/2.5);
  const sl=(m.hs-prev)/Math.max(dt,1e-3);m.sl+=(sl-m.sl)*Math.min(1,dt/5);
  const drift=Math.min(8,Math.max(0,(R.t-600)/3600*6)); // pulsen kryper uppåt under långa pass
  const ss=Math.max(S.prest,Math.min(S.pmax*1.03,m.hs+Math.max(-1.5,Math.min(2.5,m.sl))*20-drift));
  const P=hrWatt(ss);m.P=m.P==null?P:m.P+(P-m.P)*Math.min(1,dt/2);return m.P}
// Tröskelpuls (pulsen du kan hålla en timme) = FTP. Under den sjunker watten linjärt mot en lätt-trampa-puls
// som ligger 15 % upp från vilopulsen (pulsen när du trampar utan motstånd). S.hrk = personlig justering i procent, sparas mellan passen.
// Grov FTP-uppskattning utan wattmätare: typisk W/kg per nivå gånger kroppsvikt.
const FTPLV=[['Motionär',2.3],['Tränar ofta',2.8],['Vältränad',3.3],['Tävlar',3.9]];
const lthr=()=>S.plthr>0?S.plthr:Math.round(S.prest+.87*(S.pmax-S.prest));
function hrShape(hr){const lt=lthr(),h0=S.prest+.15*(lt-S.prest);return Math.max(.2,Math.min(1.4,(hr-h0)/Math.max(10,lt-h0)))}
// Kalibrering mot cykelns egen wattvisning: S.hrcal=[[puls,watt],...]. Två mätningar med minst 12 slags skillnad
// ger en egen rät linje puls->watt; annars skalas standardkurvan via FTP (se hrCalApply).
function hrLine(){const c=S.hrcal||[];if(c.length<2)return null;const hs=c.map(x=>x[0]);if(Math.max(...hs)-Math.min(...hs)<12)return null;
  const n=c.length,mx=hs.reduce((a,b)=>a+b,0)/n,my=c.reduce((a,x)=>a+x[1],0)/n;let sxy=0,sxx=0;c.forEach(([x,y])=>{sxy+=(x-mx)*(y-my);sxx+=(x-mx)**2});
  const a=sxy/sxx;if(!(a>.3))return null;return{a,b:my-a*mx}}
function hrWatt(hr){const L=hrLine();const base=L?Math.max(S.pftp*.2,Math.min(S.pftp*1.4,L.a*hr+L.b)):S.pftp*hrShape(hr);return base*(1+(S.hrk||0)/100)}
function hrCalApply(){const L=hrLine(),c=S.hrcal||[];if(!c.length)return;
  S.pftp=Math.max(80,Math.min(500,Math.round((L?L.a*lthr()+L.b:c.reduce((a,[hr,w])=>a+w/hrShape(hr),0)/c.length)/5)*5));S.hrk=0;save()}
function hrCalOpen(hrIn,title){if(!R)return;const test=hrIn!=null;if(!test&&(!hrMode()||fresh('power')))return;
  const hr=Math.round(test?hrIn:R.hrm?R.hrm.hs:R.hr);if(S.src!=='demo'&&!fresh('hr')){toast('Ingen puls just nu, anslut pulsbandet först.');return}
  const box=$('hrcal');box.classList.remove('hide');box.classList.toggle('big',test);$('hrcalT').textContent=title||'Vad visar cykeln för watt?';$('hrcalHr').textContent=hr;box.dataset.hr=hr;box.dataset.test=test?1:'';$('hrcalX').textContent=test?'Hoppa över':'Avbryt';$('hrcalSub').textContent=test?'Skriv in watten som cykeln visar nu.':'Håll jämnt en stund innan du skriver.';const i=$('hrcalW');i.value='';i.focus()}
function hrCalSave(){const box=$('hrcal'),w=Math.round(+$('hrcalW').value),hr=+box.dataset.hr;box.classList.add('hide');
  if(!(w>=30&&w<=800)||!(hr>S.prest))return;
  if(box.dataset.test){(R.calPts=R.calPts||[]).push([hr,w]);toast(`Sparat: ${hr} slag = ${w} W.`);return}const c=S.hrcal=(S.hrcal||[]);c.push([hr,w]);if(c.length>8)c.shift();hrCalApply();
  toast(`Sparat: ${hr} slag = ${w} W. ${hrLine()?'Appen följer nu din egen kurva.':'Mät gärna en gång till vid en annan ansträngning, minst 12 slag ifrån.'} FTP uppskattad till ${S.pftp} W.`)}
document.addEventListener('click',e=>{const c=e.target.closest('.card');if(c&&c.querySelector('#pw'))hrCalOpen()});
$('hrcalW').addEventListener('keydown',e=>{if(e.key==='Enter')hrCalSave()});
const hrMode=()=>S.src==='hr'||(S.src==='ble'&&fresh('hr')&&!fresh('power')&&!fresh('cad')&&!sensor.cadT);
const RHO=1.05,G9=9.81;let CRR=.004;
function steadySpeed(P,grade,m,cda=.32){
  const th=Math.atan(grade);let lo=0,hi=30;
  for(let i=0;i<40;i++){const v=(lo+hi)/2;const need=v*(m*G9*(Math.sin(th)+CRR*Math.cos(th)))+.5*RHO*cda*v*v*v;if(need>P)hi=v;else lo=v}
  return Math.min(lo,SURF[SURFK].vmax);
}
function powerFor(v,grade,m,cda=.32){const th=Math.atan(grade);return Math.max(0,v*(m*G9*(Math.sin(th)+CRR*Math.cos(th)))+.5*RHO*cda*v*v*v)}
function stepRider(r,P,grade,dt,cda){
  const th=Math.atan(grade);
  const F=P/Math.max(r.v,.7)-r.m*G9*(Math.sin(th)+CRR*Math.cos(th))-.5*RHO*cda*r.v*r.v;
  r.v=Math.max(grade<-.02?Math.min(3,SURF[SURFK].vmax):0,Math.min(SURF[SURFK].vmax,r.v+F/(r.m+1.5)*dt));
  r.dist+=r.v*dt;
}
function gradeAt(d,dist){const i=Math.max(5,Math.min(d.ele.length-6,Math.floor(dist/10)||0));return (d.ele[i+5]-d.ele[i-5])/100}
function lerpArr(a,dist){const f=dist/10,i=Math.max(0,Math.min(a.length-2,Math.floor(f))),t=Math.max(0,Math.min(1,f-i));return a[i]+(a[i+1]-a[i])*t}

/* ---------- banor: en del av rutten, eller flera varv, så att loppet passar tiden du har ---------- */
const TTAB={};
function timeTable(id){ // beräknad tid från start till varje punkt i lopptempo
  const k=[S.pftp,S.pkg].join();if(TTAB[id]&&TTAB[id].k===k)return TTAB[id].t;
  const d=routeData[id],pS=SURFK;setSurf(id);const n=d.ele.length,t=new Float32Array(n);
  for(let i=1;i<n;i++)t[i]=t[i-1]+10/Math.max(1,steadySpeed(S.pftp*.9,gradeAt(d,i*10),S.pkg,.25));
  SURFK=pS;CRR=SURF[pS].crr;TTAB[id]={k,t};return t}
const canLap=id=>{const r=ROUTES.find(x=>x.id===id)||{};return !!r.loop||r.surf==='city'};
// Etappernas tid i minuter. Prolog och sprint är korta även när man kör hela banorna (dur 0).
const fmtMin=(dur,fmt)=>fmt==='prolog'?(dur?Math.max(6,Math.min(12,dur*.3)):8):fmt==='sprint'?(dur?Math.max(12,dur*.6):20):dur&&isITT(fmt)?Math.max(10,dur/2):dur;
function lenFor(id,min){ // banans längd i 10-metersbitar, 0 = hela rutten
  const d=routeData[id];if(!min||!d)return 0;const t=timeTable(id),n=d.x.length-1,T=t[n],s=min*60;
  let L;if(s<T){let i=n;while(i>0&&T-t[i]<s)i--;L=n-i}else L=canLap(id)?n*s/T:n;
  L=Math.max(150,Math.round(L/50)*50);return Math.abs(L-n)<50||(L>n&&!canLap(id))?0:L}
function estTime(id,L){const t=timeTable(id),n=t.length-1;return !L?t[n]:L<=n?t[n]-t[n-L]:t[n]*L/n}
function courseLen(id,L){ // slutar alltid på ruttens riktiga mål
  const d=routeData[id],n=d.x.length-1;if(!L||L===n)return d;
  const loop=(ROUTES.find(r=>r.id===id)||{}).loop,idx=[],turns=[];if(L>n&&!canLap(id))return d;
  for(let k=L;k>=0;k--){const m=k%(2*n);idx.push(loop?(((n-k)%n)+n)%n||(k===0?n:0):m<=n?n-m:m-n);if(!loop&&k&&k<L&&k%n===0)turns.push((L-k)*10)}
  const f=a=>idx.map(i=>a[i]);return{...d,x:f(d.x),y:f(d.y),ele:f(d.ele),total:L*10,cut:L*10,idx,turns}}
const courseFor=(id,dur,fmt)=>courseLen(id,lenFor(id,fmtMin(dur,fmt)));
function courseTxt(id,L){const d=routeData[id],n=d.x.length-1;if(!L)return'hela banan';
  if(L<n)return`sista ${nf(L/100)} km`;const v=L/n;return ROUTES.find(r=>r.id===id).loop?`${nf(v)} varv`:`${nf(L/100)} km fram och tillbaka`}

/* ---------- backintervaller: bergets sista bit, så lång att den räcker passet ut, med backar som passar tiden ---------- */
// Kortaste och längsta backe och kortaste vila i sekunder. Kortare pass får kortare backar så att det blir flera
const HILLT=dur=>dur<=20?[45,120,60]:dur<=45?[60,180,90]:[75,240,120];
const HILLC=new Map();
function hillPlan(id,dur){ // {hot: 1 i varje 10-metersbit av hela berget som körs hårt, L: banans längd i bitar (0 = hela), n: antal backar, lo/hi: deras tid, g: lutning, laps}
  const d=routeData[id],plan=cutWu(buildPlan('hills',dur)),key=[id,dur,S.pftp,S.pkg,plan.length].join();if(HILLC.has(key))return HILLC.get(key);
  const pS=SURFK;setSurf(id);
  const n=d.ele.length-1,g=[],th=[],te=[],[w0,w1,r0]=HILLT(dur),zW=z=>hrPower(S.pmax*z/100,90);
  for(let i=0;i<=n;i++){g.push(gradeAt(d,i*10));th.push(10/Math.max(1,steadySpeed(zW(85.5),g[i],S.pkg)));te.push(10/Math.max(1,steadySpeed(zW(65),g[i],S.pkg)))}
  // brantare än mitten av berget ger plus, flackare minus. Välj de backar som tillsammans ger mest inom gränserna ovan
  const thr=Math.max(.05,[...g].sort((a,b)=>a-b)[Math.floor(n/2)]),cum=f=>{const c=[0];for(let i=0;i<n;i++)c.push(c[i]+f(i));return c};
  const TH=cum(i=>th[i]),TE=cum(i=>te[i]),V=cum(i=>(g[i]-thr)*th[i]),A=[0],from=[-1],H=[-1e9],beg=[0];let k=0;
  for(let i=1;i<=n;i++){
    H[i]=-1e9;for(let j=i-1;j>=0&&TH[i]-TH[j]<=w1;j--)if(TH[i]-TH[j]>=w0&&A[j]+V[i]-V[j]>H[i]){H[i]=A[j]+V[i]-V[j];beg[i]=j}
    A[i]=A[i-1];from[i]=-1;while(k<i&&TE[i]-TE[k]>=r0){if(H[k]>A[i]){A[i]=H[k];from[i]=k}k++}}
  const hot=new Uint8Array(n+1);let i=n,e=-1;for(let q=0;q<=n;q++)if(H[q]>A[n]&&(e<0||H[q]>H[e]))e=q;
  while(i>0){if(e<0){if(from[i]<0){i--;continue}e=from[i]}hot.fill(1,beg[e],e);i=beg[e];e=-1}
  // kör passet i måltempo från en viss punkt
  const ride=s0=>{let D=s0*10,laps=0,t=0,c=0,gs=0;const iv=[];for(const s of plan){for(let q=0;q<s.sec;q++){const i=Math.min(n,Math.floor(D/10)),h=s.kind==='hills'&&hot[i];
      if(h){c++;gs+=g[i]}else if(c){iv.push([c,gs/c]);c=gs=0}
      D+=s.kind==='hills'?10/(h?th[i]:te[i]):steadySpeedC(s,i);if(D>=n*10){D=s0*10;laps++}t++}}
    return{laps,iv:iv.filter(x=>x[0]>=30)}};
  const ez={},steadySpeedC=(s,i)=>{const z=(s.z[0]+s.z[1])/2,q=z+':'+i;return ez[q]??(ez[q]=steadySpeed(zW(z),g[i],S.pkg))};
  // hela halva kilometrar, så att banan är densamma även om profilen ändras lite
  let L=0,o=null;for(let l=100;l<n;l+=50){const q=ride(n-l);if(q.laps)continue;if(!o||q.iv.length>o.iv.length){L=l;o=q}if(o.iv.length>1||l>=L+200)break} // börja lite längre ner om det behövs för att få två backar
  o=o||ride(0);const iv=o.iv.map(x=>x[0]);SURFK=pS;CRR=SURF[pS].crr;
  const res={hot,L,laps:o.laps,n:iv.length,lo:iv.length?Math.min(...iv):0,hi:iv.length?Math.max(...iv):0,g:mean(o.iv.map(x=>x[1]))};
  if(HILLC.size>200)HILLC.clear();HILLC.set(key,res);return res}

/* ---------- setup UI ---------- */
const VID={},TOPN=3;
// Rutterna delas in efter terräng, samma grupper i Träna och Tävla (se kindOf)
const KINDS=[['flat','Platt'],['hill','Kuperat'],['mtn','Berg']];
const kindRoutes=k=>ROUTES.filter(r=>kindOf(r.id)===k);
// Först väljer man cykel (samma val i Träna och Tävla), sedan terräng. Bara landsväg har så många banor att terrängen behövs.
const BIKES=[['road','Landsväg','Berg och städer'],['mtb','MTB','Stig och grusväg'],['cross','Cross','Korta leriga varv']];
const bikeRoutes=b=>ROUTES.filter(r=>bikeOf(r.id)===b&&r.surf!=='track');
const bikeBtns=()=>BIKES.map(([k,n,d])=>`<button class="goal" data-bk="${k}" aria-pressed="${S.bike===k}"><b>${n}</b><span>${d}</span></button>`).join('');
const routeRow=(r,{on,attr,facts,side,more})=>`<div class="ritem${on?' on':''}"><button ${attr}="${r.id}" aria-pressed="${on}"><i style="background-image:url(data/${r.id}-thumb.jpg)"></i><span><b>${r.name}</b><small>${facts}</small></span><em>${side||''}</em></button>${on&&more?`<div class="rmer">${more}</div>`:''}</div>`;
let tab='',troute='',allRoutes=false,allRace=false,filmR=ROUTES[0].id;
function vidPicker(id){const v=VID[id];
  if(!v)return `<div class="vid"><label class="vbtn">Lägg till film från vägen<input type="file" accept="video/*" data-v="${id}" hidden></label><span>En film filmad från cykeln, från start till topp. Den spelas i takt med din fart.</span></div>`;
  return `<div class="vid"><span>Film: <b style="color:var(--ink)">${esc(v.name)}</b> (${fmt(v.dur)})</span>
   <div class="trim"><label>Starten i filmen (sek)<input type="number" min="0" value="${v.start}" data-vs="${id}"></label><label>Toppen i filmen (sek)<input type="number" min="1" value="${v.end}" data-ve="${id}"></label></div>
   <button class="vbtn" data-vx="${id}">Ta bort filmen</button></div>`}
function addVideo(id,file){
  const url=URL.createObjectURL(file);const v=document.createElement('video');v.preload='metadata';v.src=url;
  v.onloadedmetadata=()=>{VID[id]={url,name:file.name,dur:v.duration,start:0,end:Math.floor(v.duration)};renderSetup();toast('Filmen är kopplad till '+ROUTES.find(r=>r.id===id).name+'.')};
  v.onerror=()=>toast('Den filmen går inte att spela i den här webbläsaren. Prova MP4 (H.264).');
}
function routeFit(r,goal,dur){
  const d=routeData[r.id];if(!d)return{score:0};if(goal==='field')return FTEST.fit(r,d);
  if(goal==='hills'&&!d.velo){const h=hillPlan(r.id,dur),m=x=>{const v=Math.round(x/30)/2;return nf(v,v%1?1:0)};
    return{score:Math.round(Math.max(20,Math.min(99,30+h.g*400+Math.min(5,h.n)*2-h.laps*25))),
      why:`${h.n===1?`En backe på ungefär ${m(h.hi)} min`:`${h.n} backar på ungefär ${m(h.lo)===m(h.hi)?'':m(h.lo)+'–'}${m(h.hi)} min`}, i snitt ${nf(h.g*100)} % brant.${h.laps?' Berget är kortare än passet, så du börjar om nedifrån när du är uppe.':h.L?' Du startar en bit upp och kör mot toppen.':' Du startar i dalen och kör mot toppen.'}`}}
  if(d.velo)return{score:{rec:55,end:52,tempo:70,thr:68,vo2:72,ftp:75}[goal]||20,why:goal==='climb'?'Helt platt, välj ett berg för det här passet.':'Helt platt och jämnt utan vind, bra för intervaller och för att hålla exakt tryck. Du ser varvtiden hela tiden.'};
  const prevS=SURFK;setSurf(r.id);try{return routeFit0(r,goal,dur,d)}finally{SURFK=prevS;CRR=SURF[prevS].crr}
}
function routeFit0(r,goal,dur,d){
  const plan=buildPlan(goal,dur);let dist=0;if(goal==='x4')dur=Math.round(plan.reduce((a,s)=>a+s.sec,0)/60);
  for(const s of plan){const P=hrPower(S.pmax*(s.z[0]+s.z[1])/200,90);
    for(let k=0;k<s.sec;k+=10){dist=Math.min(d.total,dist+steadySpeed(P,gradeAt(d,dist),S.pkg)*10)}}
  const cover=dist/d.total;
  let score=100-Math.abs(1-cover)*70;
  if(goal==='climb'||goal==='thr'||goal==='vo2'||goal==='x4')score+=(r.steep-7.5)*12;
  if(goal==='end'||goal==='tempo'||goal==='rec')score+=(d.total/1000-18)*1.2;
  // kalibreringen vill ha jämn, platt asfalt, hur långt man hinner spelar ingen roll
  if(goal==='hrcal')score=(r.kind==='flat'?99:95)-Math.max(0,r.steep)*8-(r.surf==='trail'||r.surf==='gravel'?40:0);
  score=Math.max(20,Math.min(99,Math.round(score)));
  const g=GOALS.find(x=>x.id===goal);
  let why=r.loop?(cover>=1?`Du hinner ett helt varv och fortsätter på nästa.`:`Du hinner cirka ${Math.round(cover*100)} % av varvet (${nf(dist/1000)} km) på ${dur} min i ${g.name.toLowerCase()}-tempo.`):cover>=1?`Du hinner upp, sedan rullar du vidare från dalen igen.`:`Du kommer cirka ${Math.round(cover*100)} % upp (${nf(dist/1000)} km) på ${dur} min i ${g.name.toLowerCase()}-tempo.`;
  const longR=d.total>17000,steepR=r.steep>=7.6;
  if(goal==='ftp')why='Rutten är bara kuliss, testet styrs av watt. Välj den du gillar.';
  else if(goal==='hrcal')why='Rutten är bara kuliss. Platt är bäst, då är det lättare att hålla jämnt.'+(r.steep<=2?' Den här är platt.':'');
  else if(r.bike==='cross'&&goal!=='rec'&&goal!=='end')why+=' Korta branta stick om och om igen, du får ta i på varje varv.';
  else if(goal==='vo2'||goal==='x4'||goal==='thr'||goal==='climb')why+=steepR?' Brant, perfekt för hårda block.':' Lite flackare, bra men mindre intensiv.';
  else if(r.bike==='cross')why+=' Korta varv med branta stick, bra för fartväxling.';
  else if(r.surf==='trail')why+=' Kurvig stig där farten är låg, du jobbar mer mot underlaget än mot backen.';
  else if(r.surf==='city')why+=' Platt stadsrunda, bra för jämn kadens och lugnare pass.';
  else if(r.kind==='hill')why+=' Korta backar med vila emellan, bra för fartväxling.';
  else if(r.kind==='flat')why+=' Platt och snabb, bra för jämnt tryck.';
  else if(r.surf==='gravel')why+=' Lerig grusväg ger tyngre rullmotstånd, varje meter kostar lite mer än på asfalt.';
  else why+=longR?' Lång och jämn, passar långa block.':' Kortare och brantare, kräver att du håller igen.';
  return{score,why};
}
function profileSVG(d,w,h,col){
  const n=120,pts=[];const lo=Math.min(...d.ele),hi=Math.max(...d.ele);
  for(let i=0;i<=n;i++){const k=Math.round(i/n*(d.ele.length-1));pts.push(`${(i/n*w).toFixed(1)},${(h-(d.ele[k]-lo)/(hi-lo)*(h-4)-2).toFixed(1)}`)}
  return `<svg class="prof-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polygon points="0,${h} ${pts.join(' ')} ${w},${h}" fill="${col}" opacity=".85"/></svg>`;
}
const climbOf=d=>{let g=0;for(let k=10;k<d.ele.length;k+=10)g+=Math.max(0,d.ele[k]-d.ele[k-10]);return Math.round(g)};
const rStats=d=>{const lo=Math.min(...d.ele),hi=Math.max(...d.ele);return{lo,hi,km:nf(d.total/1000),gain:Math.round(hi-lo),avg:nf((hi-lo)/d.total*100)}};

const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const gauss=()=>(Math.random()+Math.random()+Math.random()+Math.random()-2)/.58; // ungefär normalfördelat
function makeField(withMate){
  const df=DIFFS.find(x=>x.id===S.diff).f,base=S.pftp/(S.pkg-8)*df,rnd=Math.random;
  const types=['climb','climb','sprint','sprint','attack','attack','wheel','roul','all',...shuffle(Object.keys(TYPES)).slice(0,2)],who=shuffle(NAMES),teams=shuffle(TEAMS);
  const f=shuffle(types).map((type,i)=>{const T=TYPES[type],kg=T.kg[0]+rnd()*(T.kg[1]-T.kg[0]),wkg=base*(.89+rnd()*.13);
    return{name:who[i][0],nat:who[i][1],type,team:teams[i%teams.length],kg,m:kg+8,ftp:wkg*kg,wkg,wp:13000+rnd()*11000,agg:.2+rnd()*.8,ai:true}});
  if(withMate){const kg=70,wkg=S.pftp/(S.pkg-8)*1.06;f.push({name:'Erik Sandberg',nat:'SE',type:'roul',team:['#ff6a2b','#222222'],kg,m:kg+8,ftp:wkg*kg,wkg,wp:20000,agg:0,ai:true,mate:true})}
  return f;
}
// Startfältet lottas inför varje lopp och visas innan start
let FIELD=null;
function getField(mate,fresh){const k=[S.diff,S.pftp,S.pkg,!!mate].join();if(fresh||!FIELD||FIELD.k!==k)FIELD={k,f:makeField(mate)};return FIELD.f}

/* ---------- history ---------- */
const SRCN={demo:'Demo',hr:'Puls',power:'Wattmätare',cad:'Kadens'};
const PSRC={demo:'demo','live':'power','från kadens':'cad','från puls':'hr'};
const KN={train:'Träning',race:'Lopp',tt:'Tempolopp',ftp:'FTP-test',field:'Fälttest'};
const H={grp:'',met:'',all:false};
const getLog=()=>LS.get('spin-log',[]);
const rName=id=>(ROUTES.find(r=>r.id===id)||{}).name||id||'';
const gName=id=>(GOALS.find(g=>g.id===id)||{}).name||id||'';
const isTest=e=>e.test!=null?!!e.test:e.src==='demo'||!!e.fast;
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const sDate=e=>new Date(e.date).toLocaleDateString(I18N.loc,{day:'numeric',month:'short'});
// Två pass samma dag skiljs åt med klockslag
const sDates=(a,b)=>b&&sDate(a)===sDate(b)?[a,b].map(e=>new Date(e.date).toLocaleTimeString(I18N.loc,{hour:'2-digit',minute:'2-digit'})):[sDate(a),b?sDate(b):''];
const sTitle=e=>e.kind==='train'?(e.goal==='x4'?x4Name(x4Lvl(e.lvl)):e.goal?gName(e.goal):e.note||'Träning'):e.kind==='field'&&e.set?'Fälttest 2×8 min':KN[e.kind]||e.kind;
// Pass i samma grupp går att jämföra med varandra: samma träningsmål, eller samma rutt i samma sorts lopp
// e.cut = banans längd i meter när bara en del av rutten kördes, e.itt = tempoetapp
const grpOf=e=>e.kind==='field'&&e.set?`field:${e.route}:0:s`:e.ev?`bana:${e.ev}:${e.cut||0}`:e.kind==='train'?(e.goal?'train:'+e.goal+(e.goal==='x4'?':'+x4Lvl(e.lvl):''):''):e.kind==='ftp'?'ftp':e.kind+':'+e.route+(e.cut||e.itt?':'+(e.cut||0):'')+(e.itt?':i':'');
const grpName=k=>{const[a,b,c,i]=k.split(':');return a==='field'&&i?`${KN.field} ${rName(b)} 2×8 min`:a==='bana'?`${(VELO.EV[b]||{}).n||'Banlopp'} ${nf(c/1000)} km`:a==='train'?(b==='x4'?x4Name(+c):gName(b)):a==='ftp'?'FTP-test':`${i?'Tempoetapp':KN[a]} ${rName(b)}${+c?` ${nf(c/1000)} km`:''}`};
const counted=e=>!isTest(e)&&!e.ab;

function saveLog(L){
  while(L.length>1000)L.shift();
  L=L.map((e,i)=>e.c&&i<L.length-400?{...e,c:undefined}:e); // kurvorna tar mest plats, behåll de 400 senaste
  for(let k=0;k<6;k++){
    try{localStorage.setItem('spin-log',JSON.stringify(L));return true}catch(e){let n=Math.ceil(L.filter(x=>x.c).length/2);if(!n)break;L=L.map(x=>x.c&&n-->0?{...x,c:undefined}:x)}}
  toast('Passet kunde inte sparas, lagringen i webbläsaren är full eller avstängd.');return false}

function recSrc(){const k=PSRC[R.psrc]||'hr';R.srcN=R.srcN||{};R.srcN[k]=(R.srcN[k]||0)+1;if(R.speed>1)R.fast=true}
// Hur många slag pulsen faller första minuten efter varje hårt block (snitt). Kräver riktig puls utan avbrott.
function hrRecovery(){
  if(!R.plan||R.goal==='ftp'||R.fast)return null;
  const at=new Map(R.rec.map(r=>[r[0],r[1]])),near=t=>{for(const d of[0,-1,1,-2,2]){const v=at.get(Math.round(t)+d);if(v>0)return v}return 0};
  const drops=[];let t=0;
  R.plan.forEach((s,i)=>{t+=s.sec;const n=R.plan[i+1];if(s.kind!=='work'&&s.kind!=='test'||!n||n.kind!=='easy'||n.sec<60||(R.sk||[]).some(k=>k>=t-s.sec&&k<t+60))return;
    const a=near(t),b=near(t+60);if(a>=S.pmax*.7&&b)drops.push(a-b)});
  return drops.length?Math.round(mean(drops)):null}
// Varje helt genomfört 4×4-block: [snittpuls i andra halvan, högsta puls, snittwatt]. Puls 0 = ingen pulsmätare.
function x4Blocks(){const o=[];let t=0;
  for(const s of R.plan){const a=t;t+=s.sec;if(!s.x4)continue;if(R.t<t-.5||(R.sk||[]).some(k=>k>=a&&k<t))break;
    const q=R.rec.filter(r=>r[0]>a&&r[0]<=t),h=q.map(r=>r[1]),half=q.filter(r=>r[0]>a+s.sec/2).map(r=>r[1]).filter(x=>x>0);
    if(q.length)o.push([Math.round(mean(half)),Math.max(0,...h),Math.round(mean(q.map(r=>r[3])))])}
  return o}
// Nådde blocket målpulsen? Långa block bedöms på andra halvan, korta på toppen. null = ingen puls att bedöma.
const x4Hit=(e,b)=>{const L=X4[x4Lvl(e.lvl)],v=L.w>2?b[0]:b[1];return v>0?v>=Math.round((e.pm||S.pmax)*L.z[0]/100):null};
const x4B=e=>e.goal==='x4'&&Array.isArray(e.blk)?e.blk:[];
const x4Hr=e=>{const a=x4B(e).map(b=>b[0]).filter(x=>x>0);return a.length?Math.round(mean(a)):0};
// Watt i blocken: från wattmätare, eller avlästa på cykelns display. Watt som räknats fram ur pulsen säger inget om formen.
const x4W=e=>e.goal!=='x4'?0:e.mw>0?e.mw:(e.src==='power'||e.src==='demo')?Math.round(mean(x4B(e).map(b=>b[2]))):0;
const x4Done=e=>!e.ab&&x4B(e).length>=X4[x4Lvl(e.lvl)].n;
// Nästa steg efter passet e: upp när allt satt och RPE var högst 8, ner vid RPE 10, annars samma igen
function x4Next(e){const l=x4Lvl(e.lvl);if(!x4Done(e)||!e.rpe)return l;if(e.rpe>=10)return Math.max(0,l-1);
  return e.rpe<=8&&x4B(e).every(b=>x4Hit(e,b)!==false)?Math.min(X4T,l+1):l}
const x4Last=()=>getLog().filter(e=>e.goal==='x4'&&!isTest(e)).pop();
function x4Advice(e){const l=x4Lvl(e.lvl),n=x4Next(e),miss=x4B(e).filter(b=>x4Hit(e,b)===false).length;
  if(!x4Done(e))return`Alla block blev inte klara. Kör ${l===X4T?'testet':'steget'} igen${l?`, eller gå ner till ${x4Dose(l-1)}`:''}.`;
  if(!e.rpe)return l===X4T?'Svara på hur tungt det var, så blir testet lättare att jämföra nästa gång.':'Svara på hur tungt det var, så får du ett förslag på nästa steg.';
  if(n>l)return`Du är redo för nästa steg: ${n===X4T?'hela 4×4-testet':x4Dose(n)}.`;
  if(n<l)return`Det var maximalt tungt. Ta ${x4Dose(n)} nästa gång och bygg vidare därifrån.`;
  const m=miss?`Pulsen nådde inte målet i ${miss} av ${x4B(e).length} block. `:'';
  if(l===X4T)return m+(miss?(e.rpe<=8?'Ta i lite mer nästa gång.':'Det var ändå tungt, så kontrollera att maxpulsen i profilen stämmer.'):'Hela 4×4 är klart. Gör om testet om 4–6 veckor och jämför.');
  return m+(miss?(e.rpe<=8?'Kör samma steg igen och ta i lite mer.':'Kör samma steg igen, och kontrollera att maxpulsen i profilen stämmer.'):'Kör samma steg igen tills det känns som högst RPE 8.')}
function x4HTML(e){if(e.goal!=='x4')return'';const B=x4B(e),L=X4[x4Lvl(e.lvl)],pm=e.pm||S.pmax,ok=B.filter(b=>x4Hit(e,b)).length,hasHr=B.some(b=>b[1]>0),w=e.src==='power'||e.src==='demo';
  return`<div class="hbox x4"><h3>${esc(x4Name(x4Lvl(e.lvl)))}</h3><p>${B.length} av ${L.n} block klara${hasHr?`, ${ok} med pulsen i mål (minst ${Math.round(pm*L.z[0]/100)} slag)`:''}</p>
  ${B.length?`<table class="res cmp"><tr><th></th>${hasHr?'<th>Puls</th><th>Högst</th>':''}${w?'<th>Watt</th>':''}</tr>${B.map((b,i)=>`<tr><td>Block ${i+1}</td>${hasHr?`<td${x4Hit(e,b)?' class="ok"':''}>${b[L.w>2?0:1]?`${b[0]||'–'} (${Math.round(b[0]/pm*100)} %)`:'–'}</td><td>${b[1]||'–'}</td>`:''}${w?`<td>${b[2]} W</td>`:''}</tr>`).join('')}</table>${hasHr?'<p class="note">Puls är snittet i andra halvan av blocket, när den hunnit upp.</p>':''}`:''}
  <h4>Hur tungt var det sista blocket? (RPE)</h4><div class="x4rpe">${RPET.map((t,i)=>`<button data-xr="${i+1}" data-xd="${esc(e.date)}" aria-pressed="${e.rpe===i+1}" aria-label="RPE ${i+1}: ${esc(t)}">${i+1}</button>`).join('')}</div>${e.rpe?`<p class="note">RPE ${e.rpe}: ${esc(RPET[e.rpe-1])}</p>`:''}
  ${w?'':`<label class="csel">Snittwatt i blocken enligt cykelns display (valfritt)<input type="number" inputmode="numeric" min="30" max="900" data-xw="${esc(e.date)}" value="${e.mw||''}" placeholder="W"></label>`}
  <p class="x4adv">${x4Advice(e)}</p></div>`}
// Sparar svaret på ett pass och ritar om rutan där den visas
function x4Set(date,k,v){let e=null;saveLog(getLog().map(x=>x.date===date?(e={...x,[k]:v||undefined}):x));if(!e)return;
  if(e.goal==='x4'&&!isTest(e)&&x4Last().date===date){S.x4=x4Next(e);save()}
  const a=$('aft');if(a)a.innerHTML=x4HTML(e)+FTEST.html(e)+afterRide(e);else openSession(date,document.querySelector('[data-hc]')?.value)}
function curve(rec,dist){const n=Math.max(1,Math.ceil(rec.length/180)),h=[],p=[];
  for(let i=0;i<rec.length;i+=n){const a=rec.slice(i,i+n),hr=a.map(r=>r[1]).filter(x=>x>0);h.push(Math.round(mean(hr)));p.push(Math.round(mean(a.map(r=>r[3]))))}
  // avståndet vid slutet av varje bit, så att passet kan köras om som hare (mate.js)
  return dist?{s:n,h,p,d:h.map((_,i)=>Math.round(rec[Math.min(rec.length,(i+1)*n)-1][4]*10)/10)}:{s:n,h,p}}
function sessionEntry(ab){
  const T=rideStats(R.kind==='train'?gName(R.goal):R.tt?'Tempolopp':TOUR.rt.name);
  const src=S.src==='demo'?'demo':Object.entries(R.srcN||{hr:1}).sort((a,b)=>b[1]-a[1])[0][0];
  const e={date:new Date().toISOString(),kind:R.goal==='ftp'?'ftp':R.tt?'tt':R.kind,route:R.id,dur:Math.round(R.me.done?R.me.time:T.dur),dist:Math.round(T.dist),avgP:T.avgP,avgHr:T.avgHr,maxHr:T.maxHr,gain:Math.round(T.gain),src,ftp:S.pftp,c:curve(T.rec,R.kind==='train'||R.tt&&!R.d.cut)};
  if(T.avgCad&&(src==='demo'||src==='cad'||fresh('cad')))e.avgCad=T.avgCad;
  if(R.kind==='train'){e.goal=R.goal;const h=hrRecovery();if(h!=null)e.hrr=h}
  if(R.goal==='x4'){e.lvl=R.lvl;e.pm=S.pmax;e.blk=x4Blocks()}
  if(R.ftpRes)e.note='FTP '+R.ftpRes+' W';
  if(R.kind==='race'&&!R.tt&&TOUR.rt.stages.length>1)e.note=`${TOUR.rt.name}, etapp ${TOUR.stage+1}`;
  if(R.ev){e.ev=R.ev.id;e.cut=R.d.total;e.note=R.ev.n}
  if((R.kind==='race'||R.goal==='hills')&&R.d.cut)e.cut=R.d.cut;if(R.itt)e.itt=1;
  if(R.goal==='field')FTEST.entry(e,R);
  if(R.fast)e.fast=1;if(ab&&!R.fin)e.ab=1;
  return e}
// Sparar passet som just kördes. Anropas innan R nollas. Ger tillbaka det sparade passet, eller null.
function logSession(ab){
  LS.set('spin-live',null);LS.set('spin-draft',null);if(R.t<=60||!R.rec.length)return null;
  const e=sessionEntry(ab);const L=getLog();L.push(e);
  try{navigator.storage?.persist?.().catch(()=>{})}catch(x){}
  return saveLog(L)?e:null}
function saveDraft(){LS.set('spin-live',null);const dr=LS.get('spin-draft',null);if(dr&&dr.date){const L=getLog();L.push(dr);saveLog(L);LS.set('spin-draft',null);return true}return false}
function migrateHistory(){
  // Ett pass som aldrig avslutades går att fortsätta en stund (se spin-live), annars sparas det som avbrutet
  if(!liveRide())saveDraft();
  // Stadsrutterna och Velamsund fick ny sträckning 22 dec 2026. Tider från den gamla banan går inte att jämföra, så de läggs åt sidan
  if(!LS.get('spin-city2',0)){for(const k of lsKeys())if(/^spin-tt(demo)?-(kobenhavn|stockholm|velamsund)/.test(k)){localStorage.setItem(k.replace('spin-tt','spin-old-tt'),localStorage.getItem(k));localStorage.removeItem(k)}LS.set('spin-city2',1)}
  if(!LS.get('spin-city3',0)){for(const k of lsKeys())if(/^spin-tt(demo)?-stockholm/.test(k)){localStorage.setItem(k.replace('spin-tt','spin-old2-tt'),localStorage.getItem(k));localStorage.removeItem(k)}LS.set('spin-city3',1)} // ny sträckning i Stockholm
  if(!LS.get('spin-sving',0)){for(const k of lsKeys())if(/^spin-tt(demo)?-(kobenhavn|stockholm|oslo|sydney|valkenburg|hellas|velamsund)/.test(k)){localStorage.setItem(k.replace('spin-tt','spin-old3-tt'),localStorage.getItem(k));localStorage.removeItem(k)}LS.set('spin-sving',1)} // man bromsar i svängarna: 3–10 % längre tid här
  if(LS.get('spin-hv',0)>=2)return;
  // Före pulsläget (21 dec 2026) gav ingen enhet riktiga data, så de passen är demo
  saveLog(getLog().map(e=>e.src?e:{...e,...(e.date<'2026-12-21T19:00'?{src:'demo'}:{}),...(e.kind==='train'&&!e.goal?{goal:(GOALS.find(g=>g.name===e.note)||{}).id}:{})}));
  for(const r of ROUTES){const o=LS.get(ttKey(r.id),null);if(!o||!Array.isArray(o.hist))continue;
    const demo=o.hist.filter(h=>h.src==='demo');if(!demo.length&&(o.best||{}).src!=='demo')continue;
    const real=o.hist.filter(h=>h.src!=='demo'),fast=a=>a.reduce((m,h)=>!m||h.time<m.time?h:m,null),bd=(o.best||{}).src==='demo';
    ttSave(r.id,{best:bd?o.best:fast(demo),hist:demo},true);ttSave(r.id,{best:bd?fast(real):o.best,hist:real},false)}
  LS.set('spin-hv',2)}

/* --- diagram --- */
const C1='#3987e5',C2='#d95926';
const METS={
  time:{n:'Tid',get:e=>e.kind==='field'?FTEST.T(e):e.dur,f:fmt,d:'Tid till mål. Lägre är snabbare.'},
  fw:{n:'Watt i testet',get:e=>FTEST.W(e),f:v=>Math.round(v)+' W',d:'Snittwatt i fälttestet, från wattmätare eller avläst på cykeln. Fler watt betyder att du blivit starkare.'},
  wps:{n:'Watt per slag',get:e=>FTEST.wps(e),f:v=>nf(v,2),d:'Snittwatt delat med snittpuls. Stiger siffran får du ut mer kraft av varje hjärtslag.'},
  hrr:{n:'Återhämtning',get:e=>e.hrr,f:v=>Math.round(v)+' slag',d:'Så många slag faller pulsen första minuten efter ett hårt block. Stiger siffran över tid är det ett tecken på bättre kondition.'},
  hr:{n:'Snittpuls',get:e=>e.avgHr,f:v=>Math.round(v)+' slag/min',d:'Snittpuls för hela passet.'},
  bw:{n:'Watt i blocken',get:x4W,f:v=>Math.round(v)+' W',d:'Snittwatt i de hårda blocken, från wattmätare eller avläst på cykeln. Fler watt vid samma puls betyder bättre kondition.'},
  bhr:{n:'Puls i blocken',get:x4Hr,f:v=>Math.round(v)+' slag/min',d:'Snittpuls i andra halvan av blocken. Jämför med watten: lägre puls vid samma watt betyder bättre kondition.'},
  watt:{n:'Snittwatt',get:e=>e.src==='power'?e.avgP:0,f:v=>Math.round(v)+' W',d:'Bara pass med riktig wattmätare.'}};
const metsFor=(k,L)=>(k.startsWith('train:x4')?['bw','hrr','bhr']:k.startsWith('field')?['fw','time','wps','hrr','hr']:k.startsWith('train')?['hrr','watt','hr']:k.startsWith('bana')&&!k.startsWith('bana:ip')?['watt','hr']:['time','watt','hr']).filter(m=>L.some(e=>METS[m].get(e)>0));
function ticks(lo,hi,time,fine){const steps=fine?[.02,.05,.1,.2,.5,1]:time?[5,10,15,30,60,120,300,600,1200]:[1,2,5,10,20,50,100,200];
  const st=steps.find(s=>(hi-lo)/s<=4)||steps[steps.length-1];const a=[];for(let v=Math.floor(lo/st)*st;v<hi+st;v+=st)a.push(v);return a}
function trendSVG(E,m){const v=E.map(m.get),tk=ticks(Math.min(...v),Math.max(...v)+.01,m===METS.time,m===METS.wps),lo=tk[0],hi=tk[tk.length-1];
  const X=i=>E.length===1?190:52+i/(E.length-1)*276,Y=x=>124-(x-lo)/(hi-lo)*98,tl=x=>m===METS.time?fmt(x):m===METS.wps?nf(x,2):x,n=E.length-1;
  return `<svg viewBox="0 0 360 150" class="hsvg" role="img" aria-label="${m.n}, ${E.length} pass, från ${m.f(v[0])} till ${m.f(v[n])}">${tk.map(t=>`<line x1="44" x2="348" y1="${Y(t)}" y2="${Y(t)}" stroke="#2c3833"/><text x="38" y="${Y(t)+4}" text-anchor="end">${tl(t)}</text>`).join('')}
  <polyline points="${v.map((x,i)=>X(i)+','+Y(x)).join(' ')}" fill="none" stroke="${C1}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
  ${v.map((x,i)=>`<g class="dot" data-dot="${esc(E[i].date)}"><title>${sDate(E[i])}: ${m.f(x)}</title><circle cx="${X(i)}" cy="${Y(x)}" r="14" fill="transparent"/><circle cx="${X(i)}" cy="${Y(x)}" r="4.5" fill="${C1}" stroke="#1a2420" stroke-width="2"/></g>`).join('')}
  <text class="v" x="${X(n)}" y="${Y(v[n])+(n&&v[n-1]>v[n]?21:-11)}" text-anchor="${n?'end':'middle'}">${m.f(v[n])}</text>
  <text x="${X(0)}" y="145" text-anchor="${n?'start':'middle'}">${sDate(E[0])}</text>${n?`<text x="${X(n)}" y="145" text-anchor="end">${sDate(E[n])}</text>`:''}</svg>`}
function trendHTML(L){
  const by={};L.filter(counted).forEach(e=>{const k=grpOf(e);if(k&&k!=='ftp')(by[k]=by[k]||[]).push(e)});
  const ks=Object.keys(by).filter(k=>metsFor(k,by[k]).length).sort((a,b)=>by[b].length-by[a].length);if(!ks.length)return'';
  const k=ks.includes(H.grp)?H.grp:ks[0],ms=metsFor(k,by[k]),mk=ms.includes(H.met)?H.met:ms[0],m=METS[mk],E=by[k].filter(e=>m.get(e)>0).slice(-20);
  const a=m.get(E[0]),b=m.get(E[E.length-1]),df=b-a,sg=df>0?'+':df<0?'−':'±';
  return `<h4>Utveckling per passtyp</h4><div class="hbox"><div class="row">${ks.map(x=>`<button class="chip" data-hg="${x}" aria-pressed="${x===k}">${grpName(x)} (${by[x].length})</button>`).join('')}</div>
   ${ms.length>1?`<div class="row">${ms.map(x=>`<button class="chip" data-hm="${x}" aria-pressed="${x===mk}">${METS[x].n}</button>`).join('')}</div>`:''}
   ${trendSVG(E,m)}<p class="hsum">${E.length>1?`${m.n}: ${m.f(a)} första gången, ${m.f(b)} senast (${sg}${mk==='time'?fmt(Math.abs(df)):mk==='wps'?nf(Math.abs(df),2):Math.round(Math.abs(df))}).`:'Kör samma pass en gång till, så ser du skillnaden här.'}</p>
   <p class="note">${m.d}${mk==='time'&&E.some(e=>e.src==='hr'&&e.kind!=='field')?' I pulsläget räknas farten fram från pulsen, så tiden visar hur hårt du tog i snarare än hur stark du är.':''} Tryck på en punkt för att öppna passet.</p></div>`}

/* --- ett pass, och pass mot pass --- */
function hrChart(a,b){
  const dn=sDates(a,b),S2=[[a,C1],[b,C2]].filter(([e])=>e&&e.c&&e.c.h&&e.c.h.some(x=>x>0));if(!S2.length)return'';
  const all=S2.flatMap(([e])=>e.c.h.filter(x=>x>0)),tk=ticks(Math.min(...all),Math.max(...all)+.01),lo=tk[0],hi=tk[tk.length-1],T=Math.max(60,...S2.map(([e])=>e.c.h.length*e.c.s));
  const X=t=>36+t/T*314,Y=v=>142-(v-lo)/(hi-lo)*128;const mst=[1,2,5,10,15,20,30].find(x=>T/60/x<=6)||60;const mt=[];for(let i=0;i*60<=T;i+=mst)mt.push(i);
  const path=e=>{let o='',pen=0;e.c.h.forEach((v,i)=>{if(!(v>0)){pen=0;return}o+=`${pen?'L':'M'}${X((i+.5)*e.c.s).toFixed(1)},${Y(v).toFixed(1)}`;pen=1});return o};
  return `<div class="hbox"><div class="leg"><b style="color:var(--ink)">Puls under passet</b>${S2.map(([e,c])=>`<span><i style="background:${c}"></i>${dn[e===a?0:1]}${b&&e===a?' (det här)':''}</span>`).join('')}</div>
  <svg viewBox="0 0 360 164" class="hsvg" id="hrc" style="touch-action:pan-y" role="img" aria-label="Pulskurva">${tk.map(t=>`<line x1="36" x2="350" y1="${Y(t)}" y2="${Y(t)}" stroke="#2c3833"/><text x="30" y="${Y(t)+4}" text-anchor="end">${t}</text>`).join('')}${mt.map(t=>`<text x="${X(t*60)}" y="159" text-anchor="middle">${t}</text>`).join('')}
  ${S2.slice().reverse().map(([e,c])=>`<path d="${path(e)}" fill="none" stroke="${c}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`).join('')}<line id="hrx" y1="14" y2="142" stroke="#a7b3ad" class="hide"/></svg><div class="rd" id="hrr">Minuter. Dra över kurvan för att läsa av.</div></div>`}
function bindHrChart(a,b){const el=$('hrc');if(!el)return;
  el.onpointerdown=el.onpointermove=ev=>{const dn=sDates(a,b),S2=[a,b].filter(e=>e&&e.c&&e.c.h&&e.c.h.some(x=>x>0)),T=Math.max(60,...S2.map(e=>e.c.h.length*e.c.s)),bb=el.getBoundingClientRect();
    const x=Math.max(36,Math.min(350,(ev.clientX-bb.left)/bb.width*360)),t=(x-36)/314*T,l=$('hrx');l.classList.remove('hide');l.setAttribute('x1',x);l.setAttribute('x2',x);
    $('hrr').textContent=`${fmt(t)} · `+S2.map(e=>`${dn[e===a?0:1]}: ${e.c.h[Math.floor(t/e.c.s)]||'–'}`).join(' · ')+' slag/min'}}
function cmpTable(a,b){
  const est=e=>e.kind==='field'?FTEST.W(e)?FTEST.W(e)+' W':'–':e.avgP?`${e.avgP} W${e.src==='power'?'':'*'}`:'–';
  const rows=[['Tid',METS.time.get,fmt],['Distans',e=>e.dist/1000,v=>nf(v)+' km'],['Höjdmeter',e=>Math.round(e.gain),v=>v+' m'],['Snittpuls',e=>e.avgHr,v=>v],['Maxpuls',e=>e.maxHr,v=>v],['Återhämtning',e=>e.hrr,v=>v+' slag'],['Puls i blocken',x4Hr,v=>v],['Watt i blocken',x4W,v=>v+' W'],['RPE',e=>e.rpe,v=>v],['Snittwatt',e=>e.kind==='field'?FTEST.W(e):e.avgP,null],['Watt per slag',e=>FTEST.wps(e),v=>nf(v,2),.005],['Kadens',e=>e.avgCad,v=>v]];
  const val=(r,e)=>r[2]?(r[1](e)>0?r[2](r[1](e)):'–'):est(e);
  const diff=r=>{const x=r[1](a),y=r[1](b);if(!(x>0&&y>0)||(!r[2]&&a.src!==b.src&&a.kind!=='field'))return'';const d=x-y;if(Math.abs(d)<(r[3]||.05))return'=';return(d>0?'+':'−')+(r[2]?r[2](Math.abs(d)):Math.abs(d)+' W')};
  const show=rows.filter(r=>r[1](a)>0||(b&&r[1](b)>0));
  return `<table class="res cmp"><tr><th></th><th>${b?sDates(a,b)[0]:'Passet'}</th>${b?`<th>${sDates(a,b)[1]}</th><th>Skillnad</th>`:''}</tr>${show.map(r=>`<tr><td>${r[0]}</td><td>${val(r,a)}</td>${b?`<td>${val(r,b)}</td><td>${diff(r)}</td>`:''}</tr>`).join('')}</table>${[a,b].some(e=>e&&e.avgP&&e.src!=='power'&&e.kind!=='field')?`<p class="note">* Watten är uppskattad${a.src==='hr'?' från pulsen':''}, inte uppmätt.</p>`:''}`}
const prevOf=(e,L)=>L.filter(x=>x.date<e.date&&grpOf(x)&&grpOf(x)===grpOf(e)&&!x.ab&&isTest(x)===isTest(e)).pop()||null;
function afterRide(e){ // rutan i sammanfattningen direkt efter passet
  if(!e)return'';
  if(isTest(e))return`<p class="note">Passet är sparat som ${e.src==='demo'?'demo':'framspolat'} och räknas inte in i din utveckling.</p>`;
  if(e.ab)return'<p class="note">Passet avslutades i förtid. Det är sparat, men räknas inte med i utvecklingskurvorna.</p>';
  const p=prevOf(e,getLog());setTimeout(()=>bindHrChart(e,p),0);
  return p?`<h3 style="margin:16px 0 0;font-size:22px">Jämfört med förra gången</h3>${cmpTable(e,p)}${hrChart(e,p)}`:`<p class="note">Passet är sparat. Nästa gång du kör ${esc(e.kind==='train'?sTitle(e):grpName(grpOf(e)))} jämförs det med det här.</p>`}
function openSession(id,other){
  const L=getLog(),e=L.find(x=>x.date===id);if(!e){closeSession();return}
  const opts=L.filter(x=>x!==e).reverse(),same=opts.filter(x=>grpOf(x)&&grpOf(x)===grpOf(e)),rest=opts.filter(x=>!same.includes(x));
  const b=other==null?prevOf(e,L):other?L.find(x=>x.date===other)||null:null;
  const op=x=>`<option value="${esc(x.date)}"${x===b?' selected':''}>${sDate(x)} · ${esc(sTitle(x))} · ${esc(rName(x.route))} · ${fmt(x.dur||0)}</option>`;
  $('sumbox').innerHTML=`<h2>${esc(sTitle(e))}</h2><div style="color:var(--mute)">${new Date(e.date).toLocaleDateString(I18N.loc,{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${esc(rName(e.route))}${e.src?' · '+SRCN[e.src]:''}${e.ab?' · avbrutet':''}${e.fast?' · framspolat':''}</div>
   ${x4HTML(e)}${FTEST.html(e)}
   ${opts.length?`<label class="csel">Jämför med<select data-hc="${esc(e.date)}"><option value="">Inget</option>${same.length?`<optgroup label="Samma sorts pass">${same.map(op).join('')}</optgroup>`:''}${rest.length?`<optgroup label="Andra pass">${rest.map(op).join('')}</optgroup>`:''}</select></label>`:''}
   ${cmpTable(e,b)}${hrChart(e,b)}
   ${isTest(e)?'<p class="note">Det här passet räknas inte in i din utveckling.</p>':''}
   <div class="btns"><button data-ht="${esc(e.date)}">${isTest(e)?'Räkna med passet':'Räkna inte med'}</button><button data-hx="${esc(e.date)}">Radera passet</button><button id="sesX" class="pri">Stäng</button></div>`;
  $('summary').classList.remove('hide');if(other==null)$('summary').scrollTop=0;bindHrChart(e,b)}
function closeSession(){$('summary').classList.add('hide');renderHist()}
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-dot]');if(g)openSession(g.dataset.dot)});

/* --- säkerhetskopia --- */
// Tempotider ligger per bana: "adh" för hela rutten, "adh@6500" för de sista 6,5 km
const ttIds=keys=>[...new Set(keys.map(k=>(k.match(/^spin-tt(?:demo)?-(.+)$/)||[])[1]).filter(k=>k&&/^[a-z]+(@\d{3,6})?$/.test(k)&&ROUTES.some(r=>r.id===k.split('@')[0])))];
const lsKeys=()=>{try{return Object.keys(localStorage)}catch(e){return[]}};
const ttName=k=>{const[a,b]=k.split('@');return rName(a)+(b?` ${nf(b/1000)} km`:'')};
const bakKeys=()=>['spin-log','spin-ftp','spin-mal',...ttIds(lsKeys()).flatMap(k=>[ttKey(k),ttKey(k,true)])];
async function exportBackup(){
  const data={};bakKeys().forEach(k=>{const v=LS.get(k,null);if(v)data[k]=v});
  const prof={};['pmax','prest','pkg','pftp','plthr','hrk','name'].forEach(k=>prof[k]=S[k]);if(S.look)prof.look=S.look;
  const day=new Date().toLocaleDateString('sv-SE');
  const ok=await shareFile(new Blob([JSON.stringify({app:'spinning',v:1,date:new Date().toISOString(),prof,data})],{type:'application/json'}),`spinning-historik-${day}.json`,'Säkerhetskopian sparas bland dina hämtade filer.');
  if(ok){LS.set('spin-bak',day);renderHist()}}
// Filen kommer utifrån: ta bara med kända fält, med rätt typ
const num=x=>Number.isFinite(+x)?+x:0,str=(x,n=60)=>String(x??'').slice(0,n),isDate=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d[\dT:.Z-]*$/.test(x)&&!isNaN(Date.parse(x));
function cleanEntry(e){if(!e||!isDate(e.date)||!KN[e.kind]||!ROUTES.some(r=>r.id===e.route))return null;
  const o={date:e.date,kind:e.kind,route:e.route};['dur','dist','avgP','avgHr','maxHr','gain','ftp','avgCad','hrr','fast','ab','test','cut','itt','lvl','rpe','mw','pm','tot','kg','set'].forEach(k=>{if(e[k]!=null)o[k]=num(e[k])});
  if(SRCN[e.src])o.src=e.src;if(GOALS.some(g=>g.id===e.goal))o.goal=e.goal;if(e.note)o.note=str(e.note);if(VELO.EV[e.ev])o.ev=e.ev;
  if(o.rpe)o.rpe=Math.max(1,Math.min(10,Math.round(o.rpe)));if(Array.isArray(e.blk))o.blk=e.blk.slice(0,8).filter(Array.isArray).map(b=>(b.length>3?[0,1,2,3]:[0,1,2]).map(i=>num(b[i])));
  if(e.c&&Array.isArray(e.c.h))o.c={s:Math.max(1,num(e.c.s)),h:e.c.h.slice(0,400).map(num),p:(Array.isArray(e.c.p)?e.c.p:[]).slice(0,400).map(num),...(Array.isArray(e.c.d)?{d:e.c.d.slice(0,400).map(num)}:{})};return o}
function cleanTT(h){if(!h||!(num(h.time)>0)||!isDate(h.date))return null;const o={time:num(h.time),date:h.date,avgP:num(h.avgP),avgHr:num(h.avgHr),src:str(h.src,8)};if(Array.isArray(h.trace))o.trace=h.trace.slice(0,20000).map(num);return o}
async function importBackup(file){
  try{const o=JSON.parse(await file.text());if(!o||o.app!=='spinning'||!o.data)throw 0;const D=o.data,arr=x=>Array.isArray(x)?x:[];
    const L=getLog(),empty=!L.length,have=new Set(L.map(e=>e.date)),add=arr(D['spin-log']).map(cleanEntry).filter(e=>e&&!have.has(e.date));
    if(!saveLog([...L,...add].sort((a,b)=>a.date<b.date?-1:1)))return;
    const F=LS.get('spin-ftp',[]),fk=new Set(F.map(f=>f.date+f.ftp));arr(D['spin-ftp']).forEach(f=>{if(f&&isDate(f.date)&&num(f.ftp)>0&&!fk.has(f.date+f.ftp))F.push({date:f.date,ftp:num(f.ftp)})});LS.set('spin-ftp',F.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0));
    for(const id of ttIds(Object.keys(D)))for(const test of[false,true]){const n=D[ttKey(id,test)];if(!n)continue;const c=ttLoad(id,test),hk=new Set(c.hist.map(h=>h.date+h.time));
      const nb=cleanTT(n.best),hist=[...c.hist,...arr(n.hist).map(cleanTT).filter(h=>h&&!hk.has(h.date+h.time))].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0).slice(-30);
      ttSave(id,{best:nb&&(!c.best||nb.time<c.best.time)?nb:c.best,hist},test)}
    if(!LS.get('spin-mal',null)){const m=FTEST.clean(D['spin-mal']);if(m)LS.set('spin-mal',m)}
    if(empty&&o.prof){['pmax','prest','pkg','pftp','plthr'].forEach(k=>{if(num(o.prof[k])>0)S[k]=num(o.prof[k])});if(num(o.prof.hrk))S.hrk=Math.max(-40,Math.min(40,num(o.prof.hrk)));if(o.prof.name)S.name=str(o.prof.name,24);if(o.prof.look)S.look=LOOK.clean(o.prof.look);save()}
    renderSetup();toast(add.length?`${add.length} pass inlästa.`:'Alla pass i filen fanns redan här.');
  }catch(e){toast('Filen gick inte att läsa. Välj en säkerhetskopia från den här appen.')}}

function renderHist(){$('hist').innerHTML=histHTML()}
function histHTML(){
  const L=getLog(),G=L.filter(e=>!isTest(e)),F=LS.get('spin-ftp',[]),now=Date.now();
  const sum=days=>{const a=G.filter(e=>now-Date.parse(e.date)<days*864e5);return{n:a.length,t:a.reduce((x,e)=>x+(e.tot||e.dur||0),0),km:a.reduce((x,e)=>x+(e.dist||0),0)/1000,hm:a.reduce((x,e)=>x+(e.gain||0),0)}};
  const w=sum(7),m=sum(28);
  let h=`<div class="sgrid hist"><div><span>Senaste 7 dagarna</span><b>${w.n} pass</b><small>${fmt(w.t)} · ${nf(w.km,0)} km · ${Math.round(w.hm)} hm</small></div><div><span>Senaste 28 dagarna</span><b>${m.n} pass</b><small>${fmt(m.t)} · ${nf(m.km,0)} km · ${Math.round(m.hm)} hm</small></div><div><span>FTP nu</span><b>${S.pftp} W</b><small>${nf(S.pftp/(S.pkg-8),2)} W/kg</small></div></div>`;
  h+=FTEST.card()+trendHTML(L);
  // weekly bars, 8 weeks
  const wk=[];for(let i=7;i>=0;i--){const a=G.filter(e=>{const d=(now-Date.parse(e.date))/864e5;return d>=i*7&&d<(i+1)*7});wk.push(a.reduce((x,e)=>x+(e.tot||e.dur||0),0)/60)}
  const mx=Math.max(30,...wk);
  h+=`<div class="hcharts"><div><h4>Träningstid per vecka (min)</h4><svg viewBox="0 0 320 110" class="hsvg">${wk.map((v,i)=>`<rect x="${10+i*39}" y="${92-v/mx*78}" width="24" height="${Math.max(1,v/mx*78)}" rx="3" fill="${i===7?C2:C1}"/><text x="${22+i*39}" y="106" text-anchor="middle">${i===7?'nu':'-'+(7-i)}</text>${v?`<text class="v" x="${22+i*39}" y="${88-v/mx*78}" text-anchor="middle">${Math.round(v)}</text>`:''}`).join('')}</svg></div>`;
  if(F.length>1){const lo=Math.min(...F.map(x=>x.ftp))-10,hi=Math.max(...F.map(x=>x.ftp))+10;const X=i=>10+i/(F.length-1)*300,Y=v=>95-(v-lo)/(hi-lo)*80;
    h+=`<div><h4>FTP över tid</h4><svg viewBox="0 0 320 110" class="hsvg"><polyline points="${F.map((f,i)=>X(i)+','+Y(f.ftp)).join(' ')}" fill="none" stroke="${C1}" stroke-width="2"/>${F.map((f,i)=>`<circle cx="${X(i)}" cy="${Y(f.ftp)}" r="4" fill="${C1}"><title>${f.date}: ${f.ftp} W</title></circle>`).join('')}<text x="${X(0)}" y="108">${F[0].date} · ${F[0].ftp} W</text><text x="${X(F.length-1)}" y="108" text-anchor="end">${F[F.length-1].date} · ${F[F.length-1].ftp} W</text></svg></div>`}
  else if(F.length===1)h+=`<div><h4>FTP över tid</h4><p class="note">Första mätningen: <b>${F[0].ftp} W</b> (${F[0].date}). Kurvan ritas när du har testat igen.</p></div>`;
  else h+=`<div><h4>FTP över tid</h4><p class="note">Gör ett FTP-test (under Träna) eller ändra FTP i profilen, så ritas kurvan här.</p></div>`;
  h+='</div>';
  const pbs=ttIds(lsKeys()).sort().map(k=>({n:ttName(k),b:ttLoad(k,false).best})).filter(x=>x.b);
  if(pbs.length)h+=`<h4>Personbästa, tempolopp</h4><div class="pbs">${pbs.map(x=>`<span><b>${fmt(x.b.time)}</b>${esc(x.n)} · ${esc(x.b.date)}</span>`).join('')}</div>`;
  if(L.length){const rows=L.slice().reverse();
    h+=`<h4>Dina pass (tryck för att öppna och jämföra)</h4><div class="hlist">${(H.all?rows:rows.slice(0,8)).map(e=>`<button class="hrow${isTest(e)?' t':''}" data-hs="${esc(e.date)}"><span>${sDate(e)}</span><div><b>${esc(sTitle(e))}</b><small>${esc(rName(e.route))}${e.cut?` ${nf(e.cut/1000)} km`:''}${e.kind!=='train'&&e.note?' · '+esc(e.note):''}${isTest(e)?` · ${e.src==='demo'?'demo':'räknas inte'}`:''}${e.ab?' · avbrutet':''}</small></div><em>${fmt(e.dur||0)}<small>${e.avgHr?'puls '+e.avgHr:''}</small></em></button>`).join('')}</div>`}
  else h+='<p class="note">Inga pass sparade än. Varje pass längre än en minut sparas här automatiskt, även om du avbryter.</p>';
  const bk=LS.get('spin-bak',null);
  h+=`<div class="row" style="margin-top:10px">${L.length>8?`<button class="vbtn" id="histAll">${H.all?'Visa färre':`Visa alla ${L.length}`}</button>`:''}${L.length?'<button class="vbtn" id="bakB">Säkerhetskopiera</button>':''}<label class="vbtn bak">Läs in kopia<input type="file" id="bakF" accept=".json,application/json"></label>${L.length?'<button class="vbtn" id="histClr">Rensa historiken</button>':''}</div>
  <p class="note">Passen ligger bara i den här webbläsaren på den här enheten och kan försvinna om appen eller webbdata raderas. ${L.length?`Senaste säkerhetskopia: ${bk?esc(bk):'ingen än'}.`:''} Demo och framspolade pass räknas inte in.</p>`;
  return h;
}
function renderSetup(){renderResume();
  // fliken Cykla visar Träna eller Tävla efter S.mode, Utveckling och Inställningar ligger bara i tab
  const pg=tab||S.mode;
  document.querySelectorAll('.tabs [data-tab]').forEach(b=>b.dataset.tab===(tab||'ride')?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
  document.querySelectorAll('#modes button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.tab===pg));$('modes').classList.toggle('hide',!!tab);
  for(const k of ['train','race','dev','set'])$(k+'UI').classList.toggle('hide',pg!==k);
  $('hero').classList.toggle('hide',!!tab);$('startbar').classList.toggle('hide',!!tab);
  $('trainGo').classList.toggle('hide',S.mode!=='train');$('raceGo').classList.toggle('hide',S.mode!=='race');
  $('durs').innerHTML=DURS.map(d=>`<button class="chip" data-d="${d}" aria-pressed="${S.dur===d}">${d}</button>`).join('');
  $('goals').innerHTML=GOALS.map(g=>`<button class="goal" data-g="${g.id}" aria-pressed="${S.goal===g.id}"><b><i style="background:${ZHEX[g.z-1]}"></i>${g.name}</b></button>`).join('');$('goalD').textContent=GOALS.find(g=>g.id===S.goal).d;
  const ft=S.goal==='field',lock=ft&&FTEST.lock(),full=buildPlan(S.goal,S.dur,lock&&routeData[lock.id]?lock.id:''),plan=cutWu(full),wuS=wuSec(full);let tot=plan.reduce((a,s)=>a+s.sec,0);
  $('planbar').innerHTML=plan.map(s=>`<div style="flex:${s.sec};background:${ZHEX[zoneOf((s.z[0]+s.z[1])/2)]};opacity:${s.kind==='easy'?.55:1}"></div>`).join('');
  const work=plan.filter(s=>s.kind!=='easy');
  $('durs').classList.toggle('dim',S.goal==='ftp'||S.goal==='x4'||S.goal==='hrcal'||ft);
  $('x4box').classList.toggle('hide',S.goal!=='x4');
  if(S.goal==='x4'){const l=x4Lvl(S.x4),la=x4Last(),nx=la?x4Next(la):-1,done=new Set(getLog().filter(e=>e.goal==='x4'&&!isTest(e)&&x4Done(e)).map(e=>x4Lvl(e.lvl)));
    $('x4steps').innerHTML=X4.map((L,i)=>`<button class="chip" data-x4="${i}" aria-pressed="${i===l}">${i===X4T?'Test: 4×4 min':`${i+1}: ${x4Dose(i)}`}${i===nx?' · nästa':done.has(i)?' ✓':''}</button>`).join('');
    $('x4note').textContent=(la?'Appen föreslår nästa steg efter hur det gick senast. Du kan alltid välja ett annat.':'Kör testet direkt om du är van vid hårda intervaller. Annars börja på steg 1, så föreslår appen när det är dags att gå vidare.')+' Pulsmålen utgår från maxpulsen i din profil. Passet är hårt: har du hjärtbesvär eller är osäker, prata med läkare först.'}
  $('wuB').setAttribute('aria-pressed',noWu);$('wuN').textContent=noWu?'Gäller bara nästa pass. Gör det bara om du redan är varm.':wuTxt(full);
  $('planlbl').innerHTML=ft?`<span>${noWu?'':'10 min uppvärmning, '}${noWu?'Testet':'testet'} och 5 min nedvarvning.</span><span style="flex:none">ca ${Math.round(tot/60)} min</span>`:S.goal==='hrcal'?`<span>Tre steg på 4 min: lugnt, medel, hårt. Håll jämnt; när pulsen planat ut frågar appen vad cykeln visar för watt.</span><span>${Math.round(tot/60)} min</span>`:S.goal==='ftp'?`<span>Start ${work[0].w} W, +20 W per minut tills du inte orkar. FTP = 75 % av bästa minuten.</span><span>${noWu?'ca 15–30 min':'ca 20–35 min'}</span>`:
    S.goal==='hills'?`<span>Zon 4 i de brantaste backarna, zon 2 däremellan · RPE 7 i backarna</span><span>${Math.round(tot/60)} min</span>`:
    S.goal==='x4'?`<span>${x4Dose(x4Lvl(S.x4))} på ${Math.round(S.pmax*work[0].z[0]/100)}–${Math.round(S.pmax*work[0].z[1]/100)} slag (${work[0].z[0]}–${work[0].z[1]} % av maxpuls) · RPE 8 · ${X4[x4Lvl(S.x4)].r} min lugnt emellan</span><span>${Math.round(tot/60)} min</span>`:
    `<span>${work.length>1?work.length+' block':work[0].name} · ${work[0].z[0]}–${work[0].z[1]} % av maxpuls · RPE ${work[0].rpe}</span><span>${Math.round(tot/60)} min</span>`;
  $('srcs').innerHTML=[['demo','Demo','Simulerad data. Styr ansträngningen med knappar eller piltangenter.'],['hr','Bara puls','Ingen wattmätare behövs. Koppla pulsbandet eller Fenix 6 ("Sänd puls"), så räknas watten fram från pulsen.'],['ble','Bluetooth','Technogym-cykel eller effektmätare (watt och kadens), pulsband eller Fenix 6 med "Sänd puls", kadenssensor.']]
   .map(([k,n,d])=>`<button class="goal" data-s="${k}" aria-pressed="${S.src===k}"><b>${n}</b><span>${d}</span></button>`).join('');
  $('bleBox').classList.toggle('hide',S.src==='demo');
  $('devs').innerHTML=sensor.devs.map(n=>`<span>${esc(n)}</span>`).join('');
  $('srcnote').textContent=S.src==='hr'?'Tryck Anslut enhet och välj pulsbandet eller klockan (på Fenix 6: håll UP, Inställningar, Sensorer och tillbehör, Handledspuls, Sänd puls). När rutan nedan visar en grön bock är du klar att köra. Watten räknas fram från din puls och profilen; tryck på wattrutan under passet för att rätta den mot cykelns skärm. Pulsen ligger några sekunder efter, så spurter och attacker kommer lite trögt. Fortsätt trampa så rullar du framåt; tappar appen pulsen pausas passet. FTP-testet kräver riktig watt.':S.src==='ble'?'Anslut en enhet i taget. Webbläsarens Bluetooth fungerar i Chrome på Android och dator, men inte på iPhone eller iPad. Utan wattdata räknas watten fram från kadens och motståndet du ställer in i appen (samma nivå som ratten på cykeln).':'';
  ['pmax','prest','pkg','pftp','pname','plthr','hrk'].forEach(k=>{const key=k==='pname'?'name':k;if(document.activeElement!==$(k))$(k).value=k==='plthr'&&!S.plthr?'':(S[key]??0)});
  $('plthr').placeholder='auto: '+lthr();
  $('ftpLv').innerHTML=FTPLV.map(([n,w])=>{const v=Math.round(w*(S.pkg-8)/5)*5;return `<button class="vbtn" data-ftplv="${v}" aria-pressed="${S.pftp===v}">${n}<small> ${v} W</small></button>`}).join('');
  {const lt=lthr(),pts=[Math.round(S.prest+.45*(lt-S.prest)),Math.round(S.prest+.7*(lt-S.prest)),Math.round(S.prest+.85*(lt-S.prest)),lt,Math.min(S.pmax,lt+8)];
   $('hrprev').innerHTML='<b>Pulsläget räknar så här:</b> '+pts.map(p=>`${p} slag = <b>${Math.round(hrWatt(p))} W</b>`).join(' · ')+
   '.'+((S.hrcal||[]).length?` <b>Kalibrerad mot cykeln</b> (${S.hrcal.length} mätningar${hrLine()?', egen kurva':''}). <button class="lnk" id="hrcalClr">Rensa</button>`:' <b>Bäst:</b> under passet, håll jämn ansträngning en minut och tryck på wattrutan. Skriv in vad cykeln visar, gärna en lugn och en hård mätning.')+' Stämmer det inte med hur det känns? Kolla först att vilopuls, maxpuls, vikt och FTP stämmer. Sätt gärna din tröskelpuls (Garmin visar den, eller snittpulsen de sista 20 minuterna i ett hårt 30-minuterspass). Finjustera sedan procenten. Du kan också trycka + och − under passet, det sparas.'}
  $('hist').innerHTML=histHTML();
  $('foSrcV').textContent={demo:'Demo',hr:'Bara puls',ble:'Bluetooth'}[S.src];
  $('foProfV').textContent=`FTP ${S.pftp} W · maxpuls ${S.pmax}`;
  $('foVoiceV').textContent={ds:'Engelsk sportchef',sv:'Svensk speaker',off:'Ingen röst'}[S.voice];
  $('foGfxV').textContent={auto:'Automatisk',hi:'Högsta',lo:'Lätt',off:'Som förut'}[S.gfx];
  renderVoices();
  $('voices').innerHTML=[['ds','Engelsk sportchef','Taktik, varningar och pepp, som från teambilen'],['sv','Svensk speaker','Korta besked på svenska'],['off','Ingen röst','Bara signaler och jubel i mål']].map(([k,n,d])=>`<button class="goal" data-vo="${k}" aria-pressed="${S.voice===k}"><b>${n}</b><span>${d}</span></button>`).join('');
  $('gfxq').innerHTML=[['auto','Automatisk','Snyggast möjligt. Dras ner av sig själv om telefonen inte hinner med.'],['hi','Högsta','Alltid full kvalitet. Drar mest batteri.'],['lo','Lätt','Färre träd och människor nära dig, lägre upplösning. Sparar batteri.'],['off','Som förut','Den gamla grafiken, bra att jämföra med.']].map(([k,n,d])=>`<button class="goal" data-gq="${k}" aria-pressed="${S.gfx===k}"><b>${n}</b><span>${d}</span></button>`).join('');
  $('gfxl').innerHTML=[...Object.entries(GFX.LIGHT).map(([k,l])=>[k,l.i+' '+l.n]),['slump','🎲 Slumpa']].map(([k,n])=>`<button class="chip" data-gl="${k}" aria-pressed="${S.light===k}">${n}</button>`).join('');$('gfxlS').classList.toggle('hide',S.gfx==='off');
  // routes
  const road=S.bike==='road';if(!road||S.rfilt==='mtb'||S.rfilt&&!kindRoutes(S.rfilt).length)S.rfilt='';
  $('bikesT').innerHTML=$('bikesR').innerHTML=bikeBtns();const hills=S.goal==='hills';$('rfilt').classList.toggle('hide',!road||!!lock||hills);$('bikesT').closest('section').classList.toggle('hide',!!lock||hills);
  $('rfilt').innerHTML=[['','Alla'],...KINDS,['track','Bana']].map(([k,n])=>`<button class="chip" data-rf="${k}" aria-pressed="${(S.rfilt||'')===k}">${n}</button>`).join('');
  const list=ROUTES.filter(r=>lock?r.id===lock.id:hills?isClimb(r):bikeOf(r.id)===S.bike&&(!S.rfilt||kindOf(r.id)===S.rfilt)).map(r=>({r,f:routeFit(r,S.goal,S.dur)})).sort((a,b)=>b.f.score-a.f.score);
  // den bästa är vald tills man väljer själv. De tre bästa räcker oftast, resten bakom en knapp.
  const sel=list.find(x=>x.r.id===troute)||list[0];
  const shown=allRoutes?list:list.filter((x,i)=>i<TOPN||x===sel||VID[x.r.id]);
  $('rmore').classList.toggle('hide',list.length<=TOPN);$('rmore').textContent=allRoutes?'Visa färre rutter':`Visa alla ${list.length} rutter`;
  $('filmR').innerHTML=ROUTES.map(r=>`<option value="${r.id}"${r.id===filmR?' selected':''}>${r.name}</option>`).join('');$('filmV').innerHTML=vidPicker(filmR);
  const tcourse=id=>hills?courseLen(id,hillPlan(id,S.dur).L):routeData[id];
  const tfacts=r=>{const d=routeData[r.id];if(!d)return routeErr[r.id]?'Kunde inte laddas':'Laddar …';if(d.velo)return'250 m per varv · 42° dosering';const c=tcourse(r.id),st=rStats(c);return`${c.cut?'Sista ':''}${st.km} km · ${st.gain} m upp · ${st.avg} %`};
  $('routes').innerHTML=shown.map(({r,f})=>{const d=routeData[r.id];
    return routeRow(r,{on:r===sel.r,attr:'data-tr',facts:tfacts(r),side:d?`${r===list[0].r?'Bäst<br>':''}${f.score} %`:'',more:d&&`${d.velo?'':profileSVG(tcourse(r.id),300,40,'#ff6a2b')}<p>${f.why}</p><p>${r.where} · ${r.tag}</p>`})}).join('');
  if(ft&&routeData[sel.r.id])tot=FTEST.total(sel.r.id)-(noWu?wuS:0);
  MATE.setup(sel.r.id,tot,routeData[sel.r.id]&&tcourse(sel.r.id).cut);$('foMate').closest('section').classList.toggle('hide',ft);FTEST.setup(routeData[sel.r.id]&&sel.r.id);
  const go=$('trainGo');go.dataset.r=sel.r.id;go.disabled=!routeData[sel.r.id];go.textContent=VID[sel.r.id]?'Starta med film':'Starta';
  // race
  $('rtypes').innerHTML=RKINDS.map(t=>`<button class="goal" data-rk="${t.id}" aria-pressed="${S.rkind===t.id}"><b>${t.name}</b></button>`).join('');$('rtypeD').textContent=RKINDS.find(t=>t.id===S.rkind).d;
  const oneR=S.rkind==='one'||S.rkind==='tt';$('rrouteS').classList.toggle('hide',!oneR);
  const bana=S.rkind==='bana';$('rdurS').classList.toggle('hide',bana);$('vevS').classList.toggle('hide',!bana);$('stagesH').textContent=bana?'Så går det till':'Etapper';$('stagesS').classList.toggle('hide',oneR);
  $('rdurs').innerHTML=RDURS.map(m=>`<button class="chip" data-rd="${m}" aria-pressed="${S.rdur===m}">${m||'Hela'}</button>`).join('');
  $('rdurH').textContent=S.rkind==='tour'?'Hur många minuter per etapp?':'Hur många minuter?';$('rdurN').textContent=!S.rdur?S.rkind==='tour'?'Du kör hela banorna. Prolog och sprint är alltid korta.':'Du kör hela banan, hur lång tid det än tar.':S.rkind==='tour'?`Vanliga etapper blir ungefär ${S.rdur} minuter. Prolog, sprint och tempo är kortare.`:'Loppet kortas så att det tar ungefär så lång tid. På bergen kör du sista biten upp till toppen.';
  // rutter som räcker för den valda tiden först
  const rl=ROUTES.map(r=>{const ok=routeData[r.id],L=ok?lenFor(r.id,S.rdur):0;return{r,L,min:ok?estTime(r.id,L)/60:0}}).map(x=>({...x,short:S.rdur&&x.min<S.rdur*.85}));
  if(bikeOf(S.rroute)!==S.bike||S.rroute==='velodrom')S.rroute=bikeRoutes(S.bike)[0].id;
  const kind=kindOf(S.rroute),inList=id=>bikeOf(id)===S.bike&&(!road||kindOf(id)===kind);$('kinds').classList.toggle('hide',!road);
  $('kinds').innerHTML=KINDS.map(([k,n])=>`<button class="chip" data-kr="${k}" aria-pressed="${kind===k}">${n}</button>`).join('');
  $('rroutes').innerHTML=[...rl.filter(x=>!x.short),...rl.filter(x=>x.short)].filter(x=>inList(x.r.id)).filter((x,i,a)=>allRace||a.length<=TOPN+2||i<TOPN||x.r.id===S.rroute).map(({r,L,min})=>{const pb=S.rkind==='tt'?ttLoad(r.id+(L?'@'+L*10:'')).best:null,d=routeData[r.id]&&courseLen(r.id,L);
    return routeRow(r,{on:S.rroute===r.id,attr:'data-rr',facts:d?`${/^sista/.test(courseTxt(r.id,L))?'Sista ':''}${nf(d.total/1000)} km · ${climbOf(d)} hm${/varv/.test(courseTxt(r.id,L))?' · '+courseTxt(r.id,L):''}`:routeErr[r.id]?'Kunde inte laddas':'Laddar …',side:d?(pb?`PB ${fmt(pb.time)}<br>`:'')+`ca ${Math.round(min)} min`:'',more:d&&`${profileSVG(d,300,40,'#ff6a2b')}<p>${r.where} · ${r.tag}</p>`})}).join('');
  {const n=ROUTES.filter(r=>inList(r.id)).length;$('kmore').classList.toggle('hide',n<=TOPN+2);$('kmore').textContent=allRace?'Visa färre banor':`Visa alla ${n} banor`}
  $('chal').innerHTML=CHAL?`<div class="chal"><b>Utmaning från ${esc(CHAL.n||'en vän')}</b><span>${esc((ROUTES.find(r=>r.id===CHAL.r)||{}).name||CHAL.r)} ${CHAL.l?`(${nf(CHAL.l/1000)} km) `:''}på ${fmt(CHAL.t)}. Kör tempolopp mot vännens spökcyklist och slå tiden.</span><div class="row"><button class="go" id="chalGo">Anta utmaningen</button><button class="vbtn" id="chalX">Ta bort</button></div></div>`:'';
  const isT=S.rkind==='tour',svT=savedTour(),rt=getRT();
  $('tourBox').innerHTML=svT?tourCard(svT):'';$('contBox').innerHTML='';
  $('tourS').classList.toggle('hide',!isT);
  if(isT){$('tprofs').innerHTML=TPROF.map(p=>`<button class="goal" data-tp="${p.id}" aria-pressed="${tProf()===p}"><b>${p.name}</b><span>${p.d}</span></button>`).join('');
    const n=tN();$('tnum').textContent=n;$('tnumL').textContent='etapper';$('tless').disabled=n<=TMIN;$('tmore').disabled=n>=TMAX}
  $('raceGo').textContent=isT?'Starta':'Starta loppet';delete $('raceGo').dataset.sure;
  $('raceN').textContent=isT&&svT?'Bara ett etapplopp sparas åt gången. Startar du ett nytt försvinner det pågående.':'';
  $('diffs').innerHTML=DIFFS.map(t=>`<button class="chip" data-df="${t.id}" aria-pressed="${S.diff===t.id}">${t.name}</button>`).join('');
  const so=rt.bana?VELO.setup():null;$('stages').classList.toggle('tlist',isT);
  if(!rt.bana){const C=rt.stages.map((id,i)=>{const r=ROUTES.find(x=>x.id===id);if(!routeData[id])return null;const L=lenFor(id,fmtMin(rt.dur,rt.fmt[i])),d=courseLen(id,L);
      const gain=climbOf(d);return{id,i,f:rt.fmt[i],r,L,d,gain,min:estTime(id,L)/60}}).filter(Boolean);
    const facts=c=>`${nf(c.d.total/1000)} km · ${Math.round(c.gain)} hm · ca ${Math.round(c.min)} min`,tag=c=>FMT[c.f]?`<span class="fmt ${c.f}">${FMT[c.f]}</span>`:'';
    $('stages').innerHTML=isT?C.map(c=>`<div class="tst"><i style="background-image:url(data/${c.id}-thumb.jpg)"><em>${c.i+1}</em></i><section>${tag(c)}<b>${c.r.name}</b><p>${facts(c)}</p>${profileSVG(c.d,300,22,'#5d6e66')}</section><label class="vbtn">Byt<select data-ts="${c.i}" aria-label="Byt etapp ${c.i+1}">${stageOpts(c.f+':'+c.id)}</select></label></div>`).join(''):'';
    const sum=k=>C.reduce((a,c)=>a+k(c),0),tm=Math.round(sum(c=>c.min)/5)*5;
    $('tsum').textContent=isT&&C.length?`Totalt ${nf(sum(c=>c.d.total)/1000,0)} km, ${Math.round(sum(c=>c.gain)/10)*10} höjdmeter och ungefär ${tm>=60?Math.floor(tm/60)+' h ':''}${tm%60?tm%60+' min':''}, uppdelat på ${C.length} pass.`:''}
  $('tsum').classList.toggle('hide',!isT);
  $('mixBox').innerHTML=isT?'<button class="vbtn" id="mixGo">Blanda om etapperna</button>':'';
  $('fieldNew').classList.toggle('hide',!!(rt.tt||so));
  $('field').innerHTML=(rt.tt?'<p class="note" style="grid-column:1/-1">Tempolopp körs ensam mot klockan.</p>':(so?so.field:rt.bana?VELO.fieldFor(getField()):getField(rt.gt)).map(r=>r.mate?{...r,team:LOOK.team()}:r).sort((a,b)=>b.p!=null&&a.p!=null?a.p-b.p:b.wkg-a.wkg).map(r=>`<div${r.mate?' style="outline:1px solid var(--acc)"':''}><i style="background:linear-gradient(${r.team[0]} 60%,${r.team[1]} 60%)"></i><b>${esc(r.name)}<small>${r.mate?r.p===0?'Din partner i parloppet':'Din lagkamrat, drar åt dig':TY(r).n+'. '+TY(r).d}</small></b><span>${nf(r.wkg,1)} W/kg</span></div>`).join(''))+
    `<div style="outline:1px solid var(--acc)"><i style="background:linear-gradient(${LOOK.team()[0]} 60%,${LOOK.team()[1]} 60%)"></i><b>Du</b><span>${nf(S.pftp/(S.pkg-8),1)} W/kg</span></div>`;
  $('fieldV').textContent=rt.tt?'Bara du':$('field').children.length+' ryttare';
  const rc=rl.find(x=>x.r.id===S.rroute)||rl[0];
  $('sbN').textContent=S.mode==='train'?sel.r.name:isT?rt.name:bana?'Velodromen':rc.r.name;
  $('sbF').textContent=S.mode==='train'?`${GOALS.find(g=>g.id===S.goal).name} · ${S.goal==='ftp'?noWu?'15–30':'20–35':(ft?'ca ':'')+Math.round(tot/60)} min`:isT?`${rt.stages.length} etapper`:bana?'Banlopp':`${RKINDS.find(t=>t.id===S.rkind).name} · ca ${Math.round(rc.min)} min`;
  {const en=I18N.lang==='en',b=$('langB');b.textContent=en?'🌐 SV':'🌐 EN';b.lang=en?'sv':'en';b.setAttribute('aria-label',en?'Byt till svenska':'Switch to English')}
  $('srcPill').textContent='📡 '+{demo:'Demo',hr:'Bara puls',ble:'Bluetooth'}[S.src];
  const top=S.mode==='race'?rt.stages[0]:sel.r.id;
  $('hero').style.backgroundImage=`url(data/${top}-sat.jpg)`;
}
const stageOpts=cur=>Object.entries(FMT).map(([f,n])=>`<optgroup label="${n}">${poolOf(f).map(id=>`<option value="${f}:${id}"${f+':'+id===cur?' selected':''}>${n}: ${esc(rName(id))}</option>`).join('')}</optgroup>`).join('');
// Rutan högst upp när ett etapplopp är igång: var man är, hur man ligger till och nästa etapp
function tourCard({sv,rt}){const i=sv.stage,id=rt.stages[i],gc=topOf(sv.gc,1),me=gc.findIndex(e=>e[0]==='Du'),gap=me>0?gc[me][1]-gc[0][1]:gc[1]?gc[1][1]-gc[0][1]:0;
  const min=routeData[id]?Math.round(estTime(id,lenFor(id,fmtMin(rt.dur,rt.fmt[i])))/60):0;
  return`<div class="chal"><b>Ditt ${rt.gt?'Grand Tour':'etapplopp'}: etapp ${i+1} av ${rt.stages.length}</b><div class="tdots">${rt.stages.map((_,k)=>`<i class="${k<i?'ok':k===i?'nu':''}"></i>`).join('')}</div>
   <span>${FMT[rt.fmt[i]]||'Etapp'}: ${esc(rName(id))}${min?`, ca ${min} min`:''}. ${me===0?`Du leder med ${fmt(gap)}.`:`Du ligger ${me+1}:a, ${fmt(gap)} efter ledaren.`}</span>
   <div class="row"><button class="go" id="contGo">Kör etapp ${i+1}</button></div></div>`}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const ds=b.dataset;
  if(ds.tab){if(ds.tab==='train'||ds.tab==='race'){tab='';S.mode=ds.tab;save()}else tab=ds.tab==='ride'?'':ds.tab;renderSetup();scrollTo(0,0);if(ds.open)$(ds.open).open=true}
  else if(b.id==='langB'){I18N.set(I18N.lang==='en'?'sv':'en');renderSetup()}
  else if(ds.tr){troute=ds.tr;renderSetup()}
  else if(b.id==='kmore'){allRace=!allRace;renderSetup();if(!allRace)$('kinds').scrollIntoView({block:'center'})}
  else if(ds.bk){allRace=allRoutes=false;troute='';S.bike=ds.bk;save();renderSetup()}
  else if(ds.kr){allRace=false;if(kindOf(S.rroute)!==ds.kr){S.rroute=kindRoutes(ds.kr)[0].id;save();renderSetup()}}
  else if(ds.d){troute='';S.dur=+ds.d;save();renderSetup()}
  else if(b.id==='wuB'){noWu=!noWu;renderSetup()}
  else if(ds.g){troute='';S.goal=ds.g;save();renderSetup()}
  else if(ds.mt!=null){S.mate=ds.mt;save();renderSetup()}
  else if(ds.x4){S.x4=+ds.x4;save();renderSetup()}
  else if(ds.xr)x4Set(ds.xd,'rpe',+ds.xr);
  else if(ds.s){S.src=ds.s;save();renderSetup()}
  else if(ds.ev){S.enVoice=ds.ev;save();audioInit();enVoice=enVoices.find(v=>v.voiceURI===ds.ev)||enVoice;renderVoices();voiceTest()}
  else if(b.id==='evTest'){audioInit();voiceTest()}
  else if(b.id==='evRadio'){S.radio=S.radio===false;save();renderVoices();audioInit();if(S.radio)setTimeout(radioClick,50)}
  else if(ds.vo){S.voice=ds.vo;save();renderSetup();if(S.voice==='ds'){audioInit();setTimeout(voiceTest,150)}else if(S.voice==='sv'){audioInit();S.sound&&setTimeout(()=>speak('Hej! Nu kör vi.'),150)}}
  else if(ds.gq){S.gfx=ds.gq;save();renderSetup()}
  else if(ds.gl){S.light=ds.gl;save();renderSetup()}
  else if(b.id==='lightb')nextLight();
  else if(ds.ftplv){S.pftp=+ds.ftplv;save();const fh=LS.get('spin-ftp',[]);fh.push({date:new Date().toISOString().slice(0,10),ftp:S.pftp});LS.set('spin-ftp',fh);renderSetup();toast('FTP satt till '+S.pftp+' W. Gör FTP-testet när du har watt från en cykel för ett exakt värde.')}
  else if(b.id==='rmore'){allRoutes=!allRoutes;renderSetup();if(!allRoutes)$('rfilt').scrollIntoView({block:'center'})}
  else if(b.id==='hrcalClr'){S.hrcal=[];save();renderSetup()}
  else if(b.id==='hrcalOk')hrCalSave();
  else if(b.id==='hrcalX')$('hrcal').classList.add('hide');
  else if(ds.rk){S.rkind=ds.rk;save();renderSetup()}
  else if(ds.ve){const y=b.getBoundingClientRect().top;VELO.pick(ds.ve);save();renderSetup();const n=document.querySelector(`[data-ve="${ds.ve}"]`);scrollBy(0,n.getBoundingClientRect().top-y);n.focus({preventScroll:true})}
  else if(ds.vk){S.vip=+ds.vk;save();renderSetup()}
  else if(ds.vm){S.vml=+ds.vm;save();renderSetup()}
  else if(ds.vt){S.vturn=+ds.vt;save();renderSetup()}
  else if(ds.vl!=null){S.vlen=+ds.vl;save();renderSetup()}
  else if(b.id==='veloCont')VELO.begin(null,true);
  else if(ds.rd!=null){S.rdur=+ds.rd;save();renderSetup()}
  else if(b.id==='mixGo'){newMix();save();renderSetup()}
  else if(ds.tp){if(S.tprof!==ds.tp){S.tprof=ds.tp;S.tov={}}save();renderSetup()}
  else if(ds.tn){S.tn=Math.max(TMIN,Math.min(TMAX,tN()+ +ds.tn));save();renderSetup()}
  else if(b.id==='fieldNew'){getField(getRT().gt,true);renderSetup()}
  else if(ds.rf!==undefined){allRoutes=false;troute='';S.rfilt=ds.rf;save();renderSetup()}
  else if(ds.rr){S.rroute=ds.rr;save();renderSetup()}
  else if(b.id==='chalGo'){S.rkind='tt';S.rroute=CHAL.r;S.bike=bikeOf(CHAL.r);save();startRace()}
  else if(b.id==='chalX'){CHAL=null;history.replaceState(null,'',location.pathname+location.search);renderSetup()}
  else if(b.id==='contGo')resumeTour();
  else if(b.id==='resGo')resumeRide();
  else if(b.id==='resCon')connectBLE(false);
  else if(b.id==='resAll')connectBLE(true);
  else if(b.id==='resEnd'){LIVE=null;const ok=saveDraft();renderResume();renderSetup();toast(ok?'Passet är sparat under Min utveckling.':'Passet var för kort för att sparas.')}
  else if(b.id==='ftpSave'){S.pftp=+b.dataset.v;save();const h=LS.get('spin-ftp',[]);h.push({date:new Date().toISOString().slice(0,10),ftp:S.pftp});LS.set('spin-ftp',h);b.textContent='Sparat: FTP '+S.pftp+' W';b.disabled=true}
  else if(b.id==='fitB')downloadFIT();
  else if(b.id==='chalB')shareChallenge();
  else if(b.id==='histClr'){if(b.dataset.sure){saveLog([]);renderHist()}else{b.dataset.sure=1;b.textContent='Tryck igen för att radera'}}
  else if(b.id==='histAll'){H.all=!H.all;renderHist()}
  else if(b.id==='bakB')exportBackup();
  else if(ds.hg){H.grp=ds.hg;H.met='';renderHist()}
  else if(ds.hm){H.met=ds.hm;renderHist()}
  else if(ds.hs)openSession(ds.hs);
  else if(ds.hx){if(!b.dataset.sure){b.dataset.sure=1;b.textContent='Tryck igen för att radera'}else{saveLog(getLog().filter(e=>e.date!==ds.hx));closeSession()}}
  else if(ds.ht){saveLog(getLog().map(e=>e.date===ds.ht?{...e,test:isTest(e)?0:1}:e));openSession(ds.ht)}
  else if(b.id==='sesX')closeSession();
  else if(ds.df){S.diff=ds.df;save();renderSetup()}
  else if(ds.vx){URL.revokeObjectURL(VID[ds.vx].url);delete VID[ds.vx];renderSetup()}
  else if(ds.r)startTraining(ds.r);
  else FTEST.click(ds);
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.ts){S.tov={...S.tov,[t.dataset.ts]:t.value};save();renderSetup()}
  if(t.dataset.xw){const v=Math.round(+t.value);x4Set(t.dataset.xw,'mw',v>=30&&v<=900?v:0)}
  if(t.dataset.hc)openSession(t.dataset.hc,t.value);
  if(t.id==='bakF'&&t.files[0]){importBackup(t.files[0]);t.value=''}
  if(t.id==='filmR'){filmR=t.value;renderSetup();return}
  if(t.dataset.v&&t.files[0])addVideo(t.dataset.v,t.files[0]);
  if(t.dataset.vs){const v=VID[t.dataset.vs];v.start=Math.max(0,Math.min(+t.value,v.dur-1))}
  if(t.dataset.ve){const v=VID[t.dataset.ve];v.end=Math.max(v.start+1,Math.min(+t.value,v.dur))}
});
$('plthr').addEventListener('change',()=>{const v=+$('plthr').value;S.plthr=v>=100&&v<=220?v:0;save();renderSetup()});
$('hrk').addEventListener('change',()=>{const v=Math.round(+$('hrk').value||0);S.hrk=Math.max(-40,Math.min(40,v));save();renderSetup()});
['pmax','prest','pkg','pftp'].forEach(k=>$(k).addEventListener('change',()=>{const v=+$(k).value;if(v>0){S[k]=v;save();
  if(k==='pftp'){const h=LS.get('spin-ftp',[]);h.push({date:new Date().toISOString().slice(0,10),ftp:v});LS.set('spin-ftp',h)}renderSetup()}}));
$('mname').addEventListener('change',()=>{S.mname=$('mname').value.trim().slice(0,14);save();renderSetup()});
$('pname').addEventListener('change',()=>{S.name=$('pname').value.trim().slice(0,24);save()});
$('raceGo').onclick=()=>{const b=$('raceGo');
  if(S.rkind==='tour'&&savedTour()&&!b.dataset.sure){b.dataset.sure=1;b.textContent='Tryck igen för att börja om med nytt lopp';return}
  startRace()};

/* ---------- sensors ---------- */
const sensor={hr:null,cad:null,power:null,devs:[],lastCrank:null,lastPCrank:null};
const fresh=k=>sensor[k]!=null&&performance.now()-(sensor[k+'T']||0)<4000;
const emsg=e=>(e&&(e.message||e.name))||String(e);
const U16=h=>`0000${h}-0000-1000-8000-00805f9b34fb`;
const diag={lines:[],ch:{}};
const hex=v=>{let o=[];for(let i=0;i<Math.min(v.byteLength,20);i++)o.push(v.getUint8(i).toString(16).padStart(2,'0'));return o.join(' ')};
function dlog(t){diag.lines.push(new Date().toLocaleTimeString('sv-SE')+' '+t);if(diag.lines.length>30)diag.lines.shift();renderDiag()}
function renderDiag(){const el=$('diag');if(!el||S.src==='demo')return;
  const hrOnly=fresh('hr')&&!fresh('power')&&(S.src==='hr'||!fresh('cad'));
  const live=hrOnly?`<div class="okline">✓ Pulsen är ansluten: <b>${sensor.hr} slag</b>. Klart att köra!</div><div>Watt räknas fram från pulsen: nu cirka <b>${Math.round(hrWatt(sensor.hr))} W</b>. Kadens behövs inte.</div>`
    :`<b>Live:</b> watt ${fresh('power')?sensor.power:'–'} · kadens ${fresh('cad')?Math.round(sensor.cad):'–'} · puls ${fresh('hr')?sensor.hr:'–'}`;
  const chs=Object.entries(diag.ch).map(([k,c])=>`<div>${esc(k)}: <b>${c.n}</b> st${c.last?' · '+c.last:''}</div>`).join('');
  el.innerHTML=`<div>${live}</div>${chs?'<h4>Data från enheterna</h4>'+chs:''}${diag.lines.length?'<h4>Logg</h4>'+diag.lines.slice(-14).map(l=>`<div>${esc(l)}</div>`).join(''):''}`;
  el.classList.toggle('hide',!sensor.devs.length&&!diag.lines.length)}
setInterval(()=>{if(!$('setup').classList.contains('hide'))renderDiag()},700);
async function connectBLE(all){
  if(!navigator.bluetooth){toast('Bluetooth går inte att nå i den här webbläsaren. Kör Demo, eller öppna i Chrome på Android eller dator.');return}
  try{
    const OPT=['180a','180f','180d','1818','1826','1816','fe59','2645','1814','181c'].map(U16);
    const dev=await navigator.bluetooth.requestDevice(all?{acceptAllDevices:true,optionalServices:OPT}:{filters:[...['180d','1818','1826','1816'].map(h=>({services:[U16(h)]})),{namePrefix:'Group Cycle'},{namePrefix:'Technogym'},{namePrefix:'TG'},{namePrefix:'GCX'}],optionalServices:OPT});
    const name=dev.name||'Enhet';dlog('Valde '+name+', ansluter …');
    const parsers={
      '2a37':v=>{const f=v.getUint8(0);sensor.hr=f&1?v.getUint16(1,true):v.getUint8(1);sensor.hrT=performance.now()},
      '2a63':v=>{const f=v.getUint16(0,true);sensor.power=v.getInt16(2,true);sensor.powerT=performance.now();let o=4;if(f&1)o+=1;if(f&4)o+=2;if(f&16)o+=6;
        if(f&32){const rev=v.getUint16(o,true),t=v.getUint16(o+2,true),L=sensor.lastPCrank;if(L){const dr=(rev-L.rev+65536)%65536,dt=((t-L.t+65536)%65536)/1024;if(dt>0){sensor.cad=Math.round(dr/dt*60);sensor.cadT=performance.now()}}sensor.lastPCrank={rev,t}}},
      '2ad2':v=>{const f=v.getUint16(0,true);let o=2;if(!(f&1))o+=2;if(f&2)o+=2;
        if(f&4){sensor.cad=v.getUint16(o,true)/2;sensor.cadT=performance.now();o+=2}if(f&8)o+=2;if(f&16)o+=3;if(f&32)o+=2;
        if(f&64){sensor.power=v.getInt16(o,true);sensor.powerT=performance.now();o+=2}if(f&128)o+=2;if(f&256)o+=5;if(f&512){const h=v.getUint8(o);if(h>0){sensor.hr=h;sensor.hrT=performance.now()}}},
      '2a5b':v=>{const f=v.getUint8(0);let o=1;if(f&1)o+=6;
        if(f&2){const rev=v.getUint16(o,true),t=v.getUint16(o+2,true),L=sensor.lastCrank;if(L){const dr=(rev-L.rev+65536)%65536,dt=((t-L.t+65536)%65536)/1024;if(dt>0){sensor.cad=Math.round(dr/dt*60);sensor.cadT=performance.now()}}sensor.lastCrank={rev,t}}}};
    const got=new Set();const lbl={'2a37':'puls','2a63':'watt','2ad2':'watt/kadens','2a5b':'kadens'};
    const sid=u=>u.startsWith('0000')&&u.endsWith('00805f9b34fb')?u.slice(4,8):u;
    // Standardtjänster först, direkt och var för sig. Tillverkarens egna tjänster (t.ex. Garmins 6A4E…) rörs inte:
    // att lista eller lyssna på dem kan få bandet att koppla ner innan pulsen hunnit komma.
    const STD=[['180d','2a37'],['1818','2a63'],['1826','2ad2'],['1816','2a5b']];
    let srv,cp=null,tries=0;
    async function subscribe(){
      srv=await dev.gatt.connect();dlog('Ansluten till '+name);
      for(const [svc,ch] of STD){let c;
        try{c=await (await srv.getPrimaryService(U16(svc))).getCharacteristic(U16(ch))}catch(e){continue}
        const key=name.slice(0,14)+' '+ch;if(!diag.ch[key])diag.ch[key]={n:0,last:''};
        if(!c._spin){c._spin=1;c.addEventListener('characteristicvaluechanged',e=>{const v=e.target.value;const d=diag.ch[key];d.n++;d.last=hex(v);try{parsers[ch](v)}catch(err){d.last+=' (fel: '+err.message+')'}})}
        try{await c.startNotifications();got.add(lbl[ch]);dlog('Lyssnar på '+ch+' ('+lbl[ch]+')')}catch(e){dlog('Kunde inte lyssna på '+ch+': '+emsg(e))}
        if(svc==='1826'){try{cp=await (await srv.getPrimaryService(U16('1826'))).getCharacteristic(U16('2ad9'))}catch(e){}}}
    }
    dev.addEventListener('gattserverdisconnected',async()=>{dlog(name+' kopplades från');
      if(got.size&&tries<3){tries++;dlog('Försöker ansluta igen …');try{await subscribe();toast(name+' ansluten igen');return}catch(e){dlog('Återanslutning misslyckades: '+emsg(e))}}
      toast(name+' kopplades från')});
    await subscribe();
    if(!got.size||all){ // diagnos: lista allt, men lyssna inte på okända tjänster
      try{const svList=await srv.getPrimaryServices();dlog('Alla tjänster: '+svList.map(x=>sid(x.uuid)).join(', '));
        for(const sv of svList){try{const cs=await sv.getCharacteristics();dlog(`Tjänst ${sid(sv.uuid)}: `+cs.map(c=>{const p=c.properties;return sid(c.uuid)+'('+(p.notify?'n':'')+(p.indicate?'i':'')+(p.read?'r':'')+(p.write||p.writeWithoutResponse?'w':'')+')'}).join(' '))}catch(e){}}}
      catch(e){dlog('Kunde inte lista tjänster: '+emsg(e))}}
    if(!got.size)dlog('Inga standardtjänster för watt, kadens eller puls hittades.');
    if(cp){try{await cp.writeValue(new Uint8Array([0x00]));dlog('FTMS: begärde kontroll');await new Promise(r=>setTimeout(r,300));await cp.writeValue(new Uint8Array([0x07]));dlog('FTMS: start skickad')}catch(e){dlog('FTMS-kontroll: '+emsg(e))}}
    sensor.devs.push(`${name}: ${[...got].join(', ')||'ingen data'}`);
    toast(got.size?'Ansluten: '+name+(got.has('puls')&&got.size===1?'. Pulsen är ansluten, klart att köra!':'. Trampa så syns watt och kadens under Live.'):'Ansluten till '+name+' men inga kända datakällor. Skicka en skärmbild på diagnosrutan.');renderSetup();
    setTimeout(()=>{const tot=Object.entries(diag.ch).filter(([k])=>k.startsWith(name.slice(0,14))).reduce((a,[,c])=>a+c.n,0);dlog(tot?`${tot} paket mottagna från ${name}`:`Inga paket från ${name} på 8 s. `+(got.has('puls')?'Fukta bandets elektroder och sätt det på bröstet.':'Trampa och kontrollera att konsolen är i Bluetooth-läge.'))},8000);
  }catch(e){toast('Ingen enhet ansluten: '+emsg(e));dlog('Fel: '+emsg(e))}
}
$('addDev').onclick=()=>connectBLE(false);$('addAll').onclick=()=>connectBLE(true);

/* ---------- world loading ---------- */
const assets={};
async function b64u16(url){const t=(await (await fetch(url)).text()).trim();const raw=atob(t);const b=new Uint8Array(raw.length);for(let k=0;k<raw.length;k++)b[k]=raw.charCodeAt(k);return new Uint16Array(b.buffer)}
function loadImg(url){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url})}
async function loadWorld(id){
  if(assets[id])return assets[id];if(routeData[id].velo)return assets[id]={};
  const rt=ROUTES.find(r=>r.id===id)||{},city=rt.surf==='city';
  const [dem,odem,img,oimg,cd,mask]=await Promise.all([b64u16(`data/${id}-dem.txt`),b64u16(`data/${id}-outer-dem.txt`),loadImg(`data/${id}-sat.jpg`),loadImg(`data/${id}-outer-sat.jpg`),city?fetch(`data/${id}-city.json`).then(r=>{if(!r.ok)throw Error('city');return r.json()}):null,city||rt.mask?loadImg(`data/${id}-mask.png`):null]);
  assets[id]={dem,odem,img,oimg,cd,mask};return assets[id];
}

/* ---------- 3D world ---------- */
let renderer,scene,camera,sunL,W={};
function initRenderer(){
  if(renderer)return;
  renderer=new THREE.WebGLRenderer({antialias:true,logarithmicDepthBuffer:true});
  renderer.setPixelRatio(Math.min(1.75,devicePixelRatio));
  renderer.outputEncoding=THREE.sRGBEncoding;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
  $('view').prepend(renderer.domElement);
  new ResizeObserver(resize).observe($('view'));
}
function resize(){if(!renderer||!camera)return;const v=$('view');renderer.setSize(v.clientWidth,v.clientHeight,false);camera.aspect=v.clientWidth/Math.max(1,v.clientHeight);camera.updateProjectionMatrix()}
function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.encoding=THREE.sRGBEncoding;return t}
function noiseTex(){ // tiled detail texture for close-up ground
  return canvasTex(256,256,(g,w,h)=>{const id=g.createImageData(w,h);for(let i=0;i<w*h;i++){const v=200+Math.random()*55;id.data[i*4]=v;id.data[i*4+1]=v;id.data[i*4+2]=v;id.data[i*4+3]=255}g.putImageData(id,0,0);
    for(let k=0;k<900;k++){g.fillStyle=`rgba(${Math.random()<.5?'40,60,30':'255,255,240'},${Math.random()*.12})`;g.beginPath();g.arc(Math.random()*w,Math.random()*h,1+Math.random()*5,0,7);g.fill()}});
}
function terrainMaterial(tex,size,detail){
  const m=new THREE.MeshLambertMaterial({map:tex});
  if(detail){m.onBeforeCompile=sh=>{sh.uniforms.dTex={value:detail};sh.uniforms.dRep={value:size/7};
    sh.fragmentShader='uniform sampler2D dTex;uniform float dRep;\n'+sh.fragmentShader.replace('#include <map_fragment>',
     `#include <map_fragment>
      float dd=gl_FragCoord.z/gl_FragCoord.w;
      vec3 det=texture2D(dTex,vUv*dRep).rgb*texture2D(dTex,vUv*dRep*.23).rgb*1.25;
      diffuseColor.rgb*=mix(det,vec3(1.0),smoothstep(30.0,400.0,dd));`)}}
  return m;
}
function buildWorld(id,course,A,gfx){
  const d=routeData[id]; // hela vägen byggs alltid, loppet kan använda en del av den eller flera varv
  setSurf(id);
  initRenderer();GFX.off(renderer);W.gfx=null;W.velo=false;DRONE.clear();
  if(d.velo){VELO.build(d,S.mode==='race',gfx);VELO.resetCam();resize();return}
  scene=new THREE.Scene();
  const horizon=new THREE.Color(0xcfdde6);
  scene.fog=new THREE.Fog(horizon,1500,d.size*3.2);
  camera=new THREE.PerspectiveCamera(60,1,.5,120000);
  // sky dome
  if(gfx){W.gfx=GFX.begin({scene,renderer,camera,S,d,id,canvasTex,mergeGeos,labelTex,terrainH,routeFrame,resize,surf:SURFK});W.sky=W.gfx.sky;sunL=W.gfx.sun}else{
  const skyMat=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{sun:{value:new THREE.Vector3(-.4,.55,.35).normalize()}},
    vertexShader:'varying vec3 vd;void main(){vd=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:`uniform vec3 sun;varying vec3 vd;void main(){float h=max(vd.y,0.0);vec3 top=vec3(.17,.38,.75),hor=vec3(.81,.87,.91);
      vec3 c=mix(hor,top,pow(h,.55));float s=max(dot(vd,sun),0.0);c+=vec3(1.0,.9,.7)*pow(s,400.0)*1.4+vec3(1.0,.85,.6)*pow(s,8.0)*.18;gl_FragColor=vec4(c,1.0);}`});
  const sky=new THREE.Mesh(new THREE.SphereGeometry(100000,32,16),skyMat);scene.add(sky);W.sky=sky;
  // clouds
  const cl=canvasTex(256,128,(g,w,h)=>{for(let k=0;k<26;k++){const x=40+Math.random()*176,y=50+Math.random()*40,r=18+Math.random()*34;const gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.9)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}});
  for(let k=0;k<26;k++){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:cl,transparent:true,opacity:.85,depthWrite:false,fog:false}));
    const a=Math.random()*Math.PI*2,r=d.size*(.6+Math.random()*1.6);s.position.set(Math.cos(a)*r,4200+Math.random()*1500,Math.sin(a)*r);s.scale.set(5000+Math.random()*4000,1800+Math.random()*900,1);scene.add(s)}
  // lights
  scene.add(new THREE.HemisphereLight(0xdfeeff,0x4a5a40,.62));
  sunL=new THREE.DirectionalLight(0xfff1dc,1.05);sunL.castShadow=true;sunL.shadow.mapSize.set(2048,2048);
  const sc=sunL.shadow.camera;sc.left=-90;sc.right=90;sc.top=90;sc.bottom=-90;sc.near=1;sc.far=900;sunL.shadow.bias=-.0004;sunL.shadow.normalBias=.6;
  scene.add(sunL);scene.add(sunL.target)}
  const detail=noiseTex();detail.wrapS=detail.wrapT=THREE.RepeatWrapping;detail.encoding=THREE.LinearEncoding;
  const N=d.N,size=d.size;
  W={...W,nat:false,kbh:null,d,N,size,dem:new Float32Array(A.dem.length)};
  for(let i=0;i<A.dem.length;i++)W.dem[i]=A.dem[i]/(d.dq||2);
  // road heights: smoothed terrain along the route
  const n=d.x.length,rh=new Float32Array(n);
  for(let i=0;i<n;i++)rh[i]=terrainH(d.x[i],d.y[i]);
  for(let pass=0;pass<3;pass++){const c=rh.slice();for(let i=0;i<n;i++){let s=0,k=0;for(let j=-4;j<=4;j++){const q=i+j;if(q>=0&&q<n){s+=c[q];k++}}rh[i]=s/k}}
  if(d.rh)rh.set(d.rh); // färdig vägprofil med broar
  W.rh=rh;const nat=W.nat=!!(gfx&&W.gfx.nat);
  // carve terrain under the road
  const cell=size/(N-1),kbh=gfx&&W.gfx.kbh,net=kbh?kbh.sink(W.dem,N,size):W.dem;W.kbh=kbh||null; // Köpenhamn har egna gator ovanpå marknätet
  if(!nat&&!kbh)for(let i=0;i<n;i+=1){const gx=(d.x[i]/size+.5)*(N-1),gy=(.5-d.y[i]/size)*(N-1);
    for(let a=Math.floor(gx)-3;a<=Math.ceil(gx)+3;a++)for(let b=Math.floor(gy)-3;b<=Math.ceil(gy)+3;b++){if(a<0||b<0||a>=N||b>=N)continue;
      const dx=(a-gx)*cell,dy=(b-gy)*cell,dist=Math.hypot(dx,dy);const r0=(SURFK==='trail'?1.5:SURFK==='gravel'?3.5:SURFK==='city'?4.5:6)+cell*.75,r1=r0+cell*1.2;if(dist>r1)continue;const k=b*N+a;
      const t=Math.max(0,Math.min(1,(dist-r0)/(r1-r0)));const target=rh[i]-.8;W.dem[k]=Math.min(W.dem[k],target+(W.dem[k]-target)*t*t)}}
  // inner terrain
  const tex=new THREE.Texture(A.img);tex.needsUpdate=true;tex.encoding=THREE.sRGBEncoding;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const on=200,osz=size*3;const otex=new THREE.Texture(A.oimg);otex.needsUpdate=true;otex.encoding=THREE.sRGBEncoding;
  if(nat){W.gfx.pts=roadPts(d);W.gfx.satT=tex;NAT.terrain({dem:W.dem,N,size,tex,img:A.img,otex,odem:A.odem,osz,mask:A.mask})}else{
  const geo=new THREE.PlaneGeometry(size,size,N-1,N-1);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,net[i]);geo.computeVertexNormals();
  const ter=new THREE.Mesh(geo,A.mask?(gfx?GFX:CITY).water(terrainMaterial(tex,size,detail),A.mask):terrainMaterial(tex,size,detail));ter.receiveShadow=true;ter.userData.noenv=1;scene.add(ter);
  // outer terrain (to the horizon)
  const og=new THREE.PlaneGeometry(osz,osz,on-1,on-1);og.rotateX(-Math.PI/2);const op=og.attributes.position;
  for(let i=0;i<op.count;i++){let h=A.odem[i]/2-500;const x=op.getX(i),z=op.getZ(i);const inside=Math.max(Math.abs(x),Math.abs(z))<size/2-cell;if(inside)h-=60;op.setY(i,h)}
  og.computeVertexNormals();scene.add(new THREE.Mesh(og,new THREE.MeshLambertMaterial({map:otex})))}
  // road
  buildRoad(d,rh);
  W.city=null;W.sight=A.cd||(d.lm?{sn:d.sn||[],lm:d.lm,once:d.total<4000&&new Set()}:null);if(!A.cd&&!nat)buildTrees(d,A.img);
  buildProps(id,d,rh);
  if(course!==d&&course.idx)W.rh=Float32Array.from(course.idx,i=>rh[i]);
  W.timed=[];buildFinish(id,course);
  if(gfx)GFX.ready(course);
  DRONE.build({zoomK,zoomUI,scene,d:course,h:W.rh,loop:!!(ROUTES.find(r=>r.id===id)||{}).loop,trail:SURFK==='trail',$,lerpArr,gradeAt,routeFrame,terrainH,CALM});
  resize();
}
function terrainH(x,y){
  if(W.velo)return 0;if(W.nat)return NAT.grund(x,y);
  if(W.kbh){const h=W.kbh.h(x,y);if(h!=null)return h}
  const {N,size,dem}=W;const fx=(x/size+.5)*(N-1),fy=(.5-y/size)*(N-1);
  const i=Math.max(0,Math.min(N-2,Math.floor(fx))),j=Math.max(0,Math.min(N-2,Math.floor(fy)));const tx=Math.min(1,Math.max(0,fx-i)),ty=Math.min(1,Math.max(0,fy-j));
  return dem[j*N+i]*(1-tx)*(1-ty)+dem[j*N+i+1]*tx*(1-ty)+dem[(j+1)*N+i]*(1-tx)*ty+dem[(j+1)*N+i+1]*tx*ty;
}
function routeFrame(d,dist){ // position + unit tangent
  if(d.frame)return d.frame(dist);
  const x=W.nat?crArr(d.x,dist):lerpArr(d.x,dist),y=W.nat?crArr(d.y,dist):lerpArr(d.y,dist);
  const x2=lerpArr(d.x,Math.min(d.total,dist+12)),y2=lerpArr(d.y,Math.min(d.total,dist+12)),x1=lerpArr(d.x,Math.max(0,dist-12)),y1=lerpArr(d.y,Math.max(0,dist-12));
  let tx=x2-x1,ty=y2-y1;if(Math.abs(tx)+Math.abs(ty)<.5){tx=lerpArr(d.x,dist-10)-lerpArr(d.x,dist-30);ty=lerpArr(d.y,dist-10)-lerpArr(d.y,dist-30)}const L=Math.hypot(tx,ty)||1;return{x,y,h:lerpArr(W.rh,dist),tx:tx/L,ty:ty/L};
}
// mjuk kurva genom punkterna (var tionde meter)
const crArr=(a,s)=>{const n=a.length-1,i=Math.max(0,Math.min(n-1,Math.floor(s/10))),t=Math.max(0,Math.min(1,s/10-i)),p=a[Math.max(0,i-1)],q=a[i],r=a[i+1],u=a[Math.min(n,i+2)];return .5*(2*q+(r-p)*t+(2*p-5*q+4*r-u)*t*t+(3*q-p-3*r+u)*t*t*t)};
// linjen som ryttarna följer (line.js), räknas ut en gång per bana
const LINES=new WeakMap();
function lineOf(d){if(d.frame)return null;let l=LINES.get(d);if(!l||l.kind!==SURFK){l=LINE.build(d,SURFK);l.kind=SURFK;LINES.set(d,l)}return l}
// bromsa in före svängen; efter den får du trampa upp farten igen
function cornerBrake(r,prev,dt){const m=LINE.vmax(lineOf(R.d),r.dist);r.braking=r.v>m;if(r.braking)r.v=Math.min(r.v,Math.max(m,prev-6*dt))}
function roadPts(d){const o=[];for(let s=0;s<=d.total;s+=2.5){const f=routeFrame(d,s);if(SURFK==='city'){f.x=crArr(d.x,s);f.y=crArr(d.y,s)}o.push([f.x,f.y,f.h,f.tx,f.ty,s])}return o} // mjuka gathörn
function buildRoad(d,rh){
  if(W.nat&&!isDirt())return NAT.road(W.gfx.pts,W.gfx.satT,d.kb);
  const pts=roadPts(d);
  const across=SURFK==='trail'?[[-1.7,-.35,0],[-1.1,0,.1],[-.6,0,.22],[.6,0,.78],[1.1,0,.9],[1.7,-.35,1]]
    :SURFK==='city'?[[-5.2,-.25,0],[-4.4,0,.03],[-3.2,0,.2],[3.2,0,.8],[4.4,0,.97],[5.2,-.25,1]]
    :SURFK==='gravel'?[[-3.8,-.7,0],[-2.9,0,.05],[-2.1,0,.2],[2.1,0,.8],[2.9,0,.95],[3.8,-.7,1]]
    :[[-6.2,-1.4,0],[-4.6,0,.02],[-3.2,0,.2],[3.2,0,.8],[4.6,0,.98],[6.2,-1.4,1]]; // offset,dh,u
  if(W.nat)for(const a of across)if(a[1]<0)a[1]=SURFK==='trail'?-.10:-.16; // ligger i nivå med marken
  const v=[],uv=[],idx=[],col=[];const C=across.length;
  pts.forEach(([x,y,h,tx,ty,s],i)=>{const nx=-ty,ny=tx;across.forEach(([o,dh,u],k)=>{v.push(x+nx*o,h+dh+.05,-(y+ny*o));uv.push(u,s/(isDirt()?16:8))});
    if(i<pts.length-1)for(let k=0;k<C-1;k++){const a=i*C+k,b=a+C;idx.push(a,b,a+1,a+1,b,b+1)}});
  let g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();if(W.gfx&&!W.nat)g=MARK.roadGeo(pts);
  if(isDirt()){const mm=mudMaterial(SURFK),road=new THREE.Mesh(g,W.nat?NAT.mud(mm):mm);road.renderOrder=W.nat?-1:0;road.receiveShadow=true;scene.add(road);if(W.nat&&d.kb)NAT.sten(pts,d.kb);buildPuddles(d);return}
  const rt=SURFK==='city'?CITY.street(canvasTex):canvasTex(256,512,(c,w,h)=>{c.fillStyle='#6b6f5a';c.fillRect(0,0,w,h);
    const x0=w*.2,x1=w*.8;c.fillStyle='#3a3c3f';c.fillRect(x0,0,x1-x0,h);
    for(let k=0;k<5000;k++){const g2=40+Math.random()*50;c.fillStyle=`rgba(${g2},${g2},${g2+3},.5)`;c.fillRect(x0+Math.random()*(x1-x0),Math.random()*h,2,2)}
    for(let k=0;k<1500;k++){c.fillStyle=`rgba(${80+Math.random()*60},${90+Math.random()*50},60,.5)`;c.fillRect(Math.random()<.5?Math.random()*x0:x1+Math.random()*(w-x1),Math.random()*h,3,3)}
    c.fillStyle='#f4f4ef';c.fillRect(x0+6,0,5,h);c.fillRect(x1-11,0,5,h);
    for(let y=0;y<h;y+=128)c.fillRect(w/2-3,y,6,64);});
  rt.wrapT=THREE.RepeatWrapping;rt.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:rt,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  if(W.gfx)GFX.road(m);
  const road=new THREE.Mesh(g,m);road.receiveShadow=true;road.userData.noenv=1;scene.add(road);
}
// Lerig grusväg eller stig sedd uppifrån; u 0..1 tvärs, v längs (16 m). Tre bilder ritas samtidigt:
// färg, blöthet (hur mycket himlen speglas) och höjd (spår och stenar)
function mudMaterial(kind){
  const trail=kind==='trail',w=512,h=1024,x0=w*.2,x1=w*.8,rnd=Math.random;
  const [C,S2,B]=[0,1,2].map(()=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')});
  // allt som når över kanten ritas även på andra sidan, så att skarven inte syns
  const wrap=(c,y,r,f)=>{for(const o of[0,-h,h])if(y+o>-r&&y+o<h+r){c.save();c.translate(0,o);f(c);c.restore()}};
  const blob=(c,x,y,rx,ry,col,rot=0)=>wrap(c,y,Math.max(rx,ry),c=>{c.fillStyle=col;c.beginPath();c.ellipse(x,y,rx,ry,rot,0,7);c.fill()});
  const soft=(c,x,y,rx,ry,rgb,a)=>wrap(c,y,ry,c=>{c.translate(x,y);c.scale(rx/ry,1);const g=c.createRadialGradient(0,0,0,0,0,ry);g.addColorStop(0,`rgba(${rgb},${a})`);g.addColorStop(1,`rgba(${rgb},0)`);c.fillStyle=g;c.beginPath();c.arc(0,0,ry,0,7);c.fill()});
  const inX=()=>x0+rnd()*(x1-x0);
  C.fillStyle=trail?'#434c2b':'#5c6040';C.fillRect(0,0,w,h);C.fillStyle=trail?'#4a2f1a':'#5e4127';C.fillRect(x0,0,x1-x0,h);
  S2.fillStyle='#080808';S2.fillRect(0,0,w,h);S2.fillStyle='#0c0c0c';S2.fillRect(x0,0,x1-x0,h);
  B.fillStyle='#808080';B.fillRect(0,0,w,h);
  // leran flyter ut ojämnt över gräskanten
  for(let k=0;k<260;k++){const l=rnd()<.5,x=(l?x0:x1)+(l?-1:1)*(rnd()*(trail?95:80)-22),y=rnd()*h;soft(C,x,y,14+rnd()*26,20+rnd()*44,rnd()<.8?(trail?'66,42,23':'84,58,34'):(trail?'67,76,43':'92,96,64'),.9)}
  // ljusare torra och mörkare blöta fält
  for(let k=0;k<70;k++){const wet=rnd()<.6,x=inX(),y=rnd()*h,rx=24+rnd()*60,ry=30+rnd()*90;soft(C,x,y,rx,ry,wet?'34,22,13':trail?'100,68,40':'122,92,60',wet?.6:.3);if(wet)soft(S2,x,y,rx,ry,'110,110,110',.4)}
  for(let k=0;k<16000;k++){const v=(trail?32:42)+rnd()*50,x=inX(),y=rnd()*h,z=1+rnd()*2.6;C.fillStyle=`rgba(${v+20},${v+2},${v*.55},.45)`;C.fillRect(x,y,z,z);if(k%2){const q=rnd()<.5?90:170;B.fillStyle=`rgba(${q},${q},${q},.5)`;B.fillRect(x,y,z+1,z+1)}}
  // hjulspår: blöt fåra med uppkörd vall på sidorna och avtryck från grova däck
  const tracks=trail?[[.47,15],[.55,11]]:[[.33,24],[.4,13],[.64,24],[.58,12]];
  for(const[u,tw]of tracks){const ph=rnd()*6,at=y=>w*u+Math.sin(y/h*6.283+ph)*(trail?17:9)+Math.sin(y/h*18.85+ph*2)*4;
    const line=(c,off,lw,col)=>{c.strokeStyle=col;c.lineWidth=lw;c.lineJoin='round';c.beginPath();for(let y=-8;y<=h+8;y+=8)c.lineTo(at(y)+off,y);c.stroke()};
    for(const sd of[-1,1]){line(C,sd*(tw*.72),7,trail?'rgba(104,76,48,.7)':'rgba(134,108,76,.65)');line(B,sd*(tw*.72),9,'rgba(225,225,225,.8)')}
    line(C,0,tw,trail?'rgba(38,25,15,.8)':'rgba(54,39,25,.8)');line(S2,0,tw*.9,'rgba(95,95,95,.75)');line(B,0,tw,'rgba(48,48,48,.85)');
    for(let y=0;y<h;y+=8)for(const sd of[-1,1]){const x=at(y);C.strokeStyle='rgba(116,88,58,.6)';C.lineWidth=2.4;C.beginPath();C.moveTo(x+sd*tw*.1,y);C.lineTo(x+sd*tw*.4,y+5);C.stroke();B.strokeStyle='rgba(170,170,170,.8)';B.lineWidth=2.4;B.beginPath();B.moveTo(x+sd*tw*.1,y);B.lineTo(x+sd*tw*.4,y+5);B.stroke()}
    // vatten som blivit stående i spåren
    for(let k=0;k<(trail?5:4);k++){const y=rnd()*h,ry=16+rnd()*42;blob(C,at(y),y,tw*.42,ry,'rgba(28,20,14,.8)');blob(S2,at(y),y,tw*.4,ry,'#e8e8e8');blob(B,at(y),y,tw*.42,ry,'#404040')}}
  // stenar, delvis nedsjunkna i leran
  for(let k=0;k<(trail?90:260);k++){const x=inX(),y=rnd()*h,r=(trail?2:1.6)+rnd()**2*(trail?9:6),g=84+rnd()*74,a=rnd()*3;
    blob(C,x+1.5,y+2,r*1.15,r*.95,'rgba(20,13,8,.6)',a);blob(C,x,y,r,r*.75,`rgb(${g+6},${g},${g-10})`,a);blob(C,x+r*.2,y+r*.25,r*.75,r*.45,'rgba(84,60,38,.55)',a);blob(B,x,y,r,r*.75,'#eeeeee',a)}
  // rötter tvärs över stigen
  if(trail)for(let k=0;k<9;k++){const y=rnd()*h,q=[0,0,0].map(()=>(rnd()-.5)*70),lw=5+rnd()*6;for(const[c,col,o,l]of[[C,'rgba(18,11,6,.6)',3,lw+3],[C,'#5b4129',0,lw],[C,'rgba(140,108,76,.5)',-1.5,lw*.3],[B,'#ffffff',0,lw]])
    wrap(c,y,90,c=>{c.strokeStyle=col;c.lineWidth=l;c.lineCap='round';c.beginPath();c.moveTo(x0-24,y+o);c.bezierCurveTo(w*.4,y+q[0]+o,w*.6,y+q[1]+o,x1+24,y+q[2]+o);c.stroke()})}
  // löv i leran, gräs och mossa på kanterna
  if(trail)for(let k=0;k<110;k++)blob(C,inX(),rnd()*h,3+rnd()*3,1.6+rnd()*1.5,['#8a5a24','#6f4a1e','#a37a34','#5d5a26'][k%4],rnd()*3);
  for(let k=0;k<2600;k++){C.fillStyle=`rgba(${54+rnd()*50},${78+rnd()*56},${34+rnd()*28},.6)`;C.fillRect(rnd()<.5?rnd()**1.6*(x0-30):w-rnd()**1.6*(x0-30),rnd()*h,2,4)}
  const T=(c,srgb)=>{const t=new THREE.CanvasTexture(c.canvas);if(srgb)t.encoding=THREE.sRGBEncoding;t.wrapT=THREE.RepeatWrapping;t.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());return t};
  return new THREE.MeshPhongMaterial({map:T(C,true),specularMap:T(S2),bumpMap:T(B),bumpScale:.035,specular:0x55504a,shininess:38,envMap:skyEnv(),combine:THREE.MixOperation,reflectivity:.42,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
}
// enkel himmel med trädlinje som speglas i pölar och blöt lera
let SKYENV=null;
function skyEnv(){if(SKYENV)return SKYENV;
  SKYENV=canvasTex(512,256,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h/2);g.addColorStop(0,'#4a78ab');g.addColorStop(.7,'#86a5bb');g.addColorStop(1,'#a9bac4');c.fillStyle=g;c.fillRect(0,0,w,h/2);c.fillStyle='#3a2b1c';c.fillRect(0,h/2,w,h/2);
    for(let k=0;k<16;k++){const x=Math.random()*w,y=20+Math.random()*70,r=16+Math.random()*26;const q=c.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(225,232,238,.6)');q.addColorStop(1,'rgba(225,232,238,0)');c.fillStyle=q;c.fillRect(0,0,w,h/2)}
    c.fillStyle='#2b3a22';for(let x=0;x<w;x+=5){const t=5+Math.random()*17;c.beginPath();c.moveTo(x-5,h/2);c.lineTo(x,h/2-t);c.lineTo(x+5,h/2);c.fill()}});
  SKYENV.mapping=THREE.EquirectangularReflectionMapping;return SKYENV}
// lerstänk på tröja, ben och ram i terrängen
function muddyTex(c,k){return canvasTex(64,64,(g,w,h)=>{if(typeof c==='function')c(g,w,h);else{g.fillStyle='#'+new THREE.Color(c).getHexString();g.fillRect(0,0,w,h)}for(let i=0;i<90*k;i++){g.fillStyle=`rgba(${58+Math.random()*30},${38+Math.random()*20},${20+Math.random()*14},.85)`;g.beginPath();g.arc(Math.random()*w,Math.random()*h,.8+Math.random()**3*6,0,7);g.fill()}})}
// Vattenpölar med lerig kant, var och en med egen form. W.puddles används för stänk när någon cyklar igenom
function buildPuddles(d){
  const trail=SURFK==='trail',v=[],nr=[],col=[],idx=[],list=[],n=16,rnd=Math.random;
  for(let s=14;s<d.total-14;s+=(trail?4:3)+rnd()*(trail?12:11)){
    if(d.kb&&d.kb.some(([a,b])=>s>a-4&&s<b+4))continue; // kullersten
    if(Math.abs(gradeAt(d,s))>.09&&rnd()<.4)continue; // vattnet rinner undan där det är brant
    const half=trail?.5:1.75,b=(trail?.22:.3)+rnd()*(trail?.34:.75),a=b*(1.3+rnd()*2),off=(rnd()*2-1)*(half-b*.5),p1=rnd()*6,p2=rnd()*6,o=v.length/3;
    const put=(ds,dx,c)=>{const f=routeFrame(d,s+ds),q=off+dx;v.push(f.x-f.ty*q,f.h+.075,-(f.y+f.tx*q));nr.push(0,1,0);col.push(...c)};
    put(0,0,[.15,.11,.075,.95]);
    for(const[k,c]of[[.8,[.17,.125,.085,.93]],[1,[.13,.09,.055,.7]],[1.09,[.13,.09,.055,0]]])for(let i=0;i<n;i++){const t=i/n*6.283,w=k*(1+.2*Math.sin(2*t+p1)+.13*Math.sin(3*t+p2));put(Math.sin(t)*a*w,Math.cos(t)*b*w,c)}
    for(let i=0;i<n;i++){const j=(i+1)%n;idx.push(o,o+1+i,o+1+j);for(let q=0;q<2;q++){const e=o+1+q*n;idx.push(e+i,e+n+i,e+j,e+j,e+n+i,e+n+j)}}
    list.push({s,off,a,b})}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nr,3));g.setAttribute('color',new THREE.Float32BufferAttribute(col,4));g.setIndex(idx);
  const pm=new THREE.MeshPhongMaterial({vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide,specular:0xffffff,shininess:160,envMap:skyEnv(),combine:THREE.MixOperation,reflectivity:.5,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4}),m=new THREE.Mesh(g,W.nat?NAT.puddle(pm):pm);
  m.receiveShadow=true;scene.add(m);W.puddles=list;
}
// Lera som sprutar från hjulen, mest genom pölarna, och stänk på "linsen" när du själv kör igenom en
const MUD={n:320,k:0};
function mudSpray(dt){
  if(!isDirt()||!R.all)return;
  if(MUD.scene!==scene){MUD.scene=scene;MUD.p=[];MUD.pos=new Float32Array(MUD.n*3).fill(-9999);const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(MUD.pos,3));
    MUD.m=new THREE.Points(g,new THREE.PointsMaterial({color:new THREE.Color(0x3d2917).convertSRGBToLinear(),size:.05,map:canvasTex(32,32,c=>{c.fillStyle='#fff';c.beginPath();c.arc(16,16,14,0,7);c.fill()}),alphaTest:.5}));MUD.m.frustumCulled=false;scene.add(MUD.m)}
  if(CALM||R.paused||S.cam===2)dt=0;
  const P=W.puddles||[],L=R.d;
  if(dt)for(const r of R.all){if(!r.v3d||r.ghost||r.v<1.5||r.off>R.t||!r.v3d.g.visible&&!r.me)continue;const at=r.v3d.g.position;if(at.distanceTo(camera.position)>45)continue;
    const D=wrapDist(L,Math.min(r.dist,L.total));let lo=0,hi=P.length;while(lo<hi){const m=lo+hi>>1;P[m].s<D-2?lo=m+1:hi=m}
    let hit=null;for(let i=lo;i<P.length&&P[i].s<D+2;i++)if(Math.abs(P[i].s-D)<P[i].a+.5&&Math.abs(P[i].off-(r.offS||0))<P[i].b+.12){hit=P[i];break}
    if(hit&&r.me&&r.pud!==hit&&r.v>2.5)lensSplat(r.v);r.pud=hit;
    r.mudN=(r.mudN||0)+dt*(hit?90:9)*clamp(r.v/6,.3,1.4);
    const y=r.v3d.g.rotation.y,fx=Math.sin(y),fz=Math.cos(y);
    for(;r.mudN>=1;r.mudN--){const back=Math.random()<.7,b=back?-.62:.42,q=(Math.random()-.5)*.1,side=(Math.random()-.5)*(hit?2.6:.7),up=(hit?1.4:.8)+Math.random()*(hit?1.9:1.3),sp=r.v*(back?.35:.8);
      MUD.p[MUD.k++%MUD.n]={x:at.x+fx*b+fz*q,y:at.y+.1+Math.random()*.25,z:at.z+fz*b-fx*q,vx:fx*sp+fz*side,vy:up,vz:fz*sp-fx*side,g:at.y,t:0}}}
  MUD.p.forEach((p,i)=>{if(!p)return;p.t+=dt;p.vy-=9.8*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;if(p.y<p.g-.1||p.t>1.5){MUD.p[i]=null;p.y=-9999}MUD.pos[i*3]=p.x;MUD.pos[i*3+1]=p.y;MUD.pos[i*3+2]=p.z});
  MUD.m.geometry.attributes.position.needsUpdate=true;
}
// banan kan vara en del av rutten eller flera varv; pölarna ligger längs hela rutten
const wrapDist=(d,s)=>{if(!d.idx)return s;const i=Math.min(d.idx.length-2,Math.floor(s/10)),st=d.idx[i+1]-d.idx[i];return d.idx[i]*10+(Math.abs(st)>1?0:st*(s-i*10))};
function lensSplat(v){
  if(S.cam!==0&&S.cam!==3||R.speed>5||R.video&&R.video.show)return;const box=$('view');if(box.querySelectorAll('.splat').length>7)return;
  for(let k=0;k<2+Math.random()*2;k++){const e=document.createElement('i');e.className='splat';const z=8+Math.random()*(10+v*2),l=Math.random()<.5;
    e.style.cssText=`left:${l?Math.random()*22:78+Math.random()*20}%;top:${35+Math.random()*50}%;width:${z}px;height:${z*(.8+Math.random()*.5)}px;transform:rotate(${Math.random()*360}deg)`;e.onanimationend=()=>e.remove();box.appendChild(e)}
}
function buildTrees(d,img){
  const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');g.drawImage(img,0,0,512,512);const px=g.getImageData(0,0,512,512).data;
  // route occupancy grid to keep trees off the road
  const occ=new Uint8Array(512*512);for(let i=0;i<d.x.length;i++){const a=Math.round((d.x[i]/d.size+.5)*511),b=Math.round((.5-d.y[i]/d.size)*511);
    for(let p=-1;p<=1;p++)for(let q=-1;q<=1;q++){const A=a+p,B=b+q;if(A>=0&&B>=0&&A<512&&B<512)occ[B*512+A]=1}}
  const pos=[];let tries=0;
  while(pos.length<16000&&tries<400000){tries++;const u=Math.random(),v=Math.random();const a=Math.floor(u*511),b=Math.floor(v*511);
    const k=(b*512+a)*4,r=px[k],gg=px[k+1],bl=px[k+2];const lum=(r+gg+bl)/3;
    if(!(gg>r*1.05&&gg>bl*1.05&&lum<95))continue;if(occ[b*512+a])continue;
    const x=(u-.5)*d.size,y=(.5-v)*d.size;pos.push([x,y,terrainH(x,y)])}
  const trunk=new THREE.CylinderGeometry(.25,.35,3,5);trunk.translate(0,1.5,0);
  const c1=new THREE.ConeGeometry(3.2,8,7);c1.translate(0,6.5,0);const c2=new THREE.ConeGeometry(2.3,6,7);c2.translate(0,10.5,0);
  const paint=(geo,col)=>{const n=geo.attributes.position.count,a=new Float32Array(n*3);const C=new THREE.Color(col);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}geo.setAttribute('color',new THREE.BufferAttribute(a,3));return geo};
  const merged=mergeGeos([paint(trunk,0x4a3423),paint(c1,0x2e4a24),paint(c2,0x355a2a)]);
  const mesh=new THREE.InstancedMesh(merged,new THREE.MeshLambertMaterial({vertexColors:true}),pos.length);
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Sv=new THREE.Vector3(),P=new THREE.Vector3(),Cc=new THREE.Color();
  pos.forEach(([x,y,h],i)=>{const s=.75+Math.random()*.8;Q.setFromAxisAngle(new THREE.Vector3(0,1,0),Math.random()*6.28);Sv.set(s,s*(.85+Math.random()*.4),s);P.set(x,h-.5,-y);M.compose(P,Q,Sv);mesh.setMatrixAt(i,M);
    Cc.setHSL(.27+Math.random()*.06,.35+Math.random()*.2,.32+Math.random()*.16);mesh.setColorAt(i,Cc)});
  mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
  // broadleaf trees and bushes on lighter green
  const bl=[];tries=0;
  while(bl.length<9000&&tries<300000){tries++;const u=Math.random(),v=Math.random();const a=Math.floor(u*511),b=Math.floor(v*511);
    const k=(b*512+a)*4,r=px[k],gg=px[k+1],bb=px[k+2],lum=(r+gg+bb)/3;if(!(gg>r*1.03&&gg>bb*1.1&&lum>=80&&lum<150))continue;if(occ[b*512+a])continue;
    const x=(u-.5)*d.size,y=(.5-v)*d.size;bl.push([x,y,terrainH(x,y)])}
  const tr2=new THREE.CylinderGeometry(.2,.3,2.6,5);tr2.translate(0,1.3,0);const cr=new THREE.IcosahedronGeometry(2.6,1);cr.translate(0,4.2,0);const cr2=new THREE.IcosahedronGeometry(1.8,1);cr2.translate(1.2,3.4,.6);
  const geo2=mergeGeos([paint(tr2.toNonIndexed(),0x4a3423),paint(cr,0x4f7a32),paint(cr2,0x5d8a3a)]);
  const m2=new THREE.InstancedMesh(geo2,new THREE.MeshLambertMaterial({vertexColors:true,flatShading:true}),bl.length);
  bl.forEach(([x,y,h],i)=>{const s=.6+Math.random()*.9;Q.setFromAxisAngle(new THREE.Vector3(0,1,0),Math.random()*6.28);Sv.set(s,s*(.8+Math.random()*.5),s);P.set(x,h-.3,-y);M.compose(P,Q,Sv);m2.setMatrixAt(i,M);
    Cc.setHSL(.2+Math.random()*.08,.4+Math.random()*.2,.38+Math.random()*.18);m2.setColorAt(i,Cc)});
  m2.castShadow=true;m2.receiveShadow=true;scene.add(m2);
}
function mergeGeos(gs){let n=0,ni=0;gs.forEach(g=>{g=g.index?g:g;n+=g.attributes.position.count;ni+=g.index?g.index.count:g.attributes.position.count});
  const P=new Float32Array(n*3),N=new Float32Array(n*3),C=new Float32Array(n*3),I=[];let o=0;
  gs.forEach(g=>{const c=g.attributes.position.count;P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);C.set(g.attributes.color.array,o*3);
    if(g.index)for(const i of g.index.array)I.push(i+o);else for(let i=0;i<c;i++)I.push(i+o);o+=c});
  const m=new THREE.BufferGeometry();m.setAttribute('position',new THREE.BufferAttribute(P,3));m.setAttribute('normal',new THREE.BufferAttribute(N,3));m.setAttribute('color',new THREE.BufferAttribute(C,3));m.setIndex(I);return m}
function labelTex(text,bg,fg,w=256,h=128,font=72){return canvasTex(w,h,(c)=>{c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.font=`700 ${font}px "Barlow Condensed",Arial,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(text,w/2,h/2+4)})}
function buildProps(id,d,rh){
  const R0=ROUTES.find(r=>r.id===id);
  const poleM=new THREE.MeshLambertMaterial({color:0xdddddd});
  const place=(obj,dist,side,off=6.5)=>{const f=routeFrame(d,dist);obj.position.set(f.x-f.ty*off*side,f.h,-(f.y+f.tx*off*side));obj.rotation.y=Math.atan2(f.tx,-f.ty);scene.add(obj);return obj};
  // hairpins: big heading change over ±50 m
  const pins=[];for(let s=60;s<d.total-60;s+=10){const a=routeFrame(d,s-50),b=routeFrame(d,s+50);const dot=a.tx*b.tx+a.ty*b.ty;
    if(dot<-.4){if(!pins.length||s-pins[pins.length-1].s>140)pins.push({s,cross:a.tx*b.ty-a.ty*b.tx});else if(dot<pins[pins.length-1].dot)pins[pins.length-1]={s,cross:a.tx*b.ty-a.ty*b.tx,dot}}
    if(pins.length&&pins[pins.length-1].dot===undefined)pins[pins.length-1].dot=dot}
  // roadside reflector posts every 25 m, low stone walls on the outside of hairpins
  if(SURFK==='road'&&!W.nat){const step=25,n=Math.floor(d.total/step)*2;const pg=new THREE.BoxGeometry(.14,1.0,.14);pg.translate(0,.5,0);
    const pm=new THREE.InstancedMesh(pg,new THREE.MeshLambertMaterial({color:0xf2f2ee}),n);const M=new THREE.Matrix4();let i=0;
    for(let s=10;s<d.total-10&&i<n;s+=step)for(const side of[-1,1]){const f=routeFrame(d,s);M.makeTranslation(f.x-f.ty*5.4*side,f.h-.05,-(f.y+f.tx*5.4*side));pm.setMatrixAt(i++,M)}
    pm.count=i;pm.castShadow=true;scene.add(pm);
    const bg=new THREE.BoxGeometry(.1,.16,.16);bg.translate(0,.82,0);const bm=new THREE.InstancedMesh(bg,new THREE.MeshBasicMaterial({color:0xd81e2a}),n);for(let k=0;k<i;k++){pm.getMatrixAt(k,M);bm.setMatrixAt(k,M)}bm.count=i;scene.add(bm)}
  if(SURFK==='road'&&!W.nat){const wallGeo=new THREE.BoxGeometry(.5,.8,2.6);wallGeo.translate(0,.4,0);const segs=[];
    pins.forEach(p=>{for(let s=p.s-45;s<=p.s+45;s+=2.5){if(s<0||s>d.total)continue;segs.push([s,p.cross>0?-1:1])}});
    const wm=new THREE.InstancedMesh(wallGeo,new THREE.MeshLambertMaterial({color:0x9a958a}),Math.max(1,segs.length));const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),Sc=new THREE.Vector3(1,1,1);
    segs.forEach(([s,side],i)=>{const f=routeFrame(d,s);Q.setFromAxisAngle(U,Math.atan2(f.tx,-f.ty));P.set(f.x-f.ty*5.9*side,f.h-.1,-(f.y+f.tx*5.9*side));M.compose(P,Q,Sc);wm.setMatrixAt(i,M)});
    wm.count=segs.length;wm.castShadow=true;wm.receiveShadow=true;scene.add(wm)}
  const cnt=Math.min(pins.length,R0.pins);
  pins.slice(-cnt).forEach((p,i)=>{const num=cnt-i;const g=new THREE.Group();
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.4,6),poleM);pole.position.y=1.2;g.add(pole);
    const board=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.9),new THREE.MeshLambertMaterial({map:labelTex(String(num),'#1b5e3a','#ffffff',256,160,110),side:THREE.DoubleSide}));board.position.y=2.6;board.rotation.y=Math.PI;g.add(board);
    place(g,p.s,p.cross>0?-1:1,W.nat?5.4:7.5)});
  if(isDirt()&&!W.nat)buildWoods(d);
  if(assets[id].cd)W.city=CITY.build({THREE,scene,d,id,C:assets[id].cd,terrainH,routeFrame,canvasTex,mergeGeos,labelTex,gfx:W.gfx?GFX:null});
  roadPaint(d,/Italien/.test(R0.where));if(!W.nat)buildVerge(d);
}
// kilometerbågar, flamme rouge, mål och publik. at = visas bara när ryttaren närmar sig (banan kan gå flera varv)
function timed(g,at){g.userData.at=at;W.timed.push(g);return g}
function placeAt(obj,d,dist){const f=routeFrame(d,dist);obj.position.set(f.x,f.h,-f.y);obj.rotation.y=Math.atan2(f.tx,-f.ty);scene.add(obj);return obj}
function makeArch(d,dist,text,bg,fg,wide=1){const g=new THREE.Group();const span=12;
    [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.5,6,.5),new THREE.MeshLambertMaterial({color:bg}));p.position.set(s*span/2,3,0);p.castShadow=true;g.add(p)});
    const b=new THREE.Mesh(new THREE.BoxGeometry(span+.5,1.6*wide,.4),[0,0,0,0,1,1].map(k=>new THREE.MeshLambertMaterial(k?{map:labelTex(text,bg,fg,512,96,64)}:{color:bg})));b.position.y=6.4;b.castShadow=true;g.add(b);
  placeAt(g,d,dist);return timed(g,dist)}
function addMarkArch(d,m){makeArch(d,m.at,m.k==='g'?'SPURT':'BERGSPRIS',m.k==='g'?'#1fa34a':'#c4162a','#ffffff')}
function buildFinish(id,d){
  const R0=ROUTES.find(r=>r.id===id);
  for(let k=5;k>=2;k--)if(d.total>k*1000)makeArch(d,d.total-k*1000,`${k} km`,'#1d4fd8','#ffffff');
  if(d.total>1000){const g=new THREE.Group();const tri=new THREE.Mesh(new THREE.ConeGeometry(2,2.4,3),new THREE.MeshLambertMaterial({color:0xd81e2a}));tri.rotation.z=Math.PI;tri.position.y=6.2;tri.rotation.y=Math.PI/2;g.add(tri);
    [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.4,6,.4),new THREE.MeshLambertMaterial({color:0xd81e2a}));p.position.set(s*6,3,0);g.add(p)});
    const bar=new THREE.Mesh(new THREE.BoxGeometry(12.4,.4,.4),new THREE.MeshLambertMaterial({color:0xd81e2a}));bar.position.y=7.3;g.add(bar);timed(placeAt(g,d,d.total-1000),d.total-1000)}
  makeArch(d,d.total-2,R0.finish,'#111111','#ffd200',1.4);
  if(W.gfx)return; // GFX ställer ut riktiga människor
  // spectators along the last 2.5 km
  const nS=SURFK==='road'?700:SURFK==='city'?400:SURFK==='gravel'?260:120,prt=(g,y,c)=>{g.translate(0,y,0);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=c[i%3];g.setAttribute('color',new THREE.BufferAttribute(a,3));return g},
    body=mergeGeos([prt(new THREE.CylinderGeometry(.17,.12,.85,6),.42,[.13,.14,.2]),prt(new THREE.CylinderGeometry(.2,.25,.65,7),1.12,[1,1,1]),prt(new THREE.SphereGeometry(.13,8,6),1.6,[1.1,.85,.7])]);
  const sm=new THREE.InstancedMesh(body,new THREE.MeshLambertMaterial({vertexColors:true}),nS);const M=new THREE.Matrix4(),Cc=new THREE.Color();
  for(let i=0;i<nS;i++){const s=Math.max(0,d.total-2500)+Math.random()*Math.min(2480,d.total-20);const f=routeFrame(d,Math.max(0,s));const side=Math.random()<.5?-1:1;const off=(SURFK==='trail'?2.2:SURFK==='gravel'?4.2:5)+Math.random()*3.5;
    const x=f.x-f.ty*off*side,y=f.y+f.tx*off*side;M.makeTranslation(x,Math.max(terrainH(x,y),f.h-1),-y);sm.setMatrixAt(i,M);Cc.setHSL(Math.random(),.45,.35+Math.random()*.25);sm.setColorAt(i,Cc)}
  sm.castShadow=true;scene.add(sm);
}

// Målade hejarop på asfalten i de brantaste partierna och mot slutet
function roadPaint(d,it){
  if(SURFK!=='road')return;
  const nm=(S.name||'').split(' ')[0].toUpperCase().slice(0,10);
  const words=(it?['FORZA','VAI VAI','DAI DAI','ALÈ']:['ALLEZ','ALLEZ','VAS-Y','HOP HOP']).concat(['HEJA'],nm?[nm]:[]),mats=words.map(w=>{
    const t=canvasTex(256,256,(c,W2,H2)=>{c.clearRect(0,0,W2,H2);c.fillStyle='rgba(245,245,240,.85)';c.font='700 150px "Barlow Condensed",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.save();c.translate(W2/2,H2/2);const m=c.measureText(w).width;c.scale(Math.min(1,240/m),1.5);c.fillText(w,0,4);c.restore();
      c.globalCompositeOperation='destination-out';for(let k=0;k<500;k++){c.fillStyle=`rgba(0,0,0,${Math.random()*.6})`;c.fillRect(Math.random()*W2,Math.random()*H2,3,3)}});
    return new THREE.MeshLambertMaterial({map:t,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4})});
  for(let s=200,k=0;s<d.total-40;s+=20){const late=d.total-s<3000,steep=gradeAt(d,s)>.085;if(Math.random()>(late?.14:steep?.05:.004))continue;
    // följer vägytan: fyra hörn längs vägen
    const w=1.5,v=[],uv=[],n=4;for(let i=0;i<=n;i++){const f=routeFrame(d,s+i*1.5);for(const o of[-w,0,w]){v.push(f.x-f.ty*o,f.h+(W.nat?.105-.009*Math.abs(o):.07),-(f.y+f.tx*o));uv.push(.5-o/w/2,i/n)}} // nya vägen är välvd
    const idx=[];for(let i=0;i<n;i++)for(const a of[i*3,i*3+1])idx.push(a,a+3,a+1,a+1,a+3,a+4);
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
    const m=new THREE.Mesh(g,mats[k++%mats.length]);m.receiveShadow=true;scene.add(m);s+=30}
}
// Grästuvor och blommor tätt intill vägen: det är det som susar förbi som ger känslan av fart
function buildVerge(d){
  const city=SURFK==='city',off0=SURFK==='trail'?1.5:SURFK==='gravel'?3.3:4.9;
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),Sv=new THREE.Vector3(),C=new THREE.Color();
  if(city&&W.kbh)return; // Köpenhamn har egna lyktor, se kbh.js
  if(city){ // lyktstolpar
    const n=Math.floor(d.total/32)*2,g=new THREE.CylinderGeometry(.06,.09,5,6);g.translate(0,2.5,0);const l=new THREE.SphereGeometry(.24,8,6);l.translate(0,5.1,0);
    const a=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({color:0x2b332f}),n),b=new THREE.InstancedMesh(l,new THREE.MeshBasicMaterial({color:0xfff3cf}),n);let i=0;
    for(let s=12;s<d.total-12&&i<n;s+=32)for(const side of[-1,1]){const f=routeFrame(d,s+side*4);M.makeTranslation(f.x-f.ty*4.7*side,f.h-.05,-(f.y+f.tx*4.7*side));a.setMatrixAt(i,M);b.setMatrixAt(i++,M)}
    a.count=b.count=i;a.castShadow=true;scene.add(a);scene.add(b);return}
  const v=[],idx=[],bl=7;for(let k=0;k<bl;k++){const a=k/bl*6.28+.3,x=Math.cos(a)*.16,z=Math.sin(a)*.16,o=k*3;v.push(x-z*.35,0,z+x*.35,x+z*.35,0,z-x*.35,x*2.6,.45+.25*(k%3)/2,z*2.6);idx.push(o,o+1,o+2)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(v.map((_,i)=>i%3===1?1:0),3));g.setIndex(idx);
  const step=Math.max(1.6,d.total/9000),n=Math.floor(d.total/step),mesh=new THREE.InstancedMesh(g,new THREE.MeshLambertMaterial({side:THREE.DoubleSide}),n);let i=0;
  for(let s=5;s<d.total-5&&i<n;s+=step){const side=Math.random()<.5?-1:1,off=off0+Math.random()**2*3.2,f=routeFrame(d,s),x=f.x-f.ty*off*side,y=f.y+f.tx*off*side,sc=.6+Math.random()*1.1;
    Q.setFromAxisAngle(U,Math.random()*6.28);P.set(x,Math.max(terrainH(x,y),f.h-(off-off0)*.9-.1)-.03,-y);Sv.set(sc,sc*(.7+Math.random()*.7),sc);M.compose(P,Q,Sv);mesh.setMatrixAt(i,M);
    const fl=Math.random();fl<.05?C.setHSL(.13,.8,.6):fl<.08?C.setHSL(.8,.45,.65):C.setHSL(.18+Math.random()*.1,.35+Math.random()*.2,.3+Math.random()*.16);mesh.setColorAt(i++,C)}
  mesh.count=i;mesh.receiveShadow=true;scene.add(mesh);
}

// ligger punkten i en sjö? (bara rutter med vattenmask)
function wetAt(d){const im=(assets[d.name]||{}).mask;if(!im)return()=>false;const c=document.createElement('canvas'),n=c.width=c.height=1024,g=c.getContext('2d');g.drawImage(im,0,0,n,n);const px=g.getImageData(0,0,n,n).data;
  return(x,y)=>{const a=Math.round((x/d.size+.5)*n),b=Math.round((.5-y/d.size)*n);return a>=0&&b>=0&&a<n&&b<n&&px[(b*n+a)*4]>60}}
// täta träd, buskar och stenblock nära stigen/grusvägen (satellitbilden är för grov för dem)
function buildWoods(d){
  const trail=SURFK==='trail',pts=[],rocks=[];
  for(let s=0;s<d.total;s+=trail?3:6){const f=routeFrame(d,s);
    for(const side of[-1,1]){if(Math.random()<(trail?.55:.35)){const off=(trail?2.6:4.8)+Math.random()*(trail?9:12);
      const x=f.x-f.ty*off*side+(Math.random()-.5)*2,y=f.y+f.tx*off*side+(Math.random()-.5)*2;pts.push([x,y,terrainH(x,y)])}
      if(Math.random()<(trail?.12:.06)){const off=(trail?1.9:3.6)+Math.random()*3;const x=f.x-f.ty*off*side,y=f.y+f.tx*off*side;rocks.push([x,y,terrainH(x,y)])}}}
  // ta bort sådant som hamnar på en annan del av slingan
  const near=(x,y)=>{for(let s=0;s<d.total;s+=8){const dx=lerpArr(d.x,s)-x,dy=lerpArr(d.y,s)-y;if(dx*dx+dy*dy<(trail?5.5:10)**2)return true}return false};
  const wet=wetAt(d);
  const P2=pts.filter(([x,y])=>!near(x,y)&&!wet(x,y)),R2=rocks.filter(([x,y])=>!near(x,y)&&!wet(x,y));
  const paint=(geo,col)=>{const n=geo.attributes.position.count,a=new Float32Array(n*3);const C=new THREE.Color(col);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}geo.setAttribute('color',new THREE.BufferAttribute(a,3));return geo};
  const trunk=new THREE.CylinderGeometry(.18,.3,6,6);trunk.translate(0,3,0);
  const c1=new THREE.ConeGeometry(2.4,7,8);c1.translate(0,6.5,0);const c2=new THREE.ConeGeometry(1.8,5.5,8);c2.translate(0,9.6,0);const c3=new THREE.ConeGeometry(1.1,3.6,8);c3.translate(0,12.4,0);
  const pine=mergeGeos([paint(trunk,0x5a3e2a),paint(c1,0x2b4524),paint(c2,0x30502a),paint(c3,0x35582c)]);
  const tm=new THREE.InstancedMesh(pine,new THREE.MeshLambertMaterial({vertexColors:true}),Math.max(1,P2.length));
  const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Sv=new THREE.Vector3(),P=new THREE.Vector3(),Cc=new THREE.Color(),U=new THREE.Vector3(0,1,0);
  P2.forEach(([x,y,h],i)=>{const sc=.7+Math.random()*.9;Q.setFromAxisAngle(U,Math.random()*6.28);Sv.set(sc,sc*(.9+Math.random()*.5),sc);P.set(x,h-.3,-y);M.compose(P,Q,Sv);tm.setMatrixAt(i,M);
    Cc.setHSL(.26+Math.random()*.08,.3+Math.random()*.2,.34+Math.random()*.16);tm.setColorAt(i,Cc)});
  tm.count=P2.length;tm.castShadow=true;tm.receiveShadow=true;scene.add(tm);
  const rg=new THREE.DodecahedronGeometry(.7,0);const rm=new THREE.InstancedMesh(rg,new THREE.MeshLambertMaterial({color:0x8d8b84,flatShading:true}),Math.max(1,R2.length));
  R2.forEach(([x,y,h],i)=>{const sc=.4+Math.random()*1.3;Q.setFromEuler(new THREE.Euler(Math.random()*3,Math.random()*3,Math.random()*3));Sv.set(sc,sc*(.5+Math.random()*.4),sc*(.8+Math.random()*.4));P.set(x,h-.15*sc,-y);M.compose(P,Q,Sv);rm.setMatrixAt(i,M)});
  rm.count=R2.length;rm.castShadow=true;rm.receiveShadow=true;scene.add(rm);
}

/* ---------- 3D cyclists ---------- */
function polkaTex(){return canvasTex(128,128,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.fillStyle='#d8202f';for(let y=0;y<4;y++)for(let x=0;x<4;x++){c.beginPath();c.arc(x*32+(y%2?24:8),y*32+16,9,0,7);c.fill()}})}
// tt = tempocykel. lk = dina egna val från look.js. Ledartröjor i etapplopp går före tröjans färg och mönster (c1 och polka)
function makeRider(c1,c2,name,polka,lk,tt){return GFX.active?GFX.rider(c1,lk?lk.detail:c2,name,polka,lk,tt):stdRider(c1,c2,name,polka,lk,tt)}
const myRider=(jer,polka,tt)=>{const l=LOOK.get();if(jer){l.jersey=l.detail=jer;l.pat='plain'}return makeRider(l.jersey,l.detail,null,polka,l,tt)};
function stdRider(c1,c2,name,polka,lk,tt){
  const g=new THREE.Group(),bodyG=new THREE.Group();g.add(bodyG);
  const M=(c,mud=0)=>mud&&isDirt()?new THREE.MeshLambertMaterial({map:muddyTex(c,mud)}):new THREE.MeshLambertMaterial({color:new THREE.Color(c).convertSRGBToLinear()}); // annars blir tröjorna urblekta
  const jersey=polka?new THREE.MeshLambertMaterial({map:polkaTex()}):M(c1,.5),shorts=M(lk?lk.shorts:0x151515,.8),sk=lk?lk.skin:0xd9a07a,skin=M(sk),shin=M(sk,1.5),frame=M(lk?lk.frame:c2,1.2),black=M(isDirt()?0x2e2014:0x111111),helm=M(lk?lk.helmet:c2);
  const pat=lk&&!polka&&lk.pat!=='plain',body=pat?new THREE.MeshLambertMaterial({map:isDirt()?muddyTex(LOOK.draw(lk),.5):canvasTex(64,64,LOOK.draw(lk))}):jersey,arm2=pat&&(lk.pat==='half'||lk.pat==='hoops')?M(lk.detail,.5):jersey,fork=lk?M(lk.trim,1.2):frame,tape=lk?M(lk.tape):black;
  const seg=(mat,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.9,1,7),mat);m.castShadow=true;bodyG.add(m);return m};
  const place=(m,a,b)=>{const dir=new THREE.Vector3().subVectors(b,a);const L=dir.length();m.position.copy(a).addScaledVector(dir,.5);m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize())};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const rear=V(0,.34,-.5),front=V(0,.34,.52),crank=V(0,.3,0),saddle=V(0,.98,-.17),stem=V(0,1.0,.42);
  [rear,front].forEach(p=>{const w=new THREE.Mesh(new THREE.TorusGeometry(SURFK==='road'||SURFK==='track'?.33:.34,SURFK==='road'||SURFK==='track'?.022:.05,6,28),black);w.position.copy(p);w.rotation.y=Math.PI/2;w.castShadow=true;bodyG.add(w);
    const rim=new THREE.Mesh(new THREE.CircleGeometry(.31,20),new THREE.MeshLambertMaterial(SURFK==='track'||tt&&p===rear?{color:lk?new THREE.Color(lk.rims).convertSRGBToLinear():p===rear?0x15181b:0x2a2e32,side:THREE.DoubleSide}:{color:0x888888,transparent:true,opacity:.18,side:THREE.DoubleSide}));rim.position.copy(p);rim.rotation.y=Math.PI/2;bodyG.add(rim);
    if(lk&&SURFK!=='track'){const q=new THREE.Mesh(new THREE.TorusGeometry(.295,.016,6,28),M(lk.rims,.8));q.position.copy(p);q.rotation.y=Math.PI/2;bodyG.add(q)}});
  if(lk){const s=new THREE.Mesh(new THREE.BoxGeometry(.12,.04,.25),tape);s.position.set(0,.985,-.19);bodyG.add(s);const b=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.17,8),fork);b.position.set(0,.66,.16);b.rotation.x=.54;bodyG.add(b)}
  [[crank,saddle],[crank,stem],[saddle,stem],[crank,rear],[saddle,rear],[stem,front]].forEach(([a,b])=>place(seg(b===front?fork:frame,.02),a,b));
  const bar=new THREE.Mesh(new THREE.BoxGeometry(.42,.03,.05),tape);bar.position.set(0,1.0,.5);bodyG.add(bar);
  const hip=V(0,1.02,-.16),sh=V(0,1.38,.3),head=V(0,1.52,.43);
  const torso=seg(body,.17),up=[torso];place(torso,hip,sh);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),skin);hd.position.copy(head);bodyG.add(hd);
  const hm=new THREE.Mesh(new THREE.SphereGeometry(.125,12,8,0,Math.PI*2,0,Math.PI/2),helm);hm.position.copy(head).add(V(0,.02,-.02));hm.scale.set(1,.9,1.25);hm.castShadow=true;bodyG.add(hm);
  if(tt){hm.scale.set(.9,.85,1.9); // tempohjälm med svans, förlängare och armbågsplattor
    for(const s of[-1,1]){place(seg(black,.014),V(.08*s,1.03,.38),V(.045*s,1.07,.80));const b=new THREE.Mesh(new THREE.BoxGeometry(.1,.02,.12),black);b.position.set(.1*s,1.045,.42);bodyG.add(b)}}
  const arms=[-1,1].map(s=>({s,a:seg(s>0?arm2:jersey,.045),b:seg(tt?arm2:skin,.04)}));
  // st: 0 = sittande, 1 = ur sadeln. dr: 0 = händerna på reglagen, 1 = nere i bocken i hög fart
  const upper=(st,dr)=>{const H=V(0,hip.y+.13*st,hip.z+.2*st),Sh=V(0,sh.y+.07*st-(tt?.13:.1)*dr,sh.z+.1*st+(tt?.1:.05)*dr);place(torso,H,Sh);
    hd.position.set(0,Sh.y+.14,Sh.z+.13);hm.position.set(0,Sh.y+.16,Sh.z+(tt?.05:.11));
    arms.forEach(({s,a,b})=>{const sp=V(.17*s,Sh.y-.03,Sh.z-.02),hand=V(.2*s,1.01-.05*dr,.5),el=V(.22*s,(sp.y+hand.y)/2-.05*(1-st),(sp.z+hand.z)/2+.02);if(tt){hand.lerp(V(.05*s,1.09,.74),dr);el.lerp(V(.11*s,1.08,.43),dr)}place(a,sp,el);place(b,el,hand)});R.hipNow=H};
  const sock=lk&&M(lk.socks,1.5),shoe=lk&&M(lk.shoes,1.5);
  const legs=[-1,1].map(s=>({s,th:seg(shorts,.07),sh:seg(shin,.05),so:lk&&seg(sock,.052),fo:lk&&(()=>{const m=new THREE.Mesh(new THREE.BoxGeometry(.075,.06,.23),shoe);m.castShadow=true;bodyG.add(m);return m})()}));
  let label=null;
  if(name){const t=labelTex(name,'rgba(0,0,0,.55)','#ffffff',256,48,30);label=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,transparent:true}));label.scale.set(1.6,.3,1);label.position.y=2.05;g.add(label)}
  const R={g,bodyG,legs,crank,hip,phase:Math.random()*6,label,st:0,dr:0,tt:!!tt};
  R.pose=(ang,st=0,dr=0)=>{if(!R.hipNow||Math.abs(st-R.st)>.01||Math.abs(dr-R.dr)>.01){R.st=st;R.dr=dr;upper(st,dr)}const hip=R.hipNow;legs.forEach(L=>{const a=ang+(L.s>0?0:Math.PI);const foot=V(.11*L.s,crank.y-Math.sin(a)*.17,crank.z+Math.cos(a)*.17);
    const hp=V(.1*L.s,hip.y,hip.z);const dv=new THREE.Vector3().subVectors(foot,hp);const dd=Math.min(.88,dv.length());const l1=.46,l2=.46;
    const ca=Math.acos(Math.min(1,Math.max(-1,(l1*l1+dd*dd-l2*l2)/(2*l1*dd))));const base=Math.atan2(dv.z,-dv.y);const kneeA=base+ca;
    const knee=V(hp.x,hp.y-Math.cos(kneeA)*l1,hp.z+Math.sin(kneeA)*l1);place(L.th,hp,knee);place(L.sh,knee,foot);if(L.so){place(L.so,knee.clone().lerp(foot,.6),foot);L.fo.position.set(foot.x,foot.y-.015,foot.z+.05)}})};
  R.pose(0);
  return R;
}

// knappen som byter ljus under passet (när den nya grafiken är på)
function lightBtn(){const L=GFX.LIGHT[GFX.light];$('lightb').textContent=L.i;$('lightb').setAttribute('aria-label','Byt ljus. Nu: '+L.n)}
function nextLight(){const k=Object.keys(GFX.LIGHT),n=k[(k.indexOf(GFX.light)+1)%k.length];S.light=n;save();toast(GFX.setLight(n).n);lightBtn()}
/* ---------- ride state (shared) ---------- */
const CALM=matchMedia('(prefers-reduced-motion:reduce)').matches;
let R=null,last=0,acc=0,riders3d=[],camPos=null,camLook=null;
const CAMS=['Bakom','Sidan','Drönare','Sadeln'];
function sideHTML(kind,solo){
  const train=kind==='train';
  return `
  <div class="card"><h4><span>Watt</span><span id="pSrc"></span></h4><div class="big" id="pw">--<small>W</small></div><div class="tgt" id="pwk"></div></div>
  <div class="${train?'duo':'mini3'}">
   <div class="card"><h4><span>Puls</span><span id="hrSrc"></span></h4><div class="big" id="hr">--<small>bpm</small></div>${train?'<div class="zones" id="zbar"></div><div class="tgt" id="hrT"></div>':''}</div>
   <div class="card"><h4><span>Kadens</span><span id="cadSrc"></span></h4><div class="big" id="cad">--<small>rpm</small></div>${train?'<div class="gauge"><div class="band" id="cadBand"></div><div class="needle" id="cadNeedle"></div></div><div class="tgt" id="cadT"></div>':''}</div>
  </div>
  ${train?`<div class="card wide"><h4><span>Rekommenderad ansträngning (RPE)</span></h4><div class="rpe" id="rpe"></div><div class="rpelbl" id="rpeL"></div></div>`:
  solo?`<div class="card boardc"><h4><span>Spökcyklisten</span><span id="wheelT"></span></h4><div class="wheel"><div id="wheelB"></div></div></div>
   <div class="card boardc"><h4><span>Dina tider</span><span id="posT"></span></h4><div class="board" id="board"></div></div>`:''}
  <div class="stats4"><div><span>Lutning</span><b id="sGrade">0 %</b></div><div><span>Fart</span><b id="sSpd">0</b></div><div><span>${train?'Distans':'Kvar'}</span><b id="sDist">0</b></div><div><span>Höjd</span><b id="sEle">0</b></div></div>
  <div class="demo" id="gearBox"><span id="gearL">Demo:</span><button id="easier" aria-label="Lättare"><span class="w">Lättare</span><span class="s">−</span></button><button id="harder" aria-label="Hårdare"><span class="w">Hårdare</span><span class="s">+</span></button></div>`;
}
/* ---------- sound: voice + short cheer ---------- */
let AC=null,crowdG=null,svVoice=null,enVoice=null,enVoices=[];
/* iPhone ships joke voices (Fred, Zarvox, Bubbles ...) and old compact ones next to the good ones.
   Rank the English voices: downloaded Premium/Enhanced and Siri voices first, British male voices preferred. */
const VOICE_BAD=/albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|\bfred\b|junior|ralph|kathy|princess|grandma|grandpa|eddy|\bflo\b|\breed\b|rocko|sandy|shelley|deranged|hysterical|eloquence|novelty/i;
function voiceQ(v){const k=v.name+' '+v.voiceURI;return /premium/i.test(k)?3:/enhanced|förbättrad|neural|natural|siri|online/i.test(k)||v.localService===false?2:VOICE_BAD.test(k)?0:1}
function voiceScore(v){const k=v.name+' '+v.voiceURI;let s=[-100,0,30,40][voiceQ(v)];
  s+=/^en[-_]GB/i.test(v.lang)?8:/^en[-_](IE|AU)/i.test(v.lang)?5:/^en[-_]US/i.test(v.lang)?3:0;
  if(/daniel|arthur|oliver|george|malcolm|jamie|rishi|ryan|thomas|uk english male/i.test(k))s+=6;return s}
const voiceTag=v=>['Robot','Standard','Förbättrad','Premium'][voiceQ(v)];
function audioInit(){
  try{if('speechSynthesis' in window){const u=new SpeechSynthesisUtterance('');u.volume=0;speechSynthesis.speak(u);
    const pick=()=>{const V=speechSynthesis.getVoices();svVoice=V.find(v=>/^sv/i.test(v.lang))||null;
      enVoices=V.filter(v=>/^en/i.test(v.lang)).map(v=>({v,s:voiceScore(v)})).sort((a,b)=>b.s-a.s).map(x=>x.v);
      enVoice=(S.enVoice&&enVoices.find(v=>v.voiceURI===S.enVoice))||enVoices[0]||null;if(S.mode&&$('evs'))renderVoices()};pick();speechSynthesis.onvoiceschanged=pick}}catch(e){}
  try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();
    const len=AC.sampleRate*3,buf=AC.createBuffer(2,len,AC.sampleRate);
    for(let c=0;c<2;c++){const d=buf.getChannelData(c);let b=0;for(let i=0;i<len;i++){b=.97*b+.03*(Math.random()*2-1);d[i]=b*6*(.6+.4*Math.sin(i/AC.sampleRate*Math.PI*2*(1.3+c*.4)+c))}}
    const src=AC.createBufferSource();src.buffer=buf;src.loop=true;
    const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.6;
    const hp=AC.createBiquadFilter();hp.type='highpass';hp.frequency.value=180;
    crowdG=AC.createGain();crowdG.gain.value=0;
    const lfo=AC.createOscillator(),lg=AC.createGain();lfo.frequency.value=.23;lg.gain.value=.35;lfo.connect(lg);
    const mod=AC.createGain();mod.gain.value=1;lg.connect(mod.gain);
    src.connect(hp);hp.connect(bp);bp.connect(mod);mod.connect(crowdG);crowdG.connect(AC.destination);src.start();lfo.start()}
    if(AC.state==='suspended')AC.resume()}catch(e){}
}
function speak(t){if(!S.sound||S.voice!=='sv'||!('speechSynthesis' in window))return;if(I18N.lang==='en'){try{speechSynthesis.cancel()}catch(e){}speakEn(I18N.t(t));return}try{const u=new SpeechSynthesisUtterance(t);u.lang='sv-SE';if(svVoice)u.voice=svVoice;u.rate=1.05;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
/* English sports director in the team car */
const DS={last:-1e9,keys:{}};
const pick=a=>Array.isArray(a)?a[Math.floor(Math.random()*a.length)]:a;
function speakEn(t,urgent){try{const u=new SpeechSynthesisUtterance(t);u.lang=enVoice?enVoice.lang:'en-GB';if(enVoice)u.voice=enVoice;u.rate=urgent?1.08:.98;u.pitch=1;
  const go=()=>{try{speechSynthesis.speak(u)}catch(e){}};if(S.radio!==false&&radioClick())setTimeout(go,170);else go()}catch(e){}}
/* the short squelch of a team radio before the sports director talks */
function radioClick(){if(!AC||!S.sound||AC.state!=='running')return false;try{const t=AC.currentTime,n=Math.floor(AC.sampleRate*.16),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++){const x=i/n;d[i]=(Math.random()*2-1)*(x<.08?x/.08:Math.pow(1-x,2))}
  const src=AC.createBufferSource();src.buffer=b;const bp=AC.createBiquadFilter();bp.type='bandpass';bp.frequency.value=2200;bp.Q.value=1.4;const g=AC.createGain();g.gain.value=.11;
  const o=AC.createOscillator(),og=AC.createGain();o.frequency.value=1250;og.gain.setValueAtTime(0,t);og.gain.linearRampToValueAtTime(.035,t+.01);og.gain.linearRampToValueAtTime(0,t+.06);
  src.connect(bp);bp.connect(g);g.connect(AC.destination);o.connect(og);og.connect(AC.destination);src.start(t);o.start(t);o.stop(t+.07);return true}catch(e){return false}}
function ds(key,lines,cool=40,prio=1){
  if(S.voice!=='ds'||!S.sound||!R||!('speechSynthesis' in window))return false;
  if(R.speed>5&&prio<3)return false;
  const t=performance.now()/1000;if(t-(DS.keys[key]??-1e9)<cool)return false;
  if(prio<3&&t-DS.last<(prio<2?9:5))return false;
  if(speechSynthesis.speaking){if(prio<3)return false;speechSynthesis.cancel()}
  DS.keys[key]=t;DS.last=t;speakEn(dsName(dsPick(lines)),prio>=3);return true}
const dsPick=a=>{if(!Array.isArray(a))return a;DS.recent=DS.recent||[];const f=a.filter(x=>!DS.recent.includes(x)),x=pick(f.length?f:a);DS.recent.push(x);if(DS.recent.length>12)DS.recent.shift();return x};
/* {H} in a line becomes ", Henning" now and then (the name from the profile), otherwise nothing */
const dsName=t=>t.replace(/\{H\}/g,()=>{const f=(S.name||'').split(' ')[0];return f&&Math.random()<.45?', '+f:''}).replace(/(^|[.!?]\s+)([a-z])/g,(m,a,b)=>a+b.toUpperCase());
const dsTime=s=>s<90?`${s} seconds`:`about ${Math.round(s/60)} minutes`;
const dsOnce=(key,lines,prio=2)=>{if(!R)return false;R.dsk=R.dsk||{};if(R.dsk[key])return false;if(ds(key,lines,0,prio)){R.dsk[key]=1;return true}return false};
const callN=r=>r.mate?r.name.split(' ')[0]:sur(r);
const andJ=a=>a.length<2?(a[0]||''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten','eleven','twelve'];
const ORDW=['','first','second','third','fourth','fifth','sixth','seventh','eighth','ninth','tenth','eleventh','twelfth','thirteenth'];
/* is this route a real climb? (flat trail loops should not hear about mountains and summits) */
const dsHilly=()=>{if(!R)return true;if(R.hilly==null){const d=R.d,lo=Math.min(...d.ele),hi=Math.max(...d.ele);R.hilly=(hi-lo)/d.total>.025&&hi-lo>150}return R.hilly};
const PEP_CLIMB=["Okay{H}, nice and smooth. You're climbing well.","Good. Keep that rhythm, it's working.","Relax the shoulders. Breathe out. Let the legs do it.","One corner at a time. Don't think about the top yet.","You look comfortable{H}. That's exactly how we want it.","Lovely tempo. Stay seated, stay patient.","This is your kind of climb. Keep turning it over.","Light on the pedals. Every metre up here is a metre they have to match.","Head up for a second. Look at that view. Right, back to work.","Steady{H}. The ones going too hard now will pay for it at the top."];
const PEP_FLAT=["Nice rhythm{H}. Smooth and light on the pedals.","Good tempo. Stay low, stay efficient.","Soft hands on the bars. You're rolling nicely.","Looking good. Keep the cadence ticking over.","Easy on the effort here. Save it for when it counts.","Good riding{H}. Calm and smooth, that's the way."];
const PEP_DIRT=["Loose surface here. Smooth power, no sudden kicks.","Look ahead and pick your line{H}.","Relax the upper body. Let the bike move underneath you.","Nice and fluid. Keep the weight back a touch on the rough bits."];
const dsPep=extra=>{const p=(isDirt()?PEP_DIRT:[]).concat(dsHilly()?PEP_CLIMB:PEP_FLAT);return extra?p.concat(extra):p};
function dsRace(c){
  const {me,remM,atk,gap,ahead,mate,myG,groups,order}=c;if(me.done)return;
  const hrp=R.hr/S.pmax,wf=me.wbal/me.wp,steepAhead=c.ah500>=8,steepHere=c.gr>=8,limit=hrp>.94||wf<.2;
  const multi=TOUR&&TOUR.rt.stages.length>1;
  const mineG=groups[myG]||{riders:[me]},grp=mineG.riders.filter(r=>!r.me&&!r.done),G=R.dsG||(R.dsG={sig:null,since:0,said:null,prev:[],ahead:[],met:[],aloneT:-1e9});
  const pos=order.indexOf(me)+1;
  if(remM<1000)return dsOnce('k1',pos<=3?["Flamme rouge! One kilometre{H}! You can win this. Everything now!","Last kilometre! You're right there. Empty the tank!"]:["Flamme rouge! Final kilometre. Empty the tank{H}!","Last kilometre! Everything you have, leave nothing on the road!","One kilometre to go{H}! Pass as many as you can. Go!"],3);
  if(atk&&R.t-(atk.atkT||0)<8&&atk.dist>me.dist-10){const n=sur(atk),inG=grp.includes(atk);
    return limit?ds('atk'+atk.name,[`${n} attacks. Let him go. Ride your own tempo, he'll pay for it later.`,`Don't follow ${n}! You're on the limit. Stay steady, he'll come back.`,`No, no, leave ${n}. Not now. Your own pace{H}.`],60,3)
    :ds('atk'+atk.name,[`${n} has gone! Get on his wheel, now!`,`Attack from ${n}! Close it down, don't give him a metre!`,`Allez! ${n} is going. Follow{H}, follow!`,`${n}, ${n} is going! Jump on it!`,`Here we go, ${n} attacks! Go with him{H}!`].concat(inG&&grp.length>1?[`${n} attacks the group! Be the first to react, don't wait for the others!`]:[]),60,3)}
  if(limit){R.dsLim=R.dsLim||0;if(ds('limit',R.dsLim<2?["Easy, easy. You're in the red. Ease off a touch and breathe.","Careful{H}! You're right on the limit. Find your rhythm, don't blow up.","Steady now. Control the breathing. Ride your own pace for a minute, then we go again.","Too hot{H}. Back off for ten seconds, then build again."]
      :["It hurts, I know. But it hurts for them too. Stay steady.","You're suffering{H}, but you're still fighting. That's what counts.","Control what you can. Breathing, cadence, rhythm. Nothing else.","Dig in. Nobody's feeling fresh right now, believe me."],45*Math.min(4,1+R.dsLim),2))R.dsLim++;return}
  else if(hrp<.88&&wf>.5)R.dsLim=0;
  // who am I riding with? Name them when the group gets small, but only once it has been stable for a few seconds
  const sig=grp.map(r=>r.name).sort().join('|');
  if(sig!==G.sig){G.sig=sig;G.since=R.t}
  const aheadNow=groups.slice(0,Math.max(0,myG)).flatMap(g=>g.riders.map(r=>r.name));
  if(grp.length>5||order.length-1<=5&&grp.length===order.length-1){G.said=null;G.prev=[];G.ahead=aheadNow}
  else if(R.t-G.since>8&&sig!==G.said&&R.t>45){
    const names=andJ(grp.map(callN)),lost=G.prev.filter(x=>!grp.some(r=>r.name===x)),fromAhead=grp.filter(r=>G.ahead.includes(r.name)),
      dropped=lost.some(x=>aheadNow.includes(x)),backTo=fromAhead.filter(r=>r.state==='cracked'||r.wbal<r.wp*.3),bridged=fromAhead.length>backTo.length;
    let L;
    const again=grp.length&&grp.every(r=>G.met.includes(r.name));
    if(!grp.length&&(myG===0&&order[1]&&me.dist-order[1].dist<40||R.t-G.aloneT<180))L=null;
    else if(!grp.length)L=myG===0?["You're alone at the front! Head down, this is your breakaway. Make them suffer behind.","Solo at the front{H}! Steady and strong, don't look back."]
      :["You're on your own now. No panic. Ride your tempo, others will pay for their efforts later.","On your own for now{H}. Find your rhythm. It's a long way and things will change."];
    else if(backTo.length&&!bridged)L=[`${andJ(backTo.map(sur))} ${backTo.length>1?"have":"has"} dropped back to you. Now you're with ${names}. Keep going, you're stronger than them right now!`];
    else if(again&&grp.length<=2)L=[`You're back with ${names}. Stay calm, ride smart.`,`${names} again. Sit in, then see what you've got left.`];
    else if(bridged)L=[`Great work{H}! You've made it across. Now you're with ${names}. Take a breather on the wheel.`];
    else if(dropped)L=[`Okay, they've gone a bit. You're with ${names} now. Work together and keep them in sight.`];
    else if(lost.length&&G.said!=null)L=[`${andJ(lost.map(x=>sur({name:x})))} ${lost.length>1?"are":"is"} gone. It's just you and ${names} now.`];
    else if(grp.length===1)L=grp[0].mate?[`It's you and ${names}. Perfect, stay on his wheel.`]:[`It's just you and ${names}. Share the work, but don't do more than your share.`];
    else L=[`Okay, smaller group now. You're with ${names}.`,`Listen{H}. You're in a group of ${NUMW[grp.length+1]}: you, ${names}.`,`Right, the group's split. With you now: ${names}.`];
    if(!L)G.said=sig;else if(ds('grp',L,25,2)){if(!grp.length)G.aloneT=R.t;grp.forEach(r=>G.met.includes(r.name)||G.met.push(r.name));G.said=sig;G.prev=grp.map(r=>r.name);G.ahead=aheadNow;return}
  }
  const weak=order.find(r=>!r.me&&!r.mate&&!r.done&&Math.abs(r.dist-me.dist)<40&&(r.state==='cracked'||r.wbal<r.wp*.3));
  if(remM<4500&&wf>.55&&hrp<.92&&(steepAhead||steepHere)&&weak)return ds('go',steepHere?[`${sur(weak)} is suffering! It's steep here. This is your moment. Attack now! Go{H}, go!`,`They're on the limit! Attack on this ramp! Now!`]:[`${sur(weak)} is suffering, and it gets steep just ahead. When it kicks up, you go!`],120,2);
  if(remM<2500&&wf>.6&&myG===0&&groups[0].riders.length>1)return ds('go2',steepAhead?["You've got the legs today. It kicks up just ahead. That's where you go full gas!"]:["Feel good{H}? Then pick your moment and go!","You've still got matches left. Choose your moment and make it count!"],120,2);
  const cr=order.find(r=>!r.me&&!r.mate&&r.state==='cracked'&&r.dist>me.dist-60&&r.dist<me.dist+80);
  if(cr)return ds('cr'+cr.name,[`${sur(cr)} is cracking! Keep the pressure on.`,`${sur(cr)} is dropped. Good. Stay on it.`,`That's ${sur(cr)} gone backwards. One less{H}.`],300,1);
  if(mate&&mate.pulling)return ds('mate',[`${mate.name.split(' ')[0]} is doing the work for you. Stay glued to his wheel.`,`Good, sit behind ${mate.name.split(' ')[0]}. Save every watt for the finale.`],100,1);
  if(ahead&&gap>8&&gap<45){const who=callN(ahead);return ds('gap',[`${Math.round(gap)} metres to ${who}. Close it steadily, don't burn a match.`,`Don't let that gap to ${who} grow. Bring it back calmly.`,`${who} is just up the road. Small steps, you'll get there.`,`Little gap to ${who}. No panic, just a few more watts for a minute.`],70,1)}
  if(c.ah500>=9&&c.ah500-c.gr>=3&&dsHilly())return ds('steep',["Steep section coming. Shift your weight forward and keep the cadence up.","It kicks up ahead. Stay seated, steady power.","Ramp coming{H}. Click down a gear before it bites."],110,1);
  if(remM<5000&&c.tot>7000&&dsOnce('k5',pos<=3?"Five kilometres to go. You're right there{H}. Now the race really starts.":myG>0&&groups[myG].gap>60?"Five kilometres to go. Keep pushing{H}, every place counts.":"Five kilometres to go. Now the race really starts. Every place counts.",2))return;
  if(remM<2000&&dsOnce('k2',"Two kilometres. Stay focused, stay in position.",2))return;
  if(me.dist>c.tot/2&&c.tot>6000&&dsOnce('half',dsHilly()?"Halfway up. You're doing great{H}. Same rhythm, nothing silly yet.":"Halfway. You're doing great. Same rhythm, nothing silly yet.",1))return;
  // tactics inside a small group, by name
  if(grp.length&&grp.length<=5&&G.said===sig){
    const rivals=grp.filter(r=>!r.mate);
    const fresh=rivals.slice().sort((a,b)=>b.wbal/b.wp*b.wkg-a.wbal/a.wp*a.wkg)[0],tired=rivals.find(r=>r.wbal<r.wp*.35&&r.state!=='attack');
    if(tired&&rivals.length>1)return ds('tired'+tired.name,[`${sur(tired)} is struggling. Look at him, he's rocking on the bike. Keep the pace high.`,`${sur(tired)} looks tired. Don't let him recover.`,`${sur(tired)}'s mouth is wide open. He's on his limit, you're not{H}.`],150,1);
    if(fresh&&rivals.length>1)return ds('fresh',[`Watch ${sur(fresh)}. He looks the freshest in this group. If he goes, you go.`,`${sur(fresh)} is the danger man here. Stay close to him.`,`Keep ${sur(fresh)} in front of you. He's the one who'll go.`],150,1);
    if(myG>0&&rivals.length>=1)return ds('coop',[`Work with ${andJ(rivals.map(sur))}. Share the pulls and we close this together.`,`Talk to ${andJ(rivals.map(sur))}. Everyone takes a turn, and we bring the front back.`],150,1);
    if(myG===0&&remM<6000)return ds('podium',`Only ${andJ(grp.map(callN))} left with you. One of you ${NUMW[grp.length+1]} wins this. Why not you{H}?`,200,1);
  }
  if(myG>0&&groups[myG]&&groups[myG].gap>=3){const g0=groups[0].riders,front=g0.length<=3?andJ(g0.map(sur)):'the front group',s=Math.round(groups[myG].gap);
    return ds('tvgap',`Time check. ${dsTime(s)} to ${front}. ${s<40?pick(["We can bring this back!","That's close. Patience, it'll come back.","Not much. Keep the pressure on{H}."]):multi?pick(["Ride your race. Every second counts in the overall.","Limit the losses. Seconds matter in the overall."]):s>150?pick(["Forget them. Race the riders around you.","Don't look at the front. Look at the next wheel."]):pick(["Ride your race. Steady tempo.","Keep it even. Long way to go.","No panic. Steady and we'll see."])}`,s>150?300:150,1)}
  if(ahead&&gap<4)return ds('wheel',[`Perfect. Sit on ${callN(ahead)}'s wheel. Save everything.`,"Good position. Let them do the work.",`Nice and tucked in behind ${callN(ahead)}. Free ride{H}.`],100,1);
  if(R.t>60)ds('pep',dsPep(myG===0?["Front of the race. This is exactly where we want you{H}.","You're riding like a pro today. Stay focused.","Great position. Stay out of the wind when you can."]:["Keep fighting{H}. Races change in the last kilometres.","Stay in it. People always crack late in a race."]),80,1);
}
function dsTT(delta,remM,who){const hrp=R.hr/S.pmax;
  if(remM<1000)return dsOnce('k1',"Last kilometre! Full gas to the line{H}!",3);
  if(hrp>.95)return ds('limit',"Careful, you're over the limit. Back off a touch, then build again.",45,2);
  const km=Math.floor((R.d.total-remM)/2000);
  if(delta!=null&&km>0){const k=Math.round((R.d.total-remM)/1000),a=Math.abs(Math.round(delta));
    if(dsOnce('d'+km,a<2?`${k} kilometres. Dead level with ${who}. Lift it a little and take the lead!`:`${k} kilometres. You're ${a} seconds ${delta<=0?'up on':'down on'} ${who}. ${delta<=0?'Hold that power{H}.':'Lift it a little!'}`,2))return}
  else if(km>0){const k=Math.round((R.d.total-remM)/1000),left=Math.round(remM/1000);
    if(left>=2&&dsOnce('d'+km,`${k} kilometres done, ${left} to go. ${pick(["Good pace{H}, keep it there.","Nice and even. That's how you set a benchmark.","Stay on top of the gear. You're doing this well."])}`,2))return}
  if(R.t>60)ds('pep',dsPep(["Smooth and steady. Time trials are won by the patient.","Find the rhythm. Same power, every pedal stroke."]),150,1)}
function dsTrain(s,p,cad){
  if(s.tip)return; // korta ryck och rullen emellan har egna besked
  if(s.kind==='test'){if(R.t>90)ds('pep',dsPep(["Smooth and strong. Same pressure, every pedal stroke.","Breathe deep{H}. You can hold this.","This is your test. Stay with it!"]),120,1);return}
  if(s.w)return ds('rw',p<s.w*.95?`Come on, lift it to ${s.w} watts!`:"Good. Stay on top of it.",25,1);
  if(s.kind==='hills'){if(s.hot)return ds('hill',["Here's the climb. Zone four, push now!","This is the steep part. Strong and steady, all the way up{H}."],60,2)}
  const hz=p,lo=s.z[0],hi=s.z[1];
  if(R.cad>=30&&hz>hi+2)return ds('hot',["Too hot. Back off a little, stay in the zone.","Bit too much{H}. Ease it back into the zone.","Easy. You're above target, bring it down a touch."],50,1);
  if(s.x4&&hz<lo&&R.cur().el<90)return; // pulsen släpar i början av blocket, jaga inte på
  if(R.cad>=30&&s.kind!=='easy'&&hz<lo-2)return ds('low',["Come on, lift it a little. You're below target.","A few more watts{H}. You're under the zone.","Push a bit harder. You've got more than that."],50,1);
  if(cad<s.cad[0]-5)return ds('cad',["Spin a bit faster. Higher cadence.","Legs a bit quicker{H}. Lighter gear, faster feet.","Cadence is dropping. Spin it up."],70,1);
  ds('pep',s.kind==='easy'?["Nice and easy. Let the legs recover.","Easy spin. Breathe deep, enjoy the view.","Recover now{H}. Drink something if you can."]:dsPep(["Good work{H}. Right in the zone. That's quality training.","Spot on. This is the work that makes you faster.","Perfect zone. Hold it right there{H}."]),90,1)}
const dsHello=()=>{const h=new Date().getHours();return h<11?"Good morning":h<17?"Good afternoon":"Good evening"};
function voiceTest(){if(!('speechSynthesis' in window))return;try{speechSynthesis.cancel()}catch(e){}speakEn(dsName(pick(["Radio check{H}. I'm in the car right behind you. Let's have a good one.","Hello{H}! I'll be in the car behind you. Stay calm, I'll tell you when to go.","Can you hear me{H}? Good. Today we ride smart, and we finish strong."])))}
function renderVoices(){const el=$('evs');if(!el)return;el.classList.toggle('hide',S.voice!=='ds');
  if(!('speechSynthesis' in window)){el.innerHTML='<p class="note">Den här webbläsaren har ingen talsyntes.</p>';return}
  const top=enVoices.filter(v=>voiceQ(v)>0).slice(0,6),cur=enVoice&&enVoice.voiceURI;
  el.innerHTML=`<h4 style="margin:12px 0 6px">Sportchefens röst</h4><div class="row" style="flex-wrap:wrap;gap:8px">${top.length?top.map(v=>`<button class="chip" data-ev="${esc(v.voiceURI)}" aria-pressed="${v.voiceURI===cur}">${esc(v.name.replace(/\s*\(.*\)/,''))} · ${voiceTag(v)}</button>`).join(''):'<span class="note">Tryck Testa rösten så letar appen fram rösterna.</span>'}</div>
  <div class="row" style="gap:8px;margin-top:8px"><button class="vbtn" id="evTest">Testa rösten</button><button class="vbtn" id="evRadio" aria-pressed="${S.radio!==false}">Radioljud: ${S.radio!==false?'på':'av'}</button></div>
  ${top.length&&!top.some(v=>voiceQ(v)>=2)?'<p class="note">Bara standardröster hittades. Ladda ner en bättre röst så låter sportchefen mycket mer mänsklig, se nedan.</p>':''}`}
const sayOnce=(k,t)=>{if(!R)return;R.said=R.said||{};if(R.said[k])return;R.said[k]=1;speak(t)};
function crowdOff(){if(crowdG)crowdG.gain.setTargetAtTime(0,AC.currentTime,.6)}
function cheer(){if(!crowdG||!S.sound)return;crowdG.gain.cancelScheduledValues(AC.currentTime);crowdG.gain.setValueAtTime(.5,AC.currentTime);crowdG.gain.setTargetAtTime(0,AC.currentTime+2.5,1.2)}

/* ---------- recording + FIT export ---------- */
let LAST=null;
function recTick(dt,dist){if(R.me.done)return;R.recAcc=(R.recAcc||0)+dt;
  while(R.recAcc>=1){R.recAcc-=1;recSrc();R.rec.push([Math.round(R.t),S.src==='demo'||fresh('hr')?Math.round(R.hr):0,Math.round(R.cad),Math.max(0,Math.round(R.P||0)),dist,lerpArr(R.d.ele,Math.min(R.me.dist,R.d.total)),R.me.v]);if(R.rec.length%20===0&&R.rec.length>60)LS.set('spin-draft',sessionEntry(1))}}
const stash=note=>LAST=rideStats(note);
function rideStats(note){const rec=R.rec||[];const P=rec.map(r=>r[3]);const hr=rec.map(r=>r[1]).filter(x=>x>0);
  let gain=0;for(let i=1;i<rec.length;i++){const d=rec[i][5]-rec[i-1][5];if(d>0)gain+=d}
  return{rec,start:R.start,route:R.id,name:ROUTES.find(r=>r.id===R.id).name,note,
    avgP:P.length?Math.round(P.reduce((a,b)=>a+b,0)/P.length):0,avgHr:hr.length?Math.round(hr.reduce((a,b)=>a+b,0)/hr.length):0,
    maxHr:hr.length?Math.max(...hr):0,avgCad:rec.length?Math.round(rec.reduce((a,r)=>a+r[2],0)/rec.length):0,gain,dist:rec.length?rec[rec.length-1][4]:0,dur:rec.length}}
const fitBtn=()=>`<button id="fitB">Spara .fit (Garmin/Strava)</button>`;
function fitBytes(L){
  const out=[];const u8=v=>out.push(v&255),u16=v=>{u8(v);u8(v>>8)},u32=v=>{v=v>>>0;u16(v&65535);u16(v>>>16)};
  const defs={};const def=(loc,g,f)=>{u8(0x40|loc);u8(0);u8(0);u16(g);u8(f.length);f.forEach(([n,z,b])=>{u8(n);u8(z);u8(b)});defs[loc]=f};
  const dat=(loc,v)=>{u8(loc);defs[loc].forEach(([n,z],i)=>{const x=v[i];z===1?u8(x):z===2?u16(x):u32(x)})};
  const T0=631065600,st=Math.floor(L.start/1000),ts=t=>st+Math.round(t)-T0,tz=-new Date(L.start).getTimezoneOffset()*60;
  const rec=L.rec,end=rec.length?rec[rec.length-1][0]:0,ms=end*1000;
  def(0,0,[[0,1,0],[1,2,0x84],[2,2,0x84],[3,4,0x8c],[4,4,0x86]]);dat(0,[4,255,1,(st%2000000000)+1,ts(0)]);
  def(1,21,[[253,4,0x86],[0,1,0],[1,1,0]]);dat(1,[ts(0),0,0]);
  def(2,20,[[253,4,0x86],[3,1,2],[4,1,2],[5,4,0x86],[2,2,0x84],[6,2,0x84],[7,2,0x84]]);
  for(const r of rec)dat(2,[ts(r[0]),r[1]>0?Math.min(254,r[1]):255,Math.min(254,r[2]),Math.round(r[4]*100),Math.max(0,Math.round((r[5]+500)*5)),Math.round(r[6]*1000),Math.min(65534,r[3])]);
  dat(1,[ts(end),0,4]);
  const hr8=x=>x>0?Math.min(254,x):255;
  def(3,19,[[253,4,0x86],[2,4,0x86],[7,4,0x86],[8,4,0x86],[9,4,0x86],[0,1,0],[1,1,0],[15,1,2],[16,1,2],[19,2,0x84],[21,2,0x84],[25,1,0],[254,2,0x84]]);
  dat(3,[ts(end),ts(0),ms,ms,Math.round(L.dist*100),9,1,hr8(L.avgHr),hr8(L.maxHr),L.avgP,Math.round(L.gain),2,0]);
  def(4,18,[[253,4,0x86],[2,4,0x86],[7,4,0x86],[8,4,0x86],[9,4,0x86],[0,1,0],[1,1,0],[5,1,0],[6,1,0],[16,1,2],[17,1,2],[18,1,2],[20,2,0x84],[22,2,0x84],[25,2,0x84],[26,2,0x84],[254,2,0x84]]);
  dat(4,[ts(end),ts(0),ms,ms,Math.round(L.dist*100),8,1,2,6,hr8(L.avgHr),hr8(L.maxHr),Math.min(254,L.avgCad),L.avgP,Math.round(L.gain),0,1,0]);
  def(5,34,[[253,4,0x86],[0,4,0x86],[1,2,0x84],[2,1,0],[3,1,0],[4,1,0],[5,4,0x86]]);dat(5,[ts(end),ms,1,0,26,1,ts(end)+tz]);
  const T=[0,0xCC01,0xD801,0x1400,0xF001,0x3C00,0x2800,0xE401,0xA001,0x6C00,0x7800,0xB401,0x5000,0x9C01,0x8801,0x4400];
  const crc=(a,c=0)=>{for(const b of a){let t=T[c&15];c=(c>>4)&0xFFF;c=c^t^T[b&15];t=T[c&15];c=(c>>4)&0xFFF;c=c^t^T[(b>>4)&15]}return c};
  const h=[14,0x20,0x54,0x08,0,0,0,0,46,70,73,84];const n=out.length;h[4]=n&255;h[5]=(n>>8)&255;h[6]=(n>>16)&255;h[7]=(n>>>24)&255;
  const hc=crc(h);const all=[...h,hc&255,hc>>8,...out];const fc=crc(all);all.push(fc&255,fc>>8);
  return new Uint8Array(all);
}
async function downloadFIT(){
  if(!LAST||!LAST.rec.length){toast('Det finns ingen data att spara från passet.');return}
  const fn=`spinning-${LAST.route}-${new Date(LAST.start).toISOString().slice(0,16).replace(/[:T]/g,'-')}.fit`;
  const blob=new Blob([fitBytes(LAST)],{type:'application/octet-stream'});
  await shareFile(blob,fn,'Filen sparas. Ladda upp den på connect.garmin.com (Importera data) eller strava.com/upload.');
}
// true = delad eller nedladdad, false = avbruten av användaren
async function shareFile(blob,fn,msg){
  try{const f=new File([blob],fn,{type:blob.type});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:fn});return true}}catch(e){if(e.name==='AbortError')return false}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},4000);
  toast(msg);return true;
}

/* ---------- challenge links ---------- */
const APPURL=location.hostname.endsWith('github.io')?location.origin+location.pathname:'https://hthansen.github.io/Spinning-app/';
const b64e=t=>btoa(unescape(encodeURIComponent(t))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=t=>decodeURIComponent(escape(atob(t.replace(/-/g,'+').replace(/_/g,'/'))));
function chalLink(){const L=LAST;if(!L||!L.trace)return null;const tr=[];let prev=0;for(let i=0;i<L.trace.length;i+=2){const v=Math.round(L.trace[i]);tr.push(v-prev);prev=v}
  return APPURL+'#utmaning='+b64e(JSON.stringify({r:L.route,...(L.cut?{l:L.cut}:{}),n:S.name||I18N.t('En vän'),t:Math.round(L.time),s:10,d:tr}))}
let CHAL=null;
try{const m=location.hash.match(/utmaning=([\w-]+)/);if(m){const o=JSON.parse(b64d(m[1]));let a=0;o.tr=o.d.map(x=>a+=x);o.l=Math.max(0,Math.min(60000,Math.round((+o.l||0)/500)*500));if(o.r&&o.t&&o.tr.length)CHAL=o;S.mode='race';S.rkind='tt';S.rroute=o.r;S.bike=bikeOf(o.r)}}catch(e){}
async function shareChallenge(){const url=chalLink();if(!url)return;const L=LAST;const text=I18N.t(`Slå min tid på ${L.name}: ${fmt(L.time)}`);
  try{if(navigator.share){await navigator.share({title:I18N.t('Spinning-utmaning'),text,url});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+' '+url);toast('Länken är kopierad. Skicka den till en vän.')}catch(e){}
  const box=$('chalLink');if(box){box.classList.remove('hide');box.value=url;box.select()}}

/* ---------- big numbers ---------- */
function bigHud(target,tlabel,tcol){const el=$('bign');const host=innerWidth<=600?document.body:$('view');if(el.parentNode!==host)host.appendChild(el);$('view').classList.toggle('bigon',!!S.bign);if(!S.bign){el.classList.add('hide');return}el.classList.remove('hide');
  const D=Math.min(R.me.dist,R.d.total),gr=gradeAt(R.d,D)*100,P=R.p3&&R.p3.length?R.p3.reduce((a,b)=>a+b,0)/R.p3.length:R.P||0;
  const tiles=[['Watt',Math.round(P),'W',P>S.pftp*1.05?'#ff3d5a':P>S.pftp*.9?'#ffb020':''],['Puls',Math.round(R.hr),'bpm',ZHEX[zoneOf(R.hr/S.pmax*100)]],['Kadens',Math.round(R.cad),'rpm',''],
    ['Lutning',nf(gr),'%',gr>10?'#ff3d5a':gr>8?'#ff7a2b':gr>6?'#ffb020':''],[$('clockL').textContent,$('clock').textContent,'',''],[tlabel||'Mål',target||'–','',tcol||'#ff6a2b']];
  el.innerHTML=tiles.map(([l,v,u,c])=>{const n=String(v).length+(u?1:0);return `<div><span>${esc(l)}</span><b style="${c?'color:'+c+';':''}${n>4?`--k:${(4.4/n).toFixed(2)}`:''}">${v}<small>${u}</small></b></div>`}).join('')}

async function enterRide(id,kind,course,solo){
  audioInit();
  $('setup').classList.add('hide');$('summary').classList.add('hide');$('ride').classList.remove('hide');$('loading').classList.remove('hide');$('loading').textContent='Laddar terräng …';
  $('side').innerHTML=sideHTML(kind,solo);$('ride').classList.remove('race');['gapline','draft','boardO'].forEach(k=>$(k).classList.add('hide'));$('bign').classList.add('hide');
  $('easier').onclick=()=>adjust(-1);$('harder').onclick=()=>adjust(1);
  try{await navigator.wakeLock?.request('screen')}catch(e){}
  const d=course||routeData[id];const A=await loadWorld(id);
  let gfx=GFX.wants(id,S);if(gfx)try{$('loading').textContent=d.velo?'Tänder lamporna …':'Laddar människor och träd …';await(d.velo?GFX.loadFolk():GFX.load(ROUTES.find(r=>r.id===id)?.surf==='city'));if(id==='kobenhavn')await KBH.load()}catch(e){gfx=false} // går det inte att hämta modellerna används den gamla grafiken
  await new Promise(r=>setTimeout(r,30));
  buildWorld(id,d,A,gfx);$('ride').classList.toggle('velo',!!W.velo);
  camPos=null;$('lightb').classList.toggle('hide',!gfx||!!d.velo);lightBtn();$('sight').classList.remove('on');$('view').classList.remove('sighting');$('sightW').classList.toggle('hide',!W.sight);droneMode();
  return d;
}
function adjust(dir){if(!R)return;
  if(useGear())R.gear=Math.max(1,Math.min(12,R.gear+dir));
  else if(hrMode()&&!fresh('power')){S.hrk=Math.max(-40,Math.min(40,(S.hrk||0)+dir*5));save();toast(`Watt från puls: ${S.hrk>=0?'+':''}${S.hrk} % (sparas till nästa pass)`)}
  else R.effort=Math.max(-.5,Math.min(.8,R.effort+dir*.06))}
const useGear=()=>S.src==='ble'&&!fresh('power')&&!hrMode();
function autoPause(rdt){
  if(S.src==='demo'||R.done)return;
  if(hrMode()&&!fresh('cad')){if(!sensor.hrT)return;const on=fresh('hr');
    if(R.auto){if(on){R.auto=false;R.paused=false;$('pause').textContent='II';toast('Pulsen är tillbaka, kör igen!')}return}
    if(R.paused)return;
    if(!on){R.stopT=(R.stopT||0)+rdt;if(R.stopT>2){R.auto=true;R.paused=true;R.stopT=0;$('pause').textContent='▶';$('tip').textContent='Pausat · appen tappade pulsen'}}else R.stopT=0;return}
  if(!sensor.cadT&&!sensor.powerT)return;
  const cad=fresh('cad')?sensor.cad:0,pw=fresh('power')?sensor.power:0;
  if(R.auto){if(cad>20||pw>20){R.auto=false;R.paused=false;$('pause').textContent='II';toast('Kör igen!')}return}
  if(R.paused)return;
  if(cad<10&&pw<=5){R.stopT=(R.stopT||0)+rdt;if(R.stopT>3){R.auto=true;R.paused=true;R.stopT=0;$('pause').textContent='▶';$('tip').textContent='Autopaus · trampa för att fortsätta'}}else R.stopT=0;
}
function playerInputs(dt,targetP,targetHr,targetCad){
  // returns {P,hr,cad,src}
  const me=R.me;
  if(S.src==='demo'){
    let P=targetP*(1+R.effort);if(R.ramp)P=Math.min(P,S.pftp*1.33);me.Ps=(me.Ps??P)+(P-(me.Ps??P))*Math.min(1,dt*2);
    const hrT=targetHr*(1+R.effort*.35);R.hr+=(hrT-R.hr)*Math.min(1,dt/22);
    const cT=targetCad+R.effort*25;R.cad+=(cT+Math.sin(R.t*.7)*2-R.cad)*Math.min(1,dt*.8);
    return{P:me.Ps,src:'demo'};
  }
  if(fresh('hr'))R.hr=sensor.hr;
  if(hrMode()&&!fresh('power')){
    // ingen kadens: anta att du trampar så länge pulsen kommer in
    R.cad=fresh('cad')?sensor.cad:fresh('hr')?R.cad+(targetCad-R.cad)*Math.min(1,dt*.8):R.cad*.9;
    const P=hrEst(dt);return{P:fresh('hr')||fresh('cad')?P:0,src:'från puls ✎'}}
  R.cad=fresh('cad')?sensor.cad:R.cad*.9;
  if(fresh('power'))return{P:sensor.power,src:'live'};
  if(fresh('cad'))return{P:S.pftp*.7*Math.pow(R.cad/90,2)*(.55+R.gear*.075),src:'från kadens'};
  return{P:hrPower(R.hr,90),src:'från puls'};
}
// Stadsrutterna: gatans namn och sevärdheter visas när man kommer fram till dem
function sights(){
  const c=W.sight,el=$('sight'),d=R.d;if(!el)return;
  const i=Math.round(Math.min(R.me.dist,d.total)/10),m=(d.idx?d.idx[Math.min(i,d.idx.length-1)]:i)*10;
  if(R.sAt===m)return;const p=R.sAt;R.sAt=m;
  let st='';for(const[a,n]of c.sn)if(a<=m)st=n;R.sSt=st;
  if(p!=null&&m>p&&m-p<200&&R.speed<=10){const l=c.lm.filter(x=>x[0]>p&&x[0]<=m).pop();if(l&&!(c.once&&c.once.has(l[0]))){if(c.once)c.once.add(l[0]); // korta varv: korten bara första varvet
    $('sightN').textContent=l[1];$('sightT').textContent=l[2];el.classList.add('on');$('view').classList.add('sighting');R.sOff=performance.now()+7000;if(l.length>5)R.gl={x:l[4],y:l[5],t:0}}}
  if(R.sOff&&performance.now()>R.sOff){R.sOff=0;el.classList.remove('on');$('view').classList.remove('sighting')}
}
/* ---------- fortsätt efter omladdning ----------
   Passet sparas var femte sekund i spin-live. Laddas sidan om, eller stängs av telefonen, går det att köra vidare inom sex timmar. */
const LIVEV=1,LIVESET=['goal','dur','x4','src','rkind','rroute','rdur','diff','vev','vlen','vip','vturn','vml'];
let LIVE=null,liveT=0;
const liveRide=()=>{const s=LS.get('spin-live',null);return s&&s.v===LIVEV&&s.R&&ROUTES.some(r=>r.id===s.R.id)&&Date.now()-s.at<6*36e5?s:null};
function saveLive(){if(!R||R.done||R.t<10)return;
  LS.set('spin-live',{v:LIVEV,at:Date.now(),set:Object.fromEntries(LIVESET.map(k=>[k,S[k]])),cut:R.d.cut||0,tour:R.kind==='race'&&!R.velo?TOUR:null,velo:R.velo?VELO.live():null,chal:R.ghost&&R.ghost.chal?CHAL:null,R:RESUME.pack(R)})}
function leaving(){if(!R||R.done)return;saveLive();if(R.rec.length>60)LS.set('spin-draft',sessionEntry(1))}
addEventListener('pagehide',leaving);document.addEventListener('visibilitychange',()=>{if(document.hidden)leaving()});
function renderResume(){const el=$('resume');el.classList.toggle('hide',!LIVE);if(!LIVE)return;
  const o=LIVE.R,q=o.rec[o.rec.length-1],ble=LIVE.set.src!=='demo',on=!ble||sensor.devs.length>0;
  const n=o.ev?o.ev.n:o.kind==='train'?gName(o.s.goal):LIVE.tour.rt.stages.length>1?`${LIVE.tour.rt.name}, etapp ${LIVE.tour.stage+1}`:LIVE.tour.tt?'Tempolopp':'Endagslopp';
  $('resumeC').innerHTML=`<h2>Fortsätt passet?</h2><p>Sidan laddades om mitt i passet. Allt finns kvar.</p><p><b>${esc(n)}</b> · ${esc(rName(o.id))}</p>
   <div class="sgrid" style="grid-template-columns:1fr 1fr"><div><span>Tid</span><b>${fmt(o.s.t)}</b></div><div><span>Distans</span><b>${nf((q?q[4]:0)/1000)} km</b></div></div>
   ${ble?`<p>${on?`Ansluten: <b>${esc(sensor.devs.join(' · '))}</b>`:'Bluetooth släpper när sidan laddas om, så anslut pulsband eller cykel igen först.'}</p>`:''}
   ${ble?`<div class="btns"><button id="resCon"${on?'':' class="pri"'}>${on?'Anslut en till':'Anslut enhet'}</button><button id="resAll">Visa alla enheter</button></div>`:''}
   <div class="btns"><button id="resGo"${on?' class="pri"':' disabled'}>Fortsätt passet</button><button id="resEnd">Avsluta och spara</button></div>`}
async function resumeRide(){const s=LIVE,id=s.R.id;LIVE=null;renderResume();Object.assign(S,s.set);
  try{
    if(!routeData[id])routeData[id]=await (await fetch(`data/${id}-route.json`)).json();
    if(s.velo)await VELO.resume(s);
    else if(s.R.kind==='train')await startTraining(id,s);
    else{TOUR=s.tour;if(s.chal)CHAL=s.chal;await runStage(TOUR.stage,!!TOUR.tt,s)}
  }catch(e){console.error(e);R=null;$('ride').classList.add('hide');$('setup').classList.remove('hide');LIVE=s;renderSetup();toast('Passet gick inte att ladda. Försök igen, eller avsluta och spara.')}}
// Anropas när passet är uppbyggt på nytt, precis innan det rullar igång
function restoreLive(s){RESUME.unpack(R,s.R);R.speed=1;R.paused=R.auto=S.src!=='demo';camPos=null;liveT=performance.now();
  if(R.auto){$('pause').textContent='▶';$('tip').textContent='Trampa för att fortsätta'}toast('Du fortsätter från '+fmt(R.t))}
function startLoop(){placeCamera.p=null;zoomUI();last=performance.now();requestAnimationFrame(loop)}
function loop(now){
  if(!R)return;
  const rdt=Math.min(.1,(now-last)/1000);last=now;
  let simDt=0;autoPause(rdt);
  if(!R.paused&&!R.done){let left=rdt*R.speed;while(left>0&&!R.done){const h=Math.min(.1,left);R.step(h);left-=h;simDt+=h}}
  if(!R)return;
  if(now-liveT>5000){liveT=now;if(!R.paused)saveLive()}
  const dt=Math.min(.5,Math.max(rdt,simDt*.5));
  updateRiders3d(now,rdt);
  placeCamera(dt);drawFx(rdt);mudSpray(rdt);
  if(W.city||W.sight)CITY.tick(camera.position);if(W.sight)sights()
  if(R.video)syncVideo(now);
  if(!R.video||!R.video.show){if(W.gfx)GFX.frame(camera,R.me,rdt,R.paused);if(inDrone())DRONE.render(renderer,scene,camera,R);else renderer.render(scene,camera)}
  R.hud(now);
  if(R.done&&!R.finished){R.finished=true;crowdOff();R.onDone();return}
  requestAnimationFrame(loop);
}
// tempocykel: armbågarna på plattorna så fort det rullar, händerna på basstyret i brant backe och i skarpa kurvor
const aeroOf=r=>clamp((r.v-4.5)/1.5,0,1)*(1-clamp((Math.abs(r.lean||0)-.2)/.1,0,1));
function updateRiders3d(now,rdt){
  if(W.velo)return VELO.riders(rdt);
  const d=R.d;if(R.kind==='race')for(const g of W.timed||[]){const x=g.userData.at-R.me.dist;g.visible=x<1600&&x>-120}
  // namnskylt bara på de tre närmaste, annars täcker de varandra
  const near=new Set(R.all.filter(r=>!r.me&&!r.done&&r.dist>R.me.dist-3).sort((a,b)=>a.dist-b.dist).slice(0,3));
  const L=lineOf(d);
  for(const r of R.all){const v=r.v3d;if(!v)continue;
    // byter sida i en mjuk båge, inte i ett ryck
    r.lane=r.lane??0;r.laneS=r.laneS??r.lane;const la=5.8*(r.lane-r.laneS)-4.8*(r.laneV||0);r.laneV=(r.laneV||0)+la*rdt;r.laneS+=r.laneV*rdt;
    const f=LINE.at(L,r.dist,r.laneS);r.offS=f.off;
    v.g.position.set(f.x,lerpArr(W.rh,f.u)+.05,-f.y);
    v.yaw=Math.atan2(f.tx,-f.ty)+Math.atan(r.laneV/Math.max(r.v,4));
    const g=gradeAt(d,r.dist);v.g.rotation.set(0,v.yaw,0);r.pitch=(r.pitch??g)+(g-(r.pitch??g))*Math.min(1,rdt*3);
    v.bodyG.rotation.x=-Math.atan(r.pitch);
    // ur sadeln när det är brant eller när han tar i, vaggar i takt med tramporna och lutar i kurvorna
    const W0=r.me?R.P/S.pftp:(r.P||0)/(r.ftp||1),want=!r.ghost&&r.v>.5&&(W0>1.18||g>.085&&W0>.8&&Math.sin(R.t/11+(r.ph||0))>.2)?1:0;
    r.st=(r.st||0)+(want-(r.st||0))*Math.min(1,rdt*2.5);r.dr=(r.dr||0)+((v.tt?aeroOf(r):clamp((r.v-9)/4,0,1))*(1-r.st)-(r.dr||0))*Math.min(1,rdt*2);
    // lutar så mycket som farten och svängen kräver, börjar strax före svängen och tittar in i den
    const n1=LINE.at(L,r.dist+r.v*.25),n2=LINE.at(L,r.dist+5+r.v*.6);
    r.lean=(r.lean||0)+(clamp(-Math.atan((r.v*r.v*n1.k+la*.5)/9.81),-.6,.6)-(r.lean||0))*Math.min(1,rdt*5);
    v.turn=(v.turn||0)+(clamp(Math.atan2(f.tx*n2.ty-f.ty*n2.tx,f.tx*n2.tx+f.ty*n2.ty)*.7,-.6,.6)-(v.turn||0))*Math.min(1,rdt*4);
    r.coast=(r.coast??1)+((r.braking&&!r.me?0:1)-(r.coast??1))*Math.min(1,rdt*5); // de andra slutar trampa när de bromsar
    v.bodyG.rotation.z=r.lean+Math.sin(v.phase)*(.012+.085*r.st);
    const cad=(r.cad??(r.v>.5?88:0))*r.coast;v.phase+=cad/60*Math.PI*2*rdt;v.pose(v.phase,r.st,r.dr);if(v.roll)v.roll(r.v*rdt);v.g.visible=!(r.off>R.t)&&!(r.me&&S.cam===3&&!R.done)&&!(!r.me&&S.cam<2&&zoomK()<1&&camera.position.distanceTo(v.g.position)<2.6); // den som ligger precis framför kameran skulle skymma dig
    if(v.label){const dd=camera.position.distanceTo(v.g.position);v.label.visible=dd<60&&dd>(S.cam===3?3:9)&&near.has(r)}
  }
}
/* ---------- zoom ----------
   S.zoom är avståndet till cyklisten jämfört med grundläget 1, ett värde när du kör ensam, ett i lopp med andra och ett för drönaren */
const ZOOM={solo:.55,race:1,drone:1},ZMIN=.4,ZMAX=2.2;
const zoomKey=()=>S.cam===2?'drone':!R||R.kind!=='race'||R.itt||R.ev&&R.ev.id==='ip'||!R.all.some(r=>!r.me&&!r.ghost)?'solo':'race';
const zoomK=()=>clamp(+(S.zoom||{})[zoomKey()]||ZOOM[zoomKey()],ZMIN,ZMAX);
function zoomUI(){const z=zoomK(),whole=inDrone()&&DRONE.whole;$('zoomB').classList.toggle('hide',S.cam===3);$('zin').disabled=!whole&&z<=ZMIN+.001;$('zout').disabled=whole||z>=ZMAX-.001}
function setZoom(z,keep){if(!R||S.cam===3)return;if(inDrone()&&DRONE.whole){if(z<zoomK()){DRONE.toggle();zoomUI()}return}
  S.zoom={...S.zoom,[zoomKey()]:Math.round(clamp(z,ZMIN,ZMAX)*1000)/1000};if(!keep)save();zoomUI()}
const inDrone=()=>S.cam===2&&DRONE.ready; // velodromen har sin egen drönarkamera
function droneMode(){const on=inDrone();$('ride').classList.toggle('drone',on);$('wholeb').classList.toggle('hide',!on);if(on)DRONE.enter();else DRONE.leave()}
function placeCamera(dt){
  if(W.velo)return VELO.camera(dt);
  if(inDrone()){if(!camPos){camPos=new THREE.Vector3();camLook=new THREE.Vector3()}DRONE.camera(dt,R,camera,camLook);camPos.copy(camera.position);
    const p=R.me.v3d.g.position;if(W.gfx)GFX.sunAt(p.x,p.y,p.z);else{sunL.position.set(p.x-260,p.y+420,p.z+200);sunL.target.position.copy(p)}W.sky.position.copy(camera.position);return}
  const d=R.d,me=R.me,D=Math.min(me.dist,d.total);
  const Ln=lineOf(d),lane=me.laneS||0,at=(o,l=lane)=>LINE.at(Ln,D+o,l),f=at(0),h=lerpArr(W.rh,f.u);
  const la=at(25),lb=at(-20);
  let hx=la.x-lb.x,hy=la.y-lb.y;const L=Math.hypot(hx,hy)||1;hx/=L;hy/=L;
  const px=f.x,py=f.y;
  // kameran släpar efter cyklisten i fart. Inzoomad följer den med mer, annars äter släpet upp zoomen
  const zk=zoomK(),mp=R.me.v3d.g.position;if(camPos&&zk<1&&S.cam!==3&&placeCamera.p){const m=mp.clone().sub(placeCamera.p);if(m.length()<30){m.multiplyScalar(1-zk);camPos.add(m);camLook.add(m)}}placeCamera.p=mp.clone();
  let tgt,look;const g=gradeAt(d,D),me3=R.me;
  R.gCam=(R.gCam||0)+(g-(R.gCam||0))*Math.min(1,dt*1.2);const gc=R.gCam;
  if(S.cam===3){ // från sadeln
    const hd=(me3.v3d.phase||0),b=Math.sin(hd)*(.012+.05*(me3.st||0));tgt=new THREE.Vector3(px+f.tx*.25-f.ty*b,h+1.58+.1*(me3.st||0)+Math.abs(Math.cos(hd))*.012,-(py+f.ty*.25+f.tx*b));
    const a=at(16,lane*.6);look=new THREE.Vector3(a.x,lerpArr(W.rh,a.u)+1.15,-a.y)}
  else if(S.cam===0){const b=at(-8*zk),a2=at(10,0);
    const bl=Math.hypot(b.x-px,b.y-py)||1,bk=Math.max(1,3.5*Math.min(1,zk)/bl+.5);b.x=px+(b.x-px)*bk;b.y=py+(b.y-py)*bk; // i tvära svängar är vägen bakåt krokig: håll ändå avståndet
    let cy=Math.max(lerpArr(W.rh,Math.max(0,D-8*zk))+1.3+1.2*zk,h+1.3+.85*zk-clamp(gc,0,.12)*6*Math.min(1,zk)); // lägre kamera i brant backe, vägen reser sig framför dig
    // lift the camera if the hillside would hide the rider
    for(let k=1;k<6;k++){const t=k/6,x=b.x+(px-b.x)*t,y=b.y+(py-b.y)*t;const lineY=cy+(h+1.2-cy)*t;const th=terrainH(x,y)+.6;if(th>lineY)cy+=(th-lineY)/(1-t)}
    tgt=new THREE.Vector3(b.x,cy,-b.y);look=new THREE.Vector3((px+a2.x)/2,h+1.0+clamp(gc,-.1,.14)*4,-((py+a2.y)/2))}
  else{tgt=new THREE.Vector3(px+(hx*6-hy*7)*zk,h+1.2+2*zk,-(py+(hy*6+hx*7)*zk));look=new THREE.Vector3(px,h+1,-py)}
  // kasta en blick mot det kända huset när skylten kommer upp (bara i städerna, inte på upploppet)
  if(R.gl){const G=R.gl;G.t+=R.paused?0:dt;if(G.t>6.5||d.total-D<400)R.gl=null;
    else if(!CALM&&(S.cam===0||S.cam===3)){
      let a=Math.atan2(G.y-py,G.x-px)-Math.atan2(hy,hx);a=Math.atan2(Math.sin(a),Math.cos(a));
      const lim=S.cam===3?.72:.6,near=clamp((2.3-Math.abs(a))/.6,0,1); // släpp blicken när huset är bakom dig
      G.a=(G.a||0)+(clamp(a,-lim,lim)*near-(G.a||0))*Math.min(1,dt*1.8);const th=G.a*Math.sin(Math.PI*Math.min(1,G.t/6.5))**.6,cs=Math.cos(th),sn=Math.sin(th);
      const rot=(v,ox,oy)=>{const X=v.x-ox,Y=-v.z-oy;v.x=ox+X*cs-Y*sn;v.z=-(oy+X*sn+Y*cs)};
      if(S.cam===0){rot(tgt,px,py);rot(look,px,py);look.y+=Math.abs(th)*1.1}else{rot(look,tgt.x,-tgt.z);look.y+=Math.abs(th)*2}}}
  if(!camPos||camPos.distanceTo(tgt)>90){camPos=tgt.clone();camLook=look.clone()}
  if(S.cam===3){camPos.copy(tgt);camLook.lerp(look,1-Math.exp(-dt*9))}else{camPos.lerp(tgt,1-Math.exp(-dt*4));camLook.lerp(look,1-Math.exp(-dt*5))}
  const gh=terrainH(camPos.x,-camPos.z);if(S.cam!==3&&camPos.y<gh+1.4)camPos.y=gh+1.4;
  camera.position.copy(camPos);
  if(!CALM&&!R.paused){ // vägen känns: små vibrationer i fart och vaggning när du tar i
    const t=performance.now()/1000,rough=(SURFK==='trail'?3:SURFK==='gravel'?2.2:1)*clamp((me.v-3)/12,0,1)*.012;
    camera.position.y+=(Math.sin(t*31)+Math.sin(t*47.3)*.6)*rough;camera.position.x+=Math.sin(t*37.7)*rough*.6}
  camera.lookAt(camLook);
  if(!CALM)camera.rotateZ((me.lean||0)*(S.cam===3?.4:.15)+Math.sin(me.v3d.phase||0)*.011*(me.st||0));
  // bredare synfält i hög fart
  const fov=(S.cam===3?68:58)+(CALM?0:clamp((me.v-4)/12,0,1)*17),nf2=camera.fov+(fov-camera.fov)*Math.min(1,dt*1.5);if(Math.abs(nf2-camera.fov)>.02){camera.fov=nf2;camera.updateProjectionMatrix()}
  if(W.gfx)GFX.sunAt(px,h,-py);else{sunL.position.set(camPos.x-260,camPos.y+420,camPos.z+200);sunL.target.position.set(px,h,-py)}
  W.sky.position.copy(camera.position);
}
/* ---------- fartkänsla: fartstreck ---------- */
const FX=[];
function drawFx(dt){
  if(inDrone()&&!(R.video&&R.video.show))return DRONE.draw($('fx'),camera,R);
  const cv=$('fx'),w=cv.clientWidth,h=cv.clientHeight,v=R.me.v,k=CALM||S.cam===2||R.paused||R.video&&R.video.show?0:clamp((v-6.5)/8,0,1)*(1-.45*(R.me.sv||0)/.3);
  if(k<=0){if(!cv.idle){cv.getContext('2d').clearRect(0,0,cv.width,cv.height);cv.idle=1;FX.length=0}return}
  cv.idle=0;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h}
  const c=cv.getContext('2d');c.clearRect(0,0,w,h);while(FX.length<26)FX.push({a:Math.random()*6.283,r:.45+Math.random()*.6,s:.6+Math.random()*.8});
  const R1=Math.hypot(w,h)/2;c.lineCap='round';
  for(const p of FX){p.r+=dt*p.s*(.5+v/9);if(p.r>1.1){p.r=.5+Math.random()*.15;p.a=Math.random()*6.283;p.s=.6+Math.random()*.8}
    const x=Math.cos(p.a),y=Math.sin(p.a),r0=p.r*R1,r1=(p.r+.05+.07*k)*R1;c.strokeStyle=`rgba(255,255,255,${(.34*k*clamp((p.r-.5)*3,0,1)).toFixed(3)})`;c.lineWidth=1.4;
    c.beginPath();c.moveTo(w/2+x*r0,h*.46+y*r0);c.lineTo(w/2+x*r1,h*.46+y*r1);c.stroke()}
}
function dropSound(){if(!AC||!S.sound)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type='triangle';o.frequency.setValueAtTime(520,t);o.frequency.exponentialRampToValueAtTime(260,t+.35);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.4);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.42)}
// Kommande kilometer: tio staplar om 100 m, höjden visar hur vägen stiger
function aheadSVG(D){const d=R.d,n=10,e=[];for(let i=0;i<=n;i++)e.push(lerpArr(d.ele,Math.min(d.total,D+i*100)));
  const lo=Math.min(...e),rg=Math.max(35,Math.max(...e)-lo),Y=x=>33-(x-lo)/rg*28;let h='';
  for(let i=0;i<n;i++){if(D+i*100>=d.total)break;const L=Math.min(100,d.total-D-i*100),g=L>20?(e[i+1]-e[i])/L*100:0,x=i*15;h+=`<path d="M${x},36V${Y(e[i]).toFixed(1)}L${x+14.2},${Y(e[i+1]).toFixed(1)}V36Z" fill="${gradeCol(g)}"/>`}
  return`<svg viewBox="0 0 150 36" aria-hidden="true">${h}</svg>`}
const gradeCol=g=>g>10?'#ff3d5a':g>8?'#ff7a2b':g>6?'#ffb020':g>3?'#dbe36a':'#3ed48a';

function drawProfile(){
  if(W.velo)return VELO.profile($('profile'));
  const svg=$('profile'),w=svg.clientWidth||600,h=svg.clientHeight||80,d=R.d;
  const lo=Math.min(...d.ele),hi=Math.max(...d.ele);
  const X=k=>k/(d.ele.length-1)*w,Y=e=>h-14-(e-lo)/Math.max(40,hi-lo)*(h-24);
  let bars='';const step=Math.max(25,Math.floor(d.ele.length/90));
  for(let k=0;k<d.ele.length-step;k+=step){const gg=(d.ele[k+step]-d.ele[k])/(step*10);const c=gg>.1?'#ff3d5a':gg>.08?'#ff7a2b':gg>.06?'#ffb020':gg>.03?'#dbe36a':'#3ed48a';
    bars+=`<path d="M${X(k)},${h-12}L${X(k)},${Y(d.ele[k])}L${X(k+step)},${Y(d.ele[k+step])}L${X(k+step)},${h-12}Z" fill="${c}" opacity=".85"/>`}
  const kms=[];for(let km=0;km*1000<=d.total;km+=Math.max(1,Math.round(d.total/1000/7)))kms.push(`<text x="${X(km*100)}" y="${h-1}" font-size="11" fill="#a7b3ad" text-anchor="middle">${km}</text>`);
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  svg.innerHTML=bars+kms.join('')+`<text x="4" y="12" font-size="12" fill="#a7b3ad">${Math.round(lo)} m</text><text x="${w-4}" y="12" font-size="12" fill="#a7b3ad" text-anchor="end">${Math.round(hi)} m</text><g id="pdots"></g><g id="pm"><line y1="0" y2="${h-12}" stroke="#fff" stroke-width="2"/><circle r="5" fill="#ff6a2b" stroke="#fff" stroke-width="2"/></g>`;
  if(R.marks)R.marks.forEach(m=>{const x=X(m.at/10);svg.insertAdjacentHTML('beforeend',`<line x1="${x}" x2="${x}" y1="14" y2="${h-12}" stroke="${m.k==='g'?'#1fa34a':'#ff3d5a'}" stroke-width="2.5"/>`)});
  R.px={X,Y};
}
function drawProfileMarker(){if(W.velo)return VELO.marker();const g=document.getElementById('pm');if(!g||!R.px)return;const D=Math.min(R.me.dist,R.d.total);g.setAttribute('transform',`translate(${R.px.X(D/10)},0)`);g.querySelector('circle').setAttribute('cy',R.px.Y(lerpArr(R.d.ele,D)));
  if(R.ai){$('pdots').innerHTML=R.ai.map(r=>{const D2=Math.min(r.dist,R.d.total);return `<circle cx="${R.px.X(D2/10)}" cy="${R.px.Y(lerpArr(R.d.ele,D2))}" r="3.5" fill="${r.team[0]}" stroke="#fff" stroke-width="1"/>`}).join('')}}
new ResizeObserver(()=>{if(R)drawProfile()}).observe($('profile'));
function commonHud(P,src){
  const D=Math.min(R.me.dist,R.d.total);
  $('hr').innerHTML=`${Math.round(R.hr)}<small>bpm</small>`;$('hr').style.color=ZHEX[zoneOf(R.hr/S.pmax*100)];
  $('hrSrc').textContent=S.src==='demo'?'demo':(fresh('hr')?'live':'saknas');
  const noCad=S.src!=='demo'&&!fresh('cad')&&hrMode();
  $('cad').innerHTML=noCad?'–<small>rpm</small>':`${Math.round(R.cad)}<small>rpm</small>`;
  $('cadSrc').textContent=S.src==='demo'?'demo':(fresh('cad')?'live':noCad?'pulsläge':'saknas');
  $('sGrade').textContent=nf(gradeAt(R.d,D)*100)+' %';$('sSpd').textContent=nf(R.me.v*3.6)+' km/h';
  $('sEle').textContent=Math.round(lerpArr(R.d.ele,D))+' m';
  $('gearL').textContent=useGear()?`Motstånd ${R.gear}`:(S.src==='demo'?'Demo:':hrMode()&&!fresh('power')?`Watt från puls ${(S.hrk||0)>=0?'+':''}${S.hrk||0} %`:'Ansträngning');
  const gr=gradeAt(R.d,D)*100;
  $('gradeB').innerHTML=`<b style="color:${gradeCol(gr)}">${nf(gr)} %</b>${aheadSVG(D)}<span${W.sight&&R.sSt?' class="st"':''}>${W.sight&&R.sSt?esc(R.sSt):'Nästa kilometer'}</span>`;
  drawProfileMarker();if(W.velo)VELO.tiles();
}
let alertT=0;function bigAlert(t){speak(t);const a=$('alert');a.textContent=t;a.classList.add('on');clearTimeout(alertT);alertT=setTimeout(()=>a.classList.remove('on'),3500)}

/* ---------- controls ---------- */
const SPEEDS=[1,2,5,10,30,60];
$('spd').onclick=()=>{if(!R)return;R.speed=SPEEDS[(SPEEDS.indexOf(R.speed)+1)%SPEEDS.length];$('spd').textContent=R.speed+'×';$('spd').style.background=R.speed>1?'var(--acc)':'';$('spd').style.color=R.speed>1?'#140a05':''};
$('skip').onclick=()=>{if(R&&R.skip&&!R.skip())R.fast=true};
$('pause').onclick=()=>{if(!R)return;R.auto=false;R.paused=!R.paused;$('pause').textContent=R.paused?'▶':'II';if(R.paused)$('tip').textContent='Pausat'};
$('stop').onclick=()=>{if(R){R.done=true;R.aborted=true;if(R.paused){R.paused=false}}};
const applyCompact=()=>{$('view').classList.toggle('compact',!!S.compact);$('ride').classList.toggle('compact',!!S.compact);if(R&&R.px)drawProfile()};
document.querySelector('.iv').onclick=document.querySelector('.clock').onclick=()=>{S.compact=!S.compact;save();applyCompact()};applyCompact();
$('gapline').onclick=()=>$('boardO').classList.toggle('hide');$('boardO').onclick=()=>$('boardO').classList.add('hide');
$('snd').onclick=()=>{S.sound=!S.sound;save();$('snd').textContent=S.sound?'🔊':'🔇';if(S.sound)audioInit();else{try{speechSynthesis.cancel()}catch(e){}crowdOff()}};$('snd').textContent=S.sound?'🔊':'🔇';
$('bigb').onclick=()=>{S.bign=!S.bign;save();$('bigb').setAttribute('aria-pressed',S.bign);if(!S.bign)$('bign').classList.add('hide')};$('bigb').setAttribute('aria-pressed',!!S.bign);
$('bign').onclick=()=>$('bigb').click();
$('camb').onclick=()=>{S.cam=(S.cam+1)%CAMS.length;save();$('camb').textContent=CAMS[S.cam];camPos=null;droneMode();zoomUI()};
$('zin').onclick=()=>setZoom(zoomK()/1.25);$('zout').onclick=()=>setZoom(zoomK()*1.25);
{ // nyp med två fingrar på banan, eller rulla med mushjulet
  const el=$('view');let p0=0,z0=1;const gap=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);
  el.addEventListener('touchstart',e=>{if(e.touches.length===2){p0=gap(e);z0=zoomK();e.preventDefault()}},{passive:false});
  el.addEventListener('touchmove',e=>{if(e.touches.length!==2||!p0)return;if(e.cancelable)e.preventDefault();setZoom(z0*p0/Math.max(20,gap(e)),true)},{passive:false});
  for(const k of['touchend','touchcancel'])el.addEventListener(k,()=>{if(p0){p0=0;save()}});
  for(const k of['gesturestart','gesturechange'])el.addEventListener(k,e=>e.preventDefault()); // Safari och Bluefy zoomar annars hela sidan
  el.addEventListener('wheel',e=>{if(!R||e.target.closest('.boardO'))return;e.preventDefault();setZoom(zoomK()*Math.exp(clamp(e.deltaY,-60,60)*.003))},{passive:false})}
$('wholeb').onclick=()=>{DRONE.toggle();zoomUI()};
$('cam').onclick=()=>{if(!R||!R.video)return;const V=R.video;V.show=!V.show;$('cam').textContent=V.show?'3D':'Film';$('vid').classList.toggle('hide',!V.show);$('mini').classList.toggle('hide',!V.show);if(!V.show)$('vid').pause()};
document.addEventListener('keydown',e=>{if(!R)return;if(e.key==='ArrowUp')adjust(1);if(e.key==='ArrowDown')adjust(-1);if(e.key===' '){e.preventDefault();$('pause').click()}if(e.key==='f')$('spd').click();if(e.key==='n')$('skip').click();if(e.key==='c')$('camb').click();if(e.key==='+')$('zin').click();if(e.key==='-')$('zout').click()});
function resetCtrls(kind){$('clockD').className='hide';$('spd').textContent='1×';$('spd').style.background='';$('spd').style.color='';$('pause').textContent='II';$('camb').textContent=CAMS[S.cam];$('skip').classList.toggle('hide',kind!=='train')}

/* ---------- video sync (training) ---------- */
function setupVideo(id){
  const v=VID[id],el=$('vid');$('cam').classList.add('hide');el.classList.add('hide');$('mini').classList.add('hide');
  if(!v)return null;
  const d=R.d,F=routeData[id],n=F.ele.length,a=new Float32Array(n);let t=0;
  for(let i=1;i<n;i++){t+=10/Math.max(1.5,steadySpeed(240,gradeAt(F,i*10),80));a[i]=t}
  const k=(v.end-v.start)/t;for(let i=0;i<n;i++)a[i]=v.start+a[i]*k;
  el.src=v.url;el.currentTime=v.start;el.classList.remove('hide');$('mini').classList.remove('hide');$('mini').style.backgroundImage=`url(data/${id}-thumb.jpg)`;
  const pts=[];for(let i=0;i<d.x.length;i+=6)pts.push(`${(d.x[i]/d.size+.5)*100},${(.5-d.y[i]/d.size)*100}`);
  $('mini').innerHTML=`<svg viewBox="0 0 100 100"><polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-width="1.6"/><circle id="mdot" r="3.2" fill="#ff6a2b" stroke="#fff" stroke-width="1.2"/></svg>`;
  $('cam').classList.remove('hide');$('cam').textContent='3D';
  return{acc:d.cut?a.slice(n-d.ele.length):a,show:true,lastSeek:0};
}
function syncVideo(now){
  const V=R.video,el=$('vid'),d=R.d,D=R.me.dist;
  const dot=document.getElementById('mdot');if(dot){dot.setAttribute('cx',(lerpArr(d.x,D)/d.size+.5)*100);dot.setAttribute('cy',(.5-lerpArr(d.y,D)/d.size)*100)}
  if(!V.show)return;
  const exp=lerpArr(V.acc,D);const moving=!R.paused&&R.me.v>.3&&!R.done;
  if(!moving){if(!el.paused)el.pause();if(Math.abs(el.currentTime-exp)>1&&now-V.lastSeek>500){el.currentTime=exp;V.lastSeek=now}return}
  let rate=(lerpArr(V.acc,D+20)-lerpArr(V.acc,D))/20*R.me.v*R.speed;const err=exp-el.currentTime;
  const stepM=rate>8||rate<.15;if(stepM||Math.abs(err)>6){if(now-V.lastSeek>400){el.currentTime=exp;V.lastSeek=now}if(stepM){if(!el.paused)el.pause();return}}
  rate=Math.max(.1,Math.min(8,rate+err*.4));if(Math.abs(el.playbackRate-rate)>.02)el.playbackRate=rate;if(el.paused)el.play().catch(()=>{});
}

/* ---------- training mode ---------- */
async function startTraining(id,sv){
  const d=await enterRide(id,'train',S.goal==='hills'?courseLen(id,sv?(sv.cut||0)/10:hillPlan(id,S.dur).L):null);
  const plan=sv?sv.R.s.plan:cutWu(buildPlan(S.goal,S.dur,id)),warm=noWu;noWu=false;
  const me={name:'Du',dist:0,v:0,m:S.pkg,me:true,lane:0};
  me.v3d=myRider();scene.add(me.v3d.g);
  R={kind:'train',id,d,plan,me,all:[me],speed:1,total:plan.reduce((a,s)=>a+s.sec,0),t:0,hr:S.prest+30,cad:0,effort:0,gear:6,paused:false,laps:0,start:Date.now(),rec:[],p3:[],goal:S.goal,lvl:x4Lvl(S.x4),sk:[],
    log:{hr:[],zone:[0,0,0,0,0],inZone:0,gain:0,lastEle:d.ele[0],maxHr:0}};
  if(S.goal==='field')FTEST.course(R);
  {const b=MATE.create(R,sv&&sv.R.all[1]);if(b){R.buddy=b;R.all.push(b);R.ai=[b]}}
  // backintervaller: vilka bitar av banan som körs hårt (hillPlan)
  R.steep=S.goal==='hills'?hillPlan(id,S.dur).hot.slice(-d.ele.length):[];
  const steepAt=D=>!!R.steep[Math.max(0,Math.min(R.steep.length-1,Math.floor(D/10)))]&&!(D<R.hot0);
  const nextSteep=D=>{for(let i=Math.floor(D/10);i<R.steep.length;i++)if(R.steep[i]&&!(i*10<R.hot0))return Math.max(0,i*10-D);return null};
  const eff=s=>s.kind!=='hills'?s:steepAt(me.dist)?{...s,name:'Backe! Tryck på',z:[82,89],rpe:7,cad:[70,82],hot:true}:{...s,name:'Lugnt till nästa backe',z:[60,70],rpe:3,cad:[85,95]};
  R.cur=()=>{let t=R.t;for(let i=0;i<R.plan.length;i++){if(t<R.plan[i].sec)return{s:eff(R.plan[i]),i,left:R.plan[i].sec-t,el:t};t-=R.plan[i].sec}const i=R.plan.length-1;return{s:R.plan[i],i,left:0,el:R.plan[i].sec}};
  const segStart=i=>R.plan.slice(0,i).reduce((a,x)=>a+x.sec,0);
  const best60=()=>{const P=R.rec.map(r=>r[3]);let b=0,sum=0;for(let i=0;i<P.length;i++){sum+=P[i];if(i>=60)sum-=P[i-60];if(i>=59)b=Math.max(b,sum/60)}return b};
  R.endRamp=()=>{if(R.ftpRes)return;R.ftpRes=Math.round(best60()*.75);R.ramp=false;R.t=segStart(R.plan.length-1);ds('rampend',`That's it! Huge effort. Your FTP is about ${R.ftpRes} watts.`,0,3);bigAlert(`Testet är klart! FTP cirka ${R.ftpRes} watt`);cheer()};
  let lastSeg=-1;
  R.step=dt=>{
    R.t+=dt;const {s,i:si}=R.cur();
    if(si!==lastSeg){lastSeg=si;if(s.kind==='hills'){let i=Math.floor(me.dist/10);while(R.steep[i])i++;R.hot0=i*10-me.dist<100?i*10:0} // bara en stump kvar av backen när uppvärmningen är slut: vänta på nästa
    R.failT=0;FTEST.leave(R);if(s.kind==='test'){if(!R.fs||s.set){FTEST.begin(R,s);camPos=null;if(R.video)$('vid').currentTime=R.video.acc[0]}}else if(R.t>1&&R.speed<=5&&!(R.fin&&R.t-R.fin.t<2))ds('seg'+si,s.en?s.en:s.w?`Next step: ${s.w} watts. Stay with it!`:s.kind==='easy'?`${s.name==='Nedvarvning'?'Cool down. Well done, spin it out.':'Recovery. Easy now, breathe.'}`:`Next block: ${Math.round(s.sec/60)} minute${s.sec>60?'s':''} in zone ${zoneOf((s.z[0]+s.z[1])/2)+1}. Let's go!`,0,3);if(s.kind!=='test'&&R.t>1&&R.speed<=5&&!(R.fin&&R.t-R.fin.t<2))speak(s.w?`${s.w} watt`:s.wu?s.wk?'Snabba ben! Tjugo sekunder':s.name.replace('Tempo','Upp i tempo'):`${s.name}. ${s.sec===60?'En minut':Math.round(s.sec/60)+' minuter'}${s.kind==='easy'?'':', zon '+(zoneOf((s.z[0]+s.z[1])/2)+1)}`)}
    R.ramp=s.kind==='ramp'&&!R.ftpRes;
    if(R.goal==='x4'&&R.speed<=5){const c=R.cur(),nx=R.plan[si+1];
      const cue=(k,en,sv)=>{if(R.said&&R.said[k+si])return;sayOnce(k+si,sv);ds(k+si,en,0,3)};
      if(s.x4&&s.sec>=180&&c.el>=s.sec/2)cue('xh','Halfway through this one. Hold it steady.','Halva blocket klart, håll i');
      if(s.x4&&c.left<=30&&s.sec>60)cue('xe','Last thirty seconds. Stay on it!','Trettio sekunder kvar');
      if(nx&&nx.x4&&c.left<=10)cue('xr','Ten seconds. Get ready to go.','Tio sekunder, gör dig redo')}
    const tHr=S.pmax*(s.z[0]+s.z[1])/200;
    const inp=playerInputs(dt,s.w||hrPower(tHr,90),tHr,(s.cad[0]+s.cad[1])/2);R.P=inp.P;R.psrc=inp.src;me.cad=R.cad;
    if(R.ramp){const el=R.cur().el;if(el>12&&R.P<s.w*.88)R.failT+=dt;else R.failT=Math.max(0,R.failT-dt*.5);if(R.failT>12)R.endRamp()}
    if(!R.ftpRes&&s.kind==='easy'&&si===R.plan.length-1&&S.goal==='ftp')R.endRamp();
    if(s.kind==='cal'){const c=R.cur(),W=R.calWin=(R.calWin&&R.calWin.si===si)?R.calWin:Object.assign([],{si});W.push([c.el,R.hr]);while(W.length&&W[0][0]<c.el-30)W.shift();
      const hs=W.map(x=>x[1]),flat=c.el>=120&&W.length>5&&W[W.length-1][0]-W[0][0]>=25&&Math.max(...hs)-Math.min(...hs)<=4;
      if(!(R.calAsk||{})[si]&&(flat||c.left<=20)){(R.calAsk=R.calAsk||{})[si]=1;const hr=hs.reduce((a,b)=>a+b,0)/hs.length;
        hrCalOpen(hr,`${s.name.replace(': ',', ')}. Vad visar cykeln för watt?`);sayOnce('cal'+si,'Pulsen har planat ut. Läs av watten på cykeln och skriv in den');ds('cal'+si,"Heart rate is steady. Read the watts on the bike and type them in.",0,3)}}
    const g=gradeAt(d,me.dist),v0=me.v;stepRider(me,R.cad<20&&S.src!=='demo'&&!fresh('power')?0:R.P,g,dt,.32);if(!d.velo)cornerBrake(me,v0,dt);
    if(me.dist>=d.total&&d.velo){me.dist-=d.total;R.laps++}
    if(me.dist>=d.total){me.dist=0;R.hot0=0;R.laps++;camPos=null;if(R.video)$('vid').currentTime=R.video.acc[0];if(R.speed<=5)toast(ROUTES.find(r=>r.id===R.id)?.loop?'Varvet klart! Vi kör ett till.':d.cut?'Toppen! Vi kör samma bit en gång till.':'Toppen! Vi tar en runda till från dalen.')}
    if(s.kind==='test'&&!R.fin)FTEST.tick(R,si);
    MATE.step(R,dt);
    const e=lerpArr(d.ele,me.dist);if(e>R.log.lastEle)R.log.gain+=e-R.log.lastEle;R.log.lastEle=e;
    acc+=dt;if(acc>=1){acc=0;R.log.zone[zoneOf(R.hr/S.pmax*100)]++;R.log.hr.push(R.hr);R.log.maxHr=Math.max(R.log.maxHr,R.hr);const p=R.hr/S.pmax*100;if(p>=s.z[0]-1&&p<=s.z[1]+1)R.log.inZone++}
    recTick(dt,(R.d0||0)+R.laps*d.total+me.dist);R.p3.push(R.P);if(R.p3.length>15)R.p3.shift();
    if(R.t>=R.total)R.done=true;
  };
  R.skip=()=>{ // true = passet räknas ändå
    if(R.ramp){R.endRamp();camPos=null;return}const c=R.cur();if(c.s.kind==='test'){toast('Testet går inte att hoppa över. Tryck ■ för att avsluta.');return true}
    if(isWu(c.s)){R.plan.forEach((x,i)=>{if(x.wu&&i>=c.i){x.sec=i===c.i?c.el:0;$('tl').children[i].style.flex=x.sec}});R.total=R.plan.reduce((a,x)=>a+x.sec,0);return true} // redan varm: uppvärmningen kortas
    R.sk.push(R.t);let left=c.left+.05;while(left>0&&!R.done){const h=Math.min(.5,left);R.step(h);left-=h}camPos=null};
  let hudT=0;
  R.hud=now=>{if(now-hudT<200)return;hudT=now;
    const {s,i,left,el}=R.cur(),nx=R.plan[i+1];
    $('ivName').textContent=s.name;$('ivSub').textContent=`${fmt(left)} kvar${nx?' · sedan '+nx.name.toLowerCase()+' '+fmt(nx.sec):''}`;$('ivBar').style.width=(el/s.sec*100)+'%';
    $('clockL').textContent='Kvar av passet';$('clock').textContent=fmt(R.total-R.t);
    if(s.kind==='test'&&R.fs)FTEST.hud(R,i);
    commonHud();
    const hr=Math.round(R.hr),p=hr/S.pmax*100,z=zoneOf(p),tz=[zoneOf(s.z[0]+.01),zoneOf(s.z[1]-.01)];
    $('zbar').innerHTML=ZHEX.map((c,k)=>`<div class="${k===z?'on':(k>=tz[0]&&k<=tz[1]?'tg':'')}" style="background:${c}"></div>`).join('');
    const lo=Math.round(S.pmax*s.z[0]/100),hi=Math.round(S.pmax*s.z[1]/100);$('hrT').innerHTML=`Mål ${lo}–${hi}<span class="lng"> bpm · zon ${z+1}</span>`;
    const cad=Math.round(R.cad),pc=x=>(x-40)/80*100;$('cadBand').style.left=pc(s.cad[0])+'%';$('cadBand').style.width=(pc(s.cad[1])-pc(s.cad[0]))+'%';$('cadNeedle').style.left=Math.max(0,Math.min(100,pc(cad)))+'%';$('cadT').textContent=`Mål ${s.cad[0]}–${s.cad[1]} rpm`;
    $('rpe').innerHTML=RPEC.map((c,k)=>`<div class="${k+1===s.rpe?'on':''}" style="background:${c}">${k+1}</div>`).join('');$('rpeL').textContent=`RPE ${s.rpe}: ${RPET[s.rpe-1]}`;
    $('sDist').textContent=nf(((R.d0||0)+R.laps*d.total+me.dist)/1000,2)+' km';
    let tip;if(R.cad<30)tip='Trampa igång';else if(s.x4&&p<s.z[0]&&el<Math.min(90,s.sec*.6))tip='Pulsen släpar efter. Kör på känsla, RPE 8, så kommer den';else if(p<s.z[0]-2)tip=s.kind==='easy'?'Lugnt, pulsen får gärna stiga lite':'Öka trycket, pulsen ska upp '+(lo-hr)+' slag';
    else if(p>s.z[1]+2)tip='Släpp lite, du ligger över målzonen';else if(cad<s.cad[0]-3)tip='Snabbare tramptakt, sikta på '+s.cad[0]+'+ rpm';else if(cad>s.cad[1]+3)tip='Lugnare tramptakt, lägg på mer motstånd';else tip=s.kind==='easy'?'Bra, håll det lugnt':'Perfekt, håll det här';
    if(s.w){const p3=R.p3.reduce((a,b)=>a+b,0)/Math.max(1,R.p3.length);$('hrT').innerHTML=`Mål ${s.w} W<span class="lng"> · zon ${z+1}</span>`;
      tip=R.cad<30?'Trampa igång':p3<s.w*.95?`Öka till ${s.w} W (nu ${Math.round(p3)} W)`:p3>s.w*1.1?`Lite lägre, sikta på ${s.w} W`:`Bra! Håll ${s.w} W`;
      if(S.src!=='demo'&&!fresh('power'))tip='Testet behöver watt från cykeln. '+tip}
    else if(s.kind==='hills'&&!s.hot){const ns=nextSteep(me.dist);if(ns!=null&&R.cad>=30)tip=ns<250?`Brant parti om ${Math.round(ns)} m, gör dig redo!`:`Nästa branta parti om ${nf(ns/1000)} km`;if(ns!=null&&ns<250)sayOnce('st'+Math.round((me.dist+ns)/200),'Brant parti strax, gör dig redo')}
    else if(s.kind==='hills'&&s.hot&&R.cad>=30&&p>=s.z[0]-2&&p<=s.z[1]+2)tip=`Backe på ${nf(gradeAt(d,me.dist)*100)} %, håll zon 4 till toppen av partiet`;
    if(s.kind==='cal')tip=(R.calAsk||{})[i]?'Fortsätt jämnt till nästa steg':`Håll jämn ansträngning, RPE ${s.rpe}. Appen frågar när pulsen planat ut`;
    if(s.kind==='test')tip=FTEST.tip(R);
    if(s.tip&&R.cad>=30)tip=s.tip;else if(s.wu&&i&&tip==='Bra, håll det lugnt')tip='Bra, precis så';
    if(/^(Perfekt|Bra, håll)/.test(tip))tip=MATE.tip(R)||tip;MATE.hud(R);
    if(hrMode()&&!fresh('hr'))tip='Ingen puls · anslut pulsbandet eller klockan';if(!R.paused&&!R.auto)$('tip').textContent=tip;$('tip').classList.toggle('hot',!!s.hot||!!s.w&&R.cur().el>40);
    $('tln').style.left=(R.t/R.total*100)+'%';
    {const p3=R.p3.reduce((a,b)=>a+b,0)/Math.max(1,R.p3.length);$('pw').innerHTML=`${Math.round(p3)}<small>W</small>`;$('pwk').innerHTML=`${nf(p3/(S.pkg-8),1)} W/kg<span class="lng"> · FTP ${S.pftp} W</span>`;$('pSrc').textContent=R.psrc||''}
    dsTrain(s,p,cad);
    bigHud(s.w?s.w+' W':`${lo}–${hi}`,s.w?'Mål watt':'Mål puls');
  };
  R.onDone=()=>trainSummary();
  drawProfile();
  $('tl').classList.remove('hide');$('tl').innerHTML=plan.map(s=>`<div style="flex:${s.sec};background:${ZHEX[zoneOf((s.z[0]+s.z[1])/2)]};opacity:${s.kind==='easy'?.5:1}"></div>`).join('')+'<span class="now" id="tln"></span>';
  R.video=setupVideo(id);resetCtrls('train');
  if(sv){restoreLive(sv);lastSeg=R.cur().i}
  $('loading').classList.add('hide');if(!sv)ds('start',S.goal==='ftp'?"Ramp test. Every minute it gets twenty watts harder. Go until you can't. I'll be right here.":warm?"Already warm? Then let's get straight to work{H}.":["Okay, let's get to work. Warm up easy, I'll talk you through it.",dsHello()+"{H}! Nice and easy to start. The work comes later."],0,3);startLoop();
}
function trainSummary(){
  const ST=stash(R.ftpRes?'FTP '+R.ftpRes+' W':GOALS.find(g=>g.id===R.goal).name);
  // 4×4 där ett block eller en vila hoppats över räknas som avbrutet, annars går testerna inte att jämföra
  const cut=R.goal==='x4'&&R.sk.some(k=>k>=wuSec(R.plan)&&k<R.total-R.plan[R.plan.length-1].sec);
  const E=logSession(cut||R.aborted&&!R.ftpRes&&R.t<R.total-R.plan[R.plan.length-1].sec) /* att hoppa över nedvarvningen är inte att avbryta */;
  if(R.goal==='field')FTEST.done(E);
  let calBox='';if(R.goal==='hrcal'){const pts=R.calPts||[];
    if(pts.length){S.hrcal=pts.slice();hrCalApply();
      calBox=`<div class="ftpres"><span>Din puls är kalibrerad</span><b>FTP cirka ${S.pftp} W</b><small>${pts.map(([hr,w])=>`${hr} slag = ${w} W`).join(' · ')}${hrLine()?' · appen följer din egen kurva':' · gör testet igen med fler steg för en egen kurva'}. Sparat i profilen.</small></div>`}
    else calBox='<p class="note">Inga watt skrevs in, så inget sparades. Gör testet igen och skriv in vad cykeln visar i varje steg.</p>'}
  const ftpBox=calBox+(R.goal==='ftp'?(R.ftpRes?`<div class="ftpres"><span>Din nya FTP</span><b>${R.ftpRes} W</b><small>${nf(R.ftpRes/(S.pkg-8),2)} W/kg · förut ${S.pftp} W</small><button class="go" id="ftpSave" data-v="${R.ftpRes}">Spara som min FTP</button></div>`:'<p class="note">Testet avslutades innan rampen var klar, så ingen FTP räknades fram.</p>'):'');
  speak(R.ftpRes?`Bra kämpat! Din FTP är ${R.ftpRes} watt`:'Bra kört!');if(S.voice==='ds'&&S.sound)speakEn(R.ftpRes?`Great work. New FTP: ${R.ftpRes} watts.`:dsName("Session done{H}. One more in the bank. Great work today."));
  if(E&&E.goal==='x4'&&!isTest(E)){S.x4=x4Next(E);save()}
  const L=R.log,hrs=L.hr,secs=Math.max(1,hrs.length);
  $('sumbox').innerHTML=`<h2>${R.goal==='ftp'?'FTP-test klart':R.goal==='hrcal'?'Kalibrering klar':R.fin?'Fälttest klart':'Bra kört!'}</h2><div style="color:var(--mute)">${ROUTES.find(r=>r.id===R.id).name} · ${R.goal==='x4'?x4Name(R.lvl):GOALS.find(g=>g.id===R.goal).name}</div>
  <div class="sgrid"><div><span>Tid</span><b>${fmt(R.t)}</b></div><div><span>Distans</span><b>${nf(((R.d0||0)+R.laps*R.d.total+R.me.dist)/1000)} km</b></div><div><span>Höjdmeter</span><b>${Math.round(L.gain)} m</b></div>
  <div><span>Snittpuls</span><b>${ST.avgHr||'–'}</b></div><div><span>Maxpuls</span><b>${ST.maxHr||'–'}</b></div><div><span>I målzon</span><b>${Math.round(L.inZone/secs*100)} %</b></div></div>
  ${L.zone.map((s,k)=>`<div class="zrow"><span>Zon ${k+1}</span><div style="width:${Math.max(1,s/secs*100)}%;background:${ZHEX[k]}"></div><span>${fmt(s)}</span></div>`).join('')}
  ${ftpBox}${MATE.summary(R,E)}<div id="aft">${E?x4HTML(E)+FTEST.html(E):''}${afterRide(E)}</div>
  <div class="btns">${fitBtn()}<button id="again" class="pri">Till start</button></div>`;
  endRide();
}
function endRide(){try{$('vid').pause()}catch(e){}R=null;$('summary').classList.remove('hide');
  $('again').onclick=()=>{$('summary').classList.add('hide');$('ride').classList.add('hide');$('setup').classList.remove('hide');renderSetup();scrollTo(0,0)};
  const nx=$('nextStage');if(nx)nx.onclick=()=>{$('summary').classList.add('hide');runStage(TOUR.stage+1)}}

/* ---------- race mode ---------- */
let TOUR=null;
// Demotider sparas för sig, så att de aldrig blir personbästa för riktiga pass
const ttKey=(id,test)=>(test?'spin-ttdemo-':'spin-tt-')+id;
function ttLoad(id,test=S.src==='demo'){const o=LS.get(ttKey(id,test),null);return o&&Array.isArray(o.hist)?o:{best:null,hist:[]}}
function ttSave(id,o,test){LS.set(ttKey(id,test),o)}
const zeros=f=>Object.fromEntries([...f.map(r=>r.name),'Du'].map(n=>[n,0]));
function startRace(){
  if(S.rkind==='bana'){const f=getField();FIELD=null;return VELO.begin(f)}
  const rt=getRT();if(rt.stages.some(id=>!routeData[id])){toast('Banan laddas fortfarande, försök igen om en stund.');return}
  if(rt.tt){TOUR={rt,field:[],stage:0,gc:{},tt:true};runStage(0,true);return}
  const field=getField(rt.gt);FIELD=null; // nytt fält lottas till nästa lopp
  TOUR={rt,field,stage:0,gc:zeros(field),kom:zeros(field),pts:zeros(field)};
  if(rt.stages.length>1)LS.set('spin-tour',null);
  runStage(0);
}
function resumeTour(){const t=savedTour();if(!t)return;const sv=t.sv;
  TOUR={rt:t.rt,field:sv.field,stage:sv.stage,gc:sv.gc,kom:sv.kom||zeros(sv.field),pts:sv.pts||zeros(sv.field)};runStage(sv.stage)}
const topOf=(o,sign=-1)=>Object.entries(o||{}).sort((a,b)=>sign*(a[1]-b[1]));
// Vem bär vilken tröja: gul (totalen), grön (poäng), prickig (berg). Den som redan har en finare tröja lämnar över till nästa.
function jerseys(){if(!TOUR||TOUR.rt.stages.length<2||!TOUR.stage)return{};
  const y=topOf(TOUR.gc,1)[0][0],nx=(o,not)=>{const e=topOf(o).find(([n,p])=>p>0&&!not.includes(n));return e&&e[0]};
  const p=nx(TOUR.kom,[y]),g=nx(TOUR.pts,[y,p]);return{y,g,p}}
const jerOf=(J,n)=>n===J.y?'y':n===J.g?'g':n===J.p?'p':'';
const JER={y:'#ffd200',g:'#1fa34a',p:'#ffffff'};
const jDot=k=>k?`<i class="jd ${k}"></i>`:'';

/* --- fysik i klunga --- */
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const fitOf=(r,g)=>{const T=TY(r),u=clamp((g-.01)/.05,0,1);return (T.flat+(T.up-T.flat)*u)*(.965+.045*u)};
// Hur stor del av kraften du sparar bakom en annan ryttare: cirka 30 % i hög fart, 10 % när det går långsamt uppför
const draftAt=(gap,v)=>gap<.3||gap>8?0:(gap<2.8?1:1-(gap-2.8)/5.2)*(.1+.2*clamp((v-3)/6,0,1));

// Spurtpris och bergspris längs banan
function stageMarks(d,fmt){
  const M=[],T=d.total;
  if(fmt==='sprint')[.25,.5,.75].forEach(k=>M.push({at:Math.round(T*k/10)*10,k:'g',name:'Spurtpris',pts:[10,8,6,4,2]}));
  if(fmt==='flat')M.push({at:T*.5,k:'g',name:'Spurtpris',pts:[10,8,6,4,2]});
  if(fmt==='mtn')M.push({at:Math.round(T*.35/10)*10,k:'g',name:'Spurtpris',pts:[8,6,4,2,1]});
  if(fmt==='hill'||fmt==='mtb'){const e=d.ele,w=SURFK==='road'?120:60;let last=-1e9; // krön: högsta punkten inom w*10 meter åt båda håll
    for(let i=20;i<e.length-30;i++){const a=Math.max(0,i-w),b=Math.min(e.length-1,i+w);let hi=true,lo1=1e9,lo2=1e9;
      for(let k=a;k<=b;k++){if(e[k]>e[i])hi=false;if(k<i)lo1=Math.min(lo1,e[k]);else lo2=Math.min(lo2,e[k])}
      if(hi&&e[i]-lo1>(w>60?12:15)&&e[i]-lo2>10&&i-last>80){last=i;M.push({at:i*10,k:'p',name:'Bergspris',pts:[5,3,2,1]})}}}
  return M.map(m=>({...m,got:[]}))}

const ghostify=v=>v.ghost?v.ghost():v.g.traverse(o=>{if(o.material&&!o.isSprite){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.45;o.castShadow=false}});
async function runStage(si,tt,sv){
  TOUR.stage=si;const id=TOUR.rt.stages[si],disc=TOUR.rt.fmt[si],itt=isITT(disc);
  const chal=tt&&CHAL&&CHAL.r===id?CHAL:null;
  const d=await enterRide(id,'race',sv?courseLen(id,sv.cut/10):chal?courseLen(id,chal.l/10):courseFor(id,TOUR.rt.dur,disc),tt);
  const J=jerseys(),multi=TOUR.rt.stages.length>1,solo=tt||itt,narrow=SURFK==='trail',ttb=solo&&!isDirt(),laneMax=narrow?.85:SURFK==='gravel'?1.7:2.1; // ttb: tempocyklar, men inte på grus och stig
  const me={name:'Du',dist:0,v:0,m:S.pkg,me:true,lane:0,ftp:S.pftp,wp:20000,wbal:20000,sv:0,team:LOOK.team(),jer:jerOf(J,'Du')};
  const col=r=>r.jer?JER[r.jer]:r.team[0];
  me.v3d=myRider(me.jer&&JER[me.jer],me.jer==='p',ttb);scene.add(me.v3d.g);
  // Dagsform och humör lottas för varje etapp: samma ryttare är aldrig riktigt likadan två gånger
  const ai=(tt?[]:TOUR.field).map((f,i)=>{const T=TY(f);return{...f,team:f.mate?LOOK.team():f.team,dist:-(Math.floor((i+1)/4))*2.2,v:0,wbal:f.wp,lane:((i+1)%4-1.5)*Math.min(1.1,laneMax*.6),laneB:(Math.random()*2-1)*laneMax*.6,
    form:f.mate?1:1+clamp(gauss()*.025,-.055,.055),mood:.5+Math.random(),spT:(f.type==='sprint'?13:f.type==='attack'?26:18)*(.8+Math.random()*.5),
    cda:.32*Math.pow(f.kg/Math.max(45,S.pkg-8),.75),ttp:(.955+Math.random()*.045)*T.tt,ph:Math.random()*6,state:'pace',until:0,pullT:0,pullMax:12+Math.random()*30,swing:0,ign:{},cad:90,done:false,time:0,off:0,jer:jerOf(J,f.name)}});
  let ghost=null;const ttId=id+(d.cut?'@'+d.cut:''),TT=tt?ttLoad(ttId):null;
  const gsrc=chal?{name:chal.n,trace:chal.tr,step:chal.s||10,time:chal.t}:(tt&&TT.best&&TT.best.trace?{name:'Personbästa',trace:TT.best.trace,step:5,time:TT.best.time}:null);
  if(gsrc){ghost={name:gsrc.name,team:['#9be7ff','#fff'],dist:0,v:0,lane:Math.min(1.6,laneMax),ghost:true,trace:gsrc.trace,step:gsrc.step,time:gsrc.time,chal:!!chal};
    ghost.v3d=makeRider(0x9be7ff,0xffffff,chal?gsrc.name:'Personbästa',false,null,ttb);ghostify(ghost.v3d);scene.add(ghost.v3d.g)}
  ai.forEach(r=>{r.v3d=makeRider(col(r),new THREE.Color(r.team[1]).getHex(),sur(r),r.jer==='p',null,ttb);scene.add(r.v3d.g)});
  R={kind:'race',tt:!!tt,itt,ttId,TT,ghost,trace:[],id,d,me,ai,fmt:disc,J,marks:multi?stageMarks(d,disc):[],all:[me,...ai,...(ghost?[ghost]:[])],speed:1,t:0,hr:S.prest+40,cad:0,effort:0,gear:6,paused:false,events:[],P:0,p3:[],start:Date.now(),rec:[],lead:[0],turns:d.turns||[]};
  R.marks.forEach(m=>addMarkArch(d,m));
  const mate=itt?null:ai.find(r=>r.mate);if(mate){mate.dist=-1.2;mate.lane=me.lane}else if(!solo)me.lane=-laneMax*.75;
  const pct=S.pftp*(solo?.95:.84);

  /* --- loppets rytm: lottas på nytt varje gång --- */
  const rnd=Math.random,estT=estTime(id,d.cut?d.cut/10:0);
  const dir={pace:.8,until:15+rnd()*40,hunt:0,wait:0,chase:.25+rnd()*.75,hot:.55+rnd()*1.1,allow:15+rnd()*45,brk:rnd()<.7?45+rnd()*Math.min(260,estT*.25):0,lastAtk:-15};
  if(disc==='sprint'){dir.hot*=.5;dir.brk=0} // korta sprintetapper hålls ihop till spurten
  R.dir=dir;R.live={dir};
  const hrCap=x=>hrMode()?1+(x-1)*.6:x; // utan wattmätare hinner pulsen inte med en riktig spurt
  const seen=r=>!me.done&&(Math.abs(r.dist-me.dist)<60||r.front);
  const say=(t,r,show)=>{R.events.push({t:R.t,text:t});if(!me.done&&R.speed<=10&&(show||(r&&seen(r))))bigAlert(t)};
  function newPhase(prog,g){const x=rnd(),b=.785+.05*prog+(g>.04?.015:0);
    dir.pace=x<.28?b-.055:x<.68?b:x<.92?b+.065:b+.12;dir.until=R.t+30+rnd()*110;return x>=.68}
  function attack(r,kind,G){
    const T=TY(r);r.state='attack';r.atkT=R.t;r.attacks=(r.attacks||0)+1;R.dir.lastAtk=R.t;r.swing=0;
    r.atkP=kind==='kick'?1.65+rnd()*.35:1.26+rnd()*.24+(T===TYPES.climb?.05:0);r.until=R.t+(kind==='kick'?9+rnd()*10:26+rnd()*42);
    r.brk=kind==='kick'?0:1;r.brkT=R.t;r.grit=.93+rnd()*.06;
    let n=0;for(const q of G.riders){if(q===r||q.me||q.mate||q.done||q.state==='cracked')continue;
      const w=q.type==='attack'||q.type==='wheel'?1.3:q.type==='climb'?(G.g>.05?1.4:.7):q.type==='sprint'?.5:1;
      if(n<3&&q.wbal>q.wp*.45&&rnd()<.3*q.mood*w){q.tgt=r;q.tgtT=R.t+25+rnd()*30;n++;if(r.brk&&rnd()<.7){q.brk=1;q.brkT=R.t;q.grit=.92+rnd()*.05}}
      else q.ign[r.name]=R.t+45+rnd()*60}
    if(rnd()<.35)dir.hunt=Math.max(dir.hunt,R.t+20+rnd()*50);
    say(kind==='early'&&n?`${sur(r)} och ${n} till går loss!`:kind==='early'?`${sur(r)} går i utbrytning!`:kind==='late'?`${sur(r)} går för seger!`:`${sur(r)} attackerar!`,r,kind==='early')}

  function stepMe(dt,order){
    const g=gradeAt(d,me.dist),P=R.cad<20&&S.src!=='demo'&&!fresh('power')?0:R.P;
    if(P>S.pftp)me.wbal=Math.max(0,me.wbal-(P-S.pftp)*dt);else me.wbal=Math.min(me.wp,me.wbal+(S.pftp-P)*dt*.6);
    let w=null;if(!solo)for(const o of order)if(o!==me&&o.dist-me.dist>.3&&!(o.swing>R.t))w=o; // närmaste hjulet framför
    let gap=w?w.dist-me.dist:1e9;
    const sv=w?draftAt(gap,me.v):0;me.sv+=(sv-me.sv)*Math.min(1,dt*2.5);
    stepRider(me,P/(1-me.sv),g,dt,.32);
    me.hold=false;
    if(w&&gap<5.5){ // hjulet håller dig så länge du trampar ungefär tillräckligt, och du går om när du tar i mer än så
      const need=powerFor(w.v,g,me.m),top=Math.max(need,S.pftp*.45)*(hrMode()&&!fresh('power')?1.25:1.1);gap=w.dist-me.dist;
      if(P<top&&P>need*(1-sv)*.86){me.v+=clamp(w.v+(gap-1.9)*.5-me.v,-3,3)*Math.min(1,dt*2);me.hold=true;me.over=0}
      else if(P>=top){me.over=(me.over||0)+dt;if(me.over<1.2&&gap<2.2)me.v=Math.min(me.v,w.v)}
    }else me.over=0;
    me.wheel=w;me.gap=gap;
    if(!solo){if(me.hold||gap<5&&me.sv>.03&&!(me.over>1.2))me.lane=w.lane;else if(me.over>1.2&&gap<4)me.lane=w.lane>0?w.lane-1:w.lane+1;me.lane=clamp(me.lane,-laneMax,laneMax)}
    if(me.dist>=d.total){me.done=true;me.time=R.t;R.done=true}}

  function stepAI(r,G,main,order,dt){
    const g=gradeAt(d,r.dist),remM=d.total-r.dist,ftp=r.ftp*r.form*fitOf(r,g),T=TY(r);let P,sv=0;
    if(itt)P=ftp*r.ttp*(1+.035*Math.sin(R.t/41+r.ph))*(g<-.02?.7:1)*(remM<400?1.12:1);
    else{
      const i=order.indexOf(r);let w=null;
      if(r.tgt&&(R.t>r.tgtT||r.tgt.done||r.tgt.dist<r.dist))r.tgt=null;
      for(let k=i-1;k>=0;k--){const a=order[k],gp=a.dist-r.dist;if(gp>45)break;if(gp<.3||a.swing>R.t)continue;if(r.tgt?a!==r.tgt&&!(a.dist>r.tgt.dist-6):r.ign[a.name]>R.t)continue;w=a;break}
      for(let k=i-1;k>=0;k--){const gp=order[k].dist-r.dist;if(gp>.3){sv=draftAt(gp,r.v);break}}
      const gap=w?w.dist-r.dist:1e9,inG=G.riders.length,front=!w||gap>(r.wbal>r.wp*.3?42:14);
      // hur hårt gruppen kör när han ligger först
      const away=r.brk&&G!==main;let pace=away?r.grit*(1-.006*(R.t-r.brkT)/60):G===main?(dir.hunt>R.t?Math.max(dir.pace,.95):dir.pace):G.dist>main.dist?.9:G.riders.length>1&&G.gapM<120?1.02:G.gapM<400?.96:.87;
      if(R.t<60)pace*=G.dist-me.dist>16?.5:.75+.25*R.t/60; // neutral start: klungan väntar in dig
      if(g<-.015)pace*=.7;
      const own=ftp*pace;
      if(r.mate&&r.state!=='cracked'&&!me.done&&r.dist-me.dist>-15){ // lagkamraten kör precis framför dig och ger lä
        const gm=r.dist-me.dist;if(gm>6)P=r.ftp*.45;else{P=powerFor(Math.max(me.v,1.5),g,r.m,r.cda)*(1-sv)+30*(me.dist+1.9-r.dist)+60*(me.v-r.v);if(gm>0&&gm<3.5)P=Math.max(P,own*.98);P=clamp(P,r.ftp*.4,r.wbal>r.wp*.1?r.ftp*1.3:r.ftp)} // håller klungans tempo så länge du orkar sitta kvar
        r.pulling=gm>0&&gm<4;
        if(r.wbal<r.wp*.06&&!r.spent){r.spent=1;r.state='cracked';say('Lagkamraten är slut. Nu är du ensam!',null,1);if(!me.done)ds('matedone',"Erik is empty. He gave everything for you. Now it's up to you!",0,3);R.events.push({t:R.t,text:`${r.name} är slut efter att ha dragit`})}}
      else if(r.state==='attack'){P=ftp*r.atkP;if(R.t>r.until||r.wbal<r.wp*.22){r.state='pace';if(!r.brk)r.swing=R.t+4}}
      else if(r.state==='cracked'){P=ftp*.76;if(r.wbal>r.wp*.45)r.state='pace'}
      else if(r.swing>R.t){ // släpper fram nästa: glider bakåt lite långsammare än de andra
        P=own*(g>.03?.86:.68);
        if(G.riders[G.riders.length-1]===r||order.filter(q=>q.dist>r.dist&&q.dist-r.dist<14).length>=4)r.swing=0}
      else if(!front){ // på hjul
        const need=powerFor(w.v,g,r.m,r.cda)*(1-sv),cap=r.wbal>r.wp*.12?ftp*(r.tgt?1.6:1.45):ftp*.97;
        P=clamp(need+16*(gap-2.1)+42*(w.v-r.v),gap<2?0:ftp*.35,cap);r.pullT=0;
        // hjulet framför går för sakta: kör om, i stället för att hela klungan fastnar
        if(need<own*(1-sv)*.9){r.slow=(r.slow||0)+dt;if(r.slow>(T.pull?4:20)+r.ph*2){r.ign[w.name]=R.t+14;r.slow=0}}else r.slow=0}
      else{P=own;r.pullT+=dt; // drar gruppen
        const others=G.riders.some(q=>q!==r&&!q.done&&q.dist<r.dist&&r.dist-q.dist<12&&(q.me||TY(q).pull>0||!T.pull));
        if(others&&r.pullT>(T.pull?r.pullMax*T.pull*(inG<3?2.5:1):3)){r.swing=R.t+9+rnd()*5;r.pullT=0;r.pullMax=12+rnd()*32}
        else if(!T.pull)P=own*.88}
      if(r.want&&r.want.at>r.dist&&r.want.at-r.dist<130&&r.wbal>r.wp*.4)P=Math.max(P,ftp*hrCap(1.45)); // slåss om spurt- eller bergspriset
      const tl=remM/Math.max(3,r.v);
      if(tl<r.spT&&!r.mate&&r.state!=='cracked'){if(!r.spr){r.spr=R.t;r.sprF=.88+rnd()*.2}const f=1-clamp((R.t-r.spr-12)/40,0,.35);P=Math.max(P,ftp*hrCap(T.sprint*(SURFK==='trail'?.9:1))*r.sprF*f*(r.wbal>r.wp*.12?1:.7))}
      // går han när det passar honom?
      if(G===main&&r.state==='pace'&&!r.mate&&!r.spr&&!me.done&&R.t-dir.lastAtk>22&&R.t>40&&r.wbal>r.wp*.62&&G.front.dist-r.dist<25){
        const late=remM<d.total*.35,q=.0009/(1+.5*(r.attacks||0))*T.att*r.mood*dir.hot*(r.form>1?1.25:.85)*(g>.06?T.steep:1)*(late?1.9:1)*(dir.pace<.79?1.4:1);
        if(rnd()<q*dt)attack(r,remM<2600&&rnd()<.5?'late':rnd()<.33?'kick':'go',G)}
    }
    if(r.wbal<=0&&r.state!=='cracked'){r.state='cracked';r.brk=0;r.tgt=null;P=ftp*.76;if(!r.crackSaid){r.crackSaid=1;say(`${sur(r)} är slut och tappar!`,r)}}
    r.P=r.P==null?P:r.P+(P-r.P)*Math.min(1,dt*2);
    if(r.P>ftp)r.wbal-=(r.P-ftp)*dt;else r.wbal=Math.min(r.wp,r.wbal+(ftp-r.P)*dt*.6);
    stepRider(r,r.P/(1-sv),g,dt,r.cda);
    r.cad=80+r.P/r.ftp*12;
    if(r.dist>=d.total){r.done=true;r.time=R.t-r.off}}

  function splits(r){if(!r.tm)r.tm=[];while(r.dist>=r.tm.length*50&&r.tm.length*50<=d.total)r.tm.push(R.t-(r.off||0))}
  function stepField(dt){
    const order=R.all.filter(r=>!r.done&&!r.ghost).sort((a,b)=>b.dist-a.dist);
    if(itt){for(const r of ai)if(!r.done&&R.t>=r.off){const v=r.v;stepAI(r,null,null,order,dt);cornerBrake(r,v,dt);splits(r)}return order}
    // grupper
    const GR=[];for(const r of order){const G=GR[GR.length-1];if(G&&G.last-r.dist<=Math.max(14,r.v*2)){G.riders.push(r);G.last=r.dist}else GR.push({riders:[r],front:r,dist:r.dist,last:r.dist,g:gradeAt(d,r.dist)})}
    order.forEach(r=>r.front=false);if(GR[0])GR[0].riders.forEach(r=>r.front=true);
    const main=GR.reduce((m,G)=>{const n=G.riders.filter(r=>!r.me&&!r.brk).length;return n>m.n?{G,n}:m},{G:GR[0],n:0}).G;
    GR.forEach((G,i)=>G.gapM=i?GR[i-1].last-G.dist:0);R.main=main;
    if(main&&!me.done){
      const rem=d.total-main.dist,prog=clamp(main.dist/d.total,0,1);
      if(R.t>dir.until&&newPhase(prog,main.g)&&main.riders.includes(me)&&R.t>30){const f=main.riders.find(r=>!r.me&&TY(r).pull>0);if(f&&rnd()<.6)R.note={t:R.t,text:`${sur(f)} höjer tempot`}}
      // tidig utbrytning
      if(dir.brk&&R.t>dir.brk){dir.brk=0;const c=main.riders.filter(r=>!r.me&&!r.mate&&r.state==='pace'&&(r.type==='attack'||r.type==='roul'||r.type==='climb'));if(c.length)attack(pick(c),'early',main)}
      // jakt: klungan släpper iväg dem ett tag och måste sedan bestämma sig
      const away=ai.filter(r=>r.brk&&!r.done&&!main.riders.includes(r)&&r.dist>main.dist);
      if(away.length){R.away=1;const sec=(Math.min(...away.map(r=>r.dist))-main.dist)/Math.max(2,main.front.v),lim=dir.allow*clamp(rem/Math.max(2,main.front.v)/420,.12,1);
        if(sec>lim&&R.t>dir.wait){if(rnd()<dir.chase){dir.hunt=R.t+40+rnd()*80;if(main.riders.includes(me))R.note={t:R.t,text:'Klungan jagar utbrytningen'}}dir.wait=R.t+45+rnd()*50}}
      for(const r of ai)if(r.brk&&r.state!=='attack'&&main.riders.includes(r)&&main.riders.length>2&&R.t>r.until+3){r.brk=0;if(R.t-r.brkT>50&&R.away&&!ai.some(q=>q.brk&&!q.done&&q.dist>main.dist)){R.away=0;say('Utbrytningen är inkörd!',null,1)}}
    }
    for(const G of GR)for(const r of G.riders)if(!r.me){const v=r.v;stepAI(r,G,main,order,dt);cornerBrake(r,v,dt)}
    // spår i sidled: på led bakom den framför, bredvid om det blir trångt
    for(let i=0;i<order.length;i++){const r=order[i];if(r.me)continue;const a=order[i-1];let L=r.swing>R.t?laneMax*.95:a&&a.dist-r.dist<8?a.lane*.75+r.laneB*.25:r.laneB;
      for(let k=i-1;k>=Math.max(0,i-3);k--){const q=order[k];if(q.dist-r.dist<1.9&&Math.abs(L-q.lane)<.62)L=q.lane+(q.lane>0?-.7:.7)}
      r.lane+=clamp(clamp(L,-laneMax,laneMax)-r.lane,-1.2*dt,1.2*dt)}
    if(mate&&mate.pulling)mate.lane=me.lane;
    return order}

  if(!solo){const v0=Math.min(7,steadySpeed(S.pftp*.6,gradeAt(d,0),S.pkg));me.v=v0;ai.forEach(r=>r.v=v0)} // rullande start
  if(itt){ // start med 30 sekunders mellanrum, ledaren i sammandraget sist
    const seq=si?topOf(TOUR.gc,1).map(e=>e[0]).reverse():(()=>{const s=shuffle(ai.map(r=>r.name));s.splice(4+Math.floor(rnd()*5),0,'Du');return s})();
    const k0=seq.indexOf('Du');ai.forEach(r=>{r.off=(seq.indexOf(r.name)-k0)*30;r.dist=0;r.lane=Math.min(1.2,laneMax)});
    const t0=Math.min(0,...ai.map(r=>r.off));R.dt=.1;for(R.t=t0;R.t<-.05;R.t+=.1)stepField(.1);R.t=0}

  R.step=dt=>{
    R.t+=dt;R.dt=dt;
    const inp=playerInputs(dt,pct,S.pmax*(solo?.9:.86),90);R.P=Math.max(0,inp.P);R.psrc=inp.src;me.cad=R.cad;
    if(R.ghost){const tr=R.ghost.trace,k=R.t/R.ghost.step,i=Math.floor(k);const a=tr[Math.min(i,tr.length-1)],b=tr[Math.min(i+1,tr.length-1)];const nd=a+(b-a)*(k-i);R.ghost.v=Math.max(0,(nd-R.ghost.dist)/Math.max(dt,1e-3));R.ghost.dist=nd}
    if(R.tt&&R.t>=R.trace.length*5)R.trace.push(Math.round(me.dist*10)/10);
    R.Psum=(R.Psum||0)+R.P*dt;R.Pn=(R.Pn||0)+dt;recTick(dt,me.dist);
    const order=stepField(dt);
    if(!me.done){const v=me.v;stepMe(dt,order);cornerBrake(me,v,dt);if(itt)splits(me)}
    // spurtpriser och bergspriser
    for(const m of R.marks){if(m.got.length>=R.all.length)continue;
      if(!m.set&&order[0]&&order[0].dist>m.at-900){m.set=1;const c=ai.filter(r=>!r.mate&&(m.k==='g'?r.type==='sprint'||rnd()<.2:r.type==='climb'||r.type==='attack'||rnd()<.15));c.forEach(r=>{if(rnd()<.7)r.want=m})}
      if(!m.said&&!me.done&&me.dist>m.at-600&&me.dist<m.at){m.said=1;R.note={t:R.t,text:`${m.name} om ${Math.round((m.at-me.dist)/100)*100} m`};if(R.speed<=5)ds('mark'+m.at,m.k==='g'?"Intermediate sprint coming up. Points on the line if you've got the legs!":"King of the mountains points just ahead. Fancy it?",0,2)}
      for(const r of R.all.filter(r=>!r.ghost&&r.dist>=m.at&&!m.got.includes(r)).sort((a,b)=>b.dist-a.dist)){m.got.push(r);const n=m.got.length,p=m.pts[n-1]||0;
        if(r.me)say(p?`${m.name}: ${n===1?'du tog det':'du blev '+n+':a'}! +${p} poäng`:`${m.name}: ${n}:a, inga poäng`,null,1);else if(n===1&&R.speed<=5)R.note={t:R.t,text:`${sur(r)} tog ${m.k==='g'?'spurtpriset':'bergspriset'}`}}}
    // när passerade täten varje 25-metersmärke (för tidsluckorna)
    if(order[0]){const k=Math.floor(Math.min(order[0].dist,d.total)/25);while(R.lead.length<=k)R.lead.push(R.t)}
    R.p3.push(R.P);if(R.p3.length>30)R.p3.shift();
  };
  let hudT=0,sat=0,lineH='';
  R.hud=now=>{if(now-hudT<200)return;const hdt=Math.min(1,(now-hudT)/1000);hudT=now;
    const stageName=`${multi?'Etapp '+(si+1)+': ':''}${rName(id)}`;
    const remM=d.total-me.dist;
    if(R.speed<=5){if(remM<5000&&d.total>7000)sayOnce('k5','Fem kilometer kvar');if(remM<2000)sayOnce('k2','Två kilometer kvar');if(remM<1000)sayOnce('k1','Sista kilometern! Ge allt')}
    const order=R.all.filter(r=>!r.ghost).sort((a,b)=>(b.done&&a.done)?a.time-b.time:(b.done?1:a.done?-1:b.dist-a.dist));
    const pos=order.indexOf(me)+1;
    $('ivName').textContent=stageName;$('ivSub').textContent=`Plats ${pos} av ${order.length} · ${nf(remM/1000)} km kvar`;$('ivBar').style.width=(me.dist/d.total*100)+'%';
    $('clockL').textContent=solo?'Din tid':'Loppets tid';$('clock').textContent=fmt(R.t);
    commonHud();
    const p3=R.p3.reduce((a,b)=>a+b,0)/Math.max(1,R.p3.length);
    $('pw').innerHTML=`${Math.round(p3)}<small>W</small>`;$('pwk').textContent=`${nf(p3/(S.pkg-8),1)} W/kg`;
    $('pw').style.color=p3>S.pftp*1.05?'#ff3d5a':p3>S.pftp*.9?'#ffb020':'';
    $('pSrc').textContent=R.psrc;
    $('sDist').textContent=nf(remM/1000,1)+' km';
    const setTip=(tip,hot)=>{if(!R.paused&&!R.auto){$('tip').textContent=tip;$('tip').classList.toggle('hot',!!hot)}};
    if(R.tt){
      const best=R.TT.best;let html='',delta=null;
      if(R.ghost){const tr=R.ghost.trace,st=R.ghost.step;let i=tr.findIndex(x=>x>=me.dist);if(i<0)i=tr.length-1;const t0=i>0?(i-1)*st+st*((me.dist-tr[i-1])/Math.max(.1,tr[i]-tr[i-1])):0;delta=R.t-t0;
        html+=`<div class="me" style="grid-template-columns:1fr auto"><span>Mot ${R.ghost&&R.ghost.chal?esc(R.ghost.name):'personbästa'} (${fmt(R.ghost?R.ghost.time:best.time)})</span><em style="color:${delta<=0?'var(--z3)':'var(--z5)'};font-size:18px;font-weight:700">${delta<=0?'−':'+'}${fmt(Math.abs(delta))}</em></div>`}
      else html+='<div style="grid-template-columns:1fr"><span>Första försöket. Din tid blir personbästa att jaga nästa gång.</span></div>';
      if(R.ghost&&R.ghost.chal&&best)html+=`<div style="grid-template-columns:1fr auto"><span>Ditt personbästa</span><em>${fmt(best.time)}</em></div>`;
      html+=R.TT.hist.slice(-4).reverse().map(h=>`<div style="grid-template-columns:1fr auto"><span>${esc(h.date)} · ${h.avgP} W</span><em>${fmt(h.time)}</em></div>`).join('');
      $('board').innerHTML=html;$('posT').textContent='Tempolopp';
      $('wheelT').textContent=R.ghost?(R.ghost.dist>me.dist?`Spöket ${Math.round(R.ghost.dist-me.dist)} m före`:`Du leder med ${Math.round(me.dist-R.ghost.dist)} m`):'Ingen spökcyklist än';
      const gg=R.ghost?R.ghost.dist-me.dist:0;$('wheelB').style.width=Math.max(4,Math.min(100,50-gg/2))+'%';$('wheelB').style.background=gg>0?'var(--z5)':'var(--z3)';
      $('ivSub').textContent=`${nf(remM/1000)} km kvar${delta!=null?` · ${delta<=0?'före':'efter'} rekordet`:''}`;
      setTip(remM<1000?'Sista kilometern, ge allt!':(delta!=null&&delta>0?(R.ghost.chal?`Öka, ${R.ghost.name} ligger före`:'Öka lite, du ligger efter ditt rekord'):'Jämnt tempo vinner tempolopp'));
      const km=Math.floor(me.dist/2000);if(delta!=null&&km>0&&R.speed<=5)sayOnce('d'+km,`${Math.round(me.dist/1000)} kilometer. Du ligger ${Math.abs(Math.round(delta))} sekunder ${delta<=0?'före':'efter'} ${R.ghost.chal?R.ghost.name:'rekordet'}`);
      dsTT(delta,remM,R.ghost?(R.ghost.chal?R.ghost.name:'your best'):'');
      bigHud(delta!=null?(delta<=0?'−':'+')+fmt(Math.abs(delta)):nf(remM/1000)+' km',delta!=null?(R.ghost.chal?'Mot '+R.ghost.name:'Mot rekordet'):'Kvar');
      return;
    }
    const row=(r,n,t)=>`<div class="${r.me?'me':''}"><em>${n}</em><i style="background:${r.team[0]}"></i><span>${esc(r.name)}${jDot(r.jer)}${r.mate?' (lagkamrat)':''}${r.state==='attack'?' ⚡':r.state==='cracked'?' ↓':''}</span><em>${t}</em></div>`;
    if(itt){ // mellantider mot dem som redan har passerat samma punkt
      const k=Math.floor(me.dist/50),mt=(me.tm&&me.tm[k])||0,L=[{r:me,t:mt},...ai.filter(r=>r.tm&&r.tm.length>k).map(r=>({r,t:r.tm[k]}))].sort((a,b)=>a.t-b.t),p=k?L.findIndex(x=>x.r===me):0,wait=ai.length+1-L.length;
      const g0=k?mt-L[0].t:0,riv=p>0?L[p-1]:L[1];
      $('ivSub').textContent=`${k?`Plats ${p+1} av ${L.length} hittills · `:''}${nf(remM/1000)} km kvar`;
      const sg=x=>(x>=0?'+':'−')+fmt(Math.abs(x));
      const pickL=[...new Set([L[0],L[p-1],L[p],L[p+1]].filter(Boolean))];
      drawLine(k?pickL.map(x=>({me:x.r===me,name:x.r===me?'Du':sur(x.r),n:1,c:[x.r],t:x.t-L[0].t})):[{me:true,name:'Du',n:1,c:[me],t:0}],k?'Mellantid':FMT[disc]);
      $('boardL').innerHTML=(k?L:[]).map((x,i)=>row(x.r,i+1,i?sg(x.t-L[0].t):fmt(x.t))).join('')+(wait?`<div class="grp">${wait} har inte kommit hit än</div>`:'');
      const nxt=ai.filter(r=>!r.done&&R.t>=r.off&&r.dist>me.dist).sort((a,b)=>a.dist-b.dist)[0],dm=nxt?nxt.dist-me.dist:1e9;
      setTip(hrMode()&&!fresh('hr')?'Ingen puls · anslut pulsbandet eller klockan':remM<1000?'Sista kilometern, ge allt!':dm<200?`${sur(nxt)} ${Math.round(dm)} m framför, kör ikapp!`:'Jämnt tempo hela vägen, ingen att ligga bakom',dm<200);
      const km=Math.floor(me.dist/2000);if(k&&km>0&&riv&&R.speed<=5){const x=Math.round(Math.abs(mt-riv.t));
        if(!(R.said||{})['i'+km]){sayOnce('i'+km,`Mellantid. Plats ${p+1}. ${x} sekunder ${p>0?'efter':'före'} ${sur(riv.r)}`);ds('i'+km,p>0?`Split time. You're in ${ORDW[p+1]} place, ${x} seconds down on ${sur(riv.r)}. Lift it a little{H}!`:`Split time. You're fastest so far, ${x} seconds up on ${sur(riv.r)}. Hold it!`,0,2)}}
      else if(remM<1000)dsOnce('k1',"Last kilometre! Full gas to the line{H}!",3);
      bigHud(k&&L.length>1?(p?sg(g0):`1/${L.length}`):nf(remM/1000)+' km',k&&L.length>1?(p?'Mot ledaren':'Du leder'):'Kvar');
      return;
    }
    const ahead=R.all.filter(r=>r.dist>me.dist&&!r.me&&!r.done).sort((a,b)=>a.dist-b.dist)[0],gap=ahead?ahead.dist-me.dist:null;
    // grupper med tidslucka till täten
    const gapOf=r=>{if(r.done)return r.time-(order[0].done?order[0].time:r.time);const k=Math.floor(Math.max(0,r.dist)/25);return k<R.lead.length?Math.max(0,R.t-R.lead[k]):0};
    const groups=[];for(const r of order){const gl=groups[groups.length-1];if(gl&&!r.done&&!gl.done&&gl.lastD-r.dist<=20){gl.riders.push(r);gl.lastD=r.dist}else groups.push({riders:[r],lastD:r.dist,done:r.done,gap:gapOf(r)})}
    $('boardL').innerHTML=groups.map((g,gi)=>(gi?`<div class="grp">${g.done?'I mål':`+${fmt(g.gap)}`} · ${g.riders.length} ryttare</div>`:'')+g.riders.map(r=>row(r,order.indexOf(r)+1,r.done?fmt(r.time):'')).join('')).join('');
    const myG=groups.findIndex(g=>g.riders.includes(me)),big=groups.reduce((m,g)=>g.riders.length>m.riders.length?g:m,groups[0]);
    const gName=(g,i)=>g.riders.length===1?(g.riders[0].me?'Du':sur(g.riders[0])):g===big&&g.riders.length>=4?'Klungan':i===0?(g.riders.some(r=>r.brk)?'Utbrytningen':'Täten'):g.riders.includes(me)?'Din grupp':'Jagare';
    const sh=new Set([0,myG-1,myG,myG+1].filter(i=>groups[i]));for(let i=0;sh.size<Math.min(4,groups.length);i++)sh.add(i);
    drawLine([...sh].sort((a,b)=>a-b).map(i=>({me:i===myG,name:gName(groups[i],i),n:groups[i].riders.length,c:groups[i].riders,t:groups[i].gap})),`${pos}/${order.length}`);
    // lä bakom hjulet framför
    const sv=Math.round(me.sv*100),D=$('draft');sat=sv>=5?sat+hdt:sat;
    const lost=sv<3&&sat>4&&gap!=null&&gap<60;if(lost){if(R.speed<=5&&!me.lostT){me.lostT=R.t;dropSound()}}else me.lostT=0;if(lost&&R.t-me.lostT>6)sat=0;
    const st=lost?'lost':ahead&&sv>=8&&gap<4?'on':ahead&&sv>=3?'slip':'off';D.className='draft '+st;
    D.innerHTML=`<span>${st==='on'?`Bakom ${esc(callN(ahead))}`:st==='slip'?'Håll hjulet!':st==='lost'?`Tappade hjulet, ${Math.round(gap)} m`:ahead?`Ingen lä · ${Math.round(gap)} m fram`:'Du ligger först i vinden'}</span><b>${st==='on'||st==='slip'?`−${sv} %`:'0 %'}</b><div class="db"><div style="width:${Math.min(100,me.sv/.3*100)}%"></div></div>`;
    let tip='Häng på hjulet framför',hot=false;
    const atk=R.ai.find(r=>r.state==='attack'&&r.dist>me.dist-30&&r.dist-me.dist<150);
    if(hrMode()&&!fresh('hr'))tip='Ingen puls · anslut pulsbandet eller klockan';
    else if(R.cad<20&&S.src!=='demo')tip='Trampa igång';
    else if(remM<1000)tip=remM<250?'Spurta!':'Sista kilometern, ge allt!',hot=remM<250;
    else if(atk&&atk.dist>me.dist){tip=`Följ med ${sur(atk)}! Öka till ${Math.round(S.pftp*1.25)} W`;hot=true}
    else if(R.note&&R.t-R.note.t<7)tip=R.note.text;
    else if(!ahead)tip='Du leder. Håll farten jämn, eller släpp fram någon';
    else if(gap>5&&gap<60){tip=`Stäng luckan på ${Math.round(gap)} m`;hot=gap>25}
    else if(mate&&mate.pulling)tip=`${mate.name.split(' ')[0]} drar åt dig. Sitt kvar på hjulet`;
    else if(gap<=5)tip=me.hold?'Du sitter på hjul och sparar kraft':'Ta i mer om du vill om, annars sitt kvar';
    setTip(tip,hot);
    dsRace({me,remM,atk,gap,ahead,mate,myG,groups,order,gr:gradeAt(d,me.dist)*100,ah500:(lerpArr(d.ele,Math.min(d.total,me.dist+500))-lerpArr(d.ele,me.dist))/5,tot:d.total});
    bigHud(myG>0?'+'+fmt(groups[myG].gap):'Täten',myG>0?'Efter täten':`Plats ${pos}`);
  };
  // Avståndslinjen längst ner, som i Tour de France-sändningarna: täten till höger, luckorna i tid mellan grupperna
  function drawLine(G,label){
    G=G.slice().sort((a,b)=>a.t-b.t);const n=G.length,w=[];for(let i=1;i<n;i++)w.push(.55+Math.log1p(Math.max(0,G[i].t-G[i-1].t))/6);
    const tot=w.reduce((a,b)=>a+b,0)||1,x=[n===1?50:89];w.forEach((v,i)=>x.push(x[i]-v/tot*78));
    const dots=g=>g.c.slice(0,5).map(r=>`<i style="background:${r.jer?JER[r.jer]:r.team[0]}"></i>`).join('');
    const h=`<div class="rail"></div><em class="lb">${label}</em>`+G.map((g,i)=>`<div class="gn${g.me?' me':''}" style="left:${x[i].toFixed(1)}%"><span>${esc(g.name)}${g.n>1?` <small>${g.n}</small>`:''}</span><div>${dots(g)}</div></div>${i?`<b style="left:${((x[i]+x[i-1])/2).toFixed(1)}%">${fmt(g.t-G[i-1].t)}</b>`:''}`).join('');
    if(h!==lineH)$('gapline').innerHTML=lineH=h}
  R.onDone=()=>finishStage();
  $('tl').classList.add('hide');R.video=null;$('vid').classList.add('hide');$('mini').classList.add('hide');$('cam').classList.add('hide');resetCtrls('race');
  $('ride').classList.toggle('race',!tt);$('gapline').classList.toggle('hide',!!tt);$('draft').classList.toggle('hide',solo);$('boardO').classList.add('hide');
  if(sv)restoreLive(sv);
  drawProfile();
  $('loading').classList.add('hide');if(!sv)bigAlert(itt?FMT[disc]+': start!':'Start!');
  if(!sv)ds('start',solo?["Time trial. Find your rhythm. Steady power, no heroics in the first kilometre.","Right, just you and the clock. Settle in and build into it."]:disc==='sprint'?["Short and fast today. Three intermediate sprints, then the big one. Stay near the front.","Sprint stage{H}. Pick your sprints, rest on the wheels in between."]:disc==='mtb'?["Off road today{H}. Smooth power, look ahead, and stay near the front.","Rough stuff today. Keep the pressure steady and don't get caught behind."]:disc==='flat'?["Flat stage today. Hide in the bunch, stay out of the wind, and save it all for the sprint.","Nice flat one{H}. Find a good wheel and don't let go of it."]:disc==='hill'?["Punchy course today. Short climbs, so be near the front when it kicks up.","Up and down all day{H}. Watch the attackers, they'll love this."]:si>0?["New day, new mountain. Legs might be heavy, trust them. Stay in the wheels early.","Stage "+(si+1)+". Patience early, we race in the final."]:["Right, here we go{H}. Stay calm, stay in the wheels, let them do the work early.","Okay, race on. Save your matches for the steep parts."],0,3);startLoop();
}
function finishStage(){
  const d=R.d,me=R.me;
  if(R.aborted&&!me.done){stash(R.tt?'Tempolopp':TOUR.rt.name);const E=logSession(true);R=null;$('summary').classList.remove('hide');$('sumbox').innerHTML=`<h2>Loppet avbrutet</h2>${E?`<p class="note">Det du hann cykla är sparat under Min utveckling.</p>`:''}<div class="btns">${E?fitBtn():''}<button id="again" class="pri">Till start</button></div>`;endRide();return}
  if(R.tt){const test=S.src==='demo'||!!R.fast,TT=R.fast?ttLoad(R.ttId,test):R.TT;const rec={time:me.time,date:new Date().toLocaleDateString('sv-SE'),avgP:Math.round(R.Psum/Math.max(1,R.Pn)),src:S.src};
    const ST=stash('Tempolopp');rec.avgHr=ST.avgHr;ST.time=me.time;ST.cut=d.cut||0;ST.trace=[...R.trace,d.total];
    const E=logSession();
    const ch=R.ghost&&R.ghost.chal?R.ghost:null;
    const pb=!TT.best||me.time<TT.best.time;const prev=TT.best;TT.hist.push(rec);if(TT.hist.length>30)TT.hist.shift();if(pb){R.trace.push(d.total);TT.best={...rec,trace:R.trace}}ttSave(R.ttId,TT,test);
    const bars=TT.hist.slice(-10);const mx=Math.max(...bars.map(h=>h.time)),mn=Math.min(...bars.map(h=>h.time));
    const head=ch?(me.time<ch.time?`Du slog ${ch.name}!`:`${ch.name} vann den här gången`):pb?(prev?'Nytt personbästa!':'Första tiden satt!'):'Bra kört!';speak(head);
    if(S.voice==='ds'&&S.sound){try{speechSynthesis.cancel()}catch(e){}speakEn(ch?(me.time<ch.time?`Yes! You beat ${ch.name}! Brilliant ride!`:`${ch.name} takes this one. We'll get them next time.`):pb&&prev?"New personal best! Outstanding ride!":"Good work. That's your benchmark.")}cheer();
    if(ch){CHAL=null;history.replaceState(null,'',location.pathname+location.search)}
    $('sumbox').innerHTML=`<h2>${esc(head)}</h2><div style="color:var(--mute)">Tempolopp ${esc(ttName(R.ttId))}${ch?` · ${esc(ch.name)}: ${fmt(ch.time)} · skillnad ${me.time<ch.time?'−':'+'}${fmt(Math.abs(me.time-ch.time))}`:''}</div>
     <div class="sgrid"><div><span>Din tid</span><b>${fmt(me.time)}</b></div><div><span>${prev?'Mot förra rekordet':'Personbästa'}</span><b style="color:${prev?(me.time<=prev.time?'var(--z3)':'var(--z5)'):''}">${prev?(me.time<=prev.time?'−':'+')+fmt(Math.abs(me.time-prev.time)):fmt(TT.best.time)}</b></div><div><span>Snittwatt</span><b>${rec.avgP} W</b></div>
     <div><span>W/kg</span><b>${nf(rec.avgP/(S.pkg-8),2)}</b></div><div><span>Snittpuls</span><b>${rec.avgHr||'–'}</b></div><div><span>Datakälla</span><b style="font-size:20px">${E?SRCN[E.src]:S.src==='demo'?'Demo':'Bluetooth'}</b></div></div>
     <h3 style="margin:10px 0 6px;font-size:22px">Dina försök</h3>
     ${bars.map(h=>`<div class="zrow" style="grid-template-columns:90px 1fr 70px"><span>${esc(h.date)}</span><div style="width:${30+70*(mx===mn?1:(mx-h.time)/(mx-mn))}%;background:${h.time===TT.best.time?'var(--acc)':'#5d6e66'}"></div><span>${fmt(h.time)}</span></div>`).join('')}
     ${afterRide(E)}
     <p class="note">Tiderna sparas i den här webbläsaren på den här enheten. Utmana en vän: hen får en länk och kör mot din spökcyklist.</p>
     <input id="chalLink" class="hide linkbox" readonly>
     <div class="btns"><button id="chalB">Utmana en vän</button>${fitBtn()}<button id="again" class="pri">Till start</button></div>`;
    endRide();return}
  const ST=stash(TOUR.rt.name);
  const E=logSession();
  // let the rest of the field finish
  let guard=0;while(R.ai.some(r=>!r.done)&&guard<40000){R.step(.5);guard++}
  const res=R.all.map(r=>({name:r.name,team:r.team,time:r.done?r.time:R.t+600,me:!!r.me})).sort((a,b)=>a.time-b.time);
  const multi=TOUR.rt.stages.length>1,last=TOUR.stage>=TOUR.rt.stages.length-1;
  const bonus=multi&&!R.itt?[10,6,4]:[];
  res.forEach((r,i)=>{if(multi)TOUR.gc[r.name]+=r.time-(bonus[i]||0)});
  const win=res[0].time,myPos=res.findIndex(r=>r.me)+1;
  const gc=topOf(TOUR.gc,1),g0=gc[0][1];
  // poäng till grön och prickig tröja, i mål och vid spurt- och bergspriserna på vägen
  let kom=[],pts=[];
  if(multi){const add=(o,n,p)=>{if(p)o[n]=(o[n]||0)+p};
    const FP={flat:[25,20,16,13,11,9,7,5,3,1],sprint:[30,24,19,15,12,10,8,6,4,2],hill:[18,14,11,9,7,5,3,1],mtb:[18,14,11,9,7,5,3,1],mtn:[10,8,6,4,2],prolog:[5,3,2,1],itt:[10,8,6,4,2],mtt:[10,8,6,4,2]}[R.fmt]||[];
    res.forEach((r,i)=>{add(TOUR.pts,r.name,FP[i]);if(R.fmt==='mtn'||R.fmt==='mtt')add(TOUR.kom,r.name,(R.fmt==='mtn'?[15,12,10,8,6,4]:[10,8,6,4,2])[i])});
    R.marks.forEach(m=>m.got.forEach((r,i)=>add(m.k==='g'?TOUR.pts:TOUR.kom,r.name,m.pts[i])));
    kom=topOf(TOUR.kom).filter(e=>e[1]>0).slice(0,5);pts=topOf(TOUR.pts).filter(e=>e[1]>0).slice(0,5)}
  if(multi){ // trötthet: alla tappar lite, de som attackerat eller dragit tappar mer
    R.ai.forEach((r,i)=>{const f=TOUR.field[i];if(!f)return;const loss=.003+Math.random()*.01+Math.min(4,r.attacks||0)*.002+(r.spent?.01:0);f.ftp*=1-loss;f.wp*=1-loss*.5;f.wkg=f.ftp/f.kg});
    if(!last)LS.set('spin-tour',{rtId:TOUR.rt.id,gt:!!TOUR.rt.gt,stages:TOUR.rt.stages,fmt:TOUR.rt.fmt,dur:TOUR.rt.dur,field:TOUR.field,stage:TOUR.stage+1,gc:TOUR.gc,kom:TOUR.kom,pts:TOUR.pts});else{LS.set('spin-tour',null);newMix();save()}}
  speak(myPos===1?'Seger!':myPos<=3?'Pallplats!':'Plats '+myPos);
  if(S.voice==='ds'&&S.sound){try{speechSynthesis.cancel()}catch(e){}speakEn(dsName(myPos===1?(multi&&!last?"Yes! Yes! You've won the stage{H}! What a ride!":"Yes! Yes! You've won it{H}! What a ride!"):myPos<=3?`Podium! ${ORDW[myPos][0].toUpperCase()+ORDW[myPos].slice(1)} place. Brilliant ride today{H}.`:`${ORDW[myPos]?ORDW[myPos][0].toUpperCase()+ORDW[myPos].slice(1)+' place':'Position '+myPos}. ${sur(res[0])} won it. ${multi&&!last?"Good work today. Recover well, we go again tomorrow.":myPos>res.length/2?"Tough one today{H}. Recover well, and we come back stronger.":"Good work today{H}. Solid ride."}`))}if(myPos<=3)cheer();
  const avgP=Math.round(R.Psum/Math.max(1,R.Pn)||0);
  $('sumbox').innerHTML=`<h2>${myPos===1?'Seger!':myPos<=3?'Pallplats!':'Plats '+myPos}</h2>
   <div style="color:var(--mute)">${multi?'Etapp '+(TOUR.stage+1)+': ':''}${ROUTES.find(r=>r.id===R.id).name} · din tid ${fmt(me.time)}</div>
   <h3 style="margin:16px 0 0;font-size:22px">Etappresultat</h3>
   <table class="res"><tr><th>#</th><th>Ryttare</th><th>Tid</th></tr>${res.map((r,i)=>`<tr class="${r.me?'me':''}"><td>${i+1}</td><td><i style="display:inline-block;width:8px;height:14px;border-radius:2px;background:${r.team[0]};margin-right:8px"></i>${esc(r.name)}</td><td>${i?'+'+fmt(r.time-win):fmt(r.time)}</td></tr>`).join('')}</table>
   ${multi?`<h3 style="margin:16px 0 0;font-size:22px">${jDot('y')} Totalen${last?' (slutlig)':''}</h3><table class="res"><tr><th>#</th><th>Ryttare</th><th>Tid</th></tr>${gc.map(([n,t],i)=>`<tr class="${n==='Du'?'me':''}"><td>${i+1}</td><td>${n==='Du'?'<b>Du</b>':esc(n)}</td><td>${i?'+'+fmt(t-g0):fmt(t)}</td></tr>`).join('')}</table>
   ${[['g','Poängtävlingen',pts],['p','Bergspriset',kom]].map(([k,h,a])=>`<h3 style="margin:16px 0 0;font-size:22px">${jDot(k)} ${h}</h3>${a.length?`<table class="res"><tr><th>#</th><th>Ryttare</th><th>Poäng</th></tr>${a.map(([n,p],i)=>`<tr class="${n==='Du'?'me':''}"><td>${i+1}</td><td>${n==='Du'?'<b>Du</b>':esc(n)}</td><td>${p}</td></tr>`).join('')}</table>`:'<p class="note">Inga poäng utdelade än.</p>'}`).join('')}
   ${!last?`<p class="note">Nästa: etapp ${TOUR.stage+2}, ${(FMT[TOUR.rt.fmt[TOUR.stage+1]]||'').toLowerCase()} ${esc(rName(TOUR.rt.stages[TOUR.stage+1]))}. Loppet sparas, så du kan köra den nu eller en annan dag via Tävla.</p>`:''}`:''}
   ${afterRide(E)}
   <div class="btns">${multi&&!last?'<button id="nextStage" class="pri">Nästa etapp</button>':''}${fitBtn()}<button id="again" class="${multi&&!last?'':'pri'}">Till start</button></div>`;
  endRide();
}

// Förhandsvisningen visar alltid cyklisten på torr asfalt, vilken rutt man än körde senast
LOOK.init({S,save,CALM,canvasTex,mergeGeos,labelTex,changed:()=>renderSetup(),rider:l=>{const s=SURFK;SURFK='road';try{return stdRider(l.jersey,l.detail,null,false,l)}finally{SURFK=s}}});
// Velodromen (velodrome.js) använder samma hjälpfunktioner som loppen på väg
VELO.init({NAMES,zoomK,diffF:()=>(DIFFS.find(x=>x.id===S.diff)||DIFFS[2]).f,$,S,LS,esc,fmt,nf,save,TY,sur,shuffle,gauss,CALM,steadySpeed,powerFor,stepRider,draftAt,playerInputs,hrMode,fresh,recTick,stash,logSession,afterRide,fitBtn,endRide,ttLoad,ttSave,
  enterRide,restoreLive,resetCtrls,drawProfile,startLoop,commonHud,bigHud,bigAlert,speak,speakEn,ds,dsName,cheer,makeRider,myRider,mergeGeos,canvasTex,labelTex,resize,marker:drawProfileMarker,
  get R(){return R},set R(v){R=v},get W(){return W},set W(v){W=v},get scene(){return scene},set scene(v){scene=v},get camera(){return camera},set camera(v){camera=v},
  get sun(){return sunL},set sun(v){sunL=v},get renderer(){return renderer},get AC(){return AC},set TOUR(v){TOUR=v}});
// Sällskap på träningspassen (mate.js)
MATE.init({S,$,esc,fmt,nf,routeData,rName,getLog,isTest,gradeAt,stepRider,hrPower,hrMode,fresh,speak,ds,toast,makeRider,ghostify,trail:()=>SURFK==='trail',
  useSurf:id=>{const p=SURFK;setSurf(id);return()=>{SURFK=p;CRR=SURF[p].crr}},get scene(){return scene}});
// Fälttest och träningsmål (ftest.js)
FTEST.init({warmUp,S,$,LS,save,esc,fmt,nf,mean,seg,curve,routeData,rName,kindOf,canLap,getLog,isTest,gradeAt,steadySpeed,speak,ds,cheer,makeArch,alert:bigAlert,render:()=>renderSetup(),home:()=>{tab='';$('summary').classList.add('hide');renderSetup()},
  useSurf:id=>{const p=SURFK;setSurf(id);return()=>{SURFK=p;CRR=SURF[p].crr}},get W(){return W}});
routeData.velodrom=VELO.course(20);
migrateHistory();LIVE=liveRide();
$('foSrc').open=S.src!=='demo';
renderSetup();
Promise.all(ROUTES.filter(r=>!routeData[r.id]).map(async r=>{try{routeData[r.id]=await (await fetch(`data/${r.id}-route.json`)).json()}catch(e){routeErr[r.id]=1}})).then(renderSetup);
}
