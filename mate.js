/* Sällskap på träningspasset (inte i lopp): en påhittad kamrat som kör med på olika sätt, eller ditt eget bästa pass som hare.
   Kamraten styrs av avståndet till dig (b.want, meter framför), så den försvinner aldrig. Haren följer ett sparat pass sekund för sekund.
   Allt som ska överleva en omladdning ligger på ryttaren själv, som sparas med R.all. Haren hittar sitt pass igen via b.src. */
const MATE=(()=>{
let X=null;
const MODES=[
  ['','Kör ensam','Bara du och vägen.'],
  ['side','Sällskap','Kör bredvid dig i din takt och pratar lite på vägen.'],
  ['pace','Håller tempot','Kör precis så hårt som passet kräver. Väntar in dig om du tappar.'],
  ['chase','Jaga ikapp','Drar iväg i varje block. Ligg i målzonen så hinner du ikapp innan blocket är slut.'],
  ['turn','Turas om att dra','Ni delar på jobbet i blocken: kamraten drar, sedan är det din tur.'],
  ['pr','Jaga ditt PR','Ditt bästa pass på rutten kör framför dig som en hare.']];
const TEAM=['#2fc4a8','#0f3a32'],HARE=['#9be7ff','#ffffff'];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mod=(a,b)=>((a%b)+b)%b,pick=a=>a[Math.floor(Math.random()*a.length)];
const mode=()=>MODES.some(m=>m[0]===X.S.mate)?X.S.mate:'';
const name=()=>String(X.S.mname||'').trim().slice(0,14)||'Erik';
const km=m=>X.nf(m/1000)+' km',day=e=>new Date(e.date).toLocaleDateString(I18N.loc,{day:'numeric',month:'short'});

/* ---------- ditt PR: bästa passet på rutten, räknat från starten ---------- */
// De här rutterna fick långsammare svängar eller ny sträckning 27 dec 2026. Äldre pass där har inga sparade avstånd och går inte att jämföra
const MOVED=/^(kobenhavn|stockholm|oslo|sydney|valkenburg|hellas|velamsund)$/,cache=new Map();
function trace(e){ // avstånd över tid: {T:[s],D:[m],dur}
  if(cache.has(e.date))return cache.get(e.date);
  const d=X.routeData[e.route],c=e.c;if(!d||!c||!(c.s>0))return null;
  let D=null;const ok=a=>Array.isArray(a)&&a.length>2&&a.every((x,i)=>Number.isFinite(x)&&x>=(i?a[i-1]:0));
  if(ok(c.d))D=[0,...c.d];
  else if(Array.isArray(c.p)&&c.p.length>2&&e.dist>0&&!MOVED.test(e.route)){ // äldre pass: räkna fram avståndet från wattkurvan, skalat så att slutet stämmer
    D=[0];const r={v:0,dist:0,m:X.S.pkg},back=X.useSurf(e.route);
    for(let t=1;t<=e.dur;t++){X.stepRider(r,c.p[Math.min(c.p.length-1,Math.floor((t-1)/c.s))],X.gradeAt(d,mod(r.dist,d.total)),1,.32);if(t%c.s===0||t===e.dur)D.push(r.dist)}
    back();const k=e.dist/Math.max(1,r.dist);D=D.map(x=>x*k)}
  const o=D&&{D,T:D.map((_,i)=>Math.min(e.dur,i*c.s)),dur:e.dur};cache.set(e.date,o);return o}
function at(o,t){ // mjuk kurva genom punkterna, annars rycker haren till vid varje mätpunkt
  const{T,D}=o,n=T.length-1;if(t<=0)return 0;if(t>=T[n])return D[n];
  const i=Math.min(n-1,Math.floor(t/T[1])),h=T[i+1]-T[i]||1,u=(t-T[i])/h,sec=j=>j<0?0:j>=n?sec(n-1):(D[j+1]-D[j])/(T[j+1]-T[j]||1),sl=j=>Math.min((sec(j-1)+sec(j))/2,3*sec(j-1),3*sec(j));
  return D[i]+h*(u*(1-u)*(1-u)*sl(i)-u*u*(1-u)*sl(i+1))+(D[i+1]-D[i])*u*u*(3-2*u)}
function when(o,s){const{T,D}=o,n=D.length-1;if(s>D[n])return null;let i=1;while(i<n&&D[i]<s)i++;return T[i-1]+(T[i]-T[i-1])*clamp((s-D[i-1])/Math.max(.1,D[i]-D[i-1]),0,1)}
const usable=(e,id,cut)=>e.route===id&&(e.cut||0)===(cut||0)&&!e.ab&&e.dur>=300&&(e.kind==='train'||e.kind==='ftp'||e.kind==='tt'&&!e.cut);
// Bland pass som räcker hela tiden vinner det som kommit längst vid den tiden. Räcker inget, ta det längsta.
function best(id,sec,skip,cut){
  const all=X.getLog().filter(e=>usable(e,id,cut)&&e.date!==skip),real=all.filter(e=>!X.isTest(e)),demo=all.filter(e=>e.src==='demo'&&e.test!==1);
  const find=L=>{const C=L.map(e=>({e,o:trace(e)})).filter(c=>c.o),F=C.filter(c=>c.e.dur>=sec*.97);
    return F.length?F.reduce((a,c)=>at(c.o,sec)>at(a.o,sec)?c:a):C.length?C.reduce((a,c)=>c.e.dur>a.e.dur?c:a):null};
  return X.S.src==='demo'?find(demo)||find(real):find(real)}

/* ---------- valet på startsidan ---------- */
function setup(id,sec,cut){
  const m=mode(),$=X.$;$('foMateV').innerHTML=`${m&&m!=='pr'?`<b style="font-weight:inherit" data-raw>${X.esc(name())}: </b>`:''}<b style="font-weight:inherit">${MODES.find(x=>x[0]===m)[1]}</b>`;
  $('mates').innerHTML=MODES.map(([k,n,d])=>`<button class="goal" data-mt="${k}" aria-pressed="${m===k}"><b>${n}</b><span>${d}</span></button>`).join('');
  $('mnameL').classList.toggle('hide',!m||m==='pr');if(document.activeElement!==$('mname'))$('mname').value=X.S.mname||'';
  let t='';if(m==='pr'&&X.routeData[id]){const b=best(id,sec,null,cut),r=X.rName(id);
    t=!b?`Du har inget PR på ${r} än. Kör passet, så blir det haren nästa gång.`:b.e.dur>=sec*.97?`Ditt PR på ${r}: ${km(at(b.o,Math.min(sec,b.o.dur)))} på ${X.fmt(Math.min(sec,b.o.dur))}, från den ${day(b.e)}.${b.e.src==='demo'?' Det är ett demopass.':''}`:
      `Ditt längsta pass på ${r} är ${km(b.o.D[b.o.D.length-1])} på ${X.fmt(b.o.dur)}, från den ${day(b.e)}. Haren kör så långt, sedan är du ensam.`}
  $('mateN').textContent=t}

/* ---------- under passet ---------- */
function create(R,sv){ // sv = ryttaren från ett pass som laddats om
  const ft=R.goal==='field',m=sv?sv.bud:ft?'test':mode();if(!m)return null;
  const dirt=X.trail();let b;
  // fälttest: ditt snabbaste test på samma bana, syns först när testet börjar
  if(m==='test'){const e=sv?X.getLog().find(x=>x.date===sv.src):FTEST.rival(R),o=e&&trace(e);if(!o&&!sv)return null;
    b={name:'Ditt bästa test',team:HARE,ghost:true,trace:o,src:e?e.date:'',lane:dirt?.5:1.3}}else
  if(m==='pr'){const e=sv?X.getLog().find(x=>x.date===sv.src):(best(R.id,R.total,null,R.d.cut)||{}).e,o=e&&trace(e);if(!o&&!sv)return null;
    b={name:'Ditt PR',team:HARE,ghost:true,trace:o,src:e?e.date:'',lane:dirt?.5:1.3}}
  else b={name:name(),team:TEAM,lane:dirt?0:1,m:X.S.pkg,ftp:X.S.pftp,won:0,rounds:0,sv:0,vt:0,vd:0};
  Object.assign(b,{bud:m,dist:0,abs:0,v:0,t:0,want:0,off:0,u:1.35});
  b.v3d=X.makeRider(parseInt(b.team[0].slice(1),16),parseInt(b.team[1].slice(1),16),b.name);if(b.ghost){X.ghostify(b.v3d);b.v3d.g.traverse(o=>{if(o.material&&!o.isSprite){o.material.opacity=.78;o.material.depthWrite=true}})} // tydligare än spöket i tempoloppen, haren ska synas på håll
  X.scene.add(b.v3d.g);return b}
const hideHare=b=>{b.off=1e9;b.outT=-9;b.done=true}; // off gäller på väg, outT i velodromen
let bubT=0;
function bubble(b,t){const el=X.$('mateB');el.innerHTML=`<span data-raw>${X.esc(b.name)}: </span><span>${t}</span>`;el.classList.add('on');clearTimeout(bubT);bubT=setTimeout(()=>el.classList.remove('on'),5000)}
function say(R,b,lines,en,cool=0){if(R.speed>5||cool&&b.saidT!=null&&R.t-b.saidT<cool)return;b.saidT=R.t;const t=pick([].concat(lines));bubble(b,t);X.speak(t);if(en)X.ds('mate'+Math.round(R.t),en,0,2)}

function step(R,dt){
  const b=R.buddy;if(!b||b.done)return;const d=R.d,me=R.me,A=R.laps*d.total+me.dist;
  if(b.bud==='test'){if(!R.fs){b.off=1e9;b.outT=-9;return}if(!b.trace||R.fin){hideHare(b);return}b.off=0;b.outT=null}
  b.t+=dt;
  if(b.bud==='test'){const o=b.trace;b.abs=at(o,b.t);b.v=(at(o,b.t+.5)-at(o,Math.max(0,b.t-.5)))/Math.min(1,b.t+.5);b.gap=b.abs-A;
    if(b.t>=o.dur){hideHare(b);if(R.speed<=5)X.toast('Ditt bästa test är i mål. Kör klart!')}}
  else if(b.bud==='pr'){const o=b.trace;if(!o){hideHare(b);return}
    b.abs=at(o,b.t);b.v=(at(o,b.t+.5)-at(o,Math.max(0,b.t-.5)))/Math.min(1,b.t+.5);b.gap=b.abs-A;
    const lead=b.gap<-8?1:b.gap>8?-1:0;if(lead&&lead!==b.lead){if(b.lead&&b.t>30&&R.speed<=5){X.speak(lead>0?'Du är förbi ditt PR':'Ditt PR är förbi dig, ta det tillbaka');X.ds('pr'+lead,lead>0?"You're ahead of your best ride! Keep it going!":"Your best ride just came past. Go and get it back!",60,2)}b.lead=lead}
    if(b.t>=o.dur){b.res={m:A-o.D[o.D.length-1],t:o.dur};hideHare(b);if(R.t<R.total-5&&R.speed<=5)X.toast(`Ditt PR slutar här. Du är ${Math.abs(Math.round(b.res.m))} m ${b.res.m>=0?'före':'efter'}. Nu kör du längre än du gjort här förut!`)}
  }else{const c=R.cur();drive(R,b,c,dt);
    const gap=b.abs-A,fast=b.bud==='chase'?3.5:2.5,tv=Math.max(0,me.v+clamp((b.want-gap)*.35,-fast,fast));
    b.v+=(tv-b.v)*Math.min(1,dt*1.3);b.abs+=b.v*dt;if(Math.abs(b.abs-A)>150)b.abs=A+b.want;
    b.gap=b.abs-A;b.P=(R.P||0)*clamp(1+(b.v-me.v)*.12,.7,1.35);b.cad=b.v>.5?88+4*Math.sin(b.t/23):0;
    chat(R,b,c)}
  b.dist=mod(b.abs,d.total)}

// Hur långt framför dig kamraten vill ligga just nu
function drive(R,b,c,dt){
  const s=c.s,near=X.trail()?3.2:.5+.5*Math.sin(b.t/17),work=s.kind!=='easy'&&s.kind!=='ramp'&&s.kind!=='cal';
  const Pt=s.w||X.hrPower(X.S.pmax*(s.z[0]+s.z[1])/200,90),go=(x,r)=>b.want+=clamp(x-b.want,-r*dt,r*dt);
  if(b.bud==='pace'){ // en skugga cyklar i passets måltempo, skillnaden mot din fart blir avståndet
    const r={v:b.vt,dist:0,m:b.m};X.stepRider(r,Pt,X.gradeAt(R.d,R.me.dist),dt,.32);b.vt=Math.min(r.v,R.me.v+4);
    b.want=clamp(b.want+(b.vt-R.me.v)*dt,X.trail()?3.2:.3,25);return}
  if(!work){b.ch=null;b.pull='';go(near,2.5);return}
  if(b.bud==='chase'){
    const n=Math.max(1,Math.round(s.sec/300)),len=s.sec/n,k=Math.min(n-1,Math.floor(c.el/len)),el=c.el-k*len,key=c.i+'.'+k;
    if(len<45){go(near,2.5);return}
    if(!b.ch||b.ch.key!==key){lost(R,b);b.ch={key,g:clamp(len*.15,20,60),got:0};b.rounds++;say(R,b,['Ta mig om du kan!','Nu drar jag!','Häng på, jag sticker!'],`${b.name} is off! Chase it down before the block ends.`)}
    const C=b.ch,run=Math.min(20,len*.25);C.go=el>=run;
    if(C.got){go(near,2.5);return}
    if(el<run){go(C.g,C.g/run*1.15);return}
    // i nedre kanten av målzonen är du ikapp precis innan blocket är slut, hårdare går fortare. Utan wattmätare släpar pulsen, så i början får du inte tappa för det
    const Pl=s.w||X.hrPower(X.S.pmax*s.z[0]/100,90);let f=clamp(1+4*((R.P||0)/Math.max(1,Pl)-1),-.5,2.5);if(X.hrMode()&&!X.fresh('power')&&el<110)f=Math.max(f,.7);if(R.cad<20&&X.S.src!=='demo'&&!X.hrMode())f=-.5;
    b.want=Math.min(C.g*1.4,b.want-C.g/(len*.92-run)*f*dt);
    if(b.want<=1&&b.abs-(R.laps*R.d.total+R.me.dist)<5){C.got=1;b.won++;say(R,b,['Du tog mig! Snyggt jobbat.','Ikapp! Starkt.','Där satt den!'],`You caught ${b.name}! Brilliant!`)}
    b.want=Math.max(b.want,1);return}
  if(b.bud==='turn'){const T=clamp(Math.round(s.sec/6/30)*30,30,120),mine=Math.floor(c.el/T)%2===1,w=mine?'me':'mate';
    if(b.pull!==w){b.pull=w;if(mine)b.turns=(b.turns||0)+1;say(R,b,mine?['Din tur att dra!','Jag är bakom, kör du!']:['Jag tar över, sitt bakom.','Min tur, vila benen lite.'],mine?'Your turn on the front. Steady pressure!':`${b.name} takes the front. Sit in and save a little.`)}
    go(mine?-2.6:3.4,1.2);return}
  go(near,2.5)}
const lost=(R,b)=>{if(b.ch&&!b.ch.got&&b.ch.g)say(R,b,['Jag höll undan. Nästa tar du!','Nära! En gång till.'],`${b.name} stayed away. You'll get the next one.`)};

// Småprat, högst var fjärde minut förutom när ett nytt block börjar
function chat(R,b,c){
  const s=c.s,k=c.i,quiet=b.bud==='chase'||b.bud==='turn';
  if(b.seg!==k){const was=b.seg;b.seg=k;const prev=was!=null&&R.plan[was];if(b.bud==='chase'&&b.ch&&s.kind==='easy')lost(R,b);
    if(was==null)say(R,b,['Hej! Skönt att köra ihop.','Kul att du är med i dag!','Då rullar vi i gång.']);
    else if(k===R.plan.length-1)say(R,b,['Bra kört i dag! Nu rullar vi ner.','Klart! Snurra benen lätt nu.'],null,8);
    else if(s.kind==='easy'&&prev&&prev.kind!=='easy')say(R,b,['Skönt, andas lite.','Snyggt block! Drick något.','Vila ordentligt nu.'],null,8);
    else if(s.kind!=='easy'&&!quiet)say(R,b,['Nu kör vi! Jag är här.','Kom igen, det här tar vi ihop.','Nytt block. Hitta rytmen.'],null,8);
    return}
  if(s.kind!=='easy'&&s.sec>=120&&c.left<30&&c.left>20)return say(R,b,['Snart klart, håll i!','Lite till, sedan vila!'],null,40);
  const g=X.gradeAt(R.d,R.me.dist);if(g>.085)return say(R,b,['Brant här! Korta tramptag.','Uff, den här backen känns.'],null,240);
  say(R,b,s.kind==='easy'?['Fin väg det här.','Hur känns benen?','Glöm inte att dricka.']:['Du ser stark ut.','Jämnt och fint, precis så.','Släpp ner axlarna.','Vi håller det här tillsammans.'],null,240)}

/* ---------- siffror på skärmen och i sammanfattningen ---------- */
function hud(R){
  const el=X.$('clockD'),b=R.buddy;if(!b){el.className='hide';return}
  let t='',l='',k='led';
  if(b.bud==='pr'||b.bud==='test'&&R.fs&&!R.fin){if(!b.done&&b.trace){const A=R.laps*R.d.total+R.me.dist,w=when(b.trace,A),x=w==null?null:b.t-w;
    if(b.t>5){t=x==null?`+${Math.round(-b.gap)} m`:(x<=0?'−':'+')+X.fmt(Math.abs(x));l=b.bud==='pr'?'mot ditt PR':'mot bästa testet';k=x==null||x<=0?'led':'lag'}}}
  else if(b.bud==='chase'&&b.ch){if(b.ch.got){t='Ikapp!';l=`${b.won} av ${b.rounds}`}else if(b.gap>1){t=`${Math.round(b.gap)} m`;l='till '+b.name;k='lag'}}
  else if(b.bud==='pace'&&b.gap>8){t=`${Math.round(b.gap)} m`;l='till '+b.name;k='lag'}
  el.className=t?k:'hide';el.innerHTML=t?`${t}<small>${X.esc(l)}</small>`:''}
function tip(R){const b=R.buddy;if(!b||b.done)return'';
  if(b.bud==='chase'&&b.ch&&!b.ch.got)return b.ch.go?`Jaga ${b.name}! ${Math.max(0,Math.round(b.gap))} m kvar`:`${b.name} drar iväg!`;
  if(b.bud==='turn'&&b.pull)return b.pull==='me'?'Din tur att dra, håll jämnt tryck':`${b.name} drar, häng med`;return''}
function summary(R,E){
  const b=R.buddy,n=b?b.rounds-(R.aborted&&b.ch&&!b.ch.got?1:0):0,box=(h,t,n)=>`<div class="ftpres"><span>${h}</span><b>${X.esc(t)}</b><small>${X.esc(n)}</small></div>`;let o='';
  if(b&&b.bud==='pr'&&b.trace&&b.t>60){const r=b.res||{m:-b.gap,t:b.t},full=b.res||!R.aborted;
    o=box('Mot ditt PR',`${Math.abs(Math.round(r.m))} m ${r.m>=0?'före':'efter'}`,full?r.m>=0?'Du tog haren!':'Haren höll undan den här gången.':`När du slutade, efter ${X.fmt(r.t)}.`)}
  else if(b&&b.bud==='chase'&&n>0)o=box(`Du jagade ${X.esc(b.name)}`,`Ikapp ${b.won} av ${n}`,b.won===n?'Alla! Dags att höja målet?':'Ligg i målzonen hela blocket, så hinner du.');
  else if(b&&b.bud==='turn'&&b.turns)o=box(`Du och ${X.esc(b.name)} delade på jobbet`,`${b.turns} förningar`,'Så många gånger var det din tur att dra.');
  if(E&&!X.isTest(E)&&usable(E,E.route,E.cut)&&trace(E)){const p=best(E.route,E.dur,E.date,E.cut);
    if(p&&p.e.dur>=E.dur*.97&&at(trace(E),E.dur)>at(p.o,E.dur)+1)o+=`<p class="note"><b>Nytt PR på ${X.esc(X.rName(E.route))}:</b> ${km(E.dist)} på ${X.fmt(E.dur)}. Det kan du jaga nästa gång.</p>`}
  return o}
return{init(ctx){X=ctx},setup,create,step,hud,tip,summary,best,trace,at,MODES}})();
