// Finished pictures on shared sheets, and the workers that paint them. Each sheet has a twin that holds slopes for the light.
let NM=true;const Art=(()=>{
const SHEETS={},SC={};
const make=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function cell(group,w,h,nm){const k=group+(nm?'':'-'),A=SHEETS[k]||(SHEETS[k]=[]);let a=A[A.length-1];if(a&&a.x+w>1024){a.x=0;a.y+=a.h;a.h=0}if(!a||a.y+h>1024){const c=make(Math.max(1024,w),Math.max(1024,h));a={c,g:c.getContext('2d'),x:0,y:0,h:0};if(nm){a.n=make(c.width,c.height);a.ng=a.n.getContext('2d')}A.push(a)}const o={a,c:a.c,n:a.n,x:a.x,y:a.y,w,h};a.x+=w+1;a.h=Math.max(a.h,h+1);return o}
function lay(group,r){const s=cell(group,r.w,r.h,!!r.nrm);s.a.g.putImageData(new ImageData(r.data,r.w,r.h),s.x,s.y);if(r.nrm)s.a.ng.putImageData(new ImageData(r.nrm,r.w,r.h),s.x,s.y);delete s.a;s.l=r.l;s.t=r.t;if(r.sh)s.sh=lay(group,r.sh);return s}
const groupOf=k=>k=='F'||k=='P'?'live':'rest',keep=(key,kind,r)=>SC[key]=lay(groupOf(kind),r);
/* orders */
let crew=[],fast=[],slow=[],world=0;const waiting=new Map;
function hire(){try{const n=Math.max(1,Math.min(3,(navigator.hardwareConcurrency||2)-1));for(let i=0;i<n;i++){const w=new Worker('js/worker.js');w.busy=0;w.world=0;w.onmessage=e=>{w.busy--;const m=waiting.get(e.data.key);if(m){waiting.delete(e.data.key);if(e.data.r)m.done(e.data.r)}feed()};w.onerror=e=>{if(e.preventDefault)e.preventDefault();crew=[];for(const m of waiting.values())if(m.sent){m.sent=0;fast.push(m)}};crew.push(w)}}catch(e){crew=[]}}
function feed(){for(const w of crew)while(w.busy<2){const m=fast.pop()||slow.shift();if(!m)return;if(m.sent||waiting.get(m.key)!==m)continue;m.sent=1;w.busy++;if(m.w&&w.world!==m.w){w.world=m.w;w.postMessage({world:{t:m.w.t,n:m.w.n,hub:m.w.hub,kind:m.w.kind}})}w.postMessage({key:m.key,kind:m.kind,args:m.args})}}
function order(key,kind,args,later,done,w){const o=waiting.get(key);if(o){if(!later&&!o.sent&&o.later){o.later=0;fast.push(o)}return}const m={key,kind,args,later,done,w};waiting.set(key,m);(later?slow:fast).push(m);if(fast.length>70){const x=fast.shift();if(!x.sent)waiting.delete(x.key)}if(crew.length)feed()}
const paint=m=>m.kind=='tile'?tilePix(m.w,...m.args):MAKER[m.kind](...m.args);
/* with no workers, paint a little between frames instead */
function idle(ms){if(crew.length)return;const t=performance.now();do{const m=fast.pop()||slow.shift();if(!m)return;if(waiting.get(m.key)!==m)continue;waiting.delete(m.key);m.done(paint(m))}while(performance.now()-t<ms)}
const keyOf=(kind,a)=>kind+','+a.join();
/* get: have it now, whatever it takes. ask: order it, and return it only if it is ready */
const get=(kind,...a)=>{const k=keyOf(kind,a);if(SC[k])return SC[k];waiting.delete(k);return keep(k,kind,MAKER[kind](...a))};
const ask=(kind,a,later)=>{const k=keyOf(kind,a);if(SC[k])return SC[k];order(k,kind,a,later,r=>SC[k]||keep(k,kind,r));return null};
const twin=r=>{const f=d=>{const c=make(r.w,r.h);c.getContext('2d').putImageData(new ImageData(d,r.w,r.h),0,0);return c};return{c:f(r.data),n:f(r.nrm)}};
const tile=(w,i,j,later,done)=>{w.id=w.id||++world;order('tile,'+w.id+','+i+','+j,'tile',[i,j],later,r=>{if(w===W||w===TWd)done(twin(r))},w)};
/* the closest finished picture of the same thing, while the right one is being painted */
const last={};
function near(who,kind,a,alts){const s=ask(kind,a);if(s)return last[who]=s;for(const v of alts){const q=SC[keyOf(kind,v)];if(q)return q}return last[who]||(last[who]=get(kind,...a))}
/* throw away monsters and players between quests, so memory stays small */
const forget=()=>{for(const a of SHEETS.live||[])a.c.width=a.n.width=0;for(const a of SHEETS['live-']||[])a.c.width=0;SHEETS.live=[];SHEETS['live-']=[];for(const k in SC)if(k[1]==','&&(k[0]=='F'||k[0]=='P'))delete SC[k];for(const k in last)delete last[k];for(const[k,m]of waiting)if(!m.sent)waiting.delete(k);fast=[];slow=[]};
return{get,ask,near,tile,forget,idle,hire,lay,SC,info:()=>({crew:crew.length,waiting:waiting.size,made:Object.keys(SC).length,sheets:Object.values(SHEETS).flat().length})}})();
/* one-off pictures made on the page */
const baked=(key,f)=>Art.SC[key]||(Art.SC[key]=Art.lay('rest',f()));
const qn=(a,n)=>((Math.round(a/TAU*n)%n)+n)%n;
const turns=(i,n,f)=>[0,1,-1,2,-2].flatMap(d=>f((i+d+n)%n));
const shieldS=(k,a)=>Art.near('S'+k,'S',[k,qn(a,32)],turns(qn(a,32),32,i=>[[k,i]]));
const mimicS=(a,m,ph)=>{const i=qn(a,16),k=ph<0?-1:ph*4|0;return Art.near('MI','MI',[i,m,k],turns(i,16,j=>[[j,m,k],[j,m,-1],[j,1,k]]))};
const pmimicS=(a,m,ph)=>{const i=qn(a,16),k=ph<0?-1:ph*4|0;return Art.near('PM','PM',[i,m,k],turns(i,16,j=>[[j,m,k],[j,m,-1],[j,1,k]]))};
const sheepS=(a,ph)=>{const i=qn(a,16),k=ph<0?-1:ph*4|0;return Art.near('SH','SH',[i,k],turns(i,16,j=>[[j,k],[j,-1],[j,0]]))};
function playerSprite(L,seat,a,la,ph,q){const i=q16(a),j=ph<0?i:q16(la),f=ph<0?-1:(ph*8|0)%8,Q=Math.round(q*4),A=[L.h,L.b,seat,i,Q>2?0:j,f,Q];return Art.near('P'+L.h+L.b+seat,'P',A,[[...A.slice(0,5),-1,Q],...turns(i,16,d=>[0,1,-1].flatMap(e=>[[L.h,L.b,seat,d,Q>2?0:f<0?d:j,f<0?-1:(f+e+8)%8,Q]])),...turns(i,16,d=>[[L.h,L.b,seat,d,Q>2?0:d,-1,Q]])])}
function foeSprite(k,a,ph,act,dead){const i=q16(a),f=ph<0?-1:(ph*8|0)%8,z=dead?1:0;return Art.near('F'+k+z,'F',[k,i,f,act,z],turns(i,16,d=>[[k,d,f,act,z],[k,d,f<0?0:(f+1)%8,act,z],[k,d,f<0?0:(f+7)%8,act,z],[k,d,-1,act,z],[k,d,f,0,z]]))}
const weaponSprite=(k,a,st)=>{const i=qn(a,32);return Art.near('W'+k,'W',[k,i,st],turns(i,32,d=>[[k,d,st],[k,d,0]]))};
const hydraSprite=(el,n,a,fr)=>{const i=qn(a,8);return Art.near('H'+el+n,'H',[el,n,i,fr],turns(i,8,d=>[[el,n,d,fr],[el,n,d,(fr+1)%4]]))};
const propS=(k,v)=>v==null?Art.get('R',k):Art.get('R',k,v),treeS=(t,v)=>Art.get('T',t,v),wallS=(t,v)=>Art.get('B',t,v),tuftS=(t,v)=>Art.get('G',t,v);
const itemS=(k,v)=>k=='runes'?propS('runes',v|0):k=='chakg'?Art.get('W','chakram',5,0):k=='taxe'?Art.get('W','taxe',5,0):PRIM[k]||SEC[k]||HEAVY[k]||W3[k]?Art.get('W',k,qn(-.75,32),0):SHIELD[k]?Art.get('S',k,qn(1.3,32)):propS(k);
/* paint a quest's scenery and monsters ahead of time */
function stockUp(w){Art.forget();for(let v=0;v<4;v++){Art.ask('T',[w.t,v]);if(v<3){Art.ask('B',[w.t,v]);Art.ask('G',[w.t,v])}}for(const k of['crate','barrel','crystal','gold','potion','arrows'])Art.ask('R',[k]);const T=TERR[w.t];for(const k of[...new Set(T.mix),T.brute])for(let i=0;i<16;i++)for(const f of[-1,0,2,4,6])Art.ask('F',[k,i,f,0,0],1)}
Art.hire();
