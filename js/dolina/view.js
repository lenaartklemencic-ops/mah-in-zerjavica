Dolina.start=function(G){
  const T=THREE,$=id=>document.getElementById(id),stage=$('stage'),body=document.body;
  const {min,max,cos,sin,hypot,PI:pi,abs}=Math;
  const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',alpha:false,stencil:false});
  const optics=Dolina.light(T,renderer);
  const canvas=renderer.domElement,labels=document.createElement('canvas'),ctx=labels.getContext('2d');
  canvas.id='valley';canvas.setAttribute('aria-label','Dolina Jelše v 3D');labels.id='labels';
  stage.prepend(canvas,labels);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.065,230);
  scene.fog=new T.FogExp2(0xe4ddca,.032);
  const K=Dolina.kit(scene),land=Dolina.land(K,G,scene),plants=Dolina.grove(K,G,land);
  const dragon=Dolina.pozoj(K);
  const buildings=Dolina.buildings(K,G,land,plants.grove),actor=Dolina.actors(K,G,land,buildings),scenery=Dolina.scenery(K,G,land);
  const {ease,sat,V,add,color}=K,light=new T.DirectionalLight(0xffe6c1,2.1);
  const hemi=new T.HemisphereLight(0xdce9ff,0xb49571,1.42),fire=new T.PointLight(0xff922e,0,7.6,1.7);
  const sun=new V(),projected=new V(),forward=new V(),look=new V();
  scene.add(light,light.target,hemi,fire);
  for(const l of [light,hemi,fire])l.layers.enable(1);
  renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  let shadowAt=-1e6;
  const shadow=light.shadow;Object.assign(shadow.camera,{left:-14,top:14,right:14,bottom:-14,near:1,far:74});
  shadow.camera.updateProjectionMatrix();shadow.bias=-.00032;shadow.normalBias=.032;shadow.radius=2;
  const tiny=matchMedia('(pointer: coarse)').matches,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const names=['Varčno','Uravnoteženo','Visoko'];
  let choice=localStorage.getItem('mah-graphics')||'auto';
  const tiers=['eco','medium','high'];
  if(!tiers.includes(choice))choice='auto';
  let quality=choice==='auto'?1:tiers.indexOf(choice);
  let frame=0,avg=23,scoreTime=0,renderAt=-1e6,levelAt=0,scale=1,screenW=0,screenH=0,res=0;
  function option(name,defaultValue,low,high){
    const value=Number(localStorage.getItem('mah-'+name));
    return value>=low&&value<=high?value:defaultValue
  }
  let angle=0,pitch=option('pitch',14,5,50)*pi/180,zoom=option('zoom',5.95,3,10);
  let smoothPitch=pitch,aimHeight=0,rideWas=false,savedPitch=pitch,drag=null;
  let distance=zoom,menuWasOpen=true,lastScene='',clock=0,cloud=0;
  let lastX=0,lastZ=0,indoor=false,maze=false,viewRange=44,first=true,lost=false,disposed=false;
  const ac=new AbortController();
  function on(el,event,fn,opts={}){el.addEventListener(event,fn,{...opts,signal:ac.signal})}
  function detail(v){
    G.detail=quality=v;scale=1;screenW=0;
    light.castShadow=renderer.shadowMap.enabled=v>0;
    shadow.mapSize.setScalar(v===2?2048:1024);
    if(shadow.map){shadow.map.dispose();shadow.map=null}
    viewRange=[25,36,49][quality];
    avg=23;scoreTime=0;levelAt=performance.now();
  }
  detail(quality);
  function size(){
    const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight;
    if(screenW===w&&screenH===h&&res===scale)return;
    screenW=w;screenH=h;res=scale;
    const px=min(devicePixelRatio*(quality===2?1.18:1),Math.sqrt([410000,1024000,2520000][quality]/(w*h)))*scale;
    renderer.setSize(Math.round(w*px),Math.round(h*px),false);
    const d=min(devicePixelRatio,1.5);
    labels.width=w*d;labels.height=h*d;ctx.setTransform(d,0,0,d,0,0);
    camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  function adapt(now,elapsed){
    // Use real inter-frame times. Do not count menu throttling, hidden tabs or compilation spikes.
    if(choice!=='auto'||elapsed>2000||elapsed<1||now-levelAt<2400)return;
    avg=avg*.93+min(160,elapsed)*.07;scoreTime+=elapsed;
    if(scoreTime<2600)return;scoreTime=0;
    if(avg>52&&quality>0)detail(0);
    else if(avg>26&&scale>.82)scale=.81;
    else if(avg>31&&quality>0)detail(quality-1);
    else if(avg<20&&scale<1)scale=1;
    else if(avg<17.5&&quality<2&&!tiny&&now-levelAt>30000)detail(quality+1)
  }
  function settings(parent){
    const row=document.createElement('div');row.className='display-controls';
    row.innerHTML='<label>Kakovost 3D<select aria-label="Kakovost 3D"><option value="auto">Samodejno</option>'+tiers.map((k,i)=>'<option value="'+k+'">'+names[i]+'</option>').join('')+'</select></label><label>Zvok in glasba <input id="audioEnabled" type="checkbox"></label><label>Naklon kamere <input type="range" min="5" max="50" id="cameraPitch"></label><label>Razdalja kamere <input type="range" min="3" max="10" step=".05" id="cameraRange"></label><a href="legacy.html">Odpri izvirno 2D igro</a>';
    parent.querySelector('h3').after(row);
    const sound=$('audioEnabled'),slope=$('cameraPitch'),range=$('cameraRange');
    sound.checked=$('soundBtn').textContent==='♫';
    sound.onchange=()=>$('soundBtn').click();
    slope.value=Math.round(pitch*180/pi);range.value=zoom;
    slope.oninput=()=>{pitch=+slope.value*pi/180;localStorage.setItem('mah-pitch',slope.value)};
    range.oninput=()=>{zoom=+range.value;localStorage.setItem('mah-zoom',range.value)};
    const sel=row.querySelector('select');sel.value=choice;
    sel.onchange=()=>{choice=sel.value;localStorage.setItem('mah-graphics',choice);detail(choice==='auto'?1:tiers.indexOf(choice))}
  }
  const bagOpen=()=>body.classList.contains('bag-open');
  function toggleBag(){
    if(G.menu||G.map||G.dialogue||!$('questReward').classList.contains('hidden'))return;
    body.classList.toggle('bag-open');
    for(const k in G.keys)G.keys[k]=false;
  }
  on($('bagBtn'),'click',toggleBag);on($('bagClose'),'click',toggleBag);
  on(canvas,'wheel',e=>{
    if(G.menu||G.map||G.dialogue||bagOpen()||e.ctrlKey)return;
    e.preventDefault();
    zoom=max(3,min(10,zoom+e.deltaY*.005));
    localStorage.setItem('mah-zoom',String(zoom))
  },{passive:false});
  function tilt(delta){pitch=max(pi/36,min(pi/3.6,pitch+delta))}
  function storePitch(){
    if(savedPitch!==pitch){localStorage.setItem('mah-pitch',String(pitch*180/pi));savedPitch=pitch}
  }
  on(canvas,'pointerdown',e=>{
    if(e.button===2&&!G.menu&&!G.map&&!bagOpen()){
      drag=e.clientY;if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
    }
  });
  on(canvas,'pointermove',e=>{if(drag!==null){tilt((e.clientY-drag)*.004);drag=e.clientY}});
  on(canvas,'lostpointercapture',()=>{drag=null;storePitch()});
  on(window,'keyup',e=>{if(['ArrowUp','ArrowDown'].includes(e.key))storePitch()});
  on(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true});
  on(canvas,'webglcontextrestored',()=>{lost=false});
  $('continueBtn').textContent=sessionStorage.getItem('mah-save-current')?'Nadaljuj pot':'Začni pot';
  body.classList.add('three','at-menu');
  function reset(){plants.reset();flashes.length=0;lastScene='';first=true}
  const flightRange=()=>[61,73,82][quality];
  function see(x,z,pad){
    const dx=x-camera.position.x,dz=z-camera.position.z,along=dx*forward.x+dz*forward.z;
    if(along < -pad-max(3,(camera.position.y-look.y)*.55) || dx*dx+dz*dz>((G.state.ride?flightRange():viewRange)+pad)**2)return false;
    return abs(dx*forward.z-dz*forward.x)<pad+max(2,along*.63*camera.aspect+max(1,camera.position.y)*.65)
  }
  // Fade by omission only for geometry crossing the eye-to-hero segment.
  function occluded(x,z,r,h){
    const dx=camera.position.x-lastX,dz=camera.position.z-lastZ;
    const q=((x-lastX)*dx+(z-lastZ)*dz)/max(.001,dx*dx+dz*dz);
    if(q<-.08||q>1.4)return false;
    return (lastX+dx*q-x)**2+(lastZ+dz*q-z)**2<r*r&&(indoor?0:land.ground(x,z))+h>look.y+q*(camera.position.y-look.y)-.45
  }
  function point(x,y,z){
    projected.set(x,y,z).project(camera);
    if(projected.z<0||projected.z>=1||abs(projected.x)>1.1||abs(projected.y)>1.1)return false;
    projected.x=(projected.x+1)*screenW*.5;projected.y=(1-projected.y)*screenH*.5;
    return true
  }
  const placed=[];
  function visibleLabel(x,y,z){
    if(indoor)return true;
    const e=camera.position,dx=x-e.x,dz=z-e.z,dy=y-e.y;
    const n=Math.ceil(hypot(dx,dz)*3);
    if(n>60||plants.hides(x,y,z,e))return false;
    for(let i=1;i<n;i++){
      const t=i/n,a=e.x+dx*t,b=e.z+dz*t,h=e.y+dy*t;
      if(land.height(a,b)>h||buildings.wall(a,b,0,h))return false
    }
    return true
  }
  function caption(x,y,z,str,ink='#fff2ca',sz=15){
    if(!point(x,y,z)||!visibleLabel(x,y,z))return;
    const {x:u,y:v}=projected;
    ctx.font='600 '+sz+'px "Alegreya Sans", Georgia, serif';ctx.textAlign='center';
    const half=ctx.measureText(str).width/2;
    if(u<half+5||u>screenW-half-5||v<sz+8||placed.some(([a,b,r])=>abs(a-u)<r+half+7&&abs(b-v)<sz+5))return;
    placed.push([u,v,half]);ctx.lineWidth=3.1;ctx.strokeStyle='rgba(20,18,12,.76)';ctx.lineJoin='round';
    ctx.strokeText(str,u,v);ctx.fillStyle=ink;ctx.fillText(str,u,v)
  }
  function diamond(x,y,z,label){
    if(!point(x,y,z)||!visibleLabel(x,y,z))return;
    const {x:u,y:v}=projected;
    ctx.save();ctx.translate(u,v+sin(clock*3)*2);ctx.rotate(pi/4);
    ctx.strokeStyle='#ffdc86';ctx.fillStyle='#372916';ctx.lineWidth=1.5;ctx.fillRect(-6,-6,12,12);
    ctx.strokeRect(-6,-6,12,12);ctx.fillStyle='#ffdf95';ctx.fillRect(-2,-2,4,4);ctx.restore();
    if(label)caption(x,y+.33,z,label,'#ffe7a7',14)
  }
  let tracked;
  function questMark(o,x,y,z,d){
    const active=tracked?.id===o.id;
    if(!G.lore.current(o.id)&&!active)return false;
    if(d>8.6||!point(x,y,z)||!visibleLabel(x,y-.27,z))return false;
    const {x:u,y:v}=projected;
    ctx.save();ctx.translate(u,v+(reduce?0:3*sin(clock*2.7+x)));
    const k=d<5?1:.79;ctx.scale(k,k);
    ctx.rotate(pi/4);ctx.fillStyle=active?'#743e22':'#193032';ctx.strokeStyle=active?'#ffe6a1':'#d6b77b';ctx.lineWidth=1.65;
    ctx.fillRect(-10,-10,20,20);ctx.strokeRect(-10,-10,20,20);
    ctx.rotate(-pi/4);ctx.fillStyle='#ffde8c';ctx.font='bold 19px Georgia';ctx.textAlign='center';ctx.fillText('!',0,6);ctx.restore();
    return true
  }
  let rumbleAt=0,wet=false,lightning=-5;
  const rain=K.rand(715),motes=Array.from({length:470},()=>[rain(),rain(),rain()]);
  const flyGlow=document.createElement('canvas');flyGlow.width=flyGlow.height=48;
  const fc=flyGlow.getContext('2d'),fg=fc.createRadialGradient(24,24,0,24,24,24);
  for(const [at,c] of [[0,'#ffffe2'],[.11,'#ffee83'],[.24,'#ffce4d88'],[.52,'#d7c54539'],[1,'#cacf4500']])fg.addColorStop(at,c);
  fc.fillStyle=fg;fc.fillRect(0,0,48,48);
  function atmosphere(x,z,day){
    for(const [u,h,v] of buildings.fires){
      if(hypot(x-u,z-v)>13)continue;
      for(let j=0;j<21;j++){
        const f=(clock*.57+j*.819)%1;
        if(!point(u+sin(j*3+clock*2)*f*.28,h+.39+1.23*f,v+cos(j*8)*f*.24))continue;
        ctx.fillStyle='rgba(255,182,65,'+(1-f)+')';ctx.fillRect(projected.x,projected.y,1.4,2.4)
      }
    }
    for(const [u,h,v] of buildings.smoke){
      if(hypot(x-u,z-v)>24)continue;
      for(let j=0;j<7;j++){
        const f=(j/7+clock*.127)%1;
        if(!point(u+f*f*1.6,h+f*2.56,v+.16*sin(4*f+clock)))continue;
        const {x:a,y:b}=projected,s=(.12+.72*f)*screenH/max(3,hypot(x-u,z-v));
        const grad=ctx.createRadialGradient(a,b,0,a,b,s);grad.addColorStop(0,'rgba(189,187,172,'+(.3*(1-f))+')');grad.addColorStop(1,'#a8b2aa00');
        ctx.fillStyle=grad;ctx.fillRect(a-s,b-s,s*2,s*2)
      }
    }
    const storm=G.weather==='storm',raining=storm||G.weather==='rain';
    if(raining&&!G.menu){
      if(!wet)rumbleAt=clock+(storm?2.3:7.5);
      if(clock>=rumbleAt){
        if(!G.map&&!bagOpen())GameAudio.play('thunder');
        rumbleAt=clock+(storm?13:24)+rain()*13
      }
      if(storm&&rumbleAt-clock<.79&&rumbleAt-clock>.49&&clock-lightning>4)lightning=clock
    }
    wet=raining&&!G.menu;
    if(!G.state.settings.weatherFx)return;
    if(raining){
      const gust=(.119+.034*sin(clock*.81)),wind=clock*.129+.057*sin(clock*.8);
      for(let layer=0;layer<3;layer++){
        ctx.strokeStyle=['#d8e6eb3d','#dceaf461','#eefaff80'][layer];ctx.lineWidth=.63+.29*layer;ctx.beginPath();
        for(let i=layer;i<(quality?470:230);i+=3){
          const [u,v,w]=motes[i],speed=.74+.48*layer+w*.33;
          const a=((u+wind*speed)%1)*screenW,b=((v+clock*speed)%1)*screenH,len=(6+w*9+layer*5)*(storm?1.26:1);
          ctx.moveTo(a,b);ctx.lineTo(a+len*gust*screenW/screenH,b+len)
        }
        ctx.stroke()
      }
      if(quality>0)for(let i=0;i<64;i++){
        const [u,v,w]=motes[i],f=(clock*1.72+w)%1;
        if(f>.52)continue;
        const a=Math.floor(x/8)*8+u*20-6,b=Math.floor(z/8)*8+v*20-6;
        if(!point(a,land.ground(a,b)+.041,b))continue;
        ctx.strokeStyle='rgba(212,238,244,'+(.47-.87*f)+')';ctx.lineWidth=.92;
        ctx.beginPath();ctx.ellipse(projected.x,projected.y,1+f*10,.46+f*2.3,0,0,pi*2);ctx.stroke()
      }
      if(storm&&!reduce&&clock-lightning<.48){ctx.fillStyle='rgba(201,223,248,'+.115*(1-(clock-lightning)/.48)+')';ctx.fillRect(0,0,screenW,screenH)}
    }else{
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(let i=0;i<57;i++){
        const [u,v,w]=motes[i];
        if(!point(Math.floor(x/5)*5+u*18-6+sin(clock*.5+i),.86+w*2.8+cos(i+clock)*.28,Math.floor(z/5)*5+v*18-6))continue;
        const r=(.66+.34*sin(i*7+clock*(1.9+w)))*(.57+.43*w);
        const size=(7+10*r)*(1.36-.61*day);
        ctx.globalAlpha=r*(1-.64*day);ctx.drawImage(flyGlow,projected.x-size*.5,projected.y-size*.5,size,size)
      }
      ctx.restore()
    }
  }
  // Brief screen-space sparks anchored to the point of contact, including the last hit.
  const flashes=[];
  function impact(o){
    if(reduce)return;
    if(flashes.length===8)flashes.shift();
    const x=o.x/32,z=o.y/32;
    const h=o.type==='rock'?.46:o.type==='tree'?.73:o.type==='slime'?.38:o.type==='wolf'||o.type==='chicken'?.57:
      o.troll||o.type.endsWith('Troll')||o.type==='boss'?1.31:.87;
    flashes.push({x,z,h:land.ground(x,z)+h,born:clock,side:G.player.swingSide,material:o.type})
  }
  function sparks(){
    if(!flashes.length)return;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(let i=flashes.length-1;i>=0;i--){
      const f=flashes[i],u=(clock-f.born)/.255;
      if(u>=1||indoor||G.menu){flashes.splice(i,1);continue}
      if(!point(f.x,f.h,f.z))continue;
      const radius=min(54,screenH*.061);
      ctx.globalAlpha=(1-u)**1.45;
      for(let j=0;j<11;j++){
        const a=j*2.4+f.side*.34,r=radius*(.54+.43*sin(j*37))*(.2+1.6*u);
        const x=projected.x+cos(a)*r,y=projected.y+sin(a)*r+radius*.67*u*u;
        ctx.lineWidth=j%3?1.5:2.6;ctx.strokeStyle=f.material==='tree'?'#dca563':f.material==='rock'?'#a1e4ff':j%3?'#ffd777':'#ffaf53';
        ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+cos(a)*radius*.22*(1-u),y+sin(a)*radius*.22*(1-u));ctx.stroke()
      }
    }
    ctx.restore()
  }
  function draw(now,dt){
    if(lost)throw Error('WebGL context lost');
    const g=G.state,menu=G.menu,x=g.x/32,z=g.y/32,changed=g.scene!==lastScene;
    const elapsed=now-renderAt;
    if(!changed&&menu===menuWasOpen&&screenW===stage.clientWidth&&screenH===stage.clientHeight){
      if((menu||G.map||bagOpen())&&elapsed<(G.map||bagOpen()?180:65))return;
      if(!menu&&!G.map&&!bagOpen())adapt(now,elapsed)
    }
    if(menuWasOpen!==menu){
      body.classList.toggle('at-menu',menu);menuWasOpen=menu;
      if(menu)body.classList.remove('bag-open');if(!menu){first=false;$('continueBtn').textContent='Nadaljuj pot'}
    }
    renderAt=now;frame++;clock+=min(.13,elapsed/1000);K.time.value=reduce?0:clock;
    lastScene=g.scene;lastX=x;lastZ=z;indoor=g.scene!=='world';maze=!!G.lore.room();
    size();placed.length=0;ctx.clearRect(0,0,screenW,screenH);
    // The camera is directly behind the same heading used for walking and hits.
    const desired=-pi/2-g.dir,delta=desired-angle;
    const ride=g.ride,snap=changed||menu||reduce||!!ride!==rideWas;
    rideWas=!!ride;
    angle+=Math.atan2(sin(delta),cos(delta))*(snap?1:1-Math.exp(-7.8*dt));
    if(!menu&&!G.map&&!bagOpen()&&!G.dialogue)tilt((Number(!!G.keys.arrowdown)-Number(!!G.keys.arrowup))*dt*.68);
    smoothPitch+=(pitch-smoothPitch)*(snap?1:1-Math.exp(-10*dt));
    const y=indoor?0:land.ground(x,z);
    const panorama=menu&&first&&!indoor&&abs(x-17)<1.9&&abs(z-57)<2;
    const yaw=angle;
    const flightPitch=min(1.29,.168+.86*smoothPitch+.476*ease(13,31,aimHeight));
    const elevation=ride?.phase==='fly'?flightPitch:maze?.89+.39*smoothPitch:indoor?.398+.44*smoothPitch:smoothPitch;
    distance+=(zoom-distance)*(1-Math.exp(-dt*10));
    const length=ride?max(10.65,distance+6.6):maze?max(5.8,distance):indoor?max(4.8,distance):distance;
    const shake=G.shake&&g.settings.screenShake&&!reduce?G.shake*.004:0;
    const altitude=ride?ride.height+max(0,y-1)*.65:y;
    aimHeight+=(altitude-aimHeight)*(snap?1:1-Math.exp(-dt*(ride?3.5:12)));
    look.set(x,aimHeight+(ride?.57:indoor?.87:1.04)-G.player.stance*.19+(G.player.jumpHeight||0)*.22,z);
    camera.position.set(look.x+sin(yaw)*length*cos(elevation)+sin(clock*127)*shake,look.y+length*sin(elevation),look.z+cos(yaw)*length*cos(elevation));
    if(ride&&ride.phase!=='fly'&&!reduce){
      // A short chapter interlude, rendered live with the actual ridge, weather and rider.
      const k=ease(0,ride.phase==='mount'?1.9:1.26,ride.t),arc=yaw+(ride.phase==='mount'?1.61*(1-k):k*1.35);
      const blend=ride.phase==='mount'?k:1-k;
      const radius=10+(length*cos(flightPitch)-10)*blend;
      camera.position.set(x+sin(arc)*radius,look.y+1.27+(length*sin(flightPitch)-1.27)*blend,z+cos(arc)*radius);
    }
    if(panorama){
      camera.position.set(14.5+sin(clock*.083)*.34,2.16,60.9);
      look.set(16.16,1.96,53.79);
    }
    const vista=G.lore.look,kingScene=g.scene==='matjazCave'&&G.dialogue&&G.target?.kind==='chest';
    if(kingScene){
      const o=G.lore.room().goal;
      camera.position.set(o.x/32+.64,1.78,o.y/32+2.42);
      look.set(o.x/32,1.07,o.y/32)
    }
    if(vista){
      const [u,v]=vista.focus;
      camera.position.set(vista.x/32+(reduce?0:sin(clock*.16)*.69),land.ground(vista.x/32,vista.y/32)+3.13,vista.y/32+1.6);
      look.set(u,land.ground(u,v)+4.76,v)
    }
    if(!indoor)camera.position.y=max(camera.position.y,land.height(camera.position.x,camera.position.z)+.68);
    camera.lookAt(look);camera.updateMatrixWorld();camera.getWorldDirection(forward);
    forward.y=0;forward.normalize();

    const hour=G.hour,arc=(hour-6)*pi/12,day=ease(-.22,.19,sin(arc));
    const cloudTarget=G.weather==='sunny'?0:G.weather==='cloudy'?.55:.86;
    cloud+=(cloudTarget-cloud)*min(1,dt*.5);
    sun.set(-.37*cos(arc)+.64*sin(arc),.304+.79*abs(sin(arc)),-1+.55*sin(arc)).normalize();
    const dusk=1-ease(.02,.62,abs(sin(arc)));
    light.position.set(x,y,z).addScaledVector(sun,31);light.target.position.set(x,y,z);
    light.color.set(0xa6c8ff).lerp(color(0xfff0d7).lerp(color(0xffb661),dusk),day);
    light.intensity=indoor?1.12:(.43+day*3.47)*(1-cloud*.83);
    hemi.color.set(0x7794bc).lerp(color(0xe0eaff),day);
    hemi.intensity=indoor?1.94:.84+day*.8+cloud*.39;
    if(indoor){light.color.set(0xffc383);hemi.color.set(0xb0c3d6)}
    scene.fog.color.set(0x253b59).lerp(color(0xd5e0e1).lerp(color(0xffd498),dusk*.66),day).lerp(color(0x8e9ba2),cloud*.66);
    const range=ride?flightRange():viewRange;
    scene.fog.density=indoor?.013:((ride?1.18:1.24)+cloud*.62)/range;
    scene.background=indoor?color(0x101516):scene.fog.color;
    land.update(camera,sun,day,cloud,indoor,range);
    const nearestFire=indoor?null:buildings.fires.find(([u,h,v])=>hypot(x-u,z-v)<8);
    if(ride)fire.intensity=0;
    else if(nearestFire){
      fire.position.set(nearestFire[0],nearestFire[1]+.88,nearestFire[2]);fire.intensity=4.94+1.2*cos(clock*15)
    }else if(indoor&&!maze){
      const home=G.lore.known(g.scene)?.home;
      fire.position.set(home?19.22:15,1.35,home?10.3:5.52);fire.intensity=7.6+cos(clock*9)*.69
    }else if(indoor||day<.55){fire.position.set(x+.38,y+1.46,z+.5);fire.intensity=indoor?4.8:3.3}
    else fire.intensity=0;
    K.begin();const rooms=indoor?buildings.interior(g.scene,clock,camera.position,occluded):null;
    if(!indoor){
      tracked=G.questTarget();
      if(!ride)scenery.world(see,clock,actor,dt);
      plants.draw(x,z,quality,range,see,occluded);buildings.draw(see,occluded,clock,ride?0:quality,day,dusk,camera.position);
      if(!ride)for(const group of [G.npcs,G.enemies])for(const o of group){
        if(o.dead)continue;
        const u=o.x/32,v=o.y/32,d=hypot(u-x,v-z);
        if(d>[12,16,21][quality]||!see(u,v,1.1))continue;
        const enemy=group===G.enemies,h=land.ground(u,v)+actor(o,false,enemy,clock,dt,false);
        if(menu)continue;
        if(!enemy&&!vista&&!G.dialogue){
          const mark=questMark(o,u,h+.31,v,d);
          if(!mark&&G.target?.o===o&&d<1.78&&G.travelChoices>1)diamond(u,h+.35,v);
          if(d<3.25&&(mark||['bor','rok','usnjar'].includes(o.id)))caption(u,h+(mark?.68:.16),v,o.name,'#ffe8b7',15)
        }
        else if(enemy&&!o.passive&&d<5&&point(u,h+.13,v)&&visibleLabel(u,h,v)){
          const {x:a,y:b}=projected;ctx.fillStyle='#1f1815';ctx.fillRect(a-24,b,48,5);
          ctx.fillStyle='#c4553f';ctx.fillRect(a-23,b+1,46*sat(o.hp/o.max),3);
          if(o.elite)caption(u,h+.26,v,o.name,'#ffb886')
        }
      }
      if(!menu&&!vista&&!ride){
        const q=tracked,u=q.x/32,v=q.y/32,d=hypot(x-u,z-v);
        let marked=false;
        for(const o of G.lore.places){
          const a=o.x/32,b=o.y/32,r=hypot(a-x,b-z);
          if(r>14)continue;
          const h=land.ground(a,b)+({goat:2.33,green:2.22,oak:4,birch:3.26,loom:1.9}[o.shape]||1.46);
          const mark=questMark(o,a,h,b,r);
          if(o.id===q.id&&mark)marked=true;
          if(r<3.2&&(mark||o.shape==='ledge'))caption(a,h+.45,b,o.name,'#ffe7bf',15)
        }
        if(d<7.5&&!marked&&(!q.id||!G.npcs.includes(G.lore.known(q.id))||d>14))diamond(u,land.ground(u,v)+(d<4.4?2.36:2.08),v);
        const pick=G.target;
        if(pick?.kind==='resource'){
          const {x,y,type}=pick.o;
          const h=type==='tree'?1.25:type==='rock'?1:.61;
          if(hypot(q.x-x,q.y-y)>4)diamond(x/32,land.ground(x/32,y/32)+h,y/32)
        }
        for(const portal of G.portals){
          const a=portal.x/32,b=portal.y/32;
          if(G.target?.o===portal&&hypot(a-x,b-z)<1.76)caption(a,land.ground(a,b)+1.62,b,portal.name,'#ffde90',14)
        }
      }
    }else{
      scenery.room(g.scene,rooms.goal,clock,actor,dt,camera.position);
      if(!menu&&g.scene==='kresnikInn')for(const o of G.lore.inn)diamond(o.x/32,1.67,o.y/32,o.id==='cards'?'Remi':'Pult');
      const king=g.scene==='matjazCave',home=G.lore.known(g.scene)?.home;
      if(!menu&&!kingScene&&(!maze||hypot(rooms.goal.x/32-x,rooms.goal.y/32-z)<3)&&(!g.chests[g.scene]||king||home))diamond(rooms.goal.x/32,king?2.12:1.12,rooms.goal.y/32,king?'Kralj Matjaž':home?'Ognjišče':'Skrinja');
      if(!kingScene&&hypot(rooms.exit.x/32-x,rooms.exit.y/32-z)>1.65&&(!maze||hypot(rooms.exit.x/32-x,rooms.exit.y/32-z)<3))caption(rooms.exit.x/32,.45,rooms.exit.y/32,'Izhod')
    }
    if(!vista&&!kingScene)actor(g,true,false,clock,dt,indoor,ride?dragon(g,aimHeight,clock):null);
    if(!ride)for(const o of G.loot){
      if(o.taken||o.scene!==g.scene||hypot(o.x-g.x,o.y-g.y)>360)continue;
      const u=o.x/32,v=o.y/32,h=indoor?0:land.ground(u,v);
      add(buildings.coffer,u,h+.12+sin(clock*3+o.bob)*.052,v,clock,.34);
      if(!menu)diamond(u,h+.63,v)
    }
    K.end();
    // A cached shadow matrix and map remain paired until the next light pass.
    renderer.shadowMap.needsUpdate=quality>0&&(!shadow.map||changed||now-shadowAt>=(quality===2?32:48));
    if(renderer.shadowMap.needsUpdate)shadowAt=now;
    renderer.info.reset();
    land.reflectWater(renderer,camera,ride?0:quality,x,z,now);
    optics.draw(scene,camera,quality,sun,day,dusk,cloud,indoor);
    if(!indoor&&!ride)atmosphere(x,z,day);
    sparks();
    for(const o of G.particles){
      if(!point(o.x/32,y+.54,o.y/32))continue;
      ctx.fillStyle=o.color;ctx.fillRect(projected.x,projected.y,o.size,o.size)
    }
    for(const f of G.floaters)caption(f.x/32,y+2.25-f.life,f.y/32,f.s,f.color,18);
    if(frame%5===1||changed){
      const o=G.player.action?.o||G.target?.o,job=$('job');
      job.hidden=!!(menu||indoor||vista||!['tree','rock'].includes(o?.type));
      if(!job.hidden){
        const chop=o.type==='tree',xp=g.skills[chop?'woodcut':'mining'];
        job.textContent=(chop?'Drvarjenje':'Rudarjenje')+'  ·  '+(1+Math.floor(Math.sqrt(xp/25)))+'. raven  ·  '+xp+' XP'
      }
      $('healthText').textContent='Kresnik   ·   '+g.level+'. raven     '+max(0,g.hp)+' / '+g.maxHp;
      $('life').style.width=sat(g.hp/g.maxHp)*100+'%';$('growth').style.width=sat(g.xp/(45*g.level*g.level))*100+'%'
    }
  }
  function stats(){return {pitch:Math.round(smoothPitch*180/pi*10)/10,quality:names[quality],size:[canvas.width,canvas.height],frame,hdr:optics.active(),reflections:land.reflecting(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory}}
  function dispose(){if(disposed)return;disposed=true;ac.abort();land.releaseWater();optics.dispose();K.dispose();renderer.dispose();delete window.mahGraphics}
  window.mahGraphics={stats};
  return {settings,draw,reset,stats,road:land.road,footprints:buildings.footprints,yaw:()=>angle,impact,wall:buildings.wall,bagOpen,toggleBag,dispose}
};
