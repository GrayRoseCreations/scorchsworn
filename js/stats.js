// Counts how well every weapon, spell, rune and armor piece does in a quest. track.js on the Game Hub sends it to the owner's sheet.
/* SRCT is the count sheet of whatever is dealing damage right now. Shots, spells, pools and helpers remember theirs as src */
let SRCT=null,RUNED=0;
const Stat=(()=>{
 let T=null;
 const on=()=>T&&!T.guest&&G&&G.T===T,big=k=>['brute','nest'].includes(FOE[k].role)||k=='mimic'||k=='pmimic';
 const NM={Primary:PRIM,Secondary:SEC,Spell:SPELL,Helm:HELM,Body:BODY,Shield:SHIELD};
 function rec(p,kind,item,rr){if(!on()||!p||!isP(p)||!item||item=='none')return null;rr=(rr||[]).filter(r=>r>=0);const key=[p.seat,kind,item,...[...rr].sort((a,b)=>a-b)].join();let r=T.recs.get(key);if(!r)T.recs.set(key,r={seat:p.seat,kind,item,rr,uses:0,shots:0,hits:0,kills:0,big:0,rk:0,dmg:0,ff:0,heal:0,block:0,cc:0,sec:0,deaths:0});return r}
 const pl=p=>T.pl[p.seat]||(T.pl[p.seat]={L:p.L,nm:p.seat,kills:0,dmg:0,taken:0,ff:0,heal:0,deaths:0,casts:0,potion:0,dive:0,reload:0,ignite:0,recall:0,by:{},foes:{},chief:0});
 const add=(o,k,n=1)=>o[k]=(o[k]||0)+n;
 const S={
  /* everything a player brought, so gear that is never used still shows up with zeros */
  kit(p){pl(p);const L=p.L;T.pl[p.seat].L=L;rec(p,'Primary',L.p,runesAt(L,0));rec(p,'Secondary',L.s,runesAt(L,2));S.wear(p,'h');S.wear(p,'b');S.wear(p,'sd');S.wear(p,'am');for(const k of L.sp)S.spell(p,k)},
  start(){T=G.T={recs:new Map(),pl:{},t0:0,Q:G.Q,G,seed:G.seed,lv:LV(),n:G.pl.length};SRCT=null;for(const p of G.pl)S.kit(p);open()},
  weapon(p){if(!on())return null;if(p.dem>0)return S.spell(p,'demon');if(p.slot=='h'&&p.heavy)return rec(p,'Spell',p.heavy.k,p.heavy.rs?p.heavy.rs.rr:0);const s=p.slot=='p';return rec(p,s?'Primary':'Secondary',s?p.L.p:p.L.s,runesAt(p.L,s?0:2))},
  spell(p,k){const i=p.L.sp.indexOf(k);return rec(p,'Spell',k,i<0?0:runesAt(p.L,11+i*2))},
  wear(p,k){return k=='am'?(runesAt(p.L,RAT.am,1)[0]>=0?rec(p,'Amulet','Amulet',runesAt(p.L,RAT.am,1)):null):rec(p,{h:'Helm',b:'Body',sd:'Shield'}[k],p.L[k],runesAt(p.L,RAT[k]))},
  cast(p,k){if(!on())return null;if(k=='recall'){pl(p).recall++;return null}pl(p).casts++;const r=S.spell(p,k);r.uses++;return r},
  n(p,k){if(on())pl(p)[k]++},
  /* around each player's attack: what they hold, and whether it went off */
  aim(p){if(!on())return null;if(!T.pl[p.seat])S.kit(p);SRCT=S.weapon(p);return{r:SRCT,cd:p.cd,aw:p.away,bm:p.beam,h:p.heavy&&p.heavy.ammo}},
  fired(p,a,dt){if(!a||!a.r)return;a.r.sec+=dt;if(p.cd>a.cd+.001||p.away&&!a.aw||p.beam&&!a.bm)a.r[a.r.kind=='Spell'?'shots':'uses']++},
  hit(f,d,X){if(!on())return;const n=Math.min(d,Math.max(0,f.hp));if(!SRCT)return;f.by=SRCT;SRCT.dmg+=n;if(d>3)SRCT.hits++;if(T.pl[SRCT.seat])T.pl[SRCT.seat].dmg+=n},
  kill(f,X){if(!on()||!SRCT)return;const b=big(f.k);SRCT.kills++;if(b)SRCT.big++;if(X||RUNED)SRCT.rk++;const q=T.pl[SRCT.seat];if(q){q.kills++;if(FOE[f.k].boss)q.chief++;add(q.foes,FOE[f.k].n)}},
  block(p,k,d){if(!on())return;const r=k=='shield'?S.spell(p,k):S.wear(p,k);if(r)r.block+=d},
  armor(p,d){if(!on())return;S.block(p,'h',d*HELM[p.L.h].dr);S.block(p,'b',d*BODY[p.L.b].dr)},
  runes(p,d){if(!on()||!(d>0))return;for(const k of['b','sd','h','am']){const r=S.wear(p,k);if(r&&r.rr.length){r.block+=d;return}}},
  hurt(p,d,el,att,self){if(!on())return;const q=pl(p);q.taken+=d;q.last=att?FOE[att.k].n:RIFTING?'Burning rift':SRCT&&self?(SRCT.seat==p.seat?'Own ':'Friend\u2019s ')+name(SRCT):el=='fire'?'Fire':'Other';if(SRCT&&self){SRCT.ff+=d;if(T.pl[SRCT.seat])T.pl[SRCT.seat].ff+=d}},
  death(p){if(!on())return;const q=pl(p);q.deaths++;add(q.by,q.last||'Other');const b=SRCT,r=S.weapon(p);SRCT=b;if(r)r.deaths++},
  heal(n){if(on()&&SRCT&&n>0){SRCT.heal+=n;if(T.pl[SRCT.seat])T.pl[SRCT.seat].heal+=n}},
  held(){if(SRCT)SRCT.cc++},
  /* a friend's device only knows its own part. The host adds the counts to the same row */
  guest(){T=G.T={guest:1,Q:G.Q,G,seed:G.seed,lv:LV(),L:me.L,seat:me.seat,n:G.pl.length,t:0};open()},
  watch(){if(T&&T.guest&&G.T===T){T.L=me.L;T.seat=me.seat;T.t=G.t;T.done=W.sites.filter(s=>s.done).length;T.of=W.sites.length;T.n=Math.max(T.n,G.pl.length)}},
  end(result,res){if(!T)return;const t=T;t.res=res;if(window.Track&&t.id)Track.end(result);T=null;SRCT=null},
  leave(){S.end('Quit')}};
 const name=r=>r.kind=='Amulet'?'Amulet':(NM[r.kind][r.item]||HEAVY[r.item]||{n:r.item}).n;
 const rn=r=>r>=0?runeName(r):'',cb=rr=>{const c=comboOf(rr[0]??-1,rr[1]??-1);return c<0?'':COMBO[c].n},r1=n=>Math.round(n*10)/10;
 const worn3=(L,kind,at,n=2)=>{const rr=runesAt(L,at,n);return{[kind+' Runes']:rr.filter(r=>r>=0).map(rn).join(' + '),[kind+' Combo']:cb(rr)}};
 const kit=L=>({Primary:PRIM[L.p].n,...worn3(L,'Primary',0),Secondary:SEC[L.s].n,...worn3(L,'Secondary',2),Helm:HELM[L.h].n,...worn3(L,'Helm',4),Body:BODY[L.b].n,...worn3(L,'Body',6),Shield:L.sd=='none'?'None':SHIELD[L.sd].n,...worn3(L,'Shield',8),'Amulet Rune':rn(runesAt(L,10,1)[0]),...Object.assign({},...L.sp.map((k,i)=>({['Spell '+(i+1)]:SPELL[k].n,...worn3(L,'Spell '+(i+1),11+i*2)}))),Cape:(CAPEK[L.cp]||{n:''}).n});
 const list=o=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,n])=>k+' '+n).join(', ');
 const where=Q=>({Territory:TERR[Q.t].n,Region:TERR[Q.t].regions[Q.r],Quest:Q.n,Tasks:Q.tasks.map(k=>TASK[k.k](Q.t)+(k.n>1?' x'+k.n:'')).join(', '),Difficulty:Q.d});
 /* how far the quest got */
 const stage=(t,done,of)=>{const g=t.G.gate;return g&&g.st==2?'Portal open':g&&g.st==1?'Holding for the portal':g&&g.st==.5?'All tasks done':done?done+' of '+of+' tasks':'No tasks done'};
 function mine(){const o=[];for(const O of[PRIM,SEC,HELM,BODY,SHIELD])for(const k in O)if(PRICE[k]&&prof.own[k])o.push(O[k].n);for(const k of PICKS)if(PRICE[k]&&prof.own[k])o.push(SPELL[k].n);return{Level:0,'Gold Saved':prof.gold,'Runes Known':[...prof.runes].filter(q=>q=='1').length,'Combos Found':Object.keys(prof.cmb).length,'Quests Won Before':Object.keys(prof.done).length,'Bought Items':o.join(', '),Upgrades:UPS.filter(u=>prof.up[u.k]).map(u=>u.n+' '+prof.up[u.k]).join(', ')}}
 function open(){if(!window.Track)return;const t=T,Q=t.Q,own=mine();own.Level=t.lv;t.id='SW'+t.seed.toString(36)+'-'+(Net.role=='solo'?Track.player.slice(0,5)+Math.floor(performance.now()/1000).toString(36):Net.code);
  const secs=()=>t.guest?t.t:t.G.t,sites=()=>t.guest?[t.done|0,t.of|0]:[t.map.sites.filter(s=>s.done).length,t.map.sites.length];if(!t.guest)t.map=W;
  const seat=()=>t.guest?t.seat:me.seat,mode=()=>t.n>1?'Online':'Solo';
  Track.begin({id:t.id+'-p'+seat(),sum:()=>{const[d,o]=sites();return{Mode:mode(),Level:own.Level,Difficulty:Q.d,Reached:`Difficulty ${Q.d}, ${stage(t,d,o).toLowerCase()}`,Score:t.guest?'':(t.pl[0]||{kills:0}).kills,People:t.n,Bots:0}},
   rows:(result,{player})=>{const[d,o]=sites(),r=t.res||{},end={Result:result,...where(Q),Party:t.n,Minutes:r1(secs()/60),'Tasks Done':d,'Tasks Total':o,Reached:stage(t,d,o)};
    if(t.guest)return[['Log Scorchsworn Quests',t.id+'-'+seat(),{Player:player,Role:'Guest',...own,...(result=='Quit'||result=='Left'?end:{Result:result}),...kit(t.L),XP:r.xp|0,Gold:r.gold|0},1]];
    const out=[];for(const s in t.pl){const q=t.pl[s],host=s==0;out.push(['Log Scorchsworn Quests',t.id+'-'+s,{...(host?{Player:player,Role:t.n>1?'Host':'Solo',...own,XP:r.xp|0,Gold:r.gold|0}:{Role:'Guest'}),...(t.G.pl.some(p=>p.seat==s)?end:{...where(Q),Party:t.n}),...kit(q.L),Kills:q.kills,'Champion Kills':q.chief,'Team Kills':t.G.kills,Damage:Math.round(q.dmg),'Damage Taken':Math.round(q.taken),'Damage To Own Side':Math.round(q.ff),Healing:Math.round(q.heal),Deaths:q.deaths,'Killed By':list(q.by),'Monsters Killed':list(q.foes),'Lives Left':t.G.lives,'Spells Cast':q.casts,'Potions Drunk':q.potion,Dives:q.dive,Reloads:q.reload,'Runes Ignited':q.ignite,'Friends Recalled':q.recall,'Relics Out':host?(r.rel||[]).map(k=>RELICS[k]).join(', '):'','Runes Learned':(r.run||[]).map(rn).join(', ')},host?0:1])}
    let i=0;for(const r of t.recs.values()){const L=t.pl[r.seat].L;const had=[L.p,L.s,L.h,L.b,L.sd,...L.sp,'Amulet'].includes(r.item);out.push(['Log Scorchsworn Items',t.id+'-i'+i++,{Quest:t.id+'-'+r.seat,Result:result,Difficulty:Q.d,Territory:TERR[Q.t].n,Kind:r.kind,Item:name(r),'Rune 1':rn(r.rr[0]),'Rune 2':rn(r.rr[1]),Combo:cb(r.rr),Brought:had?'Yes':'Found',Used:r.uses||r.shots||r.kills||r.dmg||r.block||r.heal||r.cc?'Yes':'No',Uses:r.uses,Shots:r.shots,Hits:r.hits,Kills:r.kills,'Big Kills':r.big,'Rune Kills':r.rk,Damage:Math.round(r.dmg),'Damage To Own Side':Math.round(r.ff),Healing:Math.round(r.heal),Blocked:Math.round(r.block),'Stuns And Slows':r.cc,'Seconds Held':Math.round(r.sec),'Deaths Holding It':r.deaths}])}
    return out}})}
 return S})();
