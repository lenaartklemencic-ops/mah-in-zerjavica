// Coordinates belong to the compressed, fictional valley. The six settings
// anchor the stories to terrain. The eastern camp explicitly stages a distant journey.
Dolina.places=(()=>{
  const L=(a,b)=>Dolina.i18n.en?b:a;
  const settings=[
    ['krpan','Martin Krpan','Vrh pri Sveti Trojici',106,156,'krpanVrh','Martin Krpan',0x604741,'saltSack','Angleška sol','English salt',118,161,'salt'],
    ['klepec','Peter Klepec','Osilnica · Kolpa',67,201,'peter','Peter Klepec',0x697944,'wildPear','Vila pod hruško','Fairy under the pear tree',59,207,'pear'],
    ['ajdovska','Ajdovska deklica','Vršič · Prisank',135,21,'guide','Vodnik s prelaza',0x745e44,'alpineMask','Obraz v steni Prisanka','The face of Prisank',146,23,'mask'],
    ['veronika','Veronika Deseniška','Grad Ojstrica',344,100,'scribe','Celjski pisar',0x853734,'waxSeal','Sodba na Ojstrici','The verdict at Ojstrica',357,106,'sealBook'],
    ['savica','Krst pri Savici','Bohinj · Savica',248,116,'fisher','Bohinjski ribič',0x41676c,'pledge','Slap Savica','Savica Falls',238,107.1,'veil'],
    ['iztok','Pod svobodnim soncem','Pot proti Bizancu',462,215,'iztokScout','Iztok',0xa34533,'beacon','Straža na vzhodni poti','Eastern watch',464,197,'horn']
  ];
  const byId=id=>settings.find(o=>o[0]===id);
  function name(x,z){
    for(const a of settings)if(Math.min(Math.hypot(x-a[3],z-a[4]),Math.hypot(x-a[11],z-a[12]))<8.5)return a[2]
  }
  // Numbered seals are reserved for the six literary settings. These routes use
  // named people and trail landmarks so the atlas, journal and prompts agree.
  const guides=[
    ['burner','Oglar Lovro','Lovro the charcoal burner',187,144,'Pri kopi najprej poglej, kam piha veter.','Check the wind before you tend the charcoal mound.'],
    ['keeper','Čebelarka Neža','Neža the beekeeper',185,213,'Pri nas panjem obračamo žrela proti jutranjemu soncu.','We turn the hives to greet the morning sun.'],
    ['orchard','Sadjar Rok','Rok the grower',204,249,'Včasih je treba za jabolko poskrbeti že takrat, ko je na veji še cvet.','An apple needs care long before the petals fall.'],
    ['warden','Pastirica Ana','Ana the shepherd',278.37,83.05,'Čez Orlov vrh prideš v Trento. Tam mi vsako jesen spravijo sir.','Beyond Eagle Peak lies Trenta. They store my cheese each autumn.'],
    ['dairy','Sirar Jože','Jože the cheesemaker',336,27.7,'Zjutraj zakurim, zvečer obrnem hlebce sira. Vmes pa gledam čez prelaz.','Morning fire, evening cheese turns. In between, I watch the pass.'],
    ['lampKeeper','Vodnica Vida','Vida the guide',329,27.5,'Na grebenu ni opornih točk. Drži se rdečih znamenj.','Keep to the red markings on the ridge.'],
    ['trentaBoy','Pastir Jaka','Jaka the herder',324,21,'Ko pritisne mraz, smo vsi pri peči v Trentarskem domu.','When the frost comes, we gather by the stove in Trenta lodge.'],
    ['ranger','Lovec Tine','Tine the ranger',410,60,'Volkovi hodijo mimo lovske koče po sledi divjadi.','Wolves pass the lodge on the trail of deer.']
  ];
  const trail=[
    ['kiln',178.9,173.7,'kiln','Oglarska kopa','Charcoal mound'],
    ['forgeClasp',201.35,184.4,'anvil','Kovačnica ob poti','Roadside forge'],
    ['hives',180.1,216.7,'hives','Poslikani panji','Painted hives'],
    ['blossom',197.1,225.7,'blossom','Cvetoča jablana','Apple blossom'],
    ['hoof',293,80.8,'hoof','Sled v snegu','Tracks in the snow'],
    ['lostEwe',306,58,'lostEwe','Ovca z rdečim trakom','Ewe with a red ribbon'],
    ['westLamp',249.1,29,'signal','Zahodna straža','West beacon'],
    ['saddleLamp',278,24,'signal','Straža na sedlu','Saddle beacon'],
    ['eastLamp',369,25.7,'signal','Vzhodna straža','East beacon'],
    ['rope',426,22.72,'rope','Strgana vrv','Frayed rope'],
    ['refuge',451,14.3,'signal','Zadnja straža','Last beacon']
  ];
  function routes(){
    const leg=(id,a,b,c,d)=>[id,L(a,b),L(c,d)];
    return [
      {id:'smokeRoad',name:L('Ogenj pod rušo','Fire under the turf'),skill:'mining',reward:52,bonus:'scrap',count:3,path:[
        leg('burner','Na Kresni poljani poišči Lovra','Find Lovro in Bonfire Meadow','Poglej, kakšen črn dim se vali od koče. Če vleče skozi razpoko, bo oglje zgorelo. Na poti proti jugu zavij desno.','See the black smoke by the cabin? Air is leaking into the mound. Take the right fork south.'),
        leg('kiln','Zatesni kopo ob oglarski koči','Seal the mound beside the hut','Na privetrni strani odkriješ luknjo. Pritisneš nanjo kos ruše in dim se stanjša. Suho oglje odnesi h kovaču ob poti.','You press turf into a gap on the windy side. The smoke thins. Take the dry charcoal to the roadside forge.'),
        leg('forgeClasp','Z ogljem razžari kovaško peč','Fire the roadside forge','V žerjavici pordečijo tri stare zaponke. S kladivom jim povrneš obliko. Železo bo prav prišlo pri izdelavi ključa.','Three bent buckles glow in the coals. You hammer them straight. The smith can use them to forge a key.')]},
      {id:'appleRoad',name:L('Ko zacveti Brinov Dol','Blossom in Brinov Dol'),skill:'forage',reward:65,bonus:'herbStew',count:3,path:[
        leg('keeper','Poišči Nežo v Čebeljem lazu','Find Neža in the apiary meadow','Rok čaka na čebele. Če zamudiva cvetenje, jeseni ne bo jabolk. Vzemi panj s poslikano sončnico.','Rok needs bees before the blossoms fade. Take the hive painted with a sunflower.'),
        leg('hives','Vzemi panj s sončnico','Pick up the sunflower hive','Žrelo zapreš z mrežico. Na poti proti Brinovemu Dolu ga odloži ob prvi cvetoči jablani.','You fit a mesh screen. Set the hive by the first blossoming apple tree on the road to Brinov Dol.'),
        leg('blossom','Postavi panj pod jablano','Set the hive under the apple tree','Mrežico snameš, brenčanje se razlije med veje. Roku v Brinovem Dolu sporoči, da so čebele prispele.','The mesh comes off and the branches fill with humming. Tell Rok the bees have arrived.'),
        leg('orchard','Poišči sadjarja v Brinovem Dolu','Find Rok in Brinov Dol','Slišiš? Lani je bilo tu tiho. Vzemi kaj toplega za pot. Do naslednje krčme je daleč.','Hear that? Last year it was silent. Take some hot stew for the long road.')]},
      {id:'flock',name:L('Zvon izza Orlovega vrha','A bell beyond Eagle Peak'),skill:'forage',reward:72,bonus:'bread',count:4,path:[
        leg('warden','Vprašaj pastirico v Podorlici','Talk to Ana in Podorlica','V snegu sem izgubila ovco z rdečim trakom. Vodi jo zvon. Preglej sledi ob prvi serpentini.','My ewe with a red ribbon is missing. She follows a bell. Check the first bend above the village.'),
        leg('hoof','Preveri sledi nad Podorlico','Inspect the tracks above Podorlica','Par ozkih odtisov vodi po robu grebena na severno stran Orlovega vrha. V daljavi nekaj zacinglja.','Split hoofprints lead over the crest to the north side of Eagle Peak. A bell rings in the distance.'),
        leg('lostEwe','Pokliči ovco na severni strani vrha','Call the ewe on the north slope','Ovca dvigne glavo in priteče k tebi. Zdaj ti sledi. Po poti čez sedlo jo pospremi v Trento k sirarju Jožetu.','The ewe lifts her head and trots up to you. Lead her over the saddle to Jože in Trenta.'),
        leg('dairy','Pripelji ovco do sirarne v Trenti','Lead the ewe to the dairy in Trenta','Že sem se bal, da je ne bomo več videli. Vida te išče pri gostišču. Na zahodu so ugasnile luči.','I thought we’d lost her. Vida needs you by the lodge. The western beacons have gone dark.')]},
      {id:'watchfires',name:L('Straže v snegu','Watchfires in the snow'),skill:'spirit',reward:120,bonus:'ore',count:5,path:[
        leg('lampKeeper','Poišči Vido pred Trentarskim domom','Find Vida outside Trenta lodge','S snegom je izginila pot. V zavetišču zahodno od tod je suh les. Začni pri zahodni straži in prižigaj ognje nazaj proti vzhodu.','Snow buried the trail. The western shelter has dry wood. Start there and relight the beacons eastward.'),
        leg('westLamp','Prižgi ogenj ob zahodnem zavetišču','Light the west beacon by the shelter','Plamen se prime. Zavetje najde še zadnji nosač. Na sedlu vzhodno od tod je drugo kurišče.','The last porter finds shelter. The next beacon stands on the saddle to the east.'),
        leg('saddleLamp','Prižgi ogenj na sedlu','Light the saddle beacon','Iz Trente pomahajo z baklo. Nadaljuj mimo vasi do vzhodne straže.','A torch waves in Trenta. Continue past the village to the eastern beacon.'),
        leg('eastLamp','Prižgi ogenj vzhodno od Trente','Light the beacon east of Trenta','Zadnja straža ne odgovori. Na poti tja v snegu opaziš konec vrvi.','The last post stays dark. A length of rope lies in the snow ahead.'),
        leg('rope','Popravi varovalno vrv na prelazu','Repair the pass rope','Vrv pripneš na klin. Izza zadnje skale se zasliši klic. Prižgi še zadnji ogenj.','You tie the rope to an iron pin. A voice calls beyond the rocks. Light the last fire.'),
        leg('refuge','Prižgi zadnji ogenj na vzhodu','Light the last eastern fire','Iz megle pride stražar s poškodovano nogo. Zdaj vidi pot do lovske koče. Tine naj pripravi posteljo.','An injured watchman emerges. He can see the way to the lodge now. Ask Tine for a bed.'),
        leg('ranger','Opozori lovca na Volčjem sedlu','Warn Tine at Wolf Saddle','Postelja je pripravljena, v peči gori. Ko bo prihodnjič snežilo, bom videl vse štiri ognje. Rudo s prelaza vzemi za trud.','The bed is ready and the stove is warm. Next snowfall I’ll be able to see all four fires. Take this ore for your trouble.')]}
    ]
  }
  function populate(npcs,T){
    for(const [id,n,en,x,z,sl,line] of guides)npcs.push({id,name:L(n,en),x:x*T,y:z*T,regional:true,body:'#4b6864',hair:'#654033',ambient:L(sl,line)});

    const roles=['Martin Krpan','Peter Klepec','Pass guide','Scribe of Celje','Bohinj fisherman','Iztok'];
    const after=[
      L('Za Dunaj je dolga pot. Za takšno kobilico pa še vedno prekratka.','Vienna is far away. Still too close for a mare like mine.'),
      L('Še zmeraj sem pastir. Samo ograjo zdaj popravim sam.','I still tend sheep. Only now I mend my own fence.'),
      L('V Trento po tej strani. Poglej, kam gleda deklica.','This way to Trenta. Follow the girl’s gaze.'),
      L('Na prvi strani je ime. Obtožba je na zadnji.','Her name is on the first page. The accusation is on the last.'),
      L('Če dolgo poslušaš vodo, začneš razločevati besede.','Listen to the water long enough and you can hear words.'),
      L('Učil sem se od tistih, ki sem se jih najbolj bal.','I learnt from the very people I feared most.')
    ];
    settings.forEach((v,i)=>npcs.push({id:v[5],name:L(v[6],roles[i]),x:v[3]*T,y:v[4]*T,body:'#'+v[7].toString(16),hair:['#402a1d','#a07c4a','#504236','#715033','#d3c4a9','#513629'][i],ambient:after[i],regional:true}))
  }
  function props(point){
    return [...trail.map(([id,x,z,shape,n,en])=>({...point(id,L(n,en),x,z,shape),storyProp:true,fixedProp:true})),point('minaRibbon',L('Minin trak ob ognju','Mina’s ribbon by the fire'),17,55.55,'ribbon'),
      {...point('minaHome','Mina',15.8,53.95,'sister'),body:0x9a4537,hair:0x633721,facing:.4},
      point('axle',L('Prevrnjeni voz','Overturned cart'),60.5,50.4,'cart'),
      ...settings.map(v=>({...point(v[8],L(v[9],v[10]),v[11],v[12],v[13]),storyProp:true}))]
  }
  function echoes(){
    const ward=L('Zaščita za tri udarce','Ward for three hits'),food=L('Dva hlebca za pot','Two loaves');
    const effects={
      krpan:L('Krpanove tri zaponke za kovača','Three buckles for the smith'),
      klepec:L('Klepec te nauči sekati z dvojno močjo','Double chopping power'),
      ajdovska:L('Pri Ladi poznaš pot do Velesove jame','A shortcut to Veles’s cave with Lada'),
      veronika:L('Pod zaščito prejmeš le tretjino škode','Wards reduce damage to one third'),
      savica:L('Pri rečnem oltarju lahko prisežeš za Mino','You can swear an oath at the river altar'),
      iztok:L('Pravočasen protinapad povzroči dvojno škodo','A well-timed counter deals double damage')
    };
    const chapter=(id,reward,skill,source,note,lines,question,first,last,closing)=>{
      const v=byId(id);
      return {id,name:v[1],region:v[2],reward,skill,source,note,effect:effects[id],
        path:lines.map(([label,words],i)=>[i===1?v[8]:v[5],label,words]),
        choice:[question,[first[0],ward,first[1]],[last[0],food,last[1]]],closing}
    };
    return [
    chapter('krpan',32,'woodcut','Fran Levstik · Martin Krpan z Vrha',
      L('Krpan doma z Vrha pri Sveti Trojici na Notranjskem tovori angleško sol. Pred cesarjevo kočijo dvigne kobilico s tovorom vred. Pozneje ga pokličejo na Dunaj zaradi Brdavsa.','Krpan, from Vrh near Sveta Trojica in Inner Carniola, carries English salt. He lifts his laden mare to make room for the emperor’s carriage and later faces Brdavs in Vienna.'),
      [[L('Poišči Krpana pri domačiji na Vrhu','Find Krpan at his homestead in Vrh'),L('Na veliki cesti mi je šlo nasproti pol cesarstva. Za kočijo je bil prostor, za naju s kobilico pa ne. Poglej pod ponjavo, če se je vreča razparala.','Half the empire came riding down the road. Room for a coach, none for me and the mare. Look under the tarp. Did the sack tear?')],
       [L('Preglej tovor ob veliki cesti','Check the cargo by the road'),L('V snegu so globoke stopinje.','Deep footprints in the snow.')],
       [L('Vrni se h Krpanu na Vrh','Return to Krpan in Vrh'),L('S kobilico sva stopila s poti. Jaz malo bolj kot ona.','The mare and I stepped aside. I did most of the stepping.')]],
      L('Na ponjavi se blešči sol. Podkve izginejo pred kolesnicami. S ceste se bliža mitničar.','Salt glitters on the tarp. The hoofprints stop at the wheel ruts. A toll keeper approaches.'),
      [L('Zakrijem sol in pogledam še stopinje.','Cover the salt and follow the prints.'),L('V snegu sta le dva odtisa. Mož je dvignil kar kobilico s tovorom vred.','Only two boots in the snow. He lifted the mare, cargo and all.')],
      [L('Vprašam mitničarja, kaj je videl.','Ask the toll keeper what he saw.'),L('»Mož je nesel konja! Vreče? Kdo pa gleda vreče, ko konj leti?«','“A man carried a horse! Sacks? Who looks at sacks when horses fly?”')],
      [L('Tudi ti znaš čuvati skrivnost. Vzemi tri zaponke s tovora. Kovač jih bo vesel.','You can keep a secret. Take three buckles from my pack. Your smith will like them.'),L('Mitničar je zdaj moja priča? Prav. Vzemi malico in te tri zaponke, jaz moram na Dunaj.','The toll keeper is my witness? Have some bread and these three buckles. I must get to Vienna.')]),
    chapter('klepec',36,'defence',L('Osilniška dolina · pripoved ob Kolpi in Čabranki','Osilnica · a tale of the Kolpa and Čabranka'),
      L('Po osilniškem izročilu je pastir Peter pred soncem zasenčil spečo vilo. V zahvalo mu je podarila moč, s katero je lahko izruval drevo.','In the Osilnica version, Peter shades a sleeping fairy with branches. She grants him the strength to uproot a tree.'),
      [[L('Ob Kolpi poišči pastirja Petra','Find Peter beside the Kolpa'),L('Pravijo, da sem preslaboten celo za pastirja. Tamle spi dekle na soncu. Pomagaj mi nabrati vej.','They say I’m too weak even to tend sheep. A girl is asleep in the sun. Help me gather branches.')],
       [L('S Petrom zasenči spečo vilo','Help Peter shade the fairy'),''],
       [L('Na pašniku poišči Petra','Find Peter in the pasture'),L('Poglej, kaj zmorem!','Look what I can do!')]],
      L('Peter je nad dekletom spletel senco. Vila odpre oči in mu ponudi moč. Pastirja na drugem bregu se še vedno smejita.','Peter has woven a canopy. The fairy offers him strength. Two shepherds still laugh across the water.'),
      [L('Pokaži jima, kaj zmoreš, Peter.','Show them, Peter.'),L('Peter potegne za vejo. V roki mu ostane cela hruška. Smeh na drugi strani utihne.','Peter pulls a branch and finds the entire tree in his hand. The laughter dies.')],
      [L('Staja se podira. Bi lahko dvignil tram?','Could you lift the beam in the sheepfold?'),L('Peter z eno roko dvigne tram. Z drugo izpod njega povleče jagnje.','Peter lifts the beam with one hand and rescues a lamb with the other.')],
      [L('Zdaj me prosita, naj hruško posadim nazaj. Pa jo bom.','Now they want me to plant it again. I will.'),L('Mama je spekla kruh. Enega še za jagnje? No, tega raje vzemi ti.','Mother baked bread for the lamb too. Best you take that loaf.')]),
    chapter('ajdovska',54,'spirit',L('Vršič · severna stena Prisanka','Vršič · north face of Prisank'),
      L('Ajdovska deklica je vodila popotnike čez Vršič v Trento. Novorojencu je napovedala, da bo ustrelil Zlatoroga. Sestre so jo preklele in okamnela je v steni Prisanka.','The giant girl guided travellers over Vršič into Trenta. She foretold that a newborn would shoot Zlatorog. Her sisters cursed her and she turned to stone on Prisank.'),
      [[L('Na Vršiču poišči vodnika','Find the guide at Vršič'),L('Do Trente nas je vodila tudi v najhujšem snegu. Zdaj lahko premakne le še senco. Poglej proti steni Prisanka.','She led us to Trenta through blizzards. Now only her shadow moves. Look towards Prisank.')],
       [L('Prisluhni obrazu v steni Prisanka','Listen to the face of Prisank'),''],
       [L('Vrni se k vodniku na Vršič','Return to the pass guide'),L('Njen pogled še kaže pot.','Her gaze still shows the way.')]],
      L('»Prerokovala sem, da bo otrok ustrelil Zlatoroga. Za to so me sestre spremenile v kamen. Kaj ti vidiš z mojega prelaza?«','“I foretold the child would shoot Zlatorog. My sisters turned me to stone for it. What can you see from my pass?”'),
      [L('Popotnike. Pokaži mi pot v Trento.','Travellers. Show me the way to Trenta.'),L('Senca njenega nosu se dotakne kamnitega možica. Za njim vidiš drugo vrsto kamnov vse do doline.','Her shadow touches a cairn. Beyond it a line of stones leads down to the valley.')],
      [L('Zlate rogove. Je za lovca še čas?','Golden horns. Can the hunter still turn back?'),L('»Videla sem strel. Nisem pa videla, kdo bo stopil pred puško.« Med skalami zraste triglavska roža.','“I saw the shot. I never saw who would step in front of it.” A red flower opens in the rock.')],
      [L('Možice bova popravila spomladi. Ladi povej, da poznaš pot belih žen.','We’ll mend the cairns in spring. Tell Lada you know the White Women’s path.'),L('Cvet odnesi Ladi. Prepoznala bo pot belih žen.','Bring the flower to Lada. She’ll recognise the White Women’s path.')]),
    chapter('veronika',45,'spirit',L('Celjski grofje · grad Ojstrica pri Vranskem','Counts of Celje · Ojstrica Castle near Vransko'),
      L('Veronika Deseniška je bila druga žena Friderika II. Celjskega. Po oprostitvi obtožbe čarovništva je bila zaprta in umorjena na Ojstrici. Prepis in pisar sta del igre.','Veronika was the second wife of Frederick II of Celje. Despite her acquittal she was imprisoned and killed at Ojstrica. The copy and scribe are fictional.'),
      [[L('Pod Ojstrico poišči celjskega pisarja','Find the scribe below Ojstrica'),L('Vsi vedo, česa so jo obtožili. Nihče več ne vpraša, kako je razsodilo sodišče. Poišči moj prepis pri grajskih vratih.','Everyone knows the charge. Nobody asks what the court decided. Find my copy near the castle gate.')],
       [L('Sestavi sodni pečat na Ojstrici','Restore the seal at Ojstrica'),''],
       [L('Povej pisarju, kam boš nesel sodbo','Tell the scribe where the verdict will go'),L('Naj se njeno ime ohrani.','Let her name survive.')]],
      L('Pečat se prilega. Piše, da so Veroniko oprostili. Na robu je poznejši zapis o njeni smrti na Ojstrici. Ostal je en sam izvod.','The seal fits. Veronika was acquitted. A later note records her death at Ojstrica. Only one copy remains.'),
      [L('Sodbo preberem pred vrati.','Read the verdict at the gate.'),L('Ko utihneš, ženska iz množice ponovi zadnjo vrstico. Nato jo ponovi še nekdo.','A woman in the crowd repeats the last line. Another voice joins in.')],
      [L('Zavijem jo za pot v Jurklošter.','Wrap it for the journey to Jurklošter.'),L('Vosek oviješ v platno. Menih bo prepis hranil ob zapisu njenega imena.','You wrap the wax in linen. A monk will keep the verdict beside her name.')],
      [L('Slišal sem jih. Zdaj je sodbo težje izbrisati.','I heard them. Harder to erase a verdict now.'),L('Za tako dolgo pot potrebuješ kruh. Vzemi ga.','You’ll need bread for that long road. Take this.')]),
    chapter('savica',42,'spirit','France Prešeren · Krst pri Savici',
      L('Po porazu pri Ajdovskem gradcu v Bohinju se Črtomir ob Savici sreča z Bogomilo. Za njegovo življenje se je zaobljubila Bogu. Črtomir sprejme krst in njuni poti se razideta.','Following defeat at Ajdovski gradec in Bohinj, Črtomir meets Bogomila at Savica. She has vowed herself to God to save him. He accepts baptism and they part.'),
      [[L('V Bohinju poišči ribiča','Find the fisherman in Bohinj'),L('Po bitki je prišel sam. Še danes vidim, kako je čakal, da bo stopila izza slapa. Pojdi po poti proti Savici.','He came alone after the battle. I can still see him waiting for her at the falls. Follow the path to Savica.')],
       [L('Prisluhni glasovoma ob slapu Savica','Listen to the voices at Savica Falls'),''],
       [L('Vrni se k bohinjskemu ribiču','Return to the fisherman'),L('Voda si zapomni oba glasova.','Water remembers both voices.')]],
      L('Šum vode se razcepi v dva glasova. Prvi sprašuje, zakaj je ostal živ. Drugi omenja zaobljubo.','The roar divides into two voices. One asks why he survived. The other speaks of a vow.'),
      [L('Prisluhnem Bogomili.','Listen to Bogomila.'),L('Bogomila je za Črtomirjevo življenje obljubila svoje. Ko ga vidi živega, mora obljubo držati.','Bogomila pledged her life for Črtomir’s. Seeing him alive, she must honour her vow.')],
      [L('Ostanem ob Črtomirju.','Stay beside Črtomir.'),L('Črtomir skloni glavo h krstu. Bogomila ostane pri zaobljubi. V vodi se odseva samo eden od njiju.','Črtomir bows his head for baptism. Bogomila keeps her vow. Only one reflection remains.')],
      [L('Zdaj razumeš težo prisege. Spomni se je, ko te bo preskušala reka.','Remember what a vow weighs when the river tests you.'),L('Tudi ti boš nekoč lahko izbral besedo namesto meča. Reka pozna zaobljube.','You too may choose words over a blade. The river understands vows.')]),
    chapter('iztok',40,'combat','Fran Saleški Finžgar · Pod svobodnim soncem',
      L('Iztok in pevec Radovan se od Donave odpravita proti Bizancu. Iztok hoče spoznati vojaško znanje nasprotnikov. Straža ob vzhodni meji je prizor iz njegovega pripovedovanja.','Iztok and the bard Radovan set out from the Danube for Byzantium to study their enemy’s tactics. The frontier watch stages a scene from his account.'),
      [[L('Za vzhodnimi vrati poišči Iztoka','Find Iztok outside the eastern gate'),L('Z Radovanom sva krenila od Donave proti Bizancu. Takole je bilo ob prvi straži. Pojdi na sever do roga in si oglej njihov red.','Radovan and I set out for Byzantium from the Danube. This is how the first watch looked. Go north to the horn and study their formation.')],
       [L('Preglej stražo na poti proti Bizancu','Study the watch on the road to Byzantium'),''],
       [L('Vrni se k Iztoku na vzhodna vrata','Return to Iztok at the eastern gate'),L('To znanje bom odnesel domov.','I’ll take that lesson home.')]],
      L('Stražar zatrobi. Prva vrsta se umakne, druga stopi prednjo. Na boku ostane praznina. Kaj si zapomniš?','The horn sounds. The rear rank replaces the front, leaving a gap on the flank. What do you remember?'),
      [L('Čas med obema vrstama.','The timing between ranks.'),L('Tri udarce srca imaš, preden se ščiti spet staknejo.','Three heartbeats before the shields meet.')],
      [L('Pot okoli njihovega boka.','The path around the flank.'),L('V zemlji odkriješ ozko stezo. Po njej lahko cela četa mine brez boja.','A narrow path could take a company past without a fight.')],
      [L('Tri utripe. Toliko mi daj, pa ti obrnem bitko.','Three heartbeats. Enough to turn a battle.'),L('Pot brez bitke je vredna še enega dneva na cesti.','A road without battle is worth another day’s march.')])
    ]
  }
  const solids=[[105,152,2.26,1.72],[107.86,155.43,.79,.37],[146,20.8,4.6,1.28],[354.42,102,1.3,1.3],[359.58,102,1.3,1.3],[238,100,4.4,1.57],[465.1,195.6,1.41,.4]];
  const solid=(x,z,r=0)=>solids.some(([a,b,w,h])=>Math.abs(a-x)<w+r&&Math.abs(z-b)<h+r);
  function visible(o,s){
    if(o.id==='lostEwe'&&s.tales?.flock>=3)return false;
    if(o.id==='minaRibbon')return !s.embers?.heard||s.quest===25&&!s.embers?.ending;
    if(o.id==='minaHome')return !!s.embers?.ending;
    return true
  }
  const clearing=(x,z)=>trail.some(([,u,v])=>Math.abs(x-u)<2.1&&Math.abs(z-v)<2.1)||settings.some(a=>
    Math.abs(x-a[3])<5.6&&z>=a[4]-3&&z<a[4]+9||Math.abs(x-a[11])<5.4&&z>a[12]-3&&z<a[12]+8);
  return {settings,routes,trail,populate,props,name,echoes,solid,visible,clearing}
})();
