for(const s of[-1,1]){
  const hip=joint(spin,s*.2,.15);part(hip,bev(.32,.72,.32,.13),pants,0,-.32);const knee=joint(hip,0,-.68);part(knee,bev(.28,.62,.28,.12),pants,0,-.28);
  part(knee,bev(.36,.24,.58,.11),shoe,0,-.62,.12);part(knee,bev(.38,.08,.6,.035),white,0,-.73,.12);legs.push([hip,knee]);
  const sh=joint(body,s*.55,.8);part(sh,bev(.27,.52,.27,.12),hoodie,0,-.2);const el=joint(sh,0,-.44);part(el,bev(.23,.46,.23,.1),hoodie,0,-.18);ball(el,.14,skin,0,-.45,0);arms.push([sh,el]);
}
const car=new THREE.Group(),wheels=[];
function loft(keys,ring,m){const P=[],I=[],S=64,a0=keys[0][0],a1=keys[keys.length-1][0];let R;
  for(let i=0;i<=S;i++){const z=a0+(a1-a0)*i/S;let k=1;while(k<keys.length-1&&keys[k][0]<z)k++;const A=keys[k-1],B=keys[k],f=(z-A[0])/(B[0]-A[0]);
    const half=ring(z,...A.slice(1).map((q,n)=>q+(B[n+1]-q)*f)),all=half.concat(half.slice(1,-1).reverse().map(([u,w])=>[-u,w]));R=all.length;for(const [u,w] of all)P.push(u,w,z)}
  for(let i=0;i<S;i++)for(let j=0;j<R;j++){const q=i*R+j,n=i*R+(j+1)%R;I.push(q,q+R,n,n,q+R,n+R)}
  for(let j=1;j<R-1;j++)I.push(0,j,j+1,S*R,S*R+j+1,S*R+j);
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setIndex(I);g.computeVertexNormals();m.side=THREE.DoubleSide;return part(car,g,m).geometry}
const hullGeo=loft([[-2.45,.95,.85,1.05],[-2,1.1,.95,1.15],[-1.4,1.13,1,1.15],[-.4,.99,.85,1.07],[.6,1,.82,1.02],[1.5,1.11,.86,.94],[2.1,1.02,.68,.78],[2.45,.82,.48,.54]],
  (z,w,s,t)=>{const d=Math.min(Math.abs(z-1.5),Math.abs(z+1.5)),b=d<.6?.5+Math.sqrt(.36-d*d):.34;
    return[[0,t],[w*.55,Math.max(t-.02,b+.08)],[w*.9,Math.max((t+s)/2,b+.09)],[w,Math.max(s,b+.04)],[w*.98,b],[w*.62,.34],[0,.34]]},paint);
const intact=hullGeo.attributes.position.array.slice();
function dent(){const q=hullGeo.attributes.position,hx=(Math.random()-.5)*1.8;for(let i=0;i<q.count;i++){const d=Math.hypot(q.getX(i)-hx,q.getZ(i)-2.45);
  if(d<1.3){const k=(1.3-d)*.22*(.7+.3*Math.sin(q.getX(i)*23+q.getY(i)*31));q.setZ(i,Math.max(1.5,q.getZ(i)-k));q.setY(i,q.getY(i)-k*.2)}}q.needsUpdate=true;hullGeo.computeVertexNormals()}
function repair(){hullGeo.attributes.position.array.set(intact);hullGeo.attributes.position.needsUpdate=true;hullGeo.computeVertexNormals()}
loft([[-1.55,.66,1.12],[-.9,.84,1.52],[-.3,.86,1.66],[.3,.82,1.54],[1.1,.72,1.03]],(z,w,t)=>[[0,t],[w*.5,t-.02],[w*.72,t-.1],[w,1.06],[w*.9,.98],[0,.98]],glass);
part(car,bev(.95,.05,.55,.02),paint,0,1.67,-.32);
part(car,bev(2.3,.06,.4,.02),dark,0,1.45,-2.25);part(car,bev(2.2,.1,.5,.04),dark,0,.34,2.25);part(car,bev(1.8,.25,.2,.06),dark,0,.5,-2.42);
for(const x of[-.55,.55]){part(car,bev(.08,.35,.15,.02),dark,x*1.3,1.27,-2.25);part(car,bev(.42,.06,.25,.02),lit(0xf2feff),x*1.05,.66,2.3).rotation.x=.35;part(car,bev(.7,.06,.08,.02),lit(0xff1f3d),x,.9,-2.47);
  part(car,new THREE.CylinderGeometry(.1,.1,.2,14),steel,x*.8,.48,-2.52).rotation.x=Math.PI/2;part(car,bev(.28,.13,.18,.05),paint,x*2.15,1.2,.75)}
for(const x of[-1,1])for(const z of[-1.5,1.5]){const g=joint(car,x,.5);g.position.z=z;
  part(g,new THREE.TorusGeometry(.36,.14,16,32),soft(0x0d0e10,.95)).rotation.y=Math.PI/2;
  part(g,new THREE.CylinderGeometry(.25,.25,.2,24),dark).rotation.z=Math.PI/2;
  for(let s=0;s<10;s++)part(g,bev(.25,.5,.035,.01),steel).rotation.x=s*Math.PI/5;
  wheels.push(g)}
scene.add(runner,car);
const blob=part(scene,new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:0,transparent:true,opacity:.3,depthWrite:false}),0,.09,0);blob.rotation.x=-Math.PI/2;

let flip=0;
const ease=(o,k,t,f)=>o[k]+=(t-o[k])*f;
