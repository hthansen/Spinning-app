/* Den nya grafiken på alla rutter (naturen i nat.js, velodromen i hall.js): riktiga människor, träd och cyklister, ljus och väder.
   Modellerna ligger i data/folk.* och data/trad.* och byggs av tools/folk. app.js anropar begin/ready när världen byggs,
   rider i stället för den gamla cyklisten och frame varje bildruta. Allt annat i appen ser ut som förut när GFX.active är falskt. */
const GFX=(()=>{
let T=window.THREE,X=null,A=null,active=false,lvl=0,auto=false;
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),lin=c=>new T.Color(c).convertSRGBToLinear(),lerp=(a,b,t)=>a+(b-a)*t,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
let seed=5;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;

/* ---------- ljus och väder ----------
   hor/top/glow = himlens färger som de syns, sun/hemi = ljuset på marken, fog = täthet, night = lampor och tända fönster */
const LIGHT={
 morgon:{n:'Morgon',i:'🌅',az:112,el:19,hor:[.97,.86,.74],top:[.36,.57,.84],glow:[1,.72,.42],sun:[1,.80,.56],si:1.45,sky:[.74,.84,1],gnd:[.42,.37,.30],hi:.62,fog:.00042,cl:.42,cc:[1,.90,.80],night:.12,wet:0,rain:0,exp:1.06},
 dag:{n:'Dag',i:'☀️',az:205,el:46,hor:[.80,.88,.94],top:[.16,.38,.76],glow:[1,.92,.75],sun:[1,.95,.85],si:1.35,sky:[.80,.90,1],gnd:[.40,.40,.33],hi:.60,fog:.00016,cl:.46,cc:[1,1,1],night:0,wet:0,rain:0,exp:1.03},
 kvall:{n:'Kvällssol',i:'🌇',az:284,el:13,hor:[.98,.72,.50],top:[.22,.36,.66],glow:[1,.52,.20],sun:[1,.60,.30],si:1.75,sky:[.60,.66,.95],gnd:[.46,.35,.29],hi:.68,fog:.00040,cl:.52,cc:[1,.68,.52],night:.75,wet:0,rain:0,exp:1.08},
 dis:{n:'Dis',i:'🌫️',az:140,el:24,hor:[.80,.82,.82],top:[.70,.74,.78],glow:[1,.95,.85],sun:[1,.93,.82],si:.42,sky:[.90,.94,1],gnd:[.50,.49,.46],hi:.86,fog:.0085,cl:.95,cc:[.86,.87,.88],night:.5,wet:.25,rain:0,exp:1.03},
 regn:{n:'Regn',i:'🌧️',az:200,el:40,hor:[.60,.65,.69],top:[.40,.45,.51],glow:[.7,.72,.75],sun:[.85,.92,1],si:.22,sky:[.78,.86,.96],gnd:[.36,.37,.38],hi:.84,fog:.0021,cl:1,cc:[.62,.66,.70],night:.62,wet:1,rain:1,exp:1.02}};
const KEYS=['si','hi','fog','cl','night','wet','rain','exp'],COLS=['hor','top','glow','sun','sky','gnd','cc'];
let cur=null,tgt=null,name='dag';
const U={uSunD:{value:null},uSunC:{value:null},uHor:{value:null},uTop:{value:null},uGlow:{value:null},uCc:{value:null},uCl:{value:.4},uNight:{value:0},uWet:{value:0},uRain:{value:0},uT:{value:0},uLin:{value:0},uEnv:{value:null},uEnv0:{value:null},uMix:{value:1},uQ:{value:1},uD:{value:null},uN:{value:null},uNoise:{value:null},uCam:{value:null},uR:{value:110}};
const dirOf=l=>{const a=(X&&X.d&&X.d.lat0<0?180-l.az:l.az)*Math.PI/180,e=l.el*Math.PI/180;return V(Math.sin(a)*Math.cos(e),Math.sin(e),-Math.cos(a)*Math.cos(e))}; // öst = +x, norr = -z. Söder om ekvatorn går solen över norr
const flat=l=>({...l,fog:l.fog*(X&&X.nat?.34:1),d:dirOf(l).toArray()}); // i bergen ska man se flera mil
function setLight(k,now){name=LIGHT[k]?k:'dag';tgt=flat(LIGHT[name]);if(now||!cur){cur=JSON.parse(JSON.stringify(tgt));if(active)applyLight()}return LIGHT[name]}
function applyLight(){
  U.uSunD.value.fromArray(cur.d).normalize();U.uHor.value.fromArray(cur.hor);U.uTop.value.fromArray(cur.top);U.uGlow.value.fromArray(cur.glow);U.uCc.value.fromArray(cur.cc);
  U.uSunC.value.fromArray(cur.sun).multiplyScalar(cur.si);U.uCl.value=cur.cl;U.uNight.value=cur.night;U.uWet.value=cur.wet;U.uRain.value=cur.rain;
  X.sun.color.fromArray(cur.sun);X.sun.intensity=cur.si;X.hemi.color.fromArray(cur.sky);X.hemi.groundColor.fromArray(cur.gnd);X.hemi.intensity=cur.hi;
  X.scene.fog.color.setRGB(...cur.hor);X.scene.fog.density=cur.fog;X.renderer.toneMappingExposure=cur.exp;
  if(X.rain)X.rain.visible=cur.rain>.02;if(X.glow)X.glow.visible=cur.night>.02}

const SKY=`uniform vec3 uSunD,uHor,uTop,uGlow,uCc;uniform float uCl,uT,uLin,uRain;uniform sampler2D uNoise;
 vec3 skyCol(vec3 vd){float h=max(vd.y,0.0),s=max(dot(vd,uSunD),0.0),low=1.0-smoothstep(.1,.6,uSunD.y);
  vec3 c=mix(uHor,uTop,pow(h,.46));
  c=mix(c,uGlow,(pow(s,7.0)*.50*low+pow(s,40.0)*.35)*(1.0-h*.6)*(1.0-uCl*.55));
  // moln: två lager brus på ett plan ovanför
  if(vd.y>.015){vec2 p=vd.xz/(vd.y+.16);vec2 w=vec2(uT*.0011,uT*.0004);
   float n=texture2D(uNoise,p*.055+w).r*.52+texture2D(uNoise,p*.13-w*.6).r*.27+texture2D(uNoise,p*.31+w).r*.14+texture2D(uNoise,p*.7).r*.07;
   float n2=texture2D(uNoise,(p+uSunD.xz*.35)*.055+w).r*.6+texture2D(uNoise,(p+uSunD.xz*.35)*.13-w*.6).r*.4;
   float k=smoothstep(.70-uCl*.46,.94-uCl*.40,n)*smoothstep(.015,.16,vd.y);
   vec3 cc=uCc*mix(1.0,.70,smoothstep(.35,.75,n2)*(.4+.6*uCl));cc+=uGlow*pow(s,6.0)*.30*(1.0-uCl*.8);
   c=mix(c,cc,k*.92);}
  float vis=1.0-uCl*uCl*.96;c+=(uGlow*.6+.4)*smoothstep(.99955,.99985,s)*1.2*vis+uGlow*pow(s,700.0)*.5*vis;
  if(vd.y<0.0)c=mix(uHor,uHor*vec3(.42,.42,.38),smoothstep(0.0,-.12,vd.y));
  return c;}`;

/* ---------- laddning ---------- */
const num={};
async function load(stad=true){
  if(!stad)await NAT.load();if(A&&A.tj)return A;const j=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r}),img=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=u});
  const[fj,fb,fi,tj,tb,ti]=await Promise.all([j('data/folk.json').then(r=>r.json()),j('data/folk.bin').then(r=>r.arrayBuffer()),img('data/folk.webp'),j('data/trad.json').then(r=>r.json()),j('data/trad.bin').then(r=>r.arrayBuffer()),img('data/trad.webp'),MARK.load()]);
  return A={fj,fb,fi,tj,tb,ti}}
// velodromen (hall.js) behöver bara människorna, inga träd
async function loadFolk(){
  if(A)return A;const g=async u=>{const r=await fetch(u);if(!r.ok)throw Error(u);return r},fi=new Image();
  const[fj,fb]=await Promise.all([g('data/folk.json').then(r=>r.json()),g('data/folk.bin').then(r=>r.arrayBuffer()),new Promise((r,x)=>{fi.onload=r;fi.onerror=x;fi.src='data/folk.webp'})]);
  return A=A||{fj,fb,fi}}
const wants=(id,S)=>S.gfx!=='off';

/* ---------- kvalitet ---------- */
const LV=[{pr:1.75,sh:2048,sr:75,env:6,R:115,dt:300,pn:210,pr2:46},{pr:1.4,sh:1024,sr:58,env:6,R:85,dt:190,pn:130,pr2:30},{pr:1.05,sh:1024,sr:44,env:8,R:58,dt:110,pn:70,pr2:18}];
const perf={t:0,n:0,skip:0};
function setLevel(n){lvl=clamp(n,0,2);if(!active)return;const L=LV[lvl],r=X.renderer;r.setPixelRatio(Math.min(L.pr,devicePixelRatio));X.resize();if(X.hall){X.fillAt=null;return X.hall.level(lvl)}
  const s=X.sun.shadow;if(s.mapSize.x!==L.sh){s.mapSize.set(L.sh,L.sh);if(s.map){s.map.dispose();s.map=null}}const c=s.camera;c.left=c.bottom=-L.sr;c.right=c.top=L.sr;c.near=1;c.far=900;c.updateProjectionMatrix();X.R=L.R*(X.surf==='trail'?.42:X.nat?.75:1);U.uR.value=X.R;U.uQ.value=lvl>1?0:1;X.fillAt=null;X.cube.full=true}
// Auto: mäter bildfrekvensen och går ner ett steg när telefonen inte hinner med
function measure(rdt,paused){if(!auto||paused||document.hidden||lvl>1)return;if(perf.skip>0){perf.skip-=rdt;return}perf.t+=rdt;perf.n++;if(perf.t<4)return;
  const f=perf.n/perf.t;perf.t=perf.n=0;if(f<40){setLevel(lvl+1);perf.skip=3;try{localStorage.setItem('spin-gfxl',lvl)}catch(e){}}}

/* ---------- världen ---------- */
function off(renderer){ // tillbaka till den gamla grafiken
  if(!active)return;active=false;cur=null;renderer.toneMappingExposure=1.05;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.setPixelRatio(Math.min(1.75,devicePixelRatio));
  // släpp grafikminnet, annars växer det för varje pass
  if(X){if(X.hall)X.hall.free();else X.cube.rts.forEach(t=>t.dispose());if(X.sun.shadow.map)X.sun.shadow.map.dispose();X.scene.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.skeleton)o.skeleton.dispose();if(o.geometry)o.geometry.dispose();for(const m of o.material?[].concat(o.material):[]){if(m.map)m.map.dispose();if(m.userData.nr)m.userData.nr.dispose();m.dispose()}});
    if(X.people)X.people.at.dispose();for(const t of X.masks||[])if(t)t.dispose()}
  riders.length=0;NAT.free();X=null}
function noise(){
  if(!num.noise){ // mjukt brus som upprepas utan skarv, används av himmel, vatten och väg
    const n=256,a=new Float32Array(n*n);let amp=1,sum=0;for(let f=4;f<=64;f*=2){const g=Array.from({length:f*f},rnd);for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*f,v=y/n*f,i=Math.floor(u),j=Math.floor(v),s=t=>t*t*(3-2*t),fu=s(u-i),fv=s(v-j),q=(p,o)=>g[(o%f)*f+p%f];
        a[y*n+x]+=amp*lerp(lerp(q(i,j),q(i+1,j),fu),lerp(q(i,j+1),q(i+1,j+1),fu),fv)}sum+=amp;amp*=.55}
    const b=new Uint8Array(n*n*4);let lo=9,hi=0;for(const v of a){lo=Math.min(lo,v);hi=Math.max(hi,v)}for(let i=0;i<n*n;i++){const v=(a[i]-lo)/(hi-lo)*255;b[i*4]=v;b[i*4+1]=(a[(i+77*n+31)%(n*n)]-lo)/(hi-lo)*255;b[i*4+2]=v;b[i*4+3]=255}
    const t=new T.DataTexture(b,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.needsUpdate=true;num.noise=t;
    const px=new Uint8Array([90,110,130,255]),fc=new T.CubeTexture(Array.from({length:6},()=>new T.DataTexture(px,1,1)));fc.needsUpdate=true;num.noEnv=fc}}
function begin(ctx){ // {scene,renderer,camera,S,d,canvasTex,mergeGeos,terrainH,routeFrame,resize}
  T=window.THREE;X=ctx;active=true;seed=77;riders.length=0;
  for(const k of['uSunD','uSunC','uHor','uTop','uGlow','uCc','uCam'])U[k].value=V();
  const r=X.renderer;r.shadowMap.type=T.PCFShadowMap;noise();
  X.nat=X.surf!=='city';U.uNoise.value=num.noise;MARK.begin(T,X,U,X.nat?NAT.A:null);if(X.nat)NAT.begin(T,X,U,hook);X.kbh=X.id==='kobenhavn'&&KBH.ready?KBH.begin(T,X,U,hook):null;
  X.scene.fog=new T.FogExp2(0xffffff,.0002);
  const sm=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:U,vertexShader:'varying vec3 vd;void main(){vd=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader:SKY+'varying vec3 vd;void main(){vec3 c=skyCol(normalize(vd));if(uLin>.5)c=pow(c,vec3(2.2));gl_FragColor=vec4(c,1.0);}'});
  X.sky=new T.Mesh(new T.SphereGeometry(9e4,32,16),sm);X.sky.frustumCulled=false;X.scene.add(X.sky);
  X.hemi=new T.HemisphereLight(0xffffff,0x444444,.6);X.scene.add(X.hemi);
  X.sun=new T.DirectionalLight(0xffffff,1);X.sun.castShadow=true;X.sun.shadow.bias=-.0006;X.sun.shadow.normalBias=.05;X.sun.shadow.radius=1.6;X.scene.add(X.sun);X.scene.add(X.sun.target);
  // speglingar: en liten kubkarta runt cyklisten, en sida i taget
  const rts=[0,1,2].map(()=>new T.WebGLCubeRenderTarget(128,{type:T.HalfFloatType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})),cc=new T.CubeCamera(1,120000,rts[0]);cc.children.forEach(c=>{c.layers.set(1);c.up.copy(c.up)});X.scene.add(cc);X.cube={rts,cc,k:0,full:true,solo:true};U.uEnv.value=U.uEnv0.value=rts[0].texture;
  quality(X.S);
  cur=null;pick(X.S.light);applyLight();
  return X}
function quality(S){auto=S.gfx!=='hi'&&S.gfx!=='lo';let l=0;if(auto)try{l=+(localStorage.getItem('spin-gfxl')||0)}catch(e){}lvl=S.gfx==='hi'?0:S.gfx==='lo'?2:l;perf.t=perf.n=0;perf.skip=6}
// Velodromen bygger sin egen värld i hall.js men delar cyklister, människor, brus och kvalitetsnivåer
function hall(ctx){T=window.THREE;X=ctx;active=true;cur=null;seed=77;riders.length=0;U.uCam.value=V();noise();U.uNoise.value=num.noise;X.renderer.shadowMap.type=T.PCFShadowMap;quality(X.S);return X}
function hallFrame(camera,rdt,paused){if(!active)return;measure(rdt,paused);U.uT.value=performance.now()/1000%3600;U.uCam.value.copy(camera.position);for(const r of riders)r.lod(camera.position.distanceTo(r.g.position))}
const pick=k=>setLight(k==='slump'||!k?Object.keys(LIGHT)[Math.floor(Math.random()*5)]:k,true);
// när allt annat är byggt
function ready(course){
  X.course=course;if(X.nat){barrTex();NAT.props();buildField();fans(course)}else{walks();buildField();buildPeople(course);buildGlow()}buildRain();
  X.scene.traverse(o=>{if(o.isLight||o===X.sky||(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.userData.noenv))o.layers.enable(1)});
  setLevel(lvl)}

/* ---------- material som speglar ---------- */
// three fyller inte i cameraPosition för Lambert-material, så kamerans plats kommer i uCam
const GLSL_U='uniform vec3 uCam;uniform samplerCube uEnv,uEnv0;uniform float uMix;uniform sampler2D uNoise;uniform vec3 uSunD,uSunC,uHor;uniform float uNight,uWet,uRain,uT;varying vec3 vWp;\nvec3 envAt(vec3 d,float l){return mix(textureLod(uEnv0,d,l).rgb,textureLod(uEnv,d,l).rgb,uMix);}\n'+MARK.GLSL;
const hook=(m,key,frag,vert)=>{const prev=m.onBeforeCompile;m.customProgramCacheKey=()=>'gfx-'+key;m.onBeforeCompile=(sh,r)=>{prev&&prev(sh,r);Object.assign(sh.uniforms,U);
    if(!/varying vec3 vWp/.test(sh.vertexShader))sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.0)).xyz;');
    if(vert)sh.vertexShader=vert(sh.vertexShader);sh.fragmentShader=(GLSL_U+frag(sh.fragmentShader,sh)).replace(/\bcameraPosition\b/g,'uCam')};return m};
function water(m,maskImg){
  const t=new T.Texture(maskImg);t.format=T.RedFormat;t.needsUpdate=true;t.generateMipmaps=true;t.anisotropy=8;(X.masks=X.masks||[]).push(t);
  return hook(m,X.nat?'natvatten':X.kbh?'vatten-kbh':'vatten',(f,sh)=>{sh.uniforms.wMask={value:t};return'uniform sampler2D wMask;\n'+(X.nat?NAT.uni(sh,X.d.size)+NAT.mapless(f):f).replace(MARK.AFTER,MARK.AFTER+'\n'+(X.nat?NAT.TERR:MARK.TERR)).replace('#include <output_fragment>',`#include <output_fragment>
    float wm=smoothstep(.42,.58,texture2D(wMask,vUv).r);
    gl_FragColor.rgb*=1.0-uWet*.28*(1.0-wm);
    if(wm>0.0){vec3 vd=vWp-cameraPosition;float far=length(vd);vd/=far;vec2 p=vWp.xz;
      vec2 a=texture2D(uNoise,p*.021+vec2(uT*.010,uT*.006)).rg,b=texture2D(uNoise,p*.067-vec2(uT*.015,-uT*.012)).rg,c=texture2D(uNoise,p*.23+vec2(-uT*.03,uT*.024)).rg;
      vec2 rp=((a-.5)*.9+(b-.5)*.7+(c-.5)*(.5+uRain*.9)/(1.0+far*.02))*(.34/(1.0+far*.0025));
      vec3 nn=normalize(vec3(rp.x,1.0,rp.y));float fr=.03+.97*pow(1.0-max(dot(-vd,nn),0.0),4.2);
      vec3 rd=reflect(vd,nn);rd.y=abs(rd.y)+.07;rd=normalize(rd);
      vec3 env=envAt(rd,1.0+uRain*1.5);${X.kbh?'env=mix(env,mix(envAt(normalize(vec3(rd.x*.35,1.0,rd.z*.35)),3.0),pow(uHor,vec3(2.2)),.45),.55);':''}
      vec3 wc=mix(vec3(.010,.045,.060)+pow(uHor,vec3(2.2))*.05,env*.88,min(.80,fr));
      wc+=uSunC*pow(max(dot(rd,uSunD),0.0),260.0)*(.06+2.14*exp(-far*.002))*(1.0-uRain); // uppifrån (drönarvyn) får solblänket inte bli en vit fläck
      gl_FragColor.rgb=mix(gl_FragColor.rgb,wc,wm);}`)})}
// Slumptalet per ruta räknas en gång per hus (flat) och tonas bort när rutorna blir mindre än några bildpunkter, annars blinkar de
// glasrutor: speglar gatan och himlen, tända rum på kvällen. mask = var i fasadbilden det är glas
function glass(m,mask,shop,kind){(X.masks=X.masks||[]).push(mask);
  return hook(m,shop?'butik':'glas'+kind,(f,sh)=>{sh.uniforms.gMask={value:mask};return'uniform sampler2D gMask;flat varying float vHus;vec3 WNRM=vec3(0.0),TXC=vec3(0.0);\n'+MARK.FACH+f.replace('#include <map_fragment>',MARK.facade(kind,shop)).replace(MARK.AFTER,MARK.AFTER+'\nnormal=normalize(normal+WNRM);').replace('#include <output_fragment>',`#include <output_fragment>
    if(gm>.02){vec3 vd=normalize(vWp-cameraPosition),wn=inverseTransformDirection(normal,viewMatrix);
      vec2 cu=gUv*vec2(${shop?'16.0,1.0':'4.0,4.0'}),cell=floor(cu),cw=(abs(uX)+abs(uY))*vec2(${shop?'16.0,1.0':'4.0,4.0'});float h=fract(sin(dot(cell,vec2(12.9898,78.233))+vHus)*43758.5),nara=1.0-smoothstep(.18,.45,max(cw.x,cw.y));
      vec3 rn=normalize(wn+(vec3(fract(h*7.1),fract(h*13.7),fract(h*29.3))-.5)*.05*nara);vec3 rd=reflect(vd,rn);
      float fr=${shop?'.07+.75*pow(1.0-max(dot(-vd,wn),0.0),4.0)':'.16+.80*pow(1.0-max(dot(-vd,wn),0.0),3.0)'};vec3 env=envAt(rd,.6);
      vec3 g=mix(gl_FragColor.rgb*.75,env*.95,fr*.85)+uSunC*pow(max(dot(rd,uSunD),0.0),240.0)*1.6*step(.75,shd);
      float on=mix(${shop?'.88':'.40'},step(${shop?'.12':'.60'},h),nara)*uNight;g=mix(g,${shop?'(TXC*vec3(1.75,1.20,.68)+vec3(.10,.055,.02))':'vec3(.95,.50,.17)'}*(.75+.5*mix(.5,fract(h*17.0),nara)),on*(${shop?'.75':'.35+.45*mix(.5,fract(h*5.3),nara)'}));
      gl_FragColor.rgb=mix(gl_FragColor.rgb,g,gm);}
    gl_FragColor.rgb*=1.0-uWet*.12;`)},v=>'flat varying float vHus;\n'+MARK.FACV(v).replace('#include <project_vertex>','#include <project_vertex>\nvHus=dot(floor(color.rgb*40.0+.5),vec3(3.77,9.13,5.31));'))}
// gatan: blöt i regn med spegelblanka fläckar, ljuspölar under lyktorna (stolpar var 32:a meter)
function road(m){
  return hook(m,X.kbh?'gata-kbh':'gata',f=>MARK.VAR+(X.kbh?KBH.COMMON:'')+f.replace('#include <map_fragment>','').replace(MARK.AFTER,MARK.AFTER+'\n'+(X.kbh?KBH.ROAD:MARK.ROAD)).replace('#include <output_fragment>',`#include <output_fragment>
    {float s=vUv.y*8.0,lat=(vUv.x-.5)*10.4;
     vec3 pool=vec3(0.0);for(int k=0;k<${X.kbh?0:2};k++){float sd=k==0?-1.0:1.0;float ds=mod(s-12.0-sd*4.0+16.0,32.0)-16.0,dl=lat-sd*-4.7;pool+=vec3(1.0,.70,.38)*exp(-(ds*ds+dl*dl)/22.0);}
     gl_FragColor.rgb+=diffuseColor.rgb*pool*uNight*1.1;
     if(uWet>.01){vec3 vd=normalize(vWp-cameraPosition);float n=texture2D(uNoise,vWp.xz*.035).r*.65+texture2D(uNoise,vWp.xz*.17).r*.35;
      float pd=smoothstep(.50,.74,n)*uWet;vec2 rp=(texture2D(uNoise,vWp.xz*.9+uT*.35).rg-.5)*(.03+.10*uRain)*(1.0-.4*pd);
      vec3 nn=normalize(vec3(rp.x,1.0,rp.y));float fr=.04+.96*pow(1.0-max(dot(-vd,nn),0.0),4.0);vec3 rd=reflect(vd,nn);rd.y=abs(rd.y)*.8+.02;
      gl_FragColor.rgb*=mix(1.0,mix(.60,.42,pd),uWet);
      vec3 env=mix(envAt(rd,3.6)*.55,envAt(rd,1.6)*.80,pd);gl_FragColor.rgb=mix(gl_FragColor.rgb,env,min(.62,fr*(.5+.5*pd))*uWet);}}`),MARK.VTX)}
// trottoarer från kantstenen fram till husväggen
function walks(){
  if(X.kbh)return X.kbh.build();
  const m=hook(new T.MeshLambertMaterial({map:num.noise}),'trottoar',f=>MARK.VAR+f.replace('#include <map_fragment>','').replace(MARK.AFTER,MARK.AFTER+'\n'+MARK.WALK).replace('#include <output_fragment>',`#include <output_fragment>
    {float ds=mod(vUv.y+vRt.y-12.0+16.0,32.0)-16.0;gl_FragColor.rgb+=diffuseColor.rgb*vec3(1.0,.70,.38)*exp(-(ds*ds+(vUv.x-1.3)*(vUv.x-1.3))/16.0)*uNight*1.1;gl_FragColor.rgb*=1.0-.38*uWet;
     if(uWet>.01){vec3 vd=normalize(vWp-cameraPosition);float fr=.03+.6*pow(1.0-max(-vd.y,0.0),4.0);gl_FragColor.rgb=mix(gl_FragColor.rgb,envAt(vec3(vd.x,abs(vd.y)+.05,vd.z),3.4)*.6,fr*uWet*.6);}}`),MARK.VTX);
  const o=new T.Mesh(MARK.walks(X.foot||[]),m);o.receiveShadow=true;o.userData.noenv=1;X.scene.add(o)}

/* ---------- träd ---------- */
const FADE='float ign=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));';
const LEAF=`vec4 tc=texture2D(map,vUv);vec2 q=vUv*2048.0;float ld=max(0.0,.5*log2(max(dot(dFdx(q),dFdx(q)),dot(dFdy(q),dFdy(q)))));
  float la=tc.a*(1.0+ld*.22);la=clamp((la-.5)/max(fwidth(la),.0001)+.5,0.0,1.0);if(la<.02)discard;
  vec3 tl=tc.rgb/max(tc.a,.05);tl=pow(tl,vec3(2.2));diffuseColor.rgb*=tl;`;
function trees(q){ // Int16 par (x,y)/5 från stadens data
  const G=new Map(),gk=(x,y)=>Math.floor(x/50)*1e4+Math.floor(y/50),near=(x,y)=>G.get(gk(x,y))||0; // tätt med träd = park, där blandas sorterna
  for(let i=0;i<q.length;i+=2){const k=gk(q[i]/5,q[i+1]/5);G.set(k,(G.get(k)||0)+1)}
  const TC=X.id==='sydney'?[.95,.88,.95]:[1,1,1]; // dovare grönt i Sydney
  const L=[];for(let i=0;i<q.length;i+=2){const x=q[i]/5,y=q[i+1]/5,h=X.terrainH(x,y)-.12,r=rnd(),park=X.id==='stockholm'?x>900&&y<-150:near(x,y)>13;L.push({x,y,h,k:park?(r<.45?1:r<.75?0:2):(r<.72?0:r<.9?1:2),s:.82+rnd()*.42,sy:.9+rnd()*.28,a:rnd()*6.283,c:[(.86+rnd()*.3)*TC[0],(.9+rnd()*.24)*TC[1],(.8+rnd()*.24)*TC[2]]})}
  X.treeL=L}
// enstaka träd med egen färg
function tree(x,y,k,s,c){(X.treeL=X.treeL||[]).push({x,y,h:X.terrainH(x,y)-.12,k,s,sy:1,a:rnd()*6.283,c})}
function geoOf(buf,g,scale){const b=new T.BufferGeometry(),p=new Int16Array(buf,g.p,g.n*4),nr=new Int8Array(buf,g.nr,g.n*4);
  b.setAttribute('position',new T.BufferAttribute(Float32Array.from({length:g.n*3},(_,i)=>p[(i/3|0)*4+i%3]*scale),3));
  b.setAttribute('normal',new T.BufferAttribute(Float32Array.from({length:g.n*3},(_,i)=>nr[(i/3|0)*4+i%3]/127),3));
  b.setAttribute('uv',new T.BufferAttribute(new Uint16Array(buf,g.u,g.n*2),2,true));b.setIndex(new T.BufferAttribute(new Uint16Array(buf,g.i,g.ni),1));return{b,p,nr}}
function trTex(i){const t=new T.Texture(i);t.flipY=false;t.premultiplyAlpha=true;t.anisotropy=4;t.needsUpdate=true;return t} // sRGB görs i skuggaren, efter delning med alfa
function barrTex(){X.barrT=trTex(NAT.A.ti)}
function buildField(){
  if(!X.treeL)return;const ok=new Set(X.treeL.map(t=>t.k)),N=X.nat?NAT.A:null; // 0-2 lövträd, 3-5 barrträd
  const lov=trTex(A.ti),sets=[{J:A.tj,b:A.tb,tex:lov,o:0}];if(N)sets.push({J:N.tj,b:N.tb,tex:X.barrT,o:3});const alla=sets.flatMap(e=>e.J.kinds.map((g,i)=>({...e,g,i,k:e.o+i})));
  const cell=new Map(),CS=60;for(const t of X.treeL){const k=Math.floor(t.x/CS)+','+Math.floor(t.y/CS);let c=cell.get(k);if(!c)cell.set(k,c=[]);c.push(t)}
  const sway='float sw=aF*(sin(uT*1.3+instanceMatrix[3].x*.7+position.y*.6)*.035+sin(uT*2.9+instanceMatrix[3].z+position.x*2.0)*.018)*(1.0+uRain*1.4);transformed.xz+=vec2(sw,sw*.6);';
  const near=alla.map(({J,g,b:buf,tex,k})=>{if(!ok.has(k))return null;const{b,p,nr}=geoOf(buf,g,J.scale);b.setAttribute('aF',new T.BufferAttribute(Float32Array.from({length:g.n},(_,i)=>p[i*4+3]?1:0),1));b.setAttribute('aO',new T.BufferAttribute(Float32Array.from({length:g.n},(_,i)=>nr[i*4+3]/127),1));
    const m=new T.MeshLambertMaterial({map:tex,side:T.DoubleSide,alphaToCoverage:true});
    m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader='attribute float aF,aO;uniform float uT,uR,uRain;uniform vec3 uCam;varying float vF,vO,vD;varying vec3 vWn;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+sway+'vF=aF;vO=aO;vWn=normalize((instanceMatrix*vec4(objectNormal,0.0)).xyz);vD=smoothstep(uR,uR-14.0,distance(uCam.xz,(modelMatrix*instanceMatrix[3]).xz));');
      sh.fragmentShader='uniform vec3 uSunD,uSunC,uHor;varying float vF,vO,vD;varying vec3 vWn;\n'+sh.fragmentShader.replace('#include <map_fragment>',FADE+'if(ign>=vD)discard;'+LEAF+'diffuseColor.rgb*=vO;').replace('#include <color_fragment>','diffuseColor.rgb*=mix(vec3(1.0),vColor,vF);')
        .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')
        // ljuset lyser igenom bladen när solen står bakom kronan
        .replace('#include <output_fragment>','{vec3 vd=normalize(vViewPosition);vec3 sd=normalize((viewMatrix*vec4(uSunD,0.0)).xyz);float th=pow(max(dot(-vd,sd),0.0),3.0)*.6+.14*max(0.0,.4-dot(normal,sd));outgoingLight+=vF*diffuseColor.rgb*vec3(.95,1.0,.42)*uSunC*th*(.35+.65*vO);}\n#include <output_fragment>').replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=la;')};
    const CAP=X.nat?420:260,I=new T.InstancedMesh(b,m,CAP);I.count=0;I.frustumCulled=false;I.castShadow=I.receiveShadow=true;I.setColorAt(0,new T.Color(1,1,1));
    const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,map:tex,alphaTest:.45,side:T.DoubleSide});dm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader='attribute float aF;uniform float uT,uRain;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+sway)};I.customDepthMaterial=dm;X.scene.add(I);return I});
  // på avstånd: en bild per träd som alltid vänder sig mot kameran
  const pg=new T.PlaneGeometry(1,1);pg.translate(0,.5,0);const TS=X.nat?600:350,til=new Map(),M=new T.Matrix4(),C=new T.Color();
  const FM=sets.map(({tex})=>{const fm=new T.MeshLambertMaterial({map:tex,alphaToCoverage:true,side:T.DoubleSide});
  fm.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);sh.vertexShader='attribute vec3 aK;uniform float uR;uniform vec3 uCam;varying vec2 vQ;varying float vD;\n'+sh.vertexShader
      .replace('#include <uv_vertex>','vUv=vec2(aK.x+.002+uv.x*.246,.504+(1.0-uv.y)*.494);vQ=vec2(uv.x*2.0-1.0,uv.y);')
      .replace('#include <project_vertex>',`vec3 ce=(modelMatrix*instanceMatrix[3]).xyz;vec3 tw=uCam-ce;vec3 rt=normalize(vec3(tw.z,0.0,-tw.x));vec3 wp=ce+rt*position.x*aK.y*aK.z+vec3(0.0,position.y*aK.y*length(instanceMatrix[1].xyz),0.0);
        vD=smoothstep(uR,uR-14.0,distance(uCam.xz,ce.xz));vec4 mvPosition=viewMatrix*vec4(wp,1.0);gl_Position=projectionMatrix*mvPosition;if(vD>.999)gl_Position=vec4(2.0,2.0,2.0,1.0);`)};
  const fb=fm.onBeforeCompile;fm.onBeforeCompile=sh=>{fb(sh);sh.fragmentShader='varying vec2 vQ;varying float vD;uniform vec3 uSunD,uSunC;\n'+sh.fragmentShader.replace('#include <map_fragment>',FADE+'if(ign<vD||vQ.y>.985)discard;'+LEAF.replace('ld*.22','ld*.34'))
      .replace('#include <normal_fragment_begin>','vec3 normal=normalize(vec3(vQ.x*1.1,(vQ.y-.56)*2.0,.62));vec3 geometryNormal=normal;')
      .replace('#include <output_fragment>','{vec3 vd=normalize(vViewPosition);vec3 sd=normalize((viewMatrix*vec4(uSunD,0.0)).xyz);outgoingLight+=diffuseColor.rgb*vec3(.95,1.0,.42)*uSunC*(pow(max(dot(-vd,sd),0.0),3.0)*.45+.05);}\n#include <output_fragment>').replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=la;')};return fm});
  for(const t of X.treeL){const k=Math.floor(t.x/TS)+','+Math.floor(t.y/TS)+','+(t.k>2?1:0);let l=til.get(k);if(!l)til.set(k,l=[]);l.push(t)}
  for(const[k,l]of til){const[i,j,q]=k.split(',').map(Number),cx=(i+.5)*TS,cy=(j+.5)*TS,g=pg.clone(),a=new Float32Array(l.length*3),me=new T.InstancedMesh(g,FM[q],l.length);let lo=1e9,hi=-1e9;
    l.forEach((t,n)=>{M.makeScale(t.s,t.s*t.sy,t.s);M.setPosition(t.x-cx,t.h,-(t.y-cy));me.setMatrixAt(n,M);me.setColorAt(n,C.setRGB(...t.c));a.set([t.k%3*.25,alla[t.k].g.bh,t.s],n*3);lo=Math.min(lo,t.h);hi=Math.max(hi,t.h+20)});
    g.setAttribute('aK',new T.InstancedBufferAttribute(a,3));g.boundingSphere=new T.Sphere(V(0,(lo+hi)/2,0),Math.hypot(TS*.75,(hi-lo)/2));me.position.set(cx,0,-cy);X.scene.add(me);if(X.nat)(X.far=X.far||[]).push(me)}
  X.field={cell,CS,near}}
const _m=()=>num.m||(num.m=new T.Matrix4()),_q=()=>num.q||(num.q=new T.Quaternion());
function fillTrees(cx,cy){
  const F=X.field;if(!F)return;const R=X.R+12,cn=F.near.map(()=>0),M=_m(),Q=_q(),Y=V(0,1,0),P=V(),Sc=V(),C=new T.Color(),hit=[];
  for(let i=Math.floor((cx-R)/F.CS);i<=Math.floor((cx+R)/F.CS);i++)for(let j=Math.floor((cy-R)/F.CS);j<=Math.floor((cy+R)/F.CS);j++)for(const t of F.cell.get(i+','+j)||[]){const d=(t.x-cx)**2+(t.y-cy)**2;if(d<R*R)hit.push([d,t])}
  hit.sort((a,b)=>a[0]-b[0]);
  let full=0;for(const[d,t]of hit){const I=F.near[t.k];if(cn[t.k]>=I.instanceMatrix.count){full=full||d;continue}const s=t.s;M.compose(P.set(t.x,t.h,-t.y),Q.setFromAxisAngle(Y,t.a),Sc.set(s,s*t.sy,s));I.setMatrixAt(cn[t.k],M);I.setColorAt(cn[t.k]++,C.setRGB(...t.c))}
  U.uR.value=full?Math.min(X.R,Math.sqrt(full)-8):X.R; // får inte alla plats tar fjärrbilderna över tidigare
  F.near.forEach((I,k)=>{if(!I)return;I.count=cn[k];I.visible=cn[k]>0;I.instanceMatrix.needsUpdate=true;I.instanceColor.needsUpdate=true})}

/* ---------- människor längs vägen ---------- */
const occ={};
function footprint(P){(X.foot=X.foot||[]).push(P)} // husens grundplan, så att ingen står inne i en vägg
function occMap(){const n=3072,s=X.d.size,c=document.createElement('canvas');c.width=c.height=n;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,n,n);g.fillStyle='#fff';g.strokeStyle='#fff';
  const f=([x,y])=>[(x/s+.5)*n,(.5-y/s)*n];for(const P of X.foot||[]){g.beginPath();P.forEach((p,i)=>{const[a,b]=f(p);i?g.lineTo(a,b):g.moveTo(a,b)});g.closePath();g.fill()}const px=g.getImageData(0,0,n,n).data;X.foot=null;
  return(x,y)=>{const[a,b]=f([x,y]),i=Math.floor(a),j=Math.floor(b);return i<0||j<0||i>=n||j>=n||px[(j*n+i)*4]>90}}
function buildPeople(c){
  const J=A.fj,hit=occMap(),L=[],d=X.d,rg=new Map(),ck=(x,y)=>Math.floor(x/12)+','+Math.floor(y/12);
  for(let i=0;i<d.x.length;i++){const k=ck(d.x[i],d.y[i]);(rg.get(k)||rg.set(k,[]).get(k)).push(i)}
  // avstånd till närmaste väg, även när rundan korsar sig själv
  const clear=(x,y)=>{let m=99;const a=Math.floor(x/12),b=Math.floor(y/12);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const k of rg.get(i+','+j)||[]){const n=Math.min(d.x.length-1,k+1),ux=d.x[n]-d.x[k],uy=d.y[n]-d.y[k],l=ux*ux+uy*uy||1,t=clamp(((x-d.x[k])*ux+(y-d.y[k])*uy)/l,0,1);m=Math.min(m,Math.hypot(d.x[k]+ux*t-x,d.y[k]+uy*t-y))}return m};
  const last=[],who=()=>{let k;do k=Math.floor(rnd()*J.folk.length);while(last.includes(k));last.push(k);if(last.length>7)last.shift();return k}; // aldrig samma person två gånger tätt intill
  const bridge=s=>[...(X.br||[]),...(X.dk||[])].some(([a,b])=>s>a*10-25&&s<b*10+25);
  const add=(s,side,o,clip,face)=>{if(s<4||s>c.total-3)return;const f=X.routeFrame(c,s),w=X.kbh&&X.kbh.side(c.idx?c.idx[Math.min(c.idx.length-1,Math.round(s/10))]*10:s,side);if(X.kbh){if(!w)return;o=w[0]+.55+(o-3.95)/1.2*Math.max(0,Math.min(4.5,w[1]-w[0])-1.1)}const x=f.x-f.ty*o*side,y=f.y+f.tx*o*side;if(hit(x,y)||clear(x,y)<3.75)return;
    const wh=X.walk(x,y),h=wh!=null?wh:X.terrainH(x,y);if(Math.abs(h-f.h)>4)return;if(wh==null&&(bridge(s)||Math.abs(h-f.h)>.55))return;
    // vänd mot vägen, gående följer trottoaren
    const nx=f.ty*side,ny=-f.tx*side,hd=face==null?Math.atan2(nx,-ny)+(rnd()-.5)*.7:Math.atan2(f.tx,-f.ty);
    if(clip===1){const a=X.routeFrame(c,Math.max(0,s-16)),b=X.routeFrame(c,Math.min(c.total,s+16));if(a.tx*b.tx+a.ty*b.ty<.9993||bridge(s))clip=0}
    L.push({x,y,h,hd,clip,k:who(),s:.95+rnd()*.1,ph:rnd()})};
  // målrakan: tätt i två led, glesare ju längre bort från målet
  for(let s=c.total-5;s>c.total-2400;s-=1){const left=c.total-s,p=left<260?.62:left<700?.3:.07;for(const side of[-1,1])for(const o of[4.0,5.6])if(rnd()<p)add(s+rnd(),side,o+rnd()*.7,[3,3,4,4,2,0][Math.floor(rnd()*6)])}
  // resten av staden: små grupper som tittar och folk som promenerar
  for(let s=20;s<c.total-300;s+=9+rnd()*16){const side=rnd()<.5?-1:1;if(rnd()<.45){add(s,side,3.95+rnd()*.7,1,1);continue}
    const n=1+Math.floor(rnd()*rnd()*5);for(let k=0;k<n;k++)add(s+k*(.75+rnd()*.35),side,3.95+rnd()*1.1,[0,0,4,4,2,3][Math.floor(rnd()*6)])}
  crowd(L)}
// bergen och skogen: tätt mot mål, klungor i hårnålarna och annars en och annan längs vägen
function fans(c){
  const J=A.fj,L=[],d=X.d,road=X.surf==='road',o0=road?4.15:X.surf==='gravel'?3.5:1.95,last=[];
  const who=()=>{let k;do k=Math.floor(rnd()*J.folk.length);while(last.includes(k));last.push(k);if(last.length>7)last.shift();return k};
  const add=(s,side,o,clip)=>{if(s<4||s>c.total-3)return;const f=X.routeFrame(c,s),x=f.x-f.ty*o*side,y=f.y+f.tx*o*side,D=NAT.roadD(x,y);if(D<o-.3)return;const h=road&&o<5.4?f.h+.02:X.terrainH(x,y);if(Math.abs(h-f.h)>1.6)return;
    L.push({x,y,h,hd:Math.atan2(f.ty*side,f.tx*side)+(rnd()-.5)*.7,clip,k:who(),s:.95+rnd()*.1,ph:rnd()})};
  const cl=()=>[3,3,4,4,2,0][Math.floor(rnd()*6)],dens=road?1:X.surf==='gravel'?.6:.35;
  for(let s=c.total-5;s>c.total-1400;s-=1){const left=c.total-s,p=(left<200?.55:left<500?.26:.07)*dens;for(const side of[-1,1])for(const o of[o0,o0+.95])if(rnd()<p)add(s+rnd(),side,o+rnd()*.35,cl())}
  if(road)for(let s=80;s<c.total-1400;s+=10){const a=X.routeFrame(c,s-40),b=X.routeFrame(c,s+40);if(a.tx*b.tx+a.ty*b.ty<-.2){const side=a.tx*b.ty-a.ty*b.tx>0?-1:1;if(rnd()<.75)for(let k=0;k<26;k++)add(s-26+rnd()*52,rnd()<.8?side:-side,o0+rnd()*1.1,cl());s+=140}}
  for(let s=120;s<c.total-1400;s+=(road?160:220)+rnd()*320){const side=rnd()<.5?-1:1,n=1+Math.floor(rnd()*rnd()*5);for(let k=0;k<n;k++)add(s+k*(.8+rnd()*.4),side,o0+rnd()*.7,[0,0,4,4,2,3][Math.floor(rnd()*6)])}
  crowd(L)}
function crowd(L){
  const J=A.fj,cell=new Map();for(const p of L){const k=Math.floor(p.x/40)+','+Math.floor(p.y/40);(cell.get(k)||cell.set(k,[]).get(k)).push(p)}
  // rörelserna ligger i en bild: en rad per ögonblick, tre bildpunkter per ben
  const B=J.keep.length,w=B*3,src=new Int16Array(A.fb,J.anim,w*4*J.rows),hf=new Uint16Array(src.length);for(let i=0;i<src.length;i++)hf[i]=T.DataUtils.toHalfFloat(src[i]*J.ascale);
  const at=new T.DataTexture(hf,w,J.rows,T.RGBAFormat,T.HalfFloatType);at.minFilter=at.magFilter=T.NearestFilter;at.needsUpdate=true;
  const tex=folkTex(),sk=`uniform highp sampler2D aT;uniform float uT;attribute vec4 aJ,aW,iA;attribute float iP;
   mat4 bm(float j,float r){int x=int(j)*3,y=int(r);return transpose(mat4(texelFetch(aT,ivec2(x,y),0),texelFetch(aT,ivec2(x+1,y),0),texelFetch(aT,ivec2(x+2,y),0),vec4(0.,0.,0.,1.)));}
   mat4 bs(float r){return bm(aJ.x,r)*aW.x+bm(aJ.y,r)*aW.y+bm(aJ.z,r)*aW.z+bm(aJ.w,r)*aW.w;}
   mat4 sM;float tri,dirS;void skin(){float f=fract(uT/iA.z+iP)*iA.y,a=floor(f);sM=bs(iA.x+a)*(1.0-fract(f))+bs(iA.x+mod(a+1.0,iA.y))*fract(f);float q=mod(uT*iA.w/14.0+iP*2.0,2.0);dirS=iA.w>0.0&&q>1.0?-1.0:1.0;tri=iA.w>0.0?(q>1.0?2.0-q:q)*14.0-7.0:0.0;}
   vec3 turn(vec3 v){return vec3(v.x*dirS,v.y,v.z*dirS);}\n`;
  const mat=new T.MeshLambertMaterial({map:tex,alphaTest:.4,side:T.DoubleSide});mat.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;sh.uniforms.aT={value:at};sh.vertexShader=sk+sh.vertexShader.replace('#include <beginnormal_vertex>','skin();vec3 objectNormal=turn(mat3(sM)*normal);').replace('#include <begin_vertex>','vec3 transformed=turn((sM*vec4(position,1.0)).xyz);transformed.z+=tri;'+(X.hall?'\nvY=position.y;':''));if(X.hall)X.hall.folk(sh)};
  const dm=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});dm.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;sh.uniforms.aT={value:at};sh.vertexShader=sk+sh.vertexShader.replace('#include <begin_vertex>','skin();vec3 transformed=turn((sM*vec4(position,1.0)).xyz);transformed.z+=tri;')};
  const CAP=48,sets=J.folk.map(f=>f.lods.map((g,l)=>{const{b}=geoOf(A.fb,g,J.scale);b.setAttribute('aJ',new T.BufferAttribute(new Uint8Array(A.fb,g.j,g.n*4),4));b.setAttribute('aW',new T.BufferAttribute(new Uint8Array(A.fb,g.w,g.n*4),4,true));
    const iA=new T.InstancedBufferAttribute(new Float32Array(CAP*4),4),iP=new T.InstancedBufferAttribute(new Float32Array(CAP),1);b.setAttribute('iA',iA);b.setAttribute('iP',iP);
    const I=new T.InstancedMesh(b,mat,CAP);I.count=0;I.visible=false;I.frustumCulled=false;I.castShadow=l===0;I.receiveShadow=true;I.customDepthMaterial=dm;X.scene.add(I);return{I,iA,iP}}));
  const cr=[];let r=0;for(const c of J.clips){cr.push(r);r+=c.f}
  X.people={L,cell,sets,cr,CAP,at}}
function folkTex(){if(num.ft&&num.ftr===X.renderer)return num.ft;const t=new T.Texture(A.fi);t.flipY=false;t.encoding=T.sRGBEncoding;t.anisotropy=4;t.needsUpdate=true;num.ftr=X.renderer;return num.ft=t}
function fillPeople(cx,cy,R=175,near){ // near(p) = om personen ska ha full detalj; svarar med hur långt bort alla är utställda
  const F=X.people;if(!F)return;const J=A.fj,L=LV[lvl],M=_m(),Q=_q(),Y=V(0,1,0),P=V(),Sc=V(),hit=[];num.c=num.c||new T.Color();
  for(let i=Math.floor((cx-R)/40);i<=Math.floor((cx+R)/40);i++)for(let j=Math.floor((cy-R)/40);j<=Math.floor((cy+R)/40);j++)for(const p of F.cell.get(i+','+j)||[]){const d=Math.hypot(p.x-cx,p.y-cy);if(d<R)hit.push([d,p])}
  hit.sort((a,b)=>a[0]-b[0]);for(const s of F.sets)for(const l of s)l.I.count=0;
  for(let n=0;n<Math.min(L.pn,hit.length);n++){const[d,p]=hit[n],f=J.folk[p.k],o=F.sets[p.k][(near?near(p):d<L.pr2)?0:1],i=o.I.count;if(i>=F.CAP)continue;o.I.count++;
    M.compose(P.set(p.x,p.h,-p.y),Q.setFromAxisAngle(Y,p.hd),Sc.setScalar(p.s));o.I.setMatrixAt(i,M);const c=J.clips[p.clip],T0=f.cl[p.clip];o.iA.setXYZW(i,f.row+F.cr[p.clip],c.f,T0*(.92+p.ph*.16),p.clip===1?.72:0);o.iP.setX(i,p.ph);if(p.c)o.I.setColorAt(i,num.c.setRGB(...p.c))}
  for(const s of F.sets)for(const l of s){l.I.visible=l.I.count>0;l.I.instanceMatrix.needsUpdate=l.iA.needsUpdate=l.iP.needsUpdate=true;if(l.I.instanceColor)l.I.instanceColor.needsUpdate=true}
  return hit.length>L.pn?hit[L.pn][0]:R}

/* ---------- lyktornas sken och regn ---------- */
function buildGlow(){const d=X.d,p=X.kbh?X.kbh.lamps.flat():[];if(!X.kbh)for(let s=12;s<d.total-12;s+=32)for(const side of[-1,1]){const f=X.routeFrame(d,s+side*4);p.push(f.x-f.ty*4.7*side,f.h+5.05,-(f.y+f.tx*4.7*side))}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`varying float a;void main(){vec4 q=modelViewMatrix*vec4(position,1.0);gl_Position=projectionMatrix*q;float z=-q.z;gl_PointSize=clamp(1500.0/z,2.0,260.0);a=exp(-z*.0035)*smoothstep(2.0,9.0,z);
#include <logdepthbuf_vertex>
}`.replace('varying float a;','#include <common>\n#include <logdepthbuf_pars_vertex>\nvarying float a;'),fragmentShader:'#include <common>\n#include <logdepthbuf_pars_fragment>\nuniform float uNight;varying float a;void main(){\n#include <logdepthbuf_fragment>\nfloat r=length(gl_PointCoord-.5)*2.0;float k=pow(max(0.0,1.0-r),2.6)*.75;gl_FragColor=vec4(vec3(1.0,.74,.42)*k*a*uNight,1.0);}'});
  X.glow=new T.Points(g,m);X.glow.frustumCulled=false;X.scene.add(X.glow)}
function buildRain(){const n=1100,p=new Float32Array(n*6),e=new Float32Array(n*2);for(let i=0;i<n;i++){const a=[rnd()*30,rnd()*16,rnd()*30];p.set([...a,...a],i*6);e[i*2+1]=1}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('e',new T.BufferAttribute(e,1));
  const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:'attribute float e;uniform vec3 uCam;uniform float uT;varying float a;void main(){vec3 b=vec3(30.0,16.0,30.0);vec3 q=mod(position-vec3(uT*1.2,uT*(10.0+mod(position.x,3.0)),0.0)-uCam,b)-b*.5;q.y+=3.0;float d=length(q.xz);a=(1.0-e*.7)*smoothstep(15.0,9.0,d)*smoothstep(1.2,3.5,d);q+=vec3(.045,.42,0.0)*e;gl_Position=projectionMatrix*viewMatrix*vec4(uCam+q,1.0);}',fragmentShader:'uniform float uRain;varying float a;void main(){gl_FragColor=vec4(.82,.88,.94,a*uRain*.34);}'});
  X.rain=new T.LineSegments(g,m);X.rain.frustumCulled=false;X.rain.renderOrder=5;X.scene.add(X.rain)}

/* ---------- cyklister ---------- */
const riders=[],WR=.335; // hjulradie
// cykeln: allt som sitter fast i ramen, ett hjul och ett vevparti. Mått i meter, framåt = +z
function bikeGeo(paint,trim,lk,tt){const tape=lk?lk.tape:'#1f2226',seat=lk?lk.tape:'#17191c',rim=lk?lk.rims:'';
  const parts=[],add=(g,c,m)=>{if(m)g.applyMatrix4(m);const q=g.index?g.toNonIndexed():g,n=q.attributes.position.count,a=new Float32Array(n*3),C=lin(c);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);q.setAttribute('color',new T.BufferAttribute(a,3));parts.push(q)};
  const at=(x,y,z,rx=0,ry=0,rz=0,s)=>new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),s||V(1,1,1));
  const tube=(a,b,r0,r1,c,fl=1,n=8)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length(),g=new T.CylinderGeometry(r1,r0,L,n);g.scale(fl,1,1);const z=d.normalize(),x=V(1,0,0),y=z.clone(),w=x.clone().cross(y).normalize();add(g,c,new T.Matrix4().makeBasis(x.copy(y).cross(w),y,w).setPosition(A.add(B).multiplyScalar(.5)))};
  const curve=(pts,r,c,n=14)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,7),c);
  const crankGeo=()=>{if(!tt)add(new T.TorusGeometry(.093,.006,5,30),'#aeb3b7',at(.03,0,0,0,Math.PI/2));add(new T.CylinderGeometry(.02,.02,.10,10),'#17191c',at(0,0,0,0,0,Math.PI/2));for(let k=0;k<4;k++){const a=k*1.571+.78;tube([.03,0,0],[.03,Math.cos(a)*.09,Math.sin(a)*.09],.009,.006,'#17191c')}
      for(const s of[-1,1]){tube([s*.055,0,0],[s*.068,0,s*CR],.013,.010,'#2b2f33',.7);add(new T.BoxGeometry(.075,.014,.06),'#26292c',at(s*.115,0,s*CR))}
    return X.mergeGeos(parts)};
  if(tt){const q=ttBikeGeo(paint,trim,lk,{add,at,tube,curve,parts});return{frame:q.frame,wheel:q.disc,front:q.front,crank:crankGeo()}}
  const bb=[0,.275,0],st=[0,.80,-.145],hd=[0,.86,.40],h0=[0,.70,.425],rr=[0,WR,-.41],ff=[0,WR,.585],K='#17191c';
  tube(bb,st,.022,.017,paint,.8);tube(bb,h0,.031,.026,paint,.85);tube([0,.785,-.14],[0,.835,.395],.017,.019,paint,.8);tube(h0,hd,.026,.022,paint,.85);tube(st,[0,.925,-.17],.014,.014,K,.75);
  for(const s of[-1,1]){tube([s*.012,.275,-.03],[s*.055,WR,-.41],.012,.008,paint);tube([s*.012,.70,-.128],[s*.055,WR,-.41],.009,.007,trim);tube([s*.018,.69,.43],[s*.05,WR,.585],.014,.009,trim)}
  tube([0,.86,.40],[0,.90,.40],.018,.018,K);tube([0,.895,.40],[0,.905,.50],.017,.016,K); // styrstam
  // styre med bock och reglage
  curve([[-.20,.905,.50],[-.1,.908,.505],[0,.905,.50],[.1,.908,.505],[.20,.905,.50]],.013,K);
  for(const s of[-1,1]){curve([[s*.20,.905,.50],[s*.205,.905,.55],[s*.208,.87,.60],[s*.212,.80,.595],[s*.214,.775,.55],[s*.215,.772,.49]],.014,tape,16);
    if(X.hall)continue;tube([s*.205,.90,.565],[s*.205,.935,.635],.017,.015,K);tube([s*.205,.925,.635],[s*.21,.81,.655],.007,.005,'#8b9095')}
  // sadel, flaskor, dator
  const sd=new T.SphereGeometry(1,14,8);sd.scale(.068,.022,.075);add(sd,seat,at(0,.942,-.215));tube([0,.940,-.24],[0,.944,-.04],.045,.019,seat,1);
  if(!X.hall){tube([0,.40,.075],[0,.55,.185],.034,.034,trim);tube([0,.55,.185],[0,.572,.20],.018,.018,'#e9e9e6');tube([0,.42,-.03],[0,.58,-.062],.033,.033,'#e9e9e6')}
  add(new T.BoxGeometry(.05,.012,.075),'#0c0d0e',at(0,.925,.56,-.25));
  for(let k=0;k<(X.hall?1:4);k++)add(new T.CylinderGeometry((X.hall?.034:.052)-k*.008,.052-k*.008,.004,18),'#8d9296',at(.022+k*.007,WR,-.41,0,0,Math.PI/2));
  const cy=X.hall?.015:0;tube([.028,.375,.02],[.028,.387-cy,-.41],.0035,.0035,'#6c7175',1,4);tube([.028,.178,.02],[.028,.262+cy*2.6,-.405],.0035,.0035,'#6c7175',1,4);if(!X.hall)tube([.026,WR,-.41],[.03,.24,-.385],.012,.008,K);
  const frame=X.mergeGeos(parts.splice(0));
  const mtb=X.surf==='gravel'||X.surf==='trail';add(new T.TorusGeometry(WR-.013,mtb?.025:.0135,7,40),mtb?'#2f2418':'#141414',at(0,0,0,0,Math.PI/2));
  {const g=new T.CylinderGeometry(WR-.022,WR-.022,.022,40,1,true);add(g,rim||'#1c1f22',at(0,0,0,0,0,Math.PI/2));for(const s of[-1,1])add(new T.RingGeometry(WR-.075,WR-.02,40,1),rim||(trim==='#222222'||trim==='#000000'?'#24272b':'#202327'),at(s*.011,0,0,0,s*Math.PI/2))}
  if(X.hall)for(const s of[-1,1]){const g=new T.ConeGeometry(WR-.03,.016,40,1,true);add(g,rim||'#15171a',at(s*.019,0,0,0,0,-s*Math.PI/2));for(let k=0;k<3;k++)add(new T.RingGeometry(.15,.215,8,1,k*2.094,.8),k?'#8d9499':'#e4e7e8',at(s*.0225,0,0,0,s*Math.PI/2))}
  else for(let k=0;k<16;k++){const a=k/16*6.283,s=k%2?1:-1;tube([s*.022,0,0],[0,Math.cos(a)*(WR-.07),Math.sin(a)*(WR-.07)],.0016,.0016,'#a9adb0',1,3)}
  for(let k=0;k<3;k++){const a=k*2.094;add(new T.BoxGeometry(.0235,.03,.06),'#dfe2e4',at(0,Math.cos(a)*(WR-.048),Math.sin(a)*(WR-.048),a+Math.PI/2))} // dekaler så att hjulen syns snurra
  add(new T.CylinderGeometry(.018,.018,.06,10),'#33373b',at(0,0,0,0,0,Math.PI/2));const wheel=X.mergeGeos(parts.splice(0));
  return{frame,wheel,crank:crankGeo()}}
// tempocykeln: djupa profilrör, skivhjul bak, högt profilhjul fram och tempostyre. Armbågarna vilar på plattorna (se AERO)
function ttBikeGeo(paint,trim,lk,{add,at,tube,curve,parts}){const tape=lk?lk.tape:'#1f2226',seat=lk?lk.tape:'#17191c',rim=lk?lk.rims:'#15171a',K='#17191c',half=Math.PI/2;
  const bb=[0,.275,0],top=[0,.775,-.10],hd=[0,.80,.41],h0=[0,.655,.435];
  tube(bb,[0,.50,-.075],.060,.052,paint,.36,14);tube([0,.50,-.075],top,.052,.042,paint,.38,14);tube([0,.76,-.097],[0,.945,-.135],.040,.034,K,.36,12); // sadelrör och sadelstolpe
  tube([0,.285,.02],[0,.69,.405],.058,.050,paint,.40,14);tube([0,.765,-.10],[0,.775,.40],.036,.040,paint,.46,12);tube(h0,hd,.056,.050,paint,.46,14);
  tube([0,.375,.055],[0,.505,.175],.040,.038,trim,.62,12); // aeroflaska i ramen
  for(const s of[-1,1]){tube([s*.014,.275,-.02],[s*.055,WR,-.41],.022,.013,paint,.45);tube([s*.012,.56,-.085],[s*.055,WR,-.41],.021,.012,trim,.42);tube([s*.030,.665,.44],[s*.052,WR,.585],.030,.017,trim,.40,10)}
  add(new T.SphereGeometry(.036,12,8),trim,at(0,.665,.44,0,0,0,V(1.25,.75,1.25)));
  // styrstam och basstyre med handtag
  tube([0,.80,.405],[0,.835,.41],.030,.028,K,.7,12);tube([0,.838,.38],[0,.845,.49],.030,.026,K,.8,12);tube([-.19,.845,.49],[.19,.845,.49],.030,.030,K,1,12);parts[parts.length-1].translate(0,-.845,0).scale(1,.42,1).translate(0,.845,0);
  for(const s of[-1,1]){curve([[s*.185,.845,.485],[s*.205,.845,.52],[s*.208,.850,.58],[s*.208,.868,.64]],.0145,tape,12);tube([s*.208,.862,.635],[s*.208,.815,.665],.007,.005,'#8b9095')}
  // stolpar, armbågsplattor, förlängare med uppåtböjd ände och växelknappar
  for(const s of[-1,1]){const[ex,ey,ez]=AERO.pad;tube([s*.045,.845,.48],[s*.052,ey-.03,.48],.014,.014,K);
    add(new T.BoxGeometry(.10,.012,.115),K,at(s*ex,ey-.004,ez+.02,-.10));add(new T.BoxGeometry(.012,.036,.105),K,at(s*(ex+.05),ey+.012,ez+.02,-.10));
    curve([[s*(ex-.012),ey-.022,ez-.02],[s*.060,ey-.018,ez+.11],[s*.046,ey+.004,ez+.20],[s*AERO.hand[0],AERO.hand[1]-.03,AERO.hand[2]],[s*AERO.hand[0],AERO.hand[1]+.055,AERO.hand[2]+.035]],.0125,tape,18)}
  add(new T.BoxGeometry(.052,.012,.08),'#0c0d0e',at(0,AERO.pad[1]+.022,.62,-.2));tube([-.065,AERO.pad[1]-.004,.62],[.065,AERO.pad[1]-.004,.62],.008,.008,K);
  const sd=new T.SphereGeometry(1,14,8);sd.scale(.066,.024,.085);add(sd,seat,at(0,.955,-.165));tube([0,.952,-.19],[0,.958,.02],.046,.024,seat,1);
  for(let k=0;k<4;k++)add(new T.CylinderGeometry(.050-k*.008,.050-k*.008,.004,18),'#8d9296',at(.026+k*.006,WR,-.41,0,0,half));
  tube([.028,.385,.02],[.028,.385,-.41],.0035,.0035,'#6c7175',1,4);tube([.028,.165,.02],[.028,.262,-.405],.0035,.0035,'#6c7175',1,4);tube([.026,WR,-.41],[.03,.24,-.385],.012,.008,K);
  const frame=X.mergeGeos(parts.splice(0)),hub=()=>add(new T.CylinderGeometry(.018,.018,.06,10),'#33373b',at(0,0,0,0,0,half)),tyre=()=>add(new T.TorusGeometry(WR-.013,.0135,7,48),'#141414',at(0,0,0,0,half));
  tyre();add(new T.CylinderGeometry(WR-.022,WR-.022,.024,48,1,true),rim,at(0,0,0,0,0,half)); // skivhjulet
  for(const s of[-1,1]){add(new T.ConeGeometry(WR-.021,.014,48,1,true),rim,at(s*.019,0,0,0,0,-s*half));for(let k=0;k<3;k++)add(new T.RingGeometry(.17,.235,10,1,k*2.094,.85),k?'#8d9499':'#e4e7e8',at(s*.0215,0,0,0,s*half))}
  hub();const disc=X.mergeGeos(parts.splice(0));
  tyre();const deep=WR-.118;add(new T.CylinderGeometry(WR-.022,WR-.022,.024,48,1,true),rim,at(0,0,0,0,0,half));add(new T.CylinderGeometry(deep,deep,.012,40,1,true),rim,at(0,0,0,0,0,half)); // högprofil fram
  for(const s of[-1,1]){const g=new T.CylinderGeometry(deep,WR-.021,.006,48,1,true);add(g,rim,at(s*.009,0,0,0,0,-s*half));for(let k=0;k<3;k++)add(new T.RingGeometry(.235,.292,8,1,k*2.094,.62),k?'#8d9499':'#e4e7e8',at(s*.0135,0,0,0,s*half))}
  for(let k=0;k<12;k++){const a=k/12*6.283,s=k%2?1:-1;tube([s*.022,0,0],[0,Math.cos(a)*(deep+.01),Math.sin(a)*(deep+.01)],.0022,.0022,'#3b4044',1,3)}
  hub();const front=X.mergeGeos(parts.splice(0));
  add(new T.RingGeometry(.028,.112,36,1),'#24282b',at(.031,0,0,0,half));add(new T.TorusGeometry(.110,.005,5,36),'#aeb3b7',at(.03,0,0,0,half)); // stor, tät klinga
  return{frame,disc,front}}
const AERO={pad:[.150,.882,.485],hand:[.036,.985,.815]}; // armbågarnas och händernas plats i tempoställning
const CR=.17,SC=1.045; // vevlängd och kroppens skala
function helmetGeo(c1,c2){ // aerohjälm med luftspringor och glasögon, i huvudets koordinater
  const g=new T.SphereGeometry(1,56,24,0,Math.PI*2,0,Math.PI*.56),p=g.attributes.position,col=new Float32Array(p.count*3),a=lin(c1),b=lin(c2),k=lin('#0d0e10');
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),back=Math.max(0,-z),vent=y>.25&&y<.93&&Math.abs(z)<.82&&Math.abs(Math.sin(x*9.4))<.42&&Math.abs(x)<.78;
    const r=vent?.93:1;p.setXYZ(i,x*.098*r,y*.112*r-(back*.022),(z*.132-back*.024)*r);const C=vent?k:Math.abs(x)<.2||y<.12?b:a;col.set([C.r,C.g,C.b],i*3)}
  g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(col,3));g.translate(0,.108,.022);
  const s=new T.CylinderGeometry(.080,.076,.042,16,1,true,-1.15,2.3),n=s.attributes.position.count,c=new Float32Array(n*3);for(let i=0;i<n;i++)c.set([.012,.016,.022],i*3);s.setAttribute('color',new T.BufferAttribute(c,3));s.scale(1,1,1.15);s.translate(0,.083,.034);
  return X.mergeGeos([g.toNonIndexed(),s.toNonIndexed()])}
function ttHelmetGeo(c1,c2){ // tempohjälm: slät, lång svans ner mot ryggen och stort visir
  const g=new T.SphereGeometry(1,48,28,0,Math.PI*2,0,Math.PI*.60),p=g.attributes.position,col=new Float32Array(p.count*3),a=lin(c1),b=lin(c2),k=lin('#0a0c10');
  for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),t=Math.max(0,-z);
    p.setXYZ(i,x*.102*(1-.50*t*t),y*.114*(1-.34*t*t)-t*t*.050,z*(z<0?.132+.105*t:.138));
    const vis=z>.50&&y<.50&&y>-.35,C=vis?k:Math.abs(x)<.16&&y>0||t>.80?b:a;col.set([C.r,C.g,C.b],i*3)}
  g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(col,3));g.translate(0,.108,.022);return g.toNonIndexed()}
function bodyGeo(){if(num.body)return num.body;const R=A.fj.rider,J=R.J,K=A.fj.keep;
  const v=n=>V(...J[n]),arm=new Set(K.map((n,i)=>/UpperArm|Forearm|Hand/.test(n)?i:-1)),leg=new Set(K.map((n,i)=>/Thigh|Calf|Foot/.test(n)?i:-1)),along=(p,a,b)=>{const d=b.clone().sub(a);return p.clone().sub(a).dot(d)/d.lengthSq()};
  num.body=R.lods.map(g=>{const{b}=geoOf(A.fb,g,A.fj.scale),j=new Uint8Array(A.fb,g.j,g.n*4),w=new Uint8Array(A.fb,g.w,g.n*4),po=b.attributes.position,part=new Float32Array(g.n*2);
    b.setAttribute('skinIndex',new T.BufferAttribute(new Uint16Array(j),4));b.setAttribute('skinWeight',new T.BufferAttribute(w,4,true));
    for(let i=0;i<g.n;i++){const p=V().fromBufferAttribute(po,i),s=p.x>0?'L':'R';let a=0,l=0;for(let q=0;q<4;q++){if(arm.has(j[i*4+q]))a+=w[i*4+q]/255;if(leg.has(j[i*4+q]))l+=w[i*4+q]/255}
      if(a>.3){const t=along(p,v(s+' UpperArm'),v(s+' Forearm'));part[i*2]=Math.max(.01,t<1?t*clamp((a-.3)/.55,0,1):1+Math.max(0,along(p,v(s+' Forearm'),v(s+' Hand'))))}
      if(l>.3){const t=along(p,v(s+' Thigh'),v(s+' Calf'));part[i*2+1]=Math.max(.01,t<1?t:1+Math.max(0,along(p,v(s+' Calf'),v(s+' Foot'))))}}
    for(let i=0;i<g.n;i++){const y=po.getY(i),h=J.Head[1],x=po.getX(i),z=po.getZ(i);if(y<h+.085)continue;const k=1-.16*clamp((y-h-.085)/.03,0,1);po.setXYZ(i,x*k,h+.085+(y-h-.085)*.86,.02+(z-.02)*k)}
    b.setAttribute('aP',new T.BufferAttribute(part,2));b.boundingSphere=new T.Sphere(V(0,1,0),1.6);return b});return num.body}
function kitMat(c1,c2,polka,lk,tt){ // tröja, byxor, strumpor och skor ritas efter var på kroppen punkten sitter
  const lera=X.surf==='gravel'||X.surf==='trail'; // stänk på benen och upp längs ryggen
  const m=new T.MeshLambertMaterial({map:folkTex()}),a=lin(c1),b=lin(c2),dark=!lk&&b.r+b.g+b.b<.12,n=lk?11:1+(riders.length*37+10)%98,no=X.canvasTex(64,64,c=>{c.fillStyle='#f4f4f0';c.fillRect(0,0,64,64);c.fillStyle='#111';c.font='700 46px "Barlow Condensed",Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(n,32,35)});
  const vec=c=>{const q=lin(c);return V(q.r,q.g,q.b)},skin=V(1,.93,.88);if(lk){const s=vec(lk.skin),o=vec('#d9a07a');skin.multiply(s).divide(o)}
  const kit={pt:{value:lk&&!polka?['band','plain','half','hoops','sash'].indexOf(lk.pat):0},kS:{value:lk?vec(lk.shorts):V(.016,.017,.02)},kO:{value:lk?vec(lk.socks):V(.90,.90,.90)},kE:{value:lk?vec(lk.shoes):V(.86,.87,.88)},kH:{value:skin},sl:{value:tt?1.94:.62}}; // sl = ärmens längd, tempodräkten har långa ärmar
  m.userData.nr=no;m.customProgramCacheKey=()=>'dress'+lera;
  m.onBeforeCompile=sh=>{Object.assign(sh.uniforms,kit,{c1:{value:a},c2:{value:dark?a.clone().multiplyScalar(.22):b},pk:{value:polka?1:0},nr:{value:no}});
    sh.vertexShader='attribute vec2 aP;varying vec2 vP;varying vec3 vR,vRn;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvP=aP;vR=position;vRn=normal;');
    sh.fragmentShader='uniform sampler2D nr;uniform vec3 c1,c2;uniform vec3 kS,kO,kE,kH;uniform float pk,pt,sl;varying vec2 vP;varying vec3 vR,vRn;\n'+sh.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     {vec3 jc=c1;float ax=abs(vR.x);bool arm=vP.x>.005,leg=vP.y>.005;
      if(pk>.5){vec2 g=vec2(atan(vR.x,vR.z)*.17+(arm?vR.y:0.0),vR.y)/.075;g.x+=step(1.0,mod(g.y,2.0))*.5;jc=mix(vec3(.70,.02,.035),vec3(.93),smoothstep(.27,.31,length(fract(g)-.5)));}
      else if(pt>3.5){if(!arm)jc=mix(jc,c2,smoothstep(.004,.0,abs(vR.x*.8+vR.y-1.22)-.05));}
      else if(pt>2.5)jc=mix(jc,c2,step(.5,fract(arm?vP.x*2.6:vR.y/.10)));
      else if(pt>1.5)jc=mix(jc,c2,step(0.0,vR.x));
      else if(pt<.5){jc=mix(jc,c2,smoothstep(.004,.0,abs(vR.y-1.235+ax*.22)-.022));jc=mix(jc,vec3(.92),smoothstep(.002,.0,abs(vR.y-1.202+ax*.22)-.006));if(arm)jc=mix(jc,c2,smoothstep(.40,.42,vP.x));if(ax>.135&&!arm&&vR.y<1.3)jc=mix(jc,c1*.45,.8);}
      if(vRn.z>.2&&ax<.004&&!arm)jc*=.35; // dragkedja
      if(vRn.z<-.2&&!arm){if(abs(vR.y-1.09)<.003&&ax<.13)jc*=.5;if(ax<.055&&vR.y>.965&&vR.y<1.065)jc=texture2D(nr,vec2(.5-vR.x/.11,(vR.y-.965)/.10)).rgb;} // fickor och nummerlapp
      float cloth=1.0;vec3 sh2=kS;
      if(leg){if(vP.y<.66)diffuseColor.rgb=vP.y>.60?c1*.8:sh2;else if(vP.y>1.885||vR.y<.115)diffuseColor.rgb=vR.y<.022?vec3(.03):kE;else if(vP.y>1.50)diffuseColor.rgb=vP.y<1.56?c1:kO;else cloth=0.0;}
      else if(arm){if(vP.x<sl)diffuseColor.rgb=jc;else if(vP.x>1.93)diffuseColor.rgb=vP.x>2.25?diffuseColor.rgb*.95:c1*.35+.01;else cloth=0.0;}
      else if(vR.y<1.0)diffuseColor.rgb=mix(sh2,jc,smoothstep(.955,.965,vR.y));
      else if(vR.y<1.485+max(0.0,-vRn.z)*.03)diffuseColor.rgb=jc;else cloth=0.0;
      if(cloth>.5){float f=sin(vR.y*92.0+sin(vR.x*41.0)*2.2+vR.z*30.0)*sin(vR.x*63.0+vR.y*21.0);diffuseColor.rgb*=1.0+f*.045;}else diffuseColor.rgb*=kH;
      ${lera?'vec3 mq=vR*95.0;float ms=0.0;for(int k=0;k<2;k++){vec3 mi=floor(mq),mf=fract(mq)-.5;vec3 mr=fract(sin(vec3(dot(mi,vec3(127.1,311.7,74.7)),dot(mi,vec3(269.5,183.3,246.1)),dot(mi,vec3(113.5,271.9,124.6))))*43758.5453);float mk=leg?.10+.62*smoothstep(1.0,1.9,vP.y):vRn.z<0.0&&!arm?.05+.40*exp(-ax*ax*160.0):.05;ms=max(ms,step(1.0-mk,mr.x)*smoothstep(.12+.3*mr.y,.02+.2*mr.y,length(mf-(mr-.5)*.4)));mq*=2.3;}diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.085,.052,.028),max(ms*.9,leg?.45*smoothstep(1.4,2.0,vP.y):0.0));':''}}`)};
  return m}
// ryggens lutning i tempoställning, från bäckenet och upp: grund, ur sadeln (st), armbågarna på plattorna (dr)
const TL=[[.50,-.14,.32],[.74,-.18,.44],[.92,-.20,.44],[1.02,-.22,.40]];
const X1=()=>num.v||(num.v={a:V(),b:V(),c:V(),d:V(),e:V(),m:new T.Matrix4(),q:new T.Quaternion(),q2:new T.Quaternion()});
// vridning som tar viloriktningen (d,p) till målriktningen; p är åt vilket håll leden pekar
function basis(d,p,out){const t=X1(),y=t.a.copy(d).normalize(),z=t.b.copy(p).addScaledVector(y,-p.dot(y)).normalize(),x=t.c.copy(y).cross(z);return out.setFromRotationMatrix(t.m.makeBasis(x,y,z))}
// en cyklist till sidan Min cyklist, med egen ritare och utan att störa världen
function sample(ctx,lk){const x=X,ft=num.ft,fr=num.ftr,n=riders.length;X=ctx;num.ft=ctx.ft;num.ftr=ctx.ft?ctx.renderer:null;
  try{const R=rider(lk.jersey,lk.detail,null,false,lk);ctx.ft=num.ft;return R}finally{riders.length=n;X=x;num.ft=ft;num.ftr=fr}}
// lk = egna val från look.js (bara du själv), annars bestäms allt av lagets två färger. tt = tempocykel, tempohjälm och tempoställning
function rider(c1,c2,nm,polka,lk,tt){
  const hx=c=>'#'+new T.Color(c).getHexString(),h1=hx(c1),h2=hx(c2),dk=new T.Color(c2);const g=new T.Group(),bodyG=new T.Group();g.add(bodyG);
  const J=A.fj.rider.J,K=A.fj.keep,rest={};for(const k in J)rest[k]=V(...J[k]);
  const paint=lk?lk.frame:dk.r+dk.g+dk.b<.45?h1:h2,trim=lk?lk.trim:dk.r+dk.g+dk.b<.45?'#1b1d20':h1;const B=bikeGeo(paint,trim,lk,tt),bm=num.bm||(num.bm=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x4a4f55,shininess:55}));
  const mk=(geo,m,cs=true)=>{const o=new T.Mesh(geo,m);o.castShadow=cs;o.receiveShadow=true;o.userData.noenv=1;bodyG.add(o);return o};
  mk(B.frame,bm);const w1=mk(B.wheel,bm),w2=mk(B.front||B.wheel,bm),cr=mk(B.crank,bm);w1.position.set(0,WR,-.41);w2.position.set(0,WR,.585);cr.position.set(0,.275,0);
  // skelettet är platt: varje ben får sin plats och vridning direkt av pose()
  const bones=K.map(()=>new T.Bone()),bi=Object.fromEntries(K.map((k,i)=>[k,bones[i]])),sk=new T.Skeleton(bones,K.map(k=>new T.Matrix4().makeTranslation(-rest[k].x,-rest[k].y,-rest[k].z))),kit=kitMat(c1,c2,polka,lk,tt);
  const root=new T.Group();bodyG.add(root);bones.forEach(b=>{b.scale.setScalar(SC);root.add(b)});
  const lod=bodyGeo().map(geo=>{const m=new T.SkinnedMesh(geo,kit);m.bind(sk,new T.Matrix4());m.frustumCulled=false;m.castShadow=m.receiveShadow=true;bodyG.add(m);return m});lod[1].visible=false;
  const hm=new T.Mesh((tt?ttHelmetGeo:helmetGeo)(lk?lk.helmet:h1,lk?(lk.helmet==='#1d2023'?'#6f7a80':'#1b1d20'):paint===h1?'#1b1d20':h2),bm);hm.castShadow=true;hm.userData.noenv=1;hm.position.copy(rest.Head).negate().add(V(0,1.592,.012));bi.Head.add(hm);
  let label=null;if(nm){label=new T.Sprite(new T.SpriteMaterial({map:X.labelTex(nm,'rgba(0,0,0,.55)','#ffffff',256,48,30),depthWrite:false,transparent:true}));label.scale.set(1.6,.3,1);label.position.y=2.05;g.add(label)}
  // viloriktningar
  const dq=(a,b,p)=>basis(rest[b].clone().sub(rest[a]),p,new T.Quaternion()).invert(),RQ={},Z=V(0,0,1);
  for(const s of['L','R']){const sg=s==='L'?1:-1;RQ[s]={th:dq(s+' Thigh',s+' Calf',Z),ca:dq(s+' Calf',s+' Foot',Z),ft:dq(s+' Foot',s+' Toe0',V(0,1,0)),ua:dq(s+' UpperArm',s+' Forearm',V(0,0,-1)),fa:dq(s+' Forearm',s+' Hand',V(0,0,-1)),ha:dq(s+' Hand',s+' Finger2',V(sg*.7,.7,0))}}
  const len=(a,b)=>rest[a].distanceTo(rest[b])*SC,l1=len('L Thigh','L Calf'),l2=len('L Calf','L Foot'),a1=len('L UpperArm','L Forearm'),a2=len('L Forearm','L Hand');
  const xq=new T.Quaternion(),ax=V(1,0,0),off=(o,a,b,q)=>o.copy(rest[b]).sub(rest[a]).multiplyScalar(SC).applyQuaternion(q);
  const p0=V(),p1=V(),tgtv=V(),pole=V(),dir=V(),mid=V(),tmp=V(),el=V();
  // två leder: från start till mål med böjen åt pole
  const limb=(A0,to,b1,b2,L1,L2,po,r1,r2,s)=>{dir.copy(to).sub(A0);const D=Math.min(dir.length(),(L1+L2)*.998);dir.normalize();const x=(L1*L1+D*D-L2*L2)/(2*D),h=Math.sqrt(Math.max(0,L1*L1-x*x));tmp.copy(po).addScaledVector(dir,-po.dot(dir)).normalize();
    mid.copy(A0).addScaledVector(dir,x).addScaledVector(tmp,h);el.copy(A0).addScaledVector(dir,D);b1.position.copy(A0);basis(p0.copy(mid).sub(A0),po,b1.quaternion).multiply(r1);b2.position.copy(mid);basis(p0.copy(el).sub(mid),po,b2.quaternion).multiply(r2);return el};
  const H=V(),R={g,bodyG,crank:V(0,.275,0),phase:Math.random()*6,label,st:0,dr:0,gfx:1,_w:0,tt:!!tt};
  R.pose=(ang,st=0,dr=0)=>{
    const bob=Math.sin(ang*2)*.004*(1+2*st),rock=Math.sin(ang)*(.010+.030*st);tt?H.set(rock,1.012+.10*st+bob,-.125+.14*st):H.set(rock,1.005+.10*st+bob,-.185+.20*st);
    // ryggen rundas gradvis från bäckenet till nacken
    const lean=tt?TL.map(([u,v,w])=>u+v*st+w*dr):[.42-.10*st+.12*dr,.62-.12*st+.18*dr,.80-.14*st+.22*dr,.90-.16*st+.24*dr];let par='Pelvis';const pos=bi.Pelvis.position.copy(H);bi.Pelvis.quaternion.setFromAxisAngle(ax,lean[0]);bi.Pelvis.rotateZ(rock*1.5);
    ['Spine','Spine1','Spine2'].forEach((n,i)=>{off(p1,par,n,bi[par].quaternion);bi[n].position.copy(bi[par].position).add(p1);bi[n].quaternion.setFromAxisAngle(ax,lean[i+1]);bi[n].rotateZ(-rock*.8*(i+1)*.5);par=n});
    off(p1,'Spine2','Neck',bi.Spine2.quaternion);bi.Neck.position.copy(bi.Spine2.position).add(p1);bi.Neck.quaternion.setFromAxisAngle(ax,.52+(tt?.62:.12)*dr-.12*st);off(p1,'Neck','Head',bi.Neck.quaternion);bi.Head.position.copy(bi.Neck.position).add(p1);bi.Head.quaternion.setFromAxisAngle(ax,.16+(tt?.16:.06)*dr);bi.Head.rotateZ(rock*.6);if(R.turn){bi.Neck.rotateY(R.turn*.35);bi.Head.rotateY(R.turn)}
    for(const s of['L','R']){const sg=s==='L'?1:-1,q=RQ[s];
      // arm: händerna på reglagen, eller nere i bocken i hög fart
      off(p1,'Spine2',s+' Clavicle',bi.Spine2.quaternion);const cl=bi[s+' Clavicle'];cl.position.copy(bi.Spine2.position).add(p1);cl.quaternion.copy(bi.Spine2.quaternion);cl.rotateY(-sg*(tt?.22+.26*dr:.22));
      off(p1,s+' Clavicle',s+' UpperArm',cl.quaternion);const sh=p1.add(cl.position).clone();
      tgtv.set(sg*(.205+.006*dr),lerp(.965,.835,dr),lerp(.545,.515,dr));pole.set(sg*(.55+.2*dr),-.75,-.45);
      if(tt){tgtv.set(sg*lerp(.208,AERO.hand[0]+.012,dr),lerp(.905,AERO.hand[1]+.005,dr),lerp(.585,AERO.hand[2]-.06,dr));pole.set(sg*lerp(.55,.10,dr),-.75,lerp(-.45,-.02,dr))}
      if(R.reach>.01&&sg===R.rs){p0.set(sg*.5,1.02,.30);tgtv.lerp(p0,R.reach)} // parlopp: handen ut mot partnern i växlingen
      const hp=limb(sh,tgtv,bi[s+' UpperArm'],bi[s+' Forearm'],a1,a2,pole,q.ua,q.fa,sg);const ha=bi[s+' Hand'];ha.position.copy(hp);basis(tt?p0.set(-sg*.04,lerp(-.30,.42,dr),1):p0.set(-sg*.06,lerp(-.22,-.62,dr),1),pole.set(sg,.25,0),ha.quaternion).multiply(q.ha);
      // ben: foten sitter fast i pedalen och hälen sjunker i nedtrampet
      const a=ang+(sg>0?0:Math.PI),sn=Math.sin(a),cs=Math.cos(a),pit=.24-.20*sn+.10*cs;off(p1,'Pelvis',s+' Thigh',bi.Pelvis.quaternion);const hip=p1.add(H).clone();
      // pedalens läge: vevarmen för sg ligger längs +z*sg när a = 0
      const py=.275-sn*CR,pz=cs*CR,c0=Math.cos(pit),s0=Math.sin(pit),fy=.108,fz=-.125;tgtv.set(sg*.115,py+fy*c0-fz*s0,pz+fz*c0+fy*s0);
      const an=limb(hip,tgtv,bi[s+' Thigh'],bi[s+' Calf'],l1,l2,pole.set(sg*.10,.15,1),q.th,q.ca,sg),ft=bi[s+' Foot'];ft.position.copy(an);
      const ty=rest[s+' Toe0'].y-rest[s+' Foot'].y,tz=.138;basis(p0.set(0,ty*c0-tz*s0,tz*c0+ty*s0),pole.set(0,c0,s0),ft.quaternion).multiply(q.ft)}
    cr.rotation.x=ang};
  R.roll=m=>{R._w=(R._w+m/WR)%(Math.PI*2);w1.rotation.x=w2.rotation.x=R._w};
  R.lod=d=>{const f=d>(lvl?16:26);lod[0].visible=!f;lod[1].visible=f};
  R.ghost=()=>{const m=new T.MeshLambertMaterial({color:lin(0x9be7ff),transparent:true,opacity:.42,depthWrite:false});g.traverse(o=>{if(o.isMesh){o.material=m;o.castShadow=false}})};
  R.pose(0);riders.push(R);return R}

/* ---------- varje bildruta ---------- */
function sunAt(x,y,z){ // skuggkartan flyttas i hela rutor så att kanterna inte kryper
  const L=LV[lvl],s=X.sun,d=U.uSunD.value,tx=2*L.sr/L.sh,r=num.r||(num.r=V()),u=num.u||(num.u=V()),p=num.p||(num.p=V());
  r.set(0,1,0).cross(d).normalize();u.copy(d).cross(r);p.set(x,y,z);const a=p.dot(r),b=p.dot(u);p.addScaledVector(r,Math.round(a/tx)*tx-a).addScaledVector(u,Math.round(b/tx)*tx-b);s.target.position.copy(p);s.position.copy(p).addScaledVector(d,430)}
// Tre kubkartor: två visas och tonas mjukt över medan den tredje ritas klar, en sida i taget från samma punkt.
// Visas en halvklar karta hoppar speglingen i alla fönster, och det syns som flimmer på husen.
const SIDES=[0,1,2,4,5]; // golvet (sida 3) behövs aldrig
function cubeStep(cam,all){
  const C=X.cube,r=X.renderer,E=LV[lvl].env,N=SIDES.length*E;
  if(!all&&C.k>=N){C.rts.push(C.rts.shift());C.k=0;C.solo=false} // den färdiga kartan börjar tonas in, den äldsta blir ny arbetsyta
  const[old,now,work]=C.rts;U.uMix.value=all?1:C.k/N;
  if(all||C.k%E===0){
    if(all||!C.k)C.cc.position.set(cam.x,Math.max(cam.y,2.5),cam.z);C.cc.updateMatrixWorld();
    const rt=r.getRenderTarget(),tm=r.toneMapping,au=r.shadowMap.autoUpdate,fc=X.scene.fog.color.clone();U.uEnv.value=U.uEnv0.value=num.noEnv;U.uLin.value=1;U.uCam.value.copy(C.cc.position);X.sky.position.copy(C.cc.position);X.scene.fog.color.setRGB(...cur.hor.map(v=>v**2.2));r.toneMapping=T.NoToneMapping;if(!all)r.shadowMap.autoUpdate=false;
    for(const f of all?SIDES:[SIDES[C.k/E]]){r.setRenderTarget(all?now:work,f);r.render(X.scene,C.cc.children[f]);r.shadowMap.autoUpdate=false}
    r.setRenderTarget(rt);r.toneMapping=tm;r.shadowMap.autoUpdate=au;X.scene.fog.color.copy(fc);U.uLin.value=0;U.uCam.value.copy(cam)}
  if(all){C.k=0;C.solo=true}else C.k++;
  U.uEnv.value=now.texture;U.uEnv0.value=(C.solo?now:old).texture}
function frame(camera,me,rdt,paused){
  if(!active)return;measure(rdt,paused);U.uT.value=performance.now()/1000%3600;const c=camera.position;U.uCam.value.copy(c);
  if(cur&&tgt){let ch=false;const k=1-Math.exp(-rdt*1.6);for(const q of KEYS){const d=tgt[q]-cur[q];if(Math.abs(d)>1e-5){cur[q]+=d*k;ch=true}}for(const q of[...COLS,'d'])for(let i=0;i<3;i++)cur[q][i]+=(tgt[q][i]-cur[q][i])*k;if(ch||X.cube.full)applyLight()}
  if(!X.fillAt||Math.hypot(X.fillAt[0]-c.x,X.fillAt[1]+c.z)>6){X.fillAt=[c.x,-c.z];fillTrees(c.x,-c.z);fillPeople(c.x,-c.z);if(X.kbh)X.kbh.fill(c.x,-c.z,lvl);if(X.nat){NAT.fill(c.x,-c.z,lvl);for(const m of X.far||[])m.visible=Math.hypot(m.position.x-c.x,m.position.z-c.z)<[3600,2400,1500][lvl]}
    for(const m of X.det||[]){const b=m.geometry.boundingSphere,e=Math.hypot(b.center.x-c.x,b.center.z-c.z)-b.radius;m.visible=e<LV[lvl].dt;m.castShadow=e<60}}
  if(X.kbh)X.kbh.tick(rdt,c.x,-c.z,lvl);
  for(const r of riders)r.lod(c.distanceTo(r.g.position));
  cubeStep(c,X.cube.full);X.cube.full=false;X.sky.position.copy(c)}
return{city:lk=>{const n=riders.length,R=rider(lk.jersey,lk.detail,null,false,lk);riders.length=n;return R},hall,hallFrame,loadFolk,crowd,fillPeople,bikeGeo,lin,U,LV,get A(){return A},LIGHT,wants,load,off,begin,ready,rider,sample,hook,LEAF,water,glass,road,trees,tree,footprint,sunAt,frame,setLight,get active(){return active},get light(){return name},get level(){return lvl},setLevel,get X(){return X}}})();
