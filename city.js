/* Stadsrutterna: riktiga kvarter, vatten, broar, träd och landmärken.
   Husens form och höjd kommer från data/<stad>-city.json (Overture Maps / OpenStreetMap).
   app.js anropar CITY.build(ctx) när världen byggs och CITY.water(material) för markens vattenyta. */
const CITY=(()=>{
let T3=window.THREE,X; // THREE och sammanhanget från app.js
const b64=s=>{const r=atob(s),b=new Uint8Array(r.length);for(let i=0;i<r.length;i++)b[i]=r.charCodeAt(i);return b};
// samma slumptal varje gång, så att staden ser likadan ut från pass till pass
let seed=1;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const lin=c=>new T3.Color(c).convertSRGBToLinear();
const lam=(c,o)=>new T3.MeshLambertMaterial({color:lin(c),...o});

/* ---------- vatten ---------- */
const uT={value:0};
function water(m,maskImg){
  const t=new T3.Texture(maskImg);t.format=T3.RedFormat;t.needsUpdate=true;t.generateMipmaps=true;t.anisotropy=8;
  const prev=m.onBeforeCompile;
  m.onBeforeCompile=sh=>{prev&&prev(sh);sh.uniforms.wMask={value:t};sh.uniforms.uT=uT;
    sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWp=(modelMatrix*vec4(transformed,1.0)).xyz;');
    sh.fragmentShader='uniform sampler2D wMask;uniform float uT;varying vec3 vWp;\n'+sh.fragmentShader.replace('#include <output_fragment>',`#include <output_fragment>
      float wm=smoothstep(.42,.58,texture2D(wMask,vUv).r);
      wm*=smoothstep(.80,.95,inverseTransformDirection(normal,viewMatrix).y); // branta stränder och holmar är inte vatten
      if(wm>0.0){
        vec3 vd=vWp+viewMatrix[3].xyz*mat3(viewMatrix);float far=length(vd);vd/=far; // three fyller inte i cameraPosition för Lambert-material
        vec2 p=vWp.xz;float n1=texture2D(dTex,p*.031+vec2(uT*.011,uT*.007)).r,n2=texture2D(dTex,p*.083-vec2(uT*.017,-uT*.013)).r,n3=texture2D(dTex,p*.0061+uT*.002).r;
        vec2 rp=vec2(n1-n2,n2-n3)*(1.6/(1.0+far*.004));
        vec3 nn=normalize(vec3(rp.x,1.0,rp.y));
        float fr=pow(1.0-max(dot(-vd,nn),0.0),4.0);
        vec3 rd=reflect(vd,nn);vec3 sky=mix(vec3(.30,.47,.62),vec3(.10,.27,.55),pow(max(rd.y,0.0),.5));
        vec3 wc=mix(vec3(.012,.055,.085),sky*.85,.10+.72*fr);
        wc+=vec3(1.0,.93,.78)*pow(max(dot(rd,normalize(vec3(-.4,.55,.35))),0.0),160.0)*1.3;
        gl_FragColor.rgb=mix(gl_FragColor.rgb,wc,wm);
      }`)};
  return m}

/* ---------- fasader ---------- */
const TX={};
// samma ritning en gång till, men bara rutorna: vitt där det är glas (används av GFX för speglingar)
let GM=null;const gmask=(w,h)=>{if(!X.gfx)return null;const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';return g};
const gtex=(g,k)=>{if(!g)return;const t=new T3.CanvasTexture(g.canvas);t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=4;TX['m'+k]=t};
function facade(kind){ // 4 fönsteraxlar x 4 våningar, nästan vit så att husets färg bestämmer
  if(TX[kind])return TX[kind];
  const S=512,q=S/4,Z=X.gfx?2:1;GM=gmask(S,S);
  const t=X.canvasTex(S*Z,S*Z,(c)=>{if(Z>1)c.scale(Z,Z);
    c.fillStyle='#fff';c.fillRect(0,0,S,S);
    for(let k=0;k<(X.gfx?0:2600);k++){c.fillStyle=`rgba(${rnd()<.5?'0,0,0':'255,255,255'},${rnd()*.05})`;c.fillRect(rnd()*S,rnd()*S,2+rnd()*9,2+rnd()*9)}
    const glass=(x,y,w,h)=>{const g=c.createLinearGradient(x,y,x+w*.6,y+h);const lit=rnd()<.1;const m=kind===4;g.addColorStop(0,lit?'#d9b878':m?'#a9c6d6':'#6f8799');g.addColorStop(.5,lit?'#b98f50':m?'#6f91a5':'#33434f');g.addColorStop(1,m?'#4b6779':'#1f2a33');c.fillStyle=g;c.fillRect(x,y,w,h);if(GM)GM.fillRect(x,y,w,h)};
    if(kind===2&&!X.gfx){ // tegel
      for(let y=0;y<S;y+=8){c.fillStyle='rgba(60,30,20,.16)';c.fillRect(0,y,S,1.4);for(let x=(y/8%2)*9;x<S;x+=18){c.fillRect(x,y,1.2,8);if(rnd()<.25){c.fillStyle=`rgba(40,10,0,${rnd()*.14})`;c.fillRect(x,y,18,8);c.fillStyle='rgba(60,30,20,.16)'}}}}
    if(kind===1)for(let y=0;y<S;y+=X.gfx?32:16){c.fillStyle='rgba(50,40,25,.10)';c.fillRect(0,y,S,1.6)} // rusticerad sten
    if(kind===6){ // Munch: vågig, hålslagen aluminium med smala fönsterband
      for(let y=0;y<S;y+=8)for(let x=0;x<S;x+=8){const v=.5+.5*Math.sin(x*.05+Math.sin(y*.012)*2);c.fillStyle=`rgba(70,82,90,${.10+v*.30})`;c.fillRect(x+1,y,5,7)}
      for(let f=0;f<4;f++){c.fillStyle='rgba(40,52,60,.35)';c.fillRect(0,f*q+q-5,S,5);if(f%2)glass(S*.1,f*q+30,S*.55,34)}
      return}
    if(kind===4){ // glas och band
      for(let f=0;f<4;f++){const y=f*q;c.fillStyle='#cfd3d6';c.fillRect(0,y,S,q);
        for(let k=0;k<8;k++)glass(k*q/2+3,y+26,q/2-6,q-34)}
      return}
    if(kind===3){ // slott, kyrkor och offentliga hus: höga välvda fönster
      for(let k=0;k<4;k++)for(let f=0;f<2;f++){const x=k*q+q*.3,y=f*q*2+q*.45,w=q*.4,h=q*1.2;
        c.fillStyle='rgba(255,250,235,.95)';c.fillRect(x-7,y-4,w+14,h+12);c.beginPath();c.arc(x+w/2,y,w/2+7,Math.PI,0);c.fill();
        c.save();c.beginPath();c.moveTo(x,y+h);c.lineTo(x,y);c.arc(x+w/2,y,w/2,Math.PI,0);c.lineTo(x+w,y+h);c.closePath();c.clip();glass(x,y-w/2,w,h+w/2);c.restore();
        c.fillStyle='rgba(240,236,225,.9)';c.fillRect(x+w/2-2,y-w/2,4,h+w/2);for(let j=1;j<4;j++)c.fillRect(x,y+j*h/4,w,3)}
      for(const y of[0,q*2]){c.fillStyle='rgba(0,0,0,.18)';c.fillRect(0,y+5,S,4);c.fillStyle='rgba(255,255,255,.7)';c.fillRect(0,y,S,5)}
      return}
    if(kind===7){ // Amalienborgs palats: rusticerad bottenvåning, hög paradvåning, låg mezzanin. Hela väggen är en ruta hög
      const fr=(x,y,w,h,o)=>{c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x-7,y-4,w+17,h+13);c.fillStyle='#fbf8ef';c.fillRect(x-7,y-7,w+14,h+14);glass(x,y,w,h);c.fillStyle='#f3f0e6';c.fillRect(x+w/2-2,y,4,h);for(let j=1;j<o;j++)c.fillRect(x,y+h*j/o,w,2.5)};
      c.fillStyle='#efeade';c.fillRect(0,304,S,S-304);for(let y=304;y<S-40;y+=17){c.fillStyle='rgba(60,50,35,.30)';c.fillRect(0,y,S,2.4)}for(let y=304,j=0;y<S-40;y+=17,j++)for(let x=(j%2)*21;x<S;x+=42){c.fillStyle='rgba(60,50,35,.20)';c.fillRect(x,y,2,17)}
      c.fillStyle='#d5cfc2';c.fillRect(0,S-40,S,40);
      for(let k=0;k<4;k++){const x=k*q+q*.31,w=q*.38;c.fillStyle='rgba(255,255,255,.9)';c.fillRect(k*q-9,34,18,258);c.fillStyle='rgba(0,0,0,.13)';c.fillRect(k*q+9,34,3,258);c.fillStyle='#fff';c.fillRect(k*q-14,34,28,12);c.fillRect(k*q-13,282,26,10); // pilastrar
        fr(x,50,w,40,2);fr(x,138,w,128,4);c.fillStyle='#fff';if(k%2){c.beginPath();c.moveTo(x-14,126);c.lineTo(x+w/2,106);c.lineTo(x+w+14,126);c.fill()}else c.fillRect(x-14,116,w+28,10);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(x-14,126,w+28,3);
        fr(x,344,w,84,3)}
      for(const[y,h]of[[0,16],[24,8],[290,14]]){c.fillStyle='#fff';c.fillRect(0,y,S,h);c.fillStyle='rgba(0,0,0,.24)';c.fillRect(0,y+h,S,4)}
      return}
    if(kind===8)for(let f=0;f<4;f++){c.fillStyle='#d9a83a';c.fillRect(0,f*q,S,q*.5)} // Lagkagehuset: gula och vita band
    for(let f=0;f<4;f++){
      for(let k=0;k<4;k++){const w=kind===5?q*.46:kind===2?q*.42:q*.36,h=kind===5?q*.66:q*.6,x=k*q+(q-w)/2,y=f*q+q*.2;
        c.fillStyle='rgba(0,0,0,.22)';c.fillRect(x-6,y-3,w+15,h+12); // skugga ger djup
        c.fillStyle='#f3efe4';c.fillRect(x-6,y-6,w+12,h+12);if(kind===5){c.fillStyle='#fff';c.fillRect(x-9,y-9,w+18,h+18)}
        glass(x,y,w,h);
        c.fillStyle='#f0ece1';c.fillRect(x+w/2-2.5,y,5,h);c.fillRect(x,y+h*.33,w,4);if(kind===2||kind===5)c.fillRect(x,y+h*.66,w,3);
        c.fillStyle='rgba(255,255,255,.85)';c.fillRect(x-10,y+h+5,w+20,5);
        if(kind===1){c.fillStyle='rgba(255,252,240,.95)';if(f%2){c.beginPath();c.moveTo(x-13,y-7);c.lineTo(x+w/2,y-20);c.lineTo(x+w+13,y-7);c.fill()}else c.fillRect(x-12,y-14,w+24,7);
          if(k===1&&f<3&&!X.gfx){c.fillStyle='rgba(25,28,30,.85)';c.fillRect(x-20,y+h-20,w+40,3);for(let j=0;j<12;j++)c.fillRect(x-20+j*(w+40)/12,y+h-20,2,24);c.fillStyle='rgba(80,70,60,.8)';c.fillRect(x-22,y+h+3,w+44,6)}}}
      if(f===0||kind===1&&f===2){c.fillStyle='rgba(255,255,255,.6)';c.fillRect(0,f*q,S,6);c.fillStyle='rgba(0,0,0,.2)';c.fillRect(0,f*q+6,S,3)}}
  });
  gtex(GM,kind);t.wrapS=t.wrapT=T3.RepeatWrapping;t.anisotropy=8;return TX[kind]=t}
// skarpare gatuplan med 16 olika lokaler. Markiserna är riktig geometri, SHOP säger vilka lokaler som har en
let SHOP=[];
const SIGNS={ // namn och vad som står i fönstret
 stockholm:['BAGERI:bröd','KAFÉ:bord','BOKHANDEL:bok','BLOMMOR:blom','FRISÖR:frisör','OPTIK:optik','KONDITORI:bröd','VINBAR:flaska','ANTIKT:konst','CYKLAR:cykel','SKOMAKARE:sko','DELIKATESS:flaska'],
 kobenhavn:['BAGERI:bröd','CAFÉ:bord','BOGHANDEL:bok','BLOMSTER:blom','FRISØR:frisör','OPTIK:optik','KONDITORI:bröd','VINBAR:flaska','ANTIK:konst','CYKLER:cykel','TØJ:kläder','DELIKATESSER:flaska'],
 oslo:['BAKERI:bröd','KAFÉ:bord','BOKHANDEL:bok','BLOMSTER:blom','FRISØR:frisör','OPTIKER:optik','KONDITORI:bröd','VINBAR:flaska','ANTIKK:konst','SYKLER:cykel','KLÆR:kläder','GALLERI:konst'],
 sydney:['BAKERY:bröd','COFFEE:bord','BOOKS:bok','FLORIST:blom','BARBER:frisör','OPTICIAN:optik','PATISSERIE:bröd','WINE BAR:flaska','ANTIQUES:konst','BICYCLES:cykel','SURF WEAR:kläder','GALLERY:konst']};
// varorna i ett skyltfönster: x,y är övre vänstra hörnet, 104 x 202 bildpunkter
function goods(c,k,x,y){
  const R=(a,b,w,h,f)=>{c.fillStyle=f;c.fillRect(x+a,y+b,w,h)},E=(a,b,rx,ry,f)=>{c.fillStyle=f;c.beginPath();c.ellipse(x+a,y+b,rx,ry,0,0,7);c.fill()},hsl=(h,s,l)=>`hsl(${h},${s}%,${l}%)`,pick=a=>a[Math.floor(rnd()*a.length)],shelf=b=>{R(0,b,104,5,'rgba(235,225,205,.75)');R(0,b+5,104,7,'rgba(0,0,0,.35)')},line=(p,w,f)=>{c.strokeStyle=f;c.lineWidth=w;c.beginPath();p.forEach(([a,b],i)=>i?c.lineTo(x+a,y+b):c.moveTo(x+a,y+b));c.stroke()};
  if(k==='bröd'){for(const b of[92,136,180]){shelf(b);for(let j=0;j<5;j++){const w=8+rnd()*3,z=6+rnd()*5;E(12+j*20,b-z*.8,w,z,hsl(26+rnd()*12,60,34+rnd()*22));E(10+j*20,b-z*1.1,w*.6,z*.35,'rgba(255,230,170,.35)')}}}
  else if(k==='flaska'){for(const b of[88,136,184]){shelf(b);for(let j=0;j<9;j++){const h=26+rnd()*8,f=pick(['#1f3a22','#3a1518','#6b5a1c','#20302e','#8a6a2a']);R(5+j*11,b-h,7,h,f);R(7+j*11,b-h-7,3,8,f);R(5+j*11,b-h*.6,7,h*.3,'#e6dcc2')}}}
  else if(k==='blom'){R(0,186,104,16,'rgba(40,30,22,.6)');for(let j=0;j<5;j++){const a=12+j*20,h=46+rnd()*60;R(a-8,162,16,30,pick(['#8b9096','#6d7a80','#a9713f']));for(let q=0;q<12;q++)E(a+(rnd()-.5)*22,162-rnd()*h,6,5,hsl(95+rnd()*30,38,22+rnd()*16));const hu=pick([350,45,285,18,55,330]);for(let q=0;q<10;q++)E(a+(rnd()-.5)*24,156-rnd()*h,3.6,3.6,hsl(hu+rnd()*14,72,58+rnd()*20))}}
  else if(k==='kläder'||k==='sko'){if(k==='sko'){for(const b of[96,140,184]){shelf(b);for(let j=0;j<4;j++){const f=pick(['#5a3420','#2a2320','#8a5a30','#7d2a22','#d8cfc0']);R(8+j*25,b-13,7,12,f);E(17+j*25,b-4,9,4.5,f)}}}
    else for(const a of[28,76]){const f=hsl(rnd()*360,30+rnd()*25,34+rnd()*30),g=pick(['#26303d','#3a3430','#6b6257']);E(a,46,7,9,'#d9cfc0');R(a-3,54,6,8,'#d9cfc0');c.fillStyle=f;c.beginPath();c.moveTo(x+a-17,y+64);c.lineTo(x+a+17,y+64);c.lineTo(x+a+13,y+122);c.lineTo(x+a-13,y+122);c.fill();R(a-21,66,7,48,f);R(a+14,66,7,48,f);R(a-12,122,11,64,g);R(a+1,122,11,64,g);E(a,190,18,4,'#2a2a2a')}}
  else if(k==='bord'){R(0,60,104,50,'rgba(60,42,28,.5)');for(const a of[26,78]){E(a,118,20,5,'#e9e2d2');R(a-2,120,4,62,'#2a2623');E(a,184,12,3,'#2a2623');E(a-6,113,4,4,'#f7f4ec');E(a+7,112,3,5,'#b5472e');for(const q of[-1,1]){R(a+q*22-5,96,5,40,'#5a3a22');R(a+q*22-7,134,13,5,'#6b4527');R(a+q*22-6,138,3,46,'#4a2f1c');R(a+q*22+3,138,3,46,'#4a2f1c')}}for(const a of[26,78]){line([[a,0],[a,44]],1.5,'#1a1a1a');E(a,48,9,6,'#ffe3a4')}}
  else if(k==='konst'){R(0,0,104,202,'rgba(226,218,202,.55)');for(const[a,b,w,h]of[[10,42,36,46],[56,34,38,60],[14,104,34,30],[58,108,32,40]]){R(a-3,b-3,w+6,h+6,pick(['#8a6a2c','#2a2521','#c8b48a']));R(a,b,w,h,hsl(rnd()*360,28,62));E(a+w*.5,b+h*.6,w*.3,h*.22,hsl(rnd()*360,45,40));R(a,b+h*.72,w,h*.28,hsl(rnd()*360,30,34))}R(16,168,26,34,'#cfc6b4');E(29,160,9,12,'#6f4a34')}
  else if(k==='cykel'){for(const[b,f]of[[76,pick(['#c8262c','#2a6f8c'])],[170,pick(['#e0a82e','#2f6b4a','#e9e4d8'])]]){for(const a of[26,78]){c.strokeStyle='#15171a';c.lineWidth=4;c.beginPath();c.arc(x+a,y+b,20,0,7);c.stroke();c.strokeStyle='rgba(200,205,210,.5)';c.lineWidth=1;for(let q=0;q<6;q++){const r=q*.52;line([[a-18*Math.cos(r),b-18*Math.sin(r)],[a+18*Math.cos(r),b+18*Math.sin(r)]],1,'rgba(205,210,214,.55)')}}line([[26,b],[40,b-28],[70,b-28],[50,b],[26,b]],4,f);line([[50,b],[38,b-34]],4,f);line([[78,b],[68,b-38],[78,b-40]],4,f);line([[32,b-35],[45,b-35]],5,'#1b1b1b')}}
  else if(k==='optik'){for(const b of[70,104,138,172]){shelf(b);for(let j=0;j<4;j++){const f=pick(['#1b1b1b','#5a3420','#24476b','#7d2a22']);for(const q of[-1,1]){c.strokeStyle=f;c.lineWidth=2.4;c.beginPath();c.arc(x+14+j*25+q*5.5,y+b-9,4.6,0,7);c.stroke()}}}}
  else if(k==='frisör'){R(0,30,104,172,'rgba(214,206,190,.4)');for(const a of[28,78]){R(a-15,46,30,56,'#c9b37a');R(a-12,49,24,50,'#9fb6c0');line([[a-9,92],[a+7,54]],5,'rgba(255,255,255,.35)');R(a-13,138,26,10,'#7d1f1f');R(a-11,108,22,32,'#8f2a2a');R(a-2,148,4,34,'#b8bcc0');E(a,184,13,4,'#b8bcc0')}}
  else{R(0,88,104,4,'rgba(20,18,16,.55)');R(0,164,104,38,'rgba(20,18,16,.55)');for(const b of[88,164])for(let j=0;j<11;j++){const h=24+rnd()*22;R(4+j*9,b-h,7+rnd()*2,h,hsl(rnd()*360,18+rnd()*40,28+rnd()*42))}}}
function shopHD(AW){const U=16,W=256*U,H=292,names=SIGNS[X.id]||SIGNS.stockholm;SHOP=[];let ni=0;
  const m=document.createElement('canvas');m.width=W/2;m.height=H/2;const g=m.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,W,H);g.fillStyle='#fff';g.scale(.5,.5);GM=g;
  const t=X.canvasTex(W,H,c=>{c.fillStyle='#dcd6c9';c.fillRect(0,0,W,H);
    for(let k=0;k<U;k++){const x=k*256,col=AW[Math.floor(rnd()*AW.length)],door=k%4===2,awn=!door&&rnd()<.45;SHOP.push(awn?col:null);
      c.fillStyle='rgba(0,0,0,.10)';c.fillRect(x,14,2,H);c.fillStyle='rgba(255,255,255,.5)';c.fillRect(x+2,14,2,H); // pilaster
      if(door){ // port med överljus
        c.fillStyle='rgba(0,0,0,.25)';c.fillRect(x+66,36,124,256);c.fillStyle='#efe8da';c.fillRect(x+62,30,132,262);c.fillStyle=['#4a3626','#2f4238','#5a2c22'][k%3];c.fillRect(x+74,42,108,250);
        c.fillStyle='#6d8291';c.fillRect(x+82,50,92,44);g.fillRect(x+82,50,92,44);c.fillStyle='rgba(0,0,0,.45)';c.fillRect(x+127,98,3,194);
        for(const dx of[84,134])for(const[y,h]of[[108,70],[190,80]]){c.fillStyle='rgba(0,0,0,.28)';c.fillRect(x+dx,y,38,h);c.fillStyle='rgba(255,255,255,.10)';c.fillRect(x+dx+4,y+4,34,h-4)}
        c.fillStyle='#caa65a';c.fillRect(x+134,186,4,18);continue}
      c.fillStyle='#22262a';c.fillRect(x+16,56,224,214);const[sign,kind]=names[ni++%names.length].split(':');
      for(const[a,w]of[[22,104],[130,104]]){ // skyltfönster med varor och ljus där inne
        const q=c.createLinearGradient(0,60,0,264);q.addColorStop(0,'#5b5247');q.addColorStop(.5,'#8a7450');q.addColorStop(1,'#3a3733');c.fillStyle=q;c.fillRect(x+a,62,w,202);g.fillRect(x+a,62,w,202);
        goods(c,kind,x+a,62);
        for(let j=0;j<3;j++){const z=c.createRadialGradient(x+a+20+j*32,74,1,x+a+20+j*32,74,20);z.addColorStop(0,'rgba(255,232,180,.95)');z.addColorStop(1,'rgba(255,220,150,0)');c.fillStyle=z;c.fillRect(x+a+j*32,62,40,34)}}
      c.fillStyle='#8f8a80';c.fillRect(x+12,268,232,24);
      c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x+14,50,228,5);c.fillStyle=col;c.fillRect(x+14,20,228,31);const L=lin(col);c.fillStyle=L.r*.3+L.g*.6+L.b*.1>.35?'#2a2622':'rgba(255,246,224,.95)';c.font='600 25px Georgia,serif';c.textAlign='center';c.textBaseline='middle';c.fillText(sign,x+128,37,216)}
    c.fillStyle='rgba(255,255,255,.75)';c.fillRect(0,0,W,10);c.fillStyle='rgba(0,0,0,.25)';c.fillRect(0,10,W,4);c.fillStyle='rgba(70,66,62,.85)';c.fillRect(0,H-7,W,7)});
  gtex(GM,'shop');t.wrapS=T3.RepeatWrapping;t.anisotropy=8;return t}
function shopTex(){ // gatuplan: skyltfönster, portar och markiser
  if(TX.shop)return TX.shop;const W=1024,H=128,AW=X.id==='stockholm'?['#7d1f1f','#1f3f63','#24513a','#c9a227','#333']:['#8c1d1d','#24513a','#c25b1e','#1f3f63','#e2d8c0'];
  if(X.gfx)return TX.shop=shopHD(AW);
  GM=gmask(W,H);
  const t=X.canvasTex(W,H,c=>{c.fillStyle='#d9d2c4';c.fillRect(0,0,W,H);
    for(let k=0;k<8;k++){const x=k*128;
      if(k%4===2){c.fillStyle='#4a3626';c.fillRect(x+36,22,56,106);c.fillStyle='#2b1f16';c.fillRect(x+63,30,2,98);c.fillStyle='#caa65a';c.fillRect(x+66,76,3,8);c.fillStyle='#6d8291';c.fillRect(x+42,26,44,18);continue}
      const g=c.createLinearGradient(x,30,x+100,120);g.addColorStop(0,'#8fa3ae');g.addColorStop(.4,rnd()<.6?'#c79a55':'#4c5d68');g.addColorStop(1,'#2a343b');
      c.fillStyle='#2a2a2a';c.fillRect(x+9,30,110,90);c.fillStyle=g;c.fillRect(x+14,35,100,78);if(GM){GM.fillRect(x+14,46,48,67);GM.fillRect(x+66,46,48,67)}c.fillStyle='#2a2a2a';c.fillRect(x+62,35,4,78);
      const a=AW[Math.floor(rnd()*AW.length)];
      if(rnd()<.6){for(let j=0;j<11;j++){c.fillStyle=j%2?'#efe9dc':a;c.fillRect(x+9+j*10,22,10,24)}}else{c.fillStyle=a;c.fillRect(x+9,12,110,18);c.fillStyle='rgba(255,245,220,.9)';for(let j=0;j<6+rnd()*5;j++)c.fillRect(x+26+j*8,17,5,8)}}
    c.fillStyle='rgba(255,255,255,.75)';c.fillRect(0,0,W,6);c.fillStyle='rgba(0,0,0,.3)';c.fillRect(0,6,W,3);c.fillStyle='rgba(60,55,50,.8)';c.fillRect(0,120,W,8)});
  gtex(GM,'shop');t.wrapS=T3.RepeatWrapping;t.anisotropy=8;return TX.shop=t}
function roofTex(){ // pixel (0,0) är ren yta, används av plana ytor
  if(TX.roof)return TX.roof;const t=X.canvasTex(256,128,(c,W,H)=>{c.fillStyle='#fff';c.fillRect(0,0,W,H);
    for(let x=0;x<W;x+=16){c.fillStyle='rgba(0,0,0,.16)';c.fillRect(x+14,0,2,H)}
    for(const x of[48,176]){c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x-6,28,46,82);c.fillStyle='#fff';c.fillRect(x-4,24,40,82);c.fillStyle='#e9e4d8';c.fillRect(x,36,32,64);c.fillStyle='#33414b';c.fillRect(x+4,40,24,56);c.fillStyle='#e9e4d8';c.fillRect(x+15,40,2,56)}});
  t.wrapS=T3.RepeatWrapping;t.anisotropy=8;return TX.roof=t}

function street(canvasTex){ // körbana med trottoarer, kantsten och cykelbana; u tvärs, v längs (8 m)
  return canvasTex(512,512,(c,w,h)=>{c.fillStyle='#8d8982';c.fillRect(0,0,w,h);const x0=w*.17,x1=w*.83;
    for(const[a,b]of[[0,x0],[x1,w]])for(let y=0;y<h;y+=32)for(let x=a;x<b;x+=29){const g=128+rnd()*26;c.fillStyle=`rgb(${g},${g-3},${g-9})`;c.fillRect(x+1,y+1,27,30)}
    c.fillStyle='#46484c';c.fillRect(x0,0,x1-x0,h);
    for(let k=0;k<9000;k++){const g=52+rnd()*48;c.fillStyle=`rgba(${g},${g},${g+3},.45)`;c.fillRect(x0+rnd()*(x1-x0),rnd()*h,2,2)}
    for(const x of[x0,x1]){c.fillStyle='#b9b5ac';c.fillRect(x-6,0,12,h);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(x<w/2?x+6:x-9,0,3,h);for(let y=0;y<h;y+=64){c.fillStyle='rgba(0,0,0,.3)';c.fillRect(x-6,y,12,2)}}
    c.fillStyle='rgba(240,240,234,.85)';for(let y=0;y<h;y+=256)c.fillRect(w/2-3,y,6,110)})}

/* ---------- hus ---------- */
// Kartdatan har hus som ligger dubbelt eller delar vägg i exakt samma plan. Två ytor i samma plan flimrar när man rör sig,
// så varje sådant hus får ett nummer (0, 1, 2 …) som inte delas med huset det krockar med, och dras in 12 cm per steg.
function overlaps(L){ // L: {P,y0,y1,top,H}
  const G=new Map(),hit=L.map(()=>[]),W=[],wall=(u,v)=>{const da=(v.a[1]-u.a[1])*u.x-(v.a[0]-u.a[0])*u.y,db=(v.b[1]-u.a[1])*u.x-(v.b[0]-u.a[0])*u.y;if(Math.abs(da)>.15||Math.abs(db)>.15)return false;
    const p=(v.a[0]-u.a[0])*u.x+(v.a[1]-u.a[1])*u.y,q=(v.b[0]-u.a[0])*u.x+(v.b[1]-u.a[1])*u.y;return Math.min(u.l,Math.max(p,q))-Math.max(0,Math.min(p,q))>.3&&Math.min(L[u.i].y1,L[v.i].y1)-Math.max(L[u.i].y0,L[v.i].y0)>.3};
  L.forEach((h,i)=>{const n=h.P.length;for(let k=0;k<n;k++){if(h.H[k])continue;const a=h.P[k],b=h.P[(k+1)%n],l=Math.hypot(b[0]-a[0],b[1]-a[1]);if(l<.3)continue;const w={i,a,b,l,x:(b[0]-a[0])/l,y:(b[1]-a[1])/l},s=new Set();
    for(let t=0,m=Math.ceil(l/8);t<=m;t++)s.add(Math.floor((a[0]+(b[0]-a[0])*t/m)/16)*1e4+Math.floor((a[1]+(b[1]-a[1])*t/m)/16));
    for(const g of s){const c=G.get(g);if(!c){G.set(g,[w]);continue}for(const v of c)if(v.i!==i&&v.x*w.x+v.y*w.y>.999&&!hit[i].includes(v.i)&&(wall(w,v)||wall(v,w)))hit[i].push(v.i);c.push(w)}}});
  const R=[];L.forEach((h,i)=>{let r=0;const u=hit[i].map(j=>R[j]);while(u.includes(r))r++;R.push(r)});return R}
const inset=(P,d)=>{const n=P.length;return P.map((p,k)=>{const a=P[(k+n-1)%n],b=P[(k+1)%n];let ax=p[0]-a[0],ay=p[1]-a[1],bx=b[0]-p[0],by=b[1]-p[1];const la=Math.hypot(ax,ay)||1,lb=Math.hypot(bx,by)||1;ax/=la;ay/=la;bx/=lb;by/=lb;const s=Math.min(3,1/Math.max(.2,1+ay*by+ax*bx));return[p[0]-(ay+by)*s*d,p[1]+(ax+bx)*s*d]})};
function buildings(C){
  const B=b64(C.b),dv=new DataView(B.buffer),pal=C.pal.map(h=>{const c=lin('#'+h),g=(c.r+c.g+c.b)/3;return c.lerp(new T3.Color(g*1.15,g*1.12,g*1.05),.2)});
  const tiles=new Map(),TS=600;
  const bin=(x,y,m)=>{const Z=m==='d'||m==='b'?120:TS,k=Math.floor(x/Z)+','+Math.floor(y/Z)+','+m; // detaljerna i mindre rutor, så att bara de närmaste ritas
    let t=tiles.get(k);if(!t)tiles.set(k,t={m,p:[],n:[],u:[],c:[]});return t};
  const quad=(t,a,b,c,d,ua,ub,uc,ud,col,k=1)=>{ // a-b nere, c-d uppe (c ovanför b)
    const ux=b[0]-a[0],uy=b[1]-a[1],uz=b[2]-a[2],vx=d[0]-a[0]||c[0]-a[0],vy=d[1]-a[1],vz=d[2]-a[2]||c[2]-a[2];
    let nx=uy*vz-uz*vy,ny=uz*vx-ux*vz,nz=ux*vy-uy*vx;const l=Math.hypot(nx,ny,nz)||1;nx/=l;ny/=l;nz/=l;
    for(const[P,U]of[[a,ua],[b,ub],[c,uc],[a,ua],[c,uc],[d,ud]]){t.p.push(P[0],P[1],P[2]);t.n.push(nx,ny,nz);t.u.push(U[0],U[1]);t.c.push(col.r*k,col.g*k,col.b*k)}};
  const O=[.01,.99],pre=[];
  for(let i=0,o=0;i<C.nb;i++){const n=B[o],sh=B[o+2],u=k=>dv.getUint16(o+k,true)/10,base=u(6),h=u(8),mh=u(10),rh=u(12),f=o+14,po=f+((n+7)>>3),P=[],H=[];for(let k=0;k<n;k++){P.push([dv.getInt16(po+k*4,true)/5,dv.getInt16(po+k*4+2,true)/5]);H.push(B[f+(k>>3)]>>(k&7)&1)}pre.push({P,H,y0:mh?base+mh:base-1.5,y1:base+h-rh});o=po+n*(sh===6?5:4)}
  const rank=overlaps(pre);
  // utstickande delar på husen närmast vägen: lister, sockel, markiser, balkonger, stuprör
  const RG=new Set();if(X.gfx)for(let i=0;i<X.d.x.length;i++){const a=Math.floor(X.d.x[i]/20),b=Math.floor(X.d.y[i]/20);for(let u=-2;u<3;u++)for(let v=-2;v<3;v++)if(u*u+v*v<7)RG.add((a+u)*1e4+b+v)}
  // ligger gatan högre än husets grund (branta kvarter) flyttas bottenvåningen upp till trottoaren
  const lift=(P,base,h)=>{let n=0,z=0;for(const p of P){const q=nearXY(p[0],p[1]);if(q.d<24){n++;z+=X.routeFrame(X.d,q.s).h}}if(!n)return 0;z=z/n-base;return z>.5&&h-z>6?z:0};
  const nearRoute=P=>P.some(p=>RG.has(Math.floor(p[0]/20)*1e4+Math.floor(p[1]/20))),O2=[.01,.99];
  const at=(a,b,L,t,out,y)=>[a[0]+(b[0]-a[0])*t/L+(b[1]-a[1])/L*out,y,-(a[1]+(b[1]-a[1])*t/L-(b[0]-a[0])/L*out)];
  const slab=(D,a,b,L,t0,t1,o0,o1,ya,yb,c,ends)=>{const p=(t,o,y)=>at(a,b,L,t,o,y);
    quad(D,p(t0,o1,ya),p(t1,o1,ya),p(t1,o1,yb),p(t0,o1,yb),O2,O2,O2,O2,c);quad(D,p(t0,o1,yb),p(t1,o1,yb),p(t1,o0,yb),p(t0,o0,yb),O2,O2,O2,O2,c);quad(D,p(t0,o0,ya),p(t1,o0,ya),p(t1,o1,ya),p(t0,o1,ya),O2,O2,O2,O2,c,.8);
    if(ends){quad(D,p(t0,o0,ya),p(t0,o1,ya),p(t0,o1,yb),p(t0,o0,yb),O2,O2,O2,O2,c);quad(D,p(t1,o1,ya),p(t1,o0,ya),p(t1,o0,yb),p(t1,o1,yb),O2,O2,O2,O2,c)}};
  const ledge=(D,a,b,L,y,out,h,c)=>slab(D,a,b,L,-out*.9,L+out*.9,-.05,out,y,y+h,c,true);
  const pipe=(D,a,b,L,y0,y1)=>slab(D,a,b,L,.35,.47,0,.12,y0,y1,{r:.12,g:.13,b:.13},true);
  const awnings=(D,a,b,L,g0,k0,n)=>{const w=L/n;for(let i=0;i<n;i++){const h=SHOP[(k0+i)%16];if(!h||w<2)continue;const C=lin(h),X0=i*w+w*.06,Q=w*.88/9;for(let j=0;j<9;j++){const c=j%2?{r:.74,g:.71,b:.64}:C,t0=X0+j*Q,t1=t0+Q,p=(t,o,y)=>at(a,b,L,t,o,y);
      quad(D,p(t0,1.05,g0-1.28),p(t1,1.05,g0-1.28),p(t1,.05,g0-.72),p(t0,.05,g0-.72),O2,O2,O2,O2,c);quad(D,p(t0,1.05,g0-1.50),p(t1,1.05,g0-1.50),p(t1,1.05,g0-1.28),p(t0,1.05,g0-1.28),O2,O2,O2,O2,c,.92);
      quad(D,p(t0,.05,g0-.74),p(t1,.05,g0-.74),p(t1,1.05,g0-1.30),p(t0,1.05,g0-1.30),O2,O2,O2,O2,c,.55)}}};
  const balconies=(R,D,a,b,L,nb,o4,yb,fl,ns)=>{const w=L/nb;for(let i=0;i<nb;i++)if((i+o4)%4===1)for(let f=1;f<ns;f++){if(f%4===3)continue;const y=yb+f*fl+.12,t0=i*w+w*.10,t1=(i+1)*w-w*.10,p=(t,o,q)=>at(a,b,L,t,o,q),k={r:.05,g:.055,b:.06},m=Math.round((t1-t0)/.8)||1;
      slab(D,a,b,L,t0,t1,0,.80,y-.12,y,{r:.42,g:.40,b:.37},true);quad(R,p(t0,.77,y),p(t1,.77,y),p(t1,.77,y+.95),p(t0,.77,y+.95),[0,0],[m,0],[m,1],[0,1],k);
      quad(R,p(t0,0,y),p(t0,.77,y),p(t0,.77,y+.95),p(t0,0,y+.95),[0,0],[1,0],[1,1],[0,1],k);quad(R,p(t1,.77,y),p(t1,0,y),p(t1,0,y+.95),p(t1,.77,y+.95),[0,0],[1,0],[1,1],[0,1],k)}};
  for(let i=0,o=0;i<C.nb;i++){
    const n=B[o],lod=B[o+1]&3,nos=B[o+1]&4,sh=B[o+2],sty=B[o+3],wc=pal[B[o+4]],rc=pal[B[o+5]];
    const base=dv.getUint16(o+6,true)/10-X.hmin,h=dv.getUint16(o+8,true)/10-rank[i]*.12,mh=dv.getUint16(o+10,true)/10,rh=dv.getUint16(o+12,true)/10;o+=14;
    const hid=k=>B[o+(k>>3)]>>(k&7)&1,po=o+((n+7)>>3);let P=[],ar=0,cx=0,cy=0;
    for(let k=0;k<n;k++)P.push([dv.getInt16(po+k*4,true)/5,dv.getInt16(po+k*4+2,true)/5]);
    if(X.gfx)X.gfx.footprint(P);if(rank[i])P=inset(P,.12*rank[i]);
    const H=[];for(let k=0;k<n;k++)H.push(hid(k));o=po+n*4;const F=[];if(sh===6)for(let k=0;k<n;k++)F.push(B[o++]/255); // snedtak: takets höjd i varje hörn
    for(let k=0;k<n;k++){const a=P[k],b=P[(k+1)%n],z=a[0]*b[1]-b[0]*a[1];ar+=z;cx+=(a[0]+b[0])*z;cy+=(a[1]+b[1])*z}cx/=3*ar;cy/=3*ar;ar/=2;
    const y0=mh?base+mh:base-1.5,y1=base+h-rh,top=base+h,W=bin(cx,cy,sty),R=bin(cx,cy,'r'),V=(p,y)=>[p[0],y,-p[1]];
    // väggar
    const shop=lod===0&&!nos&&!mh&&h>9&&sty!==3&&sty!==7&&!(sty>=4&&sty!==5&&X.id==='oslo')&&ar>70,det=X.gfx&&lod===0&&nearRoute(P),bb=base+(det&&!mh?lift(P,base,h):0),g0=shop?bb+4.1:y0,bay=sty===3?5:sty===4?6:sty===5?2.5:sty===7?3.7:3.1,fl=sty===3?6:sty===4?3.6:3.3,ns=sty===7?4:Math.max(1,Math.round((y1-(shop?g0:bb+mh))/fl)),v0=shop?0:(y0-(bb+mh))/(sty===7?(y1-bb-mh)/4:fl)/4,off=Math.floor(rnd()*4)/4;
    const DT=det?bin(cx,cy,'d'):0,BA=det?bin(cx,cy,'b'):0;const SW=shop?bin(cx,cy,'s'):0,blind=(y1-y0)<2.4||ar<14;
    for(let k=0;k<n;k++){if(H[k])continue;const a=P[k],b=P[(k+1)%n],L=Math.hypot(b[0]-a[0],b[1]-a[1]);if(L<.25)continue;
      const nb=blind||L<1.8?0:Math.max(1,Math.round(L/bay)),u0=nb?off:.02,u1=nb?off+nb/4:.02;
      if(y1>g0)quad(W,V(a,g0),V(b,g0),V(b,y1),V(a,y1),[u0,nb?v0:.02],[u1,nb?v0:.02],[u1,nb?ns/4:.02],[u0,nb?ns/4:.02],wc,.96);
      if(shop){const SU=X.gfx?16:8,k0=Math.floor(rnd()*SU),ks=k0/SU,m=Math.max(1,Math.round(L/3.6))/SU;if(bb>base)quad(W,V(a,y0),V(b,y0),V(b,bb-1.5),V(a,bb-1.5),O2,O2,O2,O2,wc);
        const sc=sty===5?new T3.Color(.2+wc.r*.95,.2+wc.g*.95,.2+wc.b*.95):new T3.Color(.6+wc.r*.4,.6+wc.g*.4,.6+wc.b*.4),at2=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t],nn=Math.round(m*SU);
        // Köpenhamn: skyltfönster bara intill riktiga butiker, annars vanliga fönster i bottenvåningen
        for(let i=0,j;i<nn;i=j){const on=!X.kbh||!det||X.kbh.shopAt(...at2((i+.5)/nn));j=i+1;while(j<nn&&(!X.kbh||!det||X.kbh.shopAt(...at2((j+.5)/nn)))===on)j++;const p=at2(i/nn),q=at2(j/nn),l=L*(j-i)/nn;
          if(on){if(det)awnings(DT,p,q,l,g0,k0+i,j-i);quad(SW,V(p,bb-1.5),V(q,bb-1.5),V(q,g0),V(p,g0),[ks+i/SU,0],[ks+j/SU,0],[ks+j/SU,1],[ks+i/SU,1],sc)}
          else{const w=Math.max(1,Math.round(l/bay));quad(W,V(p,bb+.5),V(q,bb+.5),V(q,g0),V(p,g0),[off,0],[off+w/4,0],[off+w/4,.25],[off,.25],wc,.96);quad(W,V(p,bb-1.5),V(q,bb-1.5),V(q,bb+.5),V(p,bb+.5),O2,O2,O2,O2,wc,.62)}}}
      if(det&&L>1.6){const G=[.92,.90,.86],z=(c,q)=>({r:c.r*q+(1-q)*.8,g:c.g*q+(1-q)*.78,b:c.b*q+(1-q)*.72}),lt=z(wc,.72);
        if(y1-g0>2.4&&sty!==4&&sty!==6){ledge(DT,a,b,L,y1-.16,.36,.16,lt);ledge(DT,a,b,L,y1-.42,.20,.26,lt)}
        if(shop)ledge(DT,a,b,L,g0-.10,.16,.24,z(wc,.45));else if(!mh&&y1-y0>4)ledge(DT,a,b,L,y0,.07,2.25+bb-base,{r:.23,g:.22,b:.21});
        if(sty===1&&nb&&ns>1)balconies(BA,DT,a,b,L,nb,Math.round(off*4),shop?g0:bb+mh,(y1-(shop?g0:bb+mh))/ns,ns);
        if(L>9&&y1-g0>6&&sty!==4&&sty!==6)pipe(DT,a,b,L,y0,y1-.4)}}
    // tak
    const cap=(Q,y,col=rc,k=1)=>{const f=T3.ShapeUtils.triangulateShape(Q.map(p=>new T3.Vector2(p[0],p[1])),[]);for(const t of f)for(const j of t){R.p.push(Q[j][0],y,-Q[j][1]);R.n.push(0,1,0);R.u.push(...O);R.c.push(col.r*k,col.g*k,col.b*k)}};
    const ring=(A,ya,Q,yb,dorm)=>{for(let k=0;k<n;k++){const j=(k+1)%n,L=Math.hypot(A[j][0]-A[k][0],A[j][1]-A[k][1]);if(L<.05)continue;const m=dorm&&L>5?Math.max(1,Math.round(L/6.4))/2:0,U=m?[[0,0],[m,0],[m,1],[0,1]]:[O,O,O,O];
      quad(R,V(A[k],ya),V(A[j],ya),V(Q[j],yb),V(Q[k],yb),...U,rc)}};
    if(!sh){cap(P,top,rc,.92);continue}
    if(sh===6){const f=T3.ShapeUtils.triangulateShape(P.map(p=>new T3.Vector2(p[0],p[1])),[]);for(const t of f){const a=t.map(j=>V(P[j],y1+rh*F[j]));quad(R,a[0],a[1],a[2],a[2],O,O,O,O,rc)}
      for(let k=0;k<n;k++){const j=(k+1)%n;if(F[k]+F[j]>.02)F[k]>.01?quad(W,V(P[k],y1),V(P[j],y1),V(P[j],y1+rh*F[j]),V(P[k],y1+rh*F[k]),O2,O2,O2,O2,wc,.96):quad(W,V(P[j],y1),V(P[j],y1+rh*F[j]),V(P[k],y1),V(P[k],y1),O2,O2,O2,O2,wc,.96)}continue}
    if(sh===1){const ins=Math.min(3.6,Math.sqrt(ar)*.22),Q=P.map((p,k)=>{const a=P[(k+n-1)%n],b=P[(k+1)%n];let ax=p[0]-a[0],ay=p[1]-a[1],bx=b[0]-p[0],by=b[1]-p[1];const la=Math.hypot(ax,ay)||1,lb=Math.hypot(bx,by)||1;ax/=la;ay/=la;bx/=lb;by/=lb;
        const mx=-ay-by,my=ax+bx,d=1+(-ay*-by+ax*bx);const s=Math.min(3,1/Math.max(.2,d));return[p[0]+mx*s*ins,p[1]+my*s*ins]});
      ring(P,y1,Q,top,lod===0&&rh>2.4&&sty!==3);cap(Q,top,rc,.9);
      if(lod===0&&(sty<3||sty===5))for(let k=0;k<Math.min(4,ar/90);k++){const p=Q[Math.floor(rnd()*n)],q=[p[0]+(cx-p[0])*.18,p[1]+(cy-p[1])*.18],s=.55,A=[[q[0]-s,q[1]-s],[q[0]+s,q[1]-s],[q[0]+s,q[1]+s],[q[0]-s,q[1]+s]],cc=lin(0x7a4a3c);
        for(let j=0;j<4;j++)quad(R,V(A[j],top-.5),V(A[(j+1)%4],top-.5),V(A[(j+1)%4],top+1.8),V(A[j],top+1.8),O,O,O,O,cc)}}
    else if(sh===2&&n===4){const e=(a,b)=>Math.hypot(P[a][0]-P[b][0],P[a][1]-P[b][1]),s=e(0,1)>e(1,2)?0:1,g=k=>P[(k+s)%4],mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],r1=mid(g(1),g(2)),r2=mid(g(3),g(0));
      quad(R,V(g(0),y1),V(g(1),y1),V(r1,top),V(r2,top),O,O,O,O,rc);quad(R,V(g(2),y1),V(g(3),y1),V(r2,top),V(r1,top),O,O,O,O,rc);
      quad(W,V(g(1),y1),V(g(2),y1),V(r1,top),V(r1,top),[.02,.02],[.02,.02],[.02,.02],[.02,.02],wc);quad(W,V(g(3),y1),V(g(0),y1),V(r2,top),V(r2,top),[.02,.02],[.02,.02],[.02,.02],[.02,.02],wc)}
    else{const pr=sh===3?[[1,0],[.02,1]]:sh===4?[[1,0],[.97,.25],[.87,.5],[.66,.75],[.4,.92],[.03,1]]:[[1,0],[1.13,.15],[1.08,.32],[.75,.5],[.32,.68],[.1,.85],[.02,1]];
      const at=f=>P.map(p=>[cx+(p[0]-cx)*f,cy+(p[1]-cy)*f]);for(let k=0;k+1<pr.length;k++)ring(at(pr[k][0]),y1+rh*pr[k][1],at(pr[k+1][0]),y1+rh*pr[k+1][1])}
  }
  const M={};const rail=()=>{const t=X.canvasTex(128,128,(c,W,H)=>{c.clearRect(0,0,W,H);c.fillStyle='#fff';c.fillRect(0,0,W,9);c.fillRect(0,18,W,5);c.fillRect(0,H-9,W,6);for(let x=4;x<W;x+=16)c.fillRect(x,0,5,H)});t.wrapS=T3.RepeatWrapping;t.anisotropy=8;return t};
  const mat=m=>{if(M[m])return M[m];if(m==='d')return M.d=lam(0xffffff,{vertexColors:true});if(m==='b')return M.b=lam(0xffffff,{vertexColors:true,map:rail(),transparent:true,alphaTest:.12,side:T3.DoubleSide});const t=new T3.MeshLambertMaterial({vertexColors:true,side:m==='r'?T3.DoubleSide:T3.FrontSide,map:m==='s'?shopTex():m==='r'?roofTex():facade(m)});if(X.gfx&&m!=='r')X.gfx.glass(t,TX['m'+(m==='s'?'shop':m)],m==='s',m);return M[m]=t};
  for(const t of tiles.values()){if(!t.p.length)continue;const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(t.p,3));g.setAttribute('normal',new T3.Float32BufferAttribute(t.n,3));g.setAttribute('uv',new T3.Float32BufferAttribute(t.u,2));g.setAttribute('color',new T3.Float32BufferAttribute(t.c,3));
    const m=new T3.Mesh(g,mat(t.m));m.castShadow=m.receiveShadow=true;m.matrixAutoUpdate=false;if(t.m==='d'||t.m==='b'){m.userData.noenv=1;g.computeBoundingSphere();(X.gfx.X.det=X.gfx.X.det||[]).push(m)}X.scene.add(m)}
}

/* ---------- träd ---------- */
const paint=(geo,col)=>{const n=geo.attributes.position.count,a=new Float32Array(n*3),C=lin(col);for(let i=0;i<n;i++){a[i*3]=C.r;a[i*3+1]=C.g;a[i*3+2]=C.b}geo.setAttribute('color',new T3.BufferAttribute(a,3));return geo};
function trees(C){
  const b=b64(C.t),q=new Int16Array(b.buffer),by=new Map(),TS=350;if(X.gfx){X.gfx.X.br=C.br;if(C.dk)X.gfx.X.dk=[C.dk.slice(0,2),C.dk.slice(2)];X.gfx.trees(q);return}
  for(let i=0;i<q.length;i+=2){const x=q[i]/5,y=q[i+1]/5,k=Math.floor(x/TS)+','+Math.floor(y/TS);if(!by.has(k))by.set(k,[]);by.get(k).push([x,y])}
  const tr=new T3.CylinderGeometry(.17,.28,3.4,5);tr.translate(0,1.7,0);const bl=(r,x,y,z)=>{const g=new T3.IcosahedronGeometry(r,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const s=1+.13*Math.sin(p.getX(i)*5.1+p.getY(i)*3.7+p.getZ(i)*4.3);p.setXYZ(i,p.getX(i)*s,p.getY(i)*s*1.08,p.getZ(i)*s)}const N=g.attributes.normal;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i)+r*.15,d=p.getZ(i),l=Math.hypot(a,b,d);N.setXYZ(i,a/l,b/l,d/l)}g.translate(x,y,z);return g};
  const geo=X.mergeGeos([paint(tr.toNonIndexed(),0x5a4634),paint(bl(2.5,0,5.9,0),0x9ab070),paint(bl(1.8,1.4,4.7,.7),0x86a05c),paint(bl(1.7,-1.2,4.9,-.9),0xa6ba7c)]);
  const fg=new T3.IcosahedronGeometry(2.9,0);{const p=fg.attributes.position,N=fg.attributes.normal;for(let i=0;i<p.count;i++){const l=2.9;N.setXYZ(i,p.getX(i)/l,p.getY(i)/l,p.getZ(i)/l)}}fg.scale(1,1.15,1);fg.translate(0,5,0);const far=X.mergeGeos([paint(fg,0x93a96a)]);
  const mt=new T3.MeshLambertMaterial({vertexColors:true}),M=new T3.Matrix4(),Q=new T3.Quaternion(),U=new T3.Vector3(0,1,0),P=new T3.Vector3(),Sv=new T3.Vector3(),Cc=new T3.Color();
  for(const L of by.values()){let cx=0,cy=0;L.forEach(p=>{cx+=p[0]/L.length;cy+=p[1]/L.length});
    const mk=(g0,sh)=>{const g=g0.clone();g.boundingSphere=new T3.Sphere(new T3.Vector3(0,10,0),TS*.8);const m=new T3.InstancedMesh(g,mt,L.length);m.position.set(cx,0,-cy);m.frustumCulled=true;m.castShadow=sh;m.receiveShadow=sh;X.scene.add(m);return m},a=mk(geo,true),b=mk(far,false);
    L.forEach(([x,y],i)=>{const s=.85+rnd()*.75;Q.setFromAxisAngle(U,rnd()*6.28);P.set(x-cx,X.terrainH(x,y)-.2,-(y-cy));Sv.set(s,s*(.9+rnd()*.35),s);M.compose(P,Q,Sv);Cc.setHSL(.21+rnd()*.08,.34+rnd()*.16,.40+rnd()*.17);for(const m of[a,b]){m.setMatrixAt(i,M);m.setColorAt(i,Cc)}});
    lods.push({a,b,x:cx,z:-cy})}
}

/* ---------- broar ---------- */
function bridges(C){
  const d=X.d,rail=lam(X.id==='stockholm'?0x3f6f8c:X.id==='oslo'?0x6d7478:0x2f4f45),stone=lam(0x9d978a);
  for(const[a,b]of C.br){const v=[],r=[],step=5;
    for(const side of[-1,1]){let p=null;
      for(let s=Math.max(0,a*10-30);s<=Math.min(d.total,b*10+30);s+=step){const f=X.routeFrame(d,s),o=5.3*side,q=[f.x-f.ty*o,f.h-.1,-(f.y+f.tx*o)];
        if(p){v.push(...p,q[0],q[1],q[2],q[0],q[1]-1.5,q[2],...p,q[0],q[1]-1.5,q[2],p[0],p[1]-1.5,p[2]);
          for(const[h0,h1]of[[.95,1.08],[.5,.56]])r.push(p[0],p[1]+h0,p[2],q[0],q[1]+h0,q[2],q[0],q[1]+h1,q[2],p[0],p[1]+h0,p[2],q[0],q[1]+h1,q[2],p[0],p[1]+h1,p[2])}
        for(let k=0;k<3;k++){const e=X.routeFrame(d,Math.min(d.total,s+k*step/3)),x=e.x-e.ty*o,y=e.y+e.tx*o,w=.05;r.push(x-e.tx*w,e.h-.1,-(y-e.ty*w),x+e.tx*w,e.h-.1,-(y+e.ty*w),x+e.tx*w,e.h+.98,-(y+e.ty*w),x-e.tx*w,e.h-.1,-(y-e.ty*w),x+e.tx*w,e.h+.98,-(y+e.ty*w),x-e.tx*w,e.h+.98,-(y-e.ty*w))}
        p=q}}
    for(const[arr,m]of[[v,stone],[r,rail]]){const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(arr,3));g.computeVertexNormals();const mm=m.clone();mm.side=T3.DoubleSide;const me=new T3.Mesh(g,mm);me.castShadow=true;X.scene.add(me)}
    const len=(b-a)*10;if(len>50)for(let s=a*10+18;s<b*10-10;s+=24){const f=X.routeFrame(d,s),p=new T3.Mesh(new T3.BoxGeometry(9.4,f.h+1,2.2),stone);p.position.set(f.x,(f.h-1.6)/2,-f.y);p.rotation.y=Math.atan2(f.tx,-f.ty);X.scene.add(p)}}
}

/* ---------- landmärken ---------- */
const xy=(la,lo)=>[(lo-X.d.lon0)*111320*Math.cos(X.d.lat0*Math.PI/180),(la-X.d.lat0)*111320];
// slår ihop en grupps enfärgade delar till ett enda nät, så att landmärkena blir billiga att rita. Rörliga delar har userData.live
const VM=()=>TX.vm||(TX.vm=new T3.MeshLambertMaterial({vertexColors:true,side:T3.DoubleSide}));
function bake(root){
  root.updateMatrixWorld(true);const inv=root.matrixWorld.clone().invert(),gs=[],rm=[];
  const walk=o=>{for(const c of[...o.children]){if(c.userData.live){bake(c);continue}walk(c);const m=c.material;if(!c.isMesh||m.map||m.transparent||m.vertexColors)continue;
      const g=c.geometry.clone().applyMatrix4(inv.clone().multiply(c.matrixWorld)),n=g.attributes.position.count,a=new Float32Array(n*3),e=m.emissive||{r:0,g:0,b:0};for(let i=0;i<n;i++){a[i*3]=m.color.r+e.r;a[i*3+1]=m.color.g+e.g;a[i*3+2]=m.color.b+e.b}g.setAttribute('color',new T3.BufferAttribute(a,3));gs.push(g);rm.push(c)}};
  walk(root);if(!gs.length)return root;rm.forEach(c=>c.removeFromParent());const me=new T3.Mesh(X.mergeGeos(gs),VM());me.castShadow=true;root.add(me);return root}
function put(g,la,lo,rot=0,y){bake(g);const[x,z]=xy(la,lo);g.position.set(x,y==null?X.terrainH(x,z):y,-z);g.rotation.y=rot;g.traverse(o=>{if(o.isMesh)o.castShadow=true});X.scene.add(g);return g}
const add=(g,geo,mat,x=0,y=0,z=0)=>{const m=new T3.Mesh(geo,mat);m.position.set(x,y,z);g.add(m);return m};
const box=(w,h,d)=>new T3.BoxGeometry(w,h,d),cyl=(a,b,h,s=10)=>new T3.CylinderGeometry(a,b,h,s),ball=(r,s=14)=>new T3.SphereGeometry(r,s,Math.max(6,s>>1));
const beam=(g,mat,a,b,r=.12)=>{const A=new T3.Vector3(...a),B=new T3.Vector3(...b),m=add(g,cyl(r,r,A.distanceTo(B),5),mat);m.position.copy(A).add(B).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new T3.Vector3(0,1,0),B.clone().sub(A).normalize());return m};
const GOLD=()=>new T3.MeshLambertMaterial({color:0xe6b53c,emissive:0x2a1a00});
const spin=[],lods=[];
function hullGeo(L,B,H){ // båtskrov: spetsig för, rak akter, längs x
  const S=new T3.Shape();S.moveTo(-L/2,-B*.4);S.lineTo(L*.2,-B/2);S.quadraticCurveTo(L*.4,-B*.4,L/2,0);S.quadraticCurveTo(L*.4,B*.4,L*.2,B/2);S.lineTo(-L/2,B*.4);S.closePath();
  const g=new T3.ExtrudeGeometry(S,{depth:H,bevelEnabled:false,curveSegments:5});g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)<.1){p.setX(i,p.getX(i)*.88);p.setZ(i,p.getZ(i)*.7)}g.computeVertexNormals();return g}
function sailboat(L,hull,masts,o={}){const g=new T3.Group(),B=L*.24,H=L*.09+.6,m=lam(o.mast||0x7a5534);add(g,hullGeo(L,B,H),lam(hull),0,-.4);add(g,hullGeo(L*.97,B*.9,.12),lam(0xb08a5a),0,H-.4);
  add(g,hullGeo(L*1.005,B*1.03,.25),lam(o.stripe||0xf2eee2),0,H-.75);if(!o.tall)add(g,box(L*.25,1.2,B*.5),lam(0xe8e0cf),-L*.16,H+.2);
  for(let k=0;k<masts;k++){const x=L*(.26-.5*k/Math.max(1,masts-1||1)),h=(o.h||L*.8)*(k===1&&masts===3?1.08:1);beam(g,m,[x,H-.4,0],[x,h,0],Math.max(.09,L*.006));
    if(o.tall)for(const f of[.38,.55,.7,.84])beam(g,m,[x,h*f,-L*.13*(1.25-f)],[x,h*f,L*.13*(1.25-f)],.11);
    else{beam(g,m,[x,2.6+H,0],[x-L*.26,2.5+H,0],.08);beam(g,lam(0xc9b89a),[x-.4,2.75+H,0],[x-L*.24,2.65+H,0],.2)}
    for(const s of[-1,1])beam(g,lam(0x2b2b2b),[x-.6,H-.3,s*B*.42],[x,h*.92,0],.025)}
  const h0=(o.h||L*.8);beam(g,lam(0x2b2b2b),[L*.5,H,0],[L*.26,h0*.92,0],.03);beam(g,m,[L*.44,H-.3,0],[L*.62,H+L*.05,0],.1);return g}
function ferry(L,stack=0xe9b833){const g=new T3.Group(),w=lam(0xf6f5f0),win=lam(0x2f3f49);add(g,hullGeo(L,L*.22,2.6),w,0,-.5);add(g,hullGeo(L*1.003,L*.222,.4),lam(0x1d3557),0,.1);
  add(g,box(L*.7,2.3,L*.17),w,-L*.06,3.2);add(g,box(L*.68,.9,L*.172),win,-L*.06,3.4);add(g,box(L*.5,2.1,L*.15),w,-L*.04,5.4);add(g,box(L*.48,.8,L*.152),win,-L*.04,5.6);add(g,box(L*.1,1.9,L*.12),w,L*.14,7.4);
  add(g,cyl(.9,1.1,3.6,12),lam(stack),-L*.08,8.1);add(g,cyl(.92,.95,.8,12),lam(0x222222),-L*.08,9.7);beam(g,lam(0x8a6a44),[L*.2,6.4,0],[L*.2,12,0],.1);return g}
// spårvagn på gatan
function tram(col,col2=0xf2efe6,L=22){const g=new T3.Group(),b=lam(col),w=lam(col2),k=lam(0x26313a);for(const s of[-1,1]){const x=s*L*.255;add(g,box(L*.49,1.5,2.4),b,x,1.35);add(g,box(L*.49,1.1,2.36),k,x,2.6);add(g,box(L*.49,.55,2.4),w,x,3.4);for(let i=-2;i<=2;i++)add(g,box(.16,1.1,2.42),b,x+i*L*.095,2.6);add(g,box(L*.3,.35,1.6),lam(0x8a8f92),x,3.85);for(const q of[-1,1])add(g,box(1.8,.6,2),lam(0x2b2b2b),x+q*L*.14,.45)}
  add(g,box(.6,2.6,2),lam(0x333333),0,2);beam(g,lam(0x333333),[L*.1,4,0],[L*.2,5.6,0],.05);beam(g,lam(0x333333),[L*.2,5.6,-.8],[L*.2,5.6,.8],.05);return g}
function along(g,b,off){bake(g);const f=X.routeFrame(X.d,b.s);g.position.set(f.x-f.ty*off*b.side,f.h+(X.gfx?.12:-.2),-(f.y+f.tx*off*b.side));g.rotation.y=Math.atan2(f.ty,f.tx);X.scene.add(g)}
function columns(g,L,n,h,col,z=2.6,y0=1){const c=lam(col);add(g,box(L+2,y0,z+2.4),lam(0xb7afa0),0,y0/2,z/2);for(let k=0;k<n;k++)add(g,cyl(.5,.6,h,12),c,(k/(n-1)-.5)*L,y0+h/2,z);add(g,box(L+1.6,1.3,z+1.6),c,0,y0+h+.65,z/2)}
function gable(g,L,y,h,col,z=.6){const s=new T3.Shape();s.moveTo(-L/2,0);s.lineTo(L/2,0);s.lineTo(0,h);s.closePath();return add(g,new T3.ExtrudeGeometry(s,{depth:1.2,bevelEnabled:false}),lam(col),0,y,z)}
function clock(g,r,x,y,z){const c=add(g,cyl(r,r,.16,24),lam(0xf4f1e6),x,y,z);c.rotation.x=Math.PI/2;const d=lam(0x1d1d1d);beam(g,d,[x,y,z+.14],[x,y+r*.72,z+.14],r*.05);beam(g,d,[x,y,z+.14],[x+r*.5,y+r*.2,z+.14],r*.07)}
function flag(kind,h=9){const g=new T3.Group();beam(g,lam(0xf2f2f2),[0,0,0],[0,h,0],.06);const t=X.canvasTex(64,40,(c,W,H)=>{if(kind==='au'){c.fillStyle='#012169';c.fillRect(0,0,W,H);c.lineWidth=5;c.strokeStyle='#fff';for(const[a,b,d,e]of[[0,0,32,20],[32,0,0,20],[16,0,16,20],[0,10,32,10]]){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}c.lineWidth=2.4;c.strokeStyle='#c8102e';for(const[a,b,d,e]of[[16,0,16,20],[0,10,32,10]]){c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.stroke()}c.fillStyle='#fff';for(const[x,y,r]of[[16,30,4.5],[48,8,2.6],[48,33,2.6],[41,19,2.6],[55,17,2.6],[51,23,1.6]]){c.beginPath();c.arc(x,y,r,0,7);c.fill()}return}const se=kind==='se',no=kind==='no';c.fillStyle=se?'#1a5ca8':no?'#ba0c2f':'#c8102e';c.fillRect(0,0,W,H);c.fillStyle=se?'#fecc02':'#fff';const e=no?3:0;c.fillRect(20-e,0,8+2*e,H);c.fillRect(0,16-e,W,8+2*e);if(no){c.fillStyle='#00205b';c.fillRect(20,0,8,H);c.fillRect(0,16,W,8)}});
  const pg=new T3.PlaneGeometry(2.6,1.6,8,1);pg.translate(1.35,0,0);const p=pg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*2.3)*.18);pg.computeVertexNormals();add(g,pg,new T3.MeshLambertMaterial({map:t,side:T3.DoubleSide}),0,h-.9);return g}
function sign(text,w,h,bg,fg){return new T3.Mesh(new T3.PlaneGeometry(w,h),new T3.MeshBasicMaterial({map:X.labelTex(text,bg,fg,512,Math.round(512*h/w),Math.round(400*h/w)),side:T3.DoubleSide}))}
function statue(h,mat){if(X.kbh)return X.kbh.figur(h,mat);const g=new T3.Group();add(g,cyl(.25*h,.32*h,.5*h,8),mat,0,.25*h);add(g,cyl(.13*h,.2*h,.34*h,8),mat,0,.62*h);add(g,ball(.1*h,8),mat,0,.88*h);return g}
function coaster(pts,col,la,lo,rot){const g=new T3.Group(),c=new T3.CatmullRomCurve3(pts.map(p=>new T3.Vector3(...p)),true);for(const o of[-.7,.7]){const t=new T3.Mesh(new T3.TubeGeometry(c,pts.length*12,.2,5,true),lam(col));t.position.x=o;g.add(t)}
  const n=pts.length*3,sm=lam(0xf0f0ea);for(let i=0;i<n;i++){const p=c.getPoint(i/n);if(p.y>1.5)beam(g,sm,[p.x,0,p.z],[p.x,p.y,p.z],.16)}return put(g,la,lo,rot)}
function dropTower(h,la,lo){const g=new T3.Group(),w=lam(0xf4f2ea),r=lam(0xc8262c);add(g,box(2.6,h,2.6),w,0,h/2);for(let y=6;y<h;y+=12)add(g,box(2.7,5,2.7),r,0,y);const s=add(g,new T3.TorusGeometry(3.4,.7,8,18),lam(0x2456a6),0,h*.7);s.userData.live=true;s.rotation.x=Math.PI/2;spin.push(t=>{const k=t%16;s.position.y=k<9?6+(h-12)*k/9:k<11?h-6:Math.max(6,h-6-(k-11)**2*22)});add(g,cyl(.3,2.2,7,8),lam(0xe6b53c),0,h+3.5);return put(g,la,lo)}
function starFlyer(h,la,lo,col){const g=new T3.Group();add(g,cyl(1,1.6,h,10),lam(col),0,h/2);const top=new T3.Group();top.userData.live=true;top.position.y=h*.8;add(top,new T3.ConeGeometry(7,4,16),lam(0xe6b53c),0,2);add(top,cyl(7,7,.7,16),lam(0xb3202a),0,0);
  for(let k=0;k<12;k++){const a=k/12*6.283;beam(top,lam(0x333333),[Math.cos(a)*6.6,0,Math.sin(a)*6.6],[Math.cos(a)*11,-8,Math.sin(a)*11],.05);add(top,box(1,1,1),lam([0xd8432f,0x3f7fb0,0xe9b73c][k%3]),Math.cos(a)*11,-8.4,Math.sin(a)*11)}
  g.add(top);spin.push(t=>{top.rotation.y=t*.9});add(g,ball(1.6),GOLD(),0,h+1);return put(g,la,lo)}
function ferris(r,la,lo,rot){const g=new T3.Group(),w=new T3.Group(),m=lam(0xf0f0ea);w.userData.live=true;w.position.y=r+3;add(w,new T3.TorusGeometry(r,.25,6,36),m);add(w,new T3.TorusGeometry(r*.94,.15,6,36),m);
  for(let k=0;k<14;k++){const a=k/14*6.283;beam(w,m,[0,0,0],[Math.cos(a)*r,Math.sin(a)*r,0],.09);add(w,ball(1.1,8),lam([0xd8432f,0xe9b73c,0x3f7fb0,0x5e9c84][k%4]),Math.cos(a)*r,Math.sin(a)*r,0)}
  g.add(w);for(const s of[-1,1]){beam(g,m,[-r*.4,0,s*2],[0,r+3,s*.8],.3);beam(g,m,[r*.4,0,s*2],[0,r+3,s*.8],.3)}spin.push(t=>{w.rotation.z=t*.12});return put(g,la,lo,rot)}

const LAND={
sydney(){
  const hm=X.hmin,gold=GOLD(),cu=lam(0x74b39c),white=lam(0xf4f1e8),sand=lam(0xd6b27a),steel=lam(0x6f767b),gran=lam(0xb9ada0),D=X.d,F=s=>X.routeFrame(D,s),FR=X.C.fr||{};
  // axel mellan två punkter: x tvärs åt höger, z bakåt, så att -z pekar från första punkten mot den andra
  const face=(g,la,lo,la2,lo2,y)=>{const a=xy(la,lo),b=xy(la2,lo2);g.position.set(a[0],y==null?X.terrainH(...a):y,-a[1]);g.rotation.y=Math.atan2(-(b[0]-a[0]),b[1]-a[1]);bake(g);X.scene.add(g);return Math.hypot(b[0]-a[0],b[1]-a[1])};
  const mesh=(g,p,mat)=>{const q=new T3.BufferGeometry();q.setAttribute('position',new T3.Float32BufferAttribute(p,3));q.computeVertexNormals();return add(g,q,mat)};
  /* Harbour Bridge: bågen, pylonerna och den breda brobanan. Vägen går på var sin sida om fackverken */
  {const g=new T3.Group(),SP=[-33.85454,151.20926],NP=[-33.85003,151.21209],A=xy(...SP),B=xy(...NP),L=Math.hypot(B[0]-A[0],B[1]-A[1]),H=L/2,Lk=L-26,n=28,W=14.6;
    const lo=t=>9+107*(1-t*t),up=t=>134-20*t*t-32*t**6,P=(k,f,w)=>{const t=2*k/n-1;return[w,f(t),-(H+t*Lk/2)]};
    for(const w of[-W,W])for(let k=0;k<n;k++){beam(g,steel,P(k,lo,w),P(k+1,lo,w),1.15);beam(g,steel,P(k,up,w),P(k+1,up,w),1.0);
      beam(g,steel,k<n/2?P(k,up,w):P(k,lo,w),k<n/2?P(k+1,lo,w):P(k+1,up,w),.55)}
    for(let k=0;k<=n;k++){for(const w of[-W,W]){beam(g,steel,P(k,lo,w),P(k,up,w),.6);const q=P(k,lo,w),t=2*k/n-1,dy=53-4*t*t-1.5;beam(g,steel,q,[w,dy,q[2]],q[1]>dy?.28:.7)}
      beam(g,steel,P(k,up,-W),P(k,up,W),.5);if(lo(2*k/n-1)>62)beam(g,steel,P(k,lo,-W),P(k,lo,W),.5);if(k<n)beam(g,steel,P(k,up,k%2?W:-W),P(k+1,up,k%2?-W:W),.32)}
    // pyloner i granit med valv där banan går igenom
    const yd=49;for(const z of[0,-L]){add(g,box(66,yd-3,22),gran,0,(yd-3)/2,z);for(const s of[-1,1]){const x=s*22.2;for(const q of[-1,1])add(g,box(3.6,14,19),gran,x+q*7.7,yd+4,z);
        const t=add(g,new T3.CylinderGeometry(11.6,13.4,24,4),gran,x,yd+23,z);t.rotation.y=Math.PI/4;add(g,box(20.4,1.6,20.4),gran,x,yd+11.6,z);add(g,box(17.8,1.6,17.8),lam(0xa89c8f),x,yd+35.4,z);add(g,box(14,5,14),gran,x,yd+38,z);
        for(const q of[-1,1])for(const o of[-4,0,4])add(g,box(1.6,8,.4),lam(0x4a4540),x+o,yd+25,z+q*9.1)}}
    // australiska flaggor på krönet
    for(const w of[-W,W]){const f=flag('au',11);f.scale.setScalar(1.7);f.position.set(w,134,-H);g.add(f)}
    face(g,...SP,...NP,-hm)}
  // brobana: mellan gång- och cykelsidan ligger körfält och spår, utanför pylonerna går varje sida på egen viadukt
  {const[a,b,c,d]=X.C.dk,side=[],top=[],lane=[],oth=[];for(let k=c;k<=d;k++)oth.push(F(k*10));
    const V=(x,y,h)=>[x,h,-y],Q=(arr,p,q,r,s)=>arr.push(...p,...q,...r,...p,...r,...s),deck=(E,F2,w0,w1)=>{ // w0..w1 = sidled från mitten
      const pt=(f,w,h)=>V(f.x-f.ty*w,f.y+f.tx*w,f.h+h);Q(top,pt(E,w0,-.32),pt(E,w1,-.32),pt(F2,w1,-.32),pt(F2,w0,-.32));for(const w of[w0,w1])Q(side,pt(E,w,-.05),pt(F2,w,-.05),pt(F2,w,-3.2),pt(E,w,-3.2));Q(side,pt(E,w0,-3.2),pt(E,w1,-3.2),pt(F2,w1,-3.2),pt(F2,w0,-3.2))};
    const piers=f=>{const y=X.terrainH(f.x,f.y);if(f.h-y<6||y+hm<1.4)return;const m=new T3.Mesh(box(9.6,f.h-y-2,2.4),gran);m.position.set(f.x,(f.h+y-2)/2,-f.y);m.rotation.y=Math.atan2(f.tx,-f.ty);m.castShadow=true;X.scene.add(m)};
    for(const[i,j]of[[a,b],[c,d]])for(let k=i;k<j;k++){const f=F(k*10),y=X.terrainH(f.x,f.y);if(f.h-y<1.2)continue;deck(f,F(k*10+10),-5.7,5.7);if(k%4===0&&nearXY(f.x,f.y).d<1)piers(f)}
    // mittdelen
    let p=null;for(let k=a;k<=b;k++){const f=F(k*10);let m=null,bd=1e9;for(const o of oth){const q=Math.hypot(o.x-f.x,o.y-f.y);if(q<bd){bd=q;m=o}}
      const y=X.terrainH(f.x,f.y);if(bd>75||f.h-y<3||m.h-X.terrainH(m.x,m.y)<2){p=null;continue}
      const ux=(m.x-f.x)/bd,uy=(m.y-f.y)/bd,at=(t,h)=>{const s=5+(bd-10)*t;return V(f.x+ux*s,f.y+uy*s,f.h+(m.h-f.h)*s/bd+h)},cur=at;
      if(p){Q(lane,p(0,-.34),p(1,-.34),cur(1,-.34),cur(0,-.34));Q(side,p(0,-3),p(1,-3),cur(1,-3),cur(0,-3));for(const t of[.2,.33,.46,.59,.72])if(k%2)Q(top,p(t,-.28),p(t+.006,-.28),cur(t+.006,-.28),cur(t,-.28))}
      p=cur}
    const root=new T3.Group();const ds={side:T3.DoubleSide};mesh(root,side,lam(0x868a88,ds));mesh(root,top,lam(0xb9b5ac,ds));mesh(root,lane,lam(0x4a4c50,ds));
    for(const[i,j]of[[a,b],[c,d]]){const r=[];for(let k=i;k<j;k++){const f=F(k*10),e=F(k*10+10);if(f.h-X.terrainH(f.x,f.y)<1.5)continue;for(const w of[-5.5,5.5]){const pt=(f,h)=>V(f.x-f.ty*w,f.y+f.tx*w,f.h+h);for(const[h0,h1]of[[1.25,1.35],[.65,.7]])Q(r,pt(f,h0),pt(e,h0),pt(e,h1),pt(f,h1));for(let q=0;q<4;q++){const m=F(k*10+q*2.5),x=m.x-m.ty*w,y=m.y+m.tx*w;r.push(...V(x-m.tx*.05,y-m.ty*.05,m.h-.2),...V(x+m.tx*.05,y+m.ty*.05,m.h-.2),...V(x,y,m.h+1.35))}}}mesh(root,r,lam(0x59646a,ds))}
    bake(root);X.scene.add(root)}
  /* Operahuset: vita segel på en podie av rosa granit */
  {const tile=lam(0xfbf8ee,{side:T3.DoubleSide}),glass=lam(0x6e5b45,{side:T3.DoubleSide}),pod=lam(0xcfae9a),PH=11,poly=FR.opera||[];
    const S=new T3.Shape();for(let i=0;i<poly.length;i+=2)i?S.lineTo(poly[i],poly[i+1]):S.moveTo(poly[i],poly[i+1]);const pg=new T3.ExtrudeGeometry(S,{depth:PH+2,bevelEnabled:false});pg.rotateX(-Math.PI/2);const pr=new T3.Group();add(pr,pg,pod,0,1-hm);bake(pr);X.scene.add(pr);
    const g=new T3.Group();
    // ett segelpar: två sfäriska trianglar som möts i en nock. dir=1 öppnar mot norr (-z), zs = fästets läge, zb = bakre foten, zt = spetsen
    const shell=(cx,zs,zb,zt,Ht,Wd,dir=1)=>{const T=[Ht,zt],Bk=[1,zb],dx=T[1]-Bk[1],dy=T[0]-Bk[0],c=Math.hypot(dx,dy),ro=c*.86,m=[(T[0]+Bk[0])/2,(T[1]+Bk[1])/2],hh=Math.sqrt(ro*ro-c*c/4),sg=Math.sign(dx);
      const C=[m[0]-hh*Math.abs(dx)/c,m[1]+hh*dy/c*sg],q=(0-C[0])**2+(zs-C[1])**2,w=Wd/2,dd=Math.max(0,(ro*ro-q-w*w)/Wd),R2=Math.sqrt(ro*ro+dd*dd),a0=Math.atan2(Bk[0]-C[0],Bk[1]-C[1]),a1=Math.atan2(T[0]-C[0],T[1]-C[1]);let da=a1-a0;while(da>Math.PI)da-=2*Math.PI;while(da<-Math.PI)da+=2*Math.PI;
      const N=12,M=9,out=[],rim=[];for(const s of[-1,1]){const G=[];for(let i=0;i<=N;i++){const a=a0+da*i/N,r=[0,C[0]+Math.sin(a)*ro,C[1]+Math.cos(a)*ro],row=[];for(let j=0;j<=M;j++){const t=j/M;let x=w*(1-t),y=r[1]*t,z=zs*(1-t)+r[2]*t;x+=dd;y-=C[0];z-=C[1];const l=R2/Math.hypot(x,y,z),e=t*(1-t)*4;const k=1+(l-1)*Math.min(1,e*3);row.push([cx+s*(x*k-dd),y*k+C[0],z*k+C[1]])}G.push(row)}
        for(let i=0;i<N;i++)for(let j=0;j<M;j++){const p=G[i][j],q=G[i+1][j],u=G[i+1][j+1],v=G[i][j+1];s>0?out.push(...p,...q,...u,...p,...u,...v):out.push(...p,...u,...q,...p,...v,...u)}
        rim.push(G[N])}
      mesh(g,out,tile);const gl=[],bk=-Math.sign(zt-zs||1)*2.2;for(let j=0;j<M;j++){const a=rim[0][j],b=rim[1][j],c2=rim[1][j+1],d2=rim[0][j+1],f=p=>[cx+(p[0]-cx)*.94,p[1]*.95,p[2]+bk-(p[1]/Ht)*4*Math.sign(zt-zs||1)];gl.push(...f(a),...f(b),...f(c2),...f(a),...f(c2),...f(d2))}mesh(g,gl,glass);
      for(let k=-2;k<=2;k++)beam(g,lam(0x3d342a),[cx+k*Wd*.13,.5,zs+bk+Math.sign(zt-zs)*.6],[cx+k*Wd*.05,Ht*.62,zs+(zt-zs)*.55+bk],.22)};
    const hall=(cx,z0,k)=>{shell(cx,z0-46*k,z0-14*k,z0-70*k,34*k,40*k);shell(cx,z0-14*k,z0+26*k,z0-38*k,55*k,50*k);shell(cx,z0+18*k,z0+46*k,z0+2*k,37*k,44*k);shell(cx,z0+46*k,z0+20*k,z0+66*k,30*k,38*k)};
    hall(-25,2,1);hall(27,8,.84);shell(-36,86,98,78,14,17);shell(-36,96,84,106,11,15);
    // den stora trappan mot söder
    for(let k=0;k<11;k++)add(g,box(86,1,2.2),lam(k%2?0xc4a28e:0xd4b5a2),4,-12.6+k*1.1,98-k*1.1);
    // axeln: parallell med husets långsida
    face(g,-33.85711,151.21512,-33.85636,151.21533,PH+3-hm)}
  /* Luna Park: det skrattande ansiktet mellan två torn, pariserhjulet och bergochdalbanan */
  {const g=new T3.Group(),skin=lam(0xf2c79a),red=lam(0xd0262c),blue=lam(0x2a72b8),yel=lam(0xf0c22e),w=lam(0xffffff),blk=lam(0x1d1d1d);
    const f=add(g,ball(8,26),skin,0,12.5,0);f.scale.set(1.05,1.15,.45);for(let k=-6;k<=6;k++){const a=k/6*1.35,r=add(g,new T3.ConeGeometry(1.5,6.5,8),yel,Math.sin(a)*9.4,14.5+Math.cos(a)*9.4,-.8);r.rotation.z=-a}
    for(const s of[-1,1]){const e=add(g,ball(1.75,14),w,s*3.1,15,3);e.scale.set(1,1.25,.5);add(g,ball(.95,12),blue,s*3.0,14.9,3.7).scale.z=.4;add(g,ball(.45,8),blk,s*2.9,14.9,4.05).scale.z=.4;const b=add(g,new T3.TorusGeometry(2.1,.3,6,14,2.4),blk,s*3.2,15.6,3);b.rotation.z=.37;const c=add(g,ball(1.5,12),red,s*5.4,11,2.4);c.scale.z=.4}
    add(g,ball(1.3,12),lam(0xe8a878),0,12.4,4);const lip=add(g,new T3.TorusGeometry(5,.9,8,24,Math.PI),red,0,9.6,2.6);lip.rotation.z=Math.PI;const lp=add(g,box(11.6,1.4,1.4),red,0,9.7,2.6);add(g,box(9.6,1.6,.8),w,0,8.6,2.8);add(g,box(8.4,7.4,1.2),lam(0x3a1414),0,4.2,2.4);
    for(const s of[-1,1]){const x=s*13.5;add(g,box(7,17,6),lam(0xf1e4bd),x,8.5);for(let k=0;k<4;k++)add(g,box(7.3,.7,6.3),k%2?red:blue,x,3+k*4.4);add(g,box(5.4,6,4.8),lam(0xf1e4bd),x,20);add(g,box(3.8,5,3.6),blue,x,25.2);add(g,new T3.ConeGeometry(2.3,8,8),yel,x,31.6);for(let k=0;k<3;k++)add(g,box(1.2,13,.3),k%2?yel:red,x+(k-1)*1.9,9,3.1)}
    const s=sign('LUNA PARK',15,2.6,'#c4202a','#ffe14d');s.position.set(0,23.6,2.2);g.add(s);g.scale.setScalar(1.15);face(g,-33.84845,151.21022,-33.84800,151.20985)}
  ferris(17,-33.84705,151.20985,.5);coaster([[-32,6,-10],[-18,16,-14],[0,20,-11],[14,8,-13],[30,15,-4],[24,7,10],[4,17,12],[-16,6,9],[-34,13,3]],0xd8432f,-33.84790,151.21000,1.1);
  {const g=new T3.Group();for(let k=0;k<7;k++){const a=k/7*6.283;add(g,box(1.4,1.6,1.4),lam([0xd8432f,0x2a72b8,0xf0c22e][k%3]),Math.cos(a)*5,1.4,Math.sin(a)*5)}add(g,cyl(6.4,6.4,.5,18),white,0,.3);add(g,cyl(1,1,5,10),gold,0,2.8);const r=add(g,new T3.ConeGeometry(7.4,3,18),lam(0xc4202a),0,6.6);put(g,-33.84655,151.20970)}
  // Sydney Tower: smalt skaft med guldkorg
  {const g=new T3.Group(),st=lam(0xcfcac0);add(g,cyl(3.4,3.4,225,14),st,0,112);for(let k=0;k<12;k++){const a=k/12*6.283,b=a+1.4;beam(g,lam(0xe4e0d6),[Math.cos(a)*11,60,Math.sin(a)*11],[Math.cos(b)*4.5,226,Math.sin(b)*4.5],.22)}
    add(g,cyl(15,9,12,24),gold,0,232);add(g,cyl(15.4,15.4,3.4,24),lam(0x2e3a40),0,239.6);add(g,cyl(14,15,9,24),gold,0,246);add(g,cyl(9,13,6,24),lam(0xd8d2c4),0,253);add(g,cyl(3,5,16,12),st,0,263);beam(g,white,[0,270,0],[0,305,0],.8);put(g,-33.87050,151.20895)}
  // Queen Victoria Building: kopparkupoler på rad, den största mitt på
  {const g=new T3.Group();const dome=(x,z,r,y)=>{add(g,cyl(r*1.02,r*1.08,r*.7,16),sand,x,y+r*.3,z);const d=add(g,ball(r,20),cu,x,y+r*.6,z);d.scale.y=1.12;add(g,cyl(r*.2,r*.24,r*.45,10),sand,x,y+r*1.85,z);add(g,ball(r*.24,10),cu,x,y+r*2.15,z);beam(g,gold,[x,y+r*2.2,z],[x,y+r*2.7,z],.12)};
    dome(0,0,9.6,25);for(const z of[-88,-44,44,88])for(const x of[-11.5,11.5])dome(x,z,3.1,24.5);for(const x of[-13,13])for(const z of[-10,10])dome(x,z,2.4,25);face(g,-33.87176,151.20669,-33.87092,151.20665)}
  // drottning Victoria utanför QVB
  {const g=new T3.Group();add(g,box(4.2,3.6,4.2),gran,0,1.8);const s=statue(4.4,lam(0x4f5f55));s.position.y=3.6;g.add(s);toRoad(g,near(-33.87290,151.20668),9)}
  // Town Hall med klocktornet
  {const g=new T3.Group();add(g,box(9,30,9),sand,0,15);for(let r=0;r<4;r++){const a=r*Math.PI/2,h=new T3.Group();h.rotation.y=a;clock(h,2.5,0,33.5,4.2);g.add(h)}add(g,box(8,8,8),sand,0,34);for(const x of[-3.4,3.4])for(const z of[-3.4,3.4])add(g,cyl(.5,.5,7,8),sand,x,41.5,z);add(g,cyl(2.6,3.4,7,12),sand,0,41.5);const d=add(g,ball(3.9,16),lam(0x8d8f88),0,45.6);d.scale.y=1.15;add(g,cyl(.9,1.1,3,8),sand,0,51);beam(g,gold,[0,52,0],[0,57,0],.15);const f=flag('au',8);f.position.set(0,50,0);g.add(f);put(g,-33.87320,151.20655)}
  // General Post Office: klocktornet vid Martin Place
  {const g=new T3.Group();add(g,box(9,50,9),sand,0,25);for(const y of[22,34,46])add(g,box(10.4,1,10.4),sand,0,y);for(let r=0;r<4;r++){const h=new T3.Group();h.rotation.y=r*Math.PI/2;clock(h,2.6,0,41,4.7);g.add(h)}add(g,box(7,9,7),sand,0,54.5);add(g,new T3.ConeGeometry(5.6,11,4),cu,0,64.5).rotation.y=Math.PI/4;const f=flag('au',8);f.position.y=69;g.add(f);put(g,-33.86764,151.20769)}
  // S:t Mary: två höga spiror mot söder och ett korstorn
  {const g=new T3.Group(),st=lam(0xd2a864),sp=lam(0xa9a08c);for(const x of[-13,13]){add(g,box(10,46,10),st,x,23,46);for(const y of[16,30,44])add(g,box(10.8,.8,10.8),st,x,y,46);add(g,new T3.ConeGeometry(5.6,30,8),sp,x,61,46);for(const a of[-4.4,4.4])for(const b of[-4.4,4.4])add(g,new T3.ConeGeometry(.9,7,6),st,x+a,49,46+b);beam(g,gold,[x,75,46],[x,79,46],.15)}add(g,box(15,46,15),st,0,23,-8);for(const a of[-6.6,6.6])for(const b of[-6.6,6.6])add(g,new T3.ConeGeometry(1.3,9,6),st,a,50,-8+b);const r=add(g,cyl(5,5,.4,24),lam(0x35506a),0,26,51.4);r.rotation.x=Math.PI/2;for(let k=-4;k<=4;k++)for(const s of[-1,1])add(g,new T3.ConeGeometry(.9,8,6),st,s*17,24,k*9.5);face(g,-33.87119,151.21337,-33.87075,151.21346)}
  // Observatoriet med tidskulan
  {const g=new T3.Group();add(g,box(5,17,5),sand,0,8.5);add(g,box(5.8,.8,5.8),sand,0,17);beam(g,white,[0,17,0],[0,24,0],.15);add(g,ball(1.2,14),gold,0,20);for(const[x,r]of[[12,3.4],[-10,2.6]]){add(g,cyl(r,r,8,16),sand,x,4);add(g,ball(r,16),cu,x,8)}const f=flag('au',9);f.position.set(5,8,5);g.add(f);put(g,-33.85957,151.20457)}
  // Crown Sydney: vridet glastorn i Barangaroo
  {const g=new T3.Group(),n=26,p=[],m=lam(0x9db7c4,{side:T3.DoubleSide}),R=(k,a)=>{const t=k/n,r=(20-6*t*t)*(1+.16*Math.cos(3*a)),b=a+t*1.05;return[Math.cos(b)*r*1.25,28+243*t,Math.sin(b)*r]};for(let k=0;k<n;k++)for(let j=0;j<18;j++){const a=j/18*6.283,b=(j+1)/18*6.283,A=R(k,a),B2=R(k,b),C=R(k+1,b),E=R(k+1,a);p.push(...A,...E,...C,...A,...C,...B2)}mesh(g,p,m);for(let k=1;k<n;k++)for(let j=0;j<18;j++)beam(g,white,R(k,j/18*6.283),R(k,(j+1)/18*6.283),.45);put(g,-33.86215,151.20105,.3)}
  // Fort Denison
  {const g=new T3.Group();add(g,box(84,4,24),lam(0xc9a87a),0,1);add(g,cyl(8,9.2,13,20),lam(0xc09a68),30,8);add(g,cyl(8.4,8.4,1.4,20),lam(0xd6b27a),30,14.6);add(g,box(34,5,9),lam(0xd6b27a),-8,5.5);add(g,box(35,1.4,10),lam(0x9b4a34),-8,8.6);const f=flag('au',11);f.position.set(30,15,0);g.add(f);put(g,-33.85483,151.22565,.25,.2-hm)}
  // Anzac Bridge långt bort i väster
  {const g=new T3.Group(),c=lam(0xd9d3c6);add(g,box(640,2.4,30),c,0,29);for(const x of[-172,172]){for(const z of[-1,1]){beam(g,c,[x,0,z*15],[x,34,z*19],2.6);beam(g,c,[x,34,z*19],[x,118,z*3],2.4)}for(let k=1;k<13;k++)for(const q of[-1,1])for(const z of[-1,1])beam(g,white,[x,64+k*4,z*8],[x+q*k*13,30,z*14],.22)}put(g,-33.86905,151.18620,-.15,-hm)}
  // kryssningsfartyget vid Overseas Passenger Terminal
  {const g=new T3.Group(),wn=lam(0x31424e),B=34,L=270;add(g,hullGeo(L,B,13),lam(0xf6f6f3),0,-.5);add(g,hullGeo(L*1.002,B*1.01,1.4),lam(0x1d3d63),0,2);for(let k=0;k<6;k++){const l=L*(.8-k*.035);add(g,box(l,3.1,B-3-k),white,-8,14+k*3.1);add(g,box(l*.985,1.3,B-2.7-k),wn,-8,14.1+k*3.1)}add(g,box(22,4,B+2),wn,L*.3,32);add(g,box(L*.5,2.6,16),white,-20,33.8);const fu=add(g,box(18,13,11),lam(0xc8262c),-62,41);fu.rotation.z=.12;for(let k=0;k<9;k++)for(const s of[-1,1])add(g,box(9,2.6,2.6),lam(0xf08a24),-70+k*17,16,s*(B/2-.4));add(g,ball(4,14),white,20,38);const a=xy(-33.85720,151.21045),b=xy(-33.85940,151.21020);g.position.set((a[0]+b[0])/2+20,.2-hm,-(a[1]+b[1])/2);g.rotation.y=Math.atan2(a[1]-b[1],a[0]-b[0]);bake(g);X.scene.add(g)}
  // gröngula hamnfärjor vid Circular Quay och ute på vattnet
  const syf=L=>{const g=new T3.Group(),gr=lam(0x1f5a3c),cr=lam(0xf0e2b4),wn=lam(0x2f3f49);for(const s of[0,Math.PI]){const h=new T3.Group();add(h,hullGeo(L,L*.24,2.8),gr,0,-.4);h.rotation.y=s;g.add(h)}add(g,box(L*.86,2.5,L*.22),cr,0,3.6);add(g,box(L*.84,1.1,L*.222),wn,0,3.9);add(g,box(L*.7,2.4,L*.19),cr,0,6.1);add(g,box(L*.68,1.05,L*.192),wn,0,6.3);for(const s of[-1,1])add(g,box(L*.1,2.3,L*.14),cr,s*L*.24,8.4);add(g,cyl(1,1.2,4,12),gr,0,9);beam(g,white,[-L*.18,7,0],[-L*.18,14,0],.12);return g};
  for(const[a,b,r,L]of[[-33.86015,151.21240,1.65,34],[-33.86022,151.21175,1.62,38],[-33.86012,151.21105,1.6,40],[-33.86008,151.21035,1.55,34],[-33.85520,151.21250,.9,44],[-33.85180,151.21560,.3,40],[-33.85830,151.22000,-.4,34],[-33.84900,151.20780,1.2,30],[-33.85640,151.20080,.7,34]])boat(syf(L),a,b,r);
  for(let k=0;k<26;k++){const la=-33.8515-rnd()*.006,lo=151.2140+rnd()*.018,[x,y]=xy(la,lo);if(X.terrainH(x,y)+hm>.6)continue;const g=new T3.Group(),L=9+rnd()*6;add(g,hullGeo(L,L*.28,1.2),lam([0xf6f6f2,0x24476b,0xc8262c][k%3]),0,-.3);beam(g,white,[L*.1,.8,0],[L*.1,L*1.4,0],.09);const s=new T3.Shape();s.moveTo(0,1.6);s.lineTo(0,L*1.36);s.lineTo(-L*.5,1.8);s.closePath();const m=add(g,new T3.ShapeGeometry(s),lam(0xfbfaf4,{side:T3.DoubleSide}),L*.09);m.rotation.y=.25;const j=new T3.Shape();j.moveTo(0,1.3);j.lineTo(L*.38,1.2);j.lineTo(0,L*1.1);j.closePath();add(g,new T3.ShapeGeometry(j),lam([0xfbfaf4,0xf2c230,0xd8432f][k%3],{side:T3.DoubleSide}),L*.12).rotation.y=.2;g.rotation.z=.12;boat(g,la,lo,rnd()*6.28)}
  // marinens grå fartyg vid Garden Island
  for(const[a,b,L]of[[-33.8625,151.2262,130],[-33.8600,151.2275,110]]){const g=new T3.Group(),c=lam(0x8b969c);add(g,hullGeo(L,L*.13,7),c,0,-.5);add(g,box(L*.4,6,L*.1),c,-4,9);add(g,box(L*.14,7,L*.08),c,L*.1,14);beam(g,c,[L*.06,16,0],[L*.06,31,0],.9);add(g,cyl(.5,.7,7,8),c,L*.33,8).rotation.z=1.3;boat(g,a,b,1.35)}
  // palmer längs Farm Cove och Circular Quay
  const palm=(x,y,h)=>{const g=new T3.Group(),t=lam(0x8a7256),l=lam(0x5f8f3f,{side:T3.DoubleSide});add(g,cyl(.22,.34,h,X.gfx?10:7),t,0,h/2);const p=[];if(X.gfx)for(let k=0;k<20;k++){ // blad med småblad på båda sidor, de undre hänger mer
    const a=k*2.4,c=Math.cos(a),s=Math.sin(a),up=1.9-k*.12,q=(r,y,w)=>[c*r-s*w,h+y,s*r+c*w],Y=t=>up*t*1.5-(2.1+k*.04)*t*t,N=13;for(let i=0;i<N;i++){const u=(i+.6)/N,r=3.7*u,w=.85*Math.sin(Math.PI*Math.min(1,u*.86+.12))+.12;for(const e of[-1,1])p.push(...q(r-.10,Y(u),0),...q(r+.16,Y(u+.04),0),...q(r+.5,Y(u)-.28*w-.05,e*w))}}
  else for(let k=0;k<11;k++){const a=k/11*6.283,c=Math.cos(a),s=Math.sin(a),q=(r,yy,w)=>[c*r-s*w,h+yy,s*r+c*w];p.push(...q(0,0,-.15),...q(1.6,.7,-.45),...q(1.6,.7,.45),...q(1.6,.7,-.45),...q(3.4,-.9,0),...q(1.6,.7,.45))}mesh(g,p,l);bake(g);g.position.set(x,X.terrainH(x,y)-.1,-y);X.scene.add(g)};
  for(let s=D.total-1750;s<D.total-250;s+=32){const f=F(s),o=(s/32|0)%2?9:-9,x=f.x-f.ty*o,y=f.y+f.tx*o;if(X.terrainH(x,y)+hm>1.4&&nearXY(x,y).d>7)palm(x,y,8+rnd()*5)}
  for(let s=560;s<730;s+=22){const f=F(s),o=8.5,x=f.x-f.ty*o,y=f.y+f.tx*o;if(nearXY(x,y).d>7)palm(x,y,9+rnd()*3)}
  // jakarandor i lila
  for(const[a,b]of[[-33.85905,151.20905],[-33.85960,151.20885],[-33.85790,151.20890],[-33.86950,151.21400],[-33.86900,151.21560],[-33.86800,151.21790],[-33.84560,151.20960],[-33.84400,151.20800],[-33.84790,151.21420],[-33.86080,151.20380]]){const f=near(a,b),r=F(f.s),x=r.x-r.ty*9*f.side,y=r.y+r.tx*9*f.side;if(nearXY(x,y).d<7.5)continue;if(X.gfx){X.gfx.tree(x,y,0,.95,[3.4,1.15,13]);continue}const g=new T3.Group();add(g,cyl(.2,.35,3.6,6),lam(0x5a4a3c),0,1.8);for(const[q,h,z,r2]of[[0,6,0,2.9],[1.9,5,.8,2.1],[-1.6,5.2,-1,2.2]])add(g,new T3.IcosahedronGeometry(r2,1),lam(0x8f6fc4),q,h,z);bake(g);g.position.set(x,X.terrainH(x,y)-.1,-y);X.scene.add(g)}
  // spårvagnar på George Street
  for(const[a,b]of[[-33.87080,151.20700],[-33.86900,151.20715]])along(tram(0xb3202a,0xf2efe6,30),near(a,b),7.4);
  for(const[a,b]of[[-33.86165,151.21080],[-33.85960,151.20870],[-33.87330,151.20690],[-33.86700,151.21190],[-33.86960,151.21260],[-33.85850,151.21440]])pole('au',a,b);
},
stockholm(){
  const gold=GOLD();
  // Stadshuset: tre kronor på tornet
  {const g=new T3.Group();beam(g,gold,[0,0,0],[0,6,0],.18);for(const[x,z]of[[0,1.1],[.95,-.55],[-.95,-.55]]){const c=add(g,new T3.TorusGeometry(.75,.22,6,12),gold,x,4.6,z);c.rotation.x=Math.PI/2;for(let k=0;k<5;k++)add(g,ball(.2,6),gold,x+Math.cos(k*1.257)*.8,5.2,z+Math.sin(k*1.257)*.8)}
    const t=X.top('Stadshuset');if(t){g.position.set(t[0],t[1]-1,-t[2]);X.scene.add(g)}}
  // Vasamuseets tre master
  for(const[a,b,h]of[[59.32822,18.09120,52],[59.32808,18.09137,58],[59.32794,18.09154,47]]){const g=new T3.Group(),m=lam(0x8a5a34);beam(g,m,[0,0,0],[0,h,0],.45);for(const f of[.62,.8])beam(g,m,[-5*(1.5-f),h*f,0],[5*(1.5-f),h*f,0],.22);add(g,box(2.4,1,2.4),m,0,h*.7);put(g,a,b,.7)}
  // Djurgårdsbron: gudar på granitpelare i varje hörn, svenska flaggor
  {const d=X.d,br=X.C.br.find(b=>b[0]*10>1700&&b[0]*10<2100);if(br)for(const s of[br[0]*10-6,br[1]*10+6])for(const side of[-1,1]){const f=X.routeFrame(d,s),g=new T3.Group();add(g,cyl(.75,.85,6.4,14),lam(0x8d8a86),0,3.2);add(g,box(2.2,.7,2.2),lam(0x9a968f),0,6.6);const st=statue(3.2,lam(0x5d7f70));st.position.y=6.9;g.add(st);bake(g);g.scale.setScalar(.8);
      g.position.set(f.x-f.ty*6.9*side,f.h-.3,-(f.y+f.tx*6.9*side));g.traverse(o=>o.castShadow=true);X.scene.add(g)}}
  // af Chapman, den vita fullriggaren
  put(sailboat(66,0xf7f7f2,3,{tall:1,h:43,mast:0xd8b45a,stripe:0xf7f7f2}),59.32525,18.08005,1.75,.6-X.hmin);
  // Gröna Lund
  dropTower(80,59.32327,18.09698);starFlyer(121,59.32298,18.09626,0x2f6f9f);dropTower(95,59.32323,18.09534);ferris(13,59.32385,18.09615,.5);
  coaster([[-45,4,-22],[-30,17,-26],[-10,27,-20],[8,9,-12],[22,21,-18],[42,12,-6],[40,19,12],[18,5,20],[0,18,24],[-20,7,17],[-40,14,8]],0x2f7fc0,59.32310,18.09600,.4);
  coaster([[-30,20,0],[-14,31,8],[4,14,14],[20,26,4],[28,10,-10],[8,18,-16],[-14,8,-12]],0xd8432f,59.32345,18.09640,1.2);
  // Kaknästornet
  {const g=new T3.Group(),c=lam(0xa7a196),dk=lam(0x3a4147);add(g,box(13,124,13),c,0,62);add(g,box(21,17,21),c,0,126);add(g,box(21.2,2.4,21.2),dk,0,121);add(g,box(21.2,2.4,21.2),dk,0,127);add(g,box(21.2,2.4,21.2),dk,0,132);add(g,box(12,8,12),c,0,138);beam(g,lam(0xd23b2f),[0,140,0],[0,170,0],.8);const m=put(g,59.33504,18.12675,.78);m.position.y+=0}
  // Globen långt bort i söder
  {const g=new T3.Group();add(g,ball(55,28),lam(0xf1f1ee),0,32);put(g,59.29365,18.08330)}
  // Karlaplans fontän
  {const g=new T3.Group(),w=new T3.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.55,depthWrite:false});for(let k=0;k<9;k++){const a=k/8*6.283,r=k===8?0:3;add(g,new T3.ConeGeometry(k===8?1.4:.6,k===8?13:6,8,1,true),w,Math.cos(a)*r,k===8?6:3,Math.sin(a)*r)}put(g,59.33880,18.09080)}
  // skärgårdsbåtar vid Strömkajen, Nybroviken och Skeppsbron, veteranbåtar längs Strandvägen
  for(const[a,b,r,L]of[[59.32915,18.07690,.62,34],[59.32890,18.07790,.62,38],[59.33190,18.07830,-1.0,30],[59.32440,18.07690,1.35,36],[59.32300,18.07660,1.2,30],[59.32385,18.09480,.4,30],[59.32760,18.05820,.2,32]])boat(ferry(L),a,b,r);
  for(let k=0;k<11;k++)boat(sailboat(17+rnd()*11,[0x5b3a22,0x1f2c33,0xf2eee2,0x7a2e22,0x33483d][k%5],1+k%2),59.33155-.00007*k*.2,18.0800+k*.00112,-1.45+rnd()*.12);
  for(const[a,b]of[[59.32930,18.07560],[59.32960,18.07620],[59.32560,18.07560],[59.32600,18.07540],[59.33190,18.09300],[59.33200,18.09450],[59.32735,18.05600]])pole('se',a,b);
  const FR=X.C.fr||{},white=lam(0xf2efe6),glow=new T3.MeshBasicMaterial({color:0xffe9a0}),stone=lam(0xb3aca0),bronze=lam(0x4d6a5e);
  // Dramaten: vit marmor, förgyllda lyktor och statyer
  wall('Dramaten',(g,L,h)=>{columns(g,Math.min(L,22),6,9,0xf3f0e8,2.4);gable(g,12,h-6,5,0xf3f0e8,.2);const d=add(g,ball(6,20),lam(0x74b39c),0,h-2,-9);d.scale.y=.8;for(const x of[-11,-4,4,11]){const s=statue(3,gold);s.position.set(x,11.4,2.2);g.add(s)}const t=sign('DRAMATEN',9,1.3,'#f3f0e8','#8a6a1e');t.position.set(0,10.7,4.2);g.add(t);for(const x of[-9,9]){add(g,cyl(.12,.2,4,8),gold,x,2,6);add(g,ball(.5,10),glow,x,4.3,6)}});
  // ABBA The Museum
  wall('Abbamuseet',(g,L,h)=>{const t=sign('ABBA',Math.min(L*.6,14),3.6,'#111111','#f4e9c8');t.position.set(0,h-2.6,.4);g.add(t);const u=sign('THE MUSEUM',Math.min(L*.5,10),1.1,'#f0ece1','#222');u.position.set(0,h-5.4,.4);g.add(u)});
  // Svampen på Stureplan
  {const g=new T3.Group(),c=lam(0xcfcabd);add(g,cyl(.55,.9,4.2,16),c,0,2.1);add(g,cyl(3.4,1.2,.9,24),c,0,4.2);add(g,cyl(3.4,3.4,.3,24),c,0,4.8);const b=near(59.33590,18.07330);toRoad(g,b,Math.max(b.d,11))}
  // Kungstornen med gångbro över Kungsgatan
  {const b=near(59.33587,18.06570),f=X.routeFrame(X.d,b.s),g=new T3.Group(),c=lam(0xd2b48a);const sh=new T3.Shape();sh.moveTo(-15,0);sh.lineTo(-15,11);sh.lineTo(15,11);sh.lineTo(15,0);sh.lineTo(9.4,0);sh.lineTo(9.4,3.5);sh.absellipse(0,3.5,9.4,4.6,0,Math.PI,false);sh.lineTo(-9.4,0);sh.closePath();const a=new T3.ExtrudeGeometry(sh,{depth:9,bevelEnabled:false,curveSegments:16});a.translate(0,0,-4.5);add(g,a,c);for(const z of[-4.7,4.7]){add(g,box(30,.5,.5),white,0,11.2,z);for(let k=0;k<16;k++)add(g,box(.18,1,.18),lam(0x33403c),-14+k*1.87,11.9,z);add(g,box(30,.14,.2),lam(0x33403c),0,12.4,z)}
    const t=sign('KUNGSGATAN',7,1,'#1f4e8c','#fff');t.position.set(0,9.4,-4.7);g.add(t);g.position.set(f.x,f.h-.3,-f.y);g.rotation.y=Math.atan2(f.tx,-f.ty);bake(g);X.scene.add(g)}
  // Konserthuset: tio smäckra pelare mot Hötorget, Orfeusgruppen framför
  wall('Konserthuset',(g,L,h)=>{const c=lam(0x9dbdd6);add(g,box(L*.9,1.4,8),stone,0,.7,4);for(let k=0;k<10;k++)add(g,cyl(.55,.62,19,10),c,(k/9-.5)*L*.8,10.9,6);add(g,box(L*.86,1.6,7),lam(0x7fa8cc),0,21,3.4);for(let k=0;k<5;k++)add(g,box(2.2,4.6,.3),lam(0x7a5a2e),(k-2)*L*.17,3.7,.3)});
  {const g=new T3.Group();add(g,cyl(6,6.3,.8,24),stone,0,.4);add(g,cyl(5.6,5.6,.1,24),lam(0x6f9db3),0,.85);for(let k=0;k<8;k++){const a=k*.785,s=statue(3,bronze);s.position.set(Math.cos(a)*3.2,1,Math.sin(a)*3.2);g.add(s)}const o=statue(6.5,bronze);o.position.y=1.4;g.add(o);beam(g,bronze,[1,6,0],[2.4,8.6,0],.2);put(g,59.33490,18.06265)}
  // Sergels torg: glasobelisken i fontänen och plattans svartvita trianglar
  {const g=new T3.Group(),gl=lam(0xa9cfd6),m=lam(0xdfeef0);add(g,cyl(19,19.5,1,40),stone,0,.5);add(g,cyl(18.3,18.3,.1,40),lam(0x5f8fa8),0,1.02);for(let k=0;k<18;k++){const w=2.7-k*.03;const b=add(g,box(w,1.9,w),k%2?gl:m,0,2+k*1.98);b.rotation.y=k*.26}add(g,box(1.6,1,1.6),new T3.MeshBasicMaterial({color:0xe8fbff}),0,37.4);for(let k=0;k<12;k++){const a=k/12*6.283;jet(g,Math.cos(a)*12,1,Math.sin(a)*12,3.2)}put(g,59.33257,18.06520)}
  {const t=X.canvasTex(512,256,(c,W,H)=>{c.fillStyle='#e9e6de';c.fillRect(0,0,W,H);c.fillStyle='#26282b';for(let y=0;y<4;y++)for(let x=0;x<9;x++){const a=x*64-(y%2)*32,b=y*64;c.beginPath();c.moveTo(a,b+64);c.lineTo(a+32,b);c.lineTo(a+64,b+64);c.fill()}}),m=new T3.Mesh(new T3.PlaneGeometry(76,40),new T3.MeshLambertMaterial({map:t}));m.rotation.x=-Math.PI/2;const g=new T3.Group();g.add(m);const [x,y]=xy(59.33222,18.06405);g.position.set(x,X.terrainH(x,y)+.35,-y);g.rotation.y=.46;const b=nearXY(x,y);if(b.d>26)X.scene.add(g)}
  wall('Kulturhuset',(g,L,h)=>{for(let k=0;k<5;k++)add(g,box(L*.98,.7,1.4),white,0,4+k*4.6,.6);const t=sign('KULTURHUSET STADSTEATERN',34,2,'#20262b','#ffffff');t.position.set(0,h-1.6,1.5);g.add(t);for(let k=0;k<9;k++){const f=add(g,box(1.5,7,.12),lam([0xd8432f,0xe9b73c,0x2f7fc0][k%3]),(k-4)*L*.1,11,1.6)}});
  wall('Åhléns',(g,L,h)=>{const s=sign('ÅHLÉNS',16,3.4,'#c8102e','#ffffff');s.position.set(0,h-4,.5);g.add(s);clock(g,2.6,-14,h-4,.5)});
  // NK-klockan
  {const g=new T3.Group();beam(g,lam(0x3a3f44),[0,0,0],[0,14,0],.35);const r=new T3.Group();r.userData.live=true;r.position.y=16;const a=sign('NK',7,6,'#0f5a34','#f4f1e6');r.add(a);spin.push(t=>{r.rotation.y=t*.5});g.add(r);const[x,y]=xy(59.33313,18.06901);put(g,59.33313,18.06901,0,X.terrainH(x,y)+31)}
  // Stortorget: trappgavlar och portaler på köpmanshusen, brunnen mitt på torget
  for(const[n,c,k]of[['Schantzska huset',0xb5382a,1],['Seyfridtzska huset',0xe09a3c,0],['Grillska huset',0xe6c064,1]])wall(n,(g,L,h)=>{const m=lam(c),y=h-4.6;const W=Math.min(L,9);for(let q=0;q<4;q++)add(g,box(W*(1-q*.24),1.7,.7),m,0,y+.85+q*1.7,.1);const s=add(g,ball(.4,8),stone,0,y+7.2,.1);add(g,box(2.6,4.2,.5),lam(0xcfc5b0),0,2.1,.3);add(g,box(1.7,3.4,.6),lam(0x3b5a44),0,1.7,.34);if(k)for(let r=0;r<4;r++)for(let q=-2;q<=2;q++)for(const e of[-.75,.75])add(g,box(.34,.34,.14),white,q*W/5.2+e,5+r*3.3,.12)});
  {const g=new T3.Group();add(g,cyl(2.2,2.5,.6,8),stone,0,.3);add(g,cyl(1.1,1.4,3,8),stone,0,2);add(g,cyl(1.5,1.1,.5,8),stone,0,3.7);add(g,ball(.8,12),stone,0,4.5);add(g,ball(.3,8),gold,0,5.5);const b=near(59.32488,18.07062);toRoad(g,b,Math.max(b.d,9))}
  for(let k=0;k<7;k++){const g=new T3.Group();add(g,cyl(.05,.05,2.6,5),white,0,1.3);add(g,new T3.ConeGeometry(1.8,.7,8),lam([0xf2eee2,0xb3202a][k%2]),0,2.7);add(g,cyl(.5,.5,.8,8),lam(0x6b4a30),0,.4);const[x,y]=xy(59.32478+.000035*k,18.07082-.00004*k),b=nearXY(x,y);if(b.d<8)continue;g.position.set(x,X.terrainH(x,y),-y);bake(g);X.scene.add(g)}
  // Gustav III på Skeppsbron, Karl XII i Kungsträdgården, Karl XIV Johan vid Slussen
  {const g=new T3.Group();add(g,box(4,5,4),lam(0x8d6a5e),0,2.5);const s=statue(5,bronze);s.position.y=5;g.add(s);beam(g,bronze,[.6,8.6,0],[2.2,9.8,0],.18);toRoad(g,near(59.32595,18.07530),11)}
  {const g=new T3.Group();add(g,box(3.4,4,3.4),stone,0,2);const s=statue(5,bronze);s.position.y=4;g.add(s);beam(g,bronze,[.4,7.4,0],[3,8.2,1],.17);put(g,59.32985,18.07155)}
  // Katarinahissen vid Slussen
  {const g=new T3.Group(),m=lam(0x4a5358);for(const x of[-2,2])for(const z of[-2,2])beam(g,m,[x,0,z],[x,38,z],.3);for(let y=0;y<38;y+=4.75)for(const z of[-2,2]){beam(g,m,[-2,y,z],[2,y+4.75,z],.12);beam(g,m,[2,y,z],[-2,y+4.75,z],.12)}add(g,box(6,4,6),m,0,38);add(g,box(4,2.4,46),m,0,35,25);put(g,59.31985,18.07330,.35)}
  // Djurgårdslinjens blå spårvagnar
  for(const[a,b]of[[59.32860,18.09540],[59.33215,18.08300],[59.33275,18.07760]]){const f=near(a,b);along(tram(0x2b5c94,0xe9e2cc,20),f,8.4)}
  // Skansens röda stugor och Bredablicks torn
  {const g=new T3.Group(),r=lam(0xa5553c);add(g,cyl(4,4.4,22,12),r,0,11);add(g,new T3.ConeGeometry(4.6,8,12),lam(0x4a5a5e),0,26);add(g,cyl(4.7,4.7,1,12),white,0,20);put(g,59.32700,18.10560)}
  // skyltar
  {const s=sign('GRÖNA LUND',14,2.6,'#b3202a','#ffe9a8'),g=new T3.Group();s.position.y=8;g.add(s);for(const x of[-6,6])beam(g,lam(0xe6b53c),[x,0,0],[x,9,0],.2);const f=near(59.3240,18.0970);side(g,f,9.5)}
},
oslo(){
  const FR=X.C.fr||{},gold=GOLD(),white=lam(0xf4f4f0),stone=lam(0xb3aca0),granite=lam(0xa39d94),bronze=lam(0x4d6a5e),cu=lam(0x7fae9b),dk=lam(0x3a4147),glass=lam(0xa8c6d2),wood=lam(0xb98a55),glow=new T3.MeshBasicMaterial({color:0xffe9a0}),hm=X.hmin;
  const at=(g,la,lo,rot,y)=>put(g,la,lo,rot,y);
  // Operaen: marmortaket som reser sig ur fjorden
  if(FR.opera){const o=FR.opera,P=[...o.p],pos=[],y=.5-hm,v=i=>[P[i*3],P[i*3+2]+y,-P[i*3+1]];
    { // 25 cm innanför husen i kartdatan, annars ligger väggarna i samma plan och flimrar
      const Q=Array.from({length:o.n},(_,i)=>[P[i*3],P[i*3+1]]);let ar=0;Q.forEach((a,i)=>{const b=Q[(i+1)%o.n];ar+=a[0]*b[1]-b[0]*a[1]});inset(Q,ar>0?.25:-.25).forEach((q,i)=>{P[i*3]=q[0];P[i*3+1]=q[1]})}
    for(let i=0;i<o.t.length;i++)pos.push(...v(o.t[i]));for(let i=0;i<o.n;i++){const a=v(i),b=v((i+1)%o.n);pos.push(a[0],-1,a[2],b[0],-1,b[2],...b,a[0],-1,a[2],...b,...a)}
    const g=new T3.BufferGeometry();g.setAttribute('position',new T3.Float32BufferAttribute(pos,3));g.computeVertexNormals();const m=new T3.Mesh(g,lam(0xf1f1ec,{side:T3.DoubleSide}));m.castShadow=m.receiveShadow=true;X.scene.add(m);
    // linjespel i marmorn och folk som promenerar på taket
    const hf=(x)=>{const a=xy(0,10.75095)[0],b=xy(0,10.75330)[0];return y+.7+16.3*Math.min(1,Math.max(0,(x-a)/(b-a)))};for(let k=0;k<46;k++){const[x,yy]=xy(59.90705+rnd()*.0010,10.75110+rnd()*.0011),s=statue(1.75,lam([0xd8432f,0x2f5f86,0xe9b73c,0x333333,0xf2eee2][k%5]));s.position.set(x,hf(x),-yy);s.scale.set(1.3,1,1.3);X.scene.add(s)}}
  // She Lies: glasisberget i vattnet
  {const g=new T3.Group();for(const[x,y,z,r,a]of[[0,4,0,4.4,.4],[3,3,2,3,1],[-3,2.6,-1.6,3,2],[1,7,-1,2.6,.2]]){const m=add(g,new T3.OctahedronGeometry(r,0),a>.9?glass:lam(0xd9eef2),x,y,z);m.rotation.set(a,a*1.7,a*.6);m.scale.set(1,1.3,.35)}at(g,59.90637,10.75075,.3,.3-hm)}
  // Munch: namnskylten på toppen
  wall('Munchmuseet',(g,L,h)=>{const s=sign('MUNCH',15,3.4,'#a3aaae','#ffffff');s.position.set(L/2-10,h-3,.35);g.add(s)});
  // bastuflottar, segelfartyg, färjor och eldrivna båtar i Bjørvika och Pipervika
  for(let k=0;k<7;k++){const g=new T3.Group();add(g,box(7,.6,5),lam(0x6b4a30),0,.1);add(g,box(4.6,2.6,3.6),wood,-.6,1.7);const r=add(g,box(5.2,.25,4.2),dk,-.6,3.2);r.rotation.z=.12;beam(g,dk,[-1.8,3,0],[-1.8,4.6,0],.16);boat(g,59.90655-.00013*k,10.74905+.00006*k,.4)}
  boat(sailboat(62,0xf4f4f0,3,{tall:1,h:38,mast:0xd8b45a,stripe:0x24476b}),59.90770,10.73290,1.5);
  boat(sailboat(40,0x5b3a22,2,{mast:0x9a6a3c}),59.90895,10.73190,1.25);
  for(const[a,b,r,L]of[[59.90880,10.72990,.9,34],[59.90800,10.72880,1.0,40],[59.90560,10.74520,.8,46],[59.90330,10.75020,.3,30],[59.90420,10.72700,.5,44]])boat(ferry(L,0xc8262c),a,b,r);
  for(let k=0;k<9;k++)boat(sailboat(9+rnd()*6,[0xf4f4f0,0x24476b,0xf2eee2][k%3],1),59.90880+.00012*k,10.72640+.00031*k,-.9+rnd()*.15);
  for(let k=0;k<8;k++)boat(sailboat(9+rnd()*5,0xf4f4f0,1),59.90150-.00005*k,10.74990+.0002*k-.0009,.5+rnd()*.3);
  // Rådhuset: ur och klockor på tornen, fontän och statyer mot hamnen
  for(const[a,b,r]of[[59.912066,10.734163,-.437]]){const g=new T3.Group();clock(g,3.6,0,0,.4);const[x,y]=xy(a,b);g.position.set(x,X.terrainH(x,y)+57,-y);g.rotation.y=r;bake(g);X.scene.add(g)}
  {const g=new T3.Group();add(g,cyl(9,9.4,.9,30),granite,0,.45);add(g,cyl(8.6,8.6,.1,30),lam(0x6f9db3),0,.95);for(let k=0;k<6;k++){const a=k*1.047,s=statue(3.4,bronze);s.position.set(Math.cos(a)*5,1,Math.sin(a)*5);g.add(s)}jet(g,0,1,0,7);const b=near(59.91120,10.73330);toRoad(g,b,Math.max(b.d,15))}
  // Slottet: pelarna finns i kartan, här Karl Johan till häst, gardister och flagga
  at(rider(0x4d5f57),59.91640,10.72920,-.85);
  for(let k=0;k<4;k++){const g=new T3.Group();add(g,box(1.6,2.6,1.6),lam(0x2f4a3c),0,1.3);add(g,new T3.ConeGeometry(1.4,1,4),dk,0,3.1);const s=statue(1.9,lam(0x24303a));s.position.set(1.6,0,0);g.add(s);at(g,59.91672+.00013*k,10.72838+.0001*k,-.6)}
  {const f=flag('no',9),[x,y]=xy(59.91712,10.72760);f.position.set(x,X.terrainH(x,y)+26,-y);X.scene.add(f)}
  // Nationaltheatret och universitetet: tempelfronter och statyer
  wall('Nationaltheatret',(g,L,h)=>{columns(g,Math.max(L,14),6,10,0xe6cf98,5);gable(g,Math.max(L,14)+2,12.4,4,0xe0c078,3.4);const s=sign('NATIONALTHEATRET',11,1.1,'#e6cf98','#6b4a18');s.position.set(0,11.7,5.95);g.add(s);for(const x of[-9,9]){add(g,cyl(1.5,1.8,2.6,12),granite,x,1.3,13);const t=statue(4.4,bronze);t.position.set(x,2.6,13);g.add(t)}});
  wall('Domus media',(g,L,h)=>{columns(g,16,6,11,0xefe6cc,3.6);gable(g,18,13.2,4.4,0xe8dbb8,2.6)});
  // Stortinget: de två lejonen och den runda salen
  for(const o of[-.00012,.00012]){const g=new T3.Group();add(g,box(3.4,2,1.8),granite,0,1);const l=add(g,new T3.CapsuleGeometry(.75,1.9,4,10),granite,0,2.9);l.rotation.z=Math.PI/2;add(g,ball(.85,10),granite,1.5,3.6);at(g,59.91318+o,10.73925+o,2.6)}
  {const g=new T3.Group();add(g,cyl(13,13,17,28),lam(0xe0c78e),0,8.5);for(let k=0;k<11;k++){const a=-1.4+k*.28;for(const y of[5,11.5]){const w=add(g,box(1.9,4.4,.3),lam(0x35424b),Math.cos(a)*13,y,Math.sin(a)*13);w.rotation.y=-a+Math.PI/2}}add(g,cyl(13.6,13.6,.9,28),lam(0xefe3c4),0,17.2);const c=add(g,new T3.ConeGeometry(13.6,4,28),lam(0x6d726e),0,19.6);at(g,59.91306,10.73955,2.6)}
  // tigern på Jernbanetorget
  {const g=new T3.Group(),t=lam(0x8a6a3e),b=add(g,new T3.CapsuleGeometry(.8,2.6,4,10),t,0,2.6);b.rotation.z=Math.PI/2;add(g,ball(.75,10),t,2.2,3.1);for(const[x,z]of[[-1.2,.4],[-1.2,-.4],[1.2,.4],[1.2,-.4]])beam(g,t,[x,2.4,z],[x+.2,.8,z],.24);beam(g,t,[-1.9,2.8,0],[-3.4,3.8,0],.15);for(let k=-2;k<=2;k++){const s=add(g,new T3.TorusGeometry(.82,.07,5,14),dk,k*.55,2.6);s.rotation.y=Math.PI/2}add(g,box(5,.8,2.2),granite,0,.4);const q=near(59.91120,10.75020);g.scale.setScalar(1.35);side(g,q,Math.max(9.5,Math.min(q.d,14)))}
  // Barcode: vita och svarta pixlar på MAD-huset är fasadstil; blå spårvagnar på gatan utanför
  for(const[a,b]of[[59.90835,10.75560],[59.90715,10.75990],[59.90935,10.75080],[59.92640,10.72110],[59.91150,10.73100]])along(tram(0x2f76b5,0xe8ecee,24),near(a,b),8.4);
  // Akershus: borgtornens hattar
  for(const[a,b,h]of[[59.90694,10.73606,36],[59.90649,10.73623,36]]){const g=new T3.Group();add(g,new T3.ConeGeometry(3.4,8,8),cu,0,4);beam(g,gold,[0,8,0],[0,11,0],.12);const[x,y]=xy(a,b);put(g,a,b,0,X.terrainH(x,y)+h-4)}
  // Vigelandsparken: porten på Kirkeveien, bron med skulpturer, fontänen och Monolitten
  {const g=new T3.Group(),ir=lam(0x2c3a36);for(let k=0;k<6;k++){const x=(k-2.5)*8;add(g,box(1.8,7,1.8),granite,x,3.5);add(g,box(2.3,.5,2.3),granite,x,7.2);add(g,box(1.3,1.9,1.3),glow,x,8.5);add(g,new T3.ConeGeometry(1.2,1,4),ir,x,9.9)}for(let k=0;k<5;k++){const x=(k-2)*8;for(let q=0;q<11;q++)add(g,box(.12,5,.12),ir,x-2.9+q*.58,2.6);for(const y of[.5,2.8,5])add(g,box(6.2,.16,.2),ir,x,y);const t=add(g,new T3.TorusGeometry(1.1,.1,5,18),ir,x,3.8)}at(g,59.92443,10.70732,.93)}
  {const A=xy(59.92560,10.70470),B=xy(59.92615,10.70330);for(let k=0;k<10;k++)for(const o of[-6,6]){const L=Math.hypot(B[0]-A[0],B[1]-A[1]),dx=(B[0]-A[0])/L,dy=(B[1]-A[1])/L,x=A[0]+dx*L*k/9-dy*o,y=A[1]+dy*L*k/9+dx*o,g=new T3.Group();add(g,box(1.3,2.2,1.3),granite,0,1.1);const s=statue(2.6,bronze);s.position.y=2.2;g.add(s);g.position.set(x,X.terrainH(x,y),-y);bake(g);X.scene.add(g)}}
  {const g=new T3.Group();add(g,box(24,1.6,24),granite,0,.8);add(g,box(22,.1,22),lam(0x6f9db3),0,1.65);add(g,cyl(4.6,2,1.4,20),bronze,0,6);for(let k=0;k<6;k++){const s=statue(4.6,bronze);s.position.set(Math.cos(k*1.047)*2.6,1.6,Math.sin(k*1.047)*2.6);g.add(s)}jet(g,0,6.5,0,3);at(g,59.92690,10.70121,.55)}
  {const g=new T3.Group(),c=lam(0xcfc9bd);for(let k=0;k<5;k++)add(g,cyl(26-k*3.4,27-k*3.4,1.1,32),granite,0,.55+k*1.1);add(g,cyl(1.7,2.2,17,14),c,0,14);for(let k=0;k<60;k++){const a=k*2.4,y=6+k*.27,r=2.1-k*.006,s=add(g,new T3.CapsuleGeometry(.34,1.1,3,6),k%2?c:granite,Math.cos(a)*r,y,Math.sin(a)*r);s.rotation.set(Math.sin(k)*.7,0,Math.cos(k*1.7)*.7)}for(let k=0;k<12;k++){const a=k*.524,m=add(g,new T3.IcosahedronGeometry(1.7,1),granite,Math.cos(a)*17,4.6,Math.sin(a)*17);m.scale.y=1.2}at(g,59.92767,10.69890)}
  // Holmenkollen uppe på åsen
  {const g=new T3.Group(),w=lam(0xf2f4f5),p=[];for(let i=0;i<=20;i++){const t=i/20;p.push(new T3.Vector3(-70+t*150,64*(1-t)**1.7+2,0))}for(let i=0;i<20;i++){const a=p[i],b=p[i+1];for(const z of[-6,6]){beam(g,w,[a.x,a.y,z],[b.x,b.y,z],1.1)}const m=add(g,box(a.distanceTo(b)+.5,.8,12),lam(0xdfe6ea),(a.x+b.x)/2,(a.y+b.y)/2,0);m.rotation.z=Math.atan2(b.y-a.y,b.x-a.x)}add(g,box(12,12,15),glass,-74,68);for(const z of[-5,5])beam(g,w,[-48,0,z],[-66,58,z],1.4);for(let k=0;k<7;k++)add(g,box(9,3+k,20),w,92+k*7,2+k*.6,0);g.scale.setScalar(1.5);at(g,59.96396,10.66760,-.9,318-hm)}
  // Astrup Fearnley: glasseglen över kanalen
  {const g=new T3.Group();for(const[z,L,w]of[[-13,74,17],[12,58,19]]){const p=[],n=18,W2=w/2;for(let i=0;i<n;i++){const f=t=>[(t-.5)*L,16-11*Math.pow(t,1.9)+2.4*Math.sin(t*3.1)],[x0,y0]=f(i/n),[x1,y1]=f((i+1)/n);p.push(x0,y0,z-W2,x1,y1,z-W2,x1,y1,z+W2,x0,y0,z-W2,x1,y1,z+W2,x0,y0,z+W2)}const q=new T3.BufferGeometry();q.setAttribute('position',new T3.Float32BufferAttribute(p,3));q.computeVertexNormals();g.add(new T3.Mesh(q,lam(0xc3dbe2,{side:T3.DoubleSide})));for(let k=0;k<5;k++)beam(g,white,[(k/4-.5)*L*.8,0,z+W2-1],[(k/4-.5)*L*.8,13-k*2,z+W2-1],.22);add(g,box(L*.62,9,w*.8),wood,-L*.14,4.5,z);beam(g,white,[-L*.2,0,z],[-L*.2,27,z],.3);beam(g,white,[-L*.2,27,z],[L*.4,7,z],.09)}at(g,59.90700,10.72150,.72)}
  // Nasjonalmuseet: den lysande ljushallen på taket
  {const g=new T3.Group();add(g,box(132,8.5,17),new T3.MeshBasicMaterial({color:0xf3efe2}),0,0);for(let k=0;k<33;k++)add(g,box(.3,8.6,17.2),lam(0xcfcabc),(k/32-.5)*132,0);const[x,y]=xy(59.91158,10.72985);g.position.set(x,X.terrainH(x,y)+27,-y);g.rotation.y=.82;bake(g);X.scene.add(g)}
  wall('Vestbanehallen',(g,L,h)=>{const s=sign('NOBELS FREDSSENTER',Math.min(L*.8,15),1.6,'#ffffff','#1f3f63');s.position.set(0,h-4.2,.4);g.add(s);for(const x of[-L/2+2,L/2-2]){add(g,box(4.4,h+5,4.4),lam(0xe3b75a),x,(h+5)/2,-1);add(g,new T3.ConeGeometry(3.6,4,4),cu,x,h+7,-1)}});
  // uteserveringar längs Stranden på Aker Brygge och på Sørenga
  for(let k=0;k<22;k++){const f=near(59.90880+.00012*k*.9,10.72520+.00026*k*.9),r=X.routeFrame(X.d,f.s),o=8.6,x=r.x+r.ty*o,y=r.y-r.tx*o;if(k<1||f.d>40)continue;const g=new T3.Group();add(g,cyl(.05,.05,2.6,5),white,0,1.3);add(g,new T3.ConeGeometry(1.9,.7,8),lam([0xf2eee2,0xb3202a,0x24476b][k%3]),0,2.7);add(g,cyl(.5,.5,.8,8),lam(0x6b4a30),0,.4);g.position.set(x,Math.max(X.terrainH(x,y),1.2-hm),-y);bake(g);X.scene.add(g)}
  // hamnkranarna på Sjursøya och Akershuskaia
  for(const[a,b,r]of[[59.89250,10.75450,.4],[59.89190,10.75250,.4],[59.90020,10.74050,1.2]]){const g=new T3.Group(),m=lam(0xd8432f);for(const x of[-7,7])for(const z of[-5,5])beam(g,m,[x,0,z],[x*.7,26,z*.8],.7);add(g,box(14,3,9),m,0,27);beam(g,m,[-14,30,0],[34,33,0],1);beam(g,m,[0,28,0],[0,46,0],.8);beam(g,m,[0,46,0],[32,33,0],.25);boat(g,a,b,r)}
  for(const[a,b]of[[59.91090,10.73280],[59.91085,10.73420],[59.91370,10.73790],[59.91480,10.73420],[59.91600,10.73060],[59.90900,10.75200],[59.91330,10.73900],[59.91400,10.73700]])pole('no',a,b);
},
kobenhavn(){
  const gold=GOLD(),cu=lam(0x74b39c);
  // Børsens drakspira: fyra tvinnade drakstjärtar
  {const g=new T3.Group(),n=70;for(let k=0;k<4;k++){const p=[];for(let i=0;i<=n;i++){const t=i/n,a=k*1.5708+t*13,r=2.6*(1-t)**1.15+.12;p.push(new T3.Vector3(Math.cos(a)*r,t*26,Math.sin(a)*r))}const m=new T3.Mesh(new T3.TubeGeometry(new T3.CatmullRomCurve3(p),90,.62,6),cu);g.add(m);add(g,ball(.9,8),cu,Math.cos(k*1.5708)*3.2,.2,Math.sin(k*1.5708)*3.2)}
    add(g,box(6.6,16,6.6),lam(0xa5553c),0,-8);for(const y of[26,29.5])add(g,ball(.55,8),gold,0,y);beam(g,gold,[0,26,0],[0,32,0],.12);const m=put(g,55.67562,12.58400,.55);m.position.y+=26}
  // Tivoli
  starFlyer(80,55.67300,12.56950,0xb3202a);dropTower(58,55.67265,12.56840);ferris(12,55.67420,12.56880,.9);
  coaster([[-55,8,-14],[-36,22,-20],[-12,30,-12],[10,12,-16],[30,26,-8],[52,16,4],[36,28,16],[10,10,20],[-14,24,17],[-40,10,12]],0xe08a1e,55.67320,12.56790,.6);
  {const s=sign('TIVOLI',12,2.8,'#7d1f1f','#ffe9a8'),g=new T3.Group();s.position.y=7.5;g.add(s);for(const x of[-5,5]){beam(g,gold,[x,0,0],[x,9.5,0],.22);add(g,ball(.55,10),gold,x,9.8)}side(g,near(55.6741,12.5708),9.5)}
  // Amalienborg: ryttarstatyn
  put(rider(),55.68407,12.59303,-.45);
  const white=lam(0xf4efe2),glow=new T3.MeshBasicMaterial({color:0xffe9a0}),stone=lam(0xbdb5a5),bronze=lam(0x4f6f63),FR=X.C.fr||{};
  // Tivolis port på Vesterbrogade: båge med glödlampor, två torn med kupoler och dannebrogar
  {const g=new T3.Group(),red=lam(0xa8232a),cr=lam(0xf0e4c4),R=5.2;
    for(const s of[-1,1]){add(g,box(6,11,5),cr,s*8.6,5.5);add(g,box(6.6,.7,5.6),red,s*8.6,11.2);add(g,box(6.6,.5,5.6),gold,s*8.6,4.4);add(g,box(5,3.4,4.4),cr,s*8.6,13);
      const d=add(g,ball(2.9,18),cu,s*8.6,14.8);d.scale.y=1.15;add(g,cyl(.7,.9,1.8,10),cr,s*8.6,18.6);add(g,new T3.ConeGeometry(.9,2,10),cu,s*8.6,20.4);add(g,ball(.35,8),gold,s*8.6,21.6);
      for(const k of[-1,1]){add(g,cyl(.38,.42,9,10),white,s*8.6+k*2.5,4.8,2.9);add(g,box(1.5,2.6,.2),red,s*8.6+k*1.1,7.6,2.55)}
      const f=flag('dk',9);f.position.set(s*13,0,3);g.add(f);add(g,box(9,5.4,3.6),cr,s*16,2.7);add(g,box(9.4,.5,4),red,s*16,5.6);for(let k=0;k<3;k++)add(g,box(1.7,3,.2),lam(0x35424b),s*16-2.8+k*2.8,2.4,1.85)}
    const sh=new T3.Shape();sh.moveTo(-5.7,0);sh.lineTo(-5.7,13.4);sh.quadraticCurveTo(0,18.4,5.7,13.4);sh.lineTo(5.7,0);sh.lineTo(4.7,0);sh.lineTo(4.7,5);sh.absarc(0,5,4.7,0,Math.PI,false);sh.lineTo(-4.7,0);sh.closePath();
    const a=new T3.ExtrudeGeometry(sh,{depth:3,bevelEnabled:false,curveSegments:14});a.translate(0,0,-1);add(g,a,cr);
    for(let k=0;k<=18;k++){const t=k/18*Math.PI;add(g,ball(.17,6),glow,Math.cos(t)*R,5+Math.sin(t)*R,2.15)}
    for(let k=0;k<8;k++)for(const s of[-1,1])add(g,ball(.17,6),glow,s*R,k*.62,2.15);
    for(let k=0;k<=16;k++){const x=(k/16-.5)*11;add(g,ball(.17,6),glow,x,13.6+2.4*(1-(x/5.7)**2),2.15)}
    const s=sign('TIVOLI',9,2.1,'#7d1f1f','#ffe9a8');s.position.set(0,12.1,2.2);g.add(s);add(g,ball(.6,12),gold,0,16.6,.5);
    g.scale.setScalar(1.12);toRoad(g,near(55.67478,12.56615),21)}
  // Nimb: moriska kupoler och minareter
  wall('Nimb Hotel',(g,L,h)=>{for(const x of[-L/2,L/2]){add(g,cyl(1,1.2,h+7,10),white,x,(h+7)/2);add(g,ball(1.7,12),cu,x,h+8);beam(g,gold,[x,h+9,0],[x,h+12,0],.12)}const d=add(g,ball(5,18),cu,0,h,-7);d.scale.y=1.2;beam(g,gold,[0,h+5,-7],[0,h+10,-7],.15);for(let k=0;k<14;k++)add(g,ball(.2,6),glow,(k/13-.5)*L,h,.4)});
  // Rådhuspladsen: Dragespringvandet, Lurblæserne och H.C. Andersen
  {const g=new T3.Group();add(g,cyl(8,8.4,.9,24),stone,0,.45);add(g,cyl(7.5,7.5,.1,24),lam(0x6f9db3),0,.95);add(g,cyl(1.2,1.8,3,10),bronze,0,2);add(g,cyl(3.4,1,1,16),bronze,0,3.6);for(let k=0;k<3;k++){const a=k*2.09;beam(g,bronze,[Math.cos(a)*5.4,1,Math.sin(a)*5.4],[Math.cos(a)*3.6,2.7,Math.sin(a)*3.6],.5);beam(g,bronze,[Math.cos(a)*5.4,1.6,Math.sin(a)*5.4],[Math.cos(a+.25)*6.4,3.1,Math.sin(a+.25)*6.4],.2)}jet(g,0,4,0,5);put(g,55.6761,12.56863)}
  {const g=new T3.Group();add(g,box(3.4,2,3.4),stone,0,1);add(g,cyl(.8,1,14,12),lam(0x9a5a45),0,9);add(g,box(2.6,.7,2.6),stone,0,16.3);for(const x of[-.55,.55]){const s=statue(3.2,bronze);s.position.set(x,16.6,0);g.add(s);beam(g,gold,[x,19,.3],[x*2.6,20.6,1.6],.09);beam(g,gold,[x*2.6,20.6,1.6],[x*1.2,21.6,1.2],.09)}put(g,55.67603,12.5702)}
  {const g=new T3.Group();add(g,box(2.6,1.3,2.6),stone,0,.65);const b=lam(0x55695a);add(g,box(1.3,1,1.1),b,0,1.8,-.3);add(g,cyl(.55,.75,1.7,10),b,0,3,-.3);beam(g,b,[-.35,2.3,0],[-.35,2.1,1.1],.27);beam(g,b,[.35,2.3,0],[.35,2.1,1.1],.27);beam(g,b,[-.35,2.1,1.1],[-.35,1.3,1.2],.22);beam(g,b,[.35,2.1,1.1],[.35,1.3,1.2],.22);add(g,ball(.36,12),b,0,4.2,-.2);add(g,cyl(.5,.5,.08,14),b,0,4.5,-.2);add(g,cyl(.32,.34,.75,12),b,0,4.9,-.2);g.scale.setScalar(1.15);toRoad(g,near(55.67531,12.56912),9)}
  // Frihedsstøtten
  {const g=new T3.Group(),r=lam(0xa8705a);add(g,box(6,1.2,6),stone,0,.6);add(g,box(3.4,3.6,3.4),stone,0,3);const o=add(g,new T3.CylinderGeometry(.75,1.35,14,4),r,0,11.8);o.rotation.y=Math.PI/4;const t=add(g,new T3.ConeGeometry(.75,1.4,4),r,0,19.5);t.rotation.y=Math.PI/4;for(let k=0;k<4;k++){const s=statue(2.6,lam(0xe9e5da));s.position.set(Math.cos(k*1.571)*2.5,1.2,Math.sin(k*1.571)*2.5);g.add(s)}toRoad(g,near(55.6742,12.56329),11.5)}
  // Søerne: svanbåtar vid bron, svanar längs kajen och Søpavillonens kupoler
  for(let k=0;k<9;k++){const g=new T3.Group();swan(g,2.1);boat(g,55.68615+.00013*(k%3),12.5633-.00024*k+.0002*(k%2),k*.9)}
  for(const[a,b]of[[55.6805,12.5588],[55.6838,12.5611],[55.6846,12.5618],[55.6880,12.5661],[55.6893,12.5677],[55.6907,12.5693],[55.6921,12.5709]])for(let k=0;k<4;k++){const f=near(a,b),r=X.routeFrame(X.d,f.s+k*9),g=new T3.Group(),o=lake(r,24+k*3);if(!o)continue;swan(g,.62);bake(g);g.position.set(o[0],.45-X.hmin,-o[1]);g.rotation.y=k*2+a*900;X.scene.add(g)}
  wall('Søpavillonen',(g,L,h)=>{for(const[x,z,r]of[[0,-6,3.4],[-L/2,-2,2],[L/2,-2,2]]){add(g,cyl(r*.95,r*.95,2,14),white,x,h,z);const d=add(g,ball(r,16),cu,x,h+1.2,z);d.scale.y=1.1;beam(g,gold,[x,h+1.2+r,z],[x,h+4+r,z],.12)}});
  // Dronning Louises Bro: kandelabrar, och Søtorvets hörntorn
  {const A=xy(55.68628,12.56515),B=xy(55.68718,12.56239),dx=B[0]-A[0],dy=B[1]-A[1],L=Math.hypot(dx,dy);for(let k=0;k<7;k++)for(const o of[-9,9]){const t=(k+.3)/6.6,g=new T3.Group(),m=lam(0x33504a);add(g,box(1.5,1.6,1.5),stone,0,.8);add(g,cyl(.14,.3,5.6,8),m,0,4.4);for(const x of[-.9,0,.9]){add(g,ball(.36,10),glow,x,x?6.7:7.6);if(x)beam(g,m,[0,6.2,0],[x,6.4,0],.07)}const x=A[0]+dx*t-dy/L*o,y=A[1]+dy*t+dx/L*o;g.position.set(x,Math.max(X.terrainH(x,y),1.4-X.hmin),-y);bake(g);X.scene.add(g)}}
  for(const[x,y,b,h]of FR['søtorv']||[]){const g=new T3.Group(),sl=lam(0x46585a);add(g,cyl(2.9,2.9,h-4,14),lam(0xe3d6b8),0,4+(h-4)/2);for(const k of[8,12,16,20])add(g,cyl(3.05,3.05,.35,14),white,0,k);for(let k=0;k<7;k++)for(const v of[9.8,13.8,17.8,21.8]){const a=k/7*6.283,w=add(g,box(.9,2,.2),lam(0x2f3b45),Math.sin(a)*2.9,v,Math.cos(a)*2.9);w.rotation.y=a}add(g,new T3.ConeGeometry(3.5,9,14),sl,0,h+4.5);beam(g,gold,[0,h+8,0],[0,h+12.5,0],.12);g.position.set(x,b,-y);bake(g);X.scene.add(g)}
  // Gefionspringvandet: gudinnan med sina fyra oxar
  {const g=new T3.Group(),b=lam(0x56705f);add(g,cyl(11,12,1.2,24),stone,0,.6);add(g,cyl(10.4,10.4,.1,24),lam(0x6f9db3),0,1.25);for(let k=0;k<9;k++)add(g,new T3.IcosahedronGeometry(1.7+rnd(),0),stone,rnd()*7-3.5,1.7+k*.12,-2-rnd()*4);
    for(let k=0;k<4;k++){const x=(k%2?1.3:-1.3)*(1+(k>1)*.25),z=k>1?4.4:.6,y=k>1?2.6:3.5,o=add(g,new T3.CapsuleGeometry(.85,2.1,4,10),b,x,y,z);o.rotation.x=1.75;add(g,ball(.62,8),b,x,y-.15,z+2.2);for(const s of[-1,1]){beam(g,b,[x+s*.4,y+.3,z+2.2],[x+s*.95,y+1,z+2.4],.1);beam(g,b,[x+s*.45,y-.4,z+.8],[x+s*.5,y-2,z+1.1],.2)}jet(g,x,y-.8,z+3,2.4)}
    const s=statue(5,b);s.position.set(0,4,-2.6);g.add(s);beam(g,b,[.3,7.4,-2.4],[2.3,9.6,-2.8],.16);beam(g,b,[-.3,7.4,-2.4],[-1.5,6.4,-.4],.16);toRoad(g,near(55.68926,12.59757),21)}
  // Kongens Nytorv: Christian V mitt i Krinsen, kiosken, teatern, Magasin och d'Angleterre
  {const g=rider(0x4d5f57);add(g,cyl(6.5,6.8,1,20),stone,0,.5);for(let k=0;k<4;k++){const a=.785+k*1.571,s=statue(2.7,bronze);s.position.set(Math.cos(a)*4.4,1,Math.sin(a)*4.4);g.add(s)}for(let k=0;k<20;k++){const a=k/20*6.283;beam(g,lam(0x2b2b2b),[Math.cos(a)*6.6,1,Math.sin(a)*6.6],[Math.cos(a)*6.6,2.1,Math.sin(a)*6.6],.07)}g.scale.setScalar(1.6);put(g,55.68052,12.58595,1.9)}
  {const g=new T3.Group(),w=lam(0x6a4b35);add(g,cyl(2.3,2.3,4,8),w,0,2);add(g,cyl(3.2,3.2,.25,8),cu,0,4.1);const d=add(g,ball(2.3,12),cu,0,4.3);d.scale.y=.9;add(g,cyl(.9,.9,1.8,8),w,0,7);for(let k=0;k<4;k++){const c=add(g,cyl(.62,.62,.1,14),white,Math.sin(k*1.571)*.92,7.1,Math.cos(k*1.571)*.92);c.rotation.set(Math.PI/2,0,-k*1.571)}add(g,new T3.ConeGeometry(1.2,2.4,8),cu,0,9.1);add(g,ball(.2,6),gold,0,10.5);put(g,55.68118,12.58538)}
  wall('Det Kongelige Teater',(g,L,h)=>{const c=lam(0xdccfae);add(g,box(L+2,1,7),stone,0,.5,3.4);for(let k=0;k<6;k++){const x=(k/5-.5)*(L-2);add(g,cyl(.62,.7,9,12),c,x,5.5,6);add(g,cyl(.5,.58,7,12),c,x,14.6,6)}add(g,box(L+1,1.3,7),c,0,10.6,3.3);add(g,box(L+1,1.6,7),c,0,18.8,3.3);
    const sh=new T3.Shape();sh.moveTo(-L*.3,0);sh.lineTo(L*.3,0);sh.lineTo(0,4.6);sh.closePath();const p=new T3.ExtrudeGeometry(sh,{depth:1.6,bevelEnabled:false});add(g,p,c,0,19.6,5);const d=add(g,ball(L*.27,20),cu,0,h-1.5,-7);d.scale.y=.75;for(const x of[-L*.42,0,L*.42]){const s=statue(3.2,gold);s.position.set(x,x?19.6:24.2,5.6);g.add(s)}
    const t=sign('DET KONGELIGE TEATER',L*.7,1.15,'#dccfae','#6b5320');t.position.set(0,18.8,6.95);g.add(t);for(const x of[-L*.55,L*.55]){const s=statue(4,bronze);s.position.set(x,2.2,11);g.add(s);add(g,box(3,2.2,3),stone,x,1.1,11)}});
  wall('Magasin Du Nord',(g,L,h)=>{const c=lam(0xddcda8),sl=lam(0x4c5a5a);for(const x of[-L/2+4,0,L/2-4]){const w=x?8:14;add(g,box(w,h-2,2.4),c,x,(h-2)/2,.5);for(let k=0;k<3;k++)add(g,box(w*.6,3.4,.2),lam(0x35424b),x,8+k*5.4,1.75);const d=add(g,ball(w*.55,18),sl,x,h-2.4,-1.5);d.scale.y=x?1.5:1.25;add(g,cyl(1.1,1.3,2.4,10),c,x,h-2.4+w*(x?.88:.72),-1.5);add(g,new T3.ConeGeometry(1.4,3,10),sl,x,h+.2+w*(x?.88:.72),-1.5);beam(g,gold,[x,h+w*.75,-1.5],[x,h+5+w*.8,-1.5],.13)}
    const s=sign('MAGASIN DU NORD',34,2.7,'#2c3634','#f1cf73');s.position.set(0,h-5.2,1.9);g.add(s);for(let k=0;k<8;k++){const x=(k/7-.5)*(L-16);const f=flag('dk',6);f.position.set(x,h-6.5,.6);g.add(f)}});
  wall('Hotel d’Angleterre',(g,L,h)=>{for(let k=0;k<5;k++){const x=(k/4-.5)*16;add(g,cyl(.4,.45,6,12),white,x,3,3.4)}add(g,box(18,.7,4.2),white,0,6.2,1.9);for(const y of[10,13.4,16.8])add(g,box(18,.25,1.2),white,0,y,.6);const sh=new T3.Shape();sh.moveTo(-9,0);sh.lineTo(9,0);sh.lineTo(0,3.6);sh.closePath();add(g,new T3.ExtrudeGeometry(sh,{depth:1.2,bevelEnabled:false}),white,0,h-6,0);
    const s=sign("HOTEL D'ANGLETERRE",24,1.9,'#22302d','#f1cf73');s.position.set(0,h-7.2,1.3);g.add(s);for(let k=0;k<6;k++){const x=(k/5-.5)*(L-6),f=flag('dk',6);f.position.set(x,h-1,-1);g.add(f)}for(const x of[-18,-13,13,18])if(Math.abs(x)<L/2-2){const a=add(g,box(4,.15,2),lam(0x7d1f2a),x,3.7,1);a.rotation.x=.35}});
  // Nyhavn: markiser, skyltar, lyktor och bord på solsidan, minnesankaret vid torget
  {const nm=['CAFE','RESTAURANT','SMØRREBRØD','KRO','FISKERESTAURANT','ØL & VIN','IS & VAFLER','BISTRO'],cl=[0xb3202a,0x24476b,0xf2eee2,0x24513a,0xe08a1e];let i=0;
    for(const[x1,y1,x2,y2,b,h]of FR.nyhavn||[]){const L=Math.hypot(x2-x1,y2-y1),mx=(x1+x2)/2,my=(y1+y2)/2,q=nearXY(mx,my),rf=X.routeFrame(X.d,q.s);if(q.d<30&&(rf.x-mx)*(y2-y1)-(rf.y-my)*(x2-x1)<0)continue; // väggar bort från gatan
      const g=wallAt(x1,y1,x2,y2,b),k=i++;const a=add(g,box(L*.86,.12,2.6),lam(cl[k%5]),0,3.5,1.2);a.rotation.x=.3;add(g,box(L*.86,.5,.08),lam(k%5===2?0xb3202a:0xf2eee2),0,2.98,2.42);
      if(L>5.5){const s=sign(nm[k%8],Math.min(L*.8,7),.85,k%2?'#1d2a33':'#f4efe2',k%2?'#f1cf73':'#7d1f1f');s.position.set(0,4.5,.14);g.add(s)}
      for(let q=-L/2+1.4;q<L/2-1;q+=2.6){add(g,cyl(.45,.45,.06,8),white,q,.75,2.6);add(g,cyl(.05,.05,.75,5),lam(0x333333),q,.37,2.6);for(const o of[-.75,.75]){if(!X.gfx){add(g,box(.4,.85,.4),lam(0x8a5a34),q+o,.42,2.6);continue}const c=lam(0x8a5a34),y=.12;add(g,box(.42,.05,.42),c,q+o,.45+y,2.6);for(const h of[.62,.76,.9])add(g,box(.03,.08,.42),c,q+o*1.27,h+y,2.6);for(const a of[-.18,.18])for(const e of[-.18,.18]){const L=a*o>0?.95:.45;add(g,box(.035,L,.035),c,q+o+a,L/2+y,2.6+e)}}}
      add(g,box(L+.1,.35,.4),white,0,h-4.7,.12);bake(g)}}
  {const g=new T3.Group(),m=lam(0x2d3236);add(g,cyl(3,3.2,.8,16),stone,0,.4);beam(g,m,[-.4,.8,0],[.8,7.4,0],.26);beam(g,m,[-.9,6.6,-1.3],[2,6.2,1.3],.2);const r=add(g,new T3.TorusGeometry(.6,.12,6,14),m,.95,8);r.rotation.y=.4;const c=add(g,new T3.TorusGeometry(2.4,.28,6,16,Math.PI),m,-.4,3.2);c.rotation.z=Math.PI+.15;toRoad(g,near(55.6805,12.5879),13)}
  // Den lille havfrue på sin sten i vattnet
  {const g=new T3.Group(),b=lam(0x5d7a68),st=lam(0x8a867d);for(const[x,z,r]of[[0,0,1.7],[1.6,.9,1.2],[-1.5,.8,1.3],[.5,-1.5,1.2],[-1.8,-1.2,.9],[2.7,-.6,.8]]){const s=add(g,new T3.IcosahedronGeometry(r,1),st,x,r*.25,z);s.scale.y=.75}
    if(X.kbh){for(const[x,y,z,r]of[[.1,1.15,0,1.0],[-.7,.7,.7,.9],[.9,.6,-.5,.95]]){const s=add(g,new T3.IcosahedronGeometry(r,2),st,x,y,z);s.scale.y=.7}const m=X.kbh.havfrue(b);m.scale.setScalar(1.5);m.position.set(.1,1.95,0);g.add(m)}
    else{const l=add(g,new T3.CapsuleGeometry(.26,1.0,4,8),b,.35,1.75,.1);l.rotation.z=1.25;const t2=add(g,new T3.CapsuleGeometry(.17,.9,4,8),b,1.05,1.45,.25);t2.rotation.z=.6;const t=add(g,new T3.CapsuleGeometry(.25,.6,4,8),b,-.12,2.25,0);t.rotation.z=.12;add(g,ball(.2,10),b,-.2,2.95,0);add(g,ball(.17,8),b,-.33,2.9,0);beam(g,b,[-.2,2.6,.2],[-.45,1.7,.35],.07);beam(g,b,[-.1,2.6,-.2],[.5,1.9,-.25],.07)}g.scale.setScalar(1.7);
    const f=near(55.69286,12.59928),[x,y]=xy(55.69286,12.59928);put(g,55.69286,12.59928,2.6,.2)}
  // Nyhavn: träbåtar tätt längs kajen, parasoller på solsidan
  {const A=xy(55.68052,12.58788),Bb=xy(55.67894,12.59393),dx=Bb[0]-A[0],dy=Bb[1]-A[1],L=Math.hypot(dx,dy),rot=Math.atan2(dy,dx),cols=[0x5b3a22,0x1f2c33,0x7a2e22,0x2f5a44,0x24476b,0xe8e0cf];
    for(let s=22,k=0;s<L-12;s+=25,k++)for(const o of[-6.2,6.2]){const g=sailboat(16+rnd()*7,cols[(k*2+(o>0))%6],1+(k%2),{mast:0x9a6a3c}),px=A[0]+dx*s/L-dy/L*o,py=A[1]+dy*s/L+dx/L*o;if(X.kbh&&nearXY(px,py).d<17)continue;bake(g);g.position.set(A[0]+dx*s/L-dy/L*o,.5-X.hmin+.0,-(A[1]+dy*s/L+dx/L*o));g.rotation.y=rot+(rnd()<.5?Math.PI:0);X.scene.add(g)}
    for(let s=10;s<L-10;s+=6){const o=19.5,x=A[0]+dx*s/L-dy/L*o,y=A[1]+dy*s/L+dx/L*o,f=nearXY(x,y);if(f.d<10)continue;const g=new T3.Group();add(g,cyl(.05,.05,2.6,5),lam(0xe8e0cf),0,1.3);add(g,new T3.ConeGeometry(2,.8,8),lam([0xf2eee2,0xb3202a,0xe9b73c][Math.floor(s/6)%3]),0,2.7);add(g,cyl(.5,.5,.8,8),lam(0x6b4a30),0,.4);g.position.set(x,X.terrainH(x,y),-y);bake(g);X.scene.add(g)}}
  // kanalbåtar, färjor och kungaskeppet Dannebrog
  for(const[a,b,r]of[[55.67655,12.58350,.75],[55.67390,12.58950,.8],[55.66990,12.57850,.7]]){const g=new T3.Group();add(g,hullGeo(17,4,1.3),lam(0x24476b),0,-.3);add(g,hullGeo(16.6,3.8,.2),lam(0xe8e0cf),0,.9);for(let k=0;k<7;k++)add(g,box(.5,.6,3),lam(0xd8432f),-6+k*1.7,1.3);boat(g,a,b,r)}
  {const g=ferry(60,0xe6b53c);for(const x of[-20,0,20])beam(g,lam(0xd8b45a),[x,5,0],[x,26,0],.25);boat(g,55.68690,12.60120,1.2)}
  for(const[a,b,r]of[[55.6815,12.5992,1.1],[55.6790,12.5975,1.0]])boat(ferry(26,0xe9b73c),a,b,r);
  // Middelgrundens vindkraftverk ute i Öresund
  {const w=lam(0xf4f4f2);for(let k=0;k<20;k++){const g=new T3.Group();add(g,cyl(1.2,2.2,64,8),w,0,32);const r=new T3.Group();r.userData.live=true;r.position.set(0,64,2.4);for(let j=0;j<3;j++){const b=new T3.Mesh(box(1.5,37,.5),w);b.position.set(Math.sin(j*2.094)*18.5,Math.cos(j*2.094)*18.5,0);b.rotation.z=-j*2.094;r.add(b)}g.add(r);const v=.9+rnd()*.3,o=rnd()*6;spin.push(t=>{r.rotation.z=-t*v-o});const a=(k-9.5)/9.5,[x,y]=xy(55.6905+a*.0155,12.6700+.0045*(1-a*a));g.position.set(x,-X.hmin,-y);g.rotation.y=-1.1;bake(g);X.scene.add(g)}}
  for(const[a,b]of[[55.67560,12.57020],[55.67580,12.57000],[55.68435,12.59270],[55.68385,12.59345],[55.68040,12.58740],[55.68000,12.58900],[55.67955,12.59090],[55.69240,12.59860],[55.68180,12.57480]])pole('dk',a,b);
}};
// ryttarstaty på sockel
function rider(col=0x4f6f63){const g=new T3.Group(),b=lam(col);add(g,box(5,5,8),lam(0xb9b2a4),0,2.5);const h=add(g,new T3.CapsuleGeometry(1.0,3.2,4,10),b,0,8.2);h.rotation.x=Math.PI/2;for(const[x,z]of[[-.6,1.5],[.6,1.5],[-.6,-1.5],[.6,-1.5]])beam(g,b,[x,5,z],[x,7.6,z],.24);beam(g,b,[0,8.6,2],[0,10.6,3.1],.55);beam(g,b,[0,10.6,3],[0,10.2,4.3],.38);const r=statue(3.4,b);r.position.y=8.8;g.add(r);return g}
function swan(g,k){const w=lam(0xfbfbf7),o=lam(0xe08a1e),b=add(g,ball(1,12),w,0,.35*k,0);b.scale.set(1.25*k,.55*k,.72*k);beam(g,w,[.85*k,.4*k,0],[1.25*k,1.15*k,0],.17*k);beam(g,w,[1.25*k,1.15*k,0],[1.05*k,1.75*k,0],.14*k);add(g,ball(.24*k,8),w,1.15*k,1.85*k,0);beam(g,o,[1.3*k,1.82*k,0],[1.65*k,1.7*k,0],.07*k);const t=add(g,new T3.ConeGeometry(.35*k,.9*k,6),w,-1.3*k,.6*k,0);t.rotation.z=.9;return g}
function jet(g,x,y,z,h){const w=new T3.MeshBasicMaterial({color:0xf4fbff,transparent:true,opacity:.5,depthWrite:false});add(g,new T3.ConeGeometry(h*.16,h,8,1,true),w,x,y+h/2,z)}
// grupp vid en vägg: x längs väggen, z ut från huset
function wallAt(x1,y1,x2,y2,b){const g=new T3.Group(),L=Math.hypot(x2-x1,y2-y1);g.position.set((x1+x2)/2,b,-(y1+y2)/2);g.rotation.y=Math.atan2((y2-y1)/L,(x2-x1)/L);X.scene.add(g);return g}
function wall(name,fn){const f=(X.C.fr||{})[name];if(!f)return;const g=wallAt(...f);fn(g,Math.hypot(f[2]-f[0],f[3]-f[1]),f[5]);bake(g)}
// ställer en grupp vid sidan av vägen, vänd mot den som cyklar förbi
function toRoad(g,b,off){bake(g);const f=X.routeFrame(X.d,b.s),nx=-f.ty*b.side,ny=f.tx*b.side,x=f.x+nx*off,y=f.y+ny*off;g.position.set(x,X.terrainH(x,y),-y);g.rotation.y=Math.atan2(-nx,ny);X.scene.add(g)}
// punkt ute på sjön, på vänster sida om vägen (rundan har sjöarna till vänster)
function lake(f,o){const x=f.x-f.ty*o,y=f.y+f.tx*o;return X.terrainH(x,y)<1.2-X.hmin+3?[x,y]:null}
// närmaste punkt på vägen
const nearXY=(x,y)=>{let b={d:1e9};for(let i=0;i<X.d.x.length;i++){const q=Math.hypot(X.d.x[i]-x,X.d.y[i]-y);if(q<b.d)b={d:q,s:i*10}}return b};
const near=(la,lo)=>{const[x,y]=xy(la,lo),b=nearXY(x,y),f=X.routeFrame(X.d,b.s);b.side=(x-f.x)*-f.ty+(y-f.y)*f.tx>0?1:-1;return b};
function side(g,b,off){bake(g);const f=X.routeFrame(X.d,b.s);if(X.kbh)off=X.kbh.out(b.s,b.side,off);g.position.set(f.x-f.ty*off*b.side,f.h+(X.gfx?.12:-.2),-(f.y+f.tx*off*b.side));g.rotation.y=Math.atan2(f.tx,-f.ty)+Math.PI;X.scene.add(g)}
function pole(kind,la,lo){const b=near(la,lo),g=flag(kind,10.5);if(b.d<7)side(g,b,5.6);else put(g,la,lo,.5)} // aldrig mitt i vägen
function boat(g,la,lo,r){put(g,la,lo,r,.5-X.hmin)}

function build(ctx){
  X=ctx;T3=ctx.THREE;X.hmin=ctx.d.hmin;seed=20261;spin.length=lods.length=0;for(const k in TX)delete TX[k];
  const C=X.C;X.kbh=X.gfx&&X.gfx.X.kbh;buildings(C);trees(C);if(!X.kbh)bridges(C);
  X.top=()=>C.tops&&C.tops.stadshuset;
  LAND[X.id]&&LAND[X.id]();if(X.kbh)X.kbh.land({X,T3,lam,beam,add,box,cyl,ball,bake,put,near,nearXY,xy,statue,sign,GOLD,toRoad,sailboat,hullGeo,flag,rnd,spin});
  return{sn:C.sn,lm:C.lm}}
// anropas varje bildruta
function tick(cam){if(cam)for(const l of lods){const n=Math.hypot(cam.x-l.x,cam.z-l.z)<430;l.a.visible=n;l.b.visible=!n}
  const t=performance.now()/1000;uT.value=t%10000;for(const f of spin)f(t)}
return{build,water,street,tick}})();
