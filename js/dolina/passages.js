// The same survey drives map markers, interaction, collision and rendering.
Dolina.passages=(()=>{
  const L=(sl,en)=>Dolina.i18n.en?en:sl;
  const caves=[
    ['bellCrypt',283.25,154.16,L('Skrite stopnice pod cerkvijo','Hidden steps under the church')],
    ['iceEye',248,57,L('Ledena žila','Ice Vein')],
    ['iceBell',356,56,L('Pojoča jama','Singing Cavern')],
    ['iceForge',456,61,L('Ognjeno brezno','Fire Chasm')]
  ];
  const story={id:'skyward',name:L('Orli nad prelazi','Eagles of the passes'),reward:155,skill:'forage',bonus:'herbStew',count:2,path:[
    ['trentaBoy',L('Poišči pastirja Jako na severu Trente','Find Jaka in northern Trenta'),L('Mladi orel se je s krempljem ujel v past na Orlovem robu. Da ga rešiva, potrebujeva klešče. V Ledeni žili zahodno od Trente poišči rudo.','A young eagle is caught in a trap on Eagle Crag. We need tongs to free it. Bring ore from the Ice Vein west of Trenta.')],
    ['iceEye',L('Na zahodu v Ledeni žili odpri skrinjo','Open the chest in the western Ice Vein'),L('V skrinji najdeš kepo železa. V Pojoči jami vzhodno od Trente je skrit kalup za klešče. Odpri ga z melodijo kristalov.','You take a lump of iron. Play the crystals in the Singing Cavern east of Trenta to unlock the mould for the tongs.')],
    ['iceBell',L('V Pojoči jami zaigraj na kristale in odpri skrinjo','Play the crystals and open the chest in Singing Cavern'),L('Kalup imaš. V Ognjenem breznu na skrajnem vzhodu preskoči lavo in ob skrinji ulij klešče.','You have the mould. Cross the lava in the Fire Chasm in the far east. Cast the tongs at the chest.')],
    ['iceForge',L('Prečkaj lavo v Ognjenem breznu in odpri skrinjo','Cross the lava and open the Fire Chasm chest'),L('Klešče so pripravljene. Pojdi na zahod do gnezda na Orlovem robu in razpri past.','The tongs are ready. Go west to the nest on Eagle Crag and prise the trap open.')],
    ['eastNest',L('Na Orlovem robu reši mladega orla','Free the eaglet on Eagle Crag'),L('Razpreš železna zoba. Orel se dvigne nad greben in poleti proti Trenti. Povej Jaki, da je na varnem.','You pry the jaws apart. The eagle rises above the ridge and flies towards Trenta. Tell Jaka it is safe.')],
    ['trentaBoy',L('Vrni se k Jaki v Trento','Return to Jaka in Trenta'),L('Videl sem ga nad sirarno! Hvala za pomoč. Za pot ti dam dve enolončnici.','I saw it over the dairy! Thank you. Here are two bowls of stew for the journey.')]
  ]};
  return {caves,story}
})();

// Transit is intentionally outside the save record. A closed tab always resumes on dry land.
Dolina.crossing=(()=>{
  let ride=null;
  const en=Dolina.i18n.en,$=id=>document.getElementById(id);
  const cubic=(a,b,c,d,p)=>a*(1-p)**3+3*b*p*(1-p)**2+3*c*p*p*(1-p)+d*p**3;
  function place(){
    const t=ride.u,t0=ride.back?1-t:t;
    const p=t0*t0*(3-2*t0),q=1-p;
    ride.x=cubic(303,304.5,286.7,286,p);
    ride.z=cubic(181.15,168,167,163.05,p);
    ride.angle=Math.atan2(1.5*q*q-35.6*p*q-.7*p*p,-13.15*q*q-2*p*q-3.95*p*p)+(ride.back?Math.PI:0);
    ride.speed=4*p*q
  }
  function end(){
    if(!ride)return;
    const arrive=ride.arrive;ride=null;document.body.classList.remove('boating');
    $('boatSkip').hidden=$('boatCaption').hidden=true;
    arrive()
  }
  function begin(id,arrive){
    if(ride)return;
    ride={back:id==='port',u:0,t:0,arrive,stroke:0};place();
    const skip=$('boatSkip'),name=$('boatCaption');
    name.textContent=en?'Lake Bled  ·  '+(ride.back?'South shore':'Island of the bell'):'Blejsko jezero  ·  '+(ride.back?'Južni breg':'Otok zvona');
    skip.textContent=Dolina.journey.name('e')+(en?'  Skip':'  Preskoči');
    skip.onclick=end;skip.hidden=name.hidden=false;
    document.body.classList.add('boating');
    GameAudio.play('wade');
    if(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)end()
  }
  function step(dt){
    if(!ride)return;
    ride.t+=dt;ride.u=Math.min(1,ride.t/10.8);place();
    const stroke=Math.floor(ride.t/1.94);
    if(stroke!==ride.stroke){ride.stroke=stroke;GameAudio.play('wade')}
    if(ride.u>=1)end()
  }
  function pan(camera,look){
    const {x,z,u}=ride;
    // The central shot looks past the boat up to the white castle on the bluff.
    const s=Math.sin(Math.PI*u),arc=Math.atan2(316-x,z-110)+.87*Math.cos(Math.PI*u);
    const r=6.9+3.2*s;
    camera.position.set(x-r*Math.sin(arc),2.52+1.16*s+.048*Math.sin(ride.t*2.7),z+r*Math.cos(arc));
    look.set(x+.38*Math.cos(arc),1.32+1.43*s,z+.38*Math.sin(arc))
  }
  return {begin,step,end,pan,get active(){return ride}}
})();

Dolina.pletna=function(K){
  const {T,model,put,add}=K,{sin,cos}=Math;
  const boat=model(({b,line,pole,s,part})=>{
    const oak=0x875333,reed=0xdbaf68;
    // Ribbed bow, bent gunwales and overlapping hull strakes.
    function width(u){return .91-.34*Math.pow(Math.abs(u),3)-.45*Math.pow(Math.max(0,u),5)}
    for(let i=0;i<20;i++){
      const a=i/10-1,c=a+.1,y=.19*Math.pow(Math.abs(a),4);
      b('wood',0x945a32,0,.019,a*2.75+.137,1.59*width(a+.05),.13,.29);
      for(const d of [-1,1]){
        for(let j=0;j<4;j++){
          const f=d*(.76+.073*j);
          line('wood',j%2?0xa66937:0xb47940,[width(a)*f,j*.155+y-.035,a*2.75],[width(c)*f,j*.155+.19*Math.pow(Math.abs(c),4)-.035,c*2.75],.096)
        }
        line('wood',reed,[width(a)*d,.55+y,a*2.75],[width(c)*d,.55+.19*Math.pow(Math.abs(c),4),c*2.75],.041)
      }
    }
    b('wood',oak,0,.26,-2.7,1.07,.75,.19);
    for(const z of [-1,-.28,.6,1.32])b('wood',0xbc8546,0,.47,z,1.67,.11,.34);
    for(const d of [-1,1])for(const z of [-1.34,.59])line('wood',oak,[d*.78,.4,z],[d*.96,1.92,z],.045);
    for(let j=-5;j<=5;j++){
      const h=2.15-.01*j*j,x=j*.196;
      b('plain',j%2?0x315e79:0xf8e8bd,x,h,-.38,.211,.064,2.38,0,0,-.091*j);
      for(const d of [-1,1])b('plain',j%2?0x315e79:0xf8e8bd,x,h-.083,-.38+d*1.17,.202,.16,.03)
    }
    // A pletnar in a dark waistcoat stands at the stern.
    for(const d of [-1,1]){
      line('plain',0x443935,[.19*d,.14,-1.96],[.12*d,.84,-1.92],.106);
      b('wood',0x513222,.2*d,.13,-1.9,.2,.17,.31)
    }
    s('plain',0x31434c,0,1.09,-1.92,.59,.78,.4);
    s('plain',0xc28660,0,1.59,-1.84,.37,.45,.37);
    pole('plain',0x47372d,0,1.77,-1.86,.34,.34,.061);
    pole('plain',0x564539,0,1.85,-1.86,.224,.19,.16);
    for(const i of [-1,1])s('plain',0x352820,.07*i,1.61,-1.68,.041,.045,.036)
  });
  const oars=[-1,1].map(d=>model(({line,b})=>{
    line('wood',0xb98242,[0,0,0],[d*1.86,-1.17,0],.043);
    b('wood',0xc18646,d*1.89,-1.19,0,.62,.064,.186,0,0,-.56*d);
    line('plain',0xe8dbc4,[-.3*d,.19,-.35],[0,0,0],.092);
    line('plain',0xc48e63,[-.06*d,.04,-.04],[.043*d,-.02,0],.064)
  }));
  const foam=model(({s})=>{for(let i=0;i<12;i++)s('plain',i%3?0x92c9c4:0xd9e8d3,.088*sin(i*3),0,i*.167,.113,.034,.15)});
  const hull=new T.Object3D(),part=new T.Object3D(),seat={boat:true,matrix:new T.Matrix4()};
  function local(x,y,z,a=0,tilt=0){
    part.position.set(x,y,z);part.rotation.set(0,a,tilt,'YXZ');part.updateMatrix();
    return part.matrix.premultiply(hull.matrix)
  }
  return (v,see,t)=>{
    if(!v){
      for(const [x,z,r] of [[303,181.15,3.04],[286,163.05,-.21]])if(see(x,z,3.2))add(boat,x,.035*sin(t*2.28),z,r);
      return null
    }
    const a=2*Math.PI*v.t/1.94;
    hull.position.set(v.x,.045*sin(t*2.28),v.z);
    hull.rotation.set(.018*cos(t*2.28),v.angle,.024*sin(t*1.65),'YXZ');hull.updateMatrix();put(boat,hull.matrix);
    for(const d of [-1,1]){
      put(oars[d<0?0:1],local(d*.55,1.15,-1.61+.12*sin(a),d*.58*sin(a),d*.136*cos(a)));
      if(v.speed>.08){
        const m=local(d*1.27,0,-2.94,d*-.246);m.elements[13]=.018;
        add(foam,m.elements[12],.018,m.elements[14],v.angle-d*.22,.92*v.speed,1,v.speed)
      }
    }
    seat.matrix.copy(local(0,-.21,1.3));
    return seat
  }
};

// The routes, field edges and collision rectangles share world coordinates.
// Only scan the roads at construction time. Never put a post on a bridge or a doorway.
Dolina.waymarks=function(K,G,L,wall,obstacle){
  const {T,model,add,pi}=K,{hypot,floor,atan2,cos,sin,abs}=Math;
  const avoid=new Map(),placed=[],roads=Dolina.paths;
  function reserve(x,z,r){
    for(let i=floor((x-r)/4);i<=floor((x+r)/4);i++)for(let j=floor((z-r)/4);j<=floor((z+r)/4);j++){
      const id=i+160*j;
      if(!avoid.has(id))avoid.set(id,[]);
      avoid.get(id).push([x,z,r])
    }
  }
  for(const o of G.resources)reserve(o.x/32,o.y/32,o.type==='tree'?1.26:.96);
  for(const o of [...G.portals,...G.npcs,...G.lore.places,...G.exploreSites,...G.enemies,G.standard,G.perunShrine,G.riverAltar])reserve(o.x/32,o.y/32,2.14);
  for(const o of G.adventure.lots)reserve(o.x/32,o.y/32-1.42,3.8);
  function clear(x,z){
    if(roads.distance(x,z)<.52||G.bridgeRoad(x,z)||G.waterTile(floor(x),floor(z))||
      Dolina.east.city(x,z)<5||Dolina.east.shore(x,z)<2||Dolina.east.pool(x,z)<1.9||
      L.ground(x,z)<.17||wall(x,z,.51))return false;
    const bin=avoid.get(floor(x/4)+160*floor(z/4));
    if(bin)for(const [a,b,r] of bin)if((a-x)**2+(b-z)**2<r*r)return false;
    return true
  }
  const names=['Jelševa vas','Mlin','Bled','Trenta','Orlov vrh','Zvezdograd','Podorlica','Savica','Jesenik','Lipovec','Brinov Dol','Orlov rob','Ledena žila','Smlednik','Pri oglarjih','Dobrava','Blejski grad','Pletna','Trenta 80A'];
  if(Dolina.i18n.en)Object.assign(names,{0:'Alder Village',1:'Mill',4:'Eagle Peak',11:'Eagle Crag',12:'Ice Vein',14:'Charcoal camp',16:'Bled Castle',17:'Island boat'});
  const texture=K.canvas(512,2048,c=>{
    c.fillStyle='#704229';c.fillRect(0,0,512,2048);
    c.textAlign='center';c.textBaseline='middle';c.font='bold 64px Georgia, serif';
    names.forEach((name,i)=>{
      const y=100*i+50;
      c.fillStyle=i%2?'#563524':'#5e3a23';c.fillRect(0,y-48,512,96);
      c.fillStyle='#b68748';c.fillRect(0,y-42,512,3);c.fillRect(0,y+39,512,3);
      c.fillStyle='#fff0bb';c.fillText(name,256,y+2,470)
    })
  });
  K.materials.directions=new T.MeshLambertMaterial({map:texture,vertexColors:true});
  const oak=0x664029,cedar=0xab7941;
  const post=model(({pole,b})=>{
    pole('wood',oak,0,1.235,0,.098,.079,2.78,7);
    pole('wood',cedar,0,2.68,0,.159,.029,.21,6);
    pole('wood',0x563421,0,.19,0,.141,.129,.45,7);
    b('plain',0xffd065,0,1.144,0,.172,.074,.174)
  });
  const plank=model(({b})=>{
    b('wood',oak,-.557,0,0,.28,.244,.092);
    b('wood',oak,.11,0,0,1.45,.31,.098);
    b('wood',cedar,.823,0,0,.215,.215,.094,0,0,pi/4);
    b('wood',0xffd991,.845,0,.004,.094,.094,.112,0,0,pi/4)
  });
  const labels=names.map((name,i)=>model(({part})=>{
    const g=new T.PlaneGeometry(1,1),uv=g.attributes.uv;
    for(let j=0;j<uv.count;j++)uv.setY(j,1-(100*i+5+(1-uv.getY(j))*90)/2048);
    for(const d of [1,-1])part(g,'directions',0xffffff,.131,0,.057*d,1.26,.265,1,0,d<0?pi:0);
    g.dispose()
  }));
  function fork(x,z,a,b){
    for(let i=0;i<96;i++){
      const angle=i*2.39996,r=1.84+i*.035,u=x+r*cos(angle),v=z+r*sin(angle);
      if(!clear(u,v)||roads.distance(u,v)>1.24||abs(L.ground(u,v)-L.ground(x,z))>1.1)continue;
      if([a,b].some(([id,dx,dz])=>{const d=hypot(dx,dz);return wall(u+dx/d*.76,v+dz/d*.76,.49)}))continue;
      placed.push({x:u,z:v,y:L.ground(u,v),arrows:[a,b].map(([id,dx,dz])=>[id,-atan2(dz,dx)])});
      obstacle(u,v,.101,.101,2.27);reserve(u,v,2.65);return
    }
  }
  // Directions describe the first leg of the route, including the switchbacks.
  for(const f of [
    [44.6,49.4,[0,-1,0],[1,.1,1]],[62,49.5,[0,-1,0],[1,0,1]],
    [62,74.1,[1,0,1],[0,-1,0]],[41.4,71,[13,-1,1],[0,.5,-1]],
    [169,49.3,[2,1,.1],[0,-1,0]],[219,53,[3,.36,-1],[6,1,.6]],
    [241,74,[7,-.3,1],[6,1,.5]],[281,84,[4,1,-.22],[2,.8,.82]],
    [297,105,[16,.31,-1],[17,-1,1]],[246,151,[7,-1,-.55],[17,.6,1]],
    [301,186,[5,.14,1],[17,.4,-1]],[360,158,[8,1,-.39],[2,-1,1]],
    [408,142,[5,0,1],[2,-1,.3]],[393,91,[11,-1,-1],[8,1,.38]],
    [410,62,[11,1,.41],[3,-1,-1]],[371,88,[3,-1,-1],[11,1,.22]],
    [355,41,[3,-1,-.5],[11,1,.6]],[324,31,[12,-1,.12],[3,1,-.33]],
    [253,66,[12,0,-1],[6,1,.59]],[125,194,[10,-.31,1],[14,1,.58]],
    [194,196,[14,-.38,-1],[10,.22,1]],[78,181,[9,1,.7],[15,-1,0]],
    [26,163,[15,-.5,1],[9,1,.7]],[126,248,[9,-.3,-1],[10,1,-.36]],
    [304,204,[5,1,1],[2,-.18,-1]],
    [350,20,[18,1,-.28],[3,-1,-.21]]
  ])fork(...f);
  const hurdle=model(({b,pole,line})=>{
    for(const i of [-1,1]){
      pole('wood',oak,i*1.72,.353,0,.077,.055,1.13,6);
      pole('wood',cedar,i*1.72,.936,0,.074,.022,.097,6)
    }
    pole('wood',oak,0,.33,0,.078,.054,1.07,6);
    for(const h of [.346,.701])b('wood',h<.5?0x98603c:0xb18452,0,h,.038,3.61,.096,.084,0,0,h<.5?.012:-.009);
    line('wood',0x815134,[-1.71,.32,0],[0,.7,0],.042,.029)
  });
  for(const [j,line] of roads.lines.entries()){
    if(line.length<15)continue;
    for(let i=7+j%9;i<line.length-6;i+=39+j%15){
      const [x,z]=line[i],[ax,az]=line[i-4],[bx,bz]=line[i+4],d=hypot(bx-ax,bz-az);
      if(d<3.12)continue;
      const dx=(bx-ax)/d,dz=(bz-az)/d,s=(j+i)%2?1:-1;
      for(const sign of [s,-s]){
        const u=x-sign*dz*1.89,v=z+sign*dx*1.89,h=L.ground(u,v),a=-atan2(dz,dx);
        if(![-1.8,-.9,0,.9,1.8].every(b=>clear(u+b*dx,v+b*dz)&&abs(L.ground(u+b*dx,v+b*dz)-h)<.176))continue;
        placed.push({x:u,y:h,z:v,a});obstacle(u,v,1.8,.084,.89,a,true);
        reserve(u,v,3.96);break
      }
    }
  }
  return (see,occluded)=>{
    for(const {x,y,z,a,arrows} of placed){
      if(!see(x,z,2.5))continue;
      if(!arrows){add(hurdle,x,y,z,a);continue}
      if(occluded(x,z,.42,y+2.35))continue;
      add(post,x,y,z);
      for(let j=0;j<2;j++){
        // Extend away from the pole along the arrow, so the post never covers the reverse text.
        const [id,r]=arrows[j],u=x+.66*cos(r),v=z-.66*sin(r),h=y+2.39-j*.394;
        add(plank,u,h,v,r);add(labels[id],u,h,v,r)
      }
    }
  }
};
