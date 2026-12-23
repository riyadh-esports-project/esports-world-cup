/* Road to the Cup: a 3D arena game written for this page. Needs three.min.js (r128) and models.js. */
window.EWCGame=(()=>{
const T=THREE,X=EWCModels(T),lin=X.lin,TAU=Math.PI*2,$=s=>root.querySelector(s);
const rnd=(a=1,b=0)=>b+Math.random()*(a-b),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const HW=22,HH=15; /* half size of the arena */

/* ---------- data ---------- */
const CLASSES={
nova:{name:'Nova',info:'Fast blaster. Good for your first game.',sup:'Star burst',hp:100,speed:8.6,dmg:11,rate:.17,n:1,spread:.05,range:20,pierce:0,color:0xf09a14},
atlas:{name:'Atlas',info:'Strong and slow. Shoots five at once.',sup:'Shock wave',hp:150,speed:7.2,dmg:9,rate:.52,n:5,spread:.42,range:10,pierce:0,color:0x0fae66},
vega:{name:'Vega',info:'One big shot that goes through rivals.',sup:'Slow time',hp:85,speed:8.8,dmg:44,rate:.62,n:1,spread:0,range:30,pierce:3,color:0xdfe8ee},
echo:{name:'Echo',info:'Two drones fly around you and hit rivals.',sup:'Drone storm',hp:95,speed:9.2,dmg:9,rate:.22,n:1,spread:.08,range:18,pierce:0,color:0xff5c9c,orb:2,cost:250}};
const STAGES=[
{name:'Group stage',floor:0x0f5a40,line:0x1f8a62,wall:0x12382b,sky:0x03130d,led:0x5dffb0,modes:['ko','collect','ko','boss'],types:['runner','runner','gunner'],boss:'Captain Bolt',pat:['fan','charge','summon'],col:0xe0503a,
 blocks:[[-11,-6,2,2],[11,-6,2,2],[-11,6,2,2],[11,6,2,2],[0,0,3,1]]},
{name:'Round of 16',floor:0x1d4f86,line:0x2f78bd,wall:0x16324f,sky:0x040d1a,led:0x7fd0ff,modes:['ko','zone','survive','boss'],types:['runner','gunner','bomber','runner','splitter'],boss:'The Wall',pat:['ring','slam','summon'],col:0x3f63c9,
 blocks:[[-7,0,1,5],[7,0,1,5],[-15,-8,3,1],[15,8,3,1],[-15,8,3,1],[15,-8,3,1]]},
{name:'Quarter-final',floor:0x6a2a78,line:0x9a45a6,wall:0x3c1a49,sky:0x12061a,led:0xff9df0,modes:['ko','collect','zone','boss'],types:['runner','gunner','tank','splitter','bomber','medic'],boss:'Queen Split',pat:['spiral','summon','fan','slam'],col:0xd9418c,
 blocks:[[0,-7,5,1],[0,7,5,1],[-12,0,1,4],[12,0,1,4],[-17,-10,1,1],[17,10,1,1]]},
{name:'Semi-final',floor:0x7e2420,line:0xb23e30,wall:0x431412,sky:0x160404,led:0xff9a6b,modes:['survive','ko','zone','boss'],types:['gunner','sniper','splitter','runner','tank','medic'],boss:'Night Eye',pat:['snipe','ring','charge','slam'],col:0x7a3fd0,
 blocks:[[-13,-5,2,2],[-5,6,2,2],[5,-6,2,2],[13,5,2,2],[-15,9,1,1],[15,-9,1,1],[0,0,1,1]]},
{name:'Grand final',floor:0x3a2f16,line:0x6e5722,wall:0x2a2312,sky:0x080602,led:0xffd36b,modes:['ko','collect','survive','boss'],types:['runner','gunner','bomber','tank','splitter','sniper','medic'],boss:'The Champion',pat:['spiral','charge','slam','fan','ring','snipe','summon'],col:0xf2c14e,
 blocks:[[-9,-7,1,1],[9,-7,1,1],[-9,7,1,1],[9,7,1,1],[-16,0,1,3],[16,0,1,3]]}];
const FOES={
runner:{hp:15,speed:6.6,r:.58,hit:9,pts:50,col:0xf0476a},
gunner:{hp:22,speed:4.3,r:.66,hit:6,pts:80,col:0x1fbfe0},
bomber:{hp:14,speed:7.4,r:.62,hit:0,pts:90,col:0xa6e22e},
tank:{hp:75,speed:3,r:1.15,hit:18,pts:160,col:0x4d6fe0},
splitter:{hp:32,speed:4.3,r:.95,hit:10,pts:110,col:0xd45bd8},
mini:{hp:8,speed:6.8,r:.45,hit:6,pts:30,col:0xd45bd8},
sniper:{hp:22,speed:3.4,r:.62,hit:6,pts:130,col:0x7a4dff},
medic:{hp:26,speed:4.4,r:.62,hit:0,pts:180,col:0xe6f5ee}};
/* what rivals shout */
const SAY={start:['Let’s go!','There you are!','Get them!','My turn!'],lunge:['Now!','Catch!','Too slow!'],shoot:['Cover me!','I see you!','Take this!'],bomber:['Surprise!','Boom time!'],tank:['Stay behind me!','You can’t pass!'],medic:['I can fix you!','Hold on!'],sniper:['One shot…','Don’t move!'],hop:['Jump!','Boing!'],dodge:['Missed me!','Ha!'],hurt:['Help!','Ouch!'],ko:['Oh no!','Come on, team!','They are good!'],win:['Got you!','Easy!','Nice!']};
const GOALS={ko:['Knock out every rival','Rivals'],collect:['Collect the cup pieces','Cup pieces'],zone:['Stand in the circle and hold it','Hold the circle'],survive:['Stay in the game until time ends','Time'],boss:['Beat the captain of the other team','']};
const UPS=[
['Power up','Your shots do 20% more damage.',6,p=>p.dmg*=1.2],
['Quick fingers','You shoot 15% faster.',6,p=>p.rate*=.85],
['Extra shot','One more shot every time.',4,p=>{p.n++;p.spread+=.09;p.dmg*=.88}],
['Sharp shot','Shots go through one more rival.',3,p=>p.pierce++],
['New shoes','You run 10% faster.',4,p=>p.speed*=1.1],
['Big heart','30 more health, and you get 30 back.',5,p=>{p.max+=30;p.hp=Math.min(p.max,p.hp+30)}],
['Lucky hit','12% more chance to do double damage.',4,p=>p.crit+=.12],
['Bounce','Shots bounce off walls one more time.',2,p=>p.bounce++],
['Boom','Shots explode when they hit.',3,p=>p.boom+=1.1],
['Drone','One more drone flies around you.',4,p=>p.orb++],
['Fast dash','Dash is ready 25% sooner.',3,p=>p.dashCd*=.75],
['Fire dash','Your dash hurts rivals.',2,p=>p.dashHit+=30],
['Fans love you','Your super fills 30% faster.',3,p=>p.supGain*=1.3],
['Strong shirt','You take 12% less damage.',4,p=>p.armor*=.88],
['Water break','You get 1 health back every second.',3,p=>p.regen+=1],
['Winner energy','Every knock-out gives 1 health.',3,p=>p.steal++],
['Coin magnet','Pick things up from far away.',2,p=>p.magnet+=3],
['Snipe','Shots fly faster and further.',2,p=>{p.range*=1.35;p.bspeed*=1.25}],
['Lightning','Your hits can jump to more rivals.',3,p=>p.zap+=.14],
['Ice shots','Your shots make rivals slow.',2,p=>p.ice+=1.2],
['Smart shots','Your shots turn to find rivals.',2,p=>p.home+=2.6],
['Rocket friend','A rocket flies to a rival every few seconds.',3,p=>p.rocket++],
['Bubble','A bubble stops one hit, then it comes back.',2,p=>p.shield++],
['Second life','If you go down, you get up again. One time.',1,p=>p.life++]];
/* a small line picture for every upgrade */
const ICON=['M12 3l2.500 6.500L21 12l-6.500 2.500L12 21l-2.500-6.500L3 12l6.500-2.500z','M13 3L5 14h6l-1 7 9-12h-6z','M6 20V9M12 20V4M18 20V9M3.500 11.500L6 9l2.500 2.500M9.500 6.500L12 4l2.500 2.500M15.500 11.500L18 9l2.500 2.500','M3 12h17M15 7l5 5-5 5M8 6v12','M4 17c5 0 5-2 7-7l3 2c1 3 6 2 6 6v1H4z','M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11z','M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z','M3 19L9 7l5 9 7-12M17 4h4v4','M12 7a6 6 0 1 0 0 12 6 6 0 0 0 0-12zM14 6l3-3M19 6l2-1M18 2l.5-1','M12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6zM3 12a9 4 0 1 0 18 0 9 4 0 1 0-18 0','M4 6l6 6-6 6M12 6l6 6-6 6','M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 3-6 1 1 2 1 3-5z','M5 21v-7l3-6M19 21v-7l-3-6M8 8V4M16 8V4M9 21v-5h6v5','M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6z','M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z','M7 4h10v5a5 5 0 0 1-10 0zM12 14v4M8 20h8M7 6H4q0 4 4 5M17 6h3q0 4-4 5','M6 4v8a6 6 0 0 0 12 0V4M6 8h3.500M14.500 8H18M9.500 4v8a2.500 2.500 0 0 0 5 0V4','M12 5a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM12 2v6M12 16v6M2 12h6M16 12h6','M13 2l-3 8h5l-6 12 2-9H6l3-11z','M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9M9 4l3 2.500L15 4M9 20l3-2.500 3 2.500','M4 19c0-9 5-13 14-13M14 2l4.500 4L14 10M4 19h.1','M14 4c4-1 6 0 6 0s1 3-1 6l-7 7-5-5zM7 12l-4 1 3 3M12 17l-1 4-3-3M15 9h.1','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM7.500 10A5 5 0 0 1 11 6.500','M4 12a8 8 0 1 1 2.500 5.800M4 20v-5h5'];
/* power weapons that you find in the arena */
const WEPS={laser:['Laser',0x6df2ff],storm:['Lightning',0xc9a2ff],rocket:['Rockets',0xff9a4a],disc:['Flying discs',0x8dffb0]};
const SHOP=[['hp','Training','+10 health'],['dmg','Better mouse','+6% damage'],['speed','Good chair','+3% speed'],['luck','Big sponsor','+15% coins']];

/* ---------- saved on this device ---------- */
const KEY='ewcgame1';
let save={coins:0,best:0,far:0,wins:0,cls:'nova',mute:false,own:{},perm:{},run:null};
try{Object.assign(save,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
if(!CLASSES[save.cls])save.cls='nova';
const store=()=>{try{localStorage.setItem(KEY,JSON.stringify(save))}catch(e){}};

/* ---------- sound ---------- */
let ac=null,master=null,noise=null,beat=0,beatAt=0;
function audio(){
  if(ac){if(ac.state==='suspended')ac.resume();return}
  try{ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();master.gain.value=save.mute?0:.5;master.connect(ac.destination);
    noise=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){ac=null}
}
function tone(f,to,len,vol,type='square',at=0){if(!ac||save.mute)return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(g).connect(master);o.start(t);o.stop(t+len)}
function hiss(len,vol,freq,at=0){if(!ac||save.mute)return;const t=ac.currentTime+at,s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter();s.buffer=noise;f.type='bandpass';f.frequency.value=freq;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+len);s.connect(f).connect(g).connect(master);s.start(t);s.stop(t+len)}
const sfx={shoot(){tone(620,210,.07,.07)},hit(){tone(240,120,.05,.08,'triangle')},ko(){tone(300,60,.18,.16,'sawtooth');hiss(.15,.2,900)},hurt(){tone(170,60,.25,.3,'sawtooth')},dash(){hiss(.2,.35,2200)},coin(){tone(980,1480,.09,.08,'sine')},boom(){hiss(.35,.7,260);tone(120,30,.35,.4,'sine')},up(){[523,659,784].forEach((f,i)=>tone(f,f,.14,.12,'triangle',i*.07))},sup(){tone(200,1400,.4,.2,'sawtooth')},win(){[523,659,784,1047,784,1047].forEach((f,i)=>tone(f,f,.24,.16,'triangle',i*.14))},lose(){[392,330,262].forEach((f,i)=>tone(f,f*.97,.3,.16,'triangle',i*.22))}};
const BASS=[55,55,82,55,65,65,98,73];
function music(){
  if(!ac||save.mute||state!=='play')return;
  if(beatAt<ac.currentTime-.3)beatAt=ac.currentTime+.05;
  while(beatAt<ac.currentTime+.12){const at=beatAt-ac.currentTime,b=beat++;
    if(b%4===0)tone(120,38,.14,.34,'sine',at);if(b%4===2)hiss(.04,.09,6500,at);
    if(b%2===0)tone(BASS[(b>>1)%8]*(boss?1.12:1),BASS[(b>>1)%8],.15,.1,'sawtooth',at);
    if(b%8===6)tone(BASS[(b>>3)%8]*4,BASS[(b>>3)%8]*4,.12,.05,'triangle',at);
    beatAt+=boss?.115:.13}
}

/* ---------- screen ---------- */
const root=document.createElement('div');root.id='ewc';root.hidden=true;root.setAttribute('role','dialog');root.setAttribute('aria-label','Road to the Cup game');
root.innerHTML=`<canvas class="gl"></canvas><canvas class="over"></canvas><div class="hurt"></div>
<div class="hud" hidden>
<div class="tl"><b class="hpn"></b><div class="bar hp"><i></i></div><small class="coins"></small><div class="gun" hidden><b></b><div class="bar"><i></i></div></div></div>
<div class="tc"><b class="goal"></b><div class="bar prog"><i></i></div></div>
<div class="tr"><div><b class="score">0</b><span class="combo"></span></div><button class="alt pause" type="button">Pause</button></div>
<div class="acts"><button class="dash" type="button"><i></i><span>Dash<br><small>Space</small></span></button><button class="sup" type="button"><i></i><span>Super<br><small>E</small></span></button></div>
<div class="say" aria-live="polite"><b></b><span></span></div></div>
<div class="panel" hidden></div>`;
document.body.append(root);
const panel=$('.panel'),hud=$('.hud'),over=$('.over'),ox=over.getContext('2d');

let gl;
try{gl=new T.WebGLRenderer({canvas:$('.gl'),antialias:true,powerPreference:'high-performance'})}catch(e){root.remove();throw e}
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;gl.outputEncoding=T.sRGBEncoding;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=.92;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.5,150);
scene.environment=X.studio(gl);
const hemi=new T.HemisphereLight(0xdfe9ff,0x2a2a24,.22);scene.add(hemi);
const sun=new T.DirectionalLight(0xfff1da,1.15);sun.position.set(-12,30,14);sun.castShadow=true;sun.shadow.mapSize.setScalar(matchMedia('(pointer:coarse)').matches?1024:2048);sun.shadow.radius=3;
const rim=new T.DirectionalLight(0x9fd0ff,.5);rim.position.set(10,12,-22);scene.add(rim);
Object.assign(sun.shadow.camera,{left:-30,right:30,top:24,bottom:-24,near:5,far:70});sun.shadow.bias=-.0008;sun.shadow.normalBias=.03;scene.add(sun);
let W=1,H=1,dpr=1,quality=Math.min(devicePixelRatio||1,1.75);
function size(){W=root.clientWidth||innerWidth;H=root.clientHeight||innerHeight;dpr=Math.min(devicePixelRatio||1,2);gl.setPixelRatio(quality);gl.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix();over.width=W*dpr;over.height=H*dpr;ox.setTransform(dpr,0,0,dpr,0,0)}

/* ---------- shapes ---------- */
const plain=o=>{const m=new T.MeshBasicMaterial({toneMapped:false,...o});m.color.copy(lin(o.color===undefined?0xffffff:o.color));return m};
const G={box:new T.BoxGeometry(1,1,1),ring:new T.RingGeometry(.93,1,64),disc:new T.CircleGeometry(1,48),ball:X.sph(14,10),bit:X.sph(6,4),coin:X.lathe([[.001,-.5],[.9,-.5],[1,-.3],[1,.3],[.9,.5],[.72,.5],[.68,.3],[.001,.3]],22),hoop:new T.RingGeometry(.86,1,48).rotateX(-Math.PI/2),flat:new T.PlaneGeometry(2,2).rotateX(-Math.PI/2)};
/* a soft round light, drawn on the floor under anything that shines */
const halo=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.25,'rgba(255,255,255,.42)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,128,128);return new T.CanvasTexture(c)})();
const hero=c=>X.hero(Object.keys(CLASSES).find(k=>CLASSES[k]===c),c),foe=k=>X.foe(k,FOES[k].col),bossShape=(st,i)=>X.boss(i,st.col),cupShape=X.cup;

/* many small things drawn in one go */
const dummy=new T.Object3D(),col=new T.Color();
const many=(geo,m,n)=>{const o=new T.InstancedMesh(G[geo],m,n);o.frustumCulled=false;scene.add(o);return o};
const mShot=many('ball',plain({color:0xfff0b8}),400),mBad=many('ball',plain({color:0xff5a80}),500),mBit=many('bit',plain({}),500),mCoin=many('coin',new T.MeshStandardMaterial({color:lin(0xf2b63f),metalness:1,roughness:.22}),160),mSeg=many('box',plain({fog:false}),240),mRing=many('hoop',plain({transparent:true,opacity:.8,blending:T.AdditiveBlending,depthWrite:false,fog:false}),70),mHalo=many('flat',plain({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false}),700);
for(let i=0;i<700;i++)mHalo.setColorAt(i,col.set(0xffffff));
for(let i=0;i<500;i++)mBit.setColorAt(i,col.set(0xffffff));
for(let i=0;i<400;i++)mShot.setColorAt(i,col.set(0xffffff));for(let i=0;i<240;i++)mSeg.setColorAt(i,col.set(0xffffff));for(let i=0;i<70;i++)mRing.setColorAt(i,col.set(0xffffff));
mShot.material.color.set(0xffffff);
for(const m of[mShot,mBad,mBit,mCoin,mHalo,mSeg,mRing])m.count=0;

/* ---------- arena ---------- */
let arena=null,blocks=[],stand=[];
const fanShape=X.fan(),dark=new T.MeshStandardMaterial({color:lin(0x0d1110),roughness:.5,metalness:.3});
function build(si){
  if(arena){scene.remove(arena);arena.traverse(o=>{if(o.userData.own){o.geometry.dispose();if(o.material.map)o.material.map.dispose();o.material.dispose()}})}
  const s=STAGES[si];arena=new T.Group();scene.add(arena);blocks=[];stand=[];
  scene.background=lin(s.sky);scene.fog=new T.Fog(lin(s.sky),44,92);
  const own=(g,m,x=0,y=0,z=0)=>{const o=new T.Mesh(g,m);o.userData.own=1;o.position.set(x,y,z);arena.add(o);return o};
  const box=(w,h,d,x,y,z)=>{const o=new T.Mesh(G.box,dark);o.scale.set(w,h,d);o.position.set(x,y,z);arena.add(o)};
  /* the floor: a polished stage with thin lines of light */
  const c=document.createElement('canvas');c.width=2048;c.height=1396;const x=c.getContext('2d'),hex=n=>'#'+n.toString(16).padStart(6,'0'),w=2048,h=1396;
  const bg=x.createRadialGradient(w/2,h/2,80,w/2,h/2,1200);bg.addColorStop(0,hex(s.line));bg.addColorStop(.45,hex(s.floor));bg.addColorStop(1,hex(s.sky));x.fillStyle=bg;x.fillRect(0,0,w,h);
  x.strokeStyle='#ffffff';x.lineWidth=2;x.globalAlpha=.055;const R=74;for(let j=-1;j<13;j++)for(let i=-1;i<17;i++){const cx=i*R*1.732+(j%2?R*.866:0),cy=j*R*1.5;x.beginPath();for(let k=0;k<7;k++){const a=k*Math.PI/3+Math.PI/6;x.lineTo(cx+Math.cos(a)*(R-5),cy+Math.sin(a)*(R-5))}x.stroke()}
  x.globalAlpha=1;x.strokeStyle=hex(s.led);x.shadowColor=hex(s.led);x.shadowBlur=34;
  const line=(lw,a,f)=>{x.lineWidth=lw;x.globalAlpha=a;x.beginPath();f();x.stroke();x.stroke()};
  line(6,.9,()=>x.arc(w/2,h/2,236,0,TAU));line(3,.5,()=>x.arc(w/2,h/2,262,0,TAU));line(4,.6,()=>x.arc(w/2,h/2,70,0,TAU));
  for(let k=0;k<4;k++)line(12,.8,()=>x.arc(w/2,h/2,290,k*Math.PI/2+.5,k*Math.PI/2+1.07));
  for(const q of[-1,1]){line(5,.7,()=>{x.moveTo(w/2+q*310,h/2);x.lineTo(w/2+q*620,h/2);x.lineTo(w/2+q*720,h/2-110);x.lineTo(w/2+q*960,h/2-110)});line(5,.7,()=>{x.moveTo(w/2+q*620,h/2);x.lineTo(w/2+q*720,h/2+110);x.lineTo(w/2+q*960,h/2+110)});line(4,.5,()=>{x.moveTo(w/2,h/2+q*310);x.lineTo(w/2,h/2+q*650)})}
  const tx=new T.CanvasTexture(c);tx.encoding=T.sRGBEncoding;tx.anisotropy=8;
  const f=own(new T.PlaneGeometry(HW*2+3,HH*2+3),new T.MeshStandardMaterial({map:tx,emissiveMap:tx,emissive:0xffffff,emissiveIntensity:.2,roughness:.42,metalness:.3,envMapIntensity:.12}));f.rotation.x=-Math.PI/2;f.receiveShadow=true;
  box(140,.5,140,0,-.9,0);
  /* one smooth barrier all the way round, with a line of light on it */
  const frame=(a,b2,h2,bev)=>{const o=X.round(HW*2+a*2,HH*2+a*2,2.2);o.holes.push(X.round(HW*2+b2*2,HH*2+b2*2,1.3));const g=new T.ExtrudeGeometry(o,{depth:h2,bevelEnabled:bev>0,bevelSize:bev,bevelThickness:bev,bevelSegments:4,curveSegments:14});g.rotateX(-Math.PI/2);return X.soft(g)};
  const shell=new T.MeshStandardMaterial({color:lin(s.wall),roughness:.3,metalness:.35,envMapIntensity:.6}),led=plain({color:s.led});
  const b0=own(frame(1.35,.35,.55,.16),shell,0,.12,0);b0.castShadow=b0.receiveShadow=true;own(frame(.98,.72,.03,0),led,0,.84,0);
  for(const[bx,bz,bw,bd]of s.blocks){blocks.push({x:bx,z:bz,w:bw,d:bd});const rr=Math.min(bw,bd)*.72;
    const a=own(X.slab(bw*2,bd*2,1.25,rr,.2),shell.clone(),bx,0,bz);a.castShadow=a.receiveShadow=true;own(X.slab(bw*2+.03,bd*2+.03,.09,rr+.18,.02),led.clone(),bx,.42,bz);
    const t=own(X.slab(bw*2-.55,bd*2-.55,.16,rr*.8,.06),new T.MeshStandardMaterial({color:lin(0x11171a),roughness:.12,metalness:.6}),bx,1.2,bz);t.receiveShadow=true;own(X.slab(Math.max(.3,bw*1.1-.5),Math.max(.3,bd*1.1-.5),.03,rr*.5,.005),led.clone(),bx,1.35,bz)}
  shell.userData={};
  /* the crowd: four groups that jump at different times, some with light sticks */
  const seat=[[],[],[],[]],tones=[0x35423d,0x24382f,0x574c33,0x2d3042,0x452f39,0x4c5350];
  const add=(px,py,pz,ry)=>seat[Math.random()*4|0].push([px,py,pz,ry]);
  for(let r=0;r<7;r++){for(let i=-24;i<=24;i++)if(Math.random()<.9)add(i*1.12+rnd(.3),2.05+r*.95,-HH-4-r*1.5,0);
    for(const q of[-1,1])for(let i=-12;i<=13;i++)if(Math.random()<.9)add(q*(HW+4.2+r*1.5),1.55+r*.95,i*1.16+rnd(.3),-q*Math.PI/2)}
  for(let r=0;r<7;r++){box(60,1.1,1.5,0,1+r*.95,-HH-4-r*1.5);for(const q of[-1,1])box(1.5,1.1,34,q*(HW+4.2+r*1.5),.5+r*.95,0);
    if(r%2===0){const o=new T.Mesh(G.box,led);o.scale.set(58,.05,.05);o.position.set(0,1.5+r*.95,-HH-3.22-r*1.5);arena.add(o);for(const q of[-1,1]){const e=new T.Mesh(G.box,led);e.scale.set(.05,.05,33);e.position.set(q*(HW+3.42+r*1.5),1+r*.95,0);arena.add(e)}}}
  for(const list of seat){const g=new T.Group(),b=new T.InstancedMesh(fanShape,X.paint,list.length),lit=list.filter(()=>Math.random()<.24),k=new T.InstancedMesh(G.ball,plain({}),lit.length);
    const set=(m,i,p,dx,dy,sc,cc)=>{dummy.rotation.set(0,p[3],0);dummy.position.set(p[0]+dx,p[1]+dy,p[2]);dummy.scale.set(...sc);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);m.setColorAt(i,col.copy(lin(cc)))};
    list.forEach((p,i)=>set(b,i,p,0,0,[1,1,1],pick(tones)));lit.forEach((p,i)=>set(k,i,p,.34,.7,[.05,.3,.05],pick([s.led,0xffffff,0xffd27a])));
    b.frustumCulled=k.frustumCulled=false;g.add(b,k);arena.add(g);stand.push(g)}
  /* the big screen */
  const sc=document.createElement('canvas');sc.width=1408;sc.height=352;const q=sc.getContext('2d'),sg=q.createLinearGradient(0,0,1408,352);sg.addColorStop(0,hex(s.floor));sg.addColorStop(1,hex(s.sky));q.fillStyle=sg;q.fillRect(0,0,1408,352);q.fillStyle='#fff';q.font='900 150px Archivo,Arial Black,Arial';q.textAlign='center';q.textBaseline='middle';q.shadowColor=hex(s.led);q.shadowBlur=40;q.fillText(s.name,704,184,1300);
  const st=new T.CanvasTexture(sc);st.encoding=T.sRGBEncoding;const scr=own(new T.PlaneGeometry(22,5.5),plain({map:st,fog:false}),0,12.4,-HH-15);scr.rotation.x=-.05;
  own(X.slab(23.2,.6,6.7,.25,.1),dark.clone(),0,9,-HH-15.45);own(X.slab(22.5,.3,5.95,.1,.05),plain({color:s.led,fog:false}),0,9.4,-HH-15.22);
  for(const q2 of[-1,1])for(let i=0;i<3;i++){const b=own(new T.ConeGeometry(3,26,24,1,true),plain({color:i%2?0xffffff:s.led,transparent:true,opacity:.05,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}),q2*(9+i*7),12,-HH-3);b.rotation.z=q2*(.2+i*.1)}
}
function free(px,pz,r){return Math.abs(px)<HW-r&&Math.abs(pz)<HH-r&&!blocks.some(b=>Math.abs(px-b.x)<b.w+r&&Math.abs(pz-b.z)<b.d+r)}
function spot(r=1.5,far=0){for(let i=0;i<60;i++){const x=rnd(HW-2,-HW+2),z=rnd(HH-2,-HH+2);if(free(x,z,r)&&Math.hypot(x-P.x,z-P.z)>far)return[x,z]}return[0,HH-3]}
/* keep a round thing out of walls; true if it touched one */
function push(o,r){let hit=false;
  if(Math.abs(o.x)>HW-r){o.x=Math.sign(o.x)*(HW-r);hit=true}if(Math.abs(o.z)>HH-r){o.z=Math.sign(o.z)*(HH-r);hit=true}
  for(const b of blocks){const nx=clamp(o.x,b.x-b.w,b.x+b.w),nz=clamp(o.z,b.z-b.d,b.z+b.d),dx=o.x-nx,dz=o.z-nz,d=Math.hypot(dx,dz);
    if(d>=r)continue;hit=true;
    if(d>.001){o.x=nx+dx/d*r;o.z=nz+dz/d*r}else{const l=o.x-b.x+b.w,q=b.x+b.w-o.x,t=o.z-b.z+b.d,u=b.z+b.d-o.z,k=Math.min(l,q,t,u);if(k===l)o.x=b.x-b.w-r;else if(k===q)o.x=b.x+b.w+r;else if(k===t)o.z=b.z-b.d-r;else o.z=b.z+b.d+r}}
  return hit}

/* ---------- a run ---------- */
let state='off',P={x:0,z:0},run=null,foes=[],shots=[],bad=[],bits=[],coins=[],items=[],marks=[],texts=[],queue=[],timers=[],boss=null,round=null,time=0,shake=0,slow=0,stop=0,hurtT=0,cup=null,zone=null,orbs=[],barrels=[],pads=[],segs=[],rings=[],falls=[],chats=[],chatT=0;
const wipe=()=>{foes.forEach(f=>scene.remove(f.g));falls.forEach(f=>scene.remove(f.g));falls=[];chats=[];items.forEach(i=>scene.remove(i.g));marks.forEach(m=>scene.remove(m.g));orbs.forEach(o=>scene.remove(o));barrels.forEach(b=>scene.remove(b.g));pads.forEach(b=>scene.remove(b.g));barrels=[];pads=[];segs=[];rings=[];if(zone)scene.remove(zone.g);if(cup)scene.remove(cup);foes=[];shots=[];bad=[];bits=[];coins=[];items=[];marks=[];texts=[];queue=[];timers=[];orbs=[];boss=zone=cup=null};
function makeP(id){
  if(P.g)scene.remove(P.g);
  const c=CLASSES[id],pm=k=>save.perm[k]||0;
  P={id,x:0,z:4,vx:0,vz:0,a:Math.PI,max:c.hp+pm('hp')*10,speed:c.speed*1.12*(1+pm('speed')*.03),dmg:c.dmg*(1+pm('dmg')*.06),rate:c.rate,n:c.n,spread:c.spread,range:c.range,pierce:c.pierce,bspeed:26,orb:c.orb||0,crit:.05,bounce:0,boom:0,dashCd:1.6,dashHit:18,charge:2,maxCharge:2,fever:0,boost:0,wep:null,ice:0,zap:0,home:0,rocket:0,rocketT:0,shield:0,guard:false,guardT:0,life:0,supGain:1,armor:1,regen:0,steal:0,magnet:2.2,cd:0,dash:0,dashT:0,safe:0,sup:0,walk:0,g:hero(c)};
  P.hp=P.max;scene.add(P.g);P.g.position.set(0,0,4)}
function start(cont){peek=null;
  audio();
  if(cont&&save.run&&CLASSES[save.run.cls]){run=save.run;run.ups=run.ups||{}}
  else run={cls:save.cls,r:0,ups:{},score:0,coins:0,ko:0,time:0,endless:false};
  wipe();makeP(run.cls);
  for(const[k,v]of Object.entries(run.ups))for(let i=0;i<v;i++)UPS[k]&&UPS[k][3](P);
  P.life=Math.max(0,P.life-(run.lifeUsed||0));P.hp=cont&&run.hp?Math.min(P.max,run.hp):P.max;P.sup=run.sup||0;
  build(((run.r/4)|0)%5);begin()}
function begin(){
  const r=run.r,si=(r/4|0)%5,s=STAGES[si],mode=s.modes[r%4];
  if(r%4===0){wipe();build(si)}else{shots=[];bad=[]}
  P.x=0;P.z=blocks.some(b=>Math.abs(b.x)<3&&b.z>4)?4:8;push(P,.6);P.safe=1.5;
  while(orbs.length<P.orb){const o=X.drone(CLASSES[run.cls].color);scene.add(o);orbs.push(o)}
  round={mode,s,si,done:0,need:1,left:0,spawn:1,t:0,over:false,cap:Math.min(matchMedia('(pointer:coarse)').matches?16:24,9+r*.8),hpK:1+r*.19+Math.max(0,r-5)**2*.022,dmgK:1.1+r*.11,combo:0,comboT:0};
  if(mode==='ko')round.need=round.left=16+Math.floor(r*2.2);
  if(mode==='collect'){round.need=5+si;for(let i=0;i<3;i++)piece()}
  if(mode==='zone'){round.need=11+si*2;placeZone()}
  if(mode==='survive')round.need=24+si*4;
  if(mode==='boss'){const[x,z]=[0,-HH+5];boss={k:'boss',x,z,vx:0,vz:0,r:2.1,hp:(1300+si*1500)*(1+Math.max(0,r-19)*.12),hit:20,pts:2000+si*1000,cd:2.2,pi:0,act:null,g:bossShape(s,si),col:s.col,a:0,flash:0,side:1,sideT:0,walk:0};boss.max=boss.hp;scene.add(boss.g);foes.push(boss)}
  round.wepT=mode==='boss'?5:r===0?6:rnd(9,5);round.elite=r===0?99:rnd(9,5);round.streak=0;round.lastKo=-9;P.charge=P.maxCharge;P.guard=P.shield>0;
  for(const b of[...barrels,...pads])scene.remove(b.g);barrels=[];pads=[];
  for(let i=0;i<4+Math.min(3,si);i++){let[x,z]=spot(1.6,4);for(let k=0;k<8&&barrels.some(b=>Math.hypot(b.x-x,b.z-z)<3);k++)[x,z]=spot(1.6,4);const g=X.barrel();g.position.set(x,0,z);scene.add(g);barrels.push({x,z,g})}
  for(let i=0;i<2;i++){const[x,z]=spot(2,4),g=X.pad();g.position.set(x,0,z);scene.add(g);pads.push({x,z,g})}
  if(r===0){later(2.6,()=>say('',inp.touch||matchMedia('(pointer:coarse)').matches?'Shoot the red barrels! Dash goes through shots.':'Shoot the red barrels! Press Space to dash through shots.'))}
  run.hp=P.hp;run.sup=P.sup;save.run={...run};store();
  const left=mode==='boss'?s.boss:r%4===0?s.name:'Round '+(r%4+1);
  say(left,GOALS[mode][0]);state='play';panel.hidden=true;hud.hidden=false;hudNow()}
function piece(){const[x,z]=spot(1.2,6),g=X.piece();g.position.set(x,0,z);scene.add(g);items.push({k:'piece',x,z,g})}
function heart(x,z){const g=X.heart();g.position.set(x,0,z);scene.add(g);items.push({k:'heart',x,z,g,t:14})}
function placeZone(){if(zone)scene.remove(zone.g);const[x,z]=spot(3.2,5),g=new T.Group(),a=new T.Mesh(G.disc,plain({color:0xf2c14e,transparent:true,opacity:.25,depthWrite:false})),b=new T.Mesh(G.ring,plain({color:0xf2c14e}));for(const o of[a,b]){o.rotation.x=-Math.PI/2;o.scale.setScalar(3.4);o.position.y=.04;g.add(o)}g.position.set(x,0,z);scene.add(g);zone={x,z,g,fill:a,t:0}}
/* a ring on the floor that warns you, then something happens */
function warn(x,z,r,t,color,fn){const g=new T.Group(),a=new T.Mesh(G.ring,plain({color})),b=new T.Mesh(G.disc,plain({color,transparent:true,opacity:.35,depthWrite:false}));for(const o of[a,b]){o.rotation.x=-Math.PI/2;g.add(o)}a.scale.setScalar(r);a.position.y=.07;b.position.y=.06;b.scale.setScalar(.01);g.position.set(x,0,z);scene.add(g);marks.push({g,b,r,t:0,len:t,fn})}
function beam(e,t){const m=new T.Mesh(G.box,plain({color:0xff5f86,transparent:true,opacity:.5}));const g=new T.Group();m.scale.set(.09,.04,40);m.position.set(0,1.75,20);g.add(m);g.position.set(e.x,0,e.z);g.rotation.y=e.a;scene.add(g);marks.push({g,t:0,len:t,r:0,e})}
function spawn(k,x,z,now,elite){
  const go=()=>{if(!run||round.over&&k!=='mini')return;const f=FOES[k],e={k,x,z,vx:0,vz:0,r:f.r,hp:f.hp*round.hpK,max:f.hp*round.hpK,wind:0,lunge:0,air:0,born:.3,walk:rnd(6),px:x,pz:z,slot:rnd(1.9,-1.9),dodge:rnd(2,.5),roll:0,strafe:0,speed:f.speed*rnd(1.1,.92)*(1+run.r*.008),hit:f.hit*round.dmgK,pts:f.pts,cd:rnd(2.4,1.1),g:foe(k),col:f.col,a:0,flash:0,side:Math.random()<.5?-1:1,sideT:0};if(k==='mini')e.g.scale.setScalar(.66);if(elite){e.elite=true;e.hp*=5;e.max=e.hp;e.r*=1.45;e.pts*=5;e.speed*=.85;e.g.scale.setScalar(1.55)}e.g.position.set(x,0,z);scene.add(e.g);foes.push(e);burst(x,.3,z,f.col,6);if(now){e.born=0}else if(elite)chat(e,'I am the star!',1);else if(Math.random()<.35)chat(e,SAY[k==='bomber'?'bomber':k==='tank'?'tank':'start'])};
  if(now)go();else warn(x,z,elite?2:1.2,.55,elite?0xffd36b:FOES[k].col,go)}
const later=(t,fn)=>timers.push({t,fn});
/* a short shout over a rival's head; never too many at once */
function chat(e,l,now){if(!now&&(time<chatT||chats.length>1))return;chatT=time+rnd(3.2,1.8);chats=chats.filter(c=>c.e!==e);chats.push({e,s:Array.isArray(l)?pick(l):l,t:1.5})}
/* a mixed team: only a few of the special players at once */
const MOST={medic:1,sniper:3,tank:3,splitter:4,bomber:4};
function who(l){for(let i=0;i<8;i++){const k=pick(l),n=foes.filter(f=>f.k===k).length;if(n<(MOST[k]||99)+(k==='medic'&&run.r>15?1:0))return k}return'runner'}
const warnBy=(e,x,z,r,t,c,fn)=>{warn(x,z,r,t,c,()=>{if(e.hp>0)fn()});marks[marks.length-1].e=e};
/* a beaten rival flies away from the hit */
function fall(e){if(e.w){e.w=false;e.g.traverse(m=>{if(m.isMesh&&m.m0)m.material=m.m0})}if(falls.length>13)scene.remove(falls.shift().g);const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1,v=e===boss?3:rnd(13,8);falls.push({g:e.g,x:e.x,z:e.z,y:e.g.position.y,vx:dx/d*v,vz:dz/d*v,vy:e===boss?7:rnd(11,7),r:rnd(9,5)*(Math.random()<.5?-1:1),t:e===boss?1.5:.85,s:e.g.scale.x,l:e===boss?1.5:.85})}
/* can this rival see the player, or is a wall in the way? */
function sees(e){const dx=P.x-e.x,dz=P.z-e.z,n=Math.ceil(Math.hypot(dx,dz)/.9);for(let i=1;i<n;i++)if(!free(e.x+dx*i/n,e.z+dz*i/n,.12))return false;return true}
/* the closest free way to a wanted direction */
function way(e,a){if(free(e.x+Math.sin(a)*1.7,e.z+Math.cos(a)*1.7,e.r*.9))return a;for(const o of[.5,1,1.5,2.1])for(const q of[e.side,-e.side])if(free(e.x+Math.sin(a+o*q)*1.7,e.z+Math.cos(a+o*q)*1.7,e.r*.9)){e.side=q;return a+o*q}return a}
function burst(x,y,z,c,n,sp=7){for(let i=0;i<n&&bits.length<500;i++){const a=rnd(TAU),s=rnd(sp,sp*.3);bits.push({x,y,z,vx:Math.cos(a)*s,vy:rnd(8,2),vz:Math.sin(a)*s,t:rnd(.8,.4),c,s:rnd(.28,.12)})}}
function text(x,z,s,c='#fff',big=0){if(texts.length<60)texts.push({x,z,y:2,s,c,t:.7,big})}
const kick=n=>{if(!calm)shake=Math.min(1.1,shake+n)};
const ring=(x,z,r,c,t=.35)=>{if(rings.length<60)rings.push({x,z,r,c,t,len:t})};
const seg=(x1,z1,x2,z2,c,w=.09,t=.12)=>{if(segs.length<240)segs.push({x1,z1,x2,z2,c,w,t,len:t})};
/* how strong this player is right now, whatever the weapon */
const power=()=>P.dmg*P.n/P.rate*.15;
const near=(x,z,max,skip)=>{let b=null,bd=max;for(const e of foes){if(e.hp<=0||skip&&skip.includes(e))continue;const d=Math.hypot(e.x-x,e.z-z)-e.r;if(d<bd){bd=d;b=e}}return b};
/* lightning that jumps from rival to rival */
function zap(x,z,n,d,max,skip=[]){for(let i=0;i<n;i++){const e=near(x,z,i?7:max,skip);if(!e)break;skip.push(e);let px=x,pz=z;for(let k=1;k<=5;k++){const q=k/5,nx=x+(e.x-x)*q+(k<5?rnd(.6,-.6):0),nz=z+(e.z-z)*q+(k<5?rnd(.6,-.6):0);seg(px,pz,nx,nz,0xc9a2ff,.1,.16);px=nx;pz=nz}x=e.x;z=e.z;burst(x,1.1,z,0xc9a2ff,3,5);damage(e,d,false,true)}}
function laser(a,d){const dx=Math.sin(a),dz=Math.cos(a);let l=1;while(l<26&&free(P.x+dx*l,P.z+dz*l,.05))l+=.4;const ex=P.x+dx*l,ez=P.z+dz*l;seg(P.x+dx,P.z+dz,ex,ez,0x6df2ff,.34,.09);seg(P.x+dx,P.z+dz,ex,ez,0xffffff,.13,.09);burst(ex,1,ez,0x6df2ff,1,5);
  for(const e of[...foes]){const t=(e.x-P.x)*dx+(e.z-P.z)*dz;if(t>0&&t<l+e.r&&Math.abs((e.x-P.x)*dz-(e.z-P.z)*dx)<e.r+.45){damage(e,d);if(e!==boss){e.vx+=dx*1.6;e.vz+=dz*1.6}}}
  for(const b of[...barrels])if(Math.abs((b.x-P.x)*dz-(b.z-P.z)*dx)<.8&&(b.x-P.x)*dx+(b.z-P.z)*dz>0&&(b.x-P.x)*dx+(b.z-P.z)*dz<l)pop(b)}
function pop(b){const i=barrels.indexOf(b);if(i<0)return;barrels.splice(i,1);scene.remove(b.g);ring(b.x,b.z,5,0xff6a3d,.45);kick(.35);boomAt(b.x,b.z,4.4,42*round.hpK);for(const q of[...barrels])if(Math.hypot(q.x-b.x,q.z-b.z)<5)later(.14,()=>pop(q))}
function rocket(a,d){fire(a,{d,p:0,b:0,blast:2.8,home:7,vx:Math.sin(a)*15,vz:Math.cos(a)*15,t:2.2,s:.3,c:0xff9a4a})}
function shootNow(){const a=inp.aim,w=P.wep,hot=P.fever>0?.55:1;P.kick=1;
  if(!w){P.cd=P.rate*hot;for(let i=0;i<P.n;i++)fire(a+(P.n>1?(i/(P.n-1)-.5)*Math.max(.12,P.spread):rnd(P.spread,-P.spread)*.5));sfx.shoot();return}
  const d=power();
  if(w.k==='laser'){P.cd=.06;laser(a,d*.62/hot);if(Math.random()<.4)tone(880,840,.06,.035,'sawtooth')}
  if(w.k==='storm'){P.cd=.25*hot;zap(P.x,P.z,6,d*2.1,14);tone(1500,200,.1,.09,'sawtooth')}
  if(w.k==='rocket'){P.cd=.27*hot;rocket(a+rnd(.35,-.35),d*2.6);hiss(.12,.2,1200)}
  if(w.k==='disc'){P.cd=.3*hot;for(const o of[-.16,.16])fire(a+o,{d:d*1.3,p:99,b:0,disc:true,t:2.4,s:.42,c:0x8dffb0});tone(420,760,.09,.07,'triangle')}}
function drop(x,z){const k=pick(Object.keys(WEPS)),g=X.gift(k,WEPS[k][1]);g.position.set(x,0,z);scene.add(g);items.push({k:'wep',w:k,x,z,g,t:13});ring(x,z,2.4,WEPS[k][1],.6)}
function fire(a,o={}){shots.push({x:P.x+Math.sin(a)*1.1,z:P.z+Math.cos(a)*1.1,vx:Math.sin(a)*P.bspeed,vz:Math.cos(a)*P.bspeed,t:P.range/P.bspeed,d:P.dmg,p:P.pierce,b:P.bounce,s:P.id==='vega'?.34:.22,seen:[],...o})}
function badShot(x,z,a,sp=9,d=9,s=.27){if(bad.length<480)bad.push({x,z,vx:Math.sin(a)*sp,vz:Math.cos(a)*sp,d:d*round.dmgK,s,t:5})}
function damage(e,d,quiet,noZap){
  if(e.hp<=0)return;if(P.ice)e.ice=time+P.ice;const crit=Math.random()<P.crit;if(crit)d*=2;e.hp-=d;if(!(e.fcd>time)){e.flash=.05;e.fcd=time+.22}P.sup=Math.min(100,P.sup+d*.11*P.supGain);
  if(!quiet){text(e.x+rnd(.6,-.6),e.z,Math.round(d),crit?'#ffd36b':'#fff',crit);sfx.hit()}
  if(e.hp<=0)ko(e);if(P.zap&&!noZap&&!quiet&&Math.random()<P.zap)zap(e.x,e.z,3,d*.7,6,[e])}
function ko(e){
  run.ko++;round.combo++;round.comboT=3.2;
  round.streak=time-round.lastKo<1.1?round.streak+1:1;round.lastKo=time;const cry={3:'Triple!',5:'Five!',8:'Super!',12:'Unstoppable!',18:'Legend!'}[round.streak];if(cry){text(P.x,P.z-1,cry,'#ffd36b',2);run.score+=round.streak*60;tone(500+round.streak*50,900+round.streak*50,.16,.14,'triangle')}
  if(round.combo%22===0&&P.fever<=0){P.fever=6;say('On fire!','Your shots are twice as fast');ring(P.x,P.z,7,0xffa53a,.6);sfx.sup()}
  ring(e.x,e.z,e.r*2.6,e.col);if(!calm)stop=Math.max(stop,e===boss?.16:e.elite?.09:.022);if(e.elite&&!round.over)drop(e.x,e.z);const mult=Math.min(5,1+Math.floor(round.combo/6));if(round.t<75||e===boss)run.score+=e.pts*mult; /* waiting for easy points does not pay */
  fall(e);if(e.k==='bomber'&&!(e.fuse<=0))later(.12,()=>boomAt(e.x,e.z,2.6,22*round.hpK));if(Math.random()<.3){const q=near(e.x,e.z,9,[e]);if(q&&q!==boss)chat(q,SAY.ko)}
  burst(e.x,1.2,e.z,e.col,e===boss?60:12,e===boss?14:7);kick(e===boss?1:.12);sfx.ko();if(P.steal)P.hp=Math.min(P.max,P.hp+P.steal);
  const n=e===boss?26:e.elite?9:e.k==='mini'?0:e.k==='tank'?4:Math.random()<.7?1:2;for(let i=0;i<n;i++)coins.push({x:e.x,z:e.z,y:1,vx:rnd(5,-5),vz:rnd(5,-5),vy:rnd(8,4)});
  if(e!==boss&&e.k!=='mini'&&Math.random()<.07)heart(e.x,e.z);
  if(e.k==='splitter')for(const s of[-1,1])spawn('mini',e.x+s*.8,e.z,true);
  if(e===boss){boss=null;slow=calm?0:1.1;bad=[];foes.forEach(f=>{if(f!==e)later(.1,()=>f.hp>0&&damage(f,9999,true))});round.done=1;sfx.boom()}
  else if(round.mode==='ko'&&e.k!=='mini')round.done=Math.min(round.need,round.done+1)}
function hurt(d){
  if(P.safe>0||P.dash>0||state!=='play'||round.over)return;if(P.guard){P.guard=false;P.guardT=0;P.safe=.7;ring(P.x,P.z,4,0x8fe6ff,.4);tone(900,300,.2,.2,'sine');return}d*=P.armor;P.hp-=d;P.safe=.55;hurtT=.5;{const q=near(P.x,P.z,8);if(q)chat(q,SAY.win)}round.combo=Math.floor(round.combo/2);kick(.35);sfx.hurt();text(P.x,P.z,'-'+Math.round(d),'#ff8ba4',1);
  if(P.hp<=0&&P.life>0){P.life--;run.lifeUsed=(run.lifeUsed||0)+1;P.hp=P.max*.6;P.safe=2.5;bad=[];say('Second life!','Get up and fight');ring(P.x,P.z,9,0x8dffb0,.7);boomAt(P.x,P.z,8,60*round.hpK);return}
  if(P.hp<=0){P.hp=0;burst(P.x,1,P.z,CLASSES[run.cls].color,40,10);P.g.visible=false;state='down';later(1.3,()=>finish(false))}}
function boomAt(x,z,r,d){burst(x,.8,z,0xffb14a,14,9);ring(x,z,r*1.15,0xffb14a,.35);for(const b of[...barrels])if(Math.hypot(b.x-x,b.z-z)<r)later(.1,()=>pop(b));sfx.boom();kick(.2);for(const e of[...foes])if(Math.hypot(e.x-x,e.z-z)<r+e.r)damage(e,d,true)}
function doDash(){if(state!=='play'||P.charge<1||P.dash>0)return;P.dash=.2;P.charge--;ring(P.x,P.z,2.2,0xffffff,.25);
  if(!(P.lucky>time)&&(bad.some(b=>Math.hypot(b.x-P.x,b.z-P.z)<2.3)||foes.some(e=>e.hit&&Math.hypot(e.x-P.x,e.z-P.z)<e.r+1.3))){P.lucky=time+1.2;P.focus=Math.max(P.focus||0,.8);P.sup=Math.min(100,P.sup+12);text(P.x,P.z-1,'Perfect dash!','#8fe6ff',2);run.score+=100;tone(700,1400,.2,.14,'sine')}const l=Math.hypot(inp.x,inp.z);P.dx=l>.1?inp.x/l:Math.sin(P.a);P.dz=l>.1?inp.z/l:Math.cos(P.a);sfx.dash();burst(P.x,.5,P.z,0xffffff,8,4)}
function doSuper(){
  if(state!=='play'||P.sup<100)return;P.sup=0;sfx.sup();kick(.5);say(CLASSES[run.cls].sup+'!','');
  if(P.id==='nova')for(let k=0;k<4;k++)later(k*.16,()=>{for(let i=0;i<22;i++)fire(i*TAU/22+k*.14,{d:P.dmg*1.7,p:4})});
  if(P.id==='atlas'){for(let k=0;k<3;k++)later(k*.28,()=>{const r=6+k*3.5;warn(P.x,P.z,r,.12,0x35e08a,()=>{});for(const e of[...foes]){const dx=e.x-P.x,dz=e.z-P.z,d=Math.hypot(dx,dz)||1;if(d<r+e.r){damage(e,P.dmg*6);if(e!==boss){e.vx+=dx/d*22;e.vz+=dz/d*22}}}bad=bad.filter(b=>Math.hypot(b.x-P.x,b.z-P.z)>r)})}
  if(P.id==='vega')P.focus=5;
  if(P.id==='echo')for(let k=0;k<26;k++)later(k*.09,()=>{const e=foes.length?pick(foes):null;if(e){burst(e.x,1,e.z,0xe98fb0,5);damage(e,P.dmg*3.2)}})}

/* ---------- input ---------- */
const keys={},inp={x:0,z:0,aim:null,fire:false,touch:false,mx:0,my:0,mouse:false};let lStick=null,rStick=null;
const MOVE={KeyW:[0,-1],ArrowUp:[0,-1],KeyS:[0,1],ArrowDown:[0,1],KeyA:[-1,0],ArrowLeft:[-1,0],KeyD:[1,0],ArrowRight:[1,0]};
addEventListener('keydown',e=>{
  if(root.hidden)return;
  if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();if(state==='play')pause();else if(state==='pause')resume();else if(state==='menu'&&e.code==='Escape')close();return}
  if(state==='upgrade'&&/^Digit[123]$/.test(e.code)){panel.querySelectorAll('.up button')[+e.code[5]-1]?.click();return}
  if(e.code==='Tab'){const b=[...root.querySelectorAll('button')].filter(x=>x.offsetParent&&!x.disabled);if(b.length){const i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}return}
  if(state!=='play')return;
  if(MOVE[e.code]||e.code==='Space')e.preventDefault();
  keys[e.code]=true;if(e.repeat)return;if(e.code==='Space'||e.code==='ShiftLeft')doDash();if(e.code==='KeyE'||e.code==='KeyQ')doSuper()});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;inp.fire=false});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&state==='play')pause()});
root.addEventListener('contextmenu',e=>e.preventDefault());
root.addEventListener('pointerdown',e=>{
  audio();if(state!=='play'||e.target.closest('button'))return;
  if(e.pointerType==='mouse'){inp.mouse=true;inp.touch=false;inp.mx=e.clientX;inp.my=e.clientY;if(e.button===2)doDash();else inp.fire=true;return}
  inp.touch=true;const s={id:e.pointerId,x0:e.clientX,y0:e.clientY,x:0,y:0};if(e.clientX<W/2){if(!lStick)lStick=s}else if(!rStick)rStick=s});
root.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'){inp.mouse=true;inp.mx=e.clientX;inp.my=e.clientY;return}
  for(const s of[lStick,rStick])if(s&&s.id===e.pointerId){let dx=e.clientX-s.x0,dy=e.clientY-s.y0;const l=Math.hypot(dx,dy),m=52;if(l>m){dx*=m/l;dy*=m/l}s.x=dx/m;s.y=dy/m}});
const up=e=>{if(e.pointerType==='mouse')inp.fire=false;if(lStick?.id===e.pointerId)lStick=null;if(rStick?.id===e.pointerId)rStick=null};
addEventListener('pointerup',up);addEventListener('pointercancel',up);
$('.dash').addEventListener('click',e=>{e.currentTarget.blur();doDash()});$('.sup').addEventListener('click',e=>{e.currentTarget.blur();doSuper()});$('.pause').addEventListener('click',()=>pause());
const ray=new T.Raycaster(),ground=new T.Plane(new T.Vector3(0,1,0),-1.3),v3=new T.Vector3();
function readInput(){
  let x=0,z=0;for(const k in MOVE)if(keys[k]){x+=MOVE[k][0];z+=MOVE[k][1]}if(lStick){x=lStick.x;z=lStick.y}
  const l=Math.hypot(x,z);if(l>1){x/=l;z/=l}inp.x=x;inp.z=z;inp.aim=null;inp.shoot=false;
  if(rStick&&Math.hypot(rStick.x,rStick.y)>.25){inp.aim=Math.atan2(rStick.x,rStick.y);inp.shoot=true}
  else if(inp.mouse&&!inp.touch){ray.setFromCamera({x:inp.mx/W*2-1,y:1-inp.my/H*2},cam);if(ray.ray.intersectPlane(ground,v3))inp.aim=Math.atan2(v3.x-P.x,v3.z-P.z);inp.shoot=inp.fire||foes.some(e=>{const d=Math.hypot(e.x-P.x,e.z-P.z);return d<P.range+2&&Math.abs(turn(0,Math.atan2(e.x-P.x,e.z-P.z)-inp.aim,1))<.16+e.r/d})}
  if(!inp.shoot){/* no aim: help the player and shoot the nearest rival */
    let best=null,bd=inp.mouse&&!inp.touch?0:P.range*.85;for(const e of foes){const d=Math.hypot(e.x-P.x,e.z-P.z)-e.r;if(d<bd){bd=d;best=e}}
    if(best){inp.aim=Math.atan2(best.x-P.x,best.z-P.z);inp.shoot=true}else if(inp.aim===null&&l>.1)inp.aim=Math.atan2(x,z)}}

/* ---------- one step of the game ---------- */
const turn=(a,b,k)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return a+d*k};
function bossDo(e,p,dist){
  const si=round.si,mad=e.hp<e.max*.45,aim=Math.atan2(P.x-e.x,P.z-e.z),n=mad?2:0;
  const act={fan(){for(let k=0;k<(mad?4:3);k++)later(.35+k*.38,()=>{if(!boss)return;const a=Math.atan2(P.x-e.x,P.z-e.z);for(let i=-3-n;i<=3+n;i++)badShot(e.x,e.z,a+i*.17,10+k,9)});return 1.9},
  ring(){for(let k=0;k<(mad?4:3);k++)later(.4+k*.55,()=>{if(boss)for(let i=0;i<20+n*3;i++)badShot(e.x,e.z,i*TAU/(20+n*3)+k*.16,7.5,9,.32)});return 2.4},
  spiral(){for(let k=0;k<(mad?54:38);k++)later(.4+k*.055,()=>{if(boss)for(let j=0;j<(mad?3:2);j++)badShot(e.x,e.z,k*.27+j*TAU/(mad?3:2),8,8)});return mad?3.6:2.8},
  charge(){e.act={k:'charge',t:-.75,dx:Math.sin(aim),dz:Math.cos(aim),n:mad?3:2};return 2.4+(mad?1:0)},
  summon(){const ks=round.s.types;for(let i=0;i<3+si+(mad?1:0);i++)if(foes.length<16){const[x,z]=spot(1.2,4);spawn(who(ks),x,z)}return 1.6},
  slam(){for(let k=0;k<(mad?9:6);k++)later(k*.24,()=>{if(!boss)return;const x=clamp(P.x+rnd(4,-4)*(k%2),-HW+1,HW-1),z=clamp(P.z+rnd(4,-4)*(k%2),-HH+1,HH-1);warn(x,z,2.6,.95,0xff5f86,()=>{burst(x,.4,z,0xff5f86,12,8);sfx.boom();kick(.2);if(Math.hypot(P.x-x,P.z-z)<2.9)hurt(18*round.dmgK)})});return 2.3},
  snipe(){for(let k=0;k<(mad?5:3);k++)later(k*.55,()=>{if(!boss)return;e.a=Math.atan2(P.x-e.x,P.z-e.z);const a=e.a;beam(e,.5);later(.5,()=>{if(boss)for(let i=0;i<5;i++)badShot(e.x+Math.sin(a)*i*.9,e.z+Math.cos(a)*i*.9,a,27,14,.3)})});return 2.7+(mad?1:0)}};
  e.pose=p;e.poseT=e.poseL=p==='charge'?1:1.1;if(Math.random()<.4)chat(e,{fan:'Catch these!',ring:'All around you!',spiral:'Spin!',charge:'Here I come!',summon:'Team, help me!',slam:'Look down!',snipe:'I see you!'}[p],1);return act[p]()/(mad?1.2:1)}
function foeStep(e,dt){
  const dx=P.x-e.x,dz=P.z-e.z,d=Math.hypot(dx,dz)||1;let want=Math.atan2(dx,dz),sp=e.speed,dir=null;e.cd-=dt;e.flash-=dt;e.poseT-=dt;
  if(e===boss){
    const mad=e.hp<e.max*.45;sp=e.act||e.poseT>0?0:d>8?3.6:2.2;if(!e.act&&d<=8)dir=want+e.side*(d<5?2.2:1.5);if(!e.hello){e.hello=1;later(1.2,()=>e.hp>0&&chat(e,'You will not win!',1))}if(mad&&!e.angry){e.angry=1;chat(e,'Now I am angry!',1);ring(e.x,e.z,8,0xff5f86,.6);kick(.5)}if(mad)sp*=1.35;
    if(e.act){const c=e.act;c.t+=dt;if(c.t<0){e.g.position.x=e.x+Math.sin(time*60)*.08;c.dx=dx/d;c.dz=dz/d;if(c.t<-.2)e.a=want;else{want=e.a;c.dx=Math.sin(e.a);c.dz=Math.cos(e.a)}}else{want=e.a;e.x+=c.dx*25*dt;e.z+=c.dz*25*dt;if(push(e,e.r)||c.t>.75){kick(.4);sfx.boom();if(--c.n>0)c.t=-.6;else e.act=null}}}
    else if(e.cd<=0){const list=round.s.pat;e.cd=bossDo(e,list[e.pi++%list.length],d)+(mad?.7:1.15)}
  }else{
    if(e.born>0){e.born-=dt;e.a=want;return}
    e.dodge-=dt;e.roll-=dt;e.rest-=dt;if(e.wind>0)e.wind-=dt;
    /* step away from a shot that comes close */
    if((e.k==='runner'||e.k==='gunner'||e.k==='sniper'||e.k==='medic')&&run.r>0&&e.dodge<=0&&!(e.wind>0)&&!(e.lunge>0)&&!(e.lock>0)&&Math.random()<dt*14){
      for(const q of shots){const rx=e.x-q.x,rz=e.z-q.z,v=Math.hypot(q.vx,q.vz)||1,f=(rx*q.vx+rz*q.vz)/v,o=(rx*q.vz-rz*q.vx)/v;if(f>0&&f<6&&Math.abs(o)<1){const g=o>0?1:-1;e.vx+=q.vz/v*g*11;e.vz-=q.vx/v*g*11;e.roll=.34;e.rs=g;e.dodge=rnd(5,3)-Math.min(1.4,run.r*.08);if(Math.random()<.3)chat(e,SAY.dodge);break}}}
    const busy=foes.reduce((n,f)=>n+(f!==e&&(f.k==='runner'&&(f.wind>0||f.lunge>0))?1:0),0),room=2+(run.r>4)+(run.r>11);
    if(e.k==='runner'){ /* go around, wait for a gap, then strike */
      if(e.lunge>0){e.lunge-=dt;sp=0;want=e.a;e.x+=Math.sin(e.a)*18*dt;e.z+=Math.cos(e.a)*18*dt;if(bits.length<440)bits.push({x:e.x,y:.8,z:e.z,vx:0,vy:1,vz:0,t:.3,c:0xff7f98,s:.2});if(e.lunge<=0){e.rest=.6;e.slot=rnd(1.9,-1.9)}}
      else if(e.wind>0){sp=0;if(e.wind<.14)want=e.a;if(e.wind-dt<=0){e.wind=0;e.lunge=.36;e.cd=rnd(2.2,1.2);sfx.dash()}}
      else if(e.rest>0)sp*=.25;
      else if(d<5.6&&e.cd<=0&&busy<room&&sees(e)){e.wind=.46;sp=0;text(e.x,e.z,'!','#ffd36b',1);if(Math.random()<.35)chat(e,SAY.lunge)}
      else if(d<12){const q=want+Math.PI+e.slot,tx=P.x+Math.sin(q)*4.2-e.x,tz=P.z+Math.cos(q)*4.2-e.z;dir=Math.hypot(tx,tz)<.8?want+e.side*1.57:Math.atan2(tx,tz);if(Math.hypot(tx,tz)<.8)sp*=.55}}
    else if(e.k==='gunner'){ /* keep the right distance, move sideways, shoot where the player will be */
      const see=(e.seeT=(e.seeT||0)-dt)<=0?(e.seeT=.25,e.see=sees(e)):e.see;if((e.strafe-=dt)<=0){e.strafe=rnd(2.4,1.1);e.side*=-1}
      if(e.wind>0){sp=0;if(e.wind-dt<=0){e.wind=0;const n=run.r>9?4:3;for(let i=0;i<n;i++)later(i*.13,()=>{if(e.hp<=0||state!=='play')return;const t=Math.hypot(P.x-e.x,P.z-e.z)/11*.55,a=Math.atan2(P.x+P.vx*t-e.x,P.z+P.vz*t-e.z);e.a=a;e.kick=1;badShot(e.x+Math.sin(a)*1.1,e.z+Math.cos(a)*1.1,a+rnd(.07,-.07),11,7)})}}
      else if(see&&d<15&&e.cd<=0){e.wind=.38;e.cd=rnd(2.9,1.9);sp=0;if(Math.random()<.2)chat(e,SAY.shoot)}
      else if(see){dir=want+e.side*(d<6.5?2.5:d>11?.6:1.57);sp*=d<6.5?1.1:.8}}
    else if(e.k==='sniper'){ /* aim, one fast shot, then find a new place */
      if(e.lock>0){e.lock-=dt;sp=0;want=e.a;if(e.lock<=0){e.kick=1;e.rest=1.3;for(let i=0;i<3;i++)badShot(e.x+Math.sin(e.a)*(1+i*.8),e.z+Math.cos(e.a)*(1+i*.8),e.a,29,8,.24)}}
      else if(e.rest>0){dir=want+e.side*1.9;sp*=1.9}else if(e.cd<=0&&d<24&&sees(e)){e.cd=rnd(3.8,2.8);e.a=want;e.lock=.85;beam(e,.85);if(Math.random()<.35)chat(e,SAY.sniper)}
      else if(d<9)dir=want+Math.PI-e.side*.4;else if(d<15){dir=want+e.side*1.57;sp*=.6}}
    else if(e.k==='bomber'){
      if(e.fuse>0){e.fuse-=dt;sp=0;e.flash=Math.sin(time*50)>0?.02:0;if(e.fuse<=0){scene.remove(e.g);e.hp=0;if(round.mode==='ko')round.done=Math.min(round.need,round.done+1);burst(e.x,.8,e.z,0xffb14a,22,10);ring(e.x,e.z,3.8,0xffb14a);sfx.boom();kick(.3);for(const f of[...foes])if(f!==e&&f!==boss&&f.hp>0&&Math.hypot(f.x-e.x,f.z-e.z)<3.4+f.r)damage(f,30*round.hpK,true);if(d<3.4)hurt(24*round.dmgK);return}}
      else if(d<2.3){e.fuse=.5;warn(e.x,e.z,3.2,.5,0xff5f86,()=>{})}else if(d<11)dir=want+Math.sin(time*5+e.walk*.1+e.slot)*.75}
    else if(e.k==='tank'){ /* slow to turn: run behind it */
      if(e.wind>0){sp=0;want=e.a}
      else if(d<3.9&&e.cd<=0){e.cd=rnd(3.2,2.3);e.wind=.75;sp=0;const x=e.x+Math.sin(e.a)*2.1,z=e.z+Math.cos(e.a)*2.1;warnBy(e,x,z,2.6,.72,0xff5f86,()=>{e.kick=1;ring(x,z,3.4,0xa9c8ff);burst(x,.3,z,0xa9c8ff,10,8);sfx.boom();kick(.25);if(Math.hypot(P.x-x,P.z-z)<2.9)hurt(20*round.dmgK)})}
      else if(d<2.6)sp=0}
    else if(e.k==='splitter'){ /* jumps on the player */
      if(e.air>0){e.air-=dt;sp=0;e.x+=e.jx*dt;e.z+=e.jz*dt}
      else if(e.wind>0){sp=0;if(e.wind-dt<=0){e.wind=0;const T1=.72,a=Math.min(1,7.5/d),x=clamp(e.x+dx*a,-HW+1.2,HW-1.2),z=clamp(e.z+dz*a,-HH+1.2,HH-1.2);if(!free(x,z,.9)){e.cd=.6}else{e.air=T1;e.jx=(x-e.x)/T1;e.jz=(z-e.z)/T1;warnBy(e,x,z,2,T1,0xff5f86,()=>{e.kick=1;ring(x,z,2.8,e.col);burst(x,.3,z,e.col,8,6);kick(.15);tone(160,60,.18,.15,'sine');if(Math.hypot(P.x-x,P.z-z)<2.3)hurt(13*round.dmgK)})}}}
      else if(d<11&&e.cd<=0){e.cd=rnd(3,1.9);e.wind=.36;sp=0;if(Math.random()<.3)chat(e,SAY.hop)}}
    else if(e.k==='medic'){ /* stay with a hurt friend, far from the player */
      let f=null,b=9;for(const q of foes)if(q!==e&&q!==boss&&q.k!=='medic'&&q.hp<q.max*.98){const n=Math.hypot(q.x-e.x,q.z-e.z);if(n<b){b=n;f=q}}
      e.heal=null;if(f&&b<6.5){e.heal=f;f.hp=Math.min(f.max,f.hp+f.max*.2*dt);if(Math.random()<dt*24)seg(e.x,e.z,f.x,f.z,0x5dffb0,.07,.12);if(Math.random()<dt*.5)chat(e,SAY.medic);want=Math.atan2(f.x-e.x,f.z-e.z)}
      if(d<8)dir=Math.atan2(-dx,-dz)+e.side*.5;else if(f&&b>3)dir=Math.atan2(f.x-e.x,f.z-e.z);else{dir=want+e.side*1.57;sp*=.4}}
    if(e.hp<e.max*.35&&!e.cry&&e.k!=='mini'){e.cry=1;if(Math.random()<.3)chat(e,SAY.hurt)}
  }
  if(!(e.lock>0)&&!(e.wind>0&&e.k==='tank'))e.a=turn(e.a,want,Math.min(1,dt*(e===boss?4:e.k==='tank'?2.6:10)));
  if(sp){let go=dir===null?want:dir;if(!(e.air>0))go=way(e,go);e.go=turn(e.go===undefined?go:e.go,go,Math.min(1,dt*9));e.x+=Math.sin(e.go)*sp*dt;e.z+=Math.cos(e.go)*sp*dt}
  e.x+=e.vx*dt;e.z+=e.vz*dt;e.vx*=1-Math.min(1,5*dt);e.vz*=1-Math.min(1,5*dt);
  if(!(e.air>0)&&push(e,e.r)&&e.lunge>0){e.lunge=0;e.rest=.9}
  const bite=e===boss||e.k==='mini'||e.k==='tank'||e.lunge>0;
  if(d<e.r+.6&&e.hit&&!(e.air>0)){if(bite)hurt((e.lunge>0?13*round.dmgK:e.hit*(e===boss?round.dmgK:1)));if(e!==boss&&!(e.lunge>0)){e.vx-=dx/d*(bite?9:3);e.vz-=dz/d*(bite?9:3)}}
}
function step(dt){
  time+=dt;
  for(const t of[...timers]){t.t-=dt;if(t.t<=0){timers.splice(timers.indexOf(t),1);t.fn();if(state!=='play'&&state!=='down')return}}
  if(state==='down'){fxStep(dt);return}
  if(state!=='play')return;
  run.time+=dt;round.t+=dt;readInput();
  const ts=P.focus>0?(P.focus-=dt,.35):1,ed=dt*ts; /* Vega's super slows everyone else */
  /* player */
  P.cd-=dt;P.safe-=dt;P.fever-=dt;P.boost-=dt;if(P.charge<P.maxCharge)P.charge=Math.min(P.maxCharge,P.charge+dt/P.dashCd);
  if(P.wep&&(P.wep.t-=dt)<=0)P.wep=null;
  if(P.shield&&!P.guard&&(P.guardT+=dt)>12/P.shield){P.guard=true;tone(400,900,.2,.1,'sine')}
  if(P.rocket&&(P.rocketT-=dt)<=0&&foes.length){P.rocketT=3.4/P.rocket;rocket(rnd(TAU),power()*2.4)}
  for(const p of pads){if(Math.hypot(p.x-P.x,p.z-P.z)<1.5&&P.boost<.9){P.boost=1.5;ring(p.x,p.z,3,0x6df2ff,.35);tone(300,900,.18,.12,'sine')}}P.hp=Math.min(P.max,P.hp+P.regen*dt);
  if(P.dash>0){P.dash-=dt;for(const b of bad)if(Math.hypot(b.x-P.x,b.z-P.z)<1.5){b.t=0;burst(b.x,1,b.z,0x8fe6ff,2,4)}P.x+=P.dx*29*dt;P.z+=P.dz*29*dt;if(P.dashHit)for(const e of[...foes])if(Math.hypot(e.x-P.x,e.z-P.z)<e.r+1.1&&e.dashed!==P.dashN){e.dashed=P.dashN;damage(e,P.dashHit)}}
  else{P.dashN=time;const k=Math.min(1,dt*19),sp=P.speed*(P.boost>0?1.7:1)*(P.fever>0?1.15:1);P.vx+=(inp.x*sp-P.vx)*k;P.vz+=(inp.z*sp-P.vz)*k;P.x+=P.vx*dt;P.z+=P.vz*dt}
  push(P,.6);if(inp.aim!==null)P.a=turn(P.a,inp.aim,Math.min(1,dt*22));
  if(inp.shoot&&P.cd<=0)shootNow();
  /* drones */
  orbs.forEach((o,i)=>{const a=time*3.2+i*TAU/orbs.length;o.position.set(P.x+Math.cos(a)*2.7,1.1,P.z+Math.sin(a)*2.7);o.rotation.y=time*5;for(const e of[...foes])if(Math.hypot(e.x-o.position.x,e.z-o.position.z)<e.r+.5&&!(e.orbT>time)){e.orbT=time+.35;damage(e,P.dmg*1.3+4)}});
  /* rivals */
  for(const e of[...foes])if(e.hp>0)foeStep(e,e.ice>time&&e!==boss?ed*.5:ed);
  for(let i=0;i<foes.length;i++)for(let j=i+1;j<foes.length;j++){const a=foes[i],b=foes[j],dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz)||.01,m=a.r+b.r;if(d<m){const k=(m-d)/d/2,wa=a===boss?0:b===boss?2:1,wb=b===boss?0:a===boss?2:1;a.x-=dx*k*wa;a.z-=dz*k*wa;b.x+=dx*k*wb;b.z+=dz*k*wb}}
  /* shots */
  for(const s of shots){s.t-=dt;s.age=(s.age||0)+dt;const ox1=s.x,oz1=s.z;
    if(s.disc){if(s.age>.42){if(!s.turned){s.turned=true;s.seen=[]}const a=Math.atan2(P.x-s.x,P.z-s.z),v=Math.min(34,20+s.age*12);s.vx+=(Math.sin(a)*v-s.vx)*dt*7;s.vz+=(Math.cos(a)*v-s.vz)*dt*7;if(Math.hypot(P.x-s.x,P.z-s.z)<1.2){s.t=0;continue}}}
    else{const h=s.home||P.home;if(h&&s.age>.06){const e=near(s.x,s.z,s.home?16:7,s.seen);if(e){const v=Math.hypot(s.vx,s.vz),a=Math.atan2(s.vx,s.vz),q=turn(a,Math.atan2(e.x-s.x,e.z-s.z),1),m=clamp(q-a,-h*dt,h*dt);s.vx=Math.sin(a+m)*v;s.vz=Math.cos(a+m)*v}}}
    if(s.blast&&Math.random()<.6)bits.length<480&&bits.push({x:s.x,y:1,z:s.z,vx:0,vy:2,vz:0,t:.3,c:0xffc27a,s:.16});s.x+=s.vx*dt;s.z+=s.vz*dt;
    if(!s.disc&&!free(s.x,s.z,.05)){if(s.blast){boomAt(ox1,oz1,s.blast,s.d);s.t=0;continue}if(s.b-->0){if(!free(s.x,oz1,.05))s.vx*=-1;if(!free(ox1,s.z,.05))s.vz*=-1;s.x=ox1;s.z=oz1;s.seen=[]}else{s.t=0;burst(ox1,1,oz1,0xffe9a8,2,3)}continue}
    for(const b of barrels)if(Math.hypot(b.x-s.x,b.z-s.z)<.85+s.s){pop(b);if(!s.disc)s.t=0;break}if(s.t<=0)continue;
    for(const e of foes)if(e.hp>0&&!s.seen.includes(e)&&Math.hypot(e.x-s.x,e.z-s.z)<e.r+s.s+.1){s.seen.push(e);if(s.blast){boomAt(s.x,s.z,s.blast,s.d);s.t=0;break}if(e!==boss){e.vx+=s.vx*.09;e.vz+=s.vz*.09}const wall=e.k==='tank'&&!(e.wind>0)&&Math.cos(Math.atan2(-s.vx,-s.vz)-e.a)>.45;damage(e,wall?s.d*.22:s.d,wall);if(wall){burst(s.x,1.1,s.z,0xcfe0ff,3,6);if(!(e.blk>time)){e.blk=time+.5;text(e.x,e.z,'Blocked','#a9c8ff');tone(1400,900,.05,.05,'square')}}else burst(s.x,1.1,s.z,e.col,2,4);if(P.boom){burst(s.x,.9,s.z,0xffb14a,5,6);for(const q of[...foes])if(q!==e&&Math.hypot(q.x-s.x,q.z-s.z)<P.boom+q.r)damage(q,s.d*.5,true)}if(s.p--<=0){s.t=0;break}}}
  shots=shots.filter(s=>s.t>0);
  for(const b of bad){b.t-=ed;b.x+=b.vx*ed;b.z+=b.vz*ed;if(!free(b.x,b.z,.05))b.t=0;else if(Math.hypot(b.x-P.x,b.z-P.z)<b.s+.5&&P.dash<=0){b.t=0;hurt(b.d)}}
  bad=bad.filter(b=>b.t>0);foes=foes.filter(e=>e.hp>0);
  /* floor marks */
  for(const m of[...marks]){m.t+=ed;const k=Math.min(1,m.t/m.len);if(m.b)m.b.scale.setScalar(Math.max(.01,m.r*k));if(m.t>=m.len||m.e&&m.e.hp<=0){scene.remove(m.g);marks.splice(marks.indexOf(m),1);if(m.fn)m.fn();if(state!=='play')return}}
  /* things to pick up */
  for(const c of coins){c.vy-=22*dt;c.y+=c.vy*dt;if(c.y<.35){c.y=.35;c.vy=0;c.vx*=.9;c.vz*=.9}c.x=clamp(c.x+c.vx*dt,-HW+.5,HW-.5);c.z=clamp(c.z+c.vz*dt,-HH+.5,HH-.5);const dx=P.x-c.x,dz=P.z-c.z,d=Math.hypot(dx,dz);if(c.vy===0&&(d<P.magnet+1||round.over)){c.x+=dx/d*18*dt;c.z+=dz/d*18*dt}if(c.vy===0&&d<1){c.got=true;run.coins++;run.score+=10;sfx.coin()}}
  coins=coins.filter(c=>!c.got);
  for(const it of[...items]){it.g.rotation.y=time*2;it.g.position.y=Math.sin(time*3)*.12;if(it.t)it.t-=dt;const d=Math.hypot(P.x-it.x,P.z-it.z);if(d<1.5+(P.magnet-2.2)*.3||it.t<=0){scene.remove(it.g);items.splice(items.indexOf(it),1);if(it.t<=0)continue;sfx.up();burst(it.x,1,it.z,0xf2c14e,12);if(it.k==='wep'){P.wep={k:it.w,t:9,max:9};say(WEPS[it.w][0]+'!','');ring(P.x,P.z,5,WEPS[it.w][1],.5)}else if(it.k==='heart'){P.hp=Math.min(P.max,P.hp+25);text(P.x,P.z,'+25','#7dffb5',1)}else{round.done++;run.score+=150;if(round.done+items.filter(q=>q.k==='piece').length<round.need)piece()}}}
  if(round.combo&&(round.comboT-=dt)<=0)round.combo=0;
  if(!round.over){if((round.wepT-=dt)<=0){round.wepT=rnd(17,12);if(!items.some(i=>i.k==='wep')){const[x,z]=spot(1.4,5);drop(x,z)}}
    if(round.mode!=='boss'&&(round.elite-=dt)<=0){round.elite=99;const[x,z]=spot(2,7);spawn(pick(round.s.types.filter(k=>k!=='bomber'&&k!=='splitter')),x,z,false,true)}}
  goal(dt);fxStep(dt)}
function goal(dt){
  const R=round;if(R.over)return;
  if(R.mode==='survive')R.done=Math.min(R.need,R.done+dt);
  if(R.mode==='zone'){const inside=Math.hypot(P.x-zone.x,P.z-zone.z)<3.6;zone.fill.material.opacity=inside?.55:.22;if(inside){R.done+=dt;zone.t+=dt;if(zone.t>5&&R.done<R.need){placeZone();text(P.x,P.z,'New circle!','#ffd36b',1)}}}
  if(R.mode!=='boss'&&(R.spawn-=dt)<=0){const busy=foes.length+marks.filter(m=>m.fn&&!m.e).length;R.spawn=rnd(.8,.3);
    if(busy<R.cap&&(R.mode!=='ko'||R.left>0)){const n=Math.min(R.mode==='ko'?R.left:9,2+(Math.random()<.5)+(run.r>5&&Math.random()<.5));for(let i=0;i<n;i++){const[x,z]=spot(1.2,6.5);spawn(who(R.s.types),x,z);if(R.mode==='ko')R.left--}}}
  if(R.done>=R.need-.001)clear()}
function clear(){
  round.over=true;P.safe=9;bad=[];for(const m of marks)scene.remove(m.g);marks=[];if(zone){scene.remove(zone.g);zone=null}
  for(const it of items)scene.remove(it.g);items=[];for(const e of[...foes])if(e.hp>0){e.hp=0;fall(e);burst(e.x,1,e.z,e.col,8)}foes=[];
  P.fever=0;run.score+=500+run.r*50;sfx.win();const was=round.mode;if(was==='boss')P.hp=Math.min(P.max,P.hp+P.max*.35);
  say(was==='boss'?'You beat them!':'Round won!',was==='boss'?'35% health back':'');
  for(let i=0;i<40;i++)bits.push({x:rnd(HW,-HW),y:rnd(14,8),z:rnd(8,-HH),vx:rnd(2,-2),vy:0,vz:rnd(2,-2),t:rnd(2.4,1.4),c:pick([0xf2c14e,0xffffff,0x35b878]),s:.28});
  later(1.9,()=>{run.r++;save.far=Math.max(save.far,run.r);if(run.r===20&&!run.endless)finish(true);else upgrade()})}
function fxStep(dt){for(const f of falls){f.t-=dt;f.vy-=26*dt;f.x+=f.vx*dt;f.z+=f.vz*dt;f.y+=f.vy*dt;if(f.y<.1){f.y=.1;f.vy*=-.35;f.vx*=.6;f.vz*=.6;f.r*=.5}if(f.t<=0)scene.remove(f.g)}falls=falls.filter(f=>f.t>0);for(const c of chats)c.t-=dt;chats=chats.filter(c=>c.t>0&&c.e.hp>0);for(const q of segs)q.t-=dt;segs=segs.filter(q=>q.t>0);for(const q of rings)q.t-=dt;rings=rings.filter(q=>q.t>0);for(const b of bits){b.t-=dt;b.vy-=20*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;if(b.y<.1){b.y=.1;b.vy*=-.4;b.vx*=.8;b.vz*=.8}}bits=bits.filter(b=>b.t>0);for(const t of texts){t.t-=dt;t.y+=dt*2.4}texts=texts.filter(t=>t.t>0);hurtT=Math.max(0,hurtT-dt);shake=Math.max(0,shake-dt*2)}

/* ---------- draw ---------- */
function pill(x,y,w,h){const r=Math.min(h/2,w/2);ox.beginPath();ox.moveTo(x+r,y);ox.arcTo(x+w,y,x+w,y+h,r);ox.arcTo(x+w,y+h,x,y+h,r);ox.arcTo(x,y+h,x,y,r);ox.arcTo(x,y,x+w,y,r);ox.fill()}
let zoom=1;const lightsB=[],cp=new T.Vector3(0,20,18),ct=new T.Vector3();
function put(m,list,fn){const n=Math.min(list.length,m.instanceMatrix.count);for(let i=0;i<n;i++){dummy.rotation.set(0,0,0);fn(list[i],i);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix)}m.count=n;m.instanceMatrix.needsUpdate=true}
function draw(dt){
  const g=P.g;
  if(g){const mv=Math.hypot(P.vx,P.vz);P.walk+=mv*dt*1.85;P.kick=Math.max(0,(P.kick||0)-dt*9);const ca=Math.cos(P.a),sa=Math.sin(P.a),lx=mv>.2?(P.vx*ca-P.vz*sa)/mv:0,lz=mv>.2?(P.vx*sa+P.vz*ca)/mv:1,am=Math.min(1.1,mv/7.5);P.lx=(P.lx||0)+(lx-(P.lx||0))*Math.min(1,dt*12);P.lz=(P.lz??1)+(lz-(P.lz??1))*Math.min(1,dt*12);P.am=(P.am||0)+(am-(P.am||0))*Math.min(1,dt*14);
    g.rotation.x=0;g.position.set(P.x,0,P.z);g.rotation.y=P.a;const ds=P.dash>0?1:0;P.ds=(P.ds||0)+(ds-(P.ds||0))*Math.min(1,dt*20);g.pose({walk:P.walk,am:P.am,f:P.lz,s:P.lx,lean:.13*P.am*P.lz+P.ds*.45,kick:P.kick,lunge:P.ds*.8,t:time});if(state!=='down')g.visible=!(P.safe>0&&P.safe<1&&state==='play'&&!round.over&&Math.sin(time*40)>0)}
  for(const f of falls){f.g.position.set(f.x,f.y,f.z);f.g.rotation.x=-(f.l-f.t)*Math.abs(f.r)*.6;f.g.rotation.z=(f.l-f.t)*f.r*.4;const k=Math.max(.01,Math.min(1,f.t*4))*f.s;f.g.scale.set(k,k,k)}
  for(const e of foes){const g=e.g,B=e===boss;if(!(e.act&&e.act.t<0))g.position.x=e.x;g.position.z=e.z;
    const mx=e.x-(e.px??e.x),mz=e.z-(e.pz??e.z),v=Math.min(1.3,Math.hypot(mx,mz)/Math.max(dt,.001)/(B?3.4:5)),fw=Math.cos(Math.atan2(mx,mz)-e.a);e.px=e.x;e.pz=e.z;e.mv=(e.mv||0)+(v-(e.mv||0))*Math.min(1,dt*12);e.fw=(e.fw||0)+((v>.05?fw:0)-(e.fw||0))*Math.min(1,dt*8);
    e.walk+=e.mv*dt*(B?7:e.k==='tank'?11:15);e.kick=Math.max(0,(e.kick||0)-dt*5);const sw=Math.sin(e.walk),am=Math.min(1,e.mv),wd=e.wind>0?1:0;e.w2=(e.w2||0)+(wd-(e.w2||0))*Math.min(1,dt*16);
    let y=0,sq=1,rz=0;
    if(e.born>0){const q=e.born/.3;y=q*q*7}else if(e.landed===undefined&&!B){e.landed=time}if(e.landed&&time-e.landed<.22)sq=1-Math.sin((time-e.landed)/.22*Math.PI)*.28;
    if(e.air>0){const q=1-e.air/.72;y=Math.sin(q*Math.PI)*3.4;sq=1.12}else if(e.k==='mini')y=.15+Math.sin(time*5+(e.slot||0))*.12;
    if(e.roll>0)rz=(1-e.roll/.34)*TAU*-(e.rs||1);
    g.position.y=y;g.rotation.set(0,e.a,0,'YXZ');if(rz){g.rotation.z=rz;g.position.y=y+Math.sin((1-e.roll/.34)*Math.PI)*.7}
    if(g.pose){const mvd=Math.atan2(mx,mz)-e.a;e.sd=(e.sd||0)+((v>.05?Math.sin(mvd):0)-(e.sd||0))*Math.min(1,dt*8);const p=B&&e.poseT>0?Math.sin(Math.min(1,(1-e.poseT/e.poseL)*1.6)*Math.PI):0;e.hl=(e.hl||0)+((e.heal?1:0)-(e.hl||0))*Math.min(1,dt*8);
      g.pose({walk:e.walk,am:Math.min(1.15,e.mv),f:e.fw,s:e.sd,lean:am*.16*e.fw+(e.act&&e.act.t>0?.5:0)+(e.k==='runner'?.16*am:0),kick:e.kick,wind:Math.max(e.w2,e.act&&e.act.t<0?.9:0),lunge:e.lunge>0||e.act&&e.act.t>0?1:0,air:e.air>0?Math.sin((1-e.air/.72)*Math.PI):e.born>0?.8:0,cast:p,up:/slam|summon|ring/.test(e.pose||'')?1:0,heal:e.hl,t:time+(e.slot||0)*3})}
    if(!B){const z=e.k==='mini'?.66:e.elite?1.55:e.k==='mini'?.66:1;g.scale.set(z*(2-sq),z*sq,z*(2-sq))}
    if(e===boss){const k=1+Math.max(0,e.flash)*.9;e.g.scale.set(k,k,k)}const w=e.flash>0&&e!==boss;if(w!==!!e.w){e.w=w;e.g.traverse(m=>{if(!m.isMesh)return;if(w){m.m0=m.material;m.material=m.isSkinnedMesh?X.whiteSkin:X.white}else m.material=m.m0})}}
  put(mShot,shots,(s,i)=>{dummy.position.set(s.x,1.75,s.z);if(s.disc){dummy.rotation.y=time*20;dummy.scale.set(s.s*1.5,.09,s.s*1.5)}else{dummy.rotation.y=Math.atan2(s.vx,s.vz);dummy.scale.set(s.s*.75,s.s*.75,s.s*2.9)}mShot.setColorAt(i,col.copy(lin(s.c||(P.fever>0?0xffa02e:0xfff0b8))))});mShot.instanceColor.needsUpdate=true;
  put(mSeg,segs,(q,i)=>{const dx=q.x2-q.x1,dz=q.z2-q.z1,k=q.w*Math.min(1,q.t/q.len*1.4);dummy.position.set((q.x1+q.x2)/2,1.75,(q.z1+q.z2)/2);dummy.rotation.y=Math.atan2(dx,dz);dummy.scale.set(k,k,Math.hypot(dx,dz)+.05);mSeg.setColorAt(i,col.copy(lin(q.c)))});mSeg.instanceColor.needsUpdate=true;
  const hoops=rings.map(q=>[q.x,q.z,q.r*(1-(q.t/q.len)**2.2)+.05,q.c,q.t/q.len]);if(state==='play'&&P.g.visible)hoops.push([P.x,P.z,1.05,CLASSES[run.cls].color,1.5]);if(P.guard&&state==='play')hoops.push([P.x,P.z,1.25+Math.sin(time*5)*.05,0x8fe6ff,1]);if(P.fever>0)hoops.push([P.x,P.z,1.5+Math.sin(time*14)*.15,0xffa02e,1]);for(const e of foes)if(e.elite)hoops.push([e.x,e.z,e.r*1.5,0xffd36b,1]);
  put(mRing,hoops,(q,i)=>{dummy.position.set(q[0],.09,q[1]);dummy.scale.set(q[2],1,q[2]);mRing.setColorAt(i,col.copy(lin(q[3])).multiplyScalar(q[4]*.6))});mRing.instanceColor.needsUpdate=true;
  for(const b of barrels)lightsB.push([b.x,b.z,2+Math.sin(time*4+b.x)*.25,0xa8351a]);for(const q of pads){lightsB.push([q.x,q.z,2.4,0x1f7f94]);q.g.children.forEach(m=>m.rotation.y=time*1.2)}
  /* light on the floor */
  const lights=lightsB.splice(0);for(const q of shots)lights.push([q.x,q.z,1.1,q.c||0xffc860]);for(const q of segs)if(q.w>.09)lights.push([(q.x1+q.x2)/2,(q.z1+q.z2)/2,1.4,q.c]);for(const q of bad)lights.push([q.x,q.z,1.15,0xff2f63]);for(const q of coins)lights.push([q.x,q.z,.7,0x7a5510]);for(const q of items)lights.push([q.x,q.z,2.2,q.k==='heart'?0x1f9c5c:q.k==='wep'?WEPS[q.w][1]:0xb07a1c]);for(const o of orbs)lights.push([o.position.x,o.position.z,1.3,0x8a7a50]);if(g&&g.visible)lights.push([P.x,P.z,2.3,0x4a4a40]);for(const e of foes)lights.push([e.x,e.z,e.r*2.6,e.ice>time?0x4fb8ff:e.lightC||(e.lightC=new T.Color(e.col).multiplyScalar(.45).getHex())]);
  put(mHalo,lights,(q,i)=>{dummy.position.set(q[0],.03,q[1]);dummy.scale.set(q[2],1,q[2]);mHalo.setColorAt(i,col.copy(lin(q[3])))});mHalo.instanceColor.needsUpdate=true;
  put(mBad,bad,s=>{dummy.position.set(s.x,1.5,s.z);dummy.scale.setScalar(s.s)});
  put(mCoin,coins,c=>{dummy.position.set(c.x,c.y,c.z);dummy.rotation.set(Math.PI/2,0,time*3+c.x);dummy.scale.set(.32,.1,.32)});
  put(mBit,bits,(b,i)=>{dummy.position.set(b.x,b.y,b.z);dummy.rotation.set(b.t*9,b.t*7,0);dummy.scale.setScalar(b.s*Math.min(1,b.t*3));mBit.setColorAt(i,col.copy(lin(b.c)))});mBit.instanceColor.needsUpdate=true;
  if(!calm)stand.forEach((s,i)=>s.position.y=Math.max(0,Math.sin(time*(round&&round.over?11:5)+i*1.6))*(round&&round.over?.5:.16));
  const tall=W<H;gl.toneMappingExposure=.92;if(state!=='menu'&&cam.view)cam.clearViewOffset();
  if(state==='menu'){const t=calm?.5:Math.sin(time*.25)*.5+.3;const off=tall?0:-3.3;const D=tall?11.6:8.6;cp.set(P.x+Math.sin(t)*D,tall?3.9:4.3,P.z+Math.cos(t)*D);ct.set(P.x+off*Math.cos(t),tall?1.45:1.75,P.z-off*Math.sin(t));cam.position.copy(cp);g.rotation.y=.25;g.pose({t:performance.now()/1000});gl.toneMappingExposure=.72;
    /* on a phone the player stands in the open space above the menu */
    if(tall)cam.setViewOffset(W,H,0,H/2-panel.offsetTop*.53,W,H);else if(cam.view)cam.clearViewOffset()}
  else if(state==='won'){const t=calm?.3:time*.3;cam.position.set(Math.sin(t)*13,6.5,Math.cos(t)*13);ct.set(0,3.2,0)}
  else{const bz=boss&&state==='play'?1.14:1,d=(zoom+=((tall?1.3:1)*bz*(P.boost>0?1.06:1)-zoom)*Math.min(1,dt*3)),k=Math.min(1,dt*7),la=boss?0:tall?1.2:2.2;ct.x+=(P.x*.94+Math.sin(P.a)*la-ct.x)*k;ct.y=0;ct.z+=(P.z*.92-1.2+Math.cos(P.a)*la*.6-ct.z)*k;cam.position.set(ct.x+(shake?rnd(shake,-shake)*.5:0),12.6*d,ct.z+11.4*d+(shake?rnd(shake,-shake)*.5:0))}
  cam.lookAt(ct);if(cup)cup.rotation.y=time*.5;
  gl.render(scene,cam);
  ox.clearRect(0,0,W,H);if(state!=='play'&&state!=='down')return;
  ox.textAlign='center';for(const t of texts){v3.set(t.x,t.y,t.z).project(cam);ox.globalAlpha=Math.min(1,t.t*3);ox.font=`800 ${t.big===2?38:t.big?26:18}px Archivo,Arial`;ox.lineWidth=4;ox.strokeStyle='#15130e';ox.fillStyle=t.c;const px=(v3.x+1)*W/2,py=(1-v3.y)*H/2;ox.strokeText(t.s,px,py);ox.fillText(t.s,px,py)}ox.globalAlpha=1;
  for(const it of items)if(it.k==='wep'){v3.set(it.x,2.6,it.z).project(cam);ox.font='800 18px Archivo,Arial';ox.lineWidth=4;ox.strokeStyle='#07130e';ox.fillStyle='#fff';const px=(v3.x+1)*W/2,py=(1-v3.y)*H/2;ox.strokeText(WEPS[it.w][0],px,py);ox.fillText(WEPS[it.w][0],px,py)}
  /* health of hurt rivals, and what they say */
  for(const e of foes)if(e!==boss&&e.max&&!(e.born>0)&&(e.elite||e.hp<e.max*.97)&&e.k!=='mini'){v3.set(e.x,(e.elite?4.9:3.5)+(e.air>0?2:0),e.z).project(cam);const w=e.elite?64:36,x=(v3.x+1)*W/2-w/2,yy=(1-v3.y)*H/2,h=e.elite?7:5;ox.fillStyle='#07130ecc';pill(x-1.5,yy-1.5,w+3,h+3);ox.fillStyle=e.elite?'#ffd36b':'#ff5f86';pill(x,yy,Math.max(h,w*clamp(e.hp/e.max,0,1)),h)}
  for(const c of chats){const e=c.e;v3.set(e.x,e===boss?6.3:e.elite?5.3:3.8,e.z).project(cam);const x=(v3.x+1)*W/2,yy=(1-v3.y)*H/2;if(x<40||x>W-40||yy<70||yy>H)continue;ox.font=`800 ${e===boss?20:15}px Archivo,Arial`;const w=ox.measureText(c.s).width+20,h=e===boss?34:27,k=calm?1:Math.min(1,(1.5-c.t)*9);ox.globalAlpha=Math.min(1,c.t*4);ox.save();ox.translate(x,yy);ox.scale(k,k);ox.fillStyle='#fff';pill(-w/2,-h,w,h);ox.beginPath();ox.moveTo(-6,-1);ox.lineTo(6,-1);ox.lineTo(0,8);ox.fill();ox.fillStyle='#15130e';ox.fillText(c.s,0,-h/2+(e===boss?7:5));ox.restore();ox.globalAlpha=1}
  /* arrows to things off the screen */
  const far=[...items.filter(i=>i.k!=='heart'),...(zone?[zone]:[]),...(boss?[boss]:[]),...foes.slice(0,8)];
  for(const o of far){v3.set(o.x,1,o.z).project(cam);if(Math.abs(v3.x)<.94&&Math.abs(v3.y)<.9)continue;const a=Math.atan2(-v3.y*H,v3.x*W),x=W/2+clamp(v3.x,-.9,.9)*W/2,y=H/2-clamp(v3.y,-.84,.7)*H/2;ox.save();ox.translate(x,y);ox.rotate(a);const good=!o.k||o.k==='piece'||o.k==='wep';if(!good&&o!==boss)ox.scale(.6,.6);ox.fillStyle=good?'#f2c14e':'#ff5f86';ox.beginPath();ox.moveTo(16,0);ox.lineTo(-10,-12);ox.lineTo(-10,12);ox.fill();ox.restore()}
  if(inp.touch)for(const[s,x,y]of[[lStick,90,H-100],[rStick,W-190,H-100]]){if(!s&&x>W/2)continue;const bx=s?s.x0:x,by=s?s.y0:y;ox.fillStyle='#ffffff26';ox.beginPath();ox.arc(bx,by,52,0,TAU);ox.fill();ox.fillStyle='#ffffff90';ox.beginPath();ox.arc(bx+(s?s.x*52:0),by+(s?s.y*52:0),24,0,TAU);ox.fill()}
  else if(inp.mouse){ox.strokeStyle='#fff';ox.lineWidth=2;ox.beginPath();ox.arc(inp.mx,inp.my,11,0,TAU);ox.moveTo(inp.mx-17,inp.my);ox.lineTo(inp.mx-6,inp.my);ox.moveTo(inp.mx+6,inp.my);ox.lineTo(inp.mx+17,inp.my);ox.stroke()}
  hudNow()}
const last={},set=(k,el,v)=>{if(last[k]!==v){last[k]=v;el.textContent=v}},E={};
for(const k of['hpn','coins','goal','score','combo'])E[k]=$('.'+k);
const gunEl=$('.gun'),barHp=$('.hp'),barGo=$('.prog'),iDash=$('.dash i'),iSup=$('.sup i'),hurtEl=$('.hurt');
function hudNow(){const R=round;
  set('hpn',E.hpn,Math.ceil(P.hp)+' health');barHp.firstChild.style.transform=`scaleX(${clamp(P.hp/P.max,0,1)})`;barHp.classList.toggle('low',P.hp<P.max*.3);
  set('coins',E.coins,run.coins+' coins');set('score',E.score,run.score.toLocaleString('en-US'));set('combo',E.combo,round.combo>=6?'×'+Math.min(5,1+Math.floor(round.combo/6))+' points':'');
  let g,k;if(R.mode==='boss'){g=R.s.boss;k=boss?boss.hp/boss.max:0}else{k=R.done/R.need;g=R.mode==='survive'?`Stay in the game: ${Math.ceil(R.need-R.done)} s`:R.mode==='zone'?`Hold the circle: ${Math.min(100,Math.floor(k*100))}%`:`${GOALS[R.mode][1]}: ${R.done} of ${R.need}`}
  set('goal',E.goal,g);barGo.classList.toggle('boss',R.mode==='boss');barGo.firstChild.style.transform=`scaleX(${clamp(k,0,1)})`;
  iDash.style.transform=`scaleY(${P.charge/P.maxCharge})`;const gw=P.wep||(P.fever>0?{k:'',t:P.fever,max:6}:null);gunEl.hidden=!gw;if(gw){set('gun',gunEl.children[0],gw.k?WEPS[gw.k][0]:'On fire!');gunEl.children[1].firstChild.style.transform=`scaleX(${clamp(gw.t/gw.max,0,1)})`}iSup.style.transform=`scaleY(${P.sup/100})`;hurtEl.style.opacity=hurtT}
const sayEl=$('.say');function say(a,b){sayEl.children[0].textContent=a;sayEl.children[1].textContent=b;sayEl.classList.remove('go');void sayEl.offsetWidth;sayEl.classList.add('go')}

/* ---------- menus ---------- */
function show(cls,html,on){panel.removeAttribute('style');panel.className='panel '+cls;panel.innerHTML=html;panel.hidden=false;panel.scrollTop=0;hurtEl.style.opacity=0;for(const[s,f]of Object.entries(on))panel.querySelectorAll(s).forEach(b=>b.addEventListener('click',()=>f(b)));lStick=rStick=null;inp.fire=false;(panel.querySelector('[data-f]')||panel.querySelector('button'))?.focus({preventScroll:true})}
/* a small round picture of each player, drawn once with the real models */
let faces=null;
function shots4(){
  if(faces)return faces;faces={};const s=new T.Scene(),c=new T.PerspectiveCamera(24,1,.1,30),l=new T.DirectionalLight(0xfff1da,1.3);l.position.set(2,4,5);s.add(l);s.environment=scene.environment;c.position.set(.7,2.95,3.1);c.lookAt(0,2.62,0);
  const R=gl.getPixelRatio(),e=gl.toneMappingExposure;gl.setPixelRatio(1);gl.setSize(192,192,false);gl.toneMappingExposure=.95;
  for(const k in CLASSES){s.background=lin(CLASSES[k].color).multiplyScalar(k==='vega'?.2:.28);const g=hero(CLASSES[k]);s.add(g);gl.render(s,c);faces[k]=gl.domElement.toDataURL('image/jpeg',.9);s.remove(g)}
  gl.toneMappingExposure=e;gl.setPixelRatio(R);size();return faces}
let peek=null;
function menu(tab){
  state='menu';hud.hidden=true;run=null;round=null;wipe();build(0);const F=shots4();if(peek&&(CLASSES[peek].cost&&!save.own[peek])===false)peek=null;const who1=peek||save.cls;makeP(who1);P.z=6;P.x=0;P.g.visible=true;
  const has=k=>!CLASSES[k].cost||save.own[k],r=save.run;
  const body=tab?`<p>You have <b>${save.coins}</b> coins. These help you in every game.</p><div class="shop">${SHOP.map(([k,n,i])=>{const l=save.perm[k]||0,c=60*(l+1);return`<div><span><b>${n}</b> (${l} of 5)<small>${i} each time</small></span><button type="button" data-k="${k}" data-c="${c}" ${l>=5||save.coins<c?'disabled':''}>${l>=5?'Full':c+' coins'}</button></div>`}).join('')}</div><div class="row"><button class="back" type="button">Back</button><button class="x alt" type="button">Exit</button></div>`
  :`<div class="cls" role="group" aria-label="Choose a player">${Object.entries(CLASSES).map(([k,c])=>`<button type="button" data-k="${k}" aria-pressed="${k===who1}"><img src="${F[k]}" alt="" width="96" height="96">${c.name}</button>`).join('')}</div>
  <p class="about"><b>${CLASSES[who1].name}.</b> ${CLASSES[who1].info}</p>
  <div class="row main">${peek?`<button class="buy" type="button" data-f ${save.coins<CLASSES[peek].cost?'disabled':''}>Open for ${CLASSES[peek].cost} coins</button><span>You have ${save.coins} coins.</span>`:r?`<button class="cont" type="button" data-f>Continue: ${STAGES[(r.r/4|0)%5].name}</button><button class="new alt" type="button">New game</button>`:'<button class="new" type="button" data-f>Start</button>'}</div>
  <div class="row"><button class="shopb alt" type="button">Shop</button><button class="mute alt" type="button">${save.mute?'Sound is off':'Sound is on'}</button><button class="x alt" type="button">Exit</button></div>
  ${save.best?`<p>Best score: <b>${save.best.toLocaleString('en-US')}</b>${save.wins?`. Cups won: <b>${save.wins}</b>`:''}</p>`:''}
  <p>${matchMedia('(pointer:coarse)').matches?'Left thumb: run. Right thumb: aim. With no aim, you shoot the nearest rival.':'<kbd>W A S D</kbd> run, <kbd>Mouse</kbd> aim and shoot, <kbd>Space</kbd> dash, <kbd>E</kbd> super, <kbd>P</kbd> pause'}</p>`;
  show('menu',`<h2>${tab?'Shop':'Road to the Cup'}</h2>${body}`,{
    '.cls button'(b){const k=b.dataset.k;if(has(k)){save.cls=k;peek=null;store()}else peek=k;sfx.coin();menu();panel.querySelector(`[data-k=${k}]`).focus({preventScroll:true})},
    '.buy'(){if(!peek||save.coins<CLASSES[peek].cost)return;save.coins-=CLASSES[peek].cost;save.own[peek]=1;save.cls=peek;peek=null;sfx.up();store();menu()},
    '.new'(){start(false)},'.cont'(){start(true)},'.shopb'(){menu(1)},'.back'(){menu()},'.x':close,
    '.mute'(b){save.mute=!save.mute;if(master)master.gain.value=save.mute?0:.5;store();b.textContent=save.mute?'Sound is off':'Sound is on'},
    '.shop button'(b){const k=b.dataset.k;save.coins-=+b.dataset.c;save.perm[k]=(save.perm[k]||0)+1;store();audio();sfx.up();menu(1)}})}
const road=()=>`<div class="road" role="img" aria-label="${run.r} of 20 rounds done" style="max-width:940px">${Array.from({length:20},(_,i)=>`<i class="${i<run.r?'on':''}"></i>`).join('')}</div>`;
function upgrade(){
  state='upgrade';hud.hidden=true;const pool=UPS.map((u,i)=>i).filter(i=>(run.ups[i]||0)<UPS[i][2]),three=[];while(three.length<3&&pool.length)three.push(pool.splice(Math.random()*pool.length|0,1)[0]);
  if(!three.length){begin();return}
  const nx=STAGES[(run.r/4|0)%5];
  show('shade',`<h2>${run.r%4===0?'Next: '+nx.name:'Choose one'}</h2>${road()}<div class="up">${three.map(i=>`<button type="button" data-i="${i}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[i]}"/></svg><span>${UPS[i][0]}<small>${UPS[i][1]}${UPS[i][2]>1?` You have ${run.ups[i]||0} of ${UPS[i][2]}.`:''}</small></span></button>`).join('')}</div>`,{'.up button'(b){if(state!=='upgrade')return;const i=+b.dataset.i;UPS[i][3](P);run.ups[i]=(run.ups[i]||0)+1;sfx.up();begin()}})}
function pause(){state='pause';for(const k in keys)keys[k]=false;show('shade',`<h2>Pause</h2>${road()}<div class="row"><button class="go" type="button" data-f>Keep playing</button><button class="mute alt" type="button">${save.mute?'Sound is off':'Sound is on'}</button><button class="quit alt" type="button">Menu</button></div><p>If you go to the menu, you can continue from the start of this round.</p>`,{'.go':resume,'.quit'(){menu()},'.mute'(b){save.mute=!save.mute;if(master)master.gain.value=save.mute?0:.5;store();b.textContent=save.mute?'Sound is off':'Sound is on'}})}
function resume(){state='play';panel.hidden=true}
function finish(won){
  const got=Math.round(run.coins*(1+(save.perm.luck||0)*.15));save.coins+=got;const best=run.score>save.best;save.best=Math.max(save.best,run.score);save.run=won?null:{...run,hp:0,coins:0,sup:50,score:Math.round(run.score*.7),lifeUsed:0};if(won)save.wins++;store();
  hud.hidden=true;state=won?'won':'lost';
  if(won){for(const o of orbs)scene.remove(o);orbs=[];cup=cupShape();scene.add(cup);P.x=2.6;P.z=2.2;P.a=.3;P.vx=P.vz=0;P.g.visible=true;blocks=[]}
  const m=Math.floor(run.time/60),s=Math.floor(run.time%60),k=run;
  show('shade',`<h2>${won?'You won the cup!':'Out in the '+STAGES[(run.r/4|0)%5].name.toLowerCase()}</h2>${best?'<p>This is your new best score!</p>':''}${road()}<div class="stats"><div><b>${run.score.toLocaleString('en-US')}</b>score</div><div><b>${run.ko}</b>knock-outs</div><div><b>${m}:${String(s).padStart(2,'0')}</b>time</div><div><b>+${got}</b>coins</div></div><div class="row">${won?'<button class="more" type="button" data-f>Play on, no end</button>':'<button class="retry" type="button" data-f>Try this round again</button><button class="again alt" type="button">Start from zero</button>'}<button class="menu2 alt" type="button">Menu and shop</button></div>`,{'.retry'(){start(true)},'.again'(){start(false)},'.menu2'(){menu()},'.more'(){run={...k,endless:true,coins:0};scene.remove(cup);cup=null;upgrade()}});
  if(won){panel.style.background='linear-gradient(#15130eb0,#15130e00 30%,#15130e00 55%,#15130ecc)';panel.style.justifyContent='flex-start';panel.querySelector('.road').style.marginTop='auto';for(let i=0;i<8;i++)setTimeout(sfx.up,i*300)}else{sfx.lose()}
}
/* ---------- loop ---------- */
let raf=0,prev=0,slowN=0;
function loop(t){
  raf=requestAnimationFrame(loop);const real=Math.min(.05,(t-prev)/1000||.016);prev=t;let dt=real;
  if(state==='play'&&real>.03){if(++slowN>50&&quality>.8){slowN=0;quality=Math.max(.8,quality*.75);if(quality<1.1&&sun.castShadow){sun.castShadow=false}size()}}else slowN=Math.max(0,slowN-.5);
  if(stop>0){stop-=real;dt*=.06}else if(slow>0){slow-=real;dt*=.3}
  music();
  if(state==='play'||state==='down')step(dt);else if(state!=='pause'&&state!=='upgrade'){time+=dt;if(state==='won'){if(Math.random()<.5)bits.push({x:rnd(9,-9),y:12,z:rnd(9,-9),vx:rnd(1,-1),vy:0,vz:rnd(1,-1),t:2.2,c:pick([0xf2c14e,0xffffff,0x35b878]),s:.25});fxStep(dt)}}
  draw(dt)}
let back=null;
function open(){back=document.activeElement;root.hidden=false;document.documentElement.style.overflow='hidden';size();menu();prev=performance.now();cancelAnimationFrame(raf);raf=requestAnimationFrame(loop);
  try{root.requestFullscreen?.().catch(()=>{})}catch(e){}}
function close(){cancelAnimationFrame(raf);state='off';if(ac)ac.suspend();if(document.fullscreenElement)document.exitFullscreen().catch(()=>{});root.hidden=true;document.documentElement.style.overflow='';dispatchEvent(new Event('ewcgame-close'));back?.focus?.({preventScroll:true})}
const sizeWatch=new ResizeObserver(()=>{if(!root.hidden)size()});sizeWatch.observe(root);
return{open,close,frame(){draw(1/60)},get info(){return{state,round,run,P,foes,boss,shots:bad,items,zone,pads,barrels,save,time}},step,start,upgrade}
})();
