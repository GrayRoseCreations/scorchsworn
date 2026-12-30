// What runes do. Everything here runs on the host's device, like the rest of the rules.
/* RC = the runes behind the hit being dealt right now. DOER = who is dealing it. ATT = the monster that is attacking */
let RC=null,DOER=null,ATT=null;
const every=(p,k,s)=>{p.T=p.T||{};if((p.T[k]||0)>G.t)return false;p.T[k]=G.t+s;return true},later=(t,fn)=>{const b=SRCT;(G.later=G.later||[]).push({t,fn:()=>{SRCT=b;fn()}})};
const inR=(x,y,r)=>G.foes.filter(f=>!f.dead&&Math.hypot(f.x-x,f.y-4-y)<r+FOE[f.k].r),isFoe=o=>!isP(o)&&!o.mn&&!o.el&&FOE[o.k],holyFoe=f=>isFoe(f)&&[1,2].includes(FOE[f.k].t);
/* a rune set: b Bound elements, w Wild elements, c the combo's name, m its strength */
const chaosEl=()=>R()*(NE-1)|0,settle=r=>r<0?r:r>>1==EI.chaos?chaosEl()*2+(r&1):r;
function rset(rs,k,own){const a=rs.filter(r=>r>=0);if(!a.length)return null;const ci=comboOf(rs[0],rs[1]),c=ci<0?null:COMBO[ci],q=a.map(settle);return{k,own,b:q.filter(r=>!wild(r)).map(r=>elOf(r).k),w:q.filter(wild).map(r=>elOf(r).k),c:c&&!c.pure?c.n:'',m:c&&c.pure?1.5:1,n:0,rr:rs}}
/* the runes in the weapon a player is holding. Chaos picks again each time they ignite */
function weapRunes(p){if(p.slot=='h'&&p.heavy)return p.heavy.rs||null;const k=wkey(p);if(WANDS.includes(k))return null;const key=p.slot+k+String(p.L.r).substr(RAT[p.slot]||0,2)+(p.igN||0);if(p.rsK!==key){p.rsK=key;p.rs=rset(runesAt(p.L,RAT[p.slot]),'w',p)}return p.rs}
const hasRunes=p=>p.slot!='h'&&!WANDS.includes(wkey(p))&&runesAt(p.L,RAT[p.slot]).some(r=>r>=0);
const spellRunes=(p,k)=>{const i=p.L.sp.indexOf(k);return i<0?null:rset(runesAt(p.L,11+i*2),'s',p)};
/* armor: what is worn, worked out once and kept */
function AR(p){const s=String(p.L.r||NORUNE),key=s+(G?G.id:0);if(p.arK===key)return p.ar;const A={res:{},body:{},helm:{},am:{},at:{},c:new Set()},seed=rng((G?G.id:1)*31+p.seat*7),fix=r=>r>>1==EI.chaos?(seed()*(NE-1)|0)*2+(r&1):r;
 for(const[k,cap,to]of[['b',.4,'body'],['sd',.4,'body'],['h',.2,'helm']]){const rs=runesAt(p.L,RAT[k]),ci=comboOf(rs[0],rs[1]),c=ci<0?null:COMBO[ci],m=c&&c.pure?1.5:1;if(c&&!c.pure){A.c.add(c.n);A.at[c.n]=k}for(const r of rs)if(r>=0){const q=fix(r),e=elOf(q).k;wild(q)?A[to][e]=Math.max(A[to][e]||0,m):A.res[e]=1-(1-(A.res[e]||0))*(1-cap*m)}}
 const a=runesAt(p.L,RAT.am,1)[0];if(a>=0){const q=fix(a);A.am[wild(q)?'w':'b']=elOf(q).k}p.arK=key;return p.ar=A}
const wb=(p,e)=>p&&AR(p).body[e]||0,wh=(p,e)=>p&&AR(p).helm[e]||0,wm=(p,e)=>!!p&&AR(p).am.w==e,worn=(p,n)=>!!p&&AR(p).c.has(n);
/* ---- things that can happen to a monster ---- */
function cc(f,k,t){if(!isFoe(f)||f.dead)return false;const T=FOE[f.k];if(T.role=='nest')return false;if(!(f[k]>0))Stat.held();f[k]=Math.max(f[k]||0,t*(T.boss?.35:T.role=='brute'?.6:1));return true}
const own2=p=>p||me;
function poison(f,p,n=1){if(!isFoe(f)||FOE[f.k].role=='nest')return;const q=f.ps||(f.ps={n:0,t:0});q.n=Math.min(5,q.n+n);q.t=Math.max(q.t,5*(wm(p,'poison')?1.5:1));q.p=p;q.on=worn2(p,'Corrosion')}
const worn2=(p,n)=>!!(RC&&RC.c==n)||!!(p&&p.rs&&p.ign&&p.rs.c==n);
const slowF=(f,t,p)=>{if(isFoe(f)&&!(f.slow>0))Stat.held();if(isFoe(f))f.slow=Math.max(f.slow,t*(wm(p,'ice')?1.5:1))},sleepF=(f,t,p)=>cc(f,'zz',t*(wm(p,'dream')?2:1)),burnF=(f,t,p)=>{if(isFoe(f)&&FOE[f.k].role!='nest')f.burn=Math.max(f.burn,t*(wm(p,'fire')?2:1))};
function deal(o,d,el,p){if(o.dead||isP(o)&&o===p&&el!='blood')return;const k=RC,b=DOER;RC=null;DOER=p||b;RUNED++;hurtAny(o,isP(o)?d*.3:d,el,true);RUNED--;RC=k;DOER=b}
function healP(p,n){if(p.dead||p.out||p.hp>=100)return;Stat.heal(Math.min(100-p.hp,n));p.hp=Math.min(100,p.hp+n*(1+.25*wb(p,'radiant')))}
const pool=(e,x,y,r,t,p,o)=>{if(sol(x,y+1))return;const same=G.zones.find(z=>z.k=='pool'&&z.e==EI[e]&&Math.hypot(z.x-x,z.y-y)<Math.min(z.r,r)*.6);if(same){same.t=Math.max(same.t,Math.min(t,same.T));return same}if(G.zones.length>22)return;const z={id:uid++,k:'pool',e:EI[e],x,y,r,t,T:t,cd:0,own:own2(p),src:SRCT,...o};G.zones.push(z);return z};
function ghost(p,x,y,l=10){p=own2(p);if(G.min.filter(m=>m.gh&&m.own==p.seat).length>5||p.out)return;const m=addMin('ghost',x,y,p,{hp:wm(p,'necro')?20:16,dmg:9,sp:80,role:'melee',r:4,l,gh:1});ev('p',x,y-6,'a',10,40);return m}
const missile=(p,x,y,a,d=11,o)=>shoot({x,y:y-5,vx:Math.cos(a)*170,vy:Math.sin(a)*170,d,k:'missile',own:p,home:1,l:1.1,mis:1,...o});
const skyBolt=(x,y,d,p,r=16)=>{ev('b',x+6,y-120,x,y);ev('s','bolt');for(const f of inR(x,y,r))deal(f,d,'bolt',p)};
const icy=(x,y,r,t)=>{const n=Math.ceil(r*r/34);for(let i=0;i<n;i++){const a=R()*TAU,d=Math.sqrt(R())*r;groundIce(x+Math.cos(a)*d,y+Math.sin(a)*d*.85,t*(.7+R()*.6))}},pullTo=(o,x,y,d)=>knock(o,Math.atan2(y-o.y,x-o.x),Math.min(d,Math.max(0,Math.hypot(x-o.x,y-o.y)-5)));
const shards=(p,x,y,n,d)=>{for(let i=0;i<n;i++){const a=i/n*TAU+R()*.3;shoot({x:x+Math.cos(a)*5,y:y-5+Math.sin(a)*5,vx:Math.cos(a)*230,vy:Math.sin(a)*230,d,k:'shard',el:'metal',own:p,l:.28})}ev('s','swing')};
/* loot slides to a point */
const lootTo=(x,y,r)=>{for(const d of G.drops)if(d.k!='chest'&&d.k!='copen'&&Math.hypot(d.x-x,d.y-y)<r){const a=Math.atan2(y-d.y,x-d.x),l=Math.min(26,Math.hypot(d.x-x,d.y-y));d.x+=Math.cos(a)*l;d.y+=Math.sin(a)*l}};
/* ---- Bound on a weapon: every hit. m is 1, or 1.5 in a pure pair ---- */
const TB={
 fire(o,p,m){burnF(o,2.4*m,p);if(isP(o))setBurn(o,1);if(R()<.22*m)groundFire(o.x,o.y+1,1.6)},
 earth(o,p,m,X){if(X.n%3==0&&cc(o,'stun',.9*m)){ev('p',o.x,o.y,'d',8);ev('s','hit')}},
 water(o,p,m){cc(o,'we',6*m);if(!isFoe(o))o.burn=0;ev('p',o.x,o.y-6,'i',3)},
 air(o,p,m){knock(o,p?Math.atan2(o.y-p.y,o.x-p.x):0,3*m)},
 bolt(o,p,m,X,d){let b=66,t=null;for(const f of G.foes)if(f!==o&&!f.dead){const e=dist(f,o);if(e<b){b=e;t=f}}if(t&&every(own2(p),'jump',.12)){ev('b',o.x,o.y-6,t.x,t.y-6);deal(t,Math.max(6,d*.4*m),'bolt',p)}},
 thunder(o,p,m){if(isFoe(o)){o.wind=0;o.blow=0;if(o.cd<.6)o.cd=.6;cc(o,'stun',.3*m)}},
 necro(o,p,m){if(o.dead&&p)healP(p,4*m)},
 light(o,p,m){if(R()<.2*m)cc(o,'bl',2.4)},
 radiant(){},
 shadow(o,p,m){if(R()<.16*m)cc(o,'fr',2.2)},
 arcane(o,p,m,X){if(p&&X.n%3==0)missile(p,p.x,p.y,p.a+(R()-.5)*.6,11*m,{ch2:1})},
 poison(o,p,m){poison(o,p,m>1&&R()<.5?2:1)},
 acid(o,p,m){cc(o,'ac',4*m)},
 magnet(){},
 ice(o,p,m,X){slowF(o,1.6*m,p);if(X.n%3==0&&cc(o,'stun',.7*m)){o.fz=1;ev('p',o.x,o.y-5,'i',8)}},
 blood(){},
 time(o,p,m){slowF(o,1.2*m,p);if(p)p.cd*=1-.25*m},
 vine(o,p,m,X){if(X.n%3==0)cc(o,'rt',1.3*m)},
 spirit(o,p,m,X){if(p&&X.n%5==0)ghost(p,o.x,o.y+6,8*m)},
 mirror(o,p,m,X,d){if(R()<.25*m&&!o.dead){ev('p',o.x,o.y-6,'a',6);deal(o,d,'',p)}},
 dream(o,p,m){if(R()<.17*m&&!o.dead)sleepF(o,3,p)},
 sound(o,p,m){if(isFoe(o))for(const f of inR(o.x,o.y,46*m))if(f!==o&&R()<.5){f.tg=o;f.tgT=3}},
 metal(o,p,m){knock(o,p?Math.atan2(o.y-p.y,o.x-p.x):0,5*m)},
 rift(o,p,m,X){if(X.n%5==0)pool('rift',o.x,o.y+2,13*m,1.4,p,{foe:1})}};
/* ---- Wild: a burst of the element at a spot. pw scales it ---- */
function wildAt(e,x,y,r,d,p,pw=1,deep){p=own2(p);const near=inR(x,y,r),pals=live().filter(q=>q!==p&&Math.hypot(q.x-x,q.y-4-y)<r+3),hit=(k=1,el=e)=>{for(const f of near)deal(f,d*k,el,p);for(const q of pals)deal(q,d*k,el,p);for(const m of G.min)if(m.own!=p.seat&&Math.hypot(m.x-x,m.y-y)<r)deal(m,d*k*.4,el,p);for(const w of[...G.walls])if(w.c.some(c=>Math.hypot(c%W.n*C+4-x,(c/W.n|0)*C+4-y)<r*.8))hurtWall(w,d*.5)};
 ev('w',EI[e],x,y,r);
 switch(e){
 case'fire':hit();for(const f of near)burnF(f,3*pw,p);for(const q of pals)setBurn(q,1);igniteAt(x,y,r*.7);for(let i=0;i<4*pw;i++)groundFire(x+(R()-.5)*r*1.3,y+(R()-.5)*r,2);break;
 case'earth':hit();for(const f of near)cc(f,'stun',1.2*pw);ev('k',x,y);ev('q',3);break;
 case'water':hit(.7);for(const f of near){cc(f,'we',6);if(!f.dead)knock(f,Math.atan2(f.y-y,f.x-x),16*pw)}chill(x,y,r);break;
 case'air':hit(.7);for(const f of near)if(FOE[f.k].role!='brute'){cc(f,'stun',.8*pw);knock(f,R()*TAU,14)}break;
 case'bolt':{const t=near[0];ev('b',x+5,y-120,x,y);hit(.8);if(t)chain(t.x,t.y-6,t,2,d*.5,null);else ev('s','bolt');break}
 case'thunder':hit(.7);for(const f of near)cc(f,'stun',1.7*pw);ev('s','thunder');ev('q',3);break;
 case'necro':hit(.6);for(const b of G.bodies.filter(b=>Math.hypot(b.x-x,b.y-y)<r*1.6).slice(0,4)){G.bodies.splice(G.bodies.indexOf(b),1);ev('x',b.id);ev('p',b.x,b.y,'n',14,70);for(const f of inR(b.x,b.y,24))deal(f,26*pw,'necro',p)}break;
 case'light':hit(.6);for(const f of near)cc(f,'bl',3.5*pw);break;
 case'radiant':hit();for(const q of live())if(Math.hypot(q.x-x,q.y-y)<r*1.4){healP(q,10*pw);ev('p',q.x,q.y-6,'g',6)}break;
 case'shadow':hit(.5);pool('shadow',x,y,r*1.1,5*pw,p);break;
 case'arcane':hit(.4);for(let i=-2;i<=2;i++)missile(p,x,y,(DOER&&DOER===p?p.a:R()*TAU)+i*.4,10*pw);break;
 case'poison':hit(.4,'poison');for(const f of near)poison(f,p,2);pool('poison',x,y,r*.95,5*pw,p);break;
 case'acid':hit(.8);for(const f of near){cc(f,'ac',5*pw);if(FOE[f.k].role=='nest')deal(f,d,'acid',p)}for(const w of[...G.walls])if(Math.hypot(w.x-x,w.y-y)<r+16)hurtWall(w,40*pw);pool('acid',x,y,r*.7,3*pw,p);break;
 case'magnet':hit(.6);for(const f of inR(x,y,r*2))if(FOE[f.k].role!='brute')pullTo(f,x,y,34*pw);lootTo(x,y,r*3);break;
 case'ice':hit(.7);for(const f of near)slowF(f,3*pw,p);icy(x,y,r,6*pw);chill(x,y,r);ev('s','ice');break;
 case'blood':if(p.hp>10&&!p.dead){p.hp-=8;ev('p',p.x,p.y-6,'b',8)}hit(2*pw);break;
 case'time':hit(.5);pool('time',x,y,r*1.25,4*pw,p);break;
 case'vine':hit(.7);for(const f of near)cc(f,'rt',2.6*pw);pool('vine',x,y,r,2.6*pw,p);break;
 case'spirit':hit(.4);for(let i=0;i<3*pw;i++)ghost(p,x+(R()-.5)*20,y+(R()-.5)*14,8);break;
 case'mirror':hit(.8);if(!deep)later(.5,()=>wildAt('mirror',x,y,r,d*.8*pw,p,1,1));break;
 case'dream':hit(.2);for(const f of near)sleepF(f,3*pw,p);pool('dream',x,y,r,2.5*pw,p);break;
 case'sound':hit(.5);for(const f of inR(x,y,130*pw))if(cc(f,'lt',3))f.lu={x,y};ev('s','horn');break;
 case'metal':hit(.5);shards(p,x,y,Math.round(9*pw),14);break;
 case'rift':hit(.6);pool('rift',x,y,r*.7,1.8*pw,p);ev('s','rift');break;
 default:wildAt(EL[chaosEl()].k,x,y,r,d,p,pw,deep)}}
/* Wild on a spell: something extra where it goes off, softer than on a weapon */
function wildSpell(rs,x,y,r){if(!rs)return;const p=rs.own,k=RC;RC=null;for(const e of rs.w){const near=inR(x,y,r);switch(e){case'fire':for(let i=0;i<4;i++)groundFire(x+(R()-.5)*r*1.4,y+(R()-.5)*r,2);break;case'bolt':if(near[0])chain(x,y-6,near[0],1,14*rs.m,null);break;case'light':for(const f of near)cc(f,'bl',2*rs.m);break;case'water':for(const f of near){cc(f,'we',5);knock(f,Math.atan2(f.y-y,f.x-x),9*rs.m)}chill(x,y,r);break;case'thunder':for(const f of near)cc(f,'stun',1*rs.m);break;case'shadow':pool('shadow',x,y,r,3*rs.m,p);break;case'poison':pool('poison',x,y,r*.8,3.5*rs.m,p);break;case'acid':for(const f of near)cc(f,'ac',4*rs.m);break;case'magnet':for(const f of inR(x,y,r*1.6))if(FOE[f.k].role!='brute')pullTo(f,x,y,16*rs.m);break;case'ice':for(const f of near)slowF(f,2*rs.m,p);icy(x,y,r*.8,4);break;case'time':pool('time',x,y,r,2.5*rs.m,p);break;case'vine':for(const f of near)cc(f,'rt',1.6*rs.m);break;case'spirit':ghost(p,x,y,8*rs.m);break;case'dream':for(const f of near)sleepF(f,2*rs.m,p);break;case'sound':for(const f of inR(x,y,100))if(cc(f,'lt',2*rs.m))f.lu={x,y};break;case'metal':shards(p,x,y,6,10*rs.m);break}}
 if(rs.c&&CWEAP[rs.c]&&CWEAP[rs.c].ch&&every(p,'sc'+rs.c,.4))CWEAP[rs.c].ch(x,y,p,rs,inR(x,y,r)[0]);RC=k}
/* ---- named combos on weapons and spells. hit: each hit. ch: a charged attack, or where a spell lands ---- */
const CWEAP={
 'Magma':{hit(o,p){if(every(p,'magma',.6))pool('fire',o.x,o.y+2,15,3,p,{lava:1})}},
 'Scald':{hit(o,p){if(every(p,'scald',1.2)){ev('w',EI.water,o.x,o.y,26);for(const f of inR(o.x,o.y,24)){deal(f,10,'fire',p);burnF(f,2,p)}p.hid=Math.max(p.hid,1.2)}}},
 'Firestorm':{hit(o,p){if(every(p,'fstorm',.5)){const n=inR(o.x,o.y,60).filter(f=>f!==o&&!(f.burn>0)).slice(0,2);for(const f of n){burnF(f,3,p);ev('b',o.x,o.y-5,f.x,f.y-5)}}}},
 'Hellfire':{hit(o){if(isFoe(o))o.hf=4}},
 'Phoenix':{hit(o,p){if(isP(o)&&o!==p)healP(o,8);else if(every(p,'phx',1))for(const q of live())if(dist(q,o)<44)healP(q,4)}},
 'Frostfire':{hit(o,p){if(o.stun>0||o.slow>0&&R()<.3)if(every(p,'ff',.5)){ev('p',o.x,o.y-5,'i',14,80);for(const f of inR(o.x,o.y,24)){deal(f,18,'ice',p);burnF(f,2,p)}}}},
 'Permafrost':{hit(o,p){if(every(p,'perma',2.2)&&cc(o,'stun',2)){o.brit=1;o.fz=1;ev('p',o.x,o.y-5,'i',14)}}},
 'Blizzard':{hit(o,p){p.snow=Math.min(10,(p.snow||0)+1);p.snowT=G.t+3;for(const f of inR(o.x,o.y,18+p.snow*4))slowF(f,1.5,p);if(every(p,'bliz',.8))icy(o.x,o.y,10+p.snow*2,4)}},
 'Tempest':{hit(o,p,d){cc(o,'we',6);if(every(p,'temp',.25))for(const f of G.foes)if(f!==o&&!f.dead&&f.we>0&&dist(f,o)<150){ev('b',o.x,o.y-6,f.x,f.y-6);deal(f,Math.max(5,d*.4),'bolt',p)}}},
 'Stormcaller':{hit(o,p,d,X){if(X.n%5==0)skyBolt(o.x,o.y,45,p,20)}},
 'Railstrike':{hit(o,p){if(every(p,'rail',.4)){const a=Math.atan2(o.y-p.y,o.x-p.x);ev('b',o.x,o.y-5,o.x+Math.cos(a)*70,o.y-5+Math.sin(a)*70);for(const f of G.foes){const x=f.x-o.x,y=f.y-o.y,l=x*Math.cos(a)+y*Math.sin(a);if(f!==o&&l>0&&l<74&&Math.abs(x*Math.sin(a)-y*Math.cos(a))<9)deal(f,14,'bolt',p)}}}},
 'Quake':{ch(x,y,p){ev('k',x,y);ev('q',7);ev('s','boom');for(const f of inR(x,y,64)){deal(f,30,'earth',p);cc(f,'stun',1.8)}}},
 'Sandstorm':{hit(o,p){if(every(p,'sand',2))pool('earth',o.x,o.y,34,3.5,p,{sand:1})}},
 'Gravedigger':{hit(o,p){if(o.dead&&R()<.4&&FOE[o.k]&&!['nest','brute'].includes(FOE[o.k].role)){const T=FOE[o.k];addMin(T.as||o.k,o.x,o.y,p,{hp:T.hp*.4,dmg:T.dmg*.6,sp:Math.max(44,T.sp),role:T.role=='caller'?'melee':T.role,r:T.r,l:15,up:1,fire:T.fire})}}},
 'Plague':{hit(o,p){if(o.dead)for(const f of inR(o.x,o.y,48))poison(f,p,3)}},
 'Miasma':{hit(o,p){if(every(p,'mias',2.5))pool('poison',o.x,o.y,28,6,p,{drift:R()*TAU})}},
 'Rustbringer':{hit(o){if(isFoe(o)){cc(o,'ac',4);o.rust=4;if(o.dead&&R()<.35)G.drops.push({id:uid++,x:o.x+4,y:o.y,k:pick(['crystal','arrows','gold']),amt:10})}}},
 'Meltdown':{hit(o,p,d){if(isFoe(o)&&FOE[o.k].role=='nest')deal(o,d,'fire',p)},ch(x,y,p){for(const w of[...G.walls])if(Math.hypot(w.x-x,w.y-y)<50)hurtWall(w,120);pool('acid',x,y,26,4,p);for(let i=0;i<5;i++)groundFire(x+(R()-.5)*30,y+(R()-.5)*24,2.5)}},
 'Soul Reaver':{aura(p,dt){for(const o of everyone())if(o!==p&&dist(o,p)<27+rad(o)&&!(o.mn&&o.own==p.seat)){deal(o,14*dt,'necro',p);if(isFoe(o))healP(p,1.6*dt)}}},
 'Sacrifice':{hit(o,p){const q=live().filter(q=>q!==p&&q.hp<100).sort((a,b)=>dist(a,p)-dist(b,p))[0];if(q&&p.hp>6&&every(p,'sac',.25)){healP(q,6);p.hp-=2;ev('h',q.x,q.y-14,6)}}},
 'Dawnbreaker':{ch(x,y,p){ev('w',EI.radiant,x,y,48);for(const f of inR(x,y,48))deal(f,holyFoe(f)?55:20,'radiant',p);for(const q of live())if(Math.hypot(q.x-x,q.y-y)<60)healP(q,14)}},
 'Eclipse':{hit(o,p,d,X){if(X.n%2)cc(o,'bl',2)}},
 'Arcane Bow':{hit(o,p,d,X){if(X.bow)return;if(every(p,'prism',.1)){const n=inR(o.x,o.y,40).filter(f=>f!==o).slice(0,2);for(const f of n){ev('b',o.x,o.y-6,f.x,f.y-6);deal(f,d*.5,'arcane',p)}}}},
 'Riftstep':{ch(x,y,p,X,o){if(!o)return;const a=Math.atan2(o.y-p.y,o.x-p.x),X1=o.x+Math.cos(a)*14,Y1=o.y+Math.sin(a)*14;if(!sol(X1,Y1)&&!sol(X1-4,Y1)&&!sol(X1+4,Y1)){ev('p',p.x,p.y-6,'v',14);place(p,X1,Y1);ev('p',X1,Y1-6,'v',14);ev('s','port')}}},
 'Singularity':{ch(x,y,p){ev('w',EI.shadow,x,y,60);ev('s','rift');for(let i=0;i<3;i++)later(i*.18,()=>{for(const f of inR(x,y,95))if(FOE[f.k].role!='nest')pullTo(f,x,y,22)});later(.6,()=>{for(const f of inR(x,y,30))deal(f,30,'arcane',p);ev('q',4)})}},
 'Judgment':{hit(o,p){if(holyFoe(o)&&every(p,'judge',1.5)){cc(o,'stun',1.4);later(.4,()=>!o.dead&&skyBolt(o.x,o.y,40,p))}}},
 'Volcano':{ch(x,y,p){for(let i=0;i<8;i++){const a=i/8*TAU;shoot({x,y:y-6,vx:Math.cos(a)*120,vy:Math.sin(a)*120,d:16,k:'ebolt',el:'fire',own:p,l:.5})}ev('q',5);pool('fire',x,y,18,3,p,{lava:1})}},
 'Blast Gas':{ch(x,y,p){pool('poison',x,y,30,1.2,p);later(1.1,()=>{bloom(x,y,60,36)})}},
 'Fireworks':{hit(o,p){if(every(p,'fw',.7)){for(const c of['f','v','a','g'])ev('p',o.x,o.y-10,c,9,95);ev('s','boom');for(const f of inR(o.x,o.y,30)){deal(f,9,'fire',p);burnF(f,2,p);cc(f,'bl',1.6)}}}},
 'Sunfire':{hit(o){if(isFoe(o)&&o.burn>0)o.sf=3}},
 'Geyser':{ch(x,y,p){ev('w',EI.water,x,y,30);later(.35,()=>{ev('p',x,y-10,'i',30,120);for(const f of inR(x,y,28)){deal(f,26,'water',p);cc(f,'stun',1.2);cc(f,'we',6)}chill(x,y,40)})}},
 'Mire':{hit(o,p){if(every(p,'mire',1))pool('earth',o.x,o.y+2,22,4,p,{foe:1})}},
 'Riptide':{ch(x,y,p){ev('w',EI.water,x,y,56);for(const f of inR(x,y,70)){pullTo(f,x,y,46);cc(f,'we',6);deal(f,12,'water',p)}}},
 'Glacier':{ch(x,y,p){if(G.walls.length<6&&every(p,'glac',5)){const w=addWall(uid++,Math.round(x),Math.round(y),((Math.round((p.a+Math.PI/2)/(Math.PI/4))%4)+4)%4,120);later(7,()=>{if(!w.dead){w.dead=true;dropWall(w)}});for(const o of everyone())unstick(o);icy(x,y,34,6);ev('s','ice')}}},
 'Hailstorm':{ch(x,y,p){for(let i=0;i<9;i++)later(i*.12,()=>{const a=R()*TAU,d=Math.sqrt(R())*36,X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;ev('p',X,Y-4,'i',8,60);for(const f of inR(X,Y,13)){deal(f,12,'ice',p);cc(f,'stun',.6)}groundIce(X,Y,4)})}},
 'Avalanche':{ch(x,y,p){const a=p.a;for(let i=0;i<6;i++)later(i*.12,()=>{const X=p.x+Math.cos(a)*(18+i*20),Y=p.y+Math.sin(a)*(18+i*20),r=12+i*5;ev('p',X,Y,'w',12,60);icy(X,Y,r,5);for(const f of inR(X,Y,r)){deal(f,14,'ice',p);knock(f,a,10);cc(f,'stun',.5)}});ev('q',4)}},
 'Thunderhead':{hit(o,p){if(isFoe(o)&&!(o.tc>0)){o.tc=5;o.tp1=p}}},
 'Sonic Boom':{ch(x,y,p){shoot({x:p.x+Math.cos(p.a)*10,y:p.y-5+Math.sin(p.a)*10,vx:Math.cos(p.a)*260,vy:Math.sin(p.a)*260,d:40,k:'rw',e:EI.thunder,own:p,l:1.6,r:20,pierce:1,st:1});ev('q',5);ev('s','thunder')}},
 'Seeker':{},'Acid Rain':{hit(o,p){if(every(p,'arain',1.6))pool('acid',o.x,o.y,28,3,p,{rain:1,foe:1})}},
 'Corrosion':{hit(o,p){poison(o,p,1)}},
 'Black Death':{hit(o,p){if(o.dead)pool('poison',o.x,o.y,24,4,p)}},
 'Nightshade':{hit(o,p){if(p.hid>0||p.was2>0)poison(o,p,5)}},
 'Nightmare':{ch(x,y,p){const n=inR(x,y,60);for(const f of n){const t=n[(n.indexOf(f)+1)%n.length];if(t!==f){f.tg=t;f.tgT=4;ev('p',f.x,f.y-10,'v',5)}else cc(f,'fr',2)}}},
 'Lich':{hit(o,p){if(o.dead)refund(p,1)}},
 'Void':{ch(x,y,p){pool('arcane',x,y-4,20,6,p,{void:1})}},
 'Spellstorm':{hit(o,p,d,X){if(X.mis&&every(p,'ss',.1))chain(o.x,o.y-6,o,2,d*.7,null)}},
 'Halo':{aura(p,dt){for(const q of live())if(dist(q,p)<46)healP(q,4*dt)}},
 'Smite':{hit(o,p){if(holyFoe(o)&&every(p,'smite',.45))skyBolt(o.x,o.y,20,p)}},
 'Hallowed Ground':{hit(o,p){if(every(p,'hallow',1.4))pool('radiant',o.x,o.y+2,24,4,p)}},
 'Blood Moon':{hit(o,p){if(o.dead){p.moon=Math.min(5,(p.moon||0)+1);p.moonT=G.t+8}}},
 'Vampire':{hit(o,p){if(isFoe(o))healP(p,2.5)}},
 'Boiling Blood':{hit(o,p){if(o.dead){ev('w',EI.fire,o.x,o.y,28);for(const f of inR(o.x,o.y,28)){deal(f,24,'fire',p);burnF(f,2,p)}}}},
 'Time Bomb':{hit(o,p){if(isFoe(o)&&!o.tb){o.tb=1;later(2,()=>{o.tb=0;ev('w',EI.fire,o.x,o.y,26);ev('s','boom');for(const f of inR(o.x,o.y,26))deal(f,30,'fire',p)})}}},
 'Haste':{hit(o,p){p.cd*=.7}},
 'Endless Winter':{hit(o,p){if(isFoe(o)&&every(p,'ew',1)&&cc(o,'stun',9)){o.fz=1;o.brk=1}}},
 'Briar Wall':{ch(x,y,p){const a=p.a+Math.PI/2;for(let i=-2;i<=2;i++)pool('vine',x+Math.cos(a)*i*15,y+Math.sin(a)*i*15,11,6,p,{foe:1,thorn:1})}},
 'Overgrowth':{hit(o,p){if(every(p,'og',1))for(const f of inR(o.x,o.y,38))cc(f,'rt',1.6)}},
 'Flytrap':{hit(o,p){if(o.rt>0)poison(o,p,2);else if(R()<.25)cc(o,'rt',1.5)}},
 'Burning Bush':{hit(o,p){if(o.rt>0)burnF(o,4,p);else if(R()<.25)cc(o,'rt',1.5)}},
 'Haunting':{hit(o,p){if(o.dead)ghost(p,o.x,o.y,10)}},
 'Guardian':{hit(o,p){if(every(p,'gu',4))ghost(p,p.x,p.y-8,9)}},
 'Poltergeist':{hit(o,p){if(every(p,'polt',.8)){knock(o,R()*TAU,24);ev('p',o.x,o.y-6,'a',8);deal(o,8,'spirit',p)}}},
 'Echo':{ch(x,y,p,X,o,again){if(again)return;for(let i=1;i<3;i++)later(i*.35,()=>{ev('w',EI.sound,x,y,34);for(const f of inR(x,y,34)){deal(f,22,'sound',p);cc(f,'stun',.3)}})}},
 'Hall of Mirrors':{hit(o,p){if(every(p,'hall',6))addMin('mirror',p.x-6,p.y,p,{hp:30,dmg:0,sp:74,role:'none',r:4,l:7,taunt:1})}},
 'Kaleidoscope':{hit(o,p,d,X){if(every(p,'kal',.3))for(const a of[-1.2,1.2])missile(p,o.x+Math.cos(a)*8,o.y+Math.sin(a)*8,(p.a||0)+a,8,{ch2:1})}},
 'Night Terror':{hit(o,p,d){if(o.zz>0){deal(o,d*1.5,'dream',p);cc(o,'fr',3)}else if(R()<.2)sleepF(o,2.5,p)}},
 'Lullaby':{hit(o,p){if(every(p,'lull',1.6))for(const f of inR(o.x,o.y,36))if(f!==o)sleepF(f,2.4,p)}},
 'Sandman':{ch(x,y,p){pool('earth',x,y,34,3,p,{sand:1});for(const f of inR(x,y,34)){cc(f,'bl',3);sleepF(f,3,p)}}},
 'Siren':{ch(x,y,p){for(const f of inR(x,y,110))if(cc(f,'lt',3))f.lu={x,y};pool('water',x,y,30,3.5,p,{whirl:1})}},
 'War Drum':{hit(o,p){p.drum=G.t+4}},
 'Juggernaut':{},'Molten Core':{},
 'Shrapnel':{ch(x,y,p){shards(p,x,y,12,16);for(const f of inR(x,y,40))cc(f,'stun',1.2)}},
 'Razorwind':{hit(o,p){if(every(p,'razor',1.4))for(let i=0;i<4;i++)later(i*.15,()=>{ev('p',o.x,o.y-5,'w',6,90);for(const f of inR(o.x,o.y,22))deal(f,9,'metal',p)})}},
 'Storm Coil':{hit(o,p,d,X){if(X.n%4==0)for(const f of inR(p.x,p.y,56).slice(0,6)){ev('b',p.x,p.y-8,f.x,f.y-6);deal(f,18,'bolt',p)}}},
 'Rift Rend':{ch(x,y,p){pool('rift',x,y,20,2.6,p,{pull:1,foe:1});ev('s','rift')}},
 'Scorchsworn':{hit(o,p){if(every(p,'ssw',.8))pool('rift',o.x,o.y+2,16,2.2,p,{foe:1})}},
 'Wormhole':{hit(o,p,d){if(every(p,'worm',.5)&&!o.dead){const a=Math.atan2(o.y-p.y,o.x-p.x);ev('p',o.x+Math.cos(a)*10,o.y-5+Math.sin(a)*10,'v',8);deal(o,d*.6,'rift',p)}}},
 'Paradox':{hit(o,p,d){if(d>3&&isFoe(o))later(2,()=>{if(!o.dead){ev('p',o.x,o.y-6,'a',5);deal(o,d*.6,'time',p)}})}}};
const refund=(p,s)=>{if(p===me)for(const k in p.cds)p.cds[k]-=s;else{G.ev.push([++evN,'f',p.seat,s]);G.evT.push(performance.now())}};
/* ---- named combos on armor ---- */
const CARM={
 'Magma':{hurt(p,d,a){if(a)burnF(a,3,p)}},'Scald':{hurt(p,d){if(d>9&&every(p,'aScald',3)){ev('w',EI.water,p.x,p.y,30);for(const f of inR(p.x,p.y,30)){deal(f,12,'fire',p);knock(f,Math.atan2(f.y-p.y,f.x-p.x),12)}}}},
 'Hellfire':{kill(p,f){if(f.burn>0||f.hf>0){p.hid=Math.max(p.hid,2)}}},'Blizzard':{tick(p,dt){for(const f of inR(p.x,p.y,40))slowF(f,.4,p)}},
 'Tempest':{hurt(p){if(every(p,'aTemp',1))for(const f of G.foes)if(f.we>0&&dist(f,p)<120){ev('b',p.x,p.y-6,f.x,f.y-6);deal(f,14,'bolt',p)}}},
 'Stormcaller':{hurt(p,d,a){if(a&&d>9&&every(p,'aStorm',2))skyBolt(a.x,a.y,40,p)}},'Railstrike':{dive(p){for(let i=0;i<4;i++)later(i*.1,()=>{const x=p.x,y=p.y;ev('p',x,y-3,'v',6);for(const f of inR(x,y,16)){ev('b',x,y-4,f.x,f.y-6);deal(f,12,'bolt',p)}})}},
 'Quake':{land(p){ev('k',p.x,p.y);ev('q',4);for(const f of inR(p.x,p.y,34)){cc(f,'stun',1.3);deal(f,8,'earth',p)}}},'Gravedigger':{tick(p,dt){if(G.bodies.some(b=>dist(b,p)<34))healP(p,2.5*dt)}},
 'Plague':{hurt(p,d,a){if(a)for(const f of inR(a.x,a.y,24))poison(f,p,2)}},'Meltdown':{hurt(p,d,a){if(a)a.weak=6}},'Molten Core':{hurt(p,d,a){if(a)a.weak=6}},
 'Dawnbreaker':{tick(p){for(const f of inR(p.x,p.y,48))if(holyFoe(f))slowF(f,.4,p)}},'Eclipse':{low(p){p.hid=Math.max(p.hid,2)}},'Riftstep':{dive(p){p.hid=Math.max(p.hid,.7)}},
 'Volcano':{land(p){if(every(p,'aVol',2)){ev('w',EI.fire,p.x,p.y,30);for(const f of inR(p.x,p.y,30)){deal(f,22,'fire',p);burnF(f,2,p)}for(let i=0;i<5;i++){const a=i/5*TAU;groundFire(p.x+Math.cos(a)*22,p.y+Math.sin(a)*18,2)}}}},
 'Blast Gas':{hurt(p,d){if(d>9&&every(p,'aBg',3)){ev('w',EI.fire,p.x,p.y,32);for(const f of inR(p.x,p.y,32)){deal(f,20,'fire',p);burnF(f,2,p)}}}},'Boiling Blood':{hurt(p,d){if(d>9&&every(p,'aBb',3)){ev('w',EI.fire,p.x,p.y,32);for(const f of inR(p.x,p.y,32)){deal(f,20,'fire',p);burnF(f,2,p)}}}},
 'Fireworks':{hurt(p,d){if(d>9&&every(p,'aFw',3)){for(const c of['f','v','a','g'])ev('p',p.x,p.y-10,c,12,110);for(const f of inR(p.x,p.y,40)){deal(f,8,'fire',p);cc(f,'bl',2.5)}}}},'Sunfire':{tick(p){for(const f of inR(p.x,p.y,11))burnF(f,1.5,p)}},
 'Geyser':{hurt(p,d){if(d>9&&every(p,'aGey',3)){ev('w',EI.water,p.x,p.y,34);chill(p.x,p.y,34);for(const f of inR(p.x,p.y,34))knock(f,Math.atan2(f.y-p.y,f.x-p.x),24)}}},'Mire':{tick(p){for(const f of inR(p.x,p.y,34))slowF(f,.3,p)}},
 'Riptide':{dive(p){for(let i=0;i<4;i++)later(i*.1,()=>{for(const f of inR(p.x,p.y,22)){pullTo(f,p.x,p.y,18);cc(f,'we',4)}})}},'Glacier':{hurt(p,d,a){if(a&&a.we>0){cc(a,'stun',2);a.fz=1}}},
 'Hailstorm':{hurt(p,d){if(d>9&&every(p,'aHail',4))CWEAP.Hailstorm.ch(p.x,p.y,p)}},'Avalanche':{dive(p){for(let i=0;i<4;i++)later(i*.1,()=>{icy(p.x,p.y,8,4);for(const f of inR(p.x,p.y,14))cc(f,'stun',1)})}},
 'Thunderhead':{tick(p){if(every(p,'aTh',1.6)){const f=inR(p.x,p.y,70)[0];if(f){ev('b',p.x,p.y-34,f.x,f.y-6);deal(f,14,'bolt',p)}}}},'Sonic Boom':{land(p){ev('w',EI.thunder,p.x,p.y,34);ev('s','thunder');for(const f of inR(p.x,p.y,34)){deal(f,14,'thunder',p);cc(f,'stun',.8)}}},
 'Acid Rain':{tick(p){if(p.hp<35&&every(p,'aAr',2))pool('acid',p.x,p.y,34,2.2,p,{foe:1,rain:1})}},'Corrosion':{hurt(p,d,a){if(a)cc(a,'ac',5)}},'Black Death':{kill(p,f){if(dist(f,p)<90)for(const o of inR(f.x,f.y,40))poison(o,p,2)}},
 'Nightmare':{hurt(p,d,a){if(a&&R()<.35)cc(a,'fr',2.5)}},'Night Terror':{tick(p){if(every(p,'aNt',1))for(const f of inR(p.x,p.y,26))if(R()<.2)cc(f,'fr',2)}},'Void':{hurt(p,d){if(d>9&&every(p,'aVoid',6))pool('arcane',p.x,p.y-4,20,5,p,{void:1})}},
 'Halo':{tick(p,dt){for(const q of live())if(dist(q,p)<44)healP(q,1.4*dt)}},'Smite':{hurt(p,d,a){if(a&&holyFoe(a)&&every(p,'aSm',.6))skyBolt(a.x,a.y,24,p)}},'Hallowed Ground':{tick(p){if((p.stand||0)>1.2&&every(p,'aHg',2))pool('radiant',p.x,p.y,24,2.6,p)}},
 'Vampire':{hurt(p,d,a){if(a)deal(a,d,'blood',p)}},'Time Bomb':{low(p){pool('time',p.x,p.y,48,4,p,{foe:1})}},'Endless Winter':{tick(p){for(const f of inR(p.x,p.y,36))slowF(f,.4,p)}},
 'Briar Wall':{hurt(p,d,a){if(a)deal(a,10,'vine',p)}},'Overgrowth':{tick(p,dt){if(W.kind&&W.kind[(p.y/C|0)*W.n+(p.x/C|0)]===0)healP(p,1.2*dt)}},'Flytrap':{hurt(p,d,a){if(a){cc(a,'rt',1.5);poison(a,p,2)}}},
 'Haunting':{hurt(p,d){if(d>9&&every(p,'aHa',3))ghost(p,p.x,p.y-8,10)}},'Poltergeist':{tick(p){if(every(p,'aPo',.2)){lootTo(p.x,p.y,70);for(const s of G.shots)if(s.by&&dist(s,p)<26&&R()<.3){s.vx*=-.6;s.vy*=-.6}}}},
 'Echo':{hurt(p,d,a){if(a){ev('w',EI.sound,p.x,p.y,24);deal(a,8+d*.5,'sound',p)}}},'Hall of Mirrors':{dive(p){if(every(p,'aHm',4))for(const s of[-1,1])addMin('mirror',p.x+s*8,p.y,p,{hp:24,dmg:0,sp:74,role:'none',r:4,l:5,taunt:1})}},
 'Lullaby':{tick(p){for(const f of inR(p.x,p.y,36))slowF(f,.3,p);if(every(p,'aLu',2)){const f=inR(p.x,p.y,30)[0];if(f&&R()<.3)sleepF(f,2,p)}}},'Sandman':{hurt(p,d,a){if(a&&R()<.4)sleepF(a,2.5,p)}},'Siren':{hurt(p,d,a){if(a){const t=inR(a.x,a.y,60).find(f=>f!==a);if(t){a.tg=t;a.tgT=3.5}}}},
 'Shrapnel':{hurt(p,d){if(d>9&&every(p,'aSh',3))shards(p,p.x,p.y,10,14)}},'Razorwind':{tick(p,dt){if(every(p,'aRz',.3))for(const f of inR(p.x,p.y,20))deal(f,5,'metal',p)}},'Storm Coil':{hurt(p){p.coil=(p.coil||0)+1;if(p.coil%4==0)for(const f of inR(p.x,p.y,60).slice(0,7)){ev('b',p.x,p.y-8,f.x,f.y-6);deal(f,22,'bolt',p)}}},
 'Rift Rend':{dive(p){if(every(p,'aRr',3))pool('rift',p.x,p.y,20,2.4,p,{pull:1,foe:1})}},'Lich':{tick(p,dt){if(p.hp<25)refund2(p,dt)}},'Burning Bush':{},'Phoenix':{},'Frostfire':{}};
const refund2=(p,dt)=>{p.lic=(p.lic||0)+dt;if(p.lic>1){p.lic=0;refund(p,1)}},combosOf=function*(p){const b=SRCT;try{for(const n of AR(p).c)if(CARM[n]){SRCT=Stat.wear(p,AR(p).at[n]);yield CARM[n]}}finally{SRCT=b}};
/* ---- before a hit lands: how hard, and as what ---- */
function runeForce(f,d,el,X){const p=X.own;if(X.k=='s'){if(X.b.length){d*=X.b.includes(el)?1+.25*X.m:1.05;el=X.b[X.b.length>1&&R()<.5?1:0]}if(X.w.includes('blood'))d*=1+.4*X.m}
 else{if(X.b.length)d*=1.12;if(X.b.includes('blood')){d*=1+.5*X.m;if(d>3&&p&&p.hp>4&&every(p,'bl1',.12))p.hp-=1}if(X.b.includes('metal'))d*=1+.2*X.m;if(!el&&X.b.length)el=X.b[0];const c=X.c;if(c=='Juggernaut')d*=1.4;if(c=='Molten Core'&&isFoe(f)&&FOE[f.k].role=='brute')d*=2;if(c=='Eclipse'&&X.n%2==0)d*=2;if(c=='Hellfire'&&el=='fire')el='hell'}
 if(X.b.includes('radiant')&&holyFoe(f))d*=1+.6*X.m;return[d,el]}
/* after it lands */
function runeAfter(o,d,X){if(d<2.6&&R()>.1&&!o.dead)return;X.n++;const p=X.own;for(const e of X.b)if(TB[e])TB[e](o,p,X.m,X,d);if(X.k=='s'){if(o.dead&&X.w.includes('necro'))healP(p,5*X.m);if(X.w.includes('bolt')&&every(p,'swb',.4))TB.bolt(o,p,X.m,X,d)}if(X.c&&CWEAP[X.c]&&CWEAP[X.c].hit)CWEAP[X.c].hit(o,p,d,X)}
/* what the monster itself is suffering from */
function weakTo(f,d,el){const T=FOE[f.k],p=DOER;if(f.ac>0)d*=f.rust>0?1.4:1.2;if(f.sf>0&&f.burn>0)d*=1.2;if(f.we>0&&(el=='bolt'||el=='ice'))d*=1.4;if(f.zz>0&&d>1){if(wh(p,'dream'))d*=2;f.zz=0}if(f.brit&&d>3){d*=2;f.brit=0}if(f.brk&&d>3){f.brk=0;f.stun=Math.min(f.stun,.2)}
 if(T.t==1&&(el=='necro'||el=='poison'))d*=.4;if((T.t==1||T.t==2)&&el=='radiant')d*=1.35;if(T.t==2&&el=='rift')d*=.8;if(T.role=='nest'&&el=='acid')d*=1.5;
 if(p&&isP(p)){if(AR(p).am.b==el)d*=1.1;if(p.hp<50&&wm(p,'blood'))d*=1.12;if(worn(p,'Blood Moon'))d*=1+.4*(1-p.hp/100);if((p.moonT||0)>G.t)d*=1+.1*(p.moon||0);else p.moon=0;if(T.role=='nest'&&wm(p,'acid'))d*=2;if(G.pl.some(q=>(q.drum||0)>G.t&&dist(q,p)<80))d*=1.2;if(p.hp<25&&d>3&&worn(p,'Soul Reaver'))healP(p,3)}return d}
function onKill(f){const p=DOER;if(!p||!isP(p)||p.dead)return;if(wb(p,'necro'))healP(p,3*wb(p,'necro'));if(wm(p,'thunder'))for(const o of inR(f.x,f.y,26))if(o!==f)cc(o,'stun',.6);for(const c of combosOf(p))if(c.kill)c.kill(p,f)}
/* ---- a hit on a player. Returns what is left of it ---- */
const NATURE={goblin:'metal',orc:'metal',ogre:'earth',horn:'sound',skel:'metal',necro:'necro',ghoul:'blood',golem:'earth',fiend:'metal',hound:'blood',pit:'fire',caller:'rift',mimic:'blood',pmimic:'blood',chief0:'earth',chief1:'earth',chief2:'fire'};
function armorHit(p,d,el,a,from,self){const A=AR(p);if(!el&&a)el=NATURE[a.k]||'';if(A.res[el])d*=1-A.res[el];if(el=='rift'||el=='fire'){if(A.res.rift&&el=='fire'&&RIFTING)d*=1-A.res.rift;if(RIFTING&&A.c.has('Scorchsworn'))return 0}if(A.c.has('Frostfire')&&(el=='fire'||el=='ice'))d*=.5;if(A.c.has('Miasma')&&el=='poison')return 0;if(A.c.has('Burning Bush')&&el=='fire'&&!a)return 0;if(A.am.b==el)d*=.9;
 if(a&&a.weak>0)d*=.7;if(A.body.metal)d*=1-.08*A.body.metal;if(A.helm.metal)d*=1-.05*A.helm.metal;if(A.c.has('Juggernaut'))d*=.85;if(A.body.blood&&p.hp<50)d*=1-.15*A.body.blood;if(A.helm.earth&&(p.stand||0)>.3)d*=1-.1*A.helm.earth;if(p.moss)d*=.9;
 if(d>3&&A.body.time&&(p.calm||0)>15/A.body.time){p.calm=0;ev('p',p.x,p.y-6,'a',14);ev('s','ok');return 0}if(d>3&&A.c.has('Permafrost')&&(p.stand||0)>2&&every(p,'shell',6)){ev('p',p.x,p.y-6,'i',20,80);ev('s','ice');return 0}
 if(A.c.has('Paradox')&&d>3&&!p.par){p.owe=(p.owe||0)+d*.75;d*=.25}
 if(!self)for(const q of live())if(q!==p&&dist(q,p)<60&&worn(q,'Sacrifice')&&q.hp>20&&d>2){q.hp-=d*.3;d*=.65;break}return d}
/* what being hit sets off. close = it stood next to you */
function armorAfter(p,d,a){const A=AR(p);p.calm=0;const close=a&&isFoe(a)&&dist(a,p)<34,m=e=>A.body[e]||0,h=e=>A.helm[e]||0;
 if(close){if(m('thunder'))cc(a,'stun',.6*m('thunder'));if(m('light'))cc(a,'bl',2*m('light'));if(m('acid'))cc(a,'ac',4*m('acid'));if(m('dream')&&R()<.2*m('dream'))sleepF(a,2.4,p);if(h('poison'))poison(a,p,Math.round(1.4*h('poison')));if(h('vine'))cc(a,'rt',1*h('vine'))}
 if(d>9&&m('poison')&&every(p,'ap',6))pool('poison',p.x,p.y,24,3*m('poison'),p,{foe:1});if(m('spirit')&&p.hp<35&&every(p,'as',20))ghost(p,p.x,p.y-8,14*m('spirit'));
 for(const c of combosOf(p)){if(c.hurt)c.hurt(p,d,a&&isFoe(a)?a:null);if(c.low&&p.hp<30&&p.hp>0&&every(p,'low'+AR(p).key,14))c.low(p)}}
/* one last chance */
function cheatDeath(p){if(worn(p,'Phoenix')&&!p.phoenix){p.phoenix=1;p.hp=45;p.inv=2;ev('w',EI.fire,p.x,p.y,46);ev('s','boom');for(const f of inR(p.x,p.y,46)){deal(f,40,'fire',p);burnF(f,3,p)}tell(p,'You rise from the ashes');return true}if(worn(p,'Guardian')&&!p.guard){p.guard=1;p.hp=25;p.inv=1.5;ev('w',EI.spirit,p.x,p.y,30);tell(p,'A spirit took that hit for you');return true}return false}
/* every moment, for each player */
function armorTick(p,dt){const A=AR(p);p.calm=(p.calm||0)+dt;p.stand=p.mv>0||p.dodge>0?0:(p.stand||0)+dt;if(p.was2>0)p.was2-=dt;if(p.hid>0)p.was2=.4;
 if(p.owe>0){const q=Math.min(p.owe,Math.max(2,p.owe)*dt/2);p.owe-=q;p.par=1;hurtP(p,q,null,false,'time');p.par=0;if(p.dead)return}
 if(A.body.water){const c=(p.y/C|0)*W.n+(p.x/C|0);for(const o of[0,1,-1,W.n,-W.n])W.fires.delete(c+o)}if(A.body.vine&&p.stand>1)healP(p,1.2*A.body.vine*dt);if(p.sip>0){p.sip-=dt;healP(p,4*dt)}
 if(A.am.w=='radiant'&&G.heat<=0)for(const q of live())if(dist(q,p)<170)healP(q,1.2*dt);if(A.am.w=='magnet'||A.c.has('Singularity'))lootSlide(p,A.c.has('Singularity')?170:70,dt);
 if(p.ign){const X=weapRunes(p);if(X&&X.c&&CWEAP[X.c]&&CWEAP[X.c].aura){const b=SRCT;SRCT=Stat.weapon(p);CWEAP[X.c].aura(p,dt);SRCT=b}}for(const c of combosOf(p))if(c.tick)c.tick(p,dt)}
const lootSlide=(p,r,dt)=>{for(const d of G.drops)if(!d.item&&d.k!='copen'&&d.k!='spearg'){const e=dist(d,p);if(e<r&&e>4){d.x+=(p.x-d.x)/e*120*dt;d.y+=(p.y-d.y)/e*120*dt}}};
function diveRunes(p){const A=AR(p);if(A.helm.shadow)p.hid=Math.max(p.hid,1.4*A.helm.shadow);if(A.helm.mirror&&every(p,'hm',5))addMin('mirror',p.x,p.y,p,{hp:24,dmg:0,sp:60,role:'none',r:4,l:2.6*A.helm.mirror,taunt:1});if(A.body.rift&&every(p,'dr',2))pool('rift',p.x,p.y,15,1.6*A.body.rift,p,{foe:1});for(const c of combosOf(p))if(c.dive)c.dive(p);p.air=1}
function landRunes(p){for(const c of combosOf(p))if(c.land)c.land(p)}
/* ---- speed and cooldowns. These also run on a friend's own device ---- */
const runeSpeed=p=>{let s=1;if(wm(p,'air'))s*=1.05;if(worn(p,'Haste'))s*=1.12;if(worn(p,'Firestorm')&&W.fires&&(W.burning.some(i=>dist(W.props[i],p)<46)||[...W.fires.keys()].some(c=>Math.hypot(c%W.n*C-p.x,(c/W.n|0)*C-p.y)<40)))s*=1.2;if(G.pl.some(q=>worn(q,'War Drum')&&dist(q,p)<80))s*=1.08;return s},
 cdMul=p=>(wb(p,'arcane')?1-.15*wb(p,'arcane'):1)*(wm(p,'arcane')?.92:1),riftMul=p=>p?(wm(p,'time')?.75:1)*(wh(p,'rift')?1-.2*wh(p,'rift'):1):1,diveMul=p=>(wkey(p)=='fists'?1.25:1)*(worn(p,'Sonic Boom')||worn(p,'Wormhole')?1.35:1),chargeMul=p=>wh(p,'time')?1-.15*wh(p,'time'):1,notice=p=>(wb(p,'shadow')?.5:1)*(wb(p,'sound')?.7:1);
let RIFTING=false;
/* ---- a monster's troubles, each moment. True means it can do nothing else right now ---- */
function troubles(f,dt,T){for(const k of['we','ac','bl','rt','hf','sf','rust','weak'])if(f[k]>0)f[k]-=dt;
 if(f.ps&&f.ps.t>0){f.ps.t-=f.ps.on?0:dt;const b=DOER;DOER=f.ps.p;hurtFoe(f,f.ps.n*2.3*dt,'poison');DOER=b;if(f.ps.t<=0)f.ps=null;if(f.dead)return true}if(f.hf>0)hurtFoe(f,7*dt,'hell');if(f.dead)return true;
 if(f.tc>0){f.tc-=dt;if((f.tk=(f.tk||0)-dt)<0){f.tk=1;const b=DOER;skyBolt(f.x,f.y,12,f.tp1,14);DOER=b;if(f.dead)return true}}
 if(f.zz>0){f.zz-=dt;f.wind=f.blow=0;return true}if(!(f.stun>0)){f.fz=0;f.brk=0}
 if(f.fr>0){f.fr-=dt;f.wind=f.blow=0;const p=live().sort((a,b)=>dist(a,f)-dist(b,f))[0];if(p){const a=Math.atan2(f.y-p.y,f.x-p.x)+Math.sin(f.t*3)*.4;move(f,Math.cos(a)*T.sp*1.1*dt,Math.sin(a)*T.sp*1.1*dt,2)}return true}
 if(f.lt>0&&f.lu){f.lt-=dt;f.wind=0;const e=Math.hypot(f.lu.x-f.x,f.lu.y-f.y);if(e>9)move(f,(f.lu.x-f.x)/e*T.sp*dt,(f.lu.y-f.y)/e*T.sp*dt,2);return true}return false}
/* ---- pools: ground that keeps an element for a while ---- */
function poolStep(z,dt){const e=EL[z.e].k,p=z.own,holy=e=='radiant'||e=='light';if(z.drift!=null&&!sol(z.x+Math.cos(z.drift)*12,z.y+Math.sin(z.drift)*12)){z.x+=Math.cos(z.drift)*9*dt;z.y+=Math.sin(z.drift)*9*dt}
 if(z.void)for(const s of G.shots)if(s.by&&Math.hypot(s.x-z.x,s.y-z.y)<z.r+3){s.gone=true;ev('p',s.x,s.y,'v',5)}if(z.pull||z.whirl)for(const f of inR(z.x,z.y,z.r*2.6))if(FOE[f.k].role!='nest'){const a=Math.atan2(z.y-f.y,z.x-f.x)+(z.whirl?.8:0),v=(FOE[f.k].role=='brute'?14:42)*dt;move(f,Math.cos(a)*v,Math.sin(a)*v,2)}
 if((z.cd-=0)>0)return;z.cd=.2;const q=.2,L=z.foe||holy?[...G.foes]:everyone();const k=RC;RC=null;for(const o of L){if(o.dead||Math.hypot(o.x-z.x,(o.y-z.y)*1.2)>z.r+rad(o)*.6||o.mn&&o.own==p.seat)continue;
  if(e=='fire'){deal(o,(z.lava?16:12)*q,'fire',p);burnF(o,1.5,p);if(isP(o))flame(o,4*q)}else if(e=='poison'){deal(o,9*q,'poison',p);if(R()<.3)poison(o,p,1)}else if(e=='acid'){deal(o,11*q,'acid',p);cc(o,'ac',2)}else if(e=='ice')slowF(o,.6,p);else if(e=='earth'){if(z.sand){cc(o,'bl',.6);deal(o,6*q,'earth',p)}else slowF(o,.6,p)}else if(e=='shadow')cc(o,'bl',.4);else if(e=='radiant'){if(holyFoe(o))deal(o,20*q,'radiant',p);else deal(o,8*q,'radiant',p)}else if(e=='dream'){if(R()<.25)sleepF(o,2,p)}else if(e=='time')slowF(o,.5,p);else if(e=='vine'){cc(o,'rt',.35);deal(o,(z.thorn?18:8)*q,'vine',p)}else if(e=='rift'){RIFTING=true;deal(o,(isP(o)?60:34)*(worn(p,'Scorchsworn')?2:1)*q,'rift',p);RIFTING=false}else if(e=='water'){cc(o,'we',3);deal(o,7*q,'water',p)}else if(e=='arcane'&&!z.void)deal(o,8*q,'arcane',p)}
 if(holy)for(const o of live())if(Math.hypot(o.x-z.x,o.y-z.y)<z.r)healP(o,5*q);if(e=='shadow')for(const o of live())if(Math.hypot(o.x-z.x,o.y-z.y)<z.r)o.hid=Math.max(o.hid,.3);if(e=='fire'&&R()<.2)igniteAt(z.x,z.y,z.r*.7);RC=k}
/* ---- letting go of a charged attack with Wild runes ---- */
function wildStrike(p,X,x,y,pw=1){const s=(WD(wkey(p))||{}).shape,cx=Math.cos(p.a),cy=Math.sin(p.a),d=34*pw,k=RC;RC=null;p.pc=Math.max(0,p.pc-(p.slot=='p'?10:0));
 X.w.forEach((e,i)=>{const m=X.m*pw;if(s=='slam')wildAt(e,p.x+cx*17,p.y+cy*15,44,d*1.15,p,m);else if(s=='ring')wildAt(e,p.x,p.y,40,d,p,m);else if(s=='tip')wildAt(e,p.x+cx*44,p.y+cy*44,30,d,p,m);else if(s=='throw')wildAt(e,x,y,38,d*1.2,p,m);else if(s=='burst')wildAt(e,x,y,24,d*.55,p,m*.8);
  else{const S={wave:[200,.55,12],big:[190,.7,18],thin:[260,.6,8],short:[210,.22,15]}[s]||[200,.5,12];shoot({x:p.x+cx*10,y:p.y-5+cy*10,vx:cx*S[0],vy:cy*S[0],d:d*(s=='big'?1.3:.9),k:'rw',e:EI[e],el:e,own:p,l:S[1],r:S[2],pierce:1,wv:e,wm:m});ev('s','slash')}});
 if(X.c&&CWEAP[X.c]&&CWEAP[X.c].ch){const o=inR(x,y,34)[0];CWEAP[X.c].ch(o?o.x:x,o?o.y:y,p,X,o)}RC=k}
