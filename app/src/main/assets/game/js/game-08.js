load('models/peugeot.glb',list=>{fallbackCarParts.forEach(o=>o.visible=false);const W=[];for(const x of[-.92,.92])for(const z of WZ){const g=new THREE.Group();g.position.set(x,.35,z);g.rotation.order='YXZ';car.add(g);W.push(g);wheels.push(g);if(z>0)front.push(g)}
  for(const o of list){const P=o.geometry.attributes.position,I=o.geometry.index.array,L=[[],[],[],[],[]];
    for(let i=0;i<I.length;i+=3){let x=0,y=0,z=0;for(let k=0;k<3;k++){x+=P.getX(I[i+k])/3;y+=P.getY(I[i+k])/3;z+=P.getZ(I[i+k])/3}
      L[inWheel(x,y,z)?(x>0?2:0)+(z>0?0:1):4].push(I[i],I[i+1],I[i+2])}
    L.forEach((l,n)=>{if(!l.length)return;const g=new THREE.BufferGeometry();for(const k in o.geometry.attributes)g.setAttribute(k,o.geometry.attributes[k]);g.setIndex(l);const m=new THREE.Mesh(g,o.material);m.frustumCulled=false;
      if(n<4){m.position.copy(W[n].position).negate();W[n].add(m)}else{shell.add(m);bodies.push({full:o.geometry,P,keep:P.array.slice()})}})}});
// crumple: push body vertices in around the impact
function dent(){damage=Math.min(1,damage+.15);const hx=(Math.random()-.5)*1.8;for(const b of bodies){const P=b.P;let hit=false;for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),d=Math.hypot(x-hx,y-.6,z-2.4);
  if(d<1.2&&!inWheel(x,y,z)){const k=(1.2-d)*.3*(.7+.3*Math.sin(x*23+y*31));P.setXYZ(i,x+(x-hx)*k*.15,y+Math.sin(x*17+z*13)*k*.2,z-k);hit=true}}
  if(hit){P.needsUpdate=true;b.full.computeVertexNormals()}}}
function repair(){damage=0;for(const b of bodies){b.P.array.set(b.keep);b.P.needsUpdate=true;b.full.computeVertexNormals()}}
$('ns').remove();
