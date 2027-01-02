/* Drönarvyn: rutten som ett lysande band, du som en pil och en kamera som alltid ramar in vägen framåt.
   app.js anropar DRONE.build när världen byggs, enter/leave när kameran byts, camera och draw varje bildruta.
   Allt räknas i kartans x,y (meter, y norrut); i 3D är det x,h,-y.
   Bandet har samma bredd på skärmen hur långt bort det än är, och lyser svagt igenom hus, träd och berg. */
const DRONE=(()=>{
const AHEAD='#1f8fff',ME='#ff6a2b',WHOLE=3.2,FLY=2.6; // sekunder: hela rutten visas först, sedan flygturen ner till dig
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,wrapA=a=>Math.atan2(Math.sin(a),Math.cos(a));
let X=null,whole=false,auto=0,blend=0,st=null,rect=null,rectAt=-1e9;

/* ---------- bandet ---------- */
const VS=`attribute vec3 prv;attribute vec3 nxt;attribute float side;attribute float s;
uniform vec2 uView;uniform float uPx;uniform float uRef;varying float vS;varying float vU;varying float vW;
#include <common>
#include <logdepthbuf_pars_vertex>
vec2 scr(vec4 p){return p.xy/p.w*uView;}
void main(){mat4 M=projectionMatrix*modelViewMatrix;vec4 p=M*vec4(position,1.),a=M*vec4(prv,1.),b=M*vec4(nxt,1.);
 vec2 q=scr(p),d1=a.w>1.?q-scr(a):vec2(0.),d2=b.w>1.?scr(b)-q:vec2(0.);
 d1=dot(d1,d1)>1e-6?normalize(d1):vec2(0.);d2=dot(d2,d2)>1e-6?normalize(d2):vec2(0.);
 vec2 d=d1+d2;d=dot(d,d)>1e-3?normalize(d):(dot(d1,d1)>0.?d1:vec2(0.,1.));vec2 n=vec2(-d.y,d.x);
 float m=dot(d1,d1)>0.?1./max(.6,abs(dot(d,d1))):1.;
 vW=uPx*clamp(uRef/max(p.w,1.),.62,1.3);
 gl_Position=p;gl_Position.xy+=n*side*(vW+1.)*m/uView*max(p.w,0.);vS=s;vU=side*(vW+1.);
 #include <logdepthbuf_vertex>
 #ifdef USE_LOGDEPTHBUF_EXT
 vFragDepth=max(1.,1.+p.w*.985-3.);
 #endif
}`;
const FS=`uniform float uD,uWrap,uMax,uA,uGap,uT,uCh;uniform vec3 uCol;varying float vS;varying float vU;varying float vW;
#include <common>
#include <logdepthbuf_pars_fragment>
void main(){
 #include <logdepthbuf_fragment>
 float a=vS-uD;if(uWrap>0.&&a<0.&&a+uWrap<1500.)a+=uWrap;if(abs(a)>uMax)discard;
 float u=abs(vU),core=vW*.66,edge=1.-smoothstep(vW-.6,vW+.6,u),in1=1.-smoothstep(core-.6,core+.6,u);
 vec3 c;float al;
 if(a>=0.){ // kvar att köra: blått med vit kant och pilar som rör sig framåt
  float k=fract((a+u/vW*uGap*.12)/uGap-uT),w=clamp(fwidth(a)/uGap*1.5,.01,.3);
  float ch=smoothstep(.5-w,.5,k)*(1.-smoothstep(.62,.62+w,k))*(1.-smoothstep(core*.6,core*.9,u))*uCh;
  c=mix(vec3(1.),mix(uCol,vec3(1.),ch*.85),in1);al=edge;
 }else{c=mix(vec3(.12,.15,.17),vec3(.82,.85,.86),in1);al=edge*.62;} // redan kört
 gl_FragColor=vec4(c,al*uA);}`;
function build(o){
  X={...o};const T=THREE,{d,h}=o,n=d.x.length;
  // från hög höjd räcker var tredje punkt, annars blir hårnålarna taggiga
  const line=every=>{const ix=[];for(let i=0;i<n-1;i+=every)ix.push(i);ix.push(n-1);const P=[],pv=[],nx=[],sd=[],S=[],I=[],N=ix.length;
  for(let i=0;i<N;i++){const p=at(ix[i]),a=at(ix[Math.max(0,i-1)]),b=at(ix[Math.min(N-1,i+1)]);for(const s of[-1,1]){P.push(...p);pv.push(...a);nx.push(...b);sd.push(s);S.push(ix[i]*10)}
    if(i<N-1)I.push(i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3)}
  const g=new T.BufferGeometry(),A=(k,v,c)=>g.setAttribute(k,new T.Float32BufferAttribute(v,c));A('position',P,3);A('prv',pv,3);A('nxt',nx,3);A('side',sd,1);A('s',S,1);g.setIndex(I);return g},at=i=>[d.x[i],h[i]+1.5,-d.y[i]];
  X.near=line(1);X.far=line(3);
  const U=X.U={uView:{value:new T.Vector2(1,1)},uPx:{value:5.5},uRef:{value:600},uD:{value:0},uWrap:{value:0},uMax:{value:1e9},uGap:{value:64},uT:{value:0},uCh:{value:1},uCol:{value:new T.Vector3(0x1f/255,0x8f/255,1)}};
  X.mesh=[[false,.4],[true,1]].map(([depthTest,a],k)=>{const m=new T.Mesh(X.near,new T.ShaderMaterial({uniforms:{...U,uA:{value:a}},vertexShader:VS,fragmentShader:FS,transparent:true,depthTest,depthWrite:false,side:T.DoubleSide,fog:false}));
    m.frustumCulled=false;m.renderOrder=50+k;m.visible=false;m.userData.noenv=1;o.scene.add(m);return m});
  // punkter för att rama in hela rutten, och det väderstreck som ger störst bild
  X.lap=d.idx?new Set(d.idx).size*10:d.total;X.all=[];const stp=Math.max(1,Math.floor(n/140));for(let i=0;i<n;i+=stp)X.all.push(at(i));X.all.push(at(n-1));
  X.clouds=o.scene.children.filter(c=>c.isSprite&&c.scale.x>3000); // molnen hamnar annars mellan drönaren och marken
  X.yaw=null;st=null;rect=null}

/* ---------- kameran ---------- */
// ledig yta mellan rutorna, i -1..1
function freeRect(){const t=performance.now();if(rect&&t-rectAt<400)return rect;rectAt=t;const v=X.$('view').getBoundingClientRect(),q=k=>{const e=typeof k==='string'?X.$('view').querySelector(k):k,r=e&&e.getBoundingClientRect();return r&&r.height?r:null};
  let top=v.top,bot=v.bottom;for(const k of['.iv','.clock','.ctrl']){const r=q(k);if(r)top=Math.max(top,r.bottom)}
  for(const k of['#gradeB','#wholeb','#tip']){const r=q(k);if(r&&r.top>v.top+v.height*.45)bot=Math.min(bot,r.top)}
  if(bot-top<v.height*.3){top=v.top+v.height*.22;bot=v.bottom-v.height*.2}
  const H=v.height||1,px=26/(v.width||1)*2,py=20/H*2,yy=y=>1-(y-v.top)/H*2,R={l:-1+px,r:1-px,b:yy(bot)+py,t:yy(top)-py,w:v.width,h:H};
  if(R.t-R.b<.2){R.t=.6;R.b=-.5}
  // rutorna fälls ut och in; låt inramningen glida med
  rect=rect&&rect.w===R.w&&rect.h===R.h?{...R,b:mix(rect.b,R.b,.5),t:mix(rect.t,R.t,.5)}:R;return rect}
// närmaste kameraläge där alla punkter får plats, med given riktning och lutning
function fit(pts,yaw,pitch,min){const cx=Math.cos(yaw),cy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),R=freeRect(),k=Math.tan(29*Math.PI/180),as=R.w/R.h;
  const F=[cp*cx,-sp,-cp*cy],r=[cy,0,cx],u=[sp*cx,cp,-sp*cy],l=R.l*k*as,rr=R.r*k*as,b=R.b*k,t=R.t*k;
  let a1=-1e12,a2=1e12,b1=-1e12,b2=1e12,z0=-1e12;
  for(const p of pts){const x=p[0]*r[0]+p[2]*r[2],y=p[0]*u[0]+p[1]*u[1]+p[2]*u[2],z=-(p[0]*F[0]+p[1]*F[1]+p[2]*F[2]);
    a1=Math.max(a1,x+rr*z);a2=Math.min(a2,x+l*z);b1=Math.max(b1,y+t*z);b2=Math.min(b2,y+b*z);z0=Math.max(z0,z)}
  const z=Math.max((a1-a2)/(rr-l),(b1-b2)/(t-b),z0+min),x=(a1-rr*z+a2-l*z)/2,y=(b1-t*z+b2-b*z)/2;
  return{x:x*r[0]+y*u[0]-z*F[0],y:y*u[1]-z*F[1],z:x*r[2]+y*u[2]-z*F[2],yaw,pitch,F}}
const pt=(d,h,s)=>{s=clamp(s,0,d.total);return[X.lerpArr(d.x,s),X.lerpArr(h,s)+1,-X.lerpArr(d.y,s)]};
// skyms vägen av ett berg härifrån?
function hidden(c,pts){let n=0;for(const p of pts)for(let k=1;k<14;k++){const t=k/14.5,x=mix(p[0],c.x,t),z=mix(p[2],c.z,t);if(X.terrainH(x,-z)>mix(p[1]+3,c.y,t)){n++;break}}return n/pts.length}
function follow(R,dt){const d=X.d,D=Math.min(R.me.dist,d.total),wrap=X.U.uWrap.value,zk=X.zoomK(),win=Math.min(X.win*zk,d.total),min=X.min*zk,pts=[];
  // de närmaste hundra metrarna framåt, vid målet även det sista du kört
  for(let k=-1;k<=12;k++){let s=D+k*win/12;if(s>d.total)s=wrap?s-d.total:D-(s-d.total);pts.push(pt(d,X.h,s))}
  let mx=0,my=0;for(let k=2;k<pts.length;k++){mx+=pts[k][0]-pts[1][0];my-=pts[k][2]-pts[1][2]}
  if(D>d.total-win*.5&&!wrap){const f=X.routeFrame(d,D);mx=f.tx;my=f.ty}
  const want=Math.atan2(my,mx);
  if(!st)st={yaw:want,pitch:.72,wp:.72,chk:1};
  st.yaw+=clamp(wrapA(want-st.yaw)*Math.min(1,dt*.6),-.22*dt,.22*dt);
  st.chk+=dt;if(st.chk>.5){st.chk=0;st.wp=1.3;for(const p of[.72,.9,1.08])if(hidden(fit(pts,st.yaw,p,min),pts)<.12){st.wp=p;break}if(st.fresh!==1){st.fresh=1;st.pitch=st.wp}}
  st.pitch+=(st.wp-st.pitch)*Math.min(1,dt*.7);
  return fit(pts,st.yaw,st.pitch,min)}
function overview(){if(X.yaw==null){let best=1e12;for(let k=0;k<24;k++){const a=Math.PI/2+k*Math.PI/12,c=fit(X.all,a,1.02,300),e=Math.hypot(...X.all[0].map((v,i)=>v-[c.x,c.y,c.z][i]))+k%24*1e-3;if(e<best){best=e;X.yaw=a}}}
  return fit(X.all,X.yaw,1.02,300)}
function camera(dt,R,cam,look){
  if(!X||!X.mesh)return;const U=X.U,d=X.d,m=R.me.v3d.g.position;show(true);
  U.uWrap.value=R.kind==='train'&&X.loop?d.total:0;U.uMax.value=d.idx?X.lap-60:1e9;
  if(auto>0&&!R.paused){auto-=dt;if(auto<=0)setWhole(false)}
  const go=whole?1:0;blend=X.CALM?go:clamp(blend+Math.sign(go-blend)*dt/FLY,Math.min(blend,go),Math.max(blend,go));
  let c=follow(R,dt);
  if(blend>0){const e=blend*blend*(3-2*blend),o=overview(),dO=Math.hypot(o.x-m.x,o.y-m.y,o.z-m.z),dF=Math.hypot(c.x-m.x,c.y-m.y,c.z-m.z),q=dO/dF,g=Math.abs(q-1)<.02?e:(q**e-1)/(q-1);
    const yaw=c.yaw+wrapA(o.yaw-c.yaw)*e,p=mix(c.pitch,o.pitch,e);
    c={x:mix(c.x,o.x,g),y:mix(c.y,o.y,g),z:mix(c.z,o.z,g),yaw,pitch:p,F:[Math.cos(p)*Math.cos(yaw),-Math.sin(p),-Math.cos(p)*Math.sin(yaw)]}}
  c.y=Math.max(c.y,X.terrainH(c.x,-c.z)+40);
  // mjuk uppföljning så att inget hoppar när rutorna ändrar storlek
  const f=X.cam&&X.cam.distanceTo(c)<4000&&blend===0?1-Math.exp(-dt*3):1;X.cam=X.cam||new THREE.Vector3();X.cam.lerp(c,f);
  cam.position.copy(X.cam);look.set(X.cam.x+c.F[0]*100,X.cam.y+c.F[1]*100,X.cam.z+c.F[2]*100);cam.lookAt(look);
  if(Math.abs(cam.fov-58)>.02){cam.fov=58;cam.updateProjectionMatrix()}
  const far=X.cam.distanceTo(m);U.uRef.value=far;U.uD.value=Math.min(R.me.dist,d.total);U.uView.value.set(freeRect().w/2,freeRect().h/2);
  // pilarna: ungefär lika täta på skärmen på alla avstånd
  U.uCh.value=1-blend;U.uPx.value=mix(6,4.2,blend);for(const q of X.mesh)q.geometry=blend>.5?X.far:X.near;
  U.uGap.value=2**Math.round(Math.log2(far*2*Math.tan(29*Math.PI/180)/freeRect().h*62));U.uT.value=X.CALM||R.paused?0:performance.now()/1400%1}
// tät dimma skulle dölja allt från luften: tunna ut den bara medan drönarbilden ritas
function render(r,scene,cam,R){const f=scene.fog,old=f&&f.density,m=R.me.v3d.g.position;if(old)f.density=Math.min(old,.75/cam.position.distanceTo(m));r.render(scene,cam);if(old)f.density=old}

/* ---------- pilen, de andra ryttarna, kilometerskyltar och mål ---------- */
function draw(cv,cam,R){
  const w=cv.clientWidth,h=cv.clientHeight,pr=Math.min(2,devicePixelRatio||1),W=Math.round(w*pr),H=Math.round(h*pr);cv.idle=0;if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
  const c=cv.getContext('2d'),d=X.d,D=Math.min(R.me.dist,d.total),v=X.v||(X.v=new THREE.Vector3());c.setTransform(pr,0,0,pr,0,0);c.clearRect(0,0,w,h);cam.updateMatrixWorld();
  const pj=(x,y,z)=>{v.set(x,y,z).applyMatrix4(cam.matrixWorldInverse);if(v.z>-1)return null;v.applyMatrix4(cam.projectionMatrix);return[(v.x+1)*w/2,(1-v.y)*h/2]},inside=p=>p&&p[0]>10&&p[0]<w-10&&p[1]>10&&p[1]<h-10;
  const m=R.me.v3d.g.position,me=pj(m.x,m.y+1,m.z);if(!me)return;
  const fr=freeRect(),y0=(1-fr.t)*h/2-18,y1=(1-fr.b)*h/2+18; // skyltarna håller sig utanför rutorna
  const used=[[me[0]-30,me[1]-26,60,66]],free=(x,y,a,b)=>!used.some(q=>x<q[0]+q[2]&&x+a>q[0]&&y<q[1]+q[3]&&y+b>q[1]);
  const tag=(p,text,bg,fg)=>{c.font='600 13px Barlow,sans-serif';const tw=c.measureText(text).width+14,x=clamp(p[0]-tw/2,4,w-tw-4),y=p[1]-34;if(y<y0||p[1]>y1||!free(x-4,y-4,tw+8,44))return;used.push([x-4,y-4,tw+8,44]);
    c.fillStyle=bg;c.beginPath();c.roundRect?c.roundRect(x,y,tw,22,7):c.rect(x,y,tw,22);c.moveTo(p[0]-5,y+21.5);c.lineTo(p[0]+5,y+21.5);c.lineTo(p[0],y+28);c.fill();
    c.fillStyle=fg;c.textAlign='left';c.textBaseline='middle';c.fillText(text,x+7,y+11.5);
    c.beginPath();c.arc(p[0],p[1],3.6,0,7);c.fillStyle='#fff';c.fill();c.lineWidth=1.8;c.strokeStyle='#0d1411';c.stroke()};
  // målet först, sedan kilometrarna framför dig (samma siffror som i höjdprofilen)
  const wrap=X.U.uWrap.value,fi=pj(...pt(d,X.h,d.total));if(inside(fi))tag(fi,wrap?'Start och varvning':'🏁 Mål','#ffffff','#0d1411');
  const km=d.total/1000,step=blend>.5?[1,2,5,10,20].find(s=>km/s<=8)||20:1,maxS=Math.min(d.total-250,D+X.U.uMax.value);
  for(let k=Math.floor(D/1000/step)*step+step,n=0;k*1000<maxS&&n<9;k+=step){const p=pj(...pt(d,X.h,k*1000));if(inside(p)){tag(p,k+' km','rgba(10,15,13,.86)','#fff');n++}}
  for(const r of R.all){if(r.me||r.done||r.off>R.t||!r.v3d)continue;const g=r.v3d.g.position,p=pj(g.x,g.y+1,g.z);if(!inside(p))continue;c.beginPath();c.arc(p[0],p[1],5.5,0,7);c.fillStyle=(r.team||['#9be7ff'])[0];c.fill();c.lineWidth=1.8;c.strokeStyle='#fff';c.stroke()}
  // du: pil i färdriktningen med en puls runt om
  const y=R.me.v3d.g.rotation.y,f={tx:Math.sin(y),ty:-Math.cos(y)},q=pj(m.x+f.tx*12,m.y+1+12*X.gradeAt(d,D),m.z-f.ty*12),a=q?Math.atan2(q[1]-me[1],q[0]-me[0]):-Math.PI/2,t=X.CALM||R.paused?.35:performance.now()/1900%1;
  c.beginPath();c.arc(me[0],me[1],17+t*24,0,7);c.fillStyle=`rgba(255,106,43,${(.42*(1-t)).toFixed(3)})`;c.fill();
  c.save();c.translate(me[0],me[1]);c.shadowColor='rgba(0,0,0,.45)';c.shadowBlur=8;c.shadowOffsetY=2;c.beginPath();c.arc(0,0,17,0,7);c.fillStyle='#fff';c.fill();c.shadowColor='transparent';
  c.beginPath();c.arc(0,0,14,0,7);c.fillStyle=ME;c.fill();c.rotate(a);c.beginPath();c.moveTo(10,0);c.lineTo(-6.5,-7.5);c.lineTo(-3,0);c.lineTo(-6.5,7.5);c.closePath();c.fillStyle='#fff';c.fill();c.restore();
  c.font='700 13px Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle';c.lineWidth=3.5;c.lineJoin='round';c.strokeStyle='rgba(10,15,13,.85)';c.strokeText('Du',me[0],me[1]+27);c.fillStyle='#fff';c.fillText('Du',me[0],me[1]+27)}

/* ---------- lägen ---------- */
function show(on){if(X&&X.mesh){for(const m of X.mesh)m.visible=on;for(const c of X.clouds)c.visible=!on}}
function btn(){const b=X.$('wholeb');b.textContent=whole?'Följ mig':'Hela rutten';b.setAttribute('aria-pressed',whole);X.$('ride').classList.toggle('whole',whole);X.zoomUI()}
function setWhole(on){whole=on;auto=0;btn()}
// när drönaren väljs syns hela rutten en stund, sedan flyger kameran ner till dig
function enter(){st=null;rect=null;if(!X)return;X.cam=null;X.win=X.trail?600:900;X.min=X.trail?150:220;setWhole(!X.CALM);blend=whole?1:0;auto=whole?WHOLE:0}
function leave(){show(false);whole=false;auto=0;blend=0}
return{build,enter,leave,camera,render,draw,toggle:()=>setWhole(!whole),clear(){X=null},get ready(){return!!(X&&X.mesh)},get whole(){return whole}}})();
