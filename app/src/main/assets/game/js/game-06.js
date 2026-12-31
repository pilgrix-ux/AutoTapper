suns.forEach((l,i)=>{const e=[25,75,230][i],c=l.shadow.camera;l.castShadow=true;l.shadow.mapSize.set(1024,1024);l.shadow.bias=-.0004;l.shadow.normalBias=[.05,.15,.6][i];c.left=c.bottom=-e;c.right=c.top=e;c.far=700;c.updateProjectionMatrix();scene.add(l.target)});
scene.traverse(o=>{if(o.isMesh&&!o.material.isMeshBasicMaterial&&!o.material.isShaderMaterial){o.receiveShadow=true;o.castShadow=o.geometry!==tileGeo}});
const marks=new THREE.InstancedMesh(new THREE.BoxGeometry(.35,.02,1.6),new THREE.MeshBasicMaterial({color:0x15171c,transparent:true,opacity:.6}),300),mo=new THREE.Object3D();marks.frustumCulled=false;mo.position.y=-9;mo.updateMatrix();for(let k=0;k<300;k++)marks.setMatrixAt(k,mo.matrix);scene.add(marks);
let mk=0;function skid(){for(const s of[-1,1]){mo.position.set(x-Math.sin(a)*1.5+Math.cos(a)*s,.09,z-Math.cos(a)*1.5-Math.sin(a)*s);mo.rotation.y=va;mo.updateMatrix();marks.setMatrixAt(mk++%300,mo.matrix)}marks.instanceMatrix.needsUpdate=true}
const far=new THREE.InstancedMesh(new THREE.BoxGeometry(32,1,32),new THREE.MeshStandardMaterial(),blocks.length),fo=new THREE.Object3D(),col=new THREE.Color();
blocks.forEach((q,k)=>far.setColorAt(k,col.set([0xff4d5e,0xffb800,0x00c8d7,0x7d52ff,0xff62c0,0x2fd67a][k*7%6])));far.frustumCulled=false;scene.add(far);
function cull(){if(Math.hypot(x-farX,z-farZ)<15)return;farX=x;farZ=z;orbs.forEach(o=>o.visible=Math.hypot(o.position.x-x,o.position.z-z)<230);blocks.forEach((q,k)=>{const near=Math.hypot(q.x-x,q.z-z)<230;for(const o of q.objs)o.visible=near;fo.position.set(q.x,q.h/2,q.z);fo.scale.set(near?0:1,near?0:q.h,near?0:1);fo.updateMatrix();far.setMatrixAt(k,fo.matrix)});far.instanceMatrix.needsUpdate=true}
function sound(){if(!audio)return;if(!hum){hum=audio.createOscillator();hum.type='sawtooth';const f=audio.createBiquadFilter();f.frequency.value=420;vol=audio.createGain();vol.gain.value=0;hum.connect(f).connect(vol).connect(audio.destination);hum.start()}
  hum.frequency.value=(mode==='car'?55:35)+v*1.4;vol.gain.value=mode?Math.min(.07,v*.0009):0}
const ribbons=[[-1,0x00f0ff],[1,0xff2fd0]].map(([s,c])=>{const g=new THREE.BufferGeometry(),p=new Float32Array(180),I=[];for(let i=0;i<29;i++){const n=i*2;I.push(n,n+1,n+2,n+1,n+3,n+2)}
  g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(I);const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:c,transparent:true,opacity:.8,side:THREE.DoubleSide,depthWrite:false}));m.frustumCulled=false;scene.add(m);return{s,p,m,h:[]}});
function trails(isCar){for(const r of ribbons){const w=isCar?.95:.42,back=isCar?2.4:.3;
  r.h.unshift([x+Math.cos(a)*r.s*w-Math.sin(a)*back,y+(isCar?.95:1.25),z-Math.sin(a)*r.s*w-Math.cos(a)*back]);if(r.h.length>30)r.h.pop();
  r.m.visible=!!mode&&v>12;for(let i=0;i<30;i++){const q=r.h[i]||r.h[r.h.length-1],t=.24*(1-i/29);r.p.set([q[0],q[1]+t,q[2],q[0],q[1]-t,q[2]],i*6)}
  r.m.geometry.attributes.position.needsUpdate=true}}
function pop(t){const e=$('pop');e.textContent=t;e.style.opacity=1;clearTimeout(pop.id);pop.id=setTimeout(()=>e.style.opacity=0,900)}
function fx(dt,isCar){
  trails(isCar);
  cull();sound();for(const l of suns){l.target.position.set(x,0,z);l.position.copy(sunDir).multiplyScalar(300).add(l.target.position)}blur.uniforms.tm.value=performance.now()/1000;
  for(let i=0;i<N;i++){const p=P[i];if(p.l<=0)continue;p.l-=dt*1.6;p.v[1]-=6*dt;
    for(let k=0;k<3;k++){pPos[i*3+k]+=p.v[k]*dt}
    const f=Math.max(0,p.l);pCol.set([p.c.r*f,p.c.g*f,p.c.b*f],i*3)}
  pGeo.attributes.position.needsUpdate=pGeo.attributes.color.needsUpdate=true;
  if(!high){ren.setRenderTarget(null);ren.render(scene,cam);return}
  ren.getDrawingBufferSize(size);if(rt.width!==size.x||rt.height!==size.y)rt.setSize(size.x,size.y);
  blur.uniforms.s.value=mode?Math.min(1,Math.max(0,v-25)/80)*.09:0;
  if(dz.width!==size.x>>2||dz.height!==size.y>>2)dz.setSize(size.x>>2,size.y>>2);
  blur.uniforms.asp.value=cam.aspect;blur.uniforms.f.value=cam.position.distanceTo(mode==='car'?car.position:mode?runner.position:new THREE.Vector3(0,5,0));
  ren.setRenderTarget(dz);ren.render(scene,cam);ren.shadowMap.autoUpdate=false;ren.setRenderTarget(rt);ren.render(scene,cam);ren.shadowMap.autoUpdate=true;ren.setRenderTarget(null);ren.render(post,flat);
}
const shardMat=fresnel(new THREE.MeshStandardMaterial({color:0xbfefff,metalness:.6,roughness:.05,transparent:true,opacity:.85,side:THREE.DoubleSide,envMap:cubeRT.texture}));
const seeds=Array.from({length:34},()=>[(Math.random()-.5)*7,(Math.random()-.5)*6]);
