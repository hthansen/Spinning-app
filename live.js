/* Livelopp: rummet där telefonerna träffas. Firebase Realtime Database, bara adressen behövs (den är inte hemlig).
   Reglerna för databasen ligger i firebase-rules.json. Tom adress = funktionen är dold i appen. */
const LIVE_DB='';
const LiveNet=(()=>{
  const SDK='https://cdn.jsdelivr.net/npm/firebase@13.5.1/',ABC='ABCDEFGHJKLMNPQRSTUVWXYZ23456789',DAY=864e5;
  let db=null,loading=null,offset=0,online=false;
  const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('nät'))};document.head.appendChild(s)});
  const ls=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null};
  const rnd=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>ABC[x%32]).join('');
  let myId=ls('spin-live-id');if(!/^[A-Z2-9]{12}$/.test(myId||'')){myId=rnd(12);ls('spin-live-id',myId)}
  const load=()=>loading||(loading=(async()=>{
    if(!window.firebase)await script(SDK+'firebase-app-compat.js');
    if(!firebase.database)await script(SDK+'firebase-database-compat.js');
    db=firebase.initializeApp({databaseURL:LIVE_DB}).database();
    db.ref('.info/serverTimeOffset').on('value',s=>offset=s.val()||0);
    db.ref('.info/connected').on('value',s=>{online=!!s.val();if(room)room._conn()});
  })().catch(e=>{loading=null;throw e}));
  const timeout=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('nät')),ms))]);
  const now=()=>Date.now()+offset,STAMP=()=>firebase.database.ServerValue.TIMESTAMP;
  let room=null;
  const cleanCode=t=>String(t||'').toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);

  async function create(cfg){
    await load();
    // städa bort egna rum som är äldre än ett dygn
    let old=[];try{old=JSON.parse(ls('spin-live-old')||'[]')}catch(e){}
    old=old.filter(o=>{if(Date.now()-o.t<DAY*1.1)return true;db.ref('live/'+o.c).remove().catch(()=>{});return false});
    const code=rnd(6);
    await timeout(db.ref(`live/${code}/cfg`).set({ts:STAMP(),j:JSON.stringify(cfg)}),12000);
    old.push({c:code,t:Date.now()});ls('spin-live-old',JSON.stringify(old.slice(-50)));
    return code}

  async function join(code,name,src,check){
    await load();leave();
    const ref=db.ref('live/'+code),mine=ref.child('p/'+myId);
    const r={code,id:myId,ref,ps:{},host:'',st:0,ai:'',cfg:null,onchange:null,now,online:()=>online,seen:0,
      // deltagarna i den ordning de gick med
      list(){return Object.entries(r.ps).map(([id,p])=>({id,...p})).filter(p=>typeof p.n==='string'&&typeof p.i==='number').sort((a,b)=>a.i-b.i||(a.id<b.id?-1:1))},
      leader(){const l=r.list().filter(p=>p.on);return l.length?l[0].id:''},
      set(o){mine.update(o).catch(()=>{})},
      pos(s){if(online)mine.child('s').set(s).catch(()=>{})},
      sendAI(s){if(online)ref.child('ai').set(s).catch(()=>{})},
      setHost(id){ref.child('host').set(id).catch(()=>{})},
      claim(from){return ref.child('host').transaction(c=>(c||'')===(from||'')?myId:undefined,null,false).then(x=>x.committed,()=>false)},
      start(v){ref.child('st').set(v).catch(()=>{})},
      _conn(){if(online&&r.in){mine.child('on').onDisconnect().set(false);mine.child('on').set(true).catch(()=>{})}if(r.onchange)r.onchange()}};
    await timeout(new Promise((ok,no)=>ref.on('value',s=>{const v=s.val()||{};
      if(v.cfg&&!r.cfg)try{r.cfg=JSON.parse(v.cfg.j)}catch(e){}
      r.ps=v.p||{};r.host=typeof v.host==='string'?v.host:'';r.st=typeof v.st==='number'?v.st:0;r.ai=typeof v.ai==='string'?v.ai:'';
      ok();if(r.in&&r.onchange)r.onchange()},no)),12000).catch(e=>{ref.off();throw e});
    try{const had=r.ps[myId];
      if(!r.cfg)throw new Error('kod');
      if(had&&had.f!=null)throw new Error('slut');
      if(r.st>0&&!had)throw new Error('startat');
      if(!had&&r.list().length>=8)throw new Error('fullt');
      check(r);
      r.back=!!(had&&had.s&&r.st>0);
      await timeout(mine.update({n:name.slice(0,24),src,on:true,r:false,x:null,...(had?{}:{i:STAMP()})}),12000);
    }catch(e){ref.off();throw e}
    r.in=true;room=r;mine.child('on').onDisconnect().set(false);
    return r}
  // Lämna rummet. I lobbyn försvinner man helt, under loppet ligger resultatet kvar.
  function leave(){const r=room;if(!r)return;room=null;r.in=false;r.onchange=null;r.ref.off();const m=r.ref.child('p/'+myId);m.child('on').onDisconnect().cancel();
    if(r.st===0)m.remove().catch(()=>{});else m.child('on').set(false).catch(()=>{})}
  return{ready:!!LIVE_DB,create,join,leave,cleanCode,get room(){return room}}
})();
