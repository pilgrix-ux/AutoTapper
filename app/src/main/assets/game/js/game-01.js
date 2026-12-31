
const $=id=>document.getElementById(id);
{const C=THREE.ShaderChunk;C.lights_fragment_begin=C.lights_fragment_begin.replace('( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )','0')+`
#if NUM_DIR_LIGHTS==3 && defined(RE_Direct)
directLight.color=directionalLights[0].color;directLight.direction=directionalLights[0].direction;directLight.visible=true;
#if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS==3
float sh=1.;
#define CSM(i) if(all(greaterThan(vDirectionalShadowCoord[i].xyz,vec3(.02)))&&all(lessThan(vDirectionalShadowCoord[i].xyz,vec3(.98))))sh=getShadow(directionalShadowMap[i],directionalLightShadows[i].shadowMapSize,directionalLightShadows[i].shadowBias,directionalLightShadows[i].shadowRadius,vDirectionalShadowCoord[i]);else
CSM(0) CSM(1) CSM(2) {}
if(receiveShadow)directLight.color*=sh;
#endif
RE_Direct(directLight,geometry,material,reflectedLight);
#endif`}
const scene=new THREE.Scene();const sky=document.createElement('canvas');sky.width=2;sky.height=256;{const g=sky.getContext('2d'),r=g.createLinearGradient(0,0,0,256);r.addColorStop(0,'#0a74ff');r.addColorStop(.3,'#4fb8ff');r.addColorStop(.52,'#d4f5ff');r.addColorStop(1,'#d4f5ff');g.fillStyle=r;g.fillRect(0,0,2,256)}scene.background=new THREE.CanvasTexture(sky);
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.25));document.body.prepend(ren.domElement);
const cam=new THREE.PerspectiveCamera(60,1,.5,2400);
scene.add(new THREE.HemisphereLight(0xe4f3ff,0x756a5c,.75));
const sun=new THREE.DirectionalLight(0xfff0d0,1);sun.position.set(40,80,20);const suns=[sun,sun.clone(),sun.clone()];scene.add(...suns);
function fresnel(m){m.onBeforeCompile=p=>p.fragmentShader=p.fragmentShader.replace('#include <tonemapping_fragment>',`#ifdef USE_ENVMAP
vec3 vd=normalize(vViewPosition),rr=inverseTransformDirection(reflect(-vd,normal),viewMatrix);
gl_FragColor.rgb=mix(gl_FragColor.rgb,textureCube(envMap,vec3(flipEnvMap*rr.x,rr.yz)).rgb,.08+.92*pow(1.-abs(dot(normal,vd)),4.));
#endif
#include <tonemapping_fragment>`);return m}
const mat=c=>new THREE.MeshStandardMaterial({color:c});
function box(p,w,h,d,c,x,y,z){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);p.add(m);return m}

// city
box(scene,1200,1,1200,0x3d4461,0,-.5,0);
const blocks=[],solid=[];
const win=['#ff4d5e','#ffb800','#00c8d7','#7d52ff','#ff62c0','#2fd67a'].map((wall,n)=>{
  const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d');
  for(let u=0;u<4;u++)for(let w=0;w<4;w++){const X=u*64,Y=w*64,r=g.createLinearGradient(X,Y,X+64,Y+64);r.addColorStop(0,'#e8fbff');r.addColorStop(.5,wall);r.addColorStop(1,'#18305c');g.fillStyle=r;g.fillRect(X,Y,64,64);
    g.fillStyle=Math.random()<.1?'#ffe2a0':'#ffffff18';g.fillRect(X,Y,64,44);g.fillStyle='#14213d99';g.fillRect(X,Y+48,64,16);g.fillStyle='#eef4fa';g.fillRect(X,Y,3,64);g.fillRect(X,Y,64,3);g.fillRect(X,Y+47,64,2)}
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;return fresnel(new THREE.MeshStandardMaterial({map:t,roughness:.12,metalness:.45}))});
function shape(g,m,x,y,z,ru,rv){const uv=g.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*ru,uv.getY(i)*rv);const o=new THREE.Mesh(g,m);o.position.set(x,y,z);scene.add(o);return o}
function tower(x,z,w,h,y,m){shape(new THREE.BoxGeometry(w,h,w),m,x,y+h/2,z,w/9,h/8);box(scene,w+1.4,1,w+1.4,0xffffff,x,y+h+.5,z);
  for(let k=Math.random()*3|0;k>0;k--)box(scene,2+Math.random()*3,1.5,2+Math.random()*3,0x8b93a7,x+(Math.random()-.5)*w*.6,y+h+1.7,z+(Math.random()-.5)*w*.6);
  if(Math.random()<.25)box(scene,.35,9,.35,0xff4d2e,x,y+h+5,z)}
function sign(t,c,x,y,z){const cv=document.createElement('canvas');cv.width=512;cv.height=160;const g=cv.getContext('2d');g.fillStyle=c;g.fillRect(0,0,512,160);g.fillStyle='#fff';g.font='900 96px Arial';g.textAlign='center';g.fillText(t,256,115);
  for(const s of[-1,1]){const o=new THREE.Mesh(new THREE.PlaneGeometry(18,5.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv)}));o.position.set(x,y,z+s*17.6);if(s<0)o.rotation.y=Math.PI;scene.add(o)}}
const trees=[];
