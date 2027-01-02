/* Natur för bergen och skogen: finare terräng längs vägen, mark och klippor med fototexturer, barrträd, gräs, stenar, räcken och murar.
   Används av gfx.js på alla rutter som inte är städer. app.js anropar terrain, road och props när världen byggs; grund(x,y) är markens höjd.
   data/barr.* = träd och grästuva, data/natur.webp och naturh.webp = berg och skogsmark. Byggs av tools/natur. */
const NAT=(()=>{
let T,X,U,hook,A=null,F=null;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
let seed=3;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const hsh=(i,j)=>{const s=Math.sin(i*127.1+j*311.7)*43758.5453;return s-Math.floor(s)};
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y),q=t=>t*t*(3-2*t),u=q(x-i),v=q(y-j);return mix(mix(hsh(i,j),hsh(i+1,j),u),mix(hsh(i,j+1),hsh(i+1,j+1),u),v)*2-1};
async function load(){if(A)return A;const j=u=>fetch(u).then(r=>{if(!r.ok)throw Error(u);return r}),im=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=u});
  const[tj,tb,ti,n,nh]=await Promise.all([j('data/barr.json').then(r=>r.json()),j('data/barr.bin').then(r=>r.arrayBuffer()),im('data/barr.webp'),im('data/natur.webp'),im('data/naturh.webp')]);return A={tj,tb,ti,n,nh}}

/* ---------- rutternas växtlighet ----------
   snow = det vita är snö (annars ljus kalksten), aker = det bruna är åkrar. t = trädslag i skogen [sort, andel], sort: 0 lind 1 ek 2 björk 3 gran 4 tall 5 smågran. o = enstaka träd i det öppna, w = mur eller räcke */
const CFG={
 adh:{t:[[3,.55],[5,.15],[0,.18],[2,.12]],o:[0,5],w:'r',snow:1},stelvio:{t:[[3,.62],[5,.22],[4,.16]],o:[5,3],w:'m',snow:1},ventoux:{t:[[1,.38],[4,.42],[0,.20]],o:[1,4],w:'r'},
 tourmalet:{t:[[0,.34],[1,.2],[3,.3],[2,.16]],o:[0,2],w:'r'},galibier:{t:[[3,.5],[5,.5]],o:[5],w:'r'},giau:{t:[[3,.62],[5,.24],[4,.14]],o:[5,3],w:'m'},mortirolo:{t:[[1,.24],[0,.26],[3,.34],[2,.16]],o:[0,3],w:'m'},
 tremalzo:{t:[[1,.3],[0,.24],[3,.28],[4,.18]],o:[1,5]},hellas:{t:[[4,.42],[3,.34],[2,.15],[5,.09]],o:[2,4],forest:1},velamsund:{t:[[3,.42],[4,.34],[2,.14],[5,.10]],o:[2,4],forest:1},
 hammarby:{t:[[4,.34],[2,.28],[1,.2],[3,.18]],o:[2,1]},namur:{t:[[0,.4],[1,.42],[2,.18]],o:[0,1]},
 koppenberg:{t:[[1,.4],[0,.38],[2,.22]],o:[0,1],aker:1},tabor:{t:[[1,.34],[0,.3],[2,.2],[3,.16]],o:[0,2],aker:1},
 flandern:{t:[[1,.36],[0,.42],[2,.22]],o:[0,2],aker:1},ardennerna:{t:[[1,.42],[0,.3],[3,.16],[2,.12]],o:[0,1],w:'r',aker:1},
 valkenburg:{t:[[1,.4],[0,.42],[2,.18]],o:[0,1],w:'r',aker:1},annecy:{t:[[0,.36],[1,.26],[3,.24],[2,.14]],o:[0,2],w:'r',aker:1}};
const SURF={road:{hw:3.4,pl:6.3,dip:.32,cut:1.05,fill:.72,clear:7.6},gravel:{hw:2.9,pl:4.0,dip:.17,cut:1.15,fill:.8,clear:4.6},trail:{hw:1.2,pl:1.75,dip:.11,cut:.9,fill:.7,clear:2.5}};
let C,K;
function begin(t,x,u,h){T=t;X=x;U=u;hook=h;seed=3;F=null;C=CFG[X.id]||CFG.adh;K=SURF[X.surf]||SURF.road}

/* ---------- mark ----------
   ground() ger färg och buckla för en punkt: satellitbilden säger vad det är, fototexturerna hur det ser ut nära */
const GLSL=`uniform float uSize,uForest,uSno,uAker;
vec3 tri(float l,vec3 p,vec3 w){vec3 c=dt(l,vec2(p.x,-p.z))*w.y;if(w.x>.02)c+=dt(l,vec2(p.z,p.y))*w.x;if(w.z>.02)c+=dt(l,p.xy)*w.z;return c;}
vec3 triN(float l,vec3 p,vec3 w){vec2 a=nt(l,vec2(p.x,-p.z)),b=nt(l,vec2(p.z,p.y)),c=nt(l,p.xy);return vec3(a.x,0.0,-a.y)*w.y+vec3(0.0,b.y,b.x)*w.x+vec3(c.x,c.y,0.0)*w.z;}
vec3 ground(vec3 p,vec3 N,float gd,out vec3 dn){
  vec2 gp=vec2(p.x,-p.z),su=gp/uSize+.5;dn=vec3(0.0);
  float n0=texture2D(uNoise,gp*.0041).r,n1=texture2D(uNoise,gp*.017).r,n2=texture2D(uNoise,gp*.071).r;
  vec3 sc=textureLod(map,su+(vec2(n2,n1)-.5)*(5.0/uSize),1.0).rgb;float lu=dot(sc,vec3(.3,.6,.1))+.002;
  float gs=(sc.g-sc.r)/lu,st=1.0-N.y;
  float gr=smoothstep(-.07,.20,gs+(n1-.5)*.22+(n2-.5)*.14)*(1.0-smoothstep(.34,.50,lu)),fo=uForest>.5?1.0:gr*smoothstep(.085,.035,lu+(n1-.5)*.02);
  float ro=smoothstep(.20,.40,st+(n2-.5)*.20+(n1-.5)*.12-gr*.06),snow=smoothstep(.50,.68,lu)*(1.0-gr);
  vec3 w=pow(abs(N),vec3(4.0));w/=w.x+w.y+w.z;
  // färg efter typ, dragen mot satellitbildens ton så att landskapet hänger ihop på håll
  vec3 tone=clamp(sc/lu,0.0,2.2);
  vec3 cg=mix(vec3(.078,.115,.030),vec3(.150,.155,.058),clamp(n1*.75+lu*2.2-.12,0.0,1.0))*mix(vec3(1.0),tone,.35)*(.82+.45*n0),
       cf=mix(vec3(.060,.046,.028),vec3(.045,.066,.020),smoothstep(.50,.66,n2*.6+n1*.4)),
       cs=mix(vec3(.21,.19,.16),sc,.65)*(.85+.3*n1),cr=mix(vec3(.235,.225,.210),sc*mix(1.6,1.0,smoothstep(.06,.25,lu)),.45)*(.78+.5*n0);
  cs=mix(cs,mix(vec3(.125,.084,.050),vec3(.27,.215,.105),smoothstep(.10,.30,lu+(n0-.5)*.2))*mix(vec3(1.0),tone,.25)*(.8+.4*n1),uAker);
  vec3 sv=mix(vec3(.37,.345,.295)*(.72+.45*n1),min(sc,vec3(.80)),uSno);sv=mix(sv,cs,uAker); // kalksten, snö eller stubbåker
  float near=1.0-smoothstep(30.0,170.0,gd),mid=1.0-smoothstep(500.0,2600.0,gd);
  vec3 q=p/2.6,flat3=vec3(0.0,1.0,0.0);
  vec3 tg=vec3(1.0),tr=vec3(1.0);
  if(near>.003){
    vec3 a=da(3.0,gp/2.6),f=da(5.0,gp/2.3),s=da(4.0,gp/2.4);
    tg=mix(mix(s,a,gr),f,fo);
    // grässtrån sticker upp ur gruset i fläckar
    tg=mix(vec3(1.0),tg,near);}
  if(ro>.003||snow>.003)tr=mix(vec3(1.0),tri(1.0,p/5.5,w),near)*mix(vec3(1.0),tri(1.0,p/27.0,w),.75)*mix(vec3(1.0),tri(1.0,p/190.0,w),.7);
  vec3 c=mix(mix(cs,cg,gr),cf,fo)*tg;
  c*=mix(1.0,.70+.6*n2,.55*mid)*mix(1.0,dt(3.0,gp/31.0).g,.55);
  c=mix(c,cr*tr,ro);c=mix(c,sv*mix(1.0,tr.g*tg.g,mix(1.0,.5,uSno)),snow*(1.0-ro*.6));
  c=mix(mix(mix(sc,min(sc,vec3(.52,.49,.43)),1.0-uSno),c,.72),c,near);                       // långt bort väger satellitbilden mer
  if(uQ>.5&&near>.01){vec3 rn=triN(1.0,p/5.5,w)*1.2+triN(1.0,p/27.0,w)*.5;vec2 g=mix(nt(4.0,gp/2.4),nt(3.0,gp/2.6),gr);g=mix(g,nt(5.0,gp/2.3),fo);dn=mix(vec3(g.x,0.0,-g.y),rn,ro)*(1.0-smoothstep(14.0,110.0,gd));}
  if(ro>.003)dn+=triN(1.0,p/190.0,w)*.55*ro+triN(1.0,p/27.0,w)*.4*ro*mid;
  c*=1.0-.34*smoothstep(.52,.72,texture2D(uNoise,gp*.00042+uT*.00055).r)*smoothstep(150.0,700.0,gd)*(1.0-uRain); // molnskuggor över dalen
  return c;}`;
const TERR=`{vec3 gN=inverseTransformDirection(normal,viewMatrix),gdn;float gd=length(vWp-cameraPosition);diffuseColor.rgb=ground(vWp,gN,gd,gdn);normal=normalize(normal+mat3(viewMatrix)*gdn);}`;
const WETG='#include <output_fragment>\ngl_FragColor.rgb*=1.0-uWet*.26;';
const uni=(sh,size)=>{sh.uniforms.uSize={value:size};sh.uniforms.uForest={value:C.forest?1:0};sh.uniforms.uSno={value:C.snow?1:0};sh.uniforms.uAker={value:C.aker?1:0};return''};
// ground() läser satellitbilden och måste därför stå efter att map är deklarerad
const mapless=f=>f.replace('#include <map_pars_fragment>','#include <map_pars_fragment>\n'+GLSL+'\n').replace('#include <map_fragment>','');
const mark=(m,size)=>hook(m,'natmark',(f,sh)=>uni(sh,size)+mapless(f).replace(MARK.AFTER,MARK.AFTER+'\n'+TERR).replace('#include <output_fragment>',WETG));

/* ---------- terräng ----------
   Höjddatan har en punkt var 8:e till 39:e meter. Rutorna närmast vägen byts mot ett rutnät på cirka 3 m där vägen skärs in
   i sluttningen med slänt åt båda håll, som ett riktigt vägbygge. Resten delas i 64 bitar så att bara det som syns ritas. */
function terrain(o){ // {dem,N,size,tex,odem,oimg,osz,mask}
  const{dem,N,size}=o,d=X.d,cell=size/(N-1),n=clamp(Math.round(cell/(X.surf==='trail'?1.7:2.9)),2,14),fs=cell/n,FN=(N-1)*n,RAD=X.surf==='trail'?13:X.surf==='gravel'?22:27;
  const fine=new Map(),key=(i,j)=>j*N+i,lat=new Map(),LK=FN+1; // lat: höjdgränser per finpunkt [lägst,högst,avstånd,väghöjd]
  const pts=X.pts,gx=x=>(x/size+.5)*FN,gy=y=>(.5-y/size)*FN;
  for(let i=0;i<pts.length;i++){const[x,y,h,tx,ty]=pts[i],a=pts[Math.max(0,i-1)],b=pts[Math.min(pts.length-1,i+1)],gr=(b[2]-a[2])/(Math.hypot(b[0]-a[0],b[1]-a[1])||1),cx=gx(x),cy=gy(y),r=RAD/fs,r2=RAD*RAD;
    for(let v=Math.max(0,Math.ceil(cy-r));v<=Math.min(FN,cy+r);v++)for(let u=Math.max(0,Math.ceil(cx-r));u<=Math.min(FN,cx+r);u++){const dx=(u-cx)*fs,dy=(cy-v)*fs,q=dx*dx+dy*dy;if(q>r2)continue;
      const al=dx*tx+dy*ty,D=Math.abs(al)<2?Math.abs(dy*tx-dx*ty):Math.sqrt(q),H=h+gr*clamp(al,-2,2)-K.dip,e=Math.max(0,D-K.pl),k=v*LK+u;let c=lat.get(k);if(!c)lat.set(k,c=[-1e9,1e9,1e9,0]);
      const lo=H-K.fill*e,hi=H+K.cut*e;if(lo>c[0])c[0]=lo;if(hi<c[1])c[1]=hi;if(D<c[2]){c[2]=D;c[3]=H}}}
  const cb=(p,q,r,s,t)=>.5*(2*q+(r-p)*t+(2*p-5*q+4*r-s)*t*t+(3*q-p-3*r+s)*t*t*t),g=(i,j)=>dem[clamp(j,0,N-1)*N+clamp(i,0,N-1)];
  const bic=(x,y)=>{const i=Math.min(N-2,Math.floor(x)),j=Math.min(N-2,Math.floor(y)),t=x-i,R=k=>cb(g(i-1,j+k),g(i,j+k),g(i+1,j+k),g(i+2,j+k),t);return cb(R(-1),R(0),R(1),R(2),y-j)};
  const lin=(x,y)=>{const i=Math.min(N-2,Math.floor(x)),j=Math.min(N-2,Math.floor(y)),t=x-i,u=y-j;return(g(i,j)*(1-t)+g(i+1,j)*t)*(1-u)+(g(i,j+1)*(1-t)+g(i+1,j+1)*t)*u};
  // vilka rutor behöver finnätet
  for(const k of lat.keys()){const u=k%LK,v=(k-u)/LK;for(const a of[0,-1])for(const b of[0,-1]){const i=Math.floor(u/n)+(u%n?0:a),j=Math.floor(v/n)+(v%n?0:b);if(i>=0&&j>=0&&i<N-1&&j<N-1&&!fine.has(key(i,j)))fine.set(key(i,j),null)}}
  const isF=(i,j)=>fine.has(key(i,j)),bump=C.forest?.28:.5;
  const Hc=new Map(),H=(u,v)=>{const k=v*LK+u;let h=Hc.get(k);if(h!==undefined)return h;const x=u/n,y=v/n,ox=u%n===0,oy=v%n===0;
    // på gränsen mot det grova nätet måste höjden följa dess raka kant
    const i=Math.min(N-2,Math.floor(x)),j=Math.min(N-2,Math.floor(y));let edge=!isF(i,j);if(ox&&x>0&&!isF(i-1,j))edge=true;if(oy&&y>0&&!isF(i,j-1))edge=true;if(ox&&oy&&x>0&&y>0&&!isF(i-1,j-1))edge=true;
    if(edge)h=lin(x,y);else{h=bic(x,y);const c=lat.get(k),wx=(x/(N-1)-.5)*size,wy=(.5-y/(N-1))*size,D=c?c[2]:99,sl=Math.min(1,Math.abs(g(i+1,j)-g(i,j))/cell+Math.abs(g(i,j+1)-g(i,j))/cell);
      h+=(vn(wx*.11,wy*.11)*.65+vn(wx*.31,wy*.31)*.35)*bump*(.5+1.6*sl)*sm(K.pl+.5,K.pl+7,D);
      if(c){if(D<K.pl)h=c[3];else h=c[0]>c[1]?(c[0]+c[1])/2:clamp(h,c[0],c[1])}}
    Hc.set(k,h);return h};
  const NB=8,cs=(N-1)/NB,ch=Array.from({length:NB*NB},()=>({ix:[],v:[],nr:[],uv:[],fi:[]}));
  for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const c=ch[Math.min(NB-1,Math.floor(j/cs))*NB+Math.min(NB-1,Math.floor(i/cs))],a=j*N+i;
    if(!isF(i,j)){c.ix.push(a,a+N,a+1,a+N,a+N+1,a+1);continue}
    const q=new Float32Array((n+1)*(n+1)),o0=c.v.length/3;
    for(let v=0;v<=n;v++)for(let u=0;u<=n;u++){const U0=i*n+u,V0=j*n+v,h=H(U0,V0);q[v*(n+1)+u]=h;const hw=(a,b)=>{a=clamp(a,0,FN);b=clamp(b,0,FN);const ii=Math.min(N-2,Math.floor(a/n)),jj=Math.min(N-2,Math.floor(b/n));return isF(ii,jj)||a%n===0&&ii>0&&isF(ii-1,jj)||b%n===0&&jj>0&&isF(ii,jj-1)?H(a,b):lin(a/n,b/n)};
      const nx=hw(U0-1,V0)-hw(U0+1,V0),nz=hw(U0,V0-1)-hw(U0,V0+1),l=Math.hypot(nx,2*fs,nz);c.v.push((U0/FN-.5)*size,h,(V0/FN-.5)*size);c.nr.push(nx/l,2*fs/l,nz/l);c.uv.push(U0/FN,1-V0/FN);
      if(u<n&&v<n){const e=o0+v*(n+1)+u,w=n+1;c.fi.push(e,e+w,e+1,e+w,e+w+1,e+1)}}
    fine.set(key(i,j),q)}
  F={fine,n,N,size,dem,lat,LK,FN,fs};
  const geo=new T.PlaneGeometry(size,size,N-1,N-1);geo.rotateX(-Math.PI/2);const pos=geo.attributes.position;for(let i=0;i<pos.count;i++)pos.setY(i,dem[i]);geo.computeVertexNormals();
  const m=new T.MeshLambertMaterial({map:o.tex}),mat=o.mask?GFX.water(m,o.mask):mark(m,size);
  const add=(b,k)=>{const x=((k%NB+.5)/NB-.5)*size,z=((Math.floor(k/NB)+.5)/NB-.5)*size;b.computeBoundingSphere();const e=new T.Mesh(b,mat);e.receiveShadow=true;e.userData.noenv=1;X.scene.add(e);return e};
  const P=pos.array;ch.forEach((c,k)=>{
    if(c.ix.length){const b=new T.BufferGeometry();b.setAttribute('position',pos);b.setAttribute('normal',geo.attributes.normal);b.setAttribute('uv',geo.attributes.uv);b.setIndex(c.ix);
      let lo=1e9,hi=-1e9;for(const i of c.ix){const y=P[i*3+1];if(y<lo)lo=y;if(y>hi)hi=y}const w=size/NB*.72;b.boundingSphere=new T.Sphere(new T.Vector3(((k%NB+.5)/NB-.5)*size,(lo+hi)/2,((Math.floor(k/NB)+.5)/NB-.5)*size),Math.hypot(w,(hi-lo)/2));
      const e=new T.Mesh(b,mat);e.receiveShadow=true;e.userData.noenv=1;X.scene.add(e)}
    if(c.fi.length){const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(c.v,3));b.setAttribute('normal',new T.Float32BufferAttribute(c.nr,3));b.setAttribute('uv',new T.Float32BufferAttribute(c.uv,2));b.setIndex(c.fi);add(b,k)}});
  // ända till horisonten
  const on=200,og=new T.PlaneGeometry(o.osz,o.osz,on-1,on-1);og.rotateX(-Math.PI/2);const op=og.attributes.position;for(let i=0;i<op.count;i++){let h=o.odem[i]/2-500;if(Math.max(Math.abs(op.getX(i)),Math.abs(op.getZ(i)))<size/2-cell)h-=60;op.setY(i,h)}
  og.computeVertexNormals();const ot=new T.Mesh(og,mark(new T.MeshLambertMaterial({map:o.otex}),o.osz));ot.userData.noenv=1;X.scene.add(ot);
  const cv=document.createElement('canvas'),q=cv.width=cv.height=1024,c2=cv.getContext('2d',{willReadFrequently:true});c2.drawImage(o.img,0,0,q,q);F.px=c2.getImageData(0,0,q,q).data;
  if(o.mask){c2.drawImage(o.mask,0,0,q,q);F.wx=c2.getImageData(0,0,q,q).data}}
// markens höjd, exakt som den ritas
function grund(x,y){const{fine,n,N,size,dem}=F,fx=clamp((x/size+.5)*(N-1),0,N-1.001),fy=clamp((.5-y/size)*(N-1),0,N-1.001),i=Math.floor(fx),j=Math.floor(fy),q=fine.get(j*N+i);
  const tri=(a,b,c,d,u,v)=>u+v<1?a+(b-a)*u+(c-a)*v:d+(c-d)*(1-u)+(b-d)*(1-v);
  if(!q)return tri(dem[j*N+i],dem[j*N+i+1],dem[(j+1)*N+i],dem[(j+1)*N+i+1],fx-i,fy-j);
  const u=(fx-i)*n,v=(fy-j)*n,a=Math.min(n-1,Math.floor(u)),b=Math.min(n-1,Math.floor(v)),w=n+1,k=b*w+a;return tri(q[k],q[k+1],q[k+w],q[k+w+1],u-a,v-b)}
// avstånd till vägen, 99 när den är långt borta
const roadD=(x,y)=>{const c=F.lat.get(Math.round((.5-y/F.size)*F.FN)*F.LK+Math.round((x/F.size+.5)*F.FN));return c?c[2]:99};
const lnr=v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4};
function sat(x,y){const a=clamp(Math.round((x/F.size+.5)*1023),0,1023),b=clamp(Math.round((.5-y/F.size)*1023),0,1023),k=(b*1024+a)*4,r=lnr(F.px[k]),g=lnr(F.px[k+1]),bl=lnr(F.px[k+2]),lu=r*.3+g*.6+bl*.1+.002;return{lu,gr:lu>.42?-1:(g-r)/lu,wet:F.wx?F.wx[k]>90:false}}

/* ---------- väg med vägren ---------- */
const PROF=[[-6.4,-.95],[-5.5,-.17],[-4.5,-.04],[-3.4,0],[0,.03],[3.4,0],[4.5,-.04],[5.5,-.17],[6.4,-.95]];
// kb = sträckor med kullersten, [[från, till], ...] i meter
const onKb=(kb,s)=>kb&&kb.some(([a,b])=>s>=a&&s<=b)?1:0;
function roadGeo(pts,kb,PR=PROF){const v=[],uv=[],rt=[],k=[],idx=[],C0=PR.length;
  pts.forEach(([x,y,h,tx,ty,s],i)=>{const nx=-ty,ny=tx,q=onKb(kb,s);for(const[o,dh]of PR){v.push(x+nx*o,h+dh+.05,-(y+ny*o));uv.push(o,s);rt.push(nx,0,-ny);k.push(q,0)}
    if(i<pts.length-1)for(let j=0;j<C0-1;j++){const a=i*C0+j,b=a+C0;idx.push(a,b,a+1,a+1,b,b+1)}});
  const g=new T.BufferGeometry();for(const[n,a,s]of[['position',v,3],['uv',uv,2],['aRt',rt,3],['aK',k,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,s));g.setIndex(idx);g.computeVertexNormals();return g}
// uv = meter: tvärs från mitten, längs vägen
const ROAD=`float rl=vUv.x,rs=vUv.y,rd=length(vWp-cameraPosition),onR;{
  vec2 gp=vec2(vWp.x,-vWp.z);float aa=max(fwidth(rl),.004),as=max(fwidth(rs),.004),n1=texture2D(uNoise,gp*.05).r,n2=texture2D(uNoise,gp*.31).r,n3=texture2D(uNoise,gp*.011).r,al=abs(rl);
  vec3 dn,gN=inverseTransformDirection(normal,viewMatrix),g=ground(vWp,normalize(gN+vec3(0.0,1.5,0.0)),rd,dn);
  // asfalten: blekt av solen, mörkare lagningar, tjärade sprickor
  vec3 c=max(dt(0.0,gp/3.0),vec3(.76-.40*smoothstep(.64,.78,n1)))*mix(vec3(.098,.097,.096),vec3(.150,.146,.140),n3)*(.84+.32*n1);
  c*=1.0+.12*exp(-pow((al-1.65)/.5,2.0));
  vec2 pc=vec2(floor(rs/23.0),step(0.0,rl));float ph=hsh(pc);
  if(ph<.34){float a=3.0+ph*24.0,b=a+4.0+hsh(pc+7.0)*10.0,ps=mod(rs,23.0),l0=.3+hsh(pc+3.0)*.8,l1=l0+1.1+hsh(pc+5.0)*1.3,ins=smoothstep(a-as,a+as,ps)*(1.0-smoothstep(b-as,b+as,ps))*smoothstep(l0-aa,l0+aa,al)*(1.0-smoothstep(l1-aa,l1+aa,al));
    float ed=ins*(1.0-smoothstep(.02,.06+aa,min(min(ps-a,b-ps),min(al-l0,l1-al))));c=mix(c,c*(.66+.25*hsh(pc+9.0)),ins);c*=1.0-.45*ed;}
  float cr=abs(rl-(texture2D(uNoise,vec2(rs*.013,floor(rs/61.0)*.37)).r-.5)*5.0);c*=1.0-.6*(1.0-smoothstep(.012,.03+aa,cr))*step(.72,hsh(vec2(floor(rs/61.0),4.0))); // slingrande tjärfog
  float wear=smoothstep(.20,.55,n2*.6+dt(0.0,gp/3.0).r*.32),dash=lin1(rl,.06,aa)*smoothstep(-as,as,3.0-mod(rs,9.0))*smoothstep(-as,as,mod(rs,9.0)),ln=max(dash,lin1(al-3.0,.055,aa));
  c=mix(c,vec3(.60,.60,.57),ln*(.40+.55*wear));
  // kullersten, rundad mot kanterna och med jord i fogarna
  vec2 kq=vec2(rl,rs)/1.9,km=vec2(0.0);if(vK>.002){vec3 k=dt(2.0,kq)*vec3(.165,.155,.142)*(.70+.6*n1);k=mix(k,k*vec3(.70,.64,.52),smoothstep(1.7,3.2,al+n2*.5));c=mix(c,k,vK);km=nt(2.0,kq);}
  // kanten smulas sönder: grus och sedan gräs
  float ed=3.36+(n2-.5)*.30+(n1-.5)*.16;onR=1.0-smoothstep(ed-.02-aa,ed+.02+aa,al);
  vec3 gv=da(4.0,gp/1.9)*vec3(.180,.168,.145)*(.85+.3*n1);float gg=smoothstep(3.7,4.7,al+(n2-.5)*1.5+(n1-.5)*1.3);
  vec3 sh=mix(gv,g,gg);sh*=1.0-.35*exp(-max(al-ed,0.0)*7.0);
  c=mix(c,c*vec3(.80,.76,.69),smoothstep(2.5,3.3,al+n2*.3));
  diffuseColor.rgb=mix(sh,c,onR);vec2 n=mix(mix(nt(4.0,gp/1.9),nt(3.0,gp/2.6),gg),nt(0.0,gp/3.0),onR);
  vec3 nw=mix(vec3(n.x,0.0,-n.y),vRt*km.x+cross(vec3(0.0,1.0,0.0),vRt)*km.y,vK*onR);
  normal=normalize(normal+mat3(viewMatrix)*nw*(1.0-smoothstep(12.0,60.0,rd)));}`;
// kullersten ovanpå en crossbanas lera, kanten försvinner ner i jorden
const STEN=`{float rl=vUv.x,rs=vUv.y,rd=length(vWp-cameraPosition);vec2 gp=vec2(vWp.x,-vWp.z),q=vec2(rl,rs)/1.9;float n1=texture2D(uNoise,gp*.05).r,n2=texture2D(uNoise,gp*.31).r,al=abs(rl);
  vec3 k=dt(2.0,q)*vec3(.165,.155,.142)*(.70+.6*n1);k=mix(k,k*vec3(.66,.56,.42),smoothstep(.9,2.0,al+n2*.5));diffuseColor.rgb=k;diffuseColor.a=vK*(1.0-smoothstep(1.75,2.15,al+(n2-.5)*.7));if(diffuseColor.a<.02)discard;
  vec2 m=nt(2.0,q);normal=normalize(normal+mat3(viewMatrix)*(vRt*m.x+cross(vec3(0.0,1.0,0.0),vRt)*m.y)*(1.0-smoothstep(12.0,60.0,rd)));}`;
function sten(pts,kb){
  const m=hook(new T.MeshLambertMaterial({color:0xffffff,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-5,polygonOffsetUnits:-5}),'natsten',f=>MARK.VAR+f.replace(MARK.AFTER,MARK.AFTER+'\n'+STEN).replace('#include <output_fragment>',WETG),MARK.VTX);
  m.defines={USE_UV:''};
  for(const[a,b]of kb){const o=new T.Mesh(roadGeo(pts.filter(p=>p[5]>=a-5&&p[5]<=b+5),kb,[[-2.3,0],[0,.02],[2.3,0]]),m);o.receiveShadow=true;o.userData.noenv=1;X.scene.add(o)}}
function road(pts,sat,kb){
  const m=hook(new T.MeshLambertMaterial({map:sat,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),'natvag',(f,sh)=>MARK.VAR+uni(sh,X.d.size)+mapless(f).replace(MARK.AFTER,MARK.AFTER+'\n'+ROAD).replace('#include <output_fragment>',`#include <output_fragment>
    if(uWet>.01){vec3 vd=normalize(vWp-cameraPosition);float n=texture2D(uNoise,vWp.xz*.035).r*.65+texture2D(uNoise,vWp.xz*.17).r*.35,pd=smoothstep(.52,.76,n)*uWet*onR;
      vec2 rp=(texture2D(uNoise,vWp.xz*.9+uT*.35).rg-.5)*(.03+.10*uRain)*(1.0-.4*pd);vec3 nn=normalize(vec3(rp.x,1.0,rp.y));float fr=.04+.96*pow(1.0-max(dot(-vd,nn),0.0),4.0);vec3 rd2=reflect(vd,nn);rd2.y=abs(rd2.y)*.8+.02;
      gl_FragColor.rgb*=mix(1.0,mix(.62,.44,pd),uWet);gl_FragColor.rgb=mix(gl_FragColor.rgb,mix(envAt(rd2,3.6)*.55,envAt(rd2,1.6)*.8,pd),min(.6,fr*(.5+.5*pd))*uWet*onR);}`),MARK.VTX);
  // i bitar om 500 m så att bara det som syns ritas
  const S=200;for(let a=0;a<pts.length-1;a+=S){const o=new T.Mesh(roadGeo(pts.slice(a,a+S+1),kb),m);o.receiveShadow=true;o.userData.noenv=1;X.scene.add(o)}}
// leran och pölarna speglar den riktiga himlen i stället för en ritad
const mud=m=>{m.envMap=null;m.transparent=true;return hook(m,'natlera',f=>f.replace('#include <output_fragment>',`#include <output_fragment>
  {vec3 vd=normalize(vWp-cameraPosition),wn=inverseTransformDirection(normal,viewMatrix);wn=normalize(mix(vec3(0.0,1.0,0.0),wn,.6));vec3 rd=reflect(vd,wn);rd.y=abs(rd.y)+.03;float fr=.06+.94*pow(1.0-max(dot(-vd,wn),0.0),3.0),k=clamp(specularStrength*1.1+uWet*.25,0.0,1.0);vec3 ev=envAt(normalize(rd),2.2);ev=mix(ev,vec3(dot(ev,vec3(.3,.6,.1))),.85);
   gl_FragColor.rgb*=1.0-uWet*.2;gl_FragColor.rgb=mix(gl_FragColor.rgb,ev*${C.forest?'.5':'.75'},k*(.12+.75*fr));}`)
  // lerans kant flyter ut i gräset i stället för att sluta tvärt
  .replace(MARK.AFTER,MARK.AFTER+`
  {float e=abs(vUv.x-.5)*2.0,n=texture2D(uNoise,vWp.xz*.23).r*.6+texture2D(uNoise,vWp.xz*.9).r*.4;diffuseColor.rgb=mix(vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),diffuseColor.rgb,.70)*vec3(1.05,1.0,.92);diffuseColor.a=1.0-smoothstep(.62,.86,e+(n-.5)*.5);if(diffuseColor.a<.02)discard;}`))};
const puddle=m=>{m.envMap=null;m.specular.set(0);return hook(m,'natpol',f=>f.replace('#include <output_fragment>',`{vec3 vd=normalize(vWp-cameraPosition);vec2 rp=(texture2D(uNoise,vWp.xz*.6+uT*.05).rg-.5)*(.02+.12*uRain);vec3 wn=normalize(vec3(rp.x,1.0,rp.y)),rd=reflect(vd,wn);rd.y=abs(rd.y)+.02;
   float fr=.10+.90*pow(1.0-max(dot(-vd,wn),0.0),2.6);vec3 ev=envAt(normalize(rd),1.0);ev=mix(ev,vec3(dot(ev,vec3(.3,.6,.1))),.45);outgoingLight=mix(diffuseColor.rgb*.8,ev*${C.forest?'.55':'.85'},fr);}\n#include <output_fragment>`))};

/* ---------- träd ---------- */
function trees(){
  const d=X.d,S=d.size/2-20,L=[],pick=a=>{let r=rnd();for(const[k,p]of a)if((r-=p)<0)return k;return a[0][0]};
  const put=(x,y,k,big=1)=>{const h=grund(x,y),q=rnd(),low=k===3||k===5||k===4,y1=vn(x*.01,y*.01)*.5+.5;
    L.push({x,y,h:h-.15,k,s:(k===5?.7+rnd()*.7:.72+rnd()*.5)*big,sy:.9+rnd()*.3,a:rnd()*6.283,c:low?[.95+q*.35+y1*.15,1.0+q*.25+y1*.1,.85+q*.2]:[.80+q*.35+y1*.2,.86+q*.22,.72+q*.25]})};
  const free=(x,y)=>Math.abs(x)<S&&Math.abs(y)<S;
  // nära vägen: jittrat rutnät, tätt i skogen och glest i det öppna. Längre bort glesnar det
  const seen=new Set(),W=C.forest?150:190,step=C.forest?5.2:7.4;
  for(let i=0;i<X.pts.length;i+=6){const[px,py]=X.pts[i];for(let u=Math.floor((px-W)/step);u<=(px+W)/step;u++)for(let v=Math.floor((py-W)/step);v<=(py+W)/step;v++){const k=u*100003+v;if(seen.has(k))continue;const x=(u+.15+.7*hsh(u,v))*step,y=(v+.15+.7*hsh(v,u+9))*step,q=Math.hypot(x-px,y-py);if(q>W)continue;seen.add(k);
      if(!free(x,y))continue;const D=roadD(x,y);if(D<K.clear)continue;const s=sat(x,y);if(s.wet)continue;const far=D<45?1:C.forest?.5:.40;
      const fo=C.forest?.60:s.gr>.10?sm(.085,.035,s.lu+vn(x*.02,y*.02)*.012)*.72:0;
      if(rnd()<fo*far)put(x,y,D<K.clear+1.2&&rnd()<.6?5:pick(C.t));else if(s.gr>.08&&s.lu<.22&&hsh(u+3,v+5)<(C.forest?.02:.016)*(.4+Math.max(0,vn(x*.013,y*.013))*3))put(x,y,C.o[Math.floor(rnd()*C.o.length)],.45+rnd()*.5)}}
  // sluttningarna en bit bort
  for(let i=0,m=0;i<120000&&m<13000;i++){const p=X.pts[Math.floor(rnd()*X.pts.length)],a=rnd()*6.283,r=W+(rnd()**1.4)*1700,x=p[0]+Math.cos(a)*r,y=p[1]+Math.sin(a)*r;if(!free(x,y)||roadD(x,y)<40)continue;const s=sat(x,y);if(s.wet||s.gr<.08||rnd()>sm(.085,.04,s.lu))continue;put(x,y,pick(C.t),1.35);m++}
  X.treeL=L}

/* ---------- stenar, gräs och blommor kring kameran ---------- */
function rockGeo(){const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i);let r=1+.22*vn(x*1.7+5,y*1.7+z*1.3)+.10*vn(x*4+z*3,y*4);for(const[a,b,c,e]of[[.8,.5,.3,.78],[-.6,.3,.74,.80],[.2,-.4,-.9,.76],[-.7,.6,-.4,.74],[.1,.98,.1,.70]]){const q=(x*a+y*b+z*c)*r;if(q>e)r*=e/q}p.setXYZ(i,x*r,y*r,z*r)}g.computeVertexNormals();return g}
const CEL=20;
function rocks(){
  const G=new Map(),put=(x,y,s,st)=>{const k=Math.floor(x/CEL)+','+Math.floor(y/CEL);(G.get(k)||G.set(k,[]).get(k)).push({x,y,s,a:rnd()*6.283,b:rnd()*.6-.3,f:.55+rnd()*.35,h:grund(x,y),c:st})};
  const e0=K.pl-.3;for(let s=0;s<X.d.total;s+=2.2){const f=X.routeFrame(X.d,s),side=rnd()<.5?-1:1,o=e0+rnd()**1.6*24,x=f.x-f.ty*o*side,y=f.y+f.tx*o*side;if(roadD(x,y)<e0-.05)continue;const q=sat(x,y),sl=Math.abs(grund(x+1.5,y)-grund(x-1.5,y))+Math.abs(grund(x,y+1.5)-grund(x,y-1.5));if(q.wet)continue;
    const bare=q.gr<.06?1:0;if(rnd()>(C.aker?.03:C.forest?.34:.10+bare*.55+Math.min(.5,sl*.18)))continue;const n=1+Math.floor(rnd()*rnd()*4);for(let k=0;k<n;k++){const z=k?.12+rnd()*.25:.16+rnd()**3*(o>e0+2?1.5:.5);put(x+(rnd()-.5)*k*1.6,y+(rnd()-.5)*k*1.6,z,q.lu)}}
  const g=rockGeo(),m=mark(new T.MeshLambertMaterial({map:X.satT}),X.d.size);m.customProgramCacheKey=()=>'gfx-natsten';
  const o0=m.onBeforeCompile;m.onBeforeCompile=(sh,r)=>{o0(sh,r);sh.vertexShader=sh.vertexShader.replace('vWp=(modelMatrix*vec4(transformed,1.0)).xyz;','vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader=sh.fragmentShader.replace('vec4 diffuseColor = vec4( diffuse, opacity );','vec4 diffuseColor = vec4( diffuse, opacity );').replace(TERR.replace(/\bcameraPosition\b/g,'uCam'),`{vec3 gN=inverseTransformDirection(normal,viewMatrix),w=pow(abs(gN),vec3(4.0));w/=w.x+w.y+w.z;float n1=texture2D(uNoise,vWp.xz*.3).r;vec3 c=tri(1.0,vWp/2.2,w)*vec3(.235,.225,.205)*(.8+.4*n1);
      c=mix(c,da(3.0,vWp.xz/1.3)*vec3(.060,.085,.022),smoothstep(.62,.85,gN.y+(n1-.5)*.5)*${C.forest?'.95':'.45'});diffuseColor.rgb=c;normal=normalize(normal+mat3(viewMatrix)*triN(1.0,vWp/2.2,w));}`)};
  const I=new T.InstancedMesh(g,m,420);I.count=0;I.frustumCulled=false;I.castShadow=I.receiveShadow=true;X.scene.add(I);F.rock={G,I}}
function grass(){
  const v=[],uv=[],nr=[],idx=[];for(let k=0;k<3;k++){const a=k*1.047,x=Math.cos(a)*.5,z=Math.sin(a)*.5,o=k*4;v.push(-x,-.03,-z,x,-.03,z,x,.8,z,-x,.8,-z);uv.push(.752,.998,.998,.998,.998,.62,.752,.62);for(let q=0;q<4;q++)nr.push(0,1,0);idx.push(o,o+1,o+2,o,o+2,o+3)}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('normal',new T.Float32BufferAttribute(nr,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
  const VS=`transformed*=smoothstep(uGR,uGR*.72,distance(uCam.xz,vec2(instanceMatrix[3].x,instanceMatrix[3].z)));float sw=max(position.y,0.0)*(sin(uT*1.7+instanceMatrix[3].x*.9+instanceMatrix[3].z*.4)*.10+sin(uT*3.7+instanceMatrix[3].z*1.7)*.04)*(1.0+uRain);transformed.x+=sw;`;
  F.uGR={value:34};const sway=sh=>{Object.assign(sh.uniforms,U);sh.uniforms.uGR=F.uGR;sh.vertexShader='uniform float uT,uRain,uGR;uniform vec3 uCam;varying float vHt;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvHt=position.y;'+VS)};
  const m=new T.MeshLambertMaterial({map:X.barrT,side:T.DoubleSide,alphaToCoverage:true});m.onBeforeCompile=sh=>{sway(sh);sh.fragmentShader='varying float vHt;\n'+sh.fragmentShader.replace('#include <map_fragment>',GFX.LEAF+'diffuseColor.rgb*=.72+.62*smoothstep(-.05,.6,vHt);').replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 geometryNormal=normal;')};
  const I=new T.InstancedMesh(g,m,4600);I.count=0;I.frustumCulled=false;I.receiveShadow=true;I.setColorAt(0,new T.Color(1,1,1));X.scene.add(I);
  // blommor: små korsade kronblad på lagom höjd
  const fg=new T.CircleGeometry(.045,5);fg.rotateX(-1.1);fg.translate(0,.30,0);const f2=fg.clone();f2.rotateY(2.2);f2.translate(.16,-.06,.1);const f3=fg.clone();f3.rotateY(4.1);f3.translate(-.13,.05,.12);const white=q=>{q.setAttribute('color',new T.BufferAttribute(new Float32Array(q.attributes.position.count*3).fill(1),3));return q};
  const fl=X.mergeGeos([fg,f2,f3].map(white)),fm=new T.MeshLambertMaterial({side:T.DoubleSide});fm.onBeforeCompile=sway;const J=new T.InstancedMesh(fl,fm,420);J.count=0;J.frustumCulled=false;J.setColorAt(0,new T.Color(1,1,1));X.scene.add(J);F.gras={I,J}}
const GL=[[36,4600],[27,2200],[17,700]];
function fill(cx,cy,lvl){if(!F||!F.gras)return;
  const M=F.m||(F.m=new T.Matrix4()),Q=F.q||(F.q=new T.Quaternion()),E=F.e||(F.e=new T.Euler()),P=F.p||(F.p=new T.Vector3()),S=F.s||(F.s=new T.Vector3()),c=F.c||(F.c=new T.Color());
  const[R,MAX]=GL[lvl],{I,J}=F.gras;F.uGR.value=R-5;let n=0,m=0;const e0=X.surf==='road'?4.3:X.surf==='gravel'?3.1:1.25,cand=[],st=lvl?.85:.66;
  for(let u=Math.floor((cx-R)/st);u<=(cx+R)/st;u++)for(let v=Math.floor((cy-R)/st);v<=(cy+R)/st;v++){const x=(u+hsh(u,v))*st,y=(v+hsh(v,u+17))*st,r=(x-cx)**2+(y-cy)**2;if(r<R*R)cand.push([r,x,y,u,v])}
  cand.sort((a,b)=>a[0]-b[0]);
  for(const[,x,y,u,v]of cand){if(n>=MAX)break;const D=roadD(x,y);if(D<e0)continue;const s=sat(x,y),h1=hsh(u+7,v+3);if(s.wet)continue;const edge=1-sm(e0,e0+5,D),cl=vn(x*.09,y*.09)*.5+.5,g0=C.forest?.16+.5*edge+.35*(cl-.35):sm(-.06,.22,s.gr)*(.35+.75*cl)+edge*.22;
    if(h1>g0)continue;const h=X.surf==='road'&&D<6.4?null:grund(x,y),z=(C.forest?.24:.24)+hsh(v,u)*(.26+.26*edge),dry=clamp(s.lu*3.2-.1+cl*.35,0,1);
    const hh=h==null?Math.max(grund(x,y),rh(x,y,D)):h;P.set(x,hh,-y);E.set(0,hsh(u,v+31)*6.28,0);Q.setFromEuler(E);S.set(z*1.25,z*(.8+hsh(u+1,v)*.5),z*1.25);M.compose(P,Q,S);I.setMatrixAt(n,M);
    I.setColorAt(n++,C.forest?c.setRGB(.14+.16*h1,.23+.08*cl,.05):c.setRGB(mix(.235,.40,dry*dry),mix(.325,.39,dry*dry),mix(.085,.145,dry*dry)));
    if(m<420&&hsh(u+23,v+11)<(C.forest?.02:.10)*cl){const t=hsh(u+41,v);S.setScalar(.8+t*.6);M.compose(P,Q,S);J.setMatrixAt(m,M);J.setColorAt(m++,t<.4?c.setRGB(.85,.62,.03):t<.72?c.setRGB(.85,.85,.80):c.setRGB(.38,.16,.62))}}
  I.count=n;J.count=m;for(const q of[I,J]){q.visible=q.count>0;q.instanceMatrix.needsUpdate=true;q.instanceColor.needsUpdate=true}
  const rk=F.rock,RR=[95,70,45][lvl],hit=[];for(let i=Math.floor((cx-RR)/CEL);i<=(cx+RR)/CEL;i++)for(let j=Math.floor((cy-RR)/CEL);j<=(cy+RR)/CEL;j++)for(const t of rk.G.get(i+','+j)||[]){const r=Math.hypot(t.x-cx,t.y-cy);if(r<RR*Math.min(1,.35+t.s))hit.push([r,t])}
  hit.sort((a,b)=>a[0]-b[0]);n=0;for(const[,t]of hit){if(n>=[420,260,120][lvl])break;E.set(t.b,t.a,t.b*.7);Q.setFromEuler(E);M.compose(P.set(t.x,t.h+t.s*.12,-t.y),Q,S.set(t.s,t.s*t.f,t.s*(.8+t.f*.3)));rk.I.setMatrixAt(n++,M)}
  rk.I.count=n;rk.I.visible=n>0;rk.I.instanceMatrix.needsUpdate=true}
// vägrenens höjd på avståndet D från mitten
function rh(x,y,D){const c=F.lat.get(Math.round((.5-y/F.size)*F.FN)*F.LK+Math.round((x/F.size+.5)*F.FN));if(!c)return-1e9;let a=0;for(let i=5;i<PROF.length-1;i++)if(D>=PROF[i][0])a=mix(PROF[i][1],PROF[i+1][1],clamp((D-PROF[i][0])/(PROF[i+1][0]-PROF[i][0]),0,1));return c[3]+K.dip+.05+a}

/* ---------- räcken, murar och stolpar ---------- */
function rails(){
  const d=X.d,P=X.pts,runs=[],R=5.0;
  for(const side of[-1,1]){let a=-1;const need=P.map(([x,y,h,tx,ty])=>{const q=o=>h-grund(x-ty*o*side,y+tx*o*side);return Math.max(q(13),q(18)*.75)>4.2});
    // jämna ut: korta luckor fylls, korta bitar tas bort
    for(let i=0;i<need.length;i++)if(!need[i]&&need[i-1]){let j=i;while(j<need.length&&!need[j]&&j-i<8)j++;if(j<need.length&&need[j])for(let q=i;q<j;q++)need[q]=true}
    for(let i=0;i<=need.length;i++){if(need[i]&&a<0)a=i;if(!need[i]&&a>=0){if(i-a>=8)runs.push([side,a,i-1]);a=-1}}}
  F.rail=new Set();const wall=C.w==='m',v=[],uv=[],idx=[],posts=[];
  const cross=wall?[[-.24,-.5],[-.24,.62],[-.20,.70],[.20,.70],[.24,.62],[.24,-.5]]:[[.02,.42],[-.05,.46],[-.05,.53],[.01,.57],[.01,.61],[-.05,.65],[-.05,.72],[.02,.76]],geos=[];
  for(const[side,a,b]of runs)for(let a0=a;a0<b;a0+=160){const b0=Math.min(b,a0+160),v=[],uv=[],idx=[];let acc=0;const n=cross.length;for(const c of cross)c[2]=acc,acc+=.3;
    for(let i=a0;i<=b0;i++){const[x,y,h,tx,ty,s]=P[i],end=Math.min(1,Math.min(i-a,b-i)/3),o0=R+(1-end)*.7;F.rail.add(i*side);
      cross.forEach(([o,z])=>{const q=o0+o;v.push(x-ty*q*side,h+(wall?z:z-(1-end)*.55),-(y+tx*q*side));uv.push(o,s)});
      if(i<b0)for(let k=0;k<n-1;k++){const e=(i-a0)*n+k,f=e+n;side>0?idx.push(e,f,e+1,e+1,f,f+1):idx.push(e,e+1,f,e+1,f+1,f)}
      if(!wall&&i%2===0)posts.push([x-ty*(o0+.09)*side,y+tx*(o0+.09)*side,h-(1-end)*.4,Math.atan2(tx,-ty)])}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();geos.push(g)}
  let m;if(wall)m=hook(new T.MeshLambertMaterial({map:X.satT,side:T.DoubleSide}),'natmur',(f,sh)=>uni(sh,d.size)+mapless(f).replace(MARK.AFTER,MARK.AFTER+`
    {vec3 gN=inverseTransformDirection(normal,viewMatrix),w=pow(abs(gN),vec3(4.0));w/=w.x+w.y+w.z;float top=smoothstep(.5,.8,gN.y),n1=texture2D(uNoise,vWp.xz*.13).r;vec2 q=mix(vec2(vUv.y,vWp.y)/1.5,vec2(vUv.y,vUv.x)/1.5,top);
     diffuseColor.rgb=dt(2.0,q)*vec3(.245,.232,.208)*(.75+.5*n1);diffuseColor.rgb*=1.0-.4*lin1(mod(vUv.y,1.3)-.65,.012,max(fwidth(vUv.y),.004))*top;vec2 b=nt(2.0,q)*(1.0-smoothstep(12.0,60.0,length(vWp-cameraPosition)));normal=normalize(normal+mat3(viewMatrix)*(vec3(0.0,b.y,0.0)+cross(gN,vec3(0.0,1.0,0.0))*b.x));}`).replace('#include <output_fragment>',WETG));
  else m=new T.MeshPhongMaterial({color:0x9aa0a3,specular:0x8a9094,shininess:42,side:T.DoubleSide});
  for(const g of geos){const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;o.userData.noenv=1;X.scene.add(o)}
  const M=new T.Matrix4(),inst=(g,mt,L,f)=>{if(!L.length)return;const I=new T.InstancedMesh(g,mt,L.length);L.forEach((p,i)=>{f(p);I.setMatrixAt(i,M)});I.castShadow=true;I.receiveShadow=true;I.frustumCulled=false;X.scene.add(I)};
  const at=([x,y,h,a])=>{M.makeRotationY(a);M.setPosition(x,h,-y)};
  {const g=new T.BoxGeometry(.06,1.15,.12);g.translate(0,.12,0);inst(g,m,posts,at)}
  // vita kantstolpar med röd reflex där det inte finns räcke
  const L=[];for(let i=4;i<P.length-4;i+=20)for(const side of[-1,1]){if(F.rail.has(i*side))continue;const[x,y,h,tx,ty]=P[i];L.push([x-ty*4.95*side,y+tx*4.95*side,h-.06,Math.atan2(tx,-ty)])}
  const col=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),q=new T.Color(c).convertSRGBToLinear();for(let i=0;i<n;i++)a.set([q.r,q.g,q.b],i*3);g.setAttribute('color',new T.BufferAttribute(a,3));return g},box=(w,h,e,y,c)=>{const g=new T.BoxGeometry(w,h,e);g.translate(0,y,0);return col(g,c)};
  inst(X.mergeGeos([box(.12,1.05,.10,.42,'#e8e8e3'),box(.125,.20,.105,.74,'#1c1d1f'),box(.05,.13,.115,.74,'#d42a22')]),new T.MeshLambertMaterial({vertexColors:true}),L,at)}

function props(){trees();rocks();grass();if(X.surf==='road')rails()}
return{load,begin,terrain,grund,road,sten,mud,puddle,props,fill,roadD,GLSL,TERR,uni,mapless,get A(){return A},get cfg(){return C},get F(){return F},free(){F=null}}})();
