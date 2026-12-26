/* Bygger träden: data/trad.bin, data/trad.json och data/trad.webp. Bladkvistar och bark är foton från
   ez-tree (MIT, Daniel Greenheck). Varje sort får en nära modell med stam, grenar och bladkvistar samt en bild för avstånd. */
import * as T from 'three';
const A='/nm/@dgreenheck/ez-tree/src/lib/assets/';
const im=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=A+u});
const[ash,aspen,oakB,birB]=await Promise.all(['leaves/ash_color.png','leaves/aspen_color.png','bark/oak_color_1k.jpg','bark/birch_color_1k.jpg'].map(im));
let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,V=(x,y,z)=>new T.Vector3(x,y,z);
const W=2048,H=1024,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.imageSmoothingQuality='high';
// tät bladruska av många kvistar, mörkare längst in
function spray(img,x0,n,s0,tint){const q=document.createElement('canvas');q.width=q.height=512;const g=q.getContext('2d');g.imageSmoothingQuality='high';
  for(let k=0;k<n;k++){const a=rnd()*6.283,r=(1-k/n)*108,s=s0*(.8+rnd()*.45),b=.55+.6*k/n;g.save();g.translate(256+Math.cos(a)*r,256+Math.sin(a)*r);g.rotate(a+Math.PI/2+(rnd()-.5)*.9);g.filter=`brightness(${b*tint[0]}) saturate(${tint[1]}) hue-rotate(${tint[2]+(rnd()-.5)*14}deg)`;g.drawImage(img,-s/2,-s*.62,s,s);g.restore()}
  // håll bilden innanför rutan så att inget skärs av
  g.globalCompositeOperation='destination-in';const m=g.createRadialGradient(256,256,215,256,256,255);m.addColorStop(0,'#000');m.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=m;g.fillRect(0,0,512,512);c.drawImage(q,x0,0)}
spray(ash,0,30,250,[1.12,.86,-6]);spray(aspen,512,30,230,[.82,.72,52]);
c.filter='brightness(.95) saturate(.8)';c.drawImage(oakB,0,0,512,1024,1024,0,256,512);c.filter='brightness(1.05) saturate(.5)';c.drawImage(birB,0,0,512,1024,1280,0,256,512);c.filter='none';

// sort: form på kronan (radie efter höjd), stam och kvistarnas storlek
const KIND=[{n:'lind',h:9.6,tr:.24,y0:2.7,w:3.1,cards:120,size:2.5,leaf:0,bark:1024,prof:t=>Math.sin(Math.PI*Math.min(1,(t*.94+.06)**.78))**.62},
 {n:'ek',h:9,tr:.32,y0:2.5,w:4.0,cards:135,size:2.75,leaf:0,bark:1024,prof:t=>Math.sin(Math.PI*Math.min(1,(t*.9+.1)**.85))**.5},
 {n:'björk',h:11,tr:.15,y0:2.4,w:2.3,cards:105,size:2.1,leaf:512,bark:1280,prof:t=>Math.sin(Math.PI*Math.min(1,(t*.93+.07)**.62))**.8}];
function build(K){const P=[],N=[],U=[],C=[],F=[],I=[];
  const tube=(pts,r0,r1,sd)=>{const o=P.length/3;let prev=V(1,0,0);pts.forEach((p,i)=>{const d=(pts[i+1]||p).clone().sub(pts[i-1]||p).normalize();const x=prev.clone().addScaledVector(d,-prev.dot(d)).normalize(),y=d.clone().cross(x);prev=x;const t=i/(pts.length-1),r=(r0+(r1-r0)*t)*(i===0&&r0>.12?1.35:1);
      for(let k=0;k<=sd;k++){const a=k/sd*6.283,n=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a));P.push(p.x+n.x*r,p.y+n.y*r,p.z+n.z*r);N.push(n.x,n.y,n.z);U.push((K.bark+6+k/sd*244)/W,(6+t*500)/H);const ao=p.y>K.y0+.6?.62:1;C.push(ao);F.push(0)}});
    for(let i=0;i<pts.length-1;i++)for(let k=0;k<sd;k++){const a=o+i*(sd+1)+k,b=a+sd+1;I.push(a,b,a+1,a+1,b,b+1)}};
  const top=K.h*.86,lean=()=>(rnd()-.5)*.35,st=[V(0,-.4,0),V(0,.35,0),V(lean()*.5,K.y0,lean()*.5),V(lean(),K.h*.55,lean()),V(lean()*1.5,top,lean()*1.5)];tube(st,K.tr,K.tr*.2,7);
  const nb=K.n==='björk'?8:9;for(let k=0;k<nb;k++){const t=.02+.62*k/nb,y=K.y0*.92+(K.h-K.y0)*t,a=k*2.4+rnd()*.5,l=K.w*K.prof((y-K.y0)/(K.h-K.y0)+.12)*.82,b=V(0,y,0),up=K.n==='björk'?1.4:1.0;
    tube([b,V(Math.cos(a)*l*.5,y+l*.42*up,Math.sin(a)*l*.5),V(Math.cos(a+.2)*l,y+l*.62*up,Math.sin(a+.2)*l)],K.tr*.42,.025,4)}
  const mid=(K.y0+K.h)/2,hh=(K.h-K.y0)/2;
  for(let k=0;k<K.cards;k++){ // jämnt spridda i skalet, några längre in som fyller igen
    const t=(k+.5)/K.cards,y=K.y0+.35+(K.h-K.y0-.7)*(1-Math.sqrt(1-t*.985)*.0-0)*t**.92,a=k*2.39996+rnd()*.4,inn=rnd()<.24?.45:.78+rnd()*.24,R=K.w*K.prof((y-K.y0)/(K.h-K.y0))*inn,lump=1+.16*Math.sin(a*3+y*1.7);
    const p=V(Math.cos(a)*R*lump,y,Math.sin(a)*R*lump),n=V(p.x/K.w,(p.y-mid)/hh*.95+.12,p.z/K.w).normalize(),f=n.clone().add(V(rnd()-.5,rnd()-.5,rnd()-.5).multiplyScalar(1.5)).normalize();
    const x=V(0,1,0).cross(f).normalize(),yv=f.clone().cross(x),r=rnd()*6.283,cx=Math.cos(r),sx=Math.sin(r),s=K.size*(.75+rnd()*.5)/2,X=x.clone().multiplyScalar(cx).addScaledVector(yv,sx),Y=yv.multiplyScalar(cx).addScaledVector(x,-sx),o=P.length/3;
    const ao=(.42+.58*Math.min(1,inn))*(.72+.28*(y-K.y0)/(K.h-K.y0));
    // rutan böjs lite så att den inte ser platt ut från sidan
    [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([u,v])=>{const q=p.clone().addScaledVector(X,u*s).addScaledVector(Y,v*s).addScaledVector(f,-.18*s),m=n.clone().multiplyScalar(1.1).addScaledVector(X,u*.35).addScaledVector(Y,v*.35).normalize();P.push(q.x,q.y,q.z);N.push(m.x,m.y,m.z);U.push((K.leaf+256+u*250)/W,(256-v*250)/H);C.push(ao);F.push(1)});
    I.push(o,o+1,o+2,o,o+2,o+3)}
  return{P,N,U,C,F,I}}
const G=KIND.map(build);
// fjärrbilderna ritas av de nära modellerna, utan ljus men med skuggning mellan kvistarna
const R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true});R.setSize(1024,1024);R.setClearColor(0,0);
const tex=new T.CanvasTexture(cv);tex.flipY=false;tex.anisotropy=8;tex.premultiplyAlpha=true;
G.forEach((g,k)=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.P,3));b.setAttribute('uv',new T.Float32BufferAttribute(g.U,2));b.setAttribute('ao',new T.Float32BufferAttribute(g.C,1));b.setIndex(g.I);
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:{value:tex}},vertexShader:'attribute float ao;varying vec2 u;varying float a;void main(){u=uv;a=ao;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 u;varying float a;void main(){vec4 c=texture2D(t,u);if(c.a<.5)discard;gl_FragColor=vec4(c.rgb/c.a*a,1.);}'});
  const h=KIND[k].h+.9,s=new T.Scene();s.add(new T.Mesh(b,m));const cam=new T.OrthographicCamera(-h/2,h/2,h,0,-50,50);cam.position.z=0;cam.updateMatrixWorld();R.render(s,cam);c.drawImage(R.domElement,k*512,512,512,512);KIND[k].bh=h});
const chunks=[];let off=0;const put=a=>{const b=new Uint8Array(a.buffer),o=off;chunks.push(b);off+=b.length;const p=(4-off%4)%4;if(p){chunks.push(new Uint8Array(p));off+=p}return o};
const meta={kinds:G.map((g,k)=>{const n=g.P.length/3,p=new Int16Array(n*4),nr=new Int8Array(n*4),u=new Uint16Array(n*2);for(let i=0;i<n;i++){for(let q=0;q<3;q++){p[i*4+q]=Math.round(g.P[i*3+q]*2000);nr[i*4+q]=Math.round(g.N[i*3+q]*127)}p[i*4+3]=g.F[i]*2000;nr[i*4+3]=Math.round(g.C[i]*127);u[i*2]=Math.round(g.U[i*2]*65535);u[i*2+1]=Math.round(g.U[i*2+1]*65535)}
  return{id:KIND[k].n,n,ni:g.I.length,p:put(p),nr:put(nr),u:put(u),i:put(new Uint16Array(g.I)),bh:KIND[k].bh,tile:[k*.25,.5,.25,.5]}}),scale:1/2000};
console.log(meta.kinds.map(k=>k.id+' '+k.ni/3).join());
const all=new Uint8Array(off);let o=0;for(const b of chunks){all.set(b,o);o+=b.length}let s='';for(let i=0;i<all.length;i+=32768)s+=String.fromCharCode(...all.subarray(i,i+32768));
window.OUT={bin:btoa(s),json:JSON.stringify(meta),img:cv.toDataURL('image/webp',.86).split(',')[1]};
