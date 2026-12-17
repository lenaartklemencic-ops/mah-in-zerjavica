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
    point('saltSack',"Tovor pod ponjavo",27,54.4,'salt'),
    point('wildPear',"Senca pod hruško",23,76,'pear'),
    point('alpineMask',"Obraz v skali",148,24,'mask'),
    point('waxSeal',"Počeni sodni pečat",31,98,'sealBook'),
    point('pledge',"Zaobljuba ob vodi",67,91,'veil'),
    point('beacon',"Stražni ogenj",27,46,'horn'),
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
  steps.push(...Dolina.province.tales,path.dogStory);
  // New scenes are adaptations. Field notes distinguish the sources from the game.
  const echoes=[
    {id:'krpan',name:'Martin Krpan',reward:32,skill:'woodcut',
      source:"Fran Levstik · Martin Krpan z Vrha",
      note:"Krpan tovori angleško sol. Na ozki poti pred cesarjevo kočijo dvigne kobilo s tovorom vred. Na Dunaju pozneje premaga Brdavsa.",
      path:[['tine',"Obišči peka v Kresnikovem","Po sol je šel že včeraj. Na zahodni poti so kolesnice in sled kobile, ki sredi ceste kar izgine. Poišči ponjavo."],
        ['saltSack',"Preveri sledi na zahodni poti","Na robu poti sta v snegu dve globoki stopinji. Krpan je nesel kobilo. Na ponjavi se še svetijo zrnca soli."],
        ['tine',"Povej peku, kaj je bilo pod ponjavo","Sol za kruh, lipa za kij. Še dobro, da ni bilo obrnjeno! Tole je zate, še toplo."]],
      quiz:["Sled podkov se nadaljuje za kočijo. Ob cesti pa le dva ogromna odtisa. Kaj se je zgodilo?","Kobila je preskočila kočijo","Krpan je dvignil kobilo",1,"Pri skoku bi bilo v snegu videti tudi podkve."]},
    {id:'klepec',name:'Peter Klepec',reward:36,skill:'defence',
      source:"Ljudska pripoved · dolina Čabranke",
      note:"V eni od različic šibki pastir zasenči spečo vilo. Za dobroto mu podari moč, s katero lahko izruva celo drevo.",
      path:[['meta',"Poišči pastirico južno od mesta","Pastirji so se norčevali iz Petra. Zdaj ga ni nikjer. Pod hruško leži dekle, sonce ji že žge obraz."],
        ['wildPear',"Pomagaj dekletu pod hruško","Pod vejevjem se dekle prebudi in pokaže na drobnega pastirja. Peter poskusi dvigniti vejo in izpuli vso hruško."],
        ['meta',"Vrni se na pašnik","Danes je Peter sam dvignil tram in popravil stajo. Nihče se mu ni smejal. Tudi on se ni nikomur."]],
      quiz:["Dekle spi na soncu. Kaj bi storil Peter?","Spleti senco iz vej","Prebudi jo z rogom",0,"Oči si z dlanjo zakriva tudi v spanju."]},
    {id:'ajdovska',name:"Ajdovska deklica",reward:54,skill:'spirit',
      source:"Pripoved z Vršiča · Prisank",
      note:"Ajdovska deklica je vodila popotnike in prerokovala. Ko je novorojencu napovedala, da bo ustrelil Zlatoroga, so jo sestre preklele. V steni Prisanka je ostal njen obraz.",
      path:[['karavanar',"Poišči karavanarja v snegu","Nekoč nas je čez sneg vodila velikanka. Na zahodu v skali še vidiš njen obraz. Slišal boš, kaj je napovedala ob zibki."],
        ['alpineMask',"Prisluhni kamnitemu obrazu","Otrok bo lovec. Krogla bo zadela Zlatoroga. Za to napoved so me sestre obsodile na kamen."],
        ['karavanar',"Ponesi prerokbo čez prelaz","V megli še vedno iščem njene oči. Ko jih vidim, vem, da smo na pravi poti."]],
      quiz:["V odmevu zazveni strel. Nad zibko zablisnejo zlati rogovi. Komu je namenjen?","Jelenu","Zlatorogu",1,"Na tej gori se beli gams pase med rožami."]},
    {id:'veronika',name:"Veronika Deseniška",reward:45,skill:'spirit',
      source:"Celjski grofje · zgodovinsko izročilo",
      note:"Friderik II. Celjski se je poročil z Veroniko proti volji očeta Hermana II. Veroniko so obtožili čarovništva. Sodišče jo je oprostilo, a so jo pozneje utopili na Ojstrici.",
      path:[['grobar',"Obišči grobarja pod Smlednikom","Med starimi prepisi sem našel sodbo. Pri ruševinah je odpadel pečat. Brez njega ljudje verjamejo le govoricam."],
        ['waxSeal',"Sestavi pečat pri ruševinah","Vosek se prilega odtrganemu robu. V zadnji vrstici je jasno zapisano, da je bila Veronika oproščena."],
        ['grobar',"Vrni prepis sodbe","Na kamen bom vklesal njeno ime. Obtožbo so si vsi zapomnili. Čas je, da si še sodbo."]],
      quiz:["Na enem listu so očitki, na drugem podpis sodnika in besedi „brez krivde“. Kateri hrani razsodbo?","Podpisani list","Seznam očitkov",0,"Očitek še ni sodba. Poišči podpis."]},
    {id:'savica',name:"Krst pri Savici",reward:42,skill:'spirit',
      source:"France Prešeren · Krst pri Savici",
      note:"Črtomir po porazu pri Ajdovskem gradcu spet sreča Bogomilo. V skrbi za njegovo življenje se je zaobljubila Bogu. Ob Savici sprejme krst, njuna pot na zemlji pa se loči.",
      path:[['redovnica',"Poišči Milico na vzhodu","Poznaš pesem o Bogomili? Za življenje ljubega je obljubila svoje. Ob mlinu na zahodu voda še ponavlja njeno zaobljubo."],
        ['pledge',"Prisluhni vodi pri mlinu","V šumu zaslišiš dve imeni. Črtomir poklekne h krstu, Bogomila pa ostane zvesta zaobljubi. Koraki se oddaljijo v dve smeri."],
        ['redovnica',"Povej Milici, kako se pesem konča","Ko sem bila deklica, sem ob koncu vedno jokala. Danes prvič slišim, kako odločen je njen glas."]],
      quiz:["V vrvici je vozel, ki spominja na obljubo. Kaj stori Bogomila?","Pretrga zaobljubo","Ostane zvesta zaobljubi",1,"Obljubo je dala, ko še ni vedela, ali je Črtomir živ."]},
    {id:'iztok',name:"Pod svobodnim soncem",reward:40,skill:'combat',
      source:"Fran Saleški Finžgar · Pod svobodnim soncem",
      note:"V zgodovinskem romanu gre Svarunov sin Iztok v Bizanc. Spoznava vojaško znanje svojih nasprotnikov, da bi z njim pomagal svojemu ljudstvu.",
      path:[['vid',"Govori s stražarjem pri zahodnih vratih","Iztok se je v Bizancu učil, kako se borijo njegovi nasprotniki. Na straži zahodno od tod smo pustili njegov nauk za novince."],
        ['beacon',"Razberi znamenje straže","Počakaš, da se vrsta odpre, in zatrobiš. Po dolini se razleže en sam odgovor. Vsi so te slišali."],
        ['vid',"Poročaj stražarju","Ko sovražnik zamahne, se umakni. Ko zgreši, za trenutek ostane brez obrambe. Takrat udari."]],
      quiz:["Vojak zamahne proti tebi. Kdaj bo najbolj ranljiv?","Ko po zamahu zgreši","Ko dvigne ščit",0,"Poglej, kam ga po udarcu potegne teža meča."]}

  ];
  steps.push(...echoes);
  const chapters=[['Tri barve prepira',0,9],['Srebrni glas Zlatoroga',9,13],['Velesova senca',13,16],['Perunov ukradeni grom',16,20],['Nevesta iz globine',20,25]];
  const progress=q=>G.state.tales?.[q.id]||0;
  const now=q=>q.path[progress(q)];
  const current=id=>steps.find(q=>q.id===G.state.track&&now(q)?.[0]===id)||steps.find(q=>now(q)?.[0]===id);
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
    if(s.quest===5&&s.truce==='loaf')return {...main,label:"Pri kolu · boj ali premirje"};
    if(s.quest===6){
      const boss=G.enemies.find(e=>e.id==='boglug'&&!e.dead);
      if(boss)return {...main,x:boss.x,y:boss.y}
    }
    if(s.quest===7)return {...main,id:'mira',label:"Vrni se k Miroslavi"};
    return {...main,id:ids[s.quest]}
  }
  let cached=null;
  function advance(q,solved=false){
    const s=G.state,[id,goal,line]=now(q),o=known(id);
    if(q.quiz&&progress(q)===1&&!solved){
      ops.ask(q,choice=>{
        if(choice===q.quiz[3])advance(q,true);
        else{GameAudio.play('paper');speak(o.name,[q.quiz[4]])}
      });
      return
    }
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
        if(q.id==='king'||q.id==='krpan')s.inventory.bread+=2;
        if(q.id==='eagle')s.inventory.herbStew=(s.inventory.herbStew||0)+2;
        gain(q.skill,35);GameAudio.play('quest');
        $('rewardKicker').textContent='PRIPOVEDKA KONČANA';$('rewardBtn').textContent=id==='vrana'?'Poglej čez dolino':'Nadaljuj pot';$('rewardTitle').textContent=q.name;
        $('rewardText').textContent='+'+q.reward+' bakrencev · +35 izkušenj'+(q.id==='lumi'?' · Lumi te spremlja in ti pomaga v boju':q.id==='glade'?' · Vilinska rosa ['+Dolina.journey.name('3')+']':q.id==='king'||q.id==='krpan'?' · 2 hlebca':q.id==='eagle'?' · 2 enolončnici':'');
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
    if(!s.track&&s.quest===5&&s.truce==='loaf')return "Pri kolu · boj ali premirje";
    if(!s.track&&s.quest===0)return 'Do Miroslave · '+key('e')+' za pogovor';
    if(!s.track&&[3,14,21].includes(s.quest)&&!G.player.tool){
      const k=s.quest===21?s.inventory.wood<3?'5':null:s.quest===3?s.inventory.berry>=5&&s.inventory.ore<3?'4':null:s.inventory.ore<5?'4':null;
      if(k)return q.label+' · '+key(k)+' + '+key('e')
    }
    return q.label
  }
  function journal(){
    const s=G.state,active=selected();
    const shelf=$('echoShelf');
    if(shelf){
      const ids=echoes.filter(q=>!now(q)),signature=ids.map(q=>q.id).join('-');
      if(shelf.dataset.read!==signature){
        shelf.dataset.read=signature;
        shelf.innerHTML='<h3>'+"Zgodbe ob ognju"+' · '+ids.length+'/6</h3><p>'+"V zavihku Naloge izberi zgodbo. Po koncu tu preberi, od kod izvira. Prizori v dolini so priredbe."+'</p>'+ids.map(q=>'<details><summary>'+q.name+'</summary><small>'+q.source+'</small><p>'+q.note+'</p></details>').join('')
      }
    }
    const row=(id,title,sub,done,chosen,disabled=false)=>'<button data-track="'+id+'" class="story-row'+(chosen?' chosen':'')+'" '+(disabled||done?'disabled':'')+'><i>'+(done?'✓':chosen?'◆':disabled?'◇':'✦')+'</i><span>'+title+'<small>'+sub+'</small></span></button>';
    const shortcuts='<nav class="quest-jumps">'+(Dolina.i18n.en?['Main','Side quests','Six tales','Places']:['Glavna pot','Pripovedke','Šest zgodb','Kraji']).map((name,i)=>'<button data-chapter="'+i+'">'+name+'</button>').join('')+'</nav>';
    $('questIndex').innerHTML=shortcuts+(s.quest<3?'<div class="firstSteps"><strong>Prvi koraki</strong><p>Začni pri Miroslavi. Sledi zlatemu rombu in se pogovori z obema goblinskima vodjema. Surovine boš potreboval pozneje.</p><p>Za spremljevalca izberi »Po sledeh v blatu«. Lintverna lahko na prostem že pokličeš s tipko '+Dolina.journey.name('q')+'.</p></div>':'')+'<h3 id="chapter0">Glavna pot</h3>'+chapters.map(([name,start,end])=>row('main',name,s.quest>=end?'Opravljeno':s.quest<start?'Nadaljuj glavno pot':ops.main().label,s.quest>=end,!s.track&&s.quest>=start&&s.quest<end,s.quest<start)).join('')+
      '<h3 id="chapter1">Pripovedke doline</h3>'+steps.map(q=>(q===echoes[0]?'<h3 id="chapter2">'+(Dolina.i18n.en?'Tales by the fire':'Zgodbe ob ognju')+'</h3>':'')+row(q.id,q.name,now(q)?now(q)[1]+' · '+progress(q)+'/'+q.path.length:'Opravljeno',!now(q),active===q)).join('')+
      path.plotJournal(row)+'<h3 id="chapter3">Pokrajine</h3>'+row('colnarka','Tihi marost','Čolnarka Breda pozna dve najdišči',false,s.track==='colnarka')+
      row('ferry','Pletna na Blejski otok','Na južni obali jezera',false,s.track==='ferry')+
      row('matjazCave','Jama kralja Matjaža','Pod severnim grebenom',false,s.track==='matjazCave')+
      '<h3>Čez gorovje</h3>'+['aerie','crown','castle','vilenica','trollMine','ajdTomb'].map(id=>row(id,known(id).name,({aerie:'Orlov vrh · pot iz Podorlice',crown:'Zvezdograd · tržnica',castle:'Blejski grad · pristop s severa',vilenica:'Pesem kristalov',trollMine:'Skoki nad lavo',ajdTomb:'Tri ugasla ognjišča'})[id],false,s.track===id)).join('')+
      '<h3>Zvezdograd · trgovci</h3>'+G.npcs.filter(n=>n.market).map(n=>row(n.id,n.name,east.name(n.x/32,n.y/32),false,s.track===n.id)).join('')+
      '<h3>Krčme in mlini</h3>'+east.pins.filter(o=>o.id!=='crown').map(o=>row(o.id,o.name,o.kind==='mill'?'Mlin ob reki':'Hrana, pijača in remi',false,s.track===o.id)).join('')+
      '<h3>Trgovina, počitek in razgledi</h3>'+[known('ajda'),known('kresnikInn'),...ledges].map(o=>row(o.id,o.name,o.merchant?'Modra stojnica na trgu':o.shape==='ledge'?'Razgledna točka':'Hrana, pijača in remi',false,s.track===o.id)).join('');
    if(!s.track&&s.quest<25)$('objectives').innerHTML=$('objectives').innerHTML.replace(/\bMiro\b/g,'Miroslavo').replace(/\bMiri\b/g,'Miroslavi');
    if(!s.track&&s.quest===7&&s.truce){
      $('questText').textContent=s.truce==='peace'?"Boglug je sprejel hlebec. Voz z moko je že na poti v vas.":"Boglug je premagan. Pot v vas je prosta."
    }
    if(!s.track&&s.quest===5&&s.truce==='loaf'){
      $('questText').textContent="Boglug sledi vonju kruha. Obesi prapor in se spopadi z njim ali pa mu ponudi Črnomirov hlebec.";
      $('objectives').textContent=Dolina.journey.name('e')+' · '+"Boj z Boglugom"+'    '+Dolina.journey.name('1')+' · '+"Ponudi hlebec"
    }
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
    cached=null;closeLook();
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
      if(tale&&now(tale)){s.track=tale.id;updateUI();save();notify(now(tale)[1])}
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
      if(fixed.some(p=>abs(p.x-o.x)<119&&abs(p.y-o.y)<119&&hypot(p.x-o.x,p.y-o.y)<(p.shape&&o.type==='tree'?119:p.shape&&o.type==='rock'?83:52)))continue;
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
  const api={plan,trialStep,stairs,places,ledges,steps,known,inn,mazes,room,furniture,hint,focus,restore,current,closest,use,journal,thin,closeLook,look:null};
  return api
};
