/* All the shapes in Road to the Cup. Smooth, round forms made in code; each model is
   joined into a few meshes (paint, metal, glow) so many can be on screen at once. */
window.EWCModels=T=>{
const TAU=Math.PI*2,V=(x,y)=>new T.Vector2(x,y);
const lin=h=>new T.Color(h).convertSRGBToLinear();
/* ---------- basic forms ---------- */
const sph=(w=24,h=16,...a)=>new T.SphereGeometry(1,w,h,...a);
const lathe=(p,n=28,...a)=>new T.LatheGeometry(p.map(q=>V(...q)),n,...a);
const cap=(r,l,n=16)=>{const p=[];for(let i=0;i<=7;i++){const a=-Math.PI/2+i*Math.PI/14;p.push(V(Math.max(1e-4,Math.cos(a)*r),Math.sin(a)*r-l/2))}for(let i=0;i<=7;i++){const a=i*Math.PI/14;p.push(V(Math.max(1e-4,Math.cos(a)*r),Math.sin(a)*r+l/2))}return new T.LatheGeometry(p,n)};
const tor=(r,t,a=TAU,n=32)=>new T.TorusGeometry(r,t,10,n,a);
/* average the normals of faces that meet at a soft angle */
function soft(g,deg=55){
  g=g.index?g.toNonIndexed():g;const p=g.attributes.position,n=p.count,fn=[],map={},c=Math.cos(deg*Math.PI/180),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();
  for(let i=0;i<n;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);d.fromBufferAttribute(p,i+2);const f=b.sub(a).cross(d.sub(a)).clone();for(let j=0;j<3;j++){fn.push(f);const k=[p.getX(i+j),p.getY(i+j),p.getZ(i+j)].map(v=>Math.round(v*500)).join();(map[k]=map[k]||[]).push(i+j)}}
  const u=fn.map(f=>f.clone().normalize()),o=new Float32Array(n*3);
  for(const l of Object.values(map))for(const i of l){a.set(0,0,0);for(const j of l)if(u[i].dot(u[j])>c)a.add(fn[j]);a.normalize().toArray(o,i*3)}
  g.setAttribute('normal',new T.BufferAttribute(o,3));return g}
function round(w,d,r){const s=new T.Shape(),x=w/2,y=d/2;r=Math.min(r,x,y);s.moveTo(-x+r,-y);s.lineTo(x-r,-y);s.absarc(x-r,-y+r,r,-Math.PI/2,0);s.lineTo(x,y-r);s.absarc(x-r,y-r,r,0,Math.PI/2);s.lineTo(-x+r,y);s.absarc(-x+r,y-r,r,Math.PI/2,Math.PI);s.lineTo(-x,-y+r);s.absarc(-x+r,-y+r,r,Math.PI,Math.PI*1.5);return s}
/* a pillow-edged slab lying flat: w by d, h high, standing on y=0 */
function slab(w,d,h,r=.5,b=.12){const g=new T.ExtrudeGeometry(round(w-b*2,d-b*2,r),{depth:Math.max(.001,h-b*2),bevelEnabled:true,bevelSize:b,bevelThickness:b,bevelSegments:4,curveSegments:8});g.rotateX(-Math.PI/2);g.translate(0,b,0);return soft(g)}
/* ---------- materials ---------- */
const paint=new T.MeshStandardMaterial({vertexColors:true,roughness:.3,metalness:.38,envMapIntensity:.75}),
metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.24,metalness:.95,envMapIntensity:1}),
glow=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}),white=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false}),M={paint,metal,glow};
/* light for the reflections: a dark room with long bright panels, like a photo studio */
function studio(gl){
  const s=new T.Scene();s.background=lin(0x20241f);const add=(x,y,z,w,h,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:lin(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);s.add(m)};
  add(0,9,2,9,5,0xffffff,7);add(-9,4,3,3,9,0xfff0d6,6);add(9,3,-2,3,9,0xd6fff0,4);add(0,3,-10,14,2,0xffffff,4);add(4,2,10,4,5,0xffe6c0,3);add(0,-8,0,20,20,0x3a3f39,1);
  const p=new T.PMREMGenerator(gl),t=p.fromScene(s,.03).texture;p.dispose();return t}
/* ---------- joining parts ---------- */
const mx=new T.Matrix4(),qt=new T.Quaternion(),eu=new T.Euler();
function kit(){
  const bag={paint:[],metal:[],glow:[]};
  const k={add(slot,g,hex,s=[1,1,1],p=[0,0,0],r=[0,0,0]){if(typeof s==='number')s=[s,s,s];g=(g.index?g.toNonIndexed():g.clone());g.applyMatrix4(mx.compose(new T.Vector3(...p),qt.setFromEuler(eu.set(...r)),new T.Vector3(...s)));bag[slot].push([g,lin(hex)]);return k},
  both(slot,g,hex,s,p,r=[0,0,0]){k.add(slot,g,hex,s,p,r);return k.add(slot,g,hex,s,[-p[0],p[1],p[2]],[r[0],-r[1],-r[2]])},
  geos(){const out={};for(const n in bag){const l=bag[n];if(!l.length)continue;const c=l.reduce((a,[g])=>a+g.attributes.position.count,0),P=new Float32Array(c*3),N=new Float32Array(c*3),K=new Float32Array(c*3);let o=0;
    for(const[g,col]of l){P.set(g.attributes.position.array,o*3);N.set(g.attributes.normal.array,o*3);for(let i=0;i<g.attributes.position.count;i++)col.toArray(K,(o+i)*3);o+=g.attributes.position.count}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(K,3));out[n]=g}return out}};
  return k}
const dress=(o,geos)=>{for(const n in geos){const m=new T.Mesh(geos[n],M[n]);m.castShadow=n!=='glow';o.add(m)}return o};
const TOUCH=matchMedia('(pointer:coarse)').matches,cache={},made=(key,fn)=>{const l=cache[key]||(cache[key]=fn());const g=new T.Group();dress(g,l.body.geos?l.body.geos():l.body);if(l.legs){g.legs=l.legs.map(q=>{const h=new T.Group();h.position.set(...q.at);dress(h,q.geo);if(TOUCH)h.children.forEach(c=>c.castShadow=false);g.add(h);return h})}if(l.arms)g.arms=l.arms.map(q=>{const h=new T.Group();h.position.set(...q.at);dress(h,q.geo);h.children.forEach(c=>c.castShadow=false);g.add(h);return h});if(l.gun){g.gun=new T.Group();g.gun.position.set(...l.gun.at);dress(g.gun,l.gun.geo);g.add(g.gun)}return g};
const INK=0x14181a,STEEL=0x9aa3a6,GOLD=0xe0a93f,SKIN=0x2a3033;

/* ---------- people ---------- */
/* Every person is one smooth skin over 15 bones. The hands and feet get a place to be,
   and the elbows and knees bend to reach it. */
const skin=new T.MeshStandardMaterial({vertexColors:true,skinning:true,roughness:.6,metalness:.05,envMapIntensity:.5}),whiteSkin=new T.MeshBasicMaterial({color:0xffffff,toneMapped:false,skinning:true});
const HOLD={nova:'gun',atlas:'gun',vega:'gun',echo:'gun',gunner:'gun',sniper:'gun',runner:'blades',tank:'shield',medic:'wand',bomber:'bomb'};
const people={};
function body(k){
  if(people[k])return people[k];const o=window.EWCPeople[k],a=Uint8Array.from(atob(o.d),c=>c.charCodeAt(0)),n=o.v,b=a.buffer,g=new T.BufferGeometry(),P=new Float32Array(new Int16Array(b,0,n*3)).map(v=>v/8000);let q=n*6;
  const N=new Float32Array(new Int8Array(b,q,n*3)).map(v=>v/127);q+=n*3;const C=new Float32Array(new Uint8Array(b,q,n*3)).map(v=>(v/255)**2.2);q+=n*3;
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('normal',new T.BufferAttribute(N,3));g.setAttribute('color',new T.BufferAttribute(C,3));g.setAttribute('skinIndex',new T.BufferAttribute(new Uint8Array(b.slice(q,q+n*4)),4));q+=n*4;g.setAttribute('skinWeight',new T.BufferAttribute(new Uint8Array(b.slice(q,q+n*4)),4,true));q+=n*4;
  g.setIndex(new T.BufferAttribute(new Uint16Array(b.slice(q)),1));g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),1.9);o.d='';
  const v=o.j.map(p=>new T.Vector3(...p)),mi=p=>new T.Vector3(-p.x,p.y,p.z),[sh,el,wr,hip,kn,an]=v,zero=new T.Vector3(),waist=new T.Vector3(0,1.04,0),neck=new T.Vector3(0,1.55,-.01);
  const J=[new T.Vector3(0,.97,0),waist,neck,sh,el,mi(sh),mi(el),hip,kn,mi(hip),mi(kn),zero,zero,an,mi(an)];
  const D=[[sh,el],[el,wr],[mi(sh),mi(el)],[mi(el),mi(wr)],[hip,kn],[kn,an],[mi(hip),mi(kn)],[mi(kn),mi(an)]].map(([p,r])=>r.clone().sub(p).normalize());
  return people[k]={g,J,D,l:[sh.distanceTo(el),el.distanceTo(wr)+.03,hip.distanceTo(kn),kn.distanceTo(an)],inv:J.map(p=>new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z)),w:sh.x/.195}}
const v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3(),v4=new T.Vector3(),q1=new T.Quaternion(),q2=new T.Quaternion(),e1=new T.Euler();
function person(k,size){
  const R=body(k),g=new T.Group(),m=new T.SkinnedMesh(R.g,skin),B=R.J.map(p=>{const b=new T.Bone();b.position.copy(p);m.add(b);return b});m.castShadow=true;m.bind(new T.Skeleton(B,R.inv),new T.Matrix4());m.scale.setScalar(size);g.add(m);
  const hold=HOLD[k]||'free',off=new T.Vector3(),W=R.w;
  /* bend a two-part limb so that its end reaches the target */
  const limb=(a,b,A,Tg,l1,l2,px,py,pz,d1,d2)=>{v1.copy(Tg).sub(A);let d=v1.length();const mx=(l1+l2)*.997;if(d>mx){v1.multiplyScalar(mx/d);d=mx}if(d<.05)d=.05;v1.divideScalar(d);
    const x=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-x*x));v2.set(px,py,pz);v2.addScaledVector(v1,-v2.dot(v1)).normalize();v3.copy(A).addScaledVector(v1,x).addScaledVector(v2,h);
    B[a].position.copy(A);B[a].quaternion.setFromUnitVectors(d1,v2.copy(v3).sub(A).normalize());v4.copy(A).addScaledVector(v1,d);B[b].position.copy(v3);B[b].quaternion.setFromUnitVectors(d2,v2.copy(v4).sub(v3).normalize())};
  const up=(p,o)=>o.copy(p).sub(R.J[1]).applyQuaternion(B[1].quaternion).add(R.J[1]).add(off);
  const t1=new T.Vector3(),t2=new T.Vector3(),s1=new T.Vector3();
  /* walk: step phase, am: how fast, f/s: forward and sideways part, the rest are actions from 0 to 1 */
  g.pose=({walk=0,am=0,f=1,s=0,lean=0,kick=0,wind=0,lunge=0,air=0,cast=0,up:hi=0,heal=0,t=0})=>{
    const sw=Math.sin(walk),cw=Math.cos(walk),br=Math.sin(t*2.3)*.006*(1-Math.min(1,am)),cr=wind*.13+lunge*.12+(hold==='free'?0:.035);
    off.set(sw*.012*am,-cr-.035*am+Math.abs(cw)*.05*am+br,-wind*.05+lunge*.1);
    B[0].position.copy(R.J[0]).add(off);B[0].quaternion.setFromEuler(e1.set(lean*.35,sw*.16*am*f,0));
    const tw=hold==='gun'?0:-sw*.22*am*f;B[1].position.copy(R.J[1]).add(off);B[1].quaternion.setFromEuler(e1.set(lean+cr*.9+lunge*.5-cast*.12-kick*.06,tw+(hold==='gun'?-.22:0)+(hold==='shield'?wind*.5-kick*.5:0),-s*.08*am,'YXZ'));
    up(R.J[2],B[2].position);B[2].quaternion.setFromEuler(e1.set(lean*.25+lunge*.1-cast*.1,hold==='gun'?.02:tw*.2,s*.03*am));
    /* legs */
    for(let i=0;i<2;i++){const z=i?-1:1,p=i?-1:1,st=sw*p,li=Math.max(0,cw*p),A=v4.copy(R.J[i?9:7]).sub(R.J[0]).applyQuaternion(B[0].quaternion).add(B[0].position),an=R.J[i?14:13];s1.copy(A);
      const stance=(1-Math.min(1,am));t1.set(an.x+z*stance*.045+st*.26*am*s,an.y+li*(.12+.17*Math.abs(f))*am+Math.max(0,-st)*.05*am*f,an.z+st*.34*am*f+stance*(hold==='free'?0:z*.09)+lunge*(z>0?.34:-.42));
      if(air>0){t1.y+=air*.34;t1.z+=air*(z>0?.16:-.06)}limb(i?9:7,i?10:8,s1,t1,R.l[2],R.l[3],z*.16,0,1,R.D[i?6:4],R.D[i?7:5]);
      const F=B[i?14:13];F.position.copy(v4);F.quaternion.setFromEuler(e1.set(Math.max(0,-st)*.75*am*f-li*.25*am*f+air*.5+lunge*(z>0?0:.7),z*.12*stance,0))}
    /* hands and what they hold */
    const G=B[11],Q=B[12];let ex=.5,ey=-.8,ez=-.35;G.quaternion.identity();Q.quaternion.identity();
    if(hold==='gun'){G.position.set(-.085*W,1.27+br-cr*.5+Math.abs(cw)*.02*am,.27-kick*.075).add(v1.set(off.x,off.y,off.z));G.position.z+=lean*.22;G.quaternion.setFromEuler(e1.set(-kick*.09+(am>0?sw*.012*am:0),0,0));t1.copy(G.position).add(v1.set(-.005,-.045,-.07));t2.copy(G.position).add(v1.set(.03,-.035,.2))}
    else{const a=sw*.3*am*f;t1.set(-.27*W-.02,1.03+Math.max(0,a)*.45,.09+a);t2.set(.27*W+.02,1.03+Math.max(0,-a)*.45,.09-a);
      if(hold==='blades'){t1.set(-.33-wind*.08,1.06+wind*.32,-.02+a*.5-wind*.25);t2.set(.33+wind*.08,1.06+wind*.32,-.02-a*.5-wind*.25);if(lunge){t1.set(-.2,1.2,.52);t2.set(.2,1.26,.56)}}
      if(hold==='bomb'){t1.set(-.3+Math.sin(t*17)*.05,1.83+sw*.08,.1);t2.set(.3+Math.sin(t*15+1)*.05,1.83-sw*.08,.1)}
      if(hold==='shield'){t2.set(.16*W,1.17,.4+kick*.12);if(wind||kick)t1.set(-.36*W,1.2+wind*.5,-.12-wind*.1+kick*.62)}
      if(hold==='wand')t1.set(-.23,1.17+heal*.1,.3+heal*.14);
      if(cast){t1.lerp(v1.set(-(.3+hi*.12)*W,1.2+hi*.72,.42-hi*.28),cast);t2.lerp(v1.set((.3+hi*.12)*W,1.2+hi*.72,.42-hi*.28),cast)}
      if(air){t1.lerp(v1.set(-.55*W,1.5,.12),air);t2.lerp(v1.set(.55*W,1.5,.12),air)}
      up(t1,t1);up(t2,t2);ex=.75;ey=-.45;ez=-.5}
    up(R.J[5],s1);limb(5,6,s1,t1,R.l[0],R.l[1],-ex,ey,ez,R.D[2],R.D[3]);const hr=v4.clone();
    up(R.J[3],s1);limb(3,4,s1,t2,R.l[0],R.l[1],hold==='gun'?.35:ex,hold==='gun'?-1:ey,hold==='gun'?0:ez,R.D[0],R.D[1]);
    if(hold==='blades'){G.position.copy(hr);Q.position.copy(v4);const px=lunge?0:.55-wind*1.1+Math.PI*(1-wind)*.72;G.quaternion.setFromEuler(e1.set(px,lunge?.12:-.35,0));Q.quaternion.setFromEuler(e1.set(px,lunge?-.12:.35,0))}
    else if(hold==='shield'){Q.position.copy(v4).add(v1.set(-.13*W,-.13,.13));Q.quaternion.setFromEuler(e1.set(-.06,0,0))}
    else if(hold==='wand'){G.position.copy(hr).add(v1.set(0,-.02,.05));G.quaternion.setFromEuler(e1.set(-.75+heal*.55,0,0))}};
  g.pose({});return g}
const hero=id=>person(id,1.55);
const foe=(k,A)=>{if(k!=='mini')return person(k,1.46);const g=made('mini',()=>{const b=kit();b.add('paint',sph(22,14),A,[.44,.34,.44],[0,1.2,0]);b.add('metal',tor(.6,.05,TAU,30),STEEL,1,[0,1.2,0],[Math.PI/2,0,0]);b.add('metal',sph(18,12),INK,[.26,.2,.2],[0,1.2,.29]);b.both('glow',sph(10,8),0xffc8ff,[.06,.075,.04],[.1,1.22,.46]);for(let i=0;i<4;i++){const a=i*TAU/4+.78;b.add('glow',tor(.19,.02,TAU,18),0xffc8ff,1,[Math.sin(a)*.62,1.27,Math.cos(a)*.62],[Math.PI/2,0,0])}return{body:b.geos()}});return g};
const boss=i=>person('boss'+i,2.7);

/* ---------- the cup ---------- */
const cup=()=>made('cup',()=>{
  const b=kit(),G1=0xf0b548,G2=0xd08f2c,p=[[.001,0],[1.5,0],[1.55,.05],[1.55,.2]];let z=.2;
  for(let i=0;i<9;i++){const r=.9+.55*Math.pow(1-(i+1)/9,1.9);p.push([r,z],[r+.05,z+.05],[r,z+.1]);z+=.1}p.push([.95,z],[.95,z+.18],[.001,z+.18]);b.add('metal',soft(lathe(p,48),40),G1);
  const c=new T.CylinderGeometry(.92,.62,3.7,9,10,true).toNonIndexed(),q=c.attributes.position;c.computeVertexNormals();b.add('metal',c,G1,1,[0,z+2,0]);b.add('metal',new T.CylinderGeometry(.78,.5,3.7,18),0x2a1a08,1,[0,z+2,0]);
  b.add('metal',sph(32,22),0x0c1613,.95,[0,z+4.4,0]);const ic=new T.IcosahedronGeometry(1,5).toNonIndexed(),k=[],s=ic.attributes.position;for(let i=0;i<s.count;i+=3){const y=(s.getY(i)+s.getY(i+1)+s.getY(i+2))/3,x=s.getX(i);if(y<.05+.4*Math.sin(x*4+1))for(let j=0;j<9;j++)k.push(s.array[i*3+j])}
  const land=new T.BufferGeometry();land.setAttribute('position',new T.BufferAttribute(new Float32Array(k),3));land.computeVertexNormals();b.add('metal',land,G1,.99,[0,z+4.4,0]);
  b.add('metal',tor(.42,.07),G1,1,[0,z+5.32,0],[Math.PI/2,0,0]);for(let i=0;i<9;i++)b.add('metal',sph(8,6),G1,[.09,.17,.09],[Math.sin(i*TAU/9)*.42,z+5.5,Math.cos(i*TAU/9)*.42]);
  for(let i=0;i<4;i++){const a=i*TAU/4+.5;b.add('metal',sph(16,24),G2,[.09,2.2,.24],[Math.sin(a)*1.14,z+2.35,Math.cos(a)*1.14],[Math.cos(a)*.05,a+Math.PI/2+.4,-Math.sin(a)*.05])}
  return{body:b.geos()}});

/* ---------- small things ---------- */
const piece=()=>made('piece',()=>{const b=kit();const g=new T.OctahedronGeometry(1,0);b.add('metal',g,0xf5bd4e,[.55,.85,.55],[0,1.15,0]);b.add('glow',tor(.8,.03,TAU,40),0xffe09a,1,[0,1.15,0],[Math.PI/2+.35,0,0]);return{body:b.geos()}});
const heart=()=>made('heart',()=>{const s=new T.Shape();s.moveTo(0,-.55);s.bezierCurveTo(-.95,.05,-.62,.72,0,.3);s.bezierCurveTo(.62,.72,.95,.05,0,-.55);const g=soft(new T.ExtrudeGeometry(s,{depth:.12,bevelEnabled:true,bevelSize:.12,bevelThickness:.14,bevelSegments:5,curveSegments:14}),70);g.translate(0,1.1,-.06);const b=kit();b.add('paint',g,0x35e08a);b.add('glow',tor(.85,.025,TAU,40),0x9dffcf,1,[0,.12,0],[Math.PI/2,0,0]);return{body:b.geos()}});
/* a barrel you can shoot, a speed pad, and the four power weapons in a glass ring */
const barrel=()=>made('barrel',()=>{const b=kit();b.add('paint',lathe([[.001,0],[.5,0],[.6,.08],[.62,.3],[.58,.5],[.62,.7],[.6,1],[.5,1.1],[.001,1.12]],28),0xc42a1c);for(const y of[.28,.82])b.add('metal',tor(.61,.045),STEEL,1,[0,y,0],[Math.PI/2,0,0]);b.add('glow',lathe([[.594,.46],[.606,.5],[.606,.6],[.594,.64]],28),0xffc44d);b.add('glow',sph(14,8),0xffc44d,[.22,.07,.22],[0,1.12,0]);return{body:b.geos()}});
const pad=()=>made('pad',()=>{const b=kit();b.add('metal',lathe([[.001,.05],[1.3,.05],[1.45,.0]],36),0x18323a);b.add('glow',tor(1.36,.035,TAU,48),0x6df2ff,1,[0,.06,0],[Math.PI/2,0,0]);for(let i=0;i<3;i++){const a=i*TAU/3;b.add('glow',cap(.06,.6,10),0x6df2ff,1,[Math.sin(a)*.7,.08,Math.cos(a)*.7],[Math.PI/2,0,a+1.1])}return{body:b.geos()}});
const gift=(k,c)=>made('gift'+k,()=>{const b=kit();b.add('glow',tor(.82,.045,TAU,44),c,1,[0,1.15,0]);b.add('metal',tor(.95,.05,TAU,44),GOLD,1,[0,1.15,0],[0,Math.PI/2,0]);
  if(k==='laser')b.add('glow',cap(.14,.8),c,1,[0,1.15,0],[0,0,.7]);
  if(k==='storm')for(const[x,y,z]of[[-.12,1.42,.45],[.05,1.15,-1.1],[.15,.88,.45]])b.add('glow',cap(.085,.42,10),c,1,[x,y,0],[0,0,z]);
  if(k==='rocket'){b.add('paint',lathe([[.001,-.5],[.15,-.45],[.2,0],[.14,.35],[.001,.6]],18),0xf0f0ea,1,[0,1.15,0],[0,0,-.6]);b.add('glow',sph(12,8),c,[.16,.2,.16],[-.3,.72,0]);b.add('paint',sph(12,8),0xe8482c,[.36,.13,.05],[-.17,.9,0],[0,0,-.6])}
  if(k==='disc'){b.add('metal',lathe([[.001,.08],[.3,.07],[.5,0],[.3,-.07],[.001,-.08]],28),STEEL,1,[0,1.15,0],[.6,0,.3]);b.add('glow',tor(.46,.05),c,1,[0,1.15,0],[Math.PI/2+.6,.3,0])}
  return{body:b.geos()}});
const drone=hex=>made('drone'+hex,()=>{const b=kit();b.add('paint',sph(20,14),hex,.27);b.add('metal',tor(.36,.05),STEEL,1,[0,0,0],[Math.PI/2,0,0]);b.add('glow',sph(14,10),0xffffff,[.13,.13,.08],[0,.02,.23]);return{body:b.geos()}});
/* one fan: shoulders and head in one smooth piece */
const fan=()=>{const k=kit();k.add('paint',lathe([[.001,-.4],[.3,-.4],[.36,.0],[.3,.24],[.12,.34],[.1,.4]],12),0xffffff,[1,1,.75]);k.add('paint',sph(12,8),0xc7a184,[.2,.23,.2],[0,.6,0]);return k.geos().paint};
return{whiteSkin,lin,slab,round,soft,lathe,sph,cap,tor,studio,kit,M,white,hero,foe,boss,cup,piece,heart,drone,barrel,pad,gift,fan,paint,metal,glow}};
