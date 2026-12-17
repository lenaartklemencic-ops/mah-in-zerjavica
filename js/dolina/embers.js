// The same chapter, target and action drive the journal, map, compass and live HUD.
// Keep quest numbers, truce and tale IDs stable for pre-Embers save slots.
Dolina.embers=function(G,ops){
  const $=id=>document.getElementById(id),s=()=>G.state,story=()=>s().embers;
  const {speak,choose,save,refresh,emit,notify,advance,gain,ceremony}=ops;
  const en=Dolina.i18n.en,L=(sl,eng)=>en?eng:sl,key=Dolina.journey.name;
  const title=L('Zadnja žerjavica','The Last Ember');
  const chapters=[
    [L('Poišči Mino','Find Mina'),0,9],
    [L('Minin zvonček','Mina’s bell'),9,13],
    [L('Ključ za verigo','The key to the chain'),13,16],
    [L('Perunov grom','Perun’s thunder'),16,20],
    [L('Povodni mož','The River Man'),20,25],
    [L('Vrnitev domov','Homecoming'),25,26]
  ];
  const plot=[
    L('Ko je reka poplavila vas, je tvoja sestra Mina stekla k mostu. Domov se ni vrnila.','When the river flooded the village, your sister Mina ran to the bridge. She never came home.'),
    L('Našel si jeziček Mininega zvončka. Lada ti bo pomagala najti še drugi del, da boš lahko poklical Mino.','You found the clapper of Mina’s bell. Lada can help you find the rest so you can call Mina.'),
    L('Mina je priklenjena na zapornico pod mlinom. Kovač Borislav zna narediti ključ.','Mina is chained to the sluice under the mill. Borislav the smith can make a key.'),
    L('Ključ je skovan, a še nima zobcev. Radovan jih lahko vreže s Perunovo strelo.','Your key still needs teeth. Radovan can cut them with Perun’s lightning.'),
    L('Mina se je rešila verige. Povodni mož je ne spusti na breg, dokler mu ne najdeš drugega varuha zapornice.','Mina is free of her chain. The River Man won’t let her ashore until you find someone to guard the sluice.'),
    L('Z biserom lahko pokličeš Mino domov. Odločiti se moraš, kdo bo odslej varoval vas pred poplavami.','Call Mina home with the pearl. Choose who will guard the village against floods.')
  ];
  const epilogue={
    watch:L('Mina je doma. Kot novi varuh bregov imaš 25 dodatnih življenjskih točk.','Mina is home. As keeper of the shores you have 25 extra health.'),
    share:L('Mina je doma. Vaščani se izmenjujejo pri zapornici. Urok Kresnica zdaj porabi 15 mane.','Mina is home. The villagers take turns at the sluice. Firefly now costs 15 mana.'),
    accord:L('Mina je doma. Zapornico stražijo goblini. Imaš 15 dodatnih življenjskih točk, Kresnica pa porabi 15 mane.','Mina is home. The goblins guard the sluice. You gained 15 health, and Firefly now costs 15 mana.')
  };
  const names={minaRibbon:L('Minin trak','Mina’s ribbon'),axle:L('Prevrnjeni voz','Overturned cart')};
  function restore(){
    const a=s();
    if(!a.embers)a.embers={};
    const b=story();
    if(a.quest>0)b.heard=true;
    if(a.quest>1||a.quest===1&&a.truce==='road')b.bridge=true;
    // The old dye errand followed the same two conversations. Keep the materials
    // and give returning players the bait those conversations now award.
    if(a.quest===3||a.quest===4){
      a.inventory.banner=1;a.truce='loaf';a.quest=5;b.oldErrand=true
    }
    if(a.quest===8)a.quest=9;
    if(a.quest===25&&b.ending&&!epilogue[b.ending])delete b.ending;
    if(a.quest===0&&!b.heard&&a.scene==='world'&&Math.hypot(a.x-17*32,a.y-57*32)<10){a.dir=-Math.PI/2;a.x=16.03*32}
    if(a.quest===5&&a.inventory.banner&&!a.truce)a.truce='loaf'
  }
  const done=()=>!!story()?.ending;
  const chapter=()=>Math.max(0,chapters.findIndex(c=>s().quest<c[2]));
  const gift=()=>['share','accord'].includes(story()?.ending);
  const sceneName=id=>G.npcs.find(n=>n.id===id)?.name||names[id]||id;
  function showStart(){
    if(!story()||s().quest!==0||s().track||s().scene!=='world')return;
    const ribbon=G.lore.known('minaRibbon');
    if(story().heard||story().introduced||!ribbon||Math.hypot(s().x-ribbon.x,s().y-ribbon.y)>4*G.T)return;
    story().introduced=true;
    const note=$('firstVoice');
    note.textContent=L('Ob ognju leži Minin rdeči trak.','Mina’s red ribbon lies by the fire.')+'  ['+key('e')+']';
    note.classList.add('heard');
    emit(ribbon.x,ribbon.y,'#ffc471',10)
  }
  function opening(){
    const fresh=s().quest===0&&!story().heard;
    $('continueBtn').textContent=fresh?L('Poišči Mino','Find Mina'):L('Nadaljuj pot','Continue');
    $('premise').textContent=fresh?plot[0]:done()?epilogue[story().ending]:clue();
    if(fresh){
      $('loadingScreen').querySelector('h2').textContent=title;
      $('loadingTip').textContent=L('Mina se ni vrnila z mostu. Najprej poberi njen rdeči trak ob vaškem ognju.','Mina never came back from the bridge. First, pick up her red ribbon by the village fire.')
    }
  }
  const at=(id,label)=>{const o=G.lore.known(id);return {id,x:o.x,y:o.y,label}};
  function main(base){
    const a=s(),b=story(),bag=a.inventory;
    if(!b)return base;
    if(a.quest===0&&!b.heard)return at('minaRibbon',L('Poberi Minin rdeči trak ob ognju','Pick up Mina’s red ribbon by the fire'));
    if(a.quest===1&&!b.bridge)return at('axle',L('Preglej prevrnjeni voz za mostom','Inspect the overturned cart past the bridge'));
    if(a.quest===25&&!done())return at('minaRibbon',L('Pri ognju v vasi pokliči Mino','Call Mina at the village fire'));
    if(a.quest===25)return base;
    const label=({
      0:L('Pokaži trak Miroslavi v vasi','Show the ribbon to Miroslava in the village'),
      1:L('V Rdečem taboru poišči Gromobora','Find Gromobor in the Red Camp'),
      2:L('V Modrem taboru prosi Črnomira za kruh','Ask Črnomir for bread in the Blue Camp'),
      5:L('Pri kolu med taboroma zbudi Bogluga','Wake Boglug at the post between camps'),
      6:L('Premagaj Bogluga','Defeat Boglug'),
      7:L('Nesi jeziček zvončka Miroslavi','Take the bell clapper to Miroslava'),
      9:L('Poišči Lado v Belem gaju','Find Lada in the White Grove'),
      10:L('Naberi mesečnice','Gather moonflowers')+'  '+Math.min(6,bag.flower)+'/6',
      11:L('Odpri skrinjo v Velesovi jami','Open the chest in Veles’s cave'),
      12:L('Nesi zvonček Ladi v Beli gaj','Take the bell to Lada in the White Grove'),
      13:L('V Matjaževem poišči kovača Borislava','Find Borislav the smith in Matjaževo'),
      14:bag.ore<5?L('Izkoplji modro rudo','Mine blue ore')+'  '+bag.ore+'/5':L('Zberi goblinske zaponke','Collect goblin buckles')+'  '+Math.min(3,bag.scrap)+'/3',
      15:L('Nesi rudo in zaponke Borislavu','Take ore and buckles to Borislav'),
      16:L('Nesi ključ žrecu Radovanu','Take the key to Radovan'),
      17:L('Položi ključ na Perunov oltar','Set the key on Perun’s altar'),
      18:L('Premagaj Gromovnika','Defeat the Thunderer'),
      19:L('Vrni se k Radovanu s ključem','Return to Radovan with the key'),
      20:L('Pri mlinu se pogovori z Jaromirom','Talk to Jaromir at the mill'),
      21:bag.wood<3?L('Nasekaj polena','Chop wood')+'  '+bag.wood+'/3':L('Naberi žerjavne gobe','Gather ember caps')+'  '+Math.min(4,bag.mushroom)+'/4',
      22:L('Odnesi les in gobe k rečnemu oltarju','Take logs and mushrooms to the river altar'),
      23:L('Premagaj Povodnega moža','Defeat the River Man'),
      24:L('Pri mlinu pokaži biser Jaromiru','Show Jaromir the pearl at the mill')
    })[a.quest]||base.label;
    const boss=({6:'boglug',18:'gromovnik',23:'povodni'})[a.quest];
    const obj=boss?G.enemies.find(e=>e.id===boss&&!e.dead):G.lore.known(base.id);
    return obj?{x:obj.x,y:obj.y,id:obj.id,label}:{...base,label}
  }
  function step(){
    const a=s(),b=story(),q=a.quest;
    if(q<9)return [q===0?b.heard?1:0:q===1?b.bridge?3:2:q<5?4:q===5?5:6,7];
    if(q===25)return [done()?1:0,1];
    const [,lo,hi]=chapters[chapter()];return [q-lo,hi-lo]
  }
  function clue(){
    const a=s(),q=a.quest,b=story();
    if(q===0)return b.heard?L('Miroslava je šla z Mino k mostu. Pokaži ji trak in jo vprašaj, kje je nazadnje videla Mino.','Miroslava went to the bridge with Mina. Show her the ribbon and ask where she last saw your sister.'):plot[0];
    if(q===1)return b.bridge?L('Voznik je videl, kako je Boglug pogoltnil jeziček Mininega zvončka. Gromobor ve, kje je Boglug.','The driver saw Boglug swallow the clapper of Mina’s bell. Gromobor knows where to find him.'):L('Z Mininim zvončkom lahko prikličeš sestro. Voznik pri mostu je videl, kam je padel.','You can call Mina with her bell. The driver at the bridge saw where it fell.');
    if(q===2)return L('Boglug spi pri kolu med taboroma. Zbudi ga lahko le vonj po Črnomirovem sveže pečenem kruhu.','Boglug is asleep at the post between the camps. Only the smell of Črnomir’s freshly baked bread can wake him.');
    if(q===5)return L('Če Boglugu ponudiš kruh, bo izkašljal jeziček Mininega zvončka.','Offer Boglug the loaf and he’ll cough up the bell clapper.');
    if(q===6)return L('Pri Boglugu je srebrni jeziček. Brez njega zvonček ne zazvoni.','Boglug has the silver clapper. The bell needs it to ring.');
    if(q===7)return L('Miroslava ve, kdo zna popraviti Minin zvonček.','Miroslava knows who can mend Mina’s bell.');
    if(q===9&&a.inventory.bell)return L('Oba dela zvončka že imaš. Lada ju lahko sestavi.','You already have both pieces of the bell. Lada can put it together.');
    if(q===9)return L('Lada ve, kje je drugi del Mininega zvončka.','Lada knows where to find the rest of the bell.');
    if(q===10)return L('Mesečnice svetijo ponoči. Oznaka kaže najbližjo rožo.','Moonflowers glow at night. The marker shows the nearest flower.');
    if(q===11)return L('V skrinji na koncu rovov je drugi del zvončka.','The chest at the end of the tunnels holds the rest of the bell.');
    if(q===12)return L('Ko bo zvonček spet zazvonil, boš lahko govoril z Mino.','When the bell rings again, you’ll be able to speak to Mina.');
    if(q===14)return a.inventory.ore>=5?L('Zaponke dobiš od goblinov ali za pomoč Krpanu.','Loot goblins or help Krpan to get buckles.'):L('Borislav za ključ potrebuje pet kosov rude in tri zaponke.','Borislav needs five pieces of ore and three buckles for the key.');
    if(q===15)return L('Zbral si vse, kar kovač potrebuje za ključ.','You have everything the smith needs.');
    if(q===17)return L('Ko se dotakneš oltarja, bo napadel Gromovnik.','Touching the altar will wake the Thunderer. Be ready to fight.');
    if(q===18)return L('Umakni se pred zamahom in udari, ko je varuh ranljiv.','Dodge the swing and strike while the guardian is exposed.');
    if(q===19)return L('Radovan lahko zdaj dokonča ključ in odklene verigo.','Radovan can finish the key and unlock the chain.');
    if(q===21)return L('Za daritev potrebuješ tri polena in štiri žerjavne gobe.','The offering requires three logs and four ember caps.');
    if(q===22)return b.debt||a.tales.savica>=3?L('Povodnemu možu lahko obljubiš, da boš poskrbel za stražo.','You can promise the River Man to arrange a new guard.'):L('Pripravi se na boj. Povodni mož varuje biser.','Get ready to fight. The River Man guards the pearl.');
    if(q===23)return L('Z njegovim biserom boš Mino lahko pripeljal na breg.','His pearl will bring Mina ashore.');
    if(q===24)return L('Jaromir ti bo povedal, kako z biserom prikličeš Mino.','Jaromir can show you how to call Mina with the pearl.');
    return plot[chapter()]
  }
  function guidance(){
    const a=s(),q=a.quest,b=story(),e=key('e'),bag=a.inventory;
    if(a.ride)return key('q')+L('  Pristani pri cilju','  Land near your goal');
    if([6,18,23].includes(q)||G.player.lock)return key('shift')+L(' Obramba  ·  ',' Parry  ·  ')+key('f')+L(' Protinapad',' Counter');
    if(q===0&&!b.heard)return e+L('  Poberi trak','  Take ribbon');
    if(q===0)return e+L('  Pokaži trak','  Show ribbon');
    if(q===1&&!b.bridge)return Math.hypot(a.x-60.5*32,a.y-50.4*32)<55?e+L('  Preglej voz','  Inspect cart'):a.x<54*32?L('Skozi Kresnikovo na vzhod','East through Kresnikovo'):L('Voz je na vzhodnem bregu','Cart on the east bank');
    if(q===1)return L('Sledi rdečim zastavam','Follow the red banners');
    if(q===2)return L('Sledi modrim zastavam','Follow the blue banners');
    if(q===5)return e+L('  Izberi kruh ali boj','  Choose bread or combat');
    if(q===14&&bag.ore<5||q===21&&bag.wood<3)return key(q===14?'4':'5')+(q===14?L('  Kramp','  Pickaxe'):L('  Sekira','  Axe'))+L('   ·   Drži ','   ·   Hold ')+e;
    if(q===14)return key('f')+L('  Napad    ·    ','  Attack    ·    ')+e+L('  Poberi','  Collect');
    if(q===10||q===21)return e+L('  Naberi','  Gather');
    if(q===11)return e+L('  Vstopi v jamo','  Enter cave');
    if([17,22].includes(q))return e+L('  Uporabi oltar','  Use altar');
    if(q===25)return e+L('  Uporabi biser','  Use the pearl');
    return e+L('  Pogovor','  Talk')
  }
  function next(n,fields={}){
    Object.assign(story(),fields);s().track=null;
    emit(s().x,s().y,'#ffc677',18);advance(n)
  }
  function reply(id,text,fn){speak(sceneName(id),[text],fn)}
  function award(n,skill,xp,loot,description){
    const a=s(),j=chapter();
    if(loot)G.adventure.grant(loot);
    a.quest=n;a.track=null;
    gain(skill,xp);refresh();save();GameAudio.play('quest');
    ceremony(L('KONČANO POGLAVJE','CHAPTER COMPLETE')+'  '+(j+1)+' / 6',chapters[j][0],
      description+'  ·  +'+xp+' XP\n\n'+L('Sledi  ·  ','Next  ·  ')+G.questTarget().label)
  }
  function finish(type){
    if(done())return;
    const a=s(),extra={watch:25,share:0,accord:15}[type];
    story().ending=type;a.maxHp+=extra;a.hp=a.maxHp;a.mana=100;a.track=null;
    emit(G.camp.x,G.camp.y,'#ffd678',60);GameAudio.play('quest');
    refresh();save();
    ceremony(L('KONEC GLAVNE ZGODBE  ·  6 / 6','MAIN STORY COMPLETE  ·  6 / 6'),title,epilogue[type]+'\n\n'+
      L('Naslednji cilj  ·  ','Next  ·  ')+Dolina.i18n.t(G.questTarget().label),L('Ostani v dolini','Stay in the valley'))
  }
  function finale(){
    GameAudio.play('knock');
    const a=s(),b=story();
    const options=[
      [L('Sam bom stražil zapornico.','I’ll guard the sluice.'),L('Varuh  ·  +25 življenjskih točk','Keeper  ·  +25 health'),()=>reply('Mina',L('Hvala, brat. Zjutraj ti prinesem zajtrk k zapornici. Danes pa greva skupaj domov.','Thank you, brother. I’ll bring you breakfast at the sluice tomorrow. Tonight we go home together.'),()=>finish('watch'))],
      [L('Vsaka hiša naj prevzame eno stražo.','Each household can take a turn.'),L('Vaška straža  ·  Kresnica stane 15 mane','Village watch  ·  Firefly costs 15 mana'),()=>reply('Mina',L('Poglej, pri vsaki hiši so prižgali luč. Vsa vas bo pomagala! Končno grem lahko domov.','Look, a light in every window. The whole village will help! I can finally go home.'),()=>finish('share'))]
    ];
    if(a.truce==='peace'&&b.witness)options.push([L('Goblini nama dolgujejo uslugo. Naj stražijo oni.','The goblins owe us a favour. Let them guard it.'),L('Premirje  ·  +15 življenjskih točk, Kresnica stane 15 mane','Truce  ·  +15 health, Firefly costs 15 mana'),()=>reply('Mina',L('Gromobor bo stražil do polnoči, Črnomir pa do zore. Boglug že spi na zapornici. Greva domov!','Gromobor takes the first watch, Črnomir the second. Boglug is already asleep on the sluice. Let’s go home!'),()=>finish('accord'))]);
    choose('Mina',L('Biser me je pripeljal do brega. Da vas ne poplavi, mora nekdo ves čas paziti na zapornico. Kdo bo prevzel mojo stražo?','The pearl brought me ashore. Someone has to watch the sluice day and night to prevent another flood. Who’ll take my place?'),options)
  }
  function use(t){
    if(!t||s().scene!=='world')return false;
    const a=s(),q=a.quest,b=story(),id=t.o?.id;
    const say=(text,fn)=>reply(id,text,fn);
    const ask=(text,...options)=>choose(sceneName(id),text,options);
    const onward=(n,fields)=>()=>next(n,fields);
    if(id==='minaHome'&&done()){
      const lines={
        watch:L('Sedi k meni. Stražo prevzamem do sončnega zahoda. Tvoj kruh je še topel.','Sit with me. I’ll watch until sundown. Your bread is still warm.'),
        share:L('Včeraj mi je mali sosed prinesel žerjavico v jušni žlici. Pravi, da je zdaj on na vrsti.','The boy next door brought me an ember in a soup spoon. His turn, he says.'),
        accord:L('Slišiš trkanje? Zdaj se tako pozdravljajo na mostu. Še Boglug poskuša, kar z repom.','Hear the knocking? That’s how they greet each other at the bridge now. Even Boglug tries, with his tail.')
      };
      reply('Mina',lines[b.ending])
    }else if(id==='minaRibbon'){
      if(q===25&&!done())finale();
      else if(q===0&&!b.heard){
        $('firstVoice').classList.remove('heard');
        ask(L('V traku sta dva majhna vozla in en velik. Ko sta se z Mino kot otroka izgubila v gozdu, sta se našla s trkanjem v tem ritmu.','Two small knots, then a large one. As children, you and Mina would tap that rhythm on tree trunks to find each other in the woods.'),
          [L('Vzamem trak in potrkam po polenu.','Take the ribbon and tap on a log.'),L('Zapomniš si Minin znak','Remember Mina’s signal'),()=>{GameAudio.play('knock');reply('Kresnik',L('Dvakrat na kratko, enkrat na dolgo. Nihče ne odgovori. Miroslava je šla z Mino k mostu. Pokazal ji bom trak.','Two short taps, one long. No answer. Miroslava went to the bridge with Mina. I’ll show her the ribbon.'),onward(0,{heard:true,signal:true}))}],
          [L('Vzamem trak in ga ogrejem nad ognjem.','Take the ribbon and warm it over the fire.'),L('Zaščita za tri udarce','Protection for three hits'),()=>reply('Kresnik',L('Mina mi je vedno grela dlani, ko sva prišla iz gozda. Zdaj jo moram najti. Miroslava je šla z njo k mostu. Pokazal ji bom trak.','Mina always warmed my hands when we came back from the woods. I have to find her. Miroslava went to the bridge with her. I’ll show her the ribbon.'),()=>{a.prayer=Math.max(a.prayer||0,3);next(0,{heard:true,guard:true})})])
      }else say(done()?epilogue[b.ending]:clue());
    }else if(id==='mira'&&q===0){
      if(!b.heard)say(L('Z Mino sva šli do mostu. Ko sem se vrnila, sem ob vaškem ognju opazila njen rdeči trak. Prinesi mi ga.','Mina and I went to the bridge. On my way back I spotted her red ribbon by the village fire. Bring it to me.'));
      else ask(L('Minin trak! Pri mostu mi je rekla, da mora zapreti zapornico pri mlinu. Takrat ji je z vratu padel srebrni zvonček. Če pozvoniš z njim, te bo slišala, kjer koli je.','Mina’s ribbon! At the bridge she told me she was going to close the mill sluice. Her silver bell slipped from her neck. Ring it and she’ll hear you wherever she is.'),
        [L('Zakaj je šla sama k mlinu?','Why did she go to the mill alone?'),L('Izveš za obljubo Povodnemu možu','Learn about her promise to the River Man'),()=>say(L('Povodnemu možu je obljubila, da bo stražila zapornico, če prizanese vasi. Voznik je videl, kam je padel zvonček. Pojdi na vzhod skozi Kresnikovo. Takoj za mostom poišči prevrnjeni voz.','She promised the River Man she’d guard the sluice if he spared the village. A driver saw where the bell fell. Head east through Kresnikovo. Look for an overturned cart just past the bridge.'),onward(1,{debt:true}))],
        [L('Mi daš kaj za na pot?','Can you spare some food for the road?'),L('Dobiš dva hlebca','Get two loaves'),()=>say(L('Vzemi kruh za na pot. Voznik je videl, kam je padel zvonček. Pojdi na vzhod skozi Kresnikovo. Takoj za mostom poišči prevrnjeni voz.','Take some bread for the road. A driver saw where the bell fell. Head east through Kresnikovo. Look for an overturned cart just past the bridge.'),()=>{a.inventory.bread+=2;next(1)})])
    }else if(id==='axle'){
      if(q===1&&!b.bridge){
        const clue=b.signal;
        if(clue)GameAudio.play('knock');
        ask(L('Pod prevrnjenim vozom je ujet goblin. »Pomagaj! Videl sem, kaj se je zgodilo z Mininim zvončkom.«','A goblin is pinned under the cart. “Help! I saw what happened to Mina’s bell.”'),
          [clue?L('Potrkam. Na tretji trk skupaj dvigneva voz.','Knock. Lift the cart together on the third knock.'):L('Sam dvignem voz in izvlečem goblina.','Lift the cart and pull the goblin free.'),
            clue?L('Minin znak  ·  reši voznika brez poškodb','Mina’s signal  ·  rescue the driver safely'):L('Reši voznika  ·  izgubiš do 12 življenjskih točk','Rescue the driver  ·  lose up to 12 health'),
            ()=>reply(L('Voznik','Driver'),L('Hvala! Zvonček se je razbil. Reka je odnesla en del, srebrni jeziček pa je pogoltnil Boglug. Po cesti pojdi na vzhod v Rdeči tabor. Moj oče Gromobor ve, kje je Boglug.','Thank you! The bell broke. The river carried off one piece, and Boglug swallowed the silver clapper. Follow the road east to the Red Camp. My father Gromobor knows where Boglug is.'),()=>{if(!clue)a.hp=Math.max(1,a.hp-12);a.truce='rescued';next(1,{bridge:true,witness:true})})],
          [L('Pokličem stražo na pomoč.','Call the guards.'),L('Voznika rešijo stražarji','The guards rescue the driver'),()=>say(L('Stražarja dvigneta voz. Voznik ti zakliče. »Zvonček se je razbil! Reka je odnesla en del, jeziček pa je pogoltnil Boglug. Pojdi na vzhod v Rdeči tabor. Moj oče Gromobor ve, kje je Boglug.«','The guards lift the cart. The driver calls, “The bell broke! The river took one piece and Boglug swallowed the clapper. Go east to the Red Camp. My father Gromobor knows where Boglug is.”'),()=>{a.truce='road';next(1,{bridge:true})})])
      }else say(L('V lesu je še vedno zagozden košček rdečega blaga.','A scrap of red cloth is still caught in the wood.'))
    }else if(id==='grub'&&q===1){
      if(!b.bridge)say(L('Moj sin bi se moral že vrniti. Poišči njegov prevrnjeni voz na vzhodnem bregu pri mostu.','My son is late. Check his overturned cart on the east bank by the bridge.'));
      else ask(b.witness?L('Rešil si mojega sina. Boglug spi pri Zbornem kolu med taboroma. Jeziček Mininega zvončka se mu je zataknil v grlu.','You saved my son. Boglug sleeps at the banner post between the camps. The clapper from Mina’s bell is stuck in his throat.'):L('Stražarji so pripeljali mojega sina. Boglug spi pri Zbornem kolu med taboroma. Jeziček Mininega zvončka se mu je zataknil v grlu.','The guards brought my son back. Boglug sleeps at the banner post between the camps. The clapper from Mina’s bell is stuck in his throat.'),
        [L('Kako mu pomagam?','How can I help him?'),L('Izveš, kako se izogneš boju','Learn how to avoid a fight'),()=>say(L('Zbudi ga samo vonj po Črnomirovem sveže pečenem kruhu. Ko Boglug ugrizne vanj, bo izkašljal jeziček. Pojdi jugovzhodno v Modri tabor in prosi Črnomira za hlebec.','Only the smell of Črnomir’s fresh bread will wake him. One bite and Boglug will cough up the clapper. Go southeast to the Blue Camp and ask Črnomir for a loaf.'),()=>{a.truce='cloth';next(2,{teeth:true})})],
        [L('Kaj če me Boglug napade?','What if Boglug attacks?'),L('Zaščita za tri udarce','Protection for three hits'),()=>say(L('Ta urok ublaži tri udarce. Najprej pa poskusi s kruhom. Pojdi jugovzhodno v Modri tabor in prosi Črnomira za hlebec.','This spell softens three blows. Try offering bread first. Go southeast to the Blue Camp and ask Črnomir for a loaf.'),()=>{a.truce='cloth';a.prayer=Math.max(3,a.prayer||0);next(2)})])
    }else if(id==='nib'&&q===2){
      say(L('Vzemi hlebec in pojdi do Zbornega kola med taboroma. Tam spi Boglug. Ponudi mu kruh, da bo izkašljal jeziček zvončka.','Take this loaf to the banner post between our two camps. Boglug sleeps there. Offer him the bread so he’ll cough up the clapper.'),()=>{a.inventory.banner=1;a.truce='loaf';next(5)})
    }else if(t.kind==='standard'&&q===5&&a.truce==='loaf'){
      choose('Boglug',L('»Nekaj se mi je zataknilo v grlu!« Boglug zakašlja in zaslišiš kovinski zven. V roki imaš Črnomirov hlebec.','“Something’s stuck in my throat!” Boglug coughs. You hear metal rattle. You’re holding Črnomir’s loaf.'),[
        [L('Ponudim mu kruh.','Offer him the bread.'),L('Jeziček dobiš brez boja','Get the clapper without fighting'),()=>peace()],
        [L('Napadem Bogluga.','Attack Boglug.'),L('Boj  ·  plen in izkušnje','Fight  ·  loot and experience'),()=>{ops.fight();save()}]
      ])
    }else if(id==='mira'&&q===7){
      const quiet=a.truce==='peace';
      say(quiet?L('Boglug ti je vrnil jeziček! Zdaj potrebuješ še drugi del zvončka. Poišči Lado v Belem gaju. Ona ga zna popraviti.','Boglug gave back the clapper! You still need the rest of the bell. Find Lada in the White Grove. She can mend it.'):L('To je jeziček Mininega zvončka. Še drugi del morava najti. Odnesi jeziček Ladi v Beli gaj. Ona ga zna popraviti.','That’s the clapper of Mina’s bell. We still need the rest. Take the clapper to Lada in the White Grove. She can mend it.'),()=>{
        a.inventory.coin+=80;a.inventory.bread+=2;
        award(9,quiet?'spirit':'combat',900,null,L('80 bakrencev in 2 hlebca','80 coins and 2 loaves'))
      })
    }else if(id==='lada'&&q===9&&a.inventory.bell){
      say(L('V Velesovi jami si že našel zvonček! Jeziček se prilega. Ko ga pritrdim, me še enkrat ogovori, da pokličeva Mino.','You already found the bell in Veles’s cave! The clapper fits. Talk to me again once I’ve fixed it in place and we’ll call Mina.'),onward(12))
    }else if(id==='lada'&&q===9&&a.inventory.flower>=6){
      say(L('Vile so iz reke rešile preostanek zvončka. Spravile so ga v skrinjo v Velesovi jami. S seboj že imaš dovolj mesečnic, da ti osvetlijo pot do nje.','The fairies rescued the rest of the bell and stored it in a chest in Veles’s cave. You already have enough moonflowers to light the way.'),onward(11))
    }else if(id==='lada'&&q===9){
      const knows=a.tales.ajdovska>=3||a.tales.rose>=5;
      ask(L('Vile so iz reke potegnile drugi del zvončka. Spravile so ga v skrinjo v Velesovi jami. Naberi šest mesečnic. Njihovi cvetovi ti bodo svetili v rovih.','The fairies fished the rest of the bell out of the river and put it in a chest in Veles’s cave. Gather six moonflowers to light the tunnels.'),
        [L('Kje rastejo mesečnice?','Where do moonflowers grow?'),L('Naberi šest mesečnic','Gather six moonflowers'),()=>say(L('Najbližjo sem ti označila na zemljevidu. Ko jo pobereš, se bo pokazala naslednja. Nato vstopi v Velesovo jamo in poišči skrinjo.','I’ve marked the nearest flower on your map. Pick one and the marker will move to the next. Then enter Veles’s cave and find the chest.'),onward(10))],
        knows?[L('Poznam pot belih žen. Pojdem naravnost v jamo.','I know the White Women’s path. I’ll enter the cave now.'),L('Preskoči nabiranje rož','Skip gathering flowers'),onward(11,{shortcut:true})]:
        [L('Zakaj potrebujeva zvonček?','Why do we need the bell?'),L('Izveš, kako boš poklical Mino','Learn how to call Mina'),()=>say(L('Ko ga popravim, bo Mina slišala, da jo kličeš. Naberi šest mesečnic. Zemljevid ti kaže najbližjo. Zatem poišči skrinjo v Velesovi jami.','Once I mend it, Mina will hear your call. Gather six moonflowers. Your map shows the nearest one. Then find the chest in Veles’s cave.'),onward(10))])
    }else if(id==='lada'&&q===12){
      reply(L('Mina · glas iz zvončka','Mina · through the bell'),L('Brat, slišim zvonček! Pod mlinom sem se priklenila na zapornico, da me voda ne odnese. Zdaj se ne morem odkleniti. Prosi kovača Borislava v Matjaževem za ključ.','Brother, I can hear the bell! I chained myself to the sluice under the mill so I wouldn’t be swept away. I’m stuck. Ask Borislav in Matjaževo to make a key.'),()=>award(13,'forage',1200,'steelSword',L('Jekleni meč','Steel sword')))
    }else if(id==='bor'&&q===13){
      if(a.inventory.scrap>=3&&a.inventory.ore>=5){
        say(L('Pet kosov modre rude in tri zaponke! Vse imava. Še enkrat se oglasi pri meni, da ti izročim ključ.','Five pieces of blue ore and three buckles! We have everything. Speak to me again to collect the key.'),onward(14))
      }else if(a.inventory.scrap>=3){
        say(L('Zaponke že imaš. Za ključ potrebujem še pet kosov modre rude. S krampom jo izkoplji iz skal in se vrni k meni.','You already have the buckles. I also need five pieces of blue ore. Mine it with your pickaxe, then come back.'),onward(14))
      }else if(a.truce==='peace'){
        ask(L('Jaz sem skoval Minino verigo. Za ključ potrebujem pet kosov modre rude in tri goblinske zaponke. Kje boš dobil zaponke?','I forged Mina’s chain. I need five pieces of blue ore and three goblin buckles for the key. How will you get the buckles?'),
          [L('Zaponke bom poiskal sam.','I’ll find the buckles myself.'),L('Poišči tri zaponke in pet kosov rude','Find three buckles and five ore'),onward(14)],
          [L('Uporabi zaponke s prapora. Goblini nam bodo dovolili.','Use the banner buckles. The goblins won’t mind.'),L('Zahvaljujoč premirju potrebuješ le rudo','The truce means you only need ore'),()=>say(L('Prav. S prapora lahko snamem vse tri zaponke. Ti poskrbi za pet kosov modre rude.','Good idea. I’ll take three buckles from the banner. Bring me five pieces of blue ore.'),()=>{a.inventory.scrap=3;next(14,{clasps:true})})])
      }else say(L('Poznam to verigo. Za ključ mi prinesi pet kosov modre rude in tri goblinske zaponke. Rudo izkoplji s krampom. Zaponke vzemi premaganim goblinom ali pomagaj Krpanu na Vrhu.','I know that chain. Bring me five pieces of blue ore and three goblin buckles. Mine ore with a pickaxe. Loot goblins or help Krpan in Vrh to get buckles.'),onward(14))
    }else if(id==='bor'&&q===15){
      say(L('Ključ je skovan, a manjka mu še nekaj zobcev. Žrec Radovan jih lahko vreže s Perunovo strelo. Odnesi mu ključ.','The key is forged, but it needs teeth. Radovan can cut them with Perun’s lightning. Take the key to him.'),()=>{a.inventory.ore-=5;a.inventory.scrap-=3;award(16,'mining',1500,'blackSword',L('Velesovo rezilo in ključ','Veles’s blade and key'))})
    }else if(id==='radovan'&&q===16){
      say(L('Položi ključ na Perunov oltar severovzhodno od tu. Napadel te bo Gromovnik. Odbij njegov udarec in napadi takoj za tem. Ko ga premagaš, mi prinesi ključ.','Set the key on Perun’s altar northeast of here. The Thunderer will attack. Parry his blow and strike back at once. Bring me the key when you win.'),onward(17))
    }else if(id==='radovan'&&q===19){
      say(L('Strela je vrezala zobce v ključ. Položi ga na Minin zvonček in pozvoni. Slišiš, kako je padla veriga? Pojdi k mlinu in vprašaj Jaromira, ali je Mina že na varnem.','Lightning cut the teeth into the key. Hold it against Mina’s bell and ring it. Hear the chain fall? Go to the mill and ask Jaromir if Mina is safe.'),()=>{a.inventory.thunderRune=1;award(20,'combat',2000,'runeSword',L('Perunova runa in runsko rezilo','Perun’s rune and blade'))})
    }else if(id==='miller'&&q===20){
      say(L('Mina je snela verigo, a Povodni mož je ne spusti na breg. Le njegov biser jo lahko vrne domov. Za daritev zberi tri polena in štiri žerjavne gobe. Odnesi jih k rečnemu oltarju južno od mlina.','Mina slipped free of the chain, but the River Man won’t let her ashore. Only his pearl can bring her home. Gather three logs and four ember caps as an offering. Take them to the river altar south of the mill.'),onward(21))
    }else if(t.kind==='river'&&q===22&&(b.debt||a.tales.savica>=3)){
      choose(L('Povodni mož','River Man'),L('Mina je obljubila, da bo varovala zapornico. Če jo spustim, kdo bo poskrbel za stražo?','Mina promised to guard the sluice. If I let her go, who will arrange a new watch?'),[
        [L('Obljubim, da bom našel varuha.','I promise to find a keeper.'),L('Biser dobiš brez boja','Get the pearl without a fight'),()=>{a.inventory.wood-=3;a.inventory.mushroom-=4;a.waterDead=true;a.inventory.waterPearl=1;next(24,{oath:true})}],
        [L('Izpusti Mino, sicer se bom boril s tabo.','Release Mina or fight me.'),L('Boj s Povodnim možem','Fight the River Man'),ops.river]
      ])
    }else if(id==='miller'&&q===24){
      say(L('Biser imaš! Vrni se v Jelševo vas. Ob ognju, kjer si našel rdeči trak, uporabi biser in pokliči Mino. Skupaj se odločita, kdo bo stražil zapornico.','You have the pearl! Return to Jelševa vas. Use it at the fire where you found the ribbon and call Mina. Decide together who will guard the sluice.'),()=>award(25,'combat',3000,'dragonSword',L('Zmajski meč in biser','Dragon sword and pearl')))
    }else if(t.kind==='npc'&&['grub','nib','mira','lada','radovan','miller'].includes(id)){
      const text=id==='mira'&&done()?L('Mina je prvič po dolgem času spala do poldneva. Hvala, Kresnik.','For the first time in ages Mina slept until noon. Thank you, Kresnik.'):
        id==='grub'&&b.witness?L('Sin mi je povedal, kaj si storil. Ko me boš potreboval, samo potrkaj.','My boy told me what you did. When you need me, just knock.'):
        id==='nib'&&a.truce==='peace'?L('Boglug zdaj seka drva za peka. Plačuje ga v hlebcih, seveda.','Boglug chops wood for the baker now. Paid in loaves, of course.'):done()?epilogue[b.ending]:clue()+' '+(a.track?main(ops.main()):G.questTarget()).label+'.';
      say(text)
    }else return false;
    return true
  }
  function peace(){
    const a=s();a.truce='peace';a.inventory.banner=0;next(7);
    reply('Boglug',L('Boglug poje kruh in izkašlja srebrni jeziček. »Hvala!« Zdaj ga odnesi Miroslavi v Jelševo vas.','Boglug eats the bread and coughs up the silver clapper. “Thank you!” Take the clapper to Miroslava in Jelševa vas.'))
  }
  return {use,peace,restore,done,chapter,chapters,plot,clue,title,main,step,guidance,showStart,opening,gift,epilogue}
};
