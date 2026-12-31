function loop(now){
  requestAnimationFrame(loop);
  const raw=(now-last)/1000;last=now;let dt=Math.min(.05,raw);
  if(mode&&high&&!tuned){spent+=raw;if(++frames===90){tuned=true;if(spent/90>1/35)$('q').click()}}
  if(slow>0){slow-=dt;dt*=.4}
  const isCar=mode==='car';
  runner.visible=mode!=='car';car.visible=isCar;
  if(mode){
    const boost=keys.b&&energy>0;
    energy=Math.max(0,Math.min(1,energy+dt*(boost?-.35:.14)));
    const max=((isCar?52:27)+Math.min(got,40)*.4)*(boost?1.5:1)*(surge>0?1.5:1);surge-=dt;
    const jx=(keys.r?1:0)-(keys.l?1:0)+stick.x,throttle=Math.max(keys.g||boost?1:0,stick.y>.15?Math.min(1,stick.y*1.3):0,walk&&stick.y>-.3?1:0);
    fl=blocks.some(q=>Math.abs(x-q.x)<20&&Math.abs(z-q.z)<20)?.5:.07;
    const want=Math.max(-1,Math.min(1,jx));steer+=(want*(.4+.6*Math.abs(want))-steer)*Math.min(1,dt*(want?9:16));
    if(keys.s||stick.y<-.5)v=Math.max(0,v-(isCar?60:90)*dt);
    else if(throttle&&isCar){const gr=Math.min(6,1+(v/max*6|0));if(gr!==gear){gear=gr;shift=.12}shift-=dt;if(shift<=0)v=Math.min(max,v+dt*throttle*(34-gr*3)*Math.max(.15,1-v/max))*(1-damage*dt*.15)}
    else if(throttle)v+=(max*throttle-v)*Math.min(1,dt*(isCar?.9:2.2));
    else v*=Math.max(0,1-dt*(isCar?.7:3));
    a-=steer*(isCar?2.1*Math.min(1,v/8)/(1+v/90):2.6/(1+v/100))*dt;
    if(Math.abs(steer)<.08&&v>4){const d=turn(a,Math.round(a/1.5708)*1.5708);if(Math.abs(d)<.3)a+=d*Math.min(1,dt*2.5)}
    look-=dt;
    if(look<=0)yaw+=turn(yaw,a)*Math.min(1,dt*4.5);
    if(keys.j&&!held){if(y<=fl+.05){vy=22;jumps=1}else if(jumps<2){vy=22;jumps++;slow=.6;emit(x,y,z,0xffffff,25,10)}}
    held=keys.j;
    vy-=48*dt;y+=vy*dt;if(y<=fl){if(vy<-18){shake=.6;emit(x,fl+.3,z,0xd9d0bd,35,12)}y=fl;vy=0;jumps=0}
    const rate=turn(pa,a)/(dt||1);pa=a;lean+=(Math.max(-.3,Math.min(.3,isCar?rate*.05:-rate*.08*Math.min(1,v/30)))-lean)*Math.min(1,dt*8);
    const slip=turn(va,a),lim=(keys.b?18:34)/Math.max(v,8)*dt;va+=isCar?Math.max(-lim,Math.min(lim,slip*Math.min(1,dt*9))):slip*Math.min(1,dt*18);if(isCar)v*=1-Math.min(.5,Math.abs(slip))*dt*.5;
    if(isCar&&y<=fl+.05&&v>25&&Math.abs(turn(va,a))>.12){emit(x,.3,z,0xcfd3da,3,5);skid()}
    const steps=Math.ceil(v*dt)||1,r=isCar?1.8:.7;
    for(let s=0;s<steps;s++){
      x+=Math.sin(va)*v*dt/steps;z+=Math.cos(va)*v*dt/steps;
      for(const q of solid){
        const dx=x-q.x,dz=z-q.z,e=17.2+r;
        if(y<q.h&&Math.abs(dx)<e&&Math.abs(dz)<e){
          const sx=Math.abs(dx)>Math.abs(dz);if(sx)x=q.x+Math.sign(dx)*e;else z=q.z+Math.sign(dz)*e;
          const tan=sx?(Math.cos(va)>=0?0:Math.PI):(Math.sin(va)>=0?1.5708:-1.5708),hit=Math.abs(turn(va,tan));
          if(v>18&&hit>.7&&shake<.2){shake=1;if(isCar)dent();shatter(sx?q.x+Math.sign(dx)*17:x,y+3.2,sx?z:q.z+Math.sign(dz)*17,sx?Math.sign(dx):0,sx?0:Math.sign(dz));emit(x,y+1,z,0xffb347,40,14);v*=.75}
          a+=turn(a,tan)*.5;va=tan;
        }
      }
    }
    x=Math.max(-550,Math.min(550,x));z=Math.max(-550,Math.min(550,z));
    for(const o of orbs)if(Math.hypot(o.position.x-x,o.position.z-z)<3.2&&y<4){got++;if(got%5===0)pop("LEVEL UP!");energy=Math.min(1,energy+.15);emit(o.position.x,o.position.y,o.position.z,0xffcc33,30,14);place(o);ding()}
    if(v>35){const t=trail[ti++%trail.length];t.position.set(x-Math.sin(a)*2.6+(Math.random()-.5)*1.6,y+.5+Math.random()*2,z-Math.cos(a)*2.6);t.rotation.y=a;t.material.color.set(boost?0xff5a36:0x12d6b8);t.material.opacity=.8}
    $('spd').textContent=Math.round(v*3.6);$('info').textContent=(isCar?'Gear '+gear+' · damage '+Math.round(damage*100)+'% · ':'')+'Level '+(1+(got/5|0))+', '+got+' orbs';$('bar').style.width=energy*100+'%';
  }
  (isCar?car:runner).position.set(x,y,z);(isCar?car:runner).rotation.y=a;runner.rotation.z=lean;
  {const acc=(v-pv)/(dt||1),yr=turn(py,a)/(dt||1);pv=v;py=a;shell.rotation.z=spring(RO,Math.max(-.08,Math.min(.08,yr*v*.0022)),dt);shell.rotation.x=spring(PI,Math.max(-.05,Math.min(.05,-acc*.0015)),dt);shell.position.y=spring(HV,0,dt);if(y>fl+.5)HV[1]=-1.5;for(const w of front)w.rotation.y=-steer*.4}
  run(dt,isCar);debris(dt);ph.value=phase;amp.value=mode?Math.min(1,v/15)*.85:0;hero.rotation.x=flip;
  for(const w of wheels)w.rotation.x+=v*dt/.55;
  for(const o of orbs)o.rotation.y+=dt*3;
  for(const t of trail)t.material.opacity=Math.max(0,t.material.opacity-dt*2.5);
  if(mode){
    const d=(isCar?11:9)-Math.min(1,v/60)*1.6,c=Math.cos(pitch)*d;
    cam.position.set(x-Math.sin(yaw)*c,y+2.5+Math.sin(pitch)*d,z-Math.cos(yaw)*c);
    cam.lookAt(x,y+2.6,z);cam.rotateZ(steer*.06*Math.min(1,v/30));shake=Math.max(0,shake-dt*3);cam.position.x+=(Math.random()-.5)*shake*.25;cam.position.y+=(Math.random()-.5)*shake*.25;
    wide+=((keys.b&&energy>0?12:0)-wide)*Math.min(1,dt*4);cam.fov=60+Math.min(28,v*.4)+wide;
  }else{cam.position.set(Math.sin(now/6000)*60,45,70);cam.lookAt(0,5,0);cam.fov=60}
  cam.updateProjectionMatrix();fx(dt,isCar);
}
requestAnimationFrame(loop);
