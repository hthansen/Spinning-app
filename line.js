/* Spårvalet: linjen man faktiskt cyklar längs vägen.
   Rutternas punkter ligger var tionde meter, så en linje rakt mellan dem svänger ryckvis. Här räknas en mjuk linje ut som
   börjar brett, skär innerkurvan och går ut brett igen, precis som man gör på riktigt. Ur dess krökning kommer också
   hur mycket man lutar och hur fort man kan ta svängen. Vägen själv och allt runt den ritas fortfarande efter rutten. */
const LINE=(()=>{
const H=2.5; // meter mellan linjens punkter
// B = hur långt från mitten linjen får gå, a = sidkraft man vågar ta i svängen, br = inbromsning (m/s²)
const KIND={road:{B:2.1,a:3.6,br:2.4},city:{B:1.8,a:3,br:2.2},gravel:{B:1.3,a:2.9,br:1.9},trail:{B:.7,a:2.8,br:1.9}};
const UT=2.6,VMIN=2.4; // vändning på vägen: halva bredden i U-svängen, och lägsta fart i en sväng
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const cr=(a,s)=>{const n=a.length-1,i=clamp(Math.floor(s/10),0,n-1),t=clamp(s/10-i,0,1),p=a[Math.max(0,i-1)],q=a[i],r=a[i+1],u=a[Math.min(n,i+2)];return .5*(2*q+(r-p)*t+(2*p-5*q+4*r-u)*t*t+(3*q-p-3*r+u)*t*t*t)};
const gauss=(a,sig)=>{const r=Math.ceil(sig*3),w=[],n=a.length,o=new Float64Array(n);for(let k=-r;k<=r;k++)w.push(Math.exp(-k*k/(2*sig*sig)));
  for(let i=0;i<n;i++){let s=0,q=0;const m=Math.min(r,i,n-1-i);for(let k=-m;k<=m;k++){s+=a[i+k]*w[k+r];q+=w[k+r]}o[i]=s/q}return o}; // fönstret krymper mot ändarna så att de ligger kvar

// Minsta möjliga krökning inom vägens bredd, först grovt och sedan allt finare
function solve(d,K){
  const T=d.total,turns=d.turns||[];let e=null,out;
  for(const h of[10,5,H]){
    const n=Math.round(T/h)+1,x=new Float64Array(n),y=new Float64Array(n),nx=new Float64Array(n),ny=new Float64Array(n),lam=(h/20)**4,g=new Float64Array(n);
    for(let i=0;i<n;i++){const s=i*h;x[i]=cr(d.x,s);y[i]=cr(d.y,s);
      // vid en vändning går vägen tillbaka på sig själv: håll riktningen till vändpunkten
      let a=Math.max(0,s-10),b=Math.min(T,s+10);for(const t of turns){if(s<=t&&b>t)b=t;if(s>t&&a<t)a=t}
      let tx=cr(d.x,b)-cr(d.x,a),ty=cr(d.y,b)-cr(d.y,a);const L=Math.hypot(tx,ty);if(L<.01){nx[i]=nx[i-1]||0;ny[i]=ny[i-1]||0}else{nx[i]=-ty/L;ny[i]=tx/L}
      g[i]=e?(i%2?(e[i-1>>1]+e[Math.min(e.length-1,i+1>>1)])/2:e[Math.min(e.length-1,i>>1)]):0}
    const fix=new Uint8Array(n);for(const t of turns)for(let i=Math.max(0,Math.ceil((t-10)/h));i<=Math.min(n-1,(t+10)/h);i++){fix[i]=1;g[i]=-UT}
    const px=x.map((v,i)=>v+nx[i]*g[i]),py=y.map((v,i)=>v+ny[i]*g[i]);
    for(let it=0;it<(h===10?120:50);it++)for(let q=2;q<n-2;q++){const i=it%2?n-1-q:q;if(fix[i])continue;
      const gx=px[i-2]+px[i+2]-4*(px[i-1]+px[i+1])+6*px[i],gy=py[i-2]+py[i+2]-4*(py[i-1]+py[i+1])+6*py[i];
      const v=clamp(g[i]-1.4*(gx*nx[i]+gy*ny[i]+lam*g[i])/(6+lam),-K.B,K.B);g[i]=v;px[i]=x[i]+nx[i]*v;py[i]=y[i]+ny[i]*v}
    e=g;out={n,px,py}}
  return{n:out.n,e,x:gauss(out.px,1.3),y:gauss(out.py,1.3)}}

function build(d,kind){
  const K=KIND[kind]||KIND.road,S=solve(d,K),n=S.n;
  // Jämn fart längs linjen: innerkurvor och ojämna punkter i rutten ska inte synas som ryck framåt
  let X=S.x,Y=S.y,u=Float64Array.from({length:n},(_,i)=>i*H),e=S.e;
  for(let q=0;q<2;q++){
    const A=new Float64Array(n);for(let i=1;i<n;i++)A[i]=A[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]);
    const G=gauss(A,6),o=[X,Y,u,e].map(()=>new Float64Array(n));
    for(let i=0,j=0;i<n;i++){while(j<n-2&&A[j+1]<G[i])j++;const t=clamp((G[i]-A[j])/((A[j+1]-A[j])||1),0,1);[X,Y,u,e].forEach((a,k)=>o[k][i]=a[j]+(a[j+1]-a[j])*t)}
    X=gauss(o[0],.8);Y=gauss(o[1],.8);u=gauss(o[2],1);e=gauss(o[3],1.4)}
  const v=new Float64Array(n).fill(99),k=new Float64Array(n);
  for(let i=1;i<n-1;i++){const ax=(X[i+1]-X[i-1])/2,ay=(Y[i+1]-Y[i-1])/2,bx=X[i+1]-2*X[i]+X[i-1],by=Y[i+1]-2*Y[i]+Y[i-1];k[i]=(ax*by-ay*bx)/Math.max(1e-6,Math.hypot(ax,ay)**3);v[i]=Math.max(VMIN,Math.sqrt(K.a/Math.max(1e-5,Math.abs(k[i]))))}
  // bromsa i tid: farten före svängen får bara vara så hög att man hinner ner till svängens fart
  for(let i=n-2;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[i+1]*v[i+1]+2*K.br*H));
  return{n,X,Y,u,e,v,k,B:K.B,total:d.total}}

// Läge, riktning och krökning på linjen. Kubisk B-spline, så även krökningen (lutningen) ändras mjukt.
function at(L,s,lane=0){
  const f=clamp(s,0,L.total)/H,i=Math.min(L.n-2,Math.floor(f)),t=f-i,a=Math.max(0,i-1),b=i,c=i+1,d=Math.min(L.n-1,i+2),t2=t*t,t3=t2*t;
  const w0=(1-3*t+3*t2-t3)/6,w1=(4-6*t2+3*t3)/6,w2=(1+3*t+3*t2-3*t3)/6,w3=t3/6,d0=-(1-2*t+t2)/2,d1=(-4*t+3*t2)/2,d2=(1+2*t-3*t2)/2,d3=t2/2,q0=1-t,q1=3*t-2,q2=1-3*t,q3=t;
  const X=L.X,Y=L.Y,m=q=>q[a]*w0+q[b]*w1+q[c]*w2+q[d]*w3,m1=q=>q[a]*d0+q[b]*d1+q[c]*d2+q[d]*d3,m2=q=>q[a]*q0+q[b]*q1+q[c]*q2+q[d]*q3;
  const dx=m1(X),dy=m1(Y),l=Math.hypot(dx,dy)||1e-6,tx=dx/l,ty=dy/l,e=m(L.e),r=Math.min(1,e*e/(L.B*L.B)),o=lane*(1-.45*r); // det är trängre om plats där linjen går mot kanten
  return{x:m(X)-ty*o,y:m(Y)+tx*o,tx,ty,k:(dx*m2(Y)-dy*m2(X))/l**3,u:m(L.u),off:e+o}}
// högsta fart just här för att hinna ner till nästa sväng
function vmax(L,s){const f=clamp(s,0,L.total)/H,i=Math.min(L.n-2,Math.floor(f)),t=f-i;return L.v[i]+(L.v[i+1]-L.v[i])*t}
return{build,at,vmax,KIND}})();
if(typeof module!=='undefined')module.exports=LINE;
