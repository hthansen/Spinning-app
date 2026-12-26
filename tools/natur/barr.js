/* Bygger barrträden och grästuvan: data/barr.bin, data/barr.json och data/barr.webp. Grenen, barken och gräset är foton från
   ez-tree (MIT, Daniel Greenheck). Samma filformat som tools/folk/trad.js: en nära modell och en bild för avstånd per sort. */
import * as T from 'three';
import {GLTFLoader} from '/nm/three/examples/jsm/loaders/GLTFLoader.js';
const E='/nm/@dgreenheck/ez-tree/src/',im=u=>new Promise((r,x)=>{const i=new Image();i.onload=()=>r(i);i.onerror=x;i.src=E+u});
const[pine,bark]=await Promise.all(['lib/assets/leaves/pine_color.png','lib/assets/bark/pine_color_1k.jpg'].map(im));
const gl=await new GLTFLoader().loadAsync(E+'app/public/grass.glb');let gras=null;gl.scene.traverse(o=>{if(o.isMesh&&o.material.map)gras=o.material.map.image});
let seed=11;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,V=(x,y,z)=>new T.Vector3(x,y,z);
const W=2048,H=1024,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');c.imageSmoothingQuality='high';
// ruta 0: grangren med hängande småkvistar, roten mitt i nederkanten
const rut=(x0,f)=>{const q=document.createElement('canvas');q.width=q.height=512;const g=q.getContext('2d');g.imageSmoothingQuality='high';f(g);c.drawImage(q,x0,0)};
const kvist=(g,x,y,a,s,b,sat,hue)=>{g.save();g.translate(x,y);g.rotate(a);g.filter=`brightness(${b}) saturate(${sat}) hue-rotate(${hue}deg)`;g.drawImage(pine,-s/2,-s,s,s);g.restore()};
rut(0,g=>{for(let k=0;k<11;k++){const t=k/11,y=500-t*330;for(const s of[-1,1])kvist(g,256,y,s*(1.25-t*.55+rnd()*.15),(235-t*70)*(.85+rnd()*.25),.62+t*.2+rnd()*.14,.72,8)}kvist(g,256,508,0,470,.84,.76,6);
  g.globalCompositeOperation='destination-in';const m=g.createLinearGradient(0,0,512,0);m.addColorStop(0,'rgba(0,0,0,0)');m.addColorStop(.04,'#000');m.addColorStop(.96,'#000');m.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=m;g.fillRect(0,0,512,512)});
// ruta 1: talltofs, kvistar åt alla håll
rut(512,g=>{for(let k=0;k<20;k++){const a=k*2.4+rnd()*.5,t=k/20;kvist(g,256-Math.sin(a)*20*t,256+Math.cos(a)*20*t,a,(250-t*70)*(.85+rnd()*.25),.62+.42*t,.62,16)}
  g.globalCompositeOperation='destination-in';const m=g.createRadialGradient(256,256,205,256,256,255);m.addColorStop(0,'#000');m.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=m;g.fillRect(0,0,512,512)});
c.filter='brightness(.62) saturate(.5)';c.drawImage(bark,0,0,512,1024,1024,0,256,512);c.filter='brightness(1.05) saturate(.9)';c.drawImage(bark,512,0,512,1024,1280,0,256,512);c.filter='none';
// ruta 3 nederst: grästuvan
c.drawImage(gras,1536,512,512,512);
const KIND=[{n:'gran',h:17,tr:.23,bark:1024,leaf:0},{n:'tall',h:16,tr:.22,bark:1280,leaf:512},{n:'smågran',h:6,tr:.09,bark:1024,leaf:0}];
function build(K){const P=[],N=[],U=[],C=[],F=[],I=[];
  const tube=(pts,r0,r1,sd,ao)=>{const o=P.length/3;let prev=V(1,0,0);pts.forEach((p,i)=>{const d=(pts[i+1]||p).clone().sub(pts[i-1]||p).normalize(),x=prev.clone().addScaledVector(d,-prev.dot(d)).normalize(),y=d.clone().cross(x);prev=x;const t=i/(pts.length-1),r=(r0+(r1-r0)*t)*(i===0&&r0>.12?1.3:1);
      for(let k=0;k<=sd;k++){const a=k/sd*6.283,n=x.clone().multiplyScalar(Math.cos(a)).addScaledVector(y,Math.sin(a));P.push(p.x+n.x*r,p.y+n.y*r,p.z+n.z*r);N.push(n.x,n.y,n.z);U.push((K.bark+6+k/sd*244)/W,(6+t*500)/H);C.push(ao(p.y));F.push(0)}});
    for(let i=0;i<pts.length-1;i++)for(let k=0;k<sd;k++){const a=o+i*(sd+1)+k,b=a+sd+1;I.push(a,b,a+1,a+1,b,b+1)}};
  // gren: remsa från roten p längs d med bredden b, böjd nedåt på mitten och uppåt i spetsen
  const gren=(p,d,l,b,roll,sag,ao0)=>{const o=P.length/3,sida=V(0,1,0).cross(d).normalize(),up=d.clone().cross(sida).normalize(),x=sida.clone().multiplyScalar(Math.cos(roll)).addScaledVector(up,Math.sin(roll));
    for(let i=0;i<=2;i++){const t=i/2,q=p.clone().addScaledVector(d,l*t);q.y-=sag*l*Math.sin(t*2.2);for(const s of[-1,1]){const e=q.clone().addScaledVector(x,s*b/2);e.y-=Math.abs(b)*.10;P.push(e.x,e.y,e.z);const n=V(e.x,0,e.z).normalize().multiplyScalar(.75).add(V(0,.62,0)).normalize();N.push(n.x,n.y,n.z);U.push((K.leaf+256+s*248)/W,(508-t*500)/H);C.push(Math.min(1,ao0*(.5+.62*t)));F.push(t>.2?1:0)}
      if(i<2){const a=o+i*2;I.push(a,a+1,a+2,a+2,a+1,a+3)}}};
  if(K.n!=='tall'){const S=K.n==='gran';tube([V(0,-.5,0),V(0,.3,0),V(0,K.h*.5,0),V(0,K.h*.97,0)],K.tr,.02,S?7:5,y=>y>K.h*.15?.45:.8);
    const tiers=S?18:12,y0=S?1.7:.25,R=S?3.0:1.55;
    for(let k=0;k<tiers;k++){const t=k/(tiers-1),y=y0+(K.h*.95-y0)*t**.92,l=R*1.12*(1-t)**.85*(.86+rnd()*.24)+.5*(S?1:.5),n=Math.round((S?7:5)-t*2.4);
      for(let q=0;q<n;q++){const a=q/n*6.283+k*1.1+rnd()*.35,dy=-.95+.95*t+(rnd()-.5)*.3,d=V(Math.cos(a),dy,Math.sin(a)).normalize(),L=l*(.84+rnd()*.3);gren(V(0,y,0),d,L,L*(1.0+t*.3),(rnd()-.5)*.9,.10*(1-t),(.80+.3*t)*(.85+rnd()*.3))}}
    for(let q=0;q<3;q++){const a=q*1.047;gren(V(0,K.h*.80,0),V(Math.cos(a)*.05,1,Math.sin(a)*.05).normalize(),K.h*.20,K.h*.12,0,0,1)}}
  else{const top=K.h*.93,st=[V(0,-.5,0),V(0,.3,0),V(.12,K.h*.35,-.06),V(-.05,K.h*.66,.1),V(.08,top,.05)];tube(st,K.tr,.05,7,y=>y>K.h*.7?.6:.95);
    const lumps=[];for(let k=0;k<13;k++){const t=k/12,y=K.h*(.56+.40*t),a=k*2.4+rnd()*.6,l=(1.1+2.0*Math.sin(Math.PI*Math.min(1,.28+t*.72)))*(.75+rnd()*.4),e=V(Math.cos(a)*l,y+.35+l*.12,Math.sin(a)*l);tube([V(0,y-.3,0),V(e.x*.55,y+.05,e.z*.55),e],.07,.02,3,()=>.6);lumps.push([e,1.15+.3*rnd()],[e.clone().multiplyScalar(.5).setY(y+.35),1.0])}
    lumps.push([V(.05,K.h*.985,0),1.0]);
    for(const[p,r]of lumps)for(let k=0;k<5;k++){const a=k*2.4+rnd(),u=(k+.5)/5*1.6-.6,q=p.clone().add(V(Math.cos(a)*r*.55,u*r*.42,Math.sin(a)*r*.55)),n=q.clone().sub(V(0,K.h*.72,0)).multiply(V(.3,.22,.3)).add(V(0,.35,0)).normalize(),f=n.clone().add(V(rnd()-.5,rnd()-.2,rnd()-.5).multiplyScalar(1.7)).normalize(),x=V(0,1,0).cross(f).normalize(),y=f.clone().cross(x),s=r*(.78+rnd()*.3),w=rnd()*6.283,X=x.clone().multiplyScalar(Math.cos(w)).addScaledVector(y,Math.sin(w)),Y=y.multiplyScalar(Math.cos(w)).addScaledVector(x,-Math.sin(w)),o=P.length/3,ao=.55+.45*Math.min(1,(u+.6)/1.3);
      [[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([i,j])=>{const e=q.clone().addScaledVector(X,i*s).addScaledVector(Y,j*s*.8).addScaledVector(f,-.15*s);P.push(e.x,e.y,e.z);N.push(n.x,n.y,n.z);U.push((K.leaf+256+i*248)/W,(256-j*248)/H);C.push(ao);F.push(1)});I.push(o,o+1,o+2,o,o+2,o+3)}}
  return{P,N,U,C,F,I}}
const G=KIND.map(build);
const R=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,premultipliedAlpha:true});R.setSize(1024,1024);R.setClearColor(0,0);
const tex=new T.CanvasTexture(cv);tex.flipY=false;tex.anisotropy=8;tex.premultiplyAlpha=true;
G.forEach((g,k)=>{const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.P,3));b.setAttribute('uv',new T.Float32BufferAttribute(g.U,2));b.setAttribute('ao',new T.Float32BufferAttribute(g.C,1));b.setIndex(g.I);
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{t:{value:tex}},vertexShader:'attribute float ao;varying vec2 u;varying float a;void main(){u=uv;a=ao;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform sampler2D t;varying vec2 u;varying float a;void main(){vec4 c=texture2D(t,u);if(c.a<.4)discard;gl_FragColor=vec4(c.rgb/c.a*a,1.);}'});
  const h=KIND[k].h+.5,s=new T.Scene();s.add(new T.Mesh(b,m));const cam=new T.OrthographicCamera(-h/2,h/2,h,0,-50,50);cam.updateMatrixWorld();R.render(s,cam);c.drawImage(R.domElement,k*512,512,512,512);KIND[k].bh=h});
const chunks=[];let off=0;const put=a=>{const b=new Uint8Array(a.buffer),o=off;chunks.push(b);off+=b.length;const p=(4-off%4)%4;if(p){chunks.push(new Uint8Array(p));off+=p}return o};
const meta={kinds:G.map((g,k)=>{const n=g.P.length/3,p=new Int16Array(n*4),nr=new Int8Array(n*4),u=new Uint16Array(n*2);for(let i=0;i<n;i++){for(let q=0;q<3;q++){p[i*4+q]=Math.round(g.P[i*3+q]*1000);nr[i*4+q]=Math.round(g.N[i*3+q]*127)}p[i*4+3]=g.F[i]*1000;nr[i*4+3]=Math.round(g.C[i]*127);u[i*2]=Math.round(g.U[i*2]*65535);u[i*2+1]=Math.round(g.U[i*2+1]*65535)}
  return{id:KIND[k].n,n,ni:g.I.length,p:put(p),nr:put(nr),u:put(u),i:put(new Uint16Array(g.I)),bh:KIND[k].bh,tile:[k*.25,.5,.25,.5]}}),scale:1/1000};
console.log(meta.kinds.map(k=>k.id+' '+k.ni/3).join());
const all=new Uint8Array(off);let o=0;for(const b of chunks){all.set(b,o);o+=b.length}let s='';for(let i=0;i<all.length;i+=32768)s+=String.fromCharCode(...all.subarray(i,i+32768));
window.OUT={bin:btoa(s),json:JSON.stringify(meta),img:cv.toDataURL('image/webp',.86).split(',')[1]};
