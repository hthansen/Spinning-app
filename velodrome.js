/* Velodromen: 250 m träbana i 3D och banloppen (scratch, temporace, utslagning, poänglopp, parlopp, keirin, förföljelse, förföljelsecup, omnium).
   app.js ger sina hjälpfunktioner till VELO.init(ctx) och anropar VELO där banan skiljer sig från vägen:
   build (världen), riders, camera, profile/marker (banan uppifrån), tiles (varvräknare) och start (loppen).
   s = meter längs mätlinjen från mållinjen, u = meter utåt (uppåt i doseringen) från mätlinjen. */
const VELO=(()=>{
let X,T3=window.THREE;
const LAP=250,HALF=125,IN=-.2,OUT=6.8,MAXB=42,MINB=12.5,FLOOR=-.2,DEG=Math.PI/180;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),mod=(a,n)=>((a%n)+n)%n,rnd=Math.random;
const esc=t=>X.esc(t);

/* ---------- banans form ---------- */
// Halva varvet: 36 m raksträcka och 89 m kurva med mjuka övergångar. Halvorna är spegelvända, så varvet går alltid ihop
const STR=36,TR=24,KM=Math.PI/(HALF-STR-TR),FIN=28; // mållinjen ligger 28 m in på upploppet
const curv=s=>{const t=mod(s+FIN,HALF);if(t<STR)return 0;const q=t-STR,L=HALF-STR,f=clamp(Math.min(q,L-q)/TR,0,1);return KM*f*f*(3-2*f)};
const TN=1000,TAB=(()=>{const h=LAP/TN,a=[];let x=0,y=0,th=0;
  for(let i=0;i<TN;i++){const k=curv((i+.5)*h);a.push({x,y,th});const m=th+k*h/2;x+=Math.cos(m)*h;y+=Math.sin(m)*h;th+=k*h}
  const cx=a.reduce((q,p)=>q+p.x,0)/TN,cy=a.reduce((q,p)=>q+p.y,0)/TN;a.forEach(p=>{p.x-=cx;p.y-=cy});a.push({x:a[0].x,y:a[0].y,th:a[0].th+2*Math.PI});return a})();
function at(s){const f=mod(s,LAP)/LAP*TN,i=Math.min(TN-1,Math.floor(f)),t=f-i,a=TAB[i],b=TAB[i+1],th=a.th+(b.th-a.th)*t,k=curv(s);
  return{x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t,tx:Math.cos(th),ty:Math.sin(th),k,b:(MINB+(MAXB-MINB)*k/KM)*DEG}}
// Punkt på banans yta i 3D. up = höjd vinkelrätt mot ytan
function pt(s,u,up=0){const f=at(s),ox=f.ty,oy=-f.tx;let c=Math.cos(f.b),z=Math.sin(f.b),d=u,h=0;
  if(u<IN){d=IN*c+(u-IN);h=IN*z+(FLOOR-IN*z)*Math.min(1,(IN-u)/.95);return new T3.Vector3(f.x+ox*d,h+up,-(f.y+oy*d))}
  return new T3.Vector3(f.x+ox*(u*c-up*z),u*z+up*c,-(f.y+oy*(u*c-up*z)))}
// Loppets bana: platt, valfritt antal varv. frame används av app.js i stället för 10-metersdatan
function course(laps){const n=laps*25,x=[],y=[],ele=new Array(n+1).fill(0);for(let i=0;i<=n;i++){const f=at(i*10);x.push(f.x);y.push(f.y)}
  return{x,y,ele,total:n*10,size:160,N:2,laps,velo:true,frame:s=>{const f=at(s);return{x:f.x,y:f.y,h:0,tx:f.tx,ty:f.ty}}}}

/* ---------- byggnaden ---------- */
const lin=c=>new T3.Color(c).convertSRGBToLinear(),lam=(c,o)=>new T3.MeshLambertMaterial({color:lin(c),...o});
let V=null; // det som ändras under loppet: tavlor, blixtar
// Yta som följer banan: cols = funktioner s -> Vector3
function ribbon(cols,mat,{s0=0,s1=LAP,step=1,uv,shade}={}){
  const n=Math.max(1,Math.round((s1-s0)/step)),C=cols.length,v=[],t=[],idx=[],col=[];
  for(let i=0;i<=n;i++){const s=s0+(s1-s0)*i/n;cols.forEach((f,k)=>{const p=f(s);v.push(p.x,p.y,p.z);const q=uv?uv(s,k):[k/(C-1),s];t.push(q[0],q[1]);if(shade){const c=shade(k);col.push(c.r,c.g,c.b)}});
    if(i<n)for(let k=0;k<C-1;k++){const a=i*C+k,b=a+C;idx.push(a,a+1,b,a+1,b+1,b)}}
  const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(v,3));g.setAttribute('uv',new T3.Float32BufferAttribute(t,2));if(shade)g.setAttribute('color',new T3.Float32BufferAttribute(col,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new T3.Mesh(g,mat);X.scene.add(m);return m}
function woodTex(){const W=1024,H=1024,px=u=>(u-IN)/(OUT-IN)*W;
  const t=X.canvasTex(W,H,c=>{c.fillStyle='#d9ae74';c.fillRect(0,0,W,H);
    for(let x=0;x<W;x+=6){let y=-rnd()*300;while(y<H){const L=250+rnd()*420,l=rnd();c.fillStyle=l<.5?`rgba(120,72,28,${.03+rnd()*.2})`:`rgba(255,226,170,${rnd()*.24})`;c.fillRect(x,y,6,L);c.fillStyle='rgba(70,40,14,.45)';c.fillRect(x,y+L-1.5,6,1.5);y+=L}
      c.fillStyle='rgba(80,46,16,.28)';c.fillRect(x,0,1,H)}
    for(let k=0;k<2600;k++){c.fillStyle=`rgba(96,56,20,${rnd()*.13})`;c.fillRect(rnd()*W,rnd()*H,1,20+rnd()*70)}
    const g=c.createLinearGradient(0,0,px(1.1),0);g.addColorStop(0,'rgba(40,24,12,.2)');g.addColorStop(1,'rgba(40,24,12,0)');c.fillStyle=g;c.fillRect(0,0,W,H); // däckspår där alla kör
    c.fillStyle='#141414';c.fillRect(px(0),0,7,H);c.fillStyle='#c8202c';c.fillRect(px(.7),0,7,H);c.fillStyle='#1c55b8';c.fillRect(px(2.25),0,7,H)});
  t.wrapT=T3.RepeatWrapping;t.anisotropy=X.renderer.capabilities.getMaxAnisotropy();return t}
let ENV=null;
function hallEnv(){if(ENV)return ENV;ENV=X.canvasTex(512,256,(c,w,h)=>{c.fillStyle='#23282c';c.fillRect(0,0,w,h);c.fillStyle='#4b4038';c.fillRect(0,h*.42,w,h*.1);c.fillStyle='#6b4c2c';c.fillRect(0,h*.52,w,h*.48);
    c.fillStyle='#fff';for(let k=0;k<22;k++)c.fillRect(k*w/22+4,h*.2,9,h*.13);for(let k=0;k<12;k++)c.fillRect(k*w/12+8,h*.05,20,h*.05)});
  ENV.mapping=T3.EquirectangularReflectionMapping;return ENV}
const FONT='"Barlow Condensed",Arial,sans-serif';
function build(d,full,gfx){
  if(gfx)return HALL.build(X,d,full,{pt,at,ribbon,setV:v=>V=v,draw,LAP,HALF,IN,OUT,FLOOR,FONT});
  const scene=new T3.Scene();X.scene=scene;scene.background=lin('#15191c');scene.fog=new T3.Fog(lin('#1a1e21'),90,420);
  X.camera=new T3.PerspectiveCamera(60,1,.2,900);
  scene.add(new T3.HemisphereLight(0xfff4e4,0x8a6a48,.72));
  const sun=new T3.DirectionalLight(0xfff6ea,.75);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);const sc=sun.shadow.camera;sc.left=sc.bottom=-32;sc.right=sc.top=32;sc.near=1;sc.far=60;sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;scene.add(sun);scene.add(sun.target);X.sun=sun;
  X.W={velo:true,d,city:null,timed:[],puddles:[],rh:new Float32Array(d.x.length),sky:new T3.Object3D()};
  V={flash:0};
  // träbanan med lack som speglar taklamporna
  const wood=new T3.MeshStandardMaterial({map:woodTex(),roughness:.36,metalness:0,envMap:hallEnv(),envMapIntensity:.55});
  const us=[IN,.9,2.2,3.5,4.8,5.9,OUT];
  ribbon(us.map(u=>s=>pt(s,u)),wood,{uv:(s,k)=>[(us[k]-IN)/(OUT-IN),s/LAP*28]}).receiveShadow=true;
  const flat=(c,o)=>lam(c,{polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,...o});
  const strip=(s0,s1,u0,u1,c)=>{const q=[0,1,2,3].map(i=>u0+(u1-u0)*i/3);const m=ribbon(q.map(u=>s=>pt(s,u,.012)),flat(c),{s0,s1,step:.5});m.receiveShadow=true;return m};
  ribbon([-1.15,IN].map(u=>s=>pt(s,u)),lam('#3f9fd8')).receiveShadow=true; // côte d'azur
  strip(-.36,.36,IN,OUT,'#f6f4ee');strip(-.03,.03,IN,OUT,'#101010').position.y+=.004;strip(HALF-.04,HALF+.04,IN,OUT,'#c8202c');strip(49.96,50.04,IN,OUT,'#f6f4ee');
  // golvet innanför
  const fl=FLOOR,ring=(o,s)=>{const p=pt(s,-1.15),f=at(s);p.x-=f.ty*o;p.z-=f.tx*o;p.y=fl;return p};
  ribbon([4,0].map(o=>s=>ring(o,s)),lam('#a9c3cf')).receiveShadow=true;
  ribbon([s=>new T3.Vector3(at(s).x*.55,fl,0),s=>ring(4,s)],lam('#2d4657')).receiveShadow=true;
  const word=new T3.Mesh(new T3.PlaneGeometry(30,5),new T3.MeshLambertMaterial({transparent:true,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,map:X.canvasTex(1024,170,(c,w,h)=>{c.clearRect(0,0,w,h);c.fillStyle='rgba(255,255,255,.85)';c.font=`700 150px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText('V E L O D R O M',w/2,h/2+8)})}));
  word.rotation.x=-Math.PI/2;word.position.set(0,fl+.02,9);scene.add(word);
  // depåer
  const box=(w,h,dd,c,x,y,z)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,dd),lam(c));m.position.set(x,fl+y,z);m.castShadow=m.receiveShadow=true;scene.add(m);return m};
  const PC=['#e8202a','#1d4fd8','#36c06a','#ffd200','#00a7e1','#7a1fa2','#ff6a2b','#e9edf0'];
  for(let i=0;i<8;i++){const x=-17.5+i*5;box(4.4,1.1,.12,PC[i],x,.55,-7.5);box(.12,1.1,3,'#dfe5e8',x-2.2,.55,-6);box(1.6,.75,.6,'#30373c',x-.6,.38,-5.6);for(let k=0;k<3;k++)box(.45,.45,.45,'#1a1f23',x+.6+k*.6,.23,-6.3)}
  box(2.2,.8,1.6,'#f4f4ef',0,.4,1);box(2.2,.55,1.6,'#d9dee1',-2.2,.28,1);box(2.2,.35,1.6,'#d9dee1',2.2,.18,1);
  // sargen med reklam
  const ads=X.canvasTex(4096,128,(c,w,h)=>{const A=[['BANCYKEL','#c4162a','#fff'],['HEJA HEJA','#ffd200','#111'],['250 METER','#12395f','#fff'],['FULL FART','#0f7a4a','#fff'],['SPINNING','#ff6a2b','#140a05'],['42 GRADER','#f4f4ef','#12395f']];
    A.forEach(([t,b,f],i)=>{const q=w/A.length;c.fillStyle=b;c.fillRect(i*q,0,q+1,h);c.fillStyle=f;c.font=`700 104px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,i*q+q/2,h/2+8)})});
  ads.wrapS=T3.RepeatWrapping;ads.anisotropy=8;
  const up=(s,y,o=0)=>{const p=pt(s,OUT),f=at(s);p.x+=f.ty*o;p.z+=f.tx*o;p.y+=y;return p};
  ribbon([s=>up(s,0,.03),s=>up(s,1.05,.03)],new T3.MeshLambertMaterial({map:ads}),{uv:(s,k)=>[-s/LAP*5,k]});
  ribbon([s=>up(s,1.05,.03),s=>up(s,1.12,.03),s=>up(s,1.12,.14)],lam('#e9edf0'));
  // läktare hela vägen runt: gången ligger i höjd med sargen, sedan stiger raderna
  const ROWS=11,y0=.55,prof=[[.14,1.12],[.2,y0],[1.5,y0]];for(let i=0;i<ROWS;i++)prof.push([1.5+i*.85,y0+(i+1)*.46],[1.5+(i+1)*.85,y0+(i+1)*.46]);
  const topY=y0+ROWS*.46,back=1.5+ROWS*.85,lv=s=>4.55-pt(s,OUT).y; // läktarens fot följer nästan samma höjd runt hela hallen
  const st=(s,o,y)=>up(s,y+Math.max(0,lv(s))*clamp((o-.2)/2.5,0,1)*.75,o);
  const dk=lin('#2a3238'),seat=lin('#33566f');
  ribbon(prof.map(([o,y])=>s=>st(s,o,y)),new T3.MeshLambertMaterial({vertexColors:true}),{step:2,shade:k=>k<3?dk:k%2?dk:seat});
  ribbon([s=>st(s,back,topY),s=>{const p=st(s,back,0);p.y=15.5;return p}],lam('#3a3f42'),{step:2.5});
  ribbon([s=>st(s,back-.05,topY+1.6),s=>st(s,back-.05,topY+2)],new T3.MeshBasicMaterial({color:lin('#ff8a4a')}),{step:2.5});
  // tak med takstolar och lampor
  const rim=s=>{const p=st(s,back+.3,0);p.y=15.5;return p},mid=(s,k,y)=>{const p=rim(s);return new T3.Vector3(p.x*k,y,p.z*k)};
  ribbon([rim,s=>mid(s,.66,18),s=>mid(s,.33,19.4),s=>mid(s,0.001,19.8)],lam('#4a4038',{side:T3.DoubleSide}),{step:2.5});
  const M=new T3.Matrix4(),Q=new T3.Quaternion(),U=new T3.Vector3(0,1,0),P=new T3.Vector3(),Sv=new T3.Vector3(1,1,1);
  {const b=new T3.InstancedMesh(new T3.BoxGeometry(.35,.9,62),lam('#8d6f4e'),13);for(let i=0;i<13;i++){const x=(i-6)*8.4,k=Math.sqrt(Math.max(.05,1-(x/66)**2));P.set(x,15.7+1.6*k,0);Sv.set(1,1,k);M.compose(P,Q.identity(),Sv);b.setMatrixAt(i,M)}scene.add(b);Sv.set(1,1,1)}
  {const n=36,l=new T3.InstancedMesh(new T3.BoxGeometry(1,.12,4.6),new T3.MeshBasicMaterial({color:0xffffff}),n+18);let i=0;
    for(;i<n;i++){const s=i/n*LAP,p=pt(s,3.2),f=at(s);P.set(p.x,13.4,p.z);Q.setFromAxisAngle(U,Math.atan2(f.tx,-f.ty));M.compose(P,Q,Sv);l.setMatrixAt(i,M)}
    Q.identity();for(let a=0;a<6;a++)for(let b=0;b<3;b++){P.set((a-2.5)*9,14.3,(b-1)*9);M.compose(P,Q,Sv);l.setMatrixAt(i++,M)}scene.add(l)}
  // flaggor
  const FL=[['#0b5fa5','#ffd200'],['#c8102e','#ffffff'],['#1f3f95','#e8202a'],['#0a8a4a','#e8202a'],['#111111','#ffd200'],['#e8202a','#ffd200'],['#ffffff','#1d4fd8'],['#36c06a','#ffffff']];
  FL.forEach(([a,b],i)=>{const m=new T3.Mesh(new T3.PlaneGeometry(3.2,2),new T3.MeshLambertMaterial({side:T3.DoubleSide,map:X.canvasTex(96,60,(c,w,h)=>{c.fillStyle=a;c.fillRect(0,0,w,h);c.fillStyle=b;i%2?c.fillRect(0,h/3,w,h/3):(c.fillRect(w*.3,0,w*.14,h),c.fillRect(0,h*.4,w,h*.2))})}));m.position.set((i-3.5)*7,11.6,-10);scene.add(m)});
  // publik: enkla figurer, fullsatt i lopp och glest på träning
  {const paint=(g,y,c)=>{g=g.index?g:g;g.translate(0,y,0);const n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n*3;i++)a[i]=c[i%3];g.setAttribute('color',new T3.BufferAttribute(a,3));return g};
    const body=X.mergeGeos([paint(new T3.CylinderGeometry(.17,.24,.62,5),.75,[1,1,1]),paint(new T3.IcosahedronGeometry(.14,0),1.2,[1.15,.85,.68])]);
    const seats=[];for(let r=0;r<ROWS;r++)for(let s=0;s<LAP;s+=.62)if(rnd()<(full?.8:.07))seats.push([s+rnd()*.15,r]);
    const cm=new T3.InstancedMesh(body,new T3.MeshLambertMaterial({vertexColors:true}),seats.length),C=new T3.Color();V.seats=[];
    seats.forEach(([s,r],i)=>{const p=st(s,1.5+r*.85+.5,y0+(r+1)*.46-.12),f=at(s);Q.setFromAxisAngle(U,Math.atan2(-f.ty,-f.tx)+(rnd()-.5)*.5);const k=.9+rnd()*.2;Sv.set(k,k*(rnd()<.12?1.25:1),k);M.compose(p,Q,Sv);cm.setMatrixAt(i,M);
      C.setHSL(rnd(),rnd()*.6,.05+rnd()**2*.4);cm.setColorAt(i,C);if(i%23===0)V.seats.push(p.clone().add(new T3.Vector3(0,1.3,0)))});scene.add(cm);
    const fg=new T3.BufferGeometry();fg.setAttribute('position',new T3.Float32BufferAttribute(new Float32Array(18),3));V.fl=new T3.Points(fg,new T3.PointsMaterial({color:0xffffff,size:.55,transparent:true,opacity:.9}));V.fl.frustumCulled=false;V.fl.visible=false;scene.add(V.fl)}
  // resultattavlan i taket och varvräknaren vid målet
  const board=(w,h,cw,ch)=>{const c=document.createElement('canvas');c.width=cw;c.height=ch;const t=new T3.CanvasTexture(c);t.encoding=T3.sRGBEncoding;return{c,t,m:new T3.MeshBasicMaterial({map:t})}};
  V.jumbo=board(0,0,512,256);{const dark=lam('#15191c'),j=new T3.Mesh(new T3.BoxGeometry(11,5.5,5),[dark,dark,dark,dark,V.jumbo.m,V.jumbo.m]);j.position.set(4,9.6,0);scene.add(j);
    const e=new T3.Mesh(new T3.PlaneGeometry(9,4.5),V.jumbo.m);[[9.52,1],[-1.52,-1]].forEach(([x,d2])=>{const q=e.clone();q.position.set(x,9.6,0);q.scale.set(.55,1,1);q.rotation.y=d2*Math.PI/2;scene.add(q)})}
  V.lap=board(0,0,128,128);{const p=pt(3,-2.6),f=at(3),g=new T3.Group(),b=new T3.Mesh(new T3.BoxGeometry(1.1,1.1,.12),[0,0,0,0,1,1].map(k=>k?V.lap.m:lam('#111')));b.position.y=1.9;g.add(b);const q=new T3.Mesh(new T3.CylinderGeometry(.05,.05,1.5,6),lam('#c9d0d4'));q.position.y=.7;g.add(q);
    const bell=new T3.Mesh(new T3.SphereGeometry(.2,12,8,0,7,0,1.7),lam('#d9a520'));bell.position.set(.9,1.3,0);g.add(bell);const q2=q.clone();q2.position.set(.9,.6,0);g.add(q2);g.position.copy(p);g.position.y=fl;g.rotation.y=Math.atan2(f.tx,-f.ty);scene.add(g)}
  draw();
}
// Skriver om tavlorna när innehållet har ändrats
function draw(title='VELODROMEN',lap='',rows=[]){
  if(!V)return;if(V.led)V.led(title,lap,rows);const k=title+lap+rows.map(r=>r.join()).join();if(k===V.key)return;V.key=k;
  {const c=V.jumbo.c.getContext('2d');c.fillStyle='#080d12';c.fillRect(0,0,512,256);c.fillStyle='#ff6a2b';c.fillRect(0,0,512,54);c.fillStyle='#140a05';c.font=`700 42px ${FONT}`;c.textBaseline='middle';c.textAlign='left';c.fillText(title.toUpperCase(),16,30);c.textAlign='right';c.fillText(lap?lap+' VARV':'250 M',496,30);
    rows.slice(0,5).forEach(([n,name,v,me],i)=>{const y=78+i*38;c.font=`700 34px ${FONT}`;c.fillStyle=me?'#ff8a4a':'#f2f5f1';c.textAlign='left';c.fillText(n,16,y);c.fillText(name.slice(0,17),58,y);c.textAlign='right';c.fillText(v,496,y)});V.jumbo.t.needsUpdate=true}
  {const c=V.lap.c.getContext('2d');c.fillStyle='#0b0b0b';c.fillRect(0,0,128,128);c.fillStyle='#ffd200';c.font=`700 108px ${FONT}`;c.textAlign='center';c.textBaseline='middle';c.fillText(lap||'–',64,70);V.lap.t.needsUpdate=true}
}

/* ---------- ryttare och kamera ---------- */
const phys=r=>r.dist+(r.o0||0);
const ahead=(a,b)=>mod(phys(a)-phys(b),LAP); // så långt a är före b på banan, oavsett varv
function riders(rdt){
  const R=X.R,cam=X.camera,S=X.S;
  const near=new Set(R.all.filter(r=>!r.me&&!r.done&&!r.derny&&!r.rest&&ahead(r,R.me)<30).sort((a,b)=>ahead(a,R.me)-ahead(b,R.me)).slice(0,3));if(R.me.mt)near.add(R.me.mt);const up=R.me.mt?1.75:1.35;
  for(const r of R.all){const v=r.v3d;if(!v)continue;r.u=r.u??.35;
    if(r.outT!=null&&r.outT!==undefined&&R.t-r.outT>3){v.g.visible=false;continue}
    const s=phys(r),f=at(s),p=pt(s,r.u);v.g.position.copy(p);
    const du=clamp((r.u-(r.uP??r.u))/Math.max(rdt,.001)/Math.max(4,r.v),-.25,.25);r.uP=r.u;r.duS=(r.duS||0)+(du-(r.duS||0))*Math.min(1,rdt*5);
    v.g.rotation.set(0,Math.atan2(f.tx,-f.ty)-r.duS,0);v.g.visible=!(r.me&&S.cam===3&&!R.done)&&!(!r.me&&S.cam===0&&cam.position.distanceTo(p)<2.6);
    const lean=-Math.atan(r.v*r.v*f.k/9.81);r.lean=(r.lean||0)+(lean-(r.lean||0))*Math.min(1,rdt*8);
    if(r.derny){v.bodyG.rotation.z=r.lean;continue}
    const w=r.me?(R.P||0)/S.pftp:(r.P||0)/(r.ftp||1),want=r.v>.5&&(w>up||r.v<6&&w>.9&&!r.rest)?1:0;
    r.st=(r.st||0)+(want-(r.st||0))*Math.min(1,rdt*2.5);r.dr=(r.dr||0)+(clamp((r.v-6)/4,0,1)*(1-r.st)-(r.dr||0))*Math.min(1,rdt*2);
    v.bodyG.rotation.x=0;v.bodyG.rotation.z=r.lean+Math.sin(v.phase)*(.01+.075*r.st);
    v.phase+=(r.cad??(r.v>.5?90:0))/60*Math.PI*2*rdt;if(r.mt){const q=(r.rest?r:r.mt).slT!=null?1:0;v.reach=(v.reach||0)+(q-(v.reach||0))*Math.min(1,rdt*6);if(q)v.rs=r.rest?1:-1}v.pose(v.phase,r.st,r.dr);if(v.roll)v.roll(r.v*rdt);
    if(v.label){const dd=cam.position.distanceTo(v.g.position);v.label.visible=dd<(r.mt&&r.mt.me?90:45)&&dd>(S.cam===3?3:8)&&near.has(r)}
  }
  if(V&&V.frame)V.frame(rdt,R);
  // blixtar i publiken när det närmar sig mål
  if(V&&V.fl){V.flash-=rdt;if(V.flash<0){V.flash=.09;const on=!X.CALM&&R.kind==='race'&&!R.paused&&rnd()<(R.hot?.7:.15);V.fl.visible=on;if(on&&V.seats.length){const a=V.fl.geometry.attributes.position;for(let i=0;i<6;i++){const q=V.seats[Math.floor(rnd()*V.seats.length)];a.setXYZ(i,q.x,q.y,q.z)}a.needsUpdate=true}}}
}
let cP=null,cL=null,cR=0,cN=-1,side=0;
function camera(dt){
  const R=X.R,S=X.S,me=R.me,cam=X.camera,s=phys(me),u=me.u??.35,f=at(s);const z=X.zoomK();let tgt,look,roll=0;const lean=-(me.lean||0);
  const kp=(a,b,h)=>pt(a,Math.max(-3,b),h);
  if(S.cam===3){const h=1.5+.1*(me.st||0),b=me.v3d.bodyG.rotation.z;tgt=pt(s+.25,u);const ox=f.ty,oz=f.tx;tgt.x+=ox*Math.sin(b)*h;tgt.z+=oz*Math.sin(b)*h;tgt.y+=Math.cos(b)*h;look=pt(s+13,Math.max(.3,u*.8),1);roll=lean*.8}
  else if(S.cam===0){ // ligger någon på ditt hjul flyttar kameran utåt och uppåt så att du syns
    const beh=R.all.some(r=>{const g=ahead(me,r);return r!==me&&!r.done&&g>.5&&g<8.5&&Math.abs((r.u??.35)-u)<1.6});side+=((beh?1:0)-side)*(1-Math.exp(-dt*1.4));tgt=kp(s-6.6*z,u+(.5+side*1.5)*z,1.3+(.85+side*.75)*z);look=kp(s+5,u*.8,1);roll=lean*.42}
  else if(S.cam===1){tgt=pt(s+5*z,u+(-6.5-u)*z);tgt.y=Math.max(tgt.y+.9,1.7);look=kp(s+.6,u,.9)}
  else{tgt=pt(s-24,OUT);tgt.y=11;tgt.multiplyScalar(1);look=kp(s+16*clamp((z-.4)/.6,0,1),1+(u-1)*clamp((1-z)/.6,0,1),0)}
  if(!cP||cN!==S.cam||X.camReset||cP.distanceTo(tgt)>40){cP=tgt.clone();cL=look.clone();cR=roll;cN=S.cam;X.camReset=false}
  const a=S.cam===3?1:1-Math.exp(-dt*(S.cam===2?3:7));
  // följer med i kurvan: flytta först kameran lika långt som cyklisten rört sig, dämpa sedan resten
  if(camera.p&&S.cam!==3){const m=pt(s,u).sub(camera.p);if(m.length()<8){cP.add(m);cL.add(m)}}camera.p=pt(s,u);
  cP.lerp(tgt,a);cL.lerp(look,S.cam===3?1-Math.exp(-dt*14):a);cR+=(roll-cR)*Math.min(1,dt*6);
  cam.position.copy(cP);if(!X.CALM&&S.cam!==2&&!R.paused){const t=performance.now()/1000;cam.position.y+=Math.sin(t*33)*.004*clamp(me.v/12,0,1)}
  cam.lookAt(cL);cam.rotateZ(cR+(X.CALM?0:Math.sin(me.v3d.phase||0)*.01*(me.st||0)));
  const fov=(S.cam===3?72:S.cam===2?clamp(50*z,24,80):62)+(X.CALM||S.cam===2?0:clamp((me.v-6)/9,0,1)*13),n=cam.fov+(fov-cam.fov)*Math.min(1,dt*1.5);if(Math.abs(n-cam.fov)>.02){cam.fov=n;cam.updateProjectionMatrix()}
  const p=pt(s,u);if(V&&V.sun)return V.sun(s,u);X.sun.position.set(p.x-5,p.y+24,p.z+4);X.sun.target.position.copy(p);
}

/* ---------- banan uppifrån i stället för höjdprofil, och varvräknare ---------- */
let mapInfo=['',''];
function profile(svg){const w=svg.clientWidth||600,h=svg.clientHeight||80,R=X.R;R.px={};
  const xs=TAB.map(p=>p.x),ys=TAB.map(p=>p.y),x0=Math.min(...xs),x1=Math.max(...xs),y1=Math.max(...ys),y0=Math.min(...ys),k=Math.min((h-18)/(y1-y0),w*.5/(x1-x0));
  V.k=k;V.cx=(x1-x0)/2*k+14;V.cy=h/2;const p=TAB.filter((_,i)=>i%10===0).map(q=>`${(V.cx+q.x*k).toFixed(1)},${(V.cy-q.y*k).toFixed(1)}`).join(' '),f=at(0),X0=V.cx+f.x*k,Y0=V.cy-f.y*k,tx=V.cx*2+10;
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  svg.innerHTML=`<polygon points="${p}" fill="none" stroke="#d9ae74" stroke-width="8" stroke-linejoin="round"/><line x1="${X0}" x2="${X0}" y1="${Y0-6}" y2="${Y0+6}" stroke="#fff" stroke-width="2.5"/><g id="pdots"></g><text id="vm1" x="${tx}" y="${h/2-3}" font-size="17" font-weight="600" fill="#f2f5f1"></text><text id="vm2" x="${tx}" y="${h/2+17}" font-size="14" fill="#a7b3ad"></text>`}
function marker(){const g=document.getElementById('pdots');if(!g||!V||!V.k)return;const R=X.R;
  const dot=(r,c,q)=>{const f=at(phys(r)),o=((r.u??.35)-1)*.6;return`<circle${r.rest&&!r.me?' opacity=".4"':''} cx="${(V.cx+(f.x+f.ty*o)*V.k).toFixed(1)}" cy="${(V.cy-(f.y-f.tx*o)*V.k).toFixed(1)}" r="${q}" fill="${c}" stroke="#fff" stroke-width="${r.me?2:1}"/>`};
  g.innerHTML=R.all.filter(r=>!r.me&&!r.done).map(r=>dot(r,r.derny?'#111':r.team[0],3.4)).join('')+dot(R.me,'#ff6a2b',5);
  const a=document.getElementById('vm1'),b=document.getElementById('vm2');if(a){a.textContent=mapInfo[0];b.textContent=mapInfo[1]}}
const ptx=p=>p<0?`−${-p}`:p;
const lapT=t=>X.nf(t)+' s';
function lapClock(r,s){const R=X.R,k=Math.floor(s/LAP);if(r.lk==null){r.lk=k;r.lt=R.t;return}if(k>r.lk){const t=(R.t-r.lt)/(k-r.lk);if(r.lk>=0&&t>8){r.last=t;r.best=Math.min(r.best||1e9,t)}r.lk=k;r.lt=R.t}}
// Anropas sist i commonHud, både i träning och i lopp
function tiles(){const R=X.R,me=R.me,$=X.$,train=R.kind==='train',s=(R.laps||0)*R.d.total+me.dist;
  if(train){lapClock(me,s);mapInfo=[`Varv ${Math.floor(s/LAP)+1}`,`${me.last?'Senaste varvet '+lapT(me.last)+', bästa '+lapT(me.best):'250 meter per varv'}`];draw('VELODROMEN',String(Math.floor(s/LAP)+1),me.last?[['','Senaste varvet',lapT(me.last)],['','Bästa varvet',lapT(me.best)]]:[])}
  const put=(id,l,v)=>{const e=$(id);if(e){e.textContent=v;e.previousElementSibling.textContent=l}};
  put('sGrade',me.mt?'Ditt varv':'Varvtid',me.last?lapT(me.last):'–');put('sEle','Bästa varv',me.best?lapT(me.best):'–');
  const left=train?Math.floor(s/LAP)+1:Math.max(0,R.laps0-Math.max(0,Math.floor(R.e(act1(me))/LAP)));
  $('gradeB').innerHTML=`<b>${left}</b><span>${train?'Varv nummer':left===1?'Sista varvet':'Varv kvar'}</span>`}

/* ---------- loppen ---------- */
const EV={
  scratch:{n:'Scratch',laps:[20,40],d:'Alla startar samtidigt, först över mållinjen vinner. Den som varvar klungan leder.',en:"Scratch race. First across the line wins it. Stay near the front and save your sprint."},
  tempo:{n:'Temporace',laps:[20,40],d:'Från sjätte varvet får den som är först över linjen 1 poäng, varje varv. Varva klungan och få 20.',en:"Tempo race. One point every lap for the first across the line. Pick the laps you want."},
  elim:{n:'Utslagning',laps:[22,22],d:'Vartannat varv åker sista cyklisten över linjen ut. De två sista spurtar om segern.',en:"Elimination race. Every second lap the last rider is out. Whatever you do, don't be last!"},
  points:{n:'Poänglopp',laps:[40,100],d:'Spurt var tionde varv: 5, 3, 2 och 1 poäng, dubbelt i sista. Ett varvs försprång ger 20 poäng, tappat varv kostar 20.',en:"Points race. Sprint every ten laps, and a lap on the field is worth twenty. Choose your sprints wisely."},
  madison:{n:'Parlopp',laps:[40,120],d:'Som i sexdagarslopp. Du kör ett eller två varv för fullt, växlar med din partner och vilar tills det är din tur igen. Poängspurt var tionde varv.',en:"Madison. Flat out on your turn, then sling your partner in and recover. Every ten laps there's a sprint."},
  keirin:{n:'Keirin',laps:[6,6],d:'Sex cyklister bakom en motorcykel som ökar farten. Den kör av med tre varv kvar, sedan är det full spurt.',en:"Keirin. Sit behind the motorbike, stay calm. With three laps to go it pulls off, and then it's war."},
  ip:{n:'Förföljelse',laps:[16,16],d:'Du mot en motståndare, start på var sin sida av banan. 1, 2, 3 eller 4 km för fullt. Kör ikapp hen eller sätt bästa tiden.',en:"Individual pursuit. You against the rider on the other side. Start controlled, then hold it."},
  cup:{n:'Förföljelsecup',laps:[16,16],legs:['ip','ip','ip'],d:'Åtta cyklister, en mot en. Vinnaren går vidare från kvartsfinal till semifinal och final. Sparas mellan heaten.'},
  omni:{n:'Omnium',legs:['scratch','tempo','elim','points'],d:'Fyra lopp samma dag: scratch, temporace, utslagning och poänglopp. Flest poäng totalt vinner. Sparas mellan loppen.'}};
// Guiden som fälls ut när man trycker på ett lopp. go = regler, how = så kör du, {h}/{p}/{s} = watt på hjul, i förföljelse och i spurt
const GUIDE={
  scratch:{go:'Alla startar tillsammans och kör ett bestämt antal varv. Bara ordningen i mål räknas. Kör du ifrån och kommer ikapp klungan bakifrån leder du med ett varv.',
    how:['Ligg på hjul som trea till femma. Där räcker ungefär {h} W.','Hamnar du först, släpp lite på trycket så kör någon annan fram.','Flytta fram med tre varv kvar och spurta när ungefär ett halvt varv återstår.'],miss:'Att dra klungan i flera varv och vara tom när spurten börjar.'},
  tempo:{go:'De fem första varven är utan poäng. Sedan får den som är först över linjen 1 poäng, varje varv. Varvar du klungan får du 20 poäng, blir du varvad förlorar du 20.',
    how:['Välj några varv att spurta på och vila på hjul däremellan.','Gå gärna direkt efter att någon annan har spurtat, då är farten lägre.','Ett par poäng räcker ofta långt, så ta dem du kan få billigt.'],miss:'Att jaga varje poäng. Då är benen slut efter halva loppet.'},
  elim:{go:'Vartannat varv åker den som är sist över linjen ut. När två är kvar avgör sista spurten.',
    how:['Ligg i främre halvan men inte först. På hjul räcker ungefär {h} W.','Titta på kartan: den visar hur långt det är till nästa utslagning och vem som ligger sist.','Flytta fram ett halvt varv före linjen, innan alla andra gör det.'],miss:'Att vänta för länge. Från sista plats måste du köra utanpå, och det är längre väg i kurvan.'},
  points:{go:'Spurt var tionde varv ger 5, 3, 2 och 1 poäng till de fyra första. Sista spurten ger dubbelt. Varvar du klungan får du 20 poäng, blir du varvad förlorar du 20.',
    how:['Klockan ringer när det är dags. Ta då ett bra hjul nära täten.','Spurta de sista 150 till 200 metrarna, med minst {s} W om du kan.','Vila på hjul direkt efteråt, runt {h} W. Hoppa över en spurt om du är trött.','Spara till sista spurten, den är värd mest.'],miss:'Att ta allt i första spurten. Loppet vinns av den som orkar hela vägen.'},
  madison:{go:'Åtta par kör mot varandra, och bara en i varje par tävlar åt gången. Du kör {vv}, kör ikapp din partner som rullar högt upp i banan och slungar in hen. Sedan vilar du tills partnern har kört {vv}. Spurt var tionde varv ger 5, 3, 2 och 1 poäng, dubbelt i sista. Varvar ni klungan får ni 20 poäng, blir ni varvade förlorar ni 20.',
    how:['Kör för fullt när det står KÖR, ungefär {m} W eller mer. Det tar omkring {vs} sekunder.','När du har kört {vv} håller du farten de sista metrarna fram till din partner.','Trampa riktigt lätt när det står VILA. Rutan räknar ned till nästa växling.','Partnern är lika stark som du och kör vidare där du lämnar över, så varje meter du vinner räknas.'],miss:'Att trampa hårt under vilan. Då räcker inte benen till de sista varven.'},
  keirin:{go:'Sex cyklister ligger på rad bakom en motorcykel som ökar farten i tre varv. Startplatsen lottas. När motorcykeln kör av är det tre varv kvar och fritt fram.',
    how:['Sitt lugnt på hjul bakom motorcykeln, det går inte att köra om där.','Ligger du långt bak, börja flytta fram när det är två varv kvar.','Ligger du långt fram, vänta till sista varvet och ge sedan allt, {s} W eller mer.'],miss:'Att spurta så fort motorcykeln kör av. Tre varv är för långt för full spurt.'},
  ip:{go:'Du och en motståndare startar på var sin sida av banan och kör {km} km, {varv} varv. Bäst tid vinner. Kör någon ikapp den andra är loppet slut.',
    how:['Starta kontrollerat. Första varvet känns alltid lätt.','Håll jämnt tryck, ungefär {p} W på den här distansen. Det finns inget hjul att vila på.','Titta vid stoppuret: grönt med plus betyder att du leder, rött med minus att du ligger efter.','Försök hålla varvtiderna lika. Öka de sista två varven.'],miss:'Att starta för hårt och tappa farten efter halva loppet.'},
  cup:{go:'Åtta cyklister lottas i par och kör förföljelse över {km} km. Vinnaren går vidare, förloraren åker ut. Förlorar du semifinalen kör du om brons.',
    how:['Kör varje heat som en vanlig förföljelse, ungefär {p} W med jämnt tryck.','Titta vid stoppuret: grönt med plus betyder att du leder, rött med minus att du ligger efter.','Leder du klart i slutet kan du släppa lite och spara ben till nästa heat.','Välj 1 eller 2 km om du vill köra hela turneringen i ett svep. Annars kan du dela upp den, den sparas.'],miss:'Att tömma sig helt i kvartsfinalen fast du leder stort.'},
  omni:{go:'Scratch, temporace, utslagning och poänglopp i följd. Seger i något av de tre första ger 40 poäng, tvåan får 38, trean 36 och så vidare. I poängloppet läggs spurtpoängen till, och flest poäng totalt vinner.',
    how:['Jämna placeringar slår en seger och ett dåligt lopp.','Lägg krutet på utslagningen, där är det lätt att åka ut tidigt.','Räkna inför poängloppet: är du nära täten räcker det med några bra spurter.','Du kan vila mellan loppen, ställningen sparas.'],miss:'Att tömma sig helt i scratchen när tre lopp återstår.'}};
const ROLL=2; // så sakta rullar den som vilar i parlopp, m/s
let gOpen=false;
function guide(id){const g=GUIDE[id],S=X.S,W=k=>Math.round(S.pftp*k/5)*5,f=t=>t.replace('{h}',W(.73)).replace('{p}',W(ipF(ipKm()))).replace('{km}',ipKm()).replace('{varv}',ipKm()*4).replace('{s}',W(1.5)).replace('{m}',W([1.3,1.22][turn()-1])).replace(/\{vv\}/g,turn()===2?'två varv':'ett varv').replace('{vs}',turn()*20);
  return`<div class="vguide" id="vguide"><h3>Reglerna</h3><p>${f(g.go)}</p><h3>Så kör du</h3><ol>${g.how.map(t=>`<li>${f(t)}</li>`).join('')}</ol><p><b>Vanligaste misstaget:</b> ${g.miss}</p>${S.src==='hr'&&id==='madison'?'<p><b>Med bara puls:</b> pulsen hinner inte upp och ned på så kort tid, så appen räknar upp watten lite när det är din tur.</p>':S.src==='hr'&&id!=='ip'&&id!=='cup'?'<p><b>Med bara puls:</b> börja dina spurter lite tidigare, för pulsen ligger några sekunder efter benen.</p>':''}</div>`}
const LENS=[['Kort','Halva distansen eller mindre'],['Full längd','Som på VM och OS']];
// Förföljelsens distans i km, och hur många gånger FTP man orkar hålla på den
const ipKm=()=>[1,2,3,4].includes(X.S.vip)?X.S.vip:4,ipF=km=>({1:1.3,2:1.14,3:1.06})[km]||1,ttId=km=>'velodrom@'+km*1000;
const MLAPS=[10,20,30,40,60,80,120,200],mlaps=()=>MLAPS.includes(X.S.vml)?X.S.vml:40; // parloppets längd väljs fritt, 120 och 200 varv är damernas och herrarnas distans på OS
const lapsOf=id=>id==='madison'?mlaps():id==='ip'||id==='cup'?ipKm()*4:EV[id].laps[X.S.vlen?1:0];
const minOf=(id,n=lapsOf(id))=>{const v=X.steadySpeed(X.S.pftp*(id==='ip'||id==='cup'?ipF(ipKm()):id==='madison'?1.15:.98),0,X.S.pkg,CDA);return n*LAP/Math.max(4,v)/60};
const evId=()=>EV[X.S.vev]?X.S.vev:'scratch';
// Parlopp: åtta par. Din partner är lika stark som du, de andra lottas ur startfältet och får var sin partner
const PC=[['#e8202a','#ffffff'],['#1d4fd8','#ffd200'],['#111111','#36c06a'],['#ffd200','#111111'],['#00a7e1','#ffffff'],['#7a1fa2','#ff8ad8'],['#0f7a4a','#ffffff']];
let PF=null;
function pairs(all){if(PF&&PF.all===all)return PF.f;const S=X.S,nm=X.shuffle(X.NAMES.filter(n=>!all.some(f=>f.name===n[0]))),kg=72,wkg=S.pftp/(S.pkg-8);
  const f=[{name:nm[7][0],nat:nm[7][1],type:'roul',team:LOOK.team(),kg,m:kg+8,ftp:wkg*kg,wkg,wp:20000,agg:.5,ai:true,mate:true,p:0}];
  all.slice(0,7).forEach((a,i)=>{const w=a.wkg*(.97+rnd()*.06);f.push({...a,team:PC[i],p:i+1},{...a,name:nm[i][0],nat:nm[i][1],team:PC[i],p:i+1,wkg:w,ftp:w*a.kg,wp:13000+rnd()*11000})});
  PF={all,f};return f}
const act1=r=>r.rest?r.mt:r,mine=r=>!!(r.me||r.mt&&r.mt.me); // den i paret som tävlar just nu, och om det är ditt par
const tn=r=>r.mt?mine(r)?`Du och ${X.sur(r.me?r.mt:r)}`:[r,r.mt].map(X.sur).sort().join(' & '):r.me?'Du':X.sur(r);
const turn=()=>X.S.vturn===2?2:1; // varv per växling i parlopp
const need=id=>id==='keirin'?5:id==='ip'?1:id==='cup'?7:11;
const CDA=.27; // lägre luftmotstånd än på landsväg: tempoställning och ingen vind
let OM=null;
const savedOmni=()=>{const o=X.LS.get('spin-omnium',null);return o&&Array.isArray(o.field)&&o.field.length===11&&o.leg>0&&o.leg<4&&o.pts?o:null};

/* --- förföljelsecupen: slots är paren i ordning, r = omgång. I sista omgången är första paret final och andra brons --- */
let CUP=null;
const savedCup=()=>{const c=X.LS.get('spin-cup',null);return c&&Array.isArray(c.field)&&c.field.length===7&&c.r>0&&c.r<3&&Array.isArray(c.slots)&&c.slots.includes('Du')&&Array.isArray(c.log)?c:null};
const cupRound=c=>c.r===0?'Kvartsfinal':c.r===1?'Semifinal':c.slots.indexOf('Du')<2?'Final':'Bronsheat';
const cupOpp=c=>{const i=c.slots.indexOf('Du');return c.field.find(f=>f.name===c.slots[i^1])};
function newCup(field){const q=X.shuffle(field.map((_,i)=>.91+i*.02));return{km:ipKm(),r:0,field:field.map((f,i)=>({...f,q:q[i]+rnd()*.01})),slots:X.shuffle(['Du',...field.map(f=>f.name)]),log:[]}}
// Avgör omgången: ditt heat är kört, de andra lottas efter styrka
function cupAdvance(c,won){const w=[],l=[],Q=n=>c.field.find(f=>f.name===n).q+X.gauss()*.012;
  for(let i=0;i<c.slots.length;i+=2){const a=c.slots[i],b=c.slots[i+1],aw=a==='Du'?won:b==='Du'?!won:Q(a)>Q(b);w.push(aw?a:b);l.push(aw?b:a)}
  c.log.push(w.map((x,i)=>[x,l[i]]));c.slots=c.r===0?w:c.r===1?[...w,...l]:[];c.r++}
const cupHTML=c=>c.log.map((R,r)=>`<h3 style="margin:14px 0 4px;font-size:20px">${['Kvartsfinaler','Semifinaler','Final och brons'][r]}</h3><div class="vcup">${R.map(([w,l])=>`<div class="${w==='Du'||l==='Du'?'me':''}"><b>${esc(w)}</b><span>${esc(l)}</span></div>`).join('')}</div>`).join('');

/* --- startsidan --- */
function setup(){const $=X.$,S=X.S,id=evId(),so=id==='omni'?savedOmni():id==='cup'?savedCup():null,pur=id==='ip'||id==='cup',lg=so?id==='cup'?so.r:so.leg:0;
  $('vevs').innerHTML=Object.entries(EV).map(([k,e])=>`<button class="goal" data-ve="${k}" aria-pressed="${k===id}" aria-expanded="${k===id&&gOpen}"><b>${e.n}<em class="vmore">${k===id&&gOpen?'Dölj':'Så kör du'}</em></b><span>${e.d}</span></button>${k===id&&gOpen?guide(k):''}`).join('');
  const one=id!=='omni'&&EV[id].laps[0]===EV[id].laps[1];
  $('vlens').innerHTML=pur?[1,2,3,4].map(k=>{const b=X.ttLoad(ttId(k)).best;return`<button class="chip" data-vk="${k}" aria-pressed="${ipKm()===k}">${k} km${b?' · PB '+X.fmt(b.time):''}</button>`}).join(''):one?'':LENS.map(([n],i)=>`<button class="chip" data-vl="${i}" aria-pressed="${(S.vlen?1:0)===i}">${n}</button>`).join('');
  if(id==='madison')$('vlens').innerHTML=`<p class="note" style="flex:1 1 100%;margin:0">Hur långt?</p>${MLAPS.map(k=>`<button class="chip" data-vm="${k}" aria-pressed="${mlaps()===k}">${k} varv · ${Math.round(minOf(id,k))} min</button>`).join('')}<p class="note" style="flex:1 1 100%;margin:6px 0 0">Hur ofta vill ni växla?</p>${[1,2].map(k=>`<button class="chip" data-vt="${k}" aria-pressed="${turn()===k}">${k===1?'Varje varv':'Vartannat varv'}</button>`).join('')}`;
  const legs=EV[id].legs||[id],ln=so&&id==='omni'?so.len:S.vlen,kk=S.vip;if(so&&id==='cup')S.vip=so.km;const keep=S.vlen;S.vlen=ln;
  $('stages').innerHTML=legs.map((k,i)=>`<div${so&&i<lg?' style="opacity:.5"':''}><div style="height:110px;background:url(data/velodrom-thumb.jpg) center/cover;position:relative"><span class="surf track">Bana</span></div><p><b>${id==='cup'?['Kvartsfinal','Semifinal','Final eller brons'][i]:(legs.length>1?i+1+'. ':'')+EV[k].n}</b>${lapsOf(k)} varv · ${X.nf(lapsOf(k)*LAP/1000)} km · ca ${Math.max(1,Math.round(minOf(k)))} min${so&&i<lg?' · klar':''}</p></div>`).join('');S.vlen=keep;S.vip=kk;
  $('vnote').textContent=id==='omni'?`Totalt ca ${Math.round(legs.reduce((a,k)=>a+minOf(k),0))} min cykling. Plats 1 ger 40 poäng, sedan 38, 36 och så vidare i de tre första loppen. I poängloppet läggs poängen ihop.`:id==='keirin'?'Motorcykelns fart anpassas efter din FTP, högst 50 km/h.':id==='madison'?`Du kör ungefär halva tiden och vilar resten, alltså intervaller på ungefär ${turn()===2?50:25} sekunder.`:id==='elim'?'Åker du ut är loppet slut för dig, så hur länge det varar beror på hur länge du klarar dig.':pur?'Bästa tiden sparas för varje distans.':'';
  $('contBox').innerHTML=so?`<button class="go" id="veloCont" style="width:100%;max-width:420px;margin-bottom:10px">Fortsätt ${id==='cup'?`cupen: ${cupRound(so).toLowerCase()}, ${so.km} km`:'omnium: '+EV[legs[so.leg]].n}</button>`:'';
  $('raceGo').textContent=so?id==='cup'?'Starta en ny cup':'Starta om från första loppet':`Starta ${EV[id].n.toLowerCase()}`;
  return so}
const fieldFor=all=>evId()==='madison'?pairs(all):all.slice(0,need(evId()));

function begin(field,resume){const id=evId();CUP=null;
  if(id==='cup'){OM=null;CUP=resume&&savedCup()||null;if(CUP){X.S.vip=CUP.km;X.save()}else{CUP=newCup(fieldFor(field));X.LS.set('spin-cup',null)}return run('ip',[cupOpp(CUP)])}
  if(id==='omni'){const so=resume&&savedOmni();if(so){X.S.vlen=so.len;X.save();OM=so}else{OM={field,leg:0,len:X.S.vlen?1:0,pts:{Du:0}};field.forEach(r=>OM.pts[r.name]=0);X.LS.set('spin-omnium',null)}run(EV.omni.legs[OM.leg])}
  else{OM=null;run(id,fieldFor(field))}}

async function run(id,field,sv){
  const {$,S}=X,ev=EV[id],km=ipKm(),laps=lapsOf(id),total=laps*LAP,d=course(laps),last=OM&&OM.leg===3;field=field||OM.field;
  const evn=CUP?`Förföljelsecup, ${cupRound(CUP).toLowerCase()}`:id==='ip'?`Förföljelse ${km} km`:(OM?'Omnium: ':'')+ev.n;
  X.TOUR={rt:{name:evn,stages:['velodrom'],fmt:['bana']},stage:0,field:[],gc:{},velo:true};
  await X.enterRide('velodrom','race',d,false);
  const scene=X.scene,hrCap=x=>X.hrMode()?1+(x-1)*.6:x,mad=id==='madison',NT=turn(),TURN=NT*LAP,spr=mad||id==='points',pay=spr||id==='tempo',M=mad?[1.27,1.2][NT-1]:1,ip=id==='ip',kei=id==='keirin';
  const me={name:'Du',me:true,dist:0,v:0,m:S.pkg,ftp:S.pftp,wp:20000,wbal:20000,sv:0,u:.35,team:LOOK.team(),lg:0,pts:0,L:-1,own:0,type:'all'};
  me.v3d=X.myRider();scene.add(me.v3d.g);
  const ai=field.map((f,i)=>{const T=X.TY(f),r={...f,dist:0,v:0,wbal:f.wp,lg:0,pts:0,L:-1,sv:0,u:.35,ub:.25+rnd()*.35,form:1+clamp(X.gauss()*.025,-.055,.055),mood:.5+rnd(),cda:CDA*Math.pow(f.kg/Math.max(45,S.pkg-8),.75),ph:rnd()*6,state:'pace',until:0,swing:0,pullT:0,pullMax:14+rnd()*16,cad:92,sprF:.9+rnd()*.18,attacks:0,launch:.7+rnd()*1.7,kick:0};
    r.v3d=X.makeRider(r.team[0],new T3.Color(r.team[1]).getHex(),X.sur(r));scene.add(r.v3d.g);return r});
  if(mad)[me,...ai].forEach((r,i,a)=>{r.mt=a[i^1];r.rest=i%2===1;r.run=0;r.ur=4.5+(i>>1)%3*.55});
  if(last){me.pts=OM.pts.Du;ai.forEach(r=>r.pts=OM.pts[r.name]||0)}
  const R=X.R={kind:'race',velo:true,ev:{id,n:evn,t:CUP?`${cupRound(CUP)} · ${km} km`:evn},id:'velodrom',d,me,ai,all:[me,...ai],laps0:laps,speed:1,t:0,hr:S.prest+45,cad:0,effort:0,gear:6,paused:false,events:[],P:0,p3:[],start:Date.now(),rec:[],marks:[],turns:[],alive:ai.length+1};
  const e=R.e=r=>r.dist-LAP*r.lg;

  /* --- startuppställning --- */
  let derny=null;const vE=Math.min(13.9,X.steadySpeed(S.pftp*1.3,0,S.pkg,CDA));
  if(ip){ai[0].o0=HALF;ai[0].ipP=X.powerFor(X.steadySpeed(S.pftp*hrCap(ipF(km))*X.diffF()*(ai[0].q||.93+rnd()*.1)*{1:.965,2:.985,3:1,4:1.015}[km],0,S.pkg,CDA),0,ai[0].m,ai[0].cda);ai[0].L=0;me.L=0;ai[0].ub=.1}
  else if(kei){derny={name:'Derny',derny:true,dist:-2,v:vE*.6,u:.3,lg:0,team:['#111','#111'],L:0};derny.v3d=buildDerny();scene.add(derny.v3d.g);R.all.push(derny);
    const seq=X.shuffle(R.all.filter(r=>!r.derny));seq.forEach((r,i)=>{r.dist=-5-i*2.2;r.v=vE*.6});R.slot=seq.indexOf(me)+1}
  else{const v0=Math.min(8,X.steadySpeed(S.pftp*.6,0,S.pkg,CDA)),seq=X.shuffle(R.all.filter(r=>!r.rest));seq.splice(seq.indexOf(me),1);seq.splice(3+Math.floor(rnd()*3),0,me);seq.forEach((r,i)=>{r.dist=-2-Math.floor(i/2)*2.6;r.u=i%2?1.25:.35;r.v=v0});
    if(mad)seq.forEach((r,i)=>{const m=r.mt;m.dist=8+i*6;m.u=m.ur;m.v=ROLL})}
  let on=R.all; // de som tävlar just nu. I parlopp räknas inte den som vilar

  const dir={pace:.93,until:12,hunt:0,lastAtk:-10,easy:0};
  const say=(t,big)=>{R.events.push({t:R.t,text:t});if(!me.done&&R.speed<=10)big?X.bigAlert(t):(R.note={t:R.t,text:t})};
  const quiet=()=>me.done||R.speed>5;
  const lapsLeftOf=x=>laps-x/LAP;
  // Nästa mållinje som betyder något, i varv
  const nextMark=k=>id==='elim'?Math.ceil((k+.001)/2)*2:spr?Math.ceil((k+.001)/10)*10:id==='tempo'?Math.max(6,Math.ceil(k+.001)):laps;
  const got={},plan={};R.live={dir,got,plan};

  const front=(r,skip)=>{let b=null,g=1e9;for(const o of on){if(o===r||o.done||o.swing>R.t||(o.offT!=null)||skip&&skip(o))continue;const q=ahead(o,r);if(q>.3&&q<45&&q<g){g=q;b=o}}return{w:b,g}};
  const shelter=r=>{let s=0;for(const o of on){if(o===r||o.done||o.offT!=null)continue;const g=ahead(o,r);if(g<.3||g>9)continue;const side=clamp(1.5-Math.abs(o.u-r.u),0,1);s=Math.max(s,(o.derny?.42*clamp((9-g)/5,0,1):X.draftAt(g,r.v))*side)}return s};
  const move=(r,P,dt,sv)=>{X.stepRider(r,P/(1-sv),0,dt,r.me?CDA:r.cda);const k=at(phys(r)).k;r.dist-=r.v*dt*(1-1/(1+k*Math.max(0,r.u)))}; // längre väg högt upp i kurvan
  // Sidled: nere vid mätlinjen om det går, utanför när man kör om eller har släppt täten
  function lane(r,dt,pass){if(ip){r.u+=(.3-r.u)*Math.min(1,dt);return}
    let L=r.swing>R.t?3.3:r.me?.35:r.ub;
    if(mad&&r.mt.near)L=Math.max(L,1.5);
    for(const o of on){if(o===r||o.done||o.offT!=null)continue;const a=ahead(o,r),g=a>HALF?a-LAP:a;
      if(pass&&g>0&&g<7&&o.u<r.u+.9&&o.u>r.u-.75&&!(o.swing>R.t))L=Math.max(L,o.u+.8);
      if(Math.abs(g)<1.95&&(o.u<r.u-.01||Math.abs(o.u-r.u)<=.01&&g>0))L=Math.max(L,o.u+.68)}
    const q=(r.swing>R.t?1.7:1.35)*dt;r.u+=clamp(clamp(L,.2,5.8)-r.u,-q,q)}
  function bump(r,dt){for(const o of on){if(o===r||o.done||o.offT!=null)continue;const g=ahead(o,r);if(g<1.75&&g>.05&&Math.abs(o.u-r.u)<.5&&r.v>o.v)r.v=Math.max(o.v-.6,Math.min(r.v,o.v+(g-1.6)))}}

  /* --- växlingen i parlopp ---
     Den som vilar rullar sakta högst upp. När partnern har kört sitt varv (eller två) och närmar sig bakifrån tar hen fart, de kör sida vid sida
     i en sekund (slT) och sedan tar hen över hela loppläget: plats, varv, poäng och planer. near = partnern är strax här. */
  const CARRY=['lg','pts','L','brk','brkT','grit','want','kick','up','upP','upTo','atkP','until','nk','nap','attacks','over'];
  function rest(r,dt){const a=r.mt,g=ahead(r,a),back=g>HALF&&r.slT!=null?g-LAP:g,left=total-e(a);
    if(r.me){r.wbal=Math.min(r.wp,r.wbal+Math.max(0,S.pftp-R.P)*dt*.6);r.sv=0;r.gap=1e9;r.wheel=null;r.hold=false;r.lead=0}else{r.wbal=Math.min(r.wp,r.wbal+r.ftp*.6*dt*.6);r.P=r.ftp*(r.near?.9:.35);r.cad=r.v*9+30}
    r.near=a.run>TURN-LAP*.4&&left>120&&(g<a.v*1.6||r.slT!=null);
    if(r.slT==null&&r.near&&a.v>3&&g<(a.v-r.v)*.3+.5)r.slT=R.t;
    let to,q;if(r.slT!=null){r.v+=(a.v+(.2-back)*1.2-r.v)*Math.min(1,dt/.28);to=a.u+.85;q=2.6}
    else{const t=r.near?a.v*.55:Math.min(ROLL,a.v*.6);r.v+=clamp(t-r.v,-(r.v>7?5:2.8)*dt,2*dt);to=r.near&&g<16?2.6:r.ur;q=1.5}
    r.u+=clamp(to-r.u,-q*dt,q*dt);r.dist+=r.v*dt;if(r.me)r.own+=r.v*dt;
    if(r.slT!=null&&R.t-r.slT>1){r.dist-=r.v*dt;if(r.me)r.own-=r.v*dt;swap(a,r)}} // den nya tar sitt eget steg strax efter
  function swap(a,r){r.dist+=Math.round((a.dist-r.dist)/LAP)*LAP;for(const k of CARRY)r[k]=a[k];
    r.state=a.state==='attack'?'attack':'pace';r.v=Math.max(r.v,a.v);r.rest=false;r.run=0;r.t0=R.t;r.spr=0;r.swing=r.passT=0;r.sv=a.sv;r.P=r.me?0:r.ftp*M;r.slT=null;r.near=false;
    a.rest=true;a.run=0;a.want=a.up=a.brk=0;a.state='pace';a.slT=null;
    if(r.me){say('Kör!',1);if(!quiet())X.ds('go',[NT===2?"Go go go! Two laps, all in!":"Go go go! One lap, all in!","You're in! Full gas!","Your turn{H}! Hit it!"],0,3)}
    else if(a.me){R.turnsN=(R.turnsN||0)+1;say('Vila!',1);if(!quiet())X.ds('rest',["Good change. Now breathe, spin easy.","Nice one. Recover, your partner has it.","Great lap{H}. Easy legs now."],0,3)}}
  // Ditt eget varv klockas från växlingen och ett varv framåt
  function myLap(){if(!me.rest&&me.run>=TURN&&!me.lapped){me.lapped=1;me.last=(R.t-(me.t0||0))/NT;me.best=Math.min(me.best||1e9,me.last)}else if(me.rest)me.lapped=0}

  function stepMe(dt){let P=R.cad<20&&S.src!=='demo'&&!X.fresh('power')?0:R.P;
    if(mad&&X.hrMode()&&!X.fresh('power'))P*=1.35; // pulsen visar snittet av varv och vila
    if(P>S.pftp)me.wbal=Math.max(0,me.wbal-(P-S.pftp)*dt);else me.wbal=Math.min(me.wp,me.wbal+(S.pftp-P)*dt*.6);
    if(ip){move(me,P,dt,0);lane(me,dt);return}
    let {w,g}=front(me);const sv=shelter(me);me.sv+=(sv-me.sv)*Math.min(1,dt*2.5);move(me,P,dt,me.sv);me.hold=false;
    if(w&&g<5.5){const nd=X.powerFor(w.v,0,me.m,CDA),top=derny&&derny.offT==null?1e9:Math.max(nd,S.pftp*.45)*(X.hrMode()&&!X.fresh('power')?1.25:1.08);
      if(P<top&&P>nd*(1-me.sv)*.86){me.v+=clamp(w.v+(g-1.95)*.5-me.v,-3,3)*Math.min(1,dt*2);me.hold=true;me.over=0}
      else if(P>=top)me.over=(me.over||0)+dt;
      if(w.derny&&g<2.6)me.v=Math.min(me.v,w.v)}
    else me.over=Math.max(0,(me.over||0)-dt);
    me.wheel=w;me.gap=g;me.lead=g>14?(me.lead||0)+dt:0;lane(me,dt,me.over>.5);bump(me,dt)}

  function stepAI(r,dt,C){
    const ftp=r.ftp*r.form*X.TY(r).flat,T=X.TY(r),x=e(r),toEnd=total-x;let P,pass=false;
    if(ip){P=r.ipP*(1+.03*Math.sin(R.t/37+r.ph))*(R.t<9?1+.5/ipF(km)**3:1)*(toEnd<400?1.1:1)}
    else{
      const {w,g}=front(r,o=>r.passed===o&&r.passT>R.t),sv=shelter(r);r.sv+=(sv-r.sv)*Math.min(1,dt*3);
      const inMain=C.main&&C.main.r.includes(r),hd=!w||g>(r.wbal>r.wp*.3?35:14);
      let pace=inMain?(dir.hunt>R.t?Math.max(dir.pace,1.0):dir.pace):r.brk?r.grit:C.main&&x>C.main.f?.9:.98;pace*=M;if(R.t<25&&!kei)pace*=.8+.2*R.t/25;
      const own=ftp*pace;
      const follow=cap=>{const nd=X.powerFor(w.v,0,r.m,r.cda)*(1-r.sv);return clamp(nd+20*(g-2.05)+55*(w.v-r.v),0,cap)};
      const cap=r.wbal>r.wp*.12?ftp*(mad?1.75:1.5):ftp*.98;
      // spurt: mot mål, eller mot nästa poänglinje om han vill ha den
      const mk=r.want&&r.want*LAP>x?r.want*LAP-x:0,fin=kei?lapsLeftOf(x)<r.launch&&!C.derny:toEnd<r.finD;
      if(r.state==='cracked'){P=w&&g<6?Math.min(follow(ftp*.8),ftp*.8):ftp*.76;if(r.wbal>r.wp*.4)r.state='pace'}
      else if(fin||mk&&mk<r.kick){if(!r.spr||R.t-r.spr>120)r.spr=R.t;const f=1-clamp((R.t-r.spr-(kei?14:11))/45,0,.38);P=ftp*hrCap(Math.max(mad?1.5:0,1+(T.sprint-1)*(kei?.75:1)))*r.sprF*f*(r.wbal>r.wp*.1?1:.68);pass=true}
      else if(r.state==='attack'){P=ftp*r.atkP;pass=true;if(R.t>r.until||r.wbal<r.wp*.25)r.state='pace'}
      else if(r.swing>R.t){P=own*.5;
        // har alla passerat går han ner på sista hjulet
        const behind=on.some(o=>o!==r&&!o.done&&!(o.swing>R.t)&&ahead(r,o)<9);if(!behind)r.swing=0}
      else if(r.up>R.t&&r.wbal>r.wp*.15){P=Math.max(own*1.05,ftp*r.upP);pass=true;if(C.act.indexOf(r)<2||C.act.length-C.act.indexOf(r)>r.upTo)r.up=0}
      else if(r.passT>R.t){P=own*1.08;pass=true}
      else if(!hd){P=follow(cap);r.pullT=0;const nd=X.powerFor(w.v,0,r.m,r.cda);
        if(w.me&&me.lead>16+r.ph*2&&T.pull&&g<4){r.passed=w;r.passT=R.t+9;me.lead=0} // har du dragit länge tar någon annan över
        if(!C.derny&&nd<own*.88&&g<4){r.slow=(r.slow||0)+dt;if(r.slow>(T.pull?2.5:9)+r.ph){r.passed=w;r.passT=R.t+7;r.slow=0}}else r.slow=0}
      else{P=own;r.pullT+=dt;const oth=on.some(o=>o!==r&&!o.done&&!o.derny&&ahead(r,o)<9);
        if(oth&&!kei&&r.pullT>(T.pull?r.pullMax*(.6+.4*T.pull):5)){r.swing=R.t+14;r.pullT=0;r.pullMax=12+rnd()*17}}
      if(kei&&!C.derny&&!fin&&hd)P=ftp*1.12;
      // attack för att varva klungan
      if((id==='scratch'||pay)&&inMain&&r.state==='pace'&&!fin&&!me.done&&R.t>45&&R.t-dir.lastAtk>25&&r.wbal>r.wp*.65&&C.main.f-x<20&&toEnd>LAP*3&&rnd()<.0011*T.att*r.mood*(dir.pace<.9?1.5:1)/(1+.5*r.attacks)*dt*(id==='scratch'?1.3:1)){
        r.state='attack';r.attacks++;r.brk=1;r.brkT=R.t;r.grit=.98+rnd()*.07;r.atkP=1.4+rnd()*.3+(M-1)*.7;r.until=R.t+18+rnd()*18;dir.lastAtk=R.t;if(rnd()<.55)dir.hunt=R.t+20+rnd()*40;say(`${X.sur(r)} försöker varva klungan!`)}
      if(r.brk&&inMain&&r.state!=='attack'&&R.t>r.until+4)r.brk=0;
    }
    if(!ip&&r.wbal<=0&&r.state!=='cracked'){r.state='cracked';r.brk=0;r.want=0;P=ftp*.76}
    r.P=r.P==null?P:r.P+(P-r.P)*Math.min(1,dt*(ip?1.5:3.5));
    if(r.P>ftp)r.wbal-=(r.P-ftp)*dt;else r.wbal=Math.min(r.wp,r.wbal+(ftp-r.P)*dt*.6);
    move(r,r.P,dt,r.sv);r.cad=86+r.P/r.ftp*14;lane(r,dt,pass);if(!ip)bump(r,dt)}

  /* --- mållinjen --- */
  function finish(r){r.done=true;r.time=R.t;r.place=(R.fin=(R.fin||0)+1);if(r.mt)Object.assign(r.mt,{done:true,time:r.time,place:r.place});if(mine(r))R.done=true}
  function out(r){r.done=true;r.out=true;r.outT=R.t;r.time=R.t;r.place=R.alive--;
    if(r.me){say('Du är utslagen',1);R.done=true}else if(!quiet())say(`${X.sur(r)} är utslagen. ${R.alive} kvar`)}
  function cross(r,k){if(k<=0)return;
    if(id==='elim'){if(k%2)return;const G=got[k]=got[k]||[];if(G.includes(r))return;G.push(r);
      const left=R.all.filter(o=>!o.done&&!G.includes(o));if(left.length===1&&!(k>=laps&&R.alive>2)){out(left[0]);if(R.alive===1){const v=R.all.find(o=>!o.done);if(v){v.done=true;v.time=R.t;v.place=1;if(v.me)R.done=true}}}return}
    const sp=pay&&(id==='tempo'?k>5:k%10===0)&&k<=laps;
    if(sp){const G=got[k]=got[k]||[];if(!G.includes(r)){G.push(r);const n=G.length,p=(id==='tempo'?[1]:[5,3,2,1])[n-1]||0,q=p*(spr&&k===laps?2:1);r.pts+=q;if(r.want===k)r.want=0;
      if(q){if(n===1)dir.easy=R.t+(id==='tempo'?2:9);if(r.me){say(`+${q} poäng!`,1);if(!quiet())X.ds('pt'+k,n===1?["Yes! You took it! Now recover on a wheel.","First across the line{H}! Brilliant. Breathe and recover."]:["Points in the bag. Good work, now recover."],5,2)}else if(mine(r))say(`${X.sur(r)} tog ${q} poäng åt er!`,1);else if(n===1)say(`${X.sur(r)} tog ${id==='tempo'?'poängen':'spurten'}`)}}}
    if(k>=laps)finish(r)}

  const standing=()=>{const A=R.all.filter(r=>!r.derny&&!r.rest),s=x=>A.slice().sort(x);
    if(id==='elim')return s((a,b)=>(a.place||0)-(b.place||0)||e(b)-e(a)).sort((a,b)=>(a.out||a.place?a.place:0)-(b.out||b.place?b.place:0));
    if(pay)return s((a,b)=>b.pts-a.pts||(a.place||99)-(b.place||99)||e(b)-e(a));
    if(ip)return s((a,b)=>a.done&&b.done?a.time-b.time:a.done?-1:b.done?1:b.dist-a.dist);
    return s((a,b)=>b.lg-a.lg||(a.place||99)-(b.place||99)||e(b)-e(a))};
  R.standing=standing;
  ai.forEach(r=>r.finD=r.type==='sprint'?130+rnd()*60:r.type==='attack'||r.type==='roul'?220+rnd()*160:160+rnd()*100);

  R.step=dt=>{R.t+=dt;
    if(!me.done){const inp=X.playerInputs(dt,S.pftp*(ip?1.02*hrCap(ipF(km)):kei?.9:mad?(me.rest?.42:[1.3,1.22][NT-1]):.86),S.pmax*(ip?.92:.87),94);R.P=Math.max(0,inp.P);R.psrc=inp.src;me.cad=R.cad;R.Psum=(R.Psum||0)+R.P*dt;R.Pn=(R.Pn||0)+dt;X.recTick(dt,mad?me.own:Math.max(0,me.dist));R.p3.push(R.P);if(R.p3.length>30)R.p3.shift()}
    if(derny&&derny.offT==null){const x=derny.dist/LAP,k=laps-3;derny.v+=(vE*(.6+.4*clamp(x/(k-.4),0,1))-derny.v)*Math.min(1,dt);derny.dist+=derny.v*dt;if(derny.dist>k*LAP){derny.offT=R.t;say('Motorcykeln kör av. Tre varv kvar!',1);bell(1);if(!quiet())X.ds('off',"The bike is off! Three laps. Find a wheel and be ready to go!",0,3)}}
    else if(derny&&!derny.done){derny.u-=1.6*dt;derny.v=Math.max(4,derny.v-1.2*dt);derny.dist+=derny.v*dt;if(R.t-derny.offT>3.2){derny.done=true;derny.outT=-9}}
    for(const r of R.all)if(r.done&&!r.out&&!r.derny&&!r.me){r.v=Math.max(6,r.v-.8*dt);r.dist+=r.v*dt;r.u=Math.min(4,r.u+.7*dt)} // rullar ut efter mål
    if(mad){for(const r of R.all)if(r.rest&&!r.done)rest(r,dt);on=R.all.filter(r=>!r.rest)}
    const act=on.filter(r=>!r.done&&!r.derny).sort((a,b)=>e(b)-e(a)),GR=[];if(mad)for(const r of act)r.run-=r.dist;
    for(const r of act){const G=GR[GR.length-1];if(G&&G.l-e(r)<=14){G.r.push(r);G.l=e(r)}else GR.push({r:[r],f:e(r),l:e(r)})}
    const main=GR.reduce((m,G)=>!m||G.r.length>m.r.length?G:m,null),C={act,GR,main,derny:derny&&derny.offT==null};R.GR=GR;R.main=main;
    if(!ip&&!kei&&main){const x=Math.max(.01,main.f/LAP);
      if(R.t>dir.until){const q=rnd(),b=.95+.04*clamp(x/laps,0,1);dir.pace=q<.3?b-.08:q<.7?b:q<.92?b+.06:b+.11;dir.until=R.t+18+rnd()*45}
      const k=nextMark(x),left=k*LAP-main.f;let hold=dir.pace;if(dir.easy>R.t)dir.pace=Math.min(dir.pace,.8);
      // vilka vill ha nästa spurt?
      if(pay&&!plan[k]&&left<LAP*(id==='tempo'?.95:1.6)&&k<=laps){plan[k]=1;for(const r of ai){if(r.done||r.rest||r.brk||r.wbal<r.wp*.45)continue;const p=(id==='tempo'?.13:.42)*(r.type==='sprint'?1.7:r.type==='wheel'?.8:1)*r.mood*(r.wbal/r.wp);if(rnd()<p||k===laps){r.want=k;r.kick=60+rnd()*120;if(main.r.includes(r)&&spr){r.up=R.t+14;r.upP=1.2+rnd()*.2;r.upTo=act.length-3}}}
        if(spr&&!me.done){bell(1);say(k===laps?'Sista spurten: dubbla poäng!':'Poängspurt om ett varv',R.speed<=5);if(!quiet()&&!me.rest)X.ds('sp'+k,k===laps?"Final sprint, double points! Everything you have{H}!":["Sprint coming up. Get on a good wheel now, then go late.","Points on the next line. Move up{H}!"],0,2)}}
      // utslagning: de som ligger sist tar sig framåt i tid, men ibland sover någon
      if(id==='elim'&&left<LAP*.9)for(let i=Math.max(1,act.length-4);i<act.length;i++){const r=act[i];if(r.me||r.up>R.t||r.nap===k)continue;if(r.nk!==k){r.nk=k;if(rnd()<.2){r.nap=k;continue}}if(rnd()<dt*(i===act.length-1?1.6:.5)){r.up=R.t+9;r.upP=1.3+rnd()*.35;r.upTo=2+Math.floor(rnd()*4)}}
      for(const r of ai)if(!r.done&&!r.rest)stepAI(r,dt,C);dir.pace=hold}
    else for(const r of ai)if(!r.done)stepAI(r,dt,C);
    if(!me.done&&!me.rest){const d0=me.dist;stepMe(dt);if(mad)me.own+=me.dist-d0}
    if(mad)for(const r of act)r.run+=r.dist;
    // varvning: den som når klungan bakifrån har tagit ett varv, den som klungan kör ikapp har tappat ett
    if(!ip&&!kei&&id!=='elim'&&main&&main.r.length>=3)for(const r of act){if(main.r.includes(r))continue;const x=e(r);
      if(x>main.f&&main.l+LAP-x<7){r.lg++;r.L--;r.brk=0;r.state='pace';if(pay)r.pts+=20;say(mine(r)?`${mad?'Ni':'Du'} har varvat klungan!${pay?' +20 poäng':''}`:`${X.sur(r)} har varvat klungan${pay?', +20 poäng':''}`,mine(r))}
      else if(main.f-x>LAP-1){r.lg--;r.L++;if(pay)r.pts-=20;if(mine(r))say(`Klungan varvade ${mad?'er':'dig'}${pay?', −20 poäng':''}. Häng på!`,1)}}
    for(const r of act.concat()){if(r.done)continue;const k=Math.floor(e(r)/LAP);mad||lapClock(r,r.dist);if(ip&&r.dist-(r.tmN||0)*25>=0){(r.tm=r.tm||[]).push(R.t);r.tmN=(r.tmN||0)+1}if(k>r.L){r.L=k;cross(r,k)}}
    if(mad&&!me.done)myLap();
    if(ip&&!me.done&&!ai[0].done){const df=me.dist-ai[0].dist;if(Math.abs(df)>=HALF){R.caught=df>0?me:ai[0];if(df>0){R.R0=1;say('Du körde ikapp!',1);X.cheer()}else say('Du blev upphunnen',1);if(df<0){me.done=true;me.time=R.t;me.gaveUp=true;R.done=true}else{ai[0].done=true;ai[0].time=1e6;ai[0].outT=R.t}}}
    const lead=act[0]?e(act[0])/LAP:laps;if(!R.belled&&!me.done&&lead>=laps-1){R.belled=1;bell(3);if(!quiet())X.speak('Sista varvet!');if(!quiet())X.ds('bell',"That's the bell! Last lap! Go go go{H}!",0,3)}
    R.hot=laps-lead<2.5||pay&&nextMark(lead)-lead<.5;
  };

  /* --- skärmen under loppet --- */
  let hudT=0;
  R.hud=now=>{if(now-hudT<200)return;hudT=now;const ST=standing(),m1=act1(me),pos=ST.indexOf(m1)+1,x=e(m1),left=Math.max(0,laps-Math.max(0,Math.floor(x/LAP))),act=R.all.filter(r=>!r.done&&!r.derny&&!r.rest).sort((a,b)=>e(b)-e(a)),rk=act.indexOf(m1)+1;
    const val=r=>r.out?`ut, ${r.place}:a`:pay?`${ptx(r.pts)} p`:r.lg?`${r.lg>0?'+':'−'}${Math.abs(r.lg)} varv`:'';
    X.commonHud();
    $('ivName').textContent=R.ev.t;$('ivBar').style.width=clamp(x/total*100,0,100)+'%';$('clockL').textContent='Tid';$('clock').textContent=X.fmt(R.t);
    const p3=R.p3.reduce((a,b)=>a+b,0)/Math.max(1,R.p3.length);$('pw').innerHTML=`${Math.round(p3)}<small>W</small>`;$('pw').style.color=p3>S.pftp*1.05?'#ff3d5a':p3>S.pftp*.9?'#ffb020':'';$('pwk').textContent=`${X.nf(p3/(S.pkg-8),1)} W/kg`;$('pSrc').textContent=R.psrc||'';
    $('sDist').textContent=X.nf(Math.max(0,total-x)/1000,1)+' km';
    const mk=nextMark(Math.max(0,x/LAP)),toM=mk*LAP-x,inV=toM/LAP,wh=me.wheel,g=me.gap;let tip='Håll dig på hjul och nära täten',lagC='',hot=false,sub='',big='',bigL='';
    const near=toM<LAP*.5;
    if(ip){const o=ai[0],k=Math.min(me.tmN||0,o.tmN||0)-1;let df=null;if(k>=1)df=me.tm[k]-o.tm[k];sub=df==null?`Mot ${X.sur(o)}`:`${df<=0?'Före':'Efter'} ${X.sur(o)} med ${X.nf(Math.abs(df))} s`;big=df==null?`${left}`:(df<=0?'+':'−')+X.nf(Math.abs(df));bigL=df==null?'Varv kvar':'Mot '+X.sur(o);
      const D=$('clockD');D.className=df==null?'hide':df<=0?'led':'lag';if(df!=null)D.innerHTML=`${df<=0?'+':'−'}${X.nf(Math.abs(df))} s<small>${df<=0?'du leder':'du ligger efter'}</small>`;lagC=df==null?'':df<=0?'#3ed48a':'#ff5a74';
      const pw=p3/S.pftp;tip=R.t<20&&pw>ipF(km)*1.25?`Lugnare start, det är ${km} km`:left<=2?'Allt du har kvar!':df!=null&&df>0?'Öka lite, du ligger efter':'Jämnt tryck hela vägen';hot=left<=2;
      if(df!=null&&R.t>40&&!quiet())X.ds('ip'+Math.floor(x/1000),df<=0?`You're ${X.nf(Math.abs(df)).replace(',','.')} seconds up. Hold it{H}!`:`${X.nf(df).replace(',','.')} seconds down. Lift it a little!`,40,2);mapInfo=[sub,R.pb?`Personbästa ${km} km: ${X.fmt(R.pb)}`:`Första tiden på ${km} km blir ditt personbästa`]}
    else if(id==='elim'){const n=act.length,b=n-rk;sub=`Plats ${rk} av ${n} kvar`;big=`${rk}/${n}`;bigL='Din plats';hot=b<2&&inV<1.1;tip=n===2?'Bara ni två kvar. Vinn spurten!':b===0?(inV<1.1?'Du ligger SIST, kör om någon!':'Du ligger sist. Börja flytta dig framåt'):b===1&&inV<1.1?'Bara en bakom dig, ta en plats till':near?'Håll din plats över linjen':'Bra läge, spara kraft på hjul';
      if(hot&&b===0&&!quiet())X.ds('last',["You're last! Move up now, now!","Danger{H}! Last wheel. Go around the outside!"],18,3);
      mapInfo=[`Utslagning om ${Math.max(0,Math.round(toM))} m`,n>1?`Sist nu: ${act[n-1].me?'du':X.sur(act[n-1])}`:'']}
    else if(mad){const ma=X.sur(me.mt),g=ahead(me.mt,me),eta=Math.max(1,Math.round((ahead(me,me.mt)+(NT===2&&me.mt.run+ahead(me,me.mt)<TURN*.95?LAP:0))/Math.max(3,me.mt.v-3.2)+2)),tl=`${pos}:a · ${ptx(m1.pts)} p`,own=TURN-me.run;
      if(me.rest){hot=!!me.near;sub=`Vila. ${ma} kör · ${tl}`;big=me.near?'NU':eta+' s';bigL='Din tur om';lagC=me.near?'#ff6a2b':'#3ed48a';tip=me.near?`${ma} kommer, gör dig redo!`:total-x<120?`${ma} spurtar mot mål!`:`Vila och trampa lätt. Din tur om ${eta} s`}
      else{hot=true;const sl=me.mt.slT!=null,last=total-x<120;sub=`Din tur · ${tl}`;big=last?Math.max(0,Math.round(total-x))+' m':own>0?Math.round(own)+' m':'BYT';bigL=last?'Till mål':own>0?'Kvar att köra':'Växla';tip=last?'Hela vägen in i mål!':sl?'Växlar!':own>0?`För fullt! ${Math.round(own)} m kvar`:g<HALF?`Håll farten, ${Math.round(g)} m fram till ${ma}`:`Växla med ${ma}`}
      mapInfo=[mk<=laps&&toM>0?inV<1.5?`Spurt om ${Math.max(0,Math.round(toM))} m`:`Spurt om ${Math.ceil(inV)} varv`:'','Ledare: '+(mine(ST[0])?'ni':tn(ST[0]))+` ${ST[0].pts} p`]}
    else if(pay){sub=`Plats ${pos} · ${me.pts} poäng`;big=`${me.pts} p`;bigL=`Plats ${pos}`;const d2=R.t<20?'':id==='tempo'?`Poäng om ${Math.max(0,Math.round(toM))} m`:inV<1.5?`Spurt om ${Math.max(0,Math.round(toM))} m`:`Nästa spurt om ${Math.ceil(inV)} varv`;
      mapInfo=[mk<=laps&&toM>0?(id==='tempo'&&x/LAP<5?`Första poängen om ${Math.ceil(inV)} varv`:d2||'Rullande start'):'','Ledare: '+(ST[0].me?'du':X.sur(ST[0]))+` ${ST[0].pts} p`];
      if(toM<LAP*.45&&(id==='points'||x/LAP>5)){hot=rk<=6&&id==='points';tip=rk<=4?'Spurta mot linjen!':'För långt bak, spara till nästa'}else if(id==='points'&&inV<1.2)tip='Flytta fram, spurten kommer';else tip=me.wbal<me.wp*.35?'Återhämta dig på hjul':'Sitt på hjul och välj dina spurter'}
    else if(kei){sub=C0()?`Bakom motorcykeln, plats ${rk}`:`Plats ${rk} av ${act.length}`;big=`${rk}/${act.length}`;bigL='Din plats';tip=C0()?'Stanna på hjul, farten ökar':left<=1?'Spurta!':'Välj rätt ögonblick och kör utanpå';hot=!C0()&&left<=2;mapInfo=[C0()?`Motorcykeln kör av om ${Math.max(0,Math.round((laps-3)*LAP-derny.dist))} m`:`${Math.max(0,Math.round(total-x))} m till mål`,`Du lottades till startplats ${R.slot}`]}
    else{sub=`Plats ${pos} av ${ST.length}`;big=`${pos}/${ST.length}`;bigL='Din plats';if(left<=1){tip='Spurta!';hot=true}else if(left<=3)tip='Flytta fram mot täten nu';mapInfo=[`${left} varv kvar`,'Ledare: '+(ST[0].me?'du':X.sur(ST[0]))]}
    if(!ip&&!mad&&!hot){if(!me.hold&&wh&&g>5&&g<45)tip=`Stäng luckan på ${Math.round(g)} m`;else if(rk===1&&R.t>20&&!(derny&&derny.offT==null)&&left>2&&!near)tip='Du drar klungan. Släpp lite så kör nästa fram';if(R.note&&R.t-R.note.t<4)tip=R.note.text}
    if(X.hrMode()&&!X.fresh('hr'))tip='Ingen puls · anslut pulsbandet eller klockan';else if(R.cad<20&&S.src!=='demo')tip='Trampa igång';
    $('ivSub').textContent=sub;if(!R.paused&&!R.auto){$('tip').textContent=tip;$('tip').classList.toggle('hot',hot)}
    const row=(r,i)=>`<div class="${mine(r)?'me':''}"${r.out?' style="opacity:.45"':''}><em>${i+1}</em><i style="background:${r.team[0]}"></i><span>${esc(mad?tn(r):r.name)}</span><em>${val(r)}</em></div>`;$('boardL').innerHTML=ST.map(row).join('');
    // ställningen längst ner: ledaren och platserna runt dig
    const sh=new Set(pos>3?[0,pos-2,pos-1]:[0,1,2].filter(i=>i<ST.length));if(ST[pos])sh.add(pos);const L=[...sh].sort((a,b)=>a-b);
    $('gapline').innerHTML=`<div class="vst">${L.map((i,k)=>`${k&&i-L[k-1]>1?'<u>…</u>':''}<div class="${mine(ST[i])?'me':''}${ST[i].out?' out':''}"><i style="background:${ST[i].team[0]}"></i><b>${i+1}</b><span>${esc(mad?mine(ST[i])?'Ni':tn(ST[i]).split(' & ')[0]:tn(ST[i]))}</span><em>${val(ST[i])}</em></div>`).join('')}</div>`;
    const sv=Math.round(me.sv*100),D=$('draft'),on=sv>=8&&g<4.5;if(!ip)D.classList.toggle('hide',!!me.rest);if(!ip&&!me.rest){D.className='draft '+(on?'on':sv>=3?'slip':'off');D.innerHTML=`<span>${on&&wh?`Bakom ${wh.derny?'motorcykeln':esc(X.sur(wh))}`:sv>=3?'Håll hjulet!':wh?`Ingen lä · ${Math.round(g)} m fram`:'Du ligger först i vinden'}</span><b>${sv>=3?`−${sv} %`:'0 %'}</b><div class="db"><div style="width:${Math.min(100,me.sv/.3*100)}%"></div></div>`}
    X.marker();X.bigHud(big,bigL,lagC);
    draw(ev.n,String(left),ST.slice(0,5).map((r,i)=>[String(i+1),r.mt?tn(r):r.me?(S.name||'Du'):X.sur(r),val(r),mine(r)]));
    if(!ip&&!mad&&R.t>50&&!quiet()){if(me.hold)X.ds('wheel',["Perfect. Sit on that wheel. Save everything.","Smooth and relaxed. Let them do the work."],70,1);else if(rk===1)X.ds('front',"You're on the front. Ease off a touch and let somebody else pull.",60,1)}
  };
  const C0=()=>derny&&derny.offT==null;
  const ttk=ttId(total/1000);if(ip){const b=X.ttLoad(ttk).best;R.pb=b&&b.time}
  R.onDone=()=>summary(id,ttk);
  $('tl').classList.add('hide');R.video=null;['vid','mini','cam','boardO'].forEach(k=>$(k).classList.add('hide'));X.resetCtrls('race');
  $('ride').classList.add('race');$('gapline').classList.remove('hide');$('draft').classList.toggle('hide',ip);
  if(sv)X.restoreLive(sv);
  X.drawProfile();$('loading').classList.add('hide');if(!sv){X.bigAlert(kei?`Startplats ${R.slot}`:'Start!');X.ds('start',ev.en,0,3)}X.startLoop();
}

/* --- resultat --- */
function summary(id,ttk){
  const R=X.R,{$,S}=X,me=R.me,ev=EV[id],total=R.d.total;
  if(R.aborted&&!me.done){X.stash(R.ev.n);const E=X.logSession(true),om=OM,cu=CUP;$('sumbox').innerHTML=`<h2>Loppet avbrutet</h2>${E?'<p class="note">Det du hann cykla är sparat under Min utveckling.</p>':''}${om&&om.leg?'<p class="note">Omniet ligger kvar, så du kan köra om det här loppet via Tävla.</p>':''}${cu&&cu.r?'<p class="note">Cupen ligger kvar, så du kan köra om heatet via Tävla.</p>':''}<div class="btns">${E?X.fitBtn():''}<button id="again" class="pri">Till start</button></div>`;X.endRide();return}
  const SM=X.stash(R.ev.n),E=X.logSession();const avgP=Math.round((R.Psum||0)/Math.max(1,R.Pn||0));
  let n=0;while(R.all.some(r=>!r.done&&!r.derny)&&n++<9000&&!R.caught)R.step(.1);
  const ST=R.standing(),pos=ST.indexOf(act1(me))+1,mad=id==='madison';let head=pos===1?'Seger!':pos<=3?'Pallplats!':'Plats '+pos,extra='',won=pos===1;
  const val=r=>id==='elim'?(r.place===1?'Vinnare':'Utslagen'):id==='points'||id==='tempo'||mad?`${ptx(r.pts)} p`:r.lg?`${r.lg>0?'+':'−'}${Math.abs(r.lg)} varv`:r.done?(r===ST[0]?X.fmt(r.time):'+'+X.nf(Math.max(0,r.time-ST[0].time))+' s'):'–';
  if(id==='ip'){const o=R.ai[0];won=R.caught?R.caught===me:me.time<=o.time;head=won?(R.caught?'Du körde ikapp!':'Seger!'):R.caught?'Upphunnen':'Så nära!';
    if(!me.gaveUp){const test=S.src==='demo'||!!R.fast,T=X.ttLoad(ttk,test),prev=T.best,rec={time:me.time,date:new Date().toLocaleDateString('sv-SE'),avgP,avgHr:SM.avgHr,src:S.src};T.hist.push(rec);if(T.hist.length>30)T.hist.shift();const pb=!prev||me.time<prev.time;if(pb)T.best=rec;X.ttSave(ttk,T,test);
      extra=`<p class="hsum">${prev?pb?`Nytt personbästa på ${total/1000} km, ${X.nf(prev.time-me.time)} s snabbare än förut.`:`Ditt personbästa på ${total/1000} km är ${X.fmt(prev.time)}.`:`Din första tid på ${total/1000} km är satt.`}</p>`}}
  const pts={};let more='',btn='';
  if(CUP){const rn=cupRound(CUP),o=R.ai[0];cupAdvance(CUP,won);
    const goOn=CUP.r<3&&CUP.slots.includes('Du');
    if(goOn){X.LS.set('spin-cup',CUP);const nn=cupRound(CUP),op=cupOpp(CUP);head=won?(nn==='Final'?'Du är i final!':'Du är vidare!'):'Du kör om brons';more=cupHTML(CUP)+`<p class="note">Nästa heat: ${nn.toLowerCase()} mot ${esc(op.name)}. Cupen sparas, så du kan vila och fortsätta när du vill via Tävla.</p>`;btn=`<button id="nextStage" class="pri">Kör ${nn.toLowerCase()}</button>`}
    else{X.LS.set('spin-cup',null);head=rn==='Final'?(won?'Du vann cupen!':'Silver i cupen!'):rn==='Bronsheat'?(won?'Brons i cupen!':'Fyra i cupen'):'Utslagen i kvartsfinalen';while(CUP.r<3)cupAdvance(CUP,false);more=cupHTML(CUP)}}
  if(OM){const leg=OM.leg;
    if(leg<3){ST.forEach((r,i)=>{const k=r.me?'Du':r.name;pts[k]=Math.max(1,40-2*i);OM.pts[k]=(OM.pts[k]||0)+pts[k]});OM.leg++;X.LS.set('spin-omnium',OM);
      OM.field.forEach(f=>{const l=.002+rnd()*.007;f.ftp*=1-l;f.wkg=f.ftp/f.kg});X.LS.set('spin-omnium',OM);
      const T=Object.entries(OM.pts).sort((a,b)=>b[1]-a[1]);more=`<h3 style="margin:16px 0 0;font-size:22px">Omnium efter ${leg+1} av 4</h3>${table(T.map(([k,p])=>[k,p+' p',k==='Du']),'Poäng')}<p class="note">Nästa lopp: ${EV[EV.omni.legs[leg+1]].n.toLowerCase()}. Ställningen sparas, så du kan vila och fortsätta när du vill via Tävla.</p>`;btn=`<button id="nextStage" class="pri">Nästa: ${EV[EV.omni.legs[leg+1]].n}</button>`}
    else{X.LS.set('spin-omnium',null);head=won?'Du vann omniet!':pos<=3?'Pallplats i omniet!':`Plats ${pos} i omniet`;more='<p class="note">I poängloppet räknas poängen från de tre första loppen in, så det här är slutställningen.</p>'}}
  X.speak(head);if(S.voice==='ds'&&S.sound){try{speechSynthesis.cancel()}catch(e){}X.speakEn(X.dsName(won?"Yes! Yes! You've won it{H}! What a ride!":pos<=3&&id!=='ip'?"On the podium{H}! Brilliant riding.":"Good work today{H}. Every race on the track makes you sharper."))}if(won||pos<=3)X.cheer();
  const isE=id==='elim',P2=id==='points'||id==='tempo'||mad;
  if(mad)extra=`<p class="hsum">Du körde ${X.nf(me.own/1000,1)} av parets ${X.nf(total/1000,0)} km och växlade in ${esc(me.mt.name)} ${R.turnsN||0} gånger.</p>`;
  $('sumbox').innerHTML=`<h2>${head}</h2><div style="color:var(--mute)">Velodromen · ${R.ev.n}${isE&&!won?` · du klarade ${Math.floor(Math.max(0,me.dist)/LAP)} varv`:''}</div>
   <div class="sgrid"><div><span>Din tid</span><b>${id==='ip'?X.nf(me.time%60+0).replace(/^(\d),/,'0$1,').replace(/^/,Math.floor(me.time/60)+':'):X.fmt(me.time)}</b></div><div><span>Bästa varv</span><b>${me.best?lapT(me.best):'–'}</b></div><div><span>Snittwatt</span><b>${avgP} W</b></div></div>${extra}
   <h3 style="margin:10px 0 0;font-size:22px">Resultat</h3>${table((id==='ip'&&R.caught?[R.caught,...R.all.filter(r=>r!==R.caught)]:ST).map(r=>[mad?tn(r):r.me?'Du':r.name,id==='ip'&&R.caught?(r===R.caught?'Körde ikapp':'Upphunnen'):val(r)+(pts[r.me?'Du':r.name]?` · ${pts[r.me?'Du':r.name]} p`:''),mine(r),r.team[0]]),isE?'Resultat':P2?'Poäng':'Tid')}
   ${more}${X.afterRide(E)}
   <div class="btns">${btn}${X.fitBtn()}<button id="again" class="${btn?'':'pri'}">Till start</button></div>`;
  X.endRide();const nx=$('nextStage');if(nx)nx.onclick=()=>{$('summary').classList.add('hide');if(CUP)return run('ip',[cupOpp(CUP)]);run(EV.omni.legs[OM.leg])};
}
const table=(A,h)=>`<table class="res"><tr><th>#</th><th>Cyklist</th><th>${h}</th></tr>${A.map(([n,v,me,c],i)=>`<tr class="${me?'me':''}"><td>${i+1}</td><td>${c?`<i style="display:inline-block;width:8px;height:14px;border-radius:2px;background:${c};margin-right:8px"></i>`:''}${n==='Du'?'<b>Du</b>':esc(n)}</td><td>${v}</td></tr>`).join('')}</table>`;

// Motorcykeln i keirin
function buildDerny(){const v=X.makeRider(0x1b1b1b,0xffd200,null),b=(w,h,d,c,x,y,z)=>{const m=new T3.Mesh(new T3.BoxGeometry(w,h,d),lam(c));m.position.set(x,y,z);m.castShadow=true;v.bodyG.add(m)};
  b(.3,.42,.62,'#ffd200',0,.5,.02);b(.34,.16,.7,'#1b1b1b',0,.86,-.3);b(.36,.34,.1,'#ffd200',0,.95,.6);b(.12,.12,.5,'#8b9094',.2,.32,-.35);b(.05,.05,.12,'#ff2a2a',0,.86,-.67);return v}
// Klockan som ringer för spurt och sista varvet
function bell(n){const AC=X.AC;if(!AC||!X.S.sound||X.R.speed>5)return;for(let i=0;i<n*2;i++)for(const[f,a]of[[1180,.09],[2790,.05],[4210,.025]]){const t=AC.currentTime+i*.34,o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f;g.gain.setValueAtTime(a,t);g.gain.exponentialRampToValueAtTime(.0005,t+.9);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+.95)}}

return{init(ctx){X=ctx},pick(k){gOpen=k===evId()?!gOpen:false;X.S.vev=k},course,live:()=>({OM,CUP}),resume(s){({OM,CUP}=s.velo);return run(s.R.ev.id,s.R.all.filter(r=>!r.me&&!r.derny),s)},build,riders,camera,profile,marker,tiles,setup,begin,fieldFor,EV,at,pt,resetCam(){cP=null;camera.p=null}};
})();
