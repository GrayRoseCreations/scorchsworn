// Runes as data: 25 elements, each Bound and Wild, and every named combo. What they do is in effects.js
/* k code name, n name, c colour, g symbol on a 10 by 10 grid
   b, w  on a weapon: every hit, charged attack      f  Bound on a staff
   r  what Bound armor protects from                 a, h  Wild on body or shield, Wild on a helm
   s  Wild on a spell                                m  Wild on the amulet */
const EL=[
 {k:'fire',n:'Fire',c:'#ff7a2c',g:'M5 1C8 4 8 6 7 8Q5 10 3 8C2 6 4 5 5 1M5 6L5 8',b:'Burns, and leaves small fires',w:'Flame',f:'a cone of flame',r:'Fire and rifts',a:'You burn half as long',h:'Crystals last 20% longer',s:'Leaves flames behind',m:'Burning you cause lasts twice as long'},
 {k:'earth',n:'Earth',c:'#c08a4e',g:'M1 8L4 2L6 6L7 4L9 8ZM3 8L5 5',b:'Every third hit knocks down',w:'Spikes of rock that knock down',f:'rocks that roll through a line',r:'Slams and boulders',a:'You are pushed half as far',h:'10% less damage while standing still',s:'Lasts 30% longer',m:'Nothing pushes you'},
 {k:'water',n:'Water',c:'#4aa9e6',g:'M1 3Q3 1 5 3T9 3M1 6Q3 4 5 6T9 6M1 9Q3 7 5 9T9 9',b:'Soaks. Lightning and ice hurt soaked targets more',w:'A rush that pushes back and puts out fires',f:'a wide wave',r:'Water and steam',a:'Fires you walk over go out',h:'Potions heal 25% more',s:'Soaks and pushes outward',m:'A potion puts out fires around you'},
 {k:'air',n:'Air',c:'#cfe6f2',g:'M1 4L7 4Q9 4 9 2.5T7 1M1 6L6 6Q8 6 8 8T6 9',b:'Swings reach farther, shots fly faster',w:'A whirlwind that lifts small monsters',f:'a gust that turns arrows aside',r:'Arrows',a:'Your dive is ready 30% sooner',h:'Bows draw 15% faster',s:'25% bigger area',m:'You move 5% faster'},
 {k:'bolt',n:'Lightning',c:'#b58bff',g:'M6 1L2 6L5 6L4 9L8 4L5 4Z',b:'Jumps to one more target',w:'A bolt from the sky',f:'chain lightning',r:'Lightning',a:'Shocks jump off you to monsters',h:'Crystals reload twice as fast',s:'Damage jumps once',m:'Reloading shocks the closest monster'},
 {k:'thunder',n:'Thunder',c:'#ffd45e',g:'M5 5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0M2 2Q-.5 5 2 8M8 2Q10.500 5 8 8M3.500 3.500Q2.300 5 3.500 6.500M6.500 3.500Q7.700 5 6.500 6.500',b:'Stops monsters mid-attack',w:'A boom that stuns',f:'rings of sound',r:'Thunder',a:'Attackers up close are stunned for a moment',h:'Diving into monsters knocks them down',s:'Stuns for 1 second',m:'When a monster dies, the ones beside it flinch'},
 {k:'necro',n:'Necrotic',c:'#8dff8a',g:'M2 5Q2 1 5 1T8 5L7 7L7 9L3 9L3 7ZM3.500 4.500L4.300 5.300M6.500 4.500L5.700 5.300',b:'Kills heal you a little',w:'Bodies nearby burst',f:'a beam that drains life',r:'Necrotic',a:'Kills heal you a little',h:'Your raised dead last longer',s:'Kills heal you',m:'Your summons have 25% more health'},
 {k:'light',n:'Light',c:'#fff3b0',g:'M5 3a2 2 0 1 0 .01 0M5 0L5 1.500M5 8.500L5 10M0 5L1.500 5M8.500 5L10 5M1.500 1.500L2.500 2.500M7.500 7.500L8.500 8.500M8.500 1.500L7.500 2.500M2.500 7.500L1.500 8.500',b:'Lights up the dark, and blinds now and then',w:'A flash that blinds',f:'a bright beam that goes through everyone',r:'Light',a:'Attackers up close are blinded',h:'Chests and relics show from farther away',s:'Blinds',m:'You light up twice as much ground'},
 {k:'radiant',n:'Radiant',c:'#ffd98a',g:'M5 0L6 4L10 5L6 6L5 10L4 6L0 5L4 4Z',b:'60% more damage to undead and demons',w:'Heals friends and burns undead',f:'bolts that hurt monsters and heal friends',r:'Radiant',a:'Healing on you is 25% stronger',h:'Your potions heal friends close by',s:'Hurts friends half as much',m:'You and friends heal slowly between fights'},
 {k:'shadow',n:'Shadow',c:'#8a6bd0',g:'M7 1Q2 1 2 5T7 9Q4.500 7 4.500 5T7 1',b:'Chance to cause fear',w:'A pool of darkness monsters cannot see out of',f:'slow orbs that pass through walls',r:'Shadow',a:'Monsters notice you from half as far',h:'Hidden for 1 second after a dive',s:'Leaves darkness that hides you',m:'Monsters lose track of you sooner'},
 {k:'arcane',n:'Arcane',c:'#c9a8ff',g:'M5 0L9.500 8L.5 8ZM5 10L.5 2L9.500 2Z',b:'Every third hit sends out a magic missile',w:'A fan of homing missiles',f:'a stream of homing missiles',r:'Arcane',a:'Spells recharge 15% faster',h:'Forgives one wrong arrow in a spell combo',s:'Recharges 15% faster',m:'All spells recharge 8% faster'},
 {k:'poison',n:'Poison',c:'#9adf4a',g:'M5 1Q8 5 8 7T5 9.500T2 7T5 1M4 7L6 7M5 6L5 8',b:'Damage over time that stacks 5 times',w:'A poison cloud',f:'small poison clouds',r:'Poison',a:'A hard hit on you lets out a poison cloud',h:'Attackers up close are poisoned',s:'Poison lingers',m:'Your poison lasts 50% longer'},
 {k:'acid',n:'Acid',c:'#d6f03c',g:'M3 1L7 1M4 1L4 4L1.500 9L8.500 9L6 4L6 1M3 7L7 7',b:'The target takes 20% more damage from everyone',w:'A splash that eats monsters and walls',f:'a spray that leaves puddles',r:'Acid',a:'Attackers up close take 20% more damage',h:'Carry 2 more potions',s:'Targets take 20% more damage',m:'You break walls and huts twice as fast'},
 {k:'magnet',n:'Magnetic',c:'#ff5a7a',g:'M2 1L2 5Q2 9 5 9T8 5L8 1L6 1L6 5Q6 7 5 7T4 5L4 1ZM2 3L4 3M6 3L8 3',b:'Thrown weapons and arrows fly back to you',w:'Yanks loot and small monsters to the target',f:'a pull that drags monsters in',r:'Thrown weapons',a:'Pick things up from farther away',h:'Arrows bend away from you',s:'Pulls toward the middle',m:'Gold and shards fly to you'},
 {k:'ice',n:'Ice',c:'#8fe3ff',g:'M5 0L5 10M.7 2.500L9.300 7.500M9.300 2.500L.7 7.500M3.500 1L5 2.500L6.500 1M3.500 9L5 7.500L6.500 9',b:'Slows. The third hit freezes for a moment',w:'Freezes the ground and slows anyone on it',f:'a spread of ice shards',r:'Ice',a:'Slows on you are half as strong',h:'Ice under your feet never slows you',s:'Slows and ices the ground',m:'Anything you slow stays slow 50% longer'},
 {k:'blood',n:'Blood',c:'#e8283c',g:'M5 0Q9 5 9 7T5 10T1 7T5 0M3 7Q3.500 8.500 5 8.500',b:'Costs 1 health a hit, and hits 50% harder',w:'Spends 8 health for a huge blow',f:'a beam that costs health and hits hardest',r:'Claws and bites',a:'15% less damage while under half health',h:'Potions work twice as well when you are badly hurt',s:'Costs 10 health and does 40% more damage',m:'You hit 12% harder while under half health'},
 {k:'time',n:'Time',c:'#7fc4ff',g:'M2 0L8 0M2 10L8 10M2.500 0L2.500 2L7.500 8L7.500 10M7.500 0L7.500 2L2.500 8L2.500 10M4 9L6 9',b:'Slows what you hit, and you swing faster',w:'A bubble of slow time',f:'rings that slow',r:'Time',a:'After 15 seconds unhurt, the next hit does nothing',h:'You charge attacks 15% faster',s:'Slows time where it lands',m:'Your rifts open 25% faster'},
 {k:'vine',n:'Vine',c:'#5fd06a',g:'M5 10Q3 7 5 5T5 0M5 7Q8 7 8.500 4Q5.500 4 5 7M5 4Q2 4 1.500 1Q4.500 1 5 4',b:'Every third hit roots the target',w:'Thorny vines that hold everything',f:'vines that creep along the ground',r:'Thorns',a:'Standing still heals you slowly',h:'Attackers up close are rooted',s:'Roots monsters in place',m:'Potions keep healing you for 5 seconds'},
 {k:'spirit',n:'Spirit',c:'#bff5ee',g:'M2 9L2 4Q2 0 5 0T8 4L8 9L6.500 7.500L5 9L3.500 7.500ZM3.800 4L3.900 4.600M6.200 4L6.100 4.600',b:'Every fifth hit calls a small ghost',w:'Three ghosts that hunt',f:'little spirits that chase',r:'Spirits',a:'A ghost comes when you are badly hurt',h:'Your followers hit 20% harder',s:'A ghost rises where it lands',m:'When you fall, 3 ghosts rise'},
 {k:'mirror',n:'Mirror',c:'#e2e8f5',g:'M5 0L5 10M4 2L1 5L4 8ZM6 2L9 5L6 8Z',b:'One hit in four lands twice',w:'Strikes again half a second later',f:'two beams at once',r:'Copied magic',a:'One shot in five bounces back',h:'Your dive leaves a copy that fools monsters',s:'Goes off again at half strength',m:'One spell in eight is free'},
 {k:'dream',n:'Dream',c:'#ffa8e0',g:'M1 6Q1 3.500 3.500 4Q4 1.500 6.500 2.500Q9.500 3 8.800 6Q8 8 5 7.500Q1.500 8.500 1 6M3 9.500L3.200 9.600',b:'One hit in six puts the target to sleep',w:'A cloud of sleep',f:'drifting bubbles of sleep',r:'Sleep',a:'Monsters that hit you may doze off',h:'Sleeping monsters take double damage from you',s:'Puts monsters to sleep',m:'Sleep you cause lasts twice as long'},
 {k:'sound',n:'Sound',c:'#ffb86b',g:'M3 8a1.500 1.500 0 1 0 .01 0M4.500 8.500L4.500 1L9 0L9 7M7.500 7a1.500 1.500 0 1 0 .01 0',b:'Monsters close by turn on your target',w:'A note that lures every monster to it',f:'waves of music',r:'Horns and noise',a:'Monsters notice you from 30% closer',h:'The edge of the screen shows where monsters are',s:'Lures monsters to it',m:'Horn blowers take twice as long to call help'},
 {k:'metal',n:'Metal',c:'#b8c4d6',g:'M2 2L8 2L9 5L5 10L1 5ZM1 5L9 5M5 2L5 10',b:'Hits 20% harder and pushes back',w:'Shards that fly in all directions',f:'a stream of nails',r:'Blades and clubs',a:'8% less damage from everything',h:'5% less damage from everything',s:'Shards fly out',m:'Shields are 25% stronger and regrow faster'},
 {k:'rift',n:'Rift',c:'#e06bff',g:'M5 0Q8.500 5 5 10Q1.500 5 5 0M5 3L5.800 4.500L4.300 5.500L5 7',b:'Every fifth hit opens a tiny burning rift',w:'A rift that burns everything close',f:'bolts that come out behind their target',r:'Rifts',a:'Your dive leaves a small rift that burns monsters',h:'Your rifts open 20% faster',s:'Its rift opens twice as fast',m:'Friends you recall are safe for 5 seconds'},
 {k:'chaos',n:'Chaos',c:'#ff6bd6',g:'M5 5L5 0M5 0L4 1.500M5 0L6 1.500M5 5L9.300 7.500M9.300 7.500L7.500 7.700M9.300 7.500L8.600 5.900M5 5L.7 7.500M.7 7.500L2.500 7.700M.7 7.500L1.400 5.900M5 5L8 2M5 5L2 2M5 5L5 9',b:'A different Bound rune every time you ignite',w:'A different Wild rune every time you ignite',f:'a different stream every time',r:'A different element every quest',a:'A different Wild rune every quest',h:'A different Wild rune every quest',s:'A different Wild rune every cast',m:'A different Wild rune every quest'}];
const EI=Object.fromEntries(EL.map((e,i)=>[e.k,i])),NE=EL.length,NR=NE*2;
/* a rune is a number: element times 2, plus 1 for Wild. It travels as one letter */
const RCH='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz',rch=r=>r==null||r<0?'-':RCH[r],rnum=c=>{const i=RCH.indexOf(c);return i<0||i>=NR?-1:i};
const elOf=r=>EL[r>>1],wild=r=>!!(r&1),runeName=r=>(wild(r)?'Wild ':'Bound ')+elOf(r).n,rune=(k,w)=>EI[k]*2+(w?1:0);
/* name, runes (small letter b or w then the element), on a weapon, on armor */
const COMBO=`Magma|b fire b earth|Hits leave pools of lava|Attackers burn, and you can walk on fire
Scald|w fire b water|Bursts of steam burn and hide you|A hard hit on you releases steam
Firestorm|b fire w air|Fire jumps to the next monster by itself|Move faster while anything near you burns
Hellfire|b fire b shadow|Black fire that water cannot put out and demons cannot resist|Killing a burning monster hides you for a moment
Phoenix|w fire b radiant|Flames burn monsters and heal friends|Once a quest, you get back up in a burst of fire
Frostfire|w fire b ice|Freezes, then the ice explodes|Fire and ice both hurt you half as much
Permafrost|b ice b earth|Freezes solid for 2 seconds. The next hit does double|Standing still grows an ice shell that blocks one hit
Blizzard|w ice w air|Snow builds with each hit and slows a wide area|Snow swirls around you and slows anything close
Tempest|w bolt b water|Every soaked monster shares each shock|Being hit shocks everyone who is wet
Stormcaller|b bolt b thunder|Every fifth hit calls a bolt from the sky|A hard hit on you calls a bolt onto the attacker
Railstrike|b bolt b magnet|Shots go through everything. Swings throw a line of sparks|Your dive leaves a shocking trail
Quake|w earth w thunder|Charged hits crack the ground and knock down a wide area|Landing from a dive shakes monsters off their feet
Sandstorm|b earth w air|Blinds and wears down a whole group|Shots miss you more often
Gravedigger|w earth b necro|Kills sometimes rise to fight for you|Bodies near you heal you slowly
Plague|b poison w necro|Poison jumps to others when its target dies|Attackers catch it, and so do their friends
Miasma|w poison b air|Leaves a drifting poison cloud|Poison does not hurt you
Rustbringer|b acid b magnet|The target takes 40% more damage and drops extra loot|Arrows that reach you crumble
Meltdown|w acid w fire|Burning acid eats walls, huts and nests|Attackers’ weapons melt, so they hit softer
Soul Reaver|b necro w shadow|An aura of shadow rots everything close and feeds you|Below a quarter health, your hits heal you
Sacrifice|b necro b radiant|Your hits heal the closest friend, and cost you a little health|You take part of the damage friends near you would take
Dawnbreaker|w light w radiant|Charged hits burst with light that heals friends and burns undead|Undead and demons near you are slowed
Eclipse|b light b shadow|Hits switch between blinding and double damage|You vanish for 2 seconds when badly hurt
Arcane Bow|b arcane b light|On a bow, endless arrows of light that use crystals. On anything else, each hit splits into three|Magic shots sometimes bounce off you
Riftstep|w arcane b shadow|A charged hit blinks you behind your target|Your dive hides you until it ends
Singularity|w arcane w magnet|Charged hits pull everything into one spot|Loot flies to you from across the screen
Judgment|w radiant b thunder|Stuns undead and demons, then strikes them with light|Friends near you cannot be pushed
Volcano|w fire w earth|Charged hits throw burning rocks in every direction|Landing from a dive erupts
Blast Gas|w fire w poison|Leaves gas that explodes a moment later|A hard hit on you blows off as fire
Fireworks|w fire w light|Shots and swings burst into sparks that burn and blind|A hard hit on you sets off fireworks
Sunfire|b fire b light|Burning monsters glow and take 20% more damage from everyone|You glow, and anything touching you burns
Geyser|w water w earth|Water bursts up under the target and tosses it|A hard hit on you pushes everyone back
Mire|b water b earth|Hits leave mud that holds monsters in place|The ground around you turns to mud for monsters only
Riptide|w water w magnet|Drags a whole group together and soaks it|Your dive drags monsters along with you
Glacier|b water w ice|Charged hits raise a short wall of ice|Soaked monsters that hit you freeze
Hailstorm|b ice w thunder|Charged hits call hail that stuns|A hard hit on you drops hail around you
Avalanche|w ice w earth|A rolling wave of snow and rock that grows as it goes|Your dive knocks monsters down and ices the ground
Thunderhead|b air w bolt|A small storm cloud follows whatever you hit|A small storm cloud follows you
Sonic Boom|w air w thunder|A wave of sound that crosses the whole screen|You dive farther, with a boom at the end
Seeker|b air b magnet|Arrows and thrown weapons curve toward monsters|Arrows slow down as they get near you
Acid Rain|w acid w water|Acid rains over the spot you hit|Acid rains around you while you are badly hurt
Corrosion|b acid b poison|Your poison never wears off until its target dies|Attackers take 20% more damage for 5 seconds
Black Death|w necro w poison|Everything you kill leaves a poison cloud|Monsters that die near you poison the rest
Nightshade|b poison b shadow|Hits from hiding do triple poison|Poisoned monsters cannot see you
Nightmare|w necro w shadow|Charged hits scare monsters into fighting each other|Monsters that hit you may run away
Lich|b necro b arcane|Each kill takes a second off your spells|Spells recharge twice as fast below a quarter health
Void|w arcane w shadow|Leaves a dark orb that swallows enemy shots|A hard hit on you leaves the same orb
Spellstorm|b arcane b bolt|Your magic missiles chain to two more targets|Casting a spell shocks monsters close to you
Halo|b light b radiant|A ring of light around you heals friends while ignited|Friends close to you heal slowly
Smite|b radiant w bolt|Lightning strikes every undead or demon you hit|Undead and demons that hit you are struck
Hallowed Ground|b radiant b earth|Hits bless the ground, hurting monsters and healing friends|Standing still blesses the ground under you
Blood Moon|b blood w shadow|Each kill makes you hit 10% harder, up to 50%|You hit harder the more you are hurt
Vampire|b blood b necro|Every hit gives you health|Monsters that hit you lose as much as you do
Boiling Blood|w blood w fire|Whatever you kill bursts into flame|A hard hit on you bursts into flame
Time Bomb|w time w fire|Whatever you hit explodes 2 seconds later|When you are badly hurt, time slows around you
Haste|b time b air|You attack 30% faster|You move 12% faster
Endless Winter|w time w ice|Frozen monsters stay frozen until something hits them|Everything close to you moves slower
Briar Wall|w vine w earth|A line of thorns rises from the ground|Attackers are pierced by thorns
Overgrowth|b vine b water|Roots spread to the monsters beside your target|You heal slowly while you stand on grass
Flytrap|b vine b poison|Rooted monsters rot|Attackers are rooted and poisoned
Burning Bush|b vine w fire|Rooted monsters burn|Fires near you never hurt you
Haunting|b spirit w necro|Whatever you kill comes back as a ghost for you|A ghost rises each time you are hit hard
Guardian|b spirit b radiant|Your ghosts heal friends|Once a quest, a spirit takes the hit that would kill you
Poltergeist|w spirit w magnet|Ghosts throw your target around|Loot and monsters’ arrows float around you
Echo|w mirror w sound|Your charged attack repeats 3 times|Hits on you ring back at the attacker
Hall of Mirrors|b mirror b light|Your hits sometimes leave a copy of you|Your dive leaves two copies
Kaleidoscope|w mirror w arcane|Magic missiles split when they hit|Shots that hit you split and fly back
Night Terror|b dream w shadow|Sleeping monsters wake up and run|Monsters close to you may run away
Lullaby|b dream b sound|Sleep spreads to the monsters beside your target|Monsters near you get drowsy and slow
Sandman|w dream b earth|A cloud of sand that blinds and puts to sleep|Monsters that hit you doze off
Siren|w sound w water|Lures monsters into a whirlpool|Monsters that hit you turn on each other
War Drum|b sound b thunder|Friends near you hit 20% harder|You and friends near you move 8% faster
Juggernaut|b metal b earth|You hit 40% harder|15% less damage from everything, and nothing pushes you
Shrapnel|w metal w thunder|A blast of shards that stuns|A hard hit on you throws shards
Razorwind|w metal w air|Blades whirl around your target|Blades whirl around you
Molten Core|b metal b fire|White-hot hits do double damage to brutes and champions|Weapons that hit you soften
Storm Coil|b metal w bolt|Every fourth hit shocks everything close|Every fourth hit on you shocks everything close
Rift Rend|w rift w shadow|Tears a rift that pulls monsters in|Your dive leaves a rift that pulls monsters in
Scorchsworn|b rift w fire|Hits open rifts that burn monsters and never you|Rifts never hurt you, and burn monsters twice as much
Wormhole|w rift w arcane|Your attack also strikes from behind the target|Your dive takes you twice as far through a rift
Paradox|w time w mirror|Everything you hit is hit again 2 seconds later|Damage on you is spread over 3 seconds`.split('\n').map(l=>{const[n,r,w,a]=l.split('|'),q=r.split(' ');return{n,r:[rune(q[1],q[0]=='w'),rune(q[3],q[2]=='w')],w,a}});
'Inferno,Bedrock,Maelstrom,Cyclone,Overload,Cataclysm,Death’s Door,Daybreak,Grace,Midnight,Archmage,Pestilence,Dissolution,Lodestone,Absolute Zero,Bloodbath,Eternity,Heart of the Forest,Legion,Infinity,Deep Sleep,Symphony,Titan,Riftlord,Pandemonium'.split(',').forEach((n,i)=>COMBO.push({n,r:[i*2,i*2+1],w:'Both effects are 50% stronger',a:'Both effects are 50% stronger',pure:1}));
const pairKey=(a,b)=>a<b?a+','+b:b+','+a,COMBOK=Object.fromEntries(COMBO.map((c,i)=>[pairKey(...c.r),i])),comboOf=(a,b)=>a>=0&&b>=0?COMBOK[pairKey(a,b)]??-1:-1;

/* ---- slots. Every weapon or armor piece of a kind opens at once, every spell on its own ---- */
const SLOTS={p:[2,8],b:[3,9],s:[4,10],h:[5,11],sd:[6,12],am:[10]},SPSLOT={fireball:13,heal:14,hydra:15,wall:16,shield:17,supply:18,mine:19,meteor:20,nova:21,poison:22,volley:23,mirror:25,dark:26,rain:27,rod:28,gauntlets:30,winter:31,hide:32,tornado:33,storm:34,poly:35,blink:36,anti:37,cannon:38,ballista:39,raise:40,golem:41,sunbeam:42,slow:43,demon:44};
const slotsAt=(kind,item)=>kind=='sp'?SPSLOT[item]?[SPSLOT[item],SPSLOT[item]+16]:[]:kind=='s'&&WANDS.includes(item)?[]:SLOTS[kind]||[];
const WANDS=['wand','healw','frostw'],LVMAX=60;
/* ---- finding runes ---- */
const PILLAR={chance:.6,code:d=>8+Math.round((d-1)*6/11),mimic:d=>.005+.045*(d-1)/11,chests:d=>d<5?1:d<9?3:5};
/* chance that a weapon you find has one rune, and a second one */
const curve=(d,a)=>{const x=[1,4,8,12];for(let i=0;i<3;i++)if(d<=x[i+1])return a[i]+(a[i+1]-a[i])*Math.max(0,d-x[i])/(x[i+1]-x[i]);return a[3]},FOUND={one:d=>curve(d,[.25,.5,.75,.9]),two:d=>curve(d,[.1,.3,.4,.6])};
const rollRunes=d=>{const z=R(),o=['-','-'];if(z<FOUND.one(d))o[0]=rch(R()*NR|0);if(z<FOUND.two(d)){let b;do b=rch(R()*NR|0);while(b==o[0]);o[1]=b}return o.join('')};
/* which rune a pillar holds: one the leader lacks, more likely if others lack it too. have = a list of known-rune texts, leader first */
const known=(have,r)=>!!have&&have[r]=='1';
function pickRune(have){let pool=[];for(let r=0;r<NR;r++)if(!known(have[0],r)){pool.push(r);for(let i=1;i<have.length;i++)if(!known(have[i],r))pool.push(r,r)}if(!pool.length)for(let r=0;r<NR;r++)for(let i=1;i<have.length;i++)if(!known(have[i],r))pool.push(r);return pool.length?pool[R()*pool.length|0]:-1}
/* drawings of the symbols: Bound sits in a ring, Wild breaks out of a jagged star */
const RSVG=(r,on=1)=>{const e=elOf(r),w=wild(r);return`<svg class="rn" viewBox="-3.500 -3.500 17 17" aria-hidden="true">${w?`<path d="M5-3.200L7 0L10.800-.8L10 3L13.200 5L10 7L10.800 10.800L7 10L5 13.200L3 10L-.8 10.800L0 7L-3.200 5L0 3L-.8-.8L3 0Z" fill="#1a0f22" stroke="${on?e.c:'#5a4a66'}" stroke-width=".9"/>`:`<circle cx="5" cy="5" r="7.600" fill="#1a0f22" stroke="${on?e.c:'#5a4a66'}" stroke-width=".9"/>`}<path d="${e.g}" transform="translate(${w?1.4:.6} ${w?1.4:.6}) scale(${w?.72:.88})" fill="none" stroke="${on?e.c:'#5a4a66'}" stroke-width="1.100" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
