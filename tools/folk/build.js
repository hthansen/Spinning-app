/* Gör om Microsoft Rocketbox-figurerna (MIT) till små filer för appen: data/folk.bin, data/folk.json och data/folk.webp.
   Körs i webbläsaren via build.mjs. Åskådarna förenklas till ett tusental trianglar, skelettet till 20 ben och
   rörelserna till en tabell med benmatriser som grafikkortet läser själv. Cyklisten får bara kropp och vilopose. */
import * as T from 'three';
import {GLTFLoader} from '/nm/three/examples/jsm/loaders/GLTFLoader.js';
import {MeshoptDecoder} from '/nm/meshoptimizer/meshopt_decoder.mjs';
import {MeshoptSimplifier as MS} from '/nm/meshoptimizer/meshopt_simplifier.js';
await MeshoptDecoder.ready;await MS.ready;
const L=new GLTFLoader();L.setMeshoptDecoder(MeshoptDecoder);
const KEEP=['Pelvis','Spine','Spine1','Spine2','Neck','Head','L Clavicle','L UpperArm','L Forearm','L Hand','R Clavicle','R UpperArm','R Forearm','R Hand','L Thigh','L Calf','L Foot','R Thigh','R Calf','R Foot'];
const nice=n=>n.replace(/^Bip01[ _]/,'').replace(/_/g,' ');
const FOLK=['Female_Adult_01','Male_Adult_06','Female_Adult_05','Male_Adult_01','Female_Adult_17','Male_Adult_04','Female_Adult_12','Male_Adult_08','Female_Adult_08','Male_Adult_17','Female_Adult_06','Male_Adult_16','Female_Child_01','Male_Child_01'];
const TW=256,TH=512,COLS=8;
const V3=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

async function load(url){
  const g=await L.loadAsync(url),bones={},ms=[];g.scene.updateMatrixWorld(true);
  g.scene.traverse(o=>{if(o.isBone)bones[nice(o.name)]=o;if(o.isSkinnedMesh)ms.push(o)});
  return{g,bones,ms}}
// slår ihop alla delar i viloläge. tile(k) ger plats i bildkartan för material k
function gather(ms){
  const P=[],N=[],U=[],J=[],W=[],I=[],mats=[];
  for(const m of ms){let k=mats.indexOf(m.material);if(k<0){k=mats.length;mats.push(m.material)}
    const a=m.geometry.attributes,o=P.length/3,v=V3(),n=V3(),si=new T.Vector4(),sw=new T.Vector4();
    const map=m.skeleton.bones.map(b=>{let q=b;while(q&&KEEP.indexOf(nice(q.name))<0)q=q.parent;return q?KEEP.indexOf(nice(q.name)):0});
    for(let i=0;i<a.position.count;i++){
      v.fromBufferAttribute(a.position,i);n.fromBufferAttribute(a.normal,i);si.fromBufferAttribute(a.skinIndex,i);sw.fromBufferAttribute(a.skinWeight,i);
      const s=[si.x,si.y,si.z,si.w],w=[sw.x,sw.y,sw.z,sw.w];
      // viloläget kan avvika från nätets läge: räkna ut det riktiga
      const M=new T.Matrix4().set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0),B=new T.Matrix4();
      for(let q=0;q<4;q++)if(w[q]){B.multiplyMatrices(m.skeleton.bones[s[q]].matrixWorld,m.skeleton.boneInverses[s[q]]);for(let e=0;e<16;e++)M.elements[e]+=B.elements[e]*w[q]}
      v.applyMatrix4(m.bindMatrix).applyMatrix4(M);n.applyMatrix3(new T.Matrix3().setFromMatrix4(M)).normalize();
      P.push(v.x,v.y,v.z);N.push(n.x,n.y,n.z);U.push(a.uv.getX(i),a.uv.getY(i),k);
      const acc={};for(let q=0;q<4;q++)if(w[q])acc[map[s[q]]]=(acc[map[s[q]]]||0)+w[q];
      const t=Object.entries(acc).sort((a,b)=>b[1]-a[1]).slice(0,4),sum=t.reduce((a,e)=>a+e[1],0);
      for(let q=0;q<4;q++){J.push(t[q]?+t[q][0]:0);W.push(t[q]?t[q][1]/sum:0)}}
    for(const i of m.geometry.index.array)I.push(i+o)}
  return{P,N,U,J,W,I,mats}}
function simplify(G,tris){
  const n=G.P.length/3,at=new Float32Array(n*5);for(let i=0;i<n;i++){at.set([G.N[i*3]*.5,G.N[i*3+1]*.5,G.N[i*3+2]*.5,G.U[i*3],G.U[i*3+1]],i*5)}
  let I=new Uint32Array(G.I),best=I;
  for(const err of[.01,.03,.08,.3,1]){const[r]=MS.simplifyWithAttributes(I,new Float32Array(G.P),3,at,5,[.4,.4,.4,.6,.6],null,tris*3,err,[]);best=r;if(r.length<=tris*3*1.1)break}
  if(best.length>tris*3*1.35){const[r]=MS.simplifySloppy(I,new Float32Array(G.P),3,null,tris*3,.05);best=r}
  // bara de hörn som används
  const map=new Map(),out={P:[],N:[],U:[],J:[],W:[],I:[]};
  for(const i of best){if(!map.has(i)){map.set(i,map.size);out.P.push(...G.P.slice(i*3,i*3+3));out.N.push(...G.N.slice(i*3,i*3+3));out.U.push(...G.U.slice(i*3,i*3+3));out.J.push(...G.J.slice(i*4,i*4+4));out.W.push(...G.W.slice(i*4,i*4+4))}out.I.push(map.get(i))}
  return out}

const chunks=[];let off=0;
const put=a=>{const b=new Uint8Array(a.buffer,a.byteOffset,a.byteLength),o=off;chunks.push(b);off+=b.length;const pad=(4-off%4)%4;if(pad){chunks.push(new Uint8Array(pad));off+=pad}return o};
function pack(G,uv){
  const n=G.P.length/3,p=new Int16Array(n*4),nr=new Int8Array(n*4),u=new Uint16Array(n*2),w=new Uint8Array(n*4);
  for(let i=0;i<n;i++){for(let k=0;k<3;k++){p[i*4+k]=Math.round(G.P[i*3+k]*16000/1.0/1.0*.5);nr[i*4+k]=Math.round(G.N[i*3+k]*127)}
    const[a,b]=uv(G.U[i*3],G.U[i*3+1],G.U[i*3+2]);u[i*2]=Math.round(a*65535);u[i*2+1]=Math.round(b*65535);
    let s=0;for(let k=0;k<3;k++){w[i*4+k]=Math.round(G.W[i*4+k]*255);s+=w[i*4+k]}w[i*4+3]=Math.max(0,255-s)}
  return{n,ni:G.I.length,p:put(p),nr:put(nr),u:put(u),j:put(new Uint8Array(G.J)),w:put(w),i:put(new Uint16Array(G.I))}}

// tvåledad arm eller ben: vrid övre och nedre benet så att änden når målet, med leden åt pole
function aim(b,child,to){b.updateWorldMatrix(true,true);const a=V3().setFromMatrixPosition(b.matrixWorld),c=V3().setFromMatrixPosition(child.matrixWorld),q=new T.Quaternion().setFromUnitVectors(c.sub(a).normalize(),to.clone().sub(a).normalize());
  const w=b.getWorldQuaternion(new T.Quaternion()),p=b.parent.getWorldQuaternion(new T.Quaternion());b.quaternion.copy(p.invert().multiply(q).multiply(w));b.updateWorldMatrix(false,true)}
function reach(up,lo,end,to,pole){up.updateWorldMatrix(true,true);const a=V3().setFromMatrixPosition(up.matrixWorld),b=V3().setFromMatrixPosition(lo.matrixWorld),c=V3().setFromMatrixPosition(end.matrixWorld),l1=a.distanceTo(b),l2=b.distanceTo(c);
  const d=to.clone().sub(a),D=Math.min(d.length(),(l1+l2)*.995);d.normalize();const x=(l1*l1+D*D-l2*l2)/(2*D),h=Math.sqrt(Math.max(0,l1*l1-x*x)),n=pole.clone().addScaledVector(d,-pole.dot(d)).normalize();
  const el=a.clone().addScaledVector(d,x).addScaledVector(n,h);aim(up,lo,el);aim(lo,end,a.clone().addScaledVector(d,D))}
const clipsOf={};for(const s of['female','male']){const g=await L.loadAsync(`/dl/x-animations/rocketbox-anims-${s}.glb`);clipsOf[s]=Object.fromEntries(g.animations.map(c=>[c.name,c]))}
// [namn, klipp, antal bilder, tid i sekunder]
const CL=[['idle','idle_look_around',10,4.5],['walk','stroll',14,0],['wave','wave',12,0],['cheer','idle_breathe',10,.62],['clap','idle_breathe',8,.42]];

const cv=document.createElement('canvas');cv.width=TW*COLS;cv.height=TH*2;const cx=cv.getContext('2d');
const meta={keep:KEEP,scale:1/8000,folk:[],clips:CL.map(c=>({n:c[0],f:c[2],t:c[3]}))};let rows=0;const anim=[];
const img=(m,x,y,w,h)=>{const i=m.map&&m.map.image;cx.imageSmoothingQuality='high';if(i)cx.drawImage(i,x,y,w,h)};
for(let k=0;k<FOLK.length;k++){
  const id=FOLK[k],{g,bones,ms}=await load(`/dl/x-low/${id}.low.glb`),G=gather(ms),S=simplify(G,1150),S2=simplify(G,380),tx=k%COLS*TW,ty=Math.floor(k/COLS)*TH;
  const nm=G.mats.map(m=>m.name),slot=nm.map(n=>/head/.test(n)?[0,256,256,160]:/opac/.test(n)?[0,416,256,96]:[0,0,256,256]);
  G.mats.forEach((m,i)=>{const s=slot[i];img(m,tx+s[0],ty+s[1],s[2],s[3])});
  const wrap=x=>x-Math.floor(Math.min(x,.99999));
  const uv=(u,v,m)=>{const s=slot[m];u=Math.min(.996,Math.max(.004,wrap(u)));v=Math.min(.996,Math.max(.004,wrap(v)));return[(tx+s[0]+u*s[2])/cv.width,(ty+s[1]+v*s[3])/cv.height]};
  const o={lods:[pack(S,uv),pack(S2,uv)]};
  // rörelser
  const fem=/^Female/.test(id),child=/Child/.test(id),set=clipsOf[fem?'female':'male'],mx=new T.AnimationMixer(g.scene),inv=KEEP.map(n=>bones[n].matrixWorld.clone().invert());
  const h0=V3().setFromMatrixPosition(bones['Pelvis'].matrixWorld).y,clipH=fem?.9233:.8952;
  o.row=rows;o.cl=[];
  for(const[n,src,F,dur]of CL){const c=set[src].clone();c.tracks=c.tracks.filter(t=>/quaternion$|Pelvis\.position$/.test(t.name)).map(t=>{t=t.clone();if(/position$/.test(t.name))t.values=t.values.map((v)=>v*h0/clipH);return t});
    mx.stopAllAction();const a=mx.clipAction(c);a.play();
    // i vinkningen är armen uppe mitt i klippet
    const t0=n==='wave'?c.duration*.32:0,t1=n==='wave'?c.duration*.68:c.duration;o.cl.push(+(dur||(t1-t0)*(n==='wave'?2:1)).toFixed(3));
    for(let f=0;f<F;f++){let u=f/F;if(n==='wave')u=u<.5?u*2:2-u*2;mx.setTime(Math.min(c.duration-.001,t0+(t1-t0)*u));g.scene.updateMatrixWorld(true);
      if(n==='walk'){const p=bones.Pelvis;p.position.x=0;g.scene.updateMatrixWorld(true);const w=V3().setFromMatrixPosition(p.matrixWorld);g.scene.position.x-=w.x;g.scene.position.z-=w.z;g.scene.updateMatrixWorld(true)}
      const sc=h0/.9,ph=f/F*Math.PI*2;
      if(n==='cheer'||n==='clap')for(const s of['L','R']){const sg=s==='L'?1:-1,sh=V3().setFromMatrixPosition(bones[s+' UpperArm'].matrixWorld);
        if(n==='cheer')reach(bones[s+' UpperArm'],bones[s+' Forearm'],bones[s+' Hand'],sh.clone().add(V3(sg*(.16+.05*Math.sin(ph+sg)),.44+.07*Math.sin(ph+sg*.6),.1+.05*Math.cos(ph)).multiplyScalar(sc)),V3(sg,-.2,-.1));
        else reach(bones[s+' UpperArm'],bones[s+' Forearm'],bones[s+' Hand'],V3(sg*(.045+.075*(1+Math.cos(ph))/2)*sc,sh.y-.12*sc,sh.z+.34*sc),V3(sg*.8,-1,-.2))}
      if(n==='cheer'){g.scene.position.y=.05*Math.max(0,Math.sin(ph))*(child?1.5:1)}
      g.scene.updateMatrixWorld(true);
      for(let b=0;b<KEEP.length;b++){const M=new T.Matrix4().multiplyMatrices(bones[KEEP[b]].matrixWorld,inv[b]).elements;for(let r=0;r<3;r++)anim.push(M[r],M[4+r],M[8+r],M[12+r])}
      g.scene.position.set(0,0,0);rows++}
    mx.uncacheRoot(g.scene)}
  o.id=id;o.h=Math.max(...S.P.filter((_,i)=>i%3===1));o.tris=S.I.length/3;meta.folk.push(o);console.log(id,o.lods[0].n,o.tris,S2.I.length/3)}
meta.rows=rows;meta.anim=put(Int16Array.from(anim,v=>Math.max(-32767,Math.min(32767,Math.round(v*12000)))));meta.ascale=1/12000;

// cyklisten: bara armar och ben, händerna kröks runt reglagen
{const{g,bones,ms}=await load('/dl/x-low/Sports_Male_01.low.glb');
  for(const s of['L','R']){for(let f=1;f<=4;f++)for(const[j,a]of[['',.75],['1',.95],['2',.5]]){const b=bones[`${s} Finger${f}${j}`];if(b)b.rotateZ(a)}}
  g.scene.updateMatrixWorld(true);const G=gather(ms);
  const tx=14%COLS*TW,ty=Math.floor(14/COLS)*TH;G.mats.forEach(m=>/head/.test(m.name)?img(m,tx,ty,TW,256):img(m,tx,ty+256,TW,256));
  const uv=(u,v,m)=>{const h=/head/.test(G.mats[m].name);return[(tx+Math.min(.996,Math.max(.004,u))*TW)/cv.width,(ty+(h?0:256)+Math.min(.996,Math.max(.004,v))*256)/cv.height]};
  const lods=[3000,1000].map(n=>pack(simplify(G,n),uv)),J={};
  for(const n of[...KEEP,'L Toe0','R Toe0','L Finger2','R Finger2'])J[n]=V3().setFromMatrixPosition(bones[n].matrixWorld).toArray().map(x=>+x.toFixed(4));
  meta.rider={lods,J};console.log('cyklist',lods.map(l=>l.ni/3).join(),JSON.stringify(J))}
const all=new Uint8Array(off);let o=0;for(const c of chunks){all.set(c,o);o+=c.length}
const b64=b=>{let s='';for(let i=0;i<b.length;i+=32768)s+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(s)};
window.OUT={bin:b64(all),json:JSON.stringify(meta),img:cv.toDataURL('image/webp',.86).split(',')[1]};
