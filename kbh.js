/* Köpenhamns gator: körbana, cykelbanor, trottoarer, kajer, broar, möbler och några landmärken.
   Ytorna kommer från data/kobenhavn-gata.bin/.json, se tools/stad/gata.py. Används bara i Köpenhamn och bara med den nya grafiken:
   gfx.js anropar begin/build/fill, city.js anropar land, app.js frågar efter markens höjd (h) och sänker marknätet (sink). */
const KBH=(()=>{
let T,X,U,hook,raw=null,G=null,P=null; // G = json, P = hörnen
const LIFT=.05,HALF=3.41,lin=c=>new T.Color(c).convertSRGBToLinear(),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
let seed=5;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
async function load(){if(raw)return true;try{const[j,b]=await Promise.all([fetch('data/kobenhavn-gata.json').then(r=>{if(!r.ok)throw 0;return r.json()}),fetch('data/kobenhavn-gata.bin').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()})]);raw={j,b};return true}catch(e){return false}}

/* ---------- marken ---------- */
let grid,idx,pos,N;
function begin(three,ctx,uni,hk){
  T=three;X=ctx;U=uni;hook=hk;G=raw.j;seed=5;shops=null;kinds.length=0;lamps.length=0;pools.length=0;
  const[vo,vl]=G.off.v,[io,il]=G.off.i,I=new Int16Array(raw.b,vo,vl/2),W=new Uint16Array(raw.b,vo,vl/2),B=new Uint8Array(raw.b,vo,vl);N=vl/12;
  pos=new Float32Array(N*3);const u=new Float32Array(N),k=new Uint8Array(N*3),nn=new Int8Array(N*3);
  for(let i=0;i<N;i++){pos[i*3]=I[i*6]/16;pos[i*3+1]=I[i*6+2]/100+LIFT;pos[i*3+2]=-I[i*6+1]/16;u[i]=W[i*6+3]/40;k[i*3]=B[i*12+8];k[i*3+1]=B[i*12+9];k[i*3+2]=B[i*12+10];nn[i*3+1]=127}
  idx=new Uint32Array(raw.b,io,il/4);P={u,k,nn};grid=new Map();
  for(let t=0;t<idx.length;t+=3){const q=[0,1,2].map(e=>idx[t+e]*3),x=q.map(i=>pos[i]),z=q.map(i=>-pos[i+2]);
    for(let a=Math.floor(Math.min(...x)/8);a<=Math.floor(Math.max(...x)/8);a++)for(let b=Math.floor(Math.min(...z)/8);b<=Math.floor(Math.max(...z)/8);b++){const c=a*1e4+b;let l=grid.get(c);if(!l)grid.set(c,l=[]);l.push(t)}}
  X.walk=h;return api}
// markens höjd, null utanför de ritade ytorna. Spelets egen körbana är inte med i nätet, den svarar app.js för
const h=(x,y)=>{const t=tri(x,y);return t&&t[1]};
// sträckor där körbanan är gatsten: Amalienborg och Nyhavn
const cob=s=>G.cob.includes(Math.round(s/10));
let shops=null;function shopAt(x,y){if(!shops){shops=new Map();for(const q of G.m.butik||[]){const c=Math.floor(q[0]/12)*1e4+Math.floor(q[1]/12);let l=shops.get(c);if(!l)shops.set(c,l=[]);l.push(q)}}
  const a=Math.floor(x/12),b=Math.floor(y/12);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++)for(const q of shops.get(i*1e4+j)||[])if((q[0]-x)**2+(q[1]-y)**2<110)return true;return false}
function tri(x,y){for(const t of grid.get(Math.floor(x/8)*1e4+Math.floor(y/8))||[]){const a=idx[t]*3,b=idx[t+1]*3,c=idx[t+2]*3,ax=pos[a],ay=-pos[a+2],bx=pos[b]-ax,by=-pos[b+2]-ay,cx=pos[c]-ax,cy=-pos[c+2]-ay,d=bx*cy-by*cx,px=x-ax,py=y-ay,u=(px*cy-py*cx)/d,v=(bx*py-by*px)/d;
    if(u>=-.001&&v>=-.001&&u+v<=1.002)return[t,pos[a+1]+u*(pos[b+1]-pos[a+1])+v*(pos[c+1]-pos[a+1])]}return null}
// marken nära rundan får gatans höjd. Svaret är ett nät som ligger en bit under ytorna, och i nivå med vattnet intill kajerna
function sink(dem,n,size){const cell=size/(n-1),D=new Float32Array(dem.length).fill(1e9),H=new Float32Array(dem.length),d=X.d,rh=d.rh,R=Math.ceil(56/cell),src=dem.slice();
  for(let i=0;i<d.x.length;i++){const gx=(d.x[i]/size+.5)*(n-1),gy=(.5-d.y[i]/size)*(n-1);for(let b=Math.floor(gy)-R;b<=gy+R;b++)for(let a=Math.floor(gx)-R;a<=gx+R;a++){if(a<0||b<0||a>=n||b>=n)continue;const q=Math.hypot(a-gx,b-gy)*cell,k=b*n+a;if(q<D[k]){D[k]=q;H[k]=rh[i]}}}
  for(let k=0;k<dem.length;k++)if(D[k]<24&&src[k]>.3){let t=clamp((D[k]-11)/12,0,1);t=t*t*(3-2*t);dem[k]=H[k]*(1-t)+src[k]*t}
  const out=dem.slice();for(let k=0;k<out.length;k++)if(D[k]<48&&src[k]>.3)out[k]-=1.3;
  const s=new Uint32Array(raw.b,G.off.s[0],G.off.s[1]/4);for(const k of s){let m=src[k];const a=k%n,b=(k-a)/n;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const q=(b+i)*n+a+j;if(q>=0&&q<src.length)m=Math.min(m,src[q])}out[k]=Math.min(out[k],m)}
  return out}
// läge på hela rundan. Höjden tas ur rundans egen profil, för i ett lopp gäller W.rh bara loppets del av den
const ram=s=>{const d=X.d,f=X.routeFrame(d,s),t=clamp(s/10,0,d.rh.length-1.001),i=Math.floor(t);f.h=d.rh[i]+(d.rh[i+1]-d.rh[i])*(t-i);return f};
// trottoaren vid sträckan s: [början, slut] i meter från mitten, eller null
const wk=(s,side)=>{const i=clamp(Math.round(s/10),0,G.wk.length/8-1)*8+(side>0?4:0);return[G.wk[i]/10,G.wk[i+1]/10,G.wk[i+2]/10,G.wk[i+3]/10]};
const side=(s,sd)=>{const w=wk(s,sd);return w[0]?w:null};
const out=(s,sd,off)=>{const w=side(s,sd);return w?Math.max(off,w[0]+.55):off};

/* ---------- skuggare ---------- */
const COMMON=`vec3 asf(vec2 gp){float a=texture2D(uNoise,gp*.043).r,b=texture2D(uNoise,gp*.37).r;vec3 g=dt(0.0,gp/1.3);return mix(vec3(.97),clamp(g,.93,1.35),.8)*vec3(.108,.109,.113)*(.84+.22*a+.12*b);}
// chaussésten: små huggna stenar i rader
vec3 sten(vec2 q){return dt(2.0,q/1.05)*vec3(.182,.177,.168);}
vec3 granit(vec2 q,float s,float as){vec3 c=mix(vec3(.80),dt(4.0,q/.9),.55)*vec3(.300,.292,.283)*(.86+.24*hsh(vec2(floor(s/1.2),3.0)));return c*(1.0-.55*lin1(mod(s,1.2)-.6,.007,as)*(1.0-smoothstep(.05,.3,as)));}
// betongplattor i halvförband, b x l meter
vec3 platta(vec2 q,vec2 bl,vec2 gp,float aa,float n1){float r=floor(q.x/bl.x);vec2 c=vec2(q.x/bl.x,q.y/bl.y+.5*mod(r,2.0)),f=abs(fract(c)-.5),id=floor(c);float m=1.0-smoothstep(.08,.35,aa);
  vec2 e=(.5-f)*bl;float j=1.0-smoothstep(.006,.010+aa,min(e.x,e.y));
  return mix(vec3(.86),da(5.0,gp/1.7),.7)*vec3(.330,.322,.306)*(.84+.22*n1)*mix(1.0,.88+.24*hsh(id+7.0),m)*(1.0-.45*j*m);}
`;
const GROUND=`{int t=int(vT+.5);vec2 gp=vec2(vWp.x,-vWp.z);float k=vG.x,w=vG.y,s=vG.z,rd=length(vWp-cameraPosition),aa=max(fwidth(k),.003),as=min(max(fwidth(s),.003),1.0),ap=max(length(fwidth(gp)),.003),n1=texture2D(uNoise,gp*.06).r,n2=texture2D(uNoise,gp*.31).r;
  vec3 c;vec2 n=vec2(0.0);float near=1.0-smoothstep(10.0,50.0,rd);
  if(t==0){c=asf(gp);n=nt(0.0,gp/2.6)*.5;}
  else if(t==1){c=asf(gp*1.7)*vec3(.86,.87,.90);float e=smoothstep(.17+aa,.17-aa,k);c=mix(c,granit(vec2(s,k),s,as),e);n=nt(0.0,gp/1.6)*.4*(1.0-e);}
  else if(t==4){c=da(3.0,gp/2.6)*mix(vec3(.085,.130,.036),vec3(.120,.155,.052),n1)*(.85+.4*n2);n=nt(3.0,gp/2.6);}
  else if(t==6){c=da(4.0,gp/1.5)*vec3(.300,.262,.200)*(.85+.3*n1);n=nt(4.0,gp/1.5)*.7;}
  else if(t==5||t==7){c=da(2.0,gp/1.35)*vec3(.178,.172,.163)*(.80+.4*n1);n=nt(2.0,gp/1.35);}
  else if(t==3){float b=smoothstep(.40+aa,.40-aa,w);c=mix(platta(gp,vec2(.80,.62),gp,ap,n1)*.97,sten(gp),b);n=mix(nt(5.0,gp/1.7)*.3,nt(2.0,gp/1.05),b);}
  else{ // köpenhamnertrottoar: kantsten, rad av chaussésten, plattor, tre rader sten, plattor, sten intill väggen
    vec2 q=vec2(k,s);float st=1.0;for(int i=0;i<3;i++){float a=.62+float(i)*1.10;st*=1.0-smoothstep(a-aa,a+aa,k)*(1.0-smoothstep(a+.80-aa,a+.80+aa,k));}
    st=max(st,smoothstep(.36+aa,.36-aa,w));vec2 pq=vec2(mod(k-.62,1.10)+floor((k-.62)/1.10)*.8,s);
    vec3 a=platta(pq,vec2(.80,.62),gp,max(aa,as),n1),b=sten(q)*(.85+.3*n1);c=mix(a,b,st);n=mix(nt(5.0,gp/1.7)*.3,nt(2.0,q/1.05).yx,st);
    float e=smoothstep(.30+aa,.30-aa,k);c=mix(c,granit(vec2(s,k),s,as),e);n*=1.0-e;c*=1.0-.35*lin1(k-.31,.01,aa);}
  if(t!=4&&t!=0&&t!=1&&t!=7)c*=1.0-.36*exp(-w*2.4); // mörkare intill väggen
  c*=.93+.14*n2;diffuseColor.rgb=c;normal=normalize(mat3(viewMatrix)*vec3(n.x*near,1.0,-n.y*near));}`;
const WETG=`#include <output_fragment>
  {gl_FragColor.rgb*=1.0-.38*uWet;if(uWet>.01){vec3 vd=normalize(vWp-cameraPosition);float pd=smoothstep(.50,.74,texture2D(uNoise,vWp.xz*.035).r*.65+texture2D(uNoise,vWp.xz*.17).r*.35)*uWet;float fr=.03+.75*pow(1.0-max(-vd.y,0.0),4.0);gl_FragColor.rgb=mix(gl_FragColor.rgb,envAt(normalize(vec3(vd.x,abs(vd.y)+.05,vd.z)),mix(3.6,1.8,pd))*.65,min(.6,fr*(.5+.5*pd))*uWet);}}`;
const AFT='#include <normal_fragment_maps>';
// spelets körbana: samma asfalt som gatan runt om, med mittlinje och brunnslock. vK = gatsten
const ROAD=`float rs=vUv.y*8.0,rl=(vUv.x-.5)*10.4,rd=length(vWp-cameraPosition);{
   vec2 gp=vec2(vWp.x,-vWp.z);float aa=max(fwidth(rl),.004),as=max(fwidth(rs),.004),n1=texture2D(uNoise,gp*.06).r,n2=texture2D(uNoise,gp*.31).r;
   vec3 c=asf(gp);c*=1.0+.07*exp(-pow((abs(rl)-1.75)/.55,2.0));
   vec2 pc=vec2(floor(rs/43.0),step(0.0,rl));float ph=hsh(pc); // enstaka lagningar
   if(ph<.22){float a=3.0+ph*60.0,b=a+3.0+hsh(pc+7.0)*7.0,ps=mod(rs,43.0),l0=.5+hsh(pc+3.0)*.8,l1=l0+1.0+hsh(pc+5.0),q=abs(rl);c*=1.0-.16*smoothstep(a-as,a+as,ps)*(1.0-smoothstep(b-as,b+as,ps))*smoothstep(l0-aa,l0+aa,q)*(1.0-smoothstep(l1-aa,l1+aa,q));}
   vec2 mp=vec2(rl-(hsh(vec2(floor(rs/61.0),2.0))>.5?1.1:-1.3),mod(rs,61.0)-21.0);float mr=length(mp);
   if(mr<.36){float ri=smoothstep(.27,.275+aa,mr);c=mix(vec3(.052,.050,.048)*(1.0+.5*step(.5,fract(mp.x*14.0))*step(.5,fract(mp.y*14.0))),c*.72,ri);}
   float mk=lin1(rl,.055,aa)*smoothstep(-as,as,5.0-mod(rs,15.0))*smoothstep(-as,as,mod(rs,15.0));c=mix(c,vec3(.62,.62,.60),mk*(.70+.25*n2));
   vec2 n=nt(0.0,gp/2.6)*.5;vec3 nw=vec3(n.x,0.0,-n.y);
   if(vK>.002){vec3 k=da(2.0,gp/1.35)*vec3(.178,.172,.163)*(.80+.4*n1);c=mix(c,k,vK);vec2 m=nt(2.0,gp/1.35);nw=mix(nw,vec3(m.x,0.0,-m.y),vK);}
   c*=.93+.14*n2;diffuseColor.rgb=c;normal=normalize(normal+mat3(viewMatrix)*nw*(1.0-smoothstep(10.0,55.0,rd)));}`;
const EDGE=`{float s=vG.x,y=vG.y,rd=length(vWp-cameraPosition),as=max(fwidth(s),.003),ay=max(fwidth(vWp.y),.003);vec3 c;
  if(vT<.5)c=granit(vec2(s,vWp.y),s,as);
  else{float r=floor(-y/.42),b=vT>2.5?2.4:1.25;vec2 e=vec2(abs(fract(s/b+.5*mod(r,2.0))-.5)*b,abs(fract(-y/.42)-.5)*.42);float m=1.0-smoothstep(.06,.3,max(as,ay)),j=max(smoothstep(b*.5-.012-as,b*.5-.006,e.x),smoothstep(.21-.012-ay,.21-.006,e.y));
    c=mix(vec3(.85),da(5.0,vec2(s,vWp.y)/1.4),.8)*vec3(.255,.246,.232)*(.86+.28*mix(.5,hsh(vec2(floor(s/b+.5*mod(r,2.0)),r)),m))*(1.0-.5*j*m);
    if(vT<2.5){float wet=smoothstep(.75,.15,vWp.y-uSea+texture2D(uNoise,vec2(s*.07,.3)).r*.3);c=mix(c,vec3(.030,.040,.026),wet*.8);if(-y<.32)c=granit(vec2(s,vWp.y),s,as);}}
  diffuseColor.rgb=c;}`;
const RAILF=`float ra=0.0;{float s=vG.x,y=vG.y,as=fwidth(s),ay=fwidth(y);
  float b=.018/.12,v=mix(smoothstep(as+.009,.009-as*.5,abs(mod(s,.12)-.06)),b*1.4,smoothstep(.03,.09,as)),p=smoothstep(.03+as,.03,abs(mod(s,1.8)-.9));
  ra=max(max(p,v*step(y,1.0)*step(.12,y)),max(smoothstep(.035+ay,.035,abs(y-1.03)),smoothstep(.02+ay,.02,abs(y-.12))));if(ra<.03)discard;}`;
const PAINT=`{float s=vG.x,q=vG.y,rd=length(vWp-cameraPosition),as=max(fwidth(s),.004),aq=max(fwidth(q),.004);vec2 gp=vec2(vWp.x,-vWp.z);float slit=smoothstep(.12,.42,texture2D(uNoise,gp*.8).r*.6+texture2D(uNoise,gp*.11).r*.5),a=0.0;vec3 c=vec3(.66,.66,.64)*(.9+.1*dt(0.0,gp/2.6));
  if(vT<.5)a=mix(smoothstep(.25+as,.25-as,abs(mod(s,1.0)-.5)),.5,smoothstep(.3,.9,as));
  else{float l=smoothstep(.08+aq,.08-aq,abs(abs(q)-.90))*mix(smoothstep(.25+as,.25-as,abs(mod(s,1.0)-.5)),.5,smoothstep(.3,.9,as));
    if(vT>2.5)a=smoothstep(.055+aq,.055-aq,abs(q))*mix(smoothstep(2.5+as,2.5-as,abs(mod(s,15.0)-2.5)),.33,smoothstep(2.0,8.0,as));
    else if(vT<1.5){a=.94;c=mix(asf(gp)*.35+vec3(.012,.085,.235),c,l);}else a=l;}
  diffuseColor=vec4(c,a*(.72+.25*slit));if(a<.02)discard;}`;
const VT=v=>'attribute float aU;attribute vec3 aK;varying vec3 vG;flat varying float vT;\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=vec3(aK.x*.05,aK.y*.05,aU);vT=aK.z;');
const VE=v=>'attribute vec3 aE;varying vec3 vG;flat varying float vT;\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvG=vec3(aE.xy,0.0);vT=aE.z;');
const HEAD='varying vec3 vG;flat varying float vT;uniform float uSea;\n'+COMMON;
const mat=(key,o,body,wet,vert)=>{const m=hook(new T.MeshLambertMaterial(o),'kbh-'+key,(f,sh)=>{sh.uniforms.uSea={value:0};let q=HEAD+f.replace(AFT,AFT+'\n'+body);if(wet)q=q.replace('#include <output_fragment>',WETG);return q},vert);return m};
// delar upp trianglar i rutor, så att bara det som syns ritas
function tiles(attrs,index,m,o={}){const S=220,B=new Map(),p=attrs.position[0];for(let t=0;t<index.length;t+=3){const a=index[t]*3,k=Math.floor(p[a]/S)*1e3+Math.floor(p[a+2]/S);let l=B.get(k);if(!l)B.set(k,l=[]);l.push(index[t],index[t+1],index[t+2])}
  const A={};for(const k in attrs)A[k]=new T.BufferAttribute(...attrs[k]);
  for(const l of B.values()){const g=new T.BufferGeometry();for(const k in A)g.setAttribute(k,A[k]);g.setIndex(new T.BufferAttribute(new Uint32Array(l),1));const b=new T.Box3(),v=V();for(const i of l)b.expandByPoint(v.set(p[i*3],p[i*3+1],p[i*3+2]));g.boundingSphere=b.getBoundingSphere(new T.Sphere());g.boundingBox=b;
    const me=new T.Mesh(g,m);me.receiveShadow=!o.dull;me.castShadow=!!o.cast;me.renderOrder=o.order||0;me.userData.noenv=1;me.matrixAutoUpdate=false;X.scene.add(me)}}
const paint=(g,c)=>{const q=g.index?g.toNonIndexed():g,n=q.attributes.position.count,a=new Float32Array(n*3),C=lin(c);for(let i=0;i<n;i++)a.set([C.r,C.g,C.b],i*3);q.setAttribute('color',new T.BufferAttribute(a,3));return q};
const at=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>g.applyMatrix4(new T.Matrix4().compose(V(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz)),V(1,1,1)));
const box=(w,hh,d,c,x,y,z,rx,ry,rz)=>paint(at(new T.BoxGeometry(w,hh,d),x,y,z,rx,ry,rz),c);
const cyl=(a,b,hh,s,c,x,y,z,rx,ry,rz)=>paint(at(new T.CylinderGeometry(a,b,hh,s),x,y,z,rx,ry,rz),c);
const rod=(a,b,r,c,n=5)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new T.CylinderGeometry(r,r,d.length(),n,1,n<4);g.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);return paint(g,c)};

function build(){
  tiles({position:[pos,3],normal:[P.nn,3,true],aU:[P.u,1],aK:[P.k,3]},idx,mat('mark',{},GROUND,true,VT));
  // lodräta kanter
  const[fo,fl]=G.off.f,F=new Int16Array(raw.b,fo,fl/2),p=[],n=[],e=[],ix=[],rp=[],rn=[],re=[],ri=[];
  const quad=(a,x1,y1,x2,y2,l1,l2,h1,h2,k,D)=>{const[p,n,e,ix]=D,L=Math.hypot(x2-x1,y2-y1),nx=(y2-y1)/L,ny=-(x2-x1)/L,o=p.length/3;p.push(x1,l1,-y1,x2,l2,-y2,x2,h2,-y2,x1,h1,-y1);for(let i=0;i<4;i++)n.push(nx,0,-ny);
    k===9?e.push(a,0,9,a+L,0,9,a+L,h2-l2,9,a,h1-l1,9):e.push(a,l1-h1,k,a+L,l2-h2,k,a+L,0,k,a,0,k);ix.push(o,o+2,o+1,o,o+3,o+2);return a+L};
  let a=0;for(let i=0;i<F.length;i+=9){const k=F[i],x1=F[i+1]/16,y1=F[i+2]/16,x2=F[i+3]/16,y2=F[i+4]/16,q=j=>F[i+j]/100+LIFT;a=quad(a%2400,x1,y1,x2,y2,q(5),q(6),q(7),q(8),k,[p,n,e,ix]);
    if(k===3)quad(a%1800,x1,y1,x2,y2,q(7),q(8),q(7)+1.06,q(8)+1.06,9,[rp,rn,re,ri])}
  tiles({position:[new Float32Array(p),3],normal:[new Float32Array(n),3],aE:[new Float32Array(e),3]},ix,mat('kant',{side:T.DoubleSide},EDGE,false,VE));
  // staket, häckar och murar längs linjer
  const wall=(l,t,hh,c,A)=>{for(let i=0;i+5<l.length;i+=3){const[x1,y1,z1,x2,y2,z2]=l.slice(i,i+6),L=Math.hypot(x2-x1,y2-y1);if(L<.3)continue;const b=box(L+t*.6,hh,t,c,0,hh/2,0);at(b,(x1+x2)/2,(z1+z2)/2+LIFT-.03,-(y1+y2)/2,0,Math.atan2(y2-y1,x2-x1),0);A.push(b)}},S=[];
  const hv=[1273,1226]; // häcken utanför havsfrun är borttagen, annars syns hon inte från cykeln
  for(const l of G.m.hack||[])for(let i=0;i+5<l.length;i+=3)if(Math.hypot((l[i]+l[i+3])/2-hv[0],(l[i+1]+l[i+4])/2-hv[1])>38)wall(l.slice(i,i+6),.7,.95,0x33491f,S);for(const l of G.m.mur||[])wall(l,.4,1.1,0x9b9384,S);
  for(const l of G.m.staket||[])for(let i=0,q=0;i+5<l.length;i+=3)if(Math.hypot(l[i+3]-l[i],l[i+4]-l[i+1])>.3)q=quad(q,l[i],l[i+1],l[i+3],l[i+4],l[i+2],l[i+5],l[i+2]+1.06,l[i+5]+1.06,9,[rp,rn,re,ri]);
  const vm=new T.MeshLambertMaterial({vertexColors:true});if(S.length){const m=new T.Mesh(X.mergeGeos(S),vm);m.castShadow=m.receiveShadow=true;X.scene.add(m)}
  const rm=mat('racke',{side:T.DoubleSide,transparent:true,depthWrite:false,color:lin(0x26342f)},RAILF,false,VE),r0=rm.onBeforeCompile;rm.onBeforeCompile=(sh,r)=>{r0(sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\ngl_FragColor.a=ra;')};
  tiles({position:[new Float32Array(rp),3],normal:[new Float32Array(rn),3],aE:[new Float32Array(re),3]},ri,rm,{order:3});
  // målade ytor
  const[oo,ol]=G.off.o,O=new Int16Array(raw.b,oo,ol/2),op=[],on=[],oe=[],oi=[];for(let i=0;i<O.length;i+=13){const k=O[i],b=op.length/3,h0=O[i+9]/100+.095,h1=O[i+10]/100+.095,s0=O[i+11]/20,s1=O[i+12]/20,w=k?1:1.6;
    [[1,h0,s0,1],[3,h1,s1,1],[5,h1,s1,-1],[7,h0,s0,-1]].forEach(([j,y,s,q])=>{op.push(O[i+j]/16,y,-O[i+j+1]/16);on.push(0,1,0);oe.push(s,q*w,k)});oi.push(b,b+2,b+1,b,b+3,b+2)}
  // körfältslinjer där gatan är bredare än två filer: streckade med 3,3 m mellanrum, inte i korsningar och inte där bilar står parkerade
  const D=X.d,park=new Set((G.m.bil||[]).map(q=>Math.floor(q[0]/8)*1e4+Math.floor(q[1]/8))),cut=[];for(let i=0;i<O.length;i+=13)if(O[i]<2)cut.push([O[i+1]/16,-O[i+2]/16]);
  const edge=(i,sd)=>{const w=wk(i*10,sd);return w[2]&&(!w[0]||w[2]<w[0])?w[2]-.1:w[0]||0},cr=(x,y)=>cut.some(q=>Math.hypot(q[0]-x,-q[1]-y)<11);
  for(const sd of[-1,1])for(const q of[3.35,6.65]){for(let i=1;i<D.x.length-2;i++){const e=Math.min(edge(i,sd),edge(i+1,sd));if(e<q+2.7||e>17)continue;const a=ram(i*10),c=ram(i*10+10);if(a.tx*c.tx+a.ty*c.ty<.985)continue;const o=q*sd,p1=[a.x-a.ty*o,a.y+a.tx*o],p2=[c.x-c.ty*o,c.y+c.tx*o];
      if(cr(...p1)||cr(...p2)||[p1,p2].some(p=>{for(let u=-1;u<2;u++)for(let v=-1;v<2;v++)if(park.has((Math.floor(p[0]/8)+u)*1e4+Math.floor(p[1]/8)+v))return true}))continue;
      const b=op.length/3,L=.1;for(const[p,f,s,g]of[[p1,a,i*10,L],[p2,c,i*10+10,L],[p2,c,i*10+10,-L],[p1,a,i*10,-L]]){op.push(p[0]-f.ty*g,f.h+.10,-(p[1]+f.tx*g));on.push(0,1,0);oe.push(s,g,3)}oi.push(b,b+2,b+1,b,b+3,b+2)}}
  tiles({position:[new Float32Array(op),3],normal:[new Float32Array(on),3],aE:[new Float32Array(oe),3]},oi,mat('linjer',{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3,side:T.DoubleSide},PAINT,true,VE),{order:1});
  furniture(vm);light(vm)}

/* ---------- möbler: bara de närmaste ritas ---------- */
const kinds=[],lamps=[],pools=[];
// L: [x,y,h,vridning,[r,g,b]]. En InstancedMesh per sort, fylls på när kameran flyttat sig
function inst(g,m,L,R,cast=true){if(!L.length)return;const cap=Math.min(L.length,g.userData.cap||400),I=new T.InstancedMesh(g,m,cap);I.count=0;I.frustumCulled=false;I.castShadow=cast;I.receiveShadow=true;I.userData.noenv=1;if(L[0][4])I.setColorAt(0,new T.Color());X.scene.add(I);kinds.push({I,L,R,cap})}
const M4=()=>new T.Matrix4();
function fill(cx,cy,lvl){const f=[1,.8,.55][lvl],M=M4(),Q=new T.Quaternion(),Y=V(0,1,0),p=V(),S=V(1,1,1),C=new T.Color();
  for(const k of kinds){const R=(k.R*f)**2,hit=[];for(const o of k.L){const d=(o[0]-cx)**2+(o[1]-cy)**2;if(d<R)hit.push([d,o])}if(hit.length>k.cap)hit.sort((a,b)=>a[0]-b[0]);
    const n=Math.min(k.cap,hit.length);for(let i=0;i<n;i++){const o=hit[i][1];M.compose(p.set(o[0],o[2]+LIFT-.01,-o[1]),Q.setFromAxisAngle(Y,o[3]||0),S);k.I.setMatrixAt(i,M);if(o[4])k.I.setColorAt(i,C.setRGB(...o[4]))}
    k.I.count=n;k.I.visible=n>0;k.I.instanceMatrix.needsUpdate=true;if(k.I.instanceColor)k.I.instanceColor.needsUpdate=true}}
function bike(){const K='#1b1d1f',c=[],F='#ffffff',w=[[-.52,.34],[.54,.34]];
  for(const[x,y]of w){c.push(paint(at(new T.TorusGeometry(.325,.021,4,16),x,y,0),K));for(let k=0;k<4;k++){const a=k*.785;c.push(rod([x-Math.cos(a)*.31,y-Math.sin(a)*.31,0],[x+Math.cos(a)*.31,y+Math.sin(a)*.31,0],.0035,'#a4a8ab',3))}c.push(paint(at(new T.TorusGeometry(.365,.02,3,8,2.4),x,y,0,0,0,.35),x<0?K:F))}
  c.push(rod([-.08,.29,0],[-.20,.80,0],.018,F),rod([-.08,.29,0],[.36,.68,0],.021,F),rod([-.13,.50,0],[.35,.80,0],.018,F),rod([-.08,.29,0],[-.52,.34,.05],.011,F,4),rod([-.16,.66,0],[-.52,.34,.05],.010,F,4),rod([.33,.90,0],[.54,.34,0],.017,F));
  c.push(rod([-.20,.80,0],[-.23,.95,0],.013,'#9a9ea1'),box(.26,.05,.15,'#3a2a1e',-.24,.98,0),rod([.33,.90,0],[.31,1.05,0],.013,'#9a9ea1'),rod([.31,1.05,-.12],[.31,1.05,.12],.012,'#9a9ea1'),rod([.31,1.05,.12],[.12,1.06,.27],.012,'#9a9ea1'),rod([.31,1.05,-.12],[.12,1.06,-.27],.012,'#9a9ea1'));
  c.push(box(.36,.02,.12,K,-.54,.75,0),cyl(.09,.09,.02,10,'#7c8184',-.08,.29,.05,Math.PI/2),box(.10,.02,.09,K,.06,.29,.12),box(.10,.02,.09,K,-.22,.29,-.12),rod([-.2,.3,-.08],[-.02,.02,-.2],.01,K,3));return X.mergeGeos(c)}
const basket=()=>X.mergeGeos([box(.30,.22,.34,'#7a5a36',.60,.93,0),box(.26,.05,.30,'#4a3520',.60,1.03,0)]);
function ext(pts,w,c,z=0){const s=new T.Shape();pts.forEach(([x,y],i)=>i?s.lineTo(x,y):s.moveTo(x,y));const g=new T.ExtrudeGeometry(s,{depth:w-.16,bevelEnabled:true,bevelSize:.05,bevelThickness:.08,bevelSegments:2,steps:1});g.translate(0,0,-(w-.16)/2+z);g.computeVertexNormals();return paint(g,c)}
function car(estate){const e=estate,W='#ffffff',D='#0d1114',c=[ext([[-2.05,.32],[-2.12,.62],[-2.02,.92],[-.9,.97],[.95,.94],[1.75,.84],[2.08,.66],[2.10,.34],[1.9,.26],[-1.9,.26]],1.74,W)];
  c.push(ext(e?[[-1.98,.93],[-1.82,1.40],[.10,1.44],[.92,.93]]:[[-1.86,.93],[-1.25,1.40],[.10,1.43],[.92,.93]],1.52,D),ext(e?[[-1.80,1.40],[-1.76,1.47],[.0,1.49],[.12,1.42]]:[[-1.26,1.40],[-1.10,1.46],[.0,1.48],[.12,1.42]],1.42,W));
  for(const z of[-.755,.755])for(const[x,y]of[[-.38,.02]])c.push(box(.09,.52,.03,W,x,1.16,z,0,0,.08));
  for(const x of[-1.30,1.34])for(const z of[-.80,.80])c.push(cyl(.325,.325,.20,14,'#101112',x,.325,z,Math.PI/2),cyl(.20,.20,.215,10,'#9aa0a4',x,.325,z,Math.PI/2));
  for(const z of[-.62,.62])c.push(box(.08,.13,.34,'#e8ecec',2.08,.68,z),box(.08,.15,.30,'#8e1417',-2.11,.76,z));c.push(box(.03,.11,.52,'#e6e6e0',2.15,.45,0),box(.03,.11,.52,'#e6e6e0',-2.13,.52,0));return X.mergeGeos(c)}
function bus(){const Y='#f2b900',D='#10161a',c=[ext([[-5.9,.35],[-5.95,3.02],[5.8,3.02],[5.95,1.2],[5.9,.35]],2.5,Y)];for(const z of[-1.262,1.262]){c.push(box(11.3,1.12,.03,D,-.1,1.95,z));for(let k=0;k<7;k++)c.push(box(.07,1.12,.035,'#2a3238',-5+k*1.65,1.95,z));for(const x of[-3.4,3.9])c.push(cyl(.48,.48,.3,16,'#121314',x,.48,z*.93,Math.PI/2),cyl(.26,.26,.32,10,'#8b9094',x,.48,z*.93,Math.PI/2))}
  for(const x of[-1.4,1.2,4.95])c.push(box(1.15,2.2,.04,'#1a2226',x,1.45,-1.265));c.push(box(.05,1.75,2.2,D,5.98,1.85,0),box(.05,.9,2.1,D,-5.98,2.1,0),box(.06,.3,1.6,'#e8a62c',6.0,2.72,0),box(9,.25,1.9,'#c9b06a',-.6,3.15,0));for(const z of[-.95,.95])c.push(box(.06,.16,.34,'#eef2f2',6.0,.75,z),box(.06,.3,.2,'#a11518',-6.0,.95,z),box(.07,.55,.3,'#c4161c',5.99,.62,z*1.18));return X.mergeGeos(c)}
function signal(go){const K='#16191a',c=[cyl(.055,.07,3.5,8,'#5f676a',0,1.75,0),box(.22,.92,.26,K,.10,3.05,0),box(.02,1.04,.38,'#101213',.0,3.05,0),box(.14,.5,.17,K,.08,2.1,0)];const q=['#c3151a','#c98a10','#12a34e'],o=['#3a0c0e','#3a2a0a','#0c2f1c'];
  for(let k=0;k<3;k++){const on=go?k===2:k===0;c.push(cyl(.095,.095,.02,12,on?q[k]:o[k],.215,3.35-k*.29,0,0,0,Math.PI/2));c.push(box(.16,.015,.22,K,.28,3.46-k*.29,0));if(k<2)c.push(cyl(.055,.055,.02,10,(go?k===1:k===0)?q[k*2]:o[k*2],.155,2.23-k*.24,0,0,0,Math.PI/2))}c.push(box(.12,.18,.12,'#e3e5e4',-.02,1.15,.09));return X.mergeGeos(c)}
function bench(){const c=[],w='#26332b',K='#141716';for(const z of[-.83,.83]){c.push(rod([.22,0,z],[.2,.44,z],.022,K),rod([-.26,0,z],[-.16,.44,z],.022,K),rod([-.16,.42,z],[-.31,.86,z],.02,K),rod([.24,.62,z],[-.2,.64,z],.018,K),rod([.21,.44,z],[.24,.62,z],.016,K),rod([.22,.43,z],[-.18,.42,z],.02,K))}for(let k=0;k<5;k++)c.push(box(.075,.035,1.8,w,.19-k*.09,.455-k*.006,0));for(let k=0;k<4;k++)c.push(box(.03,.08,1.8,w,-.185-k*.036,.54+k*.103,0,0,0,.32));return X.mergeGeos(c)}
const bin=()=>X.mergeGeos([cyl(.21,.19,.72,12,'#4b5154',0,.50,0),cyl(.23,.23,.05,12,'#2a2e30',0,.88,0),paint(at(new T.SphereGeometry(.22,12,5,0,6.3,0,1.57),0,.90,0),'#3b4043'),box(.02,.13,.2,'#0d0f10',.21,.76,0),cyl(.05,.05,.16,6,'#2a2e30',0,.08,0)]);
const bollard=()=>X.mergeGeos([cyl(.075,.09,.82,8,'#23292a',0,.41,0),cyl(.09,.09,.05,8,'#23292a',0,.80,0),paint(at(new T.SphereGeometry(.075,8,5),0,.86,0),'#23292a')]);
function shelter(){const K='#23282a',c=[];for(const z of[-1.7,1.7])for(const x of[-.55,.5])c.push(box(.07,2.4,.07,K,x,1.2,z));c.push(box(1.55,.10,3.8,K,.0,2.45,0),box(.30,.05,1.9,'#3c4a44',-.35,.5,-.5),box(.05,.06,3.4,K,-.55,.3,0));return X.mergeGeos(c)}
const stop=()=>X.mergeGeos([cyl(.04,.04,2.7,6,'#5f676a',0,1.35,0),box(.05,.52,.44,'#f2b900',0,2.45,0),box(.055,.12,.30,'#16191a',0,2.52,0),box(.04,.5,.34,'#e9e9e4',0,1.5,0)]);
const wc=()=>X.mergeGeos([cyl(1.25,1.25,2.5,10,'#2c3a34',0,1.25,0),cyl(1.45,1.45,.12,10,'#1d2623',0,2.55,0),paint(at(new T.SphereGeometry(1.3,12,5,0,6.3,0,1.57).scale(1,.35,1),0,2.6,0),'#5c8f7c'),box(.06,2,.8,'#8d9492',1.2,1.1,0)]);
function furniture(vm){
  const D=X.d,F=G.m,col=c=>{const q=lin(c);return[q.r,q.g,q.b]},pick=a=>a[Math.floor(rnd()*a.length)],BC=['#1c1e20','#1c1e20','#26343f','#7d1f22','#2d4a3a','#c9c4b6','#3f6f8c','#6b6f72','#d9d6cc','#8a5a2a'].map(col),CC=['#101214','#2a2d30','#8f9497','#c9ccce','#e9eae8','#e9eae8','#5b6165','#1f2f45','#6d1418','#33453c','#3f5c78'].map(col),mk=c=>{c.userData.cap=c.userData.cap||400;return c};
  const bm=new T.MeshPhongMaterial({vertexColors:true,specular:0x3a3f43,shininess:50}),cm=hook(new T.MeshPhongMaterial({vertexColors:true,specular:0x30343a,shininess:70}),'kbh-bil',f=>f.replace('#include <output_fragment>',`#include <output_fragment>
    {vec3 vd=normalize(vWp-cameraPosition),wn=inverseTransformDirection(normal,viewMatrix),rd=reflect(vd,wn);rd.y=abs(rd.y)+.02;float dk=1.0-smoothstep(.0,.05,dot(diffuseColor.rgb,vec3(.33))),fr=.05+.55*pow(1.0-max(dot(-vd,wn),0.0),4.0);gl_FragColor.rgb=mix(gl_FragColor.rgb,envAt(normalize(rd),1.2),clamp(fr*.6+dk*.10,0.0,.3)*smoothstep(-.25,.05,wn.y));}`),v=>v.replace('vWp=(modelMatrix*vec4(','vWp=(modelMatrix*instanceMatrix*vec4('));
  const cyk=F.cykel.map(q=>[q[0],q[1],q[2],q[3]+(rnd()<.18?Math.PI:0)+(rnd()-.5)*.22,pick(BC)]);
  inst(mk(bike()),bm,cyk,100);inst(mk(basket()),vm,cyk.filter(()=>rnd()<.3).map(q=>q.slice(0,4)),70,false);
  const bil=F.bil.map(q=>[q[0],q[1],q[2],q[3],pick(CC)]);inst(car(0),cm,bil.filter((_,i)=>i%5<3),230);inst(car(1),cm,bil.filter((_,i)=>i%5>2),230);
  // signalerna visar grönt för den som cyklar rundan och rött för korsande gator
  const go=(x,y,r)=>{let b=1e9,k=0;for(let i=0;i<D.x.length;i++){const q=(D.x[i]-x)**2+(D.y[i]-y)**2;if(q<b){b=q;k=i}}const f=ram(k*10);return Math.abs(Math.cos(r)*f.tx+Math.sin(r)*f.ty)>.7},sg=F.signal.map(q=>[q[0],q[1],q[2],q[3]]);
  inst(signal(1),vm,sg.filter(q=>go(q[0],q[1],q[3])),190);inst(signal(0),vm,sg.filter(q=>!go(q[0],q[1],q[3])),190);
  inst(bench(),vm,F.bank,110);inst(bin(),vm,F.korg,120);inst(bollard(),vm,F.pollare,120);inst(wc(),vm,F.toa||[],260);
  inst(stop(),vm,F.buss,160);const sh=F.buss.filter((_,i)=>i%2===0).map(q=>[q[0]-Math.cos(q[3])*1.1,q[1]-Math.sin(q[3])*1.1,q[2],q[3]]).filter(q=>{const z=h(q[0],q[1]);return z!=null&&Math.abs(z-q[2]-LIFT)<.12});inst(shelter(),vm,sh,190);
  if(sh.length){const g=new T.PlaneGeometry(3.3,1.9);g.rotateY(Math.PI/2);g.translate(-.55,1.35,0);inst(g,new T.MeshLambertMaterial({color:lin(0x9fb6bd),transparent:true,opacity:.28,side:T.DoubleSide,depthWrite:false}),sh,120,false)}
  // gula bussar vid några hållplatser där gatan är bred nog för dem bredvid spelets körbana
  const B=[];for(const q of F.buss){let b=1e9,k=0;for(let i=0;i<D.x.length;i++){const e=(D.x[i]-q[0])**2+(D.y[i]-q[1])**2;if(e<b){b=e;k=i}}const f=ram(k*10),sd=(q[0]-f.x)*-f.ty+(q[1]-f.y)*f.tx>0?1:-1,w=wk(k*10,sd),e=w[2]&&w[2]<w[0]?w[2]:w[0],o=e-1.45;if(b>400||o-1.3<HALF+.15||B.some(z=>Math.hypot(z[0]-f.x,z[1]-f.y)<120))continue;
    const x=f.x-f.ty*o*sd,y=f.y+f.tx*o*sd,z=h(x,y);if(z==null)continue;const ok=[-6,-3,3,6].every(t=>{const a=x+f.tx*t-f.ty*sd*1.3,c=y+f.ty*t+f.tx*sd*1.3,v=h(a,c);return v!=null&&v-z<.06});if(ok)B.push([x,y,z-LIFT,Math.atan2(f.ty,f.tx)+(sd>0?Math.PI:0)])}
  X.kbh.buses=B;for(let i=F.bil.length;i--;)if(B.some(q=>Math.hypot(q[0]-F.bil[i][0],q[1]-F.bil[i][1])<9))for(const k of kinds)k.L=k.L.filter(o=>o[0]!==F.bil[i][0]||o[1]!==F.bil[i][1]);
  inst(bus(),cm,B,320);cyclists()}

/* ---------- cyklister på cykelbanorna: upprätta, i vardagskläder. Åtta lägen av tramptaget räknas ut en gång per klädsel ---------- */
const NF=8,flow=[];let FL=null;
function cyclists(){
  flow.length=0;FL=[];const D=X.d,M=M4(),v=V(),nm=new T.Matrix3(),bg=bike(),bm=new T.MeshPhongMaterial({vertexColors:true,specular:0x3a3f43,shininess:50});
  const KL=[['#24303d','#2a3446','#e9e6de'],['#7a6a52','#23262b','#22252a'],['#5d2030','#33302e','#8a4a2a'],['#e4dfd2','#3a4658','#1d1f22']]; // jacka, byxor, hjälm
  KL.forEach(([jc,pc,hc],q)=>{const R=GFX.city({jersey:jc,detail:pc,frame:'#24282b',trim:'#24282b',helmet:hc,shorts:pc,socks:pc,shoes:'#1c1d1f',skin:['#e8b795','#d9a07a','#c98d68','#efc3a4'][q],pat:'plain',tape:'#1f2226',rims:''}),fr=[];
    let body=null,helm=null;R.g.traverse(o=>{if(o.isSkinnedMesh){if(!body||o.geometry.attributes.position.count<body.geometry.attributes.position.count)body=o}});R.g.traverse(o=>{if(o.isMesh&&!o.isSkinnedMesh&&o.parent.isBone)helm=o});
    const g0=body.geometry,p0=g0.attributes.position,n0=g0.attributes.normal,mt=body.material,old=mt.onBeforeCompile;
    mt.customProgramCacheKey=()=>'dress-kbh';mt.onBeforeCompile=(sh,r)=>{old(sh,r);sh.vertexShader='attribute vec3 aR,aN;\n'+sh.vertexShader.replace('vR=position;vRn=normal;','vR=aR;vRn=aN;');
      sh.fragmentShader=sh.fragmentShader.replace('if(ax<.055&&vR.y>.965&&vR.y<1.065)jc=texture2D(nr,vec2(.5-vR.x/.11,(vR.y-.965)/.10)).rgb;','').replace('if(vP.y<.66)diffuseColor.rgb=vP.y>.60?c1*.8:sh2;','if(vP.y<1.86&&vR.y>.115)diffuseColor.rgb=sh2;').replace('vP.x<.62','vP.x<1.93')};
    const aR=new T.BufferAttribute(p0.array.slice(),3),aN=new T.BufferAttribute(n0.array.slice(),3,n0.normalized);
    for(let k=0;k<NF;k++){R.pose(k/NF*6.2832,0,-1.7);R.g.updateMatrixWorld(true);body.skeleton.update();const p=new Float32Array(p0.count*3);for(let i=0;i<p0.count;i++){v.fromBufferAttribute(p0,i);body.boneTransform(i,v);p.set([v.x,v.y,v.z],i*3)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));for(const a of['uv','aP'])g.setAttribute(a,g0.attributes[a]);g.setAttribute('aR',aR);g.setAttribute('aN',aN);if(g0.index)g.setIndex(g0.index);g.computeVertexNormals();
      const mk=(g,m)=>{const I=new T.InstancedMesh(g,m,24);I.count=0;I.frustumCulled=false;I.castShadow=true;I.receiveShadow=true;I.userData.noenv=1;X.scene.add(I);return I};
      const hg=helm.geometry.clone().applyMatrix4(helm.matrixWorld);fr.push([mk(g,mt),mk(hg,bm)])}
    FL.push(fr)});
  // hoj under var och en. Cykelns framåt är +x, människans är +z
  const b2=bg.clone();b2.rotateY(-Math.PI/2);b2.translate(0,-.02,.06);const I=new T.InstancedMesh(b2,bm,90);I.count=0;I.frustumCulled=false;I.castShadow=I.receiveShadow=true;I.setColorAt(0,new T.Color());I.userData.noenv=1;X.scene.add(I);FL.bike=I;
  const C=['#1c1e20','#26343f','#7d1f22','#2d4a3a','#c9c4b6','#3f6f8c'].map(lin);for(let s=0;s<D.total;s+=9+rnd()*34)for(const sd of[-1,1])if(rnd()<.62)flow.push({s:(s+rnd()*12)%D.total,sd,v:4.2+rnd()*2.6,k:Math.floor(rnd()*KL.length),c:C[Math.floor(rnd()*C.length)],o:(rnd()-.5)*.7,ph:rnd()})}
// cykelbanans mitt vid sträckan s, eller null där det inte finns någon
function lane(s,sd){const L=X.d.total,f=i=>{const w=wk(i*10,sd);return w[2]&&(!w[0]||w[2]<w[0]+.5)?(w[0]>w[2]&&w[0]-w[2]<3.6?(w[2]+w[0])/2:w[2]+1.1):0},i=Math.floor(s/10),a=f(i),b=f(Math.min(i+1,Math.floor(L/10)));return a&&b&&Math.abs(a-b)<1.8?a+(b-a)*(s/10-i):null}
function tick(dt,cx,cy,lvl){
  if(!FL||!FL.bike)return;const D=X.d,M=M4(),Q=new T.Quaternion(),Y=V(0,1,0),p=V(),S=V(1,1,1),R=[170,130,80][lvl]**2,B=FL.bike;for(const f of FL)for(const a of f)a[0].count=a[1].count=0;B.count=0;
  for(const c of flow){const dir=c.sd<0?1:-1;c.s=(c.s+dir*c.v*Math.min(.2,dt)+D.total)%D.total;c.ph=(c.ph+Math.min(.2,dt)*c.v*.24)%1;
    const i=Math.floor(c.s/10);if((D.x[i]-cx)**2+(D.y[i]-cy)**2>R||B.count>=90)continue;const o=lane(c.s,c.sd);if(o==null)continue;
    const f=ram(c.s),q=(o+c.o*.6)*c.sd,x=f.x-f.ty*q,y=f.y+f.tx*q,z=h(x,y);if(z==null||Math.abs(z-f.h)>.6)continue;
    Q.setFromAxisAngle(Y,Math.atan2(f.tx*dir,-f.ty*dir));M.compose(p.set(x,z,-y),Q,S);const a=FL[c.k][Math.floor(c.ph*NF)%NF];if(a[0].count>=24)continue;for(const I of a)I.setMatrixAt(I.count++,M);B.setColorAt(B.count,c.c);B.setMatrixAt(B.count++,M)}
  for(const f of FL)for(const a of f)for(const I of a){I.visible=I.count>0;if(I.count)I.instanceMatrix.needsUpdate=true}B.visible=B.count>0;B.instanceMatrix.needsUpdate=B.instanceColor.needsUpdate=true}

/* ---------- lyktor: på vajer mellan husen, på stolpe där gatan är öppen ---------- */
function light(vm){
  const D=X.d,arm=()=>[cyl(.10,.17,.16,10,'#5d6568',0,.17,0),cyl(.17,.33,.13,14,'#5d6568',0,.03,0),paint(at(new T.SphereGeometry(.17,12,5,0,6.3,1.57,1.57),0,-.03,0),'#fff6dc')],wire=[],hang=[],post=[],W=[];
  const pole=X.mergeGeos([cyl(.055,.10,7.4,8,'#4d5658',0,3.7,0),rod([0,7.25,0],[1.7,7.7,0],.035,'#4d5658'),...arm().map(g=>at(g,1.75,7.55,0))]),low=X.mergeGeos([cyl(.045,.07,3.8,7,'#23302b',0,1.9,0),cyl(.05,.24,.22,10,'#23302b',0,4.12,0),paint(at(new T.SphereGeometry(.19,10,7),0,3.92,0),'#fff6dc')]);
  for(let s=14;s<D.total-8;s+=30){const f=ram(s),L=wk(s,1),R=wk(s,-1),p=(o,z)=>[f.x-f.ty*o,f.y+f.tx*o,z];
    if(L[3]>4&&R[3]>4&&L[3]+R[3]<29){const m=(L[3]-R[3])/2,a=p(L[3]+.2,f.h+9.3),b=p(-R[3]-.2,f.h+9.3),c=p(m,f.h+8.55);hang.push([c[0],c[1],f.h+8.2,0]);W.push(a,c,c,b);lamps.push([c[0],f.h+8.1,-c[1]]);pools.push([c[0],c[1],f.h,11]);continue}
    for(const sd of[-1,1]){const w=sd>0?L:R;if(!w[0]||w[0]>17||(sd>0)===(Math.round(s/30)%2===0)&&w[0]<5.2)continue;const q=p((w[0]+.45)*sd),z=h(q[0],q[1]);if(z==null)continue;const r=Math.atan2(-f.tx*sd,f.ty*sd);post.push([q[0],q[1],z-LIFT,r]);const e=p((w[0]-1.3)*sd);lamps.push([e[0],z+7.5,-e[1]]);pools.push([e[0],e[1],f.h,9])}}
  const hg=X.mergeGeos([...arm(),rod([0,.25,0],[0,.4,0],.02,'#33393b',4)]);hg.userData.cap=60;inst(hg,vm,hang,260);inst(pole,vm,post,300);const lo=(G.m.lykta||[]).map(q=>[q[0],q[1],q[2],0]);inst(low,vm,lo,160);for(const q of lo){lamps.push([q[0],q[2]+3.95,-q[1]]);pools.push([q[0],q[1],q[2]-.05,5])}
  const v=[];for(const q of W)v.push(q[0],q[2],-q[1]);const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));const l=new T.LineSegments(g,new T.LineBasicMaterial({color:0x2a2d2f,transparent:true,opacity:.75}));X.scene.add(l);
  // ljuspölar på marken, syns bara på kvällen
  const pp=[],pe=[],pi=[];for(const[x,y,z,r]of pools){const b=pp.length/3;for(const[i,j]of[[-1,-1],[1,-1],[1,1],[-1,1]]){pp.push(x+i*r,z+.24,-(y+j*r));pe.push(i,j)}pi.push(b,b+1,b+2,b,b+2,b+3)}
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(pp,3));pg.setAttribute('e',new T.Float32BufferAttribute(pe,2));pg.setIndex(pi);
  const pm=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,vertexShader:'attribute vec2 e;varying vec2 q;void main(){q=e;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',fragmentShader:'uniform float uNight;varying vec2 q;void main(){float k=exp(-dot(q,q)*4.2)-.015;if(k*uNight<.004)discard;gl_FragColor=vec4(vec3(.30,.195,.095)*k*uNight,1.0);}'});
  const po=new T.Mesh(pg,pm);po.frustumCulled=false;po.renderOrder=2;po.userData.noenv=1;X.scene.add(po)}

/* ---------- figurer i brons ---------- */
// mjuk kropp genom punkterna [x,y,z,radie]
function lem(pts,n=14,m=9){const c=new T.CatmullRomCurve3(pts.map(p=>V(p[0],p[1],p[2]))),g=new T.TubeGeometry(c,n,1,m,false),p=g.attributes.position,q=V(),o=V();
  for(let i=0;i<=n;i++){const t=c.getUtoTmapping(i/n)*(pts.length-1),k=Math.min(pts.length-2,Math.floor(t)),f=t-k,e=f*f*(3-2*f),r=pts[k][3]*(1-e)+pts[k+1][3]*e;c.getPointAt(i/n,o);for(let j=0;j<=m;j++){const a=i*(m+1)+j;q.fromBufferAttribute(p,a).sub(o).multiplyScalar(r).add(o);p.setXYZ(a,q.x,q.y,q.z)}}g.computeVertexNormals();return g}
function kropp(delar,mat){const g=new T.Group();for(const d of delar){g.add(new T.Mesh(lem(d),mat));for(const e of[d[0],d[d.length-1]]){const s=new T.Mesh(new T.SphereGeometry(e[3]*1.01,10,7),mat);s.position.set(e[0],e[1],e[2]);g.add(s)}}return g}
// stående figur i mantel, h meter hög
function figur(h,mat){const g=kropp([[[0,.02,0,.15],[0,.25,.01,.125],[0,.5,0,.095],[0,.62,.005,.082],[0,.74,0,.10],[0,.815,0,.075],[0,.845,0,.035]],[[0,.84,.004,.032],[0,.90,.012,.05],[0,.95,.01,.052],[0,.985,0,.03]],
    [[.085,.80,0,.035],[.135,.70,.0,.031],[.15,.60,.02,.027],[.11,.55,.09,.022]],[[-.085,.80,0,.035],[-.14,.72,.01,.031],[-.17,.66,.07,.026],[-.16,.75,.13,.022]],[[-.09,.8,-.03,.03],[-.07,.55,-.07,.06],[-.06,.2,-.09,.075],[-.05,.03,-.09,.08]]],mat);g.scale.setScalar(h);return g}
// Den lille havfrue: sitter på stenen med benen vikta åt sidan och ser ut över axeln
function havfrue(mat){return kropp([[[0,.02,0,.21],[.01,.18,-.01,.17],[.02,.34,0,.135],[.03,.50,.02,.155],[.03,.62,.01,.135],[.03,.68,0,.06]],[[.03,.66,0,.05],[.035,.76,.01,.052]],[[.035,.78,.0,.075],[.04,.86,.015,.098],[.035,.95,.0,.085]],[[.03,.93,-.06,.07],[.02,.86,-.11,.055]],
    [[.05,.05,.10,.15],[.30,.12,.22,.125],[.55,.10,.22,.095],[.62,.02,.16,.075]],[[.62,.02,.16,.075],[.50,-.10,-.02,.075],[.36,-.20,-.14,.05],[.26,-.28,-.22,.035],[.16,-.33,-.30,.012]],[[.02,.04,-.03,.15],[.30,.05,.06,.12],[.56,.0,.04,.09],[.66,-.10,.02,.07]],[[.66,-.10,.02,.07],[.58,-.26,-.06,.06],[.48,-.38,-.14,.035],[.40,-.46,-.2,.01]],
    [[-.12,.60,.0,.055],[-.20,.42,-.05,.043],[-.23,.24,-.08,.036],[-.22,.05,-.07,.033]],[[.18,.60,.01,.055],[.28,.44,.06,.043],[.30,.30,.15,.036],[.36,.20,.22,.03]]],mat)}

/* ---------- landmärken som bara finns här ---------- */
function land(c){
  const{lam,beam,add,box,cyl,ball,bake,near,xy,GOLD}=c,D=X.d,gold=GOLD(),cu=lam(0x6fa892),cud=lam(0x558a77),glass=lam(0x1f2a30),stone=lam(0xa9a294);
  // Knippelsbros två koppartorn, ett på var sida om klaffarna
  {const b=near(55.67452,12.58712),f=ram(b.s);for(const sd of[-1,1]){const w=wk(b.s,sd),o=Math.max(12,(w[1]||9)+2.8),x=f.x-f.ty*o*sd,y=f.y+f.tx*o*sd,g=new T.Group();
      const oval=(r,hh,m,yy)=>{const q=add(g,cyl(r,r,hh,28),m,0,yy);q.scale.z=.72;return q};oval(4.6,f.h+3.2,stone,(f.h+1.2)/2-1);oval(2.9,9.5,cu,f.h+4.75);for(let k=0;k<5;k++)oval(2.96,.12,cud,f.h+1.6+k*1.75);
      for(let k=0;k<4;k++)for(const a of[.5,1.57,2.64,3.64,4.71,5.78]){const q=add(g,box(.5,.9,.16),glass,Math.cos(a)*2.88,f.h+2.4+k*1.75,Math.sin(a)*2.08);q.rotation.y=-a+Math.PI/2}
      oval(3.6,.35,cud,f.h+9.6);oval(3.45,2.3,cu,f.h+10.9);oval(3.5,1.15,glass,f.h+11.2);for(let k=0;k<14;k++){const a=k/14*6.283;add(g,box(.12,1.2,.12),cu,Math.cos(a)*3.5,f.h+11.2,Math.sin(a)*2.52)}oval(4.0,.35,cu,f.h+12.2);oval(2.1,1.5,cu,f.h+13.1);oval(2.3,.2,cud,f.h+13.9);beam(g,lam(0xdfe3e2),[0,f.h+13.9,0],[0,f.h+20,0],.08);
      g.position.set(x,0,-y);g.rotation.y=Math.atan2(f.ty,f.tx);bake(g);X.scene.add(g)}}
}
const api={figur,havfrue,h,cob,shopAt,tick,sink,side,out,build,fill,land,lamps};
return{load,begin,COMMON,ROAD,get ready(){return !!raw}}})();
