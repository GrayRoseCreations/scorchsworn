// 8-bit music and sound effects, all made in code
let AC,master,mute=false,step=0,nextT=0;
function audio(){if(AC){AC.resume();return}try{AC=new(window.AudioContext||webkitAudioContext)();master=AC.createGain();master.gain.value=mute?0:.5;master.connect(AC.destination);
 const b=AC.createBuffer(1,AC.sampleRate,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;AC.nz=b;nextT=AC.currentTime+.1}catch(e){AC=null}}
function tone(f,t,len,type,v,f2){const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+len);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(master);o.start(t);o.stop(t+len)}
function noise(t,len,v,fr){const s=AC.createBufferSource(),g=AC.createGain(),q=AC.createBiquadFilter();s.buffer=AC.nz;q.type='lowpass';q.frequency.value=fr;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(q).connect(g).connect(master);s.start(t,R()*.5);s.stop(t+len)}
const SFX={swing:t=>noise(t,.09,.25,2600),slash:t=>{noise(t,.2,.3,1500);tone(500,t,.2,'sawtooth',.08,140)},bolt:t=>{tone(1500,t,.14,'square',.12,180);noise(t,.12,.25,6000)},
 shot:t=>tone(760,t,.1,'square',.1,320),bow:t=>{tone(280,t,.08,'triangle',.3,120);noise(t,.05,.15,4000)},boom:t=>{noise(t,.5,.7,700);tone(120,t,.4,'triangle',.5,35)},
 hit:t=>tone(220,t,.06,'square',.08,110),die:t=>tone(300,t,.18,'square',.1,60),hurt:t=>tone(180,t,.2,'sawtooth',.25,70),dodge:t=>noise(t,.14,.18,1200),
 key:t=>tone(620,t,.06,'square',.13),ok:t=>{[523,659,784].forEach((f,i)=>tone(f,t+i*.06,.12,'square',.13))},bad:t=>tone(140,t,.22,'square',.16,90),
 get:t=>{tone(880,t,.07,'square',.11);tone(1320,t+.06,.1,'square',.11)},potion:t=>{[392,523,659,784].forEach((f,i)=>tone(f,t+i*.05,.1,'triangle',.3))},
 rift:t=>{tone(90,t,1.6,'sawtooth',.16,420);noise(t,1.6,.22,900)},burn:t=>noise(t,.5,.2,1300),relic:t=>[659,784,988,1319].forEach((f,i)=>tone(f,t+i*.09,.25,'triangle',.25)),port:t=>{tone(200,t,.5,'triangle',.3,1200);noise(t,.4,.15,3000)},
 mimic:t=>{tone(300,t,.12,'square',.2,700);tone(120,t+.12,.45,'sawtooth',.26,60);noise(t+.1,.3,.25,900)},ice:t=>{noise(t,.6,.2,5000);tone(1400,t,.5,'triangle',.1,2600)},thunder:t=>{noise(t,1.4,.4,220);tone(55,t,1.2,'sawtooth',.18,30);noise(t+.15,2,.06,3000)},sheep:t=>{for(let i=0;i<7;i++)tone(i%2?430:500,t+i*.07,.08,'sawtooth',.13)},raise:t=>{[110,131,165,196].forEach((f,i)=>tone(f,t+i*.12,.5,'sawtooth',.1,f*1.5));noise(t,.8,.15,500)},horn:t=>{tone(196,t,.9,'sawtooth',.2);tone(294,t+.1,.8,'sawtooth',.14)},ignite:t=>noise(t,.35,.35,1800),reload:t=>{tone(400,t,.05,'square',.12);tone(900,t+.12,.12,'triangle',.25)},
 lute:t=>{const n=[392,440,523,587,659][R()*5|0];tone(n,t,.35,'triangle',.22);tone(n*1.5,t+.05,.3,'triangle',.12)},
 fall:t=>tone(1400,t,.5,'triangle',.16,200),win:t=>[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,t+i*.12,.2,'square',.16)),lose:t=>[392,330,262,196].forEach((f,i)=>tone(f,t+i*.2,.3,'square',.16))};
const lastS={};
function sfx(k){if(!AC||mute)return;const t=AC.currentTime;if(t-(lastS[k]||0)<.05)return;lastS[k]=t;SFX[k](t)}
const N=m=>440*2**((m-69)/12),BASS=[38,38,34,36],LEAD=[62,0,65,69,0,67,65,0,64,0,65,62,0,57,0,0, 62,0,65,70,0,69,67,0,65,0,64,60,0,64,0,0],
 ARP=[[62,65,69],[62,65,69],[58,62,65],[60,64,67]];
setInterval(()=>{if(!AC||mute||AC.state!=='running'||!G||frozen())return;if(nextT<AC.currentTime)nextT=AC.currentTime+.05;const hot=G.sc=='mis'&&G.heat>0,sp=hot?.105:G.sc=='hub'?.15:.125;
 while(nextT<AC.currentTime+.2){const bar=(step>>4)%4,i=step%16;
  if(i%4<3&&i%2==0)tone(N(BASS[bar]),nextT,.16,'triangle',.26);
  tone(N(ARP[bar][i%3]+(i%8<4?0:12)),nextT,.06,'square',.022);
  const l=LEAD[step%32];if(l&&(step>>6)%2==(hot?step>>6&1:0))tone(N(l+(hot?12:0)),nextT,.18,'square',.045);
  if(G.sc=='mis'&&i%8==0)tone(110,nextT,.1,'triangle',.3,40);if(hot&&i%8==4)noise(nextT,.1,.14,3500);if(G.sc=='mis'&&i%2==0)noise(nextT,.025,.05,9000);
  step++;nextT+=sp}},60);

