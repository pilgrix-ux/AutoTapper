const cells=seeds.map(p=>{let P=[[-3.5,-3],[3.5,-3],[3.5,3],[-3.5,3]];for(const q of seeds){if(q===p)continue;const nx=q[0]-p[0],ny=q[1]-p[1],m=(nx*(p[0]+q[0])+ny*(p[1]+q[1]))/2,out=[];
  P.forEach((A,i)=>{const B=P[(i+1)%P.length],da=A[0]*nx+A[1]*ny-m,db=B[0]*nx+B[1]*ny-m;if(da<=0)out.push(A);if(da*db<0){const f=da/(da-db);out.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f])}});P=out}
  return{p,g:new THREE.ShapeGeometry(new THREE.Shape(P.map(v=>new THREE.Vector2(v[0]-p[0],v[1]-p[1]))))}});
const shards=[0,1,2].flatMap(()=>cells.map(c=>{const m=new THREE.Mesh(c.g,shardMat);m.visible=false;m.userData={p:c.p,l:0};scene.add(m);return m}));let burst=0;
function shatter(px,py,pz,nx,nz){const b=burst++%3;shards.slice(b*cells.length,(b+1)*cells.length).forEach(m=>{const[u,w]=m.userData.p,k=4+Math.random()*10;m.position.set(px+nz*u,py+w,pz+nx*u);m.rotation.set(0,Math.atan2(nx,nz),0);m.visible=true;
  m.userData.l=3;m.userData.v=[nx*k+nz*u*2,w*2+Math.random()*6,nz*k+nx*u*2];m.userData.r=[Math.random()*8-4,Math.random()*8-4]})}
function debris(dt){for(const m of shards){const d=m.userData;if(d.l<=0)continue;d.l-=dt;d.v[1]-=30*dt;m.position.x+=d.v[0]*dt;m.position.y+=d.v[1]*dt;m.position.z+=d.v[2]*dt;m.rotation.x+=d.r[0]*dt;m.rotation.z+=d.r[1]*dt;
  if(m.position.y<.6){m.position.y=.6;d.v=d.v.map(n=>n*.4);d.v[1]=Math.abs(d.v[1]);d.r=[0,0];m.rotation.set(-1.57,0,0)}m.scale.setScalar(Math.min(1,d.l));m.visible=d.l>0}}
window.createImageBitmap=undefined;
const ph={value:0},amp={value:0},shell=new THREE.Group(),hero=new THREE.Group(),front=[],bodies=[],RO=[0,0],PI=[0,0],HV=[0,0];
let pv=0,py=0,gear=1,shift=0,damage=0;
function spring(s,t,dt){s[1]+=((t-s[0])*90-s[1]*9)*dt;return s[0]+=s[1]*dt}
for(const g of[runner,car]){g.children.forEach(c=>c.visible=false);const sh=part(g,new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.35,depthWrite:false}),0,.03,0);sh.rotation.x=-Math.PI/2;sh.scale.set(g===car?1.3:.6,g===car?2.6:.6,1)}
hero.position.y=1.3;runner.add(hero);car.add(shell);wheels.length=0;
function bake(root){root.updateMatrixWorld(true);const out=[];root.traverse(o=>{if(!o.isMesh)return;const g=new THREE.BufferGeometry();
  for(const[n,t]of Object.entries(o.geometry.attributes)){const k=t.itemSize,a=new t.array.constructor(t.count*k),f=['getX','getY','getZ','getW'];for(let i=0;i<t.count;i++)for(let c=0;c<k;c++)a[i*k+c]=t[f[c]](i);g.setAttribute(n,new THREE.BufferAttribute(a,k,t.normalized))}
  g.setIndex(o.geometry.index?Array.from(o.geometry.index.array):[...Array(g.attributes.position.count).keys()]);g.applyMatrix4(o.matrixWorld);
  const m=o.material;if(m.map)m.map.encoding=THREE.LinearEncoding;m.envMap=cubeRT.texture;m.side=THREE.DoubleSide;out.push(new THREE.Mesh(g,m))});return out}
function load(url,done){fetch(url).then(r=>{if(!r.ok)throw new Error('Could not load '+url+' ('+r.status+')');return r.arrayBuffer()}).then(b=>new THREE.GLTFLoader().parse(b,'',g=>done(bake(g.scene)),e=>{throw e})).catch(e=>{const d=document.createElement('pre');d.style.cssText='position:fixed;inset:0;z-index:100;background:#c00;color:#fff;padding:16px;white-space:pre-wrap';d.textContent='Game asset error: '+e.message;document.body.append(d);console.error(e)})}
load('models/runner.glb',list=>{for(const o of list){o.geometry.translate(0,1,0).scale(1.35,1.35,1.35);o.position.y=-1.3;o.frustumCulled=false;
  o.material.onBeforeCompile=p=>{p.uniforms.ph=ph;p.uniforms.amp=amp;p.vertexShader='uniform float ph,amp;\n'+p.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
float sd=sign(position.x),arm=step(.42,abs(position.x))*step(.95,position.y),leg=(1.-arm)*(1.-smoothstep(1.2,1.5,position.y));
float K=amp*max(0.,-cos(ph)*sd)*1.5*leg*(1.-smoothstep(.62,.82,position.y));
vec2 q=transformed.yz-vec2(.72,0.);transformed.yz=mat2(cos(K),sin(K),-sin(K),cos(K))*q+vec2(.72,0.);
float A=sin(ph)*sd*amp*(leg-arm*.8*smoothstep(0.,.5,2.1-position.y)),h=mix(1.35,2.1,arm);
q=transformed.yz-vec2(h,0.);transformed.yz=mat2(cos(A),sin(A),-sin(A),cos(A))*q+vec2(h,0.);`)};hero.add(o)}});
const WZ=[1.41,-1.36],inWheel=(x,y,z)=>Math.abs(x)>.7&&WZ.some(w=>Math.hypot(y-.35,z-w)<.38);
