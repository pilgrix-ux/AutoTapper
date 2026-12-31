function run(dt,isCar){
  const k=Math.min(1,v/18),air=y>fl+.1,f=Math.min(1,dt*18),t=performance.now()/1000;
  phase+=(v>1?Math.min(19,8+v*.17):0)*dt;
  legs.forEach(([hip,knee],i)=>{const q=phase+i*Math.PI,[sh,el]=arms[i],s=i?1:-1;
    ease(hip.rotation,'x',air?(i?.5:-1.1):-Math.sin(q)*1.15*k-.2*k,f);
    ease(knee.rotation,'x',air?1.5:(.15+.95*(1+Math.cos(q-.4)))*k+.04,f);
    ease(sh.rotation,'x',air?-2.3:Math.sin(q-.25)*1.45*k+.15*k,f);
    ease(sh.rotation,'z',s*(air?.6:.14+.05*Math.sin(t*2)*(1-k)),f);
    ease(el.rotation,'x',-(.2+k*(1.1+.5*Math.sin(q))),f);
  });
  ease(body.rotation,'x',(keys.b?.6:.36)*k,f);
  body.rotation.y=Math.sin(phase)*.25*k;body.rotation.z=Math.cos(phase)*.07*k;
  head.rotation.x=-body.rotation.x*.6;head.rotation.y=-body.rotation.y*.7;
  body.scale.y=1+Math.sin(t*2.5)*.02*(1-k);
  if(!isCar&&!air)runner.position.y=y+Math.abs(Math.sin(phase))*.08*k;
  flip=jumps===2&&air?Math.min(Math.PI*2,flip+dt*12):0;spin.rotation.x=flip;
}
const orbGeo=new THREE.OctahedronGeometry(1),orbMat=new THREE.MeshBasicMaterial({color:0xffcc00});
function place(o){const road=(Math.floor(Math.random()*19)-9)*60,t=Math.random()*1060-530;Math.random()<.5?o.position.set(road,1.8,t):o.position.set(t,1.8,road)}
const orbs=Array.from({length:320},()=>{const o=new THREE.Mesh(orbGeo,orbMat);place(o);scene.add(o);return o});
const trail=Array.from({length:36},()=>{const m=box(scene,.5,.25,1.6,0x12d6b8,0,-9,0);m.material=new THREE.MeshBasicMaterial({transparent:true});return m});
let ti=0,mode=null,x=0,z=0,y=0,vy=0,a=0,v=0,got=0,energy=1,phase=0,audio;
const keys={},stick={x:0,y:0};
let slow=0,wide=0,frames=0,spent=0,tuned=false,steer=0,va=0,pa=0,lean=0,shake=0,hum,vol,farX=1e9,farZ=1e9;
let yaw=0,pitch=.22,look=0,surge=0,jumps=0,held=false,fl=.07;
const turn=(f,t)=>Math.atan2(Math.sin(t-f),Math.cos(t-f));
function ding(){try{const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;o.frequency.setValueAtTime(660,t);o.frequency.exponentialRampToValueAtTime(1320,t+.1);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.15);o.connect(g).connect(audio.destination);o.start();o.stop(t+.16)}catch(e){}}
function show(m){mode=m;for(const k in keys)keys[k]=false;$('menu').style.display=m?'none':'flex';$('hud').style.display=$('pad').style.display=m?'flex':'none';}
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{try{audio=audio||new AudioContext();audio.resume()}catch(e){}x=z=y=v=vy=a=got=yaw=surge=va=pa=steer=0;repair();ribbons.forEach(r=>r.h.length=0);energy=1;show(b.dataset.c)});
$('back').onclick=()=>show(null);
document.querySelectorAll('[data-k]').forEach(b=>{
  const set=on=>{keys[b.dataset.k]=on;b.classList.toggle('on',on)};
  b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);set(true)};
  b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>set(false);
});
const joy=$('joy'),nub=$('nub'),cv=ren.domElement;let swipe=null,walk=null;
const drop=()=>{walk=null;stick.x=stick.y=0;nub.style.transform='';joy.style.left=joy.style.top=joy.style.bottom=''};
cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);
  if(mode&&e.clientX<innerWidth*.55&&!walk){walk=[e.pointerId,e.clientX,e.clientY];joy.style.left=e.clientX-68+'px';joy.style.top=e.clientY-68+'px';joy.style.bottom='auto'}
  else swipe=[e.pointerId,e.clientX,e.clientY]};
cv.onpointermove=e=>{
  if(walk&&walk[0]===e.pointerId){let X=(e.clientX-walk[1])/55,Y=(e.clientY-walk[2])/55;const n=Math.max(1,Math.hypot(X,Y));X/=n;Y/=n;
    stick.x=Math.abs(X)<.12?0:X;stick.y=-Y;nub.style.transform=`translate(${X*40}px,${Y*40}px)`}
  else if(swipe&&swipe[0]===e.pointerId){yaw-=(e.clientX-swipe[1])*.008;pitch=Math.max(.05,Math.min(1.1,pitch+(e.clientY-swipe[2])*.005));swipe=[e.pointerId,e.clientX,e.clientY];look=1.2}};
cv.onpointerup=cv.onpointercancel=cv.onlostpointercapture=e=>{if(walk&&walk[0]===e.pointerId)drop();if(swipe&&swipe[0]===e.pointerId)swipe=null};
const map={ArrowLeft:'l',a:'l',ArrowRight:'r',d:'r',ArrowUp:'g',w:'g',ArrowDown:'s',s:'s',Shift:'b',' ':'j'};
for(const [ev,on] of[['keydown',true],['keyup',false]])addEventListener(ev,e=>{const k=map[e.key]||map[e.key.toLowerCase()];if(k&&mode){keys[k]=on;e.preventDefault()}});
function resize(){const w=innerWidth,h=document.body.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();
let last=performance.now();
