{
const $=id=>document.getElementById(id);
const ZHEX=['#8fa3b0','#3fb4ff','#3ed48a','#ffb020','#ff3d5a'];
const ZB=[50,60,70,80,90,100];
const RPEC=['#7fd6a0','#8fdc8e','#b5e27a','#dbe36a','#f2d35a','#f7b54c','#f7913f','#f46b39','#ee4436','#d61f3a'];
const RPET=['Mycket lätt','Lätt','Lätt, kan prata obehindrat','Måttlig','Lite ansträngande','Ansträngande, korta meningar','Hårt','Mycket hårt, några ord','Nästan max','Max'];
const ROUTES=[
 {id:'adh',name:"Alpe d'Huez",where:"Le Bourg-d'Oisans, Frankrike",tag:'21 numrerade hårnålskurvor, jämn och brant',steep:8.1,pins:21,finish:'ARRIVÉE'},
 {id:'stelvio',name:'Passo dello Stelvio',where:'Prato allo Stelvio, Italien',tag:'48 hårnålar upp till 2 758 m bland glaciärer',steep:7.4,pins:48,finish:'ARRIVO'}
];
const GOALS=[
 {id:'rec',name:'Återhämtning',d:'Lugn rullning i zon 1, kroppen får vila.',z:1},
 {id:'end',name:'Endurance',d:'Lång jämn tid i zon 2. Bygger grundkondition.',z:2},
 {id:'tempo',name:'Tempo',d:'Längre block i zon 3 med korta vilor.',z:3},
 {id:'thr',name:'Tröskel',d:'8-minutersblock i zon 4, precis under syra.',z:4},
 {id:'vo2',name:'VO2-max',d:'Korta hårda intervaller i zon 5.',z:5},
 {id:'climb',name:'Backstyrka',d:'Låg kadens och tungt tryck, som i en riktig backe.',z:3}
];
const DURS=[30,45,60,75,90];
const RTYPES=[
 {id:'one-adh',name:"Endagslopp: Alpe d'Huez",d:'Ett lopp, 14,7 km uppför. Först till toppen vinner.',stages:['adh']},
 {id:'one-stelvio',name:'Endagslopp: Stelvio',d:'Ett långt lopp, 24,4 km uppför till 2 758 m.',stages:['stelvio']},
 {id:'tt-adh',name:"Tempolopp: Alpe d'Huez",d:'Ensam mot klockan hela vägen upp. Du kör mot en spökcyklist från ditt bästa försök.',stages:['adh'],tt:true},
 {id:'tt-stelvio',name:'Tempolopp: Stelvio',d:'Hela Stelvio på tid. Personbästa och alla försök sparas.',stages:['stelvio'],tt:true},
 {id:'tour',name:'Etapplopp: Alperna',d:'Två etapper. Lägst sammanlagd tid vinner, bonussekunder till de tre första.',stages:['adh','stelvio']}
];
const DIFFS=[{id:'easy',name:'Lätt',f:.88},{id:'mid',name:'Medel',f:1.0},{id:'hard',name:'Svår',f:1.1}];
const TEAMS=[['#e8202a','#ffffff'],['#1d4fd8','#ffd200'],['#111111','#36c06a'],['#ffd200','#111111'],['#00a7e1','#ffffff'],['#7a1fa2','#ff8ad8']];
const NAMES=[['Luc Moreau','FR'],['Matteo Rinaldi','IT'],['Jonas Lindqvist','SE'],['Pablo Ibarra','ES'],['Tom de Vries','NL'],['Sam Keller','CH'],['Elia Bassi','IT'],['Yann Rivière','FR'],['Kasper Holm','DK'],['Diego Arroyo','CO'],['Nils Brandt','DE'],['Owen Gale','GB']];

let S={mode:'train',dur:60,goal:'end',src:'demo',pmax:185,prest:55,pkg:82,pftp:230,rtype:'one-adh',diff:'mid',cam:0};
try{Object.assign(S,JSON.parse(localStorage.getItem('spin-settings')||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem('spin-settings',JSON.stringify(S))}catch(e){}};
const routeData={};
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
const RHO=1.05,CRR=.004,G9=9.81;
function steadySpeed(P,grade,m,cda=.32){
  const th=Math.atan(grade);let lo=0,hi=30;
  for(let i=0;i<40;i++){const v=(lo+hi)/2;const need=v*(m*G9*(Math.sin(th)+CRR*Math.cos(th)))+.5*RHO*cda*v*v*v;if(need>P)hi=v;else lo=v}
  return lo;
}
function powerFor(v,grade,m,cda=.32){const th=Math.atan(grade);return Math.max(0,v*(m*G9*(Math.sin(th)+CRR*Math.cos(th)))+.5*RHO*cda*v*v*v)}
function stepRider(r,P,grade,dt,cda){
  const th=Math.atan(grade);
  const F=P/Math.max(r.v,.7)-r.m*G9*(Math.sin(th)+CRR*Math.cos(th))-.5*RHO*cda*r.v*r.v;
  r.v=Math.max(grade<-.02?3:0,Math.min(25,r.v+F/(r.m+1.5)*dt));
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
  const plan=buildPlan(goal,dur);let dist=0;
  for(const s of plan){const P=hrPower(S.pmax*(s.z[0]+s.z[1])/200,90);
    for(let k=0;k<s.sec;k+=10){dist=Math.min(d.total,dist+steadySpeed(P,gradeAt(d,dist),S.pkg)*10)}}
  const cover=dist/d.total;
  let score=100-Math.abs(1-cover)*70;
  if(goal==='climb'||goal==='thr'||goal==='vo2')score+=(r.steep-7.5)*12;
  if(goal==='end'||goal==='tempo'||goal==='rec')score+=(d.total/1000-18)*1.2;
  score=Math.max(20,Math.min(99,Math.round(score)));
  const g=GOALS.find(x=>x.id===goal);
  let why=cover>=1?`Du hinner upp, sedan rullar du vidare från dalen igen.`:`Du kommer cirka ${Math.round(cover*100)} % upp (${nf(dist/1000)} km) på ${dur} min i ${g.name.toLowerCase()}-tempo.`;
  if(goal==='vo2'||goal==='thr'||goal==='climb')why+=r.id==='adh'?' Jämnt brant hela vägen, perfekt för hårda block.':' Längre och lite flackare, bra men mindre intensiv.';
  else why+=r.id==='stelvio'?' Lång och jämn, passar långa block.':' Kort och brant, kräver att du håller igen.';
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

function makeField(){
  const df=DIFFS.find(x=>x.id===S.diff).f,base=S.pftp/(S.pkg-8)*df;
  let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  return NAMES.slice(0,11).map(([name,nat],i)=>{const kg=58+rnd()*16;const wkg=base*(.88+rnd()*.24);
    return{name,nat,team:TEAMS[i%TEAMS.length],kg,m:kg+8,ftp:wkg*kg,wkg,wp:14000+rnd()*12000,agg:.2+rnd()*.8,ai:true}});
}
function renderSetup(){
  document.querySelectorAll('[data-m]').forEach(b=>b.setAttribute('aria-pressed',S.mode===b.dataset.m));
  $('trainUI').classList.toggle('hide',S.mode!=='train');$('raceUI').classList.toggle('hide',S.mode!=='race');
  $('durs').innerHTML=DURS.map(d=>`<button class="chip" data-d="${d}" aria-pressed="${S.dur===d}">${d} min</button>`).join('');
  $('goals').innerHTML=GOALS.map(g=>`<button class="goal" data-g="${g.id}" aria-pressed="${S.goal===g.id}"><b><i style="background:${ZHEX[g.z-1]}"></i>${g.name}</b><span>${g.d}</span></button>`).join('');
  const plan=buildPlan(S.goal,S.dur),tot=plan.reduce((a,s)=>a+s.sec,0);
  $('planbar').innerHTML=plan.map(s=>`<div style="flex:${s.sec};background:${ZHEX[zoneOf((s.z[0]+s.z[1])/2)]};opacity:${s.kind==='easy'?.55:1}"></div>`).join('');
  const work=plan.filter(s=>s.kind!=='easy');
  $('planlbl').innerHTML=`<span>${work.length>1?work.length+' block':work[0].name} · ${work[0].z[0]}–${work[0].z[1]} % av maxpuls · RPE ${work[0].rpe}</span><span>${Math.round(tot/60)} min</span>`;
  $('srcs').innerHTML=[['demo','Demo','Simulerad data. Styr ansträngningen med knappar eller piltangenter.'],['ble','Bluetooth','Technogym-cykel eller effektmätare (watt och kadens), pulsband eller Fenix 6 med "Sänd puls", kadenssensor.']]
   .map(([k,n,d])=>`<button class="goal" data-s="${k}" aria-pressed="${S.src===k}"><b>${n}</b><span>${d}</span></button>`).join('');
  $('bleBox').classList.toggle('hide',S.src!=='ble');
  $('devs').innerHTML=sensor.devs.map(n=>`<span>${esc(n)}</span>`).join('');
  $('srcnote').textContent=S.src==='ble'?'Anslut en enhet i taget. Webbläsarens Bluetooth fungerar i Chrome på Android och dator, men inte på iPhone eller iPad. Utan wattdata räknas watten fram från kadens och motståndet du ställer in i appen (samma nivå som ratten på cykeln).':'';
  ['pmax','prest','pkg','pftp'].forEach(k=>{if(document.activeElement!==$(k))$(k).value=S[k]});
  // routes
  const list=ROUTES.map(r=>({r,f:routeFit(r,S.goal,S.dur)})).sort((a,b)=>b.f.score-a.f.score);
  $('routes').innerHTML=list.map(({r,f},i)=>{const d=routeData[r.id];
    if(!d)return `<div class="route"><div class="body"><h3>${r.name}</h3><div class="where">Laddar …</div></div></div>`;
    const st=rStats(d);
    return `<div class="route"><div class="pic" style="background-image:url(data/${r.id}-thumb.jpg)">${routeOverlay(d)}<span class="fit ${i===0?'top':''}">${i===0?'Bäst för ditt pass · ':''}${f.score} % match</span></div>
    <div class="body"><h3>${r.name}</h3><div class="where">${r.where} · ${r.tag}</div>
    <div class="stats"><span><b>${st.km} km</b>längd</span><span><b>${st.gain} m</b>stigning</span><span><b>${st.avg} %</b>snitt</span><span><b>${Math.round(st.hi)} m</b>topp</span></div>
    ${profileSVG(d,300,46,i===0?'#ff6a2b':'#5d6e66')}<div>${f.why}</div>${vidPicker(r.id)}
    <button class="go" data-r="${r.id}">Starta ${r.name}${VID[r.id]?' med film':''}</button></div></div>`}).join('');
  // race
  $('rtypes').innerHTML=RTYPES.map(t=>`<button class="goal" data-rt="${t.id}" aria-pressed="${S.rtype===t.id}"><b>${t.name}</b><span>${t.d}</span></button>`).join('');
  $('diffs').innerHTML=DIFFS.map(t=>`<button class="chip" data-df="${t.id}" aria-pressed="${S.diff===t.id}">${t.name}</button>`).join('');
  const rt=RTYPES.find(t=>t.id===S.rtype);
  $('stages').innerHTML=rt.stages.map((id,i)=>{const r=ROUTES.find(x=>x.id===id),d=routeData[id];if(!d)return'';const st=rStats(d);
    return `<div><div style="height:110px;background:url(data/${id}-thumb.jpg) center/cover;position:relative">${routeOverlay(d)}</div><p><b>${rt.stages.length>1?'Etapp '+(i+1)+': ':''}${r.name}</b>${st.km} km · ${st.gain} hm · ${st.avg} % snitt</p></div>`}).join('');
  $('field').innerHTML=makeField().sort((a,b)=>b.wkg-a.wkg).map(r=>`<div><i style="background:linear-gradient(${r.team[0]} 60%,${r.team[1]} 60%)"></i><b>${r.name}</b><span>${r.nat} · ${nf(r.wkg,1)} W/kg</span></div>`).join('')+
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
  else if(ds.rt){S.rtype=ds.rt;save();renderSetup()}
  else if(ds.df){S.diff=ds.df;save();renderSetup()}
  else if(ds.vx){URL.revokeObjectURL(VID[ds.vx].url);delete VID[ds.vx];renderSetup()}
  else if(ds.r)startTraining(ds.r);
});
document.addEventListener('change',e=>{const t=e.target;
  if(t.dataset.v&&t.files[0])addVideo(t.dataset.v,t.files[0]);
  if(t.dataset.vs){const v=VID[t.dataset.vs];v.start=Math.max(0,Math.min(+t.value,v.dur-1))}
  if(t.dataset.ve){const v=VID[t.dataset.ve];v.end=Math.max(v.start+1,Math.min(+t.value,v.dur))}
});
['pmax','prest','pkg','pftp'].forEach(k=>$(k).addEventListener('change',()=>{const v=+$(k).value;if(v>0){S[k]=v;save();renderSetup()}}));
$('raceGo').onclick=()=>startRace();

/* ---------- sensors ---------- */
const sensor={hr:null,cad:null,power:null,devs:[],lastCrank:null,lastPCrank:null};
const fresh=k=>sensor[k]!=null&&performance.now()-(sensor[k+'T']||0)<4000;
async function connectBLE(){
  if(!navigator.bluetooth){toast('Bluetooth går inte att nå i den här webbläsaren. Kör Demo, eller öppna i Chrome på Android eller dator.');return}
  try{
    const dev=await navigator.bluetooth.requestDevice({filters:[{services:['heart_rate']},{services:['cycling_power']},{services:['fitness_machine']},{services:['cycling_speed_and_cadence']}],
      optionalServices:['heart_rate','cycling_power','fitness_machine','cycling_speed_and_cadence']});
    const srv=await dev.gatt.connect();const got=[];
    const sub=async(svc,ch,fn)=>{try{const c=await(await srv.getPrimaryService(svc)).getCharacteristic(ch);c.addEventListener('characteristicvaluechanged',e=>fn(e.target.value));await c.startNotifications();got.push(svc)}catch(e){}};
    await sub('heart_rate','heart_rate_measurement',v=>{const f=v.getUint8(0);sensor.hr=f&1?v.getUint16(1,true):v.getUint8(1);sensor.hrT=performance.now()});
    await sub('cycling_power','cycling_power_measurement',v=>{const f=v.getUint16(0,true);sensor.power=v.getInt16(2,true);sensor.powerT=performance.now();let o=4;
      if(f&1)o+=1;if(f&4)o+=2;if(f&16)o+=6;
      if(f&32){const rev=v.getUint16(o,true),t=v.getUint16(o+2,true),L=sensor.lastPCrank;if(L){const dr=(rev-L.rev+65536)%65536,dt=((t-L.t+65536)%65536)/1024;if(dt>0){sensor.cad=Math.round(dr/dt*60);sensor.cadT=performance.now()}}sensor.lastPCrank={rev,t}}});
    await sub('fitness_machine','indoor_bike_data',v=>{const f=v.getUint16(0,true);let o=2;if(!(f&1))o+=2;if(f&2)o+=2;
      if(f&4){sensor.cad=v.getUint16(o,true)/2;sensor.cadT=performance.now();o+=2}if(f&8)o+=2;if(f&16)o+=3;if(f&32)o+=2;
      if(f&64){sensor.power=v.getInt16(o,true);sensor.powerT=performance.now();o+=2}if(f&128)o+=2;if(f&256)o+=5;if(f&512){sensor.hr=v.getUint8(o);sensor.hrT=performance.now()}});
    await sub('cycling_speed_and_cadence','csc_measurement',v=>{const f=v.getUint8(0);let o=1;if(f&1)o+=6;
      if(f&2){const rev=v.getUint16(o,true),t=v.getUint16(o+2,true),L=sensor.lastCrank;if(L){const dr=(rev-L.rev+65536)%65536,dt=((t-L.t+65536)%65536)/1024;if(dt>0){sensor.cad=Math.round(dr/dt*60);sensor.cadT=performance.now()}}sensor.lastCrank={rev,t}}});
    const lbl={heart_rate:'puls',cycling_power:'watt',fitness_machine:'watt',cycling_speed_and_cadence:'kadens'};
    sensor.devs.push(`${dev.name||'Enhet'}: ${[...new Set(got.map(g=>lbl[g]))].join(', ')||'ingen data'}`);renderSetup();
  }catch(e){toast('Ingen enhet ansluten: '+e.message)}
}
$('addDev').onclick=connectBLE;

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
      const dx=(a-gx)*cell,dy=(b-gy)*cell,dist=Math.hypot(dx,dy);const r0=6+cell*.75,r1=r0+cell*1.2;if(dist>r1)continue;const k=b*N+a;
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
  const across=[[-6.2,-1.4,0],[-4.6,0,.02],[-3.2,0,.2],[3.2,0,.8],[4.6,0,.98],[6.2,-1.4,1]]; // offset,dh,u
  const v=[],uv=[],idx=[],col=[];const C=across.length;
  pts.forEach(([x,y,h,tx,ty,s],i)=>{const nx=-ty,ny=tx;across.forEach(([o,dh,u],k)=>{v.push(x+nx*o,h+dh+.05,-(y+ny*o));uv.push(u,s/8)});
    if(i<pts.length-1)for(let k=0;k<C-1;k++){const a=i*C+k,b=a+C;idx.push(a,b,a+1,a+1,b,b+1)}});
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(v,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();
  const rt=canvasTex(256,512,(c,w,h)=>{c.fillStyle='#6b6f5a';c.fillRect(0,0,w,h);
    const x0=w*.2,x1=w*.8;c.fillStyle='#3a3c3f';c.fillRect(x0,0,x1-x0,h);
    for(let k=0;k<5000;k++){const g2=40+Math.random()*50;c.fillStyle=`rgba(${g2},${g2},${g2+3},.5)`;c.fillRect(x0+Math.random()*(x1-x0),Math.random()*h,2,2)}
    for(let k=0;k<1500;k++){c.fillStyle=`rgba(${80+Math.random()*60},${90+Math.random()*50},60,.5)`;c.fillRect(Math.random()<.5?Math.random()*x0:x1+Math.random()*(w-x1),Math.random()*h,3,3)}
    c.fillStyle='#f4f4ef';c.fillRect(x0+6,0,5,h);c.fillRect(x1-11,0,5,h);
    for(let y=0;y<h;y+=128)c.fillRect(w/2-3,y,6,64);});
  rt.wrapT=THREE.RepeatWrapping;rt.anisotropy=renderer.capabilities.getMaxAnisotropy();
  const m=new THREE.MeshLambertMaterial({map:rt,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  const road=new THREE.Mesh(g,m);road.receiveShadow=true;scene.add(road);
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
  {const step=25,n=Math.floor(d.total/step)*2;const pg=new THREE.BoxGeometry(.14,1.0,.14);pg.translate(0,.5,0);
    const pm=new THREE.InstancedMesh(pg,new THREE.MeshLambertMaterial({color:0xf2f2ee}),n);const M=new THREE.Matrix4();let i=0;
    for(let s=10;s<d.total-10&&i<n;s+=step)for(const side of[-1,1]){const f=routeFrame(d,s);M.makeTranslation(f.x-f.ty*5.4*side,f.h-.05,-(f.y+f.tx*5.4*side));pm.setMatrixAt(i++,M)}
    pm.count=i;pm.castShadow=true;scene.add(pm);
    const bg=new THREE.BoxGeometry(.1,.16,.16);bg.translate(0,.82,0);const bm=new THREE.InstancedMesh(bg,new THREE.MeshBasicMaterial({color:0xd81e2a}),n);for(let k=0;k<i;k++){pm.getMatrixAt(k,M);bm.setMatrixAt(k,M)}bm.count=i;scene.add(bm)}
  {const wallGeo=new THREE.BoxGeometry(.5,.8,2.6);wallGeo.translate(0,.4,0);const segs=[];
    pins.forEach(p=>{for(let s=p.s-45;s<=p.s+45;s+=2.5){if(s<0||s>d.total)continue;segs.push([s,p.cross>0?-1:1])}});
    const wm=new THREE.InstancedMesh(wallGeo,new THREE.MeshLambertMaterial({color:0x9a958a}),Math.max(1,segs.length));const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),U=new THREE.Vector3(0,1,0),P=new THREE.Vector3(),Sc=new THREE.Vector3(1,1,1);
    segs.forEach(([s,side],i)=>{const f=routeFrame(d,s);Q.setFromAxisAngle(U,Math.atan2(f.tx,-f.ty));P.set(f.x-f.ty*5.9*side,f.h-.1,-(f.y+f.tx*5.9*side));M.compose(P,Q,Sc);wm.setMatrixAt(i,M)});
    wm.count=segs.length;wm.castShadow=true;wm.receiveShadow=true;scene.add(wm)}
  const cnt=Math.min(pins.length,R0.pins);
  pins.slice(-cnt).forEach((p,i)=>{const num=cnt-i;const g=new THREE.Group();
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.06,.06,2.4,6),poleM);pole.position.y=1.2;g.add(pole);
    const board=new THREE.Mesh(new THREE.PlaneGeometry(1.4,.9),new THREE.MeshLambertMaterial({map:labelTex(String(num),'#1b5e3a','#ffffff',256,160,110),side:THREE.DoubleSide}));board.position.y=2.6;g.add(board);
    place(g,p.s,p.cross>0?-1:1,7.5)});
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
  const nS=700,body=new THREE.CapsuleGeometry?new THREE.CapsuleGeometry(.25,.9,3,6):new THREE.CylinderGeometry(.25,.25,1.4,6);body.translate(0,.95,0);
  const sm=new THREE.InstancedMesh(body,new THREE.MeshLambertMaterial(),nS);const M=new THREE.Matrix4(),Cc=new THREE.Color();
  for(let i=0;i<nS;i++){const s=d.total-2500+Math.random()*2480;const f=routeFrame(d,Math.max(0,s));const side=Math.random()<.5?-1:1;const off=5+Math.random()*3.5;
    const x=f.x-f.ty*off*side,y=f.y+f.tx*off*side;M.makeTranslation(x,Math.max(terrainH(x,y),f.h-1),-y);sm.setMatrixAt(i,M);Cc.setHSL(Math.random(),.6,.45+Math.random()*.2);sm.setColorAt(i,Cc)}
  sm.castShadow=true;scene.add(sm);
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
  [rear,front].forEach(p=>{const w=new THREE.Mesh(new THREE.TorusGeometry(.33,.022,6,28),black);w.position.copy(p);w.rotation.y=Math.PI/2;w.castShadow=true;bodyG.add(w);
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
  ${train?'':`<div class="card"><h4><span>Watt</span><span id="pSrc"></span></h4><div class="big" id="pw">--<small>W</small></div><div class="tgt" id="pwk"></div></div>`}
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
async function enterRide(id,kind){
  $('setup').classList.add('hide');$('summary').classList.add('hide');$('ride').classList.remove('hide');$('loading').classList.remove('hide');$('loading').textContent='Laddar terräng …';
  $('side').innerHTML=sideHTML(kind);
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
const useGear=()=>S.src==='ble'&&!fresh('power');
function playerInputs(dt,targetP,targetHr,targetCad){
  // returns {P,hr,cad,src}
  const me=R.me;
  if(S.src==='demo'){
    const P=targetP*(1+R.effort);me.Ps=(me.Ps??P)+(P-(me.Ps??P))*Math.min(1,dt*2);
    const hrT=targetHr*(1+R.effort*.35);R.hr+=(hrT-R.hr)*Math.min(1,dt/22);
    const cT=targetCad+R.effort*25;R.cad+=(cT+Math.sin(R.t*.7)*2-R.cad)*Math.min(1,dt*.8);
    return{P:me.Ps,src:'demo'};
  }
  if(fresh('hr'))R.hr=sensor.hr;
  R.cad=fresh('cad')?sensor.cad:R.cad*.9;
  if(fresh('power'))return{P:sensor.power,src:'live'};
  if(fresh('cad'))return{P:S.pftp*.7*Math.pow(R.cad/90,2)*(.55+R.gear*.075),src:'från kadens'};
  return{P:hrPower(R.hr,90),src:'från puls'};
}
function startLoop(){last=performance.now();requestAnimationFrame(loop)}
function loop(now){
  if(!R)return;
  const rdt=Math.min(.1,(now-last)/1000);last=now;
  let simDt=0;
  if(!R.paused&&!R.done){let left=rdt*R.speed;while(left>0&&!R.done){const h=Math.min(.1,left);R.step(h);left-=h;simDt+=h}}
  if(!R)return;
  const dt=Math.min(.5,Math.max(rdt,simDt*.5));
  updateRiders3d(now,rdt);
  placeCamera(dt);
  if(R.video)syncVideo(now);
  if(!R.video||!R.video.show)renderer.render(scene,camera);
  R.hud(now);
  if(R.done&&!R.finished){R.finished=true;R.onDone();return}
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
  if(!camPos){camPos=tgt.clone();camLook=look.clone()}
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
  $('cad').innerHTML=`${Math.round(R.cad)}<small>rpm</small>`;
  $('cadSrc').textContent=S.src==='demo'?'demo':(fresh('cad')?'live':'saknas');
  $('sGrade').textContent=nf(gradeAt(R.d,D)*100)+' %';$('sSpd').textContent=nf(R.me.v*3.6)+' km/h';
  $('sEle').textContent=Math.round(lerpArr(R.d.ele,D))+' m';
  $('gearL').textContent=useGear()?`Motstånd ${R.gear}`:(S.src==='demo'?'Demo:':'Ansträngning');
  const gr=gradeAt(R.d,D)*100,ah=(lerpArr(R.d.ele,Math.min(R.d.total,D+500))-lerpArr(R.d.ele,D))/Math.max(1,Math.min(500,R.d.total-D))*100;
  const gc=g=>g>10?'#ff3d5a':g>8?'#ff7a2b':g>6?'#ffb020':g>3?'#dbe36a':'#3ed48a';
  $('gradeB').innerHTML=`<b style="color:${gc(gr)}">${nf(gr)} %</b><span>Nästa 500 m: <em style="color:${gc(ah)}">${nf(ah)} %</em></span>`;
  drawProfileMarker();
}
let alertT=0;function bigAlert(t){const a=$('alert');a.textContent=t;a.classList.add('on');clearTimeout(alertT);alertT=setTimeout(()=>a.classList.remove('on'),3500)}

/* ---------- controls ---------- */
const SPEEDS=[1,2,5,10,30,60];
$('spd').onclick=()=>{if(!R)return;R.speed=SPEEDS[(SPEEDS.indexOf(R.speed)+1)%SPEEDS.length];$('spd').textContent=R.speed+'×';$('spd').style.background=R.speed>1?'var(--acc)':'';$('spd').style.color=R.speed>1?'#140a05':''};
$('skip').onclick=()=>{if(R&&R.skip)R.skip()};
$('pause').onclick=()=>{if(!R)return;R.paused=!R.paused;$('pause').textContent=R.paused?'▶':'II';if(R.paused)$('tip').textContent='Pausat'};
$('stop').onclick=()=>{if(R){R.done=true;R.aborted=true;if(R.paused){R.paused=false}}};
const applyCompact=()=>{$('view').classList.toggle('compact',!!S.compact);$('ride').classList.toggle('compact',!!S.compact);if(R&&R.px)drawProfile()};
document.querySelector('.iv').onclick=document.querySelector('.clock').onclick=()=>{S.compact=!S.compact;save();applyCompact()};applyCompact();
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
  R={kind:'train',id,d,plan,me,all:[me],speed:1,total:plan.reduce((a,s)=>a+s.sec,0),t:0,hr:S.prest+30,cad:0,effort:0,gear:6,paused:false,laps:0,
    log:{hr:[],zone:[0,0,0,0,0],inZone:0,gain:0,lastEle:d.ele[0],maxHr:0}};
  R.cur=()=>{let t=R.t;for(let i=0;i<R.plan.length;i++){if(t<R.plan[i].sec)return{s:R.plan[i],i,left:R.plan[i].sec-t,el:t};t-=R.plan[i].sec}const i=R.plan.length-1;return{s:R.plan[i],i,left:0,el:R.plan[i].sec}};
  R.step=dt=>{
    R.t+=dt;const {s}=R.cur();
    const tHr=S.pmax*(s.z[0]+s.z[1])/200;
    const inp=playerInputs(dt,hrPower(tHr,90),tHr,(s.cad[0]+s.cad[1])/2);R.P=inp.P;R.psrc=inp.src;me.cad=R.cad;
    const g=gradeAt(d,me.dist);stepRider(me,R.cad<20&&S.src!=='demo'&&!fresh('power')?0:R.P,g,dt,.32);
    if(me.dist>=d.total){me.dist=0;R.laps++;camPos=null;if(R.video)$('vid').currentTime=R.video.acc[0];if(R.speed<=5)toast('Toppen! Vi tar en runda till från dalen.')}
    const e=lerpArr(d.ele,me.dist);if(e>R.log.lastEle)R.log.gain+=e-R.log.lastEle;R.log.lastEle=e;
    acc+=dt;if(acc>=1){acc=0;R.log.zone[zoneOf(R.hr/S.pmax*100)]++;R.log.hr.push(R.hr);R.log.maxHr=Math.max(R.log.maxHr,R.hr);const p=R.hr/S.pmax*100;if(p>=s.z[0]-1&&p<=s.z[1]+1)R.log.inZone++}
    if(R.t>=R.total)R.done=true;
  };
  R.skip=()=>{const c=R.cur();let left=c.left+.05;while(left>0&&!R.done){const h=Math.min(.5,left);R.step(h);left-=h}camPos=null};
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
    if(!R.paused)$('tip').textContent=tip;$('tip').classList.remove('hot');
    $('tln').style.left=(R.t/R.total*100)+'%';
  };
  R.onDone=()=>trainSummary();
  drawProfile();
  $('tl').classList.remove('hide');$('tl').innerHTML=plan.map(s=>`<div style="flex:${s.sec};background:${ZHEX[zoneOf((s.z[0]+s.z[1])/2)]};opacity:${s.kind==='easy'?.5:1}"></div>`).join('')+'<span class="now" id="tln"></span>';
  R.video=setupVideo(id);resetCtrls('train');
  $('loading').classList.add('hide');startLoop();
}
function trainSummary(){
  const L=R.log,hrs=L.hr,avg=hrs.length?Math.round(hrs.reduce((a,b)=>a+b,0)/hrs.length):0,secs=Math.max(1,hrs.length);
  $('sumbox').innerHTML=`<h2>Bra kört!</h2><div style="color:var(--mute)">${ROUTES.find(r=>r.id===R.id).name} · ${GOALS.find(g=>g.id===S.goal).name}</div>
  <div class="sgrid"><div><span>Tid</span><b>${fmt(R.t)}</b></div><div><span>Distans</span><b>${nf((R.laps*R.d.total+R.me.dist)/1000)} km</b></div><div><span>Höjdmeter</span><b>${Math.round(L.gain)} m</b></div>
  <div><span>Snittpuls</span><b>${avg}</b></div><div><span>Maxpuls</span><b>${Math.round(L.maxHr)}</b></div><div><span>I målzon</span><b>${Math.round(L.inZone/secs*100)} %</b></div></div>
  ${L.zone.map((s,k)=>`<div class="zrow"><span>Zon ${k+1}</span><div style="width:${Math.max(1,s/secs*100)}%;background:${ZHEX[k]}"></div><span>${fmt(s)}</span></div>`).join('')}
  <div class="btns"><button id="again" class="pri">Till start</button></div>`;
  endRide();
}
function endRide(){try{$('vid').pause()}catch(e){}R=null;$('summary').classList.remove('hide');
  $('again').onclick=()=>{$('summary').classList.add('hide');$('ride').classList.add('hide');$('setup').classList.remove('hide');renderSetup();scrollTo(0,0)};
  const nx=$('nextStage');if(nx)nx.onclick=()=>{$('summary').classList.add('hide');runStage(TOUR.stage+1)}}

/* ---------- race mode ---------- */
let TOUR=null;
const ttKey=id=>'spin-tt-'+id;
function ttLoad(id){try{return JSON.parse(localStorage.getItem(ttKey(id))||'null')||{best:null,hist:[]}}catch(e){return{best:null,hist:[]}}}
function ttSave(id,o){try{localStorage.setItem(ttKey(id),JSON.stringify(o))}catch(e){}}
function startRace(){
  const rt0=RTYPES.find(t=>t.id===S.rtype);if(rt0.tt){TOUR={rt:rt0,field:[],stage:0,gc:{},tt:true};runStage(0,true);return}
  const rt=RTYPES.find(t=>t.id===S.rtype);
  TOUR={rt,field:makeField(),stage:0,gc:{},results:[]};
  TOUR.field.forEach(r=>TOUR.gc[r.name]=0);TOUR.gc['Du']=0;
  runStage(0);
}
async function runStage(si,tt){
  TOUR.stage=si;const id=TOUR.rt.stages[si];
  const d=await enterRide(id,'race');
  const me={name:'Du',dist:0,v:0,m:S.pkg,me:true,lane:0,ftp:S.pftp,team:['#ff6a2b','#222']};
  me.v3d=makeRider(0xff6a2b,0x222222,null);scene.add(me.v3d.g);
  const ai=(tt?[]:TOUR.field).map((f,i)=>({...f,dist:-(Math.floor((i+1)/4))*2.2,v:0,wbal:f.wp,lane:((i+1)%4-1.5)*1.1,state:'pace',until:0,cad:90,done:false,time:0}));
  me.lane=tt?0:-1.65;
  let ghost=null;const TT=tt?ttLoad(id):null;
  if(tt&&TT.best){ghost={name:'Personbästa',team:['#9be7ff','#fff'],dist:0,v:0,lane:1.6,ghost:true,trace:TT.best.trace};
    ghost.v3d=makeRider(0x9be7ff,0xffffff,'Personbästa');ghost.v3d.g.traverse(o=>{if(o.material&&!o.isSprite){o.material=o.material.clone();o.material.transparent=true;o.material.opacity=.45;o.castShadow=false}});scene.add(ghost.v3d.g)}
  ai.forEach(r=>{r.v3d=makeRider(new THREE.Color(r.team[0]).getHex(),new THREE.Color(r.team[1]).getHex(),r.name.split(' ')[1]);scene.add(r.v3d.g)});
  R={kind:'race',tt:!!tt,TT,ghost,trace:[],id,d,me,ai,all:[me,...ai,...(ghost?[ghost]:[])],speed:1,t:0,hr:S.prest+40,cad:0,effort:0,gear:6,paused:false,lastAtk:0,events:[],P:0,p3:[]};
  const groupPace=.84;
  R.step=dt=>{
    R.t+=dt;
    // player
    const inp=playerInputs(dt,S.pftp*groupPace,S.pmax*.86,90);R.P=Math.max(0,inp.P);R.psrc=inp.src;me.cad=R.cad;
    if(R.ghost){const tr=R.ghost.trace,k=R.t/5,i=Math.floor(k);const a=tr[Math.min(i,tr.length-1)],b=tr[Math.min(i+1,tr.length-1)];const nd=a+(b-a)*(k-i);R.ghost.v=Math.max(0,(nd-R.ghost.dist)/Math.max(dt,1e-3));R.ghost.dist=nd}
    if(R.tt&&R.t>=R.trace.length*5)R.trace.push(Math.round(me.dist*10)/10);
    R.Psum=(R.Psum||0)+R.P*dt;R.Pn=(R.Pn||0)+dt;R.Hsum=(R.Hsum||0)+R.hr*dt;
    const order=R.all.filter(r=>!r.done&&!r.ghost).sort((a,b)=>b.dist-a.dist);
    const cdaFor=r=>{let c=.32;for(const o of order){const gap=o.dist-r.dist;if(o!==r&&gap>.4&&gap<5){c*=1-.3*(1-gap/5)*Math.min(1,r.v/8);break}}return c};
    if(!me.done){stepRider(me,R.cad<20&&S.src!=='demo'&&!fresh('power')?0:R.P,gradeAt(d,me.dist),dt,cdaFor(me));if(me.dist>=d.total){me.done=true;me.time=R.t;R.done=true}}
    // AI
    const remain=r=>d.total-r.dist;
    if(R.t-R.lastAtk>25){
      for(const r of ai){if(r.done||r.state==='attack'||r.wbal<r.wp*.75)continue;
        const front=order.indexOf(r)<6;const late=remain(r)<d.total*.55;const steep=gradeAt(d,r.dist)>.065;
        const p=r.agg*(late?.05:.012)*(steep?1.6:1)*(front?1.3:.6)*dt*10;
        if(Math.random()<p){r.state='attack';r.until=R.t+25+Math.random()*50;r.atkP=r.ftp*(1.28+r.agg*.25);R.lastAtk=R.t;bigAlert(`${r.name.split(' ')[1]} attackerar!`);R.events.push({t:R.t,text:`${r.name} attackerar`});break}}
    }
    for(const r of ai){if(r.done)continue;
      const g=gradeAt(d,r.dist);const idx=order.indexOf(r);const ahead=idx>0?order[idx-1]:null;const gap=ahead?ahead.dist-r.dist:1e9;
      let P;const own=r.ftp*(groupPace+.04*(r.agg-.5));
      if(r.state==='attack'){P=r.atkP;if(R.t>r.until||r.wbal<r.wp*.25){r.state='pace'}}
      else if(r.state==='cracked'){P=r.ftp*.8;if(r.wbal>r.wp*.6)r.state='pace'}
      else if(ahead&&gap<45){ // follow the wheel
        const need=powerFor(ahead.v,g,r.m,.32*(gap<5?.8:1));P=need+18*(gap-2.2)+40*(ahead.v-r.v);
        const cap=r.wbal>r.wp*.12?r.ftp*1.6:r.ftp*1.0;P=Math.max(r.ftp*.5,Math.min(cap,P));
        if(P<own*.92&&gap<3)P=Math.min(P,own);
      } else P=own;
      if(remain(r)<600&&r.wbal>r.wp*.2)P=Math.max(P,r.ftp*1.35); // sprint
      if(r.wbal<=0){r.state='cracked';P=r.ftp*.8;if(!r.crackSaid){r.crackSaid=1;R.events.push({t:R.t,text:`${r.name} tappar`})}}
      r.P=r.P==null?P:r.P+(P-r.P)*Math.min(1,dt*1.5);
      const cp=r.ftp;if(r.P>cp)r.wbal-=(r.P-cp)*dt;else r.wbal=Math.min(r.wp,r.wbal+(cp-r.P)*dt*.6);
      stepRider(r,r.P,g,dt,cdaFor(r));r.cad=80+r.P/r.ftp*12;
      if(r.dist>=d.total){r.done=true;r.time=R.t}
    }
    // lanes: spread riders who are close together
    let row=0,lastD=1e9;for(const r of order){if(lastD-r.dist<1.8)row++;else row=0;lastD=r.dist;if(!r.me)r.lane=[-1.2,0.2,1.4,-.4][row%4]}
    R.p3.push(R.P);if(R.p3.length>30)R.p3.shift();
  };
  let hudT=0;
  R.hud=now=>{if(now-hudT<200)return;hudT=now;
    const stageName=`${TOUR.rt.stages.length>1?'Etapp '+(si+1)+': ':''}${ROUTES.find(r=>r.id===id).name}`;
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
      if(best){const tr=best.trace;let i=tr.findIndex(x=>x>=me.dist);if(i<0)i=tr.length-1;const t0=i>0?(i-1)*5+5*((me.dist-tr[i-1])/Math.max(.1,tr[i]-tr[i-1])):0;delta=R.t-t0;
        html+=`<div class="me" style="grid-template-columns:1fr auto"><span>Mot personbästa (${fmt(best.time)})</span><em style="color:${delta<=0?'var(--z3)':'var(--z5)'};font-size:18px;font-weight:700">${delta<=0?'−':'+'}${fmt(Math.abs(delta))}</em></div>`}
      else html+='<div style="grid-template-columns:1fr"><span>Första försöket. Din tid blir personbästa att jaga nästa gång.</span></div>';
      html+=R.TT.hist.slice(-4).reverse().map(h=>`<div style="grid-template-columns:1fr auto"><span>${esc(h.date)} · ${h.avgP} W</span><em>${fmt(h.time)}</em></div>`).join('');
      $('board').innerHTML=html;$('posT').textContent='Tempolopp';
      $('wheelT').textContent=R.ghost?(R.ghost.dist>me.dist?`Spöket ${Math.round(R.ghost.dist-me.dist)} m före`:`Du leder med ${Math.round(me.dist-R.ghost.dist)} m`):'Ingen spökcyklist än';
      const gg=R.ghost?R.ghost.dist-me.dist:0;$('wheelB').style.width=Math.max(4,Math.min(100,50-gg/2))+'%';$('wheelB').style.background=gg>0?'var(--z5)':'var(--z3)';
      $('ivSub').textContent=`${nf((d.total-me.dist)/1000)} km kvar${delta!=null?` · ${delta<=0?'före':'efter'} rekordet`:''}`;
      if(!R.paused){$('tip').textContent=d.total-me.dist<1000?'Sista kilometern, ge allt!':(delta!=null&&delta>0?'Öka lite, du ligger efter ditt rekord':'Jämnt tempo vinner tempolopp');$('tip').classList.remove('hot')}
      return;
    }
    // board: groups
    const rows=[];let lastD=null,grp=0;const lead=order[0];
    for(const r of order){const dd=r.done?0:(lead.dist-r.dist);if(lastD!==null&&(r.done?false:(lastD-r.dist)>25)){grp++;rows.push({grp:true,t:`+${fmt(dd/Math.max(3,r.v||3))}`})}lastD=r.dist;rows.push(r)}
    let k=0;$('board').innerHTML=rows.slice(0,24).map(r=>{if(r.grp)return `<div class="grp">Grupp ${'·'} ${r.t}</div>`;k++;
      return `<div class="${r.me?'me':''}"><em>${order.indexOf(r)+1}</em><i style="background:${r.team[0]}"></i><span>${esc(r.name)}${r.state==='attack'?' ⚡':r.state==='cracked'?' ↓':''}</span><em>${r.done?fmt(r.time):''}</em></div>`}).join('');
    $('posT').textContent=`${pos}/${order.length}`;
    let tip='Häng på hjulet framför',hot=false;
    const atk=R.ai.find(r=>r.state==='attack'&&r.dist>me.dist-30&&r.dist-me.dist<150);
    if(R.cad<20&&S.src!=='demo')tip='Trampa igång';
    else if(atk&&atk.dist>me.dist){tip=`Följ med ${atk.name.split(' ')[1]}! Öka till ${Math.round(S.pftp*1.25)} W`;hot=true}
    else if(!ahead)tip='Du leder. Håll farten jämn';
    else if(gap>8&&gap<60){tip=`Stäng luckan på ${Math.round(gap)} m`;hot=gap>25}
    else if(gap<5)tip='Du sitter på hjul och sparar kraft';
    if(d.total-me.dist<1000)tip='Sista kilometern, ge allt!';
    if(!R.paused){$('tip').textContent=tip;$('tip').classList.toggle('hot',hot)}
  };
  R.onDone=()=>finishStage();
  drawProfile();$('tl').classList.add('hide');R.video=null;$('vid').classList.add('hide');$('mini').classList.add('hide');$('cam').classList.add('hide');resetCtrls('race');
  $('loading').classList.add('hide');bigAlert('Start!');startLoop();
}
function finishStage(){
  const d=R.d,me=R.me;
  if(R.aborted&&!me.done){R=null;$('summary').classList.remove('hide');$('sumbox').innerHTML=`<h2>Loppet avbrutet</h2><div class="btns"><button id="again" class="pri">Till start</button></div>`;endRide();return}
  if(R.tt){const TT=R.TT;const rec={time:me.time,date:new Date().toLocaleDateString('sv-SE'),avgP:Math.round(R.Psum/Math.max(1,R.Pn)),avgHr:Math.round(R.Hsum/Math.max(1,R.Pn)),src:S.src};
    const pb=!TT.best||me.time<TT.best.time;const prev=TT.best;TT.hist.push(rec);if(TT.hist.length>30)TT.hist.shift();if(pb){R.trace.push(d.total);TT.best={...rec,trace:R.trace}}ttSave(R.id,TT);
    const bars=TT.hist.slice(-10);const mx=Math.max(...bars.map(h=>h.time)),mn=Math.min(...bars.map(h=>h.time));
    $('sumbox').innerHTML=`<h2>${pb?(prev?'Nytt personbästa!':'Första tiden satt!'):'Bra kört!'}</h2><div style="color:var(--mute)">Tempolopp ${ROUTES.find(r=>r.id===R.id).name}</div>
     <div class="sgrid"><div><span>Din tid</span><b>${fmt(me.time)}</b></div><div><span>${prev?'Mot förra rekordet':'Personbästa'}</span><b style="color:${prev?(me.time<=prev.time?'var(--z3)':'var(--z5)'):''}">${prev?(me.time<=prev.time?'−':'+')+fmt(Math.abs(me.time-prev.time)):fmt(TT.best.time)}</b></div><div><span>Snittwatt</span><b>${rec.avgP} W</b></div>
     <div><span>W/kg</span><b>${nf(rec.avgP/(S.pkg-8),2)}</b></div><div><span>Snittpuls</span><b>${rec.avgHr}</b></div><div><span>Datakälla</span><b style="font-size:20px">${S.src==='demo'?'Demo':'Bluetooth'}</b></div></div>
     <h3 style="margin:10px 0 6px;font-size:22px">Dina försök</h3>
     ${bars.map(h=>`<div class="zrow" style="grid-template-columns:90px 1fr 70px"><span>${esc(h.date)}</span><div style="width:${30+70*(mx===mn?1:(mx-h.time)/(mx-mn))}%;background:${h.time===TT.best.time?'var(--acc)':'#5d6e66'}"></div><span>${fmt(h.time)}</span></div>`).join('')}
     <p class="note">Tiderna sparas i den här webbläsaren på den här enheten.</p>
     <div class="btns"><button id="again" class="pri">Till start</button></div>`;
    endRide();return}
  // let the rest of the field finish
  let guard=0;while(R.ai.some(r=>!r.done)&&guard<40000){R.step(.5);guard++}
  const res=R.all.map(r=>({name:r.name,team:r.team,time:r.done?r.time:R.t+600,me:!!r.me})).sort((a,b)=>a.time-b.time);
  const bonus=[10,6,4];const lines=res.map((r,i)=>({...r,bonus:TOUR.rt.stages.length>1?(bonus[i]||0):0}));
  lines.forEach(l=>TOUR.gc[l.name]+=l.time-l.bonus);
  const win=res[0].time,myPos=res.findIndex(r=>r.me)+1;
  const gc=Object.entries(TOUR.gc).sort((a,b)=>a[1]-b[1]);const g0=gc[0][1];
  const multi=TOUR.rt.stages.length>1,last=TOUR.stage>=TOUR.rt.stages.length-1;
  const avgP=Math.round(R.Psum/Math.max(1,R.Pn)||0);
  $('sumbox').innerHTML=`<h2>${myPos===1?'Seger!':myPos<=3?'Pallplats!':'Plats '+myPos}</h2>
   <div style="color:var(--mute)">${multi?'Etapp '+(TOUR.stage+1)+': ':''}${ROUTES.find(r=>r.id===R.id).name} · din tid ${fmt(me.time)}</div>
   <h3 style="margin:16px 0 0;font-size:22px">Etappresultat</h3>
   <table class="res"><tr><th>#</th><th>Ryttare</th><th>Tid</th></tr>${res.map((r,i)=>`<tr class="${r.me?'me':''}"><td>${i+1}</td><td><i style="display:inline-block;width:8px;height:14px;border-radius:2px;background:${r.team[0]};margin-right:8px"></i>${esc(r.name)}</td><td>${i?'+'+fmt(r.time-win):fmt(r.time)}</td></tr>`).join('')}</table>
   ${multi?`<h3 style="margin:16px 0 0;font-size:22px">Sammanställning${last?' (slutlig)':''}</h3><table class="res"><tr><th>#</th><th>Ryttare</th><th>Tid</th></tr>${gc.map(([n,t],i)=>`<tr class="${n==='Du'?'me':''}"><td>${i+1}</td><td>${n==='Du'?'<b>Du</b>':esc(n)}${i===0?' 🟡':''}</td><td>${i?'+'+fmt(t-g0):fmt(t)}</td></tr>`).join('')}</table>`:''}
   <div class="btns">${multi&&!last?'<button id="nextStage" class="pri">Nästa etapp</button>':''}<button id="again" class="${multi&&!last?'':'pri'}">Till start</button></div>`;
  endRide();
}

renderSetup();
Promise.all(ROUTES.map(async r=>{routeData[r.id]=await (await fetch(`data/${r.id}-route.json`)).json()})).then(renderSetup).catch(e=>toast('Kunde inte ladda rutterna: '+e.message));
}
