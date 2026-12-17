Dolina.start=function(G){
  const T=THREE,$=id=>document.getElementById(id),stage=$('stage'),body=document.body;
  const {min,max,cos,sin,hypot,PI:pi,abs}=Math;
  const renderer=new T.WebGLRenderer({antialias:false,powerPreference:'high-performance',alpha:false,stencil:false});
  const optics=Dolina.light(T,renderer);
  const canvas=renderer.domElement,labels=document.createElement('canvas'),ctx=labels.getContext('2d');
  canvas.id='valley';canvas.setAttribute('aria-label','Dolina Jelše v 3D');labels.id='labels';
  stage.prepend(canvas,labels);
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(54,1,.065,230);
  // The slim r180 bundle only exports FogExp2. Use Three's linear fog uniform shape.
  scene.fog={isFog:true,name:'Horizon',color:new T.Color(0xe4ddca),near:25,far:48};
  const K=Dolina.kit(scene),land=Dolina.land(K,G,scene),plants=Dolina.grove(K,G,land);
  const dragon=Dolina.lintvern(K);
  const frontier=Dolina.frontier(K,G,land);
  const buildings=Dolina.buildings(K,G,land,plants.grove),actor=Dolina.actors(K,G,land,buildings),scenery=Dolina.scenery(K,G,land);
  const extra=Dolina.pot(K,G,land,buildings),ferry=Dolina.pletna(K);
  K.eye=camera.position;
  const {ease,sat,V,add,color}=K,light=new T.DirectionalLight(0xffe6c1,2.1);
  const hemi=new T.HemisphereLight(0xdce9ff,0xb49571,1.42),fire=new T.PointLight(0xff922e,0,7.6,1.7);
  const sun=new V(),projected=new V(),forward=new V(),look=new V();
  // One moving key light and one shadow atlas. Both celestial bodies keep their
  // own position through twilight, when direct illumination is weakest.
  const skyLight={solar:new V(),lunar:new V(),key:sun,heat:0,clear:1,energy:1,day:1};
  scene.add(light,light.target,hemi,fire);
  for(const l of [light,hemi,fire])l.layers.enable(1);
  renderer.shadowMap.type=T.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  let shadowAt=-1e6;
  const shadow=light.shadow;Object.assign(shadow.camera,{left:-14,top:14,right:14,bottom:-14,near:1,far:74});
  shadow.camera.updateProjectionMatrix();shadow.bias=-.00032;shadow.normalBias=.032;shadow.radius=2;
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const names=['Varčno','Uravnoteženo','Visoko'];
  let choice=localStorage.getItem('mah-graphics')||'auto';
  const tiers=['eco','medium','high'];
  if(!tiers.includes(choice)&&choice!=='fullhd'&&choice!=='native')choice='auto';
  const display=document.createElement('output');
  display.id='frameStats';display.hidden=true;display.setAttribute('aria-live','off');stage.append(display);
  let measure=localStorage.getItem('mah-measure')==='1',measuredAt=0,frames=0;
  function sample(now,paused){
    if(!measure||paused||!measuredAt||now-measuredAt>2200){
      display.hidden=true;frames=0;measuredAt=paused?0:now;return
    }
    frames++;
    if(now-measuredAt<1000)return;
    display.textContent=Math.round(1000*frames/(now-measuredAt))+' FPS  ·  '+canvas.width+' × '+canvas.height+'  ·  '+(optics.samples()?optics.samples()+'× MSAA + ':'')+'FXAA';
    display.hidden=false;measuredAt=now;frames=0
  }
  let quality=choice==='auto'||choice==='fullhd'||choice==='native'?1:tiers.indexOf(choice);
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
  let mazeEntry=0,orbit=0;
  // Offsets accumulate the actor's turn so the input axes stay in camera space.
  function face(dir){
    circle(dir-G.state.dir);
    G.state.dir=dir
  }
  let indoor=false,maze=false,viewRange=44,first=true,lost=false,disposed=false;
  const ac=new AbortController();
  function on(el,event,fn,opts={}){el.addEventListener(event,fn,{...opts,signal:ac.signal})}
  function detail(v){
    G.detail=quality=v;scale=1;screenW=0;
    light.castShadow=renderer.shadowMap.enabled=v>0;
    renderer.shadowMap.type=v===2?T.PCFShadowMap:T.PCFSoftShadowMap;
    shadow.mapSize.setScalar(v===2?2048:1024);
    if(shadow.map){shadow.map.dispose();shadow.map=null}
    viewRange=[35,47,59][quality];
    avg=23;scoreTime=0;levelAt=performance.now();
  }
  detail(quality);
  function size(){
    const w=stage.clientWidth||innerWidth,h=stage.clientHeight||innerHeight;
    if(screenW===w&&screenH===h&&res===scale)return;
    screenW=w;screenH=h;res=scale;
    const limit=min(renderer.capabilities.maxTextureSize,renderer.getContext().getParameter(renderer.getContext().MAX_RENDERBUFFER_SIZE));
    const cap=[choice==='auto'?1350000:1036800,2073600,3317760][quality];
    const px=min(limit/max(w,h),choice==='native'?devicePixelRatio:min(devicePixelRatio*(quality===2?1.25:1),Math.sqrt(cap/(w*h)))*scale);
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
    // Lower expensive effects before sacrificing the silhouette resolution.
    if(avg>31&&quality>0){detail(0)}
    else if(avg>24&&scale>.86){scale=max(.86,scale-.05)}
    else if(avg<18&&scale<.999)scale=min(1,scale+.05);
    else if(avg<16.9&&!quality&&now-levelAt>18000)detail(1)
  }
  function centre(){orbit=0;pitch=14*pi/180;storePitch()}
  function circle(a){orbit=Math.atan2(sin(orbit+a),cos(orbit+a))}
  function settings(parent){
    const row=document.createElement('div');row.className='display-controls';
    row.innerHTML='<label>Kakovost 3D<select aria-label="Kakovost 3D"><option value="auto">Samodejno</option>'+tiers.map((k,i)=>'<option value="'+k+'">'+names[i]+'</option>').join('')+'<option value="fullhd">Full HD</option><option value="native">'+(Dolina.i18n.en?'Native resolution':'Izvorna ločljivost')+'</option></select></label><label>Prikaži FPS <input id="measureFrames" type="checkbox"></label><label>Zvok in glasba <input id="audioEnabled" type="checkbox"></label><label>Naklon kamere <input type="range" min="-8" max="50" id="cameraPitch"></label><label>Razdalja kamere <input type="range" min="3" max="10" step=".05" id="cameraRange"></label><a href="legacy.html">Odpri izvirno 2D igro</a>';
    const en=Dolina.i18n.en;
    row.querySelector('label').insertAdjacentHTML('afterend','<label>'+(en?'Edge smoothing':'Glajenje robov')+
      '<select id="smoothing"><option value="auto">'+(en?'Automatic':'Samodejno')+'</option><option value="fxaa">FXAA</option><option value="msaa">MSAA + FXAA</option></select></label>');
    const aa=row.querySelector('#smoothing');aa.value=optics.mode();aa.onchange=()=>optics.setMode(aa.value);
    parent.querySelector('h3').after(row);
    const sound=$('audioEnabled'),slope=$('cameraPitch'),range=$('cameraRange');
    $('measureFrames').checked=measure;
    $('measureFrames').onchange=e=>{measure=e.target.checked;measuredAt=0;localStorage.setItem('mah-measure',measure?'1':'0')};
    sound.checked=$('soundBtn').textContent==='♫';
    sound.onchange=()=>$('soundBtn').click();
    slope.value=Math.round(pitch*180/pi);range.value=zoom;
    slope.oninput=()=>{pitch=+slope.value*pi/180;localStorage.setItem('mah-pitch',slope.value)};
    range.oninput=()=>{zoom=+range.value;localStorage.setItem('mah-zoom',range.value)};
    const sel=row.querySelector('select');sel.value=choice;
    sel.onchange=()=>{choice=sel.value;localStorage.setItem('mah-graphics',choice);detail(choice==='auto'||choice==='fullhd'||choice==='native'?1:tiers.indexOf(choice))}
  }
  const bagOpen=()=>body.classList.contains('bag-open');
  function toggleBag(){
    if(G.menu||G.map||G.dialogue||!$('questReward').classList.contains('hidden'))return;
    body.classList.toggle('bag-open');GameAudio.play('paper');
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
    if((e.button===2||e.pointerType==='touch')&&!G.menu&&!G.map&&!bagOpen()){
      drag=[e.clientX,e.clientY];if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
    }
  });
  on(canvas,'pointermove',e=>{
    if(!drag)return;
    if(G.player.lock&&Math.abs(drag[0]-e.clientX)>1)G.player.lock=null;
    circle((drag[0]-e.clientX)*.006);tilt((e.clientY-drag[1])*.004);
    drag[0]=e.clientX;drag[1]=e.clientY
  });
  on(canvas,'pointerup',()=>{drag=null;storePitch()});
  on(canvas,'lostpointercapture',()=>{drag=null;storePitch()});
  on(window,'keyup',e=>{if(['ArrowUp','ArrowDown'].includes(e.key))storePitch()});
  on(canvas,'webglcontextlost',e=>{e.preventDefault();lost=true;G.suspendRender(true)});
  on(canvas,'webglcontextrestored',()=>{lost=false;screenW=0;shadowAt=-1e6;G.suspendRender(false)});
  $('continueBtn').textContent=sessionStorage.getItem('mah-save-current')?'Nadaljuj pot':'Začni pot';
  body.classList.add('three','at-menu');
  function reset(){plants.reset();orbit=0;flashes.length=0;lastScene='';first=true}
  const flightRange=()=>[73,87,104][quality];
  // Cull against the actual horizontal camera frustum, including the corners
  // at high pitch. Use camera distance for the horizon, never actor heading.
  let horizon=44,hSpread=1,tiltExtra=0,reach=0,focusY=0;
  function see(x,z,pad,drawHorizon=horizon){
    const dx=x-camera.position.x,dz=z-camera.position.z,along=dx*forward.x+dz*forward.z;
    if(dx*dx+dz*dz>(drawHorizon+pad+5)**2)return false;
    return along>=-pad-tiltExtra&&abs(dx*forward.z-dz*forward.x)<pad*(1+hSpread)+Math.max(0,along+tiltExtra)*hSpread
  }
  // Clip the finite eye-to-hero segment to the footprint. A prop beyond
  // the player never hides. The tree crown has a separate lower boundary.
  function occluded(x,z,rx,top,rz=rx,hidden=false,bottom=-Infinity){
    if(!reach)return false;
    const eye=camera.position,dx=x-eye.x,dz=z-eye.z;
    const depth=dx*forward.x+dz*forward.z;
    if(depth>=reach-.025||depth+rx+rz<0)return false;
    const pad=(hidden?.129:.044)+.32*min(1,max(0,depth/reach));
    rx+=pad;rz+=pad;
    let a=0,b=reach-.025;
    if(abs(forward.x)<.00001){if(abs(dx)>rx)return false}
    else{
      const k=dx/forward.x,r=rx/abs(forward.x);
      a=max(a,k-r);b=min(b,k+r);if(a>b)return false
    }
    if(abs(forward.z)<.00001){if(abs(dz)>rz)return false}
    else{
      const k=dz/forward.z,r=rz/abs(forward.z);
      a=max(a,k-r);b=min(b,k+r);if(a>b)return false
    }
    const slope=(focusY-eye.y)/reach,l=eye.y+slope*a,h=eye.y+slope*b;
    return top>min(l,h)-.38*b/reach-pad&&bottom<max(l,h)+.38*b/reach+pad
  }
  function point(x,y,z){
    projected.set(x,y,z).project(camera);
    if(projected.z<0||projected.z>=1||abs(projected.x)>1.1||abs(projected.y)>1.1)return false;
    projected.x=(projected.x+1)*screenW*.5;projected.y=(1-projected.y)*screenH*.5;
    return true
  }
  const placed=[];
  function visibleLabel(x,y,z,creature=false){
    if(indoor)return true;
    const e=camera.position,dx=x-e.x,dz=z-e.z,dy=y-e.y;
    const samples=Math.ceil(hypot(dx,dz)*3),n=min(samples,60);
    if(!creature&&samples>60||plants.hides(x,y,z,e))return false;
    for(let i=1;i<n;i++){
      const t=i/n,a=e.x+dx*t,b=e.z+dz*t,h=e.y+dy*t;
      if(land.height(a,b)>h||buildings.wall(a,b,0,h))return false
    }
    return true
  }
  // Paint bars after weather and damage flashes. A blade of grass in the
  // sightline must never hide an active fight. Ambient foes still obey cover.
  const plates=[],lanes=[];
  function queuePlate(o,u,h,v,d){
    const p=G.player;
    const active=o===p.lock||o===p.foe||o.wind>0||o.opening>0||o.pulse>0||o.hit>0;
    const height=h+.19;
    const projectedHead=point(u,height,v);
    if(!projectedHead){
      if(!active||!point(u,height-.58,v))return
    }
    const a=projected.x,b=projectedHead?projected.y:22;
    if(!active&&d>2.65&&!visibleLabel(u,height,v,true))return;
    if(d>2.65&&(a<-16||a>screenW+16||b>screenH+20))return;
    plates.push({o,a,b,d,active,rank:d-(o===p.lock?60:active?o.wind>0||o.pulse>0?40:30:0)})
  }
  function warning(o){
    const x=o.x/32,z=o.y/32,charge=sat(1-o.pulse/1.04);
    // Exact 105-pixel area of the elite strike projected onto uneven terrain.
    ctx.save();ctx.strokeStyle='#ffae63';ctx.lineWidth=2.3;ctx.globalAlpha=.83;
    ctx.beginPath();let pen=false;
    for(let i=0;i<=36;i++){
      const a=pi*i/18,u=x+3.28125*sin(a),v=z+3.28125*cos(a);
      if(!point(u,land.ground(u,v)+.08,v)){pen=false;continue}
      if(!pen)ctx.moveTo(projected.x,projected.y);else ctx.lineTo(projected.x,projected.y);
      pen=true
    }
    ctx.stroke();ctx.fillStyle='rgba(200,62,18,'+(.055+.21*charge)+')';ctx.fill();ctx.restore()
  }
  function healthBars(){
    if(!plates.length)return;
    plates.sort((a,b)=>a.rank-b.rank);
    const p=G.player,en=Dolina.i18n.en,k=Dolina.journey.name;
    ctx.save();lanes.length=0;ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.lineJoin='round';
    ctx.font='bold 14px "Alegreya Sans", Georgia, serif';
    for(let i=0;i<plates.length;i++){
      const {o,a,b,d,active}=plates[i],focus=i===0&&(active||d<4.2),locked=p.lock===o;
      const wind=o.wind>0,open=o.opening>0,pulse=o.pulse>0;
      const ratio=sat(o.hp/max(1,o.max||o.hp)),armed=wind||open||pulse;
      const width=focus?110:d>13?32:d>7?42:60,height=focus?7:d>13?3:5;
      const perfect=wind&&o.wind<=([.34,.285,.23][G.state.settings.difficulty]||.285);
      const tint=open?'#90efc1':pulse?'#ff8b57':perfect?'#ffe9a7':'#ffb55b';
      const msg=pulse?(en?'Leave the ring':'Iz kroga!'):
        open?k('f')+(en?' · Counter':' · Protinapad'):
        wind?p.parry>0?(en?'Guard':'Obramba'):p.parryCD>0?(en?'Dodge':'Umakni se'):k('shift')+(en?' · Parry':' · Odbij'):'';
      const label=focus?(armed?msg:Dolina.i18n.t(o.name||o.type)+(o.level?' · '+o.level:'')):'';
      const half=max(width*.5,label?min(90,ctx.measureText(label).width*.5):0)+5;
      const cx=Math.round(max(half,min(screenW-half,a)));
      const top=label?22:5,bottom=armed?height+9:height+4;
      let y=Math.round(max(top,min(screenH-bottom,b)));
      // Reserve a lane for every bar, even when two creatures line up.
      for(let j=0;j<lanes.length;j++){
        const lane=lanes[j];
        if(abs(cx-lane.cx)>half+lane.half||y+bottom<=lane.y-lane.top||y-top>=lane.y+lane.bottom)continue;
        y=lane.y+lane.bottom+top;
        if(y>screenH-bottom){y=lane.y-lane.top-bottom;break}
      }
      lanes.push({cx,y,half,top,bottom});
      const left=cx-width*.5;
      ctx.globalAlpha=active||d<5?1:d<13?.8:.57;
      if(label){
        ctx.lineWidth=3.7;ctx.strokeStyle='#221708';ctx.strokeText(label,cx,y-6,180);
        ctx.fillStyle=armed?tint:'#ffe3ae';ctx.fillText(label,cx,y-6,180)
      }
      ctx.fillStyle='#241812';ctx.fillRect(left-2,y-2,width+4,height+(armed?10:4));
      ctx.strokeStyle=locked?'#ffdf8a':focus?'#c29856':'#8d714c';ctx.lineWidth=locked?2:1;
      ctx.strokeRect(left-1.5,y-1.5,width+3,height+3);
      ctx.fillStyle='#46261d';ctx.fillRect(left,y,width,height);
      ctx.fillStyle='#d35339';ctx.fillRect(left,y,max(1,width*ratio),height);
      ctx.fillStyle='#ffac70';ctx.fillRect(left,y,max(1,width*ratio),1.25);
      if(armed){
        const frac=pulse?1-o.pulse/1.04:wind?1-o.wind/o.prepare:o.opening/(o.parried?.92:.66);
        ctx.fillStyle=tint;ctx.fillRect(left,y+height+3,width*sat(frac),3)
      }
    }
    ctx.restore()
  }
  function caption(x,y,z,str,ink='#fff2ca',sz=15){
    str=Dolina.i18n.t(str);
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
  // A cut amethyst marks an available story. A brass needle follows the current step.
  // Bake the broad glow and facets once. Only the two tiny glints move.
  function pointerGem(purple){
    const c=document.createElement('canvas');c.width=c.height=160;
    const g=c.getContext('2d');g.translate(80,80);g.scale(2,2);
    const halo=g.createRadialGradient(0,-5,2,0,-5,36);
    halo.addColorStop(0,purple?'#f4bbffed':'#fff9bde0');halo.addColorStop(.49,purple?'#bd51fa84':'#ffb23994');halo.addColorStop(1,purple?'#8928ff00':'#ff8b1800');
    g.fillStyle=halo;g.fillRect(-40,-40,80,80);g.lineJoin='round';
    function face(color,...points){
      g.beginPath();points.forEach(([u,v],i)=>i?g.lineTo(u,v):g.moveTo(u,v));g.closePath();
      g.fillStyle=color;g.fill()
    }
    const l=[-19,-14],r=[19,-14],tip=[0,20],core=[0,-6];
    face(purple?'#ac59fc':'#e48825',l,r,tip);
    g.strokeStyle=purple?'#331149':'#612d17';g.lineWidth=5;g.stroke();
    g.strokeStyle=purple?'#f2cdff':'#fff1c1';g.lineWidth=2;g.stroke();
    face(purple?'#f1bdff':'#fffaca',l,r,core);
    face(purple?'#d27aff':'#ffd656',l,core,tip);
    face(purple?'#6422b3':'#ad4f16',r,tip,core);
    face(purple?'#a23af7':'#f59924',[-12,-10],[12,-10],[0,13]);
    face(purple?'#7e22d0':'#c97519',[12,-10],[0,-4],[0,13]);
    face('#fffff2',[-10,-10],[11,-10],[2,-8]);
    face('#fffdf3',[0,-8],[1.5,-4],[5,-3],[1.5,-2],[0,4],[-1.5,-2],[-5,-3],[-1.5,-4]);
    return c
  }
  const amethyst=pointerGem(true),brass=pointerGem(false),markerFade=new WeakMap(),markers=[];
  let tracked,markDt=0;
  function questMark(o,x,y,z,d){
    const active=tracked?.id===o.id;
    if(d>16)return false;
    const starter=G.lore.starter(o.id);
    if(!active&&!starter)return false;
    const range=active?16:12;
    if(d>range||!point(x,y,z))return false;
    const {x:u,y:v}=projected;
    const clear=visibleLabel(x,y-.22,z,true);
    let alpha=markerFade.get(o);
    if(!alpha||clock-alpha.at>.28)alpha={value:clear?1:0};
    alpha.at=clock;alpha.value+=((clear?1:0)-alpha.value)*(1-Math.exp(-markDt*14));markerFade.set(o,alpha);
    const visibility=alpha.value*(1-ease(range-3.1,range,d));
    if(visibility<.025)return false;
    const phase=reduce?0:clock*2.35+(o.x%61)*.041;
    const sz=(screenW<580?.83:1)*(active?1.09:1)*(1-.32*ease(3,13,d));
    const top=v-sz*(28+6*sin(phase));
    if(top<0||top>screenH+28||u<-18||u>screenW+18)return false;
    markers.push({o,active,starter,d,u,top,sz,phase,visibility});return true
  }
  function drawPointers(){
    if(!markers.length)return;
    markers.sort((a,b)=>Number(b.active)-Number(a.active)||a.d-b.d);
    for(let i=0;i<markers.length;i++){
      const m=markers[i],{u,top,sz,phase,active,starter}=m;
      let opacity=m.visibility;
      for(let j=0;j<i;j++){
        const a=markers[j];opacity*=ease(12,40,hypot(u-a.u,top-a.top))
      }
      if(!active&&plates.some(p=>p.active))opacity*=.18;
      if(!active&&markers[0].active&&markers[0].d<2.1)opacity*=.5;
      if(opacity<.04)continue;
      ctx.save();ctx.translate(u,top);ctx.scale(sz,sz);ctx.globalAlpha=opacity;
      ctx.drawImage(starter?amethyst:brass,-40,-40,80,80);
      if(!reduce)for(let j=0;j<2;j++){
        const t=phase*1.65+j*3.1,k=(.5+.5*cos(t))**3;
        ctx.globalAlpha=k*opacity;ctx.fillStyle='#fff9ff';
        const a=j?14:-15,b=j?-10:-14,r=2+5*k;
        ctx.beginPath();ctx.moveTo(a-r,b);ctx.lineTo(a-1,b-1);ctx.lineTo(a,b-r*1.28);
        ctx.lineTo(a+1,b-1);ctx.lineTo(a+r,b);ctx.lineTo(a+1,b+1);ctx.lineTo(a,b+r*1.28);ctx.lineTo(a-1,b+1);ctx.closePath();ctx.fill()
      }
      ctx.restore()
    }
  }
  let rumbleAt=0,wet=false,lightning=-5;
  let rainAt=0,crackleAt=0,rainMix=0,snowMix=0,squall=0;
  const airTint=new T.Color();
  const rain=K.rand(715),motes=Array.from({length:470},()=>[rain(),rain(),rain()]);
  const flyGlow=document.createElement('canvas');flyGlow.width=flyGlow.height=48;
  const fc=flyGlow.getContext('2d'),fg=fc.createRadialGradient(24,24,0,24,24,24);
  for(const [at,c] of [[0,'#ffffe2'],[.11,'#ffee83'],[.24,'#ffce4d88'],[.52,'#d7c54539'],[1,'#cacf4500']])fg.addColorStop(at,c);
  fc.fillStyle=fg;fc.fillRect(0,0,48,48);
  // A single premultiplied stamp replaces hundreds of radial gradients per frame.
  const mist=document.createElement('canvas');mist.width=mist.height=64;
  const mc=mist.getContext('2d'),haze=mc.createRadialGradient(32,32,0,32,32,32);
  haze.addColorStop(0,'#e1d4bc');haze.addColorStop(1,'#b1c2cf00');
  mc.fillStyle=haze;mc.fillRect(0,0,64,64);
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
    const air=G.state.ride||G.lore.look;
    ctx.save();
    for(const [u,h,v,house] of buildings.smoke){
      if(!house.kiln&&(house.offscreen||house.hidden||!house.lit||sin(u*6.37+v+G.hour*.82)<-.19))continue;
      const vent=house.kiln?G.state.tales.smokeRoad>=2?.29:1.75:1;
      const dist=hypot(camera.position.x-u,camera.position.z-v,camera.position.y-h);
      if(dist>(air?flightRange():viewRange)||!see(u,v,4))continue;
      const count=dist>17?3:quality?6:5;
      const width=screenH/max(3,dist);
      for(let j=0;j<count;j++){
        const f=(j/count+clock*.117+u*.36)%1;
        if(!point(u+f*f*1.41,h+f*2.88,v+.16*sin(4*f+clock)))continue;
        const s=(.129+.7*f)*width;
        ctx.globalAlpha=vent*(air?.44:.29)*(1-f)*(1-ease(44,80,dist));
        ctx.drawImage(mist,projected.x-s,projected.y-s,s*2,s*2)
      }
    }
    ctx.restore();
    const snow=snowMix;
    const storm=squall>.55,raining=rainMix>.015;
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
    if(snow>.01){
      ctx.save();ctx.fillStyle='#effaff';
      const count=quality?108:66;
      for(let i=0;i<280;i++){
        const [u,v,w]=motes[i],f=.34+.66*w;
        const a=((u+clock*.037*f+.012*sin(clock+i)+1)%1)*screenW;
        const b=((v+clock*(.08+.154*w))%1)*screenH;
        ctx.globalAlpha=snow*(.33+.53*w)*(i<count?1:i<205?cloud:squall);ctx.beginPath();ctx.arc(a,b,.42+1.54*w,0,pi*2);ctx.fill()
      }
      ctx.restore()
    }
    if(raining){
      ctx.save();ctx.globalAlpha=rainMix;
      const gust=(.119+.034*sin(clock*.81)),wind=clock*.129+.057*sin(clock*.8);
      for(let layer=0;layer<3;layer++){
        ctx.strokeStyle=['#d8e6eb3d','#dceaf461','#eefaff80'][layer];ctx.lineWidth=.63+.29*layer;ctx.beginPath();
        for(let i=layer;i<(quality?470:230);i+=3){
          const [u,v,w]=motes[i],speed=.74+.48*layer+w*.33;
          const a=((u+wind*speed)%1)*screenW,b=((v+clock*speed)%1)*screenH,len=(6+w*9+layer*5)*(1+.26*squall);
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
      ctx.restore()
    }
    if(snow+rainMix<.998){
      ctx.save();ctx.globalCompositeOperation='lighter';
      for(let i=0;i<57;i++){
        const [u,v,w]=motes[i];
        const a=(Math.round(x/24-u)+u)*24+sin(clock*.5+i),b=(Math.round(z/24-v)+v)*24;
        const alpha=1-ease(8,11,hypot(x-a,z-b));
        if(!alpha||!point(a,land.ground(a,b)+.86+w*2.8+cos(i+clock)*.28,b))continue;
        const r=(.66+.34*sin(i*7+clock*(1.9+w)))*(.57+.43*w);
        const size=(7+10*r)*(1.36-.61*day);
        ctx.globalAlpha=alpha*r*(1-.64*day)*(1-snow-rainMix);ctx.drawImage(flyGlow,projected.x-size*.5,projected.y-size*.5,size,size)
      }
      ctx.restore()
    }
  }
  // Brief screen-space sparks anchored to the point of contact, including the last hit.
  const flashes=[];
  function impact(o,magic){
    if(reduce)return;
    if(flashes.length===8)flashes.shift();
    const x=o.x/32,z=o.y/32;
    const h=o.type==='rock'?.46:o.type==='tree'?.73:o.type==='slime'?.38:o.type==='wolf'||o.type==='chicken'?.57:
      o.troll||o.type.endsWith('Troll')||o.type==='boss'?1.31:.87;
    flashes.push({x,z,h:land.ground(x,z)+h,born:clock,side:G.player.swingSide,material:o.type,magic})
  }
  function sparks(){
    if(!flashes.length)return;
    ctx.save();ctx.globalCompositeOperation='lighter';ctx.lineCap='round';
    for(let i=flashes.length-1;i>=0;i--){
      const f=flashes[i],u=(clock-f.born)/.255;
      if(u>=1||indoor||G.menu){flashes.splice(i,1);continue}
      if(!point(f.x,f.h,f.z))continue;
      const radius=min(54,screenH*.061)*(f.magic?1.38:1);
      if(f.magic){
        const r=radius*(.21+.87*u);
        ctx.globalAlpha=.74*(1-u)**2;
        ctx.drawImage(flyGlow,projected.x-r*2,projected.y-r*2,4*r,4*r);
        ctx.strokeStyle=f.magic==='star'?'#9aeaff':'#dbffa6';ctx.lineWidth=2.7*(1-u);
        ctx.beginPath();ctx.arc(projected.x,projected.y,r*.7,0,2*pi);ctx.stroke()
      }
      ctx.globalAlpha=(1-u)**1.45;
      for(let j=0;j<11;j++){
        const a=j*2.4+f.side*.34,r=radius*(.54+.43*sin(j*37))*(.2+1.6*u);
        const x=projected.x+cos(a)*r,y=projected.y+sin(a)*r+radius*.67*u*u;
        ctx.lineWidth=j%3?1.5:2.6;ctx.strokeStyle=f.magic==='star'?'#9aeaff':f.magic?'#dfff7d':f.material==='tree'?'#dca563':f.material==='rock'?'#a1e4ff':j%3?'#ffd777':'#ffaf53';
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
      const u=b.x/32,v=b.y/32,h=b.alt??land.ground(u,v)+1.18;
      if(b.kind==='arrow')add(arrow,u,h,v,Math.atan2(b.dx,b.dy));
      else{
        const big=b.kind==='firefly',charge=ease(0,b.charge,b.age);
        const r=(big?.449:.204)*(.25+.75*charge)*(reduce?1:1+.05*sin(clock*16));
        const size=min(96,screenH*r/max(1,camera.position.distanceTo(projected.set(u,h,v))));
        add(firefly,u,h,v,clock,r,r,r,big?0xe4ff54:0x79eaff);
        if(!reduce)for(let j=0;j<6;j++){
          const spin=clock*8+j*pi/3,ring=r*(.72+.22*sin(j*4.5+b.age*10));
          const a=cos(spin)*ring,c=sin(spin)*ring;
          add(firefly,u+a*b.dy,h+c,v-a*b.dx,0,.034,.034,.034,big?0xfffba6:0xd9fcff)
        }
        if(point(u,h,v)){
          const a=projected.x,c=projected.y;
          const glow=ctx.createRadialGradient(a,c,0,a,c,size*2.6);
          glow.addColorStop(0,big?'#feffae':'#ccffff');glow.addColorStop(.24,big?'#bcfe14ad':'#47dfffbb');glow.addColorStop(1,'#83ec0a00');
          ctx.globalAlpha=1;ctx.fillStyle=glow;ctx.fillRect(a-3*size,c-3*size,6*size,6*size)
        }
        if(!reduce&&b.age<b.charge)for(let i=0;i<8;i++){
          const spin=i*pi*.25+4.4*charge,ring=.08+.46*(1-charge);
          mote(u+ring*cos(spin)*b.dy,h+ring*sin(spin),v-ring*cos(spin)*b.dx,5+size*.4,.65)
        }
        for(let i=0;i<b.n;i++){
          const phase=i*2.39+clock*7,f=i/b.n,spread=reduce?0:r*f*.72;
          const x=b.tail[i*3]/32,y=b.tail[i*3+2],z=b.tail[i*3+1]/32;
          const rad=r*.78*(1-f);
          if(!(i%2))add(firefly,x,y,z,0,rad,rad,rad,big?0xc2ec5a:0x67c7eb);
          mote(x+spread*cos(phase)*b.dy,y+spread*sin(phase),z-spread*cos(phase)*b.dx,max(5,size*(1.12-f)),.83*(1-f))
        }
      }
    }
    ctx.restore()
  }
  function draw(now,dt){
    if(lost)return;
    const g=G.state,menu=G.menu,boat=Dolina.crossing.active,x=boat?.x??g.x/32,z=boat?.z??g.y/32,changed=g.scene!==lastScene;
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
    lastScene=g.scene;indoor=g.scene!=='world';maze=!!G.lore.room();
    if(changed)mazeEntry=clock;
    size();if(measure||!display.hidden)sample(now,menu||G.map||bagOpen()||changed);
    markDt=dt;placed.length=plates.length=markers.length=0;ctx.clearRect(0,0,screenW,screenH);
    // The arrows change only the orbit. Keep its offset on release, even while walking backwards.
    const ride=g.ride,snap=changed||menu||reduce||!!ride!==rideWas;
    if(G.player.lock&&(G.keys.arrowleft||G.keys.arrowright))G.player.lock=null;
    if(changed||!!ride!==rideWas||G.player.lock)orbit=0;
    rideWas=!!ride;
    if(!boat&&!menu&&!G.map&&!bagOpen()&&!G.dialogue&&!G.lore.look){
      circle((Number(!!G.keys.arrowleft)-Number(!!G.keys.arrowright))*dt*1.84);
      tilt((Number(!!G.keys.arrowdown)-Number(!!G.keys.arrowup))*dt*.78)
    }
    const desired=-pi/2-g.dir+orbit,delta=desired-angle;
    angle+=Math.atan2(sin(delta),cos(delta))*(G.player.lock&&!snap?1-Math.exp(-7*dt):1);
    smoothPitch=pitch;
    const y=indoor?0:land.ground(x,z);
    const panorama=menu&&first&&!indoor&&abs(x-17)<1.9&&abs(z-57)<2;
    const flying=ride?.phase==='fly'&&!reduce,cruise=flying?sat(ride.speed/14.4):0;
    const drift=flying?(.022-.009*cruise)*sin(clock*.91)+.005*sin(clock*1.75):0;
    const beat=flying?sin(clock*4.49-1.68):0;
    const fov=54+cruise*4.2;
    if(abs(camera.fov-fov)>.002){
      camera.fov+=(fov-camera.fov)*(changed||reduce?1:1-Math.exp(-dt*3.1));camera.updateProjectionMatrix()
    }
    const yaw=angle+drift+(flying?.105*ride.turn:0);
    const elevation=ride?smoothPitch+.21+drift*.64-(flying?ride.climb*.089:0):maze?min(1.39,max(1.08,smoothPitch+.92)):indoor?smoothPitch+.18:smoothPitch;
    distance=zoom;
    const length=ride?max(10,distance+6.6+cruise*1.52)-(ride.phase==='land'?ease(0,1.26,ride.t)*5.5:0):maze?max(6.6,distance):indoor?min(4.44,max(3.1,distance*.68)):distance;
    const shake=G.shake&&g.settings.screenShake&&!reduce?G.shake*.004:0;
    const altitude=ride?ride.height:y;
    aimHeight+=(altitude-aimHeight)*(snap||ride||G.player.drop?1:1-Math.exp(-dt*15));
    if(!ride&&!indoor&&Dolina.wilds.snow(x,z)>.01)aimHeight=max(aimHeight,y-.32);
    look.set(x,aimHeight+(ride?.57:indoor?.87:1.04)-G.player.stance*.19+(G.player.jumpHeight||0)*(G.player.drop?.9:.22),z);
    camera.position.set(look.x+sin(yaw)*length*cos(elevation)+sin(clock*127)*shake,look.y+length*sin(elevation),look.z+cos(yaw)*length*cos(elevation));
    if(!ride&&!indoor&&abs(x-146)<7&&z>21&&z<35){
      const relief=max(0,cos(yaw))*ease(7,1,abs(x-146))*ease(21,23,z)*ease(35,28,z);
      look.y+=relief*(land.ground(146,20.8)+3.18-look.y);
      camera.position.z+=max(0,29.8-camera.position.z)*relief;
      camera.position.y+=.58*relief
    }
    if(!ride&&!indoor&&abs(x-238)<8&&z>103&&z<115)
      look.y+=1.38*max(0,cos(yaw))*ease(8,2,abs(x-238))*ease(103,106,z)*ease(115,110,z);
    if(flying){
      const offset=.145*sin(clock*.89)+.23*ride.turn;
      camera.position.x+=cos(yaw)*offset;camera.position.z-=sin(yaw)*offset;
      camera.position.y+=.135*beat+.093*sin(clock*1.11)-.22*ride.climb;
      look.y+=.048*sin(clock*4.49-.98)
    }
    if(G.player.sitting&&!menu){
      const pan=yaw-1.09;
      look.set(19.22,.91,10.48);
      camera.position.set(look.x+sin(pan)*4.08,1.57+sin(elevation)*1.31,look.z+cos(pan)*4.08)
    }
    if(ride&&ride.phase!=='fly'){
      // Keep the firefly funnel in frame without circling the rider.
      const k=ride.phase==='mount'?ease(.39,2.1,ride.t):1-ease(0,1.26,ride.t);
      look.y=y+2.85+k*(look.y-y-2.85);
      camera.position.y=look.y+length*sin(elevation)
    }
    if(panorama){
      camera.position.set(14.5+sin(clock*.083)*.34,2.16,60.9);
      look.set(16.16,1.96,53.79);
    }
    const vista=G.lore.look,kingScene=g.scene==='matjazCave'&&G.dialogue&&G.target?.kind==='chest';
    const partner=G.dialogue?.partner;
    if(boat)Dolina.crossing.pan(camera,look);
    if(vista){
      const [u,v]=vista.focus;
      camera.position.set(vista.x/32+0,land.ground(vista.x/32,vista.y/32)+2.26,vista.y/32+.91);
      look.set(u,land.ground(u,v)+4.15,v)
    }
    if(!indoor){
      // Stay above the ground at low pitch while still letting the player look up.
      if(!boat&&!vista&&!ride&&!panorama&&elevation<0)look.y-=sin(elevation)*length;
      camera.position.y=max(camera.position.y,land.height(camera.position.x,camera.position.z)+.68)
      if(!ride&&!vista&&(z<46&&x<171||x>288&&x<350&&z>84&&z<124)){
        // Keep the eye above a ridge when the orbit crosses an uphill bend.
        for(let i=1;i<9;i++){
          const f=i/9,u=x+(camera.position.x-x)*f,v=z+(camera.position.z-z)*f;
          camera.position.y=max(camera.position.y,look.y+(land.height(u,v)+.36-look.y)/f)
        }
      }
    }
    camera.lookAt(look);if(flying)camera.rotateZ(-ride.turn*.072+drift*.54+.004*beat);camera.updateMatrixWorld();camera.getWorldDirection(forward);
    forward.y=0;forward.normalize();
    reach=panorama||vista?0:hypot(look.x-camera.position.x,look.z-camera.position.z);
    focusY=ride?.phase==='mount'&&ride.t<1.78?y+1:min(look.y,aimHeight+1.04);
    hSpread=Math.tan(camera.fov*pi/360)*camera.aspect;
    tiltExtra=max(0,camera.position.y-look.y)*1.32+1.6;

    const hour=G.hour,arc=(hour-6)*pi/12,day=ease(-.22,.19,sin(arc));
    const cloudTarget=G.weather==='sunny'?0:G.weather==='cloudy'?.55:.86;
    const fade=changed?1:1-Math.exp(-dt*1.32);
    cloud+=(cloudTarget-cloud)*(changed?1:1-Math.exp(-dt*.62));
    const snowy=indoor?0:ease(.06,.91,Dolina.wilds.snow(x,z));
    const shower=!indoor&&(G.weather==='rain'||G.weather==='storm');
    snowMix+=(snowy-snowMix)*fade;
    rainMix+=((shower?1-snowy:0)-rainMix)*fade;
    squall+=((G.weather==='storm'?1:0)-squall)*fade;
    const solarHeight=sin(arc),east=cos(arc);
    const dusk=1-ease(.02,.62,abs(solarHeight));
    const amber=(1-ease(.12,.78,abs(solarHeight)))*(.83+.17*east);
    const clear=1-cloud*.91,heat=amber*clear;
    const handoff=ease(-.207,.042,solarHeight);
    // Keep a low azimuth at dawn. The night arc runs from east to west too.
    skyLight.solar.set(.79*east,.32+.65*solarHeight,-1+.27*solarHeight).normalize();
    skyLight.lunar.set(-.79*east-.13,.303-.137*solarHeight,-1).normalize();
    sun.copy(skyLight.lunar).lerp(skyLight.solar,handoff).normalize();
    const direct=1-3.68*handoff*(1-handoff);
    Object.assign(skyLight,{heat,clear,energy:direct,day});
    light.position.set(x,y,z).addScaledVector(sun,31);light.target.position.set(x,y,z);
    light.color.set(0x9bbfff).lerp(color(0xfffaf0).lerp(color(0xff8848),heat),handoff);
    light.intensity=(.95+day*2.7+.26*heat*day)*direct*(1-cloud*.89);
    hemi.color.set(0x668ac5).lerp(color(0xdce9ff).lerp(color(0xffb486),heat),day);
    hemi.groundColor.set(0x44567e).lerp(color(0xb49571).lerp(color(0xca784d),heat),day);
    hemi.intensity=.73+day*.71+cloud*.31;
    if(indoor){
      hemi.groundColor.set(0xb49571);light.color.set(maze?0x99b3ce:0xffc383);hemi.color.set(maze?0x7d99b3:0xf8d9b2);
      hemi.intensity=maze?1.17:1.55;light.intensity=maze?.73:1.12
    }
    scene.fog.color.set(0x203758).lerp(color(0x80999a).lerp(color(0xe29264),heat),day).lerp(color(0x758890),cloud*(.12+.4*day));
    const range=boat?98:ride||vista?flightRange():viewRange;
    horizon=range;K.horizon.value=indoor?500:range;
    // Clear foreground at all times. Only fade into the sky as the render range ends.
    scene.fog.near=indoor?(maze?13:19):96;
    scene.fog.far=indoor?(maze?35:48):190;
    if(indoor)scene.fog.color.set(maze?0x131e25:0x493120);
    airTint.lerp(scene.fog.color,fade);scene.fog.color.copy(airTint);
    scene.background=indoor?color(maze?0x0d141a:0x2e2119):scene.fog.color;
    land.update(camera,skyLight,day,cloud,indoor,range);
    let nearestFire=null,fireDist=8;
    if(!indoor&&!ride)for(const loc of buildings.fires){
      const d=hypot(loc[0]-x,loc[2]-z,loc[1]-y);
      if(d<fireDist){fireDist=d;nearestFire=loc}
    }
    // A slow swell punctuated by small, non-periodic licks on wood and skin.
    const flameTime=K.time.value;
    const flicker=reduce?0:.092*sin(flameTime*6.28+.84*sin(flameTime*3.37))+.058*sin(flameTime*14.27)+.031*sin(flameTime*23.4);
    if(!menu&&!G.map&&!bagOpen()){
      if(rainMix>.11&&clock>rainAt){GameAudio.play('rain');rainAt=clock+.38+(1-rainMix)*.58}
      if(!ride&&clock>crackleAt&&(nearestFire||indoor&&!maze)){
        GameAudio.play('hearth');crackleAt=clock+.34+rain()*.93
      }
    }
    const orb=G.player.bolts?.find(b=>b.kind!=='arrow');
    fire.color.set(orb?orb.kind==='star'?0x70edff:0xc7ff38:0xff922e);
    if(orb){fire.position.set(orb.x/32,orb.alt,orb.y/32);fire.intensity=(orb.kind==='star'?3.5:7)*ease(0,orb.charge,orb.age)}
    else if(ride?.phase==='mount'){fire.position.set(x,y+1.66,z);fire.intensity=7*(1-ease(.78,2.12,ride.t))}
    else if(ride)fire.intensity=0;
    else if(nearestFire){
      fire.position.set(nearestFire[0]+flicker*.31,nearestFire[1]+.9+flicker*.58,nearestFire[2]);
      fire.color.setRGB(1,.27+.31*flicker,.034+.11*flicker);
      fire.intensity=(7.14+1.87*cloud)*(1+flicker)*(1-ease(6.7,8,fireDist))
    }else if(indoor&&!maze){
      const {fireX,fireZ}=G.lore.plan();
      fire.position.set(fireX,1.35+flicker*.48,fireZ+1.03);
      fire.intensity=g.scene==='trentaLoft'?3.4:9.55*(1+flicker)
    }else if(indoor||day<.72){
      fire.position.set(x+.38,y+1.46,z+.5);
      fire.intensity=indoor?4.8:1.55*(1-ease(.07,.72,day))
    }
    else fire.intensity=0;
    K.begin();const rooms=indoor?buildings.interior(g.scene,clock,camera.position,occluded):null;
    if(!indoor){
      tracked=G.questTarget();
      scenery.world(see,clock,actor,dt,occluded);extra.world(see,clock);
      frontier.draw(x,z,camera,see,occluded,clock,quality,day);
      plants.draw(x,z,quality,range,see,occluded,day,clock,skyLight,cloud);buildings.draw(see,occluded,clock,ride?0:quality,day,dusk,camera.position,cloud);
      for(const group of [G.npcs,G.enemies])for(const o of group){
        if(o.dead)continue;
        const u=o.x/32,v=o.y/32,d=hypot(u-x,v-z);
        const limit=ride||vista?22:[17,23,27][quality];
        if(d>limit||!see(u,v,1.45))continue;
        K.actorFade=1-ease(limit-4,limit,d);
        const enemy=group===G.enemies,h=land.ground(u,v)+actor(o,false,enemy,clock,dt,false);
        K.actorFade=1;
        if(menu||ride||partner||vista||boat)continue;
        if(!enemy&&!vista&&!G.dialogue){
          const mark=questMark(o,u,h+.16,v,d);
          if(!mark&&G.target?.o===o&&d<1.78&&G.travelChoices>1)diamond(u,h+.35,v);
          if(d<3.6&&(o===G.target?.o||mark||o.merchant))caption(u,h+(mark?.82:.16),v,o.name,'#ffe8b7',15)
        }
        else if(enemy&&!o.passive){
          if(o.pulse>0)warning(o);
          queuePlate(o,u,h,v,d)
        }
      }
      if(!boat&&!menu&&!vista&&!ride&&!G.dialogue){
        const q=tracked,u=q.x/32,v=q.y/32,d=hypot(x-u,z-v);
        let marked=false;
        for(const o of G.lore.places){
          if(!Dolina.places.visible(o,g))continue;
          if(o.custom&&!G.adventure.eligible(o))continue;
          const a=o.x/32,b=o.y/32,r=hypot(a-x,b-z);
          if(r>14)continue;
          const h=land.ground(a,b)+({fenBoat:3.1,fenStone:2.56,aerie:1.95,mask:1.13,cart:1.86,seal:1.85,goat:2.33,green:2.22,oak:4,birch:3.26,loom:1.9}[o.shape]||1.46);
          if(o.reward){
            if(!g.discoveries[o.id]&&r<4.4)diamond(a,h,b,r<2.6?G.items[o.reward].name:'');
            continue
          }
          const mark=questMark(o,a,o.id==='minaRibbon'?h-.64:h,b,r);
          if(o.id===q.id&&mark)marked=true;
          if(r<3.2&&o.id!=='minaRibbon'&&(mark||o.shape==='ledge'))caption(a,h+(mark?.73:.45),b,o.name,'#ffe7bf',15)
        }
        if(d<12&&!marked&&!plates.some(p=>p.o.id===q.id)&&!G.npcs.includes(G.lore.known(q.id))){
          const site=G.lore.known(q.id);
          if(!site||!G.lore.places.includes(site))questMark(site||q,u,land.ground(u,v)+(site?2.36:1.55),v,d)
        }
        const pick=G.target;
        if(pick?.kind==='resource'){
          const {x,y,type}=pick.o;
          const h=type==='tree'?1.25:type==='rock'?1:.61;
          if(hypot(q.x-x,q.y-y)>4)diamond(x/32,land.ground(x/32,y/32)+h,y/32)
        }
        for(const portal of G.portals){
          const a=portal.x/32,b=portal.y/32;
          if(q.id===portal.id)continue;
          if(G.lore.mazes[portal.id]&&hypot(a-x,b-z)<(portal.secret&&!g.chests[portal.id]?2.6:5))diamond(a,land.ground(a,b)+2.36,b,portal.name);
          else if(G.target?.o===portal&&hypot(a-x,b-z)<1.76)caption(a,land.ground(a,b)+1.62,b,portal.name,'#ffde90',14)
        }
      }
    }else{
      if(g.scene==='trenta80a'){
        if(!menu)diamond(14.4,1.74,11.38,Dolina.i18n.en?'↑  Bedrooms':'↑  Spalnice')
      }else if(g.scene!=='trentaLoft')scenery.room(g.scene,rooms.goal,clock,actor,dt,camera.position,occluded,rooms);
      if(!menu&&maze&&G.lore.room().mode&&G.lore.room().mode!=='lava'){
        const zone=G.lore.room();
        for(const [i,[a,b]] of zone.pads.entries())if(zone.mode==='flame'?!(g.braziers&1<<i):zone.order[(g.scene==='iceBell'?g.iceTune:g.chimes)||0]===i)diamond(a,2.28,b)
      }
      if(!menu&&G.lore.known(g.scene)?.cellar)diamond(G.lore.stairs.x/32,1.52,G.lore.stairs.y/32,'↓  Stopnice v klet');
      if(!menu&&(g.scene==='kresnikInn'||G.lore.known(g.scene)?.inn))for(const o of G.lore.inn)diamond(o.x/32,1.67,o.y/32,o.id==='cards'?'Remi':'Pult');
      const king=g.scene==='matjazCave',home=G.lore.known(g.scene)?.home,own=g.scene==='hearthHome';
      if(!maze&&!own&&!menu&&G.lore.plan().bed){
        if(g.scene==='trentaLoft')for(const [a,b] of [[18.25,9.68],[18.76,14.98]])if(hypot(a-x,b-z)<4.3)caption(a,1.21,b,'Postelja','#ffe6ab',14);
        const bed=G.lore.plan().bed;
        if(hypot(bed.x-g.x,bed.y-g.y)<156)caption(bed.x/32,1.21,bed.y/32,'Postelja','#ffe6ab',14)
      }
      if(own){
        extra.home(clock,occluded);
        if(!menu&&!G.player.sitting)for(const o of G.adventure.inside)if(hypot(o.x-g.x,o.y-g.y)<245)
          diamond(o.x/32,1.38,o.y/32,o.name)
      }
      if(!own&&!menu&&!kingScene&&g.scene!=='trentaLoft'&&(!maze||clock-mazeEntry<3.1||hypot(rooms.goal.x/32-x,rooms.goal.y/32-z)<3)&&(!g.chests[g.scene]||king||home))diamond(rooms.goal.x/32,king?2.12:1.12,rooms.goal.y/32,king?'Kralj Matjaž':home?'Ognjišče':'Skrinja');
      if(!kingScene&&hypot(rooms.exit.x/32-x,rooms.exit.y/32-z)>1.65&&(!maze||clock-mazeEntry<3.1||hypot(rooms.exit.x/32-x,rooms.exit.y/32-z)<3))caption(rooms.exit.x/32,.45,rooms.exit.y/32,g.scene==='trentaLoft'?(Dolina.i18n.en?'Downstairs':'V pritličje'):'Izhod')
    }
    const deck=!indoor&&ferry(boat,see,clock);
    if(boat)actor(g,true,false,clock,dt,false,deck);
    else if(!vista){
      const rising=ride?.phase==='mount'&&!reduce;
      const saddle=ride&&(!rising||ride.t>.72)?dragon(g,aimHeight,clock,y,!reduce&&!menu&&!G.map&&!bagOpen()):null;
      if(saddle?.flame){
        fire.position.copy(saddle.muzzle);fire.color.set(0xff8931);fire.intensity=8*saddle.flame
      }
      if(rising&&ride.t<1.78){
        const lift=ease(.87,1.78,ride.t);
        G.player.ascent=lift*(aimHeight-y+.1);
        actor(g,true,false,clock,dt,indoor,null);G.player.ascent=0
      }else if(ride?.phase==='land'&&ride.t>.83){
        const f=ease(.83,1.23,ride.t);
        G.player.ascent=1.84*(1-f)+.32*sin(pi*f);
        G.player.dismount=1.19*sin(f*pi*.76);actor(g,true,false,clock,dt,false,null);
        G.player.ascent=G.player.dismount=0
      }else actor(g,true,false,clock,dt,indoor,saddle)
    }
    if(!boat&&!ride&&G.adventure.dog&&(g.scene==='world'||g.scene==='hearthHome'))extra.dog(G.adventure.dog,clock,indoor);
    if(!indoor&&(ride?.phase==='mount'||G.player.bolts?.length))lightTrail(x,y,z,ride);
    if(!boat&&!ride)for(const o of G.loot){
      if(o.taken||o.scene!==g.scene||hypot(o.x-g.x,o.y-g.y)>360)continue;
      const u=o.x/32,v=o.y/32,h=indoor?0:land.ground(u,v);
      extra.drop(o,u,h,v,clock);
      if(!menu&&(G.target?.o===o||G.items[o.item]?.rare||o.item==='coin'&&hypot(o.x-g.x,o.y-g.y)>64))diamond(u,h+.52,v)
    }
    K.end();
    // A cached shadow matrix and map remain paired until the next light pass.
    // Keep stale village shadows out of the air and off the interior.
    shadow.intensity=indoor||ride?0:1;
    renderer.shadowMap.needsUpdate=quality>0&&!indoor&&!ride&&(!shadow.map||changed||now-shadowAt>=(quality===2?66:132));
    if(renderer.shadowMap.needsUpdate)shadowAt=now;
    renderer.info.reset();
    land.reflectWater(renderer,camera,ride?0:quality,x,z,now);
    optics.draw(scene,camera,quality,skyLight,indoor,ride?null:shadow,K.time.value);
    if(!indoor)atmosphere(x,z,day);
    sparks();
    if(ride?.touch&&ride.phase==='land'){
      const f=sat((ride.t-.82)/.44);
      ctx.save();
      for(let j=0;j<21;j++){
        const a=j*2.399,r=.54+f*(1.34+.42*sin(j));
        if(!point(x+r*sin(a),y+.21+f*(.36+.2*cos(j)),z+r*cos(a)))continue;
        const rad=4+f*21,g=ctx.createRadialGradient(projected.x,projected.y,0,projected.x,projected.y,rad);
        g.addColorStop(0,Dolina.wilds.snow(x,z)>.4?'#fafcff':'#d7b889');g.addColorStop(1,'#eee0ca00');
        ctx.fillStyle=g;ctx.globalAlpha=(1-f)*.61;ctx.fillRect(projected.x-rad,projected.y-rad,rad*2,rad*2)
      }
      ctx.restore()
    }
    for(const o of G.particles){
      if(!point(o.x/32,y+.54,o.y/32))continue;
      ctx.fillStyle=o.color;ctx.fillRect(projected.x,projected.y,o.size,o.size)
    }
    for(const f of G.floaters)caption(f.x/32,y+2.25-f.life,f.y/32,f.s,f.color,18);
    drawPointers();healthBars();
    if(frame%5===1||changed){
      const o=G.player.action?.o||G.target?.o,job=$('job');
      job.hidden=!!(menu||indoor||vista||!['tree','rock'].includes(o?.type));
      if(!job.hidden){
        const chop=o.type==='tree',xp=g.skills[chop?'woodcut':'mining'];
        job.textContent=(chop?'Drvarjenje':'Rudarjenje')+'  ·  '+(1+Math.floor(Math.sqrt(xp/25)))+'. raven  ·  '+xp+' XP'
      }
      const status=Dolina.i18n.t('Kresnik'+(g.prayer?'  ✦'+g.prayer:'')+'   ·   '+g.level+'. raven     '+max(0,Math.ceil(g.hp))+' / '+g.maxHp);
      if($('healthText').textContent!==status)$('healthText').textContent=status;
      const mp=Math.floor(g.mana);
      if($('mana').dataset.value!==String(mp)){
        $('mana').dataset.value=mp;$('mana').style.width=mp+'%';$('manaCount').textContent=mp+' MP'
      }
      $('life').style.width=sat(g.hp/g.maxHp)*100+'%';$('growth').style.width=sat((g.xp-45*(g.level-1)**2)/(45*(2*g.level-1)))*100+'%'
    }
  }
  function stats(){return {orbit:orbit*180/pi,pitch:Math.round(smoothPitch*180/pi*10)/10,quality:choice==='native'?'Native':choice==='fullhd'?'Full HD':names[quality],size:[canvas.width,canvas.height],frame,aa:optics.samples()?'MSAA '+optics.samples()+'x + FXAA':'FXAA',clearUntil:Math.round(scene.fog.near),hdr:optics.active(),shaftSamples:optics.steps(),reflections:land.reflecting(),calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,...renderer.info.memory}}
  function dispose(){if(disposed)return;disposed=true;display.remove();ac.abort();land.releaseWater();optics.dispose();K.dispose();renderer.dispose();delete window.mahGraphics}
  window.mahGraphics={stats};
  return {settings,centre,face,draw,reset,stats,ground:land.ground,orbit:()=>orbit,road:land.road,footprints:buildings.footprints,yaw:()=>angle,impact,wall:buildings.wall,cliff:(x,z,u,v)=>(land.height(u,v)-land.height(x,z))>2.42*hypot(u-x,v-z),bagOpen,toggleBag,dispose}
};
