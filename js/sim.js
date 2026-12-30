// The game rules. Only the host's device runs this; friends receive the results.
let G=null,P=null,me=null,sceneN=1,uid=1;
const FIRE=['#ff6a2c','#ffc04a','#fff6c0','#c23b2b'],FXC={f:FIRE,w:['#fff','#c9b3cf','#8f7f9d'],a:['#6fe3e1','#fff','#eaffff'],b:['#e8475f','#ffb3bd','#fff'],d:['#a9794f','#ffd45e','#7a4a2c'],i:['#d3f5ff','#4aa9d6','#fff'],v:['#d8bcff','#8a5bd6'],g:['#ffd45e','#fff6c0'],n:['#8dff8a','#3f8f5a','#6b3fa8']};
const live=()=>G.pl.filter(p=>!p.dead&&!p.out),dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);

/* ---- effects: shown here and passed on to friends ---- */
function puff(x,y,c,n=6,s=40){for(let i=0;i<n;i++){const a=R()*TAU,v=R()*s;G.fx.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.2+R()*.35,c:pick(FXC[c])})}}
const EV={s:k=>SFX[k]&&sfx(k),p:(x,y,c,n,s)=>FXC[c]&&puff(+x,+y,c,cl(+n||4,1,30),cl(+s||40,1,120)),b:(a,b,c,d)=>G.fx.push({bolt:[+a,+b,+c,+d],l:.16,seed:R()}),n:(x,y,s)=>G.texts.push({x:+x,y:+y,s:+s,l:.6}),h:(x,y,s)=>G.texts.push({x:+x,y:+y,s:'+'+cl(+s||0,0,99),l:.7,c:'#a8ff9a'}),t:s=>toast(String(s).slice(0,60)),c:(x,y,k,a,id,seat)=>{const p=k<0&&G.pl.find(p=>p.seat==seat);if(FK[k]||p){G.corpses.push({x:+x,y:+y,k:p?'shade':FK[k],a:+a/100,t:0,id:+id,seat:p?p.seat:0,L:p?p.L:0});if(G.corpses.length>44)G.corpses.shift()}},x:id=>{G.corpses=G.corpses.filter(c=>c.id!==id)},k:(x,y)=>{G.cracks=(G.cracks||[]).slice(-6);G.cracks.push({x:+x,y:+y,t:0})},o:(x,y,r)=>G.fx.push({ring:cl(+r,5,120),x:+x,y:+y,vx:0,vy:0,l:.9}),q:v=>{G.shake=Math.max(G.shake,cl(+v,0,7))},
 r:k=>{const o=RELICS[k];if(o){relics[k]=(relics[k]||0)+1;store.set('relics',relics)}}};
let evN=0;function ev(t,...a){a=a.map(v=>typeof v=='number'?Math.round(v):v);EV[t](...a);G.ev.push([++evN,t,...a]);G.evT.push(performance.now());if(G.ev.length>60){G.ev.shift();G.evT.shift()}}
const tell=(p,s)=>{if(p===me)toast(s);else{G.ev.push([++evN,'m',p.seat,s]);G.evT.push(performance.now())}};

/* ---- players ---- */
function mkPlayer(seat,nm,load,peer){return{seat,nm,peer:peer||'',L:load,L0:load,U:upP(''),ad:80,x:0,y:0,a:-1.57,tp:1,in:{dn:false,pc:0},seen:0,mv:0,cds:{},...fresh(load)}}
const potMax=p=>p.L.b=='alch'?6:4,qMax=(l,u)=>Math.round((SEC[l.s].q||0)*(1+.2*(u?u[0]:0)));
function fresh(l,u=[0,0,0,0,0,0,0,0,0]){return{gs:l.sd!='none'?{hp:SHIELD[l.sd].hp,wait:0,down:0}:null,stow:false,hid:0,dem:0,beam:0,away:0,prone:false,hp:100,used:{},scr:[],slot:'p',ign:false,ch:0,cd:0,dodge:0,dcd:0,inv:0,flash:0,swing:0,burn:0,pot:2+u[1]+(l.b=='alch'?2:0),res:3+u[0],pc:100,sc:100,q:qMax(l,u),heavy:null,sh:null,rel:0,relic:-1,dead:false,deadT:0,out:false,ready:null,was:false,book:null,combo:'',armed:null,cds:{}}}
const place=(p,x,y)=>{p.x=x;p.y=y;p.tp++};
/* ---- friends share one screen. Nobody can walk far enough away to push someone out of the frame ---- */
const coop=()=>!!(G&&G.sc=='mis'&&G.pl.length>1),pack=p=>G.pl.filter(q=>q!==p&&!q.dead&&!q.out),spread=l=>{let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const o of l){a=Math.min(a,o.x);b=Math.max(b,o.x);c=Math.min(c,o.y);d=Math.max(d,o.y)}return[a,b,c,d]};
function leash(p,x0,y0,dt){if(!coop()){p.far=0;return}const l=pack(p);if(!l.length||p.dead||p.out){p.far=0;return}const[a,b,c,d]=spread(l),X=a+FRAME.x,x=b-FRAME.x,Y=c+FRAME.y,y=d-FRAME.y;let tug=0;
 if(p.x>X&&p.x>x0){p.x=Math.max(x0,X);tug=1}if(p.x<x&&p.x<x0){p.x=Math.min(x0,x);tug=1}if(p.y>Y&&p.y>y0){p.y=Math.max(y0,Y);tug=1}if(p.y<y&&p.y<y0){p.y=Math.min(y0,y);tug=1}if(tug)p.tug=.5;
 /* after a push or a rift: walk back in, and if something is in the way, get pulled */
 const over=Math.max(p.x-X,x-p.x,p.y-Y,y-p.y),mx=(a+b)/2,my=(c+d)/2;if(over>26){const m=Math.hypot(mx-p.x,my-p.y)||1;move(p,(mx-p.x)/m*80*dt,(my-p.y)/m*80*dt,3);p.tug=.5;if((p.far=(p.far||0)+dt)>2.5){p.far=0;const s=snapFree(W,mx,my);if(s){p.x=s.x;p.y=s.y}}}else p.far=0}
/* a spot moved close enough to the others that everyone fits */
const nearPack=(p,x,y,l=pack(p),k=.8)=>{if(!l.length)return{x,y};const[a,b,c,d]=spread(l);return{x:cl(x,Math.min(b-FRAME.x*k,a),Math.max(a+FRAME.x*k,b)),y:cl(y,Math.min(d-FRAME.y*k,c),Math.max(c+FRAME.y*k,d))}};
function newG(sc){const pl=G?G.pl:[me];sceneN++;G={sc,id:sceneN,t:0,pl,Q:G?G.Q:null,seed:G?G.seed:0,foes:[],shots:[],corpses:[],fx:[],drops:[],bodies:[],min:[],zones:[],walls:[],beacons:[],rifts:[],hyd:[],blooms:[],meteors:[],texts:[],ev:[],evT:[],heat:0,shake:0,res:G?G.res:null}}
function startHub(){newG('hub');W=genHub();G.pl.forEach((p,i)=>{p.L=p.L0;Object.assign(p,fresh(p.L,p.U));place(p,HUB.arrive.x+[0,-12,12,0][i],HUB.arrive.y+[0,2,2,9][i]);p.a=-1.57});sfx('port')}
function setQuest(t,r,d,s){G.Q=questFor(t,r,d,s);G.seed=(R()*1e9|0)+1;for(const p of G.pl)p.ready=null;ev('t','Quest set: '+G.Q.n);ev('s','ok')}
function startMission(){const pk=G.pl.map(p=>p.ready);newG('mis');const Q=G.Q,d=Q.d,n=G.pl.length;W=genMission(G.seed,Q);
 Object.assign(G,{gold:0,volleys:[],lives:LIVES(n),gate:{x:W.gate.x,y:W.gate.y,st:0,t:0},horn:8,flowT:0,wave:0,patrol:14,kills:0,ff:0,outT:0,over:0});
 G.pl.forEach((p,i)=>{p.L0=p.L;Object.assign(p,fresh(p.L,p.U));const s=snapFree(W,pk[i]?pk[i].x:640,pk[i]?pk[i].y:680);place(p,s.x,s.y);p.dead=true;p.deadT=0;G.rifts.push({x:s.x,y:s.y,t:RIFT_TIME-1.6,T:RIFT_TIME,k:'player',seat:p.seat,free:1})});
 bfs(W,G.pl);const T=TERR[Q.t],away=(x,y,r)=>G.pl.every(p=>Math.hypot(p.x-x,p.y-y)>r);
 W.sites.forEach((s,i)=>{if(s.k=='nest')addFoe('nest'+Q.t,s.x,s.y,i);if(s.k=='hunt')addFoe('chief'+Q.t,s.x,s.y,i);if(away(s.x,s.y,90))for(let k=0;k<3+d/3;k++)near(s.x,s.y,18,60,pick(T.mix));if(d>2&&R()<.25+d*.05)near(s.x,s.y,20,60,T.brute);if(R()<.75){const c=free(s.x,s.y,20,42);if(c)G.drops.push({id:uid++,x:c.x,y:c.y,k:'chest',item:1})}});
 for(const c of W.camps){G.drops.push({id:uid++,x:c.x,y:c.y,k:'chest',item:1});if(away(c.x,c.y,90))for(let k=0;k<2+d/4;k++)near(c.x,c.y,10,36,pick(T.mix))}
 for(const r of W.relics){G.drops.push({id:uid++,x:r.x,y:r.y,k:'relic',rel:r.k,item:1});if(away(r.x,r.y,90))for(let k=0;k<2+d/4;k++)near(r.x,r.y,12,45,pick(T.mix))}
 for(let k=0;k<SCALE.groups(d);k++){const x=110+R()*(W.ws-220),y=110+R()*(W.ws-220);if(away(x,y,190))for(let i=0;i<SCALE.size(d);i++)near(x,y,0,40,pick(T.mix))}
 for(let i=0;i<16;i++){const p=free(640,640,60,560);if(p)G.drops.push({id:uid++,x:p.x,y:p.y,k:pick(['crystal','crystal','arrows','potion'])})}ev('s','rift')}
function free(x,y,a,b){for(let n=0;n<40;n++){const t=R()*TAU,d=a+R()*(b-a),X=x+Math.cos(t)*d,Y=y+Math.sin(t)*d,q=W.ws-40;if(X>40&&Y>40&&X<q&&Y<q&&!sol(X,Y)&&W.flow[(Y/C|0)*W.n+(X/C|0)]<65535&&!sol(X+5,Y)&&!sol(X-5,Y))return{x:X,y:Y}}}
function addFoe(k,x,y,site){const T=FOE[k],m=SCALE.hp(G.Q.d)*(T.boss||T.role=='nest'?1+.4*(G.pl.length-1):1),f={id:uid++,k,x,y,hp:T.hp*m,mh:T.hp*m,al:false,cd:1+R(),t:R()*9,wx:0,wy:0,f:1,flash:0,slow:0,burn:0,wind:0,blow:0,site,sp:3};G.foes.push(f);return f}
function near(x,y,a,b,k,al){if(G.foes.length>SCALE.cap(G.Q.d,G.pl.length))return;const p=free(x,y,a,b);if(p){const f=addFoe(k,p.x,p.y);f.al=!!al;return f}}
function wave(n,c){const T=TERR[G.Q.t],t=c||pick(live())||me;if(!t)return;ev('s','horn');n+=G.Q.d/3|0;for(let i=0;i<n;i++)near(t.x,t.y,140,215,i==0&&G.Q.d>3&&R()<.5?T.brute:pick(T.mix),true);G.heat=12}

/* ---- damage. Friendly fire is always on ---- */
function hurtFoe(f,d,el){if(f.dead)return;const T=FOE[f.k];if(el=='fire'){if(T.t==2&&T.role!='nest')d*=.6;else f.burn=2;if(T.role=='nest'&&T.t==0)d*=1.5}if(el=='ice')f.slow=Math.max(f.slow,1.5);if(el=='necro'&&T.t==1)d*=.4;f.hp-=d;f.al=true;if(d>3){f.flash=.1;ev('n',f.x,f.y-12,d);ev('s','hit')}
 if(f.hp<=0){f.dead=true;G.kills++;ev('s',T.role=='nest'?'boom':'die');ev('p',f.x,f.y-4,'w',T.r>6?20:9,T.r>6?80:40);if(T.role!='nest')body(f,f.k);if(f.site!=null)siteDone(f.site);const r=R(),big=T.role=='brute';if(big||r<.42)G.drops.push({id:uid++,x:f.x,y:f.y,k:big?pick(['potion','crystal']):r<.2?'crystal':r<.34?'arrows':r<.38?'potion':'crystal'});if(G.drops.length>62)G.drops.splice(G.drops.findIndex(o=>!o.item),1)}}
const DIVE=.4,low=p=>p.prone&&p.dodge<=0;
function hurtP(p,d,from,self,el){if(p.inv>0||p.dead||p.out||G.over)return;
 if(p.sh&&p.sh.hp>0&&from!=null&&Math.abs(angd(from,p.a))<1.05){p.sh.hp-=d;p.sh.wait=3;ev('p',p.x+Math.cos(p.a)*12,p.y-5+Math.sin(p.a)*12,'a',5);if(p.sh.hp<=0){p.sh.hp=0;p.sh.down=12;tell(p,'Shield broken')}return}
 if(p.gs&&p.gs.hp>0&&from!=null&&!(p.dem>0)){const S=SHIELD[p.L.sd],up=shieldUp(p);if(Math.abs(angd(from,p.a+(up?0:Math.PI)))<S.arc*(up?1:.8)){p.gs.hp-=d;p.gs.wait=3;ev('p',p.x+Math.cos(from)*9,p.y-6+Math.sin(from)*9,'g',4);ev('s','hit');if(p.gs.hp<=0){p.gs.hp=0;p.gs.down=10;tell(p,'Shield knocked away')}return}}
 if(el=='fire'&&p.dem>0)return;if(el=='fire'&&p.L.b=='dragon')d*=.5;d*=1-HELM[p.L.h].dr-BODY[p.L.b].dr-(p.dem>0?.3:0);p.hp-=d;if(self)G.ff+=d;if(d>1.5){p.flash=.12;ev('s','hurt');if(p===me)G.shake=Math.max(G.shake,3)}
 if(p.hp<=0){p.hp=0;p.dead=true;p.dem=p.hid=p.beam=0;body(p,'shade',{seat:p.seat});p.deadT=0;p.ready=null;p.heavy=null;p.slot='p';p.ign=false;p.ch=0;p.burn=0;ev('p',p.x,p.y,'b',24,80);if(p.relic>=0)dropRelic(p);ev('t',(G.pl.length>1?p.nm+' has':'You have')+' fallen')}}
const dropRelic=p=>{G.drops.push({id:uid++,x:p.x,y:p.y,k:'relic',rel:p.relic,item:1});p.relic=-1};
const flame=(o,d)=>{if(o.hp===undefined)return;if(o.el){if(o.el!='fire')hurtH(o,d);return}if(o.mn)return hurtM(o,d*.5);if(o.nm!==undefined){if(o.inv<=0&&!o.dead&&!o.out){hurtP(o,d,null,true,'fire');setBurn(o,1.4)}}else hurtFoe(o,d,'fire')};
const everyone=()=>[...G.foes,...live(),...G.hyd,...G.min];
function hurtH(h,d){h.hp-=d;if(d>3){h.flash=.1;ev('n',h.x,h.y-16,d);ev('s','hit')}}
const hurtT=(o,d,from,self)=>o.nm!==undefined?hurtP(o,d,from,self):o.mn?hurtM(o,d):o.el?hurtH(o,d):hurtFoe(o,d);
function blast(x,y,r,d,el){for(const f of G.foes)if(Math.hypot(f.x-x,f.y-4-y)<r+FOE[f.k].r)hurtFoe(f,d,el);for(const p of live())if(Math.hypot(p.x-x,p.y-4-y)<r+3){hurtP(p,d*.6,Math.atan2(y-p.y,x-p.x),true,el);if(el=='fire')setBurn(p,1.5)}for(const m of G.min)if(Math.hypot(m.x-x,m.y-4-y)<r+m.r)hurtM(m,d*.5);for(const w of[...G.walls])if(w.c.some(c=>Math.hypot(c%W.n*C+4-x,(c/W.n|0)*C+4-y)<r))hurtWall(w,d);for(const h of G.hyd)if(Math.hypot(h.x-x,h.y-6-y)<r+8)hurtH(h,d*.6);if(el=='fire')igniteAt(x,y,r*.8);ev('q',5);ev('s','boom')}
function flood(x,y,n,fire){const N=W.n,s=(cl(y,0,W.ws-1)/C|0)*N+(cl(x,0,W.ws-1)/C|0),seen=new Set([s]),q=[s];for(let h=0;h<q.length&&q.length<n;h++)for(const o of[1,-1,N,-N].sort(()=>R()-.5)){const c=q[h]+o;if(c<0||c>=N*N||seen.has(c))continue;seen.add(c);if(W.solid[c]){if(fire&&W.cell[c]>=0)ignite(W.cell[c]);continue}q.push(c)}return{q,t:0,n:0,hit:new Set()}}
function bloom(x,y,n,d){const b=flood(x,y,n,true);b.d=d;G.blooms.push(b);G.ev.push([++evN,'B',Math.round(x),Math.round(y),n]);G.evT.push(performance.now());ev('q',6);ev('s','boom')}
function chain(x,y,tgt,jumps,d,hitP){const done=new Set();let cx=x,cy=y;for(let i=0;i<=jumps&&tgt;i++){done.add(tgt);ev('b',cx,cy,tgt.x,tgt.y-6);if(tgt.nm!==undefined)hurtP(tgt,d*.5,null,true);else if(tgt.mn)hurtM(tgt,d*.5);else if(tgt.el)hurtH(tgt,d*.5);else hurtFoe(tgt,d,'bolt');cx=tgt.x;cy=tgt.y-6;let b=62,n=null;for(const f of G.foes)if(!done.has(f)&&!f.dead){const e=Math.hypot(f.x-cx,f.y-cy);if(e<b){b=e;n=f}}if(hitP)for(const p of[...live(),...G.hyd,...G.min])if(!done.has(p)&&p!==hitP){const e=Math.hypot(p.x-cx,p.y-cy);if(e<b&&e<40){b=e;n=p}}tgt=n;d*=.85}ev('s','bolt')}
const shoot=o=>{if(G.shots.length<70)G.shots.push(Object.assign({id:uid++,age:0,l:2,r:3},o))};

/* ---- fire: trees, dry brush, crates and barrels burn and spread ---- */
function ignite(i){const p=W.props[i];if(!p||!FLAM[p.k]||p.st)return;p.st=1;p.bt=p.k=='barrel'?.7:p.k=='tree'?5+R()*3:3+R()*2;W.burning.push(i);ev('s','burn')}
function igniteAt(x,y,r){if(G.zones)for(const z of G.zones)if(z.k=='poison'&&Math.hypot(z.x-x,z.y-y)<z.r+r)z.boom=1;const N=W.n;for(let j=(y-r)/C|0;j<=(y+r)/C;j++)for(let i=(x-r)/C|0;i<=(x+r)/C;i++)if(i>=0&&j>=0&&i<N&&j<N){const c=W.cell[j*N+i];if(c>=0)ignite(c)}}
function groundFire(x,y,t){const c=(y/C|0)*W.n+(x/C|0);if(c>=0&&c<W.n*W.n&&!W.solid[c]&&W.fires.size<70){W.fires.set(c,Math.max(t,W.fires.get(c)||0));W.ice.delete(c)}}
function groundIce(x,y,t){const c=(y/C|0)*W.n+(x/C|0);if(c>=0&&c<W.n*W.n&&!W.solid[c]&&(W.ice.size<90||W.ice.has(c)))W.ice.set(c,Math.max(t,W.ice.get(c)||0))}
const onIce=o=>W.ice&&W.ice.has(((o.y-1)/C|0)*W.n+(o.x/C|0));
function burnOut(p){p.st=2;if(p.k!='tree')for(const c of p.c){W.solid[c]=0;W.cell[c]=-1}}
function fires(dt){for(const[c,t]of W.ice)t-dt<=0?W.ice.delete(c):W.ice.set(c,t-dt);
 for(const[c,t]of W.fires)t-dt<=0?W.fires.delete(c):W.fires.set(c,t-dt);
 for(const i of W.burning){const p=W.props[i];p.bt-=dt;if(p.k!='barrel'&&R()<dt*.55)igniteAt(p.x+(R()-.5)*34,p.y+(R()-.5)*34,3);if(p.bt<=0){burnOut(p);if(p.k=='barrel')bloom(p.x,p.y-4,60,40)}}W.burning=W.burning.filter(i=>W.props[i].st==1);
 for(const o of everyone()){if(!o.el&&!o.mn&&o.nm===undefined&&FOE[o.k].role=='nest'&&FOE[o.k].t==2)continue;let h=W.fires.has(((o.y-1)/C|0)*W.n+(o.x/C|0));if(!h)for(const i of W.burning){const p=W.props[i];if(Math.abs(p.x-o.x)<12&&Math.abs(p.y-o.y)<11){h=true;break}}if(h)flame(o,10*dt)}}
function chill(x,y,r){for(const i of W.burning){const p=W.props[i];if(Math.hypot(p.x-x,p.y-y)<r)p.bt=Math.min(p.bt,.1)}for(const c of W.fires.keys())if(Math.hypot(c%W.n*C-x,(c/W.n|0)*C-y)<r)W.fires.delete(c)}

/* ---- orders from a player, local or remote ---- */
const wkey=p=>p.slot=='p'?p.L.p:p.slot=='s'||!p.heavy?p.L.s:p.heavy.k,WD=k=>PRIM[k]||SEC[k]||HEAVY[k];
const charge=(p,v)=>{const k=p.slot=='p'?'pc':'sc';if(v!=null)p[k]=Math.max(0,p[k]-v);return p[k]};
const CMD={
 dodge(p){if(p.dead)return;p.inv=Math.max(p.inv,.3);p.dodge=DIVE;p.ch=0;ev('s','dodge');ev('p',p.x,p.y,'w',6)},
 ignite(p){if(p.slot!='p'||!PRIM[p.L.p].ign)return tell(p,'This weapon does not ignite');if(!p.ign&&p.pc<=0){tell(p,'Crystal empty');return}p.ign=!p.ign;if(p.ign)ev('s','ignite')},
 reload(p){if(!WD(wkey(p)).crystal||p.rel>0||charge(p)>=100)return;if(p.res<1)return tell(p,'No crystals left');p.res--;p.rel=.8;p.ign=false;p.ch=0;ev('s','reload')},
 stow(p){if(!p.gs)return tell(p,'You have no shield');if(p.relic>=0)return tell(p,'Your hands are full');p.stow=!p.stow;ev('s','key');tell(p,p.stow?'Shield on your back':oneHand(wkey(p))?'Shield up':'Shield needs a one-handed weapon')},
 slot(p,s){if(!'psh'.includes(s)||s=='h'&&!p.heavy||p.slot==s)return;p.slot=s;p.ch=0;p.ign=false;p.rel=0;ev('s','key')},
 potion(p){if(p.pot<1||p.hp>=100||p.dead)return;p.pot--;p.hp=Math.min(100,p.hp+50);p.burn=0;if(p.L.h=='medic')for(const o of[...live(),...G.min])if(o!==p&&dist(o,p)<50){o.hp=Math.min(o.mh||100,o.hp+35);ev('p',o.x,o.y-6,'b',10)}ev('s','potion');ev('p',p.x,p.y-6,'b',12)},
 use(p){if(p.dead||p.out)return;const u=nearUse(p);if(!u){if(p.slot=='h'&&p.heavy){G.drops.push({id:uid++,x:p.x,y:p.y+2,k:p.heavy.k,ammo:p.heavy.ammo,item:1});p.heavy=null;p.slot='p';ev('s','key')}return}
  if(u.gate){G.gate.st=1;G.gate.t=HOLD;ev('t','Portal opening. Hold on!');wave(5,p);return}
  const d=u.drop;if(!d)return;d.gone=true;ev('p',d.x,d.y-6,'g',12);if(d.k=='relic'){if(p.relic>=0)dropRelic(p);p.relic=d.rel;if(p.gs&&!p.stow)tell(p,'Shield goes on your back');ev('s','relic');ev('t',(G.pl.length>1?p.nm+' found: ':'Found: ')+RELICS[d.rel]);return}
  if(d.k=='chest'){d.gone=false;openChest(d);return}ev('t',(G.pl.length>1?p.nm+': ':'')+dropName(d));if(d.k=='scroll'){if(p.scr.length>=4){d.gone=false;return tell(p,'You can carry 4 scrolls')}p.scr.push(d.s);ev('s','get');return}
  if(PRIM[d.k]||SEC[d.k]){const f=PRIM[d.k]?'p':'s',old=p.L[f];G.drops.push({id:uid++,x:p.x,y:p.y+2,k:old,item:1,q:f=='s'?p.q:undefined,c:f=='p'?p.pc:p.sc});p.L={...p.L,[f]:d.k};if(f=='p')p.pc=d.c==null?100:d.c;else{p.away=0;p.sc=d.c==null?100:d.c;p.q=SEC[d.k].q?d.q==null?qMax(p.L,p.U):d.q:0}p.slot=f;p.ign=false;p.ch=0;p.rel=0;ev('s','get');return}
  ev('s','get');if(d.k=='shield')p.sh={hp:60,wait:0,down:0};else{if(p.heavy)G.drops.push({id:uid++,x:p.x,y:p.y+2,k:p.heavy.k,ammo:p.heavy.ammo,item:1});p.heavy={k:d.k,ammo:d.ammo};p.slot='h';p.ign=false;p.ch=0}},
 cast(p,k,x,y,sc){if(p.dead||p.out||!SPELL[k]||!isFinite(x+y))return;if(k!='recall'&&inZ(p,'anti'))return tell(p,'No magic works in here');if(sc){const i=p.scr.indexOf(k);if(i<0)return;p.scr.splice(i,1)}else if(k!='recall'&&!p.L.sp.includes(k))return;if(k=='hide'){p.hid=HIDE_T;for(const f of G.foes)if(dist(f,p)<200)f.al=false;ev('p',p.x,p.y-6,'w',16);ev('s','port');return}if(k=='demon'){p.dem=DEMON_T;p.ch=0;p.ign=false;p.hid=0;p.hp=Math.min(100,p.hp+30);ev('p',p.x,p.y-6,'f',30,110);ev('q',4);ev('s','boom');return}p.hid=0;if(k=='raise'){ev('o',p.x,p.y,RAISE.r);return raise(p.x,p.y,p)}const d=Math.hypot(x-p.x,y-p.y);if(d>330){x=p.x+(x-p.x)*330/d;y=p.y+(y-p.y)*330/d}if(coop()&&(k=='blink'||k=='recall')){const s=nearPack(p,x,y,[p,...pack(p)]);x=s.x;y=s.y}G.beacons.push({sx:p.x,sy:p.y-6,x:p.x,y:p.y-6,tx:cl(x,30,W.ws-30),ty:cl(y,30,W.ws-30),t:0,k,own:p});ev('s','dodge')},
 respawn(p,x,y){if(!p.dead||live().length||G.lives<1||!isFinite(x+y)||G.rifts.some(r=>r.k=='player'&&r.seat==p.seat))return;const d=Math.hypot(x-p.x,y-p.y);if(d>190){x=p.x+(x-p.x)*190/d;y=p.y+(y-p.y)*190/d}const s=snapFree(W,x,y);if(s)openRift(s.x,s.y,'player',p.seat,p)},
 rune(p,i){const s=W.sites[i];if(s&&s.k=='runes'&&!s.done&&dist(s,p)<34){ev('p',s.x,s.y-10,'a',26,90);siteDone(i);wave(4,p)}},
 quest(p,t,r,d,s){if(G.sc=='hub'&&TERR[t]&&r>=0&&r<4&&d>=1&&d<=12&&s>=0&&s<3)setQuest(t|0,r|0,d|0,s|0)},
 ready(p,x,y){if(G.sc=='hub'&&G.Q&&onSpot(p)&&isFinite(x+y)){const o=G.pl.filter(q=>q!==p&&q.ready).map(q=>q.ready),s=nearPack(p,x,y,o,.9);if(Math.hypot(s.x-x,s.y-y)>8)tell(p,'Moved closer to your friends');p.ready=s;ev('s','ok')}},unready(p){p.ready=null}};
const onSpot=p=>HUB.spots.find(s=>Math.hypot(s.x-p.x,s.y-p.y)<11);
function runCmd(p,n,a){if(!Object.prototype.hasOwnProperty.call(CMD,n))return;if(G.sc=='hub'&&!['quest','ready','unready','dodge'].includes(n))return;CMD[n](p,...a)}
function nearUse(p){if(G.sc=='hub')return null;for(let i=0;i<W.sites.length;i++){const s=W.sites[i];if(s.k=='runes'&&!s.done&&dist(s,p)<24)return{rune:i,n:'Read the runes'}}if(G.gate.st==.5&&dist(G.gate,p)<26)return{gate:1,n:'Open the portal'};let b=20,u=null;for(const d of G.drops)if(d.item){const e=dist(d,p);if(e<b){b=e;u={drop:d,n:d.k=='chest'?'Open chest':'Take '+dropName(d)}}}return u}
const dropName=d=>d.k=='relic'?'relic':d.k=='scroll'?(SPELL[d.s]||SPELL.fireball).n+' scroll':(PRIM[d.k]||SEC[d.k]||SPELL[d.k]||{n:'item'}).n;
function openChest(d){d.k='copen';d.item=0;ev('s','ok');ev('p',d.x,d.y-6,'g',20,70);let n=1;for(const c of CHEST.extra)if(R()<c)n++;else break;for(let i=0;i<n;i++){const t=rollItem(),a=1.57+(i-(n-1)/2)*.8;let x=d.x+Math.cos(a)*17,y=d.y+Math.sin(a)*14+2;if(sol(x,y)){const s=free(d.x,d.y,8,22)||d;x=s.x;y=s.y}const o={id:uid++,x,y,k:t,item:1};
  if(t=='gold'){o.item=0;o.amt=Math.round((10+R()*20)*(1+G.Q.d/6))}else if(['crystal','arrows','potion'].includes(t))o.item=0;else if(t=='primary')o.k=pick(Object.keys(PRIM));else if(t=='secondary')o.k=pick(Object.keys(SEC));else if(t=='heavy'){o.k=pick(Object.keys(HEAVY));o.ammo=HEAVY[o.k].ammo}else if(t=='scroll')o.s=pick(PICKS);G.drops.push(o)}}
function siteDone(i){const s=W.sites[i];if(s.done)return;s.done=1;ev('s','ok');const l=W.sites.filter(q=>!q.done).length;if(l)ev('t','Done. '+l+' to go');else{G.gate.st=.5;ev('t','Quest done. Return to the portal')}}

const volR=c=>14+26*c,ring0=(x,y,r,n)=>{const g=rng(x*7+y*13);return Array.from({length:n},()=>{const a=g()*TAU,d=Math.sqrt(g())*r;return{x:x+Math.cos(a)*d,y:y+Math.sin(a)*d*.8}})};
function volley(x,y,r,n){x=Math.round(x);y=Math.round(y);r=Math.round(r);G.volleys.push({x,y,r,t:0,i:0,p:ring0(x,y,r,n)});G.ev.push([++evN,'V',x,y,r,n]);G.evT.push(performance.now())}
function volleys(dt,real){for(const v of G.volleys){v.t+=dt;while(v.i<v.p.length&&v.t>.5+v.i*.06){const q=v.p[v.i++];puff(q.x,q.y,'a',5,45);if(!real)continue;for(const f of G.foes)if(Math.hypot(f.x-q.x,f.y-q.y)<11+FOE[f.k].r)hurtFoe(f,20);for(const p of live())if(Math.hypot(p.x-q.x,p.y-q.y)<11)hurtP(p,11,null,true);for(const h of G.hyd)if(Math.hypot(h.x-q.x,h.y-q.y)<16)hurtH(h,12)}}G.volleys=G.volleys.filter(v=>v.i<v.p.length||v.t<.5)}
function move(o,dx,dy,r){const X=o.x+dx,Y=o.y+dy;if(!(sol(X-r,o.y-2)||sol(X+r,o.y-2)||sol(X-r,o.y)||sol(X+r,o.y)))o.x=X;if(!(sol(o.x-r,Y-2)||sol(o.x+r,Y-2)||sol(o.x-r,Y)||sol(o.x+r,Y)))o.y=Y}

/* ---- one step of the world ---- */
function sim(dt){G.t+=dt;G.heat-=dt;if(G.sc=='hub'){for(const p of G.pl){p.dodge-=dt;p.inv-=dt;if(p.ready&&!onSpot(p))p.ready=null}if(G.Q&&G.pl.every(p=>p.ready)){if((G.go=(G.go||0)+dt)>1.2)startMission()}else G.go=0;return}
 const g0=G;for(const p of G.pl){stepPlayer(p,dt);if(G!==g0)return}
 if((G.flowT-=dt)<0){G.flowT=.35;const l=[...live().filter(p=>seen(p)),...G.hyd,...G.min];if(l.length)bfs(W,l)}
 G.horn-=dt;const T=TERR[G.Q.t];if((G.patrol-=dt)<0){G.patrol=SCALE.patrol(G.Q.d)*(.8+R()*.6);const t=pick(live());if(t&&G.foes.length<SCALE.cap(G.Q.d,G.pl.length)*.6)for(let i=0;i<3+G.Q.d/4;i++)near(t.x,t.y,220,300,pick(T.mix),R()<.5)}
 W.sites.forEach((s,i)=>{if(s.k=='hold'&&!s.done){const on=live().filter(p=>dist(p,s)<34).length;if(on){if(!s.go){s.go=1;wave(4,s)}s.p+=dt/16;s.w=(s.w||6)-dt;G.heat=2;if(s.w<0){s.w=7;wave(2,s)}if(s.p>=1){s.p=1;siteDone(i)}}}});
 const g=G.gate;if(g.st==1){G.heat=2;g.t-=dt;if((G.wave-=dt)<0){G.wave=6.5;const c=pick(live())||g;for(let i=0;i<3+G.Q.d/4;i++)near(c.x,c.y,140,200,R()<.03*G.Q.d?T.brute:pick(T.mix),true)}if(g.t<=0){g.st=2;ev('t','Portal open. Get in!');ev('s','port')}}
 if(g.st==2){for(const p of live())if(Math.hypot(p.x-g.x,p.y-g.y)<12){p.out=true;ev('s','port');ev('p',p.x,p.y,'a',20,80);if(!G.outT)G.outT=15}if(G.outT>0){G.outT-=dt;if(!live().length&&!G.pl.some(p=>p.dead&&G.lives>0)||G.outT<=0)return finish(true)}}
 foes(dt);minStep(dt);shots(dt);magic(dt);zones(dt);volleys(dt,true);fires(dt);for(const b of G.bodies)b.t+=dt;G.bodies=G.bodies.filter(b=>b.t<BODY_T);for(const w of G.walls)w.flash-=dt;
 G.foes=G.foes.filter(f=>!f.dead);G.drops=G.drops.filter(d=>!d.gone);G.shots=G.shots.filter(s=>!s.gone)}
function stepPlayer(p,dt){for(const k of['cd','dcd','inv','flash','swing','dodge'])p[k]-=dt;if(p.out)return;
 if(p.dead){p.deadT+=dt;if(!G.rifts.some(r=>r.k=='player'&&r.seat==p.seat)){const ally=live()[0];if(G.lives>0||p.freeIn){if(p.freeIn){const s=ally?free(ally.x,ally.y,14,40)||ally:snapFree(W,p.x,p.y);openRift(s.x,s.y,'player',p.seat)}}else if(!live().length&&!G.pl.some(q=>q.out)&&!G.rifts.some(r=>r.k=='player'))finish(false)}return}
 if(p.dem>0){p.dem-=dt;p.burn=0;if(p.dem<=0){p.ch=0;p.beam=0;ev('p',p.x,p.y-6,'w',18);tell(p,'Your form fades')}}if(p.hid>0){p.hid-=dt;if(p.hid<=0)tell(p,'You can be seen again')}if(p.gs){const s=p.gs;if(s.down>0){s.down-=dt;if(s.down<=0)s.hp=SHIELD[p.L.sd].hp}else if((s.wait-=dt)<0)s.hp=Math.min(SHIELD[p.L.sd].hp,s.hp+12*dt)}
 if(p.dodge>0&&p.L.h=='horned'){p.hh=p.hh||new Set();for(const f of G.foes)if(!p.hh.has(f)&&dist(f,p)<9+FOE[f.k].r){p.hh.add(f);hurtFoe(f,16);if(!f.dead){knock(f,Math.atan2(f.y-p.y,f.x-p.x),20);f.stun=1.2}}}else p.hh=null;
 if(p.burn>0){p.burn-=dt;hurtP(p,4*dt,null,true,'fire');if(p.dead)return}
 if(p.rel>0){p.rel-=dt;if(p.rel<=0){p[p.slot=='p'?'pc':'sc']=100;ev('p',p.x,p.y-8,'a',8)}}
 const quick=p.in.pc!=p.seen;if(quick&&p.hid>0)p.hid=0;if(quick){p.seen=p.in.pc;p.was=false}const dn=p.in.dn;if(quick&&!dn){p.in.dn=true;attack(p,Math.max(dt,.05),true,false);p.in.dn=false;attack(p,dt,false,true)}else attack(p,dt,dn&&!p.was,!dn&&p.was);p.was=dn;
 if(p.ign&&p.L.p=='scythe')for(const o of everyone())if(o!==p&&dist(o,p)<27+rad(o))hurtAny(o,(isP(o)?5:11)*dt,'necro',true);if(p.ign){p.pc-=SWORD.drain*dt;if(p.pc<=0){p.pc=0;p.ign=false;tell(p,'Crystal empty, reload')}}
 if(p.sh){const s=p.sh;if(s.down>0){s.down-=dt;if(s.down<=0)s.hp=60}else if((s.wait-=dt)<0)s.hp=Math.min(60,s.hp+9*dt)}
 const qm=qMax(p.L,p.U);for(const d of G.drops)if(!d.item&&!d.gone&&d.k!='copen'&&d.k!='spearg'&&Math.hypot(d.x-p.x,d.y-p.y)<12){if(d.k=='gold'){G.gold+=d.amt|0;d.gone=true;ev('s','get');ev('p',d.x,d.y-4,'g',8);ev('t','+'+(d.amt|0)+' gold');continue}const bow=qm&&isFinite(qm);if(d.k=='knife'){if(p.L.s!='knives'||p.q>=qm)continue;p.q++;d.gone=true;ev('s','get');continue}if(d.k=='arrows'){if(bow&&p.q>=qm||!bow&&p.res>=6)continue;bow?p.q=Math.min(qm,p.q+Math.ceil(qm/3)):p.res++}else if(d.k=='crystal'){if(p.res>=6)continue;p.res++}else{if(p.pot>=potMax(p))continue;p.pot++}d.gone=true;ev('s','get')}}
function finish(w){if(G.over)return;const got=G.pl.filter(p=>p.out&&p.relic>=0).map(p=>p.relic);if(w)for(const k of got)ev('r',k);const res={n:sceneN*100+(R()*99|0),w,t:Math.round(G.t),k:G.kills,ff:Math.round(G.ff),done:W.sites.filter(s=>s.done).length,of:W.sites.length,rel:w?got:[],q:G.Q.n,d:G.Q.d};res.xp=w?REWARD.xp(res.d,res.done):25*res.done;res.found=G.gold;res.gold=w?REWARD.gold(res.d)+G.gold:G.gold>>1;const e=G.ev,et=G.evT;G.over=1;G.Q=null;startHub();G.ev=e;G.evT=et;G.res=res;results(res)}
const BODY_T=45;
function foes(dt0){const L0=live(),V0=L0.filter(p=>!(p.hid>0));for(const f of G.foes){const T=FOE[f.k],dt=dt0*(inZ(f,'slow')?.35:1),blind=inZ(f,'dark'),T0=blind?[]:[...V0,...G.hyd,...G.min];f.t+=dt;f.cd-=dt;f.flash-=dt;f.slow-=dt;if(f.burn>0){f.burn-=dt;hurtFoe(f,4*dt,'')}if(f.dead)continue;
  let t=null,e=1e9;let w0=1e9;for(const p of T0){const q=dist(p,f),w=p.taunt&&q<85?q*.35:q;if(w<w0&&(p.nm===undefined||seen(p,f))){w0=w;e=q;t=p}}if(f.stun>0){f.stun-=dt;f.wind=0;continue}
  if(T.role=='nest'){if(e<170&&f.cd<0){f.cd=Math.max(3,7-G.Q.d*.3);for(let i=0;i<1+(G.Q.d>6);i++)near(f.x,f.y,14,30,pick(TERR[G.Q.t].mix.slice(0,4)),true);ev('p',f.x,f.y,'d',8)}continue}
  if(!t){f.al=false}const dx=t?t.x-f.x:0,dy=t?t.y-f.y:0,dm=T.dmg*SCALE.dmg(G.Q.d);
  if(!f.al){if(e<(t&&t.nm!==undefined&&t.L.b=='cloak'?52:105))f.al=true;if((f.wt=(f.wt||0)-dt)<0){f.wt=1+R()*3;const a=R()*TAU,s=R()<.5?0:10;f.wx=Math.cos(a)*s;f.wy=Math.sin(a)*s}move(f,f.wx*dt,f.wy*dt,3);continue}
  if(e<200)G.heat=Math.max(G.heat,1.5);f.f=dx>0?1:-1;const sp=T.sp*(f.slow>0||onIce(f)?.4:1),back=Math.atan2(-dy,-dx);
  if(f.wind>0){f.wind-=dt;if(f.wind<=0){if(T.role=='ranged'){const a=Math.atan2(dy,dx)+(R()-.5)*.12,v=T.fire?105:130;shoot({x:f.x+Math.cos(a)*7,y:f.y-5+Math.sin(a)*7,vx:Math.cos(a)*v,vy:Math.sin(a)*v,d:dm,k:T.fire?'ebolt':'arrow',el:T.fire?'fire':'',by:f,l:1.6});ev('s',T.fire?'slash':'bow')}
     else if(T.role=='brute'){const X=f.x+f.f*T.r*1.3,r=T.boss?32:22;ev('s','boom');ev('q',4);ev('p',X,f.y,T.fire?'f':'d',14,70);for(const p of L0)if(Math.hypot(p.x-X,p.y-f.y)<r)hurtP(p,dm,back);for(const o of G.foes)if(o!==f&&FOE[o.k].role!='nest'&&Math.hypot(o.x-X,o.y-f.y)<r-2)hurtFoe(o,T.dmg);for(const m of G.min)if(Math.hypot(m.x-X,m.y-f.y)<r+m.r)hurtM(m,dm);for(const w of[...G.walls])if(w.c.some(c=>Math.hypot(c%W.n*C+4-X,(c/W.n|0)*C+4-f.y)<r))hurtWall(w,dm);for(const h of G.hyd)if(Math.hypot(h.x-X,h.y-f.y)<r+4)hurtH(h,dm);if(T.fire){igniteAt(X,f.y,r);for(let i=0;i<4;i++)groundFire(X+(R()-.5)*r,f.y+(R()-.5)*r,2)}}
     else if(f.wl){if(!f.wl.dead)hurtWall(f.wl,dm)}else if(e<18){hurtT(t,t.prone?dm*1.25:dm,back);if(t.L&&t.L.b=='frostg')f.slow=2.5}f.wl=null}continue}
  if(T.role=='caller'){if(f.blow>0){f.blow-=dt;if(f.blow<=0){G.horn=22-G.Q.d;wave(3,t);ev('t','Reinforcements!')}continue}if(G.horn<=0&&e<130){f.blow=1.8;G.horn=5;ev('s','horn');continue}}
  const br=T.role=='brute',ra=T.role=='ranged';let nr=e<(br?T.r+15:13);f.wl=null;if(!nr&&!ra&&G.walls.length){const w=wallAt(f.x+dx/e*11,f.y+dy/e*11)||wallAt(f.x+dx/e*6,f.y+dy/e*6);if(w&&(W.flow[(f.y/C|0)*W.n+(f.x/C|0)]*C>e*1.8)){nr=true;f.wl=w}}
  if(ra?e<115&&f.cd<0:nr&&f.cd<0){f.wind=br?.65:ra?.5:.22;f.cd=br?2:ra?2.1:.9;continue}
  if(ra&&e<95&&e>55||nr)continue;const N=W.n;
  let vx=0,vy=0;if(ra&&e<=55){vx=-dx/e;vy=-dy/e}else if(e<26){vx=dx/e;vy=dy/e}else{const i=f.x/C|0,j=f.y/C|0;let b=W.flow[j*N+i],bi=0,bj=0;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const n=(j+y)*N+i+x;if(W.flow[n]<b&&(!x||!y||!W.solid[j*N+i+x]&&!W.solid[(j+y)*N+i])){b=W.flow[n];bi=x;bj=y}}const tx=(i+bi)*C+4-f.x,ty=(j+bj)*C+5-f.y,l=Math.hypot(tx,ty)||1;vx=tx/l;vy=ty/l}
  for(const o of G.foes)if(o!==f){const x=f.x-o.x,y=f.y-o.y,l=Math.hypot(x,y);if(l>0&&l<FOE[o.k].r+T.r){vx+=x/l*.7;vy+=y/l*.7}}move(f,vx*sp*dt,vy*sp*dt,2)}}
function shots(dt0){for(const s of G.shots){const dt=dt0*(inZ(s,'slow')?.3:1);if(s.ret){s.l-=dt;returning(s,dt);continue}if(s.k=='bolt'&&(s.zp+=dt)>.05){s.zp=0;ev('b',s.x,s.y,s.x+(R()-.5)*40,s.y+(R()-.5)*40)}if(s.k=='wave')chill(s.x,s.y,13);s.age+=dt;s.l-=dt;
  if(s.home){let b=80,t=null;for(const f of G.foes){const e=Math.hypot(f.x-s.x,f.y-5-s.y);if(e<b&&Math.abs(angd(Math.atan2(f.y-5-s.y,f.x-s.x),Math.atan2(s.vy,s.vx)))<1){b=e;t=f}}if(t){let a=Math.atan2(s.vy,s.vx);a+=cl(angd(Math.atan2(t.y-5-s.y,t.x-s.x),a),-6*dt,6*dt);s.vx=Math.cos(a)*170;s.vy=Math.sin(a)*170}}
  s.x+=s.vx*dt;s.y+=s.vy*dt;
  if(s.split&&s.age>s.split){s.gone=true;const a=Math.atan2(s.vy,s.vx);for(let i=-4;i<=4;i++)shoot({x:s.x,y:s.y,vx:Math.cos(a+i*.14)*210,vy:Math.sin(a+i*.14)*210,d:s.d,k:'marrow',own:s.own,l:.55,pierce:1});ev('s','bow');continue}
  let wall=sol(s.x,s.y+4),stop=s.l<=0||wall;if(wall){const w=wallAt(s.x,s.y+4);if(w)hurtWall(w,s.d*(s.own?.6:1))}
  if(s.heal){if(!stop&&mendHit(s))stop=true;if(stop){s.gone=true;ev('p',s.x,s.y,'n',5)}continue}
  if(!stop)for(const f of G.foes){if(f===s.by||s.hit&&s.hit.has(f))continue;if(Math.hypot(f.x-s.x,f.y-5-s.y)<FOE[f.k].r+s.r){if(s.k=='ball'||s.k=='bigball'){stop=true;break}hurtFoe(f,s.d,s.el);if(s.k=='disc')s.hit.add(f);onHit(s,f);if(s.k=='disc')break;if(s.pierce)(s.hit=s.hit||new Set()).add(f);else{stop=true;break}}}
  if(!stop&&s.by&&!s.by.mn)for(const m of G.min)if(Math.hypot(m.x-s.x,m.y-5-s.y)<m.r+s.r){hurtM(m,s.d);stop=true;break}
  if(!stop&&s.k!='ball'&&s.k!='bigball'&&s.k!='disc')for(const h of G.hyd){if(s.hit&&s.hit.has(h))continue;if(Math.hypot(h.x-s.x,h.y-7-s.y)<8+s.r){hurtH(h,s.own?s.d*.6:s.d);if(s.pierce)(s.hit=s.hit||new Set()).add(h);else{stop=true;break}}}
  if(!stop)for(const p of live()){if(p===s.own&&s.age<.3||p.inv>0||s.hit&&s.hit.has(p)||low(p)&&s.age>.22)continue;if(Math.hypot(p.x-s.x,p.y-5-s.y)<4+s.r){if(p===s.own&&(s.k=='disc'||s.k=='spear'))continue;if(s.k!='ball'&&s.k!='bigball')hurtP(p,s.own?s.d*.6:s.d,Math.atan2(-s.vy,-s.vx),!!s.own,s.el);onHit(s,p);if(s.k=='disc')continue;if(s.el=='fire')setBurn(p,1.2);if(s.pierce)(s.hit=s.hit||new Set()).add(p);else{stop=true;break}}}
  if(s.el=='fire'&&(stop||R()<.3))igniteAt(s.x,s.y+4,stop?8:s.r*.5);
  if(stop&&s.k=='disc'){s.ret=1;s.l=4;continue}if(stop){s.gone=true;shotEnds(s);if(s.k=='bigball'||s.k=='spear'||s.k=='knife')continue;if(s.k=='ball')bloom(s.x-s.vx*dt*2,s.y-s.vy*dt*2,95,s.d);else{ev('p',s.x,s.y,s.el=='fire'?'f':'w',4);if(s.k=='ebolt')groundFire(s.x,s.y+4,1.6)}}}}
const openRift=(x,y,k,seat,own)=>{const u=own?own.U:upP(''),a=own?Math.atan2(y-own.y,x-own.x):0;G.rifts.push({x,y,t:0,T:(RIFT_TIME-.4*u[3])*((SPELL[k]||{}).fast?.5:1),rad:RIFT_R-3*u[4],k,seat,u,own,dir:((Math.round((a+Math.PI/2)/(Math.PI/4))%4)+4)%4,from:own?{x:own.x,y:own.y}:null});ev('s','rift')};
function magic(dt){for(const b of G.beacons){b.t+=dt;const q=Math.min(1,b.t/.4);b.x=b.sx+(b.tx-b.sx)*q;b.y=b.sy+(b.ty-b.sy)*q-Math.sin(q*3.14)*22;if(q>=1){b.gone=true;
   if(b.k=='recall'){const d=G.pl.find(p=>p.dead&&!G.rifts.some(r=>r.seat==p.seat&&r.k=='player'));if(!d||G.lives<1)continue;const s=snapFree(W,b.tx,b.ty);openRift(s.x,s.y,'player',d.seat,b.own);continue}
   let s={x:b.tx,y:b.ty};if(inZ(s,'anti')){ev('p',s.x,s.y,'v',14);tell(b.own,'The field swallows your spell');continue}if(b.k!='meteor'&&sol(s.x,s.y))s=free(s.x,s.y,4,30)||s;openRift(s.x,s.y,b.k,-1,b.own)}}G.beacons=G.beacons.filter(b=>!b.gone);
 for(const r of G.rifts){const was=r.t;r.t+=dt;if(r.t<r.T){const rad=(r.rad||RIFT_R)*(.5+.5*r.t/r.T);for(const o of everyone())if(Math.hypot(o.x-r.x,o.y-r.y)<rad)flame(o,RIFT_DPS*dt);if(R()<dt*4)igniteAt(r.x,r.y,rad);continue}
   if(was<r.T){ev('p',r.x,r.y-6,'v',18,80);ev('s','port');const S=SPELL[r.k];
    if(r.k=='player'){const p=G.pl.find(p=>p.seat==r.seat);if(p&&p.dead){if(!r.free&&!p.freeIn)G.lives--;const keep={res:Math.max(2,p.res),pot:Math.max(1,p.pot),q:Math.max(p.q,(isFinite(p.q)?8:p.q)),cds:p.cds,used:p.used,scr:p.scr};Object.assign(p,fresh(p.L,p.U),r.free?{}:keep);p.freeIn=false;p.inv=2.2;place(p,r.x,r.y)}}
    else if(r.k=='meteor'){for(let i=0;i<10;i++){const a=R()*TAU,d=Math.sqrt(R())*52;const m={x:r.x+Math.cos(a)*d,y:r.y+Math.sin(a)*d,t:-.22*i};G.meteors.push(m);G.ev.push([++evN,'M',Math.round(m.x),Math.round(m.y),22*i]);G.evT.push(performance.now())}}
    else if(!S.item&&!S.el)castDone(r.k,r.x,r.y,r);else if(S.item)G.drops.push({id:uid++,x:r.x,y:r.y,k:S.item,item:1,ammo:HEAVY[S.item]?HEAVY[S.item].ammo+(r.u?r.u[2]:0):0});else{const u=r.u||[],hp=HYDRA.hp+50*(u[7]|0);G.hyd.push({id:uid++,x:r.x,y:r.y,el:S.el,hp,mh:hp,n:HYDRA.heads+(u[6]|0),l:26,a:0,cd:0,on:0})}}}
 G.rifts=G.rifts.filter(r=>r.t<r.T+.45);
 for(const m of G.meteors){m.t+=dt;if(m.t>.7){m.gone=true;blast(m.x,m.y,19,42,'fire');ev('p',m.x,m.y,'f',16,90);groundFire(m.x,m.y,2.2);groundFire(m.x+8,m.y,1.8);groundFire(m.x,m.y-8,1.8)}}G.meteors=G.meteors.filter(m=>!m.gone);
 for(const h of G.hyd){const z=h.n*.4;h.flash-=dt;h.l-=dt;h.cd-=dt;h.on=0;if(inZ(h,'anti'))continue;let b=h.el=='bolt'?115:75,t=null;for(const f of G.foes){const e=dist(f,h);if(e<b){b=e;t=f}}if(!t)continue;h.a+=cl(angd(Math.atan2(t.y-h.y,t.x-h.x),h.a),-5*dt,5*dt);
  if(h.el=='bolt'){if(h.cd<0){h.cd=2.2/h.n;chain(h.x,h.y-10,t,3,15,h)}continue}h.on=1;const inC=o=>dist(o,h)<72&&Math.abs(angd(Math.atan2(o.y-h.y,o.x-h.x),h.a))<.42;
  if(h.el=='fire'){for(const f of G.foes)if(inC(f))hurtFoe(f,28*z*dt,'fire');for(const p of live())if(inC(p))flame(p,16*dt);if(R()<dt*8){const a=h.a+(R()-.5)*.8,d=15+R()*55;igniteAt(h.x+Math.cos(a)*d,h.y+Math.sin(a)*d,4)}}
  else{for(const f of G.foes)if(inC(f))hurtFoe(f,15*z*dt,'ice');for(const p of live())if(inC(p))hurtP(p,9*dt,null,true);if(R()<dt*26){const a=h.a+(R()-.5)*.8,d=12+R()*58;groundIce(h.x+Math.cos(a)*d,h.y+Math.sin(a)*d,5+R()*3)}if(R()<dt*6)chill(h.x+Math.cos(h.a)*36,h.y+Math.sin(h.a)*36,30)}}
 for(const h of G.hyd)if(h.l<=0||h.hp<=0)ev('p',h.x,h.y,'w',16,60);G.hyd=G.hyd.filter(h=>h.l>0&&h.hp>0);
 for(const b of G.blooms){b.t+=dt;const n=Math.min(b.q.length,b.t*420|0);for(;b.n<n;b.n++){const c=b.q[b.n];if(R()<.1)groundFire(c%W.n*C+4,(c/W.n|0)*C+4,1+R()*1.2)}
  if(b.t<.45){const S=new Set(b.q.slice(0,n));for(const o of everyone()){const r=rad(o);if(!b.hit.has(o)&&[-r,0,r].some(q=>S.has(((o.y-2)/C|0)*W.n+((o.x+q)/C|0)))){b.hit.add(o);o.nm!==undefined?(hurtP(o,b.d*.7,null,true,'fire'),setBurn(o,1.5)):o.mn?hurtM(o,b.d*.4):o.el?hurtH(o,b.d*.6):hurtFoe(o,b.d,'fire')}}}}G.blooms=G.blooms.filter(b=>b.t<.6)}
