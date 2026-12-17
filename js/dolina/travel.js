// Simulation in original world pixels. Only animation and altitude use scene units.
Dolina.travel=function(G,ops){
  const {T,keys}=G,{sin,cos,hypot,abs,min,max,PI}=Math;
  const {blocked,notify,save,clear,resources}=ops;
  const clamp=(a,b,x)=>min(b,max(a,x));
  const ease=(t)=>t*t*(3-2*t);
  const title=document.getElementById('soar'),flightHUD=document.getElementById('flightHUD');
  let chosen=null,options=[],pinned=false,held=null;
  function reset(){
    suspend();
    const s=G.state;
    if(s.ride){
      if(s.scene!=='world')delete s.ride;
      else Object.assign(s.ride,{phase:'fly',height:clamp(2,56,s.ride.height||14),turn:0,speed:0,climb:0,dive:null,roll:0})
    }
    hud()
  }
  let lastPhase;
  function hud(){
    const a=G.state.ride,cover=a&&a.phase!=='fly';
    if(a?.phase!==lastPhase){
      lastPhase=a?.phase;
      document.body.classList.toggle('mounted',!!a);
      document.body.classList.toggle('soaring',!!cover);
      title.hidden=!cover;flightHUD.hidden=!a||cover;
      title.classList.toggle('landing',a?.phase==='land');
      if(cover)title.querySelector('small').textContent=a.phase==='mount'?'KLIC NAD DOLINO':'VRNITEV NA TLA'
    }
    if(a&&!cover){
      const meters=Math.round(a.height)+' m';
      if(flightHUD.firstElementChild.textContent!==meters)flightHUD.firstElementChild.textContent=meters
    }
  }
  function landing(s){
    // Search outwards from just below the saddle. No landing in water, on roofs or inside a fight.
    for(let i=0;i<=(G.waterTile(Math.floor(s.x/T),Math.floor(s.y/T))?2:9);i++)for(let j=0;j<(i?16:1);j++){
      const a=s.dir+PI*j/8,x=s.x+i*16*cos(a),y=s.y+i*16*sin(a);
      if(G.waterTile(Math.floor(x/T),Math.floor(y/T))||blocked(x,y,13)||G.npcs.some(n=>hypot(n.x-x,n.y-y)<31))continue;
      if(G.enemies.some(e=>!e.dead&&!e.passive&&hypot(e.x-x,e.y-y)<65))continue;
      if(![0,1.57,3.14,4.71].some(b=>blocked(x+21*cos(b),y+21*sin(b))))return {x,y}
    }
  }
  function summon(){
    const s=G.state,p=G.player;
    if(s.scene!=='world'){notify('Lintverna pokliči pod odprtim nebom.');return}
    if(s.ride){
      if(s.ride.phase!=='fly')return;
      const to=landing(s);
      if(!to){notify('Tu ni varno. Poleti nad prosto jaso in znova pritisni Q.');return}
      Object.assign(s.ride,{phase:'land',t:0,to,from:{x:s.x,y:s.y},start:s.ride.height})
    }else{
      if(p.action||p.attack||p.air||p.drop){notify('Najprej dokončaj gib.');return}
      Object.assign(p,{lock:null,crouched:false,stance:0,turn:0,follow:0});ops.syncStance();
      s.ride={phase:'mount',speed:0,turn:0,height:ops.ground(s.x/T,s.y/T)+10,t:0,climb:0,dive:null,roll:0,absolute:true};
      document.getElementById('prompt').classList.remove('show')
    }
    suspend();clear();hud();save();GameAudio.play(s.ride.phase==='mount'?'summon':'wings')
  }
  function startDive(){
    const a=G.state.ride;if(a?.phase==='fly'&&a.dive==null)a.dive=0
  }
  function releaseDive(){
    const a=G.state.ride;
    if(!a)return;
    if(a.phase==='fly'&&a.dive!=null&&a.dive<.2&&!a.roll){
      a.roll=.001;a.hand=a.turn<0?-1:1;GameAudio.play('wings')
    }
    a.dive=null
  }
  function fly(dt){
    const s=G.state,a=s.ride;
    a.t+=dt;
    const floor=ops.ground(s.x/T,s.y/T);
    if(!a.absolute){a.absolute=true;a.height+=max(0,floor-1)}
    if(a.roll){a.roll+=dt/1.03;if(a.roll>=1)a.roll=0}
    if(a.phase!=='fly'){
      const toGround=a.phase==='land',t=min(1,a.t/(toGround?1.26:2.85)),k=ease(t);
      a.turn*=Math.exp(-dt*5);
      if(toGround){
        s.x=a.from.x+(a.to.x-a.from.x)*k;s.y=a.from.y+(a.to.y-a.from.y)*k;
        a.height=a.start+(ops.ground(a.to.x/T,a.to.y/T)+1.15-a.start)*ease(min(1,t/.66));
        a.climb*=Math.exp(-dt*6);a.roll=0;
        if(t>=.66&&!a.touch){a.touch=true;GameAudio.play('land')}
      }else a.height=floor+10+4*k;
      if(t===1){
        if(toGround){
          const to=landing(s);
          if(to){Object.assign(s,to);delete s.ride;G.player.invuln=1.6;GameAudio.play('land')}
          else{a.phase='fly';a.height=floor+4;notify('Pristajališče je zasedeno.')}
        }else a.phase='fly';
        a.speed=0;a.turn=0;hud();save()
      }
      return
    }
    const turn=Number(!!keys.d)-Number(!!keys.a);
    const thrust=keys.w&&!keys.s?1:0;
    a.turn+=(turn-a.turn)*(1-Math.exp(-dt*9));
    s.dir+=dt*a.turn*1.72;
    s.dir=Math.atan2(sin(s.dir),cos(s.dir));
    if(keys.c)a.dive=(a.dive||0)+dt;
    else if(a.dive!=null)releaseDive();
    const down=a.dive>=.2;
    a.climb+=(Number(!!keys[' '])-Number(down)-a.climb)*(1-Math.exp(-14*dt));
    a.speed+=(thrust*14.4-a.speed)*(1-Math.exp(-dt*(keys.s?11:thrust?4.7:5.7)));
    if(a.speed<.009)a.speed=0;
    // Absolute altitude. Look ahead only for rising terrain, never pull down at a crest.
    let safe=floor+2.3;
    if(a.speed>1)for(const seconds of [.18,.38,.63,.89]){
      const head=s.dir+a.turn*seconds*.76,m=a.speed*seconds;
      safe=max(safe,ops.ground(s.x/T+cos(head)*m,s.y/T+sin(head)*m)+2.35-seconds*2.6)
    }
    const automatic=down&&a.height<=floor+2.56&&!a.roll;
    a.height=clamp(floor+2.26,56,a.height+dt*a.climb*(a.climb<0?16:11)+max(0,safe-a.height)*(1-Math.exp(-dt*8)));
    if(automatic&&a.t>(a.retry||0)){
      a.retry=a.t+1.5;summon();if(a.phase==='land')return
    }
    if(Math.floor(a.t/.94)!==Math.floor((a.t-dt)/.94))GameAudio.play('wings');
    s.x=clamp(2*T,(G.WW-2)*T,s.x+cos(s.dir)*a.speed*T*dt);
    s.y=clamp(2*T,(G.WH-2)*T,s.y+sin(s.dir)*a.speed*T*dt);
    hud()
  }
  // Weighted aim is stable until a different candidate is clearly preferable.
  // Tab explicitly pins a nearby object, even if it is behind another.
  function focus(base){
    const s=G.state;
    if(s.scene!=='world'||s.ride){G.adventure.list([],null);options=[];chosen=held=null;pinned=false;return s.ride?null:base}
    const dx=cos(s.dir),dy=sin(s.dir),q=G.questTarget(),next=[];
    const foe=ops.threat(),a=G.adventure;
    function candidate(o,kind,label,bonus=0,maxDist=55){
      if(!o||o.custom&&!a.eligible(o)||abs(o.x-s.x)>maxDist||abs(o.y-s.y)>maxDist)return;
      const x=o.x-s.x,y=o.y-s.y,d=hypot(x,y);
      if(d>=maxDist)return;
      // Sample the reach line. Targets such as a door or altar have a solid base themselves.
      const end=kind==='npc'||kind==='resource'||kind==='loot'?6:o.shape==='kiln'||o.shape==='hives'?44:o.shape==='fire'||o.shape==='aerie'?33:kind==='portal'?24:21;
      for(let j=7;j<d-end;j+=4)if(ops.wall((s.x+x*j/d)/T,(s.y+y*j/d)/T,.036))return;
      const front=(x*dx+y*dy)/max(1,d);
      const score=d-22*front-bonus-(kind==='portal'&&d<31?28:0)-(q.id&&q.id===o.id?210:0);
      next.push({o,label,kind,score})
    }
    for(const o of G.npcs)candidate(o,'npc',o.merchant?o.name:'Pogovor · '+o.name,o.merchant?16:4);
    for(const o of G.portals)candidate(o,'portal','Vstopi · '+o.name,8);
    for(const o of G.lore.places)if(Dolina.places.visible(o,s)&&(!(o.reward||o.shape==='cache')||!s.discoveries[o.id]))
      candidate(o,'place',o.shape==='plot'?a.plotLabel(o):o.reward?'Vzemi · '+G.items[o.reward].name:o.name,o.reward?22:5,o.id==='minaRibbon'?74:o.shape==='kiln'||o.shape==='hives'?68:55);
    for(const o of G.exploreSites)candidate(o,'site',o.name);
    if(!foe&&!G.player.attack&&!keys.f&&!keys.primary)for(const o of resources(s.x,s.y))if(!s.harvested[o.id]&&(!['tree','rock'].includes(o.type)||G.player.tool===o.type))
      candidate(o,'resource',({rock:'Koplji rudo',tree:'Posekaj drevo',mushroom:'Poberi gobo',flower:'Naberi mesečnico',berry:'Naberi jagode'})[o.type],G.player.tool===o.type?19:0);
    for(const o of G.loot)if(!o.taken&&o.scene==='world')candidate(o,'loot','Poberi · '+G.items[o.item].name+' ×'+o.n,360-100*a.category(o.item),58);
    candidate(G.standard,'standard','Uporabi Zborni kol',s.quest===5?120:4);
    candidate(G.perunShrine,'perun','Dotakni se Perunovega oltarja',4);
    candidate(G.riverAltar,'river','Položi daritev v reko',4);
    next.sort((a,b)=>a.score-b.score);
    options=next;
    const lock=held||G.player.action?.o||(pinned&&chosen);
    const keep=lock&&next.find(v=>v.o===lock);
    if(!keep)pinned=false;
    const previous=next.find(v=>v.o===chosen);
    const best=next[0]?.o.item==='coin'?next[0]:keep||(previous&&previous.score<next[0].score+4?previous:next[0]);
    a.list(next,best);
    chosen=best?.o;
    return best||(foe?{kind:'fight',o:foe,label:'Napad'}:null)
  }
  function cycle(){
    if(options.length<2)return;
    chosen=options[(options.findIndex(v=>v.o===chosen)+1)%options.length].o;
    pinned=true;held=null;keys.e=false
  }
  function suspend(){chosen=held=null;options=[];pinned=false;keys.e=false}
  function hold(target){held=target?.kind==='resource'?target.o:null;keys.e=!!held}
  function release(){held=null;keys.e=false}
  // Keep the job locked to the same node until release or depletion.
  function gather(target){
    if(!held||!keys.e||G.state.harvested[held.id]||held!==target?.o){release();return false}
    return G.player.tool===held.type
  }
  const walks=new WeakMap();
  function stroll(dt,time){
    const s=G.state;
    if(s.scene!=='world'||G.dialogue||s.ride)return;
    let index=0;
    for(const n of G.npcs){
      index++;
      if(abs(n.homeX-s.x)>29*T||abs(n.homeY-s.y)>29*T)continue;
      let a=walks.get(n);
      if(!a){a={phase:index*2.399,wait:(index%4)*.26,walk:0};walks.set(n,a)}
      const rx=n.x-s.x,ry=n.y-s.y,dist=hypot(rx,ry);
      if(dist<95){
        const fx=G.player.vx||0,fy=G.player.vy||0;
        const ahead=rx*fx+ry*fy,side=ry*fx-rx*fy;
        // Move off the line of travel early. Keep the chosen side until clear.
        if(dist<23||((keys.w||keys.s||keys.a||keys.d)&&ahead>0&&abs(side)<32)){
          if(!a.side)a.side=side<0?-1:1;
          const step=min(103*dt,max(1,34-abs(side)));
          for(const k of [a.side,-a.side,0]){
            const push=dist<23,dir=Math.atan2(ry,rx)+(k===0?0:k*.73);
            const x=n.x+step*(push?cos(dir):k?-fy*k:fx),y=n.y+step*(push?sin(dir):k?fx*k:fy);
            if(hypot(x-n.homeX,y-n.homeY)>(n.merchant?29:110)||G.bridgeRoad(x/T,y/T)||ops.blocked(x,y,9)||G.npcs.some(o=>o!==n&&(x-o.x)**2+(y-o.y)**2<23**2))continue;
            n.x=x;n.y=y;a.side=k;a.wait=.44;a.walk=0;break
          }
          continue
        }
        if(dist<56)continue
      }
      a.side=0;
      if(n.merchant){
        const back=hypot(n.x-n.homeX,n.y-n.homeY);
        if(back>.5&&dist>69){
          const k=min(1,dt*34/back),x=n.x+(n.homeX-n.x)*k,y=n.y+(n.homeY-n.y)*k;
          if(hypot(x-s.x,y-s.y)>31&&!ops.blocked(x,y,8)){n.x=x;n.y=y}
        }
        continue
      }
      a.wait-=dt;if(a.wait>0)continue;
      if(a.walk<=0){
        const home=hypot(n.x-n.homeX,n.y-n.homeY)>65;
        a.phase+=2.39996;const angle=home?Math.atan2(n.homeY-n.y,n.homeX-n.x):a.phase;
        a.dx=cos(angle);a.dy=sin(angle);a.walk=1.44+.69*sin(index+time*.37)
      }
      const step=dt*(n.troll?18:25+index%7),x=n.x+step*a.dx,y=n.y+step*a.dy;
      if(hypot(x-s.x,y-s.y)<47||hypot(x-n.homeX,y-n.homeY)>89||ops.wall(x/T,y/T,.28)||
        G.bridgeRoad(x/T,y/T)||(x/T>44&&x/T<51&&abs(y/T-49.5)<1.1)||
        G.waterTile(Math.floor(x/T),Math.floor(y/T))||
        G.portals.some(o=>hypot(x-o.x,y-o.y)<38)||
        G.npcs.some(o=>o!==n&&(x-o.x)**2+(y-o.y)**2<(o.merchant?43:32)**2)||
        resources(x,y).some(o=>!s.harvested[o.id]&&(o.type==='tree'||o.type==='rock')&&hypot(x-o.x,y-o.y)<24)){
        a.walk=0;a.wait=.22;continue
      }
      n.x=x;n.y=y;a.walk-=dt;
      if(a.walk<=0)a.wait=.65+.35*(1+sin(index+a.phase))
    }
  }
  return {reset,summon,fly,startDive,releaseDive,stroll,focus,suspend,hold,release,gather,cycle,get count(){return options.length}}
};
