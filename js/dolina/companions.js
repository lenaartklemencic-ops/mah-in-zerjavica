// Companions follow the player's trail through narrow doors. They never enter the collision grid.
Dolina.pack=function(G,ops){
  const {sin,cos,hypot,atan2,min,max,PI}=Math;
  const dogs=[{name:'Loui',side:-1},{name:'Milo',side:1}];
  let trail=[],lastScene='',lastState,clock=0;
  function clear(x,y){
    return !ops.solid(x,y,5)
  }
  function line(a,b){
    const dx=b.x-a.x,dy=b.y-a.y,n=Math.ceil(hypot(dx,dy)/6);
    for(let i=1;i<=n;i++)if(!clear(a.x+dx*i/n,a.y+dy*i/n))return false;
    return true
  }
  function reset(o,s){
    for(let j=0;j<12;j++){
      const a=s.dir+o.side*(1.9+j*.44),d=j<6?38:23;
      const pos={x:s.x+d*cos(a),y:s.y+d*sin(a)};
      if(line(s,pos)){Object.assign(o,pos);break}
      o.x=s.x;o.y=s.y
    }
    o.dir=s.dir;o.phase=0;o.gait=o.stuck=o.bite=0;o.delay=o.side<0?.29:.68
  }
  function update(dt){
    const s=G.state,p=G.player;
    if(s.ride){lastScene='';return}
    const changed=lastScene!==s.scene||lastState!==s||trail.length&&hypot(s.x-trail[0].x,s.y-trail[0].y)>125;
    if(changed){
      trail=[];lastScene=s.scene;lastState=s;
      for(const o of dogs)reset(o,s)
    }
    if(!trail.length||hypot(s.x-trail[0].x,s.y-trail[0].y)>10){
      trail.unshift({x:s.x,y:s.y});if(trail.length>29)trail.pop()
    }
    clock+=dt;
    const maze=G.lore.room();
    for(const o of dogs){
      o.delay-=dt;o.bite=max(0,o.bite-dt);
      const side=o.side,big=side>0,e=p.lock&&!p.lock.dead&&s.scene==='world'?p.lock:null;
      const facing=e?atan2(e.y-s.y,e.x-s.x):s.dir;
      const span=e?24:maze?10:34+7*sin(clock*.81+side);
      const back=e?8:maze?(big?41:22):19+14*cos(clock*.65+side*2);
      const u=e||s;
      let target={x:u.x-cos(facing)*back-sin(facing)*span*side,y:u.y-sin(facing)*back+cos(facing)*span*side};
      if(!clear(target.x,target.y)||o.stuck>.15||maze){
        target=maze&&trail.length<2?o:trail[min(trail.length-1,maze?(big?4:2):1)];
        if(o.stuck>.15)target=trail.find(t=>hypot(t.x-o.x,t.y-o.y)>7&&line(o,t))||target
      }
      const dx=target.x-o.x,dy=target.y-o.y,d=hypot(dx,dy),dist=hypot(o.x-s.x,o.y-s.y);
      let moved=0;
      if(d>(maze?4:8)){
        const step=min(d,dt*min(big?265:243,45+d*2.7+dist*.68));
        const a=atan2(dy,dx);
        for(const turn of [0,.68*side,-.68*side,side*1.35,-side*1.35]){
          const x=o.x+step*cos(a+turn),y=o.y+step*sin(a+turn);
          if(!clear(x,y))continue;
          if(!maze&&s.scene==='world'&&G.pack.cliff?.(o.x/32,o.y/32,x/32,y/32))continue;
          o.x=x;o.y=y;moved=step;break
        }
      }
      o.stuck=(d>14&&!moved||dist>123)?o.stuck+dt:0;
      if(dist>248||o.stuck>1.15){reset(o,s);continue}
      const angle=e?atan2(e.y-o.y,e.x-o.x):d>8?atan2(dy,dx):s.dir+.35*sin(clock+side);
      o.dir+=atan2(sin(angle-o.dir),cos(angle-o.dir))*(1-Math.exp(-11*dt));
      o.gait+=(min(1,moved/(dt*80||1))-o.gait)*(1-Math.exp(-dt*14));
      o.phase+=moved/(big?10:6);
      if(e&&!e.passive&&s.hp>0&&o.delay<=0&&hypot(o.x-e.x,o.y-e.y)<35&&line(o,e)){
        const n=big?2:1;
        o.bite=.34;o.delay=big?2.45:1.75;
        e.hp-=n;e.hit=.16;ops.hit(e);ops.floatText(o.name+'  −'+n,e.x,e.y-16,'#f9dfa5');
        GameAudio.play(big?'bark':'woof');
        if(e.hp<=0){p.lock=null;ops.kill(e)}
      }
    }
  }
  return {dogs,update}
};

Dolina.hounds=function(K,G,L){
  const {T,character:model,add,shade,put,pi}=K,{sin,cos}=Math;
  const root=new T.Object3D(),joint=new T.Object3D(),world=new T.Matrix4();
  const cream=0xf6e1ba,mask=0x332c2c,black=0x19191b;
  // Two silhouettes, a compact fawn French bulldog and a long-legged blue greyhound.
  const shapes=[false,true].map(big=>{
    const fur=big?0x69717d:0xc58a55,collar=big?0x26878b:0x9b2623;
    const body=model(({s,line,pole,rock})=>{
      s('plain',fur,0,big?.57:.313,0,big?.272:.358,big?.274:.319,big?.83:.566);
      s('plain',fur,0,big?.555:.332,big?.23:.14,big?.34:.381,big?.45:.354,big?.47:.348);
      s('plain',cream,0,big?.58:.315,big?.37:.25,.201,big?.34:.26,.17);
      if(big){
        line('plain',fur,[0,.58,.235],[0,.907,.439],.152,.092,8);
        line('plain',cream,[0,.544,.389],[0,.863,.524],.055,.046);
        line('plain',collar,[0,.75,.352],[0,.832,.401],.133,.118)
      }else pole('plain',collar,0,.412,.18,.195,.179,.078,9,.33);
      rock('plain',0xffd690,0,big?.74:.366,big?.481:.36,.074,.091,.04)
    });
    const head=model(({s,rock,line})=>{
      s('plain',fur,0,0,0,big?.203:.382,big?.246:.337,big?.321:.311);
      s('plain',big?0xa9a5a1:mask,0,-.038,big?.178:.112,big?.138:.265,big?.125:.185,big?.295:.161);
      s('plain',black,0,-.013,big?.311:.18,.097,.068,.064);
      for(const i of [-1,1]){
        if(big)rock('plain',0x44404a,i*.095,.071,-.107,.12,.105,.209,.4,i*.48,i*.6);
        else{
          s('plain',mask,.121*i,.152,-.057,.145,.255,.111,0,0,-i*.29);
          s('plain',0xba7668,.12*i,.17,-.017,.086,.165,.04,0,0,-i*.29);
          rock('plain',mask,.095*i,.04,.099,.149,.124,.093)
        }
        const x=i*(big?.078:.094),z=big?.089:.14;
        s('plain',black,x,.039,z,.057,.055,.048);
        s('plain',0xffedcd,x,.052,z+.022,.019,.019,.014)
      }
    });
    const legs=[-1,1].map(j=>model(({line,s})=>{
      const knee=[0,big?-.207:-.105,j<0?.056:-.035],heel=[0,big?-.39:-.18,j<0?-.048:.01];
      line('plain',fur,[0,0,0],knee,big?.069:.071,.041,6);
      line('plain',fur,knee,heel,.043,.027,6);
      line('plain',cream,heel,[0,big?-.513:-.229,0],.028,.034,5);
      s('plain',cream,0,big?-.511:-.226,.022,.09,.062,.133)
    }));
    const tail=model(({line})=>{
      if(big){
        line('plain',fur,[0,0,0],[0,-.13,-.24],.042,.031);
        line('plain',fur,[0,-.13,-.24],[0,-.347,-.369],.034,.021);
        line('plain',cream,[0,-.347,-.369],[0,-.362,-.506],.021,.003)
      }else line('plain',fur,[0,0,0],[0,.057,-.102],.039,.014)
    });
    return {body,head,tail,legs}
  });
  function part(m,x,y,z,rx=0,ry=0){
    joint.position.set(x,y,z);joint.rotation.set(rx,ry,0,'YXZ');joint.updateMatrix();
    put(m,world.multiplyMatrices(root.matrix,joint.matrix))
  }
  return (t,indoor)=>{
    for(const o of G.pack.dogs){
      if(o.x==null)continue;
      const big=o.side>0,{body,head,tail,legs}=shapes[+big];
      const x=o.x/32,z=o.y/32,y=indoor?0:L.ground(x,z),g=o.gait,w=o.phase;
      const leap=sin(pi*o.bite/.34);
      add(shade,x,y+.015,z,pi/2-o.dir,.671,1,big?1.32:.924);
      root.position.set(x,y+g*.035*sin(w)**2+.105*leap,z);
      root.rotation.set(-.19*leap,pi/2-o.dir,0,'YXZ');root.updateMatrix();
      put(body,root.matrix);
      part(head,0,(big?.906:.493)+.018*sin(t*3),big?.458:.208,-.081+.27*leap+.075*sin(w)*g,.209*sin(1.94*t+o.side)*(1-g));
      part(tail,0,big?.614:.364,big?-.36:-.233,.24*g+.1*sin(t*4),(.38+.21*g)*sin(t*7+o.side));
      for(const i of [-1,1])for(const j of [-1,1]){
        part(legs[+(j>0)],i*(big?.093:.112),big?.542:.256,j*(big?.266:.152),i*j*sin(w)*g*.54-.3*leap*j)
      }
    }
  }
};
