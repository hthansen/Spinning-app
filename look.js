/* Min cyklist: färger och mönster på din ryttare och cykel, och sidan där man väljer dem.
   Valen ligger i S.look (spin-settings). app.js och velodrome.js skickar LOOK.get() till makeRider, både för den gamla och den nya cyklisten. */
const LOOK=(()=>{
let X=null; // {S,save,toast,rider,canvasTex,mergeGeos,labelTex,changed,CALM}
const $=id=>document.getElementById(id);
const DEF={jersey:'#ff6a2b',detail:'#1d2023',pat:'band',shorts:'#1d2023',socks:'#f4f4f0',shoes:'#f4f4f0',helmet:'#ff6a2b',skin:'#d9a07a',frame:'#ff6a2b',trim:'#1d2023',rims:'#1d2023',tape:'#1d2023'};
const PATS=[['band','Band'],['plain','Enfärgad'],['half','Delad'],['hoops','Ränder'],['sash','Diagonal']];
const PARTS=[['rider','Ryttare',[['jersey','Tröja'],['detail','Mönster'],['shorts','Byxor'],['socks','Strumpor'],['shoes','Skor'],['helmet','Hjälm'],['skin','Hud']]],
 ['bike','Cykel',[['frame','Ram'],['trim','Gaffel och flaska'],['rims','Fälgar'],['tape','Styre och sadel']]]];
const COLORS=[['#1d2023','Svart'],['#6f7a80','Grå'],['#b9c0c4','Silver'],['#f4f4f0','Vit'],['#d8202f','Röd'],['#7d1230','Vinröd'],['#ff6a2b','Orange'],['#ffd200','Gul'],['#b6e02a','Lime'],['#1fa34a','Grön'],['#0f4f35','Mörkgrön'],['#14b8b0','Turkos'],['#4fb6f2','Ljusblå'],['#1d4fd8','Blå'],['#14264f','Marinblå'],['#7a2fb8','Lila'],['#ff5fa2','Rosa']];
const SKIN=[['#f2cdb0','Mycket ljus'],['#e3b08b','Ljus'],['#d9a07a','Mellanljus'],['#b27a52','Mellan'],['#855434','Mörk'],['#53321f','Mycket mörk']];
const K='#1d2023',W='#f4f4f0';
const SETS=[
 ['Original',{}],
 ['Himmel',{jersey:'#4fb6f2',detail:W,pat:'hoops',shorts:'#14264f',socks:W,shoes:W,helmet:W,frame:'#14264f',trim:'#4fb6f2',rims:K,tape:W}],
 ['Blågul',{jersey:'#ffd200',detail:'#1d4fd8',pat:'sash',shorts:'#1d4fd8',socks:'#ffd200',shoes:W,helmet:'#1d4fd8',frame:'#1d4fd8',trim:'#ffd200',rims:K,tape:'#ffd200'}],
 ['Skog',{jersey:'#0f4f35',detail:'#b6e02a',pat:'band',shorts:K,socks:'#b6e02a',shoes:K,helmet:'#0f4f35',frame:'#0f4f35',trim:K,rims:K,tape:K}],
 ['Neon',{jersey:'#ff5fa2',detail:'#b6e02a',pat:'half',shorts:K,socks:'#ff5fa2',shoes:'#b6e02a',helmet:'#b6e02a',frame:'#ff5fa2',trim:'#b6e02a',rims:K,tape:K}],
 ['Kolsvart',{jersey:K,detail:'#6f7a80',pat:'band',shorts:K,socks:K,shoes:K,helmet:K,frame:K,trim:'#6f7a80',rims:K,tape:K}],
 ['Vinröd',{jersey:'#7d1230',detail:W,pat:'sash',shorts:'#14264f',socks:W,shoes:W,helmet:W,frame:'#b9c0c4',trim:'#7d1230',rims:'#b9c0c4',tape:'#7d1230'}]];
// Inställningarna kan komma från en fil: ta bara med kända fält med riktiga färger
function clean(o){const r={...DEF};if(o&&typeof o==='object')for(const k in DEF){const v=o[k];if(k==='pat'){if(PATS.some(p=>p[0]===v))r.pat=v}else if(typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v))r[k]=v.toLowerCase()}return r}
const get=()=>clean(X.S.look);
const lum=c=>{const n=parseInt(c.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255};
// färgerna i ställningen och på avståndslinjen; en svart tröja syns inte mot den mörka bakgrunden
function team(){const l=get();return lum(l.jersey)<.2&&l.pat!=='plain'&&lum(l.detail)>lum(l.jersey)?[l.detail,l.jersey]:lum(l.jersey)<.2?['#6f7a80',l.jersey]:[l.jersey,l.detail]}
// tröjans mönster till den gamla cyklisten: överst är axlarna, vänster halva är ryttarens vänstra sida
function draw(l){return(c,w,h)=>{c.fillStyle=l.jersey;c.fillRect(0,0,w,h);c.fillStyle=l.detail;
  if(l.pat==='band')c.fillRect(0,h*.28,w,h*.16);
  else if(l.pat==='half')c.fillRect(0,0,w/2,h);
  else if(l.pat==='hoops')for(let y=1;y<8;y+=2)c.fillRect(0,y*h/8,w,h/8);
  else if(l.pat==='sash')for(const x of[.5,0,1]){c.beginPath();c.moveTo(w*(x-.22),0);c.lineTo(w*(x-.02),0);c.lineTo(w*(x+.22),h);c.lineTo(w*(x+.02),h);c.fill()}}}

/* ---------- sidan ---------- */
let V=null,open=false,part='jersey',std=false,dirty=false,back=null;
function card(){const l=get();return`<button class="lookcard" data-look="1"><span class="lkdots" aria-hidden="true">${['jersey','detail','shorts','helmet','frame'].map(k=>`<i style="background:${l[k]}"></i>`).join('')}</span><span><b>Välj färger och mönster</b><small>Tröja, byxor, hjälm, ram, fälgar och mer</small></span></button>`}
function same(a,b){return Object.keys(DEF).every(k=>k==='skin'||a[k]===b[k])}
function ui(){
  const l=get(),grp=PARTS.find(g=>g[2].some(p=>p[0]===part)),name=grp[2].find(p=>p[0]===part)[1],pal=part==='skin'?SKIN:COLORS,own=!pal.some(c=>c[0]===l[part]);
  $('lookC').innerHTML=`<h3>Färdiga</h3><div class="lkset">${SETS.map(([n,s],i)=>{const q=clean(s);return`<button data-ls="${i}" aria-pressed="${same(q,l)}"><span class="lkdots" aria-hidden="true">${['jersey','detail','frame'].map(k=>`<i style="background:${q[k]}"></i>`).join('')}</span>${n}</button>`}).join('')}<button data-ls="r">🎲 Slumpa</button></div>
   ${PARTS.map(([id,h,ps])=>`<h3>${h}</h3><div class="lkparts">${ps.map(([k,n])=>`<button data-lp="${k}" aria-pressed="${k===part}"><i style="background:${l[k]}"></i>${n}</button>`).join('')}</div>${id===grp[0]?`<div class="lkpal">
     ${part==='detail'&&l.pat==='plain'?'<p class="note" style="margin:0 0 10px">Tröjan är enfärgad. Välj ett mönster för att färgen ska synas.</p>':''}
     <div class="lksw" role="group" aria-label="Färg: ${name}">${pal.map(([c,n])=>`<button data-lc="${c}" aria-label="${n}" title="${n}" aria-pressed="${l[part]===c}" style="background:${c}"></button>`).join('')}${part==='skin'?'':`<label class="own${own?' on':''}" title="Egen färg" style="${own?`background:${l[part]}`:''}"><input type="color" id="lookOwn" value="${l[part]}" aria-label="Egen färg: ${name}"></label>`}</div>
     ${part==='jersey'||part==='detail'?`<div class="lkpats" role="group" aria-label="Tröjans mönster">${PATS.map(([k,n])=>`<button data-lm="${k}" aria-pressed="${l.pat===k}">${n}</button>`).join('')}</div>`:''}</div>`:''}`).join('')}`;
  for(const b of document.querySelectorAll('[data-lv]'))b.setAttribute('aria-pressed',(b.dataset.lv==='1')===std)}
function put(o,quiet){X.S.look=clean({...get(),...o});X.save();dirty=true;if(!quiet)keep(ui)}
// sidan ritas om vid varje val: behåll fokus och rullning
function keep(f){const a=document.activeElement,at=a&&['ls','lp','lm','lc'].find(k=>a.dataset&&a.dataset[k]!=null),v=at&&a.dataset[at],sx=[...document.querySelectorAll('.lkset')].map(e=>e.scrollLeft);f();
  document.querySelectorAll('.lkset').forEach((e,i)=>e.scrollLeft=sx[i]||0);if(at){const n=document.querySelector(`#look [data-${at}="${v}"]`);if(n)n.focus({preventScroll:true})}}
function click(b){const d=b.dataset;
  if(d.look)show();else if(b.id==='lookX')hide();
  else if(d.lp){part=d.lp;keep(ui)}
  else if(d.lc)put({[part]:d.lc});
  else if(d.lm)put({pat:d.lm});
  else if(d.lv){std=d.lv==='1';dirty=true;keep(ui)}
  else if(d.ls==='r'){const p=()=>COLORS[Math.floor(Math.random()*COLORS.length)][0],j=p(),e=[K,W,p()],q=()=>e[Math.floor(Math.random()*3)];let m=p();while(m===j)m=p();
    put({jersey:j,detail:m,pat:PATS[Math.floor(Math.random()*PATS.length)][0],shorts:Math.random()<.6?K:m,socks:q(),shoes:q(),helmet:Math.random()<.5?j:m,frame:Math.random()<.5?j:p(),trim:Math.random()<.5?m:K,rims:Math.random()<.7?K:q(),tape:q()})}
  else if(d.ls){const{skin,...s}=clean(SETS[+d.ls][1]);put(s)}
  else return false;return true}

/* ---------- förhandsvisningen ---------- */
function stage(){
  const T=THREE,el=$('lookV'),r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,devicePixelRatio));
  r.outputEncoding=T.sRGBEncoding;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;el.prepend(r.domElement);
  const sc=new T.Scene(),cam=new T.PerspectiveCamera(28,1,.1,50);sc.add(new T.HemisphereLight(0xe4eeff,0x6d6a60,.75));
  const s=new T.DirectionalLight(0xfff1dc,1.35);s.position.set(3,5,4);sc.add(s);const b=new T.DirectionalLight(0xcfe2ff,.45);b.position.set(-4,3,-4);sc.add(b);
  const sh=new T.Mesh(new T.PlaneGeometry(1.1,2.3),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:X.canvasTex(64,64,(c)=>{const g=c.createRadialGradient(32,32,2,32,32,32);g.addColorStop(0,'rgba(0,0,0,.6)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(0,0,64,64)})}));
  sh.rotation.x=-Math.PI/2;const turn=new T.Group();turn.add(sh);sc.add(turn);turn.rotation.y=-.95;
  V={r,sc,cam,turn,rider:null,ph:.6,held:X.CALM,ctx:{renderer:r,canvasTex:X.canvasTex,mergeGeos:X.mergeGeos,labelTex:X.labelTex}};
  const size=()=>{const w=r.domElement.clientWidth,h=r.domElement.clientHeight;if(!w||!h)return;r.setSize(w,h,false);cam.aspect=w/h;
    const D=Math.max(1.95/2/Math.tan(cam.fov*Math.PI/360),2.05/2/Math.tan(cam.fov*Math.PI/360)/cam.aspect)+.35;cam.position.set(0,1.25,D);cam.lookAt(0,.8,0);cam.updateProjectionMatrix()};
  new ResizeObserver(size).observe(el);size();
  let px=null;el.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;px=e.clientX;V.held=true;el.setPointerCapture(e.pointerId)});
  el.addEventListener('pointermove',e=>{if(px!=null){turn.rotation.y+=(e.clientX-px)*.011;px=e.clientX}});for(const k of['pointerup','pointercancel'])el.addEventListener(k,()=>px=null)}
function free(o){o.traverse(m=>{if(m.geometry)m.geometry.dispose();if(m.skeleton)m.skeleton.dispose();for(const q of m.material?[].concat(m.material):[]){if(q.map&&q.map!==V.ctx.ft)q.map.dispose();if(q.userData.nr)q.userData.nr.dispose();q.dispose()}})}
let nice=null; // null = laddar, true/false = om den nya modellen gick att hämta
function rebuild(){dirty=false;const l=get(),old=V.rider;V.rider=!std&&nice?GFX.sample(V.ctx,l):X.rider(l);V.turn.add(V.rider.g);V.rider.pose(V.ph);
  // rita den nya innan den gamla släpps, annars måste grafikprogrammen byggas om för varje färg
  if(old){V.turn.remove(old.g);V.r.render(V.sc,V.cam);free(old.g)}}
function loop(t){if(!open)return;requestAnimationFrame(loop);const dt=Math.min(.05,(t-(V.t||t))/1000);V.t=t;if(dirty&&(nice!==null||std))rebuild();if(!V.rider)return;
  if(!X.CALM){V.ph+=dt*5.2;if(V.rider.roll)V.rider.roll(dt*4);V.rider.pose(V.ph)}if(!V.held)V.turn.rotation.y+=dt*.35;V.r.render(V.sc,V.cam)}
function show(){if(open)return;open=true;back=document.activeElement;$('look').classList.remove('hide');document.body.style.overflow='hidden';std=X.S.gfx==='off';ui();
  try{if(!V)stage()}catch(e){V=null;$('lookL').textContent='3D-bilden kunde inte visas, men färgerna sparas.'} // valen fungerar ändå
  if(V){V.t=0;dirty=true;requestAnimationFrame(loop);const done=ok=>{nice=ok;dirty=true;$('lookL').classList.add('hide');document.querySelector('.lkview').classList.toggle('hide',!ok);if(!ok){std=true;if(open)keep(ui)}};
    if(nice!==true)GFX.loadFolk().then(()=>done(true),()=>done(false))}
  $('lookX').focus({preventScroll:true})}
function hide(){if(!open)return;open=false;$('look').classList.add('hide');document.body.style.overflow='';X.changed();const b=back&&back.isConnected?back:document.querySelector('[data-look]');if(b)b.focus({preventScroll:true})}
function init(ctx){X=ctx;$('look').addEventListener('click',e=>{const b=e.target.closest('button');if(b)click(b)});
  document.addEventListener('click',e=>{const b=e.target.closest('[data-look]');if(b)click(b)});
  $('look').addEventListener('input',e=>{if(e.target.id==='lookOwn'){put({[part]:e.target.value},true);e.target.parentElement.style.background=e.target.value}});
  $('look').addEventListener('change',e=>{if(e.target.id==='lookOwn')ui()});
  $('look').addEventListener('keydown',e=>{if(e.key==='Escape')hide();else if(e.key==='Tab'){const f=[...$('look').querySelectorAll('button,input')].filter(n=>n.offsetParent),a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){z.focus();e.preventDefault()}else if(!e.shiftKey&&document.activeElement===z){a.focus();e.preventDefault()}}})}
return{init,get,clean,team,draw,card}})();
