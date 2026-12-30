// Online lobbies for the website. Firebase only introduces players to each other: it holds the lobby code and list.
// The game itself travels straight between devices (WebRTC). If two devices cannot reach each other that way,
// it goes through Firebase instead, a few times a second.
// All Game Hub games share one Firebase project. Its settings and database rules live in the killer-escape repo.
const Online=(()=>{
 const SDK='https://www.gstatic.com/firebasejs/10.13.2/',CONFIG='/killer-escape/firebase-config.json',BASE='games/scorchsworn';
 const ICE={iceServers:[{urls:['stun:stun.l.google.com:19302','stun:stun1.l.google.com:19302']}]};
 const SLOW=220,STALE=3*60e3,sleep=ms=>new Promise(r=>setTimeout(r,ms));
 let link=null,holds=0,changed=()=>{},seen=[],hosting=null,lob=null;
 const timed=(p,ms=10e3)=>Promise.race([p,sleep(ms).then(()=>{throw Error('The server did not answer')})]);
 const connect=()=>link||(link=(async()=>{const r=await fetch(CONFIG);if(!r.ok)throw Error('Online play is not set up');const cfg=await r.json(),[a,b,c]=await Promise.all(['app','auth','database'].map(n=>import(SDK+'firebase-'+n+'.js'))),app=a.initializeApp(cfg);return{A:b,auth:b.getAuth(app),D:c,db:c.getDatabase(app)}})().catch(e=>{link=null;throw e}));
 const at=(L,p)=>L.D.ref(L.db,p?BASE+'/'+p:'/'),put=(L,p,v)=>v===null?L.D.remove(at(L,p)):L.D.set(at(L,p),v),quiet=p=>p.catch(()=>{});
 /* The free plan allows 100 open connections across all games, so one is only kept while something needs it */
 const hold=async()=>{const L=await connect();if(++holds==1)L.D.goOnline(L.db);return L},release=async()=>{const L=await connect();if(--holds<=0){holds=0;L.D.goOffline(L.db)}};
 const who=async L=>{await L.auth.authStateReady();return(L.auth.currentUser||(await L.A.signInAnonymously(L.auth)).user).uid};
 const read=t=>{try{return typeof t=='string'?JSON.parse(t):null}catch(e){return null}};
 const gathered=pc=>pc.iceGatheringState=='complete'?0:Promise.race([sleep(2500),new Promise(r=>pc.addEventListener('icegatheringstatechange',()=>pc.iceGatheringState=='complete'&&r()))]);
 /* Shortens connection details to fit the database's message limit */
 const slim=(sdp,max)=>{const l=sdp.split('\r\n').filter(x=>!/^a=candidate:.* tcp /i.test(x));while(l.join('\r\n').length>max){let i=l.length-1;while(i>=0&&!l[i].startsWith('a=candidate'))i--;if(i<0)break;l.splice(i,1)}return l.join('\r\n')};
 const canRTC=()=>typeof RTCPeerConnection=='function'&&!Online.noRTC;
 /* watches a peer connection and calls lost() once if it dies after it was open */
 const guard=(c,lost)=>{let t=0;const end=()=>{clearTimeout(t);if(c.open&&!c.gone){c.gone=1;lost()}};c.ch.addEventListener('close',end);c.pc.addEventListener('connectionstatechange',()=>{const s=c.pc.connectionState;clearTimeout(t);if(s=='failed'||s=='closed')end();else if(s=='disconnected')t=setTimeout(end,8000)})};
 const send=(c,state)=>{if(c.ch.readyState=='open'&&c.ch.bufferedAmount<65536)try{c.ch.send(JSON.stringify({n:++c.n,p:state}))}catch(e){}};
 const take=(c,text)=>{const m=read(text);if(!m||!(m.n>c.last)||!m.p||typeof m.p!='object')return null;c.last=m.n;return m.p};

 async function host(name){const code=name.slice(3).toUpperCase(),L=await hold();let u;try{u=await timed(who(L));await timed(put(L,`rooms/${code}/hostUid`,u))}catch(e){release();throw e}
  const R=`rooms/${code}/`,con=new Map(),hs=[],offs=[],me0={peer:u,sameTab:true,presence:{}};let state={},shut=false;
  const peers=()=>[me0,...[...con].filter(([,c])=>c.data).map(([id,c])=>({peer:id,sameTab:false,presence:c.data}))],fire=(left=[])=>{const p=peers();for(const h of hs)h({peers:p,left})};
  const drop=id=>{const c=con.get(id);if(!c)return;con.delete(id);c.gone=1;if(c.pc)c.pc.close();quiet(put(L,R+'views/'+id,null));quiet(put(L,R+'moves/'+id,null));quiet(put(L,R+'members/'+id,null));if(c.data)fire([{peer:id}])};
  const slow=(id,c,now)=>{if(c.open||!now&&performance.now()-c.sent<SLOW)return;c.sent=performance.now();quiet(put(L,R+'views/'+id,JSON.stringify({sig:c.sig,d:state})))};
  const add=async(id,joined)=>{const c={joined,data:null,open:false,n:0,last:0,sent:0,sig:null,id:Math.random().toString(36).slice(2,8)};con.set(id,c);slow(id,c,1);if(!canRTC())return;
   try{const pc=c.pc=new RTCPeerConnection(ICE),ch=c.ch=pc.createDataChannel('game',{ordered:false,maxRetransmits:0});
    ch.onopen=()=>{if(con.get(id)!==c)return;c.open=true;quiet(put(L,R+'views/'+id,null));quiet(put(L,R+'moves/'+id,null))};ch.onmessage=e=>{const p=take(c,e.data);if(p){c.data=p;fire()}};guard(c,()=>{if(con.get(id)===c)drop(id)});
    await pc.setLocalDescription(await pc.createOffer());await gathered(pc);c.sig={id:c.id,sdp:slim(pc.localDescription.sdp,20000)};slow(id,c,1)}catch(e){console.warn('no direct link',e)}};
  const list=()=>quiet(put(L,`publicLobbies/${code}`,lob?{hostUid:u,hostName:String(lob.nm).slice(0,14),players:lob.n|0,quest:lob.m?1:0,updated:Date.now()}:null));
  /* the server tidies up if this device vanishes. Needed again after every reconnect */
  const arm=()=>{for(const p of[`publicLobbies/${code}`,R+'info',R+'views',R+'moves'])quiet(L.D.onDisconnect(at(L,p)).remove());quiet(put(L,R+'info',JSON.stringify({v:1})));if(lob)list()};
  offs.push(L.D.onValue(L.D.ref(L.db,'.info/connected'),s=>{if(s.val()&&!shut)arm()}));
  offs.push(L.D.onValue(at(L,R+'members'),s=>{const m=s.val()||{};for(const id in m){const c=con.get(id);if(c&&c.joined!==m[id].joined)drop(id);if(!con.has(id)&&con.size<6)add(id,m[id].joined)}for(const[id,c]of[...con])if(!m[id]&&!c.open)drop(id)}));
  offs.push(L.D.onValue(at(L,R+'moves'),s=>{const m=s.val()||{};for(const id in m){const c=con.get(id),v=read(m[id]);if(!c||!v||c.open)continue;if(v.sig&&c.pc&&v.sig.id==c.id&&!c.told){c.told=1;c.pc.setRemoteDescription({type:'answer',sdp:String(v.sig.sdp)}).catch(()=>{})}if(v.d&&typeof v.d=='object'){c.data=v.d;fire()}}}));
  const beat=setInterval(()=>lob&&list(),60e3);
  const room={async presence(p){Object.assign(state,p);me0.presence=state;for(const[id,c]of con)c.open?send(c,state):slow(id,c)},peers,onPeers:h=>hs.push(h),list,
   async leave(){if(shut)return;shut=true;hosting=null;lob=null;clearInterval(beat);offs.forEach(f=>f());for(const p of[`publicLobbies/${code}`,R+'info',R+'views',R+'moves'])quiet(L.D.onDisconnect(at(L,p)).cancel());for(const c of con.values()){c.gone=1;if(c.pc)c.pc.close()}con.clear();
    await quiet(timed(Promise.all([put(L,`publicLobbies/${code}`,null),...['info','members','views','moves'].map(p=>put(L,R+p,null))]),4000));await quiet(timed(put(L,R+'hostUid',null),4000));await release()}};
  return hosting=room}

 async function join(name){const code=name.slice(3).toUpperCase(),R=`rooms/${code}/`,L=await hold();let u,holding=true;const letGo=()=>{if(holding){holding=false;return release()}};
  const c={ch:null,pc:null,open:false,n:0,last:0,sent:0},hs=[],offs=[],mine0={peer:'',sameTab:true,presence:{}},host0={peer:'host',sameTab:false,presence:{}};let state={},sig=null,there=false,shut=false;
  try{u=await timed(who(L));mine0.peer=u;if(!(await timed(L.D.get(at(L,R+'info')))).val())throw Object.assign(Error('none'),{none:1});if((await timed(L.D.get(at(L,R+'hostUid')))).val()===u)throw Object.assign(Error('own'),{own:1});
   quiet(L.D.onDisconnect(at(L,R+'members/'+u)).remove());quiet(L.D.onDisconnect(at(L,R+'moves/'+u)).remove());await quiet(put(L,R+'moves/'+u,null));await timed(put(L,R+'members/'+u,{name:myName.slice(0,14)||'Friend',joined:Date.now()}))}catch(e){letGo();throw e}
  const peers=()=>there?[mine0,host0]:[mine0],fire=(left=[])=>{const p=peers();for(const h of[...hs])h({peers:p,left})},got=p=>{there=true;host0.presence=p;fire()},gone=()=>{if(shut)return;there=false;fire([{peer:'host'}])};
  const slow=now=>{if(c.open||shut||!now&&performance.now()-c.sent<SLOW)return;c.sent=performance.now();quiet(put(L,R+'moves/'+u,JSON.stringify({sig,d:state})))};
  const answer=async o=>{if(!canRTC()||sig&&sig.id==o.id||c.busy==o.id)return;c.busy=o.id;try{if(c.pc)c.pc.close();const pc=c.pc=new RTCPeerConnection(ICE);
    pc.ondatachannel=e=>{const ch=c.ch=e.channel,on=()=>{if(c.open)return;c.open=true;send(c,state);offs.splice(0).forEach(f=>f());setTimeout(letGo,3000)};ch.onmessage=e=>{on();const p=take(c,e.data);if(p)got(p)};guard(c,gone);ch.readyState=='open'?on():ch.onopen=on};
    await pc.setRemoteDescription({type:'offer',sdp:String(o.sdp)});await pc.setLocalDescription(await pc.createAnswer());await gathered(pc);sig={id:o.id,sdp:slim(pc.localDescription.sdp,2600)};slow(1)}catch(e){console.warn('no direct link',e)}};
  offs.push(L.D.onValue(at(L,R+'views/'+u),s=>{const v=read(s.val());if(!v||c.open)return;if(v.d&&typeof v.d=='object')got(v.d);if(v.sig)answer(v.sig)}));
  offs.push(L.D.onValue(at(L,R+'info'),s=>{if(!s.val()&&!c.open)setTimeout(()=>!c.open&&gone(),2500)}));
  return{async presence(p){Object.assign(state,p);mine0.presence=state;c.open?send(c,state):slow()},peers,onPeers:h=>hs.push(h),direct:()=>c.open,
   async leave(){if(shut)return;shut=true;c.gone=1;offs.splice(0).forEach(f=>f());if(c.pc)c.pc.close();if(holding){await quiet(timed(Promise.all([put(L,R+'moves/'+u,null),put(L,R+'members/'+u,null)]),4000));await letGo()}}}}

 /* the same shape as the room the prototype page gets from Claude, so net.js can use either */
 return{lazy:true,cap:9000,host,join,onPeers:f=>{changed=f},peers:()=>seen,
  async presence(p){if('lob'in p){const was=lob;lob=p.lob;if(hosting&&(lob||was))hosting.list()}},
  async refresh(){try{const L=await hold();try{await timed(who(L));const v=(await timed(L.D.get(at(L,'publicLobbies')))).val()||{};seen=Object.entries(v).filter(([,o])=>o&&Date.now()-o.updated<STALE).sort((a,b)=>b[1].updated-a[1].updated).map(([c,o])=>({peer:c,sameTab:false,presence:{lob:{c,nm:o.hostName,n:o.players,m:o.quest}}}))}finally{release()}Online.down=false}catch(e){Online.down=true}changed()}}})();
