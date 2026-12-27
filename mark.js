/* Mark, väg och trottoarer med fototexturer (städerna). Används bara av gfx.js.
   data/mark.webp  = färgvariation, 0.5 är medel   data/markh.webp = höjd. Sju lager à 512x512, se tools/mark/build.py */
const MARK=(()=>{
let T,X,U,img=null,tex=null;
const N=512,LAG=7,HALF=3.41,KERB=.12,STEP=2.5; // halva körbanan, kantstenens höjd, avstånd mellan tvärsnitten
// hur mycket varje lager buktar: asfalt, plattor, gatsten, gräs, grus, puts, tegel
const BUMP=[.8,1.5,2.6,1.6,1.4,.5,1.7];
async function load(){if(img)return img;const f=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=u});return img=await Promise.all([f('data/mark.webp'),f('data/markh.webp')])}
// nat = berg och skogsmark i stället för plattor och puts (bergen och skogen har inga hus)
function textures(renderer,nat){
  if(tex&&tex.r===renderer&&tex.nat===!!nat)return tex;if(tex)tex.D.dispose(),tex.N.dispose();
  const px=(i,e)=>{const c=document.createElement('canvas');c.width=N;c.height=N*LAG;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(i,0,0);if(e){g.drawImage(e,0,0,N,N,0,N,N,N);g.drawImage(e,0,N,N,N,0,N*5,N,N)}return g.getImageData(0,0,N,N*LAG).data};
  const mk=d=>{const t=new T.DataArrayTexture(d,N,N,LAG);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=8;t.needsUpdate=true;return t};
  const D=new Uint8Array(px(img[0],nat&&nat.n).buffer),h=px(img[1],nat&&nat.nh),n=new Uint8Array(D.length);
  for(let l=0;l<LAG;l++){const o=l*N*N,k=(nat&&l===1?2.4:nat&&l===5?1.2:BUMP[l])*2.2;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const q=(a,b)=>h[(o+((b+N)%N)*N+((a+N)%N))*4]/255,i=(o+y*N+x)*4;
    const gx=(q(x-1,y)-q(x+1,y))*k,gy=(q(x,y-1)-q(x,y+1))*k,z=1/Math.hypot(gx,gy,1);n[i]=127.5+gx*z*127.5;n[i+1]=127.5+gy*z*127.5;n[i+2]=h[i];n[i+3]=255}}
  return tex={r:renderer,nat:!!nat,D:mk(D),N:mk(n)}}
function begin(three,ctx,uni,nat){T=three;X=ctx;U=uni;const t=textures(X.renderer,nat);U.uD.value=t.D;U.uN.value=t.N;X.walk=null}

/* ---------- gemensamt för skuggarna ---------- */
const GLSL=`uniform highp sampler2DArray uD,uN;uniform float uQ; // uQ = 0 på lägsta kvaliteten: en skala och inga bucklor
vec3 dt(float l,vec2 p){return pow(texture(uD,vec3(p,l)).rgb*2.0,vec3(2.2));}
// två skalor som avlöser varandra, så att upprepningen inte syns
vec3 da(float l,vec2 p){if(uQ<.5)return dt(l,p);vec2 q=vec2(p.x*.39+p.y*.21,p.y*.39-p.x*.21)+.37;return mix(dt(l,p),dt(l,q),smoothstep(.38,.62,texture2D(uNoise,p*.09).r)*.75);}
vec2 nt(float l,vec2 p){if(uQ<.5)return vec2(0.0);return texture(uN,vec3(p,l)).xy*2.0-1.0;}
vec3 tilt(vec3 N,vec3 T,vec3 B,vec2 n){return normalize(N+T*n.x+B*n.y);}
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float lin1(float d,float w,float aa){return 1.0-smoothstep(w-aa,w+aa,abs(d));}
`;
// terrängen: satellitbilden säger om det är gräs eller hårdgjort, fototexturerna ger ytan nära kameran
const TERR=`{float gd=length(vWp-cameraPosition),gk=1.0-smoothstep(70.0,420.0,gd);
  if(gk>.003){vec2 gp=vec2(vWp.x,-vWp.z);vec3 sc=textureLod(map,vUv,2.6).rgb;float lu=dot(sc,vec3(.3,.6,.1))+.002;
   float gr=smoothstep(.02,.16,(sc.g-.5*(sc.r+sc.b))/lu+(texture2D(uNoise,gp*.043).r-.5)*.10),sand=smoothstep(.17,.205,lu+(texture2D(uNoise,gp*.021).r-.5)*.04)*(1.0-gr); // ljusa hårda ytor: stenlagda torg och kajer
   vec3 ga=da(3.0,gp/2.6)*mix(vec3(.080,.125,.034),vec3(.115,.150,.050),texture2D(uNoise,gp*.017).r)*(.80+.55*texture2D(uNoise,gp*.006).r);
   vec3 as=max(da(0.0,gp/3.2),vec3(.80-.35*smoothstep(.55,.72,texture2D(uNoise,gp*.05).r)))*vec3(.105,.106,.110)*(.85+.3*texture2D(uNoise,gp*.03).r),sa=dt(1.0,gp/3.0)*vec3(.250,.238,.216)*(.80+.34*texture2D(uNoise,gp*.05).r);
   vec3 gc=mix(mix(as,sa,sand),ga,gr);diffuseColor.rgb=mix(diffuseColor.rgb,mix(gc,gc*(sc/lu*.5+.5)*clamp(lu/.16,.75,1.25),.5),gk*.92);
   float gn=1.0-smoothstep(12.0,60.0,gd);if(gn>.01){vec2 n=mix(mix(nt(0.0,gp/3.2),nt(1.0,gp/3.0),sand),nt(3.0,gp/2.6),gr)*gn;normal=normalize(normal+mat3(viewMatrix)*vec3(n.x,0.0,-n.y));}}}`;
const ROAD=`float rs=vUv.y*8.0,rl=(vUv.x-.5)*10.4,rd=length(vWp-cameraPosition);{
   vec2 gp=vec2(vWp.x,-vWp.z);float aa=max(fwidth(rl),.004),as=max(fwidth(rs),.004),n1=texture2D(uNoise,gp*.05).r,n2=texture2D(uNoise,gp*.31).r;
   vec3 c=max(dt(0.0,gp/3.0),vec3(.74-.40*smoothstep(.58,.72,n1)))*vec3(.088,.089,.093)*(.82+.36*n1); // sprickorna syns bara fläckvis
   float tr=exp(-pow((abs(rl)-1.75)/.55,2.0));c*=1.0+.10*tr;                         // hjulspår, blankslitna
   vec2 pc=vec2(floor(rs/19.0),step(0.0,rl));float ph=hsh(pc);                          // lagningar i asfalten
   if(ph<.38){float a=3.0+ph*20.0,b=a+3.0+hsh(pc+7.0)*7.0,ps=mod(rs,19.0),l0=.35+hsh(pc+3.0)*.8,l1=l0+1.0+hsh(pc+5.0)*1.2,q=abs(rl);
     float ins=smoothstep(a-as,a+as,ps)*(1.0-smoothstep(b-as,b+as,ps))*smoothstep(l0-aa,l0+aa,q)*(1.0-smoothstep(l1-aa,l1+aa,q));
     float ed=ins*(1.0-smoothstep(.02,.05+aa,min(min(ps-a,b-ps),min(q-l0,l1-q))));c=mix(c,c*(.70+.25*hsh(pc+9.0)),ins);c*=1.0-.45*ed;}
   c*=1.0-.55*lin1(rl-.13,.012,aa)*smoothstep(.3,.6,n1);                              // skarv mellan läggningarna
   c=mix(c,c*vec3(.66,.63,.58),smoothstep(2.75,3.41,abs(rl)+n2*.3));                   // smuts i rännstenen
   vec2 mp=vec2(rl-(hsh(vec2(floor(rs/47.0),2.0))>.5?1.1:-1.3),mod(rs,47.0)-21.0);float mr=length(mp);           // brunnslock
   if(mr<.36){float ri=smoothstep(.27,.275+aa,mr);c=mix(vec3(.052,.050,.048)*(1.0+.5*step(.5,fract(mp.x*14.0))*step(.5,fract(mp.y*14.0))),c*.62,ri);}
   float wear=smoothstep(.22,.55,n2*.6+dt(0.0,gp/3.0).r*.32),mk=lin1(rl,.06,aa)*smoothstep(-as,as,1.7-mod(rs,4.0))*smoothstep(-as,as,mod(rs,4.0));
   float zs=mod(rs+150.0,310.0),z=smoothstep(-as,as,3.0-zs)*smoothstep(-as,as,zs)*(1.0-smoothstep(.25-aa,.25+aa,abs(mod(rl+.25,1.0)-.5)))*step(abs(rl),3.2);
   mk*=1.0-smoothstep(9.0,8.0,zs)*(1.0-0.0)*step(zs,9.0);
   float zk=fwidth(rl)>.5?0.0:1.0;mk=max(mk,z*zk);c=mix(c,vec3(.60,.60,.57),mk*(.62+.38*wear));
   vec2 n=nt(0.0,gp/3.0);vec3 nw=vec3(n.x,0.0,-n.y);
   if(vK>.002){vec2 q=vec2(rl,rs)/1.9;vec3 k=dt(2.0,q)*vec3(.150,.146,.140)*(.75+.5*n1);k=mix(k,k*.7,smoothstep(2.6,3.41,abs(rl)));c=mix(c,k,vK);vec2 m=nt(2.0,q);nw=mix(nw,vRt*m.x+cross(vec3(0.0,1.0,0.0),vRt)*m.y,vK);}
   diffuseColor.rgb=c;normal=normalize(normal+mat3(viewMatrix)*nw*(1.0-smoothstep(10.0,55.0,rd)));}`;
// trottoaren: vUv.x = meter från kantstenens framkant, vUv.y = meter längs gatan, vK.y = meter kvar till husväggen
const WALK=`{float o=vUv.x,s=vUv.y,dw=vWl,rd=length(vWp-cameraPosition),aa=max(fwidth(o),.003),as=max(fwidth(s),.003);vec2 gp=vec2(vWp.x,-vWp.z);float n1=texture2D(uNoise,gp*.06).r;
   vec2 pq=vec2(s,o)/3.0,kq=vec2(o,s)/1.25;vec3 pl=dt(1.0,pq)*vec3(.265,.258,.246)*(.80+.34*n1),kb=dt(2.0,kq)*vec3(.165,.160,.152)*(.85+.3*n1);
   vec2 cell=floor(vec2(o/.5,s/1.0+.5*mod(floor(o/.5),2.0)));pl*=mix(1.0,.92+.16*hsh(cell),1.0-smoothstep(.1,.5,max(aa,as)));
   float ko=max(smoothstep(.70+aa,.70-aa,o),smoothstep(.36+aa,.36-aa,dw));vec3 c=mix(pl,kb,ko);vec2 n=mix(nt(1.0,pq).yx,nt(2.0,kq),ko);
   float sk=step(vWl,-1.0),ks=max(smoothstep(.20+aa,.20-aa,o),sk);vec3 st=da(4.0,vec2(s,o+vWp.y)/1.1)*vec3(.300,.292,.285)*(.88+.24*hsh(vec2(floor(s/1.1),3.0)));st*=1.0-.6*lin1(mod(s,1.1)-.55,.008,as)*(1.0-smoothstep(.05,.3,as));
   c=mix(c,st,ks);n=mix(n,vec2(0.0),ks);c*=1.0-.35*lin1(o-.21,.012,aa);
   c*=mix(1.0-.42*exp(-max(dw,0.0)*2.6),.8,sk);                                                  // mörkare intill väggen
   diffuseColor.rgb=c;normal=normalize(normal+mat3(viewMatrix)*(vRt*n.x+cross(vec3(0.0,1.0,0.0),vRt)*n.y)*(1.0-smoothstep(10.0,50.0,rd)));}`;
const AFTER='#include <normal_fragment_maps>';
const VTX=v=>'attribute vec3 aRt;attribute vec2 aK;varying vec3 vRt;varying float vK,vWl;\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvRt=aRt;vK=aK.x;vWl=aK.y;');
// fasader: fönstren sitter en bit in i muren, sedda snett syns smygen. vNw = väggens riktning, SC = bildens skala mot meter
const FACV=v=>'flat varying vec3 vNw;\n'+v.replace('#include <begin_vertex>','#include <begin_vertex>\nvNw=normal;');
const FACH='flat varying vec3 vNw;\n';
const facade=(kind,shop)=>{const[b,f]=shop?[14.4,4.1]:kind===3?[5,6]:kind===4?[6,3.6]:kind===5?[2.5,3.3]:kind===7?[3.7,3.97]:[3.1,3.3],D=shop?.20:kind===4?.06:.13,br=kind===2;
  return`vec2 gUv=vUv,uX=dFdx(vUv),uY=dFdy(vUv);float gm=0.0,shd=1.0;{vec3 wT=normalize(cross(vec3(0.0,1.0,0.0),vNw)),V=normalize(vWp-cameraPosition);const vec2 SC=vec2(${(1/(4*b)).toFixed(5)},${(1/(shop?f:4*f)).toFixed(5)});
   float nf=1.0-smoothstep(.012,.05,length(vec2(length(vec2(uX.x,uY.x))/SC.x,length(vec2(uX.y,uY.y))/SC.y))*${(.12/D).toFixed(2)}*D0),m0=textureGrad(gMask,vUv,uX,uY).r;
   vec2 of=vec2(dot(V,wT),V.y)/max(dot(-V,vNw),.14)*SC*${D.toFixed(2)};float rev=0.0;gm=m0;
   if(nf>.01&&m0>.02){vec2 q=vUv+of;float m1=textureGrad(gMask,q,uX,uY).r;gUv=mix(vUv,q,step(.02,nf));rev=smoothstep(.55,.45,m1)*smoothstep(.45,.55,m0)*nf;gm=mix(m0,min(m0,m1),nf);
     float sn=dot(uSunD,vNw);if(sn>.03){vec2 s2=gUv+vec2(dot(uSunD,wT),uSunD.y)/sn*SC*${D.toFixed(2)};shd=1.0-.5*nf*smoothstep(.6,.4,textureGrad(gMask,s2,uX,uY).r);}}
   vec4 tx=textureGrad(map,gUv,uX,uY);vec2 wp=vec2(dot(vWp,wT),vWp.y);float wd=length(vWp-cameraPosition),wn=1.0-smoothstep(25.0,90.0,wd);
   TXC=tx.rgb;vec3 wall=tx.rgb;float w0=(1.0-m0)*(1.0-smoothstep(70.0,220.0,wd));vec3 pd=da(5.0,wp/3.4);pd=mix(pow(pd,vec3(1.3)),pow(dt(5.0,wp/.9),vec3(1.2)),.4);float st=texture2D(uNoise,vec2(wp.x*.11,wp.y*.012)).r;
   ${br?'float bk=smoothstep(.90,.96,min(tx.r,min(tx.g,tx.b)));wall*=mix(vec3(1.0),dt(6.0,wp/2.1),.75*w0*bk);':'wall*=mix(vec3(1.0),pd,.85*w0);'}
   wall*=mix(1.0,.82+.36*st,w0);wall=mix(wall,vec3(.80,.78,.74)*(.8+.35*smoothstep(.0,.6,-V.y+.3)),rev);
   diffuseColor.rgb*=wall*mix(1.0,shd,m0);
   vec2 bn=${br?'nt(6.0,wp/2.1)*bk':'nt(5.0,wp/3.4)*.8'}*(1.0-m0)*(1.0-smoothstep(8.0,40.0,wd));WNRM=mat3(viewMatrix)*(wT*bn.x+vec3(0.0,1.0,0.0)*bn.y);}`.replace('D0','1.0')};
const VAR='varying vec3 vRt;varying float vK,vWl;\n';

/* ---------- vägbana och trottoarer ---------- */
const old=(x,y)=>{const la=X.d.lat0+y/111320,lo=X.d.lon0+x/(111320*Math.cos(X.d.lat0*Math.PI/180));return la>59.3224&&la<59.3277&&lo>18.0655&&lo<18.0752}; // Gamla stans gränder: gatsten
const COB={kobenhavn:[[6290,6460],[7010,7480]],oslo:[[4960,5300]]}; // Amalienborg och Nyhavn, Karl Johans gate: gatsten, meter längs rundan
const cob=(x,y,s)=>X.id==='stockholm'?old(x,y):(COB[X.id]||[]).some(([a,b])=>s>a&&s<b);
function roadGeo(pts){ // pts: [x,y,h,tx,ty,s] från app.js. Spara dem: trottoarerna byggs när husen finns
  X.pts=pts;const v=[],uv=[],rt=[],k=[],idx=[];
  pts.forEach(([x,y,h,tx,ty,s],i)=>{const nx=-ty,ny=tx,c=(X.kbh?X.kbh.cob(s):cob(x,y,s))?1:0;for(const[o,dh]of[[-HALF,0],[0,.035],[HALF,0]]){v.push(x+nx*o,h+dh+.05,-(y+ny*o));uv.push(.5+o/10.4,s/8);rt.push(nx,0,-ny);k.push(c,0)}
    if(i<pts.length-1)for(let j=0;j<2;j++){const a=i*3+j,b=a+3;idx.push(a,b,a+1,a+1,b,b+1)}});
  return geo(v,uv,rt,k,idx)}
function geo(v,uv,rt,k,idx){const g=new T.BufferGeometry();for(const[n,a,s]of[['position',v,3],['uv',uv,2],['aRt',rt,3],['aK',k,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));g.setIndex(idx);g.computeVertexNormals();return g}
// rutnät över linjestycken; hit() ger avståndet från en punkt längs en riktning till närmaste vägg
function segments(polys){const G=new Map(),C=20;for(const P of polys)for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],n=Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/8)||1,w=[a[0],a[1],b[0],b[1]],s=new Set();
    for(let t=0;t<=n;t++)s.add(Math.floor((a[0]+(b[0]-a[0])*t/n)/C)*1e4+Math.floor((a[1]+(b[1]-a[1])*t/n)/C));for(const k of s)(G.get(k)||G.set(k,[]).get(k)).push(w)}
  return(x,y,dx,dy,max)=>{let m=max;const s=new Set();for(let t=0;t<=max+6;t+=6)for(const[p,q]of[[0,0],[-6,0],[6,0],[0,-6],[0,6]])s.add(Math.floor((x+dx*t+p)/C)*1e4+Math.floor((y+dy*t+q)/C));
    for(const k of s)for(const[ax,ay,bx,by]of G.get(k)||[]){const ex=bx-ax,ey=by-ay,D=dx*ey-dy*ex;if(Math.abs(D)<1e-6)continue;const t=((ax-x)*ey-(ay-y)*ex)/D,u=((ax-x)*dy-(ay-y)*dx)/D;if(t>0&&t<m&&u>=0&&u<=1)m=t}return m}}
function near(){const P=X.pts,G=new Map(),C=12;P.forEach((p,i)=>{const k=Math.floor(p[0]/C)*1e4+Math.floor(p[1]/C);(G.get(k)||G.set(k,[]).get(k)).push(i)});
  return(x,y)=>{let b=-1,m=400;const a=Math.floor(x/C),c=Math.floor(y/C);for(let i=a-1;i<=a+1;i++)for(let j=c-1;j<=c+1;j++)for(const k of G.get(i*1e4+j)||[]){const q=(P[k][0]-x)**2+(P[k][1]-y)**2;if(q<m){m=q;b=k}}return b}}
function walks(polys){
  const P=X.pts,n=P.length,ray=segments(polys),nr=near(),F=[0,.02,.25,.5,.75,1],W=[[],[]],v=[],uv=[],rt=[],k=[],idx=[];
  const inn=(L,s,m)=>(L||[]).some(([a,b])=>s>a*10-m&&s<b*10+m),up=P.map(([x,y,h,,,s])=>inn(X.dk,s,0)&&h-X.terrainH(x,y)>1.2),bridge=(s,i)=>inn(X.br,s,15)||up.slice(Math.max(0,i-5),i+6).some(Boolean);
  for(const side of[-1,1]){const w=W[side<0?0:1];
    P.forEach(([x,y,h,tx,ty,s],i)=>{const nx=-ty*side,ny=tx*side,br=bridge(s,i);let d=br?99:ray(x+nx*1.5,y+ny*1.5,nx,ny,21)+1.5,hit=d<22.4;if(hit&&d<HALF+.5)d=HALF+.5;let o=hit?d+.3:br?5.25:5.7;
      // i en innerkurva får bandet inte vika sig, och det slutar där en annan del av rundan ligger närmare
      const e=br?7:2,a=P[Math.max(0,i-e)],b=P[Math.min(n-1,i+e)],cv=(a[3]*b[4]-a[4]*b[3])*side/(STEP*2*e);if(cv>1e-4)o=Math.min(o,.85/cv);
      for(let q=HALF+.6;q<o;q+=1){const m=nr(x+nx*q,y+ny*q);if(m>=0&&Math.abs(P[m][2]-h)<4&&Math.abs(m-i)*STEP>q+22&&Math.abs(m-i)*STEP<X.d.total-q-22){o=Math.max(HALF+.02,q-1);hit=false;break}}
      w.push({x,y,h,nx,ny,o:Math.max(o,HALF+.02),cap:hit||br?99:o<5.69?o:99,d:hit?d:99,br,s,c:cob(x,y,s)?1:0})});
    // där husraden tar slut smalnar trottoaren av mjukt i stället för att sluta tvärt
    const hit=w.map(p=>p.d<90?1:0),o0=w.map(p=>p.o),h0=hit.slice();w.forEach((p,i)=>{if(h0[i]||p.br)return;for(let e=-10;e<=10;e++)if(h0[i+e]){const l=Math.abs(e);p.o=Math.max(p.o,Math.min(p.cap,o0[i+e]-l*1.5));hit[i]=Math.max(hit[i],1-l/11)}});
    w.forEach((p,i)=>{p.H=F.map(f=>{const o=HALF+(p.o-HALF)*f,top=p.h+.05+KERB;if(f===0||p.br)return top;const t=X.terrainH(p.x+p.nx*o,p.y+p.ny*o)+.07,q=o-HALF;return Math.max(t,top-Math.min((.30-.20*hit[i])*q,Math.max(0,top-t)*Math.min(1,q/(2+2*hit[i]))))})});
    const base=v.length/3,R=F.length+3;
    w.forEach((p,i)=>{const put=(o,y,u,l)=>{v.push(p.x+p.nx*o,y,-(p.y+p.ny*o));uv.push(u,p.s);rt.push(p.nx,0,-p.ny);k.push(p.c,l)};
      put(HALF,p.h-.1,-.12,9);F.forEach((f,j)=>{const o=HALF+(p.o-HALF)*f;put(o,p.H[j],o-HALF,p.d<90?p.d-o:9)});const e=p.H[F.length-1];put(p.o,e,p.o-HALF,-5);put(p.o+.02,e-(p.br?.35:2.2),p.o-HALF,-5);
      if(i<n-1)for(let j=0;j<R-1;j++){const a=base+i*R+j,b=a+R;side>0?idx.push(a,b,a+1,a+1,b,b+1):idx.push(a,a+1,b,a+1,b+1,b)}})}
  // kantstenens lodräta sida ska ha egen normal: dela ytorna där
  const g0=geo(v,uv,rt,k,idx),g=g0.toNonIndexed();{const N=g0.attributes.normal,I=g0.index.array,R=F.length+3,q=g.attributes.normal,p=g.attributes.position,A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();for(let i=0;i<I.length;i+=3){const j=Math.min(I[i]%R,I[i+1]%R,I[i+2]%R);
    if(j===0||j===R-2||true){A.fromBufferAttribute(p,i);B.fromBufferAttribute(p,i+1).sub(A);C.fromBufferAttribute(p,i+2).sub(A);B.cross(C).normalize();for(let e=0;e<3;e++){const flat=j===0||j===R-2;flat?q.setXYZ(i+e,B.x,B.y,B.z):q.setXYZ(i+e,0,1,0)}}}}
  X.walk=(x,y)=>{const i=nr(x,y);if(i<0)return null;const p=P[i],l=(x-p[0])*-p[4]+(y-p[1])*p[3],w=W[l<0?0:1][i],o=Math.abs(l);if(o<HALF||o>w.o)return null;const t=(o-HALF)/(w.o-HALF);let j=1;while(j<F.length-1&&F[j]<t)j++;return w.H[j-1]+(w.H[j]-w.H[j-1])*(t-F[j-1])/(F[j]-F[j-1])};
  X.wid=(i,side)=>W[side<0?0:1][i];return g}
return{load,begin,GLSL,TERR,ROAD,WALK,facade,FACV,FACH,AFTER,VTX,VAR,roadGeo,walks,geo,HALF,get on(){return !!X}}})();
