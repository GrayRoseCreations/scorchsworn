// Helpers and all tunable game data
const $=i=>document.getElementById(i),R=Math.random,TAU=Math.PI*2,cl=(v,a,b)=>v<a?a:v>b?b:v,pick=a=>a[R()*a.length|0];
const angd=(a,b)=>{let d=(a-b)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const DEG={U:0,R:90,D:180,L:270},ar=d=>`<svg class="ar" viewBox="0 0 14 14" aria-label="${{U:'up',R:'right',D:'down',L:'left'}[d]}"><path transform="rotate(${DEG[d]} 7 7)" d="M7 1l6 6H9v6H5V7H1z"/></svg>`;

/* ---------- Tunable game data ---------- */
const PRIM={
 sword:{n:'Flaming Sword',d:'Ignite for fire damage and flame slashes. Hold for a big slash.',crystal:1,one:1,ign:1},
 staff:{n:'Chain Lightning',d:'Hold to charge. Jumps between targets, and can jump to you.',crystal:1}};
const SEC={
 wand:{n:'Magic Missile',d:'Fast homing shots. Uses crystals.',crystal:1,one:1},
 short:{n:'Short Bow',d:'Hold to fire fast. 36 arrows.',draw:.3,dmg:17,q:36,auto:1},
 long:{n:'Long Bow',d:'Slow draw, huge damage, pierces. 18 arrows.',draw:.95,dmg:50,q:18,pierce:1},
 mbow:{n:'Magic Bow',d:'Same damage as the long bow, longer draw, never runs out.',draw:1.3,dmg:50,q:Infinity,magic:1}};
Object.assign(PRIM,{
 axe:{n:'Frost Axe',d:'Wide swing that chills. Hold for a big chop that leaves ice.'},
 hammer:{n:'Earthshaker Hammer',d:'Slow and heavy. Hold for a slam that throws everyone back.'},
 spear:{n:'Thorn Spear',d:'Long reach, hits a whole line. Hold to throw it, press to call it back.',one:1},
 daggers:{n:'Twin Daggers',d:'Very fast. Triple damage from behind.'},
 ember:{n:'Ember Staff',d:'Hold for a cone of flame that sets fires. Drinks crystals.',crystal:1},
 tide:{n:'Tide Staff',d:'Waves that push monsters back and put out fires.',crystal:1},
 scythe:{n:'Soul Scythe',d:'Kills heal you. Ignite for a shadow aura that rots anything close.',crystal:1,ign:1}});
Object.assign(SEC,{
 healw:{n:'Wand of Heals',d:'Fires healing bolts. Heals whoever they hit, monsters too. Never you.',crystal:1,one:1},
 frostw:{n:'Frost Wand',d:'Fast shots that slow.',crystal:1,one:1},
 xbow:{n:'Hand Crossbow',d:'One strong bolt at a time. 24 bolts.',q:24,one:1},
 knives:{n:'Throwing Knives',d:'Throws 3 in a fan. Start with 24, pick them back up.',q:24,one:1},
 chakram:{n:'Chakram',d:'Bounces between monsters and comes back. Face it to catch it.',one:1,ret:1}});
const HEAVY={volley:{n:'Arrow Volley',ammo:5,draw:.9,magic:1},fireball:{n:'Fireball',ammo:4,magic:1},cannon:{n:'Dragon Cannon',ammo:2,magic:1},ballista:{n:'Storm Ballista',ammo:4,magic:1},sunbeam:{n:'Sunbeam Staff',ammo:6,magic:1},gauntlets:{n:'Boulder Gauntlets',ammo:3}};
const SHIELD={none:{n:'No shield',d:'Both hands free.',hp:0,arc:0,sp:1},round:{n:'Round Shield',d:'Blocks the front. Only with one-handed weapons. On your back it covers you from behind.',hp:70,arc:1.05,sp:1},tower:{n:'Tower Shield',d:'Twice as strong and wider, but you walk slower while it is up.',hp:150,arc:1.4,sp:.8}};
const WALL_HP=420,LEASH=70,RAISE={r:78,once:[3,4,5],cap:[6,8,10],life:75},DEMON_T=14,HIDE_T=12,SHEEP={foe:60,ally:10},RAIN={r:72,T:20},COLD={r:58,T:20},ROD={r:90,burst:30};
/* chance that a chest is a mimic. None below difficulty 5, then slowly more */
const MIMIC=d=>d<5?0:.04+.0125*(d-5);
const HELM={hood:{n:'Seer Hood',d:'Spells recharge 15% faster.',cd:.85,dr:0,sp:1,c:'#e2a13b'},iron:{n:'Iron Helm',d:'Take 12% less damage.',cd:1,dr:.12,sp:1,c:'#a9b4c4'},owl:{n:'Owl Mask',d:'See chests and relics from much farther away.',cd:1,dr:.04,sp:1,c:'#b08a5a'},horned:{n:'Horned Helm',d:'Diving into monsters knocks them down.',cd:1,dr:.06,sp:1,c:'#7d6a5a'},crown:{n:'Ember Crown',d:'Fire burns you for half as long.',cd:1,dr:.04,sp:1,c:'#ffb03c'},cap:{n:'Archer\'s Cap',d:'Bows draw 15% faster.',cd:1,dr:.02,sp:1,c:'#4c7a4a'},medic:{n:'Medic\'s Hood',d:'Your potions also heal friends close by.',cd:1,dr:.02,sp:1,c:'#e9e2ee'}};
const BODY={robe:{n:'War Robe',d:'Spells recharge 20% faster.',cd:.8,dr:0,sp:1,c:'#b8405e'},leather:{n:'Ranger Leather',d:'Move 12% faster.',cd:1,dr:.08,sp:1.12,c:'#9a6a3c'},plate:{n:'Plate',d:'Take 30% less damage, move 12% slower.',cd:1,dr:.3,sp:.88,c:'#8492a8'},dragon:{n:'Dragonhide',d:'Fire and rifts hurt you 50% less.',cd:1,dr:.12,sp:1,c:'#8f3a34'},cloak:{n:'Shadow Cloak',d:'Monsters notice you from half as far.',cd:1,dr:.02,sp:1.05,c:'#4a3f6b'},alch:{n:'Alchemist Coat',d:'Carry 2 more potions.',cd:1,dr:.06,sp:1,c:'#5a7a5c'},frostg:{n:'Frostguard',d:'Monsters that hit you up close are slowed.',cd:1,dr:.18,sp:.96,c:'#5f9cc0'},paladin:{n:'Paladin Plate',d:'Take 40% less damage, but you cannot dive.',cd:1,dr:.4,sp:.86,c:'#e0c878',nodive:1}};
const SPELL={
 fireball:{n:'Fireball',c:'UUDD',cd:45,d:'Heavy weapon. The blast floods the space it is in.',item:'fireball'},
 volley:{n:'Arrow Volley',c:'DRUL',cd:40,d:'Heavy bow. Marks a circle where magic arrows rain down.',item:'volley'},
 meteor:{n:'Meteor Storm',c:'RUDRD',cd:35,d:'Rains rocks on the mark. Stand back.'},
 shield:{n:'Arcane Shield',c:'DULR',cd:50,d:'Floating shield in front of you. Regrows.',item:'shield'},
 hfire:{n:'Fire Hydra',c:'DLUR',cd:45,d:'Turret that breathes flame.',el:'fire'},
 hbolt:{n:'Storm Hydra',c:'DLUU',cd:45,d:'Turret that throws chain lightning.',el:'bolt'},
 hice:{n:'Frost Hydra',c:'DLUD',cd:45,d:'Turret with a slowing cone of frost.',el:'ice'},
 heal:{n:'Healing Circle',c:'RUUL',cd:60,d:'Heals anyone inside, monsters too.',fast:1},supply:{n:'Supply Rift',c:'DDUR',cd:75,d:'Crystals, arrows and a potion for the group.'},
 nova:{n:'Frost Nova',c:'LULD',cd:40,d:'Freezes everything close and ices the ground.',fast:1},wall:{n:'Stone Wall',c:'URDL',cd:35,d:'A wall that stands until it is broken.',fast:1},
 storm:{n:'Lightning Storm',c:'RRUD',cd:50,d:'Bolts strike a wide area, then chain.',fast:1},tornado:{n:'Tornado',c:'LRLU',cd:45,d:'Wanders, pulls things in and carries fire.',fast:1},
 poison:{n:'Poison Cloud',c:'DRDL',cd:40,d:'Slow damage. Explodes if fire touches it.',fast:1},mine:{n:'Rune Mines',c:'LDRD',cd:30,d:'Three hidden mines. Anyone can set them off.',fast:1},
 golem:{n:'Summon Golem',c:'DDLU',cd:80,d:'A stone fighter that stays close and draws monsters.'},mirror:{n:'Mirror Image',c:'RLRD',cd:35,d:'A copy of you that monsters attack first.',fast:1},
 raise:{n:'Raise Dead',c:'DURD',cd:40,uses:2,self:1,d:'Raises up to 3 bodies in a circle around you as weak followers. 2 charges.'},blink:{n:'Blink Rift',c:'LURL',cd:45,d:'Two linked rifts. Anyone can step through.',fast:1},
 slow:{n:'Time Slow',c:'URUL',cd:60,d:'Everything in the bubble slows, shots included.',fast:1},dark:{n:'Darkness',c:'DLDR',cd:45,d:'Monsters inside cannot see. You are hidden in it.',fast:1},
 anti:{n:'Anti-Magic Field',c:'RLLU',cd:50,d:'No magic works inside, theirs or yours.',fast:1},hide:{n:'Invisibility',c:'LLRD',cd:45,d:'Monsters lose you for 12 seconds. Attacking ends it.',self:1},
 poly:{n:'Polymorph',c:'LRRL',cd:35,d:'A bolt that turns the first thing it hits into a sheep. Monsters 60 s, friends 10 s. Damage ends it.'},
 rain:{n:'Rain Storm',c:'DUUR',cd:50,self:1,d:'A storm that follows you for 20 s. Halves fire on anyone inside, and any fire that crosses it.'},
 winter:{n:"Winter's Cloak",c:'DDRR',cd:50,self:1,d:'Cold follows you for 20 s and slows anyone close. In a Rain Storm it ices the ground.'},
 rod:{n:'Lightning Rod',c:'URRU',cd:45,d:'Pulls in all nearby lightning, which bursts around it. Stand back.',fast:1},
 demon:{n:'Demon Form',c:'UDDU',cd:90,d:'14 seconds of claws. Hold to breathe fire.',self:1},
 cannon:{n:'Dragon Cannon',c:'RDUL',cd:60,d:'Heavy. Two enormous blasts that shove you back.',item:'cannon'},ballista:{n:'Storm Ballista',c:'LUDR',cd:55,d:'Heavy. Bolts pierce everything and spit lightning.',item:'ballista'},
 sunbeam:{n:'Sunbeam Staff',c:'UURL',cd:60,d:'Heavy. A steady beam that burns what it touches.',item:'sunbeam'},gauntlets:{n:'Boulder Gauntlets',c:'RDDR',cd:50,d:'Heavy. Roll boulders that crush a path.',item:'gauntlets'}};
const FOE={
 goblin:{hp:20,sp:50,dmg:8,r:4},horn:{hp:18,sp:36,dmg:5,r:4},archer:{hp:16,sp:34,dmg:9,r:4},troll:{hp:150,sp:27,dmg:26,r:8}};
const SWORD={fire:15,drain:10,heavy:25};


const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const rng=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const TITLE='Scorchsworn',SUBTITLE='Light of the Rift';
/* playing with friends, everyone must fit in one frame of this many world units */
const FRAME={w:260,h:220,x:230,y:180};
const SEATC=['#ffd45e','#6fe3e1','#ff9ec4','#b8ec6a'];
SPELL.recall={n:'Recall Ally',c:'UDRLU',cd:3,d:'Opens a rift that brings back a fallen friend.'};
const PICKS=Object.keys(SPELL).filter(k=>k!='recall');
const RIFT_TIME=2.6,RIFT_R=15,RIFT_DPS=24;

/* Monsters. t = territory, role decides behaviour */
Object.keys(FOE).forEach(k=>delete FOE[k]);
Object.assign(FOE,{
 goblin:{n:'Goblin',t:0,role:'melee',hp:20,sp:50,dmg:8,r:4},gobarch:{n:'Goblin Archer',t:0,role:'ranged',hp:16,sp:34,dmg:8,r:4},horn:{n:'Horn Blower',t:0,role:'caller',hp:18,sp:36,dmg:5,r:4},orc:{n:'Orc',t:0,role:'melee',hp:52,sp:38,dmg:15,r:5},ogre:{n:'Ogre',t:0,role:'brute',hp:150,sp:27,dmg:26,r:8},
 skel:{n:'Skeleton',t:1,role:'melee',hp:18,sp:42,dmg:8,r:4},bowbone:{n:'Bone Archer',t:1,role:'ranged',hp:15,sp:32,dmg:9,r:4},necro:{n:'Necromancer',t:1,role:'caller',hp:30,sp:28,dmg:6,r:4},ghoul:{n:'Ghoul',t:1,role:'melee',hp:30,sp:66,dmg:10,r:5},golem:{n:'Bone Golem',t:1,role:'brute',hp:175,sp:23,dmg:28,r:8},
 fiend:{n:'Fiend',t:2,role:'melee',hp:44,sp:44,dmg:13,r:5},imp:{n:'Imp',t:2,role:'ranged',hp:16,sp:46,dmg:8,r:4,fire:1},caller:{n:'Rift Caller',t:2,role:'caller',hp:28,sp:30,dmg:6,r:4},hound:{n:'Hellhound',t:2,role:'melee',hp:26,sp:74,dmg:9,r:5},pit:{n:'Pit Brute',t:2,role:'brute',hp:165,sp:27,dmg:26,r:8,fire:1},
 nest0:{n:'War Hut',t:0,role:'nest',hp:190,sp:0,dmg:0,r:11},nest1:{n:'Grave Mound',t:1,role:'nest',hp:210,sp:0,dmg:0,r:11},nest2:{n:'Hell Pit',t:2,role:'nest',hp:210,sp:0,dmg:0,r:11},
 chief0:{n:'Warlord',t:0,role:'brute',hp:420,sp:30,dmg:32,r:11,boss:1,as:'ogre'},chief1:{n:'Bone Colossus',t:1,role:'brute',hp:460,sp:26,dmg:34,r:11,boss:1,as:'golem'},chief2:{n:'Pit Lord',t:2,role:'brute',hp:440,sp:31,dmg:32,r:11,boss:1,as:'pit',fire:1},
 mimic:{n:'Mimic',t:3,role:'melee',hp:130,sp:60,dmg:20,r:7}});
const FK=Object.keys(FOE);
/* What each territory spawns: common first, brute last */
const TERR=[
 {n:'Gnashwood',who:'Goblins and orcs',c:'#6f9a45',c2:'#4c7336',mix:['goblin','goblin','goblin','gobarch','gobarch','orc','horn'],brute:'ogre',regions:['Tuskfall','Mudfang','Rotroot','Warhorn Ridge'],nest:'war huts',chief:'Slay the Warlord',relics:['Cracked War Horn','Shaman Totem','Golden Tusk','Goblin Crown']},
 {n:'Gravemarch',who:'The undead',c:'#8c8fb0',c2:'#666a90',mix:['skel','skel','skel','bowbone','bowbone','ghoul','necro'],brute:'golem',regions:['Palemoor','Bonechapel','Widow Fen','Lantern Crypts'],nest:'grave mounds',chief:'Slay the Bone Colossus',relics:['Saint\u2019s Skull','Black Candle','Widow\u2019s Ring','Funeral Bell']},
 {n:'Cindermaw',who:'Demons',c:'#c2553a',c2:'#8f3630',mix:['fiend','fiend','imp','imp','imp','hound','caller'],brute:'pit',regions:['Ashgate','Brimstone Flats','Hookspire','Weeping Forge'],nest:'hell pits',chief:'Slay the Pit Lord',relics:['Ember Heart','Chained Tome','Demon Horn','Molten Key']}];
const RELICS=TERR.flatMap(t=>t.relics);
const TASK={runes:t=>'Light rune stones',nest:t=>'Destroy '+TERR[t].nest,hunt:t=>TERR[t].chief,hold:t=>'Hold ritual circles'};
const QN={runes:['Wake the Old Stones','Words in the Rock','The Quiet Runes','Light the Way'],nest:['Burn Them Out','Break the Brood','No Place to Hide','Root and Branch'],hunt:['Cut Off the Head','A Crown to Crack','The Big One','Name on a Blade'],hold:['Hold the Circle','Stand and Chant','The Long Ritual','Not One Step']};
/* Three quests for every region at every difficulty */
function questFor(t,r,d,s){const g=rng(t*7919+r*613+d*97+s*31+5),K=['runes','nest','hunt','hold'],o=(d+r+s)%4,ks=[K[o]],rest=K.filter(k=>k!=K[o]).sort((a,b)=>K.indexOf(a)-K.indexOf(b));const n=1+((d-1)/3|0);while(ks.length<n)ks.push(rest.splice(g()*rest.length|0,1)[0]);
 const cap={runes:3,nest:3,hunt:1,hold:2};return{t,r,d,s,n:QN[ks[0]][(d*3+r+s+(g()*2|0))%4],tasks:ks.map((k,i)=>({k,n:Math.min(cap[k],1+(g()*(1+d/5)|0)+(i==0&&d>2?1:0))}))}}
const SCALE={hp:d=>1+.12*(d-1),dmg:d=>1+.07*(d-1),groups:d=>Math.round(5+d*.9),size:d=>2+Math.round(d/4+R()),cap:(d,n)=>Math.min(54,20+2.4*d+6*(n-1)),patrol:d=>18-d*.7};
const HOLD=30,LIVES=n=>3+2*(n-1);
let L={p:'sword',s:'wand',h:'hood',b:'robe',sd:'none',sp:['fireball','meteor','hfire','shield']};
const okLoad=o=>o&&PRIM[o.p]&&SEC[o.s]&&HELM[o.h]&&BODY[o.b]&&SHIELD[o.sd=o.sd||'none']&&Array.isArray(o.sp)&&o.sp.length==4&&o.sp.every(k=>PICKS.includes(k));
const store={get(k,d){try{const v=JSON.parse(localStorage.getItem('scorch-'+k)||localStorage.getItem('ff-'+k));return v==null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('scorch-'+k,JSON.stringify(v))}catch(e){}}};
/* Gold, XP and what has been bought */
const PRICE={staff:300,long:200,mbow:350,iron:150,leather:200,plate:400,volley:250,hbolt:300,hice:300,axe:300,hammer:400,spear:250,daggers:250,ember:450,tide:350,scythe:500,healw:300,frostw:250,xbow:200,knives:200,chakram:350,owl:250,horned:300,crown:300,cap:250,medic:350,dragon:450,cloak:350,alch:300,frostg:400,paladin:500,round:200,tower:400,heal:300,supply:250,nova:300,wall:250,storm:400,tornado:400,poison:300,mine:200,golem:600,mirror:250,raise:500,poly:400,rain:350,winter:350,rod:300,blink:450,slow:500,dark:300,anti:350,hide:350,demon:600,cannon:400,ballista:450,sunbeam:500,gauntlets:350};
const prof=Object.assign({xp:0,gold:0,own:{},up:{}},store.get('prof',{})),saveProf=()=>store.set('prof',prof);
const owns=k=>!PRICE[k]||!!prof.own[k];
const levelOf=x=>{let l=1;while(x>=200+100*l){x-=200+100*l;l++}return{l,x,need:200+100*l}};
/* Relic upgrades. t = which territory's relics pay, m = highest rank. Rank 1 costs 1 relic, rank 2 costs 2... */
const UPS=[{k:'quiver',t:0,m:3,n:'Full Pockets',d:'20% more arrows, bolts and knives, 1 more crystal'},{k:'belt',t:0,m:2,n:'Potion Belt',d:'Start with 1 more potion'},{k:'heavy',t:0,m:3,n:'Heavy Hands',d:'1 more shot in heavy weapons'},
 {k:'quick',t:1,m:3,n:'Quick Rifts',d:'Rifts open 0.4 seconds faster'},{k:'tidy',t:1,m:2,n:'Tidy Rifts',d:'Rifts burn a smaller area'},{k:'casts',t:1,m:2,n:'Second Cast',d:'1 more use before a spell recharges'},
 {k:'heads',t:2,m:3,n:'More Heads',d:'Hydras grow 1 more head'},{k:'scales',t:2,m:2,n:'Tough Scales',d:'Hydras have 50 more health'},{k:'grave',t:1,m:2,n:'Grave Call',d:'Raise 1 more body, lead 2 more'}];
const upS=()=>UPS.map(u=>cl(prof.up[u.k]|0,0,u.m)).join(''),upP=s=>UPS.map((u,i)=>cl(parseInt(String(s||'')[i])||0,0,u.m));
const relicsLeft=t=>{let n=0;for(let i=0;i<4;i++)n+=relics[t*4+i]|0;for(const u of UPS)if(u.t==t){const r=prof.up[u.k]|0;n-=r*(r+1)/2}return n};
/* Chests */
const CHEST={extra:[.5,.25,.1],table:[['gold',34],['crystal',20],['arrows',16],['potion',14],['secondary',6],['scroll',4.5],['primary',4],['heavy',1.5]]},CAMPS=5;
const rollItem=()=>{let r=R()*100;for(const[k,w]of CHEST.table)if((r-=w)<0)return k;return'gold'};
const REWARD={xp:(d,n)=>100*d+25*n,gold:d=>40+30*d};
const HYDRA={hp:120,heads:2};
{const o=store.get('load');if(okLoad(o)&&!PRIM[o.p].one)o.sd='none';if(okLoad(o)&&[o.p,o.s,o.h,o.b,o.sd,...o.sp].every(owns))L=o}
let relics=store.get('relics',{}),myName=String(store.get('name','Sworn')).slice(0,14);
