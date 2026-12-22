import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
const C={yellow:0xffc12e,blue:0x2f6bea,green:0x2dbd72,coral:0xff6250,ink:0x1b2a5c,white:0xffffff,grass:0x7fd65a,road:0x5a6796,sky:0x9ad6ff,violet:0x8a5cf0,gold:0xffb300};
const mats={};
const mat=(c,o)=>o?new T.MeshPhysicalMaterial({color:c,roughness:.38,clearcoat:.5,clearcoatRoughness:.3,...o}):(mats[c]??=new T.MeshPhysicalMaterial({color:c,roughness:.38,clearcoat:.5,clearcoatRoughness:.3}));
function add(g,geo,c,x=0,y=0,z=0,o){const m=new T.Mesh(geo,typeof c==='number'?mat(c,o):c);m.position.set(x,y,z);m.castShadow=m.receiveShadow=true;g.add(m);return m}
const box=(w,h,d,r=.12)=>new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01));
const cyl=(a,b,h,s=32)=>new T.CylinderGeometry(a,b,h,s);
const TYPE={dpr:C.blue,cash:C.gold,move:C.coral,other:C.violet};
function truck(){
  const g=new T.Group();g.wheels=[];
  add(g,box(2.5,.22,1.1,.08),C.ink,0,.42,0);
  add(g,box(.85,1,1.1,.2),C.coral,.85,.98,0);
  add(g,box(.1,.42,.86,.04),0xcdeeff,1.25,1.16,0);
  add(g,box(.5,.36,1.13,.05),0xcdeeff,.9,1.17,0);
  add(g,box(1.55,.14,1.1,.05),C.white,-.42,.58,0);
  for(const z of[-.52,.52])add(g,box(1.55,.32,.08,.03),C.white,-.42,.74,z);
  add(g,box(.08,.32,1.1,.03),C.white,-1.17,.74,0);
  for(const z of[-.3,.3])add(g,new T.SphereGeometry(.09,16,12),0xfff1a8,1.29,.72,z);
  for(const x of[-.75,.8])for(const z of[-.52,.52]){const w=new T.Group();w.position.set(x,.32,z);
    const t=add(w,cyl(.32,.32,.24),0x2a3358);t.rotation.x=Math.PI/2;const h=add(w,cyl(.15,.15,.27),C.yellow);h.rotation.x=Math.PI/2;
    add(w,box(.07,.2,.29,.02),C.white);g.add(w);g.wheels.push(w)}
  g.load=new T.Group();g.add(g.load);return g}
function setLoad(t,types){t.load.clear();const p=[[-.8,.86,-.22],[-.8,.86,.24],[-.3,.86,-.22],[-.3,.86,.24],[-.56,1.3,0],[-.1,1.3,0]];
  types.slice(0,6).forEach((k,i)=>{const b=add(t.load,box(.42,.42,.42,.07),TYPE[k]||C.violet,...p[i]);add(b,box(.1,.43,.43,.01),C.white)})}
function clipboard(){const g=new T.Group();add(g,box(1.7,2.1,.2,.18),C.blue);add(g,box(1.4,1.72,.1,.06),C.white,0,-.06,.1);
  add(g,box(.75,.3,.24,.1),C.yellow,0,.98,.08);
  [[-.4,.5,C.green],[0,.85,C.yellow],[.4,1.2,C.coral]].forEach(([x,h,c])=>add(g,box(.28,h,.26,.07),c,x,-.78+h/2,.22));return g}
function cash(){const g=new T.Group();const coin=(x,y,z)=>{const c=add(g,cyl(.62,.62,.2,40),C.gold,x,y,z,{metalness:.35,roughness:.28});add(c,cyl(.44,.44,.22,40),0xffd75e)};
  for(let i=0;i<4;i++)coin(-.5+(i%2)*.05,-.8+i*.22,.1);for(let i=0;i<2;i++)coin(.72,-.8+i*.22,.5);
  const n=new T.Group();add(n,box(1.8,1,.12,.05),C.green);add(n,cyl(.28,.28,.16,32),0xd6f7e4).rotation.x=Math.PI/2;n.position.set(.3,.05,-.55);n.rotation.z=.2;g.add(n);
  const s=add(g,cyl(.62,.62,.2,40),C.gold,.55,.35,.35,{metalness:.35,roughness:.28});s.rotation.set(1.35,0,-.25);add(s,cyl(.44,.44,.22,40),0xffd75e);return g}
function robotHead(){const g=new T.Group();g.eyes=[];add(g,box(1.25,.98,.95,.34),C.white);add(g,box(1.02,.7,.2,.24),0x1d2358,0,-.02,.42);
  for(const x of[-.23,.23]){const e=add(g,new T.CapsuleGeometry(.085,.1,6,14),glow(0x4ff0ff),x,.05,.53);e.castShadow=false;g.eyes.push(e)}
  const m=add(g,new T.TorusGeometry(.13,.03,10,20,Math.PI),glow(0x4ff0ff),0,-.14,.53);m.rotation.z=Math.PI;m.castShadow=false;
  for(const x of[-.66,.66]){const e=add(g,cyl(.2,.2,.16),C.violet,x,0,0);e.rotation.z=Math.PI/2}
  add(g,cyl(.035,.035,.3),0x8f9bd0,0,.6,0);g.tip=add(g,new T.SphereGeometry(.11,20,16),glow(0xffc12e),0,.8,0);return g}
function robot(){const g=new T.Group();g.head=robotHead();g.head.position.y=1.62;g.add(g.head);
  add(g,new T.CapsuleGeometry(.4,.26,8,24),C.white,0,.72,0);add(g,cyl(.17,.17,.1,28),glow(0x8a5cf0),0,.8,.38).rotation.x=Math.PI/2;
  g.arms=[-1,1].map(x=>{const a=new T.Group();a.position.set(x*.44,.95,0);add(a,new T.CapsuleGeometry(.1,.3,6,14),C.violet,x*.07,-.2,0);add(a,new T.SphereGeometry(.14,18,14),C.white,x*.09,-.48,0);a.rotation.z=x*.35;g.add(a);return a});
  const r=add(g,new T.TorusGeometry(.26,.05,10,28),glow(0x4ff0ff),0,.12,0);r.rotation.x=Math.PI/2;r.castShadow=false;return g}
function bubble(){const g=new T.Group();add(g,box(2,1.5,.42,.3),C.yellow,0,.15,0);const t=add(g,new T.ConeGeometry(.3,.6,4),C.yellow,-.5,-.75,0);t.rotation.set(0,0,Math.PI+.35);t.scale.z=.6;
  [[1.3,.42,C.blue],[1.3,.12,C.white],[.8,-.18,C.white]].forEach(([w,y,c])=>add(g,box(w,.15,.1,.05),c,(w-1.3)/2,y,.22));return g}
const glow=(c,k=.75)=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:k,roughness:.35});
function light(s,shadow){s.add(new T.HemisphereLight(0xffffff,0x9fc4ff,1));const d=new T.DirectionalLight(0xfff3dc,2.4);d.position.set(-5,9,7);
  if(shadow){d.castShadow=true;d.shadow.mapSize.set(2048,1024);Object.assign(d.shadow.camera,{left:-11,right:11,top:6,bottom:-6,near:1,far:30});d.shadow.radius=5;d.shadow.bias=-.0006;d.shadow.normalBias=.03}s.add(d)}
const LX=[-3.1,-1,1.1,3.2],LC=[0xffc12e,0x22c3ee,0x9a6bff,0x35d689];
function world(){
  const s=new T.Scene();light(s,true);
  add(s,box(18,.7,4.6,.35),0x3a2aa0,0,-.42,0);add(s,box(17.8,.3,4.4,.15),0x5b45d6,0,-.08,0);
  // circuit tracks
  const g=glow(0xffd257,.35),tr=(x,z,w,d)=>add(s,box(w,.04,d,.015),g,x,.085,z),pad=(x,z)=>add(s,cyl(.11,.11,.05,20),g,x,.09,z);
  for(const[z,a,b]of[[1.75,-8,-2.4],[1.45,-7.4,-3.4],[1.75,2.6,8],[1.45,3.6,7.4],[-1.8,-4.6,4.6]]){tr((a+b)/2,z,b-a,.06);pad(a,z);pad(b,z)}
  tr(0,1.75,3,.06);pad(-1.5,1.75);pad(1.5,1.75);
  // data servers
  const a=new T.Group();s.leds=[];for(let i=0;i<4;i++){add(a,box(2.1,.56,1.3,.13),i%2?0xe9edff:C.white,0,.42+i*.62,0);add(a,box(1.7,.28,.06,.03),0x1d2358,0,.42+i*.62,.65);
    for(let k=0;k<4;k++){const l=add(a,new T.SphereGeometry(.06,12,10),glow([0x35d689,0x4ff0ff,0xffc12e,0xff7a9c][(i+k)%4]),-.6+k*.24,.42+i*.62,.7);l.castShadow=false;s.leds.push(l)}}
  a.position.set(-6.9,0,-.9);a.rotation.y=.25;s.add(a);
  // neural network
  s.nodes=[];s.links=[];const L=[3,4,4,2].map((n,l)=>Array.from({length:n},(_,i)=>{const m=add(s,new T.SphereGeometry(.31,28,20),new T.MeshPhysicalMaterial({color:LC[l],emissive:LC[l],emissiveIntensity:0,roughness:.25,clearcoat:.7}),LX[l],2.02+(i-(n-1)/2)*.86,-1);m.l=l;s.nodes.push(m);return m}));
  const lm=new T.MeshStandardMaterial({color:0x7f86e0,roughness:.5});
  for(let l=0;l<3;l++)for(const p of L[l])for(const q of L[l+1]){const d=q.position.clone().sub(p.position),m=new T.Mesh(cyl(.03,.03,d.length(),8),lm);m.position.copy(p.position).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize());s.add(m);s.links.push([p.position,q.position,l])}
  s.pulses=Array.from({length:14},(_,i)=>{const m=new T.Mesh(new T.SphereGeometry(.085,12,10),glow(0xff5fa8,1));m.k=i*7%s.links.length;m.o=i/14;s.add(m);return m});
  // AI chip
  const o=new T.Group();add(o,box(2.7,2.7,.5,.26),0x1d2358,0,1.75,0);add(o,box(2,2,.2,.2),0x22c3ee,0,1.75,.25);
  for(let i=0;i<5;i++){const q=-.9+i*.45;for(const e of[-1,1]){add(o,box(.34,.15,.16,.04),C.gold,e*1.48,1.75+q,0);add(o,box(.15,.34,.16,.04),C.gold,q,1.75+e*1.48,0)}}
  const t=new T.Group();for(const e of[-1,1]){const b=add(t,box(.22,1.18,.16,.07),C.white,e*.21-.3,0,0);b.rotation.z=e*.33}add(t,box(.42,.2,.15,.05),C.white,-.3,-.2,0);add(t,box(.24,1.16,.16,.07),C.white,.5,0,0);t.position.set(.02,1.75,.4);o.add(t);
  o.position.set(6.7,0,-.9);o.rotation.y=-.28;s.add(o);s.chip=o;
  return s}
export function create(canvas){
  const r=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
  r.toneMapping=T.NeutralToneMapping??T.NoToneMapping;r.toneMappingExposure=1.02;
  const env=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.04).texture;
  // pictures for the cards, drawn once
  const icons={};r.setSize(176,176,false);
  for(const[k,m,ry,rx,d]of[['dpr',clipboard(),-.45,.12,6.3],['cash',cash(),-.35,.32,5.9],['move',truck(),-.65,.22,6.3],['other',robotHead(),-.4,.1,4.4],['note',bubble(),-.35,.08,5.7]]){
    const s=new T.Scene();s.environment=env;s.environmentIntensity=.45;light(s);const w=new T.Group();
    if(k==='move'){setLoad(m,['dpr','cash','other']);m.position.y=-.8}w.add(m);w.rotation.set(rx,ry,0);s.add(w);
    const c=new T.PerspectiveCamera(26,1,.1,50);c.position.set(0,.1,d);r.render(s,c);icons[k]=r.domElement.toDataURL()}
  r.dispose();r.forceContextLoss();
  const R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
  R.toneMapping=T.NeutralToneMapping;R.toneMappingExposure=1.02;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.setPixelRatio(Math.min(devicePixelRatio,1.5));
  const s=world();s.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment(),.04).texture;s.environmentIntensity=.45;
  const bot=robot();s.add(bot);const X0=-4.6,X1=4.4;bot.position.set(X0,.3,1);
  const cubes=Array.from({length:6},(_,i)=>{const m=add(s,box(.36,.36,.36,.09),C.blue);m.visible=false;return m});
  const cam=new T.PerspectiveCamera(20,4,.1,100);const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let from=X0,to=X0,t0=0,dur=0,hop=0,raf=0,conf=[],last=0,look=0,lookY=0,time=2,lastDraw=0;
  function pose(dt){time+=dt;const x=bot.position.x,h=hop?Math.min(1,(performance.now()-hop)/620):1,j=Math.sin(h*Math.PI);if(h>=1)hop=0;
    bot.position.y=.3+Math.sin(time*2)*.07+j*.75;bot.rotation.y=j?h*Math.PI*2:0;
    const k=Math.min(1,dt*7);bot.head.rotation.y+=(look*.7-bot.head.rotation.y)*k;bot.head.rotation.x+=(lookY*.25-bot.head.rotation.x)*k;
    const b=time%4.2<.13?.12:1;bot.head.eyes.forEach(e=>e.scale.y=b);
    bot.arms.forEach((a,i)=>{const e=i?1:-1;a.rotation.z=e*(.35+Math.sin(time*2+i)*.08+j*2)});if(time%9<1.6)bot.arms[1].rotation.z=2.3+Math.sin(time*11)*.3;
    s.nodes.forEach((n,i)=>{const on=x>LX[n.l]-.9;n.material.emissiveIntensity+=((on?.6+Math.sin(time*2.4+i)*.15:0)-n.material.emissiveIntensity)*(dt?k:1)});
    s.pulses.forEach(p=>{let u=(time*.42+p.o)%1;const c=Math.floor(time*.42+p.o),q=s.links[(p.k+c*11)%s.links.length];p.position.lerpVectors(q[0],q[1],u);p.scale.setScalar(.5+Math.sin(u*Math.PI)*.6)});
    s.leds.forEach((l,i)=>l.material.emissiveIntensity=Math.sin(time*3+i*1.9)>0?.9:.15);
    cubes.forEach((c,i)=>{c.position.set(x-1.15-(i%3)*.5,.62+(i>2)*.55+Math.sin(time*2-i*.6)*.07,1);c.rotation.y=time*.5+i})}
  function fit(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;R.setSize(w,h,false);cam.aspect=w/h;
    const H=Math.max(5.3,20.4/cam.aspect);const d=H/2/Math.tan(cam.fov*Math.PI/360);const e=.3;cam.position.set(0,1.45+Math.sin(e)*d,Math.cos(e)*d);cam.lookAt(0,1.45,0);cam.updateProjectionMatrix();draw()}
  function draw(){R.render(s,cam)}
  // lively while the board is in use, still when the window is in the background
  const awake=()=>!calm&&!document.hidden&&document.hasFocus();
  function tick(now){raf=0;const busy=dur||hop||conf.length;if(!busy&&now-lastDraw<32){if(awake())go();return}
    const dt=Math.min(.06,(now-lastDraw)/1000);lastDraw=now;
    if(dur){const p=Math.min(1,(now-t0)/dur),e=p<.5?4*p*p*p:1-(-2*p+2)**3/2;bot.position.x=from+(to-from)*e;bot.rotation.z=-Math.sin(p*Math.PI)*.16*Math.sign(to-from);if(p>=1)dur=0}
    conf=conf.filter(c=>{c.v.y-=7*dt;c.position.addScaledVector(c.v,dt);c.rotation.x+=5*dt;c.rotation.y+=7*dt;if(c.position.y<0){s.remove(c);return false}return true});
    pose(dt);draw();if(dur||hop||conf.length||awake())go()}
  function go(){if(!raf)raf=requestAnimationFrame(tick)}
  const kick=go;addEventListener('focus',go);document.addEventListener('visibilitychange',go);
  addEventListener('pointermove',e=>{const b=canvas.getBoundingClientRect(),bx=b.left+b.width*(.5+bot.position.x/20.4);look=Math.max(-1,Math.min(1,(e.clientX-bx)/420));lookY=Math.max(-1,Math.min(1,(e.clientY-b.top-b.height*.5)/300))});
  pose(0);
  new ResizeObserver(fit).observe(canvas);fit();
  canvas.addEventListener('click',()=>{if(!calm){hop=performance.now();kick()}});
  return{icons,update(f,load,instant){cubes.forEach((c,i)=>{c.visible=i<load.length;if(load[i])c.material=mat(({dpr:C.blue,cash:C.gold,move:C.coral,note:0xff7ab8})[load[i]]||0x22c3ee)});
      const x=X0+f*(X1-X0);if(Math.abs(x-to)>.01){from=bot.position.x;to=x;if(instant||calm){bot.position.x=x;dur=0}else{t0=performance.now();dur=700+Math.abs(to-from)*170}}if(calm||instant){pose(0);draw()}go()},
    party(){if(calm)return;const cs=[C.yellow,0x22c3ee,0xff5fa8,C.violet,C.white],g=box(.16,.16,.05,.02);for(let i=0;i<60;i++){const m=new T.Mesh(g,mat(cs[i%5]));m.position.set(6.4,3,.2);m.v=new T.Vector3((Math.random()-.5)*7,2+Math.random()*3.5,Math.random()*2.5);s.add(m);conf.push(m)}hop=performance.now();go()}}}
