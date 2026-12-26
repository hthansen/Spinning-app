/* Velodromens hall i den nya grafiken: lackat trägolv som speglar taklamporna, läktare med riktiga människor, limträtak, depåer och bildskärmar.
   velodrome.js anropar HALL.build när ny grafik är på, annars byggs den gamla hallen där. Cyklister, människor och kvalitetsnivåer kommer från gfx.js.
   s = meter längs banan, u = meter utåt i doseringen, o = meter utåt från sargen. */
const HALL=(()=>{
let T,X,P,V,G,U,LAP,HALF,IN,OUT,FL,FONT;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mod=(a,n)=>((a%n)+n)%n;
let seed=9;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),lin=c=>new T.Color(c).convertSRGBToLinear();
const LY=13.2,RY=15.5; // lampornas och takfotens höjd
const LX=72,LZ=48;     // ljuskartan täcker ±LX och ±LZ meter

/* ---------- yta och ljus ----------
   Speglingen räknas ut i skuggaren: strålen följs upp till lampornas höjd och slås upp i en bild av taket, så att ljusstråken rör sig rätt när man cyklar */
const REFL=`uniform vec3 uCam;uniform sampler2D uNoise,uLamp,uRef;uniform vec3 uRes;varying vec3 vWp;
 vec3 hallRefl(vec3 n,float rough,out float fr){vec3 vd=normalize(vWp-uCam);fr=.035+.965*pow(1.0-max(dot(-vd,n),0.0),5.0);vec3 rd=reflect(vd,n);vec3 c=vec3(0.0);
  for(int k=0;k<4;k++){float y=max(rd.y*(.70+.22*float(k)),.012),t=(${LY.toFixed(1)}-vWp.y)/y;vec2 h=vWp.xz+rd.xz*t; // lacken drar ut ljuset till strimmor mot kameran
   c+=textureLod(uLamp,vec2(h.x/${(LX*2).toFixed(1)}+.5,.5-h.y/${(LZ*2).toFixed(1)}),clamp(log2(1.0+t*rough*8.0),0.0,5.0)).rgb*.25;}
  c=min(c*4.0,vec3(1.5))*smoothstep(.012,.10,rd.y)*1.15;return c+mix(vec3(.050,.043,.040),vec3(.020,.017,.015),smoothstep(.05,.5,rd.y));}
 // cyklister och reklam som speglas: ritade för sig i mirror(), här suddas de ut i höjdled som i lack
 // spegelbilden är redan färdigtonad (se mirror), räkna tillbaka till ljus innan den blandas in
 vec3 unTone(vec3 c){c=min(pow(c,vec3(2.2)),vec3(.92));return (.59*c-.03+sqrt(max(-1.0127*c*c+1.3702*c+.0009,0.0)))/(2.0*(2.51-2.43*c))/max(toneMappingExposure,.1);}
 vec4 mirr(float j,float far){if(uRes.z<.5)return vec4(0.0);vec2 q=gl_FragCoord.xy/uRes.xy;float w=min(.012,.05/max(far,3.0));vec4 c=vec4(0.0);q.x+=j*w*.35;
  for(int k=-2;k<=2;k++){float g=k==0?.30:abs(float(k))<1.5?.22:.13;c+=texture2D(uRef,q+vec2(0.0,float(k)*w))*g;}return c;}
`;
const WPOS=v=>'varying vec3 vWp;varying vec2 vTu;\n'+v.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.0)).xyz;vTu=uv;');
function shaded(m,key,body,after,pre=''){m.customProgramCacheKey=()=>'hall-'+key;m.onBeforeCompile=sh=>{sh.uniforms.uCam=U.uCam;sh.uniforms.uNoise=U.uNoise;sh.uniforms.uLamp={value:V.lamp};sh.uniforms.uRef=V.ref;sh.uniforms.uRes=V.res;sh.vertexShader=WPOS(sh.vertexShader);
    sh.fragmentShader=REFL+'varying vec2 vTu;\n'+pre+sh.fragmentShader.replace('#include <map_fragment>',body).replace('#include <output_fragment>','#include <output_fragment>\n'+after)};return m}
// Träbanan: 4 cm breda ribbor av gran, varje bräda med egen ton och ådring. Allt räknas i meter så att inget mönster upprepas
const wood=()=>shaded(new T.MeshLambertMaterial(),'tra',`float u=vTu.x,s=vTu.y;
  float wu=max(fwidth(u),.0002),st=floor(u/.04),fu=fract(u/.04);float r0=fract(sin(st*91.17)*4375.5);float bl=s/(3.6+r0*2.2)+r0*17.0,bd=floor(bl);
  float h1=fract(sin(st*12.9898+bd*78.233)*43758.5453),h2=fract(h1*57.31+.13);float nr=1.0-smoothstep(.008,.034,wu);
  vec3 wd=mix(vec3(.52,.275,.105),vec3(.70,.430,.195),mix(.5,h1,.25+.75*nr));wd=mix(wd,vec3(.56,.255,.085),step(.86,h2)*.55*nr);
  float g=texture2D(uNoise,vec2(u*5.5+h1*7.0,s*.16+h2*3.0)).r-.5,g2=texture2D(uNoise,vec2(u*17.0+h2*5.0,s*.42+h1)).r-.5;wd*=1.0+(g*.34+g2*.26)*nr;
  float big=texture2D(uNoise,vec2(u*.10,s*.012)).r;wd*=.90+.20*big;
  float seam=smoothstep(.0,.07+wu*12.0,min(fu,1.0-fu));wd*=mix(1.0,.60+.40*seam,1.0-smoothstep(.008,.028,wu));
  float ws=max(fwidth(s),.0003),fe=fract(bl)*(3.6+r0*2.2);wd*=1.0-.55*(1.0-smoothstep(.002,.004+ws,fe))*(1.0-smoothstep(.006,.05,ws));
  float gum=exp(-pow((u-.42)/.42,2.0))*.13+exp(-pow((u-1.15)/.6,2.0))*.05;wd*=1.0-gum*(.6+.8*texture2D(uNoise,vec2(u*1.3,s*.03)).g); // däckspår
  // mätlinjen, sprinterlinjen och stayerlinjen, 5 cm breda
  #define LINE(a) (smoothstep(a-wu*.7,a+wu*.7,u)-smoothstep(a+.05-wu*.7,a+.05+wu*.7,u))
  wd=mix(wd,vec3(.012),LINE(0.0));wd=mix(wd,vec3(.60,.012,.022),LINE(.70));wd=mix(wd,vec3(.010,.075,.42),LINE(2.45));
  wd*=(1.0-.42*smoothstep(5.7,6.8,u))*(1.0-.22*smoothstep(.35,-.2,u))*(.90+.12*smoothstep(3.4,1.3,abs(u-2.6))); // mörkare intill sargen
  diffuseColor.rgb=wd;`,
 `{vec3 wn=inverseTransformDirection(normal,viewMatrix);float st2=floor(vTu.x/.04),j=fract(sin(st2*37.7)*917.3)-.5;float far=length(vWp-uCam);
   vec3 n=normalize(wn+vec3(j*.005,0.0,-j*.004)*(1.0-smoothstep(8.0,40.0,far))+vec3(texture2D(uNoise,vWp.xz*.35).r-.5,0.0,texture2D(uNoise,vWp.zx*.35).r-.5)*.0028);
   float fr;vec3 e=hallRefl(n,.030,fr);gl_FragColor.rgb=mix(gl_FragColor.rgb,e,min(.7,fr*1.5))+e*.035;
   vec4 rf=mirr(j,far);gl_FragColor.rgb=mix(gl_FragColor.rgb,unTone(rf.rgb/max(rf.a,.02)),rf.a*clamp(fr*2.6+.13,0.0,.66));}`);
// blankt golv innanför banan
const floorM=(c,key,k=1,extra='')=>shaded(new T.MeshLambertMaterial({color:lin(c)}),'golv'+key,`${extra}{float a=texture2D(uNoise,vWp.xz*.05).r,b=texture2D(uNoise,vWp.xz*.6).r;diffuseColor.rgb*=.86+.20*a+.08*b;}`,
 `{float fr;vec3 e=hallRefl(normalize(vec3((texture2D(uNoise,vWp.xz*.25).r-.5)*.006,1.0,(texture2D(uNoise,vWp.zx*.25).r-.5)*.006)),.030,fr);gl_FragColor.rgb=mix(gl_FragColor.rgb,e,min(.7,fr*${k.toFixed(2)}))+e*.022;}`);

/* ---------- geometrihjälp ---------- */
const paint=(g,c)=>{if(!(c instanceof T.Color))c=lin(c);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++)a.set([c.r,c.g,c.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g};
const mat4=(x,y,z,ry=0,sx=1,sy=1,sz=1)=>new T.Matrix4().compose(vec(x,y,z),new T.Quaternion().setFromAxisAngle(vec(0,1,0),ry),vec(sx,sy,sz));
function rod(a,b,r,c,n=5){const d=b.clone().sub(a),L=d.length(),g=new T.CylinderGeometry(r,r,L,n,1,true);g.applyMatrix4(new T.Matrix4().compose(a.clone().add(b).multiplyScalar(.5),new T.Quaternion().setFromUnitVectors(vec(0,1,0),d.normalize()),vec(1,1,1)));return paint(g,c)}
const mesh=(g,m,o={})=>{const q=new T.Mesh(g,m);Object.assign(q,o);X.scene.add(q);return q};
const tex=(w,h,f,o={})=>{const t=X.canvasTex(w,h,f);Object.assign(t,{anisotropy:8,...o});V.tex.push(t);return t};
const vcol=o=>new T.MeshLambertMaterial({vertexColors:true,...o});
// flera ytor längs banan i samma nät. Varje yta har egna hörn så att kanterna blir skarpa
function faces(list,m,{s0=0,s1=LAP,step=2.5}={}){const n=Math.max(1,Math.round((s1-s0)/step)),v=[],c=[],t=[],idx=[];
  for(const[f,g,col]of list){const q=lin(col),o=v.length/3;for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n,a=f(s),b=g(s);v.push(a.x,a.y,a.z,b.x,b.y,b.z);c.push(q.r,q.g,q.b,q.r,q.g,q.b);t.push(0,s,1,s);if(i<n){const k=o+i*2;idx.push(k,k+1,k+2,k+1,k+3,k+2)}}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.setIndex(idx);g.computeVertexNormals();return mesh(g,m)}

/* ---------- hela hallen ---------- */
function build(ctx,d,full,p){
  T=window.THREE;X=ctx;P=p;G=GFX;U=G.U;({LAP,HALF,IN,OUT,FLOOR:FL,FONT}=p);seed=9;const{pt,at,ribbon}=P;
  const scene=new T.Scene();X.scene=scene;scene.background=lin('#0c0e10');scene.fog=new T.FogExp2(lin('#191715'),.0036);
  X.camera=new T.PerspectiveCamera(60,1,.2,900);
  V={flash:0,tex:[],t:0,seats:[],ref:{value:null},res:{value:vec(1,1,0)}};P.setV(V);
  const sun=new T.DirectionalLight(0xfff4e6,1.06);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0006;sun.shadow.normalBias=.03;sun.shadow.radius=3.2;const sc=sun.shadow.camera;sc.left=sc.bottom=-13;sc.right=sc.top=13;sc.near=1;sc.far=60;scene.add(sun);scene.add(sun.target);X.sun=sun;
  scene.add(new T.HemisphereLight(0xfff3e2,0x8a6238,.56));
  X.W={velo:true,d,city:null,timed:[],puddles:[],rh:new Float32Array(d.x.length),sky:new T.Object3D()};
  G.hall({scene,renderer:X.renderer,camera:X.camera,S:X.S,canvasTex:X.canvasTex,mergeGeos:X.mergeGeos,labelTex:X.labelTex,resize:X.resize,sun,
    hall:{folk:folkShader,free(){for(const t of V.tex)t.dispose();if(V.atlas)V.atlas.dispose();if(V.rt)V.rt.dispose()},level(l){V.lvl=l;const n=l?1024:2048;if(sun.shadow.mapSize.x!==n){sun.shadow.mapSize.set(n,n);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}if(V.halo)V.halo.visible=l<2;if(V.beams)V.beams.visible=l<2;V.fillAt=null}}});
  lamps();
  /* banan */
  const us=[IN,0,.45,.9,1.6,2.4,3.3,4.2,5.1,5.9,OUT];
  ribbon(us.map(u=>s=>pt(s,u)),wood(),{uv:(s,k)=>[us[k],s]}).receiveShadow=true;
  const off={polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2};
  const strip=(s0,s1,u0,u1,c,o=0)=>{const q=[0,1,2,3,4,5].map(i=>u0+(u1-u0)*i/5);ribbon(q.map(u=>s=>pt(s,u,.010+o)),shaded(new T.MeshLambertMaterial({color:lin(c),...off}),'streck','','{vec3 wn=inverseTransformDirection(normal,viewMatrix);float fr;vec3 e=hallRefl(wn,.02,fr);gl_FragColor.rgb=mix(gl_FragColor.rgb,e,min(.7,fr));}'),{s0,s1,step:.5}).receiveShadow=true};
  strip(-.36,.36,IN,OUT,'#f4f1ea');strip(-.03,.03,IN,OUT,'#0c0c0c',.004);strip(HALF-.04,HALF+.04,IN,OUT,'#c8202c');strip(49.96,50.04,IN,OUT,'#f4f1ea');
  // målad text i kurvorna, som på riktiga banor
  const word=(t,s,u,h,w,c)=>{const m=tex(1024,Math.round(1024*h/w),(g,W,H)=>{g.clearRect(0,0,W,H);g.fillStyle=c;g.font=`700 ${H*.98}px ${FONT}`;g.textAlign='center';g.textBaseline='middle';const k=Math.min(1,W*.98/g.measureText(t).width);g.setTransform(k,0,0,1,W/2,H*.54);g.fillText(t,0,0)});
    const q=[0,1,2,3,4].map(i=>u+h*i/4);ribbon(q.map(v=>s=>pt(s,v,.010)),new T.MeshLambertMaterial({map:m,transparent:true,opacity:.86,...off}),{s0:s-w/2,s1:s+w/2,step:.6,uv:(x,k)=>[1-(x-(s-w/2))/w,k/4]}).receiveShadow=true};
  word('VELODROMEN',HALF-FINs()-0+4,3.35,2.1,19,'#c4162a');word('VELODROMEN',LAP-FINs()+4,3.35,2.1,19,'#1c55b8');word('250 M',14,3.3,1.7,7,'#17324a');word('HEJA HEJA',HALF+16,3.3,1.7,10,'#17324a');
  // côte d'azur med skumklossar i kurvorna
  ribbon([-1.15,-.7,IN].map(u=>s=>pt(s,u)),floorM('#2f8fce','azur')).receiveShadow=true;
  {const g=new T.BoxGeometry(.16,.085,.55);paint(g,'#f3f3ef');const n=[];for(let s=0;s<LAP;s+=2.4)if(Math.abs(at(s).k)>.03)n.push(s);const I=new T.InstancedMesh(g,vcol(),n.length);n.forEach((s,i)=>{const q=pt(s,-.42),f=at(s);I.setMatrixAt(i,mat4(q.x,q.y+.05,q.z,Math.atan2(f.tx,-f.ty)))});I.receiveShadow=true;scene.add(I)}
  inner();stands(full);roof();boards();
  // mjuka skuggor där hjulen möter banan: taklamporna ger ingen skarp skugga
  {const t=tex(64,128,(g,w,h)=>{g.clearRect(0,0,w,h);const q=g.createRadialGradient(0,0,0,0,0,1);q.addColorStop(0,'rgba(0,0,0,.62)');q.addColorStop(.35,'rgba(0,0,0,.36)');q.addColorStop(1,'rgba(0,0,0,0)');g.setTransform(w/2,0,0,h/2,w/2,h/2);g.fillStyle=q;g.fillRect(-1,-1,2,2)});
    const g=new T.PlaneGeometry(1.15,2.35);V.blob=new T.InstancedMesh(g,new T.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,fog:false,...off}),20);V.blob.frustumCulled=false;V.blob.count=0;V.blob.renderOrder=1;scene.add(V.blob)}
  V.sun=(s,u)=>{const a=pt(s+3,u);sun.position.set(a.x-4,a.y+24,a.z+3);sun.target.position.copy(a);mirror()};
  scene.traverse(o=>{if(o.isLight)o.layers.enable(2)});
  V.frame=frame;G.setLevel(G.level);P.draw()}
const FINs=()=>28-18; // mitten av kurvorna ligger 45 m efter raksträckans mitt

/* ---------- lampor ---------- */
function lamps(){const L=[],{pt,at}=P;
  for(const[u,n]of[[1.2,48],[6.4,52]])for(let i=0;i<n;i++){const s=(i+.5)/n*LAP,q=pt(s,u),f=at(s);L.push([q.x,q.z,Math.atan2(f.tx,-f.ty),4.5,.30])}
  for(let a=0;a<9;a++)for(let b=0;b<3;b++)L.push([(a-4)*7.4,(b-1)*8.2,Math.PI/2,3.3,.42]);
  V.lampL=L;
  const cv=document.createElement('canvas');cv.width=1536;cv.height=1024;const g=cv.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,1536,1024);g.fillStyle='#fff';
  for(const[x,z,r,l,w]of L){g.setTransform(1536/LX/2,0,0,1024/LZ/2,768,512);g.translate(x,z);g.rotate(-r);g.fillRect(-w/2-.05,-l/2,w+.1,l)}
  V.lamp=new T.CanvasTexture(cv);V.lamp.anisotropy=8;V.tex.push(V.lamp);
  const I=new T.InstancedMesh(new T.BoxGeometry(1,.10,1),new T.MeshBasicMaterial({color:0xffffff,fog:false}),L.length),K=new T.InstancedMesh(new T.BoxGeometry(1,.16,1),new T.MeshLambertMaterial({color:lin('#24282b')}),L.length),pos=[];
  L.forEach(([x,z,r,l,w],i)=>{I.setMatrixAt(i,mat4(x,LY,z,r,w,1,l));K.setMatrixAt(i,mat4(x,LY+.13,z,r,w+.14,1,l+.14));pos.push(x,LY-.1,z)});X.scene.add(I,K);
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  V.halo=new T.Points(q,new T.PointsMaterial({size:5.2,map:tex(64,64,c=>{const r=c.createRadialGradient(32,32,1,32,32,32);r.addColorStop(0,'rgba(255,240,215,.55)');r.addColorStop(.3,'rgba(255,232,200,.16)');r.addColorStop(1,'rgba(255,230,195,0)');c.fillStyle=r;c.fillRect(0,0,64,64)}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.55}));V.halo.renderOrder=4;X.scene.add(V.halo);
  // svaga ljuskäglor ner mot banan
  {const g=[],N=14;for(let i=0;i<N;i++){const s=(i+.5)/N*LAP,q=pt(s,3.6),h=LY-q.y,c=new T.CylinderGeometry(.5,3.1,h,20,1,true);c.translate(q.x,q.y+h/2,q.z);g.push(c)}
    const pos=[],nor=[],h=[],id=[];for(const c of g){const o=pos.length/3;pos.push(...c.attributes.position.array);nor.push(...c.attributes.normal.array);for(let i=0;i<c.attributes.uv.count;i++)h.push(c.attributes.uv.getY(i));for(const i of c.index.array)id.push(i+o)}
    const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setAttribute('normal',new T.Float32BufferAttribute(nor,3));b.setAttribute('h',new T.Float32BufferAttribute(h,1));b.setIndex(id);
    V.beams=mesh(b,new T.ShaderMaterial({uniforms:{uCam:U.uCam},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
attribute float h;varying float vH;varying vec3 vN,vP;void main(){vH=h;vN=normal;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
#include <logdepthbuf_vertex>
}`,fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
uniform vec3 uCam;varying float vH;varying vec3 vN,vP;void main(){
#include <logdepthbuf_fragment>
 vec3 d=vP-uCam;float l=length(d);float e=abs(dot(normalize(vN.xz),normalize(d.xz)));float a=e*e*e*vH*vH*.055*smoothstep(4.0,14.0,l);gl_FragColor=vec4(vec3(1.0,.93,.80)*a,1.0);}`}),{renderOrder:3})}}

/* ---------- innerplan: golv, depåer, funktionärer ---------- */
function inner(){const{pt,at,ribbon}=P,S=X.scene,ring=(o,s)=>{const p=pt(s,-1.15),f=at(s);p.x-=f.ty*o;p.z-=f.tx*o;p.y=FL;return p},parts=[],L=V.people=[];
  ribbon([5,2.5,0].map(o=>s=>ring(o,s)),floorM('#27536f','ring',.55,`{float o=(1.0-vTu.x)*5.0,s=vTu.y,wo=max(fwidth(o),.002),ws=max(fwidth(s),.002);
    float mat=mod(floor(s/2.0)+floor(o/1.25),2.0);diffuseColor.rgb*=.965+.07*mat*(1.0-smoothstep(.1,.6,ws)); // mattor i rutor
    float sm=1.0-smoothstep(.0,.012+wo,abs(fract(o/1.25+.5)-.5)*1.25);sm=max(sm,1.0-smoothstep(.0,.012+ws,abs(fract(s/2.0+.5)-.5)*2.0));diffuseColor.rgb*=1.0-.22*sm*(1.0-smoothstep(.02,.12,max(wo,ws)));
    float ln=smoothstep(.05+wo,.05,abs(o-.32));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.80,.82),ln*.85); // vit linje och hastighetsstreck mot banan
    float dg=fract((s+o*1.2)/3.2),wd=fwidth(s+o*1.2)/3.2+.001;float bar=smoothstep(.0,wd,dg)*smoothstep(.30+wd,.30,dg)*smoothstep(3.9-wo,3.9+wo,o)*smoothstep(4.75+wo,4.75-wo,o);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.13,.025),bar*.9);}`)).receiveShadow=true;
  // stor text på golvet, läses av den som cyklar
  {const txt=(t,s0)=>{const w=9.5,h=2.2,m=tex(1024,238,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#f4f7f8';c.font=`700 ${H*1.02}px ${FONT}`;c.textAlign='center';c.textBaseline='middle';const k=Math.min(1,W*.98/c.measureText(t).width);c.setTransform(k,0,0,1,W/2,H*.55);c.fillText(t,0,0)});
      ribbon([3.35,2.8,2.0,1.15].map(o=>s=>{const p=ring(o,s);p.y+=.012;return p}),new T.MeshLambertMaterial({map:m,transparent:true,opacity:.80,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),{s0,s1:s0+w,step:.6,uv:(s,k)=>[1-(s-s0)/w,[0,.25,.61,1][k]]}).receiveShadow=true};
    ['SPINNING','VELODROMEN','HEJA HEJA','FULL FART','SPINNING','42 GRADER'].forEach((t,i)=>txt(t,i*LAP/6+17))}
  ribbon([s=>vec(at(s).x*.55,FL,0),s=>ring(5,s)],floorM('#20282e','mitt',.8)).receiveShadow=true;
  ribbon([5.06,4.98].map(o=>s=>{const p=ring(o,s);p.y+=.012;return p}),new T.MeshLambertMaterial({color:lin('#eef1f2'),polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
  const wt=tex(1024,170,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.9)';c.font=`700 150px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('V E L O D R O M',w/2,h/2+8)});
  for(const z of[9.6,-11.2]){const m=mesh(new T.PlaneGeometry(24,4),new T.MeshLambertMaterial({map:wt,transparent:true,opacity:.8,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));m.rotation.x=-Math.PI/2;if(z<0)m.rotation.z=Math.PI;m.position.set(0,FL+.015,z)}
  const box=(w,h,d,c,x,y,z,ry=0)=>{const g=new T.BoxGeometry(w,h,d);g.applyMatrix4(mat4(x,FL+y,z,ry));parts.push(paint(g,c))};
  const person=(x,z,hd,clip)=>L.push({x,y:-z,h:FL,hd,clip,k:who(),s:.96+rnd()*.08,ph:rnd(),c:tint()});
  // depåer i två rader rygg mot rygg: staket med lagfärg, stolar, verktygsvagn, cyklar i ställ
  const PC=['#d81f2c','#1d4fd8','#1f9a55','#f2c200','#0a96cc','#7a2fb8','#ff6a2b','#dfe5e8'],bikes=[];
  for(let r=0;r<2;r++)for(let i=0;i<6;i++){const x=(i-2.5)*6.2,q=r?-1:1,z=q*2.2,c=PC[(i+r*3)%8];
    box(5.6,.92,.05,c,x,.50,z);box(5.6,.05,.07,'#e6eaec',x,.98,z);box(.05,.92,3.6,'#c9d1d5',x-2.95,.50,z+q*1.8);box(.05,.05,3.6,'#eef1f2',x-2.95,.98,z+q*1.8);
    for(let k=0;k<4;k++){const cx=x-1.9+k*.62;box(.44,.05,.42,'#20262a',cx,.44,z+q*.55);box(.44,.44,.04,'#20262a',cx,.70,z+q*.34);box(.03,.44,.03,'#8f999e',cx-.18,.22,z+q*.72);box(.03,.44,.03,'#8f999e',cx+.18,.22,z+q*.72)}
    box(.70,.78,.42,'#c4242c',x+1.2,.47,z+q*.5);box(.72,.04,.44,'#1b1f22',x+1.2,.88,z+q*.5);for(let k=0;k<3;k++)box(.62,.015,.01,'#e9ecee',x+1.2,.30+k*.22,z+q*.715);
    box(.55,.30,.38,'#2b7fc2',x+2.2,.15,z+q*.6);box(.5,.24,.34,'#eceff0',x+2.25,.42,z+q*.6);
    bikes.push([x+.2+rnd()*.5,z+q*2.0,Math.PI/2+(rnd()-.5)*.3,c],[x+1.6,z+q*2.7,Math.PI/2+(rnd()-.5)*.3,c]);
    for(let k=0;k<2+Math.floor(rnd()*2);k++)person(x-2+rnd()*3.8,z+q*(1.3+rnd()*2.6),rnd()*6.28,[0,0,0,4][Math.floor(rnd()*4)])}
  // cyklarna: samma modell som ryttarnas, två färger
  for(const[c1,c2,n]of[['#e9ecee','#d81f2c',0],['#1b1e22','#1d4fd8',1]]){const B=G.bikeGeo(c1,c2),w=[-.41,.585].map(z=>B.wheel.clone().applyMatrix4(mat4(0,.335,z))),cr=B.crank.clone().applyMatrix4(mat4(0,.275,0)),g=X.mergeGeos([B.frame,...w,cr]),l=bikes.filter((_,i)=>i%2===n),I=new T.InstancedMesh(g,new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x4a4f55,shininess:55}),l.length);l.forEach(([x,z,r],i)=>I.setMatrixAt(i,mat4(x,FL,z,r)));S.add(I);
    for(const[x,z,r]of l){box(.05,.5,.05,'#7d878c',x-Math.sin(r)*.41,.25,z-Math.cos(r)*.41,r);box(.42,.04,.30,'#7d878c',x-Math.sin(r)*.41,.02,z-Math.cos(r)*.41,r)}}
  // prispallen, funktionärernas bord vid målet och kameror
  box(2.0,.62,1.5,'#f4f4ef',-23.5,.31,0);box(2.0,.42,1.5,'#d9dee1',-23.5,.21,1.8);box(2.0,.28,1.5,'#d9dee1',-23.5,.14,-1.8);
  const inw=(s,o)=>{const p=ring(o,s),f=at(s);return[p.x,p.z,Math.atan2(f.ty,f.tx),Math.atan2(f.tx,-f.ty)]};
  for(const ds of[-3.6,-1.2,5.2]){const[x,z,hd,al]=inw(ds,5.6);box(.75,.05,2.0,'#f1f3f4',x,.76,z,al);box(.05,.70,1.95,'#12395f',x+Math.sin(hd)*.34,.38,z+Math.cos(hd)*.34,al);box(.05,.26,.42,'#15181a',x,.93,z,al);const[a,b]=inw(ds,6.5);person(a,b,hd,0);const[a2,b2]=inw(ds+.8,6.55);person(a2,b2,hd,[0,4][ds>0?1:0])}
  for(let s=0;s<LAP;s+=5.5+rnd()*9){if(s<14||s>LAP-9)continue;const[x,z,hd]=inw(s,5.5+rnd()*1.4);const n=1+Math.floor(rnd()*2.4);for(let k=0;k<n;k++){const[a,b,h]=inw(s+k*.8,5.5+rnd()*1.5);person(a,b,h+(rnd()-.5)*.5,[4,3,2,0,0][Math.floor(rnd()*5)])}
    if(rnd()<.3){box(.26,.24,.46,'#15181a',x,1.42,z,hd);box(.10,.10,.2,'#0b0c0d',x+Math.sin(hd)*.3,1.42,z+Math.cos(hd)*.3,hd);const top=vec(x,FL+1.3,z);for(let k=0;k<3;k++){const a=k*2.094+hd;parts.push(rod(top,vec(x+Math.sin(a)*.42,FL,z+Math.cos(a)*.42),.016,'#24282b'))}}}
  const m=mesh(X.mergeGeos(parts),vcol());m.castShadow=m.receiveShadow=true}
const last=[];function who(){const n=G.A.fj.folk.length;let k;do k=Math.floor(rnd()*n);while(last.includes(k));last.push(k);if(last.length>6)last.shift();return k}
function tint(){const h=rnd(),s=rnd()<.35?.1:+.42*rnd(),l=.45+rnd()*.75,c=new T.Color().setHSL(h,s,.5);return[c.r*2*l,c.g*2*l,c.b*2*l]}

/* ---------- läktare ---------- */
const ROWS=11,Y0=.55;
let st;
function stands(full){const{pt,at,ribbon}=P,S=X.scene,topY=Y0+ROWS*.46,back=1.5+ROWS*.85;
  const up=(s,y,o=0)=>{const p=pt(s,OUT),f=at(s);p.x+=f.ty*o;p.z+=f.tx*o;p.y+=y;return p},lv=s=>4.55-pt(s,OUT).y;
  st=(s,o,y)=>up(s,y+Math.max(0,lv(s))*clamp((o-.2)/2.5,0,1)*.75,o);
  // sargen: tryckt reklam, vit överkant, glas och räcke
  const ads=tex(4096,128,(c,w,h)=>{const A=[['BANCYKEL','#b3122a','#fff'],['HEJA HEJA','#f2c200','#111'],['250 METER','#12395f','#fff'],['FULL FART','#0c6a3f','#fff'],['SPINNING','#ff6a2b','#140a05'],['42 GRADER','#eceae2','#12395f']];
    A.forEach(([t,b,f],i)=>{const q=w/A.length;c.fillStyle=b;c.fillRect(i*q,0,q+1,h);c.fillStyle=f;c.font=`700 100px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,i*q+q/2,h/2+7);c.fillRect(i*q+22,h/2-3,40,6);c.fillRect(i*q+q-62,h/2-3,40,6)});const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'rgba(255,255,255,.10)');g.addColorStop(.25,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.30)');c.fillStyle=g;c.fillRect(0,0,w,h)},{wrapS:T.RepeatWrapping});
  ribbon([s=>up(s,0,.03),s=>up(s,1.0,.03)],new T.MeshLambertMaterial({map:ads,emissive:0xffffff,emissiveMap:ads,emissiveIntensity:.22}),{uv:(s,k)=>[-s/LAP*5,k]});
  {const dn=s=>{const p=pt(s,OUT),n=pt(s,OUT,1).sub(p),d=vec(0,1,0).addScaledVector(n,-2*n.y);return p.add(d)},m=ribbon([s=>pt(s,OUT),dn],new T.MeshBasicMaterial({map:ads,color:0x9a9a9a,side:T.DoubleSide}),{uv:(s,k)=>[-s/LAP*5,k]});m.layers.set(2)}
  faces([[s=>up(s,1.0,.0),s=>up(s,1.06,.0),'#dfe3e4'],[s=>up(s,1.06,.0),s=>up(s,1.06,.16),'#f1f3f4'],[s=>up(s,1.06,.16),s=>up(s,0,.16),'#3b4247']],vcol({side:T.DoubleSide}),{step:1});
  ribbon([s=>up(s,1.06,.08),s=>up(s,1.62,.08)],new T.MeshPhongMaterial({color:lin('#9fc0cc'),transparent:true,opacity:.11,depthWrite:false,side:T.DoubleSide,specular:0xffffff,shininess:90}),{step:1.25});
  {const N=100,g=X.mergeGeos([rod(vec(0,0,0),vec(0,.60,0),.018,'#cfd6d9')]),I=new T.InstancedMesh(g,vcol(),N);for(let i=0;i<N;i++){const p=up(i/N*LAP,1.05,.08);I.setMatrixAt(i,mat4(p.x,p.y,p.z))}S.add(I);
    faces([[s=>up(s,1.62,.05),s=>up(s,1.655,.08),'#e5eaec'],[s=>up(s,1.655,.08),s=>up(s,1.62,.11),'#aab3b7']],vcol({side:T.DoubleSide}),{step:1.25})}
  // betongtrappor med ljusare framkant
  const F=[[s=>st(s,.16,.0),s=>st(s,.2,Y0),'#262b2e'],[s=>st(s,.2,Y0),s=>st(s,1.5,Y0),'#4c5154']];
  for(let i=0;i<ROWS;i++){const o=1.5+i*.85,y=Y0+i*.46;F.push([s=>st(s,o,y),s=>st(s,o,y+.42),'#2c3134'],[s=>st(s,o,y+.42),s=>st(s,o,y+.46),'#6a7175'],[s=>st(s,o,y+.46),s=>st(s,o+.85,y+.46),'#4a4f52'])}
  {const y0=st(0,1.5,Y0).y;V.ly={value:y0};F.forEach((f,i)=>{if(i>1){const k=1-.55*clamp((Math.floor((i-2)/3))/ROWS*1.15,0,1);f[2]='#'+new T.Color(f[2]).multiplyScalar(k).getHexString()}})}
  faces(F,vcol({side:T.DoubleSide,color:0xc8c8c8}),{step:2.5});
  // fronten på första raden: tyg med text, upplyst
  const fr=tex(1024,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#1c5f94');g.addColorStop(1,'#0d2c49');c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#ff6a2b';c.fillRect(0,0,w,5);c.fillStyle='#e9f1f5';c.font=`700 44px ${FONT}`;c.textAlign='center';c.textBaseline='middle';['VELODROMEN','HEJA HEJA','250 METER'].forEach((t,i)=>c.fillText(t,(i+.5)*w/3,h/2+5))},{wrapS:T.RepeatWrapping});
  ribbon([s=>st(s,1.485,Y0),s=>st(s,1.485,Y0+.455)],new T.MeshLambertMaterial({map:fr,emissive:0xffffff,emissiveMap:fr,emissiveIntensity:.30,side:T.DoubleSide}),{step:1.25,uv:(s,k)=>[-s/LAP*28,k]});
  // trappgångar: var 20:e meter, med ljuslist i varje steg
  const AI=12,aisle=s=>{const q=mod(s,LAP/AI);return Math.min(q,LAP/AI-q)<.72};
  {const g=[],e=[];for(let k=0;k<AI;k++){const s=k*LAP/AI,f=at(s),r=Math.atan2(f.tx,-f.ty);for(let i=0;i<ROWS;i++){const o=1.5+i*.85,y=Y0+i*.46,p=st(s,o-.21,y);const b=new T.BoxGeometry(.42,.23,1.15);b.applyMatrix4(mat4(p.x,p.y+.115,p.z,r));g.push(paint(b,'#7c8386'));const q=st(s,o-.425,y),l=new T.BoxGeometry(.012,.03,1.0);l.applyMatrix4(mat4(q.x,q.y+.2,q.z,r));e.push(paint(l,'#ffd9a0'))}}
    mesh(X.mergeGeos(g),vcol({color:0xb0b0b0}));mesh(X.mergeGeos(e),new T.MeshBasicMaterial({vertexColors:true}))}
  // bakvägg med träribbor, upplyst nedifrån, och bildband runt hela hallen
  const slat=tex(256,256,(c,w,h)=>{c.fillStyle='#120e0b';c.fillRect(0,0,w,h);for(let i=0;i<16;i++){const v=.75+rnd()*.35;c.fillStyle=`rgb(${118*v|0},${80*v|0},${48*v|0})`;c.fillRect(i*16+2,0,11,h);c.fillStyle='rgba(255,220,170,.20)';c.fillRect(i*16+2,0,1.5,h)}const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(6,5,5,.88)');c.fillStyle=g;c.fillRect(0,0,w,h)},{wrapS:T.RepeatWrapping});
  const wy=(s,y)=>{const p=st(s,back,0);p.y=y;return p},W0=st(0,back,topY).y;
  ribbon([s=>st(s,back,topY),s=>wy(s,W0+2.5)],new T.MeshLambertMaterial({color:lin('#22272a')}),{step:2.5});
  ribbon([s=>wy(s,W0+3.5),s=>wy(s,RY+.4)],new T.MeshLambertMaterial({map:slat,emissive:0xffffff,emissiveMap:slat,emissiveIntensity:.30}),{step:2.5,uv:(s,k)=>[-s/3.2,k]});
  V.ledC=tex(2048,64,()=>{},{wrapS:T.RepeatWrapping});V.ledM=new T.MeshBasicMaterial({map:V.ledC});
  ribbon([s=>{const p=st(s,back-.06,0);p.y=W0+2.5;return p},s=>{const p=st(s,back-.06,0);p.y=W0+3.45;return p}],V.ledM,{step:1.25,uv:(s,k)=>[-s/LAP*8,k]});
  // publik
  const hd=s=>{const f=at(s);return Math.atan2(-f.ty,-f.tx)},L=V.people,empty=[];
  for(let r=0;r<ROWS;r++)for(let s=.3;s<LAP-.2;s+=.60){if(aisle(s))continue;const here=full?.84:.06+(Math.sin(s*.13+r)>.93?.4:0);
    if(rnd()<here){const p=st(s+(rnd()-.5)*.16,1.5+r*.85+.42+rnd()*.1,Y0+(r+1)*.46);L.push({x:p.x,y:-p.z,h:p.y,hd:hd(s)+(rnd()-.5)*.6,clip:full?[3,3,3,4,4,4,0,2][Math.floor(rnd()*8)]:[0,0,0,4][Math.floor(rnd()*4)],k:who(),s:.94+rnd()*.1,ph:rnd(),c:tint(),st:1});if(rnd()<.04)V.seats.push(p.clone().add(vec(0,1.5,0)))}
    else empty.push([s,r])}
  // vakter, fotografer och ledare i gången
  for(let s=3;s<LAP;s+=(full?3.2:11)+rnd()*4){const p=st(s,.75+rnd()*.35,Y0);L.push({x:p.x,y:-p.z,h:p.y,hd:hd(s)+(rnd()-.5)*.9,clip:[0,0,4,3][Math.floor(rnd()*4)],k:who(),s:.96+rnd()*.08,ph:rnd(),c:tint()})}
  V.flagP=[];if(full)for(let i=0;i<110;i++){const s=rnd()*LAP,r=Math.floor(rnd()*ROWS);if(!aisle(s))V.flagP.push([st(s,1.5+r*.85+.32,Y0+(r+1)*.46+1.75),hd(s)+(rnd()-.5)*.8])}
  {const a=paint(new T.BoxGeometry(.42,.05,.40),'#ffffff'),b=new T.BoxGeometry(.42,.38,.05);b.translate(0,.22,-.20);const g=X.mergeGeos([a,paint(b,'#ffffff')]),I=new T.InstancedMesh(g,new T.MeshLambertMaterial({color:0xb8b8b8}),empty.length),c1=lin('#1c5f94'),c2=lin('#d9551c'),C=[c1,c1,c1,c2];empty.forEach(([s,r],i)=>{const p=st(s,1.5+r*.85+.62,Y0+(r+1)*.46+.40);I.setMatrixAt(i,mat4(p.x,p.y,p.z,hd(s)));I.setColorAt(i,C[Math.floor(mod(s,LAP/AI)/(LAP/AI)*8+r*.5)%4])});S.add(I)}
  G.crowd(L);farCrowd(L);
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(18),3));V.fl=new T.Points(fg,new T.PointsMaterial({color:0xffffff,size:.9,map:V.halo.material.map,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));V.fl.frustumCulled=false;V.fl.visible=false;S.add(V.fl)}

/* ---------- publiken långt bort ----------
   Varje person fotograferas från fem håll och i sju ögonblick när hallen byggs. Bilderna vänds mot kameran, och de närmaste byts mot riktiga modeller */
// läktarna ligger i halvmörker uppåt
const DIM='mix(1.0,.34,smoothstep(0.0,5.0,WY-uLy))';
const CW=1.3,CH=2.6,FR=[[3,0],[3,.34],[3,.67],[4,0],[4,.5],[0,.2],[2,.4]],DV=.72;
const TINT='float sk=smoothstep(1.35,1.9,FC.r/max(FC.b,.015))*step(FC.b,FC.g)*step(FC.g,FC.r)*smoothstep(.05,.16,FC.r);FC.rgb*=mix(TC,vec3(1.0),max(sk,step(1.42,HY)));';
function folkShader(sh){ // varierar kläderna så att ingen ser likadan ut som grannen
  sh.uniforms.uAt=V.uAt=V.uAt||{value:0};sh.uniforms.uLy=V.ly;sh.vertexShader='varying float vY,vWy;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWy=instanceMatrix[3].y;');
  sh.fragmentShader='varying float vY,vWy;uniform float uAt,uLy;\n'+sh.fragmentShader.replace('#include <color_fragment>',`
#ifdef USE_INSTANCING_COLOR
 {vec3 FC=diffuseColor.rgb,TC=vColor;float HY=vY;${TINT}float WY=vWy;diffuseColor.rgb=FC*(uAt>.5?1.0:${DIM});}
#endif`).replace('#include <dithering_fragment>','if(uAt>.5)gl_FragColor=vec4(pow(gl_FragColor.rgb,vec3(1.0/2.2)),1.0);')}
function atlas(){const F=GFX.X.people,J=G.A.fj,r=X.renderer,n=J.folk.length,S=G.level>1?1024:2048,sc=new T.Scene(),M=new T.Matrix4();sc.add(new T.HemisphereLight(0xfff3e2,0x8a6238,.66));const l=new T.DirectionalLight(0xfff4e6,.80);l.position.set(-.5,3,1.6);sc.add(l);
  for(let k=0;k<n;k++){const o=F.sets[k][0],f=J.folk[k];let i=0;for(let v=0;v<5;v++)for(let q=0;q<7;q++){const id=k*35+v*7+q,[c,ph]=FR[q];M.copy(mat4((id%32+.5)*CW,Math.floor(id/32)*CH+.06,0,-(v-2)*DV));o.I.setMatrixAt(i,M);o.I.setColorAt(i,new T.Color(1,1,1));o.iA.setXYZW(i,f.row+F.cr[c],J.clips[c].f,1e9,0);o.iP.setX(i++,ph)}
    o.I.count=i;o.I.visible=true;o.I.instanceMatrix.needsUpdate=o.iA.needsUpdate=o.iP.needsUpdate=o.I.instanceColor.needsUpdate=true;sc.add(o.I)}
  const rt=new T.WebGLRenderTarget(S,S,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter});rt.texture.anisotropy=4;const cam=new T.OrthographicCamera(0,32*CW,16*CH,0,.1,20);cam.position.z=8;
  const tm=r.toneMapping,bg=r.getClearColor(new T.Color()).clone(),ba=r.getClearAlpha();V.uAt=V.uAt||{value:0};V.uAt.value=1;r.toneMapping=T.NoToneMapping;r.setClearColor(0,0);r.setRenderTarget(rt);r.clear();r.render(sc,cam);r.setRenderTarget(null);r.toneMapping=tm;r.setClearColor(bg,ba);V.uAt.value=0;
  for(let k=0;k<n;k++){const o=F.sets[k][0];o.I.count=0;o.I.visible=false;X.scene.add(o.I)}return rt}
function farCrowd(L){V.atlas=atlas();const n=L.length,g=new T.InstancedBufferGeometry(),b=new T.PlaneGeometry(1,1);b.translate(0,.5,0);g.index=b.index;g.attributes.position=b.attributes.position;g.attributes.uv=b.attributes.uv;g.instanceCount=n;
  const a=new Float32Array(n*4),q=new Float32Array(n*4),c=new Float32Array(n*4),J=G.A.fj;L.forEach((p,i)=>{a.set([p.x,p.h,-p.y,p.s],i*4);q.set([p.k,p.clip,p.ph,p.hd],i*4);c.set([...p.c,J.folk[p.k].cl[p.clip]*(.92+p.ph*.16)],i*4)});
  g.setAttribute('aP',new T.InstancedBufferAttribute(a,4));g.setAttribute('aQ',new T.InstancedBufferAttribute(q,4));g.setAttribute('aC',new T.InstancedBufferAttribute(c,4));V.cut={value:vec(0,0,0)};
  const m=new T.ShaderMaterial({uniforms:{uCam:U.uCam,uT:U.uT,uA:{value:V.atlas.texture},uCut:V.cut,uLy:V.ly,fogColor:{value:X.scene.fog.color},fogDensity:{value:X.scene.fog.density}},alphaToCoverage:true,extensions:{derivatives:true},
   vertexShader:`#include <common>
#include <logdepthbuf_pars_vertex>
attribute vec4 aP,aQ,aC;uniform vec3 uCam,uCut;uniform float uT;varying vec2 vU;varying vec3 vC;varying float vH,vZ,vWy;
void main(){vWy=aP.y;vec3 tc=uCam-aP.xyz;float rel=atan(tc.x,tc.z)-aQ.w;rel=mod(rel+PI,PI2)-PI;float v=clamp(floor(rel/${DV}+.5)+2.0,0.0,4.0);
 float f=fract(uT/aC.w+aQ.z),q=aQ.y>3.5?3.0+floor(f*2.0):aQ.y>2.5?floor(f*3.0):aQ.y>1.5?6.0:5.0,id=aQ.x*35.0+v*7.0+q;
 vU=(vec2(mod(id,32.0),floor(id/32.0))+vec2(position.x*.96+.5,position.y))/vec2(32.0,16.0);vC=aC.rgb;vH=position.y*${CH}-.06;
 vec3 r=normalize(vec3(tc.z,0.0,-tc.x));vec3 w=aP.xyz+(r*position.x*${(CW*.96).toFixed(3)}+vec3(0.0,position.y*${CH}-.06,0.0))*aP.w;
 vec4 mv=viewMatrix*vec4(w,1.0);vZ=-mv.z;gl_Position=projectionMatrix*mv;if(distance(aP.xz,uCut.xy)<uCut.z)gl_Position=vec4(2.0,2.0,2.0,1.0);
#include <logdepthbuf_vertex>
}`,fragmentShader:`#include <common>
#include <logdepthbuf_pars_fragment>
uniform sampler2D uA;uniform vec3 fogColor;uniform float fogDensity,uLy;varying vec2 vU;varying vec3 vC;varying float vH,vZ,vWy;
void main(){
#include <logdepthbuf_fragment>
 vec4 t=texture2D(uA,vU);float a=clamp((t.a-.45)/max(fwidth(t.a),.0001)+.5,0.0,1.0);if(a<.05)discard;vec3 FC=pow(t.rgb/max(t.a,.1),vec3(2.2)),TC=vC;float HY=vH;${TINT}
 float WY=vWy;FC*=${DIM};FC=mix(FC,fogColor,1.0-exp(-fogDensity*fogDensity*vZ*vZ));gl_FragColor=vec4(FC,a);
#include <tonemapping_fragment>
#include <encodings_fragment>
}`});
  const q2=mesh(g,m);q2.frustumCulled=false}

/* ---------- tak ---------- */
function roof(){const{ribbon}=P,S=X.scene,back=1.5+ROWS*.85,rim=[];for(let i=0;i<360;i++){const p=st(i/360*LAP,back+.3,0);rim.push([Math.atan2(p.z,p.x),Math.hypot(p.x,p.z)])}rim.sort((a,b)=>a[0]-b[0]);
  const rad=a=>{let b=rim[0];for(const r of rim)if(Math.abs(r[0]-a)<Math.abs(b[0]-a))b=r;return b[1]},ry=(x,z)=>RY+4.4*(1-Math.min(1,Math.hypot(x,z)/rad(Math.atan2(z,x)))**2);
  const pan=tex(512,512,(c,w,h)=>{c.fillStyle='#4d3a29';c.fillRect(0,0,w,h);for(let i=0;i<32;i++){const v=rnd();c.fillStyle=v<.5?`rgba(20,12,6,${rnd()*.35})`:`rgba(220,170,110,${rnd()*.14})`;c.fillRect(i*16,0,15,h);c.fillStyle='rgba(8,5,3,.6)';c.fillRect(i*16+15,0,1,h)}},{wrapS:T.RepeatWrapping,wrapT:T.RepeatWrapping});
  const rp=k=>s=>{const p=st(s,back+.3,0);const x=p.x*k,z=p.z*k;return vec(x,RY+4.4*(1-k*k),z)};
  const rf=ribbon([1,.85,.7,.52,.34,.17,.001].map(rp),new T.MeshLambertMaterial({map:pan,side:T.DoubleSide,emissive:0xffffff,emissiveMap:pan,emissiveIntensity:.10}),{step:2.5});{const p=rf.geometry.attributes.position,u=rf.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/5,p.getZ(i)/5)}
  // limträbågar med stålstag under
  const g=[],beam=(f,n,w,h,c)=>{const v=[],nn=[],id=[];const q=[];for(let i=0;i<=n;i++)q.push(f(i/n));for(let i=0;i<=n;i++){const p=q[i],d=q[Math.min(n,i+1)].clone().sub(q[Math.max(0,i-1)]).normalize(),sd=vec(0,1,0).cross(d).normalize().multiplyScalar(w/2);
      const A=p.clone().add(sd),B=p.clone().sub(sd),C=B.clone(),D=A.clone();C.y-=h;D.y-=h;for(const[a,b,no]of[[D,A,sd],[C,D,vec(0,-1,0)],[B,C,sd.clone().negate()]]){v.push(a.x,a.y,a.z,b.x,b.y,b.z);const m=no.clone().normalize();nn.push(m.x,m.y,m.z,m.x,m.y,m.z)}if(i<n)for(let k=0;k<3;k++){const a=i*6+k*2,b=a+6;id.push(a,b,a+1,a+1,b,b+1)}}
    const G2=new T.BufferGeometry();G2.setAttribute('position',new T.Float32BufferAttribute(v,3));G2.setAttribute('normal',new T.Float32BufferAttribute(nn,3));G2.setIndex(id);g.push(paint(G2,c))};
  const xm=rad(0),span=(x)=>{let z=0;while(z<60&&Math.hypot(x,z)<rad(Math.atan2(z,x)))z+=.5;return z};
  for(let i=-5;i<=5;i++){const x=i*xm/6,z=span(x);beam(t=>{const q=(t*2-1)*z;return vec(x,ry(x,q)-.05,q)},22,.34,.95,'#b98a58');
    const lo=t=>vec(x,Math.min(RY-.4,ry(x,0)-3.1)+1.4*(t*2-1)**2,(t*2-1)*z*.86);let p=lo(0);for(let k=1;k<=8;k++){const q=lo(k/8);g.push(rod(p,q,.045,'#7f898e'));if(k<8)g.push(rod(q,vec(x,ry(x,q.z)-.9,q.z),.032,'#7f898e'));p=q}}
  for(let i=-3;i<=3;i++){const z=i*span(0)/4;let x=0;while(x<90&&Math.hypot(x,z)<rad(Math.atan2(z,x)))x+=.5;beam(t=>{const q=(t*2-1)*x;return vec(q,ry(q,z)-.03,z)},26,.18,.42,'#94683d')}
  mesh(X.mergeGeos(g),vcol({side:T.DoubleSide,emissive:lin('#3a2716'),emissiveIntensity:.35}));
  // ventilationsrör
  {const c=new T.CatmullRomCurve3(Array.from({length:48},(_,i)=>{const p=st(i/48*LAP,3.2,0);return vec(p.x,RY-.5,p.z)}),true);const m=mesh(new T.TubeGeometry(c,150,.42,10,true),new T.MeshPhongMaterial({color:lin('#8d979c'),specular:0x555555,shininess:30}))}
  // flaggor längs hela väggen
  const FLG=[['#0b5fa5','x','#ffd200'],['#c8102e','x','#ffffff'],['#ba0c2f','x','#ffffff','#00205b'],['#ffffff','x','#1a3f8f'],['v','#1f3f95','#ffffff','#e8202a'],['v','#0a8a4a','#ffffff','#d8202a'],['v','#111111','#ffd200','#e8202a'],['h','#111111','#d8202a','#ffd200'],['h','#ae1c28','#ffffff','#21468b'],['h','#ffffff','#1d4fa0','#d8202a'],['h','#ffffff','#dc143c','#dc143c'],['h','#c60b1e','#ffc400','#c60b1e']];
  const ft=tex(1536,128,(c,w,h)=>{FLG.forEach((f,i)=>{const q=w/12;c.save();c.translate(i*q,0);if(f[1]==='x'){c.fillStyle=f[0];c.fillRect(0,0,q,h);c.fillStyle=f[2];c.fillRect(q*.30,0,q*.18,h);c.fillRect(0,h*.41,q,h*.18);if(f[3]){c.fillStyle=f[3];c.fillRect(q*.345,0,q*.09,h);c.fillRect(0,h*.455,q,h*.09)}}else for(let k=0;k<3;k++){c.fillStyle=f[k+1];f[0]==='v'?c.fillRect(k*q/3,0,q/3+1,h):c.fillRect(0,k*h/3,q,h/3+1)}c.restore()})});
  if(V.flagP.length){const v=[],uv=[],w=[],nr=[],id=[],pl=[];V.flagP.forEach(([p,a],i)=>{const k=i%12,b=v.length/3,cx=Math.cos(a),cz=-Math.sin(a),H=.45+rnd()*.35;for(let q=0;q<=5;q++)for(let e=0;e<2;e++){v.push(p.x+cx*q*.17,p.y+H-e*.55,p.z+cz*q*.17);uv.push((k+.01+q/5*.98)/12,1-e);w.push(q/5,rnd()<0?0:i*1.7);nr.push(Math.sin(a),0,Math.cos(a))}for(let q=0;q<5;q++){const o=b+q*2;id.push(o,o+1,o+2,o+1,o+3,o+2)}pl.push(rod(vec(p.x,p.y-.55,p.z),vec(p.x,p.y+H+.03,p.z),.012,'#c9b48a',3))});
    const g2=new T.BufferGeometry();g2.setAttribute('position',new T.Float32BufferAttribute(v,3));g2.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g2.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g2.setAttribute('w',new T.Float32BufferAttribute(w,2));g2.setIndex(id);
    const fm=new T.MeshLambertMaterial({map:ft,side:T.DoubleSide,color:0xc4c4c4});fm.customProgramCacheKey=()=>'hall-vift';fm.onBeforeCompile=sh=>{sh.uniforms.uT=U.uT;sh.vertexShader='attribute vec2 w;uniform float uT;\n'+sh.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*sin(uT*7.0+w.y-w.x*4.5)*.13*w.x+vec3(0.0,sin(uT*5.0+w.y)*.10*w.x,0.0);')};mesh(g2,fm);mesh(X.mergeGeos(pl),vcol())}
  const nf=36,v=[],uv=[],nr=[],id=[];for(let i=0;i<nf;i++){const s=(i+.5)/nf*LAP,f=P.at(s),k=i%12,b=v.length/3;for(let a=0;a<=6;a++)for(let e=0;e<2;e++){const p=st(s+(a/6-.5)*2.9,back-.55+Math.sin(a*1.3+i)*.07,0);v.push(p.x,RY-.9-e*1.95,p.z);nr.push(-f.ty,0,-f.tx);uv.push((k+.01+(1-a/6)*.98)/12,1-e)}for(let a=0;a<6;a++){const q=b+a*2;id.push(q,q+1,q+2,q+1,q+3,q+2)}}
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(v,3));fg.setAttribute('normal',new T.Float32BufferAttribute(nr,3));fg.setAttribute('uv',new T.Float32BufferAttribute(uv,2));fg.setIndex(id);mesh(fg,new T.MeshLambertMaterial({map:ft,side:T.DoubleSide,emissive:0xffffff,emissiveMap:ft,emissiveIntensity:.18}))}

/* ---------- resultattavla, varvräknare och bildband ---------- */
function boards(){const{pt,at}=P,S=X.scene,board=(cw,ch,k)=>{const c=document.createElement('canvas');c.width=cw*k;c.height=ch*k;c.getContext('2d').scale(k,k);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;V.tex.push(t);return{c,t,m:new T.MeshBasicMaterial({map:t})}};
  V.jumbo=board(512,256,2);const g=[],bx=(w,h,d,c,x,y,z)=>{const q=new T.BoxGeometry(w,h,d);q.translate(x,y,z);g.push(paint(q,c))};
  bx(11.4,5.9,5.0,'#101315',0,9.4,0);bx(11.7,.16,5.3,'#7f898e',0,12.45,0);bx(11.7,.16,5.3,'#7f898e',0,6.35,0);for(const x of[-4.5,4.5])for(const z of[-1.8,1.8])g.push(rod(vec(x,12.4,z),vec(x,18.6,z),.05,'#9aa4a9'));
  for(const[a,b,r]of[[0,2.53,0],[0,-2.53,Math.PI]]){const q=mesh(new T.PlaneGeometry(11,5.5),V.jumbo.m);q.position.set(a,9.4,b);q.rotation.y=r}
  for(const e of[1,-1]){const q=mesh(new T.PlaneGeometry(4.7,5.5),V.jumbo.m);q.position.set(e*5.73,9.4,0);q.rotation.y=e*Math.PI/2}
  V.lap=board(128,128,2);const p=pt(3,-2.6),f=at(3),ry=Math.atan2(f.tx,-f.ty),w=(x,y)=>vec(p.x+Math.cos(ry)*x,FL+y,p.z-Math.sin(ry)*x);
  const b=mesh(new T.BoxGeometry(1.1,1.1,.14),[0,0,0,0,1,1].map(k=>k?V.lap.m:new T.MeshLambertMaterial({color:lin('#111')})));b.position.copy(w(0,1.9));b.rotation.y=ry;b.castShadow=true;g.push(rod(w(0,0),w(0,1.4),.045,'#c9d0d4',8),rod(w(.9,0),w(.9,1.12),.035,'#c9d0d4',8));
  const bell=mesh(new T.SphereGeometry(.2,18,12,0,7,0,1.75),new T.MeshPhongMaterial({color:lin('#c8901a'),specular:0xffe0a0,shininess:80,side:T.DoubleSide}));bell.position.copy(w(.9,1.18));
  // målkamerans portal
  const a0=pt(0,OUT),a1=pt(0,-2.0);a0.y+=1.1;g.push(rod(a0,vec(a0.x,a0.y+3.6,a0.z),.07,'#d5dbde',8),rod(vec(a0.x,a0.y+3.5,a0.z),vec(a0.x+(a1.x-a0.x)*.42,a0.y+3.9,a0.z+(a1.z-a0.z)*.42),.05,'#d5dbde',8));{const q=new T.BoxGeometry(.3,.26,.5);q.translate(a0.x+(a1.x-a0.x)*.42,a0.y+3.75,a0.z+(a1.z-a0.z)*.42);g.push(paint(q,'#1a1d1f'))}
  mesh(X.mergeGeos(g),vcol());
  V.led=(title,lap,rows)=>{const fin=lap==='1',lead=rows&&rows[0]&&rows[0][1],t=[title.toUpperCase(),fin?'SISTA VARVET':lap?`${lap} VARV`:'250 METER',lead?String(lead).toUpperCase():'HEJA HEJA'].join('|');if(t===V.ledK)return;V.ledK=t;const c=V.ledC.image.getContext('2d');c.fillStyle='#070a10';c.fillRect(0,0,2048,64);const q=t.split('|');c.font=`700 52px ${FONT}`;c.textAlign='center';c.textBaseline='middle';q.forEach((x,i)=>{const w=2048/3;c.fillStyle=(fin?['#c4142a','#c4142a','#c4142a']:['#a8380f','#0d2f55','#8f1322'])[i];c.fillRect(i*w,0,w-26,64);c.fillStyle='#ffe9d2';c.fillText(x,i*w+w/2-13,35,w-60)});V.ledC.needsUpdate=true}}

/* ---------- spegling i lacken ----------
   Varje cyklist ritas en gång till, vänd upp och ner kring banans yta just där hen är. Då möts hjul och spegelbild även i doseringen */
function mirror(){const l=V.lvl||0,R=X.R,cam=X.camera,r=X.renderer,sc=X.scene;if(l>1||!R||!R.all){V.res.value.z=0;return}
  const z=r.getDrawingBufferSize(new T.Vector2()),w=Math.max(2,Math.round(z.x*(l?.34:.5))),h=Math.max(2,Math.round(z.y*(l?.34:.5)));
  // samma färghantering som på skärmen, annars måste varje material byta skuggare två gånger per bild
  if(!V.rt){V.rt=new T.WebGLRenderTarget(w,h);V.rt.isXRRenderTarget=true;V.rt.texture.encoding=r.outputEncoding;V.ref.value=V.rt.texture}else if(V.rt.width!==w||V.rt.height!==h)V.rt.setSize(w,h);V.res.value.set(z.x,z.y,1);
  const all=R.all.filter(q=>q.v3d),near=all.filter(q=>q.v3d.g.visible).map(q=>[q.v3d.g.position.distanceTo(cam.position),q]).filter(q=>q[0]<26).sort((a,b)=>a[0]-b[0]).slice(0,l?4:7).map(q=>q[1]),vis=all.map(q=>q.v3d.g.visible);
  for(const q of all)q.v3d.g.visible=false;
  for(const q of near){const v=q.v3d,g=v.g;if(!v.l2){v.l2=true;g.traverse(o=>{if(o.isMesh)o.layers.enable(2)})}
    const s=q.dist+(q.o0||0),u=q.u??.35,p=P.pt(s,u),n=P.pt(s,u,1).sub(p),d=2*p.dot(n);
    g.visible=true;g.updateMatrix();g.matrixAutoUpdate=false;g.matrix.premultiply(new T.Matrix4().set(1-2*n.x*n.x,-2*n.x*n.y,-2*n.x*n.z,d*n.x,-2*n.x*n.y,1-2*n.y*n.y,-2*n.y*n.z,d*n.y,-2*n.x*n.z,-2*n.y*n.z,1-2*n.z*n.z,d*n.z,0,0,0,1));g.matrixWorldNeedsUpdate=true}
  const bg=sc.background,au=r.shadowMap.autoUpdate,cc=r.getClearColor(new T.Color()).clone(),ca=r.getClearAlpha(),ly=cam.layers.mask;
  sc.background=null;r.shadowMap.autoUpdate=false;r.setClearColor(0,0);cam.layers.set(2);r.setRenderTarget(V.rt);r.clear();r.render(sc,cam);r.setRenderTarget(null);
  cam.layers.mask=ly;r.setClearColor(cc,ca);r.shadowMap.autoUpdate=au;sc.background=bg;
  for(const q of near){const g=q.v3d.g;g.matrixAutoUpdate=true;g.updateMatrix();g.matrixWorldNeedsUpdate=true}all.forEach((q,i)=>q.v3d.g.visible=vis[i])}

/* ---------- varje bildruta ---------- */
let _;
function frame(rdt,R){_=_||{m:new T.Matrix4(),a:vec(),b:vec(),c:vec(),d:vec()};const cam=X.camera,c=cam.position,l=V.lvl||0;
  G.hallFrame(cam,rdt,R.paused);if(!X.CALM&&!R.paused){V.t+=rdt;V.ledC.offset.x=mod(V.t*.012,1)}
  // de närmaste i publiken framför kameran är riktiga modeller, resten bilder
  cam.getWorldDirection(_.d);const top=X.S.cam===2,R3=[24,17,11][l],k=top?0:R3*.55/Math.max(.2,Math.hypot(_.d.x,_.d.z)),x=c.x+_.d.x*k,z=c.z+_.d.z*k;
  if(!V.fillAt||Math.hypot(V.fillAt[0]-x,V.fillAt[1]-z)>2.5){V.fillAt=[x,z];const r=G.fillPeople(x,-z,R3,p=>l<2&&Math.hypot(p.x-c.x,p.y+c.z)<(l?8:13));V.cut.value.set(x,z,r)}
  let n=0;for(const r of R.all){if(!r.v3d||!r.v3d.g.visible||n>=20)continue;const s=r.dist+(r.o0||0),u=r.u??.35,p=P.pt(s,u,.034),e=P.pt(s,u+.4,.034),f=P.pt(s+.9,u,.034).sub(P.pt(s-.9,u,.034)).normalize();_.a.copy(e).sub(p).normalize();_.c.copy(f);_.b.copy(_.c);_.d.copy(_.a).cross(_.b).normalize();_.m.makeBasis(_.a,_.b,_.d).setPosition(p.x+_.c.x*.08,p.y,p.z+_.c.z*.08);V.blob.setMatrixAt(n++,_.m)}
  V.blob.count=n;V.blob.instanceMatrix.needsUpdate=true}
return{build}})();
