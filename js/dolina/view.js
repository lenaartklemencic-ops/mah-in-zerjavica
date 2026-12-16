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
  const dragon=Dolina.lintvern(K);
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
    const stored=localStorage.getItem('mah-'+name);
    if(stored===null)return defaultValue;
    const value=Number(stored);
    return value>=low&&value<=high?value:defaultValue
  }
  let angle=0,pitch=option('pitch',14,-8,50)*pi/180,zoom=option('zoom',5.95,3,10);
  let smoothPitch=pitch,aimHeight=0,rideWas=false,savedPitch=pitch,drag=null;
  let distance=zoom,menuWasOpen=true,lastScene='',clock=0,cloud=0;
  let mazeEntry=0,shot=null,shotStart=0,shotSide=1;
  let lastX=0,lastZ=0,indoor=false,maze=false,viewRange=44,first=true,lost=false,disposed=false;
  const ac=new AbortController();
  function on(el,event,fn,opts={}){el.addEventListener(event,fn,{...opts,signal:ac.signal})}
  function detail(v){
    G.detail=quality=v;scale=1;screenW=0;
    light.castShadow=renderer.shadowMap.enabled=v>0;
    shadow.mapSize.setScalar(v===2?2048:1024);
    if(shadow.map){shadow.map.dispose();shadow.map=null}
    viewRange=[31,40,52][quality];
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
    row.innerHTML='<label>Kakovost 3D<select aria-label="Kakovost 3D"><option value="auto">Samodejno</option>'+tiers.map((k,i)=>'<option value="'+k+'">'+names[i]+'</option>').join('')+'</select></label><label>Zvok in glasba <input id="audioEnabled" type="checkbox"></label><label>Naklon kamere <input type="range" min="-8" max="50" id="cameraPitch"></label><label>Razdalja kamere <input type="range" min="3" max="10" step=".05" id="cameraRange"></label><a href="legacy.html">Odpri izvirno 2D igro</a>';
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
  function tilt(delta){pitch=max(-pi/22.5,min(pi/3.6,pitch+delta))}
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
    const altitude=max(0,camera.position.y-look.y);
    if(along < -pad-max(.45,altitude*.75) || dx*dx+dz*dz>((G.state.ride||G.lore.look?flightRange():viewRange)+pad+4)**2)return false;
    return abs(dx*forward.z-dz*forward.x)<pad*1.35+max(1.2,along*.57*camera.aspect+altitude*.69*camera.aspect)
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
      const dist=hypot(x-u,z-v);
      if(dist>(G.state.ride||G.lore.look?flightRange():15))continue;
      if(dist>5&&point(u,h+.68,v)){
        const size=max(8,min(32,screenH*.89/max(dist,camera.position.y-h)));
        ctx.save();ctx.globalAlpha=(.96-.42*day)*(1-ease(37,76,dist));
        ctx.drawImage(flyGlow,projected.x-size/2,projected.y-size/2,size,size);ctx.restore()
      }
      if(dist>21)continue;
      for(let j=0;j<21;j++){
        const f=(clock*.57+j*.819)%1;
        if(!point(u+sin(j*3+clock*2)*f*.28,h+.39+1.23*f,v+cos(j*8)*f*.24))continue;
        ctx.fillStyle='rgba(255,182,65,'+(1-f)+')';ctx.fillRect(projected.x,projected.y,1.4,2.4)
      }
    }
    for(const [u,h,v] of buildings.smoke){
      if(hypot(x-u,z-v)>(G.state.ride||G.lore.look?39:24))continue;
      for(let j=0;j<7;j++){
        const f=(j/7+clock*.127)%1;
        if(!point(u+f*f*1.6,h+f*2.56,v+.16*sin(4*f+clock)))continue;
        const {x:a,y:b}=projected,s=(.12+.72*f)*screenH/max(3,hypot(x-u,z-v,camera.position.y-h));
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
        const a=Math.round(x/20-u)*20+u*20,b=Math.round(z/20-v)*20+v*20;
        if(!point(a,land.ground(a,b)+.041,b))continue;
        ctx.strokeStyle='rgba(212,238,244,'+(.47-.87*f)+')';ctx.lineWidth=.92;
        ctx.beginPath();ctx.ellipse(projected.x,projected.y,1+f*10,.46+f*2.3,0,0,pi*2);ctx.stroke()
      }
      if(storm&&!reduce&&clock-lightning<.48){ctx.fillStyle='rgba(201,223,248,'+.115*(1-(clock-lightning)/.48)+')';ctx.fillRect(0,0,screenW,screenH)}
    }else{
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(let i=0;i<57;i++){
        const [u,v,w]=motes[i];
        const a=(Math.round(x/24-u)+u)*24+sin(clock*.5+i),b=(Math.round(z/24-v)+v)*24;
        const alpha=1-ease(8,11,hypot(x-a,z-b));
        if(!alpha||!point(a,land.ground(a,b)+.86+w*2.8+cos(i+clock)*.28,b))continue;
        const r=(.66+.34*sin(i*7+clock*(1.9+w)))*(.57+.43*w);
        const size=(7+10*r)*(1.36-.61*day);
        ctx.globalAlpha=alpha*r*(1-.64*day);ctx.drawImage(flyGlow,projected.x-size*.5,projected.y-size*.5,size,size)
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
  const firefly=K.model(({s})=>s('lit',0xffffff,0,0,0,1,1,1));
  const arrow=K.model(({line})=>{
    line('plain',0xa27846,[0,0,-.61],[0,0,.03],.019,.015);
    line('metal',0xe8edee,[0,0,.03],[0,0,.195],.045,.001)
  });
  function lightTrail(x,y,z,ride){
    ctx.save();ctx.globalCompositeOperation='lighter';
    function mote(u,h,v,size,a){
      if(a<=0||!point(u,h,v))return;
      ctx.globalAlpha=min(1,a);
      ctx.drawImage(flyGlow,projected.x-size*.5,projected.y-size*.5,size,size)
    }
    if(ride?.phase==='mount'&&!reduce){
      const t=ride.t,lift=ease(.13,1.21,t),fade=1-ease(1.7,2.77,t);
      const hand=pi/2-G.state.dir;
      const count=quality?352:256;
      for(let j=0;j<count;j++){
        const f=(j*.6180339+t*.54)%1,turn=f*9+j%4*pi*.5+t*4.77;
        const r=.07+ease(.012,.47,f)*(1.55+.41*sin(11*j)+.42*sin(f*12-t*3));
        const start=(1-ease(0,.27,f))*.45;
        const u=x+start*cos(hand)+r*cos(turn),v=z-start*sin(hand)+r*sin(turn);
        const h=y+1.57+f*(12+max(0,ride.height-11))+.16*sin(j*6+t*3);
        if(f>lift)continue;
        mote(u,h,v,(17+21*motes[j][1])*min(1.6,screenH/610),fade*(.69+.3*cos(j*71+t*7))*ease(.04,.31,t))
      }
      mote(x,y+1.54,z,112,fade*ease(0,.4,t));
      mote(x,y+9.1,z,410,Math.exp(-((t-1.11)**2)/.049))
    }
    for(const b of G.player.bolts||[]){
      const u=b.x/32,v=b.y/32,h=land.ground(u,v)+1.18+(b.kind==='firefly'?.76*sin(pi*(1-b.left/416)):0);
      if(b.kind==='arrow')add(arrow,u,h,v,Math.atan2(b.dx,b.dy));
      else{
        const big=b.kind==='firefly',r=big?.57:.217;
        add(firefly,u,h,v,clock,r,r,r,big?0xe4ff54:0x79eaff);
        const size=screenH*r/max(1,camera.position.distanceTo(projected.set(u,h,v)));
        if(point(u,h,v)){
          const a=projected.x,c=projected.y;
          const glow=ctx.createRadialGradient(a,c,0,a,c,size*2.6);
          glow.addColorStop(0,big?'#feffae':'#ccffff');glow.addColorStop(.24,big?'#bcfe14ad':'#47dfffbb');glow.addColorStop(1,'#83ec0a00');
          ctx.globalAlpha=1;ctx.fillStyle=glow;ctx.fillRect(a-3*size,c-3*size,6*size,6*size)
        }
        for(let i=1;i<25;i++){
          const phase=i*2.4+clock*11,f=i/24,spread=r*f;
          mote(u-f*2.72*b.dx+spread*cos(phase)*b.dy,h+spread*sin(phase),v-f*2.72*b.dy-spread*cos(phase)*b.dx,max(5,size*(1.15-f)),.9-f)
        }
      }
    }
    ctx.restore()
  }
  function conversation(partner,x,y,z){
    const u=partner.x/32,v=partner.y/32,h=land.ground(u,v);
    const midX=(x+u)/2,midZ=(z+v)/2,dir=Math.atan2(u-x,v-z);
    if(shot!==partner){
      shot=partner;shotStart=clock;
      const room=sign=>{
        const angle=dir+sign*1.94;
        for(let i=1;i<=12;i++){
          const a=midX+i*.22*sin(angle),b=midZ+i*.22*cos(angle);
          if(buildings.wall(a,b,.12,y+1.44)||land.height(a,b)>y+1.23)return i
        }
        return 13
      };
      shotSide=room(1)>=room(-1)?1:-1
    }
    const slide=reduce?1:ease(0,1.7,clock-shotStart);
    const a=dir+shotSide*(1.81+slide*.22);
    const radius=(2.51-.33*slide+.31*hypot(x-u,z-v))/min(1,camera.aspect*.83);
    camera.position.set(midX+sin(a)*radius,max(h,y)+1.55,midZ+cos(a)*radius);
    look.set(midX+.065*(u-x),(h+y)/2+.993,midZ+.065*(v-z))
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
    if(changed)mazeEntry=clock;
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
    const altitude=ride?ride.height+max(0,y-1)*.83:y;
    aimHeight+=(altitude-aimHeight)*(snap?1:1-Math.exp(-dt*(ride?7.4:15)));
    look.set(x,aimHeight+(ride?.57:indoor?.87:1.04)-G.player.stance*.19+(G.player.jumpHeight||0)*.22,z);
    camera.position.set(look.x+sin(yaw)*length*cos(elevation)+sin(clock*127)*shake,look.y+length*sin(elevation),look.z+cos(yaw)*length*cos(elevation));
    if(ride&&ride.phase!=='fly'&&!reduce){
      const mount=ride.phase==='mount',k=ease(mount?.48:0,mount?2.85:1.26,ride.t),blend=mount?k:1-k;
      const arc=yaw+1.64*(1-blend);
      const radius=6.5+(length*cos(flightPitch)-6.5)*blend+5.24*sin(blend*pi);
      const target=aimHeight+.57;
      if(mount)look.y=y+1.93+(target-y-1.93)*ease(.36,2.22,ride.t);
      camera.position.set(x+sin(arc)*radius,look.y+.44+(length*sin(flightPitch)-.44)*blend,z+cos(arc)*radius)
    }
    if(maze&&(!reduce||clock-mazeEntry<3.21)){
      const k=ease(3.21,4.51,clock-mazeEntry);
      const top=max(18.9,29.3/camera.aspect);
      look.set(15+(look.x-15)*k,.43+(look.y-.43)*k,9.78+(look.z-9.78)*k);
      const a=Math.atan2(sin(yaw),cos(yaw))*k,r=4.8+(length*cos(elevation)-4.8)*k;
      camera.position.set(look.x+sin(a)*r,look.y+top+(length*sin(elevation)-top)*k,look.z+cos(a)*r)
    }
    if(panorama){
      camera.position.set(14.5+sin(clock*.083)*.34,2.16,60.9);
      look.set(16.16,1.96,53.79);
    }
    const vista=G.lore.look,kingScene=g.scene==='matjazCave'&&G.dialogue&&G.target?.kind==='chest';
    const partner=!menu&&!ride&&!indoor&&G.dialogue?.partner;
    body.classList.toggle('in-shot',!!(partner||kingScene));
    if(partner)conversation(partner,x,y,z);else shot=null;
    if(kingScene){
      const o=G.lore.room().prop;
      camera.position.set(o.x+2.45*sin(o.yaw+.21),1.81,o.z+2.45*cos(o.yaw+.21));
      look.set(o.x,1.07,o.z)
    }
    if(vista){
      const [u,v]=vista.focus;
      camera.position.set(vista.x/32+0,land.ground(vista.x/32,vista.y/32)+2.26,vista.y/32+.91);
      look.set(u,land.ground(u,v)+4.15,v)
    }
    if(!indoor){
      // Stay above the ground at low pitch while still letting the player look up.
      if(!vista&&!ride&&!partner&&!panorama&&elevation<0)look.y-=sin(elevation)*length;
      camera.position.y=max(camera.position.y,land.height(camera.position.x,camera.position.z)+.68)
    }
    const summonCut=ride?.phase==='mount'&&ride.t<1.72&&!reduce;
    K.cutRadius.value=summonCut?2.45:partner?1.52:1;
    K.viewDepth.value=(ride&&!summonCut)||vista||panorama||maze?0:camera.position.distanceTo(look)-(partner?.94:1.11);
    camera.lookAt(look);camera.updateMatrixWorld();camera.getWorldDirection(forward);
    forward.y=0;forward.normalize();

    const hour=G.hour,arc=(hour-6)*pi/12,day=ease(-.22,.19,sin(arc));
    const cloudTarget=G.weather==='sunny'?0:G.weather==='cloudy'?.55:.86;
    cloud+=(cloudTarget-cloud)*min(1,dt*.5);
    sun.set(-.37*cos(arc)+.64*sin(arc),.167+.371*abs(sin(arc)),-1+.55*sin(arc)).normalize();
    const dusk=1-ease(.02,.62,abs(sin(arc)));
    light.position.set(x,y,z).addScaledVector(sun,31);light.target.position.set(x,y,z);
    light.color.set(0xa6c8ff).lerp(color(0xfff8ec).lerp(color(0xffaa53),dusk),day);
    light.intensity=indoor?1.12:(.43+day*3.47)*(1-cloud*.83);
    hemi.color.set(0x7794bc).lerp(color(0xe0eaff),day);
    hemi.intensity=indoor?1.94:.84+day*.8+cloud*.39;
    if(indoor){light.color.set(0xffc383);hemi.color.set(0xb0c3d6)}
    scene.fog.color.set(0x253b59).lerp(color(0xd5e0e1).lerp(color(0xffd498),dusk*.66),day).lerp(color(0x8e9ba2),cloud*.66);
    const range=ride||vista?flightRange():viewRange;
    scene.fog.density=indoor?.013:((ride||vista?1.28:1.64)+cloud*.43)/range;
    scene.background=indoor?color(0x101516):scene.fog.color;
    land.update(camera,sun,day,cloud,indoor,range);
    const nearestFire=indoor?null:buildings.fires.find(([u,h,v])=>hypot(x-u,z-v)<8);
    const orb=G.player.bolts?.find(b=>b.kind==='firefly');
    fire.color.set(orb?0xc7ff38:0xff922e);
    if(orb){fire.position.set(orb.x/32,land.ground(orb.x/32,orb.y/32)+1.26,orb.y/32);fire.intensity=7}
    else if(ride?.phase==='mount'){fire.position.set(x,y+1.66,z);fire.intensity=7*(1-ease(.78,2.12,ride.t))}
    else if(ride)fire.intensity=0;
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
      scenery.world(see,clock,actor,dt);
      plants.draw(x,z,quality,range,see,occluded);buildings.draw(see,occluded,clock,ride?0:quality,day,dusk,camera.position);
      for(const group of [G.npcs,G.enemies])for(const o of group){
        if(o.dead)continue;
        const u=o.x/32,v=o.y/32,d=hypot(u-x,v-z);
        if(d>(ride||vista?23:[12,16,21][quality])||!see(u,v,1.1))continue;
        const enemy=group===G.enemies,h=land.ground(u,v)+actor(o,false,enemy,clock,dt,false);
        if(menu||ride||partner||vista)continue;
        if(!enemy&&!vista&&!G.dialogue){
          const mark=questMark(o,u,h+.31,v,d);
          if(!mark&&G.target?.o===o&&d<1.78&&G.travelChoices>1)diamond(u,h+.35,v);
          if((o.merchant&&d<7)||d<3.25&&(mark||['bor','rok','usnjar'].includes(o.id)))caption(u,h+(mark?.68:.16),v,o.name,'#ffe8b7',15)
        }
        else if(enemy&&!o.passive&&d<5&&point(u,h+.13,v)&&visibleLabel(u,h,v)){
          const {x:a,y:b}=projected;ctx.fillStyle='#1f1815';ctx.fillRect(a-24,b,48,5);
          ctx.fillStyle='#c4553f';ctx.fillRect(a-23,b+1,46*sat(o.hp/o.max),3);
          if(o.elite)caption(u,h+.26,v,o.name,'#ffb886')
        }
      }
      if(!menu&&!vista&&!ride&&!partner){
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
      if(!menu&&G.lore.known(g.scene)?.cellar)diamond(G.lore.stairs.x/32,1.52,G.lore.stairs.y/32,'Labirint v kleti');
      if(!menu&&g.scene==='kresnikInn')for(const o of G.lore.inn)diamond(o.x/32,1.67,o.y/32,o.id==='cards'?'Remi':'Pult');
      const king=g.scene==='matjazCave',home=G.lore.known(g.scene)?.home;
      if(!menu&&!kingScene&&(!maze||clock-mazeEntry<3.1||hypot(rooms.goal.x/32-x,rooms.goal.y/32-z)<3)&&(!g.chests[g.scene]||king||home))diamond(rooms.goal.x/32,king?2.12:1.12,rooms.goal.y/32,king?'Kralj Matjaž':home?'Ognjišče':'Skrinja');
      if(!kingScene&&hypot(rooms.exit.x/32-x,rooms.exit.y/32-z)>1.65&&(!maze||clock-mazeEntry<3.1||hypot(rooms.exit.x/32-x,rooms.exit.y/32-z)<3))caption(rooms.exit.x/32,.45,rooms.exit.y/32,'Izhod')
    }
    if(!vista&&!kingScene){
      const rising=ride?.phase==='mount'&&!reduce;
      const saddle=ride&&(!rising||ride.t>.72)?dragon(g,aimHeight,clock):null;
      if(rising&&ride.t<1.78){
        const lift=ease(.87,1.78,ride.t);
        G.player.ascent=lift*(aimHeight-y+.1);
        actor(g,true,false,clock,dt,indoor,null);G.player.ascent=0
      }else actor(g,true,false,clock,dt,indoor,saddle)
    }
    if(!indoor&&(ride?.phase==='mount'||G.player.bolts?.length))lightTrail(x,y,z,ride);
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
    if(!indoor&&!partner)atmosphere(x,z,day);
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
  return {settings,draw,reset,stats,road:land.road,footprints:buildings.footprints,yaw:()=>angle,impact,wall:buildings.wall,cliff:(x,z,u,v)=>x<58&&z<44&&z>17&&abs(land.height(u,v)-land.height(x,z))>1.91*hypot(u-x,v-z),bagOpen,toggleBag,dispose}
};
