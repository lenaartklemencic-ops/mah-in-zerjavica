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
    ['dairy','Sirar Jože','Jože the cheesemaker',345,27.7,'Zjutraj zakurim, zvečer obrnem hlebce sira. Vmes pa gledam čez prelaz.','Morning fire, evening cheese turns. In between, I watch the pass.'],
    ['lampKeeper','Vodnica Vida','Vida the guide',329,27.5,'Na grebenu ni opornih točk. Drži se rdečih znamenj.','Keep to the red markings on the ridge.'],
    ['trentaBoy','Pastir Jaka','Jaka the herder',320,16.9,'Ko pritisne mraz, smo vsi pri peči v Trentarskem domu.','When the frost comes, we gather by the stove in Trenta lodge.'],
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
        leg('burner','Na Kresni poljani poišči Lovra','Find Lovro in Bonfire Meadow','Pri koči južno od tu se iz oglarske kope vali črn dim. Poišči luknjo in jo zamaši z rušo, preden zgori vse oglje.','Black smoke is pouring from the charcoal mound beside the hut to the south. Plug the hole with turf before the charcoal burns away.'),
        leg('kiln','Zamaši luknjo v kopi pri koči','Seal the mound beside the hut','Zamašiš luknjo in dim se razkadi. Odnesi oglje do kovačnice ob poti na jugovzhodu in zakuri peč.','You seal the hole and the smoke thins. Take charcoal to the roadside forge to the southeast and light the furnace.'),
        leg('forgeClasp','Zakuri peč v kovačnici ob poti','Light the roadside forge','V peči segreješ tri stare goblinske zaponke in jih s kladivom poravnaš. Borislav jih lahko uporabi za ključ.','You heat three bent goblin buckles and hammer them straight. Borislav can use them to forge a key.')]},
      {id:'appleRoad',name:L('Ko zacveti Brinov Dol','Blossom in Brinov Dol'),skill:'forage',reward:65,bonus:'herbStew',count:3,path:[
        leg('keeper','Poišči Nežo v Čebeljem lazu','Find Neža in the apiary meadow','Sadjar Rok potrebuje čebele, da bodo jablane obrodile. Iz čebelnjaka vzemi panj z narisano sončnico.','Rok needs bees to pollinate his apple trees. Fetch the hive painted with a sunflower from my apiary.'),
        leg('hives','Vzemi panj z narisano sončnico','Take the hive painted with a sunflower','Panj zapreš z mrežico. Odnesi ga do cvetoče jablane ob poti proti Brinovemu Dolu.','You cover the hive with a mesh screen. Take it to the flowering apple tree on the road to Brinov Dol.'),
        leg('blossom','Postavi panj pod cvetočo jablano','Set the hive under the flowering tree','Ko snameš mrežico, čebele poletijo med cvetove. Sporoči Roku v Brinovem Dolu, da si pripeljal čebele.','You remove the screen and bees fly into the blossoms. Tell Rok in Brinov Dol that his bees are here.'),
        leg('orchard','Poišči sadjarja Roka v Brinovem Dolu','Find Rok in Brinov Dol','Lani ob tem času ni bilo slišati niti ene čebele. Letos bo dovolj jabolk za vso vas. Vzemi tri porcije enolončnice za pot.','Last year I couldn’t hear a single bee. This year we’ll have apples for the whole village. Take three servings of stew for the road.')]},
      {id:'flock',name:L('Zvon izza Orlovega vrha','A bell beyond Eagle Peak'),skill:'forage',reward:72,bonus:'bread',count:4,path:[
        leg('warden','V Podorlici poišči pastirico Ano','Find Ana the shepherd in Podorlica','Pogrešam ovco z rdečim trakom. Ob poti na Orlov vrh sem videla odtise v snegu. Poglej, kam vodijo.','My ewe with a red ribbon is missing. I found tracks in the snow on the trail to Eagle Peak. See where they lead.'),
        leg('hoof','Preglej odtise na poti na Orlov vrh','Inspect the tracks on the mountain path','Odtisi vodijo na severno stran Orlovega vrha. Tam se oglasi zvonec. Poišči ovco z rdečim trakom in jo pokliči.','Hoofprints lead to the north side of Eagle Peak. A bell rings in the distance. Find the ewe with the red ribbon and call her.'),
        leg('lostEwe','Na severni strani vrha pokliči ovco','Call the ewe on the north slope','Ovca priteče k tebi in ti sledi. Odpelji jo k sirarju Jožetu v Trento.','The ewe runs up to you and follows. Lead her to Jože at the dairy in Trenta.'),
        leg('dairy','Odpelji ovco k Jožetu v Trento','Lead the ewe to Jože in Trenta','Našel si Anino ovco! Sporočil ji bom, da je na varnem. Vzemi štiri hlebce. Če bi rad še komu pomagal, vprašaj Vido pri gostišču.','You found Ana’s ewe! I’ll tell her it’s safe. Take four loaves. If you have time, Vida by the lodge needs help too.')]},
      {id:'watchfires',name:L('Straže v snegu','Watchfires in the snow'),skill:'spirit',reward:120,bonus:'ore',count:5,path:[
        leg('lampKeeper','Pri Trentarskem domu poišči Vido','Find Vida outside Trenta lodge','Sneg je prekril pot čez gore. Prižgi štiri ognje, da bodo popotniki našli pot. Začni pri zavetišču na zahodu. Drva so že pripravljena.','Snow buried the mountain trail. Light four beacons so travellers can find their way. Start at the western shelter. The wood is ready.'),
        leg('westLamp','Prižgi ogenj pri zavetišču na zahodu','Light the fire at the western shelter','Prvi ogenj gori. Pojdi na vzhod in prižgi drugega na sedlu.','The first beacon is lit. Head east and light the second on the saddle.'),
        leg('saddleLamp','Prižgi drugi ogenj na sedlu','Light the second beacon on the saddle','Drugi ogenj gori. Pojdi mimo Trente do tretjega kurišča vzhodno od vasi.','The second beacon is lit. Continue past Trenta to the third beacon east of the village.'),
        leg('eastLamp','Prižgi tretji ogenj vzhodno od Trente','Light the third beacon east of Trenta','Tretji ogenj gori. Do zadnjega vodi pot čez prelaz. Najprej popravi strgano varovalno vrv na poti.','The third beacon is lit. The trail to the last one crosses the pass. Mend the broken safety rope along the way.'),
        leg('rope','Popravi vrv na prelazu','Mend the rope on the pass','Vrv pritrdiš na klin. Izza skal nekdo kliče na pomoč. Prižgi četrti ogenj, da bo videl pot.','You fasten the rope to the peg. Someone calls for help behind the rocks. Light the last fire to show them the way.'),
        leg('refuge','Prižgi četrti ogenj na vzhodu','Light the fourth beacon in the east','Stražar s poškodovano nogo zagleda ogenj in se odpravi proti lovski koči. Poišči lovca Tineta in ga prosi, naj pripravi posteljo.','An injured guard sees the beacon and heads towards the hunting lodge. Ask Tine the hunter to prepare a bed.'),
        leg('ranger','Pri lovski koči poišči Tineta','Find Tine at the hunting lodge','Postelja je pripravljena, peč je topla. Hvala, da si stražarju pokazal pot. Vzemi teh pet kosov rude.','The bed is ready and the stove is warm. Thanks for guiding the guard to safety. Take these five pieces of ore.')]}
    ]
  }
  function populate(npcs,T){
    for(const [id,n,en,x,z,sl,line] of guides)npcs.push({id,name:L(n,en),x:x*T,y:z*T,regional:true,body:'#4b6864',hair:'#654033',ambient:L(sl,line)});

    const roles=['Martin Krpan','Peter Klepec','Pass guide','Scribe of Celje','Bohinj fisherman','Iztok'];
    const after=[
      L('Zdaj je vreča cela, kobilica pa spočita. Čas je, da greva na Dunaj.','The sack is mended and my mare has rested. Time to set off for Vienna.'),
      L('Zdaj lahko sam popravim ograjo in celo stajo.','Now I can mend the fence and the sheepfold on my own.'),
      L('Nekoč je Ajdovska deklica vodila popotnike čez Vršič v Trento.','The giant girl once led travellers over Vršič to Trenta.'),
      L('V prepisu sodbe piše, da je bila Veronika nedolžna.','The verdict says Veronika was innocent.'),
      L('Tu sta se zadnjič srečala Bogomila in Črtomir.','Bogomila and Črtomir met here for the last time.'),
      L('Opazujem stražo, da bom znal domače vojake naučiti obrambe.','I’m studying the watch so I can teach our soldiers to defend themselves.')
    ];
    settings.forEach((v,i)=>npcs.push({id:v[5],name:L(v[6],roles[i]),x:v[3]*T,y:v[4]*T,body:'#'+v[7].toString(16),hair:['#402a1d','#a07c4a','#504236','#715033','#d3c4a9','#513629'][i],ambient:after[i],regional:true}))
  }
  function props(point){
    return [...trail.map(([id,x,z,shape,n,en])=>({...point(id,L(n,en),x,z,shape),storyProp:true,fixedProp:true})),point('minaRibbon',L('Minin trak ob ognju','Mina’s ribbon by the fire'),17.43,56.11,'ribbon'),
      {...point('minaHome','Mina',15.8,53.95,'sister'),body:0x9a4537,hair:0x633721,facing:.4},
      point('axle',L('Prevrnjeni voz','Overturned cart'),60.5,50.4,'cart'),
      ...settings.map(v=>({...point(v[8],L(v[9],v[10]),v[11],v[12],v[13]),storyProp:true}))]
  }
  function echoes(){
    const ward=L('Zaščita za tri udarce','Ward for three hits'),food=L('Dva hlebca za pot','Two loaves');
    const effects={
      krpan:L('Dobiš tri goblinske zaponke za Borislava.','Get three goblin buckles for Borislav.'),
      klepec:L('Pri sekanju vsak zamah šteje za dva.','Each axe swing counts twice when chopping wood.'),
      ajdovska:L('Pri Ladi lahko preskočiš nabiranje mesečnic.','You can skip gathering moonflowers for Lada.'),
      veronika:L('Ko imaš zaščito, prejmeš le tretjino škode.','Take only one third of the damage while protected.'),
      savica:L('Ob oltarju lahko brez boja dobiš biser Povodnega moža.','Get the River Man’s pearl at the altar without fighting.'),
      iztok:L('Pravočasen protinapad povzroči dvojno škodo.','A well-timed counter deals double damage.')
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
      [[L('Na Vrhu poišči Martina Krpana','Find Martin Krpan in Vrh'),L('Ko sem se umikal cesarjevi kočiji, mi je s kobile padla vreča angleške soli. Pojdi po cesti proti vzhodu. Poišči vrečo in jo zakrpaj, preden pride mitničar.','A sack of English salt fell from my mare as I made way for the emperor’s coach. Follow the road east. Find the sack and mend it before the toll keeper arrives.')],
       [L('Preglej vrečo soli vzhodno od Krpana','Inspect the salt sack east of Krpan'),L('Vreča soli je ob cesti. Zakrpaj jo in se vrni h Krpanu.','The salt sack is by the road. Mend it and return to Krpan.')],
       [L('Vrni se h Krpanu na Vrh','Return to Krpan in Vrh'),L('Vreča je spet cela. Zdaj jo lahko naložim na kobilo.','The sack is mended. Now I can load it onto the mare.')]],
      L('Na robu ceste najdeš strgano vrečo. Sol se razsipa po tleh. Bliža se mitničar. Kako boš popravil vrečo, ne da bi opazil sol?','You find the torn sack by the road. Salt spills out as the toll keeper approaches. How will you mend it without him spotting the salt?'),
      [L('Vrečo skrijem pod ponjavo in jo zašijem.','Hide the sack under the tarp and sew it up.'),L('Vrečo zašiješ. V blatu vidiš samo odtise Krpanovih škornjev. Je res dvignil kar celo kobilo? Vrni se h Krpanu na Vrh.','You sew up the sack. Only Krpan’s bootprints mark the mud. Did he lift the whole mare? Return to Krpan in Vrh.')],
      [L('Med šivanjem mitničarja vprašam o kočiji.','Ask about the coach while sewing.'),L('»Krpan je kar dvignil kobilo in jo odnesel s ceste!« Med pripovedovanjem mitničar spregleda sol. Vrečo zašiješ. Vrni se h Krpanu.','“Krpan picked up his mare and carried her off the road!” The toll keeper is too busy talking to notice the salt. You finish sewing. Return to Krpan.')],
      [L('Seveda sem jo dvignil. S tovorom vred! Hvala za popravilo. Vzemi tri zaponke za kovača Borislava.','Of course I lifted her. Cargo and all! Thanks for mending the sack. Take three buckles for Borislav the smith.'),L('Še dobro, da mitničar tako rad govori! Hvala za popravilo. Vzemi dva hlebca in tri zaponke za kovača Borislava.','Good thing the toll keeper loves a story! Thanks for mending the sack. Take two loaves and three buckles for Borislav the smith.')]),
    chapter('klepec',36,'defence',L('Osilniška dolina · pripoved ob Kolpi in Čabranki','Osilnica · a tale of the Kolpa and Čabranka'),
      L('Po osilniškem izročilu je pastir Peter pred soncem zasenčil spečo vilo. V zahvalo mu je podarila moč, s katero je lahko izruval drevo.','In the Osilnica version, Peter shades a sleeping fairy with branches. She grants him the strength to uproot a tree.'),
      [[L('Ob Kolpi poišči Petra Klepca','Find Peter Klepec beside the Kolpa'),L('Pastirji se mi smejijo, ker sem šibek. Pod hruško na jugozahodu spi dekle na soncu. Pojdi tja in mi pomagaj narediti senco iz vej.','The shepherds laugh at me for being weak. A girl is asleep in the sun by the pear tree to the southwest. Meet me there and help me shade her with branches.')],
       [L('Pomagaj Petru pri hruški','Help Peter at the pear tree'),''],
       [L('Vrni se k Petru na pašnik','Return to Peter in the pasture'),L('Vila mi je podarila moč.','The fairy gave me strength.')]],
      L('S Petrom naredita senco iz vej. Ko se dekle zbudi, spoznata, da je vila. V zahvalo Petru podari veliko moč. Kako naj jo preizkusi?','You shade the girl with branches. She wakes and reveals she’s a fairy. She grants Peter great strength. How should he test it?'),
      [L('Dokaži pastirjem, da si močan.','Show the shepherds how strong you are.'),L('Peter z eno roko izruva hruško. Pastirja se nehata smejati. Vrni se k Petru na pašnik.','Peter pulls the pear tree out of the ground with one hand. The shepherds stop laughing. Return to Peter in the pasture.')],
      [L('Dvigni tram in reši jagnje.','Lift the beam and save the lamb.'),L('Peter z eno roko dvigne tram in z drugo reši jagnje. Vrni se k njemu na pašnik.','Peter raises the beam with one hand and frees the lamb with the other. Return to the pasture.')],
      [L('Hruško sem že posadil nazaj. Naj ti pokažem, kako z enim zamahom sekire opraviš delo dveh.','I’ve planted the tree again. Let me show you how to make one axe swing count for two.'),L('Jagnje je spet pri materi. Vzemi kruh. Pokazal ti bom še, kako učinkoviteje sekati les.','The lamb is back with its mother. Take some bread. I’ll teach you how to chop wood more efficiently.')]),
    chapter('ajdovska',54,'spirit',L('Vršič · severna stena Prisanka','Vršič · north face of Prisank'),
      L('Ajdovska deklica je vodila popotnike čez Vršič v Trento. Novorojencu je napovedala, da bo ustrelil Zlatoroga. Sestre so jo preklele in okamnela je v steni Prisanka.','The giant girl guided travellers over Vršič into Trenta. She foretold that a newborn would shoot Zlatorog. Her sisters cursed her and she turned to stone on Prisank.'),
      [[L('Na Vršiču poišči vodnika','Find the guide at Vršič'),L('Ajdovska deklica je nekoč vodila ljudi v Trento. Zdaj je okamnela v steni Prisanka. Stopi do skale vzhodno od tu in ji prisluhni.','The giant girl once guided travellers to Trenta. Now she is trapped in the rock face of Prisank. Approach the cliff east of here and listen.')],
       [L('Prisluhni deklici v steni Prisanka','Listen to the girl in the cliff'),''],
       [L('Vrni se k vodniku na Vršič','Return to the guide at Vršič'),L('Še vedno nam pomaga najti pot.','She still guides us.')]],
      L('Iz stene spregovori deklica. »Napovedala sem, da bo lovec ustrelil Zlatoroga. Sestre so me zato spremenile v kamen. Kaj želiš izvedeti?«','The girl speaks from the rock. “I foretold that a hunter would shoot Zlatorog. My sisters turned me to stone for it. What do you want to know?”'),
      [L('Kako pridem v Trento?','How do I reach Trenta?'),L('»Sledi kamnitim možicem čez prelaz.« Ko se ozreš, opaziš prvo znamenje. Vrni se k vodniku na Vršič.','“Follow the cairns over the pass.” You see the first marker. Return to the guide at Vršič.')],
      [L('Kaj se je zgodilo z Zlatorogom?','What happened to Zlatorog?'),L('»Ko je pojedel triglavsko rožo, se mu je rana zacelila.« Povej vodniku na Vršiču, kaj si slišal.','“A Triglav rose healed his wound when he ate it.” Tell the guide at Vršič what you heard.')],
      [L('Deklica ti je pokazala pot belih žen. Če boš pri Ladi iskal zvonček, ji povej, da poznaš pot. Ne bo ti treba nabirati rož.','She showed you the White Women’s path. When looking for the bell, tell Lada you know the way to skip the flowers.'),L('Poznaš skrivnost belih žen. Pri Ladi lahko zdaj izbereš pot v Velesovo jamo brez nabiranja rož.','You know the secret of the White Women. At Lada’s, you can now go straight to Veles’s cave without gathering flowers.')]),
    chapter('veronika',45,'spirit',L('Celjski grofje · grad Ojstrica pri Vranskem','Counts of Celje · Ojstrica Castle near Vransko'),
      L('Veronika Deseniška je bila druga žena Friderika II. Celjskega. Po oprostitvi obtožbe čarovništva je bila zaprta in umorjena na Ojstrici. Prepis in pisar sta del igre.','Veronika was the second wife of Frederick II of Celje. Despite her acquittal she was imprisoned and killed at Ojstrica. The copy and scribe are fictional.'),
      [[L('Pod Ojstrico poišči celjskega pisarja','Find the scribe below Ojstrica'),L('Veroniko Deseniško so obtožili čarovništva. Pri grajskih vratih sem pustil prepis sodbe. Poišči ga in preveri, kaj je odločilo sodišče.','Veronika was accused of witchcraft. I left a copy of the verdict at the castle gate. Find it and read the court’s decision.')],
       [L('Preberi sodbo pri grajskih vratih','Read the verdict at the castle gate'),''],
       [L('Vrni se k pisarju pod Ojstrico','Return to the scribe below Ojstrica'),L('Zdaj poznaš resnico o Veroniki.','Now you know the truth about Veronika.')]],
      L('Sodišče je Veroniko oprostilo. Pozneje so jo na Ojstrici kljub temu umorili. Kako boš ohranil dokaz o njeni nedolžnosti?','The court acquitted Veronika. She was later murdered at Ojstrica. How will you preserve proof of her innocence?'),
      [L('Sodbo preberem ljudem pred gradom.','Read the verdict to the crowd.'),L('Ljudje slišijo, da je bila Veronika nedolžna. Vrni se k pisarju in mu povej, da si sodbo prebral na glas.','The crowd hears that Veronika was innocent. Tell the scribe you read the verdict aloud.')],
      [L('Izvod pošljem v samostan v Jurkloštru.','Send a copy to the monastery in Jurklošter.'),L('Menih odnese sodbo v samostan. Sporoči pisarju, da je prepis na varnem.','A monk takes the verdict to the monastery. Tell the scribe the copy is safe.')],
      [L('Slišal sem jih. Zdaj cela vas ve, da je bila Veronika nedolžna.','I heard them. The whole village knows Veronika was innocent.'),L('V samostanu bodo sodbo dobro varovali. Vzemi kruh za pot.','The monastery will keep the verdict safe. Take some bread for the road.')]),
    chapter('savica',42,'spirit','France Prešeren · Krst pri Savici',
      L('Po porazu pri Ajdovskem gradcu v Bohinju se Črtomir ob Savici sreča z Bogomilo. Za njegovo življenje se je zaobljubila Bogu. Črtomir sprejme krst in njuni poti se razideta.','Following defeat at Ajdovski gradec in Bohinj, Črtomir meets Bogomila at Savica. She has vowed herself to God to save him. He accepts baptism and they part.'),
      [[L('V Bohinju poišči ribiča','Find the fisherman in Bohinj'),L('Po bitki je Črtomir ob slapu Savica še zadnjič srečal Bogomilo. Pojdi do tolmuna pod slapom in prisluhni njunemu pogovoru.','After the battle, Črtomir met Bogomila for the last time at Savica Falls. Go to the pool below the falls and listen to their conversation.')],
       [L('Pri tolmunu pod Savico prisluhni vodi','Listen by the pool below Savica Falls'),''],
       [L('Vrni se k ribiču v Bohinj','Return to the fisherman in Bohinj'),L('Zaobljuba je spremenila življenje obeh.','The vow changed both their lives.')]],
      L('Skozi šum vode zaslišiš Črtomirja in Bogomilo. On se je vrnil iz bitke. Ona je medtem dala zaobljubo. Komu boš prisluhnil?','You hear Črtomir and Bogomila through the roar of the falls. He has returned from battle. She has made a vow. Who will you listen to?'),
      [L('Prisluhnem Bogomili.','Listen to Bogomila.'),L('Bogomila je obljubila, da bo življenje posvetila Bogu, če Črtomir preživi. Zato ne more ostati z njim. Povej to ribiču.','Bogomila promised to devote her life to God if Črtomir survived. She cannot stay with him. Tell the fisherman.')],
      [L('Prisluhnem Črtomirju.','Listen to Črtomir.'),L('Črtomir sprejme krst. Bogomila ostane zvesta zaobljubi in njuni poti se razideta. Vrni se k ribiču.','Črtomir accepts baptism. Bogomila keeps her vow and they part. Return to the fisherman.')],
      [L('Tudi Povodni mož spoštuje obljube. Če mu ob rečnem oltarju obljubiš novega varuha, ti bo dal biser brez boja.','The River Man honours promises too. Pledge to find a keeper at the river altar and he’ll give you the pearl without a fight.'),L('Črtomir se je namesto za boj odločil za besedo. Pri rečnem oltarju lahko tudi ti obljubiš novega varuha in dobiš biser brez boja.','Črtomir chose words over battle. At the river altar, you too can promise a new keeper and receive the pearl without fighting.')]),
    chapter('iztok',40,'combat','Fran Saleški Finžgar · Pod svobodnim soncem',
      L('Iztok in pevec Radovan se od Donave odpravita proti Bizancu. Iztok hoče spoznati vojaško znanje nasprotnikov. Straža ob vzhodni meji je prizor iz njegovega pripovedovanja.','Iztok and the bard Radovan set out from the Danube for Byzantium to study their enemy’s tactics. The frontier watch stages a scene from his account.'),
      [[L('Poišči Iztoka vzhodno od Zvezdograda','Find Iztok east of Zvezdograd'),L('Na poti v Bizanc sva z Radovanom opazovala menjavo straže. Pojdi do roga severno od tu. Opazuj stražarje in odkrij, kdaj popusti njihova obramba.','Radovan and I studied the changing of the guard on our way to Byzantium. Go to the horn north of here. Watch the guards and find a gap in their defence.')],
       [L('Pri rogu opazuj menjavo straže','Watch the guard change by the horn'),''],
       [L('Povej Iztoku, kaj si opazil','Report back to Iztok'),L('Zdaj vem, kdaj lahko napademo.','Now I know when to strike.')]],
      L('Ko se oglasi rog, se prva vrsta umakne. Druga še ni dvignila ščitov. Kaj boš svetoval Iztoku?','The horn sounds. The first rank steps back before the second has raised its shields. What advice will you give Iztok?'),
      [L('Napadi med menjavo.','Strike during the change.'),L('Tri utripe traja, da se ščiti spet staknejo. Vrni se k Iztoku in mu povej, kdaj naj napade.','The shields take three heartbeats to close the gap. Return to Iztok and tell him when to attack.')],
      [L('Obidi stražo po stranski poti.','Slip around the flank.'),L('Med menjavo straže je stranska pot prazna. Vrni se k Iztoku in mu povej za prehod.','The side path is clear during the change. Tell Iztok about the passage.')],
      [L('Prav imaš. Tudi v boju počakaj, da nasprotnik spusti obrambo. Ko se pokaže zelena oznaka, udari nazaj.','Exactly. In battle too, wait for the enemy to drop their guard. Strike back when you see green.'),L('Tako lahko obidemo stražo. Če te vseeno napadejo, odbij udarec. Ko se pokaže zelena oznaka, udari nazaj.','That lets us pass unseen. If you do get attacked, parry the blow and counter when you see green.')])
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
