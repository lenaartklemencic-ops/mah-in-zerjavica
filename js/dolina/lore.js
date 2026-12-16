// Authored detours with stable save keys. World coordinates here are 32 px per tile.
Dolina.lore=function(G,ops){
  const $=id=>document.getElementById(id),{mazeCenter,MAZE,portals,npcs,T}=G;
  const {speak,save,notify,gain,updateUI,clearControls}=ops;
  const {hypot,abs}=Math;
  const point=(id,name,x,y,shape)=>({id,name,x:x*T,y:y*T,shape});
  const ledges=[
    {...point('jelova','Jelova pečina',11,38,'ledge'),focus:[17,52]},
    {...point('vrana','Vranji vrh',41,35,'ledge'),focus:[44,53]}
  ];
  const path=G.adventure;
  const places=[...path.places,
    ...Dolina.province.points.map(args=>({...point(...args),province:true})),
    ...ledges,point('jurij','Zeleni Jurij',21,51,'green'),point('goat','Zlatorog',128,23,'goat'),
    point('flowerWest','Triglavska roža',121,24.7,'bloom'),point('flowerEast','Triglavska roža',134,17,'bloom'),
    point('spindle','Mokro vreteno',61,72,'thread'),point('loom','Statve ob potoku',65,94,'loom'),
    point('oak','Perunov hrast',32,33,'oak'),point('serpent','Velesov kamen',50,39,'snake'),
    point('birch','Brezov mlaj',18.5,53,'birch'),
    point('aerie','Orlovo gnezdo',100,10.6,'aerie'),
    point('seal','Kraljevo znamenje',89,11.38,'seal'),
    ...Dolina.wilds.finds.map(([id,name,x,z,reward])=>({...point(id,name,x,z,id),reward}))
  ];
  const homes=[...G.cityPlots,[23,48],[20.3,56.9],[145,47],[153,46],[157,56],[194,19],...Dolina.wilds.huts];
  const titles=['Čevljarjeva izba','Hiša pri lipi','Pastirjev dom','Čebelarska hiša','Lončarjeva izba','Hiša pod gabrom'];
  homes.forEach(([x,y,,name],i)=>portals.push({...point('dom'+i,typeof name==='string'?name:titles[i%6],x,y,'house'),home:true,style:i%4}));
  const index=new Map([...G.npcs,...portals,...places].map(o=>[o.id,o]));
  index.set(path.room.id,path.room);
  const steps=[
    {id:'spring',name:'Zeleni Jurij',reward:24,skill:'forage',
     path:[['jurij','Poišči Zelenega Jurija v Jelševi vasi','V grmovju je ostal le še zadnji sneg. Vzemi mojo vejico in z njo okrasi mlaj pri ognju.'],
       ['birch','Zaveži zeleno vejico na mlaj','Ko zategneš vozel, ti na dlani ostane kapljica rose. Po travi se razleze bela preproga cvetov.'],
       ['jelova','Ponesi pozdrav pomladi na Jelovo pečino','Z vrha zaslišiš rog. Z drugega brega se mu oglasi pastir.'],
       ['jurij','Sporoči Juriju, da se je dolina prebudila','Slišiš zvonce? Pastirji že ženejo črede na pašo. Vzemi tole za pot.']]},
    {id:'king',name:'Kralj Matjaž in zadnji verz',reward:48,skill:'spirit',
     path:[['pevka','Poišči pevko v Kresnikovem','Pod Peco spi kralj. Vsi znajo začetek njegove pesmi, zadnji verz pa je ostal pod goro.'],
       ['matjazCave','Prehodi Votlo goro in prisluhni kralju','Brada se vije okoli mize. Ko jo bo devetkrat objela, se bo kralj vrnil. Zaslišiš zadnji verz: »Takrat bo pravica spet doma.«'],
       ['pevka','Vrni zadnji verz pevki','Pevka zapoje o pravičnem kralju. Pek na drugi strani trga odpre vrata in razdeli še tople hlebce.']]},
    {id:'rose',name:'Po Zlatorogovih sledeh',reward:36,skill:'forage',
     path:[['goat','Poišči Zlatoroga na zasneženem prelazu','Beli gams te gleda. V njegovih zlatih rogovih se zrcali nekdanji raj belih žen. Na zahodu zagledaš lovca iz Trente.'],
       ['flowerWest','Sledi lovčevi sledi do prve rože','Lovec hoče do zaklada in rani Zlatoroga. Kjer na sneg pade kaplja krvi, se razpre rdeča triglavska roža.'],
       ['flowerEast','Oglej si cvet na pobočju','Zlatorog použije rožo in rana se zapre. Vzhajajoče sonce se odbije od rogov. Lovec oslepljen omahne v prepad.'],
       ['pass','Preberi sledi belih žen','Zlatorog je z rogovi razril rajski vrt. Bele žene so odšle. Pod tvojimi nogami je ostal le goli kamen.'],
       ['goat','Vrni se brez plena','Privid se razblini. Zaklad pustiš gori in slediš gamsu nazaj do poti.']]},
    {id:'thread',name:'Mokošina nit',reward:32,skill:'spirit',
     path:[['tkalka','Poišči tkalko v Kresnikovem','Ob vodnjaku sem pozabila predivo. Do jutra je bilo spredeno. Poišči vreteno ob južnem mostu, preden ga voda odnese.'],
       ['spindle','Poberi mokro vreteno ob mostu','Nit je mokra, a ne razpade. Če jo napneš proti mlinu, zapoje.'],
       ['loom','Stkaj pas na statvah ob mlinu','Potisneš čolniček med niti. V vzorcu se izriše reka z vsemi pritoki in čisto droben vodnjak.'],
       ['tkalka','Prinesi pas tkalki','Takšno nit prede le Mokoš. Iz tega pasu bom naredila trakove za zibelke.']]},
    {id:'storm',name:'Perun nad Velesovim kamnom',reward:42,skill:'spirit',
     path:[['oak','Poišči razklani hrast severno od mesta','Visoko v krošnji udari grom. Skozi razpoko spolzi zelena luska. Vodi te k vodi.'],
       ['serpent','Sledi luski do rečnega kamna','Pod skalo se zasveti kačje oko. Glas iz globine te prosi, naj vrneš kapljo na goro.'],
       ['vrana','Odnesi kapljo na Vranji vrh','Ko kaplja zadene kamen, po dolini zadiši po dežju. S hrasta odpade ožgana veja in pokaže zelen poganjek.']]},
    {id:'eagle',name:'Orlovo gnezdo',reward:58,skill:'spirit',
     path:[['planina','Poišči planšarico Zalo v Matjaževem','Odkar je plaz zasul kraljevo znamenje, se moje ovce izgubljajo v megli. Na skalnem zobu vzhodno od jame poišči orlovo pero.'],
       ['aerie','Poišči pero na Orlovem vrhu','Med vejami leži srebrno pero. Ko ga dvigneš, orel razpre krila in zakroži nad vhodom v jamo.'],
       ['seal','Položi pero na znamenje ob Matjaževi jami','S peresom ometeš sneg. V skali zažari sonce in globoko pod goro trikrat udari po mizi. Z doline ti odgovori zvonec.'],
       ['planina','Povej Zali, kaj se je prebudilo','Vse so se vrnile, še tista z zlomljenim rogom! Vzemi mojo malho. Za dolgo pot čez greben bo.']]}
  ];
  steps.push(...Dolina.province.tales,path.dogStory);
  const chapters=[['Tri barve prepira',0,9],['Srebrni glas Zlatoroga',9,13],['Velesova senca',13,16],['Perunov ukradeni grom',16,20],['Nevesta iz globine',20,25]];
  const progress=q=>G.state.tales?.[q.id]||0;
  const now=q=>q.path[progress(q)];
  const current=id=>steps.find(q=>now(q)?.[0]===id);
  const known=id=>index.get(id);
  const selected=()=>steps.find(q=>q.id===G.state.track&&now(q));
  function focus(main){
    const s=G.state,q=selected(),o=known(s.track);
    if(q){const [id,label]=now(q),v=known(id);return {x:v.x,y:v.y,id,label}}
    if(o)return {x:o.x,y:o.y,id:o.id,label:o.name};
    if(s.quest===25){
      const next=steps.find(now);
      if(!next)return {x:G.camp.x,y:G.camp.y,label:'Vse zgodbe so končane'};
      const [id,label]=now(next);return {...known(id),label}
    }
    const ids={0:'mira',1:'grub',2:'nib',4:'mira',7:'mira',9:'lada',12:'lada',13:'bor',15:'bor',16:'radovan',19:'radovan',20:'miller',24:'miller'};
    const item={3:s.inventory.berry<5?'berry':'rock',10:'flower',14:s.inventory.ore<5?'rock':null,21:s.inventory.wood<3?'tree':'mushroom'}[s.quest];
    if(item){
      if(!cached||cached.item!==item||s.harvested[cached.node.id]||hypot(cached.x-s.x,cached.y-s.y)>180){
        let near=Infinity;cached=null;
        for(const node of G.resources)if(node.type===item&&!s.harvested[node.id]){
          const d=(node.x-s.x)**2+(node.y-s.y)**2;
          if(d<near){near=d;cached={item,x:s.x,y:s.y,node}}
        }
      }
      if(cached)return {...main,x:cached.node.x,y:cached.node.y}
    }
    if(s.quest===14&&s.inventory.ore>=5){
      const v=G.loot.find(a=>!a.taken&&a.item==='scrap')||G.enemies.find(a=>a.type==='goblin'&&!a.dead);
      if(v)return {x:v.x,y:v.y,label:'Zberi goblinske zaponke'}
    }
    return {...main,id:ids[s.quest]}
  }
  let cached=null;
  function advance(q){
    const s=G.state,[id,goal,line]=now(q),o=known(id);
    speak(id==='matjazCave'?'Kralj Matjaž':o.name,[line],()=>{
      const k=progress(q)+1;s.tales[q.id]=k;s.track=q.id;
      if(id==='oak')ops.weather('storm',19);
      if(id==='vrana')ops.weather('rain',35);
      if(id==='jelova')panorama(o);
      if(id==='vrana')$('rewardBtn').addEventListener('click',()=>panorama(o),{once:true});
      if(k===q.path.length){
        s.inventory.coin+=q.reward;s.track=null;
        if(q.id==='lumi')GameAudio.play('lumi');
        if(q.id==='glade')s.blessing=true;
        if(q.id==='king')s.inventory.bread+=2;
        if(q.id==='eagle')s.inventory.herbStew=(s.inventory.herbStew||0)+2;
        gain(q.skill,35);GameAudio.play('quest');
        $('rewardKicker').textContent='PRIPOVEDKA KONČANA';$('rewardBtn').textContent=id==='vrana'?'Poglej čez dolino':'Nadaljuj pot';$('rewardTitle').textContent=q.name;
        $('rewardText').textContent='+'+q.reward+' bakrencev · +35 izkušenj'+(q.id==='lumi'?' · Lumi te spremlja in ti pomaga v boju':q.id==='glade'?' · Vilinska rosa ['+Dolina.journey.name('3')+']':q.id==='king'?' · 2 hlebca':q.id==='eagle'?' · 2 enolončnici':'');
        $('questReward').classList.remove('hidden')
      }else notify(now(q)[1]);
      updateUI();save()
    })
  }
  function hint(q){
    const s=G.state;
    if(s.scene===path.room.id)return 'Pri skrinji, postelji ali ognju pritisni '+Dolina.journey.name('e');
    if(s.scene==='kresnikInn')return Dolina.journey.name('e')+' ob pultu za okrepčilo ali ob mizi za remi';
    if(room()){
      if(s.chests[s.scene]&&!current(s.scene))return 'Sledi svoji poti do izhoda · M';
      return (s.scene==='matjazCave'?'Poišči spečega kralja':'Poišči zaklad')+' · M za prehojeno pot'
    }
    if(known(s.scene)?.cellar)return Dolina.journey.name('e')+' pri stopnicah · Razišči labirint v kleti';
    return q.label
  }
  function journal(){
    const s=G.state,active=selected();
    const row=(id,title,sub,done,chosen,disabled=false)=>'<button data-track="'+id+'" class="story-row'+(chosen?' chosen':'')+'" '+(disabled||done?'disabled':'')+'><i>'+(done?'✓':chosen?'◆':disabled?'◇':'✦')+'</i><span>'+title+'<small>'+sub+'</small></span></button>';
    $('questIndex').innerHTML='<h3>Glavna pot</h3>'+chapters.map(([name,start,end])=>row('main',name,s.quest>=end?'Opravljeno':s.quest<start?'Nadaljuj glavno pot':ops.main().label,s.quest>=end,!s.track&&s.quest>=start&&s.quest<end,s.quest<start)).join('')+
      '<h3>Pripovedke doline</h3>'+steps.map(q=>row(q.id,q.name,now(q)?now(q)[1]+' · '+progress(q)+'/'+q.path.length:'Opravljeno',!now(q),active===q)).join('')+
      path.plotJournal(row)+'<h3>Pokrajine</h3>'+row('colnarka','Tihi marost','Čolnarka Breda pozna dve najdišči',false,s.track==='colnarka')+
      row('ferry','Pletna na Blejski otok','Na južni obali jezera',false,s.track==='ferry')+
      row('matjazCave','Jama kralja Matjaža','Pod severnim grebenom',false,s.track==='matjazCave')+
      '<h3>Trgovina, počitek in razgledi</h3>'+[known('ajda'),known('kresnikInn'),...ledges].map(o=>row(o.id,o.name,o.merchant?'Modra stojnica na trgu':o.shape==='ledge'?'Razgledna točka':'Hrana, pijača in remi',false,s.track===o.id)).join('');
    if(!s.track&&s.quest<25)$('objectives').innerHTML=$('objectives').innerHTML.replace(/\bMiro\b/g,'Miroslavo').replace(/\bMiri\b/g,'Miroslavi');
    if(s.track||s.quest===25){
      const f=focus(ops.main());
      $('questTitle').textContent=active?.name||known(s.track)?.name||'Pripovedke doline';
      $('questText').textContent=f.label;
      $('objectives').textContent=active?'Nagrada · '+active.reward+' bakrencev in 35 izkušenj':''
    }
    $('storyName').textContent=known(s.scene)?.name||active?.name||known(s.track)?.name||chapters.find(c=>s.quest<c[2])?.[0]||'Pripovedke doline';
    $('pinText').textContent=hint(focus(ops.main()))
  }
  $('questIndex').onclick=e=>{
    const b=e.target.closest('[data-track]');if(!b||b.disabled)return;
    const s=G.state;s.track=b.dataset.track==='main'||s.track===b.dataset.track?null:b.dataset.track;
    updateUI();save();ops.closeBag();notify('Slediš cilju · '+focus(ops.main()).label)
  };
  function panorama(o){
    clearControls();api.look=o;$('panorama').hidden=false;
    $('panorama').textContent=o.name+'   ·   Nazaj  [E]';
    if(G.state.track===o.id){G.state.track=null;updateUI();save()}
  }
  function closeLook(){api.look=null;$('panorama').hidden=true}
  $('panorama').onclick=closeLook;
  const mazes={shadowMaze:{cells:G.mazeCells,start:mazeCenter(...MAZE.start),goal:mazeCenter(...MAZE.goal)}};
  // A cellar is a child scene. Its exit returns to the stairs and preserves the street coordinates.
  const stairs=point('steps','Stopnice v labirint',13,12.6,'steps');
  const cellars=portals.filter(o=>o.home||o.id==='miraHouse').map(o=>{
    o.cellar='klet-'+o.id;
    index.set(o.cellar,{id:o.cellar,name:'Klet · '+o.name,parent:o.id});
    return o.cellar
  });
  ['velesCave','kresnikSewer','matjazCave','ajdTomb','trollMine','vilenica',...cellars].forEach((id,j)=>{
    const cells=ops.maze(123+j*37),todo=[[0,6,0]];
    const seen=new Set(['0,6']);
    for(let i=0;i<todo.length;i++){
      const [x,y,d]=todo[i];
      [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],k)=>{
        const u=x+dx,v=y+dy,key=u+','+v;
        if(!cells[y][x].w[k]&&!seen.has(key)){todo.push([u,v,d+1]);seen.add(key)}
      })
    }
    const [u,v,length]=todo.at(-1);
    mazes[id]={cells,start:mazeCenter(0,6),goal:mazeCenter(u,v),length}
  });
  // Place the physical reward against a closed wall, leaving the centreline traversable.
  for(const m of Object.values(mazes)){
    const {x,y}=m.goal,w=m.cells[Math.floor((y-MAZE.y)/MAZE.ch)][Math.floor((x-MAZE.x)/MAZE.cw)].w;
    m.heading=m.cells[6][0].w[0]?0:-Math.PI/2;
    const k=w.findIndex(Boolean),dx=[0,1,0,-1][k],dz=[-1,0,1,0][k];
    m.prop={x:x/T+.675*dx,z:y/T+.675*dz,yaw:Math.atan2(-dx,-dz),side:!!dx}
  }
  const room=()=>mazes[G.state.scene];
  function furniture(x,z,r){
    const id=G.state.scene,home=known(id)?.home;
    const rect=(u,v,w,h)=>abs(u-x)<w+r&&abs(v-z)<h+r;
    const prop=room()?.prop;
    if(prop)return rect(prop.x,prop.z,prop.side?.28:.43,prop.side?.43:.28);
    if(known(id)?.cellar&&(rect(12.2,12.6,.074,1.07)||rect(13.8,12.6,.074,1.07)))return true;
    if(id==='riverMill'){
      return x<9.91+r||x>20.09-r||z<7.08+r||z>17.31-r||
        rect(15,7.88,1.42,.83)||rect(615/T,8.52,.52,.36)||
        rect(11.45,7.68,1.07,.46)||rect(12.22,11.06,1.38,.54)||rect(12.22,12.05,.34,.34)
    }
    if(id===path.room.id&&(rect(13.37,5.8,.72,.44)||rect(16.65,4.78,.44,.39)||rect(19.22,11.4,.51,.36)))return true;
    if(home&&(x<4.96+r||x>25.04-r||z<3.53+r||rect(15,4.05,1.59,.48)||rect(21.7,11.25,1.16,.55)||rect(9,12.95,1.2,.46)))return true;
    if(z<3.19+r||x<1.69+r||x>28.31-r||z>17.31-r)return true;
    const bar=(u,v)=>rect(u,v,2.38,.55)||rect(u-1.6,v+.89,.32,.32)||rect(u+1.6,v+.89,.32,.32);
    if(!home&&(rect(15,3.8,1.42,.8)||rect(615/T,8.52,.52,.36)))return true;
    if(id==='kresnikInn'){
      return bar(12,9.45)||bar(6,6)||rect(12,8.47,.38,.38)||hypot(x-18,z-11.67)<1.02+r||
        [0,1,2,3].some(j=>hypot(x-18-1.32*Math.sin(j*Math.PI/2),z-11.67-1.32*Math.cos(j*Math.PI/2))<.38+r)
    }
    const bed=known(id)?.style%2?6:23;
    return (home||id==='miraHouse')&&rect(bed,6,1.17,1.86)||bar(9,8.5)||
      (home?rect(19.22,8.48,1.39,.51):rect(3,3.59,1.2,.64)||rect(26,3.59,1.2,.64))||
      (['kresnikTemple','dwarfHall','kresnikHall'].includes(id)&&[7,15,23].some(u=>rect(u,4.6,.68,.68)))
  }
  function restore(){
    cached=null;closeLook();
    const s=G.state;s.tales??={};s.roomPaths??={};
    if(!s.passRevision){
      if(s.tales.rose===4)s.tales.rose=5;
      s.passRevision=1
    }
    if(room()&&ops.blocked(s.x,s.y))Object.assign(s,room().start);
    if(!room()&&s.scene!=='world'&&furniture(s.x/T,s.y/T,.32)){s.x=15*T;s.y=15*T}
    if(s.track==='kresnikInn'&&s.scene==='kresnikInn')s.track=null;
    if(s.quest===11&&s.inventory.bell)s.quest=12
  }
  const inn=[point('counter','Naroči pri točilnem pultu',12,10,'bar'),point('cards','Prisedi k remiju',18,12,'cards')];
  function closest(base){
    const s=G.state,m=room();
    if(m){
      const [x,y]=[s.x,s.y];
      if(hypot(x-m.start.x,y-m.start.y)<31)return {kind:'exit',label:known(s.scene)?.parent?'Nazaj v hišo':'Vrni se na plano'};
      if(hypot(x-m.goal.x,y-m.goal.y)<31)return {kind:'chest',label:s.scene==='matjazCave'?'Prisluhni Kralju Matjažu':s.chests[s.scene]?'Prazna skrinja':'Odpri skrinjo'};
      return null
    }
    if(s.scene!=='world'&&base?.kind==='chest'&&known(s.scene)?.home)base={kind:'hearth',label:'Pogrej se ob ognju'};
    const pool=s.scene==='world'?places:s.scene==='kresnikInn'?inn:known(s.scene)?.cellar?[stairs]:[];
    let best=base?.o?hypot(s.x-base.o.x,s.y-base.o.y):base?0:56;
    for(const o of pool){
      const d=hypot(s.x-o.x,s.y-o.y);
      if(d<best){best=d;base={kind:'place',o,label:o.shape==='ledge'?'Razgled · '+o.name:o.name}}
    }
    return base
  }
  function use(t){
    if(!t)return false;
    const s=G.state;
    const building=known(s.scene);
    if((t.o===stairs&&building?.cellar)||(t.kind==='exit'&&building?.parent)){
      clearControls();
      if(building.cellar){
        s.scene=building.cellar;Object.assign(s,room().start);s.dir=room().heading
      }else{
        s.scene=building.parent;s.x=stairs.x;s.y=stairs.y+34;s.dir=Math.PI/2
      }
      G.player.air=G.player.jumpHeight=0;G.player.safeGround=null;
      GameAudio.play('door');updateUI();save();notify(known(s.scene).name);return true
    }
    if(t.kind==='hearth'){s.hp=Math.min(s.maxHp,s.hp+12);notify('Toplota ognja · '+s.hp+' / '+s.maxHp);updateUI();save();return true}
    if(t.kind==='chest'&&s.scene==='matjazCave'){
      const q=current('matjazCave');
      if(!s.chests[s.scene])ops.chest();
      if(q)advance(q);else speak('Kralj Matjaž',['Izpod srebrne brade se sliši tih napev. Pesem se začne pri pevki v Kresnikovem.']);
      return true
    }
    if(t.kind==='npc'&&t.o.id==='colnarka'&&s.track==='colnarka'){s.track=null;updateUI();save()}
    if(t.kind==='npc'&&current(t.o.id)){advance(current(t.o.id));return true}
    if(t.kind!=='place')return false;
    const o=t.o,q=current(o.id);
    const boat=Dolina.province.passages[o.id];
    if(boat){
      const [x,z,dir]=boat;
      if(s.track===o.id)s.track=null;
      clearControls();G.player.lock=null;G.player.drop=null;G.player.air=G.player.jumpHeight=0;
      Object.assign(s,{x:x*T,y:z*T,dir});GameAudio.play('wade');
      updateUI();save();notify(o.id==='ferry'?'Blejski otok · Pot do zvona':'Južna obala');return true
    }
    if(o.reward){
      if(s.discoveries[o.id])return true;
      s.discoveries[o.id]=true;
      const item=G.items[o.reward];
      path.grant(o.reward);
      clearControls();GameAudio.play('quest');updateUI();save();
      ops.showCeremony('ZAKLAD TIHEGA MAROSTA',item.name,item.desc+'  ·  Opremi ga v nahrbtniku [I].','Vzemi zaklad');
      return true
    }
    if(q)advance(q);
    else if(o.shape==='ledge')panorama(o);
    else if(inn.includes(o)){clearControls();Dolina.inn.open(o.id,s,()=>{updateUI();save()})}
    else{
      const tale=steps.find(a=>a.path.some(([id])=>id===o.id));
      if(tale&&now(tale)){s.track=tale.id;updateUI();save();notify(now(tale)[1])}
      else if(o.shape==='aerie')panorama({...o,focus:[83,21]});
      else notify(o.shape==='goat'?'Zlatorog je spet na nogah.':o.shape==='seal'?'Pod kamnom še čutiš utrip gore.':'Tu je zdaj mir.')
    }
    return true
  }
  function thin(resources){
    // Leave room for the player's collision circle on both sides of narrow paths.
    const bins=new Map(),fixed=[...places,...portals,...G.exploreSites,...npcs,G.standard,G.perunShrine,G.riverAltar];
    const keep=[];
    for(const o of resources){
      const u=o.x/T,v=o.y/T,zone=Dolina.wilds;
      if(Dolina.province.clear(u,v)||path.lots.some(o=>abs(o.x/T-u)<3.3&&abs(o.y/T-1-v)<3.37))continue;
      if(zone.bog(u,v)>.19){
        // Widely spaced bare trunks are still physical, harvestable trees.
        if(o.type!=='tree'||(u*79+v*113)%9>2)continue;
        o.snag=true
      }
      if(zone.snow(u,v)>.32){
        const slope=hypot(zone.mountain(u+.45,v,0)-zone.mountain(u-.45,v,0),
          zone.mountain(u,v+.45,0)-zone.mountain(u,v-.45,0));
        if(slope>.92||zone.mountain(u,v,0)>15)continue;
        if(o.type==='tree')o.frost=true;
        if(!o.id.startsWith('ore')&&o.type==='rock'&&(u*67+v*131)%4!==0)continue;
        if(u>74&&u<92.5&&v>12.5&&v<23.6&&!o.id.startsWith('ore'))continue;
        if((u-100)**2+(v-10.6)**2<6.25)continue
      }
      if(G.bridgeRoad(o.x/T,o.y/T)||o.x/T>53&&o.x/T<63&&o.y/T>87&&o.y/T<94)continue;
      if(fixed.some(p=>hypot(p.x-o.x,p.y-o.y)<(p.shape&&o.type==='tree'?119:p.shape&&o.type==='rock'?83:52)))continue;
      if(o.type==='rock'||o.type==='tree'){
        if(zone.snow(u,v)>.19&&Dolina.paths.distance(u,v)<.49)continue;
        if(Dolina.paths.distance(o.x/T,o.y/T)<.35&&!o.id.startsWith('ore'))continue;
        if(o.type==='tree'&&ledges.some(l=>{
          const dz=o.y/T-l.y/T;
          return dz>-.5&&dz<12&&abs(o.x/T-l.x/T-dz*(l.focus[0]-l.x/T)/(l.focus[1]-l.y/T))<2.1+dz*.23
        }))continue;
        const x=Math.floor(o.x/72),y=Math.floor(o.y/72);
        let close=false;
        for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
          const list=bins.get((y+i)*256+x+j);
          if(list?.some(p=>hypot(p.x-o.x,p.y-o.y)<(o.type==='rock'||p.type==='rock'?70:61)))close=true
        }
        if(close||homes.some(([u,v])=>abs(o.x/T-u)<2&&o.y/T>v-3.4&&o.y/T<v+.9))continue;
        const k=y*256+x;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o)
      }
      keep.push(o)
    }
    resources.length=0;resources.push(...keep)
  }
  const api={stairs,places,ledges,steps,known,inn,mazes,room,furniture,hint,focus,restore,current,closest,use,journal,thin,closeLook,look:null};
  return api
};
