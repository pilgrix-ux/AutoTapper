// displacement mapping: raised paving and mountains
function heightTex(draw){const c=document.createElement('canvas');c.width=c.height=256;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)}
const paving=heightTex(g=>{g.fillStyle='#222';g.fillRect(0,0,256,256);for(let i=0;i<8;i++)for(let j=0;j<8;j++){const v=150+Math.random()*105|0;g.fillStyle=`rgb(${v},${v},${v})`;g.fillRect(i*32+3,j*32+3,26,26)}});
const hills=heightTex(g=>{g.fillStyle='#000';g.fillRect(0,0,256,256);for(let i=0;i<150;i++){const q=Math.random()*6.283,d=96+Math.random()*30,x=128+Math.cos(q)*d,y=128+Math.sin(q)*d,r=8+Math.random()*16,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.6)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,2*r,2*r)}});
const tileGeo=new THREE.PlaneGeometry(40,40,24,24),tileMat=new THREE.MeshStandardMaterial({color:0xd9d3c6,map:paving,displacementMap:paving,displacementScale:.35,bumpMap:paving,bumpScale:.3});
for(const q of blocks){const t=part(scene,tileGeo,tileMat,q.x,.2,q.z);t.rotation.x=-Math.PI/2;q.objs.push(t)}
part(scene,new THREE.PlaneGeometry(2400,2400,128,128),new THREE.MeshStandardMaterial({color:0x5a9e6a,flatShading:true,displacementMap:hills,displacementScale:190}),0,-1.2,0).rotation.x=-Math.PI/2;

// street lamps
{const P1=[],B=[];for(let i=-9;i<=9;i++)for(let j=-9;j<=9;j++){P1.push([i*60+9.4,4.5,j*60+9.4]);B.push([i*60+9.4,9,j*60+9.4])}
many(new THREE.CylinderGeometry(.15,.2,9,6),dark,P1);many(new THREE.BoxGeometry(1,.5,1),lit(0xfff4d6),B)}

// particle system
const N=600,pPos=new Float32Array(N*3).fill(-99),pCol=new Float32Array(N*3),P=Array.from({length:N},()=>({l:0,v:[0,0,0],c:new THREE.Color()}));
const pGeo=new THREE.BufferGeometry();pGeo.setAttribute('position',new THREE.BufferAttribute(pPos,3));pGeo.setAttribute('color',new THREE.BufferAttribute(pCol,3));
const dot=heightTex(g=>{const r=g.createRadialGradient(128,128,0,128,128,128);r.addColorStop(0,'#fff');r.addColorStop(1,'#000');g.fillStyle=r;g.fillRect(0,0,256,256)});
const pts=new THREE.Points(pGeo,new THREE.PointsMaterial({size:.35,map:dot,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));pts.frustumCulled=false;scene.add(pts);
let pi=0;
function emit(ex,ey,ez,c,n,s){for(let k=0;k<n;k++){const i=pi++%N,p=P[i];p.l=1;p.c.set(c);p.v=[(Math.random()-.5)*s,Math.random()*s*.6,(Math.random()-.5)*s];pPos.set([ex,ey,ez],i*3)}}

// motion blur: radial, grows with speed, hero stays sharp
const size=new THREE.Vector2();
const Target=ren.capabilities.isWebGL2?THREE.WebGLMultisampleRenderTarget:THREE.WebGLRenderTarget;
const rt=new Target(2,2),dz=new THREE.WebGLRenderTarget(2,2),post=new THREE.Scene(),flat=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
dz.depthTexture=new THREE.DepthTexture(2,2,THREE.UnsignedIntType);
const blur=new THREE.ShaderMaterial({uniforms:{t:{value:rt.texture},s:{value:0},tm:{value:0},z:{value:dz.depthTexture},f:{value:10},asp:{value:1}},depthTest:false,
  vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'uniform sampler2D t;uniform sampler2D z;uniform float s,tm,f,asp;varying vec2 u;void main(){vec2 d=u-vec2(.5,.45);d*=s*smoothstep(.08,.5,length(d));float l=1200./(2400.-texture2D(z,u).x*2399.5),k=smoothstep(f+30.,f+220.,l)+1.-smoothstep(f*.25,f*.6,l);vec3 c=vec3(0.);for(int i=0;i<16;i++){float n=float(i);c+=texture2D(t,u-d*n/15.+vec2(cos(n*2.4)/asp,sin(n*2.4))*sqrt(n/16.)*k*.009).rgb;}c/=16.;vec2 q=u-vec2(.5,.45);float n=fract(sin(floor(atan(q.y,q.x)*45.)+floor(tm*16.)*7.)*4375.85);c+=step(.88,n)*smoothstep(.25,.6,length(q))*s*4.;c*=1.-.3*smoothstep(.45,.85,length(q));gl_FragColor=vec4(c,1.);}'});
part(post,new THREE.PlaneGeometry(2,2),blur);
let high=true;
$('q').onclick=()=>{high=!high;$('q').textContent='Graphics: '+(high?'high':'low');suns.forEach(l=>l.castShadow=high);ren.setPixelRatio(high?Math.min(devicePixelRatio,1.25):1);resize()};
// reflections on the metal panels
const cubeRT=new THREE.WebGLCubeRenderTarget(256),cube=new THREE.CubeCamera(.5,500,cubeRT);
runner.visible=car.visible=false;cube.position.set(9,6,0);cube.update(ren,scene);
fresnel(paint);fresnel(glass);for(const m of[armor,steel,dark,paint,glass,...win]){m.envMap=cubeRT.texture;m.needsUpdate=true}

ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;const sunDir=new THREE.Vector3(40,80,25).normalize();
