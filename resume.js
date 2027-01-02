/* Passet överlever att sidan laddas om.
   1. Under passet spärras dra ned för att uppdatera (Bluefy, Safari, Chrome).
   2. pack/unpack gör om ett pågående pass (R) till ren data och tillbaka, så att app.js kan spara det löpande i spin-live.
   Ändras R på ett sätt som gör gamla sparade pass obrukbara: höj LIVEV i app.js. */
const RESUME=(()=>{
// Byggs upp på nytt när passet startas igen, eller gäller bara den sida som laddades om
const SKIP=new Set(['d','me','ai','all','marks','live','rec','steep','turns','TT','ghost','main','GR','J','ev','px','video','sOff','gl','buddy']);
const RSKIP=new Set(['v3d','trace']); // trace på en ryttare är spökcyklistens spår
const plain=v=>Array.isArray(v)||Object.getPrototypeOf(v)===Object.prototype;

function pack(R){
  const at=new Map();R.all.forEach((r,i)=>at.set(r,{$a:i}));(R.marks||[]).forEach((m,i)=>at.set(m,{$m:i}));
  // ryttare och spurtpriser pekar på varandra, så de skrivs som nummer
  const enc=v=>v===null||typeof v!=='object'?(typeof v==='function'?undefined:v):at.get(v)||(!plain(v)?undefined:Array.isArray(v)?v.map(enc):obj(v));
  const obj=(o,skip)=>{const q={};for(const k in o)if(!skip||!skip.has(k)){const v=enc(o[k]);if(v!==undefined)q[k]=v}return q};
  const r1=x=>Math.round(x*10)/10;
  return{kind:R.kind,id:R.id,ev:R.ev&&{...R.ev},s:obj(R,SKIP),all:R.all.map(r=>obj(r,RSKIP)),marks:(R.marks||[]).map(m=>obj(m)),live:obj(R.live||{}),
    rec:R.rec.map(r=>[r[0],r[1],r[2],r[3],r1(r[4]),r1(r[5]),Math.round(r[6]*100)/100])}}

// R är ett nystartat pass av samma sort. Objekten fylls på plats, eftersom loppets funktioner håller i dem.
function unpack(R,o){
  if(o.all.length!==R.all.length||o.marks.length!==(R.marks||[]).length)throw Error('Det sparade passet passar inte banan');
  const dec=v=>v===null||typeof v!=='object'?v:Array.isArray(v)?v.map(dec):'$a'in v?R.all[v.$a]:'$m'in v?R.marks[v.$m]:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,dec(x)]));
  const fill=(t,s,skip)=>{for(const k in t)if(!(k in s)&&typeof t[k]!=='function'&&!(skip&&skip.has(k)))delete t[k];for(const k in s)t[k]=dec(s[k])};
  o.all.forEach((r,i)=>fill(R.all[i],r,RSKIP));o.marks.forEach((m,i)=>fill(R.marks[i],m));
  for(const k in o.live)fill(R.live[k],o.live[k]);
  fill(R,o.s,SKIP);R.rec=o.rec}

/* --- dra ned för att uppdatera ---
   overscroll-behavior i CSS räcker i Chrome och nyare Safari. Bluefy har en egen uppdatering ovanpå sidan, så där
   måste själva fingerrörelsen stoppas. Rutor som går att rulla (ställningen, sifferpanelen, resultatet) rullar som vanligt. */
const busy=()=>['ride','summary','resume'].some(k=>!document.getElementById(k).classList.contains('hide'));
let x0=0,y0=0;
document.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
document.addEventListener('touchmove',e=>{
  if(!e.cancelable||e.touches.length>1||!busy())return;
  const dx=e.touches[0].clientX-x0,dy=e.touches[0].clientY-y0;if(Math.abs(dx)>Math.abs(dy))return;
  for(let el=e.target;el&&el.nodeType===1&&el!==document.body;el=el.parentElement){
    if(el.scrollHeight<=el.clientHeight+1||!/auto|scroll/.test(getComputedStyle(el).overflowY))continue;
    if(dy>0?el.scrollTop>0:el.scrollTop+el.clientHeight<el.scrollHeight-1)return}
  e.preventDefault()},{passive:false});

return{pack,unpack}})();
