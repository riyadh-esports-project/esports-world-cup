/* Dino Run: a dinosaur runs to the cup. All pictures are drawn here with small squares. */
{
const $=id=>document.getElementById(id),cv=$('dino'),box=$('dinobox'),g=cv.getContext('2d'),say=$('dn-say'),sub=$('dn-sub'),over=$('dn-over');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- pictures ---------- */
const C={g:'#2fae6b',d:'#1b7d4a',l:'#d6f0a8',k:'#0b1510',w:'#ffffff',y:'#f0b93a',o:'#c98a1c',r:'#e2493b',c:'#2c8a4b',e:'#5cc274',b:'#7a4a21',n:'#a86a34',p:'#ffe9a6'};
const pic=(w,h,list,line='#0b1510')=>{const a=document.createElement('canvas');a.width=w+2;a.height=h+2;const x=a.getContext('2d',{willReadFrequently:true});for(const[c,X,Y,W,H]of list){if(c==='-')x.clearRect(X+1,Y+1,W,H);else{x.fillStyle=C[c];x.fillRect(X+1,Y+1,W,H)}}
 if(line){const D=x.getImageData(0,0,a.width,a.height).data,f=(i,j)=>i>=0&&j>=0&&i<a.width&&j<a.height&&D[(j*a.width+i)*4+3]>0,m=[];for(let j=0;j<a.height;j++)for(let i=0;i<a.width;i++)if(!f(i,j)&&(f(i-1,j)||f(i+1,j)||f(i,j-1)||f(i,j+1)))m.push([i,j]);x.fillStyle=line;for(const[i,j]of m)x.fillRect(i,j,1,1)}return a};
const head=(x,y,dead,shut)=>[['g',x+1,y,12,9],['g',x,y+1,17,6],['g',x+12,y+1,5,5],['l',x+7,y+7,9,1],['g',x+5,y+8,8,3],['d',x+15,y+2,1,1],
 ...(dead?[['w',x+8,y+1,4,4],['k',x+8,y+1,1,1],['k',x+11,y+1,1,1],['k',x+9,y+2,2,2],['k',x+8,y+4,1,1],['k',x+11,y+4,1,1],['r',x+10,y+8,5,2]]:shut?[['k',x+8,y+3,4,1]]:[['w',x+8,y+1,4,4],['k',x+10,y+2,2,3]]),
 ['k',x+1,y-1,7,1],['y',x,y,2,2],['k',x+2,y+2,4,5],['y',x+3,y+3,2,3],['k',x+5,y+7,3,1]];
const stand=(leg,dead,shut)=>[['g',0,11,2,5],['g',1,13,3,5],['g',3,15,4,6],['d',6,10,2,2],['d',4,12,2,3],['d',8,7,2,3],['g',6,13,13,10],['g',9,8,9,8],['g',8,22,9,2],['d',6,20,3,3],['l',14,12,5,10],['l',13,20,4,3],
 ['d',19,14,4,2],['d',22,15,1,2],...head(10,0,dead,shut),
 ...(leg===0?[['g',8,23,3,6],['g',8,28,5,2],['d',14,23,3,6],['d',14,28,5,2]]:leg===1?[['g',8,23,3,3],['g',6,25,4,2],['d',14,23,3,6],['d',14,28,5,2]]:[['g',8,23,3,6],['g',8,28,5,2],['d',14,23,3,2],['d',15,24,4,2]])];
const low=leg=>[['g',0,3,3,4],['g',2,5,5,5],['g',5,5,17,9],['d',7,4,3,1],['d',12,4,3,1],['d',17,4,3,1],['l',11,11,11,3],['d',20,13,3,2],...head(20,2),
 ...(leg?[['g',8,13,3,5],['g',8,16,5,2],['d',15,13,4,2]]:[['g',7,13,4,2],['d',15,13,3,5],['d',15,16,5,2]])];
const cactus=(h,arms)=>{const w=arms?17:11,m=arms?6:3,L=[['c',m,1,5,h-1],['c',m+1,0,3,1],['e',m+1,2,1,h-4]];if(arms)L.push(['c',0,Math.round(h*.28),3,Math.round(h*.3)],['c',0,Math.round(h*.5),7,3],['e',1,Math.round(h*.3),1,5],['c',14,Math.round(h*.18),3,Math.round(h*.32)],['c',10,Math.round(h*.42),7,3],['e',15,Math.round(h*.22),1,5]);else L.push(['c',0,Math.round(h*.35),2,5],['c',0,Math.round(h*.35)+4,4,2],['c',9,Math.round(h*.25),2,5],['c',7,Math.round(h*.25)+4,4,2]);L.push(['r',m+1,-1+1,3,1],['p',m+2,0,1,1]);return pic(w,h,L)};
const falcon=up=>pic(26,18,[['b',5,8,14,5],['n',8,10,11,3],['p',11,12,7,1],['b',0,9,6,3],['n',0,10,3,1],['b',18,6,5,5],['p',20,9,3,2],['w',20,7,2,2],['k',21,7,1,2],['y',23,8,3,2],['o',23,10,2,1],...(up?[['b',8,1,6,8],['b',6,0,5,4],['n',9,3,3,5]]:[['b',8,12,6,4],['b',6,14,5,4],['n',9,12,3,4]])]);
const flip=p=>{const a=document.createElement('canvas');a.width=p.width;a.height=p.height;const x=a.getContext('2d');x.scale(-1,1);x.drawImage(p,-p.width,0);return a};
const P={run:[pic(28,30,stand(1)),pic(28,30,stand(2))],idle:pic(28,30,stand(0)),blink:pic(28,30,stand(0,0,1)),dead:pic(28,30,stand(0,1)),low:[pic(38,18,low(0)),pic(38,18,low(1))],
 small:cactus(22,0),big:cactus(34,1),mid:cactus(28,1),fly:[flip(falcon(1)),flip(falcon(0))],
 coin:[10,8,4,8].map(w=>pic(10,10,[['y',(10-w)/2,1,w,8],['y',(10-w)/2+1,0,Math.max(w-2,2),10],...(w>5?[['o',(10-w)/2+w-2,2,1,6],['p',(10-w)/2+1,2,1,5]]:[])])),
 cup:pic(17,21,[['o',5,18,7,3],['y',4,19,9,2],['y',7,13,3,6],['y',4,0,9,11],['y',5,10,7,3],['y',0,2,4,1],['y',0,3,1,4],['y',1,7,4,1],['y',13,2,4,1],['y',16,3,1,4],['y',12,7,4,1],['p',5,1,2,8],['o',11,1,2,10],['g',7,4,3,3]])};
/* ---------- sizes ---------- */
let W=475,H=180,GY=150;const X0=()=>W<330?14:34;
function size(){const r=box.getBoundingClientRect(),q=window.devicePixelRatio||1,s=Math.max(1,Math.round(r.height*q/176));W=Math.ceil(r.width*q/s);H=Math.ceil(r.height*q/s);cv.width=W;cv.height=H;cv.style.width=W*s/q+'px';cv.style.height=H*s/q+'px';GY=H-26;draw()}
/* ---------- the run ---------- */
const HIGH=60,AIR=.62,G=8*HIGH/(AIR*AIR),V0=G*AIR/2;
let st='ready',t=0,dist=0,sp=0,y=0,vy=0,air=false,duck=false,hold=false,obs=[],loot=[],bits=[],next=0,score=0,bonus=0,best=0,shield=false,safe=0,shake=0,night=0,mark=0,cupAt=300,overAt=0,last=0,raf=0,flash=0,seed=1;
try{best=+localStorage.getItem('dinoBest')||0}catch{}
const rnd=()=>Math.random(),lo=()=>W<330?150:215,hi=()=>W<330?275:430;
function begin(){if(coarse()&&!hush){const k=$('dn-jump').getBoundingClientRect(),b=box.getBoundingClientRect(),n=document.querySelector('nav').offsetHeight;if(k.bottom>innerHeight-6||b.top<n)scrollBy({top:k.bottom-innerHeight+10,behavior:'instant'})}st='run';t=0;dist=0;sp=lo();y=0;vy=0;air=false;duck=false;obs=[];loot=[];bits=[];next=W*.9;score=0;bonus=0;shield=false;safe=0;mark=0;cupAt=300;over.hidden=true;box.classList.add('on');hud(true);jump();wake()}
function jump(){if(st!=='run')return;hold=true;if(air)return;air=true;duck=false;vy=V0;beep(520,.07);puff(X0()+10,3)}
function drop(){hold=false}
function press(){if(st==='run')jump();else if(st==='ready'||performance.now()-overAt>450)begin();else return;}
function puff(x,n){for(let i=0;i<n;i++)bits.push({x:x+rnd()*8,y:rnd()*3,vx:-30-rnd()*50,vy:15+rnd()*30,l:.35,c:'dust'})}
function spawn(){const v=sp,span=v*AIR*Math.sqrt(1-32/HIGH)-24;let w;
 if(score>250&&rnd()<.27){const k=[4,22,44][rnd()*3|0];w=26;obs.push({k:'fly',x:W+10,y:k,w,h:16,v:rnd()<.5?0:18})}
 else{const big=score>90&&rnd()<.5,kind=big?(rnd()<.5?'big':'mid'):'small',one=P[kind].width-4,max=Math.max(1,Math.min(score<60?2:big?3:4,Math.floor(span/one))),n=1+(rnd()*max|0);w=one*n;for(let i=0;i<n;i++)obs.push({k:kind,x:W+10+i*one,y:0,w:one-2,h:P[kind].height-4})}
 const gap=v*(AIR+.34)+w,ex=rnd()*rnd()*v*1.3;next=gap+ex;
 if(score>=cupAt){cupAt+=500;loot.push({k:'cup',x:W+10+w+gap*.5,y:26})}
 else if(rnd()<.6){const n=3+(rnd()*3|0),arc=rnd()<.5;if(arc){for(let i=0;i<5;i++)loot.push({k:'coin',x:W+8+w/2+(i-2)*15,y:[46,58,62,58,46][i]})}else if(ex+gap*.4>n*14)for(let i=0;i<n;i++)loot.push({k:'coin',x:W+10+w+gap*.45+i*14,y:10})}}
function step(d){t+=d;sp=Math.min(hi(),sp+d*(W<330?2.1:3.4));const m=sp*d;dist+=m;score=Math.floor(dist/22)+bonus;
 if(air){const slow=vy>0&&!hold?2.4:1;vy-=G*slow*(duck?2.2:1)*d;y+=vy*d;if(y<=0){y=0;vy=0;air=false;puff(X0()+8,4);if(hold&&holdT())jump()}}
 next-=m;if(next<=0)spawn();
 for(const o of obs){o.x-=m+(o.v||0)*d}for(const o of loot)o.x-=m;obs=obs.filter(o=>o.x>-50);loot=loot.filter(o=>o.x>-20);
 if(safe>0)safe-=d;const X=X0(),lowr=duck&&!air,B=lowr?[X+4,y,X+33,y+14]:[X+7,y+2,X+22,y+27];
 const hit=(x,yy,w,h)=>B[0]<x+w&&B[2]>x&&B[1]<yy+h&&B[3]>yy;
 for(const o of obs)if(safe<=0&&hit(o.x+3,o.y,o.w-4,o.h-2)){if(shield){shield=false;safe=1.3;flash=.25;beep(180,.2,'square');for(let i=0;i<14;i++)bits.push({x:X+14,y:y+15,vx:(rnd()-.5)*160,vy:rnd()*120,l:.6,c:'gold'})}else return end()}
 loot=loot.filter(o=>{const c=o.k==='coin';if(!hit(o.x-2,o.y-2,c?14:20,c?14:24)&&!(X+4<o.x+10&&X+26>o.x&&y<o.y+10&&y+30>o.y))return true;if(c){bonus+=10;beep(880,.05);beep(1320,.08,0,.05)}else{shield=true;[660,880,1100].forEach((f,i)=>beep(f,.1,0,i*.08))}for(let i=0;i<6;i++)bits.push({x:o.x+5,y:o.y+6,vx:(rnd()-.5)*90,vy:rnd()*80,l:.4,c:'gold'});return false});
 if(!air&&!calm&&rnd()<d*9)puff(X+4,1);
 const h=Math.floor(score/100);if(h>mark){mark=h;flash=.5;beep(990,.08);beep(1320,.12,0,.09)}
 night+=((Math.floor(score/350)%2)-night)*Math.min(1,d*.9)}
let pressT=0;const holdT=()=>performance.now()-pressT<180;
function parts(d){for(const b of bits){b.x+=(b.vx-(st==='run'&&b.c==='dust'?sp*.4:0))*d;b.y+=b.vy*d;b.vy-=180*d;if(b.y<0){b.y=0;b.vy=0}b.l-=d}bits=bits.filter(b=>b.l>0);if(shake>0)shake-=d;if(flash>0)flash-=d}
function end(){st='over';overAt=performance.now();shake=calm?0:.3;beep(200,.12,'square');beep(130,.25,'square',.12);const n=score>best;if(n){best=score;try{localStorage.setItem('dinoBest',best)}catch{}}
 say.textContent=n&&score>0?'New best score!':'Game over';sub.textContent=`You got ${score} points. `+(coarse()?'Tap to run again.':'Press Space to run again.');over.hidden=false;box.classList.remove('on');hud(true)}
function pause(){if(st!=='run')return;st='pause';say.textContent='Paused';sub.textContent=coarse()?'Tap to go on.':'Press Space to go on.';over.hidden=false;box.classList.remove('on')}
function resume(){st='run';over.hidden=true;box.classList.add('on');wake()}
let hs='';function hud(f){const a=String(score).padStart(5,'0'),b=String(best).padStart(5,'0');if(f||a+b!==hs){hs=a+b;$('dn-s').textContent=a;$('dn-b').textContent=b}$('dn-s').classList.toggle('up',flash>0)}
/* ---------- drawing ---------- */
const hex=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),mix=(a,b)=>{const A=hex(a),B=hex(b);return n=>`rgb(${A.map((v,i)=>Math.round(v+(B[i]-v)*n))})`};
const K={s1:mix('#8fd6c9','#04160f'),s2:mix('#c9ead0','#07291c'),s3:mix('#fbe9b7','#0d4430'),sun:mix('#fff6d6','#f4efd6'),far:mix('#8cc7ae','#0b3827'),near:mix('#4f9c7e','#06251a'),win:mix('#a9dbc3','#f0b93a'),d1:mix('#efcd84','#1c5a40'),sand:mix('#e2b25c','#174a35'),line:mix('#a8762b','#0b2c1f'),dot:mix('#c79242','#2b7354'),cl:mix('#ffffff','#14503a')};
const far=[],near=[];{let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let x=0;x<600;){const w=12+r()*20|0;far.push([x,w,14+r()*30|0,r()]);x+=w+(r()*8|0)}for(let x=0;x<760;){const w=16+r()*26|0;near.push([x,w,8+r()*20|0,r()]);x+=w+6+(r()*26|0)}}
const R=(c,x,yy,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(yy),w,h)};
function kingdom(x,b,c,w){/* the tower with the open top */const h=86;for(let i=0;i<h;i++){const u=i/h,hw=i<30?5+i*.17:10+Math.max(0,(i-60)*.05);R(c,x-hw,b-h+i,Math.round(hw*2),1)}g.fillStyle=w;for(let i=0;i<20;i++){const hw=Math.round(4.2*Math.sqrt(1-(i/20)**2));g.fillRect(Math.round(x)-hw,b-h+3+(19-i>=0?i:0),hw*2,1)}}
function faisal(x,b,c,w){for(let i=0;i<70;i++){const hw=i<10?0:(i-10)*.16;R(c,x-hw,b-78+i,Math.max(1,Math.round(hw*2)),1)}R(c,x-10,b-9,20,9);R(w,x-3,b-60,6,5)}
function draw(){const n=night,b=GY;const wob=shake>0?Math.round((Math.random()-.5)*4):0;g.setTransform(1,0,0,1,0,wob);
 const sk=[K.s1(n),K.s2(n),K.s3(n)];R(sk[0],0,-4,W,b);R(sk[1],0,b*.36,W,b);R(sk[2],0,b*.68,W,b);for(let i=0;i<W;i+=4){R(sk[1],i,b*.36-2,2,2);R(sk[2],i,b*.68-2,2,2)}
 if(n>.05){g.globalAlpha=n;for(let i=0;i<34;i++){const x=(i*97+13)%W,yy=(i*53)%(b*.6);R('#fff6d6',x,yy,i%7?1:2,i%7?1:2)}g.globalAlpha=1}
 const sx=Math.round(W*.76),sy=Math.round(b*.26+n*0),sr=13;g.fillStyle=K.sun(n);for(let i=-sr;i<=sr;i++){const w=Math.round(Math.sqrt(sr*sr-i*i));g.fillRect(sx-w,sy+i,w*2,1)}if(n>.4){g.fillStyle=sk[0];for(let i=-11;i<=11;i++){const w=Math.round(Math.sqrt(121-i*i));g.globalAlpha=Math.min(1,(n-.4)*2.5);g.fillRect(sx+6-w,sy-3+i,w*2,1)}g.globalAlpha=1}
 for(let i=0;i<4;i++){const x=((i*173+40-dist*.04-t*3)%(W+90)+W+90)%(W+90)-60,yy=14+i*17%46,c=K.cl(n);g.globalAlpha=.75;R(c,x,yy+4,34,5);R(c,x+7,yy,14,5);R(c,x+18,yy+2,11,4);g.globalAlpha=1}
 const cF=K.far(n),cN=K.near(n),wi=K.win(n),L1=600,o1=dist*.08%L1;for(let k=-1;k*L1<W+L1;k++){const O=k*L1-o1;if(O>W||O+L1+30<0)continue;for(const[x,w,h,q]of far)R(cF,O+x,b-h-6,w,h+6);kingdom(O+250,b,cF,sk[1]);faisal(O+90,b,cF,wi);kingdom(O+455,b+8,cF,sk[1])}
 const L2=760,o2=dist*.2%L2;for(let k=-1;k*L2<W+L2;k++){const O=k*L2-o2;if(O>W||O+L2+50<0)continue;for(const[x,w,h,q]of near){R(cN,O+x,b-h,w,h);if(q>.5)R(cN,O+x+3,b-h-4,5,4);for(let a=4;a<w-3;a+=6)for(let e=4;e<h-3;e+=6)if((a*7+e*3+x)%5<2)R(wi,O+x+a,b-h+e,2,2)}for(const x of[30,212,390,601]){const X=O+x;R(cN,X,b-30,2,30);for(const[a,e,w]of[[-8,-28,8],[-5,-31,6],[2,-31,6],[3,-28,8],[-9,-26,3],[9,-26,3]])R(cN,X+a,b+e,w,2)}}
 R(K.d1(n),0,b-3,W,5);R(K.sand(n),0,b+2,W,H);R(K.line(n),0,b+1,W,1);const o3=dist%97;for(let i=-1;i<W/97+1;i++){const x=i*97-o3,c=K.dot(n);R(c,x+8,b+7,9,1);R(c,x+37,b+13,4,1);R(c,x+58,b+6,3,1);R(c,x+70,b+19,14,1);R(c,x+22,b+21,6,1)}
 const X=X0(),fr=Math.floor(dist/16)%2,put=(p,x,yy)=>g.drawImage(p,Math.round(x),Math.round(b+2-yy-p.height+1));
 const sh=(x,w)=>{g.globalAlpha=.22;R('#0b1510',x,b+2,w,2);g.globalAlpha=1};
 for(const o of loot){const bob=Math.round(Math.sin(t*5+o.x*.03)*2);if(o.k==='coin')put(P.coin[Math.floor(t*9)%4],o.x,o.y);else put(P.cup,o.x,o.y+bob)}
 for(const o of obs){if(o.k==='fly'){sh(o.x+5,16);put(P.fly[Math.floor(t*7)%2],o.x,o.y)}else put(P[o.k],o.x,-1)}
 const dn=st==='run'&&duck&&!air;sh(X+5,dn?28:18);
 let p=st==='over'?P.dead:st==='ready'?(t%3>2.85?P.blink:P.idle):dn?P.low[fr]:air?P.idle:P.run[fr];
 if(!(safe>0&&Math.floor(t*14)%2))put(p,X,y-1);
 if(shield){const cx=X+(dn?20:14),cy=b-y-(dn?9:15),r=dn?21:21;g.fillStyle='#ffdf7a';for(let a=0;a<40;a++){const q=a/40*6.283+t*1.5;if(a%4<3)g.fillRect(Math.round(cx+Math.cos(q)*r),Math.round(cy+Math.sin(q)*r),2,2)}}
 for(const q of bits)R(q.c==='gold'?'#ffd257':K.dot(n),q.x,b-q.y,2,2)}
/* ---------- time ---------- */
function frame(now){raf=0;const d=Math.min(.05,(now-last)/1000||.016);last=now;if(st==='run'){let k=d;while(k>0&&st==='run'){step(Math.min(k,.0125));k-=.0125}hud()}else if(st==='ready')t+=d;parts(d);if(st==='run')draw();else draw();if(st==='run'||shake>0||bits.length||flash>0||(st==='ready'&&seen&&!calm))raf=requestAnimationFrame(frame);else hud(true)}
function wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
/* ---------- sound ---------- */
let au,snd=true;try{snd=localStorage.getItem('dinoSound')!=='off'}catch{}
function beep(f,l,k,at=0){if(!snd||hush)return;try{au=au||new(window.AudioContext||window.webkitAudioContext)();if(au.state==='suspended')au.resume();const o=au.createOscillator(),v=au.createGain(),s=au.currentTime+at;o.type=k||'triangle';o.frequency.value=f;v.gain.setValueAtTime(k?.05:.11,s);v.gain.exponentialRampToValueAtTime(.001,s+l);o.connect(v).connect(au.destination);o.start(s);o.stop(s+l)}catch{}}
let hush=false;const sb=$('dn-snd'),lab=()=>{sb.textContent=snd?'Sound is on':'Sound is off';sb.setAttribute('aria-pressed',snd)};lab();sb.onclick=()=>{snd=!snd;lab();try{localStorage.setItem('dinoSound',snd?'on':'off')}catch{}beep(880,.08)};
/* ---------- keys and thumbs ---------- */
const coarse=()=>matchMedia('(pointer:coarse)').matches;let seen=false;
const act=()=>{pressT=performance.now();if(st==='pause')resume();else press()};
const mine=e=>{const a=document.activeElement;return!document.querySelector('dialog[open]')&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&(st==='run'||(seen&&(a===document.body||a===cv||box.contains(a))))};
addEventListener('keydown',e=>{const up=e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW',dn=e.code==='ArrowDown'||e.code==='KeyS';if(!mine(e))return;if(up&&(st==='run'||e.code==='Space')){e.preventDefault();if(!e.repeat)act()}else if(dn&&st==='run'){e.preventDefault();duck=true}else if(st==='run'&&(e.code==='KeyP'||e.code==='Escape'))pause()});
addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='ArrowUp'||e.code==='KeyW')drop();if(e.code==='ArrowDown'||e.code==='KeyS')duck=false});
box.addEventListener('pointerdown',e=>{if(e.button)return;if(st==='run'){e.preventDefault();act()}});box.addEventListener('click',e=>{if(st!=='run'&&performance.now()-pressT>250)act();drop()});
addEventListener('pointerup',drop);addEventListener('pointercancel',drop);
box.addEventListener('touchmove',e=>{if(st==='run'&&e.cancelable)e.preventDefault()},{passive:false});
const jb=$('dn-jump'),db=$('dn-duck');jb.addEventListener('pointerdown',e=>{e.preventDefault();act()});jb.addEventListener('click',e=>{if(!e.detail)act()});
db.addEventListener('pointerdown',e=>{e.preventDefault();duck=true;try{db.setPointerCapture(e.pointerId)}catch{}});for(const k of['pointerup','pointercancel','lostpointercapture'])db.addEventListener(k,()=>duck=false);
for(const b of[jb,db])b.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});addEventListener('blur',pause);
const eye=new IntersectionObserver(a=>{seen=a[0].intersectionRatio>.6;if(a[0].intersectionRatio<.3)pause();if(seen)wake()},{threshold:[0,.3,.6,1]});eye.observe(box);
const ro=new ResizeObserver(size);ro.observe(box);
say.textContent='Dino Run';sub.textContent=coarse()?'Tap to start.':'Press Space to start.';hud(true);size();
/* for our own test */window.DinoTest={P,get s(){return{st,score,sp,y,air,duck,obs,loot,W,H,X:X0(),shield,AIR,V0,G,night}},play(ms,bot){hush=true;begin();let n=0;while(st==='run'&&n<ms/12.5){bot(this.s);step(.0125);parts(.0125);n++}hud(true);draw();hush=false;return n*12.5},set(o){if('score'in o)bonus=o.score;if('night'in o)night=o.night;if(o.shield)shield=true},jump(){pressT=0;jump()},drop,duck(v){duck=v},pause}
}
