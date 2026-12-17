// Coordinates are in world metres. Wet hollows share the lake's zero plane
// but remain shallow enough to wade through. Only the original deep water blocks movement.
Dolina.wilds=(()=>{
  const {min,max,sin,cos,hypot,abs}=Math;
  function smooth(a,b,v){
    const t=min(1,max(0,(v-a)/(b-a)));return t*t*(3-2*t)
  }
  const huts=[[76.6,17.1,1,'Lovska koča'],[87,16.9,1,'Planšarija'],[76.5,22.3,2,'Hiša oglarja'],[90.5,22.5,1,'Koča pri izviru']];
  const finds=[
    ['fenStone','Potopljeni prestol',162,108,'fenSword'],
    ['fenBoat','Razbitina čolna',197,91,'fenBow']
  ];
  const people=T=>[
    ['planina','Planšarica Zala',82.5,21.7,'#964839','#d1ac73','Kadar nad goro zakroži orel, pastirji vemo, da se bo megla razkadila.'],
    ['goran','Lovec Gorazd',76.9,18.75,'#344e5b','#904c2d','Od dvorane sledi stezi mimo jame. Na vzhodnem grebenu gnezdi planinski orel.'],
    ['ognjar','Oglar Vid',85.7,20.36,'#625047','#c8c0ab','Kralj Matjaž spi tik pod vrhom. Pevka v Kresnikovem še pozna njegovo pesem.'],
    ['colnarka','Čolnarka Breda',153,78,'#3e5b50','#894730','Na jugozahodu iz vode moli kamnit prestol. Na vzhodu poišči razbit čoln z belim jadrom. Rumene kresnice se zbirajo ob obeh.']
  ].map(([id,name,x,z,body,hair,ambient])=>({id,name,x:x*T,y:z*T,body,hair,ambient}));
  function bog(x,z){
    if(x<=141||x>=215||z<=70||z>=124)return 0;
    const dx=(x-178)/37,dz=(z-97)/27;
    return smooth(1,.68,dx**4+dz**4+.059*sin(x*.45+z*.37)+.034*cos(z*.76))
  }
  function mireLevel(x,z){
    const mud=-.068+.146*sin(.43*x+.23*z)+.108*cos(z*.71-.16*x)+
      .073*sin(x*.94+sin(z*.66)*1.6)+.041*sin(x*1.67+z*1.18)+.017*cos(3.2*z+.36*x);
    const island=min(hypot(x-162,z-108),hypot(x-197,z-91),hypot(x-153,z-78));
    return max(-.265,mud,.19-.017*island*island)
  }
  const wet=(x,z)=>bog(x,z)>.5&&mireLevel(x,z)<-.028;
  const snow=(x,z)=>x>210?Dolina.east.snow(x,z):x<58||x>165||z>35?0:
    smooth(59,73,x)*smooth(165,148,x)*smooth(34,22,z+1.05*sin(x*.51)+.51*cos(x*.87))*smooth(3,8,z);
  // A glacial basin under the north face, adjoining saddles and a wind-scoured
  // summit. Flatten only the inhabited shelf, the nest lip and the two portals.
  const shelves=[[91,10.3,9.42,1.96],[74,13,9.33,1.73],[100,10.6,22.15,1.79]];
  function mountain(x,z,base){
    if(x<58||x>171||z>39||z<2)return base;
    const belt=smooth(58,74,x)*smooth(171,149,x)*smooth(39,20,z)*smooth(3,9,z);
    if(!belt)return base;
    const summit=(u,v,w,d,h)=>h*smooth(1,.17,hypot((x-u)/w,(z-v)/d))*.82;
    const ridge=max(summit(70,13,12,16,13),summit(80,8.5,13,13,15),summit(87.6,7.3,8,7.9,20),
      summit(100,10.6,15,16,16.9),summit(109,16,9,13,13),summit(121,11,15,20,19),summit(132,14,11,14,15),summit(144,11,16,16,23),summit(154,17,13,17,14),summit(68,23,10,12,6.6));
    const ribs=sin(x*1.6+.47*z)+.7*cos(z*1.24-.56*x)+.33*sin(x*2.85-z*.89);
    let rock=6.9+ridge+ribs*(.083+min(1,ridge/8)*.16)+.57*sin(x*.5+.37*z);
    const edge=max(74.2-x,x-92,12.85-z,z-23.35);
    rock=7.1+.043*sin(.92*x)*cos(.44*z)+(rock-7.1)*smooth(0,3.8,edge);
    for(const [u,v,h,r] of shelves){
      const f=smooth(r,r+2.6,hypot(x-u,z-v));rock=h+(rock-h)*f
    }
    const surface=base+(rock-base)*belt;
    return x>88&&x<163&&z<31?Dolina.paths.grade(x,z,surface):surface
  }
  return {huts,people,finds,bog,wet,mireLevel,snow,mountain}
})();

// Bare alder silhouettes and snow-laden spruce are instanced by the normal tree
// renderer, so harvesting, occlusion and distance rules apply to the whole tree.
Dolina.winterTrees=(K,fan)=>{
  const {model,rand}=K,{sin,cos}=Math;
  const dead=[0,1,2].map(j=>model(({line})=>{
    const dice=rand(227+j*15),bark=[0x9a8b78,0x867968,0xb6ac94][j];
    const branch=(a,b,r,t,col=bark)=>line('bark',col,a,b,r,t,5);
    let stem=[0,-.23,0];
    for(let i=0;i<6;i++)branch([0,.27,0],[.64*sin(2.4*i),-.14,.64*cos(2.4*i)],.13,.052);
    for(let i=0;i<5;i++){
      const a=i*2.39+j,bend=.21+.13*dice();
      const p=[stem[0]+bend*sin(a),stem[1]+.74+.28*dice(),stem[2]+bend*cos(a)];
      branch(stem,p,.255-i*.046,.204-i*.046);
      if(i){
        const angle=a+.71*dice(),step=(src,l,h,d)=>[src[0]+l*sin(d),src[1]+h,src[2]+l*cos(d)];
        const elbow=step(stem,.62,.31+dice()*.48,angle),tip=step(elbow,.43+dice()*.5,.34*dice(),angle+.3);
        branch(stem,elbow,.122-i*.014,.068);branch(elbow,tip,.073,.031);
        branch(elbow,step(elbow,.33,.46+dice()*.47,angle-.5),.05,.011);
        branch(tip,step(tip,.29,.45+dice()*.36,angle+.77),.036,.005);
        if(i!==3)branch(tip,step(tip,.41,.13,angle-.91),.033,.008);
        if(i<3&&dice()>.39)for(let k=0;k<2;k++){
          const root=step(tip,-.185*k,0,angle+.3);
          branch(root,step(root,.05,-.28-.48*dice(),angle),.033,.004,0x788154)
        }
      }
      stem=p
    }
  }));
  const pine=model(({pole,line,part,plane})=>{
    const dice=rand(425068);
    pole('bark',0x907658,0,2.1,0,.175,.038,5.1,7);
    for(let i=0;i<3;i++)part(plane,'pine',0x64807a,0,3.3,0,3.15,5.05,1,0,i*Math.PI/3);
    for(let j=0;j<8;j++){
      const y=1.48+j*.545,r=1.46-.129*j;
      const green=j<3?0x405e4f:0x719487;
      for(let k=0;k<6;k++){
        const a=1.047*k+j*2.4+.22*dice(),length=r*(.79+.41*dice()),x=length*sin(a),z=length*cos(a);
        const h=y-.31*length-.22*dice();
        part(fan,'spray',green,0,y+.11,0,length*1.03,length,length,.24,a,.15*dice());
        if((k+j)%4===0)continue;
        line('plain',j<2?0xaac2d0:0xe6f2f6,[x*.14,y+.064,z*.14],[x*.87,h+.15,z*.87],.17*length,.039,5);
        part(fan,'spray',0xe8f5fe,0,y+.27,0,length*.84,length*.71,length*.93,.24,a,.11)
      }
    }
  });
  return {dead,pine}
};

Dolina.frontier=function(K,G,L){
  const {model,add,materials,fade,pi,rand,T,ease,canvas}=K;
  const {sin,cos,hypot,max,min,abs,atan2}=Math,zone=Dolina.wilds;
  const seed=rand(32117);
  const gold=0xf5c15d,ivory=0xfff0cf,bronze=0xb9824a;
  // Common reeds form irregular tussocks along shallow water lines.
  const rush=model(({line})=>{
    for(let j=0;j<17;j++){
      const a=j*2.4,l=.21+seed()*.46,h=.38+seed()*.57;
      const x=l*sin(a),z=l*cos(a);
      line('plain',[0x6a763d,0x978449,0x92995b][j%3],[x*.47,-.15,z*.47],[x,h,z],.044,.002,3);
      if(j%5===1){
        const top=[x*.62,h+.17,z*.62];
        line('plain',0x9d925b,[x*.48,-.14,z*.48],top,.016,.009,3);
        line('plain',0x743c1f,top,[top[0]+x*.03,h+.4,top[2]+z*.03],.035,.028,5)
      }
    }
  });
  const lily=model(({pole,line})=>{
    for(let j=0;j<6;j++){
      const x=.43*sin(j*2.39),z=.41*cos(j*2.39),r=.091+.103*seed();
      pole('plain',j%2?0x707c35:0x596b39,x,.014,z,r,r,.009,8)
    }
    for(let k=0;k<6;k++)line('plain',ivory,[0,.02,0],[.105*sin(k*1.047),.111,.105*cos(k*1.047)],.05,.009,4);
    pole('plain',gold,0,.08,0,.04,.027,.085,6)
  });
  const reeds=[],lights=[],banks=[];
  for(let i=0;i<1730;i++){
    const x=143+seed()*70,z=72+seed()*50;
    if(zone.bog(x,z)<.31||hypot(x-162,z-108)<2||hypot(x-197,z-91)<2)continue;
    const h=L.height(x,z);
    if(i<145)lights.push([x,z,i]);
    if(i<91)banks.push([x,z,seed()*6.28,7+seed()*12]);
    if(h<-.08&&seed()<.16)reeds.push([x,z,0,seed()*pi,.54+seed()*.84,true]);
    else if(h>-.15&&h<.17&&seed()>.25)reeds.push([x,z,h,seed()*pi,.48+seed()*.68,false])
  }
  const bank=canvas(256,64,c=>{
    // Several overlapping, feathered lobes avoid a straight fog horizon.
    for(let i=0;i<90;i++){
      const x=41+seed()*174,y=23+seed()*18,r=9+seed()*13;
      const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,'#ffffff6b');g.addColorStop(1,'#ffffff00');
      c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
    }
  });
  materials.bank=new T.MeshBasicMaterial({map:bank,transparent:true,opacity:.37,depthWrite:false,side:T.DoubleSide});
  materials.gnat=new T.MeshBasicMaterial({map:fade,transparent:true,opacity:.87,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide});
  const sheet=m=>model(({part,plane})=>part(plane,m,0xffffff,0,0,0));
  const mist=sheet('bank'),halo=sheet('gnat'),fly=sheet('lit');
  for(const entry of [...mist,...halo,...fly])entry.far=true;
  const ring=model(({part})=>part(new T.TorusGeometry(.96,.014,3,28),'lit',0x95b5a7,0,0,0,1,1,1,-pi/2));
  function spark(x,y,z,t,a,big){
    const face=atan2(eye.x-x,eye.z-z);
    const pulse=.72+.24*sin(t*2.55+a)+.09*sin(a*2.9-t*3);
    const r=(big?.039:.028)*pulse,glow=r*(big?16:12);
    add(fly,x,y,z,face,r,r,1,0xffffbd);
    add(halo,x,y,z,face,glow,glow,1,big?0xffbe35:0xbce939)
  }
  const stone=model(({rock,line,pole})=>{
    rock('cliff',0x97aaa1,0,.24,0,1.66,1.22,1.41,.2);
    for(const s of [-1,1]){
      rock('cliff',0x86a599,.52*s,.66,-.16,.47,1.71,.59,0,0,-s*.14);
      line('plain',bronze,[s*.22,.83,.5],[s*.55,1.41,.16],.048,.02)
    }
    pole('metal',gold,0,.48,.673,.118,.123,.051,8,pi/2)
  });
  const blade=model(({b,pole,line,s})=>{
    b('metal',0x7ef9ea,0,1.18,0,.142,1.09,.06);
    line('lit',0xb7ffff,[0,.72,.036],[0,1.67,.036],.014);
    b('plain',gold,0,1.7,0,.69,.077,.119);
    for(const i of [-1,1])line('metal',gold,[i*.13,1.71,0],[i*.4,1.58,0],.061,.012);
    pole('plain',0x382925,0,1.935,0,.066,.059,.42);
    s('metal',gold,0,2.19,0,.172,.181,.172);
    s('lit',0x60efcb,0,1.7,.068,.134,.138,.072)
  });
  const hull=model(({b,line,part,plane})=>{
    for(const s of [-1,1]){
      for(let i=0;i<3;i++)b('wood',0x895032,0,i*.133,.246*s+i*.061*s,1.91,.132,.093,.37*s);
      for(const k of [-1,1])line('wood',0xa47846,[k*.92,.29,.37*s],[k*1.42,.51,0],.083,.048);
      b('wood',0xa7855e,.56*s,.32,0,.198,.064,.75)
    }
    b('wood',0x915834,0,.031,0,2.21,.13,.61);
    line('wood',0x926646,[-.6,.33,0],[-.91,2.81,-.15],.063,.041);
    for(const k of [0,1,2])part(plane,'plain',ivory,-.27,2.52-k*.191,-.125,.99-k*.31,.22,1,0,0,-.1)
  });
  const bow=model(({line})=>{
    for(const k of [-1,1]){
      const elbow=[.51,1.25+k*.49,0],tip=[.15,1.25+k*.79,0];
      line('metal',0x89e2c6,[.57,1.25,0],elbow,.047,.034);
      line('plain',gold,elbow,tip,.038,.019);
      line('lit',0xfff8c8,tip,[.09,1.25,0],.006);
      line('plain',ivory,tip,[.195,1.25+k*.905,0],.036,.002)
    }
  });

  const nest=model(({rock,line,s})=>{
    rock('cliff',0x87959e,0,.11,0,1.57,.79,1.32);
    for(let i=0;i<42;i++){
      const a=i*2.39,y=.41+i*.007,r=.46+.076*seed();
      line('plain',i%3===0?0xc39554:0x754028,[sin(a)*r,y,cos(a)*r],[sin(a+1.54)*r,y+.066,cos(a+1.54)*r],.055,.019)
    }
    for(const k of [-1,0,1])s('plain',ivory,k*.175,.679,k*k*.051,.148,.221,.154,0,0,k*.46)
  });
  const feather=model(({line})=>{
    line('plain',gold,[-.27,.68,.119],[.389,1.55,.119],.019,.009);
    for(let k=0;k<14;k++){
      const f=k/14,x=f*.49-.196,y=.79+f*.654,len=.18*sin(.26+f*2.8);
      line('lit',0xd6f7ff,[x,y,.119],[x+len,y+len*.28,.113],.035,.001);
      line('plain',ivory,[x,y,.119],[x-len*.37,y+len,.126],.037,.005)
    }
  });
  const seal=model(({rock,pole,line})=>{
    rock('cliff',0x90949e,0,.56,0,1.27,1.93,.89);
    rock('plain',0xe8f5ff,0,1.32,0,.96,.29,.76);
    pole('plain',0x382f2b,0,.867,.42,.324,.324,.06,12,pi/2);
    for(let j=0;j<8;j++){
      const a=j*pi/4;
      line('plain',gold,[.068*cos(a),.866+.068*sin(a),.47],[.259*cos(a),.866+.259*sin(a),.467],.023,.018)
    }
  });
  const eagle=model(({s,line})=>{
    s('plain',0x543322,0,0,0,.229,.226,.647);
    s('plain',0xc09a62,0,.056,.29,.171,.189,.218);
    line('plain',gold,[0,.034,.36],[0,-.018,.478],.058,.01);
    for(const k of [-1,1]){
      line('plain',0x613925,[0,0,0],[k*.59,.098,.086],.18,.117);
      for(let j=0;j<6;j++)line('plain',j<2?0x432819:0x33231e,[k*.42,.068,.142-.047*j],[k*(.97-.077*j),.16,-.036-.079*j],.079,.024);
      line('plain',0x714825,[0,0,-.144],[k*.084,.024,-.531],.109,.06)
    }
  });
  const marks={fenStone:stone,fenBoat:hull,aerie:nest,eastNest:nest,seal};
  const anchors=G.lore.places.filter(o=>marks[o.id]).map(o=>{
    const x=o.x/32,z=o.y/32;return {o,x,z,h:L.ground(x,z)}
  });
  const lastSteps=[];
  let eye,foot=-1;
  function draw(px,pz,cam,see,occluded,t,quality,day){
    eye=cam.position;
    const s=G.state,phase=s.tales.eagle||0;
    for(const {o,x,z,h} of anchors){
      if(!see(x,z,2))continue;
      if(occluded(x,z,o.id==='fenBoat'?1.39:.73,h+(o.id==='fenBoat'?2.8:1.75),.57))continue;
      add(marks[o.id],x,h,z);
      if(o.id==='eastNest'&&!(s.tales.skyward>=5))add(eagle,x,h+.95,z,.4,.52,.52,.52);
      if(o.id==='aerie'&&phase<2)add(feather,x,h,z,.19*sin(t));
      if(o.id==='seal'&&phase>=3)add(halo,x,h+.88,z+.49,0,1.38,1.38,1,0xffd26d);
      if(!o.reward||s.discoveries[o.id])continue;
      add(o.id==='fenStone'?blade:bow,x,h+.067*sin(1.7*t),z,.33*sin(.53*t));
      for(let i=0;i<11;i++){
        const a=t*.56+i*2.4,r=.51+.71*sin(i)**2;
        spark(x+r*sin(a),h+1.24+.88*sin(a*.74+i),z+r*cos(a),t,i,true)
      }
    }
    if(pz<115)for(const [u,v] of [[300,61],[426,51]]){
      if(abs(u-px)>98||u===426&&!(s.tales.skyward>=5))continue;
      const a=t*.47+u,x=u+7.82*sin(a),z=v+5.25*cos(a);
      if(see(x,z,2))add(eagle,x,L.ground(u,v)+5.71+.52*sin(a*2),z,atan2(7.82*cos(a),-5.25*sin(a)),1.54,1.54,1.54,0xffffff,.07*sin(2*a),.26+.104*sin(a))
    }
    if(abs(px-94)<54&&pz<54&&phase>=2){
      const k=ease(0,1,phase-1),a=t*.61;
      const x=100-9*k+5.41*sin(a),z=10.6+1.6*k+3.18*cos(a);
      if(see(x,z,1.62))add(eagle,x,25.9-5.3*k+.91*sin(a*2),z,atan2(5.41*cos(a),-3.18*sin(a)),1.26,1.26,1.26,0xffffff,.097*sin(2*a),.21+.176*sin(a))
    }
    const density=zone.bog(px,pz),ford=G.riverBank(px,pz)<0;
    if(!s.ride&&!G.player.air&&(ford||density&&zone.wet(px,pz))){
      const step=G.player.walk;
      if(step!==foot&&(lastSteps.length===0||t-lastSteps.at(-1)[2]>.29)){
        lastSteps.push([px,pz,t,ford]);foot=step
      }
    }
    while(lastSteps.length&&t-lastSteps[0][2]>1.05)lastSteps.shift();
    for(const [x,z,born,splash] of lastSteps){
      const f=(t-born)/1.05,r=.19+.58*f;
      if(f>=0)add(ring,x,.014,z,0,r,1,r,K.color(splash?0xadd7de:0x466557).lerp(K.color(splash?0x214154:0x182925),f))
    }
    if(px<141-45||pz<70-45)return;
    const air=!!s.ride,cut=air?21:[12,17,22][quality];
    for(const [x,z,h,a,size,pad] of reeds){
      if(abs(x-px)>cut||abs(z-pz)>cut||!see(x,z,.94))continue;
      const w=size*(1-ease(cut-3,cut,hypot(x-px,z-pz)));
      if(w>.035)add(pad?lily:rush,x,h,z,a,w)
    }
    if(!s.settings.weatherFx&&density===0)return;
    if(s.settings.weatherFx){
      materials.bank.opacity=(air?.21:.35)*(.85+.15*day);
      materials.bank.color.set(0x587a83).lerp(K.color(0xc8d7ba),day);
      for(const [u,z,a,w] of banks){
        const x=u+1.35*sin(.119*t+a);
        if(!see(x,z,w*.5))continue;
        const d=hypot(eye.x-x,eye.z-z);
        const size=w*ease(2,7,d)*(1-ease(26,42,d));
        if(size>.04)add(mist,x,.525+.24*sin(a+t*.28),z,atan2(eye.x-x,eye.z-z),size,1.73+.83*sin(a),1)
      }
    }
    for(const [u,v,i] of lights){
      if(!see(u,v,1.6)||hypot(px-u,pz-v)>26)continue;
      const x=u+.679*sin(i+t*.57),z=v+.77*cos(i*2.4+t*.81);
      spark(x,.96+.511*sin(i*1.6+.84*t),z,t,i,false)
    }
  }
  return {draw}
};
