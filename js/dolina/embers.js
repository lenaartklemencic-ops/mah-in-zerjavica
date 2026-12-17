// The same chapter, target and action drive the journal, map, compass and live HUD.
// Keep quest numbers, truce and tale IDs stable for pre-Embers save slots.
Dolina.embers=function(G,ops){
  const $=id=>document.getElementById(id),s=()=>G.state,story=()=>s().embers;
  const {speak,choose,save,refresh,emit,notify,advance,gain,ceremony}=ops;
  const en=Dolina.i18n.en,L=(sl,eng)=>en?eng:sl,key=Dolina.journey.name;
  const title=L('Zadnja žerjavica','The Last Ember');
  const chapters=[
    [L('Poišči Mino','Find Mina'),0,9],
    [L('Zvon pod goro','The bell beneath the mountain'),9,13],
    [L('Ključ brez zob','A key without teeth'),13,16],
    [L('Ukradeni grom','Stolen thunder'),16,20],
    [L('Cena prehoda','The price of passage'),20,25],
    [L('Dva bregova','Two shores'),25,26]
  ];
  const plot=[
    L('Tvoja sestra Mina je ponoči izginila. Iz žerjavice slišiš njen glas.','Your sister Mina vanished last night. You hear her in the embers.'),
    L('Mina je nesla žerjavico pod reko. Njen srebrni zvonček lahko prebije tišino med svetovoma.','Mina took the ember below the river. Her silver bell can reach across worlds.'),
    L('Mina drži zapornico, da voda ne zalije vasi. Borislav lahko prereže njene verige.','Mina holds the sluice shut to keep the village dry. Borislav can cut her chains.'),
    L('Ključ imaš. Samo Perunov grom lahko obrne ključavnico pod vodo.','You have the key. Only thunder can turn the lock below the water.'),
    L('Grom je razklenil verige. Povodni mož še vedno terja nekoga, ki bo držal zapornico.','Thunder broke the chains. The River Man still demands a keeper for the sluice.'),
    L('Biser je odprl pot domov. Mina sliši tvoj glas. Kdo bo varoval bregova?','The pearl opened a way home. Mina hears your voice. Who will guard the shores?')
  ];
  const epilogue={
    watch:L('Mina je doma. Kot novi varuh bregov imaš 25 dodatnih življenjskih točk.','Mina is home. As keeper of the shores you have 25 extra health.'),
    share:L('Mina je doma. Ognjišča si delijo stražo. Kresnica porabi pet manj mane.','Mina is home. Every hearth takes a watch. Firefly costs five less mana.'),
    accord:L('Mina je doma. Oba tabora stražita zapornico. Dobil si 15 življenjskih točk in cenejšo Kresnico.','Mina is home. Both camps guard the sluice. You gained 15 health and a cheaper Firefly.')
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
    if(story().heard)return;
    const note=$('firstVoice');
    note.textContent=L('»Brat … slišiš? Pod vodo sem.«','“Brother … can you hear me? I’m under the water.”');
    note.classList.remove('heard');void note.offsetWidth;note.classList.add('heard');
    emit(G.camp.x,G.camp.y,'#ffb83c',26);GameAudio.play('knock')
  }
  function opening(){
    const fresh=s().quest===0&&!story().heard;
    $('continueBtn').textContent=fresh?L('Poišči Mino','Find Mina'):L('Nadaljuj pot','Continue');
    $('premise').textContent=fresh?L('Tvoja sestra je izginila. Iz ognja te kliče po imenu.','Your sister is missing. Her voice calls from the fire.'):done()?epilogue[story().ending]:plot[chapter()];
    if(fresh){
      $('loadingScreen').querySelector('h2').textContent=title;
      $('loadingTip').textContent=L('Sredi noči je reka stekla v hrib. Do jutra je od Mine ostal le trak ob vaškem ognju.','At midnight the river ran uphill. By dawn only Mina’s ribbon was left by the village fire.')
    }
  }
  const at=(id,label)=>{const o=G.lore.known(id);return {id,x:o.x,y:o.y,label}};
  function main(base){
    const a=s(),b=story(),bag=a.inventory;
    if(!b)return base;
    if(a.quest===0&&!b.heard)return at('minaRibbon',L('Preglej sestrin trak ob ognju','Inspect your sister’s ribbon by the fire'));
    if(a.quest===1&&!b.bridge)return at('axle',L('Preglej prevrnjeni voz za mostom','Search the overturned cart across the bridge'));
    if(a.quest===25&&!done())return at('minaRibbon',L('Ob vaškem ognju pokliči Mino','Call Mina at the village fire'));
    if(a.quest===25)return base;
    const label=({
      0:L('Vprašaj Miroslavo, kam je šla Mina','Ask Miroslava where Mina went'),
      1:L('Vprašaj Gromobora o zvončku','Ask Gromobor about the bell'),
      2:L('Pri Črnomiru vzemi vabo za Bogluga','Get bait for Boglug from Črnomir'),
      5:L('Pri Zbornem kolu izvabi Bogluga','Lure Boglug out at the banner post'),
      6:L('Premagaj Bogluga','Defeat Boglug'),
      7:L('Vrni jeziček Miroslavi v Jelševo vas','Bring the clapper to Miroslava in Jelševa vas'),
      9:L('Pokaži jeziček Ladi v Belem gaju','Show Lada the clapper in the White Grove'),
      10:L('Naberi mesečnice','Gather moonflowers')+'  '+Math.min(6,bag.flower)+'/6',
      11:L('V Velesovi jami poišči zvonček','Find the bell in Veles’s cave'),
      12:L('Z Lado sestavi Minin zvonček','Reassemble Mina’s bell with Lada'),
      13:L('Poišči Borislava v Matjaževem','Find Borislav in Matjaževo'),
      14:bag.ore<5?L('Izkoplji rudo','Mine ore')+'  '+bag.ore+'/5':L('Zberi goblinske zaponke','Collect goblin buckles')+'  '+Math.min(3,bag.scrap)+'/3',
      15:L('Nesi kovino Borislavu','Bring the metal to Borislav'),
      16:L('Pokaži ključ žrecu Radovanu','Show the key to Radovan'),
      17:L('Dotakni se Perunovega oltarja','Touch Perun’s altar'),
      18:L('Premagaj Gromovnika','Defeat the Thunderer'),
      19:L('Odnesi grom Radovanu','Bring the thunder to Radovan'),
      20:L('Ob mlinu vprašaj Jaromira o Mini','Ask Jaromir about Mina at the mill'),
      21:bag.wood<3?L('Nasekaj polena','Chop wood')+'  '+bag.wood+'/3':L('Naberi žerjavne gobe','Gather ember caps')+'  '+Math.min(4,bag.mushroom)+'/4',
      22:L('Prinesi daritev k rečnemu oltarju','Bring the offering to the river altar'),
      23:L('Premagaj Povodnega moža','Defeat the River Man'),
      24:L('Pokaži biser Jaromiru pri mlinu','Show the pearl to Jaromir at the mill')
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
    if(q===0)return b.heard?L('Miroslava je zadnja videla tvojo sestro. Pokaži ji rdeči trak.','Miroslava saw your sister last. Show her the red ribbon.'):L('Tvoja sestra kliče iz ognja. Med kamni je njen rdeči trak.','Your sister calls from the fire. Her red ribbon is among the stones.');
    if(q===1)return b.bridge?L('Boglug je pogoltnil del zvončka. Voznikov oče ve, kje ga najdeš.','Boglug swallowed part of the bell. The driver’s father knows where he is.'):L('Voznik je videl, kam je padel Minin zvonček. Poišči ga pri vozu.','The driver saw where Mina’s bell fell. Look for him at the cart.');
    if(q===2)return L('Boglug se zbudi ob vonju svežega kruha. Črnomir ga peče v Modrem taboru.','Fresh bread wakes Boglug. Črnomir bakes it at the Blue Camp.');
    if(q===5)return L('Boglug je pogoltnil jeziček Mininega zvončka. Pri kolu med taboroma mu ponudi Črnomirov hlebec.','Boglug swallowed the clapper of Mina’s bell. Offer him Črnomir’s loaf at the post between the camps.');
    if(q===6)return L('Brez srebrnega jezička ne moreš poklicati Mine. Boglug ga ima v grlu.','You need the silver clapper to call Mina. It’s stuck in Boglug’s throat.');
    if(q===7)return L('V roki držiš del zvončka. Miroslava bo vedela, kdo ga zna popraviti.','You have part of the bell. Miroslava knows who can mend it.');
    if(q===10||q===11)return L('Mesečnice razkrijejo pot do skrinje z drugim delom zvončka.','Moonflowers reveal the route to the chest holding the rest of the bell.');
    if(q===14)return a.inventory.scrap>=3?L('Zaponke že imaš. Borislav potrebuje še rudo za steblo ključa.','You have the clasps. Borislav needs ore for the shaft of the key.'):L('Za ključ potrebuješ pet kosov rude in tri zaponke. Zaponke lahko dobiš tudi pri Krpanu ali pri oglarjih.','The key needs five ore and three clasps. Krpan and the charcoal burners can also help.');
    return plot[chapter()]
  }
  function guidance(){
    const a=s(),q=a.quest,b=story(),e=key('e'),bag=a.inventory;
    if(a.ride)return key('q')+L('  Pristani pri cilju','  Land near your goal');
    if([6,18,23].includes(q)||G.player.lock)return key('f')+L('  Napad   ·   Odmakni se pred udarcem','  Attack   ·   Step back before impact');
    if(q===0&&!b.heard)return e+L('  Preglej    ·    ','  Inspect    ·    ')+key('w')+L('  Naprej','  Forward');
    if(q===1&&!b.bridge)return Math.hypot(a.x-60.5*32,a.y-50.4*32)<55?e+L('  Preglej voz','  Search cart'):a.x<54*32?L('Na vzhod skozi Kresnikovo','East through Kresnikovo'):L('Voz je na vzhodnem bregu','Cart on the east bank');
    if(q===1)return e+L('  Rdeči tabor · pri rdečem praporu','  Red Camp · red banner');
    if(q===2)return e+L('  Modri tabor · pri modrem praporu','  Blue Camp · blue banner');
    if(q===5)return e+L('  Izberi kruh ali boj','  Choose bread or combat');
    if(q===14&&bag.ore<5||q===21&&bag.wood<3)return key(q===14?'4':'5')+(q===14?L('  Kramp','  Pickaxe'):L('  Sekira','  Axe'))+L('   ·   Drži ','   ·   Hold ')+e;
    if(q===14)return key('f')+L('  Goblini    ·    ','  Goblins    ·    ')+e+L('  Poberi','  Collect');
    if(q===10||q===21)return e+L('  Naberi    ·    ','  Gather    ·    ')+key('m')+L('  Zemljevid','  Map');
    if([11,17,22,25].includes(q))return e+L('  Uporabi','  Interact')+'    ·    '+key('m')+L('  Zemljevid','  Map');
    return e+L('  Pogovor','  Talk')+'    ·    '+key('m')+L('  Zemljevid','  Map')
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
      L('V dnevniku izberi naslednjo pripovedko.','Pick the next tale in your journal.'),L('Ostani v dolini','Stay in the valley'))
  }
  function finale(){
    GameAudio.play('knock');
    const a=s(),b=story();
    const options=[
      [L('Jaz bom pazil na reko.','I’ll guard the river.'),L('Varuh  ·  +25 življenja','Keeper  ·  +25 health'),()=>reply('Mina',L('Potem ti bom zjutraj nosila kruh. In če mi spet rečeš, da nisi lačen, ga bom pojedla kar pred tabo.','Then I’ll bring you bread every morning. And if you say you’re not hungry again, I’m eating it right in front of you.'),()=>finish('watch'))],
      [L('Razdeliva žerjavico med hiše.','Share the ember among the houses.'),L('Ognjišča  ·  Kresnica stane 15 mane','Hearths  ·  Firefly costs 15 mana'),()=>reply('Mina',L('Skozi vsako okno vidim luč. Koliko nas je, brat! Zakaj sem mislila, da moram sama pod vodo?','A light in every window. There are so many of us! Why did I think I had to go under alone?'),()=>finish('share'))]
    ];
    if(a.truce==='peace'&&b.witness)options.push([L('Pokličiva oba tabora. Dolgujeta nama uslugo.','Call the two camps. They owe us.'),L('Rešeni voznik in premirje  ·  +15 življenja, −5 mane','Rescued driver and truce  ·  +15 health, −5 mana'),()=>reply('Mina',L('Rdeči bodo stražili do polnoči, modri do zore. Boglug že spi na zapornici. Pridi, brat. Domov greva.','Red watch until midnight, blue until dawn. Boglug is asleep on the sluice already. Come on, brother. Let’s go home.'),()=>finish('accord'))]);
    choose('Mina',L('Čutim tla pod nogami. Če izpustim verigo, bo reka spet vstala. Kdo jo bo držal, ko stopim na breg?','I can feel the ground. If I let go, the river will rise. Who will hold the chain when I step ashore?'),options)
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
        ask(L('V pepelu leži Minin rdeči trak. Izpod kamnov zaslišiš dva kratka trka in enega dolgega. Tako sta se kot otroka klicala skozi steno.','Mina’s red ribbon lies in the ashes. Two short knocks, one long. The signal you used through the wall as children.'),
          [L('Potrkam nazaj. Dvakrat kratko, enkrat dolgo.','Knock back. Two short, one long.'),L('Zapomni si znak','Remember the signal'),()=>reply('Mina',L('Kresnik! Živa sem. Miroslava je bila z mano pri mostu. Pokaži ji moj trak.','Kresnik! I’m alive. Miroslava was with me at the bridge. Show her my ribbon.'),onward(0,{heard:true,signal:true}))],
          [L('Zagrabim žerjavico in potegnem trak na plano.','Grab the ember and pull out the ribbon.'),L('Prejmeš zaščito pred tremi udarci','Gain protection for three hits'),()=>reply('Mina',L('Au! To je tudi mene opeklo. Nesi trak Miroslavi. Ona ve, zakaj sem odšla.','Ow! That burnt me too. Take the ribbon to Miroslava. She knows why I left.'),()=>{a.prayer=Math.max(a.prayer||0,3);next(0,{heard:true,guard:true})})])
      }else say(done()?epilogue[b.ending]:L('Trak je še topel. V žerjavici za hip zagledaš reko.','The ribbon is warm. For an instant you see the river in the coals.'));
    }else if(id==='mira'&&q===0){
      if(!b.heard)say(L('Poglej med kamne ob ognju. Prepoznaš tisti rdeči trak?','Look between the stones by the fire. Do you recognise that red ribbon?'));
      else ask(L('Minin trak! Skočila je v reko, da bi ustavila poplavo. Potem sem zaslišala njen zvonček. Če ga sestaviva, se boš lahko pogovarjal z njo.','Mina’s ribbon! She jumped in to stop the flood. Then I heard her bell. Mend it and you can speak to her.'),
        [L('Kdo je še videl Mino?','Did anyone else see Mina?'),L('Poišči očividca','Find a witness'),()=>say(L('Voznik je videl, kam je padel zvonček. Ko sem stekla po pomoč, sem ga slišala klicati. Pojdi na vzhod skozi Kresnikovo. Takoj čez most je prevrnjen voz.','The driver saw where the bell fell. I heard him calling as I ran for help. Go east through Kresnikovo. Look for an overturned cart just across the bridge.'),onward(1,{debt:true}))],
        [L('Kaj mi lahko daš za pot?','Do you have supplies?'),L('Vzemi dva hlebca','Take two loaves'),()=>say(L('Dva hlebca. Na vzhodu za Kresnikovim prečkaj most in preglej prevrnjeni voz. Voznik je edini videl, kam je padel Minin zvonček.','Two loaves. Cross the bridge east of Kresnikovo and search the overturned cart. Only the driver saw where Mina’s bell fell.'),()=>{a.inventory.bread+=2;next(1)})])
    }else if(id==='axle'){
      if(q===1&&!b.bridge){
        const clue=b.signal;
        if(clue)GameAudio.play('knock');
        ask(L('Voz se ziblje nad vodo. Pod drogom je ujet goblin. Na deski tik nad njim se suši rdeča nit.','The cart rocks above the water. A goblin is pinned beneath the shaft. A red thread hangs from the board.'),
          [clue?L('Potrkam z Mininim znakom. Skupaj dvigneva voz.','Tap Mina’s signal. Lift the cart together.'):L('Z ramo podprem voz in ga izvlečem.','Brace the cart and pull him out.'),
            clue?L('Minin znak  ·  reši voznika','Mina’s signal  ·  save the driver'):L('Reši voznika  ·  do 12 življenja','Save the driver  ·  lose up to 12 health'),
            ()=>reply(L('Voznik','Driver'),L('Zvonček se je razbil. Boglug je pogoltnil srebrni jeziček! Moj oče Gromobor ga zna izslediti. Sledi cesti proti vzhodu do rdečih zastav.','The bell broke. Boglug swallowed the silver clapper! My father Gromobor can track him. Follow the road east to the red banners.'),()=>{if(!clue)a.hp=Math.max(1,a.hp-12);a.truce='rescued';next(1,{bridge:true,witness:true})})],
          [L('Pokličem stražo in pregledam voz.','Call the guards and search the cart.'),L('Straža pomaga vozniku','The guards help the driver'),()=>say(L('Stražarja dvigneta voz. Voznik ti zakliče: »Boglug je požrl jeziček zvončka! Pojdi po cesti na vzhod. Moj oče Gromobor je v Rdečem taboru!«','The guards lift the cart. The driver shouts, “Boglug ate the bell clapper! Take the road east. My father Gromobor is in the Red Camp!”'),()=>{a.truce='road';next(1,{bridge:true})})])
      }else say(L('V lesu je še vedno zagozden košček rdečega blaga.','A scrap of red cloth is still caught in the wood.'))
    }else if(id==='grub'&&q===1){
      if(!b.bridge)say(L('Najprej preveri voz pri mostu. Moj voznik se še ni vrnil.','Check the cart by the bridge first. My driver is missing.'));
      else ask(b.witness?L('Rešil si mi sina. Zdaj bom jaz pomagal tvoji sestri. Boglug spi pod Zbornim kolom. Slišiš kovino, ko zasmrči?','You saved my son. Now I’ll help your sister. Boglug sleeps by the banner post. Hear that clink when he snores?'):L('Straža mi je pripeljala sina. Pravi, da iščeš Minin zvonček. Ko Boglug zasmrči pod Zbornim kolom, ga slišim žvenketati.','The guards brought my son home. He says you need Mina’s bell. I hear it clink when Boglug snores by the banner post.'),
        [L('Kako dobim jeziček brez boja?','How can I get the clapper without a fight?'),L('Izvedi, kaj ima Boglug rad','Learn what Boglug likes'),()=>say(L('Samo kruh ga zbudi. Po cesti proti jugovzhodu pojdi do modrih zastav. Črnomir je pravkar vzel hlebce iz peči.','Only bread wakes him. Follow the road southeast to the blue banners. Črnomir has just taken the loaves out of the oven.'),()=>{a.truce='cloth';next(2,{teeth:true})})],
        [L('Kako se zaščitim?','How do I protect myself?'),L('Zaščita za tri udarce','Ward for three hits'),()=>say(L('Ta vozel zdrži tri udarce. Za vabo rabiš svež kruh. Poišči Črnomira pri modrih zastavah jugovzhodno od tu.','This ward absorbs three hits. You need fresh bread as bait. Find Črnomir by the blue banners southeast of here.'),()=>{a.truce='cloth';a.prayer=Math.max(3,a.prayer||0);next(2)})])
    }else if(id==='nib'&&q===2){
      say(L('Vzemi ta hlebec. Pri kolu med taboroma ga prelomi, da zadiši. Če bo Boglug jedel, bo izkašljal jeziček. Če te napade, se pred zamahom umakni.','Take this loaf. Break it at the post between the camps. Boglug will cough up the clapper as he eats. If he attacks, step back before he swings.'),()=>{a.inventory.banner=1;a.truce='loaf';next(5)})
    }else if(t.kind==='standard'&&q===5&&a.truce==='loaf'){
      choose('Boglug',L('Za pretrganim praporom nekaj zaropota. »Ne gre … dol.« Ob vsakem kašlju zadoni kovina.','Something rattles behind the banner. “Won’t … go down.” Metal rings with each cough.'),[
        [L('Na, vzemi kruh. Potem zakašljaj.','Here, take the bread. Now cough.'),L('Premirje  ·  vrni jeziček brez boja','Truce  ·  recover the clapper without fighting'),()=>peace()],
        [L('Odloži prapor!','Drop the banner!'),L('Boj  ·  plen in izkušnje','Fight  ·  loot and experience'),()=>{ops.fight();save()}]
      ])
    }else if(id==='mira'&&q===7){
      const quiet=a.truce==='peace';
      say(quiet?L('Boglug je izpljunil tole? Mina je jeziček sama izrezljala iz srebra. Lada v Belem gaju pozna urok, s katerim jo lahko prikličeš.','Boglug spat this out? Mina carved this clapper herself. Lada in the White Grove knows how to call her.'):L('Tako majhna stvar, pa toliko krvi. Ta jeziček sodi v Minin zvonček. Nesi ga Ladi v Beli gaj.','Such a little thing. So much blood. This clapper belongs to Mina’s bell. Take it to Lada in the White Grove.'),()=>{
        a.inventory.coin+=80;a.inventory.bread+=2;
        award(9,quiet?'spirit':'combat',900,null,L('80 bakrencev in 2 hlebca','80 coins and 2 loaves'))
      })
    }else if(id==='lada'&&q===9){
      const knows=a.tales.ajdovska>=3||a.tales.rose>=5;
      ask(L('Slišim jo. Nekdo je zvon skril v Velesovo jamo. Pot je zapisana na cvetnih listih.','I can hear her. Someone hid the bell in Veles’s cave. The path is written on flower petals.'),
        [L('Kako preberem pot?','How do I read it?'),L('Naberi šest mesečnic','Gather six moonflowers'),()=>say(L('Naberi šest mesečnic. Na zemljevidu ti bom označila najbližjo. Z njimi boš v Velesovi jami našel skrinjo z zvončkom.','Gather six moonflowers. Follow their scent to a chest in Veles’s cave. Check your map as you go.'),onward(10))],
        knows?[L('Poznam pot belih žen. Pokaži mi samo vhod.','I know the path of the White Women. Show me the entrance.'),L('Gorsko izročilo  ·  naravnost v jamo','Mountain lore  ·  go straight to the cave'),onward(11,{shortcut:true})]:
        [L('Kaj ji je naredil Veles?','What did Veles do to her?'),L('Prisluhni Ladi','Hear Lada out'),()=>say(L('Nič. Sama se je priklenila na zapornico. Poišči šest mesečnic. Njihov vonj te bo pripeljal do zvončka v jami.','Nothing. She chained herself to the sluice. Gather six moonflowers. Their scent will lead you to the bell in the cave.'),onward(10))])
    }else if(id==='lada'&&q===12){
      reply('Mina',L('Brat, slišiš? Pod mlinom držim zapornico. Če se premaknem, voda odnese vas. Borislav je skoval to verigo. Naj mi naredi ključ.','Brother? I’m holding the sluice under the mill. If I move, the village floods. Borislav forged the chain. Ask him for a key.'),()=>award(13,'forage',1200,'steelSword',L('Jekleni meč','Steel sword')))
    }else if(id==='bor'&&q===13){
      if(a.inventory.scrap>=3){
        say(L('To so pa močne zaponke. Iz teh bom skoval obroč ključa. Za steblo potrebujem še pet kosov rude.','These are good buckles. I’ll hammer them into the bow of the key. I need five pieces of ore for the shaft.'),onward(14))
      }else if(a.truce==='peace'){
        ask(L('Verigo poznam. Sam sem jo skoval. Za ključ rabim pet kosov rude in tri zaponke. Pa kje boš zdaj našel goblina, ki bi ti kar dal svoj pas?','I know that chain. I made it. I need five pieces of ore and three buckles. Where will you find a goblin willing to give up his belt?'),
          [L('Zaponke bom poiskal sam.','I’ll find the buckles myself.'),L('Poišči tri zaponke in pet kosov rude','Find three buckles and five ore'),onward(14)],
          [L('Taboroma sem prinesel mir. Kaj pa zaponke s prapora?','I made peace between the camps. Use their banner clasps.'),L('Premirje  ·  zberi le rudo','Truce  ·  only ore needed'),()=>say(L('Tisti raztrgani prapor? Ravno včeraj sta mi ga prinesla v popravilo. Prinesi rudo, zaponke imam.','That torn banner? They brought it in yesterday for mending. You get the ore. The buckles are here.'),()=>{a.inventory.scrap=3;next(14,{clasps:true})})])
      }else say(L('Tole je moja veriga. Ključ sem vrgel v reko. Mislil sem, da ga nihče ne bo potreboval. Pet kosov rude in tri zaponke potrebujem. Krpan jih ima, pa goblini tudi.','My chain. I threw the key in the river. I never thought anyone would need it. Bring me five pieces of ore and three buckles. Krpan has some, and so do the goblins.'),onward(14))
    }else if(id==='bor'&&q===15){
      say(L('Ključ je gladek, vidiš? Zobce mu bo vžgal grom. Radovan ga zna ujeti. Vzemi še to rezilo.','The key is smooth. Thunder will burn teeth into it. Radovan knows how to catch it. Take this blade too.'),()=>{a.inventory.ore-=5;a.inventory.scrap-=3;award(16,'mining',1500,'blackSword',L('Velesovo rezilo in ključ','Veles’s blade and key'))})
    }else if(id==='radovan'&&q===16){
      say(L('Prisloni ključ na Perunov oltar. Gromovnik bo udaril prvi. Počakaj, da zamahne v prazno. Takrat imaš čas.','Press the key against Perun’s altar. The Thunderer strikes first. Wait until he misses. That’s your opening.'),onward(17))
    }else if(id==='radovan'&&q===19){
      say(L('Slišiš kovino, ki pada na dno? Veriga je počila. Pojdi k Jaromiru. Edini je videl, kdo zdaj vleče za drugi konec.','Hear that metal sinking? The chain broke. Go to Jaromir. He alone saw who caught the other end.'),()=>{a.inventory.thunderRune=1;award(20,'combat',2000,'runeSword',L('Perunova runa in runsko rezilo','Perun’s rune and blade'))})
    }else if(id==='miller'&&q===20){
      say(L('Povodni mož mi je ustavil kolo. Pravi, da hoče ogenj, ki gori v vodi. Tri polena in štiri žerjavne gobe odnesi k oltarju južno od mlina.','The River Man stopped my wheel. He wants a fire that burns underwater. Take three logs and four ember caps to the altar south of the mill.'),onward(21))
    }else if(t.kind==='river'&&q===22&&(b.debt||a.tales.savica>=3)){
      choose(L('Povodni mož','River Man'),L('Če odpelješ dekle, mi ostane prazna straža. Kaj mi ponujaš?','Take the girl and my watch stands empty. What do you offer?'),[
        [L('Za njeno prisego jamčim s svojim imenom.','I pledge my name in place of hers.'),L('Poznaš zaobljubo  ·  miren prehod','Known vow  ·  peaceful passage'),()=>{a.inventory.wood-=3;a.inventory.mushroom-=4;a.waterDead=true;a.inventory.waterPearl=1;next(24,{oath:true})}],
        [L('Nihče ti ne dolguje življenja.','No one owes you a life.'),L('Boj s Povodnim možem','Fight the River Man'),ops.river]
      ])
    }else if(id==='miller'&&q===24){
      say(L('Podrži biser ob ušesu. Slišiš prasketanje? To je vaški ogenj. V njem se bosta spet slišala. Tokrat ji odgovori.','Hold the pearl to your ear. Hear the crackle? The village fire. You’ll hear each other again there. Answer her this time.'),()=>award(25,'combat',3000,'dragonSword',L('Zmajski meč in biser','Dragon sword and pearl')))
    }else if(t.kind==='npc'&&['grub','nib','mira','lada','radovan','miller'].includes(id)){
      const text=id==='mira'&&done()?L('Mina je prvič po dolgem času spala do poldneva. Hvala, Kresnik.','For the first time in ages Mina slept until noon. Thank you, Kresnik.'):
        id==='grub'&&b.witness?L('Sin mi je povedal, kaj si storil. Ko me boš potreboval, samo potrkaj.','My boy told me what you did. When you need me, just knock.'):
        id==='nib'&&a.truce==='peace'?L('Boglug zdaj seka drva za peka. Plačuje ga v hlebcih, seveda.','Boglug chops wood for the baker now. Paid in loaves, of course.'):done()?epilogue[b.ending]:clue()+' '+G.questTarget().label;
      say(text)
    }else return false;
    return true
  }
  function peace(){
    const a=s();a.truce='peace';a.inventory.banner=0;next(7);
    reply('Boglug',L('»Lažje …« Na dlan ti pade srebrn jeziček. Iz votle kovine zaslišiš Minin glas. »Še sem tu.«','“Better …” A silver clapper drops into your hand. Mina’s voice rings from the metal. “I’m still here.”'))
  }
  return {use,peace,restore,done,chapter,chapters,plot,clue,title,main,step,guidance,showStart,opening,gift,epilogue}
};
