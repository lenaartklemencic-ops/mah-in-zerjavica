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
  const buildings=Dolina.buildings(K,G,land),actor=Dolina.actors(K,G,land,buildings);
  const {ease,sat,V,add,color}=K,light=new T.DirectionalLight(0xffe6c1,2.1);
  const hemi=new T.HemisphereLight(0xdce9ff,0xb49571,1.42),fire=new T.PointLight(0xff8726,0,6,1.7);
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
  let quality=choice==='auto'?(tiny?1:2):tiers.indexOf(choice);
  let frame=0,avg=23,scoreTime=0,renderAt=-1e6,levelAt=0,scale=1,screenW=0,screenH=0,res=0;
  function option(name,defaultValue,low,high){
    const value=Number(localStorage.getItem('mah-'+name));
    return value>=low&&value<=high?value:defaultValue
  }
  let angle=0,pitch=option('pitch',14,5,50)*pi/180,zoom=option('zoom',5.95,3,10);
  let distance=zoom,menuWasOpen=true,lastScene='',clock=0,cloud=0;
  let lastX=0,lastZ=0,indoor=false,maze=false,viewRange=44,first=true,lost=false,disposed=false;
  const ac=new AbortController();
  function on(el,event,fn,opts={}){el.addEventListener(event,fn,{...opts,signal:ac.signal})}
  function detail(v){
    quality=v;scale=1;screenW=0;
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
    if(avg>60&&quality>0)detail(0);
    else if(avg>34&&scale>.78)scale=.76;
    else if(avg>36&&quality>0)detail(quality-1);
    else if(avg<20&&scale<1)scale=1;
    else if(avg<18&&quality<2&&now-levelAt>18000)detail(quality+1)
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
    sel.onchange=()=>{choice=sel.value;localStorage.setItem('mah-graphics',choice);detail(choice==='auto'?(tiny?1:2):tiers.indexOf(choice))}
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
  on(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true});
  on(canvas,'webglcontextrestored',()=>{lost=false});
  $('continueBtn').textContent=sessionStorage.getItem('mah-save-current')?'Nadaljuj pot':'Začni pot';
  body.classList.add('three','at-menu');
  function reset(){plants.reset();flashes.length=0;lastScene='';first=true}
  function see(x,z,pad){
    const dx=x-camera.position.x,dz=z-camera.position.z,along=dx*forward.x+dz*forward.z;
    if(along < -pad-max(3,(camera.position.y-look.y)*.55) || dx*dx+dz*dz>(viewRange+pad)**2)return false;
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
  function caption(x,y,z,str,ink='#fff2ca',sz=15){
    if(!point(x,y,z))return;
    const {x:u,y:v}=projected;
    ctx.font='600 '+sz+'px "Alegreya Sans", Georgia, serif';ctx.textAlign='center';
    const half=Math.min(screenW*.43,ctx.measureText(str).width/2);
    if(u<half+5||u>screenW-half-5||v<sz+8||placed.some(([a,b,r])=>abs(a-u)<r+half+7&&abs(b-v)<sz+5))return;
    placed.push([u,v,half]);ctx.lineWidth=3.1;ctx.strokeStyle='rgba(20,18,12,.76)';ctx.lineJoin='round';
    ctx.strokeText(str,u,v);ctx.fillStyle=ink;ctx.fillText(str,u,v)
  }
  function diamond(x,y,z,label){
    if(!point(x,y,z))return;
    const {x:u,y:v}=projected;
    ctx.save();ctx.translate(u,v+sin(clock*3)*2);ctx.rotate(pi/4);
    ctx.strokeStyle='#ffdc86';ctx.fillStyle='#372916';ctx.lineWidth=1.5;ctx.fillRect(-6,-6,12,12);
    ctx.strokeRect(-6,-6,12,12);ctx.fillStyle='#ffdf95';ctx.fillRect(-2,-2,4,4);ctx.restore();
    if(label)caption(x,y+.33,z,label,'#ffe7a7',14)
  }
  const rain=K.rand(715),motes=Array.from({length:470},()=>[rain(),rain(),rain()]);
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
    if(!G.state.settings.weatherFx)return;
    if(G.weather==='rain'||G.weather==='storm'){
      ctx.strokeStyle='rgba(208,228,237,.38)';ctx.lineWidth=.85;ctx.beginPath();
      for(const [u,v,w] of motes){
        const a=((u+clock*.104)%1)*screenW,b=((v+clock*(.93+w*.69))%1)*screenH;
        ctx.moveTo(a,b);ctx.lineTo(a-2-w*3,b+7+w*16)
      }ctx.stroke();
      if(G.weather==='storm'&&!reduce&&sin(clock*1.91)>.992){ctx.fillStyle='#bfdeff28';ctx.fillRect(0,0,screenW,screenH)}
    }else{
      for(let i=0;i<57;i++){
        const [u,v,w]=motes[i];
        if(!point(Math.floor(x/5)*5+u*18-6+sin(clock*.5+i),.86+w*2.8+cos(i+clock)*.28,Math.floor(z/5)*5+v*18-6))continue;
        ctx.fillStyle='rgba(255,227,144,'+(.22+.46*(1-day)+.17*sin(i+clock*3))+')';
        ctx.fillRect(projected.x,projected.y,1+w*1.4,1+w*1.4)
      }
    }
  }
  // Brief screen-space sparks anchored to the point of contact, including the last hit.
  const flashes=[];
  function impact(o){
    if(reduce)return;
    if(flashes.length===8)flashes.shift();
    const x=o.x/32,z=o.y/32;
    const h=o.type==='slime'?.38:o.type==='wolf'||o.type==='chicken'?.57:
      o.troll||o.type.endsWith('Troll')||o.type==='boss'?1.31:.87;
    flashes.push({x,z,h:land.ground(x,z)+h,born:clock,side:G.player.swingSide})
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
        ctx.lineWidth=j%3?1.5:2.6;ctx.strokeStyle=j%3?'#ffd777':'#ffaf53';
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
    lastScene=g.scene;lastX=x;lastZ=z;indoor=g.scene!=='world';maze=g.scene==='shadowMaze';
    size();placed.length=0;ctx.clearRect(0,0,screenW,screenH);
    // The camera is directly behind the same heading used for walking and hits.
    angle=-pi/2-g.dir;
    const y=indoor?0:land.ground(x,z);
    const panorama=menu&&first&&!indoor&&abs(x-17)<1.9&&abs(z-57)<2;
    const yaw=angle;
    const elevation=maze?max(1.02,pitch):indoor?max(.74,pitch):pitch;
    distance+=(zoom-distance)*(1-Math.exp(-dt*10));
    const length=maze?max(5.8,distance):indoor?max(4.8,distance):distance;
    const shake=G.shake&&g.settings.screenShake&&!reduce?G.shake*.004:0;
    look.set(x,y+(indoor?.87:1.04)-G.player.stance*.19,z);
    camera.position.set(look.x+sin(yaw)*length*cos(elevation)+sin(clock*127)*shake,look.y+length*sin(elevation),look.z+cos(yaw)*length*cos(elevation));
    if(panorama){
      camera.position.set(14.5+sin(clock*.083)*.34,2.16,60.9);
      look.set(16.16,1.96,53.79);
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
    light.intensity=indoor?1.12:(.43+day*3.35)*(1-cloud*.83);
    hemi.color.set(0x7794bc).lerp(color(0xe0eaff),day);
    hemi.intensity=indoor?1.75:.84+day*.8+cloud*.39;
    if(indoor){light.color.set(0xffc383);hemi.color.set(0xb0c3d6)}
    scene.fog.color.set(0x253b59).lerp(color(0xd5e0e1).lerp(color(0xffd498),dusk*.66),day).lerp(color(0x8e9ba2),cloud*.66);
    scene.fog.density=indoor?.013:(1.24+cloud*.62)/viewRange;
    scene.background=indoor?color(0x101516):scene.fog.color;
    land.update(camera,sun,day,cloud,indoor,viewRange);
    const nearestFire=indoor?null:buildings.fires.find(([u,h,v])=>hypot(x-u,z-v)<8);
    if(nearestFire){
      fire.position.set(nearestFire[0],nearestFire[1]+.88,nearestFire[2]);fire.intensity=4.5+1.2*cos(clock*15)
    }else if(indoor||day<.55){fire.position.set(x+.38,y+1.46,z+.5);fire.intensity=indoor?4.8:3.3}
    else fire.intensity=0;
    K.begin();const rooms=indoor?buildings.interior(g.scene,clock,camera.position,occluded):null;
    if(!indoor){
      plants.draw(x,z,quality,viewRange,see,occluded);buildings.draw(see,occluded,clock,quality,day,dusk,camera.position);
      for(const group of [G.npcs,G.enemies])for(const o of group){
        if(o.dead)continue;
        const u=o.x/32,v=o.y/32,d=hypot(u-x,v-z);
        if(d>[12,16,21][quality]||!see(u,v,1.1))continue;
        const enemy=group===G.enemies,h=land.ground(u,v)+actor(o,false,enemy,clock,dt,false);
        if(menu)continue;
        if(!enemy&&(d<2.6||G.target?.o===o)&&!G.dialogue)caption(u,h+.144,v,o.name,'#f5e5bb',15);
        else if(enemy&&!o.passive&&d<6&&point(u,h+.13,v)){
          const {x:a,y:b}=projected;ctx.fillStyle='#1f1815';ctx.fillRect(a-24,b,48,5);
          ctx.fillStyle='#c4553f';ctx.fillRect(a-23,b+1,46*sat(o.hp/o.max),3);
          if(o.elite)caption(u,h+.26,v,o.name,'#ffb886')
        }
      }
      if(!menu){
        const q=G.questTarget(),u=q.x/32,v=q.y/32,d=hypot(x-u,z-v);
        if(d<26)diamond(u,land.ground(u,v)+(d<4.4?2.36:2.08),v);
        for(const portal of G.portals){
          const a=portal.x/32,b=portal.y/32;
          if(hypot(a-x,b-z)<3.15)caption(a,land.ground(a,b)+1.62,b,portal.name,'#ffde90',14)
        }
      }
    }else if(!menu){
      diamond(rooms.goal.x/32,1,rooms.goal.y/32,g.chests[g.scene]?'':'Skrinja');
      if(hypot(rooms.exit.x/32-x,rooms.exit.y/32-z)>1.65)caption(rooms.exit.x/32,.45,rooms.exit.y/32,'Izhod')
    }
    actor(g,true,false,clock,dt,indoor);
    for(const o of G.loot){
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
    land.reflectWater(renderer,camera,quality,x,z,now);
    optics.draw(scene,camera,quality,sun,day,dusk,cloud,indoor);
    if(!indoor)atmosphere(x,z,day);
    sparks();
    for(const o of G.particles){
      if(!point(o.x/32,y+.54,o.y/32))continue;
      ctx.fillStyle=o.color;ctx.fillRect(projected.x,projected.y,o.size,o.size)
    }
    for(const f of G.floaters)caption(f.x/32,y+2.25-f.life,f.y/32,f.s,f.color,18);
    if(frame%5===1||changed){
      $('healthText').textContent='Kresnik   ·   '+g.level+'. raven     '+max(0,g.hp)+' / '+g.maxHp;
      $('life').style.width=sat(g.hp/g.maxHp)*100+'%';$('growth').style.width=sat(g.xp/(45*g.level*g.level))*100+'%'
    }
  }
  function stats(){return {quality:names[quality],size:[canvas.width,canvas.height],frame,hdr:optics.active(),reflections:land.reflecting(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory}}
  function dispose(){if(disposed)return;disposed=true;ac.abort();land.releaseWater();optics.dispose();K.dispose();renderer.dispose();delete window.mahGraphics}
  window.mahGraphics={stats};
  return {settings,draw,reset,stats,road:land.road,footprints:buildings.footprints,yaw:()=>angle,impact,wall:buildings.wall,bagOpen,toggleBag,dispose}
};
