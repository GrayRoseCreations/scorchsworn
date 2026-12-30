// Map building. The same seed always gives the same map, so friends see the same world.
const C=8;let W=null;
const sn=x=>Math.round(Math.sin(x)*1e4)/1e4,cs=x=>Math.round(Math.cos(x)*1e4)/1e4;
const BIO=[
 {path:['#a9794f','#a4744b','#ae7f54'],g:['#546f49','#5f7a4a','#48644a'],s:['#6d8a50','#425c44','#7d9a58'],f:['#f2b5d0','#ffe08a','#e8f0ff'],fl:['#6f5f7c','#675774'],void:'#25344a'},
 {path:['#77718a','#716b84','#7e7891'],g:['#5a6272','#646d7a','#4e566a'],s:['#6f7a86','#49516a','#848f94'],f:['#c9d4e8','#8dff8a','#a897b5'],fl:['#6a6580','#625d78'],void:'#23233a'},
 {path:['#8a5a50','#84544b','#925f54'],g:['#5e3540','#6a3b42','#522d3b'],s:['#7a4548','#4a2638','#8f524c'],f:['#ff8a3c','#ffc04a','#c2453a'],fl:['#4d3345','#452d3f'],void:'#2a1420'}];
function blank(n,t){return{n,ws:n*C,t,solid:new Uint8Array(n*n),props:[],cell:new Int16Array(n*n).fill(-1),flow:new Uint16Array(n*n),fires:new Map(),ice:new Map(),wall:new Map(),camps:[],burning:[],sites:[],relics:[]}}
const sol=(x,y)=>{const i=x/C|0,j=y/C|0;return x<0||y<0||i>=W.n||j>=W.n||W.solid[j*W.n+i]>0};
function bfs(w,src){const N=w.n,f=w.flow;f.fill(65535);const q=new Int32Array(N*N);let h=0,t=0;for(const p of src){const s=(p.y/C|0)*N+(p.x/C|0);if(s>=0&&s<N*N&&f[s]){f[s]=0;q[t++]=s}}while(h<t){const c=q[h++],d=f[c]+1;for(const o of[1,-1,N,-N]){const n=c+o;if(n>=0&&n<N*N&&!w.solid[n]&&f[n]>d){f[n]=d;q[t++]=n}}}}
const FLAM={tree:1,bush:1,crate:1,barrel:1};
function addProp(w,k,i,j,v){const N=w.n,id=w.props.length,wide=k=='tree',c=[j*N+i];if(wide)c.push(j*N+i+1);if(c.some(q=>w.solid[q]||w.cell[q]>=0))return;
 w.props.push({id,k,v,x:i*C+(wide?8:4),y:j*C+7,c,st:0,bt:0});for(const q of c){if(k!='bush')w.solid[q]=1;if(FLAM[k])w.cell[q]=id}}
function genMission(seed,Q){const kinds=Q.tasks.flatMap(t=>Array(t.n).fill(t.k)),mid=80;
 for(let att=0;att<40;att++){const g=rng(seed+att*7919),w=blank(160,Q.t),N=160,sp=[{i:mid,j:mid}],B=BIO[Q.t];
  const put=()=>{for(let sep=36;sep>10;sep-=3)for(let k=0;k<40;k++){const i=18+(g()*124|0),j=18+(g()*124|0);if(sp.every(s=>(s.i-i)**2+(s.j-j)**2>=sep*sep)){sp.push({i,j});return sp[sp.length-1]}}sp.push({i:30,j:30});return sp[sp.length-1]};
  for(const k of kinds){const s=put();w.sites.push({k,x:s.i*C+4,y:s.j*C+8,done:0,p:0,code:Array.from({length:3+Math.min(4,Q.d/3|0)},()=>'UDLR'[g()*4|0]).join('')})}
  for(let r=0;r<1+(Q.d>4)+(Q.d>8);r++){const s=put();w.relics.push({x:s.i*C+4,y:s.j*C+8,k:Q.t*4+(g()*4|0)})}
  if(g()<PILLAR.chance){const s=put();w.pil={x:s.i*C+4,y:s.j*C+8,code:Array.from({length:PILLAR.code(Q.d)},()=>'UDLR'[g()*4|0]).join('')}}
  for(let r=0;r<CAMPS;r++){const s=put();w.camps.push({x:s.i*C+4,y:s.j*C+8})}
  const roads=sp.slice(1,1+kinds.length),near=(i,j,d)=>sp.some(s=>(s.i-i)**2+(s.j-j)**2<d*d),onPath=(i,j)=>roads.some(s=>{const dx=s.i-mid,dy=s.j-mid,t=cl(((i-mid)*dx+(j-mid)*dy)/(dx*dx+dy*dy),0,1),X=mid+dx*t-i+sn(t*9)*3,Y=mid+dy*t-j;return X*X+Y*Y<6.8});
  const tr=(i,j)=>addProp(w,'tree',i,j,g()*3|0),wall=(i,j)=>addProp(w,'wall',i,j,0);
  for(let i=1;i<N-2;i+=2)for(const e of[1,3]){tr(i,e);tr(i,N-1-e);tr(e,i);tr(N-2-e,i)}
  for(let k=0;k<330;k++){const i=6+(g()*(N-13)|0),j=6+(g()*(N-13)|0),z=g();if(near(i,j,12)||onPath(i,j)||onPath(i+1,j)||sn(i*.13)+cs(j*.15)+z*1.6<.5)continue;tr(i,j)}
  w.sites.forEach((s,n)=>{const a=sp[n+1];if(s.k=='runes')for(let k=-9;k<=9;k++)for(const e of[-8,8]){if(Math.abs(k)>2&&g()>.12)wall(a.i+k,a.j+e);if(Math.abs(k)>2&&Math.abs(k)<8&&g()>.12)wall(a.i+(e>0?9:-9),a.j+k)}
   for(let k=0;k<5;k++){const q=g()*TAU,d=5+g()*4;addProp(w,k?'crate':'barrel',a.i+Math.round(cs(q)*d),a.j+Math.round(sn(q)*d),0)}});
  sp.slice(-CAMPS).forEach(a=>{for(let k=0;k<4;k++){const q=g()*TAU,d=4+g()*3;addProp(w,k%3?'crate':'barrel',a.i+Math.round(cs(q)*d),a.j+Math.round(sn(q)*d),0)}});
  sp.slice(1+kinds.length,-CAMPS).forEach(a=>{for(let k=0;k<9;k++){const q=k/9*TAU;if(g()>.35)wall(a.i+Math.round(cs(q)*5),a.j+Math.round(sn(q)*5))}});
  for(let r=0;r<9;r++){const i=14+(g()*128|0),j=14+(g()*128|0),l=5+(g()*7|0);if(near(i,j,15))continue;for(let k=0;k<l;k++){if(!onPath(i+k,j))wall(i+k,j);if(k<5&&!onPath(i,j+k))wall(i,j+k)}addProp(w,'barrel',i+2,j+2,0);addProp(w,'crate',i+3,j+2,0);addProp(w,'crate',i+2,j+3,0)}
  for(let k=0;k<26;k++){const i=8+(g()*(N-16)|0),j=8+(g()*(N-16)|0);if(near(i,j,6))continue;for(let q=0;q<5;q++)addProp(w,'bush',i+(g()*5|0),j+(g()*4|0),0)}
  bfs(w,[{x:mid*C+4,y:mid*C+4}]);if(!sp.every(s=>w.flow[s.j*N+s.i]<9999))continue;
  w.kind=new Uint8Array(N*N);const c=document.createElement('canvas');c.width=c.height=N;const x=c.getContext('2d');
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const n=Math.sin(i*.21+j*.07)+Math.cos(j*.19-i*.05),p=onPath(i,j)||near(i,j,5),rm=w.sites.some((s,k)=>s.k=='runes'&&Math.abs(i-sp[k+1].i)<9&&Math.abs(j-sp[k+1].j)<8);w.kind[j*N+i]=rm?2:p?1:0;x.fillStyle=rm?B.fl[(i+j)&1]:p?pick(B.path):n>.7?B.g[1]:n<-.8?B.g[2]:B.g[0];x.fillRect(i,j,1,1)}
  w.ground=c;w.gate={x:mid*C+4,y:mid*C,code:Array.from({length:5+Math.min(4,Q.d/3|0)},()=>'UDLR'[g()*4|0]).join('')};return w}
 throw new Error('no map')}
/* Nearest open spot that can be walked to */
function snapFree(w,x,y){let b=1e9,o=null;for(let j=0;j<w.n;j++)for(let i=0;i<w.n;i++){const c=j*w.n+i;if(w.solid[c]||w.solid[c+1]||w.solid[c-1]||w.flow[c]>9999)continue;const d=(i*C+4-x)**2+(j*C+5-y)**2;if(d<b){b=d;o={x:i*C+4,y:j*C+5}}}return o}

/* The armory */
const HUB={n:48,arrive:{x:192,y:318},orb:{x:192,y:92},spots:[[-30,-8],[30,-8],[-20,24],[20,24]].map(a=>({x:192+a[0],y:92+a[1]})),
 st:[{k:'map',x:192,y:206,r:[58,38],n:'War table'},{k:'weapons',x:52,y:154,r:[26,30],n:'Weapons rack'},{k:'armor',x:52,y:252,r:[26,30],n:'Armor stand'},{k:'spells',x:332,y:154,r:[26,30],n:'Spell book'},{k:'anvil',x:332,y:78,r:[28,26],n:'Rune anvil'},{k:'relics',x:332,y:252,r:[26,30],n:'Relic shelf'},{k:'lobby',x:192,y:318,r:[22,16],n:'Friends circle'}]};
function genHub(){const w=blank(48,0),N=48;for(let j=0;j<N;j++)for(let i=0;i<N;i++)if(i<3||j<6||i>44||j>43)w.solid[j*N+i]=1;
 const box=(x,y,a,b)=>{for(let j=y/C|0;j<(y+b)/C;j++)for(let i=x/C|0;i<(x+a)/C;i++)w.solid[j*N+i]=1};box(148,180,88,44);box(186,84,12,12);box(26,134,26,30);box(26,232,22,28);box(332,140,20,20);box(334,226,20,40);box(28,52,40,28);box(316,52,36,24);
 w.hub=1;w.kind=new Uint8Array(N*N);for(let j=0;j<N;j++)for(let i=0;i<N;i++)w.kind[j*N+i]=i<2||i>45||j<2||j>44?0:j<6||i==2||i==45||j==44?4:3;
 bfs(w,[HUB.arrive]);return w}
