/* Fälttest och träningsmål: samma sträcka, allt du har, och samma test igen efter några veckor.
   Passet är ett vanligt träningspass (startTraining i app.js) med uppvärmning, ett block av sorten 'test' som tar slut vid mållinjen
   i stället för efter en viss tid, och nedvarvning. I loggen sparas bara själva testet: kind 'field', cut = banans längd i meter.
   Målet ligger i spin-mal {id,len,base,p,wk}: bana, längd, testet man utgår från, procent fler watt, och veckor till nästa test.
   Framsteg mäts i watt. De är riktiga bara från wattmätare eller avlästa på cykeln (mw); ur pulsen går form inte att räkna fram. */
const FTEST=(()=>{
let X=null,choose=false;
const MINS=[10,20,30],PS=[[3,'Försiktigt'],[5,'Lagom'],[8,'Tufft']],WKS=[4,6,8,12],DAY=864e5,WU=600,CD=300;
const km=m=>X.nf(m/1000)+' km',day=t=>new Date(t).toLocaleDateString(I18N.loc,{day:'numeric',month:'short'});
const mins=()=>MINS.includes(X.S.fmin)?X.S.fmin:20;
const same=(e,g)=>e.route===g.id&&e.cut===g.len;
const all=()=>X.getLog().filter(e=>e.kind==='field'&&e.cut&&!e.ab);
const real=()=>all().filter(e=>!X.isTest(e));

/* ---------- banan ---------- */
const sims=new Map();
// Tid i sekunder att köra de första len metrarna med jämn watt. stop = avbryt efter så många sekunder och ge sträckan i stället
function ride(id,W,kg,len,stop){
  const d=X.routeData[id],k=[id,Math.round(W),kg,len||0,stop||0].join();if(sims.has(k))return sims.get(k);if(!d)return 0;
  const back=X.useSurf(id);let t=0,s=0;const end=len||(X.canLap(id)?1e6:d.total);
  while(s<end&&!(stop&&t>=stop)){const q=Math.min(10,end-s);t+=q/Math.max(.8,X.steadySpeed(W,X.gradeAt(d,s%d.total),kg));s+=q}
  back();const r=stop?s:t;if(sims.size>800)sims.clear();sims.set(k,r);return r}
const lock=()=>choose?null:goal();
function len(id){
  const g=lock();if(g&&g.id===id)return g.len;const d=X.routeData[id];if(!d)return 0;
  const s=ride(id,X.S.pftp,X.S.pkg,0,mins()*60),L=!X.canLap(id)&&s>=d.total?Math.floor(d.total/100)*100:Math.max(500,Math.round(s/500)*500);
  // har du redan testat en nästan lika lång sträcka här används den, så att testerna går att jämföra
  const old=real().filter(e=>e.route===id&&Math.abs(e.cut/L-1)<.15).pop();return old?old.cut:L}
const est=id=>X.routeData[id]?ride(id,X.S.pftp,X.S.pkg,len(id)):mins()*60;
const total=id=>WU+CD+(id?est(id):mins()*60);
function plan(id){const s=X.seg('Fälttest',1,[86,96],9,[85,100],'test');s.sec=Math.round(id?est(id):mins()*60);s.len=id?len(id):0;
  return[X.seg('Uppvärmning',WU/60,[55,72],3,[85,95],'easy'),s,X.seg('Nedvarvning',CD/60,[50,62],2,[85,95],'easy')]}
function fit(r,d){ // hur bra banan är att testa på
  const k=X.kindOf(r.id),short=!X.canLap(r.id)&&ride(r.id,X.S.pftp,X.S.pkg,0,mins()*60)>=d.total&&est(r.id)<mins()*48;
  const score={flat:r.surf==='city'?55:99,track:88,mtn:92-Math.abs(r.steep-7.5)*2,hill:60,mtb:35}[k]-(short?20:0);
  const why=k==='track'||k==='flat'&&r.surf!=='city'?'Platt och utan tvära svängar, så tiden speglar det du orkar.':k==='mtn'?'Jämn stigning med låg fart, så varje extra watt syns i tiden.':'Svängar och backar gör att tiden varierar mer från gång till gång.';
  return{score:Math.round(Math.max(20,score)),why:`${why} Testet blir ${km(len(r.id))}.${short?' Banan är kortare än tiden du valt.':''}`}}

/* ---------- resultat och mål ---------- */
const W=e=>!e||e.kind!=='field'?0:e.mw>0?e.mw:e.src==='power'||e.src==='demo'?e.avgP||0:0;
// Tiden på banan. Utan wattmätare räknas den om från watten på cykelns skärm, annars vore den bara ett mått på pulsen
const T=e=>!e||e.kind!=='field'||e.ab?0:e.src==='power'||e.src==='demo'?e.dur:e.mw>0?Math.round(ride(e.route,e.mw,e.kg||X.S.pkg,e.cut)):0;
const wps=e=>W(e)&&e.avgHr>0?W(e)/e.avgHr:0;
function goal(){const m=X.LS.get('spin-mal',null),l=m&&X.routeData[m.id]?m:null;if(l)return l;
  const E=real(),e=E[E.length-1];if(!e)return null;const g={id:e.route,len:e.cut,p:5,wk:6};g.base=E.find(x=>same(x,g)).date;return g}
const setGoal=o=>{const g={...goal(),...o};if(g.id)X.LS.set('spin-mal',g)};
function clean(m){ // från en säkerhetskopia
  if(!m||!X.routeData[m.id]||!(+m.len>=100&&+m.len<2e5)||!(Date.parse(m.base)>0))return null;
  return{id:m.id,len:+m.len,base:String(m.base).slice(0,30),p:PS.some(p=>p[0]===m.p)?m.p:5,wk:WKS.includes(m.wk)?m.wk:6}}
function status(){const g=goal();if(!g)return null;const E=real().filter(e=>same(e,g));if(!E.length)return null;
  const base=E.find(e=>e.date===g.base)||E[0],last=E[E.length-1],wb=W(base),wl=W(last),tw=Math.round(wb*(1+g.p/100));
  const tt=wb&&T(base)?T(base)*ride(g.id,tw,base.kg||X.S.pkg,g.len)/ride(g.id,wb,base.kg||X.S.pkg,g.len):0;
  const due=Date.parse(last.date)+g.wk*7*DAY;return{g,E,base,last,wb,wl,tw,tt,due,days:Math.ceil((due-Date.now())/DAY),hit:wb>0&&base!==last&&wl>=tw}}
// Ett färdigt test på en ny bana blir det nya målet
function done(e){if(!e||e.ab||!e.cut||X.isTest(e))return;choose=false;const g=X.LS.get('spin-mal',null);
  if(!g||!same(e,g))X.LS.set('spin-mal',{id:e.route,len:e.cut,base:real().find(x=>same(x,{id:e.route,len:e.cut})).date,p:g?g.p:5,wk:g?g.wk:6})}

const pct=(a,b)=>{const p=(a/b-1)*100;return(p>=.05?'+':p<=-.05?'−':'±')+X.nf(Math.abs(p))+' %'};
const res=e=>`${W(e)} W${T(e)?`, ${X.fmt(T(e))}`:''}`;
const when=s=>s.days>0?`Nästa test: ${day(s.due)}, om ${s.days} ${s.days===1?'dag':'dagar'}.`:'Dags att köra testet igen.';
function goalHTML(){const s=status();if(!s)return'';const{g,base,last}=s;
  const n=X.getLog().filter(e=>e.date>last.date&&!X.isTest(e)&&!e.ab).length;
  const bar=s.wb?Math.max(0,Math.min(100,(s.wl-s.wb)/Math.max(1,s.tw-s.wb)*100)):0;
  return`<div class="hbox fgoal"><h3><span>${X.esc(X.rName(g.id))}</span> <span>${km(g.len)}</span></h3>
   ${s.wb?`<p>Mål: <b>${s.tw} W</b>${s.tt?` · <span>cirka ${X.fmt(s.tt)}</span>`:''}</p>
   <div class="fbar" role="img" aria-label="${Math.round(bar)} % av vägen till målet"><i style="width:${bar}%"></i></div>
   <p><span>Utgångsläge ${day(base.date)}: ${res(base)}</span>${base!==last?`<br><span>${s.wl?`Senast ${day(last.date)}: ${res(last)} (${pct(s.wl,s.wb)})`:`Senast ${day(last.date)}: watt saknas`}</span>`:''}</p>
   ${s.hit?'<p class="x4adv">Målet är nått!</p><div class="row"><button class="vbtn" data-fnew="1">Sätt nytt mål härifrån</button></div>':''}`
   :`<p>Målet räknas i watt, och de saknas för ditt första test.</p><div class="row"><button class="vbtn" data-hs="${X.esc(base.date)}">Skriv in watten</button></div>`}
   ${s.wb&&!s.wl?`<div class="row"><button class="vbtn" data-hs="${X.esc(last.date)}">Skriv in watten</button></div>`:''}
   <h4>Hur mycket starkare vill du bli?</h4><div class="row">${PS.map(([p,n])=>`<button class="chip" data-fp="${p}" aria-pressed="${g.p===p}">${n} +${p} %</button>`).join('')}</div>
   <h4>Testa igen efter</h4><div class="row">${WKS.map(w=>`<button class="chip" data-fw="${w}" aria-pressed="${g.wk===w}">${w} veckor</button>`).join('')}</div>
   <p><span>${when(s)}</span>${n?` <span>${n===1?'Du har kört 1 pass sedan sist.':`Du har kört ${n} pass sedan sist.`}</span>`:''}</p></div>`}
const box=()=>`<div data-fgoal>${goalHTML()}</div>`;
const redraw=()=>document.querySelectorAll('[data-fgoal]').forEach(el=>el.innerHTML=goalHTML());

/* Överst under Utveckling */
function card(){const has=!!status();
  return`<h4>Ditt träningsmål</h4>${has?box():'<p class="note">Kör ett fälttest: en fast sträcka där du ger allt. Sedan sätter du ett mål och kör samma sträcka igen om några veckor, så ser du hur mycket starkare du blivit.</p>'}<div class="row"><button class="vbtn" data-fgo="1">${has?'Kör testet igen':'Välj fälttest'}</button></div>`}

/* Efter testet, och när man öppnar det i historiken */
function html(e){if(!e||e.kind!=='field'||e.ab||!e.cut)return'';
  const w=W(e),t=T(e),meter=e.src==='power'||e.src==='demo',s=status(),mine=s&&s.E.some(x=>x.date===e.date);
  const facts=[w?`${w} W i snitt`:'',e.avgHr?`puls ${e.avgHr}`:'',wps(e)?`${X.nf(wps(e),2)} W per slag`:'',e.hrr>0?`återhämtning ${e.hrr} slag`:''].filter(Boolean);
  return`<div class="ftpres"><span>Fälttest, ${X.esc(X.rName(e.route))} ${km(e.cut)}</span>${t?`<b>${X.fmt(t)}</b>`:w?'':`<b>${e.avgHr||'–'} slag</b>`}<small>${facts.map(f=>`<span>${f}</span>`).join(' · ')}</small></div>
   ${meter?'':`<div class="hbox x4"><label class="csel">Vad låg du på för watt under testet? Läs av på cykeln<input type="number" inputmode="numeric" min="30" max="900" data-xw="${X.esc(e.date)}" value="${e.mw||''}" placeholder="W"></label>
   <p class="note">${w?'Tiden är omräknad från watten du skrev in, så den går att jämföra mellan testerna.':'Utan wattmätare kommer farten från pulsen. Den visar hur hårt du tog i, inte om du blivit starkare. Skriv in watten så går testerna att jämföra.'}</p></div>`}
   ${mine?`<h3 style="margin:16px 0 0;font-size:22px">Ditt träningsmål</h3>${box()}`:''}`}

/* ---------- valet på startsidan ---------- */
function setup(id){const on=X.S.goal==='field',$=X.$,s=status(),late=s&&s.days<=0;
  $('fdue').innerHTML=late&&!on?`<div class="chal"><b>Dags för nytt fälttest</b><span><span>${X.esc(X.rName(s.g.id))}</span> <span>${km(s.g.len)}.</span> <span>Senast ${day(s.last.date)}${s.wl?`: ${res(s.last)}`:''}.</span></span><div class="row"><button class="go" data-fgo="1">Välj testet</button></div></div>`:'';
  $('fbox').classList.toggle('hide',!on);if(!on)return;const g=lock();
  const src=X.S.src==='hr'?' Med bara puls behöver du läsa av watten på cykeln under testet och skriva in den efteråt, annars går testerna inte att jämföra.':X.S.src==='demo'?' I demoläget räknas testet inte in i din utveckling.':'';
  $('fbox').innerHTML=(g?`<p class="fl"><b><span>${X.esc(X.rName(g.id))}</span> <span>${km(g.len)}</span></b>${s&&s.wb?` <span>Mål: ${s.tw} W</span>`:''}</p><p class="note">${s?when(s):''} Samma bana varje gång, så att testerna går att jämföra.${src}</p><div class="row"><button class="vbtn" data-fch="1">Byt bana eller längd</button></div>`
    :`<div class="row">${MINS.map(m=>`<button class="chip" data-fm="${m}" aria-pressed="${mins()===m}">ca ${m} min</button>`).join('')}</div><p class="note">${id?`Testet blir ${km(len(id))} på den valda rutten. `:''}Längden ligger sedan fast, så att nästa test blir likadant.${src}</p>${goal()?'<div class="row"><button class="vbtn" data-fch="0">Tillbaka till mitt mål</button></div>':''}`)
    +'<p class="note">Testet är maximalt hårt. Har du hjärtbesvär eller är osäker, prata med läkare först.</p>'}
function click(ds){
  if(ds.fm){X.S.fmin=+ds.fm;X.save();X.render()}
  else if(ds.fch!=null){choose=ds.fch==='1';X.render()}
  else if(ds.fp){setGoal({p:+ds.fp});redraw()}
  else if(ds.fw){setGoal({wk:+ds.fw});redraw()}
  else if(ds.fnew){const s=status();if(s)setGoal({base:s.last.date});redraw()}
  else if(ds.fgo){choose=false;X.S.goal='field';X.S.mode='train';X.save();X.home();X.$('fbox').scrollIntoView({block:'center'})}
  else return false;
  return true}

/* ---------- under passet ---------- */
const seg=R=>R.plan.find(s=>s.kind==='test'),pos=R=>R.laps*R.d.total+R.me.dist;
function course(R){ // egna portar, ruttens skyltar räknar ned till ett annat mål
  const d=R.d,L=seg(R).len;if(d.velo)return;
  X.W.timed.forEach(g=>g.visible=false);X.makeArch(d,4,'START','#111111','#ffd200');
  const put=(m,t,c,w)=>{if(m>50)X.makeArch(d,Math.min(d.total-2,m%d.total||d.total),t,c,c==='#111111'?'#ffd200':'#ffffff',w)};
  put(L-1000,'1 km','#1d4fd8',1);put(L,'MÅL','#111111',1.4);R.marks=[{at:L%d.total||d.total,k:'g'}]}
function begin(R){ // alla tester börjar stillastående på samma punkt
  R.d0=pos(R);R.laps=0;R.me.dist=0;R.me.v=0;R.recAcc=0;R.srcN={};R.fast=R.speed>1;R.p3=[];R.fs={t:R.t,i:R.rec.length};
  X.alert('Testet börjar! Allt du har till mål');X.ds('fstart',"Here we go! Start controlled, then empty the tank by the finish line{H}.",0,3)}
function tick(R,si,now){
  const s=R.plan[si],el=R.t-R.fs.t,A=pos(R),L=s.len,left=L-A;
  if(left<=0){const time=el-Math.min(1,-left/Math.max(1,R.me.v));s.sec=el;R.fin={time,t:R.t,i:R.rec.length};
    X.alert('I mål på '+X.fmt(time));X.ds('fend',"Across the line! Brilliant effort. Now spin it out.",0,3);X.cheer()}
  else{const v=el>30?A/el:L/Math.max(60,est(R.id));s.sec=el+Math.max(1,left/Math.max(.5,v));
    if(R.speed<=5){const cue=(k,sv,en)=>{if((R.said2=R.said2||{})[k])return;R.said2[k]=1;X.speak(sv);X.ds('f'+k,en,0,3)};
      if(A>L/2)cue('h','Halva sträckan klar. Håll i!',"Halfway. Hold it right there!");
      if(left<1000&&L>2000)cue('k','Sista kilometern. Allt du har nu!',"Last kilometre. Everything you've got!")}}
  R.total=R.plan.reduce((a,x)=>a+x.sec,0)}
function hud(R,i){const $=X.$,s=R.plan[i],el=R.t-R.fs.t,q=R.rec.slice(R.fs.i);
  $('ivSub').textContent=`${km(Math.max(0,s.len-pos(R)))} kvar${q.length?` · snitt ${Math.round(X.mean(q.map(r=>r[3])))} W`:''}`;
  $('ivBar').style.width=Math.min(100,pos(R)/s.len*100)+'%';$('clockL').textContent='Testtid';$('clock').textContent=X.fmt(el);
  const c=$('tl').children[i];if(c)c.style.flex=s.sec}
function tip(R){const s=seg(R),p=pos(R)/s.len,left=s.len-pos(R);
  return R.cad<30?'Trampa igång':p<.15?'Håll igen lite i början, du ska hålla hela vägen':left<1000?'Allt du har, hela vägen in!':p<.5?'Hitta ett tryck du precis kan hålla':'Håll trycket uppe, öka om du kan'}
// Bara själva testet sparas i loggen, utan uppvärmning och nedvarvning
function entry(e,R){e.kind='field';delete e.goal;e.tot=Math.round(R.t);e.kg=X.S.pkg;if(!R.fs)return;
  const d0=R.d0,q=R.rec.slice(R.fs.i,R.fin?R.fin.i:undefined).map(r=>{r=r.slice();r[4]-=d0;return r}),hr=q.map(r=>r[1]).filter(x=>x>0);if(!q.length)return;
  let g=0;for(let i=1;i<q.length;i++)g+=Math.max(0,q[i][5]-q[i-1][5]);
  Object.assign(e,{cut:seg(R).len,dur:Math.round(R.fin?R.fin.time:R.t-R.fs.t),dist:Math.round(R.fin?seg(R).len:q[q.length-1][4]),avgP:Math.round(X.mean(q.map(r=>r[3]))),avgHr:Math.round(X.mean(hr)),maxHr:Math.max(0,...hr),gain:Math.round(g),c:X.curve(q,true)});
  if(e.avgCad)e.avgCad=Math.round(X.mean(q.map(r=>r[2])))}
// Ditt snabbaste test på samma bana kör med som spökcyklist. Bara test från samma sorts källa, annars är tiderna inte jämförbara
function rival(R){const L=seg(R).len,src=X.S.src,ok=e=>src==='demo'?e.src==='demo':!X.isTest(e)&&(src==='hr'?e.src==='hr':e.src!=='hr');
  return all().filter(e=>e.route===R.id&&e.cut===L&&ok(e)).reduce((a,e)=>!a||e.dur<a.dur?e:a,null)}
return{init(x){X=x},lock,len,plan,total,fit,W,T,wps,status,done,clean,card,html,setup,click,course,begin,tick,hud,tip,entry,rival}})();
