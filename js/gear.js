// Weapons, shields, summons, walls and lasting spell areas
const oneHand=k=>!!(WD(k)||{}).one,shieldUp=p=>!!(p.gs&&p.gs.hp>0&&!p.stow&&!(p.dem>0)&&p.relic<0&&oneHand(wkey(p)));
const isP=o=>o.nm!==undefined,rad=o=>isP(o)?3:o.el?8:o.mn?o.r:FOE[o.k].r;
const inZ=(o,k)=>G.zones&&G.zones.find(z=>z.k==k&&Math.hypot(z.x-o.x,z.y-o.y)<z.r);
const seen=(p,f)=>!(p.hid>0)&&!(inZ(p,'dark')&&(!f||dist(p,f)>18));
const setBurn=(p,t)=>{if(!(p.dem>0))p.burn=Math.max(p.burn,t*(p.L.h=='crown'?.5:1))};
function knock(o,a,d){if(o.el||o.mn&&o.r>6)return;if(!isP(o)&&!o.mn){const T=FOE[o.k];if(T.role=='nest')return;if(T.role=='brute')d*=.35;o.wind=0}for(let i=0;i<d;i+=3)move(o,Math.cos(a)*3,Math.sin(a)*3,2);if(isP(o))place(o,o.x,o.y)}
function hurtM(m,d,el){if(m.dead)return;unsheep(m);d=damp(m,d,el);m.hp-=d;if(d>3){m.flash=.1;ev('n',m.x,m.y-14,d)}if(m.hp<=0){m.dead=true;ev('p',m.x,m.y-5,m.k=='golemS'?'d':'n',12);ev('s','die')}}
const hurtAny=(o,d,el,self)=>isP(o)?hurtP(o,d,null,self,el):o.mn?hurtM(o,d*(self?.5:1),el):o.el?(o.el!=el&&hurtH(o,damp(o,d,el))):hurtFoe(o,d,el);

/* ---- stone walls: they stay until something breaks them ---- */
function wallCells(x,y,dir){const a=dir*Math.PI/4,s=new Set(),N=W.n;for(let t=-28;t<=28;t+=2)for(const o of[-2,2]){const i=(x+Math.cos(a)*t-Math.sin(a)*o)/C|0,j=(y+Math.sin(a)*t+Math.cos(a)*o)/C|0;if(i>2&&j>2&&i<N-3&&j<N-3)s.add(j*N+i)}return[...s].filter(c=>!W.solid[c])}
function addWall(id,x,y,dir,hp){const w={id,x,y,dir,hp,mh:WALL_HP,flash:0,c:wallCells(x,y,dir)};for(const c of w.c){W.solid[c]=2;W.wall.set(c,w)}G.walls.push(w);return w}
function dropWall(w){for(const c of w.c){W.solid[c]=0;W.wall.delete(c)}G.walls=G.walls.filter(q=>q!==w)}
function hurtWall(w,d){w.hp-=d;w.flash=.1;if(d>3){ev('n',w.x,w.y-14,d);ev('s','hit')}if(w.hp<=0&&!w.dead){w.dead=true;for(const c of w.c)if(R()<.5)ev('p',c%W.n*C+4,(c/W.n|0)*C+4,'d',5);ev('s','boom');dropWall(w)}}
const wallAt=(x,y)=>W.wall.get((y/C|0)*W.n+(x/C|0));
function unstick(o){if(!sol(o.x,o.y)&&!sol(o.x-3,o.y)&&!sol(o.x+3,o.y)&&!sol(o.x,o.y-2))return;for(let r=6;r<60;r+=4)for(let i=0;i<12;i++){const x=o.x+Math.cos(i/12*TAU)*r,y=o.y+Math.sin(i/12*TAU)*r;if(!sol(x,y)&&!sol(x-4,y)&&!sol(x+4,y)&&!sol(x,y-3)){isP(o)?place(o,x,y):(o.x=x,o.y=y);return}}}

/* ---- the dead ---- */
function body(o,k,extra){const b={id:uid++%46000,x:o.x,y:o.y,k,t:0,...extra};G.bodies.push(b);if(G.bodies.length>40)G.bodies.shift();ev('c',o.x,o.y,k=='shade'?-1:FK.indexOf(k),Math.round((o.fa==null?o.a||0:o.fa)*100),b.id,extra?extra.seat:0)}
function raise(x,y,own){const lv=own.U[8]|0,max=RAISE.once[lv],cap=RAISE.cap[lv]-G.min.filter(m=>m.own==own.seat&&m.up).length;const L0=G.bodies.filter(b=>Math.hypot(b.x-x,b.y-y)<RAISE.r).sort((a,b)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(b.x-x,b.y-y)).slice(0,Math.max(0,Math.min(max,cap)));
 if(cap<=0)return tell(own,'You lead as many as you can');if(!L0.length)return tell(own,'No bodies close enough');for(const b of L0){G.bodies.splice(G.bodies.indexOf(b),1);ev('x',b.id);ev('p',b.x,b.y,'n',16,50);if(b.k=='shade')addMin('shade',b.x,b.y,own,{hp:24,dmg:7,sp:52,role:'ranged',r:4,l:RAISE.life,up:1,seat:b.seat});else{const T=FOE[b.k],k=T.as||b.k,hp=Math.max(6,T.hp*.2);addMin(k,b.x,b.y,own,{hp,dmg:T.dmg*.45,sp:Math.max(40,T.sp),role:T.role=='caller'?'melee':T.role,r:FOE[k].r,l:RAISE.life,up:1,fire:T.fire})}}ev('s','raise')}

/* ---- summons that follow you ---- */
function addMin(k,x,y,own,o){const m={id:uid++,mn:1,k,x,y,own:own.seat,mh:o.hp,cd:.6+R(),wind:0,flash:0,t:0,f:1,stuck:0,seat:own.seat,...o};unstick(m);G.min.push(m);return m}
function minStep(dt){G.min.forEach((m,i)=>{m.t+=dt;m.l-=dt;m.cd-=dt;m.flash-=dt;const o=G.pl.find(p=>p.seat==m.own);if(!o||o.out||m.l<=0){m.dead=true;ev('p',m.x,m.y-5,'n',8);return}if(m.sheep>0){m.sheep-=dt;if(m.sheep<=0){m.sheep=.01;unsheep(m)}m.wind=0;return}const d0=dist(m,o);if(d0>150||m.stuck>1.2){const s=free(o.x,o.y,14,34);if(s){ev('p',m.x,m.y,'n',6);m.x=s.x;m.y=s.y;ev('p',m.x,m.y,'n',8)}m.stuck=0}
  let t=null,b=m.role=='none'?0:95;for(const f of G.foes){if(f.dead||f.sheep>0)continue;const e=dist(m,f)-FOE[f.k].r;if(e<b&&dist(f,o)<LEASH+35){b=e;t=f}}const br=m.role=='brute',ra=m.role=='ranged',sp=m.sp*(onIce(m)?.5:1);
  if(m.wind>0){m.wind-=dt;if(m.wind<=0&&t){const a=Math.atan2(t.y-m.y,t.x-m.x);if(ra){if(b<120)shoot({x:m.x+Math.cos(a)*7,y:m.y-5+Math.sin(a)*7,vx:Math.cos(a)*135,vy:Math.sin(a)*135,d:m.dmg,k:m.fire?'ebolt':m.k=='shade'?'missile':'arrow',el:m.fire?'fire':'',own:o,by:m,l:1.4});ev('s','bow')}else if(br){const X=m.x+Math.cos(a)*10,Y=m.y+Math.sin(a)*8;ev('s','boom');ev('q',2);ev('p',X,Y,'d',12,60);for(const f of G.foes)if(Math.hypot(f.x-X,f.y-Y)<22+FOE[f.k].r)hurtFoe(f,m.dmg)}else if(b<13)hurtFoe(t,m.dmg)}return}
  if(t){m.f=t.x>m.x?1:-1;if((ra?b<100:b<(br?14:9))&&m.cd<0){m.wind=br?.5:ra?.4:.2;m.cd=br?1.6:ra?1.7:.8;return}}
  let gx,gy,stop;if(t&&d0<LEASH&&!(ra&&b<85)){gx=t.x;gy=t.y;stop=br?12:7}else{const n=i*2.4+m.own,r=22+(i%3)*8;gx=o.x+Math.cos(n)*r;gy=o.y+Math.sin(n)*r*.8;stop=5}
  const dx=gx-m.x,dy=gy-m.y,l=Math.hypot(dx,dy);if(l>stop){let vx=dx/l,vy=dy/l;for(const q of G.min)if(q!==m){const x=m.x-q.x,y=m.y-q.y,e=Math.hypot(x,y);if(e>0&&e<m.r+q.r){vx+=x/e*.6;vy+=y/e*.6}}const x0=m.x,y0=m.y,s=d0>LEASH?Math.max(sp,95):sp;move(m,vx*s*dt,vy*s*dt,2);if(Math.hypot(m.x-x0,m.y-y0)<s*dt*.25){m.stuck+=dt;move(m,-vy*s*dt*(m.id%2?1:-1),vx*s*dt*(m.id%2?1:-1),2)}else m.stuck=Math.max(0,m.stuck-dt)}});G.min=G.min.filter(m=>!m.dead)}

/* ---- spells that stay for a while ---- */
const ZN={heal:{r:30,T:10},storm:{r:62,T:8},tornado:{r:20,T:10},poison:{r:34,T:12},mine:{r:7,T:90},slow:{r:46,T:10},dark:{r:46,T:14},anti:{r:46,T:14},rod:{r:ROD.r,T:25},blink:{r:9,T:22}};
const zone=(k,x,y,own,o)=>{const z={id:uid++,k,x,y,r:ZN[k].r,t:ZN[k].T,T:ZN[k].T,cd:0,own,...o};G.zones.push(z);return z};
function castDone(k,x,y,r){const own=r.own||me;
 if(k=='wall'){const w=addWall(uid++,Math.round(x),Math.round(y),r.dir||0,WALL_HP);for(const o of everyone())unstick(o);ev('q',3);ev('s','boom');ev('p',x,y,'d',20,60);return w}
 if(k=='nova'){for(const o of everyone())if(Math.hypot(o.x-x,o.y-y)<46){hurtAny(o,isP(o)?6:16,'ice',true);if(!isP(o)&&!o.el&&!o.mn)o.slow=5}for(let i=0;i<34;i++){const a=R()*TAU,d=Math.sqrt(R())*44;groundIce(x+Math.cos(a)*d,y+Math.sin(a)*d,7+R()*3)}chill(x,y,50);ev('p',x,y,'i',30,120);ev('s','bolt');return}
 if(k=='supply'){['crystal','crystal','arrows','arrows','potion'].forEach((q,i)=>{const a=i/5*TAU,X=x+Math.cos(a)*14,Y=y+Math.sin(a)*12;G.drops.push({id:uid++,x:sol(X,Y)?x:X,y:sol(X,Y)?y:Y,k:q})});return}
 if(k=='golem')return addMin('golemS',x,y,own,{hp:340,dmg:26,sp:46,role:'brute',r:8,l:45,taunt:1});if(k=='mirror')return addMin('mirror',x,y,own,{hp:50,dmg:0,sp:74,role:'none',r:4,l:18,taunt:1});
 if(k=='raise')return raise(x,y,own);if(k=='mine'){for(let i=0;i<3;i++){const a=i/3*TAU-1.57,X=x+Math.cos(a)*17,Y=y+Math.sin(a)*14;if(!sol(X,Y))zone('mine',X,Y,own)}return}
 if(k=='blink'){const f=r.from||{x:own.x,y:own.y},a=zone('blink',f.x,f.y,own),b=zone('blink',x,y,own);a.to=b;b.to=a;return}if(ZN[k])zone(k,x,y,own,k=='tornado'?{a:Math.atan2(y-own.y,x-own.x)}:0)}
const MAGK=['slash','big','missile','marrow','ball','ebolt','frost','wave','bigball','bolt','mend','hex'];
function zones(dt){for(const z of G.zones){z.t-=dt;z.cd-=dt;const inn=o=>Math.hypot(o.x-z.x,o.y-z.y)<z.r;if(z.k!='anti'&&inZ(z,'anti')){z.t=0;continue}
  if(z.k=='heal'){for(const o of everyone())if(inn(o)){const m=isP(o)?100:o.mh;if(o.hp<m)o.hp=Math.min(m,o.hp+(isP(o)?9:7)*dt);if(isP(o))o.burn=0}}
  if(z.k=='poison'){for(const o of everyone())if(inn(o))hurtAny(o,(isP(o)?6:10)*dt,'poison',true);if(!z.boom)for(const c of W.fires.keys())if(Math.hypot(c%W.n*C+4-z.x,(c/W.n|0)*C+4-z.y)<z.r)z.boom=1;if(z.boom){z.t=0;bloom(z.x,z.y,150,70)}}
  if(z.k=='storm'&&z.cd<0){z.cd=.32;const a=R()*TAU,d=Math.sqrt(R())*z.r,x=z.x+Math.cos(a)*d,y=z.y+Math.sin(a)*d;const rz=rodNear({x,y});if(rz){rodHit(rz,rz.x+6,rz.y-130,30);ev('s','bolt');continue}ev('b',x+6,y-120,x,y);let t=null,b=26;for(const o of everyone()){const e=Math.hypot(o.x-x,o.y-y);if(e<b){b=e;t=o}}if(t)chain(x,y,t,2,26,true);else ev('s','bolt')}
  if(z.k=='tornado'){z.a+=(R()-.5)*5*dt;const sp=26,x=z.x+Math.cos(z.a)*sp*dt,y=z.y+Math.sin(z.a)*sp*dt;if(x<40||y<40||x>W.ws-40||y>W.ws-40)z.a+=3;else{z.x=x;z.y=y}for(const o of everyone()){const e=dist(o,z);if(e<52&&!o.el&&!(o.mn&&o.r>6)){const a=Math.atan2(z.y-o.y,z.x-o.x)+.9,f=(isP(o)?30:44)*(1-e/60)*dt;if(isP(o)?o.inv<=0:true){move(o,Math.cos(a)*f,Math.sin(a)*f,2);if(isP(o)&&(o.pull=(o.pull||0)+dt)>.12){o.pull=0;o.tp++}}}if(e<z.r)hurtAny(o,(isP(o)?7:14)*dt,z.fire?'fire':'',true)}for(const s of G.shots)if(dist(s,z)<z.r)s.vx+=(R()-.5)*60;if(!z.fire){const c=(z.y/C|0)*W.n+(z.x/C|0);if(W.fires.has(c)||W.burning.some(i=>dist(W.props[i],z)<z.r))z.fire=1}else{if(R()<dt*7)groundFire(z.x+(R()-.5)*18,z.y+(R()-.5)*14,1.8);igniteAt(z.x,z.y,12)}}
  if(z.k=='mine'&&z.T-z.t>1.2&&everyone().some(o=>Math.hypot(o.x-z.x,o.y-z.y)<z.r+rad(o))){z.t=0;blast(z.x,z.y,27,60,'fire');ev('p',z.x,z.y,'f',20,100)}
  if(z.k=='blink'&&z.to)for(const o of everyone())if(!o.el&&inn(o)&&!((o.bl||0)>G.t)){o.bl=G.t+1.6;ev('p',o.x,o.y-5,'v',12);const X=z.to.x+(R()-.5)*8,Y=z.to.y+6;isP(o)?place(o,X,Y):(o.x=X,o.y=Y);unstick(o);ev('p',X,Y-5,'v',12);ev('s','port')}
  if(z.k=='anti')for(const s of G.shots)if(MAGK.includes(s.k)&&inn(s)){s.gone=true;if(s.ret&&s.own)s.own.away=0;ev('p',s.x,s.y,'v',5)}}G.zones=G.zones.filter(z=>z.t>0)}
const ray=(x,y,a,l)=>{for(let d=6;d<l;d+=4)if(sol(x+Math.cos(a)*d,y+Math.sin(a)*d+3))return d;return l};
function cone(p,len,arc,fn){for(const o of everyone())if(o!==p&&!(isP(o)&&low(o))){const e=dist(o,p);if(e<len+rad(o)&&Math.abs(angd(Math.atan2(o.y-p.y,o.x-p.x),p.a))<arc)fn(o)}}

/* ---- each player's weapon ---- */
const MEL={sword:{r:25,arc:1.1,d:32,cd:.38,sw:.16,kn:3},axe:{r:27,arc:1.5,d:58,cd:.6,el:'ice',sw:.2,kn:3,hold:.8},hammer:{r:26,arc:.95,d:95,cd:.95,sw:.24,kn:9,hold:1},spear:{r:38,arc:.28,d:44,cd:.42,sw:.14,kn:2,hold:.6},daggers:{r:20,arc:.9,d:18,cd:.2,sw:.1,kn:0},scythe:{r:31,arc:1.6,d:52,cd:.62,sw:.22,kn:0},claw:{r:32,arc:1.35,d:64,cd:.45,sw:.2,kn:8}};
function swing(p,k,d,el){const m=MEL[k],cx=Math.cos(p.a),cy=Math.sin(p.a);p.cd=m.cd;p.swing=m.sw;p.swk=m.sw;ev('s','swing');poke(p.x+cx*14,p.y-4+cy*14,m.r-12);const hit=(o,r)=>{const dx=o.x-p.x,dy=o.y-p.y,e=Math.hypot(dx,dy);return e<m.r+r&&Math.abs(angd(Math.atan2(dy,dx),p.a))<m.arc+(e<12?.5:0)};
 for(const f of G.foes)if(hit(f,FOE[f.k].r)){let q=d;if(k=='daggers'&&f.fa!=null&&Math.abs(angd(f.fa,p.a))<1){q*=3;ev('p',f.x,f.y-8,'b',5)}hurtFoe(f,q,el);if(k=='scythe'&&f.dead&&p.hp<100){p.hp=Math.min(100,p.hp+5);ev('p',p.x,p.y-8,'n',6)}if(m.kn&&!f.dead)knock(f,p.a,m.kn)}
 for(const o of live())if(o!==p&&!low(o)&&hit(o,2))hurtP(o,d*.35,Math.atan2(-cy,-cx),true);for(const o of G.min)if(hit(o,o.r))hurtM(o,d*.35);for(const h of G.hyd)if(hit(h,8))hurtH(h,d);const w=wallAt(p.x+cx*13,p.y+cy*13);if(w)hurtWall(w,d)}
function attack(p,dt,press,rel){const down=p.in.dn,cx=Math.cos(p.a),cy=Math.sin(p.a),X=p.x+cx*8,Y=p.y-5+cy*8,own=p;p.beam=0;if(p.sheep>0){p.ch=0;return}
 if(p.dem>0){if(down)p.ch=Math.min(2,p.ch+dt);if(p.ch>.32&&down){p.beam=2;cone(p,64,.45,o=>{if(isP(o)||o.mn||o.el)flame(o,16*dt*across(p,o));else hurtFoe(o,46*dt*across(p,o),'fire')});if(R()<dt*10)igniteAt(p.x+cx*(15+R()*45),p.y+cy*(15+R()*45),6);if(R()<dt*3)groundFire(p.x+cx*(20+R()*40),p.y+cy*(20+R()*40),1.6);if((p.bs=(p.bs||0)-dt)<0){p.bs=.3;ev('s','burn')}}if(rel){if(p.ch<=.32&&p.cd<=0){swing(p,'claw',MEL.claw.d,'');ev('p',X,Y,'f',8)}p.ch=0}return}
 if(p.rel>0)return;const k=wkey(p),w=WD(k);if(!w)return;const empty=()=>tell(p,p.res?'Crystal empty, reload':'No crystals left'),spent=()=>{if(p.heavy&&p.heavy.ammo<=0){p.heavy=null;p.slot='p';p.cd=.3;p.ch=0;p.beam=0}};
 if((w.crystal||w.magic)&&inZ(p,'anti')){if(press)tell(p,'No magic works in here');p.ch=0;return}
 const M=MEL[k];if(M){if(p.prone){if(press)tell(p,'Stand up to swing');p.ch=0;return}
  if(k=='spear'&&p.away){if(press){const i=G.drops.findIndex(d=>d.k=='spearg'&&d.own===p);if(i>=0){const d=G.drops[i];G.drops.splice(i,1);shoot({x:d.x,y:d.y-4,vx:0,vy:0,d:36,k:'spear',own,ret:1,l:9,r:5});ev('s','swing')}else if(!G.shots.some(s=>s.k=='spear'&&s.own===p))p.away=0}return}
  const hold=M.hold||k=='sword'&&p.ign&&.7,el=k=='sword'?(p.ign?'fire':''):M.el||'',d=M.d+(k=='sword'&&p.ign?SWORD.fire:0);
  if((press||down&&!hold)&&p.cd<=0){swing(p,k,d,el);if(k=='sword'&&p.ign){igniteAt(p.x+cx*16,p.y+cy*16,7);shoot({x:X,y:Y,vx:cx*190,vy:cy*190,d:SWORD.fire,el:'fire',k:'slash',own,l:.6,r:6});ev('s','slash')}}
  if(hold&&down)p.ch=Math.min(1,p.ch+dt/hold);if(rel){if(p.ch>=.9&&hold){p.swing=p.swk=.22;
     if(k=='sword'){if(p.pc>=SWORD.heavy){charge(p,SWORD.heavy);shoot({x:X,y:Y,vx:cx*220,vy:cy*220,d:85,el:'fire',k:'big',own,l:1,r:13,pierce:1});ev('s','slash')}}
     if(k=='axe'){swing(p,'axe',100,'ice');for(let i=0;i<14;i++){const a=p.a+(R()-.5)*2.6,e=10+R()*24;groundIce(p.x+Math.cos(a)*e,p.y+Math.sin(a)*e,6)}ev('p',X,Y,'i',18,80)}
     if(k=='hammer'){const hx=p.x+cx*16,hy=p.y+cy*14;p.cd=1;ev('q',7);ev('s','boom');ev('p',hx,hy,'d',28,110);for(const o of everyone())if(o!==p&&Math.hypot(o.x-hx,o.y-hy)<44+rad(o)){hurtAny(o,isP(o)?30:125,'',true);if(!o.dead)knock(o,Math.atan2(o.y-hy,o.x-hx),26)}for(const q of[...G.walls])if(Math.hypot(q.x-hx,q.y-hy)<50)hurtWall(q,90);ev('k',hx,hy)}
     if(k=='spear'){p.away=1;shoot({x:X,y:Y,vx:cx*270,vy:cy*270,d:70,k:'spear',own,l:.75,r:4,pierce:1});ev('s','bow')}}p.ch=0}return}
 if(k=='staff'){if(down&&p.cd<=0)p.ch=Math.min(1,p.ch+dt/.9);if(rel&&p.ch>0){const c=p.ch;p.ch=0;p.cd=.25;if(p.pc<6)return empty();charge(p,7+11*c);let b=125,t=null;for(const f of G.foes){const e=dist(f,p);if(e<b&&Math.abs(angd(Math.atan2(f.y-p.y,f.x-p.x),p.a))<.75){b=e;t=f}}if(!t)t=G.zones.find(z=>z.k=='rod'&&dist(z,p)<140);if(t)chain(X,Y,t,1+Math.round(4*c),15+25*c,true);else{ev('b',X,Y,X+cx*60,Y+cy*60);ev('s','bolt')}}return}
 if(k=='ember'){if(down){if(p.pc<=0){if(press)empty();return}charge(p,14*dt);p.beam=1;cone(p,50,.42,o=>{if(isP(o)||o.mn||o.el)flame(o,14*dt*across(p,o));else hurtFoe(o,30*dt*across(p,o),'fire')});const wl=wallAt(p.x+cx*16,p.y+cy*16);if(wl)hurtWall(wl,18*dt);if(R()<dt*9)igniteAt(p.x+cx*(12+R()*36),p.y+cy*(12+R()*36),5);if(R()<dt*2)groundFire(p.x+cx*(20+R()*28),p.y+cy*(20+R()*28),1.4);if((p.bs=(p.bs||0)-dt)<0){p.bs=.3;ev('s','burn')}}return}
 if(k=='tide'){if(down&&p.cd<=0){if(p.pc<6){if(press)empty();return}p.cd=.5;charge(p,6);shoot({x:X,y:Y,vx:cx*165,vy:cy*165,d:14,k:'wave',own,l:.55,r:10,pierce:1});ev('s','dodge')}return}
 if(k=='wand'||k=='frostw'){const c=k=='wand'?4:3;if(down&&p.cd<=0){if(p.sc<c){if(press)empty();return}p.cd=k=='wand'?.27:.22;charge(p,c);shoot(k=='wand'?{x:X,y:Y,vx:cx*170,vy:cy*170,d:12,k:'missile',own,home:1,l:1.2}:{x:X,y:Y,vx:cx*200,vy:cy*200,d:9,k:'frost',el:'ice',own,l:.9});ev('s','shot')}return}
 if(k=='healw'){if(down&&p.cd<=0){if(p.sc<6){if(press)empty();return}p.cd=.32;charge(p,6);shoot({x:X,y:Y,vx:cx*190,vy:cy*190,d:0,heal:8,k:'mend',own,l:.95,r:3.5});ev('s','shot')}return}
 if(k=='xbow'){if(down&&p.cd<=0){if(p.q<1){if(press)tell(p,'Out of bolts');return}p.q--;p.cd=.9;shoot({x:X,y:Y,vx:cx*320,vy:cy*320,d:38,k:'arrow',own,l:.8});ev('s','bow')}return}
 if(k=='knives'){if(down&&p.cd<=0){if(p.q<1){if(press)tell(p,'Out of knives. Pick them up');return}p.cd=.42;const n=Math.min(3,p.q);p.q-=n;for(let i=0;i<n;i++){const a=p.a+(i-(n-1)/2)*.16;shoot({x:X,y:Y,vx:Math.cos(a)*230,vy:Math.sin(a)*230,d:10,k:'knife',own,l:.5})}ev('s','swing')}return}
 if(k=='chakram'){if(press&&p.cd<=0){if(p.away)return;p.away=1;p.cd=.3;shoot({x:X,y:Y,vx:cx*190,vy:cy*190,d:15,k:'disc',own,l:.7,r:5,bn:4,hit:new Set()});ev('s','swing')}return}
 if(w.draw){const am=p.slot=='h'?p.heavy.ammo:p.q;if(down&&p.cd<=0){if(am<1){if(press)tell(p,'Out of arrows');return}p.ch=Math.min(1,p.ch+dt/(w.draw*(p.L.h=='cap'?.85:1)))}
  if(rel||w.auto&&p.ch>=1){const c=p.ch;p.ch=0;if(c<.3&&!w.auto)return;p.cd=w.auto?.03:.12;ev('s','bow');const v=170+130*c;if(k=='volley'){p.heavy.ammo--;const d=cl(p.ad,20,160);volley(p.x+cx*d,p.y+cy*d,volR(c),8+Math.round(12*c));spent()}else{p.q--;shoot({x:X,y:Y,vx:cx*v,vy:cy*v,d:w.dmg*(.4+.6*c),k:k=='mbow'?'marrow':'arrow',own,l:.9,pierce:w.pierce&&c>.9})}}return}
 if(k=='sunbeam'){if(down){p.heavy.ammo-=dt;p.beam=3;const l=ray(p.x,p.y-5,p.a,140);for(const o of everyone())if(o!==p&&!(isP(o)&&low(o))){const dx=o.x-p.x,dy=o.y-p.y,al=dx*cx+dy*cy;if(al>4&&al<l+4&&Math.abs(dx*cy-dy*cx)<4+rad(o))isP(o)||o.mn||o.el?flame(o,30*dt*across(p,o)):hurtFoe(o,60*dt*across(p,o),'fire')}igniteAt(p.x+cx*l,p.y+cy*l,7);const wl=wallAt(p.x+cx*l,p.y-5+cy*l+3);if(wl)hurtWall(wl,40*dt);if((p.bs=(p.bs||0)-dt)<0){p.bs=.25;ev('s','shot')}spent()}return}
 if(press&&p.cd<=0&&p.heavy){p.heavy.ammo--;
  if(k=='fireball'){p.cd=.8;shoot({x:X,y:Y,vx:cx*150,vy:cy*150,d:55,k:'ball',own,l:1.1,r:4});ev('s','slash')}
  if(k=='cannon'){p.cd=1.3;shoot({x:X,y:Y,vx:cx*170,vy:cy*170,d:120,k:'bigball',own,l:1.2,r:7});ev('s','boom');ev('q',6);knock(p,p.a+Math.PI,24)}
  if(k=='ballista'){p.cd=.9;shoot({x:X,y:Y,vx:cx*330,vy:cy*330,d:70,k:'bolt',own,l:.7,r:5,pierce:1,zp:0});ev('s','bow');ev('s','bolt')}
  if(k=='gauntlets'){p.cd=.8;shoot({x:X,y:Y,vx:cx*125,vy:cy*125,d:55,k:'rock',own,l:1.9,r:9,pierce:1});ev('s','boom')}spent()}}
/* extra effects when a shot touches something */
/* a healing bolt mends the first body it touches, friend or not */
function mend(o,n){const p=isP(o);if(p?o.dead:o.hp<=0)return;o.hp=Math.min(p?100:o.mh,o.hp+n);ev('p',o.x,o.y-6,'n',7,30);ev('h',o.x,o.y-14,n)}
function mendHit(s){for(const o of[...live(),...G.foes,...G.min,...G.hyd])if(o!==s.own&&Math.hypot(o.x-s.x,o.y-5-s.y)<rad(o)+s.r){mend(o,s.heal);return true}return false}
function onHit(s,o){const a=Math.atan2(s.vy,s.vx);if(s.k=='wave')knock(o,a,13);if(s.k=='rock'){knock(o,a,14);ev('q',2)}if(s.k=='bolt'&&!s.ch2){let b=60,t=null;for(const f of G.foes)if(f!==o&&!f.dead){const e=dist(f,o);if(e<b){b=e;t=f}}if(t)chain(o.x,o.y-5,t,2,24,true)}
 if(s.k=='disc'){s.bn--;let b=80,t=null;if(s.bn>0)for(const f of G.foes)if(!f.dead&&!s.hit.has(f)){const e=dist(f,o);if(e<b){b=e;t=f}}if(t){const q=Math.atan2(t.y-5-s.y,t.x-s.x);s.vx=Math.cos(q)*210;s.vy=Math.sin(q)*210;s.l=.6}else s.ret=1}}
function returning(s,dt){const o=s.own;if(o.dead||o.out||s.l<=0){s.gone=true;o.away=0;return}const a=Math.atan2(o.y-5-s.y,o.x-s.x);s.vx=Math.cos(a)*240;s.vy=Math.sin(a)*240;s.x+=s.vx*dt;s.y+=s.vy*dt;s.h2=s.h2||new Set();for(const f of G.foes)if(!s.h2.has(f)&&Math.hypot(f.x-s.x,f.y-5-s.y)<FOE[f.k].r+s.r){s.h2.add(f);hurtFoe(f,s.d)}for(const p of live())if(p!==o&&!s.h2.has(p)&&!low(p)&&Math.hypot(p.x-s.x,p.y-5-s.y)<8){s.h2.add(p);hurtP(p,s.d*.6,null,true)}
 if(Math.hypot(o.x-s.x,o.y-5-s.y)<9){s.gone=true;o.away=0;if(s.k=='disc'&&Math.abs(angd(a+Math.PI,o.a))>1.35){hurtP(o,9,null,true);tell(o,'Face the chakram to catch it')}else ev('s','get')}}
function shotEnds(s){if(s.k=='bigball'){ev('q',7);bloom(s.x-s.vx*.03,s.y-s.vy*.03,190,s.d)}if(s.k=='wave')chill(s.x,s.y,16);if(s.k=='frost'&&R()<.4)groundIce(s.x,s.y+4,4);if(s.k=='spear'&&!s.ret)G.drops.push({id:uid++,x:s.x-s.vx*.03,y:s.y+4-s.vy*.03,k:'spearg',own:s.own});if(s.k=='knife'&&G.drops.length<70)G.drops.push({id:uid++,x:s.x-s.vx*.025,y:s.y+4-s.vy*.025,k:'knife'});if(s.k=='rock')ev('p',s.x,s.y,'d',18,80)}
