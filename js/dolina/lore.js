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
  const path=G.adventure,east=Dolina.east;
  east.setup(G);
  const caches=east.caches(G);
  const places=[...path.places,...caches,
    ...Dolina.places.props(point),
    ...Dolina.province.points.map(args=>({...point(...args),province:true})),
    ...ledges,point('jurij','Zeleni Jurij',21,51,'green'),point('goat','Zlatorog',128,23,'goat'),
    point('flowerWest','Triglavska roža',121,24.7,'bloom'),point('flowerEast','Triglavska roža',134,17,'bloom'),
    point('spindle','Mokro vreteno',61,72,'thread'),point('loom','Statve ob potoku',65,94,'loom'),
    point('oak','Perunov hrast',32,33,'oak'),point('serpent','Velesov kamen',50,39,'snake'),
    point('birch','Brezov mlaj',18.5,53,'birch'),
    point('aerie','Orlovo gnezdo',300,61,'aerie'),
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
     path:[['planina','Poišči planšarico Zalo v Matjaževem','Odkar je plaz zasul kraljevo znamenje, se moje ovce izgubljajo v megli. Poleti z Lintvernom na vzhod do Podorlice. Od tam se po grebenu vzpni do gnezda.'],
       ['aerie','Poišči pero na Orlovem vrhu','Med vejami leži srebrno pero. Ko ga dvigneš, orel razpre krila in zakroži nad vhodom v jamo.'],
       ['seal','Položi pero na znamenje ob Matjaževi jami','S peresom ometeš sneg. V skali zažari sonce in globoko pod goro trikrat udari po mizi. Z doline ti odgovori zvonec.'],
       ['planina','Povej Zali, kaj se je prebudilo','Vse so se vrnile, še tista z zlomljenim rogom! Vzemi mojo malho. Za dolgo pot čez greben bo.']]}
  ];
  steps.push(...Dolina.province.tales,path.dogStory,...Dolina.places.routes());
  // New scenes are adaptations. Field notes distinguish the sources from the game.
  const echoes=Dolina.places.echoes();
  steps.push(...echoes);
  const arc=Dolina.embers(G,ops),chapters=arc.chapters;
  const en=Dolina.i18n.en,L=(sl,eng)=>en?eng:sl,key=Dolina.journey.name;
  const progress=q=>G.state.tales?.[q.id]||0;
  const now=q=>q.path[progress(q)];
  const current=id=>steps.find(q=>q.id===G.state.track&&now(q)?.[0]===id)||steps.find(q=>now(q)?.[0]===id);
  const known=id=>index.get(id);
  const selected=()=>steps.find(q=>q.id===G.state.track&&now(q));
  function focus(main){
    const s=G.state,q=selected(),o=known(s.track);
    if(q){const [id,label]=now(q),v=known(id);return {x:v.x,y:v.y,id,label}}
    if(o)return {x:o.x,y:o.y,id:o.id,label:o.name};
    if(arc.done()){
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
      if(cached)return arc.main({...main,id:cached.node.id,x:cached.node.x,y:cached.node.y})
    }
    if(s.quest===14&&s.inventory.ore>=5){
      const closest=list=>list.reduce((a,b)=>!a||hypot(b.x-s.x,b.y-s.y)<hypot(a.x-s.x,a.y-s.y)?b:a,null);
      const v=closest(G.loot.filter(a=>!a.taken&&a.item==='scrap'))||closest(G.enemies.filter(a=>a.type==='goblin'&&!a.dead));
      if(v)return arc.main({x:v.x,y:v.y,id:v.id,label:'Zberi goblinske zaponke'})
    }
    return arc.main({...main,id:ids[s.quest]})
  }
  let cached=null;
  function offer(q,play){
    const keep=focus(ops.main()).label;
    ops.choose(q.name,L('Stranska naloga. Želiš spremeniti cilj?','Side quest. Change your objective?'),[
      [L('Sledi tej nalogi','Track this quest'),now(q)[1],()=>{
        G.state.track=q.id;updateUI();save();if(play)play()
      }],
      [L('Ostani na trenutni poti','Keep current objective'),keep,()=>notify(keep)]
    ])
  }
  function advance(q,solved=false){
    const s=G.state,[id,goal,line]=now(q),o=known(id);
    if(!solved&&s.track!==q.id&&!arc.done()){
      offer(q,()=>advance(q));return
    }
    if(q.choice&&progress(q)===1&&!solved){
      ops.choose(o.name,q.choice[0],q.choice.slice(1).map(([answer,detail,text],i)=>[answer,detail,()=>{
        s.decisions??={};s.decisions[q.id]=i;
        advance(q,{text})
      }]));
      return
    }
    if(q.quiz&&progress(q)===1&&!solved){
      ops.ask(q,choice=>{
        if(choice===q.quiz[3])advance(q,true);
        else{GameAudio.play('paper');speak(o.name,[q.quiz[4]])}
      });
      return
    }
    speak(id==='matjazCave'?'Kralj Matjaž':o.name,[solved?.text||q.choice&&progress(q)===2&&q.closing?.[s.decisions?.[q.id]]||line],()=>{
      const k=progress(q)+1;s.tales[q.id]=k;s.track=q.id;
      if(id==='oak')ops.weather('storm',19);
      if(id==='vrana')ops.weather('rain',35);
      if(id==='jelova')panorama(o);
      if(id==='vrana')$('rewardBtn').addEventListener('click',()=>panorama(o),{once:true});
      if(k===q.path.length){
        s.inventory.coin+=q.reward;s.track=null;
        if(q.choice&&s.decisions?.[q.id]===0)s.prayer=Math.max(s.prayer||0,3);
        if(q.choice&&s.decisions?.[q.id]===1)s.inventory.bread+=2;
        if(q.bonus){
          s.inventory[q.bonus]=(s.inventory[q.bonus]||0)+q.count;
          if(s.quest===14&&s.inventory.ore>=5&&s.inventory.scrap>=3)s.quest=15
        }
        if(q.id==='lumi')GameAudio.play('lumi');
        if(q.id==='glade')s.blessing=true;
        if(q.id==='king')s.inventory.bread+=2;
        if(q.id==='krpan'){
          s.inventory.scrap=(s.inventory.scrap||0)+3;
          if(s.quest===14&&s.inventory.ore>=5)s.quest=15
        }
        if(q.id==='eagle')s.inventory.herbStew=(s.inventory.herbStew||0)+2;
        gain(q.skill,35);GameAudio.play('quest');
        $('rewardKicker').textContent='PRIPOVEDKA KONČANA';$('rewardBtn').textContent=id==='vrana'?'Poglej čez dolino':'Nadaljuj pot';$('rewardTitle').textContent=q.name;
        $('rewardText').textContent='+'+q.reward+' bakrencev · +35 izkušenj'+(q.id==='lumi'?' · Lumi te spremlja in ti pomaga v boju':q.id==='glade'?' · Vilinska rosa ['+Dolina.journey.name('3')+']':q.id==='king'?' · 2 hlebca':q.id==='eagle'?' · 2 enolončnici':'');
        if(q.bonus)$('rewardText').textContent+=' · '+q.count+' × '+G.items[q.bonus].name;
        if(q.choice){
          const bonus=s.decisions?.[q.id]===0?L('Zaščita za tri udarce','Ward for three hits'):s.decisions?.[q.id]===1?L('2 hlebca','2 loaves'):'';
          if(bonus)$('rewardText').textContent+=' · '+bonus;
          $('rewardText').textContent+='\n'+q.effect
        }
        $('questReward').classList.remove('hidden')
      }else notify(now(q)[1]);
      updateUI();save()
    })
  }
  function hint(q){
    const s=G.state;
    if(s.scene==='world'&&G.player.lock&&!G.dialogue)
      return Dolina.i18n.en?'Orange · Dodge   /   Mint · Counter':'Oranžna · Umik   /   Zelena · Protinapad';
    if(s.scene===path.room.id)return 'Pri skrinji, postelji ali ognju pritisni '+Dolina.journey.name('e');
    if(s.scene==='kresnikInn'||known(s.scene)?.inn)return Dolina.journey.name('e')+' ob pultu za okrepčilo ali ob mizi za remi';
    if(room()){
      if(room().mode)return trialHint(room());
      if(s.chests[s.scene]&&!current(s.scene))return 'Sledi svoji poti do izhoda · M';
      return (s.scene==='matjazCave'?'Poišči spečega kralja':'Poišči zaklad')+' · M za prehojeno pot'
    }
    if(known(s.scene)?.cellar)return Dolina.journey.name('e')+' pri stopnicah · Razišči labirint v kleti';
    const key=Dolina.journey.name;
    if(s.scene!=='world')return L('Vrni se na prosto','Return outside');
    return q.label
  }
  let barSignature='',hintSignature='';
  function status(goal){
    const a=G.state,q=selected(),main=!a.track&&!arc.done();
    const [n,total]=q?[progress(q),q.path.length]:arc.step();
    const j=arc.chapter(),map=G.state.scene==='world';
    const name=q?.name||known(a.track)?.name||(!main?L('Pripovedke doline','Valley tales'):chapters[j][0]);
    const tag=main?(j+1)+' / 6':q?n+' / '+total:arc.done()?'✓':'◇';
    const tip=main&&map&&a.quest!==25?arc.clue():'';
    const id=[name,n,total,tag,tip].join('|');
    if(barSignature!==id){
      $('actClue').textContent=tip;
      barSignature=id;$('storyName').textContent=name;$('actNumber').textContent=tag;
      const line=$('actLine');line.setAttribute('aria-valuenow',n);line.setAttribute('aria-valuemax',total);
      line.innerHTML=Array.from({length:total},(_,i)=>'<i class="'+(i<n?'past':i===n?'here':'')+'"></i>').join('');
      line.hidden=!main&&!q;
      $('objectivePin').classList.toggle('secondary',!main)
    }
    const npc=q&&G.npcs.some(v=>v.id===goal.id);
    const desc=!map?key('m')+L('  Načrt','  Plan'):main?arc.guidance():key('e')+(npc?L('  Pogovor','  Talk'):L('  Uporabi','  Interact'))+'    ·    '+key('m')+L('  Zemljevid','  Map');
    const distance=Math.round(hypot(goal.x-a.x,goal.y-a.y)/T);
    const bearing=(Math.round(Math.atan2(goal.y-a.y,goal.x-a.x)*4/Math.PI)+8)%8;
    const d=map?(distance>2?(en?['E','SE','S','SW','W','NW','N','NE']:['V','JV','J','JZ','Z','SZ','S','SV'])[bearing]+' · ':'')+distance+' m':'';
    const text=desc+'|'+d+'|'+key('j');
    if(text!==hintSignature){
      hintSignature=text;$('actHint').textContent=desc;$('journalKey').textContent=key('j');
      $('actDistance').textContent=d
    }
  }
  function journal(){
    const s=G.state,active=selected();
    const shelf=$('echoShelf');
    if(shelf){
      const ids=echoes.filter(q=>!now(q)),signature=ids.map(q=>q.id).join('-');
      if(shelf.dataset.read!==signature){
        shelf.dataset.read=signature;
        shelf.innerHTML='<h3>'+"Zgodbe ob ognju"+' · '+ids.length+'/6</h3><p>'+"V zavihku Naloge izberi zgodbo. Po koncu tu preberi, od kod izvira. Prizori v dolini so priredbe."+'</p>'+ids.map(q=>'<details><summary>'+q.name+'</summary><small>'+q.source+'</small><p>'+q.note+'</p><p>◆ '+q.effect+'</p></details>').join('')
      }
    }
    const row=(id,title,sub,done,chosen,disabled=false)=>'<button data-track="'+id+'" class="story-row'+(chosen?' chosen':'')+'" '+(disabled||done?'disabled':'')+'><i>'+(done?'✓':chosen?'◆':disabled?'◇':'✦')+'</i><span>'+title+'<small>'+sub+'</small></span></button>';
    const shortcuts='<nav class="quest-jumps">'+(Dolina.i18n.en?['Main','Side quests','Six tales','Places']:['Glavna pot','Pripovedke','Šest zgodb','Kraji']).map((name,i)=>'<button data-chapter="'+i+'">'+name+'</button>').join('')+'</nav>';
    const currentGoal=focus(ops.main()),stage=arc.chapter(),finished=arc.done();
    const b=s.embers,entry=finished?arc.epilogue[b.ending]:arc.clue();
    const record=[
      b.oldErrand&&s.quest===5&&L('Jagode in rudo lahko obdržiš. Črnomir ti je dal vabo za Bogluga.','Keep your berries and ore. Črnomir gave you bait for Boglug.'),
      b.signal&&L('Zapomnil si si Minin znak.','You know Mina’s signal.'),
      b.bridge&&L('Voznik je videl, kako se je zvonček razbil.','The driver saw the bell break.'),
      b.witness&&L('Rešil si Gromoborovega sina.','You saved Gromobor’s son.'),
      s.truce==='peace'&&L('Boglug ti zaupa.','Boglug trusts you.'),
      s.truce==='fight'&&s.quest>=7&&L('Boglug je padel.','Boglug has fallen.'),
      b.clasps&&L('Kovaču si prepustil zaponke s prapora.','The smith used the banner clasps.'),
      b.oath&&L('Svoje ime si zastavil reki.','You pledged your name to the river.')
    ].filter(Boolean);
    $('kresnikStory').innerHTML='<h3>'+arc.title+'</h3><p>'+entry+'</p>'+record.map(t=>'<p>◆ '+t+'</p>').join('');
    $('questIndex').innerHTML=(s.track&&!finished?'<button class="resume-main" data-track="main">◆ '+L('Nadaljuj iskanje Mine','Resume the search for Mina')+'<small>'+arc.main(ops.main()).label+'</small></button>':'')+shortcuts+'<h3 id="chapter0">'+L('Končana poglavja','Completed chapters')+' · '+(finished?6:stage)+'/6</h3>'+
      (record.length?'<p class="choicesMade">'+record.slice(-2).join(' ')+'</p>':'')+
      chapters.map(([name,start,end],i)=>row('main',(i+1)+'. '+name,finished||s.quest>=end?L('Opravljeno','Completed'):s.quest<start?L('Nadaljuj glavno pot','Continue the story'):arc.main(ops.main()).label,finished||s.quest>=end,!s.track&&!finished&&s.quest>=start&&s.quest<end,s.quest<start)).join('')+
      '<h3 id="chapter1">Pripovedke doline</h3>'+steps.map(q=>(q===echoes[0]?'<h3 id="chapter2">'+(Dolina.i18n.en?'Six tales':'Šest zgodb')+'</h3>':'')+row(q.id,q.region?(echoes.indexOf(q)+1)+' · '+q.name:q.name,now(q)?(q.region?q.region+' · ':'')+now(q)[1]+' · '+progress(q)+'/'+q.path.length:'Opravljeno',!now(q),active===q)).join('')+
      path.plotJournal(row)+'<h3 id="chapter3">Pokrajine</h3>'+row('colnarka','Tihi marost','Čolnarka Breda pozna dve najdišči',false,s.track==='colnarka')+
      row('ferry','Pletna na Blejski otok','Na južni obali jezera',false,s.track==='ferry')+
      row('matjazCave','Jama kralja Matjaža','Pod severnim grebenom',false,s.track==='matjazCave')+
      '<h3>Čez gorovje</h3>'+['aerie','crown','castle','vilenica','trollMine','ajdTomb'].map(id=>row(id,known(id).name,({aerie:'Orlov vrh · pot iz Podorlice',crown:'Zvezdograd · tržnica',castle:'Blejski grad · pristop s severa',vilenica:'Pesem kristalov',trollMine:'Skoki nad lavo',ajdTomb:'Tri ugasla ognjišča'})[id],false,s.track===id)).join('')+
      '<h3>Zvezdograd · trgovci</h3>'+G.npcs.filter(n=>n.market).map(n=>row(n.id,n.name,east.name(n.x/32,n.y/32),false,s.track===n.id)).join('')+
      '<h3>Krčme in mlini</h3>'+east.pins.filter(o=>o.id!=='crown').map(o=>row(o.id,o.name,o.kind==='mill'?'Mlin ob reki':'Hrana, pijača in remi',false,s.track===o.id)).join('')+
      '<h3>Trgovina, počitek in razgledi</h3>'+[known('ajda'),known('kresnikInn'),...ledges].map(o=>row(o.id,o.name,o.merchant?'Modra stojnica na trgu':o.shape==='ledge'?'Razgledna točka':'Hrana, pijača in remi',false,s.track===o.id)).join('');
    const main=!s.track&&!finished;
    $('quest').querySelector('.quest-head span').textContent=main?L('GLAVNA ZGODBA','MAIN STORY')+'  ·  '+(stage+1)+' / 6':active?L('PRIPOVEDKA','TALE'):finished?L('EPILOG','EPILOGUE'):L('KRAJ','PLACE');
    $('questTitle').textContent=active?.name||known(s.track)?.name||arc.title;
    $('questText').textContent=active?.region?active.region+' · '+active.effect:
      active?(progress(active)?active.path[progress(active)-1][2]:L('Stranska naloga. V dnevniku se lahko kadar koli vrneš na glavno pot.','Side quest. Resume the main story from the journal at any time.')):known(s.track)?.name||entry;
    $('objectives').textContent=currentGoal.label+(active?' · '+progress(active)+'/'+active.path.length:main?'  ·  '+arc.guidance():'');
    if(main&&[3,14,21].includes(s.quest)){
      const pairs=({3:[['berry',5],['ore',3]],14:[['ore',5],['scrap',3]],21:[['wood',3],['mushroom',4]]})[s.quest];
      if(s.quest===14&&s.inventory.scrap<3&&!s.tales.smokeRoad)$('objectives').append(document.createElement('br'),L('Brez boja jih dobiš pri Lovru na Kresni poljani. V dnevniku izberi »Ogenj pod rušo«.','For a peaceful route, find Lovro in Bonfire Meadow. Track “Fire under the turf” in the journal.'));
      $('objectives').append(document.createElement('br'),pairs.map(([k,n])=>G.items[k].name+' '+Math.min(n,s.inventory[k]||0)+'/'+n).join('   ·   '))
    }
    $('pinText').textContent=hint(currentGoal);status(currentGoal)
  }
  $('questIndex').onclick=e=>{
    const jump=e.target.closest('[data-chapter]');
    if(jump){$('chapter'+jump.dataset.chapter).scrollIntoView({block:'start'});return}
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
  const cellars=portals.filter(o=>o.home&&!o.extension||o.id==='miraHouse').map(o=>{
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
  const trials={
    trollMine:{mode:'lava',pads:Array.from({length:7},(_,i)=>[3.75+i*3.2725,9.78125])},
    vilenica:{mode:'chime',pads:[[8,13],[15,6],[20,12]],order:[1,0,2]},
    ajdTomb:{mode:'flame',pads:[[8,6],[15,14],[21,7]]}
  };
  for(const [id,trial] of Object.entries(trials)){
    const m=mazes[id];
    m.cells.forEach((row,j)=>row.forEach((cell,i)=>cell.w=[j===0,i===10,j===6,i===0]));
    Object.assign(m,trial,{start:mazeCenter(0,3),goal:{x:23.385*T,y:313},prop:{x:24.06,z:313/T,yaw:-Math.PI/2,side:true},heading:0})
  }
  const room=()=>mazes[G.state.scene];
  function trialStep(){
    const m=room(),s=G.state,p=G.player;
    if(!m?.mode||m.mode!=='lava'||p.air||s.hp<=0)return;
    const i=m.pads.findIndex(([x,z])=>hypot(s.x/T-x,s.y/T-z)<1.07);
    if(i>=0){s.lavaPad=i;return}
    const [x,z]=m.pads[s.lavaPad]||m.pads[0];
    s.x=x*T;s.y=z*T;p.safeGround=null;clearControls();
    s.hp=Math.max(1,s.hp-6);GameAudio.play('hurt');notify('Lava · −6');updateUI()
  }
  function trialHint(m){
    const s=G.state,i=s.chimes||0;
    if(s.chests[s.scene])return 'Vrni se do osvetljenega izhoda';
    if(m.mode==='lava')return 'Skoči z roba na rob · preslednica med hojo';
    if(m.mode==='chime')return i>=3?'Odpri skrinjo':'Kristali · '+['modri','zlati','zeleni'][i]+' · '+i+'/3';
    return s.braziers===7?'Odpri skrinjo':'Prižgi tri ognjišča · '+[1,2,4].filter(k=>s.braziers&k).length+'/3'
  }
  function ritual(t){
    const m=room(),s=G.state;
    if(!m?.mode)return false;
    if(t.kind==='rite'){
      if(m.mode==='flame')s.braziers=(s.braziers||0)|(1<<t.i);
      else{
        const i=s.chimes||0;
        s.chimes=m.order[i]===t.i?i+1:0;
        if(!s.chimes)notify('Napačen ton · začni z modrim')
      }
      GameAudio.play('quest');updateUI();save();return true
    }
    if(t.kind==='chest'&&!s.chests[s.scene]){
      if(m.mode==='flame'&&s.braziers!==7||m.mode==='chime'&&s.chimes!==3||m.mode==='lava'&&G.player.air){
        notify(trialHint(m));return true
      }
      const k={lava:'mail8',chime:'staff8',flame:'bow8'}[m.mode];
      path.grant(k);s.chests[s.scene]=true;
      clearControls();GameAudio.play('quest');updateUI();save();
      ops.showCeremony('PREIZKUŠNJA OPRAVLJENA',G.items[k].name,G.items[k].desc,'Vzemi zaklad');
      return true
    }
    return false
  }
  // Geometry, interaction anchors and collision share one plan for each building.
  const plans=new Map();
  function plan(id=G.state.scene){
    if(plans.has(id))return plans.get(id);
    const info=known(id),home=!!info?.home,mill=id==='riverMill'||info?.mill,inn=id==='kresnikInn'||info?.inn;
    const hall=['kresnikTemple','dwarfHall','kresnikHall'].includes(id);
    const span=hall?7.53:inn?6.7:mill?5.36:5.48,north=hall?5.87:mill?6.74:inn?6.29:7.53;
    const bed=home||id==='miraHouse'?point('sleep','Prespi do jutra',11.29,9.68,'bed'):null;
    const fireX=home?19.22:15,fireZ=home?8.86:north+1.38;
    const p={span,north,home,inn,mill,hall,bed,fireX,fireZ};
    plans.set(id,p);return p
  }
  function furniture(x,z,r){
    const id=G.state.scene;
    const rect=(u,v,w,h)=>abs(u-x)<w+r&&abs(v-z)<h+r;
    const chamber=room(),prop=chamber?.prop;
    if(chamber?.mode&&chamber.mode!=='lava'&&chamber.pads.some(([u,v])=>hypot(u-x,v-z)<r+.38))return true;
    if(prop)return rect(prop.x,prop.z,prop.side?.28:.43,prop.side?.43:.28);
    if(chamber)return false;
    const {north,span,home,inn,mill,hall,bed,fireX,fireZ}=plan(id);
    if(abs(x-15)>span-.36-r||z<north+.36+r||z>17.37-r)return true;
    if(known(id)?.cellar&&(rect(12.2,12.6,.074,1.07)||rect(13.8,12.6,.074,1.07)))return true;
    if(rect(fireX,fireZ-.57,1.36,.71)||!home&&rect(615/T,8.52,.52,.36))return true;
    if(mill)return rect(11.45,7.68,1.07,.46)||rect(12.22,11.06,1.38,.54)||rect(12.22,12.05,.34,.34);
    if(inn)return rect(12,9.45,2.38,.55)||rect(12,8.47,.38,.38)||[10.4,13.6].some(u=>rect(u,10.34,.32,.32))||
      hypot(x-18,z-11.67)<1.02+r||[0,1,2,3].some(j=>hypot(x-18-1.32*Math.sin(j*Math.PI/2),z-11.67-1.32*Math.cos(j*Math.PI/2))<.38+r);
    if(bed&&rect(bed.x/T,bed.y/T,.76,1.25))return true;
    if(id===path.room.id&&(rect(13.64,8.47,.72,.44)||rect(16.5,8.4,.44,.39)||rect(19.22,11.4,.51,.36)))return true;
    if(hall)return [10.1,19.9].some(u=>rect(u,6.99,.68,.68));
    return rect(18.14,13.52,1.38,.54)||rect(18.14,14.52,.34,.34)||rect(11.4,16.42,1.11,.48)
  }
  function restore(){
    cached=null;closeLook();arc.restore();
    const s=G.state;s.tales??={};s.roomPaths??={};
    s.cacheRolls??={};
    for(const box of caches)if(!s.cacheRolls[box.id]){
      const roll=Math.random(),pool=roll<.47?['bread','berry','mushroom','wood']:roll<.76?['ore','scrap','hide','herbStew']:roll<.91?['ironSword','yewBow','ranger','staff4','mail4']:roll<.984?['bow8','mail8','staff8']:['bow12','staff12','robe12','dragonSword'];
      s.cacheRolls[box.id]=pool[Math.floor(Math.random()*pool.length)]
    }
    if(!s.passRevision){
      if(s.tales.rose===4)s.tales.rose=5;
      s.passRevision=1
    }
    if(room()?.mode==='lava')trialStep();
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
      if(m.mode&&m.mode!=='lava'&&!s.chests[s.scene])for(const [i,[u,v]] of m.pads.entries()){
        if(m.mode==='chime'&&s.chimes===3||m.mode==='flame'&&(s.braziers&(1<<i)))continue;
        if(hypot(x-u*T,y-v*T)<46)return {kind:'rite',i,label:m.mode==='chime'?'Zaigraj na kristal':'Prižgi ognjišče'}
      }
      if(hypot(x-m.start.x,y-m.start.y)<31)return {kind:'exit',label:known(s.scene)?.parent?'Nazaj v hišo':'Vrni se na plano'};
      if(hypot(x-m.goal.x,y-m.goal.y)<31)return {kind:'chest',label:s.scene==='matjazCave'?'Prisluhni Kralju Matjažu':s.chests[s.scene]?'Prazna skrinja':'Odpri skrinjo'};
      return null
    }
    if(s.scene!=='world'&&base?.kind==='chest'&&known(s.scene)?.home)base={kind:'hearth',label:'Pogrej se ob ognju'};
    if(s.scene!=='world'&&s.scene!==path.room.id){
      const bed=plan().bed;
      if(bed&&hypot(Math.max(0,abs(s.x/T-bed.x/T)-.76),Math.max(0,abs(s.y/T-bed.y/T)-1.25))<1.12)
        return {kind:'bed',o:bed,label:bed.name}
    }
    const pool=s.scene==='world'?places:s.scene==='kresnikInn'||known(s.scene)?.inn?inn:known(s.scene)?.cellar?[stairs]:[];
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
    if(ritual(t))return true;
    if(t.kind==='bed'){path.sleep();return true}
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
    if(o.shape==='cache'){
      if(s.discoveries[o.id])return true;
      const k=s.cacheRolls[o.id],d=G.items[k];
      if(!path.space(k))return true;
      path.grant(k);s.discoveries[o.id]=true;
      clearControls();GameAudio.play('quest');updateUI();save();
      ops.showCeremony('GOZDNI ZAKLAD',d.name,d.desc||'Spravljeno v nahrbtnik.','Vzemi zaklad');return true
    }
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
    else if(inn.includes(o)){clearControls();Dolina.inn.open(o.id,s,()=>{updateUI();save()},building?.inn?building.name:'Srebrni petelin')}
    else{
      const tale=steps.find(a=>a.path.some(([id])=>id===o.id));
      if(tale&&now(tale)&&s.track!==tale.id&&!arc.done())offer(tale);
      else if(tale&&now(tale)){s.track=tale.id;updateUI();save();notify(now(tale)[1])}
      else if(o.shape==='aerie')panorama({...o,focus:[281,82]});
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
      if((o.type==='tree'||o.type==='rock')&&Dolina.places.clearing(u,v))continue;
      if(o.type==='rock'&&!o.id.startsWith('ore')){
        // Keep mineable seams along broken slopes, away from village squares and busy roads.
        const mountain=zone.snow(u,v)>.18,vein=Math.sin(u*.32+v*.23)+Math.cos(v*.24-u*.13);
        if(vein<(mountain?-.3:.93)||Dolina.paths.distance(u,v)<1.45||
           G.npcs.some(n=>Math.abs(n.x-o.x)<147&&Math.abs(n.y-o.y)<147))continue
      }
      if(Dolina.places.solid(u,v,1.15)||Dolina.province.clear(u,v)||path.lots.some(o=>abs(o.x/T-u)<3.3&&abs(o.y/T-1-v)<3.37))continue;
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
      if(fixed.some(p=>abs(p.x-o.x)<119&&abs(p.y-o.y)<119&&hypot(p.x-o.x,p.y-o.y)<(p.shape&&o.type==='tree'?119:p.shape&&o.type==='rock'?83:52)))continue;
      if(o.type==='rock'||o.type==='tree'){
        if(zone.snow(u,v)>.19&&Dolina.paths.distance(u,v)<.49)continue;
        if(Dolina.paths.distance(o.x/T,o.y/T)<.68&&!o.id.startsWith('ore'))continue;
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
  const api={arc,status,plan,trialStep,stairs,places,ledges,steps,known,inn,mazes,room,furniture,hint,focus,restore,current,closest,use,journal,thin,closeLook,look:null};
  return api
};
