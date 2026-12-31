for(let i=-9;i<9;i++)for(let j=-9;j<9;j++){
  const x=(i+.5)*60,z=(j+.5)*60,type=((i*3+j*5)%5+5)%5,m=win[Math.random()*6|0],h=14+Math.random()*30+Math.max(0,1-Math.hypot(x,z)/330)*40;
  box(scene,40,.3,40,0xe6e2d8,x,.15,z);blocks.push({x,z,h:type?h:1,n0:scene.children.length-1});
  for(const u of[-18.7,0,18.7])for(const w of[-18.7,0,18.7])if(u||w)trees.push([x+u,z+w]);
  if(type===0){box(scene,33,.7,33,0x52e645,x,.3,z);shape(new THREE.CylinderGeometry(7,8,1.6,24),mat(0xffffff),x,1.2,z,1,1);shape(new THREE.CylinderGeometry(6,6,.3,24),mat(0x35b8ff),x,2.1,z,1,1);
    for(let k=0;k<8;k++)trees.push([x+Math.cos(k*.785)*13,z+Math.sin(k*.785)*13]);continue}
  solid.push({x,z,h:60});
  if(type===1){for(const u of[-1,1])for(const w of[-1,1]){const s=10+Math.random()*14;tower(x+u*8.5,z+w*8.5,15.6,s,0,win[Math.random()*6|0]);box(scene,16.4,.6,16.4,0x2b3444,x+u*8.5,4,z+w*8.5)}}
  else if(type===2){tower(x,z,33,7,0,m);shape(new THREE.CylinderGeometry(12,13,h,28),win[Math.random()*6|0],x,7+h/2,z,8,h/8);shape(new THREE.CylinderGeometry(8,13,4,28),mat(0x39c6b0),x,9+h,z,1,1)}
  else{tower(x,z,33,h*.5,0,m);tower(x,z,26,h*.35,h*.5+1,m);tower(x,z,17,h*.3,h*.85+2,m)}
}
blocks.forEach((q,k)=>q.objs=scene.children.slice(q.n0,k+1<blocks.length?blocks[k+1].n0:scene.children.length));
{const n=trees.length,trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.25,.35,2.6,6),mat(0x8a5a35),n),
  crown=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1.6,0),mat(0x27d94a),n),o=new THREE.Object3D();
  trees.forEach(([x,z],k)=>{o.position.set(x,1.6,z);o.updateMatrix();trunk.setMatrixAt(k,o.matrix);o.position.y=3.8;o.updateMatrix();crown.setMatrixAt(k,o.matrix)});trunk.frustumCulled=crown.frustumCulled=false;scene.add(trunk,crown)}
function many(g,m,list){const im=new THREE.InstancedMesh(g,m,list.length),o=new THREE.Object3D();list.forEach(([x,y,z,ry],k)=>{o.position.set(x,y,z);o.rotation.y=ry||0;o.updateMatrix();im.setMatrixAt(k,o.matrix)});im.frustumCulled=false;scene.add(im);return im}
{const l=[];for(let r=-540;r<=540;r+=60)for(let t=-534;t<540;t+=12){if(Math.abs(((t%60)+60)%60)<12)continue;l.push([r,.04,t],[t,.04,r,Math.PI/2])}many(new THREE.BoxGeometry(.4,.05,5),new THREE.MeshStandardMaterial({color:0xffffff}),l)}
// hard surface models: bevelled panels, metal materials
const metal=(c,r=.3,m=.75)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:m});
const lit=c=>new THREE.MeshBasicMaterial({color:c});
function part(p,g,m,x=0,y=0,z=0){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
function extrude(pts,depth,r){const s=new THREE.Shape(pts.map(q=>new THREE.Vector2(q[0],q[1])));
  return new THREE.ExtrudeGeometry(s,{depth:depth-2*r,bevelSize:r,bevelThickness:r,bevelOffset:-r,bevelSegments:2})}
function bev(w,h,d,r=.07){const a=w/2,b=h/2;return extrude([[-a,-b],[a,-b],[a,b],[-a,b]],d,r).center()}
const armor=metal(0x0fb5a0),steel=metal(0xe6ecf5,.25),dark=metal(0x1b2340,.45),paint=metal(0xff4d2e,.18,.7),glass=metal(0x14264a,.05,.9);

const runner=new THREE.Group(),body=new THREE.Group(),legs=[],arms=[];
body.position.y=1.45;runner.add(body);
const soft=(c,r=.6)=>new THREE.MeshStandardMaterial({color:c,roughness:r}),hoodie=soft(0x1677ff),pants=soft(0x7a3cff),skin=soft(0xffc08a),hair=soft(0x4a2410),shoe=soft(0xff8a00,.35),white=soft(0xffffff,.4),black=lit(0x151515);
const ball=(p,r,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=part(p,new THREE.SphereGeometry(r,20,16),m,x,y,z);o.scale.set(sx,sy,sz);return o};
function joint(p,x,y){const g=new THREE.Group();g.position.set(x,y,0);p.add(g);return g}
const spin=joint(runner,0,1.3);body.position.y=.15;spin.add(body);
part(body,bev(.82,.9,.46,.16),hoodie,0,.48);part(body,bev(.5,.26,.08,.04),white,0,.34,.23);part(body,bev(.76,.2,.44,.08),pants,0,0);
const head=joint(body,0,.95);
part(head,bev(.72,.66,.64,.24),skin,0,.36);part(head,bev(.78,.24,.7,.11),hair,0,.68,-.02);part(head,bev(.6,.2,.2,.08),hair,0,.66,.3).rotation.z=.12;
for(const s of[-1,1]){ball(head,.085,white,s*.16,.4,.31,1,1.25,.5);ball(head,.045,black,s*.15,.39,.355,1,1.2,.5);ball(head,.15,shoe,s*.4,.38,0,.6,1,1)}
const grin=part(head,new THREE.TorusGeometry(.12,.025,8,16,Math.PI),black,0,.22,.325);grin.rotation.z=Math.PI;
