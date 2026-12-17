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
  for(const [id,x,z,name] of Dolina.passages.caves)portals.push({...point(id,name,x,z,'cave'),secret:id==='bellCrypt'});
  const caches=east.caches(G);
  const places=[...path.places,...caches,
    ...Dolina.places.props(point),point('eastNest',Dolina.i18n.en?'Eagle Crag':'Orlov rob',426,51,'aerie'),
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
  const cottage={...point('trenta80a','Trenta 80A',357,16.5,'house'),home:true,extension:true};
  portals.push(cottage);
  const index=new Map([...G.exploreSites,...G.npcs,...portals,...places].map(o=>[o.id,o]));
  // The loft is reachable only from the ground floor, never a second outdoor door.
  index.set('trentaLoft',{...cottage,id:'trentaLoft',name:Dolina.i18n.en?'Trenta 80A · Loft':'Trenta 80A · Podstrešje'});
  index.set(path.room.id,path.room);
  const steps=[
    {id:'spring',name:'Zeleni Jurij',reward:24,skill:'forage',
     path:[['jurij','Poišči Zelenega Jurija v Jelševi vasi','Pomagaj mi priklicati pomlad. Vzemi zeleno vejico in jo priveži na mlaj ob vaškem ognju.'],
       ['birch','Priveži vejico na mlaj pri ognju','Pod mlajem se odprejo prvi cvetovi. Z Jelove pečine severno od vasi se oglasi rog. Pojdi tja in prisluhni.'],
       ['jelova','Prisluhni rogu na Jelovi pečini','Čez dolino se zasliši pastirski rog. Črede se vračajo na pašo. Sporoči Juriju, da je pomlad tu.'],
       ['jurij','Vrni se k Juriju v Jelševo vas','Že slišim zvonce! Hvala, da si mi pomagal prebuditi dolino.']]},
    {id:'king',name:'Kralj Matjaž in zadnji verz',reward:48,skill:'spirit',
     path:[['pevka','Poišči pevko v Kresnikovem','Manjka mi zadnji verz pesmi o kralju Matjažu. Pojdi v njegovo jamo. Na koncu rovov prisluhni spečemu kralju in mi prinesi njegove besede.'],
       ['matjazCave','V Matjaževi jami prisluhni kralju','Kraljeva brada se ovija okoli mize. V spanju zapoje zadnji verz. »Takrat bo pravica spet doma.« Vrni se k pevki v Kresnikovo.'],
       ['pevka','Povej zadnji verz pevki v Kresnikovem','To je ta verz! Ko se bo kraljeva brada devetkrat ovila okoli mize, se bo Matjaž vrnil. Zdaj lahko spet zapojem vso pesem.']]},
    {id:'rose',name:'Po Zlatorogovih sledeh',reward:36,skill:'forage',
     path:[['goat','Poišči Zlatoroga na prelazu','V zlatih rogovih se prikaže lovec iz Trente. S puško meri v Zlatoroga. Poglej rdečo rožo zahodno od prelaza.'],
       ['flowerWest','Oglej si rožo zahodno od prelaza','Lovec je ranil Zlatoroga, da bi prišel do zaklada. Iz njegove krvi je zrasla triglavska roža. Poišči drugi cvet na vzhodu.'],
       ['flowerEast','Poišči drugi cvet na vzhodu','Zlatorog poje cvet in rana se zaceli. Odsev zlatih rogov zaslepi lovca, ki pade v prepad. Na grebenu poišči sledi belih žen.'],
       ['pass','Preglej sledi belih žen na grebenu','Zlatorog je v jezi razril njihov vrt. Bele žene so odšle. Na skalah so ostale le sledi. Vrni se k Zlatorogu.'],
       ['goat','Vrni se k Zlatorogu na prelaz','Privid izgine. Pustiš zaklad pri miru. Zlatorog ti pokaže pot belih žen, po kateri lahko prideš do Velesove jame.']]},
    {id:'thread',name:'Mokošina nit',reward:32,skill:'spirit',
     path:[['tkalka','Poišči tkalko v Kresnikovem','Ponoči mi je nekdo spredel predivo in odnesel vreteno. Ob južnem mostu sem videla nit. Poišči tam moje vreteno, preden ga voda odnese.'],
       ['spindle','Poberi vreteno pri južnem mostu','Sled niti vodi do Jaromirovega mlina. Odnesi vreteno do statev ob mlinu in stkaj pas.'],
       ['loom','Stkaj pas na statvah pri mlinu','V pasu se izriše vzorec reke in njenih pritokov. Pokaži ga tkalki v Kresnikovem.'],
       ['tkalka','Odnesi pas tkalki v Kresnikovo','To nit je spredla boginja Mokoš! Iz pasu bom naredila trakove za otroške zibelke.']]},
    {id:'storm',name:'Perun nad Velesovim kamnom',reward:42,skill:'spirit',
     path:[['oak','Preglej hrast severno od Kresnikovega','Perunova strela razkolje hrast. Iz debla pade zelena kačja luska. Poišči Velesov kamen ob reki proti vzhodu.'],
       ['serpent','Dotakni se Velesovega kamna pri reki','Izpod kamna se oglasi Veles. »Perun je zadržal dež. Odnesi to kapljo na Vranji vrh in jo spusti na skalo.«'],
       ['vrana','Položi kapljo na skalo na Vranjem vrhu','Kaplja se razlije po skali. Začne deževati. Na razklanem hrastu požene nov list.']]},
    {id:'eagle',name:'Orlovo gnezdo',reward:58,skill:'spirit',
     path:[['planina','Poišči planšarico Zalo v Matjaževem','Plaz je zasul znamenje pri Matjaževi jami in moje ovce ne najdejo poti domov. Potrebujem srebrno pero. Poišči ga v gnezdu na Orlovem vrhu nad Podorlico.'],
       ['aerie','Vzemi pero iz gnezda na Orlovem vrhu','Iz gnezda vzameš srebrno pero. Vrni se proti Matjaževemu. S peresom očisti kraljevo znamenje ob vhodu v jamo.'],
       ['seal','Očisti znamenje pred Matjaževo jamo','S peresom ometeš sneg. Znamenje zasveti. Iz doline se zaslišijo ovčji zvonci. Vrni se k Zali.'],
       ['planina','Vrni se k Zali v Matjaževo','Vse ovce so se vrnile, še tista z zlomljenim rogom! Tule imaš nekaj enolončnice za dolgo pot.']]}
  ];
  steps.push(...Dolina.province.tales,path.dogStory,...Dolina.places.routes());
  // New scenes are adaptations. Field notes distinguish the sources from the game.
  const echoes=Dolina.places.echoes();
  steps.push(Dolina.passages.story,...echoes);
  const arc=Dolina.embers(G,ops),chapters=arc.chapters;
  const en=Dolina.i18n.en,L=(sl,eng)=>en?eng:sl,key=Dolina.journey.name;
  const progress=q=>G.state.tales?.[q.id]||0;
  const now=q=>q.path[progress(q)];
  const current=id=>steps.find(q=>q.id===G.state.track&&now(q)?.[0]===id)||steps.find(q=>now(q)?.[0]===id);
  const known=id=>index.get(id);
  const starts=new Map(steps.map(q=>[q.path[0][0],q]));
  const search={id:'main',name:arc.chapters[0][0]};
  function starter(id){
    const s=G.state;
    if(s.scene!=='world')return;
    if(id==='mira'&&s.quest===0&&s.embers?.heard)return search;
    const q=starts.get(id);
    if(!q||progress(q)!==0)return;
    const o=known(id);
    if(o&&path.eligible(o)&&Dolina.places.visible(o,s))return q
  }
  // Tell players why a detour matters before asking them to leave their current trail.
  const leads={
    spring:L('Pastirji čakajo na znamenje, da lahko črede spet ženejo na pašo. Pomagaj Juriju priklicati pomlad.','The shepherds are waiting for a sign to bring out their flocks. Help Green George call back spring.'),
    king:L('Vsi poznajo pesem o kralju Matjažu, zadnji verz pa zna le speči kralj. Pojdi ga poslušat v jamo.','Everyone knows the song of King Matjaž. Only the sleeping king remembers the last verse. Listen for it in his cave.'),
    rose:L('Lovec je ranil Zlatoroga. Odkrij, kako mu je pomagala triglavska roža, in spoznaj bližnjico do Velesove jame.','A hunter wounded Zlatorog. Find out how a flower saved him and learn a shortcut to Veles’s cave.'),
    thread:L('Tkalki je izginilo vreteno. Za njim se proti reki vleče ena sama nit. Sledi ji, preden jo odnese voda.','The weaver’s spindle is missing. A single thread leads to the river. Follow it before it washes away.'),
    storm:L('Nad dolino grmi, a dežja ni. Pri razklanem hrastu poišči sled, ki jo je pustila Perunova strela.','Thunder rolls over the valley, but no rain falls. Look for a trace of Perun’s lightning in the split oak.'),
    eagle:L('Plaz je zasul znamenje, po katerem se ravna Zalina čreda. Poišči srebrno pero, da bodo ovce našle pot domov.','Snow buried the sign that guides Zala’s flock. Find a silver feather to lead the sheep home.'),
    glade:L('V vrtu žalik žene se suši še zadnji cvet. Če ga rešiš, te nauči zdravilnega uroka Vilinska rosa.','The fairy’s last flower is wilting. Save it and she’ll teach you Fairy Dew, a healing spell.'),
    island:L('Na gradu hranijo pismo o zvonu, ki je potonil v jezeru. Pozvoni na otoku in prisluhni, ali se oglasi.','A letter at the castle tells of a sunken bell. Ring the bell on the island and listen for an answer.'),
    winterRoad:L('Kurentovi zvonci so utihnili. Pomagaj mu odgnati zimo, preden se odpravi od hiše do hiše.','The Kurent’s bells have fallen silent. Help him drive winter away before his village rounds.'),
    solstice:L('Sosednje vasi čakajo na prvi ogenj. Na Kresni poljani znova prižgi kres, da bodo vedele, kdaj prižgati svoje.','The villages are waiting for the first flame. Relight the meadow bonfire to signal the others.'),
    truce:L('Goblini se prepirajo, kdo je ukradel moko. Primerjaj sledi v obeh taborih, preden se spet spopadejo.','The goblins blame each other for the missing flour. Compare tracks in both camps before fighting breaks out.'),
    lumi:L('Živanin hrt Lumi je med nevihto pobegnil. Če ga najdeš in rešiš, te bo spremljal in ti pomagal v boju.','Živana’s greyhound Lumi ran off in the storm. Rescue him and he’ll travel and fight by your side.'),
    smokeRoad:L('Iz kope uhaja dim. Pomagaj Lovru rešiti oglje in v kovačnici boš lahko popravil tri goblinske zaponke.','Smoke is pouring out of the mound. Save Lovro’s charcoal and use the forge to repair three goblin buckles.'),
    appleRoad:L('Jablane v Brinovem Dolu cvetijo, a čebel ni. Pomagaj Neži preseliti panj v sadovnjak.','The apple trees in Brinov Dol are in bloom, but the bees are missing. Help Neža move a hive to the orchard.'),
    flock:L('Ani manjka ovca z rdečim trakom. Poišči jo na drugi strani Orlovega vrha in jo pospremi v Trento.','Ana is missing a ewe with a red ribbon. Find her beyond Eagle Peak and lead her to Trenta.'),
    watchfires:L('Sneg je prekril pot čez gore. Prižgi štiri ognje za izgubljene popotnike. V zahvalo dobiš pet kosov rude.','Snow buried the trail. Light four beacons to guide lost travellers home and earn five pieces of ore.'),
    skyward:L('Mladi orel je ujet v železno past. V treh gorskih jamah poišči vse, kar potrebuješ za izdelavo klešč.','An eaglet is caught in an iron trap. Search three mountain caves for what you need to forge a pair of tongs.'),
    krpan:L('Krpanu se je strgala vreča soli. Zašij jo, še preden jo opazi mitničar. V zahvalo dobiš tri goblinske zaponke.','Krpan tore his sack of salt. Mend it before the customs officer spots it and earn three goblin buckles.'),
    klepec:L('Pomagaj Petru narediti senco nad spečim dekletom. V zahvalo ti bo pokazal, kako sekati z dvojno močjo.','Help Peter shade a sleeping girl. He’ll teach you how to double the strength of each axe swing.'),
    ajdovska:L('Iz stene Prisanka gleda obraz deklice. Prisluhni ji in izvedel boš za bližnjico do Velesove jame.','A girl’s face looks out from the cliffs of Prisank. Listen to her to learn a shortcut to Veles’s cave.'),
    veronika:L('V vasi še vedno obtožujejo Veroniko čarovništva. Preberi sodbo in poskrbi, da se ohrani resnica.','People still accuse Veronika of witchcraft. Read the verdict and make sure the truth survives.'),
    savica:L('Ob slapu odkrij, kaj je Bogomila obljubila za Črtomirjevo življenje. Tudi s Povodnim možem se boš lahko pogodil.','Learn what Bogomila promised to save Črtomir’s life at the falls. Her story can help you bargain with the River Man.'),
    iztok:L('Iztok išče šibko točko v obrambi stražarjev. Pomagaj mu jo najti in tvoj protinapad bo dvakrat močnejši.','Iztok is looking for a gap in the guards’ defence. Find it and double the strength of your counterattacks.')
  };
  const lead=q=>leads[q.id]||q.effect||taleTarget(q).label;
  const selected=()=>steps.find(q=>q.id===G.state.track&&now(q));
  // Keep the objective on the transport until the player reaches the right shore.
  // Flying to the island also works and skips both boat prompts.
  function taleTarget(q){
    const s=G.state;
    let [id,label]=now(q);
    if(q.id==='island'&&s.scene==='world'&&!s.ride){
      const onIsland=east.island(s.x/T,s.y/T)<1.17;
      if(id==='wish'&&!onIsland){id='ferry';label=L('Na južnem bregu se vkrcaj na pletno','Board the boat on the south shore')}
      else if(id==='castle'&&onIsland){id='port';label=L('S pletno se vrni na obalo','Take the boat back to shore')}
    }
    const v=known(id);return {x:v.x,y:v.y,id,label:Dolina.i18n.t(label)}
  }
  function focus(main){
    const s=G.state,q=selected(),o=known(s.track);
    if(q)return taleTarget(q);
    if(o)return {x:o.x,y:o.y,id:o.id,label:o.name};
    if(arc.done()){
      const next=steps.find(now);
      if(!next)return {x:G.camp.x,y:G.camp.y,label:'Vse zgodbe so končane'};
      return taleTarget(next)
    }
    const ids={0:'mira',1:'grub',2:'nib',4:'mira',7:'mira',9:'lada',11:'velesCave',12:'lada',13:'bor',15:'bor',16:'radovan',19:'radovan',20:'miller',24:'miller'};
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
    const fresh=!progress(q);
    const reason=fresh?lead(q):taleTarget(q).label;
    const reward=q.reward+L(' bakr.  ·  +35 XP',' coins  ·  +35 XP');
    ops.choose(q.name,reason,[
      [fresh?L('Začni nalogo','Start quest'):L('Nadaljuj nalogo','Continue quest'),play||!fresh?reward:taleTarget(q).label,()=>{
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
        $('rewardText').textContent='+'+q.reward+L(' bakr. · +35 izkušenj',' coins · +35 XP')+(q.id==='lumi'?L(' · Lumi te spremlja in ti pomaga v boju',' · Lumi travels and fights by your side'):q.id==='glade'?L(' · Vilinska rosa [',' · Fairy Dew [')+key('4')+']':q.id==='king'?L(' · 2 hlebca',' · 2 loaves'):q.id==='eagle'?L(' · 2 enolončnici',' · 2 stews'):'');
        if(q.bonus)$('rewardText').textContent+=' · '+q.count+' × '+G.items[q.bonus].name;
        if(q.choice){
          const bonus=s.decisions?.[q.id]===0?L('Zaščita za tri udarce','Ward for three hits'):s.decisions?.[q.id]===1?L('2 hlebca','2 loaves'):'';
          if(bonus)$('rewardText').textContent+=' · '+bonus;
          $('rewardText').textContent+='\n'+q.effect
        }
        if(!arc.done())$('rewardText').textContent+='\n'+L('Iskanje Mine  ·  ','Find Mina  ·  ')+focus(ops.main()).label;
        $('questReward').classList.remove('hidden')
      }else notify(taleTarget(q).label);
      updateUI();save()
    })
  }
  function hint(q){
    const s=G.state;
    if(s.scene==='world')return q.label;
    if(s.scene==='trenta80a')return L('Ob peči je lestev do spalnic.','Take the ladder by the stove to the bedrooms.');
    if(s.scene==='trentaLoft')return L('Prespi v postelji ali se vrni v pritličje.','Rest in a bed or go back downstairs.');
    if(s.scene===path.room.id)return L('Izberi skrinjo, posteljo ali ogenj','Choose the chest, bed or fire');
    if(s.scene==='kresnikInn'||known(s.scene)?.inn)return L('Hrana pri pultu, remi pri mizi','Food at the counter, rummy at the table');
    if(room()){
      if(s.scene==='bellCrypt')return s.chests.bellCrypt?L('Pri skrinji je izhod na grad','Reach the castle through the door at the chest'):L('Sledi predoru do zvona pod jezerom','Follow the tunnel to the sunken bell');
      if(s.chests[s.scene]&&s.scene.startsWith('ice')&&current(s.scene))return L('Na koncu jame še enkrat preglej skrinjo','Check the chest again at the end of the cave');
      if(room().mode)return trialHint(room());
      if(s.chests[s.scene]&&!current(s.scene))return L('Vrni se do vhoda in zapusti jamo','Go back to the entrance and leave');
      if(s.scene==='matjazCave')return L('Poišči spečega kralja na koncu rovov','Find the sleeping king at the far end');
      if(s.scene==='velesCave')return L('V skrinji na koncu rovov poišči zvonček','Find the bell in the chest at the end');
      return L('Poišči skrinjo na koncu rovov','Find the chest at the end')
    }
    if(known(s.scene)?.cellar)return L('Po stopnicah se spusti v klet','Go downstairs to the cellar');
    return L('Vrni se na prosto','Return outside')
  }
  let barSignature='',hintSignature='';
  function status(goal){
    const a=G.state,q=selected()||(!a.track&&arc.done()?steps.find(now):null),main=!a.track&&!arc.done();
    const [n,total]=q?[progress(q),q.path.length]:arc.step();
    const j=arc.chapter(),map=G.state.scene==='world';
    const name=q?.name||known(a.track)?.name||(!main?L('Pripovedke doline','Valley tales'):chapters[j][0]);
    const tag=main?(j+1)+' / 6':q?(n+1)+' / '+total:known(a.track)?'◇':'✓';
    const tip=map?(q&&!progress(q)?lead(q):main&&a.quest!==25?arc.clue():''):'';
    const id=[name,n,total,tag,tip].join('|');
    if(barSignature!==id){
      $('actClue').textContent=tip;
      barSignature=id;$('storyName').textContent=name;$('actNumber').textContent=tag;
      const line=$('actLine');line.setAttribute('aria-valuenow',n);line.setAttribute('aria-valuemax',total);
      line.innerHTML=Array.from({length:total},(_,i)=>'<i class="'+(i<n?'past':i===n?'here':'')+'"></i>').join('');
      line.hidden=!main&&!q;
      $('objectivePin').classList.toggle('secondary',!main)
    }
    const npc=known(goal.id);
    const desc=!map?(room()?key('m')+L('  Prehojena pot','  Explored path'):key('e')+L('  Uporabi','  Interact')):
      a.ride?key('q')+L('  Pristani pri cilju','  Land at destination'):
      main?arc.guidance():
      !q&&!a.track?key('j')+L('  Dnevnik','  Journal'):
      key('e')+(goal.id==='ferry'||goal.id==='port'?L('  Vkrcaj se','  Board'):
        npc&&G.npcs.includes(npc)?L('  Pogovor','  Talk'):
        npc&&portals.includes(npc)?L('  Vstopi','  Enter'):L('  Uporabi','  Interact'));
    const distance=Math.round(hypot(goal.x-a.x,goal.y-a.y)/T);
    const bearing=(Math.round(Math.atan2(goal.y-a.y,goal.x-a.x)*4/Math.PI)+8)%8;
    const d=map?(distance>2?(en?['E','SE','S','SW','W','NW','N','NE']:['V','JV','J','JZ','Z','SZ','S','SV'])[bearing]+' · ':'')+distance+' m':'';
    const text=desc+'|'+d+'|'+key('j');
    if(text!==hintSignature){
      hintSignature=text;$('actHint').textContent=desc;$('journalKey').textContent=key('j');
      $('actDistance').textContent=d
    }
  }
  let lastIndex='',lastHistory='';
  function journal(){
    const s=G.state,active=selected()||(!s.track&&arc.done()?steps.find(now):null);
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
      b.signal&&L('Z Mino se sporazumevata s trkanjem. Dvakrat na kratko, enkrat na dolgo.','Mina’s signal is two short taps and one long tap.'),
      b.debt&&L('Mina je Povodnemu možu obljubila, da bo stražila zapornico.','Mina promised the River Man she’d guard the sluice.'),
      b.bridge&&L('Voznik je videl, kako se je zvonček razbil.','The driver saw the bell break.'),
      b.witness&&L('Rešil si Gromoborovega sina.','You saved Gromobor’s son.'),
      s.truce==='peace'&&L('Boglug ti zaupa.','Boglug trusts you.'),
      s.truce==='fight'&&s.quest>=7&&L('Boglug je padel.','Boglug has fallen.'),
      b.clasps&&L('Kovaču si prepustil zaponke s prapora.','The smith used the banner clasps.'),
      b.oath&&L('Povodnemu možu si obljubil, da boš našel novega varuha zapornice.','You promised the River Man you’d find a new keeper for the sluice.')
    ].filter(Boolean);
    const history='<h3>'+arc.title+'</h3><p>'+entry+'</p>'+record.map(t=>'<p>◆ '+t+'</p>').join('');
    const page=(s.track&&!finished?'<button class="resume-main" data-track="main">◆ '+L('Nadaljuj iskanje Mine','Resume the search for Mina')+'<small>'+arc.main(ops.main()).label+'</small></button>':'')+shortcuts+'<h3 id="chapter0">'+L('Glavna zgodba','Main story')+' · '+(finished?6:stage+1)+'/6</h3>'+
      chapters.map(([name,start,end],i)=>row('main',(i+1)+'. '+name,finished||s.quest>=end?L('Opravljeno','Completed'):s.quest<start?L('Zaklenjeno','Locked'):arc.main(ops.main()).label,finished||s.quest>=end,!s.track&&!finished&&s.quest>=start&&s.quest<end,s.quest<start)).join('')+
      '<h3 id="chapter1">Pripovedke doline</h3>'+steps.map(q=>(q===echoes[0]?'<h3 id="chapter2">'+(Dolina.i18n.en?'Six tales':'Šest zgodb')+'</h3>':'')+row(q.id,q.region?(echoes.indexOf(q)+1)+' · '+q.name:q.name,now(q)?(q.region?q.region+' · ':'')+taleTarget(q).label+' · '+(progress(q)+1)+'/'+q.path.length:L('Opravljeno','Completed'),!now(q),active===q)).join('')+
      path.plotJournal(row)+'<h3 id="chapter3">Pokrajine</h3>'+row('colnarka','Tihi marost','Čolnarka Breda pozna dve najdišči',false,s.track==='colnarka')+
      row('ferry','Pletna na Blejski otok','Na južni obali jezera',false,s.track==='ferry')+
      row('matjazCave','Jama kralja Matjaža','Pod severnim grebenom',false,s.track==='matjazCave')+
      '<h3>Čez gorovje</h3>'+['aerie','crown','castle','vilenica','trollMine','ajdTomb'].map(id=>row(id,known(id).name,({aerie:'Orlov vrh · pot iz Podorlice',crown:'Zvezdograd · tržnica',castle:'Blejski grad · pristop s severa',vilenica:'Pesem kristalov',trollMine:'Skoki nad lavo',ajdTomb:'Tri ugasla ognjišča'})[id],false,s.track===id)).join('')+
      '<h3>Zvezdograd · trgovci</h3>'+G.npcs.filter(n=>n.market).map(n=>row(n.id,n.name,east.name(n.x/32,n.y/32),false,s.track===n.id)).join('')+
      '<h3>Krčme in mlini</h3>'+east.pins.filter(o=>o.id!=='crown').map(o=>row(o.id,o.name,o.kind==='mill'?'Mlin ob reki':'Hrana, pijača in remi',false,s.track===o.id)).join('')+
      '<h3>Trgovina, počitek in razgledi</h3>'+[known('ajda'),known('kresnikInn'),...ledges].map(o=>row(o.id,o.name,o.merchant?'Modra stojnica na trgu':o.shape==='ledge'?'Razgledna točka':'Hrana, pijača in remi',false,s.track===o.id)).join('');
    // The enemy hit loop refreshes the HUD too. Preserve scroll and keyboard
    // focus when no chapter, quest step, direction or tracked item has changed.
    if(lastHistory!==history){lastHistory=history;$('kresnikStory').innerHTML=history}
    if(lastIndex!==page){lastIndex=page;$('questIndex').innerHTML=page}
    const main=!s.track&&!finished;
    $('quest').querySelector('.quest-head span').textContent=main?L('GLAVNA ZGODBA','MAIN STORY')+'  ·  '+(stage+1)+' / 6':active?L('PRIPOVEDKA','TALE'):finished?L('EPILOG','EPILOGUE'):L('KRAJ','PLACE');
    $('questTitle').textContent=active?.name||known(s.track)?.name||(main?chapters[stage][0]:arc.title);
    const previous=active&&progress(active)?active.path[progress(active)-1][2]:'';
    const choice=active?.choice&&progress(active)===2?active.choice[1+(s.decisions?.[active.id]??0)]?.[2]:'';
    $('questText').textContent=active?(choice||previous||lead(active)):known(s.track)?L('Sledi oznaki na zemljevidu.','Follow the marker on the map.'):entry;
    $('objectives').textContent=currentGoal.label+(active?' · '+(progress(active)+1)+'/'+active.path.length:main?'  ·  '+arc.guidance():'');
    if(main&&[3,14,21].includes(s.quest)){
      const pairs=({3:[['berry',5],['ore',3]],14:[['ore',5],['scrap',3]],21:[['wood',3],['mushroom',4]]})[s.quest];
      if(s.quest===14&&s.inventory.scrap<3){
        const peaceful=(s.tales.krpan||0)<3?L('Za zaponke brez boja izberi nalogo »Martin Krpan«.','For buckles without combat, track “Martin Krpan”.'):(s.tales.smokeRoad||0)<3?L('Za zaponke brez boja izberi »Ogenj pod rušo«.','For buckles without combat, track “Fire under the turf”.'):'';
        if(peaceful)$('objectives').append(document.createElement('br'),peaceful)
      }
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
  ['velesCave','kresnikSewer','matjazCave','ajdTomb','trollMine','vilenica',...cellars,...Dolina.passages.caves.map(c=>c[0])].forEach((id,j)=>{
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
  // A short, winding cloister with open side chambers under the lake.
  const church=mazes.bellCrypt;
  for(let y=0;y<7;y++)for(let x=0;x<11;x++){
    const wallX=(column,row)=>column===3&&row!==5||column===7&&row!==2;
    const wallZ=(column,row)=>row===2&&column<3&&column!==1||row===4&&column>=7&&column!==9;
    church.cells[y][x].w=[y===0||wallZ(x,y),x===10||wallX(x+1,y),y===6||wallZ(x,y+1),x===0||wallX(x,y)]
  }
  church.goal=mazeCenter(10,0);church.length=16;
  // Place the physical reward against a closed wall, leaving the centreline traversable.
  for(const m of Object.values(mazes)){
    const {x,y}=m.goal,w=m.cells[Math.floor((y-MAZE.y)/MAZE.ch)][Math.floor((x-MAZE.x)/MAZE.cw)].w;
    m.heading=m.cells[6][0].w[0]?0:-Math.PI/2;
    const k=w.findIndex(Boolean),dx=[0,1,0,-1][k],dz=[-1,0,1,0][k];
    m.prop={x:x/T+.675*dx,z:y/T+.675*dz,yaw:Math.atan2(-dx,-dz),side:!!dx}
  }
  const trials={
    iceForge:{mode:'lava',pads:Array.from({length:7},(_,i)=>[3.75+i*3.2725,9.78125+(i>0&&i<6?.57*Math.sin(i*1.35):0)])},
    iceBell:{mode:'chime',pads:[[15,12],[8,6],[20,6]],order:[2,1,0]},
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
    const s=G.state,i=(s.scene==='iceBell'?s.iceTune:s.chimes)||0;
    if(s.scene==='iceBell'&&!s.chests.iceBell&&i<3)return L('Zaigraj na ','Play the ')+(en?['green','blue','gold']:['zeleni','modri','zlati'])[i]+L(' kristal',' crystal')+' · '+(i+1)+'/3';
    if(s.chests[s.scene])return L('Vrni se do osvetljenega izhoda','Return to the lit exit');
    if(m.mode==='lava')return L('Skoči na naslednji kamen','Jump to the next rock')+' · '+key(' ');
    if(m.mode==='chime')return i>=3?L('Odpri skrinjo','Open the chest'):(en?['Play the blue crystal','Play the gold crystal','Play the green crystal']:['Zaigraj na modri kristal','Zaigraj na zlati kristal','Zaigraj na zeleni kristal'])[i]+' · '+(i+1)+'/3';
    return s.braziers===7?L('Odpri skrinjo','Open the chest'):L('Prižgi tri ognjišča · ','Light three braziers · ')+[1,2,4].filter(k=>s.braziers&k).length+'/3'
  }
  function ritual(t){
    const m=room(),s=G.state;
    if(!m?.mode)return false;
    if(t.kind==='rite'){
      if(m.mode==='flame')s.braziers=(s.braziers||0)|(1<<t.i);
      else{
        const field=s.scene==='iceBell'?'iceTune':'chimes',i=s[field]||0;
        s[field]=m.order[i]===t.i?i+1:0;
        if(!s[field])notify(trialHint(m))
      }
      GameAudio.play('quest');updateUI();save();return true
    }
    if(t.kind==='chest'&&!s.chests[s.scene]){
      if(m.mode==='flame'&&s.braziers!==7||m.mode==='chime'&&(s.scene==='iceBell'?s.iceTune:s.chimes)!==3||m.mode==='lava'&&G.player.air){
        notify(trialHint(m));return true
      }
      if(s.scene==='iceBell'||s.scene==='iceForge')return mountainChest(s);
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
    if(id==='trenta80a')return rect(11.29,9.68,.76,1.25)||rect(13,9.51,.11,1.98)||rect(14.4,9.81,.67,1.38)||rect(16.85,8.55,1.71,.7)||rect(19.22,8.51,.83,.72)||rect(18.45,14.96,1.52,1.78)||rect(11.3,16.54,1.17,.54);
    if(id==='trentaLoft')return rect(11.29,9.68,1.18,1.39)||rect(14,9.41,.1,1.9)||rect(14,15.46,.1,1.95)||rect(18.25,9.68,1.41,1.39)||rect(18.76,14.98,.83,1.4)||rect(11.61,16.3,1.33,.56);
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
        if(m.mode==='chime'&&(s.scene==='iceBell'?s.iceTune:s.chimes)===3||m.mode==='flame'&&(s.braziers&(1<<i)))continue;
        if(hypot(x-u*T,y-v*T)<46)return {kind:'rite',i,label:m.mode==='chime'?'Zaigraj na kristal':'Prižgi ognjišče'}
      }
      if(hypot(x-m.start.x,y-m.start.y)<31)return {kind:'exit',label:known(s.scene)?.parent?'Nazaj v hišo':'Vrni se na plano'};
      if(hypot(x-m.goal.x,y-m.goal.y)<31&&s.chests[s.scene]){
        if(s.scene==='bellCrypt')return {kind:'secretExit',label:L('Skozi predor do Blejskega gradu','Pass through to Bled Castle')};
        if(current(s.scene)&&s.scene.startsWith('ice'))return {kind:'chest',label:L('Preglej skrinjo','Search the chest')}
      }
      if(hypot(x-m.goal.x,y-m.goal.y)<31)return {kind:'chest',label:s.scene==='matjazCave'?'Prisluhni Kralju Matjažu':s.chests[s.scene]?'Prazna skrinja':'Odpri skrinjo'};
      return null
    }
    if(s.scene==='trenta80a'&&hypot(s.x/T-14.4,s.y/T-11.6)<1.17)
      return {kind:'loft',label:L('Povzpni se do spalnic','Climb to the bedrooms')};
    if(s.scene==='trentaLoft'){
      if(hypot(s.x/T-15,s.y/T-17.03)<1.45)return {kind:'downstairs',label:L('V pritličje','Go downstairs')};
      if([[11.29,9.68],[18.25,9.68],[18.76,14.98]].some(([u,v])=>hypot(Math.max(0,abs(s.x/T-u)-(u===18.25?1.41:.93)),Math.max(0,abs(s.y/T-v)-1.4))<1.1))
        return {kind:'bed',o:plan().bed,label:plan().bed.name};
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
  function mountainChest(s){
    const q=current(s.scene);
    if(!s.chests[s.scene]){
      s.chests[s.scene]=true;
      const amount={iceBell:40,iceForge:55,iceEye:30,bellCrypt:80}[s.scene];
      s.inventory.coin+=amount;
      if(s.scene==='bellCrypt')s.prayer=Math.max(s.prayer||0,5);
      clearControls();GameAudio.play('quest');updateUI();save();
      notify('+'+amount+L(' bakrencev',' coins'));
      if(s.scene==='bellCrypt'){
        speak(L('Napis pod zvonom','Inscription beneath the bell'),[L('Za zvonom je rov do Blejskega gradu. Še enkrat pritisni tipko za uporabo, če želiš skozi. Našel si 80 bakrencev in zaščito za pet udarcev.','Beyond this bell lies a tunnel to Bled Castle. Interact again to pass through. You found 80 coins and a ward for five hits.')]);return true
      }
    }else if(!q)notify(L('Skrinja je prazna.','Chest already opened.'));
    if(q)advance(q);return true
  }
  function use(t){
    if(!t)return false;
    const s=G.state;
    const building=known(s.scene);
    if(t.kind==='loft'||t.kind==='downstairs'){
      const up=t.kind==='loft';
      clearControls();Object.assign(s,{scene:up?'trentaLoft':'trenta80a',x:(up?15:14.4)*T,y:(up?15:12.4)*T,dir:up?-Math.PI/2:Math.PI/2});
      G.player.air=G.player.jumpHeight=0;G.player.safeGround=G.player.drop=null;
      GameAudio.play('door');updateUI();save();notify(known(s.scene).name);return true
    }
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
    if(t.kind==='secretExit'){
      clearControls();Object.assign(s,{scene:'world',x:316*T,y:112.95*T,dir:Math.PI/2});
      G.player.air=G.player.jumpHeight=0;G.player.safeGround=null;
      GameAudio.play('door');updateUI();save();notify(L('Blejski grad','Bled Castle'));return true
    }
    if(t.kind==='chest'&&(s.scene==='bellCrypt'||s.scene==='iceEye'||(s.scene==='iceBell'||s.scene==='iceForge')&&s.chests[s.scene]))return mountainChest(s);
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
      G.player.attack=0;G.player.bolts=[];G.adventure.disarm();
      Dolina.crossing.begin(o.id,()=>{
        Object.assign(s,{x:x*T,y:z*T,dir});GameAudio.play('wade');
        updateUI();save();notify(o.id==='ferry'?L('Blejski otok · Poglej pod stopnice cerkve','Bled Island · Look under the church steps'):L('Južna obala','South shore'))
      });return true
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
      else if(o.shape==='aerie')panorama({...o,focus:o.id==='aerie'?[281,82]:[401,38]});
      else notify(o.shape==='goat'?'Zlatorog je spet na nogah.':o.shape==='seal'?'Pod kamnom še čutiš utrip gore.':'Tu je zdaj mir.')
    }
    return true
  }
  function thin(resources){
    // Leave room for the player's collision circle on both sides of narrow paths.
    const bins=new Map(),fixed=new Map();
    const cell=(x,y)=>Math.floor(x/192)+128*Math.floor(y/192);
    // Expand once per landmark. Harvest nodes then only check a single 6 m cell.
    for(const o of [...places,...portals,...G.exploreSites,...npcs,G.standard,G.perunShrine,G.riverAltar]){
      const x=o.homeX??o.x,y=o.homeY??o.y,actor=o.homeX!=null;
      const v={x,y,actor,shape:o.shape,r:o.id==='shadowMaze'?70:52};
      for(let j=Math.floor((y-147)/192);j<=Math.floor((y+147)/192);j++)
        for(let i=Math.floor((x-147)/192);i<=Math.floor((x+147)/192);i++){
          const k=i+j*128;
          if(!fixed.has(k))fixed.set(k,[]);
          fixed.get(k).push(v)
        }
    }
    const keep=[];
    // Keep the walkable strip open and occasional clearings around talking points.
    // Hand-placed quest supplies retain priority over nearby procedural spawns.
    const supplies=resources.filter(o=>/^(?:berry|moon|ore)\d+$/.test(o.id));
    for(const o of resources){
      const u=o.x/T,v=o.y/T,zone=Dolina.wilds,near=fixed.get(cell(o.x,o.y));
      if(abs(u-357)<5.43&&abs(v-14.5)<4.46)continue;
      if(o.id.includes('_')){
        if(supplies.some(p=>(p.x-o.x)**2+(p.y-o.y)**2<45**2))continue;
        if(o.type!=='rock'&&Dolina.paths.distance(u,v)<(o.type==='tree'?1.21:.91))continue;
        if(near?.some(p=>(p.x-o.x)**2+(p.y-o.y)**2<(o.type==='tree'?94:74)**2))continue
      }
      if((o.type==='tree'||o.type==='rock')&&Dolina.places.clearing(u,v))continue;
      if(o.type==='rock'&&!o.id.startsWith('ore')){
        // Keep mineable seams along broken slopes, away from village squares and busy roads.
        const mountain=zone.snow(u,v)>.18,vein=Math.sin(u*.32+v*.23)+Math.cos(v*.24-u*.13);
        if(vein<(mountain?-.3:.93)||Dolina.paths.distance(u,v)<1.45||
           near?.some(n=>n.actor&&abs(n.x-o.x)<147&&abs(n.y-o.y)<147))continue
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
      if(near?.some(p=>(p.x-o.x)**2+(p.y-o.y)**2<(p.shape&&o.type==='tree'?119:p.shape&&o.type==='rock'?83:p.r)**2))continue;
      if(o.type==='rock'||o.type==='tree'){
        if(!o.id.includes('_')&&Dolina.paths.distance(u,v)<.68&&!o.id.startsWith('ore'))continue;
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
  const api={arc,status,plan,trialStep,stairs,places,ledges,steps,known,inn,mazes,room,furniture,hint,focus,restore,current,starter,closest,use,journal,thin,closeLook,look:null};
  return api
};
