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
 {id:'tremalzo',name:'Passo Tremalzo',where:'Vesio vid Gardasjön, Italien',tag:'MTB-klassiker på grus via Passo Nota upp till 1 835 m',steep:7.2,pins:0,finish:'ARRIVO',surf:'gravel'},
 {id:'velamsund',name:'Röda spåret Velamsund',where:'Nacka, Stockholm',tag:'Trailslinga på stig genom skogen, rötter och korta branta stick',steep:4,pins:0,finish:'MÅL',surf:'trail',loop:true},
 {id:'kobenhavn',name:'Köpenhamn',where:'Islands Brygge till Søerne, Danmark',tag:'Över Langebro, längs Voldgaderne och genom Østerbro till Søerne',steep:1,pins:0,finish:'MÅL',surf:'city'},
 {id:'stockholm',name:'Stockholm',where:'Gamla stan till Blockhusudden',tag:'Strandvägen, Djurgårdsbron och längs vattnet ut på Djurgården',steep:1,pins:0,finish:'MÅL',surf:'city'}
];
// underlag: rullmotstånd, maxfart (kurvor/stenar) och utseende
const SURF={road:{crr:.004,vmax:25,name:'Asfalt'},gravel:{crr:.009,vmax:14,name:'MTB · grus'},trail:{crr:.013,vmax:9,name:'Trail · stig'},city:{crr:.0045,vmax:13,name:'Stad'}};
let SURFK='road';
function setSurf(id){const r=ROUTES.find(x=>x.id===id);SURFK=(r&&r.surf)||'road';CRR=SURF[SURFK].crr}
const GT_ORDER=['ventoux','tourmalet','galibier','adh','mortirolo','giau','stelvio'];
const GOALS=[
 {id:'rec',name:'Återhämtning',d:'Lugn rullning i zon 1, kroppen får vila.',z:1},
 {id:'end',name:'Endurance',d:'Lång jämn tid i zon 2. Bygger grundkondition.',z:2},
 {id:'tempo',name:'Tempo',d:'Längre block i zon 3 med korta vilor.',z:3},
 {id:'thr',name:'Tröskel',d:'8-minutersblock i zon 4, precis under syra.',z:4},
 {id:'vo2',name:'VO2-max',d:'Korta hårda intervaller i zon 5.',z:5},
 {id:'climb',name:'Backstyrka',d:'Låg kadens och tungt tryck, som i en riktig backe.',z:3},
 {id:'hills',name:'Backintervaller',d:'Hårt i zon 4 på rutternas brantaste partier, lugnt däremellan.',z:4},
 {id:'ftp',name:'FTP-test',d:'Rampstest: +20 W varje minut tills du inte orkar. Kräver watt från cykeln.',z:5}
];
const DURS=[30,45,60,75,90];
const RKINDS=[
 {id:'one',name:'Endagslopp',d:'Ett lopp uppför. Först till toppen vinner.'},
 {id:'tt',name:'Tempolopp',d:'Ensam mot klockan. Du kör mot en spökcyklist från ditt bästa försök.'},
 {id:'tour',name:'Etapplopp: Alperna',d:"Alpe d'Huez och Stelvio. Lägst sammanlagd tid vinner, bonussekunder till de tre första."},
 {id:'gt',name:'Grand Tour',d:'Alla berg som etapper. Gul tröja, bergspris, en lagkamrat som hjälper dig och trötthet mellan etapperna. Sparas mellan passen.'}
];
function getRT(){const k=S.rkind,r=ROUTES.find(x=>x.id===S.rroute)||ROUTES[0];
  if(k==='tt')return{id:'tt-'+r.id,name:'Tempolopp: '+r.name,stages:[r.id],tt:true};
  if(k==='tour')return{id:'tour',name:'Etapplopp: Alperna',stages:['adh','stelvio']};
  if(k==='gt')return{id:'gt',name:'Grand Tour',stages:GT_ORDER.filter(id=>ROUTES.some(x=>x.id===id)),gt:true};
  return{id:'one-'+r.id,name:'Endagslopp: '+r.name,stages:[r.id]}}
const DIFFS=[{id:'easy',name:'Lätt',f:.88},{id:'mid',name:'Medel',f:1.0},{id:'hard',name:'Svår',f:1.1}];
const TEAMS=[['#e8202a','#ffffff'],['#1d4fd8','#ffd200'],['#111111','#36c06a'],['#ffd200','#111111'],['#00a7e1','#ffffff'],['#7a1fa2','#ff8ad8']];
const sur=r=>r.name.split(' ').slice(1).join(' ')||r.name;
const NAMES=[['Luc Moreau','FR'],['Matteo Rinaldi','IT'],['Jonas Lindqvist','SE'],['Pablo Ibarra','ES'],['Tom de Vries','NL'],['Sam Keller','CH'],['Elia Bassi','IT'],['Yann Rivière','FR'],['Kasper Holm','DK'],['Diego Arroyo','CO'],['Nils Brandt','DE'],['Owen Gale','GB']];

let S={mode:'train',dur:60,goal:'end',src:'demo',pmax:185,prest:55,pkg:82,pftp:230,rkind:'one',rroute:'adh',diff:'mid',cam:0,sound:true,bign:false,name:'',voice:'ds'};
try{Object.assign(S,JSON.parse(localStorage.getItem('spin-settings')||'{}'))}catch(e){}
if(S.rtype&&!S.rkind0){const t=S.rtype;S.rkind=t==='tour'?'tour':t.startsWith('tt-')?'tt':'one';S.rroute=t.split('-')[1]||'adh';S.rkind0=1}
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
function buildPlan(goal,dur){
  const wu=dur>=45?10:8,cd=dur>=45?5:4,main=dur-wu-cd;
  const P=[seg('Uppvärmning',wu,[55,68],3,[85,95],'easy')];
  const reps=(w,r,mk)=>{const n=Math.max(1,Math.floor((main+r)/(w+r)));const extra=main-(n*w+(n-1)*r);
    for(let i=0;i<n;i++){P.push(mk(i,n));if(i<n-1)P.push(seg('Vila',r,[60,70],3,[85,95],'easy'))}
    if(extra>0)P.push(seg('Lugnt',extra,[60,70],3,[85,95],'easy'))};
  if(goal==='rec')P.push(seg('Lugn rullning',main,[50,60],2,[85,95]));
  else if(goal==='end')P.push(seg('Endurance',main,[62,70],4,[85,95]));
  else if(goal==='tempo')reps(12,3,(i,n)=>seg(`Tempo ${i+1}/${n}`,12,[72,80],5,[85,95]));
  else if(goal==='thr')reps(8,3,(i,n)=>seg(`Tröskel ${i+1}/${n}`,8,[82,89],7,[85,95]));
  else if(goal==='vo2')reps(3,3,(i,n)=>seg(`VO2 ${i+1}/${n}`,3,[90,96],9,[95,105]));
  else if(goal==='climb')reps(6,3,(i,n)=>seg(`Tungt tryck ${i+1}/${n}`,6,[75,84],6,[60,70]));
  else if(goal==='hills')P.push(seg('Backintervaller',main,[62,70],4,[85,95],'hills'));
  else if(goal==='ftp'){P.length=0;P.push(seg('Uppvärmning',6,[55,65],3,[85,95],'easy'));const w0=Math.max(60,Math.round(S.pftp*.45/10)*10);
    for(let i=0;i<30;i++){const w=w0+i*20,f=w/S.pftp;const s1=seg(`Steg ${i+1}: ${w} W`,1,[Math.min(94,Math.round(48+f*40)),Math.min(100,Math.round(55+f*40))],Math.min(10,Math.max(3,Math.round(2+f*6))),[85,100],'ramp');s1.w=w;P.push(s1)}
    P.push(seg('Nedvarvning',6,[50,62],2,[85,95],'easy'));return P}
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
  const ss=Math.max(S.prest,Math.min(S.pmax*1.03,m.hs+Math.max(-1.5,Math.min(2.5,m.sl))*28-drift));
  const hrr=(ss-S.prest)/Math.max(20,S.pmax-S.prest);
  let f=.2+.8*(hrr-.25)/.62;f=Math.max(.25,Math.min(1.35,f))*(1+R.effort*.5);
  const P=S.pftp*f;m.P=m.P==null?P:m.P+(P-m.P)*Math.min(1,dt/2);return m.P}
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
function gradeAt(d,dist){const i=Math.max(5,Math.min(d.ele.length-6,Math.floor(dist/10)));return (d.ele[i+5]-d.ele[i-5])/100}
function lerpArr(a,dist){const f=dist/10,i=Math.max(0,Math.min(a.length-2,Math.floor(f))),t=Math.max(0,Math.min(1,f-i));return a[i]+(a[i+1]-a[i])*t}

/* ---------- setup UI ---------- */
const VID={};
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
  const d=routeData[r.id];if(!d)return{score:0};
  const prevS=SURFK;setSurf(r.id);try{return routeFit0(r,goal,dur,d)}finally{SURFK=prevS;CRR=SURF[prevS].crr}
}
function routeFit0(r,goal,dur,d){
  const plan=buildPlan(goal,dur);let dist=0;
  for(const s of plan){const P=hrPower(S.pmax*(s.z[0]+s.z[1])/200,90);
    for(let k=0;k<s.sec;k+=10){dist=Math.min(d.total,dist+steadySpeed(P,gradeAt(d,dist),S.pkg)*10)}}
  const cover=dist/d.total;
  let score=100-Math.abs(1-cover)*70;
  if(goal==='climb'||goal==='thr'||goal==='vo2')score+=(r.steep-7.5)*12;
  if(goal==='hills')score+=(r.steep-7.5)*18;
  if(goal==='end'||goal==='tempo'||goal==='rec')score+=(d.total/1000-18)*1.2;
  score=Math.max(20,Math.min(99,Math.round(score)));
  const g=GOALS.find(x=>x.id===goal);
  let why=r.loop?(cover>=1?`Du hinner ett helt varv och fortsätter på nästa.`:`Du hinner cirka ${Math.round(cover*100)} % av varvet (${nf(dist/1000)} km) på ${dur} min i ${g.name.toLowerCase()}-tempo.`):cover>=1?`Du hinner upp, sedan rullar du vidare från dalen igen.`:`Du kommer cirka ${Math.round(cover*100)} % upp (${nf(dist/1000)} km) på ${dur} min i ${g.name.toLowerCase()}-tempo.`;
  const longR=d.total>17000,steepR=r.steep>=7.6;
  if(goal==='ftp')why='Rutten är bara kuliss, testet styrs av watt. Välj den du gillar.';
  else if(goal==='hills')why+=steepR?' Många branta partier, perfekt för backintervaller.':' Färre riktigt branta partier, intervallerna blir kortare.';
  else if(goal==='vo2'||goal==='thr'||goal==='climb')why+=steepR?' Brant, perfekt för hårda block.':' Lite flackare, bra men mindre intensiv.';
  else if(r.surf==='trail')why+=' Kurvig stig där farten är låg, du jobbar mer mot underlaget än mot backen.';
  else if(r.surf==='city')why+=' Platt och kort, bra för jämn kadens och lugnare pass.';
  else if(r.surf==='gravel')why+=' Grus ger tyngre rullmotstånd, varje meter kostar lite mer än på asfalt.';
  else why+=longR?' Lång och jämn, passar långa block.':' Kortare och brantare, kräver att du håller igen.';
  return{score,why};
}
function profileSVG(d,w,h,col){
  const n=120,pts=[];const lo=Math.min(...d.ele),hi=Math.max(...d.ele);
  for(let i=0;i<=n;i++){const k=Math.round(i/n*(d.ele.length-1));pts.push(`${(i/n*w).toFixed(1)},${(h-(d.ele[k]-lo)/(hi-lo)*(h-4)-2).toFixed(1)}`)}
  return `<svg class="prof-svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none"><polygon points="0,${h} ${pts.join(' ')} ${w},${h}" fill="${col}" opacity=".85"/></svg>`;
}
function routeOverlay(d){const p=[];for(let k=0;k<d.x.length;k+=6)p.push(`${(d.x[k]/d.size+.5)*100},${(.5-d.y[k]/d.size)*100}`);
  return `<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice" style="position:absolute;inset:0;width:100%;height:100%"><polyline points="${p.join(' ')}" fill="none" stroke="#ff6a2b" stroke-width="1.2" stroke-linejoin="round"/></svg>`}
const rStats=d=>{const lo=Math.min(...d.ele),hi=Math.max(...d.ele);return{lo,hi,km:nf(d.total/1000),gain:Math.round(hi-lo),avg:nf((hi-lo)/d.total*100)}};

function makeField(withMate){
  const df=DIFFS.find(x=>x.id===S.diff).f,base=S.pftp/(S.pkg-8)*df;
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const f=NAMES.slice(0,11).map(([name,nat],i)=>{const kg=58+rnd()*16;const wkg=base*(.88+rnd()*.24);
    return{name,nat,team:TEAMS[i%TEAMS.length],kg,m:kg+8,ftp:wkg*kg,wkg,wp:14000+rnd()*12000,agg:.2+rnd()*.8,ai:true}});
  if(withMate){const kg=70,wkg=S.pftp/(S.pkg-8)*1.06;f.push({name:'Erik Sandberg',nat:'SE',team:['#ff6a2b','#222222'],kg,m:kg+8,ftp:wkg*kg,wkg,wp:20000,agg:0,ai:true,mate:true})}
  return f;
}

/* ---------- history ---------- */
const SRCN={demo:'Demo',hr:'Puls',power:'Wattmätare',cad:'Kadens'};
const PSRC={demo:'demo','live':'power','från kadens':'cad','från puls':'hr'};
const KN={train:'Träning',race:'Lopp',tt:'Tempolopp',ftp:'FTP-test'};
const H={grp:'',met:'',all:false};
const getLog=()=>LS.get('spin-log',[]);
const rName=id=>(ROUTES.find(r=>r.id===id)||{}).name||id||'';
const gName=id=>(GOALS.find(g=>g.id===id)||{}).name||id||'';
const isTest=e=>e.test!=null?!!e.test:e.src==='demo'||!!e.fast;
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
const sDate=e=>new Date(e.date).toLocaleDateString('sv-SE',{day:'numeric',month:'short'});
// Två pass samma dag skiljs åt med klockslag
const sDates=(a,b)=>b&&sDate(a)===sDate(b)?[a,b].map(e=>new Date(e.date).toLocaleTimeString('sv-SE',{hour:'2-digit',minute:'2-digit'})):[sDate(a),b?sDate(b):''];
const sTitle=e=>e.kind==='train'?(e.goal?gName(e.goal):e.note||'Träning'):KN[e.kind]||e.kind;
// Pass i samma grupp går att jämföra med varandra: samma träningsmål, eller samma rutt i samma sorts lopp
const grpOf=e=>e.kind==='train'?(e.goal?'train:'+e.goal:''):e.kind==='ftp'?'ftp':e.kind+':'+e.route;
const grpName=k=>{const[a,b]=k.split(':');return a==='train'?gName(b):a==='ftp'?'FTP-test':`${KN[a]} ${rName(b)}`};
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
  const at=new Map(R.rec.map(r=>[r[0],r[1]])),near=t=>{for(const d of[0,-1,1,-2,2]){const v=at.get(t+d);if(v>0)return v}return 0};
  const drops=[];let t=0;
  R.plan.forEach((s,i)=>{t+=s.sec;const n=R.plan[i+1];if(s.kind!=='work'||!n||n.kind!=='easy'||n.sec<60)return;
    const a=near(t),b=near(t+60);if(a>=S.pmax*.7&&b)drops.push(a-b)});
  return drops.length?Math.round(mean(drops)):null}
function curve(rec){const n=Math.max(1,Math.ceil(rec.length/180)),h=[],p=[];
  for(let i=0;i<rec.length;i+=n){const a=rec.slice(i,i+n),hr=a.map(r=>r[1]).filter(x=>x>0);h.push(Math.round(mean(hr)));p.push(Math.round(mean(a.map(r=>r[3]))))}
  return{s:n,h,p}}
function sessionEntry(ab){
  const T=rideStats(R.kind==='train'?gName(R.goal):R.tt?'Tempolopp':TOUR.rt.name);
  const src=S.src==='demo'?'demo':Object.entries(R.srcN||{hr:1}).sort((a,b)=>b[1]-a[1])[0][0];
  const e={date:new Date().toISOString(),kind:R.goal==='ftp'?'ftp':R.tt?'tt':R.kind,route:R.id,dur:Math.round(R.me.done?R.me.time:T.dur),dist:Math.round(T.dist),avgP:T.avgP,avgHr:T.avgHr,maxHr:T.maxHr,gain:Math.round(T.gain),src,ftp:S.pftp,c:curve(T.rec)};
  if(T.avgCad&&(src==='demo'||src==='cad'||fresh('cad')))e.avgCad=T.avgCad;
  if(R.kind==='train'){e.goal=R.goal;const h=hrRecovery();if(h!=null)e.hrr=h}
  if(R.ftpRes)e.note='FTP '+R.ftpRes+' W';
  if(R.kind==='race'&&!R.tt&&TOUR.rt.stages.length>1)e.note=`${TOUR.rt.name}, etapp ${TOUR.stage+1}`;
  if(R.fast)e.fast=1;if(ab)e.ab=1;
  return e}
// Sparar passet som just kördes. Anropas innan R nollas. Ger tillbaka det sparade passet, eller null.
function logSession(ab){
  LS.set('spin-draft',null);if(R.t<=60||!R.rec.length)return null;
  const e=sessionEntry(ab);const L=getLog();L.push(e);
  try{navigator.storage?.persist?.().catch(()=>{})}catch(x){}
  return saveLog(L)?e:null}
function migrateHistory(){
  // Ett pass som aldrig avslutades (sidan stängdes eller laddades om) sparas som avbrutet
  const dr=LS.get('spin-draft',null);if(dr&&dr.date){const L=getLog();L.push(dr);saveLog(L);LS.set('spin-draft',null)}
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
  time:{n:'Tid',get:e=>e.dur,f:fmt,d:'Tid till toppen. Lägre är snabbare.'},
  hrr:{n:'Återhämtning',get:e=>e.hrr,f:v=>Math.round(v)+' slag',d:'Så många slag faller pulsen första minuten efter ett hårt block. Stiger siffran över tid är det ett tecken på bättre kondition.'},
  hr:{n:'Snittpuls',get:e=>e.avgHr,f:v=>Math.round(v)+' slag/min',d:'Snittpuls för hela passet.'},
  watt:{n:'Snittwatt',get:e=>e.src==='power'?e.avgP:0,f:v=>Math.round(v)+' W',d:'Bara pass med riktig wattmätare.'}};
const metsFor=(k,L)=>(k.startsWith('train')?['hrr','watt','hr']:['time','watt','hr']).filter(m=>L.some(e=>METS[m].get(e)>0));
function ticks(lo,hi,time){const steps=time?[5,10,15,30,60,120,300,600,1200]:[1,2,5,10,20,50,100,200];
  const st=steps.find(s=>(hi-lo)/s<=4)||steps[steps.length-1];const a=[];for(let v=Math.floor(lo/st)*st;v<hi+st;v+=st)a.push(v);return a}
function trendSVG(E,m){const v=E.map(m.get),tk=ticks(Math.min(...v),Math.max(...v)+.01,m===METS.time),lo=tk[0],hi=tk[tk.length-1];
  const X=i=>E.length===1?190:52+i/(E.length-1)*276,Y=x=>124-(x-lo)/(hi-lo)*98,tl=x=>m===METS.time?fmt(x):x,n=E.length-1;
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
   ${trendSVG(E,m)}<p class="hsum">${E.length>1?`${m.n}: ${m.f(a)} första gången, ${m.f(b)} senast (${sg}${mk==='time'?fmt(Math.abs(df)):Math.round(Math.abs(df))}).`:'Kör samma pass en gång till, så ser du skillnaden här.'}</p>
   <p class="note">${m.d}${mk==='time'&&E.some(e=>e.src==='hr')?' I pulsläget räknas farten fram från pulsen, så tiden visar hur hårt du tog i snarare än hur stark du är.':''} Tryck på en punkt för att öppna passet.</p></div>`}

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
  const est=e=>e.avgP?`${e.avgP} W${e.src==='power'?'':'*'}`:'–';
  const rows=[['Tid',e=>e.dur,fmt],['Distans',e=>e.dist/1000,v=>nf(v)+' km'],['Höjdmeter',e=>Math.round(e.gain),v=>v+' m'],['Snittpuls',e=>e.avgHr,v=>v],['Maxpuls',e=>e.maxHr,v=>v],['Återhämtning',e=>e.hrr,v=>v+' slag'],['Snittwatt',e=>e.avgP,null],['Kadens',e=>e.avgCad,v=>v]];
  const val=(r,e)=>r[2]?(r[1](e)>0?r[2](r[1](e)):'–'):est(e);
  const diff=r=>{const x=r[1](a),y=r[1](b);if(!(x>0&&y>0)||(!r[2]&&a.src!==b.src))return'';const d=x-y;if(Math.abs(d)<.05)return'=';return(d>0?'+':'−')+(r[2]?r[2](Math.abs(d)):Math.abs(d)+' W')};
  const show=rows.filter(r=>r[1](a)>0||(b&&r[1](b)>0));
  return `<table class="res cmp"><tr><th></th><th>${b?sDates(a,b)[0]:'Passet'}</th>${b?`<th>${sDates(a,b)[1]}</th><th>Skillnad</th>`:''}</tr>${show.map(r=>`<tr><td>${r[0]}</td><td>${val(r,a)}</td>${b?`<td>${val(r,b)}</td><td>${diff(r)}</td>`:''}</tr>`).join('')}</table>${[a,b].some(e=>e&&e.avgP&&e.src!=='power')?`<p class="note">* Watten är uppskattad${a.src==='hr'?' från pulsen':''}, inte uppmätt.</p>`:''}`}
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
  $('sumbox').innerHTML=`<h2>${esc(sTitle(e))}</h2><div style="color:var(--mute)">${new Date(e.date).toLocaleDateString('sv-SE',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · ${esc(rName(e.route))}${e.src?' · '+SRCN[e.src]:''}${e.ab?' · avbrutet':''}${e.fast?' · framspolat':''}</div>
   ${opts.length?`<label class="csel">Jämför med<select data-hc="${esc(e.date)}"><option value="">Inget</option>${same.length?`<optgroup label="Samma sorts pass">${same.map(op).join('')}</optgroup>`:''}${rest.length?`<optgroup label="Andra pass">${rest.map(op).join('')}</optgroup>`:''}</select></label>`:''}
   ${cmpTable(e,b)}${hrChart(e,b)}
   ${isTest(e)?'<p class="note">Det här passet räknas inte in i din utveckling.</p>':''}
   <div class="btns"><button data-ht="${esc(e.date)}">${isTest(e)?'Räkna med passet':'Räkna inte med'}</button><button data-hx="${esc(e.date)}">Radera passet</button><button id="sesX" class="pri">Stäng</button></div>`;
  $('summary').classList.remove('hide');if(other==null)$('summary').scrollTop=0;bindHrChart(e,b)}
function closeSession(){$('summary').classList.add('hide');renderHist()}
document.addEventListener('click',e=>{const g=e.target.closest&&e.target.closest('[data-dot]');if(g)openSession(g.dataset.dot)});

/* --- säkerhetskopia --- */
const bakKeys=()=>['spin-log','spin-ftp',...ROUTES.flatMap(r=>[ttKey(r.id),ttKey(r.id,true)])];
async function exportBackup(){
  const data={};bakKeys().forEach(k=>{const v=LS.get(k,null);if(v)data[k]=v});
  const prof={};['pmax','prest','pkg','pftp','name'].forEach(k=>prof[k]=S[k]);
  const day=new Date().toLocaleDateString('sv-SE');
  const ok=await shareFile(new Blob([JSON.stringify({app:'spinning',v:1,date:new Date().toISOString(),prof,data})],{type:'application/json'}),`spinning-historik-${day}.json`,'Säkerhetskopian sparas bland dina hämtade filer.');
  if(ok){LS.set('spin-bak',day);renderHist()}}
// Filen kommer utifrån: ta bara med kända fält, med rätt typ
const num=x=>Number.isFinite(+x)?+x:0,str=(x,n=60)=>String(x??'').slice(0,n),isDate=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d[\dT:.Z-]*$/.test(x)&&!isNaN(Date.parse(x));
function cleanEntry(e){if(!e||!isDate(e.date)||!KN[e.kind]||!ROUTES.some(r=>r.id===e.route))return null;
  const o={date:e.date,kind:e.kind,route:e.route};['dur','dist','avgP','avgHr','maxHr','gain','ftp','avgCad','hrr','fast','ab','test'].forEach(k=>{if(e[k]!=null)o[k]=num(e[k])});
  if(SRCN[e.src])o.src=e.src;if(GOALS.some(g=>g.id===e.goal))o.goal=e.goal;if(e.note)o.note=str(e.note);
  if(e.c&&Array.isArray(e.c.h))o.c={s:Math.max(1,num(e.c.s)),h:e.c.h.slice(0,400).map(num),p:(Array.isArray(e.c.p)?e.c.p:[]).slice(0,400).map(num)};return o}
function cleanTT(h){if(!h||!(num(h.time)>0)||!isDate(h.date))return null;const o={time:num(h.time),date:h.date,avgP:num(h.avgP),avgHr:num(h.avgHr),src:str(h.src,8)};if(Array.isArray(h.trace))o.trace=h.trace.slice(0,20000).map(num);return o}
async function importBackup(file){
  try{const o=JSON.parse(await file.text());if(!o||o.app!=='spinning'||!o.data)throw 0;const D=o.data,arr=x=>Array.isArray(x)?x:[];
    const L=getLog(),empty=!L.length,have=new Set(L.map(e=>e.date)),add=arr(D['spin-log']).map(cleanEntry).filter(e=>e&&!have.has(e.date));
    if(!saveLog([...L,...add].sort((a,b)=>a.date<b.date?-1:1)))return;
    const F=LS.get('spin-ftp',[]),fk=new Set(F.map(f=>f.date+f.ftp));arr(D['spin-ftp']).forEach(f=>{if(f&&isDate(f.date)&&num(f.ftp)>0&&!fk.has(f.date+f.ftp))F.push({date:f.date,ftp:num(f.ftp)})});LS.set('spin-ftp',F.sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0));
    for(const r of ROUTES)for(const test of[false,true]){const n=D[ttKey(r.id,test)];if(!n)continue;const c=ttLoad(r.id,test),hk=new Set(c.hist.map(h=>h.date+h.time));
      const nb=cleanTT(n.best),hist=[...c.hist,...arr(n.hist).map(cleanTT).filter(h=>h&&!hk.has(h.date+h.time))].sort((a,b)=>a.date<b.date?-1:a.date>b.date?1:0).slice(-30);
      ttSave(r.id,{best:nb&&(!c.best||nb.time<c.best.time)?nb:c.best,hist},test)}
    if(empty&&o.prof){['pmax','prest','pkg','pftp'].forEach(k=>{if(num(o.prof[k])>0)S[k]=num(o.prof[k])});if(o.prof.name)S.name=str(o.prof.name,24);save()}
    renderSetup();toast(add.length?`${add.length} pass inlästa.`:'Alla pass i filen fanns redan här.');
  }catch(e){toast('Filen gick inte att läsa. Välj en säkerhetskopia från den här appen.')}}

function renderHist(){$('hist').innerHTML=histHTML()}
function histHTML(){
  const L=getLog(),G=L.filter(e=>!isTest(e)),F=LS.get('spin-ftp',[]),now=Date.now();
  const sum=days=>{const a=G.filter(e=>now-Date.parse(e.date)<days*864e5);return{n:a.length,t:a.reduce((x,e)=>x+(e.dur||0),0),km:a.reduce((x,e)=>x+(e.dist||0),0)/1000,hm:a.reduce((x,e)=>x+(e.gain||0),0)}};
  const w=sum(7),m=sum(28);
  let h=`<div class="sgrid hist"><div><span>Senaste 7 dagarna</span><b>${w.n} pass</b><small>${fmt(w.t)} · ${nf(w.km,0)} km · ${Math.round(w.hm)} hm</small></div><div><span>Senaste 28 dagarna</span><b>${m.n} pass</b><small>${fmt(m.t)} · ${nf(m.km,0)} km · ${Math.round(m.hm)} hm</small></div><div><span>FTP nu</span><b>${S.pftp} W</b><small>${nf(S.pftp/(S.pkg-8),2)} W/kg</small></div></div>`;
  h+=trendHTML(L);
  // weekly bars, 8 weeks
  const wk=[];for(let i=7;i>=0;i--){const a=G.filter(e=>{const d=(now-Date.parse(e.date))/864e5;return d>=i*7&&d<(i+1)*7});wk.push(a.reduce((x,e)=>x+(e.dur||0),0)/60)}
  const mx=Math.max(30,...wk);
  h+=`<div class="hcharts"><div><h4>Träningstid per vecka (min)</h4><svg viewBox="0 0 320 110" class="hsvg">${wk.map((v,i)=>`<rect x="${10+i*39}" y="${92-v/mx*78}" width="24" height="${Math.max(1,v/mx*78)}" rx="3" fill="${i===7?C2:C1}"/><text x="${22+i*39}" y="106" text-anchor="middle">${i===7?'nu':'-'+(7-i)}</text>${v?`<text class="v" x="${22+i*39}" y="${88-v/mx*78}" text-anchor="middle">${Math.round(v)}</text>`:''}`).join('')}</svg></div>`;
  if(F.length>1){const lo=Math.min(...F.map(x=>x.ftp))-10,hi=Math.max(...F.map(x=>x.ftp))+10;const X=i=>10+i/(F.length-1)*300,Y=v=>95-(v-lo)/(hi-lo)*80;
    h+=`<div><h4>FTP över tid</h4><svg viewBox="0 0 320 110" class="hsvg"><polyline points="${F.map((f,i)=>X(i)+','+Y(f.ftp)).join(' ')}" fill="none" stroke="${C1}" stroke-width="2"/>${F.map((f,i)=>`<circle cx="${X(i)}" cy="${Y(f.ftp)}" r="4" fill="${C1}"><title>${f.date}: ${f.ftp} W</title></circle>`).join('')}<text x="${X(0)}" y="108">${F[0].date} · ${F[0].ftp} W</text><text x="${X(F.length-1)}" y="108" text-anchor="end">${F[F.length-1].date} · ${F[F.length-1].ftp} W</text></svg></div>`}
  else if(F.length===1)h+=`<div><h4>FTP över tid</h4><p class="note">Första mätningen: <b>${F[0].ftp} W</b> (${F[0].date}). Kurvan ritas när du har testat igen.</p></div>`;
  else h+=`<div><h4>FTP över tid</h4><p class="note">Gör ett FTP-test (under Träna) eller ändra FTP i profilen, så ritas kurvan här.</p></div>`;
  h+='</div>';
  const pbs=ROUTES.map(r=>({r,b:ttLoad(r.id,false).best})).filter(x=>x.b);
  if(pbs.length)h+=`<h4>Personbästa, tempolopp</h4><div class="pbs">${pbs.map(x=>`<span><b>${fmt(x.b.time)}</b>${x.r.name} · ${esc(x.b.date)}</span>`).join('')}</div>`;
  if(L.length){const rows=L.slice().reverse();
    h+=`<h4>Dina pass (tryck för att öppna och jämföra)</h4><div class="hlist">${(H.all?rows:rows.slice(0,8)).map(e=>`<button class="hrow${isTest(e)?' t':''}" data-hs="${esc(e.date)}"><span>${sDate(e)}</span><div><b>${esc(sTitle(e))}</b><small>${esc(rName(e.route))}${e.kind!=='train'&&e.note?' · '+esc(e.note):''}${isTest(e)?` · ${e.src==='demo'?'demo':'räknas inte'}`:''}${e.ab?' · avbrutet':''}</small></div><em>${fmt(e.dur||0)}<small>${e.avgHr?'puls '+e.avgHr:''}</small></em></button>`).join('')}</div>`}
  else h+='<p class="note">Inga pass sparade än. Varje pass längre än en minut sparas här automatiskt, även om du avbryter.</p>';
  const bk=LS.get('spin-bak',null);
  h+=`<div class="row" style="margin-top:10px">${L.length>8?`<button class="vbtn" id="histAll">${H.all?'Visa färre':`Visa alla ${L.length}`}</button>`:''}${L.length?'<button class="vbtn" id="bakB">Säkerhetskopiera</button>':''}<label class="vbtn bak">Läs in kopia<input type="file" id="bakF" accept=".json,application/json"></label>${L.length?'<button class="vbtn" id="histClr">Rensa historiken</button>':''}</div>
  <p class="note">Passen ligger bara i den här webbläsaren på den här enheten och kan försvinna om appen eller webbdata raderas. ${L.length?`Senaste säkerhetskopia: ${bk?esc(bk):'ingen än'}.`:''} Demo och framspolade pass räknas inte in.</p>`;
  return h;
}
function renderSetup(){
  document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',S.mode===b.dataset.m));
  $('trainUI').classList.toggle('hide',S.mode!=='train');$('raceUI').classList.toggle('hide',S.mode!=='race');
  $('durs').innerHTML=DURS.map(d=>`<button class="chip" data-d="${d}" aria-pressed="${S.dur===d}">${d} min</button>`).join('');
  $('goals').innerHTML=GOALS.map(g=>`<button class="goal" data-g="${g.id}" aria-pressed="${S.goal===g.id}"><b><i style="background:${ZHEX[g.z-1]}"></i>${g.name}</b><span>${g.d}</span></button>`).join('');
  const plan=buildPlan(S.goal,S.dur),tot=plan.reduce((a,s)=>a+s.sec,0);
  $('planbar').innerHTML=plan.map(s=>`<div style="flex:${s.sec};background:${ZHEX[zoneOf((s.z[0]+s.z[1])/2)]};opacity:${s.kind==='easy'?.55:1}"></div>`).join('');
  const work=plan.filter(s=>s.kind!=='easy');
  $('durs').classList.toggle('dim',S.goal==='ftp');
  $('planlbl').innerHTML=S.goal==='ftp'?`<span>Start ${work[0].w} W, +20 W per minut tills du inte orkar. FTP = 75 % av bästa minuten.</span><span>ca 20–35 min</span>`:
    S.goal==='hills'?`<span>Zon 4 på partier över ca 7,5 %, zon 2 däremellan · RPE 7 i backarna</span><span>${Math.round(tot/60)} min</span>`:
    `<span>${work.length>1?work.length+' block':work[0].name} · ${work[0].z[0]}–${work[0].z[1]} % av maxpuls · RPE ${work[0].rpe}</span><span>${Math.round(tot/60)} min</span>`;
  $('srcs').innerHTML=[['demo','Demo','Simulerad data. Styr ansträngningen med knappar eller piltangenter.'],['hr','Bara puls','Ingen wattmätare behövs. Koppla pulsbandet eller Fenix 6 ("Sänd puls"), så räknas watten fram från pulsen.'],['ble','Bluetooth','Technogym-cykel eller effektmätare (watt och kadens), pulsband eller Fenix 6 med "Sänd puls", kadenssensor.']]
   .map(([k,n,d])=>`<button class="goal" data-s="${k}" aria-pressed="${S.src===k}"><b>${n}</b><span>${d}</span></button>`).join('');
  $('bleBox').classList.toggle('hide',S.src==='demo');
  $('devs').innerHTML=sensor.devs.map(n=>`<span>${esc(n)}</span>`).join('');
  $('srcnote').textContent=S.src==='hr'?'Tryck Anslut enhet och välj pulsbandet eller klockan (på Fenix 6: håll UP, Inställningar, Sensorer och tillbehör, Handledspuls, Sänd puls). Watten räknas fram från din vilopuls, maxpuls och FTP i profilen, så håll dem aktuella. Pulsen ligger några sekunder efter, så spurter och attacker kommer lite trögt. Fortsätt trampa så rullar du framåt; tappar appen pulsen pausas passet. FTP-testet kräver riktig watt.':S.src==='ble'?'Anslut en enhet i taget. Webbläsarens Bluetooth fungerar i Chrome på Android och dator, men inte på iPhone eller iPad. Utan wattdata räknas watten fram från kadens och motståndet du ställer in i appen (samma nivå som ratten på cykeln).':'';
  ['pmax','prest','pkg','pftp','pname'].forEach(k=>{const key=k==='pname'?'name':k;if(document.activeElement!==$(k))$(k).value=S[key]});
  $('hist').innerHTML=histHTML();
  $('voices').innerHTML=[['ds','Engelsk sportchef','Taktik, varningar och pepp, som från teambilen'],['sv','Svensk speaker','Korta besked på svenska'],['off','Ingen röst','Bara publikljud']].map(([k,n,d])=>`<button class="goal" data-vo="${k}" aria-pressed="${S.voice===k}"><b>${n}</b><span>${d}</span></button>`).join('');
  // routes
  const list=ROUTES.map(r=>({r,f:routeFit(r,S.goal,S.dur)})).sort((a,b)=>b.f.score-a.f.score);
  $('routes').innerHTML=list.map(({r,f},i)=>{const d=routeData[r.id];
    if(!d)return `<div class="route"><div class="body"><h3>${r.name}</h3><div class="where">${routeErr[r.id]?'Kunde inte laddas':'Laddar …'}</div></div></div>`;
    const st=rStats(d);
    return `<div class="route"><div class="pic" style="background-image:url(data/${r.id}-thumb.jpg)">${routeOverlay(d)}<span class="fit ${i===0?'top':''}">${i===0?'Bäst för ditt pass · ':''}${f.score} % match</span></div>
    <div class="body"><h3>${r.name}${r.surf?` <span class="surf ${r.surf}">${SURF[r.surf].name}</span>`:''}</h3><div class="where">${r.where} · ${r.tag}</div>
    <div class="stats"><span><b>${st.km} km</b>längd</span><span><b>${st.gain} m</b>stigning</span><span><b>${st.avg} %</b>snitt</span><span><b>${Math.round(st.hi)} m</b>topp</span></div>
    ${profileSVG(d,300,46,i===0?'#ff6a2b':'#5d6e66')}<div>${f.why}</div>${vidPicker(r.id)}
    <button class="go" data-r="${r.id}">Starta ${r.name}${VID[r.id]?' med film':''}</button></div></div>`}).join('');
  // race
  $('rtypes').innerHTML=RKINDS.map(t=>`<button class="goal" data-rk="${t.id}" aria-pressed="${S.rkind===t.id}"><b>${t.name}</b><span>${t.d}</span></button>`).join('');
  const oneR=S.rkind==='one'||S.rkind==='tt';$('rrouteS').classList.toggle('hide',!oneR);
  $('rroutes').innerHTML=ROUTES.map(r=>{const pb=ttLoad(r.id).best;return `<button class="chip" data-rr="${r.id}" aria-pressed="${S.rroute===r.id}">${r.name}${S.rkind==='tt'&&pb?' · PB '+fmt(pb.time):''}</button>`}).join('');
  $('chal').innerHTML=CHAL?`<div class="chal"><b>Utmaning från ${esc(CHAL.n||'en vän')}</b><span>${esc((ROUTES.find(r=>r.id===CHAL.r)||{}).name||CHAL.r)} på ${fmt(CHAL.t)}. Kör tempolopp mot vännens spökcyklist och slå tiden.</span><div class="row"><button class="go" id="chalGo">Anta utmaningen</button><button class="vbtn" id="chalX">Ta bort</button></div></div>`:'';
  const sv=LS.get('spin-tour',null),rtNow=getRT();
  $('raceGo').textContent=sv&&sv.rtId===rtNow.id?'Starta om från etapp 1':'Starta loppet';
  $('contBox').innerHTML=sv&&sv.rtId===rtNow.id?`<button class="go" id="contGo" style="width:100%;max-width:420px;margin-bottom:10px">Fortsätt: etapp ${sv.stage+1} av ${rtNow.stages.length} (${esc(ROUTES.find(r=>r.id===rtNow.stages[sv.stage]).name)})</button>`:'';
  $('diffs').innerHTML=DIFFS.map(t=>`<button class="chip" data-df="${t.id}" aria-pressed="${S.diff===t.id}">${t.name}</button>`).join('');
  const rt=getRT();
  $('stages').innerHTML=rt.stages.map((id,i)=>{const r=ROUTES.find(x=>x.id===id),d=routeData[id];if(!d)return'';const st=rStats(d);
    return `<div><div style="height:110px;background:url(data/${id}-thumb.jpg) center/cover;position:relative">${routeOverlay(d)}</div><p><b>${rt.stages.length>1?'Etapp '+(i+1)+': ':''}${r.name}</b>${st.km} km · ${st.gain} hm · ${st.avg} % snitt</p></div>`}).join('');
  $('field').innerHTML=(rt.tt?'<p class="note" style="grid-column:1/-1">Tempolopp körs ensam mot klockan.</p>':makeField(rt.gt).sort((a,b)=>b.wkg-a.wkg).map(r=>`<div${r.mate?' style="outline:1px solid var(--acc)"':''}><i style="background:linear-gradient(${r.team[0]} 60%,${r.team[1]} 60%)"></i><b>${r.name}</b><span>${r.mate?'Din lagkamrat · ':r.nat+' · '}${nf(r.wkg,1)} W/kg</span></div>`).join(''))+
    `<div style="outline:1px solid var(--acc)"><i style="background:var(--acc)"></i><b>Du</b><span>${nf(S.pftp/(S.pkg-8),1)} W/kg</span></div>`;
  const top=S.mode==='race'?rt.stages[0]:list[0].r.id;
  $('hero').style.backgroundImage=`url(data/${top}-sat.jpg)`;
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const ds=b.dataset;
  if(ds.m){S.mode=ds.m;save();renderSetup()}
  else if(ds.d){S.dur=+ds.d;save();renderSetup()}
  else if(ds.g){S.goal=ds.g;save();renderSetup()}
  else if(ds.s){S.src=ds.s;save();renderSetup()}
  else if(ds.vo){S.voice=ds.vo;save();renderSetup();if(S.voice==='ds'){audioInit();setTimeout(()=>{if(enVoice||'speechSynthesis' in window)speakEn("Hello! I'll be in the car behind you. Let's race.")},150)}else if(S.voice==='sv'){audioInit();S.sound&&setTimeout(()=>{const u=new SpeechSynthesisUtterance('Hej! Nu kör vi.');u.lang='sv-SE';if(svVoice)u.voice=svVoice;speechSynthesis.speak(u)},150)}}
  else if(ds.rk){S.rkind=ds.rk;save();renderSetup()}
  else if(ds.rr){S.rroute=ds.rr;save();renderSetup()}
  else if(b.id==='chalGo'){S.rkind='tt';S.rroute=CHAL.r;save();startRace()}
  else if(b.id==='chalX'){CHAL=null;history.replaceState(null,'',location.pathname+location.search);renderSetup()}
  else if(b.id==='contGo')resumeTour();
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
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.hc)openSession(t.dataset.hc,t.value);
  if(t.id==='bakF'&&t.files[0]){importBackup(t.files[0]);t.value=''}
  if(t.dataset.v&&t.files[0])addVideo(t.dataset.v,t.files[0]);
  if(t.dataset.vs){const v=VID[t.dataset.vs];v.start=Math.max(0,Math.min(+t.value,v.dur-1))}
  if(t.dataset.ve){const v=VID[t.dataset.ve];v.end=Math.max(v.start+1,Math.min(+t.value,v.dur))}
});
['pmax','prest','pkg','pftp'].forEach(k=>$(k).addEventListener('change',()=>{const v=+$(k).value;if(v>0){S[k]=v;save();
  if(k==='pftp'){const h=LS.get('spin-ftp',[]);h.push({date:new Date().toISOString().slice(0,10),ftp:v});LS.set('spin-ftp',h)}renderSetup()}}));
$('pname').addEventListener('change',()=>{S.name=$('pname').value.trim().slice(0,24);save()});
$('raceGo').onclick=()=>startRace();

/* ---------- sensors ---------- */
const sensor={hr:null,cad:null,power:null,devs:[],lastCrank:null,lastPCrank:null};
const fresh=k=>sensor[k]!=null&&performance.now()-(sensor[k+'T']||0)<4000;
const emsg=e=>(e&&(e.message||e.name))||String(e);
const U16=h=>`0000${h}-0000-1000-8000-00805f9b34fb`;
const diag={lines:[],ch:{}};
const hex=v=>{let o=[];for(let i=0;i<Math.min(v.byteLength,20);i++)o.push(v.getUint8(i).toString(16).padStart(2,'0'));return o.join(' ')};
function dlog(t){diag.lines.push(new Date().toLocaleTimeString('sv-SE')+' '+t);if(diag.lines.length>30)diag.lines.shift();renderDiag()}
function renderDiag(){const el=$('diag');if(!el||S.src==='demo')return;
  const live=`<b>Live:</b> watt ${fresh('power')?sensor.power:'–'} · kadens ${fresh('cad')?Math.round(sensor.cad):'–'} · puls ${fresh('hr')?sensor.hr:'–'}`;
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
    toast(got.size?'Ansluten: '+name+(got.has('puls')&&got.size===1?'. Pulsen syns under Live.':'. Trampa så syns watt och kadens under Live.'):'Ansluten till '+name+' men inga kända datakällor. Skicka en skärmbild på diagnosrutan.');renderSetup();
    setTimeout(()=>{const tot=Object.entries(diag.ch).filter(([k])=>k.startsWith(name.slice(0,14))).reduce((a,[,c])=>a+c.n,0);dlog(tot?`${tot} paket mottagna från ${name}`:`Inga paket från ${name} på 8 s. `+(got.has('puls')?'Fukta bandets elektroder och sätt det på bröstet.':'Trampa och kontrollera att konsolen är i Bluetooth-läge.'))},8000);
  }catch(e){toast('Ingen enhet ansluten: '+emsg(e));dlog('Fel: '+emsg(e))}
}
$('addDev').onclick=()=>connectBLE(false);$('addAll').onclick=()=>connectBLE(true);

/* ---------- world loading ---------- */
const assets={};
async function b64u16(url){const t=(await (await fetch(url)).text()).trim();const raw=atob(t);const b=new Uint8Array(raw.length);for(let k=0;k<raw.length;k++)b[k]=raw.charCodeAt(k);return new Uint16Array(b.buffer)}
function loadImg(url){return new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url})}
async function loadWorld(id){
  if(assets[id])return assets[id];
  const [dem,odem,img,oimg]=await Promise.all([b64u16(`data/${id}-dem.txt`),b64u16(`data/${id}-outer-dem.txt`),loadImg(`data/${id}-sat.jpg`),loadImg(`data/${id}-outer-sat.jpg`)]);
  return assets[id]={dem,odem,img,oimg};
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
function buildWorld(id,d,A){
  setSurf(id);
  initRenderer();
  scene=new THREE.Scene();
  const horizon=new THREE.Color(0xcfdde6);
  scene.fog=new THREE.Fog(horizon,1500,d.size*3.2);
  camera=new THREE.PerspectiveCamera(60,1,.5,120000);
  // sky dome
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
  scene.add(sunL);scene.add(sunL.target);
  const detail=noiseTex();detail.wrapS=detail.wrapT=THREE.RepeatWrapping;detail.encoding=THREE.LinearEncoding;
  const N=d.N,size=d.size;
  W={...W,d,N,size,dem:new Float32Array(A.dem.length)};
  for(let i=0;i<A.dem.length;i++)W.dem[i]=A.dem[i]/2;
  // road heights: smoothed terrain along the route
  const n=d.x.length,rh=new Float32Array(n);
  for(let i=0;i<n;i++)rh[i]=terrainH(d.x[i],d.y[i]);
  for(let pass=0;pass<3;pass++){const c=rh.slice();for(let i=0;i<n;i++){let s=0,k=0;for(let j=-4;j<=4;j++){const q=i+j;if(q>=0&&q<n){s+=c[q];k++}}rh[i]=s/k}}
  W.rh=rh;
  // carve terrain under the road
  const cell=size/(N-1);
  for(let i=0;i<n;i+=1){const gx=(d.x[i]/size+.5)*(N-1),gy=(.5-d.y[i]/size)*(N-1);
    for(let a=Math.floor(gx)-3;a<=Math.ceil(gx)+3;a++)for(let b=Math.floor(gy)-3;b<=Math.ceil(gy)+3;b++){if(a<0||b<0||a>=N||b>=N)continue;
      const dx=(a-gx)*cell,dy=(b-gy)*cell,dist=Math.hypot(dx,dy);const r0=(SURFK==='trail'?1.5:SURFK==='gravel'?3.5:SURFK==='city'?4.5:6)+cell*.75,r1=r0+cell*1.2;if(dist>r1)continue;const k=b*N+a;
      const t=Math.max(0,Math.min(1,(dist-r0)/(r1-r0)));const target=rh[i]-.8;W.dem[k]=Math.min(W.dem[k],target+(W.dem[k]-target)*t*t)}}
  // inner terrain
  const tex=new THREE.Texture(A.img);tex.needsUpdate=true;tex.encoding=THREE.sRGBEncoding;tex.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const geo=new THREE.PlaneGeometry(size,size,N-1,N-1);geo.rotateX(-Math.PI/2);
  const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,W.dem[i]);geo.computeVertexNormals();
  const ter=new THREE.Mesh(geo,terrainMaterial(tex,size,detail));ter.receiveShadow=true;scene.add(ter);
  // outer terrain (to the horizon)
  const on=200,osz=size*3;const otex=new THREE.Texture(A.oimg);otex.needsUpdate=true;otex.encoding=THREE.sRGBEncoding;
  const og=new THREE.PlaneGeometry(osz,osz,on-1,on-1);og.rotateX(-Math.PI/2);const op=og.attributes.position;
  for(let i=0;i<op.count;i++){let h=A.odem[i]/2-500;const x=op.getX(i),z=op.getZ(i);const inside=Math.max(Math.abs(x),Math.abs(z))<size/2-cell;if(inside)h-=60;op.setY(i,h)}
  og.computeVertexNormals();scene.add(new THREE.Mesh(og,new THREE.MeshLambertMaterial({map:otex})));
  // road
  buildRoad(d,rh);
  buildTrees(d,A.img);
  buildProps(id,d,rh);
  resize();
}
function terrainH(x,y){
  const {N,size,dem}=W;const fx=(x/size+.5)*(N-1),fy=(.5-y/size)*(N-1);
  const i=Math.max(0,Math.min(N-2,Math.floor(fx))),j=Math.max(0,Math.min(N-2,Math.floor(fy)));const tx=Math.min(1,Math.max(0,fx-i)),ty=Math.min(1,Math.max(0,fy-j));
  return dem[j*N+i]*(1-tx)*(1-ty)+dem[j*N+i+1]*tx*(1-ty)+dem[(j+1)*N+i]*(1-tx)*ty+dem[(j+1)*N+i+1]*tx*ty;
}
function routeFrame(d,dist){ // position + unit tangent
  const x=lerpArr(d.x,dist),y=lerpArr(d.y,dist);
  const x2=lerpArr(d.x,Math.min(d.total,dist+12)),y2=lerpArr(d.y,Math.min(d.total,dist+12)),x1=lerpArr(d.x,Math.max(0,dist-12)),y1=lerpArr(d.y,Math.max(0,dist-12));
  let tx=x2-x1,ty=y2-y1;const L=Math.hypot(tx,ty)||1;return{x,y,h:lerpArr(W.rh,dist),tx:tx/L,ty:ty/L};
}
function buildRoad(d,rh){
  // finer resampling (2.5 m) for smooth curves
  const step=2.5,pts=[];for(let s=0;s<=d.total;s+=step){const f=routeFrame(d,s);pts.push([f.x,f.y,f.h,f.tx,f.ty,s])}
  const across=SURFK==='trail'?[[-1.7,-.35,0],[-1.1,0,.1],[-.6,0,.22],[.6,0,.78],[1.1,0,.9],[1.7,-.35,1]]
    :SURFK==='city'?[[-5.2,-.25,0],[-4.4,0,.03],[-3.2,0,.2],[3.2,0,.8],[4.4,0,.97],[5.2,-.25,1]]
    :SURFK==='gravel'?[[-3.8,-.7,0],[-2.9,0,.05],[-2.1,0,.2],[2.1,0,.8],[2.9,0,.95],[3.8,-.7,1]]
    :[[-6.2,-1.4,0],[-4.6,0,.02],[-3.2,0,.2],[3.2,0,.8],[4.6,0,.98],[6.2,-1.4,1]]; // offset,dh,u
  const v=[],uv=[],idx=[],col=[];const C=across.length;
  pts.forEach(([x,y,h,tx,ty,s],i)=>{const nx=-ty,ny=tx;across.forEach(([o,dh,u],k)=>{v.push(x+nx*o,h+dh+.05,-(y+ny*o));uv.push(u,s/8)});
    if(i<pts.length-1)for(let k=0;k<C-1;k++){const a=i*C+k,b=a+C;idx.push(a,b,a+1,a+1,b,b+1)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const rt=SURFK==='gravel'||SURFK==='trail'?dirtTex(SURFK):canvasTex(256,512,(c,w,h)=>{c.fillStyle='#6b6f5a';c.fillRect(0,0,w,h);
    const x0=w*.2,x1=w*.8;c.fillStyle='#3a3c3f';c.fillRect(x0,0,x1-x0,h);
    for(let k=0;k<5000;k++){const g2=40+Math.random()*50;c.fillStyle=`rgba(${g2},${g2},${g2+3},.5)`;c.fillRect(x0+Math.random()*(x1-x0),Math.random()*h,2,2)}
    for(let k=0;k<1500;k++){c.fillStyle=`rgba(${80+Math.random()*60},${90+Math.random()*50},60,.5)`;c.fillRect(Math.random()<.5?Math.random()*x0:x1+Math.random()*(w-x1),Math.random()*h,3,3)}
    c.fillStyle='#f4f4ef';c.fillRect(x0+6,0,5,h);c.fillRect(x1-11,0,5,h);
    for(let y=0;y<h;y+=128)c.fillRect(w/2-3,y,6,64);});
  rt.wrapT=THREE.RepeatWrapping;rt.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:rt,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const road=new THREE.Mesh(g,m);road.receiveShadow=true;scene.add(road);
}
function dirtTex(kind){ // grusväg eller stig, sedd uppifrån; u 0..1 tvärs, v längs
  const trail=kind==='trail';
  return canvasTex(256,512,(c,w,h)=>{const x0=w*.2,x1=w*.8;
    c.fillStyle=trail?'#4f5a35':'#6f7350';c.fillRect(0,0,w,h);
    c.fillStyle=trail?'#6a5136':'#a8987a';c.fillRect(x0,0,x1-x0,h);
    // mjuk kant mot gräs/mossa
    for(const [a,b] of[[x0-14,x0+14],[x1-14,x1+14]]){const gr=c.createLinearGradient(a,0,b,0);const e=trail?'rgba(79,90,53,':'rgba(111,115,80,';
      if(a<w/2){gr.addColorStop(0,e+'1)');gr.addColorStop(1,e+'0)')}else{gr.addColorStop(0,e+'0)');gr.addColorStop(1,e+'1)')}c.fillStyle=gr;c.fillRect(a,0,b-a,h)}
    // grus/jord-korn
    for(let k=0;k<9000;k++){const v=trail?50+Math.random()*60:120+Math.random()*90;c.fillStyle=trail?`rgba(${v+20},${v},${v*.6},.55)`:`rgba(${v},${v*.95},${v*.82},.5)`;
      c.fillRect(x0+Math.random()*(x1-x0),Math.random()*h,1+Math.random()*2.5,1+Math.random()*2.5)}
    // hjulspår
    c.fillStyle=trail?'rgba(40,28,18,.35)':'rgba(90,80,62,.35)';
    if(trail)c.fillRect(w/2-10,0,20,h);else{c.fillRect(w*.33,0,16,h);c.fillRect(w*.63,0,16,h)}
    // stenar
    for(let k=0;k<(trail?140:220);k++){const x=x0+Math.random()*(x1-x0),y=Math.random()*h,r=trail?2+Math.random()*7:1.5+Math.random()*4;const g=110+Math.random()*80;
      c.fillStyle=`rgb(${g},${g},${g-6})`;c.beginPath();c.ellipse(x,y,r,r*.75,Math.random()*3,0,7);c.fill();c.fillStyle='rgba(0,0,0,.25)';c.beginPath();c.ellipse(x+1.5,y+1.5,r,r*.6,0,0,7);c.fill()}
    // rötter tvärs över stigen
    if(trail)for(let k=0;k<7;k++){const y=Math.random()*h;c.strokeStyle='#3e2a1a';c.lineWidth=3+Math.random()*4;c.beginPath();c.moveTo(x0-20,y);
      c.bezierCurveTo(w*.4,y+(Math.random()-.5)*60,w*.6,y+(Math.random()-.5)*60,x1+20,y+(Math.random()-.5)*40);c.stroke()}
    // gräs och mossa på kanterna
    for(let k=0;k<2200;k++){c.fillStyle=`rgba(${60+Math.random()*50},${90+Math.random()*60},${40+Math.random()*30},.6)`;
      c.fillRect(Math.random()<.5?Math.random()*x0:x1+Math.random()*(w-x1),Math.random()*h,2,3)}
  });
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
  if(SURFK==='road'){const step=25,n=Math.floor(d.total/step)*2;const pg=new THREE.BoxGeometry(.14,1.0,.14);pg.translate(0,.5,0);
    const pm=new THREE.InstancedMesh(pg,new THREE.MeshLambertMaterial({color:0xf2f2ee}),n);const M=new THREE.Matrix4();let i=0;
    for(let s=10;s<d.total-10&&i<n;s+=step)for(const side of[-1,1]){const f=routeFrame(d,s);M.makeTranslation(f.x-f.ty*5.4*side,f.h-.05,-(f.y+f.tx*5.4*side));pm.setMatrixAt(i++,M)}
    pm.count=i;pm.castShadow=true;scene.add(pm);
    const bg=new THREE.BoxGeometry(.1,.16,.16);bg.translate(0,.82,0);const bm=new THREE.InstancedMesh(bg,new THREE.MeshBasicMaterial({color:0xd81e2a}),n);for(let k=0;k<i;k++){pm.getMatrixAt(k,M);bm.setMatrixAt(k,M)}bm.count=i;scene.add(bm)}
  if(SURFK==='road'){const wallGeo=new THREE.BoxGeometry(.5,.8,2.6);wallGeo.translate(0,.4,0);const segs=[];
    pins.forEach(p=>{for(let s=p.s-45;s<=p.s+45;s+=2.5){if(s<0||s>d.total)continue;segs.push([s,p.cross>0?-1:1])}});
    const wm=new THREE.InstancedMesh(wallGeo,new THREE.MeshLambertMaterial({color:0x9a958a}),Math.max(1,segs.length));const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),Sc=new THREE.Vector3(1,1,1);
    segs.forEach(([s,side],i)=>{const f=routeFrame(d,s);Q.setFromAxisAngle(U,Math.atan2(f.tx,-f.ty));P.set(f.x-f.ty*5.9*side,f.h-.1,-(f.y+f.tx*5.9*side));M.compose(P,Q,Sc);wm.setMatrixAt(i,M)});
    wm.count=segs.length;wm.castShadow=true;wm.receiveShadow=true;scene.add(wm)}
  const cnt=Math.min(pins.length,R0.pins);
  pins.slice(-cnt).forEach((p,i)=>{const num=cnt-i;const g=new THREE.Group();
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.4,6),poleM);pole.position.y=1.2;g.add(pole);
    const board=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.9),new THREE.MeshLambertMaterial({map:labelTex(String(num),'#1b5e3a','#ffffff',256,160,110),side:THREE.DoubleSide}));board.position.y=2.6;g.add(board);
    place(g,p.s,p.cross>0?-1:1,7.5)});
  if(SURFK==='gravel'||SURFK==='trail')buildWoods(d);
  if(SURFK==='city')buildCity(d,id);
  // km-to-go banners for the last 5 km, flamme rouge, finish arch
  const arch=(dist,text,bg,fg,wide=1)=>{const g=new THREE.Group();const span=12;
    [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.5,6,.5),new THREE.MeshLambertMaterial({color:bg}));p.position.set(s*span/2,3,0);p.castShadow=true;g.add(p)});
    const b=new THREE.Mesh(new THREE.BoxGeometry(span+.5,1.6*wide,.4),[0,0,0,0,1,1].map(k=>new THREE.MeshLambertMaterial(k?{map:labelTex(text,bg,fg,512,96,64)}:{color:bg})));b.position.y=6.4;b.castShadow=true;g.add(b);
    place(g,dist,0,0);return g};
  for(let k=5;k>=2;k--)if(d.total>k*1000)arch(d.total-k*1000,`${k} km`,'#1d4fd8','#ffffff');
  if(d.total>1000){const g=new THREE.Group();const tri=new THREE.Mesh(new THREE.ConeGeometry(2,2.4,3),new THREE.MeshLambertMaterial({color:0xd81e2a}));tri.rotation.z=Math.PI;tri.position.y=6.2;tri.rotation.y=Math.PI/2;g.add(tri);
    [-1,1].forEach(s=>{const p=new THREE.Mesh(new THREE.BoxGeometry(.4,6,.4),new THREE.MeshLambertMaterial({color:0xd81e2a}));p.position.set(s*6,3,0);g.add(p)});
    const bar=new THREE.Mesh(new THREE.BoxGeometry(12.4,.4,.4),new THREE.MeshLambertMaterial({color:0xd81e2a}));bar.position.y=7.3;g.add(bar);place(g,d.total-1000,0,0)}
  arch(d.total-2,R0.finish,'#111111','#ffd200',1.4);
  // spectators along the last 2.5 km
  const nS=SURFK==='road'?700:SURFK==='city'?400:SURFK==='gravel'?260:120,body=new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(.25,.9,3,6):new THREE.CylinderGeometry(.25,.25,1.4,6);body.translate(0,.95,0);
  const sm=new THREE.InstancedMesh(body,new THREE.MeshLambertMaterial(),nS);const M=new THREE.Matrix4(),Cc=new THREE.Color();
  for(let i=0;i<nS;i++){const s=d.total-2500+Math.random()*2480;const f=routeFrame(d,Math.max(0,s));const side=Math.random()<.5?-1:1;const off=(SURFK==='trail'?2.2:SURFK==='gravel'?4.2:5)+Math.random()*3.5;
    const x=f.x-f.ty*off*side,y=f.y+f.tx*off*side;M.makeTranslation(x,Math.max(terrainH(x,y),f.h-1),-y);sm.setMatrixAt(i,M);Cc.setHSL(Math.random(),.6,.45+Math.random()*.2);sm.setColorAt(i,Cc)}
  sm.castShadow=true;scene.add(sm);
}

// stadshus längs gatan: rader av hus där satellitbilden visar bebyggelse (inte vatten, park eller öppen plats)
function buildCity(d,id){
  const img=assets[id]&&assets[id].img;const c=document.createElement('canvas');c.width=512;c.height=512;const g=c.getContext('2d');if(img)g.drawImage(img,0,0,512,512);const px=g.getImageData(0,0,512,512).data;
  const at=(x,y)=>{const a=Math.max(0,Math.min(511,Math.round((x/d.size+.5)*511))),b=Math.max(0,Math.min(511,Math.round((.5-y/d.size)*511)));const k=(b*512+a)*4;return[px[k],px[k+1],px[k+2]]};
  const built=(x,y)=>{const[r,gg,b]=at(x,y),l=(r+gg+b)/3;if(l<55)return false;if(b>r*1.08&&l<90)return false;if(gg>r*1.08&&gg>b*1.05)return false;return true};
  const near=(x,y,rad)=>{for(let s=0;s<d.total;s+=8){const dx=lerpArr(d.x,s)-x,dy=lerpArr(d.y,s)-y;if(dx*dx+dy*dy<rad*rad)return true}return false};
  const H=[];
  for(let s=4;s<d.total;s+=14)for(const side of[-1,1]){const f=routeFrame(d,s);const w=10+Math.random()*7,dep=11+Math.random()*6,off=9.5+dep/2+Math.random()*1.5;
    const x=f.x-f.ty*off*side,y=f.y+f.tx*off*side;if(!built(x,y)||!built(f.x-f.ty*10.5*side,f.y+f.tx*10.5*side))continue;if(near(x,y,off-.5))continue;
    H.push({x,y,w,dep,h:13+Math.random()*12,rot:Math.atan2(f.tx,-f.ty),col:at(x,y)})}
  if(!H.length)return;
  const win=canvasTex(128,256,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);for(let fl=0;fl<7;fl++)for(let k=0;k<4;k++){const x=10+k*30,y=16+fl*34;
    c.fillStyle='rgba(40,48,60,.85)';c.fillRect(x,y,16,22);c.fillStyle='rgba(255,255,255,.6)';c.fillRect(x+7,y,2,22)}
    c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,h-26,w,26)});
  const mats=[0,1,2,3,4,5].map(k=>k===2?new THREE.MeshLambertMaterial({color:0x6b5248}):k===3?new THREE.MeshLambertMaterial({color:0x333333}):new THREE.MeshLambertMaterial({map:win}));
  const geo=new THREE.BoxGeometry(1,1,1);geo.translate(0,.5,0);
  const mesh=new THREE.InstancedMesh(geo,mats,H.length);const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),Sv=new THREE.Vector3(),P=new THREE.Vector3(),U=new THREE.Vector3(0,1,0),Cc=new THREE.Color();
  const PAL=[0xe8d8b0,0xd9a066,0xc8553d,0xf2e6c9,0xb8c4c2,0xe4c38a,0x9e4a32,0xf0efe8];
  H.forEach((b,i)=>{Q.setFromAxisAngle(U,b.rot);Sv.set(b.w,b.h,b.dep);P.set(b.x,terrainH(b.x,b.y)-1.5,-b.y);M.compose(P,Q,Sv);mesh.setMatrixAt(i,M);
    Cc.setHex(PAL[Math.floor(Math.random()*PAL.length)]);mesh.setColorAt(i,Cc)});
  mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
}
// täta träd, buskar och stenblock nära stigen/grusvägen (satellitbilden är för grov för dem)
function buildWoods(d){
  const trail=SURFK==='trail',pts=[],rocks=[];
  for(let s=0;s<d.total;s+=trail?3:6){const f=routeFrame(d,s);
    for(const side of[-1,1]){if(Math.random()<(trail?.55:.35)){const off=(trail?2.6:4.8)+Math.random()*(trail?9:12);
      const x=f.x-f.ty*off*side+(Math.random()-.5)*2,y=f.y+f.tx*off*side+(Math.random()-.5)*2;pts.push([x,y,terrainH(x,y)])}
      if(Math.random()<(trail?.12:.06)){const off=(trail?1.9:3.6)+Math.random()*3;const x=f.x-f.ty*off*side,y=f.y+f.tx*off*side;rocks.push([x,y,terrainH(x,y)])}}}
  // ta bort sådant som hamnar på en annan del av slingan
  const near=(x,y)=>{for(let s=0;s<d.total;s+=8){const dx=lerpArr(d.x,s)-x,dy=lerpArr(d.y,s)-y;if(dx*dx+dy*dy<(trail?5.5:10)**2)return true}return false};
  const P2=pts.filter(([x,y])=>!near(x,y)),R2=rocks.filter(([x,y])=>!near(x,y));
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
function makeRider(c1,c2,name){
  const g=new THREE.Group(),bodyG=new THREE.Group();g.add(bodyG);
  const M=c=>new THREE.MeshLambertMaterial({color:c});
  const jersey=M(c1),shorts=M(0x151515),skin=M(0xd9a07a),frame=M(c2),black=M(0x111111),helm=M(c2);
  const seg=(mat,r)=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r*.9,1,7),mat);m.castShadow=true;bodyG.add(m);return m};
  const place=(m,a,b)=>{const dir=new THREE.Vector3().subVectors(b,a);const L=dir.length();m.position.copy(a).addScaledVector(dir,.5);m.scale.set(1,L,1);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir.normalize())};
  const V=(x,y,z)=>new THREE.Vector3(x,y,z);
  const rear=V(0,.34,-.5),front=V(0,.34,.52),crank=V(0,.3,0),saddle=V(0,.98,-.17),stem=V(0,1.0,.42);
  [rear,front].forEach(p=>{const w=new THREE.Mesh(new THREE.TorusGeometry(SURFK==='road'?.33:.34,SURFK==='road'?.022:.05,6,28),black);w.position.copy(p);w.rotation.y=Math.PI/2;w.castShadow=true;bodyG.add(w);
    const rim=new THREE.Mesh(new THREE.CircleGeometry(.31,20),new THREE.MeshLambertMaterial({color:0x888888,transparent:true,opacity:.18,side:THREE.DoubleSide}));rim.position.copy(p);rim.rotation.y=Math.PI/2;bodyG.add(rim)});
  [[crank,saddle],[crank,stem],[saddle,stem],[crank,rear],[saddle,rear],[stem,front]].forEach(([a,b])=>place(seg(frame,.02),a,b));
  const bar=new THREE.Mesh(new THREE.BoxGeometry(.42,.03,.05),black);bar.position.set(0,1.0,.5);bodyG.add(bar);
  const hip=V(0,1.02,-.16),sh=V(0,1.38,.3),head=V(0,1.52,.43);
  place(seg(jersey,.17),hip,sh);
  const hd=new THREE.Mesh(new THREE.SphereGeometry(.105,12,10),skin);hd.position.copy(head);bodyG.add(hd);
  const hm=new THREE.Mesh(new THREE.SphereGeometry(.125,12,8,0,Math.PI*2,0,Math.PI/2),helm);hm.position.copy(head).add(V(0,.02,-.02));hm.scale.set(1,.9,1.25);hm.castShadow=true;bodyG.add(hm);
  [-1,1].forEach(s=>{const a=seg(jersey,.045),b=seg(skin,.04);const sp=V(.17*s,1.35,.28),el=V(.2*s,1.15,.42),hand=V(.2*s,1.01,.5);place(a,sp,el);place(b,el,hand)});
  const legs=[-1,1].map(s=>({s,th:seg(shorts,.07),sh:seg(skin,.05)}));
  let label=null;
  if(name){const t=labelTex(name,'rgba(0,0,0,.55)','#ffffff',256,48,30);label=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthWrite:false,transparent:true}));label.scale.set(1.6,.3,1);label.position.y=2.05;g.add(label)}
  const R={g,bodyG,legs,crank,hip,phase:Math.random()*6,label};
  R.pose=(ang)=>{legs.forEach(L=>{const a=ang+(L.s>0?0:Math.PI);const foot=V(.11*L.s,crank.y-Math.sin(a)*.17,crank.z+Math.cos(a)*.17);
    const hp=V(.1*L.s,hip.y,hip.z);const dv=new THREE.Vector3().subVectors(foot,hp);const dd=Math.min(.88,dv.length());const l1=.46,l2=.46;
    const ca=Math.acos(Math.min(1,Math.max(-1,(l1*l1+dd*dd-l2*l2)/(2*l1*dd))));const base=Math.atan2(dv.z,-dv.y);const kneeA=base+ca;
    const knee=V(hp.x,hp.y-Math.cos(kneeA)*l1,hp.z+Math.sin(kneeA)*l1);place(L.th,hp,knee);place(L.sh,knee,foot)})};
  R.pose(0);
  return R;
}

/* ---------- ride state (shared) ---------- */
let R=null,last=0,acc=0,riders3d=[],camPos=null,camLook=null;
const CAMS=['Bakom','Sidan','Drönare'];
function sideHTML(kind){
  const train=kind==='train';
  return `
  <div class="card"><h4><span>Watt</span><span id="pSrc"></span></h4><div class="big" id="pw">--<small>W</small></div><div class="tgt" id="pwk"></div></div>
  <div class="${train?'':'mini3'}">
   <div class="card"><h4><span>Puls</span><span id="hrSrc"></span></h4><div class="big" id="hr">--<small>bpm</small></div>${train?'<div class="zones" id="zbar"></div><div class="tgt" id="hrT"></div>':''}</div>
   <div class="card"><h4><span>Kadens</span><span id="cadSrc"></span></h4><div class="big" id="cad">--<small>rpm</small></div>${train?'<div class="gauge"><div class="band" id="cadBand"></div><div class="needle" id="cadNeedle"></div></div><div class="tgt" id="cadT"></div>':''}</div>
  </div>
  ${train?`<div class="card wide"><h4><span>Rekommenderad ansträngning (RPE)</span></h4><div class="rpe" id="rpe"></div><div class="rpelbl" id="rpeL"></div></div>`:
  `<div class="card boardc"><h4><span>Hjulet framför</span><span id="wheelT"></span></h4><div class="wheel"><div id="wheelB"></div></div></div>
   <div class="card boardc"><h4><span>Läget i loppet</span><span id="posT"></span></h4><div class="board" id="board"></div></div>`}
  <div class="stats4"><div><span>Lutning</span><b id="sGrade">0 %</b></div><div><span>Fart</span><b id="sSpd">0</b></div><div><span>${train?'Distans':'Kvar'}</span><b id="sDist">0</b></div><div><span>Höjd</span><b id="sEle">0</b></div></div>
  <div class="demo" id="gearBox"><span id="gearL">Demo:</span><button id="easier">Lättare</button><button id="harder">Hårdare</button></div>`;
}
/* ---------- sound: voice + crowd ---------- */
let AC=null,crowdG=null,svVoice=null,enVoice=null;
function audioInit(){
  try{if('speechSynthesis' in window){const u=new SpeechSynthesisUtterance('');u.volume=0;speechSynthesis.speak(u);
    const pick=()=>{const V=speechSynthesis.getVoices();svVoice=V.find(v=>/^sv/i.test(v.lang))||null;
      const en=V.filter(v=>/^en[-_](GB|IE|AU)/i.test(v.lang)),en2=V.filter(v=>/^en/i.test(v.lang));
      enVoice=en.find(v=>/daniel|arthur|male|oliver|george|rishi/i.test(v.name))||en[0]||en2.find(v=>/male|daniel|alex|fred/i.test(v.name))||en2[0]||null};pick();speechSynthesis.onvoiceschanged=pick}}catch(e){}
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
function speak(t){if(!S.sound||S.voice!=='sv'||!('speechSynthesis' in window))return;try{const u=new SpeechSynthesisUtterance(t);u.lang='sv-SE';if(svVoice)u.voice=svVoice;u.rate=1.05;speechSynthesis.cancel();speechSynthesis.speak(u)}catch(e){}}
/* English sports director in the team car */
const DS={last:-1e9,keys:{}};
const pick=a=>Array.isArray(a)?a[Math.floor(Math.random()*a.length)]:a;
function speakEn(t){try{const u=new SpeechSynthesisUtterance(t);u.lang=enVoice?enVoice.lang:'en-GB';if(enVoice)u.voice=enVoice;u.rate=1.06;u.pitch=.92;speechSynthesis.speak(u)}catch(e){}}
function ds(key,lines,cool=40,prio=1){
  if(S.voice!=='ds'||!S.sound||!R||!('speechSynthesis' in window))return false;
  if(R.speed>5&&prio<3)return false;
  const t=performance.now()/1000;if(t-(DS.keys[key]??-1e9)<cool)return false;
  if(prio<3&&t-DS.last<(prio<2?9:5))return false;
  if(speechSynthesis.speaking){if(prio<3)return false;speechSynthesis.cancel()}
  DS.keys[key]=t;DS.last=t;speakEn(dsName(dsPick(lines)));return true}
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
const PEP_CLIMB=["Beautiful. This is what we trained for.","You look strong today{H}. Keep that rhythm.","Breathe. Relax the shoulders. Smooth pedal stroke.","Think about the view from the top. Every pedal stroke gets you closer.","Head up, hands relaxed, let the legs do the work.","This is your mountain today{H}. Own it!","One hairpin at a time. Don't think about the top, think about the next corner.","Great climbing{H}. Light on the pedals, like you're dancing up here.","Remember why you're here. You love this. Keep going!"];
const PEP_FLAT=["Nice rhythm{H}. Smooth and light on the pedals.","Stay relaxed, soft hands on the bars. You're flying along.","Good tempo. Keep it steady, keep it efficient.","Beautiful. This is what we trained for.","Head up, shoulders down, let the legs do the work.","You look sharp today{H}. Keep that cadence ticking over."];
const PEP_DIRT=["Loose surface. Stay smooth, keep the power even.","Nice and fluid{H}. Look ahead and pick your line.","Good riding. Relax the upper body and let the bike float."];
const dsPep=extra=>{const p=(SURFK!=='road'?PEP_DIRT:[]).concat(dsHilly()?PEP_CLIMB:PEP_FLAT);return extra?p.concat(extra):p};
function dsRace(c){
  const {me,remM,atk,gap,ahead,mate,myG,groups,order}=c;if(me.done)return;
  const hrp=R.hr/S.pmax,wf=me.wbal/me.wp,steepAhead=c.ah500>=8,steepHere=c.gr>=8,limit=hrp>.94||wf<.2;
  const multi=TOUR&&TOUR.rt.stages.length>1;
  const mineG=groups[myG]||{riders:[me]},grp=mineG.riders.filter(r=>!r.me&&!r.done),G=R.dsG||(R.dsG={sig:null,since:0,said:null,prev:[],ahead:[],met:[],aloneT:-1e9});
  const pos=order.indexOf(me)+1;
  if(remM<1000)return dsOnce('k1',["Flamme rouge! Final kilometre. Empty the tank{H}!","Last kilometre! Everything you have, leave nothing on the road!","One kilometre to go{H}! This is what you've worked for. Go!"],3);
  if(atk&&R.t-(atk.atkT||0)<8&&atk.dist>me.dist-10){const n=sur(atk),inG=grp.includes(atk);
    return limit?ds('atk'+atk.name,[`${n} attacks. Let him go, ride your own tempo. He'll pay for it later.`,`Don't follow ${n}! You're on the limit. Stay steady, he'll come back to you.`],60,3)
    :ds('atk'+atk.name,[`${n} has gone! Get on his wheel, now!`,`Attack from ${n}! Close it down, don't give him a metre!`,`Allez! ${n} is going. Follow{H}, follow!`].concat(inG&&grp.length>1?[`${n} attacks the group! Be the first to react, don't wait for the others!`]:[]),60,3)}
  if(limit){R.dsLim=R.dsLim||0;if(ds('limit',R.dsLim<2?["Easy, easy. You're in the red. Ease off a touch and breathe.","Careful{H}! You're right on the limit. Find your rhythm, don't blow up.","Steady now. Control the breathing. Ride your own pace for a minute, then we go again."]
      :["It hurts, I know. But it hurts for them too. Stay steady.","You're suffering{H}, but you're still fighting. That's what counts.","Control what you can. Breathing, cadence, rhythm. Nothing else."],45*Math.min(4,1+R.dsLim),2))R.dsLim++;return}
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
    else L=[`Okay, smaller group now. You're with ${names}.`,`Listen{H}. You're in a group of ${NUMW[grp.length+1]}: you, ${names}.`];
    if(!L)G.said=sig;else if(ds('grp',L,25,2)){if(!grp.length)G.aloneT=R.t;grp.forEach(r=>G.met.includes(r.name)||G.met.push(r.name));G.said=sig;G.prev=grp.map(r=>r.name);G.ahead=aheadNow;return}
  }
  const weak=order.find(r=>!r.me&&!r.mate&&!r.done&&Math.abs(r.dist-me.dist)<40&&(r.state==='cracked'||r.wbal<r.wp*.3));
  if(remM<4500&&wf>.55&&hrp<.92&&(steepAhead||steepHere)&&weak)return ds('go',steepHere?[`${sur(weak)} is suffering! It's steep here. This is your moment. Attack now! Go{H}, go!`,`They're on the limit! Attack on this ramp! Now!`]:[`${sur(weak)} is suffering, and it gets steep just ahead. When it kicks up, you go!`],120,2);
  if(remM<2500&&wf>.6&&myG===0&&groups[0].riders.length>1)return ds('go2',steepAhead?["You've got the legs today. It kicks up just ahead. That's where you go full gas!"]:["Feel good{H}? Then pick your moment and go!","You've still got matches left. Choose your moment and make it count!"],120,2);
  const cr=order.find(r=>!r.me&&!r.mate&&r.state==='cracked'&&r.dist>me.dist-60&&r.dist<me.dist+80);
  if(cr)return ds('cr'+cr.name,[`${sur(cr)} is cracking! Keep the pressure on.`,`${sur(cr)} is dropped. Good. Stay on it.`],300,1);
  if(mate&&mate.pulling)return ds('mate',[`${mate.name.split(' ')[0]} is doing the work for you. Stay glued to his wheel.`,`Good, sit behind ${mate.name.split(' ')[0]}. Save every watt for the finale.`],100,1);
  if(ahead&&gap>8&&gap<45){const who=callN(ahead);return ds('gap',[`${Math.round(gap)} metres to ${who}. Close it steadily, don't burn a match.`,`Don't let that gap to ${who} grow. Bring it back calmly.`,`${who} is just up the road. Small steps, you'll get there.`],70,1)}
  if(c.ah500>=9&&c.ah500-c.gr>=3&&dsHilly())return ds('steep',["Steep section coming. Shift your weight forward and keep the cadence up.","It kicks up ahead. Stay seated, steady power."],110,1);
  if(remM<5000&&c.tot>7000&&dsOnce('k5',pos<=3?"Five kilometres to go. You're right there{H}. Now the race really starts.":myG>0&&groups[myG].gap>60?"Five kilometres to go. Keep pushing{H}, every place counts.":"Five kilometres to go. Now the race really starts. Every place counts.",2))return;
  if(remM<2000&&dsOnce('k2',"Two kilometres. Stay focused, stay in position.",2))return;
  if(me.dist>c.tot/2&&c.tot>6000&&dsOnce('half',dsHilly()?"Halfway up. You're doing great{H}. Same rhythm, nothing silly yet.":"Halfway. You're doing great. Same rhythm, nothing silly yet.",1))return;
  // tactics inside a small group, by name
  if(grp.length&&grp.length<=5&&G.said===sig){
    const rivals=grp.filter(r=>!r.mate);
    const fresh=rivals.slice().sort((a,b)=>b.wbal/b.wp*b.wkg-a.wbal/a.wp*a.wkg)[0],tired=rivals.find(r=>r.wbal<r.wp*.35&&r.state!=='attack');
    if(tired&&rivals.length>1)return ds('tired'+tired.name,[`${sur(tired)} is struggling. Look at him, he's rocking on the bike. Keep the pace high.`,`${sur(tired)} looks tired. Don't let him recover.`],150,1);
    if(fresh&&rivals.length>1)return ds('fresh',[`Watch ${sur(fresh)}. He looks the freshest in this group. If he goes, you go.`,`${sur(fresh)} is the danger man here. Stay close to him.`],150,1);
    if(myG>0&&rivals.length>=1)return ds('coop',[`Work with ${andJ(rivals.map(sur))}. Share the pulls and we close this together.`,`Talk to ${andJ(rivals.map(sur))}. Everyone takes a turn, and we bring the front back.`],150,1);
    if(myG===0&&remM<6000)return ds('podium',`Only ${andJ(grp.map(callN))} left with you. One of you ${NUMW[grp.length+1]} wins this. Why not you{H}?`,200,1);
  }
  if(myG>0&&groups[myG]&&groups[myG].gap>=3){const g0=groups[0].riders,front=g0.length<=3?andJ(g0.map(sur)):'the front group',s=Math.round(groups[myG].gap);
    return ds('tvgap',`Time check. ${dsTime(s)} to ${front}. ${s<40?"We can bring this back!":multi?"Ride your race. Every second counts in the overall.":s>150?"Forget them. Race the riders around you.":"Ride your race. Steady tempo."}`,s>150?300:150,1)}
  if(ahead&&gap<4)return ds('wheel',[`Perfect. Sit on ${callN(ahead)}'s wheel. Save everything.`,"Good position. Let them do the work."],100,1);
  if(R.t>60)ds('pep',dsPep(myG===0?["Front of the race. This is exactly where we want you{H}.","You're riding like a pro today. Stay focused."]:["Keep fighting{H}. Races change in the last kilometres."]),80,1);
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
  if(s.w)return ds('rw',p<s.w*.95?`Come on, lift it to ${s.w} watts!`:"Good. Stay on top of it.",25,1);
  if(s.kind==='hills'){if(s.hot)return ds('hill',["Here's the climb. Zone four, push now!","This is the steep part. Strong and steady, all the way up{H}."],60,2)}
  const hz=p,lo=s.z[0],hi=s.z[1];
  if(R.cad>=30&&hz>hi+2)return ds('hot',"Too hot. Back off a little, stay in the zone.",50,1);
  if(R.cad>=30&&s.kind!=='easy'&&hz<lo-2)return ds('low',"Come on, lift it a little. You're below target.",50,1);
  if(cad<s.cad[0]-5)return ds('cad',"Spin a bit faster. Higher cadence.",70,1);
  ds('pep',s.kind==='easy'?["Nice and easy. Let the legs recover.","Easy spin. Breathe deep, enjoy the view."]:dsPep(["Good work{H}. Right in the zone. That's quality training."]),90,1)}
const dsHello=()=>{const h=new Date().getHours();return h<11?"Good morning":h<17?"Good afternoon":"Good evening"};
const sayOnce=(k,t)=>{if(!R)return;R.said=R.said||{};if(R.said[k])return;R.said[k]=1;speak(t)};
function crowd(level){if(!crowdG)return;const v=S.sound&&R&&!R.paused?level:0;crowdG.gain.setTargetAtTime(v,AC.currentTime,.6)}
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
  return APPURL+'#utmaning='+b64e(JSON.stringify({r:L.route,n:S.name||'En vän',t:Math.round(L.time),s:10,d:tr}))}
let CHAL=null;
try{const m=location.hash.match(/utmaning=([\w-]+)/);if(m){const o=JSON.parse(b64d(m[1]));let a=0;o.tr=o.d.map(x=>a+=x);if(o.r&&o.t&&o.tr.length)CHAL=o;S.mode='race';S.rkind='tt';S.rroute=o.r}}catch(e){}
async function shareChallenge(){const url=chalLink();if(!url)return;const L=LAST;const text=`Slå min tid på ${L.name}: ${fmt(L.time)}`;
  try{if(navigator.share){await navigator.share({title:'Spinning-utmaning',text,url});return}}catch(e){if(e.name==='AbortError')return}
  try{await navigator.clipboard.writeText(text+' '+url);toast('Länken är kopierad. Skicka den till en vän.')}catch(e){}
  const box=$('chalLink');if(box){box.classList.remove('hide');box.value=url;box.select()}}

/* ---------- big numbers ---------- */
function bigHud(target,tlabel){const el=$('bign');const host=innerWidth<=600?document.body:$('view');if(el.parentNode!==host)host.appendChild(el);$('view').classList.toggle('bigon',!!S.bign);if(!S.bign){el.classList.add('hide');return}el.classList.remove('hide');
  const D=Math.min(R.me.dist,R.d.total),gr=gradeAt(R.d,D)*100,P=R.p3&&R.p3.length?R.p3.reduce((a,b)=>a+b,0)/R.p3.length:R.P||0;
  const tiles=[['Watt',Math.round(P),'W',P>S.pftp*1.05?'#ff3d5a':P>S.pftp*.9?'#ffb020':''],['Puls',Math.round(R.hr),'bpm',ZHEX[zoneOf(R.hr/S.pmax*100)]],['Kadens',Math.round(R.cad),'rpm',''],
    ['Lutning',nf(gr),'%',gr>10?'#ff3d5a':gr>8?'#ff7a2b':gr>6?'#ffb020':''],[$('clockL').textContent,$('clock').textContent,'',''],[tlabel||'Mål',target||'–','','#ff6a2b']];
  el.innerHTML=tiles.map(([l,v,u,c])=>{const n=String(v).length+(u?1:0);return `<div><span>${esc(l)}</span><b style="${c?'color:'+c+';':''}${n>4?`--k:${(4.4/n).toFixed(2)}`:''}">${v}<small>${u}</small></b></div>`}).join('')}

async function enterRide(id,kind){
  audioInit();
  $('setup').classList.add('hide');$('summary').classList.add('hide');$('ride').classList.remove('hide');$('loading').classList.remove('hide');$('loading').textContent='Laddar terräng …';
  $('side').innerHTML=sideHTML(kind);$('tv').classList.add('hide');$('bign').classList.add('hide');
  $('easier').onclick=()=>adjust(-1);$('harder').onclick=()=>adjust(1);
  try{await navigator.wakeLock?.request('screen')}catch(e){}
  const d=routeData[id];const A=await loadWorld(id);
  await new Promise(r=>setTimeout(r,30));
  buildWorld(id,d,A);
  camPos=null;
  return d;
}
function adjust(dir){if(!R)return;
  if(useGear())R.gear=Math.max(1,Math.min(12,R.gear+dir));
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
    const P=hrEst(dt);return{P:fresh('hr')||fresh('cad')?P:0,src:'från puls'}}
  R.cad=fresh('cad')?sensor.cad:R.cad*.9;
  if(fresh('power'))return{P:sensor.power,src:'live'};
  if(fresh('cad'))return{P:S.pftp*.7*Math.pow(R.cad/90,2)*(.55+R.gear*.075),src:'från kadens'};
  return{P:hrPower(R.hr,90),src:'från puls'};
}
function startLoop(){last=performance.now();requestAnimationFrame(loop)}
function loop(now){
  if(!R)return;
  const rdt=Math.min(.1,(now-last)/1000);last=now;
  let simDt=0;autoPause(rdt);
  if(!R.paused&&!R.done){let left=rdt*R.speed;while(left>0&&!R.done){const h=Math.min(.1,left);R.step(h);left-=h;simDt+=h}}
  if(!R)return;
  const dt=Math.min(.5,Math.max(rdt,simDt*.5));
  updateRiders3d(now,rdt);
  placeCamera(dt);
  if(R.video)syncVideo(now);
  if(!R.video||!R.video.show)renderer.render(scene,camera);
  R.hud(now);
  if(R.done&&!R.finished){R.finished=true;crowd(0);R.onDone();return}
  requestAnimationFrame(loop);
}
function updateRiders3d(now,rdt){
  const d=R.d;
  for(const r of R.all){const v=r.v3d;if(!v)continue;
    const f=routeFrame(d,Math.min(r.dist,d.total));
    r.lane=r.lane??0;r.laneS=(r.laneS??r.lane)+(r.lane-(r.laneS??r.lane))*Math.min(1,rdt*1.5);
    const lx=-f.ty*r.laneS,ly=f.tx*r.laneS;
    v.g.position.set(f.x+lx,lerpArr(W.rh,Math.min(r.dist,d.total))+.05,-(f.y+ly));
    v.g.rotation.set(0,Math.atan2(f.tx,-f.ty),0);
    v.bodyG.rotation.x=-Math.atan(gradeAt(d,r.dist));
    const cad=r.cad??(r.v>.5?88:0);v.phase+=cad/60*Math.PI*2*rdt*R.speed**.0;v.pose(v.phase);
    if(v.label){const dd=camera.position.distanceTo(v.g.position);v.label.visible=dd<70&&dd>12}
  }
}
function placeCamera(dt){
  const d=R.d,me=R.me,D=Math.min(me.dist,d.total);
  const f=routeFrame(d,D);const h=lerpArr(W.rh,D);
  const la=routeFrame(d,Math.min(d.total,D+25)),lb=routeFrame(d,Math.max(0,D-20));
  let hx=la.x-lb.x,hy=la.y-lb.y;const L=Math.hypot(hx,hy)||1;hx/=L;hy/=L;
  const px=f.x-f.ty*(me.laneS||0),py=f.y+f.tx*(me.laneS||0);
  let tgt,look;
  if(S.cam===0){const b=routeFrame(d,Math.max(0,D-8)),a2=routeFrame(d,Math.min(d.total,D+10));
    let cy=Math.max(lerpArr(W.rh,Math.max(0,D-8))+2.8,h+2.4);
    // lift the camera if the hillside would hide the rider
    for(let k=1;k<6;k++){const t=k/6,x=b.x+(px-b.x)*t,y=b.y+(py-b.y)*t;const lineY=cy+(h+1.2-cy)*t;const th=terrainH(x,y)+.6;if(th>lineY)cy+=(th-lineY)/(1-t)}
    tgt=new THREE.Vector3(b.x,cy,-b.y);look=new THREE.Vector3((px+a2.x)/2,h+1.4,-((py+a2.y)/2))}
  else if(S.cam===1){tgt=new THREE.Vector3(px+hx*6-hy*7,h+3.2,-(py+hy*6+hx*7));look=new THREE.Vector3(px,h+1,-py)}
  else{tgt=new THREE.Vector3(px-hx*260,h+170,-(py-hy*260));look=new THREE.Vector3(px+hx*140,h-10,-(py+hy*140))}
  if(!camPos||camPos.distanceTo(tgt)>(S.cam===2?600:90)){camPos=tgt.clone();camLook=look.clone()}
  camPos.lerp(tgt,1-Math.exp(-dt*(S.cam===2?1.6:4)));camLook.lerp(look,1-Math.exp(-dt*5));
  const gh=terrainH(camPos.x,-camPos.z);if(camPos.y<gh+1.4)camPos.y=gh+1.4;
  camera.position.copy(camPos);camera.lookAt(camLook);
  sunL.position.set(camPos.x-260,camPos.y+420,camPos.z+200);sunL.target.position.set(px,h,-py);
  W.sky.position.copy(camera.position);
}
function drawProfile(){
  const svg=$('profile'),w=svg.clientWidth||600,h=svg.clientHeight||80,d=R.d;
  const lo=Math.min(...d.ele),hi=Math.max(...d.ele);
  const X=k=>k/(d.ele.length-1)*w,Y=e=>h-14-(e-lo)/(hi-lo)*(h-24);
  let bars='';const step=Math.max(25,Math.floor(d.ele.length/90));
  for(let k=0;k<d.ele.length-step;k+=step){const gg=(d.ele[k+step]-d.ele[k])/(step*10);const c=gg>.1?'#ff3d5a':gg>.08?'#ff7a2b':gg>.06?'#ffb020':gg>.03?'#dbe36a':'#3ed48a';
    bars+=`<path d="M${X(k)},${h-12}L${X(k)},${Y(d.ele[k])}L${X(k+step)},${Y(d.ele[k+step])}L${X(k+step)},${h-12}Z" fill="${c}" opacity=".85"/>`}
  const kms=[];for(let km=0;km*1000<=d.total;km+=Math.max(1,Math.round(d.total/1000/7)))kms.push(`<text x="${X(km*100)}" y="${h-1}" font-size="11" fill="#a7b3ad" text-anchor="middle">${km}</text>`);
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  svg.innerHTML=bars+kms.join('')+`<text x="4" y="12" font-size="12" fill="#a7b3ad">${Math.round(lo)} m</text><text x="${w-4}" y="12" font-size="12" fill="#a7b3ad" text-anchor="end">${Math.round(hi)} m</text><g id="pdots"></g><g id="pm"><line y1="0" y2="${h-12}" stroke="#fff" stroke-width="2"/><circle r="5" fill="#ff6a2b" stroke="#fff" stroke-width="2"/></g>`;
  R.px={X,Y};
}
function drawProfileMarker(){const g=document.getElementById('pm');if(!g||!R.px)return;const D=Math.min(R.me.dist,R.d.total);g.setAttribute('transform',`translate(${R.px.X(D/10)},0)`);g.querySelector('circle').setAttribute('cy',R.px.Y(lerpArr(R.d.ele,D)));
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
  $('gearL').textContent=useGear()?`Motstånd ${R.gear}`:(S.src==='demo'?'Demo:':hrMode()&&!fresh('power')?`Pulskalib. ${R.effort>=0?'+':''}${Math.round(R.effort*50)} %`:'Ansträngning');
  const gr=gradeAt(R.d,D)*100,ah=(lerpArr(R.d.ele,Math.min(R.d.total,D+500))-lerpArr(R.d.ele,D))/Math.max(1,Math.min(500,R.d.total-D))*100;
  const gc=g=>g>10?'#ff3d5a':g>8?'#ff7a2b':g>6?'#ffb020':g>3?'#dbe36a':'#3ed48a';
  $('gradeB').innerHTML=`<b style="color:${gc(gr)}">${nf(gr)} %</b><span>Nästa 500 m: <em style="color:${gc(ah)}">${nf(ah)} %</em></span>`;
  drawProfileMarker();
}
let alertT=0;function bigAlert(t){speak(t);const a=$('alert');a.textContent=t;a.classList.add('on');clearTimeout(alertT);alertT=setTimeout(()=>a.classList.remove('on'),3500)}

/* ---------- controls ---------- */
const SPEEDS=[1,2,5,10,30,60];
$('spd').onclick=()=>{if(!R)return;R.speed=SPEEDS[(SPEEDS.indexOf(R.speed)+1)%SPEEDS.length];$('spd').textContent=R.speed+'×';$('spd').style.background=R.speed>1?'var(--acc)':'';$('spd').style.color=R.speed>1?'#140a05':''};
$('skip').onclick=()=>{if(R&&R.skip){R.fast=true;R.skip()}};
$('pause').onclick=()=>{if(!R)return;R.auto=false;R.paused=!R.paused;$('pause').textContent=R.paused?'▶':'II';if(R.paused)$('tip').textContent='Pausat'};
$('stop').onclick=()=>{if(R){R.done=true;R.aborted=true;if(R.paused){R.paused=false}}};
const applyCompact=()=>{$('view').classList.toggle('compact',!!S.compact);$('ride').classList.toggle('compact',!!S.compact);if(R&&R.px)drawProfile()};
document.querySelector('.iv').onclick=document.querySelector('.clock').onclick=()=>{S.compact=!S.compact;save();applyCompact()};applyCompact();
$('snd').onclick=()=>{S.sound=!S.sound;save();$('snd').textContent=S.sound?'🔊':'🔇';if(S.sound)audioInit();else{try{speechSynthesis.cancel()}catch(e){}crowd(0)}};$('snd').textContent=S.sound?'🔊':'🔇';
$('bigb').onclick=()=>{S.bign=!S.bign;save();$('bigb').setAttribute('aria-pressed',S.bign);if(!S.bign)$('bign').classList.add('hide')};$('bigb').setAttribute('aria-pressed',!!S.bign);
$('bign').onclick=()=>$('bigb').click();
$('camb').onclick=()=>{S.cam=(S.cam+1)%CAMS.length;save();$('camb').textContent=CAMS[S.cam];camPos=null};
$('cam').onclick=()=>{if(!R||!R.video)return;const V=R.video;V.show=!V.show;$('cam').textContent=V.show?'3D':'Film';$('vid').classList.toggle('hide',!V.show);$('mini').classList.toggle('hide',!V.show);if(!V.show)$('vid').pause()};
document.addEventListener('keydown',e=>{if(!R)return;if(e.key==='ArrowUp')adjust(1);if(e.key==='ArrowDown')adjust(-1);if(e.key===' '){e.preventDefault();$('pause').click()}if(e.key==='f')$('spd').click();if(e.key==='n')$('skip').click();if(e.key==='c')$('camb').click()});
function resetCtrls(kind){$('spd').textContent='1×';$('spd').style.background='';$('spd').style.color='';$('pause').textContent='II';$('camb').textContent=CAMS[S.cam];$('skip').classList.toggle('hide',kind!=='train')}

/* ---------- video sync (training) ---------- */
function setupVideo(id){
  const v=VID[id],el=$('vid');$('cam').classList.add('hide');el.classList.add('hide');$('mini').classList.add('hide');
  if(!v)return null;
  const d=R.d,n=d.ele.length,a=new Float32Array(n);let t=0;
  for(let i=1;i<n;i++){t+=10/Math.max(1.5,steadySpeed(240,gradeAt(d,i*10),80));a[i]=t}
  const k=(v.end-v.start)/t;for(let i=0;i<n;i++)a[i]=v.start+a[i]*k;
  el.src=v.url;el.currentTime=v.start;el.classList.remove('hide');$('mini').classList.remove('hide');$('mini').style.backgroundImage=`url(data/${id}-thumb.jpg)`;
  const pts=[];for(let i=0;i<n;i+=6)pts.push(`${(d.x[i]/d.size+.5)*100},${(.5-d.y[i]/d.size)*100}`);
  $('mini').innerHTML=`<svg viewBox="0 0 100 100"><polyline points="${pts.join(' ')}" fill="none" stroke="#fff" stroke-width="1.6"/><circle id="mdot" r="3.2" fill="#ff6a2b" stroke="#fff" stroke-width="1.2"/></svg>`;
  $('cam').classList.remove('hide');$('cam').textContent='3D';
  return{acc:a,show:true,lastSeek:0};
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
async function startTraining(id){
  const d=await enterRide(id,'train');
  const plan=buildPlan(S.goal,S.dur);
  const me={name:'Du',dist:0,v:0,m:S.pkg,me:true,lane:0};
  me.v3d=makeRider(0xff6a2b,0x222222,null);scene.add(me.v3d.g);
  R={kind:'train',id,d,plan,me,all:[me],speed:1,total:plan.reduce((a,s)=>a+s.sec,0),t:0,hr:S.prest+30,cad:0,effort:0,gear:6,paused:false,laps:0,start:Date.now(),rec:[],p3:[],goal:S.goal,
    log:{hr:[],zone:[0,0,0,0,0],inZone:0,gain:0,lastEle:d.ele[0],maxHr:0}};
  // steep sections for hill intervals
  {const n=d.ele.length,gs=[];for(let i=0;i<n;i++)gs.push(gradeAt(d,i*10));const so=[...gs].sort((a,b)=>a-b);const thr=Math.max(.07,so[Math.floor(n*.7)]);
   R.steep=gs.map(g=>g>=thr);R.thr=thr}
  const steepAt=D=>R.steep[Math.max(0,Math.min(R.steep.length-1,Math.round(D/10)))];
  const nextSteep=D=>{for(let i=Math.round(D/10);i<R.steep.length;i++)if(R.steep[i])return i*10-D;return null};
  const eff=s=>s.kind!=='hills'?s:steepAt(me.dist)?{...s,name:'Backe! Tryck på',z:[82,89],rpe:7,cad:[70,82],hot:true}:{...s,name:'Lugnt till nästa backe',z:[60,70],rpe:3,cad:[85,95]};
  R.cur=()=>{let t=R.t;for(let i=0;i<R.plan.length;i++){if(t<R.plan[i].sec)return{s:eff(R.plan[i]),i,left:R.plan[i].sec-t,el:t};t-=R.plan[i].sec}const i=R.plan.length-1;return{s:R.plan[i],i,left:0,el:R.plan[i].sec}};
  const segStart=i=>R.plan.slice(0,i).reduce((a,x)=>a+x.sec,0);
  const best60=()=>{const P=R.rec.map(r=>r[3]);let b=0,sum=0;for(let i=0;i<P.length;i++){sum+=P[i];if(i>=60)sum-=P[i-60];if(i>=59)b=Math.max(b,sum/60)}return b};
  R.endRamp=()=>{if(R.ftpRes)return;R.ftpRes=Math.round(best60()*.75);R.ramp=false;R.t=segStart(R.plan.length-1);ds('rampend',`That's it! Huge effort. Your FTP is about ${R.ftpRes} watts.`,0,3);bigAlert(`Testet är klart! FTP cirka ${R.ftpRes} watt`);cheer()};
  let lastSeg=-1;
  R.step=dt=>{
    R.t+=dt;const {s,i:si}=R.cur();
    if(si!==lastSeg){lastSeg=si;R.failT=0;if(R.t>1&&R.speed<=5)ds('seg'+si,s.w?`Next step: ${s.w} watts. Stay with it!`:s.kind==='easy'?`${s.name==='Nedvarvning'?'Cool down. Well done, spin it out.':'Recovery. Easy now, breathe.'}`:`Next block: ${Math.round(s.sec/60)} minutes in zone ${zoneOf((s.z[0]+s.z[1])/2)+1}. Let's go!`,0,3);if(R.t>1&&R.speed<=5)speak(s.w?`${s.w} watt`:`${s.name}. ${Math.round(s.sec/60)} minuter${s.kind==='easy'?'':', zon '+(zoneOf((s.z[0]+s.z[1])/2)+1)}`)}
    R.ramp=s.kind==='ramp'&&!R.ftpRes;
    const tHr=S.pmax*(s.z[0]+s.z[1])/200;
    const inp=playerInputs(dt,s.w||hrPower(tHr,90),tHr,(s.cad[0]+s.cad[1])/2);R.P=inp.P;R.psrc=inp.src;me.cad=R.cad;
    if(R.ramp){const el=R.cur().el;if(el>12&&R.P<s.w*.88)R.failT+=dt;else R.failT=Math.max(0,R.failT-dt*.5);if(R.failT>12)R.endRamp()}
    if(!R.ftpRes&&s.kind==='easy'&&si===R.plan.length-1&&S.goal==='ftp')R.endRamp();
    const g=gradeAt(d,me.dist);stepRider(me,R.cad<20&&S.src!=='demo'&&!fresh('power')?0:R.P,g,dt,.32);
    if(me.dist>=d.total){me.dist=0;R.laps++;camPos=null;if(R.video)$('vid').currentTime=R.video.acc[0];if(R.speed<=5)toast(ROUTES.find(r=>r.id===R.id)?.loop?'Varvet klart! Vi kör ett till.':'Toppen! Vi tar en runda till från dalen.')}
    const e=lerpArr(d.ele,me.dist);if(e>R.log.lastEle)R.log.gain+=e-R.log.lastEle;R.log.lastEle=e;
    acc+=dt;if(acc>=1){acc=0;R.log.zone[zoneOf(R.hr/S.pmax*100)]++;R.log.hr.push(R.hr);R.log.maxHr=Math.max(R.log.maxHr,R.hr);const p=R.hr/S.pmax*100;if(p>=s.z[0]-1&&p<=s.z[1]+1)R.log.inZone++}
    recTick(dt,R.laps*d.total+me.dist);R.p3.push(R.P);if(R.p3.length>15)R.p3.shift();
    if(R.t>=R.total)R.done=true;
  };
  R.skip=()=>{if(R.ramp){R.endRamp();camPos=null;return}const c=R.cur();let left=c.left+.05;while(left>0&&!R.done){const h=Math.min(.5,left);R.step(h);left-=h}camPos=null};
  let hudT=0;
  R.hud=now=>{if(now-hudT<200)return;hudT=now;
    const {s,i,left,el}=R.cur(),nx=R.plan[i+1];
    $('ivName').textContent=s.name;$('ivSub').textContent=`${fmt(left)} kvar${nx?' · sedan '+nx.name.toLowerCase()+' '+fmt(nx.sec):''}`;$('ivBar').style.width=(el/s.sec*100)+'%';
    $('clockL').textContent='Kvar av passet';$('clock').textContent=fmt(R.total-R.t);
    commonHud();
    const hr=Math.round(R.hr),p=hr/S.pmax*100,z=zoneOf(p),tz=[zoneOf(s.z[0]+.01),zoneOf(s.z[1]-.01)];
    $('zbar').innerHTML=ZHEX.map((c,k)=>`<div class="${k===z?'on':(k>=tz[0]&&k<=tz[1]?'tg':'')}" style="background:${c}"></div>`).join('');
    const lo=Math.round(S.pmax*s.z[0]/100),hi=Math.round(S.pmax*s.z[1]/100);$('hrT').textContent=`Mål ${lo}–${hi} bpm · zon ${z+1}`;
    const cad=Math.round(R.cad),pc=x=>(x-40)/80*100;$('cadBand').style.left=pc(s.cad[0])+'%';$('cadBand').style.width=(pc(s.cad[1])-pc(s.cad[0]))+'%';$('cadNeedle').style.left=Math.max(0,Math.min(100,pc(cad)))+'%';$('cadT').textContent=`Mål ${s.cad[0]}–${s.cad[1]} rpm`;
    $('rpe').innerHTML=RPEC.map((c,k)=>`<div class="${k+1===s.rpe?'on':''}" style="background:${c}">${k+1}</div>`).join('');$('rpeL').textContent=`RPE ${s.rpe}: ${RPET[s.rpe-1]}`;
    $('sDist').textContent=nf((R.laps*d.total+me.dist)/1000,2)+' km';
    let tip;if(R.cad<30)tip='Trampa igång';else if(p<s.z[0]-2)tip=s.kind==='easy'?'Lugnt, pulsen får gärna stiga lite':'Öka trycket, pulsen ska upp '+(lo-hr)+' slag';
    else if(p>s.z[1]+2)tip='Släpp lite, du ligger över målzonen';else if(cad<s.cad[0]-3)tip='Snabbare tramptakt, sikta på '+s.cad[0]+'+ rpm';else if(cad>s.cad[1]+3)tip='Lugnare tramptakt, lägg på mer motstånd';else tip=s.kind==='easy'?'Bra, håll det lugnt':'Perfekt, håll det här';
    if(s.w){const p3=R.p3.reduce((a,b)=>a+b,0)/Math.max(1,R.p3.length);$('hrT').textContent=`Mål ${s.w} W · zon ${z+1}`;
      tip=R.cad<30?'Trampa igång':p3<s.w*.95?`Öka till ${s.w} W (nu ${Math.round(p3)} W)`:p3>s.w*1.1?`Lite lägre, sikta på ${s.w} W`:`Bra! Håll ${s.w} W`;
      if(S.src!=='demo'&&!fresh('power'))tip='Testet behöver watt från cykeln. '+tip}
    else if(s.kind==='hills'&&!s.hot){const ns=nextSteep(me.dist);if(ns!=null&&R.cad>=30)tip=ns<250?`Brant parti om ${Math.round(ns)} m, gör dig redo!`:`Nästa branta parti om ${nf(ns/1000)} km`;if(ns!=null&&ns<250)sayOnce('st'+Math.round((me.dist+ns)/200),'Brant parti strax, gör dig redo')}
    else if(s.kind==='hills'&&s.hot&&R.cad>=30&&p>=s.z[0]-2&&p<=s.z[1]+2)tip=`Backe på ${nf(gradeAt(d,me.dist)*100)} %, håll zon 4 till toppen av partiet`;
    if(hrMode()&&!fresh('hr'))tip='Ingen puls · anslut pulsbandet eller klockan';if(!R.paused&&!R.auto)$('tip').textContent=tip;$('tip').classList.toggle('hot',!!s.hot||!!s.w&&R.cur().el>40);
    $('tln').style.left=(R.t/R.total*100)+'%';
    {const p3=R.p3.reduce((a,b)=>a+b,0)/Math.max(1,R.p3.length);$('pw').innerHTML=`${Math.round(p3)}<small>W</small>`;$('pwk').textContent=`${nf(p3/(S.pkg-8),1)} W/kg · FTP ${S.pftp} W`;$('pSrc').textContent=R.psrc||''}
    crowd(Math.max(0,1-(d.total-me.dist)/1500)**1.5*.22);
    dsTrain(s,p,cad);
    bigHud(s.w?s.w+' W':`${lo}–${hi}`,s.w?'Mål watt':'Mål puls');
  };
  R.onDone=()=>trainSummary();
  drawProfile();
  $('tl').classList.remove('hide');$('tl').innerHTML=plan.map(s=>`<div style="flex:${s.sec};background:${ZHEX[zoneOf((s.z[0]+s.z[1])/2)]};opacity:${s.kind==='easy'?.5:1}"></div>`).join('')+'<span class="now" id="tln"></span>';
  R.video=setupVideo(id);resetCtrls('train');
  $('loading').classList.add('hide');ds('start',S.goal==='ftp'?"Ramp test. Every minute it gets twenty watts harder. Go until you can't. I'll be right here.":["Okay, let's get to work. Warm up easy, I'll talk you through it.",dsHello()+"{H}! Nice and easy to start. The work comes later."],0,3);startLoop();
}
function trainSummary(){
  const ST=stash(R.ftpRes?'FTP '+R.ftpRes+' W':GOALS.find(g=>g.id===R.goal).name);
  const E=logSession(R.aborted&&!R.ftpRes&&R.t<R.total-R.plan[R.plan.length-1].sec) /* att hoppa över nedvarvningen är inte att avbryta */;
  const ftpBox=R.goal==='ftp'?(R.ftpRes?`<div class="ftpres"><span>Din nya FTP</span><b>${R.ftpRes} W</b><small>${nf(R.ftpRes/(S.pkg-8),2)} W/kg · förut ${S.pftp} W</small><button class="go" id="ftpSave" data-v="${R.ftpRes}">Spara som min FTP</button></div>`:'<p class="note">Testet avslutades innan rampen var klar, så ingen FTP räknades fram.</p>'):'';
  speak(R.ftpRes?`Bra kämpat! Din FTP är ${R.ftpRes} watt`:'Bra kört!');if(S.voice==='ds'&&S.sound)speakEn(R.ftpRes?`Great work. New FTP: ${R.ftpRes} watts.`:dsName("Session done{H}. One more in the bank. Great work today."));
  const L=R.log,hrs=L.hr,secs=Math.max(1,hrs.length);
  $('sumbox').innerHTML=`<h2>${R.goal==='ftp'?'FTP-test klart':'Bra kört!'}</h2><div style="color:var(--mute)">${ROUTES.find(r=>r.id===R.id).name} · ${GOALS.find(g=>g.id===R.goal).name}</div>
  <div class="sgrid"><div><span>Tid</span><b>${fmt(R.t)}</b></div><div><span>Distans</span><b>${nf((R.laps*R.d.total+R.me.dist)/1000)} km</b></div><div><span>Höjdmeter</span><b>${Math.round(L.gain)} m</b></div>
  <div><span>Snittpuls</span><b>${ST.avgHr||'–'}</b></div><div><span>Maxpuls</span><b>${ST.maxHr||'–'}</b></div><div><span>I målzon</span><b>${Math.round(L.inZone/secs*100)} %</b></div></div>
  ${L.zone.map((s,k)=>`<div class="zrow"><span>Zon ${k+1}</span><div style="width:${Math.max(1,s/secs*100)}%;background:${ZHEX[k]}"></div><span>${fmt(s)}</span></div>`).join('')}
  ${ftpBox}${afterRide(E)}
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
function startRace(){
  const rt=getRT();if(rt.tt){TOUR={rt,field:[],stage:0,gc:{},tt:true};runStage(0,true);return}
  TOUR={rt,field:makeField(rt.gt),stage:0,gc:{},kom:{},results:[]};
  TOUR.field.forEach(r=>{TOUR.gc[r.name]=0;TOUR.kom[r.name]=0});TOUR.gc['Du']=0;TOUR.kom['Du']=0;
  if(rt.stages.length>1)LS.set('spin-tour',null);
  runStage(0);
}
function resumeTour(){const sv=LS.get('spin-tour',null);if(!sv)return;const rt=getRT();if(sv.rtId!==rt.id)return;
  TOUR={rt,field:sv.field,stage:sv.stage,gc:sv.gc,kom:sv.kom||{},results:[]};runStage(sv.stage)}
async function runStage(si,tt){
  TOUR.stage=si;const id=TOUR.rt.stages[si];
  const d=await enterRide(id,'race');
  const me={name:'Du',dist:0,v:0,m:S.pkg,me:true,lane:0,ftp:S.pftp,team:['#ff6a2b','#222']};
  me.v3d=makeRider(0xff6a2b,0x222222,null);scene.add(me.v3d.g);
  const ai=(tt?[]:TOUR.field).map((f,i)=>({...f,dist:-(Math.floor((i+1)/4))*2.2,v:0,wbal:f.wp,lane:((i+1)%4-1.5)*1.1,state:'pace',until:0,cad:90,done:false,time:0}));
  me.lane=tt?0:-1.65;
  let ghost=null;const TT=tt?ttLoad(id):null;const chal=tt&&CHAL&&CHAL.r===id?CHAL:null;
  const gsrc=chal?{name:chal.n,trace:chal.tr,step:chal.s||10,time:chal.t}:(tt&&TT.best&&TT.best.trace?{name:'Personbästa',trace:TT.best.trace,step:5,time:TT.best.time}:null);
  if(gsrc){ghost={name:gsrc.name,team:['#9be7ff','#fff'],dist:0,v:0,lane:1.6,ghost:true,trace:gsrc.trace,step:gsrc.step,time:gsrc.time,chal:!!chal};
    ghost.v3d=makeRider(0x9be7ff,0xffffff,chal?gsrc.name:'Personbästa');ghost.v3d.g.traverse(o=>{if(o.material&&!o.isSprite){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.45;o.castShadow=false}});scene.add(ghost.v3d.g)}
  ai.forEach(r=>{r.v3d=makeRider(new THREE.Color(r.team[0]).getHex(),new THREE.Color(r.team[1]).getHex(),sur(r));scene.add(r.v3d.g)});
  R={kind:'race',tt:!!tt,TT,ghost,trace:[],id,d,me,ai,all:[me,...ai,...(ghost?[ghost]:[])],speed:1,t:0,hr:S.prest+40,cad:0,effort:0,gear:6,paused:false,lastAtk:0,events:[],P:0,p3:[],start:Date.now(),rec:[],lead:[0]};
  const mate=ai.find(r=>r.mate);if(mate){mate.dist=-1.2;mate.lane=me.lane}
  const groupPace=.84;
  R.step=dt=>{
    R.t+=dt;
    // player
    const inp=playerInputs(dt,S.pftp*groupPace,S.pmax*.86,90);R.P=Math.max(0,inp.P);R.psrc=inp.src;me.cad=R.cad;
    if(R.ghost){const tr=R.ghost.trace,k=R.t/R.ghost.step,i=Math.floor(k);const a=tr[Math.min(i,tr.length-1)],b=tr[Math.min(i+1,tr.length-1)];const nd=a+(b-a)*(k-i);R.ghost.v=Math.max(0,(nd-R.ghost.dist)/Math.max(dt,1e-3));R.ghost.dist=nd}
    if(R.tt&&R.t>=R.trace.length*5)R.trace.push(Math.round(me.dist*10)/10);
    R.Psum=(R.Psum||0)+R.P*dt;R.Pn=(R.Pn||0)+dt;recTick(dt,me.dist);
    const order=R.all.filter(r=>!r.done&&!r.ghost).sort((a,b)=>b.dist-a.dist);
    const cdaFor=r=>{let c=.32;for(const o of order){const gap=o.dist-r.dist;if(o!==r&&gap>.4&&gap<5){c*=1-.3*(1-gap/5)*Math.min(1,r.v/8);break}}return c};
    me.wp=me.wp||20000;me.wbal=me.wbal??me.wp;if(R.P>S.pftp)me.wbal=Math.max(0,me.wbal-(R.P-S.pftp)*dt);else me.wbal=Math.min(me.wp,me.wbal+(S.pftp-R.P)*dt*.6);
    if(!me.done){stepRider(me,R.cad<20&&S.src!=='demo'&&!fresh('power')?0:R.P,gradeAt(d,me.dist),dt,cdaFor(me));if(me.dist>=d.total){me.done=true;me.time=R.t;R.done=true}}
    // AI
    const remain=r=>d.total-r.dist;
    if(R.t-R.lastAtk>25){
      for(const r of ai){if(r.done||r.state==='attack'||r.wbal<r.wp*.75)continue;
        const front=order.indexOf(r)<6;const late=remain(r)<d.total*.55;const steep=gradeAt(d,r.dist)>.065;
        const p=r.agg*(late?.05:.012)*(steep?1.6:1)*(front?1.3:.6)*dt*10;
        if(r.mate)continue;
        if(Math.random()<p){r.attacks=(r.attacks||0)+1;r.atkT=R.t;r.state='attack';r.until=R.t+25+Math.random()*50;r.atkP=r.ftp*(1.28+r.agg*.25);R.lastAtk=R.t;bigAlert(`${sur(r)} attackerar!`);R.events.push({t:R.t,text:`${r.name} attackerar`});break}}
    }
    for(const r of ai){if(r.done)continue;
      const g=gradeAt(d,r.dist);const idx=order.indexOf(r);const ahead=idx>0?order[idx-1]:null;const gap=ahead?ahead.dist-r.dist:1e9;
      let P;const own=r.ftp*(groupPace+.04*(r.agg-.5));
      const gm=r.dist-me.dist;
      if(r.mate&&r.state!=='cracked'&&!me.done&&gm>-15){ // teammate: ride just in front of you and give you a draft
        if(gm>6)P=r.ftp*.45;else{P=powerFor(Math.max(me.v,1.5),g,r.m,.32)+30*(me.dist+1.6-r.dist)+60*(me.v-r.v);P=Math.max(r.ftp*.4,Math.min(r.wbal>r.wp*.1?r.ftp*1.3:r.ftp,P))}
        r.pulling=gm>0&&gm<4;
        if(r.wbal<r.wp*.06&&!r.spent){r.spent=1;r.state='cracked';bigAlert('Lagkamraten är slut. Nu är du ensam!');ds('matedone',"Erik is empty. He gave everything for you. Now it's up to you!",0,3);R.events.push({t:R.t,text:`${r.name} är slut efter att ha dragit`})}
      }
      else if(r.state==='attack'){P=r.atkP;if(R.t>r.until||r.wbal<r.wp*.25){r.state='pace'}}
      else if(r.state==='cracked'){P=r.ftp*.8;if(r.wbal>r.wp*.6)r.state='pace'}
      else if(ahead&&gap<45){ // follow the wheel
        const need=powerFor(ahead.v,g,r.m,.32*(gap<5?.8:1));P=need+18*(gap-2.2)+40*(ahead.v-r.v);
        const cap=r.wbal>r.wp*.12?r.ftp*1.6:r.ftp*1.0;P=Math.max(r.ftp*.5,Math.min(cap,P));
        if(P<own*.92&&gap<3)P=Math.min(P,own);
      } else P=own;
      if(remain(r)<600&&r.wbal>r.wp*.2&&!r.mate)P=Math.max(P,r.ftp*1.35); // sprint
      if(r.wbal<=0){r.state='cracked';P=r.ftp*.8;if(!r.crackSaid){r.crackSaid=1;R.events.push({t:R.t,text:`${r.name} tappar`})}}
      r.P=r.P==null?P:r.P+(P-r.P)*Math.min(1,dt*1.5);
      const cp=r.ftp;if(r.P>cp)r.wbal-=(r.P-cp)*dt;else r.wbal=Math.min(r.wp,r.wbal+(cp-r.P)*dt*.6);
      stepRider(r,r.P,g,dt,cdaFor(r));r.cad=80+r.P/r.ftp*12;
      if(r.dist>=d.total){r.done=true;r.time=R.t}
    }
    // lanes: spread riders who are close together
    let row=0,lastD=1e9;for(const r of order){if(lastD-r.dist<1.8)row++;else row=0;lastD=r.dist;if(!r.me)r.lane=[-1.2,0.2,1.4,-.4][row%4]}
    if(mate&&mate.pulling)mate.lane=me.lane;
    // TV time gaps: when did the race leader pass each 25 m mark
    if(order[0]){const k=Math.floor(Math.min(order[0].dist,d.total)/25);while(R.lead.length<=k)R.lead.push(R.t)}
    R.p3.push(R.P);if(R.p3.length>30)R.p3.shift();
  };
  let hudT=0;
  R.hud=now=>{if(now-hudT<200)return;hudT=now;
    const stageName=`${TOUR.rt.stages.length>1?'Etapp '+(si+1)+': ':''}${ROUTES.find(r=>r.id===id).name}`;
    const remM=d.total-me.dist;
    if(R.speed<=5){if(remM<5000&&d.total>7000)sayOnce('k5','Fem kilometer kvar');if(remM<2000)sayOnce('k2','Två kilometer kvar');if(remM<1000)sayOnce('k1','Sista kilometern! Ge allt')}
    crowd(Math.max(0,1-remM/2500)**1.4*.3);
    const order=R.all.filter(r=>!r.ghost).sort((a,b)=>(b.done&&a.done)?a.time-b.time:(b.done?1:a.done?-1:b.dist-a.dist));
    const pos=order.indexOf(me)+1;
    $('ivName').textContent=stageName;$('ivSub').textContent=`Plats ${pos} av ${order.length} · ${nf((d.total-me.dist)/1000)} km kvar`;$('ivBar').style.width=(me.dist/d.total*100)+'%';
    $('clockL').textContent='Loppets tid';$('clock').textContent=fmt(R.t);
    commonHud();
    const p3=R.p3.reduce((a,b)=>a+b,0)/Math.max(1,R.p3.length);
    $('pw').innerHTML=`${Math.round(p3)}<small>W</small>`;$('pwk').textContent=`${nf(p3/(S.pkg-8),1)} W/kg · FTP ${S.pftp} W`;
    $('pw').style.color=p3>S.pftp*1.05?'#ff3d5a':p3>S.pftp*.9?'#ffb020':'';
    $('pSrc').textContent=R.psrc;
    $('sDist').textContent=nf((d.total-me.dist)/1000,1)+' km';
    // wheel ahead
    const ahead=R.all.filter(r=>r.dist>me.dist&&!r.me).sort((a,b)=>a.dist-b.dist)[0];
    const gap=ahead?ahead.dist-me.dist:null;
    $('wheelT').textContent=ahead?(gap<5?`I draften · ${nf(gap,1)} m`:`${Math.round(gap)} m`):'Du leder!';
    $('wheelB').style.width=ahead?Math.max(4,100-gap*2)+'%':'100%';$('wheelB').style.background=!ahead||gap<5?'var(--z3)':gap<25?'var(--z4)':'var(--z5)';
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
      $('ivSub').textContent=`${nf((d.total-me.dist)/1000)} km kvar${delta!=null?` · ${delta<=0?'före':'efter'} rekordet`:''}`;
      if(!R.paused&&!R.auto){$('tip').textContent=d.total-me.dist<1000?'Sista kilometern, ge allt!':(delta!=null&&delta>0?(R.ghost.chal?`Öka, ${R.ghost.name} ligger före`:'Öka lite, du ligger efter ditt rekord'):'Jämnt tempo vinner tempolopp');$('tip').classList.remove('hot')}
      const km=Math.floor(me.dist/2000);if(delta!=null&&km>0&&R.speed<=5)sayOnce('d'+km,`${Math.round(me.dist/1000)} kilometer. Du ligger ${Math.abs(Math.round(delta))} sekunder ${delta<=0?'före':'efter'} ${R.ghost.chal?R.ghost.name:'rekordet'}`);
      $('tv').classList.add('hide');
      dsTT(delta,remM,R.ghost?(R.ghost.chal?R.ghost.name:'your best'):'');
      bigHud(delta!=null?(delta<=0?'−':'+')+fmt(Math.abs(delta)):nf(remM/1000)+' km',delta!=null?(R.ghost.chal?'Mot '+R.ghost.name:'Mot rekordet'):'Kvar');
      return;
    }
    // board: groups
    const gapOf=r=>{if(r.done)return r.time-(order[0].done?order[0].time:r.time);const k=Math.floor(Math.max(0,r.dist)/25);return k<R.lead.length?Math.max(0,R.t-R.lead[k]):0};
    const groups=[];for(const r of order){const gl=groups[groups.length-1];if(gl&&!r.done&&!gl.done&&gl.lastD-r.dist<=20){gl.riders.push(r);gl.lastD=r.dist}else groups.push({riders:[r],lastD:r.dist,done:r.done,gap:gapOf(r)})}
    const gcL=TOUR.rt.stages.length>1?Object.entries(TOUR.gc).sort((a,b)=>a[1]-b[1])[0]:null,komL=TOUR.kom&&TOUR.stage>0?Object.entries(TOUR.kom).sort((a,b)=>b[1]-a[1])[0]:null;
    const jer=r=>(gcL&&gcL[0]===r.name&&TOUR.stage>0?' 🟡':'')+(komL&&komL[1]>0&&komL[0]===r.name?' 🔴':'');
    $('board').innerHTML=groups.map((g,gi)=>(gi?`<div class="grp">${g.done?'I mål':`+${fmt(g.gap)}`} · ${g.riders.length} ${g.riders.length>1?'ryttare':'ryttare'}</div>`:'')+g.riders.map(r=>
      `<div class="${r.me?'me':''}"><em>${order.indexOf(r)+1}</em><i style="background:${r.team[0]}"></i><span>${esc(r.name)}${r.mate?' (lagkamrat)':''}${jer(r)}${r.state==='attack'?' ⚡':r.state==='cracked'?' ↓':''}</span><em>${r.done?fmt(r.time):''}</em></div>`).join('')).join('');
    // TV graphic like on the Tour de France broadcast
    const tvName=(g,i)=>g.riders.some(r=>r.me)?(i===0?'Täten (du)':'Din grupp'):i===0?(g.riders.length===1?'Ensam i täten':'Täten'):g.riders.length>=4?'Klungan':g.riders.length===1?sur(g.riders[0]):'Jagande grupp';
    const myG=groups.findIndex(g=>g.riders.includes(me));const shown=groups.map((g,i)=>({g,i})).filter(({i})=>i<3||i===myG).slice(0,4);
    $('tv').classList.remove('hide');
    $('tv').innerHTML=`<div class="tvh"><span>${me.done?'I mål':nf(Math.max(0,remM)/1000)+' km kvar'}</span><span>${fmt(R.t)}</span></div>`+shown.map(({g,i})=>`<div class="tvr${g.riders.includes(me)?' me':''}"><span class="tvn">${esc(tvName(g,i))}<small>${g.riders.slice(0,3).map(r=>r.me?'Du':esc(sur(r))).join(', ')}${g.riders.length>3?' +'+(g.riders.length-3):''}</small></span><b>${i===0?(g.done?'Mål':''):(g.done?'Mål':'+'+fmt(g.gap))}</b></div>`).join('');
    $('posT').textContent=`${pos}/${order.length}`;
    let tip='Häng på hjulet framför',hot=false;
    const atk=R.ai.find(r=>r.state==='attack'&&r.dist>me.dist-30&&r.dist-me.dist<150);
    if(hrMode()&&!fresh('hr'))tip='Ingen puls · anslut pulsbandet eller klockan';
    else if(R.cad<20&&S.src!=='demo')tip='Trampa igång';
    else if(atk&&atk.dist>me.dist){tip=`Följ med ${sur(atk)}! Öka till ${Math.round(S.pftp*1.25)} W`;hot=true}
    else if(!ahead)tip='Du leder. Håll farten jämn';
    else if(gap>8&&gap<60){tip=`Stäng luckan på ${Math.round(gap)} m`;hot=gap>25}
    else if(gap<5)tip='Du sitter på hjul och sparar kraft';
    else if(mate&&mate.pulling)tip=`${mate.name.split(' ')[0]} drar åt dig. Sitt kvar på hjulet`;
    if(d.total-me.dist<1000)tip='Sista kilometern, ge allt!';
    if(!R.paused&&!R.auto){$('tip').textContent=tip;$('tip').classList.toggle('hot',hot)}
    dsRace({me,remM,atk,gap,ahead,mate,myG,groups,order,gr:gradeAt(d,me.dist)*100,ah500:(lerpArr(d.ele,Math.min(d.total,me.dist+500))-lerpArr(d.ele,me.dist))/5,tot:d.total});
    bigHud(myG>0?'+'+fmt(groups[myG].gap):'Täten',myG>0?'Efter täten':`Plats ${pos}`);
  };
  R.onDone=()=>finishStage();
  drawProfile();$('tl').classList.add('hide');$('tv').classList.toggle('hide',!!tt);R.video=null;$('vid').classList.add('hide');$('mini').classList.add('hide');$('cam').classList.add('hide');resetCtrls('race');
  $('loading').classList.add('hide');bigAlert('Start!');
  ds('start',tt?["Time trial. Find your rhythm. Steady power, no heroics in the first kilometre.","Right, just you and the clock. Settle in and build into it."]:si>0?["New day, new mountain. Legs might be heavy, trust them. Stay in the wheels early.","Stage "+(si+1)+". Patience early, we race in the final."]:["Right, here we go{H}. Stay calm, stay in the wheels, let them do the work early.","Okay, race on. Save your matches for the steep parts."],0,3);startLoop();
}
function finishStage(){
  const d=R.d,me=R.me;
  if(R.aborted&&!me.done){stash(R.tt?'Tempolopp':TOUR.rt.name);const E=logSession(true);R=null;$('summary').classList.remove('hide');$('sumbox').innerHTML=`<h2>Loppet avbrutet</h2>${E?`<p class="note">Det du hann cykla är sparat under Min utveckling.</p>`:''}<div class="btns">${E?fitBtn():''}<button id="again" class="pri">Till start</button></div>`;endRide();return}
  if(R.tt){const test=S.src==='demo'||!!R.fast,TT=R.fast?ttLoad(R.id,test):R.TT;const rec={time:me.time,date:new Date().toLocaleDateString('sv-SE'),avgP:Math.round(R.Psum/Math.max(1,R.Pn)),src:S.src};
    const ST=stash('Tempolopp');rec.avgHr=ST.avgHr;ST.time=me.time;ST.trace=[...R.trace,d.total];
    const E=logSession();
    const ch=R.ghost&&R.ghost.chal?R.ghost:null;
    const pb=!TT.best||me.time<TT.best.time;const prev=TT.best;TT.hist.push(rec);if(TT.hist.length>30)TT.hist.shift();if(pb){R.trace.push(d.total);TT.best={...rec,trace:R.trace}}ttSave(R.id,TT,test);
    const bars=TT.hist.slice(-10);const mx=Math.max(...bars.map(h=>h.time)),mn=Math.min(...bars.map(h=>h.time));
    const head=ch?(me.time<ch.time?`Du slog ${ch.name}!`:`${ch.name} vann den här gången`):pb?(prev?'Nytt personbästa!':'Första tiden satt!'):'Bra kört!';speak(head);
    if(S.voice==='ds'&&S.sound){try{speechSynthesis.cancel()}catch(e){}speakEn(ch?(me.time<ch.time?`Yes! You beat ${ch.name}! Brilliant ride!`:`${ch.name} takes this one. We'll get them next time.`):pb&&prev?"New personal best! Outstanding ride!":"Good work. That's your benchmark.")}cheer();
    if(ch){CHAL=null;history.replaceState(null,'',location.pathname+location.search)}
    $('sumbox').innerHTML=`<h2>${esc(head)}</h2><div style="color:var(--mute)">Tempolopp ${ROUTES.find(r=>r.id===R.id).name}${ch?` · ${esc(ch.name)}: ${fmt(ch.time)} · skillnad ${me.time<ch.time?'−':'+'}${fmt(Math.abs(me.time-ch.time))}`:''}</div>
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
  const bonus=[10,6,4];const lines=res.map((r,i)=>({...r,bonus:TOUR.rt.stages.length>1?(bonus[i]||0):0}));
  lines.forEach(l=>TOUR.gc[l.name]+=l.time-l.bonus);
  const win=res[0].time,myPos=res.findIndex(r=>r.me)+1;
  const gc=Object.entries(TOUR.gc).sort((a,b)=>a[1]-b[1]);const g0=gc[0][1];
  const multi=TOUR.rt.stages.length>1,last=TOUR.stage>=TOUR.rt.stages.length-1;
  const KP=[15,12,10,8,6,4];if(multi){TOUR.kom=TOUR.kom||{};res.forEach((r,i)=>{TOUR.kom[r.name]=(TOUR.kom[r.name]||0)+(KP[i]||0)})}
  const kom=multi?Object.entries(TOUR.kom).sort((a,b)=>b[1]-a[1]).slice(0,5):[];
  if(multi){ // fatigue: everyone loses a little, attackers and the teammate who pulled lose more
    let seed=TOUR.stage*977+13;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
    R.ai.forEach((r,i)=>{const f=TOUR.field[i];if(!f)return;const loss=.006+rnd()*.014+(r.attacks||0)*.004+(r.spent?.01:0);f.ftp*=1-loss;f.wp*=1-loss*.5;f.wkg=f.ftp/f.kg});
    if(!last)LS.set('spin-tour',{rtId:TOUR.rt.id,field:TOUR.field,stage:TOUR.stage+1,gc:TOUR.gc,kom:TOUR.kom});else LS.set('spin-tour',null)}
  speak(myPos===1?'Seger!':myPos<=3?'Pallplats!':'Plats '+myPos);
  if(S.voice==='ds'&&S.sound){try{speechSynthesis.cancel()}catch(e){}speakEn(dsName(myPos===1?(multi&&!last?"Yes! Yes! You've won the stage{H}! What a ride!":"Yes! Yes! You've won it{H}! What a ride!"):myPos<=3?`Podium! ${ORDW[myPos][0].toUpperCase()+ORDW[myPos].slice(1)} place. Brilliant ride today{H}.`:`${ORDW[myPos]?ORDW[myPos][0].toUpperCase()+ORDW[myPos].slice(1)+' place':'Position '+myPos}. ${sur(res[0])} won it. ${multi&&!last?"Good work today. Recover well, we go again tomorrow.":"Good work today{H}. Every race makes you stronger."}`))}if(myPos<=3)cheer();
  const avgP=Math.round(R.Psum/Math.max(1,R.Pn)||0);
  $('sumbox').innerHTML=`<h2>${myPos===1?'Seger!':myPos<=3?'Pallplats!':'Plats '+myPos}</h2>
   <div style="color:var(--mute)">${multi?'Etapp '+(TOUR.stage+1)+': ':''}${ROUTES.find(r=>r.id===R.id).name} · din tid ${fmt(me.time)}</div>
   <h3 style="margin:16px 0 0;font-size:22px">Etappresultat</h3>
   <table class="res"><tr><th>#</th><th>Ryttare</th><th>Tid</th></tr>${res.map((r,i)=>`<tr class="${r.me?'me':''}"><td>${i+1}</td><td><i style="display:inline-block;width:8px;height:14px;border-radius:2px;background:${r.team[0]};margin-right:8px"></i>${esc(r.name)}</td><td>${i?'+'+fmt(r.time-win):fmt(r.time)}</td></tr>`).join('')}</table>
   ${multi?`<h3 style="margin:16px 0 0;font-size:22px">Sammanställning${last?' (slutlig)':''}</h3><table class="res"><tr><th>#</th><th>Ryttare</th><th>Tid</th></tr>${gc.map(([n,t],i)=>`<tr class="${n==='Du'?'me':''}"><td>${i+1}</td><td>${n==='Du'?'<b>Du</b>':esc(n)}${i===0?' 🟡':''}</td><td>${i?'+'+fmt(t-g0):fmt(t)}</td></tr>`).join('')}</table>
   <h3 style="margin:16px 0 0;font-size:22px">Bergspriset 🔴</h3><table class="res"><tr><th>#</th><th>Ryttare</th><th>Poäng</th></tr>${kom.map(([n,p],i)=>`<tr class="${n==='Du'?'me':''}"><td>${i+1}</td><td>${n==='Du'?'<b>Du</b>':esc(n)}${i===0?' 🔴':''}</td><td>${p}</td></tr>`).join('')}</table>
   ${!last?`<p class="note">Loppet sparas. Du kan köra nästa etapp nu eller en annan dag via Tävla.</p>`:''}`:''}
   ${afterRide(E)}
   <div class="btns">${multi&&!last?'<button id="nextStage" class="pri">Nästa etapp</button>':''}${fitBtn()}<button id="again" class="${multi&&!last?'':'pri'}">Till start</button></div>`;
  endRide();
}

migrateHistory();
renderSetup();
Promise.all(ROUTES.map(async r=>{try{routeData[r.id]=await (await fetch(`data/${r.id}-route.json`)).json()}catch(e){routeErr[r.id]=1}})).then(renderSetup);
}
