(function(){
'use strict';
const C=document.getElementById('game'),X=C.getContext('2d'),MC=document.getElementById('map'),MX=MC.getContext('2d'),MMC=document.getElementById('minimap'),MMX=MMC.getContext('2d');X.imageSmoothingEnabled=false;MX.imageSmoothingEnabled=false;MMX.imageSmoothingEnabled=false;
const W=C.width,H=C.height,T=32,WW=window.Dolina?480:220,WH=window.Dolina?272:130,A=window.GameAudio,$=id=>document.getElementById(id);
const dolinaControls=document.body.dataset.controls==='dolina';
const actionHint='<b>E</b> · ';
const ART={props:new Image(),arin:new Image()};if (!window.Dolina) ART.props.src='assets/world-v3/folklore-props-atlas.png';if (!window.Dolina) ART.arin.src='assets/world-v3/arin-atlas.png';
const ui={toast:$('toast'),prompt:$('prompt'),pin:$('pinText'),dialogue:$('dialogue'),speaker:$('speaker'),text:$('dialogueText'),portrait:$('portrait'),map:$('mapOverlay'),hp:$('hpBar'),hpText:$('hpText'),xp:$('xpBar'),xpText:$('xpText'),level:$('level'),coins:$('coins'),inventory:$('inventory'),detail:$('itemDetail'),skills:$('skillList'),qTitle:$('questTitle'),qText:$('questText'),objectives:$('objectives'),location:$('location'),compass:$('compass'),track:$('trackName'),clock:$('worldClock'),death:$('death'),questReward:$('questReward'),rewardTitle:$('rewardTitle'),rewardText:$('rewardText')};
const keys={},resources=[],enemies=[],loot=[],particles=[],floaters=[],fireflies=[],clouds=[];let state,player,last=performance.now(),time=0,saveClock=0,camera={x:0,y:0},shake=0,dialogue=null,target=null,toastTimer,selectedItem=null,mapOpen=false,currentRegion='village',weather='sunny',weatherUntil=28,menuOpen=true;
const items={axe:{icon:'🪓',name:'Jelševa sekira',desc:'Dobro uravnotežena sekira za navaden les.',rare:1},sword:{icon:'⚔️',name:'Bronasti meč',desc:'Osnovno orožje. Zahteva 1. raven.',rare:1,weapon:1,level:1},ironSword:{icon:'†',name:'Železni meč',desc:'Čvrsto železo. Zahteva 2. raven.',rare:1,weapon:3,level:2},steelSword:{icon:'†',name:'Jekleni meč',desc:'Ostro kaljeno jeklo. Zahteva 4. raven.',rare:1,weapon:4,level:4},blackSword:{icon:'†',name:'Črno rezilo Velesa',desc:'Temno rezilo iz globin. Zahteva 6. raven.',rare:1,weapon:6,level:6},mithrilSword:{icon:'†',name:'Mitrilni meč',desc:'Lahek kot list, trd kot skala. Zahteva 8. raven.',rare:1,weapon:8,level:8},adamantSword:{icon:'†',name:'Adamantni meč',desc:'Orožje gorskih knezov. Zahteva 10. raven.',rare:1,weapon:10,level:10},runeSword:{icon:'†',name:'Perunovo runsko rezilo',desc:'V njem poka grom. Zahteva 12. raven.',rare:1,weapon:12,level:12},dragonSword:{icon:'⚔',name:'Zmajski meč Zlatoroga',desc:'Legendarno rezilo kraljestva pod Triglavom. Zahteva 15. raven.',rare:1,weapon:15,level:15},pick:{icon:'⛏️',name:'Rudarski kramp',desc:'Razbije tudi trdo modro skalo.',rare:1},wood:{icon:'▰',name:'Jelšev les',desc:'Dišeč les iz starega gozda.'},mushroom:{icon:'🍄',name:'Žerjavna goba',desc:'Povrne 35 življenja. Bližnjica je tipka 2.',heal:35,use:true},berry:{icon:'●●',name:'Mrakova jagoda',desc:'Temno modra jagoda za barvila.'},flower:{icon:'✿',name:'Mesečnica',desc:'Vilinska cvetlica, ki se odpre pod zvezdami.'},ore:{icon:'◆',name:'Modra ruda',desc:'Redka ruda iz vznožja Sivih zob.'},coin:{icon:'●',name:'Bakrenec',desc:'Trgovci jih štejejo tudi ob koncu sveta.'},banner:{icon:'⚑',name:'Prazno goblinsko praporje',desc:'Barva, ki ne pripada nikomur.',rare:1},scrap:{icon:'▧',name:'Goblinska zaponka',desc:'Kriva, cenena in presenetljivo uporabna.'},bell:{icon:'♢',name:'Zlatorogov zvonček',desc:'Srebrn zvonček odpre poti, ki jih oči ne vidijo.',rare:1},thunderRune:{icon:'ϟ',name:'Perunova runa',desc:'Topla runa, v kateri odmeva nevihta.',rare:1},waterPearl:{icon:'◉',name:'Biser Povodnega moža',desc:'Dokaz miru med reko in ljudmi.',rare:1}};
Object.assign(items,{bones:{icon:'🦴',name:'Kosti',desc:'Ostanki premaganega bitja. Pokoplji jih za duhovne EXP.',use:true},bread:{icon:'🍞',name:'Popotniški kruh',desc:'Povrne 22 življenja.',use:true,heal:22},hide:{icon:'▱',name:'Volčja koža',desc:'Material za lahko gozdno opravo.'},goblinVest:{icon:'♜',name:'Goblinski telovnik',desc:'Neroden, vendar ublaži nekaj škode.',armor:2},ironScimitar:{icon:'◒',name:'Železni krivec',desc:'Hiter ukrivljen meč po zgledu vzhodnih sablj. Zahteva 3. raven.',weapon:4,level:3,rare:1,scimitar:true},goldScimitar:{icon:'☾',name:'Zlati krivec kralja Samota',desc:'Starodavna zlata sablja iz Labirinta treh senc. Zahteva 7. raven.',weapon:9,level:7,rare:1,scimitar:true},sunShield:{icon:'◉',name:'Ščit treh sonc',desc:'Pozlačen ščit, ki zmanjša prejeto škodo.',armor:5,rare:1}});
Object.assign(items,{leatherArmor:{icon:'♜',name:'Gozdni usnjen oklep',desc:'Prožen oklep iz volčjih kož.',armor:3,rare:1},herbStew:{icon:'♨',name:'Velesova enolončnica',desc:'Povrne 48 življenja.',use:true,heal:48},oakShield:{icon:'⬟',name:'Okovan hrastov ščit',desc:'Ščit iz jelševega lesa in modre rude.',armor:3,rare:1},flameCharm:{icon:'✦',name:'Žerjavni talisman',desc:'Dokaz prvega prebujenja Kresnikovega ognja.',rare:1},moranaCrown:{icon:'♛',name:'Moranina ledena krona',desc:'Trofeja gospodarice zime.',rare:1},lesnikHeart:{icon:'♥',name:'Lesnikovo srce',desc:'Še vedno utripa z ritmom gozda.',rare:1},ajdHammer:{icon:'⚒',name:'Kladivo poslednjega ajda',desc:'Orožje velikana. Zahteva 11. raven.',weapon:13,level:11,rare:1},stormBlade:{icon:'ϟ',name:'Rezilo Divje jage',desc:'Sablja nevihtnega jezdeca. Zahteva 13. raven.',weapon:15,level:13,rare:1,scimitar:true}});
Object.assign(items,{kresnikShield:{icon:'⬟',name:'Kresnikov srebrni ščit',desc:'Viteški ščit z znakom žerjavice. Zmanjša vsak prejeti udarec za 3.',armor:3,shield:true,rare:1}});
const skillNames={woodcut:'Drvarjenje',forage:'Nabiralništvo',combat:'Bojevanje',mining:'Rudarjenje',spirit:'Izročilo',defence:'Obramba'};
const npcs=[{id:'mira',name:'Mira',x:15*T,y:49*T,body:'#735c8c',hair:'#d6c4a1'},{id:'iva',name:'Iva',x:22*T,y:53*T,body:'#456f78',hair:'#3a2b22'},{id:'grub',name:'General Grub',x:100*T,y:44*T,body:'#8d3e31',hair:'#3c3021',goblin:true},{id:'nib',name:'General Nib',x:119*T,y:57*T,body:'#435d8f',hair:'#30301f',goblin:true},{id:'lada',name:'Lada iz Belega gaja',x:169*T,y:35*T,body:'#82926a',hair:'#e2d8ac',elf:true},{id:'bor',name:'Kovač Bor',x:84*T,y:18*T,body:'#72533d',hair:'#b8a78f',dwarf:true},{id:'radovan',name:'Žrec Radovan',x:198*T,y:20*T,body:'#606d89',hair:'#ddd2bc'},{id:'miller',name:'Mlinar Jure',x:63*T,y:94*T,body:'#8a7450',hair:'#4a3526'}];
npcs.push(
  {id:'vid',name:'Stražar Vid',x:36*T,y:50*T,body:'#596557',hair:'#49372a',ambient:'Mestna vrata zapremo ob mraku. Ne zaradi volkov — zaradi davkarjev.'},
  {id:'neza',name:'Trgovka Neža',x:43*T,y:53*T,body:'#76584e',hair:'#c7a46f',ambient:'V Kresnikovem dobiš vse. Če česa ni, je verjetno prepovedano.'},
  {id:'rok',name:'Kovač Rok',x:49*T,y:47*T,body:'#66483c',hair:'#25211c',ambient:'Jeklo najprej posluša ogenj, potem kladivo in šele nazadnje bojevnika.'},
  {id:'ajda',name:'Ajda',x:51*T,y:56*T,body:'#65734f',hair:'#c5b18d',ambient:'Na tržnici pravijo, da se je v vodnjaku sinoči pokazal obraz Velesa.'},
  {id:'tine',name:'Pek Tine',x:39*T,y:58*T,body:'#877154',hair:'#60472e',ambient:'Topel hlebec zdravi skoraj vse. Za prekletstva potrebuješ dva.'},
  {id:'bojan',name:'Mestni pisar Bojan',x:46*T,y:61*T,body:'#4f6072',hair:'#8c7861',ambient:'Kresnikovo ima triindvajset zakonov o kozolcih in nobenega o zmajih.'},
  {id:'zala',name:'Zala',x:34*T,y:58*T,body:'#765f79',hair:'#382a25',ambient:'Stara cesta proti severu vodi v Sive zobe. Nova se konča pri gostilni.'},
  {id:'brina',name:'Zeliščarka Brina',x:54*T,y:52*T,body:'#4e704f',hair:'#6c4934',ambient:'Mesečnica ponoči sveti. Podnevi se samo pretvarja, da je navadna roža.'},
  {id:'gostilnicar',name:'Gostilničar Lovro',x:47*T,y:55*T,body:'#70533f',hair:'#33261f',ambient:'Pri Srebrnem petelinu ne strežemo goblinov. Razen če plačajo vnaprej.'},
  {id:'meta',name:'Pastirica Meta',x:30*T,y:72*T,body:'#6e7652',hair:'#a9845e',ambient:'Srne pridejo do polj tik pred dežjem. Bolje napovedujejo vreme kot žreci.'},
  {id:'jan',name:'Kmet Jan',x:39*T,y:70*T,body:'#786546',hair:'#55402d',ambient:'Letos je zemlja dobra. Malo preveč dobra. Kot da nekaj diha pod njo.'},
  {id:'ana',name:'Mlinarica Ana',x:67*T,y:96*T,body:'#6b7782',hair:'#cfbd9b',ambient:'Jure govori z reko. Reka mu odgovarja, vendar nikoli istega dne.'},
  {id:'mostar',name:'Mostar Ožbej',x:60.5*T,y:76.8*T,body:'#5d5b4b',hair:'#aaa087',ambient:'Ta most je star dvesto let. Vsaj polovica kamnov je še prvotnih.'},
  {id:'dren',name:'Dren iz Lipovega Dola',x:145*T,y:51*T,body:'#5d7154',hair:'#6c4d34',ambient:'Lipov Dol je majhen, a naš gozd je večji od vseh mestnih zgodb.'},
  {id:'vesna',name:'Vesna',x:151*T,y:47*T,body:'#7d6b56',hair:'#d2b77d',ambient:'Vilinci kupujejo med, vendar nikoli ne povedo, za kaj ga potrebujejo.'},
  {id:'orel',name:'Lovec Orel',x:156*T,y:55*T,body:'#455b47',hair:'#342a22',ambient:'Volk, ki te opazuje predolgo, morda ni volk.'},
  {id:'jelka',name:'Čebelarka Jelka',x:149*T,y:57*T,body:'#7c744c',hair:'#76533b',ambient:'Čebele ne letijo proti Velesovi jami. Pametnejše so od pustolovcev.'},
  {id:'durin',name:'Rudar Dobromir',x:78*T,y:21*T,body:'#665447',hair:'#b7aa96',dwarf:true,ambient:'Modra žila gre globlje od naše najnižje dvorane.'},
  {id:'milka',name:'Krčmarica Milka',x:87*T,y:22*T,body:'#735f4e',hair:'#4d3528',dwarf:true,ambient:'Škratovsko pivo ni močno. Tla so samo nenavadno mehka.'},
  {id:'tisa',name:'Vilinka Tisa',x:165*T,y:39*T,body:'#607457',hair:'#ddd2ad',elf:true,ambient:'Beli gaj dovoli vstop vsakomur. Odhod je bolj izbirčen.'},
  {id:'lipan',name:'Vilinec Lipan',x:176*T,y:38*T,body:'#526b68',hair:'#b9b69a',elf:true,ambient:'Poslušaj brezove liste. Veter govori hitreje od ljudi.'}
);
npcs.push(
  {id:'knez',name:'Knez Kresnik',x:52*T,y:48*T,body:'#76583e',hair:'#d1bd8e',ambient:'Mesto stoji na žerjavici stare prisege. Nihče več ne pomni njenih besed.'},
  {id:'oznanjevalec',name:'Oznanjevalec Jurij',x:45*T,y:51*T,body:'#7b3f36',hair:'#d0b88e',ambient:'Poslušajte! Severna vrata ostajajo odprta, dokler troli ne najdejo ključa.'},
  {id:'berač',name:'Slepi Matevž',x:37*T,y:55*T,body:'#4c4c44',hair:'#8c8878',ambient:'Pod trgom teče starejša cesta. Slišim vozove, čeprav je zasuta.'},
  {id:'tat',name:'Urh Brezprsti',x:55*T,y:61*T,body:'#394943',hair:'#2c2922',ambient:'Prstov mi niso vzeli. Sam sem jih dal v varstvo.'},
  {id:'pevka',name:'Pevka Maruša',x:42*T,y:58*T,body:'#6c4f72',hair:'#3c2924',ambient:'Poznam pesem o Kralju Matjažu. Zadnji verz pojem samo pod zemljo.'},
  {id:'cebelar',name:'Čebelar Ambrož',x:34*T,y:47*T,body:'#7b7147',hair:'#5c412d',ambient:'Čebele se vračajo z zlatim prahom iz smeri gora.'},
  {id:'straza2',name:'Stražarka Katarina',x:56*T,y:50*T,body:'#52615b',hair:'#6b4a35',ambient:'V kanalizaciji ni podgan. Nekaj jih je pojedlo.'},
  {id:'loncar',name:'Lončar Blaž',x:38*T,y:62*T,body:'#806047',hair:'#4e3829',ambient:'Glino jemljem ob reki. Zadnja kepa je ponoči šepetala.'},
  {id:'usnjar',name:'Usnjar Svit',x:50*T,y:58*T,body:'#654c3c',hair:'#35271f',ambient:'Trolska koža uniči dobro rezilo in slab pogovor.'},
  {id:'kuharica',name:'Kuharica Manca',x:48*T,y:54*T,body:'#80634f',hair:'#b9a184',ambient:'Za enolončnico potrebuješ korenje, čebulo in skrivnost. Skrivnost dodaj zadnjo.'},
  {id:'grobar',name:'Grobar Tobija',x:33*T,y:44*T,body:'#3f4a42',hair:'#777367',ambient:'Pokopališče je polno, kostnica pa nikoli. Ne razumem matematike.'},
  {id:'redovnica',name:'Sestra Lucija',x:47*T,y:45*T,body:'#565b69',hair:'#bbb4a2',ambient:'Staro svetišče ni posvečeno nobenemu svetniku, ki bi ga cerkev priznala.'},
  {id:'karavanar',name:'Karavanar Samo',x:35*T,y:50*T,body:'#6c614b',hair:'#473325',ambient:'Pot do Lipovega Dola je varna. To pomeni, da razbojniki čakajo drugje.'},
  {id:'orodjar',name:'Orodjar Gašper',x:53*T,y:53*T,body:'#556a65',hair:'#694b34',ambient:'Dober kramp odpre rudnik. Odličen kramp odpre težave.'},
  {id:'ucenjak',name:'Učenjakinja Sonja',x:44*T,y:46*T,body:'#4f5d7b',hair:'#9c7452',ambient:'Ajdovski kamni niso grobovi. So opozorilne table, le da ne poznamo pisave.'}
);
[['vrtnar','Vrtnar Rudi',36,48],['tkalka','Tkalka Polona',38,46],['sodar','Sodar Marko',54,46],['ribar','Ribič Erazem',56,57],['vajenec','Vajenec Nace',51,50],['perica','Perica Špela',55,55],['ucitelj','Učitelj Andrej',43,61],['zidar','Zidar Branko',37,60],['mesar','Mesar Klemen',49,61],['pisarka','Pisarka Ema',46,48],['romar','Romar Pavel',34,52],['babica','Babica Roza',41,55]].forEach((v,i)=>npcs.push({id:v[0],name:v[1],x:v[2]*T,y:v[3]*T,body:['#64705a','#715b67','#6c604c'][i%3],hair:['#4a3528','#a88d70','#6d5540'][i%3],ambient:['Vsaka hiša v mestu skriva eno dobro zgodbo in dve slabi.','Včasih ponoči pod tlakom zagorijo drobne iskre.','Če greš pod mesto, vzemi svetilko in nekoga počasnejšega od sebe.'][i%3]}));
npcs.push({id:'brund',name:'Brund Kamnojedi',x:72*T,y:16*T,body:'#65704f',hair:'#454333',troll:true,ambient:'Mostu ne čuvam. Most čuva mene. Če imaš hruško, sva prijatelja.'},{id:'pehta',name:'Pehta',x:188*T,y:51*T,body:'#465945',hair:'#b3ada0',ambient:'Gozd ne kaznuje. Samo vrne, kar mu prineseš.'},{id:'kurent',name:'Korant Rogati',x:28*T,y:76*T,body:'#766048',hair:'#28231d',ambient:'Ko zazvonim, zima beži. Včasih pa zbeži tudi pamet.'},{id:'sojenica',name:'Tretja sojenica',x:161*T,y:30*T,body:'#7e8580',hair:'#e0d9c2',ambient:'Vidim tri konce tvoje poti. V dveh zmagaš. V enem razumeš.'});
// Keep merchants, story roles and workers. Reduce the crowd around the first crossroads.
if(window.Dolina){
  const retired=new Set(['vrtnar','sodar','vajenec','perica','ucitelj','zidar','mesar','pisarka','romar','babica','oznanjevalec','orodjar']);
  for(let i=npcs.length-1;i>=8;i--)if(retired.has(npcs[i].id))npcs.splice(i,1)
}
const slavicNames={mira:'Miroslava',iva:'Živana',grub:'Vojvoda Gromobor',nib:'Vojvoda Črnomir',lada:'Lada iz Belega gaja',bor:'Kovač Borislav',radovan:'Žrec Radovan',miller:'Mlinar Jaromir',vid:'Stražar Vseslav',neza:'Trgovka Milorada',rok:'Kovač Ratibor',ajda:'Bogdana',tine:'Pek Tihomir',bojan:'Mestni pisar Bogumil',zala:'Zorislava',brina:'Zeliščarka Dobrova',gostilnicar:'Gostilničar Ljubomir',meta:'Pastirica Vesna',jan:'Kmet Dragomir',ana:'Mlinarica Milena',mostar:'Mostar Stanislav',dren:'Dren iz Lipovega Dola',vesna:'Vesna',orel:'Lovec Orlovit',jelka:'Čebelarka Jasna',durin:'Rudar Dobromir',milka:'Krčmarica Miloslava',tisa:'Vilinka Tihoslava',lipan:'Vilinec Svetovid',knez:'Knez Svetopolk',oznanjevalec:'Oznanjevalec Branibor',berač:'Slepi Gostomisl',tat:'Vuk Brezprsti',pevka:'Pevka Zdeslava',cebelar:'Čebelar Medved',straza2:'Stražarka Vladislava',loncar:'Lončar Radogost',usnjar:'Usnjar Vukmir',kuharica:'Kuharica Dragana',grobar:'Grobar Tihoslav',redovnica:'Žerjavna varuhinja Milica',karavanar:'Karavanar Samorad',orodjar:'Orodjar Goran',ucenjak:'Učenjakinja Premislava',vrtnar:'Vrtnar Cvetomir',tkalka:'Tkalka Ljubava',sodar:'Sodar Stanibor',ribar:'Ribič Radoslav',vajenec:'Vajenec Nemir',perica:'Perica Danica',ucitelj:'Učitelj Dobromisl',zidar:'Zidar Branimir',mesar:'Mesar Vukota',pisarka:'Pisarka Zorana',romar:'Romar Radogost',babica:'Babica Grozdana'};for(const n of npcs)if(slavicNames[n.id])n.name=slavicNames[n.id];
for(const n of npcs){const tx=n.x/T,ty=n.y/T;if(tx>51&&tx<61&&ty>40&&ty<66){n.x=(48+(n.id.length%3))*T;n.y+=(n.id.length%3-1)*10}}
const cityPlots=[[32,43,'#56392b',0],[36,43,'#683f2d',1],[40,43,'#49372d',0],[49,43,'#68412f',1],[32,53,'#49362a',1],[36,53,'#704532',0],[32,47,'#4b372b',1],[32,57,'#56382d',2],[36,57,'#49372d',0],[40,57,'#6c4230',1],[49,57,'#4a382e',0],[32,61,'#6b4130',2],[36,61,'#4d382b',1],[40,61,'#643f30',0],[49,61,'#50372a',2],[34,65,'#49372d',0],[39,65,'#68412f',1],[44,65,'#56392b',0],[49,65,'#49372d',1]];
const standard={x:109*T,y:49*T},perunShrine={x:209*T,y:12*T},riverAltar={x:59*T,y:113*T},camp={x:17*T,y:55*T};
const portals=[{id:'miraHouse',name:'Miroslavina hiša',x:13*T,y:47*T},{id:'dwarfHall',name:'Dvorana Sivih zob',x:82*T,y:17*T},{id:'velesCave',name:'Velesova jama',x:184*T,y:25*T},{id:'elfLodge',name:'Hiša Belega gaja',x:172*T,y:32*T},{id:'riverMill',name:'Juretov mlin',x:61*T,y:92*T},{id:'kresnikInn',name:'Gostilna Srebrni petelin',x:47*T,y:55*T},{id:'kresnikForge',name:'Kresnikovska kovačija',x:49*T,y:47*T},{id:'kresnikHall',name:'Knežji dvor',x:41*T,y:47*T},{id:'kresnikTemple',name:'Svetišče žerjavice',x:47*T,y:45*T},{id:'kresnikSewer',name:'Kresnikovska kanalizacija',x:45*T,y:53*T},{id:'matjazCave',name:'Votla gora Kralja Matjaža',x:91*T,y:10*T},{id:'ajdTomb',name:'Ajdovska grobnica',x:132*T,y:98*T},{id:'trollMine',name:'Zapuščeni trolski rudnik',x:74*T,y:13*T},{id:'vilenica',name:'Jama Vilenica',x:181*T,y:43*T}];
const landmarks=[{name:'Jelševa vas',x:17,y:50,type:'town'},{name:'Kresnikovo',x:45,y:53,type:'town'},{name:'Lipov Dol',x:150,y:51,type:'town'},{name:'Rdeči tabor',x:100,y:44,type:'danger'},{name:'Modri tabor',x:119,y:57,type:'danger'},{name:'Beli gaj',x:170,y:35,type:'town'},{name:'Perunove ruševine',x:198,y:20,type:'danger'},{name:'Matjaževo pod Peco',x:86,y:16,type:'town'},{name:'Mlin ob Kolpi',x:62,y:94,type:'town'},{name:'Velesova jama',x:184,y:25,type:'danger'},{name:'Ajdovska grobnica',x:132,y:98,type:'danger'},{name:'Jama Vilenica',x:181,y:43,type:'danger'}];
portals.push({id:'shadowMaze',name:'Labirint treh senc',x:136*T,y:109*T});
const exploreSites=[
  {id:'charcoal',name:'Oglarska kopa',type:'camp',x:43*T,y:31*T,reward:'coin',amount:12,skill:'forage',xp:10,text:'Kopa je še topla. Med pepelom najdeš oglarske kovance in v skorjo vrezan znak treh sonc.'},
  {id:'wayshrine',name:'Znamenje svete Eme',type:'shrine',x:72*T,y:67*T,reward:'mushroom',amount:2,skill:'forage',xp:12,text:'Pod lesenim znamenjem je nekdo pustil suhe gobe za naslednjega popotnika.'},
  {id:'giantstep',name:'Stopinja ajda',type:'bones',x:104*T,y:27*T,reward:'ore',amount:1,skill:'mining',xp:18,text:'V skali je stopinja, večja od voza. V peti se modro lesketa odkrušena ruda.'},
  {id:'stonecircle',name:'Krog sojenic',type:'stones',x:112*T,y:82*T,reward:'berry',amount:3,skill:'forage',xp:15,text:'Trije kamni mečejo štiri sence. V sredini rastejo jagode, ki jih ptice ne kljuvajo.'},
  {id:'drownedcart',name:'Potopljeni voz',type:'wreck',x:58*T,y:36*T,reward:'coin',amount:20,skill:'forage',xp:14,text:'Pol voza je pogoltnil breg. V železnem okovu je ostala skrita mošnja.'},
  {id:'apiary',name:'Zapuščeni čebelnjak',type:'apiary',x:140*T,y:64*T,reward:'mushroom',amount:1,skill:'forage',xp:16,text:'Čebel ni več, toda panji še dišijo po kostanju. Za enim leži zdravilni zavitek.'},
  {id:'shepherd',name:'Pastirsko zavetje',type:'hut',x:125*T,y:101*T,reward:'coin',amount:14,skill:'combat',xp:12,text:'Na steni so zareze za vsako noč, ko je Divja jaga prečkala močvirje.'},
  {id:'hunter',name:'Lovčeva opazovalnica',type:'tower',x:194*T,y:62*T,reward:'berry',amount:2,skill:'combat',xp:16,text:'Z višine vidiš stare stečine med drevesi. Lovec je pod desko skril zalogo.'},
  {id:'velesidol',name:'Velesov mejnik',type:'idol',x:181*T,y:71*T,reward:'coin',amount:25,skill:'forage',xp:20,text:'Kamniti obraz gleda navzdol, proti koreninam. Darovi pred njim so prastari — eden ni.'},
  {id:'kurentfire',name:'Ugaslo kurentovo ognjišče',type:'fire',x:29*T,y:81*T,reward:'wood',amount:2,skill:'woodcut',xp:14,text:'Okoli pepela ležijo trakovi in zlomljen zvonec. Žerjavica se pri tvojem dotiku še enkrat zasveti.'}
];
const rnd=(x,y,n=0)=>{const v=Math.sin(x*127.1+y*311.7+n*71.9)*43758.5453;return v-Math.floor(v)};
function riverCenter(ty){
  const bend=(a,b)=>{const f=Math.max(0,Math.min(1,(ty-a)/(b-a)));return f*f*(3-2*f)};
  const natural=54+Math.sin(ty*.13)*5+bend(80,101)*6.7*Math.sin(ty*.169+.7)+bend(103,118)*3.1*Math.cos(ty*.341);
  const river=Math.max(natural,53.8-Math.max(0,39-ty,ty-47)*.65);
  // A quiet bend runs right below the mill paddles. World, maps and collision use this bank.
  const k=Math.max(0,Math.min(1,(11-Math.abs(ty-90.45))/9.2));
  return river+(56.96-river)*k*k*(3-2*k)
}
const bridges=(window.Dolina?[49.5,74.5,182.5,234.5]:[49.5,74.5]).map(z=>[riverCenter(z)+.5,z]);
const bridgeRoad=(x,z)=>bridges.some(([u,v])=>Math.abs(x-u)<6.65&&Math.abs(z-v)<2.16);
// A ford is a player movement option, not an NPC path or a dragon landing.
function riverBank(x,z){
  return x<35||x>73||z<7||z>=WH-7||bridgeRoad(x,z)?99:Math.abs(x-riverCenter(z)-.4)-2.15
}
function waterTile(tx,ty,ford=false){const river=(!ford||ty<7||ty>=WH-7)&&Math.abs(tx-riverCenter(ty))<2.2&&!bridges.some(([,z])=>Math.abs(ty+.5-z)<1.55);
  const lake=window.Dolina?Dolina.east.shore(tx+.5,ty+.5)<-.17:Math.hypot((tx-131)/1.2,ty-76)<10;
  return !!window.Dolina&&Dolina.east.pool(tx+.5,ty+.5)<-.05||tx<1||ty<1||tx>=WW-1||ty>=WH-1||river||lake}
function biomeAt(x,y){const tx=x/T,ty=y/T;
  if(window.Dolina){
    const east=Dolina.east;
    if(east.city(tx,ty)<2||tx>30&&tx<52&&ty>40&&ty<66)return 'village';
    if(east.snow(tx,ty)>.23)return 'mountain';
    if(east.shore(tx,ty)<8)return 'river'
  }
  if(tx>91&&tx<129&&ty>34&&ty<65)return'goblin';if(tx>62&&tx<164&&ty<32)return'mountain';if(tx>150&&tx<190&&ty>24&&ty<56)return'forest';if(tx>140&&tx<218&&ty>68&&ty<125)return'marsh';if(tx>185&&ty<34)return'ruins';if(Math.abs(tx-riverCenter(ty))<7)return'river';if(tx<38&&ty>39&&ty<69)return'village';return'forest'}
function pathTile(tx,ty){return(ty>=48&&ty<=50&&tx>5&&tx<178)||(ty>=56&&ty<=58&&tx>29&&tx<58)||(tx>=44&&tx<=46&&ty>47&&ty<64)||(tx>=81&&tx<=83&&ty>15&&ty<50)||(ty>=34&&ty<=36&&tx>145&&tx<188)||(tx>=168&&tx<=170&&ty>34&&ty<50)||(tx>=99&&tx<=101&&ty>41&&ty<51)||(ty>=56&&ty<=58&&tx>99&&tx<123)||(tx>=108&&tx<=110&&ty>48&&ty<58)||(tx>=61&&tx<=63&&ty>48&&ty<116)||(ty>=92&&ty<=94&&tx>53&&tx<72)||(tx>=149&&tx<=151&&ty>46&&ty<58)}
function baseState(){return{x:17*T,y:57*T,hp:100,maxHp:100,mana:100,xp:0,level:1,quest:0,scene:'world',weapon:'sword',armor:null,shield:'kresnikShield',inventory:{axe:1,sword:1,pick:1,kresnikShield:1,wood:0,mushroom:1,berry:0,flower:0,ore:0,coin:0,banner:0,scrap:0,bell:0,thunderRune:0,waterPearl:0,bones:0,bread:0,hide:0,goblinVest:0,ironScimitar:0,goldScimitar:0,sunShield:0},skills:{woodcut:0,forage:0,combat:0,mining:0,spirit:0,defence:0},settings:{weatherFx:true,screenShake:true},harvested:{},chests:{},discoveries:{},bossDead:false,stormDead:false,waterDead:false,dir:Math.PI/2,playtime:0}}
function hydrate(s){state=Object.assign(baseState(),s||{});state.inventory=Object.assign(baseState().inventory,s?.inventory||{});state.skills=Object.assign(baseState().skills,s?.skills||{});state.settings=Object.assign(baseState().settings,s?.settings||{});state.harvested=s?.harvested||{};state.chests=s?.chests||{};state.discoveries=s?.discoveries||{};player={walk:0,attack:0,attackHit:false,invuln:0,action:null,
  crouched:false,stance:0,turn:0,air:0,jumpHeight:0,follow:0,swingSide:1,combo:0};
  syncStance();if($('spellCount'))$('spellCount').textContent=''}
function load(){let s=null;try{s=JSON.parse(sessionStorage.getItem('mah-save-current')||(window.Dolina&&localStorage.getItem('mah-dolina-auto'))||'null')}catch(e){}hydrate(s)}
function save(){
  if(view){
    state.encounter=state.hp>0&&state.scene==='world'&&!state.ride?enemies
      .filter(e=>!e.dead&&!e.passive&&e.hp>0&&e.hp<e.max&&Math.hypot(e.x-state.x,e.y-state.y)<330)
      .map(e=>[e.id,e.hp,e.x,e.y]):[]
  }
  state.relics=loot.filter(o=>!o.taken&&(!adventure?o.id?.endsWith('Relic'):!o.expires||o.expires>state.playtime+saveClock));state.playtime+=saveClock;saveClock=0;const data=JSON.stringify(state);
  try{sessionStorage.setItem('mah-save-current',data)}catch{}
  try{
    if(window.Dolina)localStorage.setItem('mah-dolina-auto',data);
    if(state.activeSlot)localStorage.setItem('mah-save-'+state.activeSlot,data)
  }catch{notify('Shranjevanje ni uspelo. Preveri prostor v brskalniku.')}
}
function loadSlot(i){try{const s=JSON.parse(localStorage.getItem('mah-save-'+i));if(!s)return;hydrate(s);state.activeSlot=i;resources.length=enemies.length=fireflies.length=clouds.length=0;buildWorld();updateUI();menuOpen=false;$('mainMenu').classList.add('hidden');transitionTip();notify('Naložena shranjena igra '+i)}catch(e){notify('Shranjene igre ni mogoče naložiti.')}}
function saveSlot(i){state.activeSlot=i;save();renderSlots();notify('Igra shranjena v režo '+i);A.play('quest')}
function savedChapter(s){
  if(!view||!lore)return quests[s.quest]?.[0]||'Pustolovščina';
  const arc=lore.arc;
  if(s.embers?.ending)return '✓ '+arc.title;
  const i=Math.max(0,arc.chapters.findIndex(([,start,end])=>s.quest>=start&&s.quest<end));
  return (i+1)+' / '+arc.chapters.length+' · '+arc.chapters[i][0]
}
function renderSlots(){const box=$('saveSlots');box.innerHTML=[1,2,3].map(i=>{let s=null;try{s=JSON.parse(localStorage.getItem('mah-save-'+i))}catch(e){}const label=s?`${savedChapter(s)} · ${Math.floor((s.playtime||0)/60)} min`:'Prazna reža';return`<div class="save-slot"><span>Reža ${i}<small>${label}</small></span><button data-save="${i}">Shrani</button>${s?`<button data-load="${i}">Naloži</button>`:''}</div>`}).join('');if(window.Dolina){
    const close=document.createElement('button');close.textContent='Zapri';
    close.onclick=()=>box.classList.add('hidden');box.append(close)
  }
  box.querySelectorAll('[data-save]').forEach(b=>b.onclick=()=>saveSlot(+b.dataset.save));box.querySelectorAll('[data-load]').forEach(b=>b.onclick=()=>loadSlot(+b.dataset.load))}
// Index by 4-tile chunks. Keep units in the original 32 px coordinate system.
const buckets = new Map(), near = [];
let lastChunk=-1;
function localResources(x,y) {
  const bx = Math.floor(x/(T*4)), by = Math.floor(y/(T*4));
  const key=by*128+bx;
  if(key===lastChunk)return near;
  lastChunk=key;near.length = 0;
  for(let i=by-1;i<=by+1;i++) for(let j=bx-1;j<=bx+1;j++){
    const chunk = buckets.get(i*128+j);
    if(chunk) near.push(...chunk);
  }
  return near;
}
function indexResource(o) {
  lastChunk=-1;
  const key = Math.floor(o.y/(T*4))*128+Math.floor(o.x/(T*4));
  if(!buckets.has(key)) buckets.set(key,[]);
  buckets.get(key).push(o);
}
function addResource(type,tx,ty,id){resources.push({type,x:tx*T,y:ty*T,id,hp:type==='tree'?3:type==='rock'?4:1,max:type==='tree'?3:type==='rock'?4:1,bump:0});indexResource(resources.at(-1))}
function enemy(type,tx,ty,id){const stats={slime:[4,34],wolf:[6,62],goblin:[7,48],boss:[28,48],mountainTroll:[32,28],riverTroll:[24,32],caveTroll:[27,36],deer:[1,46],chicken:[1,22]}[type];const unit={type,x:tx*T,y:ty*T,id,hp:stats[0],max:stats[0],speed:stats[1],dead:Boolean(({boglug:state.bossDead,gromovnik:state.stormDead,povodni:state.waterDead})[id]),hit:0,attack:0,phase:rnd(tx,ty)*6.28,passive:type==='deer'||type==='chicken'};return adventure?.tune(unit)||unit}
function buildWorld(){
  for(let y=2;y<WH-2;y++)for(let x=2;x<WW-2;x++){if(window.Dolina&&(x>256||y>153)&&rnd(x,y,19)<.24)continue;if(bridgeRoad(x,y)||waterTile(x,y)||pathTile(x,y)||(x>8&&x<30&&y>42&&y<63)||(x>31&&x<58&&y>43&&y<64)||(x>142&&x<159&&y>44&&y<61)||(x>94&&x<124&&y>39&&y<61)||(x>162&&x<180&&y>28&&y<43)||(x>76&&x<90&&y>12&&y<24)||(x>190&&x<207&&y>14&&y<27)||(x>203&&x<215&&y>6&&y<19)||(x>54&&x<65&&y>108&&y<119)||(x>56&&x<69&&y>88&&y<100))continue;const b=biomeAt(x*T,y*T),r=rnd(x,y);if(b==='mountain'){if(r>.77)addResource('rock',x,y,'r'+x+'_'+y);else if(r>.71)addResource('tree',x,y,'t'+x+'_'+y)}else if(b==='marsh'){if(r>.93)addResource('tree',x,y,'t'+x+'_'+y);else if(r>.81&&r<.84)addResource('mushroom',x,y,'m'+x+'_'+y)}else{if(r>.91)addResource('tree',x,y,'t'+x+'_'+y);else if(r<.021)addResource('rock',x,y,'r'+x+'_'+y);else if(r>.82&&r<.84)addResource(x>145&&y<58?'flower':rnd(x,y,7)>.5?'berry':'mushroom',x,y,'f'+x+'_'+y)}}
  [[35,43],[40,61],[65,68],[73,37],[87,32],[105,71],[115,77],[130,89],[152,65],[187,74]].forEach((p,i)=>addResource('berry',p[0],p[1],'berry'+i));[[72,22],[79,27],[87,18],[91,31],[68,15],[98,20],[194,34],[202,42]].forEach((p,i)=>addResource('rock',p[0],p[1],'ore'+i));[[154,32],[160,44],[174,28],[181,42],[188,36],[150,52],[176,50]].forEach((p,i)=>addResource('flower',p[0],p[1],'moon'+i));
  [[29,65],[42,38],[65,61],[75,70],[86,37],[145,82],[188,61]].forEach((p,i)=>enemies.push(enemy('slime',p[0],p[1],'s'+i)));[[49,29],[70,40],[80,65],[93,27],[137,35],[158,60],[177,71],[199,48]].forEach((p,i)=>enemies.push(enemy('wolf',p[0],p[1],'w'+i)));// The banner road is neutral. Raiding parties guard the outer camps.
  const raiders=[[90,30],[93,32],[99,32],[103,30],[112,33],[114,30],[125,36],[129,35],[132,39],[135,40],[133,62],[136,65],[120,70],[122,73],[110,70],[109,74],[96,60],[97,63],[89,60],[85,62]];
  for(let i=0;i<20;i++)enemies.push(enemy('goblin',...(window.Dolina?raiders[i]:[94+(i*7)%31,36+(i*11)%31]),'g'+i));
  [[68,22],[71,27],[116,27]].forEach((p,i)=>enemies.push(enemy('mountainTroll',p[0],p[1],'mt'+i)));[[57,82],[64,105]].forEach((p,i)=>enemies.push(enemy('riverTroll',p[0],p[1],'rt'+i)));[[177,27],[134,95],[106,20]].forEach((p,i)=>enemies.push(enemy('caveTroll',p[0],p[1],'ct'+i)));[[31,69],[39,74],[150,60],[167,47],[67,97]].forEach((p,i)=>enemies.push(enemy('deer',p[0],p[1],'deer'+i)));for(let i=0;i<9;i++)enemies.push(enemy('chicken',35+(i*5)%20,45+(i*7)%17,'hen'+i));
  if(state.quest===6&&!state.bossDead)enemies.push(enemy('boss',111,48,'boglug'));if(state.quest===18&&!state.stormDead)enemies.push(enemy('boss',207,14,'gromovnik'));if(state.quest===23&&!state.waterDead)enemies.push(enemy('boss',60,111,'povodni'));
  for(let i=0;i<120;i++)fireflies.push({x:rnd(i,2)*WW*T,y:rnd(i,9)*WH*T,p:rnd(i,5)*6.28,s:7+rnd(i,8)*12});for(let i=0;i<12;i++)clouds.push({x:rnd(i,4)*W,y:30+rnd(i,8)*190,w:55+rnd(i,3)*90,s:5+rnd(i,6)*9});
}
function solidAt(x,y,r=10,vault=false,ford=false){if(view && state.scene==="world" && view.wall(x/T,y/T,r/T,-Infinity,vault))return true;if(state.scene!=='world')return x<56||x>W-56||y<82||y>H-55;if(waterTile(Math.floor(x/T),Math.floor(y/T),ford))return true;if(!view)for(const h of cityPlots){const hx=h[0]*T,hy=h[1]*T,dx=Math.abs(x-hx),dy=y-hy;if(dx<40+r&&dy>-69-r&&dy<4+r&&!(dx<11&&dy>-20))return true}if(!view)for(const n of npcs)if(Math.hypot(x-n.x,y-n.y)<r+12)return true;for(const o of localResources(x,y))if(!state.harvested[o.id]&&o.type!=='mushroom'&&o.type!=='berry'&&o.type!=='flower'&&Math.hypot(x-o.x,y-o.y)<r+13)return true;return false}
function notify(s){clearTimeout(toastTimer);ui.toast.textContent=s;ui.toast.classList.add('show');toastTimer=setTimeout(()=>ui.toast.classList.remove('show'),2200)}
function setWeather(kind,duration=32){weather=kind;weatherUntil=time+duration;document.querySelector('.weather').className='weather '+kind;if(kind==='storm')notify('Nebo se je razklalo. Prihaja Perunova nevihta.')}
function emit(x,y,color,n=9){for(let i=0;i<n;i++)particles.push({x,y,vx:(Math.random()-.5)*110,vy:-25-Math.random()*90,life:.45+Math.random()*.55,color,size:2+Math.random()*3})}
function floatText(s,x,y,color='#f1d586'){floaters.push({s,x,y,color,life:1})}
function addItem(k,n=1){state.inventory[k]=(state.inventory[k]||0)+n;A.play('pickup');floatText('+'+n+' '+items[k].name,state.x,state.y-24);updateUI();save()}
function gain(skill,n){state.skills[skill]+=n;const old=state.level;state.xp+=n;state.level=1+Math.floor(Math.sqrt(state.xp/45));if(state.level>old){state.maxHp+=10*(state.level-old);state.hp=state.maxHp;A.play('level');notify('Raven '+state.level+'! Moč v tebi raste.')}updateUI()}
function useMushroom(){if(!state.inventory.mushroom||adventure&&!adventure.free('mushroom')||state.hp>=state.maxHp)return;state.inventory.mushroom--;state.hp=Math.min(state.maxHp,state.hp+items.mushroom.heal);A.play('heal');emit(state.x,state.y,'#9fd46b',15);notify('Žerjavna toplota zaceli rane.');updateUI();save()}
function speak(name,lines,end){if(view)clearControls();dialogue={name,lines,i:0,end,partner:view&&state.scene==='world'&&['npc','place'].includes(target?.kind)?target.o:null};showLine()}
function showLine(){if($('taleChoices'))$('taleChoices').remove();ui.speaker.textContent=dialogue.name;ui.portrait.textContent=dialogue.name.split(' ').filter(x=>x[0]&&x[0]===x[0].toUpperCase()).map(w=>w[0]).slice(0,2).join('');
  ui.dialogue.scrollTop=0;ui.prompt.classList.remove('show');$('firstVoice')?.classList.remove('heard');
  if(view){const hint=ui.text.nextElementSibling;hint.querySelector('kbd').textContent=Dolina.journey.name('e');}
  ui.text.textContent=dialogue.lines[dialogue.i];ui.dialogue.classList.remove('hidden');A.play('talk')}
function nextLine(){if(!dialogue||dialogue.riddle)return;dialogue.i++;if(dialogue.i>=dialogue.lines.length){ui.dialogue.classList.add('hidden');const fn=dialogue.end;dialogue=null;if(fn)fn()}else showLine()}
// 3D encounters pause movement. No effects are committed until an answer is selected.
function choose(name,question,options){
  speak(name,[question]);const box=document.createElement('div');box.id='taleChoices';
  const page=dialogue;
  page.riddle=i=>{
    if(dialogue!==page||i>=options.length)return;
    box.remove();ui.dialogue.classList.add('hidden');dialogue=null;clearControls();
    if(i>=0)options[i][2]()
  };
  page.options=options.length;
  for(let i=0;i<=options.length;i++){
    const back=i===options.length,button=document.createElement('button');
    const k=document.createElement('kbd'),body=document.createElement('span');
    k.textContent=back?'Esc':Dolina.journey.name(''+(i+1));
    body.textContent=back?(Dolina.i18n.en?'Leave':'Odidi'):options[i][0];
    button.append(k,body);
    if(!back&&options[i][1]){
      const info=document.createElement('small');info.textContent=options[i][1];body.append(info)
    }
    button.onclick=ev=>{ev.stopPropagation();page.riddle(back?-1:i)};box.append(button)
  }
  ui.text.after(box)
}
function talkMira(){

  if(state.quest===0)speak('Mira',['Arin, ravno prav. Goblini z vzhoda so spet na bojni nogi. Tokrat zaradi barve zastave.','Rdečekape pravijo, da je rdeča pogumna. Modri škornji trdijo, da je modra pametna. Oboji so oboroženi in nihče ni ne eno ne drugo.','Poišči generala Gruba v Rdečem taboru onkraj reke. Poskusi izvedeti, kaj bi ga spravilo za isto mizo z generalom Nibom.'],()=>setQuest(1,'Nova naloga: Tri barve prepira'));
  else if(state.quest<4)speak('Mira',['Sledi vzhodni poti čez kamniti most. Na razpotju bodo njihove grde zastave pokazale smer.']);
  else if(state.quest===4)speak('Mira',['Mrakove jagode za modro, modra ruda za sijaj ... in malo pepela, da užaliva obe strani enako.','Tukaj je prazno praporje. Odnesi ga na Zborni kol v središču obeh taborov. Če vprašajo, je barva »dostojanstveno blatna«.'],()=>{state.inventory.berry-=5;state.inventory.ore-=3;state.inventory.banner=1;setQuest(5,'Prejel si nevtralno praporje.');A.play('quest')});
  else if(state.quest===7)speak('Mira',['Torej je Boglug pojedel zastavo in nato še skoraj tebe? To je nenavadno dober diplomatski izid.','Brez simbola se goblini nimajo za kaj prepirati. Dolina ima mir — vsaj do naslednje barve.'],()=>{state.inventory.coin+=80;completeQuest('Tri barve prepira','80 bakrencev\n900 bojnih EXP\nDostop do Belega gaja',9);gain('combat',900)});
  else speak('Mira',['Kadar diplomacija odpove, očitno potrebujemo več blata.']);
}
function talkGrub(){if(state.quest===1)speak('General Grub',['Stoj! Jaz General Grub, devetnajsti svojega imena! Rdeča najboljša barva. Tudi kri rdeča. Tudi juha, ko kuhar zameša lonec.','Nib pravi modra boljša. Pojdi k njemu. Povej mu Grub sprejme samo barvo, ki je boljša od obeh!'],()=>setQuest(2,'Poišči generala Niba v Modrem taboru.'));else if(state.quest>=5)speak('General Grub',['Blatna zastava grda. To pomeni poštena. Grub skoraj zadovoljen.']);else speak('General Grub',['Nib živi jugovzhodno. Sledi modrim cunjam in vonju slabe juhe.'])}
function talkNib(){if(state.quest===2)speak('General Nib',['Grub je bedak. Rdeča privabi bike in davkarje. Modra je barva strategije!','Toda barva boljša od obeh? Hm. Vaša Mira pozna barvila. Prinesi ji pet mrakovih jagod in tri kose modre rude. Naj naredi barvo, ki je nihče ne more zahtevati zase.'],()=>setQuest(3,'Zberi sestavine za nevtralno barvo.'));else speak('General Nib',['Ruda je v gorah severno od reke. Jagode rastejo ob poteh in v močvirju.'])}
function talkIva(){speak('Iva',['Zemljevid odpreš s tipko M. Rumeni diamant vedno pokaže naslednji cilj.','Če se izgubiš: reka deli dolino, dva kamnita mostova pa jo spet sestavita.'])}
function talkLada(){if(state.quest===9)speak('Lada iz Belega gaja',['Dobrodošel pod vejami, Arin. Zlatorog je izgubil srebrni zvonček. Brez njegovega glasu se poti pod Triglavom zapirajo.','Naberi šest mesečnic v Belem gaju. Njihov vonj bo razkril vhod v Velesovo jamo.'],()=>setQuest(10,'Nova naloga: Srebrni glas Zlatoroga'));else if(state.quest===11)speak('Lada iz Belega gaja',['Mesečnice kažejo proti črni pečini na vzhodu. Vstopi v Velesovo jamo in poišči srebrni zvonček.']);else if(state.quest===12)speak('Lada iz Belega gaja',['Spet slišim njegov glas. Zlatorog ti dovoljuje prehod v svoje kraljestvo.','Vzemi jekleno rezilo Belega gaja. Naj bo tvoja roka hitra, srce pa počasno.'],()=>{if(adventure)adventure.grant('steelSword');else state.inventory.steelSword=1;completeQuest('Srebrni glas Zlatoroga','Jekleni meč\n1.200 nabiralniških EXP\nVstop v kraljestvo Zlatoroga',13);gain('forage',1200)});else speak('Lada iz Belega gaja',['V Belem gaju ne govorimo glasno. Drevesa si zapomnijo ton.'])}
function talkBor(){if(state.quest===13)speak('Kovač Bor',['Velesove sence polzijo iz razpok. Moje kladivo jih ne doseže, tvoje rezilo pa jih morda bo.','Prinesi pet modrih rud in tri goblinske zaponke. Skujem ti orožje, ki pozna temo.'],()=>setQuest(14,'Nova naloga: Velesova senca'));else if(state.quest===15)speak('Kovač Bor',['Dobra ruda. Slabe zaponke. Ravno prav za črno rezilo.','Ne glej predolgo v njegovo kovino. Včasih pogleda nazaj.'],()=>{state.inventory.ore-=5;state.inventory.scrap-=3;if(adventure)adventure.grant('blackSword');else state.inventory.blackSword=1;completeQuest('Velesova senca','Črno rezilo Velesa\n1.500 rudarskih EXP\nDostop do škratovskih dvoran',16);gain('mining',1500)});else speak('Kovač Bor',['Ruda poje pod krampom. Če ne poje, udari močneje.'])}
function talkRadovan(){if(state.quest===16)speak('Žrec Radovan',['Perun je jezen. Vrhovi so tihi, čeprav bi morali grmeti. Nekdo je ukradel iskro z njegovega oltarja.','Pojdi do Perunovega svetišča na skrajnem severovzhodu. Ko se začne nevihta, ne beži.'],()=>setQuest(17,'Nova naloga: Perunov ukradeni grom'));else if(state.quest===19)speak('Žrec Radovan',['Grom se je vrnil v nebo, runa pa je izbrala tebe.','Runsko rezilo lahko nosi le bojevnik dvanajste ravni. Do takrat naj te spominja, kam raste pogum.'],()=>{if(adventure)adventure.grant('runeSword');else state.inventory.runeSword=1;state.inventory.thunderRune=1;completeQuest('Perunov ukradeni grom','Perunovo runsko rezilo\nPerunova runa\n2.000 bojnih EXP',20);gain('combat',2000)});else speak('Žrec Radovan',['Perun sliši dejanja. Molitve so le njihov odmev.'])}
function talkMiller(){if(state.quest===20)speak('Mlinar Jure',['Reka mi je ponoči odnesla mlinsko kolo, zjutraj pa ga vrnila iz čistega zlata. To ni darilo. To je opozorilo.','Prinesi tri polena in štiri žerjavne gobe k rečnemu oltarju južno od mlina. Povodni mož posluša samo tiste, ki nekaj vrnejo vodi.'],()=>setQuest(21,'Nova naloga: Nevesta iz globine'));else if(state.quest===24)speak('Mlinar Jure',['Biser! Torej reka sprejema mir. Morda bom zlato kolo vseeno prebarval.','Zlatorog ti pošilja zadnje darilo: zmajski meč, skovan iz luske, ki je nikoli ni imel noben zmaj.'],()=>{if(adventure)adventure.grant('dragonSword');else state.inventory.dragonSword=1;completeQuest('Nevesta iz globine','Zmajski meč Zlatoroga\nBiser Povodnega moža\n3.000 pustolovskih EXP\nKraljestvo Zlatoroga je odprto',25);gain('combat',3000)});else speak('Mlinar Jure',['Reka vedno vzame ovinek, kadar človek zahteva ravno pot.'])}
function talkAmbient(n){speak(n.name,[n.ambient||'Dolina je danes nenavadno tiha.'])}
function completeQuest(title,reward,next){ui.rewardTitle.textContent=title;ui.rewardText.textContent='Dobil si:\n'+reward;ui.questReward.classList.remove('hidden');state.quest=next;A.play('quest');save();updateUI()}
function setQuest(q,msg){state.quest=q;if(q===3&&state.inventory.berry>=5&&state.inventory.ore>=3)state.quest=4;if(q===10&&state.inventory.flower>=6)state.quest=11;if(state.quest===11&&state.inventory.bell)state.quest=12;if(q===14&&state.inventory.ore>=5&&state.inventory.scrap>=3)state.quest=15;if(q===21&&state.inventory.wood>=3&&state.inventory.mushroom>=4)state.quest=22;A.play('quest');if(msg)notify(msg);updateUI();save()}
function activateStandard(){if(state.quest!==5){notify('Na kolu visijo ostanki številnih slabih odločitev.');return}state.inventory.banner=0;if(state.truce==='loaf')state.truce='fight';setQuest(6,'Nekaj velikega prihaja iz grmovja ...');shake=14;emit(standard.x,standard.y,'#e5b654',35);const b=enemy('boss',111,48,'boglug');enemies.push(b);speak('Boglug',[window.Dolina?.i18n.en?'The metal is stuck! Get away from my throat!':'Kovina se je zataknila! Stran od mojega vratu!'])}
function activatePerun(){if(state.quest!==17){notify('Oltar je hladen, toda zrak diši po dežju.');return}setQuest(18,'Perunov grom je prebudil varuha!');setWeather('storm',45);shake=18;emit(perunShrine.x,perunShrine.y,'#d9e7ff',45);enemies.push(enemy('boss',207,14,'gromovnik'));speak('Gromovnik',['Kdor zahteva grom, mora najprej preživeti njegov glas.'])}
function activateRiver(){if(state.quest!==22){notify('Voda te opazuje brez oči.');return}state.inventory.wood-=3;state.inventory.mushroom-=4;setQuest(23,'Povodni mož je sprejel daritev ... in zahteva preizkus.');setWeather('rain',40);enemies.push(enemy('boss',60,111,'povodni'));speak('Povodni mož',['Ljudje vračate vodi le tisto, česar ne potrebujete. Pokaži mi, kaj si pripravljen braniti.'])}
let holdingTale=false,fadeTale,endTale,initialTale=false;
function presentTale(first=false){
  const screen=$('loadingScreen'),btn=$('holdTale');
  clearTimeout(fadeTale);clearTimeout(endTale);
  holdingTale=false;initialTale=first;
  screen.classList.remove('fade','hidden','reading');
  const end=()=>{
    screen.classList.add('fade');
    endTale=setTimeout(()=>{
      screen.classList.add('hidden');
      if(initialTale)$('mainMenu').classList.remove('hidden')
    },700)
  };
  if(btn){
    btn.setAttribute('aria-pressed','false');btn.textContent='Presledek · Ustavi pripoved';
    btn.onclick=()=>{
      if(screen.classList.contains('hidden'))return;
      clearTimeout(fadeTale);clearTimeout(endTale);
      holdingTale=!holdingTale;
      screen.classList.toggle('reading',holdingTale);
      btn.setAttribute('aria-pressed',String(holdingTale));
      btn.textContent=holdingTale?'Presledek · Nadaljuj':'Presledek · Ustavi pripoved';
      if(holdingTale){
        screen.classList.remove('fade');
        for(const k of Object.keys(keys))keys[k]=false;
        travel?.release()
      }else end()
    }
  }
  fadeTale=setTimeout(end,first?(view?3200:2200):view?1600:850)
}
function transitionTip(){const tips=['Ozke poti so varnejše, a ob njih prežijo razbojniki.',dolinaControls?'1 za meč · 2 za hrano · 3 za Kresnico · J za naloge in trgovino.':'Drži Space za hitre zaporedne udarce.','Vsaka kovina zahteva višjo bojno raven.','Mesečnice rastejo vzhodno od reke.','Vreme spreminja razpoloženje in glasbo doline.'];$('loadingTip').textContent='Namig: '+tips[Math.floor(Math.random()*tips.length)];window.Dolina?.journey?.loading();presentTale()}
function enterScene(p){adventure?.disarm();player.air=player.jumpHeight=0;player.drop=null;player.lock=null;A.play('door');state.returnX=state.x;state.returnY=state.y;state.scene=p.id;if(view)state.dir=-Math.PI/2;if(lore&&state.track===p.id)state.track=null;player.air=player.jumpHeight=0;player.safeGround=null;player.bolts=[];state.x=W/2;state.y=H-110;camera.x=camera.y=0;updateUI();transitionTip();save()}
function leaveScene(){A.play('door');player.air=player.jumpHeight=0;player.safeGround=null;player.drop=null;const door=view&&portals.find(o=>o.id===state.scene);state.scene='world';state.x=state.returnX||camp.x;state.y=state.returnY||camp.y;if(door&&Math.hypot(door.x-state.x,door.y-state.y)>80){state.x=door.x;state.y=door.y}if(!solidAt(state.x,state.y+28))state.y+=28;if(view&&solidAt(state.x,state.y))restoreWalkablePosition();updateUI();transitionTip();save()}
function openChest(){const id=state.scene;if(state.chests[id]){notify('Skrinja je prazna.');return}state.chests[id]=true;if(id==='miraHouse'){if(adventure)adventure.grant('ironSword');else state.inventory.ironSword=1;notify('Našel si železni meč!')}else if(id==='dwarfHall'){if(adventure)adventure.grant('adamantSword');else state.inventory.adamantSword=1;notify('Našel si adamantno rezilo. Zahteva 10. raven.')}else if(id==='velesCave'){state.inventory.bell=1;if(state.quest===11)setQuest(12,'Našel si srebrni zvonček. Vrni se k Ladi.');notify('Srebrni zvonček zazveni v temi.')}else if(id==='elfLodge'){if(adventure)adventure.grant('mithrilSword');else state.inventory.mithrilSword=1;notify('Našel si mitrilni meč. Zahteva 8. raven.')}else{state.inventory.coin+=25;notify('Našel si 25 bakrencev.')}A.play('quest');updateUI();save()}
function discoverSite(site){if(state.discoveries[site.id]){speak(site.name,[site.text]);return}state.discoveries[site.id]=true;if(adventure)adventure.grant(site.reward,site.amount);else state.inventory[site.reward]=(state.inventory[site.reward]||0)+site.amount;gain(site.skill,site.xp);A.play('quest');emit(site.x,site.y,'#e8c86d',24);speak(site.name,[site.text,`ODKRITJE: ${site.name}. Dobil si ${site.amount} × ${items[site.reward].name} in ${site.xp} EXP.`],()=>{updateUI();save()})}
// Work must be explicitly restarted after combat, even if E is still physically down.
function threat(){
  if(!view||state.scene!=='world'||state.ride||state.hp<=0)return null;
  let best=null,limit=76*76;
  for(const e of enemies){
    if(e.dead||e.passive)continue;
    const d=(state.x-e.x)**2+(state.y-e.y)**2;
    if(e===player.lock&&d<145**2&&openReach(e.x,e.y))return e;
    if(!player.lock&&e===player.foe&&e.opening>0&&d<61**2&&openReach(e.x,e.y))return e;
    if(d<limit&&openReach(e.x,e.y)){best=e;limit=d}
  }
  return best
}
function stopWork(){
  player.action=null;travel?.release()
}
function beginAction(o){if(view&&['tree','rock'].includes(o.type)&&player.tool!==o.type)return;if(player.action||player.attack||player.air||threat())return;const type=o.type==='tree'?'chop':o.type==='rock'?'mine':'pick';player.action={type,o,t:0,hit:false,total:type==='pick'?.42:.68,dir:Math.atan2(o.y-state.y,o.x-state.x)};if(!view)state.dir=player.action.dir}
function applyAction(a){const o=a.o;if(state.harvested[o.id])return;if(o.type==='tree'||o.type==='rock'){o.hp-=view&&o.type==='tree'&&state.tales?.klepec>=3?2:1;o.bump=1;A.play(o.type==='tree'?'chop':'mine');view?.impact(o);emit(o.x,o.y,o.type==='tree'?'#a77a43':'#9cabad',9);if(o.hp<=0){A.play(o.type==='tree'?'timber':'crumble');state.harvested[o.id]=true;addItem(o.type==='tree'?'wood':'ore');gain(o.type==='tree'?'woodcut':'mining',o.type==='tree'?7:9)}}else{state.harvested[o.id]=true;addItem(o.type);gain('forage',6)}if(state.quest===3&&state.inventory.berry>=5&&state.inventory.ore>=3)setQuest(4,'Sestavine zbrane. Vrni se k Miroslavi.');if(state.quest===10&&state.inventory.flower>=6)setQuest(state.inventory.bell?12:11,state.inventory.bell?'Vrni se k Ladi.':'Mesečnice kažejo pot v Velesovo jamo.');if(state.quest===14&&state.inventory.ore>=5&&state.inventory.scrap>=3)setQuest(15,'Material zbran. Vrni se h kovaču Borislavu.');if(state.quest===21&&state.inventory.wood>=3&&state.inventory.mushroom>=4)setQuest(22,'Daritev je pripravljena. Pojdi k rečnemu oltarju.');updateUI()}
function interact(){A.init();if(menuOpen||state.hp<=0)return;if(dialogue){nextLine();return}if(mapOpen){toggleMap();return}if(!target)return;const a=target;if(a.kind==='npc'){const fn=({mira:talkMira,iva:talkIva,grub:talkGrub,nib:talkNib,lada:talkLada,bor:talkBor,radovan:talkRadovan,miller:talkMiller}[a.o.id]);(fn||(()=>talkAmbient(a.o)))();return}if(a.kind==='site'){discoverSite(a.o);return}if(a.kind==='standard'){activateStandard();return}if(a.kind==='perun'){activatePerun();return}if(a.kind==='river'){activateRiver();return}if(a.kind==='portal'){enterScene(a.o);return}if(a.kind==='exit'){leaveScene();return}if(a.kind==='chest'){openChest();return}beginAction(a.o)}
function occupiedUI(){return !!(holdingTale||window.Dolina?.crossing?.active||adventure?.open||lore?.look||$('tavern')?.open)}
function inControl(){
  return !renderPaused&&!player.sitting&&!occupiedUI()&&!menuOpen&&!mapOpen&&!dialogue&&!view?.bagOpen()&&state.hp>0&&ui.questReward.classList.contains('hidden')
}
function syncStance(){
  document.querySelector('[data-tap="crouch"]')?.setAttribute('aria-pressed',String(player.crouched))
}
function toggleCrouch(){
  if(!view||!inControl()||state.ride||player.action||player.air)return;
  player.crouched=!player.crouched;
  syncStance()
}
function jump(){
  if(!view||!inControl()||state.ride||player.air||player.drop||player.action)return;
  player.crouched=false;syncStance();player.air=.68;A.play('jump')
}
function quickFood(){
  if(!inControl())return;
  if(view&&!state.ride&&state.scene==='world'&&state.quest===5&&state.truce==='loaf'&&
     Math.hypot(standard.x-state.x,standard.y-state.y)<55&&travel.focus()?.kind==='standard'){
    lore.arc.peace();return
  }
  const need=state.maxHp-state.hp;
  if(need<=0){notify('Življenje je polno.');return}
  const food=['bread','mushroom','herbStew'].filter(id=>adventure?adventure.free(id)>0:state.inventory[id]>0).map(id=>[id,items[id].heal]);
  const choice=food.find(([,n])=>n>=need)||food.at(-1);
  if(!choice){notify('Ni hrane. Poišči žerjavne gobe ali gostilno.');return}
  const [id,n]=choice;
  state.inventory[id]--;state.hp+=Math.min(n,need);
  A.play('heal');notify(items[id].name+' · +'+Math.min(n,need));updateUI();save()
}
// Keep a short memory for guided spells and the HUD. Only T can steer the camera.
function engage(e){
  if(!e||e.dead||e.passive)return;
  player.foe=e;player.foeFor=4.2;player.danger=3.5
}
function parry(){
  if(!inControl()||state.ride||state.scene!=='world'||player.air||player.parryCD>0)return;
  let source=null;
  for(const e of enemies){
    if(e.dead||e.passive||!(e.wind>0)||source&&source.wind<=e.wind)continue;
    if(Math.hypot(e.x-state.x,e.y-state.y)<70&&openReach(e.x,e.y))source=e
  }
  source??=threat();
  if(!source)return;
  stopWork();adventure.disarm();
  player.attack=player.follow=player.cast=0;player.queued=false;
  player.parry=player.guardTime=[.34,.285,.23][state.settings.difficulty]||.285;
  player.parryCD=.93;
  if(!player.lock)view.face(Math.atan2(source.y-state.y,source.x-state.x));
  A.play('guard')
}
function meetBlow(e){
  if(!(player.parry>0)||Math.cos(Math.atan2(e.y-state.y,e.x-state.x)-state.dir)<.17)return false;
  player.parry=0;player.invuln=Math.max(player.invuln,.2);
  state.mana=Math.min(100,state.mana+6);
  e.opening=.92;e.parried=true;e.hit=.21;e.attack=1.04;
  engage(e);A.play('parry');view.impact(e);emit(e.x,e.y,'#a4f6db',9);
  return true
}
function counter(e,power){
  const parried=e.parried;
  e.opening=0;e.parried=false;
  floatText(Dolina.i18n.en?'Counter!':'Protinapad!',e.x,e.y-49,'#abffe0');
  return power+Math.max(1,Math.ceil(power*((parried?1.8:.65)+(state.tales?.iztok>=3?.35:0))))
}
function attack(){
  if(!inControl()||state.ride||player.parry>0||player.cast>0&&player.castKind==='firefly'&&player.cast>.18)return;
  if(player.attack){
    if(view&&player.attack<.105)player.queued=true;
    return
  }
  player.queued=false;
  if(view&&state.scene==='world'&&!items[state.weapon]?.ranged){
    const enemy=threat();
    if(enemy){
      const angle=Math.atan2(enemy.y-state.y,enemy.x-state.x);
      if(enemy===player.lock||enemy.opening>0||Math.cos(angle-state.dir)>-.12||Math.hypot(enemy.y-state.y,enemy.x-state.x)<36)view.face(angle)
    }
  }
  stopWork();adventure?.disarm();
  A.init();
  if(view&&state.scene==='world'&&items[state.weapon]?.ranged==='arrow'){
    let best=Infinity,choice=null;
    for(const e of enemies){
      const x=e.x-state.x,y=e.y-state.y,d=Math.hypot(x,y);
      if(e.dead||e.passive||d>(items[state.weapon].range||320)||!bowLane(e))continue;
      const a=Math.atan2(y,x)-state.dir,rank=d+45*Math.abs(Math.atan2(Math.sin(a),Math.cos(a)))-(e===player.lock?80:0);
      if(rank<best){best=rank;choice=e}
    }
    const aim=player.lock||choice;
    if(aim)view.face(Math.atan2(aim.y-state.y,aim.x-state.x))
  }
  // Keep the original damage window. The visible recovery can overlap the next swing.
  const blend=player.follow/.14;
  player.combo=blend*blend*(3-2*blend);
  player.swingSide=blend>0?-player.swingSide:1;
  player.follow=0;player.attack=player.windup=items[state.weapon]?.ranged==='arrow'?.46:.23;player.attackHit=false;if(!items[state.weapon]?.ranged)A.play('sword')
}
function bowLane(o){
  const n=Math.ceil(Math.hypot(o.x-state.x,o.y-state.y)/8);
  for(let i=1;i<n;i++){
    const x=state.x+(o.x-state.x)*i/n,y=state.y+(o.y-state.y)*i/n;
    if(localResources(x,y).some(b=>!state.harvested[b.id]&&(b.type==='tree'||b.type==='rock')&&(b.x-x)**2+(b.y-y)**2<144))return false
  }
  return openReach(o.x,o.y)
}
function openReach(x,y){
  if(!view)return true;
  const dx=x-state.x,dy=y-state.y;
  const steps=Math.max(8,Math.ceil(Math.hypot(dx,dy)/9));
  for(let i=1;i<steps;i++)if(view.wall((state.x+dx*i/steps)/T,(state.y+dy*i/steps)/T,.044))return false;
  return true
}
function attackHit(){if(state.scene!=='world')return;
  const item=items[state.weapon];
  if(view&&item?.ranged){launch(item.ranged,item.weapon+Math.floor(state.level/4));return}for(const e of enemies){if(e.dead||view&&e.passive)continue;const d=Math.hypot(e.x-state.x,e.y-state.y),ang=Math.atan2(e.y-state.y,e.x-state.x),delta=Math.atan2(Math.sin(ang-state.dir),Math.cos(ang-state.dir));if(d<61&&(d<32||Math.abs(delta)<1.35)&&openReach(e.x,e.y)){const blade=items[state.weapon]||items.sword,dmg=view?adventure.strike(blade.weapon+Math.floor(state.level/4)):Math.max(1,blade.weapon+Math.floor(state.level/4));const punish=view&&e.opening>0;
    if(view)engage(e);
    // Armed enemies brace while winding up. Sidestep or parry, then answer the opening.
    const braced=view&&e.wind>0&&(e.type==='boss'||e.type==='goblin'||e.type.includes('Troll'));
    const dealt=punish?counter(e,dmg):braced?Math.floor(dmg*.4):dmg;
    if(!dealt){A.play('guard');view.impact(e);continue}
    e.hp-=dealt;e.hit=.2;view?.impact(e);shake=punish?5:3;A.play('hit');floatText('-'+dealt,e.x,e.y-25,'#ffdc91');emit(e.x,e.y,e.type==='goblin'||e.type==='boss'?'#79954f':'#85b797',10);if(e.hp<=0)kill(e)}}}
function kill(e){e.dead=true;gain('combat',e.type==='boss'?55:e.type==='goblin'?12:e.type==='wolf'?10:7);addItem(e.type==='goblin'||e.type==='boss'?'scrap':'coin',e.type==='boss'?5:1);if(e.id==='boglug'){state.bossDead=true;setQuest(7,'Boglug je premagan. Vrni se k Miroslavi.')}if(e.id==='gromovnik'){state.stormDead=true;setQuest(19,'Gromovnik je premagan. Vrni se k Radovanu.')}if(e.id==='povodni'){state.waterDead=true;state.inventory.waterPearl=1;setQuest(24,'Prejel si biser. Vrni se k mlinarju Jaromiru.')}if(state.quest===14&&state.inventory.ore>=5&&state.inventory.scrap>=3)setQuest(15,'Material zbran. Vrni se h kovaču Borislavu.');A.play('quest');emit(e.x,e.y,'#edc568',e.type==='boss'?45:12)}
function hurt(n,e){
  if(view&&e&&!e.passive&&!state.ride){stopWork();adventure.disarm();engage(e)}
  if(player.invuln||state.hp<=0)return;
  const guard=(items[state.armor]?.armor||0)+(items[state.shield]?.armor||0);
  let damage=view?adventure.damage(n,e,guard):Math.max(1,n-guard);
  if(view&&state.prayer>0){state.prayer--;damage=Math.ceil(damage/(state.tales?.veronika>=3?3:2));floatText('Blagoslov · '+state.prayer,state.x,state.y-45,'#ffd890')}
  state.hp-=damage;gain('defence',2);player.invuln=.85;shake=8;A.play('hurt');
  floatText('-'+damage,state.x,state.y-28,'#ff8478');
  if(state.hp<=0){state.hp=0;player.lock=null;ui.death.classList.remove('hidden')}
  updateUI()
}
// Arrows follow their initial heading. A spell instead retains its chosen
// opponent for the duration of the cast without granting a camera lock.
function aimBolt(kind,range){
  let choice=null,best=Infinity;
  for(const e of enemies){
    if(e.dead||e.passive)continue;
    const dx=e.x-state.x,dy=e.y-state.y,d=Math.hypot(dx,dy);
    if(d>range)continue;
    const angle=Math.atan2(dy,dx)-state.dir;
    const delta=Math.abs(Math.atan2(Math.sin(angle),Math.cos(angle)));
    const focused=e===player.foe&&player.foeFor>0;
    if(kind!=='arrow'&&d>88&&e!==player.lock&&!focused&&delta>1.17)continue;
    const priority=e===player.lock?2000:kind==='arrow'?0:focused?1200:e.wind>0?500:0;
    const score=d+delta*(kind==='arrow'?45:82)-priority;
    if(score>=best||!(kind==='arrow'?bowLane(e):openReach(e.x,e.y)))continue;
    best=score;choice=e
  }
  return choice
}
function launch(kind,damage){
  const large=kind==='firefly',range=large?416:items[state.weapon]?.range||320;
  const foe=aimBolt(kind,range);
  const dir=foe?Math.atan2(foe.y-state.y,foe.x-state.x):state.dir;
  const b={kind,x:state.x,y:state.y,dx:Math.cos(dir),dy:Math.sin(dir),speed:476,left:range,damage:adventure.strike(damage)};
  if(kind!=='arrow'){
    const distance=foe?Math.hypot(foe.x-state.x,foe.y-state.y):range;
    if(foe){
      if(!player.lock)view.face(dir);
      engage(foe)
    }
    const charge=large?.15:.073;
    player.cast=player.castLength=charge+(large?.26:.17);
    player.castKind=kind;player.charge=charge;
    Object.assign(b,{foe,age:0,charge,range,flight:Math.max(.19,Math.min(.86,distance/(large?350:414))),
      rise:(large?.75:.43)+Math.min(1.38,distance/236),bend:Math.min(18,distance*.084),tail:new Float32Array(54),n:0});
    palm(b)
  }
  (player.bolts??=[]).push(b);A.play(large?'firefly':kind==='arrow'?'bow':'star')
}
function palm(b){
  const f=Math.min(1,b.age/b.charge),d=7+10*f;
  b.x=b.fromX=state.x+d*b.dx+7*b.dy;
  b.y=b.fromY=state.y+d*b.dy-7*b.dx;
  b.alt=b.fromH=view.ground(state.x/T,state.y/T)+(player.jumpHeight||0)+1.04+.42*f-.24*(player.stance||0)
}
function boltHit(b,e){
  if(e.dead||e.passive)return;
  engage(e);const n=e.opening>0?counter(e,b.damage):b.damage;
  e.hp-=n;e.hit=.21;view.impact(e,b.kind==='arrow'?null:b.kind);A.play(b.kind==='firefly'?'burst':'hit');
  floatText('-'+n,e.x,e.y-25,b.kind==='star'?'#9dfbff':'#efff87');
  if(e.hp<=0)kill(e)
}
function guide(b,dt){
  const casting=b.age<b.charge;
  b.age+=dt;
  if(casting)palm(b);
  if(b.age<b.charge)return;
  const e=b.foe,elapsed=b.age-b.charge,u=Math.min(1,elapsed/b.flight);
  if(e&&(e.dead||e.passive||Math.hypot(e.x-b.fromX,e.y-b.fromY)>b.range*1.38)){b.left=0;return}
  const x=e?e.x:b.fromX+b.dx*b.range,y=e?e.y:b.fromY+b.dy*b.range;
  const h=view.ground(x/T,y/T)+(!e?1.14:e.type==='slime'?.38:e.type==='wolf'?.57:e.type==='boss'||e.type.includes('Troll')?1.32:.88);
  const f=u*(.62+.38*u),arc=4*f*(1-f);
  const nextX=b.fromX+(x-b.fromX)*f+b.dy*b.bend*arc,nextY=b.fromY+(y-b.fromY)*f-b.dx*b.bend*arc;
  const nextH=b.fromH+(h-b.fromH)*f+b.rise*arc;
  const n=Math.max(1,Math.ceil(Math.hypot(nextX-b.x,nextY-b.y)/5));
  const ax=(nextX-b.x)/n,az=(nextY-b.y)/n,ah=(nextH-b.alt)/n;
  // Sweep in 3D so a fence can be cleared, but a building still absorbs a spell.
  for(let i=0;i<n;i++){
    b.x+=ax;b.y+=az;b.alt+=ah;
    const tx=b.x/T,tz=b.y/T;
    if(view.wall(tx,tz,.035,b.alt)||b.alt<view.ground(tx,tz)){b.left=0;return}
  }
  if(!b.n||Math.hypot(b.x-b.tail[0],b.y-b.tail[1],(b.alt-b.tail[2])*T)>4){
    b.tail.copyWithin(3,0,51);b.tail[0]=b.x;b.tail[1]=b.y;b.tail[2]=b.alt;
    b.n=Math.min(18,b.n+1)
  }
  if(u>=1){b.left=0;if(e)boltHit(b,e)}
}
function flash(){
  if(!view||!inControl()||state.ride||player.parry>0||player.cooldown>0)return;
  if(state.scene!=='world'){notify('Kresnica potrebuje odprto nebo.');return}
  if(!spendMana(lore?.arc.gift()?15:20))return;
  player.attack=player.follow=0;player.queued=false;
  stopWork();adventure?.disarm();A.init();launch('firefly',8+Math.floor(state.level/3)+(items[state.weapon]?.ranged==='star'?Math.max(3,Math.floor(items[state.weapon].weapon*.7)):0));player.cooldown=3
}
function dew(){
  if(!view||!inControl()||state.ride)return;
  if(!state.blessing){notify('V Žalikinem gaju poišči žalik ženo.');return}
  if(player.dew>0){notify('Vilinska rosa · '+Math.ceil(player.dew)+' s');return}
  if(!spendMana(30))return;
  state.hp=Math.min(state.maxHp,state.hp+32);player.invuln=3;player.dew=28;
  A.play('heal');emit(state.x,state.y,'#84ffe2',27);notify('Vilinska rosa · zaščita za 3 sekunde');updateUI();save()
}
function spendMana(cost){
  if(state.mana<cost){notify('Premalo mane · '+cost+' MP');return false}
  state.mana-=cost;return true
}
function tickMagic(dt){
  if(state.mana<100)state.mana=Math.min(100,state.mana+dt*(player.sitting?10:player.lock||player.attack?1.5:3));
  if(player.dew>0){
    player.dew=Math.max(0,player.dew-dt);
    const n=String(Math.ceil(player.dew)||''),b=$('dewCount');
    if(b.textContent!==n)b.textContent=n
  }
  if(player.cooldown>0){
    player.cooldown=Math.max(0,player.cooldown-dt);
    const secs=Math.ceil(player.cooldown),b=$('spellCount');
    if(b.textContent!==String(secs||''))b.textContent=secs||''
  }
  if(player.cast>0)player.cast=Math.max(0,player.cast-dt);
  if(!player.bolts?.length)return;
  if(state.scene!=='world'||state.ride){player.bolts=[];return}
  for(const b of player.bolts){
    if(b.kind!=='arrow')guide(b,dt);
    else for(let distance=b.speed*dt;distance>0&&b.left>0;distance-=4){
      const step=Math.min(4,distance);b.left-=step;b.x+=step*b.dx;b.y+=step*b.dy;
      if(view.wall(b.x/T,b.y/T,.04)||localResources(b.x,b.y).some(o=>!state.harvested[o.id]&&['rock','tree'].includes(o.type)&&(o.x-b.x)**2+(o.y-b.y)**2<140)){b.left=0;break}
      const e=enemies.find(o=>!o.dead&&!o.passive&&(o.x-b.x)**2+(o.y-b.y)**2<15**2);
      if(e){b.left=0;boltHit(b,e)}
    }
    if(b.left<=0&&b.kind==='arrow')emit(b.x,b.y,'#efff71',7)
  }
  player.bolts=player.bolts.filter(b=>b.left>0)
}
const bodyRadius=e=>e.type==='boss'||e.type.includes('Troll')?28:e.type==='slime'?21:24;
function freeStep(x,y){
  if(solidAt(x,y,10,player.jumpHeight>=.78,!!view))return false;
  if(!view||state.scene!=='world')return true;
  if(view.cliff(state.x/T,state.y/T,x/T,y/T))return false;
  for(const n of npcs){
    if(Math.abs(x-n.x)>23||Math.abs(y-n.y)>23)continue;
    const d=(x-n.x)**2+(y-n.y)**2;
    if(d<22**2&&d<=(state.x-n.x)**2+(state.y-n.y)**2)return false
  }
  for(const e of enemies){
    if(e.dead||e.passive||Math.abs(e.x-x)>30||Math.abs(e.y-y)>30)continue;
    const d=(x-e.x)**2+(y-e.y)**2;
    if(d<bodyRadius(e)**2&&d<=(state.x-e.x)**2+(state.y-e.y)**2)return false
  }
  return true
}
function fallStep(x,y,dt){
  const z0=view.ground(x/T,y/T),z=view.ground(state.x/T,state.y/T);
  const step=Math.hypot(x-state.x,y-state.y)/T;
  // Only free falls accumulate. Walking the long way down a slope is safe.
  if(!player.drop&&step>0&&z0-z>step*1.72)player.drop={from:z0,h:z0,v:0};
  const f=player.drop;
  if(!f)return;
  f.v+=19*dt;f.h-=f.v*dt;
  const t=player.air/.68;
  player.jumpHeight=Math.max(0,f.h-z)+5.1*t*(1-t);
  if(f.h>z||player.air)return;
  player.drop=null;player.jumpHeight=0;
  const d=f.from-z;
  if(d<3.6)return;
  const hit=d>=6?state.hp:Math.ceil((d-3.4)*23);
  state.hp=Math.max(0,state.hp-hit);shake=10;A.play('hurt');
  floatText('−'+hit,state.x,state.y-28,'#ff8367');
  if(!state.hp){player.lock=null;clearControls();ui.death.classList.remove('hidden')}
  updateUI();save()
}
function updatePlayer(dt){
  if(view){
    tickMagic(dt);
    if(player.danger>0)player.danger-=dt;
    if(player.parryCD>0)player.parryCD=Math.max(0,player.parryCD-dt);
    if(player.parry>0)player.parry=Math.max(0,player.parry-dt);
    if(player.foe&&(player.foe.dead||(player.foeFor-=dt)<=0||state.ride||state.scene!=='world'))player.foe=null;
    if(state.ride||state.scene!=='world')player.parry=player.cast=0;
    const e=player.lock;
    if(e){
      if(e.dead||state.hp<=0||state.ride||state.scene!=='world'||Math.hypot(e.x-state.x,e.y-state.y)>(items[state.weapon]?.ranged==='arrow'?items[state.weapon].range||320:145)||!openReach(e.x,e.y))player.lock=null;
      else if(!dialogue)state.dir=Math.atan2(e.y-state.y,e.x-state.x)
    }
  }
  if(view&&state.ride){travel.fly(dt);return}
  if(player.air){
    player.air=Math.max(0,player.air-dt);
    const t=player.air/.68;player.jumpHeight=5.1*t*(1-t);
    if(!player.air){if(player.safeGround&&solidAt(state.x,state.y,10,false,!!view))Object.assign(state,player.safeGround);player.safeGround=null;A.play('land')}
  }
  if(view&&(player.action||keys.e)&&(keys.f||keys.primary||player.attack||threat()))stopWork();
  if(view&&player.tool&&threat())adventure.disarm();
  if(view&&keys.e&&!player.action&&!player.attack&&!player.air&&inControl()&&travel.gather(target))beginAction(target.o);
  if(player.action){
    const a=player.action;a.t+=dt;
    if(!a.hit&&a.t/a.total>.51){a.hit=true;applyAction(a)}
    if(a.t>=a.total){
      player.action=null;
      if(view&&player.tool&&state.harvested[a.o.id]&&a.type!=='pick'){stopWork();adventure.disarm()}
    }
  }
  player.follow=Math.max(0,player.follow-dt);
  if(player.attack){
    player.attack=Math.max(0,player.attack-dt);
    if(!player.attackHit&&player.attack<(player.windup===.46?.175:.12)){player.attackHit=true;attackHit()}
    if(!player.attack){player.follow=.14;if(player.queued)attack()}
  }else if((!dolinaControls&&keys[' '])||(dolinaControls&&keys.f)||keys.primary)attack();
  const free=inControl()&&!player.action;
  let dx=Number(!!(keys.d||!view&&keys.arrowright))-Number(!!(keys.a||!view&&keys.arrowleft));
  let dy=Number(!!(keys.s||!view&&keys.arrowdown))-Number(!!(keys.w||!view&&keys.arrowup));
  let speed=free?154:0;
  if(view){
    // Camera-relative vectors keep strafing independent from yaw.
    const facing=state.dir-view.orbit();
    player.turn+=(dx*.24-player.turn)*(1-Math.exp(-14*dt));
    player.stance+=((player.crouched?1:0)-player.stance)*(1-Math.exp(-16*dt));
    speed*=player.crouched?.46:1;
    const side=dx,front=-dy,scale=1/Math.max(1,Math.hypot(side,front));
    dx=(front*Math.cos(facing)-side*Math.sin(facing))*scale;
    dy=(front*Math.sin(facing)+side*Math.cos(facing))*scale;
    if(state.scene==='world'){
      const x=state.x/T,z=state.y/T,bank=riverBank(x,z);
      if(!player.air)speed*=bank<0?.69:Dolina.wilds.wet(x,z)?.81:1;
      else if(bank<1.5&&!player.drop){
        // A running leap spans the current. Running along the bank gets no boost.
        const across=Math.abs(dx-dy*(riverCenter(z+.5)-riverCenter(z-.5)));
        const push=Math.min(1,across*2,(1.5-bank)*2)*player.jumpHeight;
        speed*=1+1.35*push;
        player.jumpHeight+=.34*push
      }
    }
    player.vx=dx;player.vy=dy;
    if(free&&(dx||dy)&&!player.lock&&!player.attack&&!player.parry&&!(player.cast>.18))view.face(Math.atan2(dy,dx))
  }else{
    const len=Math.hypot(dx,dy)||1;dx/=len;dy/=len;
    if(free&&(dx||dy))state.dir=Math.atan2(dy,dx)
  }
  const nx=state.x+dx*speed*dt,ny=state.y+dy*speed*dt;
  const beforeX=state.x,beforeY=state.y;
  if(player.air&&!solidAt(state.x,state.y,10,false,!!view))player.safeGround={x:state.x,y:state.y};
  if(nx!==state.x&&freeStep(nx,state.y))state.x=nx;
  if(ny!==state.y&&freeStep(state.x,ny))state.y=ny;
  if(view&&speed&&(dx||dy)&&beforeX===state.x&&beforeY===state.y&&state.scene==='world'&&!player.lock){
    const step=speed*dt;
    for(const angle of [.62,-.62,1.12,-1.12,1.48,-1.48]){
      const u=dx*Math.cos(angle)-dy*Math.sin(angle),v=dy*Math.cos(angle)+dx*Math.sin(angle);
      if(freeStep(beforeX+u*step,beforeY+v*step)&&freeStep(beforeX+u*11,beforeY+v*11)){
        state.x+=u*step;state.y+=v*step;break
      }
    }
  }
  if(view&&state.scene==='world')fallStep(beforeX,beforeY,dt);
  else if(view&&lore?.room()?.mode)lore.trialStep();
  if(beforeX!==state.x||beforeY!==state.y){
    const moved=Math.hypot(state.x-beforeX,state.y-beforeY);
    player.walk+=moved*.065;
    if(!player.air){
      player.foot=(player.foot||0)+moved;
      if(player.foot>=(player.crouched?30:39)){
        player.foot=0;
        const x=state.x/T,z=state.y/T;
        const floor=state.scene!=='world'?(lore?.room()?'stone':'boards'):
          view&&(riverBank(x,z)<0||Dolina.wilds.wet(x,z))?'wade':view&&Dolina.wilds.snow(x,z)>.52?'snow':
          bridgeRoad(x,z)||x>31&&x<51&&z>42&&z<65?'stone':
          weather==='rain'||weather==='storm'||biomeAt(state.x,state.y)==='marsh'||view?.road(x,z)>.25?'mud':'grass';
        A.play(floor)
      }
    }
  }
  player.invuln=Math.max(0,player.invuln-dt);const maxX=state.scene==='world'?(WW-1)*T:W-56,maxY=state.scene==='world'?(WH-1)*T:H-55;state.x=Math.max(state.scene==='world'?T:56,Math.min(maxX,state.x));state.y=Math.max(state.scene==='world'?T:82,Math.min(maxY,state.y))}
function enemyStep(e,dx,dy){
  if(!view){e.x+=dx;e.y+=dy;return}
  if(!dx&&!dy)return;
  // Sweep against the same indexed trunks and boulders as the hero. An enemy
  // already inside a node in an old save is allowed to move out.
  const nodes=localResources(e.x,e.y);
  const free=(x,y)=>{
    if(view.wall(x/T,y/T,.22)||waterTile(Math.floor(x/T),Math.floor(y/T))||
       !e.passive&&(x-state.x)**2+(y-state.y)**2<bodyRadius(e)**2)return false;
    for(const o of nodes){
      if((o.type!=='rock'&&o.type!=='tree')||Math.abs(x-o.x)>21||Math.abs(y-o.y)>21||state.harvested[o.id])continue;
      const d=(x-o.x)**2+(y-o.y)**2;
      if(d<20**2&&d<=(e.x-o.x)**2+(e.y-o.y)**2)return false
    }
    return true
  };
  if(free(e.x+dx,e.y+dy)){e.x+=dx;e.y+=dy;return}
  // Keep the side of the detour stable until the direct approach opens.
  if(!e.passive&&Math.hypot(e.x-state.x,e.y-state.y)<=bodyRadius(e)+2)return;
  e.side??=Math.sin(e.phase)>0?1:-1;
  for(const a of [.79,1.58,-.79,-1.58]){
    const c=Math.cos(a),v=Math.sin(a)*e.side,x=e.x+c*dx-v*dy,y=e.y+v*dx+c*dy;
    if(free(x,y)){e.x=x;e.y=y;if(a<0)e.side*=-1;return}
  }
}
function updateEnemies(dt){if(state.ride||state.scene!=='world')return;for(const e of enemies){if(e.dead)continue;e.hit=Math.max(0,e.hit-dt);e.attack=Math.max(0,e.attack-dt);const d=Math.hypot(state.x-e.x,state.y-e.y);
  if(e.opening>0)e.opening=Math.max(0,e.opening-dt);
  if(d>=250)e.wind=0;
  if(e.passive){if(d<105){const a=Math.atan2(e.y-state.y,e.x-state.x);enemyStep(e,Math.cos(a)*e.speed*dt,Math.sin(a)*e.speed*dt)}else{enemyStep(e,Math.cos(time*.35+e.phase)*e.speed*.08*dt,Math.sin(time*.29+e.phase)*e.speed*.08*dt)}continue}if(d<250&&!dialogue&&!mapOpen&&!menuOpen){const a=Math.atan2(state.y-e.y,state.x-e.x)+Math.sin(time*1.7+e.phase)*.25;if(view&&d<bodyRadius(e)){
    // Separate legacy saves and enemies spawning directly underneath the player.
    for(let k=0;k<12;k++){
      const angle=a+Math.ceil(k/2)*(k%2?1:-1)*Math.PI/6;
      const x=state.x-Math.cos(angle)*(bodyRadius(e)+.1),y=state.y-Math.sin(angle)*(bodyRadius(e)+.1);
      if(!solidAt(x,y,7)){e.x=x;e.y=y;break}
    }
    continue
  }
  if(view){
    const heavy=e.type==='boss'||e.type.includes('Troll');
    const reach=heavy?47:e.type==='wolf'?39:35;
    if(e.pulse>0)continue;
    if(e.wind>0){
      e.wind=Math.max(0,e.wind-dt);
      if(!e.wind){
        const alignment=Math.cos(Math.atan2(state.y-e.y,state.x-e.x)-e.aim);
        const connects=d<reach+4&&alignment>.47&&openReach(e.x,e.y);
        e.attack=heavy?1.05:.79;
        if(connects){
          if(!meetBlow(e))hurt(heavy?15:e.type==='goblin'?9:e.type==='wolf'?11:7,e)
        }else{e.opening=.66;e.parried=false}
      }
    }else if(d<=reach&&e.attack<=0&&openReach(e.x,e.y)){
      e.wind=e.prepare=heavy?.64:e.type==='wolf'?.39:.49;
      e.aim=Math.atan2(state.y-e.y,state.x-e.x);
      if(!player.foe)engage(e);else player.danger=3.5;
      if(heavy||e.type==='goblin')A.play('goblin')
    }else if(d>bodyRadius(e)+3&&!(e.opening>0)&&e.hit<.14){
      enemyStep(e,Math.cos(a)*e.speed*dt,Math.sin(a)*e.speed*dt)
    }
    continue
  }
  if(d>25)enemyStep(e,Math.cos(a)*e.speed*dt,Math.sin(a)*e.speed*dt);if(d<34&&e.attack<=0&&openReach(e.x,e.y)){e.attack=1.15;if(e.type==='goblin'||e.type==='boss'||e.type.includes('Troll'))A.play('goblin');const heavy=e.type.includes('Troll');hurt(e.type==='boss'?17:heavy?14:e.type==='goblin'?9:e.type==='wolf'?11:7,e)}}}}
function nearest(){let b=null,d=55;if(state.scene!=='world'){const exit={x:W/2,y:H-55},chest={x:W/2+135,y:state.scene==='trenta80a'?317:H/2};if(Math.hypot(exit.x-state.x,exit.y-state.y)<d)b={kind:'exit',label:'Zapusti prostor'};if(Math.hypot(chest.x-state.x,chest.y-state.y)<d)b={kind:'chest',label:state.chests[state.scene]?'Preglej prazno skrinjo':'Odpri staro skrinjo'};target=b;if(lore)return;ui.prompt.classList.toggle('show',!!b&&!dialogue);if(ui.prompt.dataset.label!==(b?.label||'')){ui.prompt.dataset.label=b?.label||'';ui.prompt.innerHTML=b?actionHint+b.label:'';}return}for(const n of npcs){const q=Math.hypot(n.x-state.x,n.y-state.y);if(q<d){d=q;b={kind:'npc',o:n,label:'Govori: '+n.name}}}for(const o of localResources(state.x,state.y)){if(state.harvested[o.id])continue;const q=Math.hypot(o.x-state.x,o.y-state.y);if(q<d){d=q;b={kind:'resource',o,label:o.type==='tree'?'Posekaj drevo':o.type==='rock'?'Izkoplji modro rudo':o.type==='berry'?'Naberi mrakove jagode':o.type==='flower'?'Naberi mesečnico':'Naberi žerjavno gobo'}}}for(const p of portals){const q=Math.hypot(p.x-state.x,p.y-state.y);if(q<d){d=q;b={kind:'portal',o:p,label:'Vstopi: '+p.name}}}for(const site of exploreSites){const q=Math.hypot(site.x-state.x,site.y-state.y);if(q<d){d=q;b={kind:'site',o:site,label:(state.discoveries[site.id]?'Preglej: ':'Razišči: ')+site.name}}}if(Math.hypot(standard.x-state.x,standard.y-state.y)<d)b={kind:'standard',label:'Uporabi Zborni kol'};if(Math.hypot(perunShrine.x-state.x,perunShrine.y-state.y)<d)b={kind:'perun',label:'Dotakni se Perunovega oltarja'};if(Math.hypot(riverAltar.x-state.x,riverAltar.y-state.y)<d)b={kind:'river',label:'Položi daritev v reko'};target=b;if(lore)return;ui.prompt.classList.toggle('show',!!b&&!dialogue&&!mapOpen&&!menuOpen);if(ui.prompt.dataset.label!==(b?.label||'')){ui.prompt.dataset.label=b?.label||'';ui.prompt.innerHTML=b?actionHint+b.label:''}}
function updateFx(dt){for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=120*dt;p.life-=dt}for(const f of floaters){f.y-=28*dt;f.life-=dt}for(let i=particles.length-1;i>=0;i--)if(particles[i].life<=0)particles.splice(i,1);for(let i=floaters.length-1;i>=0;i--)if(floaters[i].life<=0)floaters.splice(i,1);for(const o of localResources(state.x,state.y))o.bump=Math.max(0,o.bump-dt*5)}
function questTarget(){switch(state.quest){case 0:return{x:npcs[0].x,y:npcs[0].y,label:'Pogovori se z Miro'};case 1:return{x:npcs[2].x,y:npcs[2].y,label:'Poišči generala Gruba'};case 2:return{x:npcs[3].x,y:npcs[3].y,label:'Poišči generala Niba'};case 3:return{x:78*T,y:24*T,label:'Zberi jagode in rudo'};case 4:return{x:npcs[0].x,y:npcs[0].y,label:'Vrni se k Miroslavi'};case 5:return{x:standard.x,y:standard.y,label:'Obesi nevtralno praporje'};case 6:return{x:111*T,y:48*T,label:'Premagaj Bogluga'};case 7:return{x:npcs[0].x,y:npcs[0].y,label:'Poročaj Miri'};case 9:return{x:npcs[4].x,y:npcs[4].y,label:'Poišči Lado v Belem gaju'};case 10:return{x:165*T,y:38*T,label:'Naberi 6 mesečnic'};case 11:return{x:184*T,y:25*T,label:'Vstopi v Velesovo jamo'};case 12:return{x:npcs[4].x,y:npcs[4].y,label:'Vrni zvonček Ladi'};case 13:return{x:npcs[5].x,y:npcs[5].y,label:'Poišči kovača Bora'};case 14:return{x:82*T,y:20*T,label:'Zberi 5 rud in 3 zaponke'};case 15:return{x:npcs[5].x,y:npcs[5].y,label:'Vrni se h kovaču Boru'};case 16:return{x:npcs[6].x,y:npcs[6].y,label:'Poišči žreca Radovana'};case 17:return{x:perunShrine.x,y:perunShrine.y,label:'Prebudi Perunov oltar'};case 18:return{x:207*T,y:14*T,label:'Premagaj Gromovnika'};case 19:return{x:npcs[6].x,y:npcs[6].y,label:'Vrni se k Radovanu'};case 20:return{x:npcs[7].x,y:npcs[7].y,label:'Poišči mlinarja Jureta'};case 21:return{x:70*T,y:88*T,label:'Zberi 3 polena in 4 gobe'};case 22:return{x:riverAltar.x,y:riverAltar.y,label:'Prinesi daritev rečnemu oltarju'};case 23:return{x:60*T,y:111*T,label:'Premagaj Povodnega moža'};case 24:return{x:npcs[7].x,y:npcs[7].y,label:'Vrni se k mlinarju Juretu'};default:return{x:205*T,y:10*T,label:'Vstopi v kraljestvo Zlatoroga'}}}
function setLabel(node,value){
  if(node.lastLabel===value)return;
  node.lastLabel=value;node.textContent=window.Dolina?.i18n?.t(value)??value
}
function update(dt,lastStep=true){if(state.hp>0){updatePlayer(dt);updateEnemies(dt);if(view)adventure.update(dt,lastStep);if(lastStep)nearest()}updateFx(dt);time+=dt;saveClock+=dt;if(saveClock>(player.lock||player.danger>0?3:9))save();if(time>weatherUntil)setWeather(Math.random()<.45?'sunny':Math.random()<.72?'cloudy':'rain',28+Math.random()*35);if(state.scene==='world'){camera.x+=(state.x-W/2-camera.x)*Math.min(1,dt*5);camera.y+=(state.y-H/2-camera.y)*Math.min(1,dt*5);camera.x=Math.max(0,Math.min(WW*T-W,camera.x));camera.y=Math.max(0,Math.min(WH*T-H,camera.y))}else camera.x=camera.y=0;shake=Math.max(0,shake-dt*25);if(!lastStep)return;const r=state.ride?'mountain':state.scene==='world'?biomeAt(state.x,state.y):lore?.room()||state.scene==='velesCave'?'ruins':state.scene==='dwarfHall'?'mountain':state.scene==='hearthHome'?state.cabin.music:'village';if(r!==currentRegion){currentRegion=r;ui.track.textContent=A.setRegion(r)}const locationName=state.scene==='world'?locationAt(state.x/T,state.y/T,r):lore?.known(state.scene)?.name||portals.find(p=>p.id===state.scene)?.name||'Notranjost';setLabel(ui.location,locationName);const g=questTarget(),dist=state.scene==='world'?Math.round(Math.hypot(g.x-state.x,g.y-state.y)/T):0;const hint=view?lore.hint(g):g.label;setLabel(ui.pin,hint);if(view)lore.status(g);const compass=state.scene==='world'?'Cilj: '+g.label+' · '+dist+' korakov':'Cilj: razišči prostor';setLabel(ui.compass,compass);const hour=Math.floor(((((state.playtime+saveClock)%240)/240)*24+6)%24);const clock=(hour<6?'Noč':hour<10?'Jutro':hour<18?'Dan':hour<21?'Večer':'Noč')+' · '+String(hour).padStart(2,'0')+(view?':00':':00 · Samodejno shranjevanje');setLabel(ui.clock,clock)}
function regionName(r){return{village:'Jelševa vas',forest:'Veliki zeleni gozd',river:'Reka Šepetalka',mountain:'Sivi zobje',marsh:'Močvirje kresnic',goblin:'Goblinska meja',ruins:'Ruševine starega kralja'}[r]}
function locationAt(x,y,r){if(view){const n=Dolina.places.name(x,y)||Dolina.province?.name(x,y);if(n)return n}if(view&&Dolina.wilds.bog(x,y)>.36)return'Tihi marost';if(view&&x>94&&x<108&&y<15)return'Peca';if(x>31&&x<58&&y>43&&y<64)return'Mesto Kresnikovo';if(x>142&&x<159&&y>44&&y<61)return'Lipov Dol';if(x>151&&x<188&&y>24&&y<57)return'Beli gaj vilincev';if(x>68&&x<98&&y<30)return'Matjaževo pod Peco';if(x>188&&y<35)return'Perunove ruševine';if(x>52&&x<73&&y>85)return'Polja ob Kolpi';if(x>24&&x<51&&y>61&&y<81)return'Zlata polja';return regionName(r)}
const sx=x=>Math.round(x-camera.x),sy=y=>Math.round(y-camera.y);
const visible=(x,y,margin=110)=>x>camera.x-margin&&x<camera.x+W+margin&&y>camera.y-margin&&y<camera.y+H+margin;
function tile(tx,ty){const x=tx*T-camera.x,y=ty*T-camera.y,b=biomeAt(tx*T,ty*T),n=rnd(tx,ty),path=pathTile(tx,ty);if(waterTile(tx,ty)){const riverDist=Math.abs(tx-riverCenter(ty)),edge=riverDist>1.15;X.fillStyle=edge?'#5f8982':'#31575f';X.fillRect(x,y,T+1,T+1);if(edge){X.fillStyle='#789b8d44';X.fillRect(x,y,T+1,T+1)}X.strokeStyle=edge?'#b0c4ad66':'#91aaa255';X.lineWidth=edge?1.5:1;const w=(time*(edge?5:11)+tx*11+ty*5)%40;X.beginPath();X.moveTo(x+w-12,y+9);X.lineTo(x+w+8,y+9);if(!edge){X.moveTo(x+30-w*.32,y+23);X.lineTo(x+42-w*.32,y+23)}X.stroke();return}const palettes={village:'#65734d',forest:'#4b6040',river:'#566d4d',mountain:'#6b7060',marsh:'#435748',goblin:'#656746',ruins:'#586154'},base=path?'#776c52':palettes[b];X.fillStyle=base;X.fillRect(x,y,T+1,T+1);if(path){X.fillStyle='#38342925';if(rnd(tx,ty,4)>.43){X.beginPath();X.ellipse(x+7+n*19,y+8+rnd(tx,ty,5)*17,2+n*3,1.3,0,0,7);X.fill()}if(weather==='rain'||weather==='storm'){X.fillStyle='#81908b32';X.beginPath();X.ellipse(x+9+n*13,y+22,5+n*3,2,0,0,7);X.fill()}}else{X.fillStyle=b==='mountain'?'#a3a58d3d':'#a8b67c35';if(rnd(tx,ty,2)>.65){X.beginPath();X.moveTo(x+6+rnd(tx,ty,3)*19,y+15);X.lineTo(x+8+rnd(tx,ty,3)*19,y+8);X.moveTo(x+9+rnd(tx,ty,6)*15,y+18);X.lineTo(x+11+rnd(tx,ty,6)*15,y+12);X.strokeStyle=X.fillStyle;X.lineWidth=1;X.stroke()}}}
function riverRibbon(y0,y1,half,color){const pts=[];for(let wy=y0;wy<=y1;wy+=12)pts.push([riverCenter(wy/T)*T-camera.x,wy-camera.y]);if(pts.length<2)return;X.beginPath();for(let i=0;i<pts.length;i++){const [cx,sy]=pts[i],px=cx-half;i?X.lineTo(px,sy):X.moveTo(px,sy)}for(let i=pts.length-1;i>=0;i--){const [cx,sy]=pts[i];X.lineTo(cx+half,sy)}X.closePath();X.fillStyle=color;X.fill()}
function drawHydrology(){if(state.scene!=='world')return;const minY=Math.max(32,camera.y-40),maxY=Math.min((WH-1)*T,camera.y+H+40);for(const [a,b] of[[T,47*T],[51*T,72*T],[76*T,(WH-1)*T]]){const y0=Math.max(a,minY),y1=Math.min(b,maxY);if(y1<=y0)continue;riverRibbon(y0,y1,73,'#668e86');riverRibbon(y0,y1,48,'#31575f');for(let wy=y0+18;wy<y1;wy+=46){const cx=riverCenter(wy/T)*T-camera.x,sy=wy-camera.y,drift=(time*12+wy*.17)%30;X.strokeStyle='#a9bbb055';X.lineWidth=1.5;X.beginPath();X.moveTo(cx-22+drift,sy);X.lineTo(cx-4+drift,sy);X.stroke()}}const lx=131*T-camera.x,ly=76*T-camera.y;if(lx>-400&&lx<W+400&&ly>-350&&ly<H+350){X.fillStyle='#668e86';X.beginPath();X.ellipse(lx,ly,13*T,11*T,0,0,7);X.fill();X.fillStyle='#31575f';X.beginPath();X.ellipse(lx,ly,10.8*T,8.8*T,0,0,7);X.fill();X.strokeStyle='#a9bbb044';for(let i=-6;i<=6;i+=2){X.beginPath();X.moveTo(lx-180+i*7,ly+i*21);X.lineTo(lx-135+i*7,ly+i*21);X.stroke()}}}
function shadow(x,y,w=22){X.fillStyle='#07100744';X.beginPath();X.ellipse(sx(x),sy(y)+12,w,7,0,0,7);X.fill()}
function atlasSprite(img,index,cols,rows,x,y,w,h,flip=false,pad=0){if(!img.complete||!img.naturalWidth)return false;const cellW=img.naturalWidth/cols,cellH=img.naturalHeight/rows,sw=cellW-pad*2,sh=cellH-pad*2,sxi=(index%cols)*cellW+pad,syi=Math.floor(index/cols)*cellH+pad;X.save();X.translate(x,y);if(flip)X.scale(-1,1);X.drawImage(img,sxi,syi,sw,sh,-w/2,-h,w,h);X.restore();return true}
function tree(o){const x=sx(o.x),y=sy(o.y),variant=rnd(o.x/T,o.y/T,7)>.48,wind=Math.sin(time*.8+o.x*.013)*.018+o.bump*.02;shadow(o.x,o.y,21);X.save();X.translate(x,y);X.rotate(wind);X.fillStyle='#493b2b';X.fillRect(-4,-35,8,39);if(!variant){for(const [dy,w] of[[-82,14],[-67,22],[-49,29],[-30,35]]){X.fillStyle='#314936';X.beginPath();X.moveTo(0,dy);X.lineTo(-w,dy+35);X.lineTo(w,dy+35);X.closePath();X.fill();X.fillStyle='#607a4e';X.beginPath();X.moveTo(-3,dy+5);X.lineTo(-w*.58,dy+29);X.lineTo(w*.2,dy+29);X.closePath();X.fill()}}else for(const [dx,dy,r] of[[0,-60,21],[-15,-46,17],[15,-45,18],[0,-31,21]]){X.fillStyle='#314936';X.beginPath();X.arc(dx,dy,r,0,7);X.fill();X.fillStyle='#6f8757';X.beginPath();X.arc(dx-4,dy-5,r*.58,0,7);X.fill()}X.restore()}
function rock(o){const x=sx(o.x),y=sy(o.y),ore=o.id.startsWith('ore');shadow(o.x,o.y,18);X.fillStyle=ore?'#565f5e':'#74796d';X.beginPath();X.moveTo(x-23,y+13);X.lineTo(x-18,y-6);X.lineTo(x-6,y-20);X.lineTo(x+10,y-16);X.lineTo(x+23,y-2);X.lineTo(x+18,y+14);X.closePath();X.fill();X.fillStyle='#a6aa98';X.beginPath();X.moveTo(x-15,y-5);X.lineTo(x-5,y-15);X.lineTo(x+8,y-12);X.lineTo(x+1,y-7);X.closePath();X.fill();X.fillStyle='#667b4d';X.beginPath();X.ellipse(x-11,y+7,9,4,-.2,0,7);X.fill();if(ore){X.strokeStyle='#708f99';X.lineWidth=3;X.beginPath();X.moveTo(x+8,y-12);X.lineTo(x+2,y-3);X.lineTo(x+9,y+9);X.stroke()}}
function forage(o){const x=sx(o.x),y=sy(o.y);if(o.type==='berry'){X.fillStyle='#2a5735';X.fillRect(x-9,y,18,11);X.fillStyle='#6658ad';X.fillRect(x-7,y-4,5,5);X.fillRect(x+2,y-7,5,5);X.fillRect(x+6,y+1,4,4)}else if(o.type==='flower'){X.strokeStyle='#b7c7a6';X.lineWidth=2;X.beginPath();X.moveTo(x,y+8);X.lineTo(x,y-2);X.stroke();X.fillStyle='#d8e4ee';for(let i=0;i<5;i++){X.beginPath();X.arc(x+Math.cos(i*1.256)*5,y-5+Math.sin(i*1.256)*5,3,0,7);X.fill()}X.fillStyle='#e9c96a';X.fillRect(x-2,y-7,4,4)}else{X.fillStyle='#dfd1a5';X.fillRect(x-2,y,4,9);X.fillStyle='#c45b45';X.beginPath();X.arc(x,y,7+Math.sin(time*2+o.x)*.5,Math.PI,Math.PI*2);X.fill();X.fillStyle='#f2bd76';X.fillRect(x-3,y-5,2,2)}}
function person(x,y,body,hair,walk=0,dir=0,goblin=false,anim=null){const px=sx(x),py=sy(y),stride=Math.sin(walk),bob=Math.abs(stride)*-1.4,dwarf=body==='#72533d';shadow(x,y,goblin?10:8);X.save();X.translate(px,py+bob);const skin=goblin?'#758851':'#b98762',torso=dwarf?14:11;X.strokeStyle='#292820';X.lineWidth=3;X.beginPath();X.moveTo(-3,8);X.lineTo(-4-stride*3,22);X.moveTo(3,8);X.lineTo(4+stride*3,22);X.stroke();X.fillStyle=body;X.beginPath();X.moveTo(-torso/2,-9);X.lineTo(torso/2,-9);X.lineTo(torso/2+2,9);X.lineTo(-torso/2-2,9);X.closePath();X.fill();X.strokeStyle='#1c211b55';X.stroke();X.fillStyle=skin;X.beginPath();X.ellipse(0,-16,goblin?6:5,goblin?6:7,0,0,7);X.fill();if(goblin){X.beginPath();X.moveTo(-5,-17);X.lineTo(-10,-15);X.lineTo(-5,-13);X.fill();X.beginPath();X.moveTo(5,-17);X.lineTo(10,-15);X.lineTo(5,-13);X.fill()}X.fillStyle=hair;X.beginPath();X.arc(0,-19,6,Math.PI,Math.PI*2);X.fill();X.fillStyle='#1a1c17';X.fillRect(Math.cos(dir)>0?2:-3,-17,1.5,1.5);const arm=stride*4;X.strokeStyle=skin;X.lineWidth=2.5;X.beginPath();X.moveTo(-5,-5);X.lineTo(-7+arm,7);X.moveTo(5,-5);X.lineTo(7-arm,7);X.stroke();if(anim)drawTool(anim,dir);X.restore()}
function drawArin(x,y,walk,dir,anim){person(x,y,'#496b58','#4b3428',walk,dir,false,anim)}
function drawTool(anim,dir){const p=Math.max(0,Math.min(1,anim.progress||0)),smooth=t=>t*t*(3-2*t);let swing;if(p<.24)swing=-1.25-smooth(p/.24)*.42;else if(p<.62)swing=-1.67+smooth((p-.24)/.38)*2.55;else swing=.88-smooth((p-.62)/.38)*.62;const heavy=anim.type==='chop'||anim.type==='mine',angle=dir+swing*(heavy?1.08:1);X.save();X.rotate(angle);X.translate(1,-2);X.fillStyle='#b98762';X.beginPath();X.arc(7,0,3.4,0,7);X.arc(16,0,3.1,0,7);X.fill();X.strokeStyle='#8f6840';X.lineWidth=3;X.beginPath();X.moveTo(5,0);X.lineTo(28,0);X.stroke();if(anim.type==='chop'){X.fillStyle='#b9c1bb';X.beginPath();X.moveTo(25,-10);X.lineTo(34,-7);X.lineTo(31,9);X.lineTo(25,6);X.closePath();X.fill()}else if(anim.type==='mine'){X.strokeStyle='#b7c0bb';X.lineWidth=4;X.beginPath();X.moveTo(23,-10);X.quadraticCurveTo(32,0,23,10);X.stroke()}else{const blade=items[state.weapon]||items.sword;X.strokeStyle=blade===items.goldScimitar?'#f1cc57':'#d8ded6';X.lineWidth=4;X.beginPath();X.moveTo(26,0);if(blade.scimitar){X.quadraticCurveTo(40,8,46,-5);X.quadraticCurveTo(43,8,31,5)}else X.lineTo(45,0);X.stroke();X.fillStyle='#c5a85d';X.fillRect(23,-6,3,12)}X.restore()}
function goblinEnemy(e){const p=e.attack>.75?{type:'attack',progress:(1.15-e.attack)/.4}:null;person(e.x,e.y,e.type==='boss'?'#6b4130':'#665638','#302a1d',time*5+e.phase,Math.atan2(state.y-e.y,state.x-e.x),true,p);const x=sx(e.x),y=sy(e.y);if(e.type==='boss'){X.fillStyle='#a9513c';X.fillRect(x-18,y-27,36,6)}if(e.hp<e.max){X.fillStyle='#151915';X.fillRect(x-18,y-32,36,4);X.fillStyle='#c3594f';X.fillRect(x-18,y-32,36*e.hp/e.max,4)}}
function creature(e){if(e.type==='goblin'||e.type==='boss'){goblinEnemy(e);return}const x=sx(e.x),y=sy(e.y),p=Math.sin(time*4+e.phase);shadow(e.x,e.y,e.type.includes('Troll')?23:14);X.save();if(e.hit)X.globalAlpha=.55;if(e.type.includes('Troll')){const cave=e.type==='caveTroll',river=e.type==='riverTroll';X.fillStyle=cave?'#9a988a':river?'#536d63':'#66704d';X.beginPath();X.ellipse(x,y-2,22+p*.6,28,0,0,7);X.fill();X.fillStyle='#3e3a31';X.fillRect(x-16,y+14,9,17);X.fillRect(x+7,y+14,9,17);X.fillStyle=cave?'#d4d0ba':'#81745c';X.beginPath();X.ellipse(x,y-24,15,13,0,0,7);X.fill();X.fillStyle='#211f1b';X.fillRect(x-7,y-27,3,3);X.fillRect(x+5,y-27,3,3);X.strokeStyle='#493826';X.lineWidth=6;X.beginPath();X.moveTo(x-18,y-8);X.lineTo(x-29,y+14);X.moveTo(x+18,y-8);X.lineTo(x+29,y+14);X.stroke()}else if(e.type==='deer'){X.fillStyle='#876947';X.beginPath();X.ellipse(x,y,18,10,0,0,7);X.fill();X.fillRect(x+12,y-11,8,13);X.fillStyle='#d7c49d';X.fillRect(x+17,y-10,2,2);X.strokeStyle='#4b3827';X.lineWidth=2;X.beginPath();X.moveTo(x-10,y+7);X.lineTo(x-12,y+19);X.moveTo(x+9,y+7);X.lineTo(x+11,y+19);X.moveTo(x+16,y-10);X.lineTo(x+12,y-20);X.moveTo(x+17,y-11);X.lineTo(x+22,y-20);X.stroke()}else if(e.type==='chicken'){X.fillStyle='#d4c7a4';X.beginPath();X.ellipse(x,y+4,8,7,0,0,7);X.fill();X.fillStyle='#a84c3d';X.fillRect(x+4,y-6,4,5);X.fillStyle='#d2a34f';X.fillRect(x+7,y,5,2)}else if(e.type==='slime'){X.fillStyle='#6fa24b';X.beginPath();X.ellipse(x,y+3,16+p,13-p*.5,0,Math.PI,0);X.lineTo(x+16,y+11);X.lineTo(x-16,y+11);X.fill();X.fillStyle='#172014';X.fillRect(x-7,y,3,3);X.fillRect(x+5,y,3,3)}else{X.fillStyle='#555f55';X.fillRect(x-14,y-7,27,16);X.fillStyle='#737d6f';X.fillRect(x+8,y-12,14,12);X.fillStyle='#d1c090';X.fillRect(x+18,y-10,2,2);X.fillStyle='#343a33';X.fillRect(x-12,y+8,5,9);X.fillRect(x+6,y+8,5,9)}X.restore();if(!e.passive&&e.hp<e.max){X.fillStyle='#171b17';X.fillRect(x-20,y-38,40,4);X.fillStyle='#c45b4f';X.fillRect(x-20,y-38,40*e.hp/e.max,4)}}
function house(tx,ty,roof='#56392b',kind=0){const x=sx(tx*T),y=sy(ty*T),w=kind===2?82:74,h=kind===1?56:50;shadow(tx*T,ty*T,w*.48);X.fillStyle='#6b6a5d';X.fillRect(x-w/2-3,y-h/2,w+6,h/2+25);X.fillStyle=kind===1?'#c1ae86':kind===2?'#a89168':'#d0bd94';X.fillRect(x-w/2,y-h/2-7,w,h);X.strokeStyle='#503d2b';X.lineWidth=3;X.strokeRect(x-w/2,y-h/2-7,w,h);X.beginPath();X.moveTo(x-w/2+11,y-h/2-7);X.lineTo(x-w/2+11,y+h/2-7);X.moveTo(x+w/2-11,y-h/2-7);X.lineTo(x+w/2-11,y+h/2-7);X.moveTo(x-w/2,y-4);X.lineTo(x+w/2,y-4);X.stroke();X.fillStyle=roof;X.beginPath();X.moveTo(x-w/2-8,y-h/2-8);X.lineTo(x,y-h-24);X.lineTo(x+w/2+8,y-h/2-8);X.lineTo(x+w/2,y-h/2+1);X.lineTo(x,y-h-13);X.lineTo(x-w/2,y-h/2+1);X.closePath();X.fill();X.strokeStyle='#2f291f';X.lineWidth=2;X.stroke();X.strokeStyle='#94735666';X.lineWidth=1;for(let i=-w/2+6;i<w/2;i+=8){X.beginPath();X.moveTo(x,y-h-21);X.lineTo(x+i,y-h/2-4);X.stroke()}X.fillStyle='#493426';X.fillRect(x-7,y+4,14,20);X.fillStyle='#8db0a4';for(const dx of[-w/2+17,w/2-25]){X.fillRect(x+dx,y-h/2+3,9,9);X.strokeStyle='#34443f';X.strokeRect(x+dx,y-h/2+3,9,9);X.beginPath();X.moveTo(x+dx+4.5,y-h/2+3);X.lineTo(x+dx+4.5,y-h/2+12);X.stroke()}if(kind===1){X.fillStyle='#4c4233';X.fillRect(x+w/2-13,y-h-28,8,20);X.fillStyle='#e59a45aa';X.fillRect(x+w/2+5,y-5,4,5)}if(kind===2){X.fillStyle='#6e3e32';X.fillRect(x-w/2-6,y+3,18,7);X.fillStyle='#d8bd75';X.fillRect(x-w/2-2,y+5,10,3)}}
function hayrack(tx,ty){const x=sx(tx*T),y=sy(ty*T);shadow(tx*T,ty*T,48);X.strokeStyle='#4b3c2b';X.lineWidth=6;X.beginPath();X.moveTo(x-38,y+22);X.lineTo(x-34,y-37);X.moveTo(x+38,y+22);X.lineTo(x+34,y-37);X.stroke();X.lineWidth=3;for(let i=-26;i<28;i+=10){X.beginPath();X.moveTo(x-32,y+i);X.lineTo(x+32,y+i);X.stroke()}X.fillStyle='#4a3a29';X.beginPath();X.moveTo(x-48,y-35);X.lineTo(x,y-58);X.lineTo(x+48,y-35);X.lineTo(x+40,y-27);X.lineTo(x,y-46);X.lineTo(x-40,y-27);X.closePath();X.fill();X.fillStyle='#a58b4f';X.fillRect(x-29,y-5,58,13)}
function well(tx,ty){const x=sx(tx*T),y=sy(ty*T);shadow(tx*T,ty*T,18);X.fillStyle='#686a5d';X.beginPath();X.ellipse(x,y+5,20,9,0,0,7);X.fill();X.fillStyle='#222d2d';X.beginPath();X.ellipse(x,y+2,13,5,0,0,7);X.fill();X.strokeStyle='#58412d';X.lineWidth=4;X.beginPath();X.moveTo(x-17,y+1);X.lineTo(x-17,y-25);X.moveTo(x+17,y+1);X.lineTo(x+17,y-25);X.moveTo(x-20,y-24);X.lineTo(x+20,y-24);X.stroke()}
function stall(tx,ty,color){const x=sx(tx*T),y=sy(ty*T);X.fillStyle='#5a422e';X.fillRect(x-22,y-3,44,17);X.fillStyle=color;X.fillRect(x-25,y-21,50,13);X.fillStyle='#d0b56c';for(let i=-18;i<20;i+=12)X.fillRect(x+i,y+1,7,5)}
function exploreProp(o){if(!visible(o.x,o.y,70))return;const x=sx(o.x),y=sy(o.y),seen=state.discoveries[o.id];X.save();X.strokeStyle='#302c22';X.lineWidth=3;X.fillStyle='#71694f';if(o.type==='camp'||o.type==='fire'){X.fillStyle='#4b3828';X.beginPath();X.ellipse(x,y+5,22,8,0,0,7);X.fill();for(let i=-1;i<=1;i++){X.strokeStyle='#6d4b30';X.beginPath();X.moveTo(x-15,y+6+i*3);X.lineTo(x+15,y+i*3);X.stroke()}if(!seen){X.fillStyle='#d57d38';X.beginPath();X.moveTo(x,y+3);X.quadraticCurveTo(x-8,y-9,x,y-20);X.quadraticCurveTo(x+10,y-7,x,y+3);X.fill()}}else if(o.type==='shrine'||o.type==='idol'){X.fillStyle='#696d60';X.fillRect(x-10,y-25,20,31);X.fillStyle='#98987c';X.fillRect(x-6,y-20,12,7);X.strokeStyle='#36382f';X.beginPath();X.moveTo(x-4,y-13);X.lineTo(x+4,y-7);X.moveTo(x+4,y-13);X.lineTo(x-4,y-7);X.stroke()}else if(o.type==='stones'||o.type==='bones'){for(let i=0;i<3;i++){const a=i*2.1;X.fillStyle=i===1?'#8a8977':'#6f7467';X.beginPath();X.ellipse(x+Math.cos(a)*17,y+Math.sin(a)*7-8,7,15,Math.sin(a)*.2,0,7);X.fill()}}else if(o.type==='wreck'){X.strokeStyle='#61452e';X.lineWidth=5;X.strokeRect(x-20,y-15,33,18);X.beginPath();X.arc(x-16,y+7,7,0,7);X.arc(x+12,y+7,7,0,7);X.stroke()}else if(o.type==='apiary'){for(let i=0;i<3;i++){X.fillStyle=i%2?'#8b6d36':'#a18443';X.fillRect(x-19+i*13,y-18,10,23)}X.fillStyle='#523b27';X.fillRect(x-23,y+5,45,5)}else if(o.type==='hut'){X.fillStyle='#6f5538';X.fillRect(x-20,y-18,40,25);X.fillStyle='#493727';X.beginPath();X.moveTo(x-25,y-17);X.lineTo(x,y-38);X.lineTo(x+25,y-17);X.fill()}else if(o.type==='tower'){X.strokeStyle='#59432e';X.lineWidth=5;X.beginPath();X.moveTo(x-14,y+10);X.lineTo(x-9,y-32);X.moveTo(x+14,y+10);X.lineTo(x+9,y-32);X.moveTo(x-14,y-14);X.lineTo(x+14,y-14);X.stroke();X.fillStyle='#665039';X.fillRect(x-17,y-37,34,8)}if(!seen){const glow=.55+.4*Math.sin(time*3+o.x);X.fillStyle=`rgba(238,207,105,${glow})`;X.beginPath();X.arc(x,y-43,3,0,7);X.fill();X.strokeStyle='#ecd98b88';X.lineWidth=1;X.beginPath();X.moveTo(x-7,y-43);X.lineTo(x+7,y-43);X.moveTo(x,y-50);X.lineTo(x,y-36);X.stroke()}X.restore()}
function props(){for(let fy=64;fy<78;fy+=3){X.strokeStyle='#aa955555';X.lineWidth=2;X.beginPath();X.moveTo(sx(26*T),sy(fy*T));X.lineTo(sx(48*T),sy(fy*T));X.stroke();for(let fx=27;fx<48;fx+=2){X.fillStyle='#c6aa56';X.fillRect(sx(fx*T),sy(fy*T)-5,2,7)}}house(13,47);house(23,48,'#443326');house(18,57,'#34412b');hayrack(28,59);const city=cityPlots;for(const h of city)house(h[0],h[1],h[2],h[3]);well(45,53);stall(40,53,'#6f4035');stall(46,57,'#596c43');stall(51,52,'#77633f');house(145,47,'#3c3529');house(153,46,'#453629');house(157,56,'#39402f');hayrack(146,58);house(82,17,'#424843');house(172,32,'#4b5940');house(61,92,'#59412d');house(194,19,'#45444c');for(const c of [[96,42,'#913c31'],[103,40,'#913c31'],[115,55,'#405c8d'],[122,53,'#405c8d']]){const x=sx(c[0]*T),y=sy(c[1]*T);X.fillStyle='#6b4930';X.beginPath();X.moveTo(x-18,y+15);X.lineTo(x,y-18);X.lineTo(x+18,y+15);X.fill();X.strokeStyle=c[2];X.lineWidth=4;X.stroke()}let x=sx(standard.x),y=sy(standard.y);X.fillStyle='#5f452a';X.fillRect(x-3,y-25,6,43);X.fillStyle=state.quest===5?'#b9ac7d':'#6d5a3d';X.fillRect(x+3,y-22,25,15);for(const altar of [perunShrine,riverAltar]){x=sx(altar.x),y=sy(altar.y);X.fillStyle='#6b7168';X.fillRect(x-15,y-9,30,18);X.fillStyle=altar===perunShrine?'#d6c471':'#5f9995';X.fillRect(x-4,y-17,8,9)}}
function drawInterior(){X.clearRect(0,0,W,H);const cave=['velesCave','kresnikSewer','matjazCave','ajdTomb','trollMine','vilenica'].includes(state.scene),dwarf=state.scene==='dwarfHall'||state.scene==='trollMine',royal=state.scene==='matjazCave';X.fillStyle=cave?(royal?'#17191d':'#151b19'):dwarf?'#303733':'#443b2b';X.fillRect(0,0,W,H);X.fillStyle=cave?(royal?'#30333a':'#252d2b'):dwarf?'#515a52':'#76674a';for(let y=72;y<H-50;y+=32)for(let x=48;x<W-48;x+=32)X.fillRect(x,y,30,30);X.fillStyle='#111511';X.fillRect(0,0,W,72);X.fillRect(0,H-50,W,50);X.fillStyle='#6a4c2e';X.fillRect(W/2-34,H-58,68,16);X.fillStyle=state.chests[state.scene]?'#4b3a28':'#8b6334';X.fillRect(W/2+115,H/2-15,40,30);X.fillStyle='#d5b261';X.fillRect(W/2+130,H/2-15,6,30);if(cave){X.fillStyle=state.scene==='vilenica'?'#91b4aa':'#5f8178';for(let i=0;i<14;i++)X.fillRect(90+i*59,95+(i%3)*110,3,13);if(royal){X.fillStyle='#786c50';X.fillRect(W/2-95,H/2-38,190,76);X.fillStyle='#a79a73';X.beginPath();X.ellipse(W/2,H/2,75,27,0,0,7);X.fill()}}else{X.fillStyle='#d7b359';X.fillRect(180,130,8,45);X.fillRect(770,130,8,45)}drawInteriorDetails();let anim=null;if(player.action)anim={type:player.action.type,progress:player.action.t/player.action.total};else if(player.attack)anim={type:'attack',progress:1-player.attack/.23};drawArin(state.x,state.y,player.walk,state.dir,anim)}
function drawInteriorDetails(){const id=state.scene;X.save();if(['velesCave','kresnikSewer','matjazCave','ajdTomb','trollMine','vilenica'].includes(id)){X.strokeStyle=id==='vilenica'?'#72a89a88':'#4d776d66';X.lineWidth=3;for(let i=0;i<6;i++){const x=115+i*137,y=155+(i%2)*190;X.beginPath();X.moveTo(x,y+22);X.lineTo(x-9,y+43);X.lineTo(x+8,y+43);X.stroke()}if(id==='trollMine'){X.strokeStyle='#8b7451';X.lineWidth=4;X.beginPath();X.moveTo(90,440);X.lineTo(870,440);X.moveTo(90,470);X.lineTo(870,470);X.stroke();for(let x=110;x<870;x+=55){X.beginPath();X.moveTo(x,430);X.lineTo(x,480);X.stroke()}}if(id==='kresnikSewer'){X.fillStyle='#294843';X.fillRect(60,245,840,74);X.strokeStyle='#6b9187';for(let x=70;x<900;x+=54){X.beginPath();X.moveTo(x,270);X.lineTo(x+30,270);X.stroke()}}if(id==='matjazCave'){X.fillStyle='#8e845f';X.fillRect(375,210,210,35);X.fillStyle='#d6c078';X.font='18px Georgia';X.textAlign='center';X.fillText('KRALJ SPI, DOKLER BRADA NE OVije MIZE',480,185)}if(id==='ajdTomb'){X.fillStyle='#716b58';for(const x of[150,300,660,810]){X.beginPath();X.moveTo(x,340);X.lineTo(x-28,395);X.lineTo(x+28,395);X.closePath();X.fill()}}}else{X.fillStyle='#423526';for(const x of[120,270,690,840])X.fillRect(x,170,74,38);X.fillStyle='#c99749';for(const x of[155,805]){X.beginPath();X.arc(x,140,5+Math.sin(time*5)*2,0,7);X.fill()}if(id==='kresnikForge'){X.fillStyle='#d66d32';X.fillRect(705,135,75,42);X.fillStyle='#282a26';X.fillRect(260,300,95,28)}if(id==='kresnikInn'){X.fillStyle='#6b4b31';for(let y=270;y<420;y+=75)for(let x=130;x<850;x+=180)X.fillRect(x,y,75,34)}}X.restore()}
function drawWeather(){if(weather==='sunny'){const g=X.createLinearGradient(0,0,W,H);g.addColorStop(0,'#ead49a15');g.addColorStop(.55,'transparent');X.fillStyle=g;X.fillRect(0,0,W,H)}if(weather==='cloudy'||weather==='rain'||weather==='storm'){const drift=(time*11)%1500,g=X.createRadialGradient(drift-220,170,20,drift-220,170,420);g.addColorStop(0,weather==='storm'?'#27322d66':'#26322842');g.addColorStop(1,'transparent');X.fillStyle=g;X.fillRect(0,0,W,H)}if(state.settings.weatherFx&&(weather==='rain'||weather==='storm')){const count=weather==='storm'?75:34;X.lineCap='round';for(let i=0;i<count;i++){const depth=.35+((i*37)%65)/100,x=(i*137+time*(230+depth*260))%(W+80)-40,y=(i*83+time*(360+depth*410))%(H+60)-30;X.strokeStyle=`rgba(185,205,200,${.08+depth*.22})`;X.lineWidth=depth*1.4;X.beginPath();X.moveTo(x,y);X.lineTo(x-4*depth,y+11*depth);X.stroke();if(y>H-45&&i%6===0){X.strokeStyle='#c1d1cb45';X.beginPath();X.ellipse(x,y,7*depth,2*depth,0,0,7);X.stroke()}}}if(weather==='storm'&&Math.sin(time*3.7)>.992){X.fillStyle='#dce6df52';X.fillRect(0,0,W,H)}}
function drawDayNight(){}
function drawWorld(){if(state.scene!=='world'){drawInterior();drawWeather();return}const jx=state.settings.screenShake&&shake?(Math.random()-.5)*shake:0,jy=state.settings.screenShake&&shake?(Math.random()-.5)*shake:0;X.clearRect(0,0,W,H);X.save();X.translate(jx,jy);for(let y=Math.floor(camera.y/T);y<=Math.ceil((camera.y+H)/T);y++)for(let x=Math.floor(camera.x/T);x<=Math.ceil((camera.x+W)/T);x++)tile(x,y);drawHydrology();props();const list=[];for(const o of resources)if(!state.harvested[o.id]&&visible(o.x,o.y,130))list.push({y:o.y,fn:()=>o.type==='tree'?tree(o):o.type==='rock'?rock(o):forage(o)});for(const n of npcs)if(visible(n.x,n.y,90))list.push({y:n.y,fn:()=>{if(n.troll)creature({type:'mountainTroll',x:n.x,y:n.y,phase:0,hit:0,hp:1,max:1});else person(n.x,n.y,n.body,n.hair,0,0,n.goblin);if(Math.hypot(n.x-state.x,n.y-state.y)<145){X.fillStyle='#f0dfad';X.font='11px Georgia';X.textAlign='center';X.fillText(n.name,sx(n.x),sy(n.y)-(n.troll?42:29))}}});for(const e of enemies)if(!e.dead&&visible(e.x,e.y,90))list.push({y:e.y,fn:()=>creature(e)});list.push({y:state.y,fn:()=>{if(player.invuln&&Math.floor(player.invuln*12)%2)return;let anim=null;if(player.action)anim={type:player.action.type,progress:player.action.t/player.action.total};else if(player.attack)anim={type:'attack',progress:1-player.attack/.23};drawArin(state.x,state.y,player.walk,state.dir,anim)}});list.sort((a,b)=>a.y-b.y).forEach(v=>v.fn());
  const g=questTarget(),gx=sx(g.x),gy=sy(g.y);if(gx>10&&gx<W-10&&gy>10&&gy<H-10){X.fillStyle='#e7c351';X.beginPath();X.moveTo(gx,gy-35+Math.sin(time*4)*3);X.lineTo(gx-6,gy-45+Math.sin(time*4)*3);X.lineTo(gx+6,gy-45+Math.sin(time*4)*3);X.fill()}
  for(const f of fireflies){const a=.2+.6*(Math.sin(time*2+f.p)*.5+.5),x=sx(f.x+Math.sin(time+f.p)*f.s),y=sy(f.y+Math.cos(time*.8+f.p)*f.s);if(x>0&&x<W&&y>0&&y<H){X.fillStyle=`rgba(239,211,105,${a})`;X.fillRect(x,y,2,2)}}for(const p of particles){X.globalAlpha=Math.max(0,p.life);X.fillStyle=p.color;X.fillRect(sx(p.x),sy(p.y),p.size,p.size)}X.globalAlpha=1;for(const f of floaters){X.globalAlpha=Math.max(0,f.life);X.fillStyle=f.color;X.font='bold 12px Georgia';X.textAlign='center';X.fillText(f.s,sx(f.x),sy(f.y))}X.globalAlpha=1;X.restore();drawWeather();drawDayNight()}
const quests={0:['Tri barve prepira','V Jelševi vasi te išče starešina Mira.',['Pogovori se z Miro']],1:['Tri barve prepira','Mira želi ustaviti goblinski spor, preden doseže vas.',['Prečkaj reko po kamnitem mostu','Poišči Rdeči tabor','Govori z generalom Grubom']],2:['Tri barve prepira','Grub zahteva barvo, boljšo od rdeče in modre.',['Poišči Modri tabor','Govori z generalom Nibom']],3:['Tri barve prepira','Mira potrebuje naravna barvila in mineralni sijaj.',['Zberi 5 mrakovih jagod','Izkoplji 3 kose modre rude']],4:['Tri barve prepira','Vse sestavine so zbrane.',['Vrni se k Miroslavi']],5:['Tri barve prepira','Nevtralno praporje mora viseti med obema taboroma.',['Poišči Zborni kol','Obesi praporje']],6:['Tri barve prepira','Praporje je privabilo lačnega Bogluga.',['Premagaj Bogluga']],7:['Tri barve prepira','Prepir je končan na nenavaden način.',['Vrni se k Miroslavi']],8:['Tri barve prepira','Goblini so pozabili, zakaj so bili jezni.',['Naloga opravljena']],9:['Srebrni glas Zlatoroga','V Belem gaju na vzhodu te čaka vilinka Lada.',['Poišči Lado']],10:['Srebrni glas Zlatoroga','Mesečnice razkrivajo skrite Velesove poti.',['Naberi 6 mesečnic']],11:['Srebrni glas Zlatoroga','Cvetlice kažejo k črni pečini.',['Vstopi v Velesovo jamo','Poišči srebrni zvonček']],12:['Srebrni glas Zlatoroga','Zvonček spet poje.',['Vrni se k Ladi']],13:['Velesova senca','Škrati v Sivih zobeh potrebujejo pomoč.',['Poišči kovača Bora']],14:['Velesova senca','Bor potrebuje kovino in goblinske zaponke.',['Zberi 5 modrih rud','Zberi 3 goblinske zaponke']],15:['Velesova senca','Material za črno rezilo je pripravljen.',['Vrni se h kovaču Boru']],16:['Perunov ukradeni grom','V ruševinah na vzhodu čaka žrec Radovan.',['Poišči žreca Radovana']],17:['Perunov ukradeni grom','Perunov oltar molči na severovzhodnem robu.',['Dotakni se Perunovega oltarja']],18:['Perunov ukradeni grom','Nevihta je prebudila Gromovnika.',['Premagaj Gromovnika']],19:['Perunov ukradeni grom','Grom se je vrnil v nebo.',['Vrni se k Radovanu']],20:['Nevesta iz globine','Mlinar Jure ob južni reki potrebuje pomoč.',['Poišči mlinarja Jureta']],21:['Nevesta iz globine','Reka zahteva dar življenja in ognja.',['Zberi 3 polena','Zberi 4 žerjavne gobe']],22:['Nevesta iz globine','Daritev je pripravljena.',['Poišči rečni oltar južno od mlina']],23:['Nevesta iz globine','Povodni mož preizkuša tvoj namen.',['Premagaj Povodnega moža']],24:['Nevesta iz globine','Reka je sprejela mir.',['Vrni se k mlinarju Juretu']],25:['Kraljestvo Zlatoroga','Pet zgodb je odprlo pot pod Triglav.',['Razišči odprto kraljestvo','Dosezi 15. raven za zmajski meč']]};
if(window.Dolina){
  quests[1][1]="Vas čaka moko. Na vzhodu poišči raztrgani prapor.";
  quests[1][2]=["Prečkaj most in poišči vojvodo Gromobora"];
  quests[2][1]="Na rdečem kosu so sledi zob. Kdo je raztrgal prapor?";
  quests[2][2]=["V Modrem taboru poišči vojvodo Črnomira"];
  quests[5][2]=["Odnesi prapor k Zbornemu kolu"]
}
function objectiveDone(i){if(state.quest===3)return i===0?state.inventory.berry>=5:state.inventory.ore>=3;if(state.quest===10)return state.inventory.flower>=6;if(state.quest===14)return i===0?state.inventory.ore>=5:state.inventory.scrap>=3;if(state.quest===21)return i===0?state.inventory.wood>=3:state.inventory.mushroom>=4;return state.quest===8}
let bagGroup='Vse';
const groups=['Vse','Oprema','Hrana','Surovine','Drugo'];
function groupOf(k){
  const d=items[k];
  return d.weapon||d.armor||k==='axe'||k==='pick'?'Oprema':d.heal?'Hrana':
    ['ore','wood','berry','flower','scrap','hide','bones'].includes(k)?'Surovine':'Drugo'
}
function inventoryCards(){
  const worn=[state.weapon,state.armor,state.shield],has=k=>k!=='coin'&&state.inventory[k]>0;
  const keys=Object.keys(items).filter(has).sort((a,b)=>Number(worn.includes(b))-Number(worn.includes(a))||groups.indexOf(groupOf(a))-groups.indexOf(groupOf(b)));
  const visible=keys.filter(k=>bagGroup==='Vse'||bagGroup===groupOf(k));
  if(!visible.length&&bagGroup!=='Vse'){bagGroup='Vse';return inventoryCards()}
  if(!visible.includes(selectedItem))selectedItem=visible[0];
  const el=$('bagTabs');
  el.innerHTML=groups.map(name=>'<button aria-pressed="'+(name===bagGroup)+'" '+(name!=='Vse'&&!keys.some(k=>groupOf(k)===name)?'disabled':'')+'>'+name+'</button>').join('');
  el.onclick=e=>{
    if(e.target.tagName!=='BUTTON'||e.target.disabled)return;
    bagGroup=e.target.textContent;A.play('paper');updateUI()
  };
  ui.inventory.innerHTML=visible.map(k=>{
    const d=items[k],n=state.inventory[k],active=worn.includes(k);
    const stat=d.weapon?'Moč '+d.weapon:d.armor?'Obramba '+d.armor:d.heal?'+'+d.heal+' življenja':groupOf(k);
    return '<button class="slot'+(selectedItem===k?' selected':'')+(active?' equipped':'')+'" data-item="'+k+'" aria-pressed="'+(selectedItem===k)+'">'+
      '<span class="relic">'+d.icon+'</span><span class="caption"><b>'+d.name+'</b><small>'+(active?'✓ Opremljeno · ':'')+stat+'</small></span>'+
      (n>1?'<span class="qty">×'+n+'</span>':'')+'</button>'
  }).join('');
  ui.inventory.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>{
    A.play('ui');selectItem(b.dataset.item,true);
    for(const card of ui.inventory.children){
      const on=card===b;card.classList.toggle('selected',on);card.setAttribute('aria-pressed',String(on))
    }
  })
}
function updateUI(){ui.hp.style.width=100*state.hp/state.maxHp+'%';ui.hpText.value=Math.ceil(state.hp)+' / '+state.maxHp;const prev=45*(state.level-1)*(state.level-1),next=45*state.level*state.level;ui.xp.style.width=100*(state.xp-prev)/(next-prev)+'%';ui.xpText.value=state.xp+' / '+next;ui.level.textContent=state.level;ui.coins.textContent='● '+state.inventory.coin;if(view&&$('bagTabs'))inventoryCards();else{const keys=Object.keys(items).filter(k=>(state.inventory[k]||0)>0),slots=Math.max(20,keys.length);ui.inventory.innerHTML=Array.from({length:slots},(_,i)=>{const k=keys[i];if(!k)return'<div class="slot"></div>';const d=items[k],n=state.inventory[k]||0;return`<button class="slot ${selectedItem===k?'selected':''} ${[state.weapon,state.armor,state.shield].includes(k)?'equipped':''}" data-item="${k}" aria-label="${d.name}: ${n}">${d.icon}${n>1?`<small>${n}</small>`:''}${d.rare?'<i class="rare"></i>':''}</button>`}).join('');ui.inventory.querySelectorAll('[data-item]').forEach(b=>b.onclick=()=>selectItem(b.dataset.item));}ui.skills.innerHTML=Object.entries(state.skills).map(([k,v])=>{const l=1+Math.floor(Math.sqrt(v/25)),a=25*(l-1)*(l-1),z=25*l*l;return`<div class="skill-row"><div><span>${skillNames[k]}</span><b>${l}. raven · ${v} / ${z} XP</b></div><div class="mini-meter"><i style="width:${100*(v-a)/(z-a)}%"></i></div></div>`}).join('');const q=quests[state.quest]||quests[25];let objectives=q[2];if(state.quest===3)objectives=[`Zberi 5 mrakovih jagod (${Math.min(5,state.inventory.berry)}/5)`,`Izkoplji 3 rude (${Math.min(3,state.inventory.ore)}/3)`];if(state.quest===10)objectives=[`Naberi 6 mesečnic (${Math.min(6,state.inventory.flower)}/6)`];if(state.quest===14)objectives=[`Zberi 5 rud (${Math.min(5,state.inventory.ore)}/5)`,`Zberi 3 zaponke (${Math.min(3,state.inventory.scrap)}/3)`];if(state.quest===21)objectives=[`Zberi 3 polena (${Math.min(3,state.inventory.wood)}/3)`,`Zberi 4 gobe (${Math.min(4,state.inventory.mushroom)}/4)`];ui.qTitle.textContent=q[0];ui.qText.textContent=q[1];ui.objectives.innerHTML=objectives.map((o,i)=>`<div class="objective ${objectiveDone(i)?'done':(!objectiveDone(0)&&i===0)||(objectiveDone(0)&&i===1)?'active':''}">${o}</div>`).join('');if(selectedItem&&state.inventory[selectedItem])selectItem(selectedItem,true)}
function selectItem(k,quiet=false){selectedItem=k;const d=items[k],n=state.inventory[k]||0,canEquip=d.weapon&&state.level>=d.level;ui.detail.innerHTML=`${d.use&&n?'<button id="useItem">Uporabi</button>':''}${d.weapon?`<button id="equipItem">${state.weapon===k?(k==='sword'?'Opremljeno':'Snemi'):canEquip?'Opremi':'Raven '+d.level}</button>`:''}<span>${d.name} · ${n}</span><small>${d.desc}</small>`;if(d.use&&n)$('useItem').onclick=useMushroom;if(d.weapon)$('equipItem').onclick=()=>{if(!canEquip){notify('Potrebuješ '+d.level+'. bojno raven.');return}state.weapon=k;A.play('ui');notify('Opremljeno: '+d.name);updateUI();save()};if(!quiet)updateUI()}
function drawMap(){const w=MC.width,h=MC.height,sx=w/WW,sy=h/WH;MX.fillStyle='#b7a674';MX.fillRect(0,0,w,h);for(let y=0;y<WH;y+=2)for(let x=0;x<WW;x+=2){const b=biomeAt(x*T,y*T);MX.fillStyle=waterTile(x,y)?'#527b78':b==='mountain'?'#777a6c':b==='marsh'?'#53664d':b==='goblin'?'#777245':b==='ruins'?'#5f6656':'#617b4f';MX.fillRect(x*sx,y*sy,2*sx+1,2*sy+1)}MX.fillStyle='#9b865d';for(let y=0;y<WH;y++)for(let x=0;x<WW;x++)if(pathTile(x,y))MX.fillRect(x*sx,y*sy,Math.max(1,sx),Math.max(1,sy));for(const l of landmarks){MX.fillStyle=l.type==='danger'?'#923e38':'#754c31';MX.fillRect(l.x*sx-3,l.y*sy-3,7,7);MX.fillStyle='#302a22';MX.font='10px Georgia';MX.fillText(l.name,l.x*sx+6,l.y*sy+3)}const g=questTarget();MX.fillStyle='#e4bd52';MX.beginPath();MX.arc(g.x/T*sx,g.y/T*sy,6+Math.sin(time*4),0,7);MX.fill();MX.fillStyle='#f5f0dd';MX.beginPath();MX.arc(state.x/T*sx,state.y/T*sy,5,0,7);MX.fill()}
// Cache static terrain around the hero. Pan the cached pixels between tile changes.
const miniGround=document.createElement('canvas'),miniPaint=miniGround.getContext('2d');
miniGround.width=miniGround.height=231;
let miniX=-200,miniY=-200,mini3D;
function drawMiniTerrain(cx,cy,x,y,scale){
  if(Math.abs(x-miniX)>2||Math.abs(y-miniY)>2||mini3D!==!!view){
    miniX=Math.round(x);miniY=Math.round(y);mini3D=!!view;
    for(let i=0;i<33;i++)for(let j=0;j<33;j++){
      const tx=miniX+i-16,ty=miniY+j-16,b=biomeAt(tx*T,ty*T);
      miniPaint.fillStyle=view&&Dolina.wilds.wet(tx+.5,ty+.5)?'#416c6a':view&&Dolina.wilds.snow(tx,ty)>.45?'#9ca8a3':!view&&waterTile(tx,ty)?'#4d7777':!view&&pathTile(tx,ty)?'#aa966d':b==='mountain'?'#74786a':b==='marsh'?'#51644d':b==='goblin'?'#747044':b==='ruins'?'#606557':'#587448';
      miniPaint.fillRect(i*scale,j*scale,scale,scale)
    }
    if(view){
      const c=miniPaint,dx=(16-miniX)*scale,dz=(16-miniY)*scale;
      const river=new Path2D();
      for(let j=0;j<=66;j++)river.lineTo((riverCenter(miniY+j/2-16)+.4)*scale+dx,j/2*scale);
      c.strokeStyle='#416d74';c.lineWidth=4.34*scale;c.stroke(river);
      c.fillStyle='#416d74';c.beginPath();for(const [x,z] of Dolina.east.outline)c.lineTo(x*scale+dx,z*scale+dz);c.fill();
      for(let i=0;i<33;i++)for(let j=0;j<33;j++){
        const x=miniX+i-16,z=miniY+j-16;
        if(coastDepth(x,z)<0)c.fillRect(i*scale,j*scale,scale,scale)
      }
      c.fillStyle='#748955';c.beginPath();c.ellipse(286*scale+dx,152*scale+dz,11*scale,8*scale,0,0,7);c.fill();
      c.fillStyle='#b59569';
      for(const [u,v] of view.footprints){
        if(Math.abs(u-miniX)>17||Math.abs(v-miniY)>17)continue;
        c.fillRect(dx+(u-1.11)*scale,dz+(v-1.02)*scale,2.22*scale,2.04*scale);
        c.strokeStyle='#4b3924';c.strokeRect(dx+(u-1.11)*scale,dz+(v-1.02)*scale,2.22*scale,2.04*scale)
      }
      if(Math.abs(miniX-408)<70&&Math.abs(miniY-214)<63){
        c.strokeStyle='#453629';c.lineWidth=7;c.beginPath();
        for(const [x,z,u,v] of Dolina.east.walls){c.moveTo(x*scale+dx,z*scale+dz);c.lineTo(u*scale+dx,v*scale+dz)}
        c.stroke()
      }
      Dolina.paths.ink(c,scale,dx,dz,'#766245','#d6b67d',9);
      for(const [x,z] of bridges){
        c.fillStyle='#5e4433';c.fillRect(dx+(x-3.5)*scale,dz+z*scale-7,7*scale,14);
        c.fillStyle='#e3c18b';c.fillRect(dx+(x-3.5)*scale,dz+z*scale-5,7*scale,10)
      }
    }
  }
  MMX.drawImage(miniGround,cx+(miniX-16-x)*scale,cy+(miniY-16-y)*scale)
}
function drawMinimap(){const w=view?184:MMC.width,h=view?184:MMC.height,cx=w/2,cy=h/2,scale=7,ptx=state.x/T,pty=state.y/T;MMX.clearRect(0,0,w,h);MMX.save();MMX.beginPath();MMX.arc(cx,cy,88,0,Math.PI*2);MMX.clip();MMX.fillStyle='#536b48';MMX.fillRect(0,0,w,h);if(state.scene==='world'){drawMiniTerrain(cx,cy,ptx,pty,scale);for(const hse of view?.footprints||cityPlots){const px=cx+(hse[0]-ptx)*scale,py=cy+(hse[1]-pty)*scale;if(Math.hypot(px-cx,py-cy)<83){MMX.fillStyle='#6d432e';MMX.fillRect(px-3,py-4,7,7)}}for(const n of npcs){const px=cx+(n.x/T-ptx)*scale,py=cy+(n.y/T-pty)*scale;if(Math.hypot(px-cx,py-cy)<82){MMX.fillStyle='#e6d8a8';MMX.fillRect(px-1.5,py-1.5,3,3)}}for(const e of enemies){if(e.dead)continue;const px=cx+(e.x/T-ptx)*scale,py=cy+(e.y/T-pty)*scale;if(Math.hypot(px-cx,py-cy)<82){MMX.fillStyle='#a94b42';MMX.beginPath();MMX.arc(px,py,2.2,0,7);MMX.fill()}}const g=questTarget(),gx=cx+(g.x/T-ptx)*scale,gy=cy+(g.y/T-pty)*scale;if(!view&&Math.hypot(gx-cx,gy-cy)<80){MMX.strokeStyle='#f1cb61';MMX.lineWidth=2;MMX.beginPath();MMX.arc(gx,gy,4+Math.sin(time*4),0,7);MMX.stroke()}}else{MMX.fillStyle='#3e463c';MMX.fillRect(0,0,w,h);MMX.fillStyle='#aa986c';MMX.font='12px Georgia';MMX.textAlign='center';if(view&&lore?.room())drawCavePlan(MMX,cx,cy);else MMX.fillText('Notranjost',cx,cy-22)}MMX.translate(cx,cy);MMX.rotate(state.dir+Math.PI/2);MMX.fillStyle='#f5e6ad';MMX.strokeStyle='#2b2417';MMX.lineWidth=2;MMX.beginPath();MMX.moveTo(0,-8);MMX.lineTo(6,7);MMX.lineTo(0,4);MMX.lineTo(-6,7);MMX.closePath();MMX.fill();MMX.stroke();MMX.restore();setLabel($('minimapName'),state.scene==='world'?locationAt(ptx,pty,currentRegion):lore?.known(state.scene)?.name||'Notranjost')}
function drawCavePlan(c,cx,cy){
  const m=MAZE,visited=state.roomPaths[state.scene]||{},r=lore.room();
  const x0=cx+(m.x-state.x)*.34,y0=cy+(m.y-state.y)*.34,w=m.cw*.34,h=m.ch*.34;
  c.fillStyle='#15302d';c.fillRect(0,0,184,184);
  for(let j=0;j<m.rows;j++)for(let i=0;i<m.cols;i++){
    const x=x0+w*i,y=y0+h*j;
    if(Math.abs(x-cx)>120||Math.abs(y-cy)>120)continue;
    const here=visited[j*m.cols+i];
    if(!here&&Math.hypot(x+w/2-cx,y+h/2-cy)>29)continue;
    c.fillStyle=here?'#886f48':'#46493c';c.fillRect(x,y,w+1,h+1);
    const points=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
    c.strokeStyle='#e7c68c';c.lineWidth=2;c.beginPath();
    r.cells[j][i].w.forEach((v,k)=>{if(v){c.moveTo(...points[k]);c.lineTo(...points[(k+1)%4])}});c.stroke()
  }
  for(const p of [r.start,r.goal]){
    c.fillStyle=p===r.start?'#83d7ca':'#f9c847';
    c.fillRect(cx+(p.x-state.x)*.34-3,cy+(p.y-state.y)*.34-3,6,6)
  }
}
function toggleMap(){if(!mapOpen&&!inControl())return;clearControls();mapOpen=!mapOpen;ui.map.classList.toggle('hidden',!mapOpen);A.play('paper');if(mapOpen)drawMap()}
function drawDrop(o){if(o.taken||o.scene!==state.scene||!visible(o.x,o.y,50))return;const x=sx(o.x),y=sy(o.y)+Math.sin(time*3+o.bob)*2;X.fillStyle='#f0d47755';X.beginPath();X.ellipse(x,y+5,14,6,0,0,7);X.fill();X.font='17px sans-serif';X.textAlign='center';X.fillText(items[o.item].icon,x,y);if(o.n>1){X.fillStyle='#fff1ba';X.font='9px Georgia';X.fillText('×'+o.n,x+11,y+7)}}
function drawMazeEntrance(){const p=portals.find(v=>v.id==='shadowMaze'),x=sx(p.x),y=sy(p.y);if(!visible(p.x,p.y,90))return;shadow(p.x,p.y,32);X.fillStyle='#4b5148';X.beginPath();X.ellipse(x,y-4,34,31,0,Math.PI,0);X.lineTo(x+34,y+13);X.lineTo(x-34,y+13);X.fill();X.fillStyle='#171c1b';X.beginPath();X.ellipse(x,y+5,20,24,0,Math.PI,0);X.lineTo(x+20,y+14);X.lineTo(x-20,y+14);X.fill();X.strokeStyle='#9a8650';X.lineWidth=2;X.beginPath();X.arc(x,y+1,27,Math.PI,Math.PI*2);X.stroke();X.fillStyle='#d6b954';X.font='10px Georgia';X.textAlign='center';X.fillText('III',x,y-26)}
const drawBaseProps=props;props=function(){for(const o of exploreSites)exploreProp(o);for(const o of loot)drawDrop(o);drawMazeEntrance();drawBaseProps()};
for(const p of portals){if(p.id==='miraHouse')p.name='Miroslavina hiša';if(p.id==='riverMill')p.name='Jaromirov mlin'}
const speakBase=speak;speak=function(name,lines,end){const who={Mira:'Miroslava',Iva:'Živana','General Grub':'Vojvoda Gromobor','General Nib':'Vojvoda Črnomir','Kovač Bor':'Kovač Borislav','Mlinar Jure':'Mlinar Jaromir'}[name]||name;speakBase(who,lines.map(v=>v.replaceAll('Arin','Kresnik').replaceAll('Grub','Gromobor').replaceAll('Nib','Črnomir')),end)};
const renameLore=s=>s.replaceAll('Mira','Miroslava').replaceAll('Grub','Gromobor').replaceAll('Nib','Črnomir').replaceAll('kovača Bora','kovača Borislava').replaceAll('kovaču Boru','kovaču Borislavu').replaceAll('Mlinar Jure','Mlinar Jaromir').replaceAll('mlinarja Jureta','mlinarja Jaromira').replaceAll('mlinarju Juretu','mlinarju Jaromiru');for(const q of Object.values(quests)){q[1]=renameLore(q[1]);q[2]=q[2].map(renameLore)}
const questTargetBase=questTarget;questTarget=function(){const q=questTargetBase();q.label=q.label.replace(/\bMiro\b/,'Miroslavo').replace('generala Gruba','vojvodo Gromobora').replace('generala Niba','vojvodo Črnomira').replace('kovača Bora','kovača Borislava').replace('kovaču Boru','kovaču Borislavu').replace('mlinarja Jureta','mlinarja Jaromira');return q};
Object.assign(items,{
  fenSword:{icon:'⚔',name:'Meč utopljenega kneza',desc:'Iz kamna na Tihem marostu. Zahteva 5. raven.',weapon:6,level:5,rare:1},
  fenBow:{icon:'🏹',name:'Lok belih čapelj',desc:'Lok iz razbitine na Tihem marostu. Zahteva 4. raven, domet 13 korakov.',weapon:5,level:4,ranged:'arrow',range:416,rare:1},
  yewBow:{icon:'🏹',name:'Tisin lok',desc:'F · Izstreli puščico do 10 korakov daleč. Moč 3.',level:1,weapon:3,ranged:'arrow'},
  starWand:{icon:'✧',name:'Palica Danice',desc:'F · Pošlje moder utrinek. Okrepi Kresnico za 3.',level:1,weapon:4,ranged:'star'},
  ranger:{icon:'♣',name:'Oprava gozdnega lokostrelca',desc:'Zelen plašč, perjanica in tul. Obramba 2.',armor:2},
  sage:{icon:'✵',name:'Plašč zvezdnega čarovnika',desc:'Moder plašč s srebrnimi obrobami in koničast klobuk. Obramba 3.',armor:3}
});
const shops={ajda:{title:'Pri Bogdani · Obleke in orožje',stock:{yewBow:42,starWand:65,ranger:38,sage:58}},neza:{title:'Miloradina trgovina',stock:{bread:6,mushroom:10,ironScimitar:95}},rok:{title:'Ratiborjeva kovačija',stock:{ironSword:70,steelSword:180,oakShield:125}},brina:{title:'Dobrovine zeli',stock:{mushroom:8,berry:6,herbStew:24}},usnjar:{title:'Vukmirova usnjarna',stock:{hide:15,leatherArmor:140,goblinVest:80}}};
const recipes=[{out:'bread',n:2,cost:{mushroom:1,wood:1},skill:'forage',xp:8},{out:'herbStew',n:1,cost:{mushroom:2,berry:2,flower:1},skill:'forage',xp:18},{out:'leatherArmor',n:1,cost:{hide:4,wood:2},skill:'defence',xp:30},{out:'oakShield',n:1,cost:{wood:5,ore:2},skill:'defence',xp:28},{out:'ironScimitar',n:1,cost:{ore:4,wood:1},skill:'combat',xp:35},{out:'goblinVest',n:1,cost:{scrap:4,hide:2},skill:'defence',xp:32}];let shopOpen=false,eventClock=35;
let recipeKey='';
function renderCrafting(){
  const box=$('recipeList');if(!box)return;
  const stamp=[state.level,state.quest,state.weapon,state.shield,state.armor,JSON.stringify(state.inventory)].join('|');
  if(stamp===recipeKey)return;
  recipeKey=stamp;box.innerHTML=recipes.map((r,i)=>{const ready=state.level>=(r.level||1)&&(!adventure||adventure.space(r.out,true))&&Object.entries(r.cost).every(([k,n])=>(adventure?adventure.free(k):(state.inventory[k]||0))>=n),cost=Object.entries(r.cost).map(([k,n])=>n+'× '+items[k].name).join(' · ');return`<div class="recipe ${ready?'ready':''}"><div><span>${items[r.out].icon} ${items[r.out].name}${r.level?' · R'+r.level+' · '+(items[r.out].armor?'Obramba ':'Moč ')+(items[r.out].armor||items[r.out].weapon):''}${r.n>1?' ×'+r.n:''}</span><small>${cost} · +${r.xp} ${skillNames[r.skill]} EXP</small></div><button data-craft="${i}" ${ready?'':'disabled'}>Izdelaj</button></div>`}).join('');box.querySelectorAll('[data-craft]').forEach(b=>b.onclick=()=>craft(+b.dataset.craft))}
function craft(i){const r=recipes[i];if(!r||state.level<(r.level||1)||adventure&&!adventure.space(r.out)||!Object.entries(r.cost).every(([k,n])=>(adventure?adventure.free(k):(state.inventory[k]||0))>=n))return;for(const[k,n]of Object.entries(r.cost))state.inventory[k]-=n;state.inventory[r.out]=(state.inventory[r.out]||0)+r.n;gain(r.skill,r.xp);A.play('quest');notify('Izdelano: '+items[r.out].name);updateUI();save()}
function openShop(id){
  const s=shops[id];if(!s)return;
  shopOpen=true;menuOpen=true;clearControls();
  $('shopOverlay').classList.remove('hidden');
  $('shopOverlay').classList.toggle('outfitter',id==='ajda');
  $('shopTitle').textContent=s.title;renderShop(id)
}
const shopArt={
  yewBow:'<path d="M8 53 Q5 19 50 9 L8 53" fill="none" stroke="#925633" stroke-width="2"/><path d="M8 53 Q6 21 50 9" fill="none" stroke="#e9b55b" stroke-width="4"/><path d="M9 10L47 50M9 10L18 12 11 19ZM41 44L51 46 53 53 46 51Z" fill="#cedeae" stroke="#cedeae" stroke-width="2"/>',
  starWand:'<path d="M10 55L42 18" stroke="#8e5944" stroke-width="6"/><path d="M9 55L42 18" stroke="#ffcd75" stroke-width="2"/><path d="M32 13L46 28 34 25Z" fill="#ffd677"/><path d="M52 5L49 19 39 22 36 13Z" fill="#60d5f3" stroke="#e1fff6" stroke-width="2"/><path d="M22 4L24 11 31 13 24 15 22 22 20 15 14 13 20 11Z" fill="#e1fff6"/>',
  ranger:'<path d="M19 26L9 53 32 59 54 52 43 26 31 22Z" fill="#307251" stroke="#85a65f" stroke-width="2"/><path d="M31 26L22 54 9 53 17 29Z" fill="#1e4b38"/><path d="M13 24Q22 1 43 15L54 21 32 24Z" fill="#54894e"/><path d="M10 23Q28 24 51 20" fill="none" stroke="#dbb25e" stroke-width="3"/><path d="M21 21Q8 14 10 4 20 7 21 21" fill="#ef754a"/><circle cx="31" cy="30" r="3" fill="#ffd474"/>',
  sage:'<path d="M18 29L5 49 14 52 20 44 14 57 50 57 44 44 50 52 59 49 46 29 32 27Z" fill="#37588d" stroke="#92b9da" stroke-width="2"/><path d="M32 27V55M15 54H49" stroke="#cdcbd6" stroke-width="2"/><path d="M16 24Q25 2 45 4L37 10 46 23 55 25Q32 31 8 24Z" fill="#5578b4" stroke="#88a6cf"/><path d="M34 10L32 16 26 18 32 19 34 25 36 19 41 18 36 16Z" fill="#f3d786"/>'
};
function renderShop(id){
  const shop=shops[id],list=$('shopList'),bag=state.inventory;
  $('shopGold').textContent='Bakreni · '+bag.coin;
  list.innerHTML=Object.entries(shop.stock).map(([k,price])=>{
    const d=items[k],n=bag[k]||0,wearing=[state.weapon,state.armor,state.shield].includes(k);
    const icon=shopArt[k]?'<svg aria-hidden="true" viewBox="0 0 64 64">'+shopArt[k]+'</svg>':d.icon;
    const wear=shopArt[k]&&n?'<button data-wear="'+k+'">'+(wearing?'Snemi':'Opremi')+'</button>':'';
    return '<div class="shop-item"><i>'+icon+'</i><div><span>'+d.name+'</span><small>'+d.desc+'</small>'+
      '<small>V torbi · '+n+(wearing?' · Opremljeno':'')+'</small></div><div>'+
      '<button data-buy="'+k+'">Kupi · '+price+'</button>'+
      '<button data-sell="'+k+'" '+(!n||wearing&&n===1?'disabled':'')+'>Prodaj · '+Math.max(1,Math.floor(price*.45))+'</button>'+wear+'</div></div>'
  }).join('');
  list.onclick=e=>{
    const {buy,sell,wear}=e.target.dataset,key=buy||sell||wear;
    if(!Object.hasOwn(shop.stock,key))return;
    if(wear){selectItem(key,true);$('equipItem')?.click();renderShop(id);return}
    const price=shop.stock[key];
    if(buy){
      if(adventure&&!adventure.space(key))return;
      if(bag.coin<price){notify('Manjka ti še '+(price-bag.coin)+' bakrencev.');return}
      bag.coin-=price;bag[key]=(bag[key]||0)+1
    }else{
      if(!bag[key]||adventure&&!adventure.free(key)||bag[key]===1&&[state.weapon,state.armor,state.shield].includes(key))return;
      bag[key]--;bag.coin+=Math.max(1,Math.floor(price*.45))
    }
    A.play('pickup');renderShop(id);updateUI();save()
  }
}
$('closeShop').onclick=()=>{shopOpen=false;menuOpen=false;$('shopOverlay').classList.add('hidden')};
const traderInteract=interact;interact=function(){if(menuOpen||state.hp<=0)return;if(!dialogue&&target?.kind==='npc'&&shops[target.o.id]){A.init();openShop(target.o.id);return}traderInteract()};
const uiBase=updateUI;updateUI=function(){uiBase();renderCrafting();const story=$('kresnikStory');if(story){const stage=state.storyStage||0,chapters=['<p><b>I. Brez imena</b> — Ogenj v tebi je tih, toda starejši od vasi.</p>','<p><b>II. Prva žerjavica</b> — Talisman se je odzval na tvojo kri.</p>','<p><b>III. Sin dveh nebes</b> — Perunov grom in Velesova senca te oba prepoznata.</p>','<p><b>IV. Kresnik</b> — Ime ni bilo dano. Bilo je podedovano.</p>'];story.innerHTML=chapters.slice(0,stage+1).join('')}};
const useItemBase=useInventoryItem;useInventoryItem=function(k){const d=items[k];if(d?.heal&&k!=='mushroom'){if(!state.inventory[k])return;if(state.hp>=state.maxHp)return;state.inventory[k]--;state.hp=Math.min(state.maxHp,state.hp+d.heal);A.play('heal');notify(d.name+' povrne '+d.heal+' življenja.');updateUI();save();return}useItemBase(k)};
function updateStory(){state.explored=state.explored||{};state.worldBosses=state.worldBosses||{};let next=0;if(state.storyStage>=1||(lore?state.quest>=9:Object.keys(state.explored).length>9))next=1;if((state.chests.velesCave||state.chests.shadowMaze)&&Object.values(state.worldBosses).filter(Boolean).length>=1)next=2;if(state.level>=10&&Object.values(state.worldBosses).filter(Boolean).length>=3)next=3;if(next>(state.storyStage||0)){state.storyStage=next;if(next===1)state.inventory.flameCharm=1;A.play('quest');if(!lore)notify(['','Kresnikova žerjavica se je prebudila.','Perun in Veles sta izgovorila tvoje ime.','Spoznal si resnico svojega imena.'][next]);updateUI();save()}}
let exploredGrid,exploredCell;
function markExplored(){
  if(state.scene!=='world')return;
  state.explored??={};
  const cx=Math.floor(state.x/T/5),cy=Math.floor(state.y/T/5),cell=cy*128+cx;
  if(exploredGrid===state.explored&&exploredCell===cell)return;
  exploredGrid=state.explored;exploredCell=cell;
  for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++)state.explored[(cx+x)+'_'+(cy+y)]=1
}
const mapFogBase=drawMap;drawMap=function(){mapFogBase();const w=MC.width,h=MC.height,wx=w/WW,wy=h/WH;MX.save();MX.globalAlpha=.24;MX.strokeStyle='#4d3820';MX.lineWidth=1;for(let i=0;i<90;i++){const x=rnd(i,31)*w,y=rnd(i,47)*h,r=8+rnd(i,19)*24;MX.beginPath();MX.ellipse(x,y,r,r*.34,rnd(i,8)*.8,0,7);MX.stroke()}MX.globalAlpha=.58;for(let ty=5;ty<34;ty+=4)for(let tx=65;tx<112;tx+=5){if(biomeAt(tx*T,ty*T)!=='mountain'||rnd(tx,ty)<.38)continue;const x=tx*wx,y=ty*wy,s=5+rnd(tx,ty,2)*5;MX.strokeStyle='#3e3020';MX.lineWidth=1.4;MX.beginPath();MX.moveTo(x-s,y+s);MX.lineTo(x,y-s);MX.lineTo(x+s,y+s);MX.moveTo(x-3,y);MX.lineTo(x,y-3);MX.lineTo(x+3,y+1);MX.stroke()}for(let ty=7;ty<122;ty+=6)for(let tx=8;tx<211;tx+=6){if(biomeAt(tx*T,ty*T)!=='forest'||rnd(tx,ty,5)<.55)continue;const x=tx*wx,y=ty*wy,s=3+rnd(tx,ty,3)*3;MX.strokeStyle='#34422b';MX.lineWidth=1;MX.beginPath();MX.moveTo(x,y-s);MX.lineTo(x-s,y+s);MX.lineTo(x+s,y+s);MX.closePath();MX.moveTo(x,y+s);MX.lineTo(x,y+s+3);MX.stroke()}MX.restore();const sw=w/(WW/5),sh=h/(WH/5);MX.fillStyle='#211a12df';for(let y=0;y<WH/5;y++)for(let x=0;x<WW/5;x++)if(!state.explored?.[x+'_'+y])MX.fillRect(x*sw,y*sh,sw+1,sh+1);const cx=w-58,cy=h-58;MX.save();MX.translate(cx,cy);MX.strokeStyle='#4b3119';MX.fillStyle='#6a4421';MX.lineWidth=2;MX.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,r=i%2?14:29;MX.lineTo(Math.cos(a-Math.PI/2)*r,Math.sin(a-Math.PI/2)*r)}MX.closePath();MX.stroke();MX.beginPath();MX.moveTo(0,-30);MX.lineTo(7,0);MX.lineTo(0,-7);MX.lineTo(-7,0);MX.closePath();MX.fill();MX.font='bold 13px Georgia';MX.textAlign='center';MX.fillText('S',0,-36);MX.restore();MX.strokeStyle='#5b3d20';MX.lineWidth=3;MX.strokeRect(7,7,w-14,h-14)};
const squareFogMap=drawMap;drawMap=function(){const known=state.explored||{};state.explored=new Proxy(known,{get:(t,p)=>typeof p==='string'&&p.includes('_')?1:t[p]});squareFogMap();state.explored=known;const w=MC.width,h=MC.height,fog=document.createElement('canvas');fog.width=w;fog.height=h;const F=fog.getContext('2d');F.fillStyle='#211910d6';F.fillRect(0,0,w,h);F.globalCompositeOperation='destination-out';const now=Date.now(),cellW=w/(WW/5),cellH=h/(WH/5);for(const[key,stamp]of Object.entries(known)){const [gx,gy]=key.split('_').map(Number),age=stamp===1?1:Math.min(1,(now-stamp)/4200),ease=age*age*(3-2*age),cx=(gx+.5)*cellW,cy=(gy+.5)*cellH,r=(18+34*ease);for(const [ox,oy,s]of[[0,0,1],[-.42,.08,.7],[.4,-.12,.74],[.08,.42,.66]]){const g=F.createRadialGradient(cx+ox*r,cy+oy*r,2,cx+ox*r,cy+oy*r,r*s);g.addColorStop(0,`rgba(0,0,0,${.96*ease})`);g.addColorStop(.58,`rgba(0,0,0,${.88*ease})`);g.addColorStop(1,'rgba(0,0,0,0)');F.fillStyle=g;F.beginPath();F.arc(cx+ox*r,cy+oy*r,r*s,0,7);F.fill()}}F.globalCompositeOperation='source-over';for(let i=0;i<34;i++){const drift=(time*(1.2+rnd(i,4))*8)%(w+180)-90,x=(rnd(i,8)*w+drift)%w,y=rnd(i,12)*h,rx=38+rnd(i,2)*65,ry=10+rnd(i,7)*20;F.fillStyle=`rgba(82,68,43,${.035+rnd(i,9)*.045})`;F.beginPath();F.ellipse(x,y,rx,ry,rnd(i,6)*.5,0,7);F.fill()}MX.drawImage(fog,0,0);MX.save();MX.strokeStyle='#4e3219';MX.fillStyle='#51351b';MX.lineWidth=1.5;MX.font='italic 12px Georgia';MX.textAlign='center';MX.fillText('HIC SVNT UMBRAE',w*.18,h-25);for(let i=0;i<7;i++){const x=24+i*(w-48)/6;MX.beginPath();MX.moveTo(x,10+(i%2)*2);MX.lineTo(x+18,7);MX.stroke()}MX.restore()};
let exploredState,lastCellX,lastCellY;
markExplored=function(){
  if(lore?.room()){
    const m=MAZE;
    (state.roomPaths[state.scene]??={})[Math.floor((state.y-m.y)/m.ch)*m.cols+Math.floor((state.x-m.x)/m.cw)]=1;
    return
  }
  if(state.scene!=='world')return;state.explored=state.explored||{};const cx=Math.floor(state.x/T/5),cy=Math.floor(state.y/T/5),now=Date.now();
  if(exploredState===state&&cx===lastCellX&&cy===lastCellY)return;
  exploredState=state;lastCellX=cx;lastCellY=cy;for(let y=-1;y<=1;y++)for(let x=-1;x<=1;x++){const k=(cx+x)+'_'+(cy+y);if(!state.explored[k])state.explored[k]=now}};
document.querySelector('.map-head strong').textContent='Kresnikova karta Doline Jelše';
const animatedMapDraw=drawMap;let mapFrameAt=0;drawMap=function(){const now=performance.now();if(now-mapFrameAt<75)return;mapFrameAt=now;animatedMapDraw()};
// Keep paths to doors open. The old market had traders standing on top of each other and the entrances.
if(window.Dolina)npcs.push(...Dolina.wilds.people(T));
if(window.Dolina){
  Dolina.province.populate(npcs,T);
  Dolina.places.populate(npcs,T);
  for(const [id,x,y,name,stock] of [
    ['eastForge',413,211,'Kovač Samo',{steelSword:72,mail4:65,mail8:188,mithrilSword:177}],
    ['eastBows',418,215,'Lokarka Vesna',{bow4:74,hood4:61,bow8:177,hood8:161}],
    ['eastMagic',403,215,'Vidarka Danica',{staff4:75,robe4:68,staff8:179,robe8:155}],
    ['westBread',367,212.95,'Pekarna pri vratih',{bread:4,berry:5,herbStew:18}],
    ['northHerb',382,190.45,'Zelišča pri lipi',{flower:9,mushroom:6,berry:4}],
    ['northHide',435,190.45,'Usnjar Borut',{hide:12,leatherArmor:110,ranger:39}],
    ['southCloth',382,226.45,'Tkalnica Zala',{sage:54,robe4:60,hood4:56}],
    ['southOre',435,226.45,'Rudarjev hram',{ore:14,scrap:12,wood:8}],
    ['eastShield',449,212.95,'Ščitarka Branka',{oakShield:99,goblinVest:64,mail4:62}]
  ]){
    shops[id]={title:name,stock};
    npcs.push({id,x:x*T,y:y*T,name,market:true,merchant:true,body:['#285853','#993829','#534067'][npcs.length%3],hair:'#724829'})
  }
  Dolina.east.people.forEach(([name,x,z,ambient],i)=>npcs.push({name,x:x*T,y:z*T,ambient,id:'resident'+i,body:['#924235','#315c51','#58567a'][i%3],hair:'#68452a'}))
}
const occupied=[];
for(const [i,n] of npcs.entries()){
  n.styleSeed=(i*17+3)%71;
  if(n.id==='ajda')Object.assign(n,{name:'Pri Bogdani · Obleke in orožje',merchant:true,x:45.8*T,y:59.45*T});
  const u=n.x/T,v=n.y/T;
  if(!n.merchant&&u>29&&u<54&&v>39&&v<66){
    for(let i=0;i<625;i++){
      const a=i*2.39996,r=.42*Math.sqrt(i),x=u+r*Math.cos(a),y=v+r*Math.sin(a);
      if(x>51.1||x<28||waterTile(x,y)||bridgeRoad(x,y)||(x>44&&Math.abs(y-49.5)<1.17))continue;
      if(cityPlots.some(([hx,hy])=>Math.abs(hx-x)<2.33&&y>hy-3.53&&y<hy+1.51))continue;
      if(portals.some(p=>Math.abs(p.x/T-x)<1.91&&y>p.y/T-3.1&&y<p.y/T+1.46))continue;
      if(occupied.some(([hx,hy])=>Math.hypot(x-hx,y-hy)<1.38))continue;
      if([[40,53],[45.8,58.4],[45.8,59.45],[45.8,60.57],[51,52]].some(([hx,hy])=>Math.hypot(x-hx,y-hy)<1.37))continue;
      n.x=x*T;n.y=y*T;occupied.push([x,y]);break
    }
  }
  n.homeX=n.x;n.homeY=n.y
}
const fixed=new Set(['mira','iva','grub','nib','lada','bor','radovan','miller']);
function updateSchedules(){const hour=Math.floor(((((state.playtime+saveClock)%240)/240)*24+6)%24);for(const n of npcs){if(fixed.has(n.id)||n.troll)continue;const work=hour>=8&&hour<18,evening=hour>=18&&hour<22,ox=work?0:evening?((n.id.length%5)-2)*8:((n.id.length%3)-1)*10,oy=work?0:evening?13:-9;n.x+=(n.homeX+ox-n.x)*.012;n.y+=(n.homeY+oy-n.y)*.012}}
function randomWorldEvent(){if(state.scene!=='world'||menuOpen||view&&(state.quest<9||Dolina.paths.distance(state.x/T,state.y/T)<1.6||npcs.some(n=>Math.hypot(n.x-state.x,n.y-state.y)<330)))return;const r=Math.floor(Math.random()*4);if(r===0){notify('Dogodek: skozi dolino drvi čreda srn.');for(let i=0;i<5;i++)enemies.push(enemy('deer',state.x/T-4+i*2,state.y/T-5,'eventDeer'+time+i))}else if(r===1){notify('Dogodek: razbojniki so postavili zasedo!');for(let i=0;i<3;i++)enemies.push(enemy('goblin',state.x/T+4+i,state.y/T+3,'eventBandit'+time+i))}else if(r===2){setWeather('storm',38);notify('Dogodek: Perunova nevihta razkriva redko rudo.');addResource('rock',Math.floor(state.x/T)+5,Math.floor(state.y/T),'eventOre'+time)}else{state.inventory.coin+=12;notify('Dogodek: našel si dar romarjev — 12 bakrencev.');A.play('pickup');updateUI()}}
const worldBossData=[['lesnik','Lesnik, koreninski knez',159,69,75,34,'lesnikHeart'],['morana','Morana, bela nevesta',126,91,90,38,'moranaCrown'],['ajdBoss','Poslednji ajd',119,28,120,25,'ajdHammer'],['wildHunt','Jezdec Divje jage',198,48,105,45,'stormBlade']];
const bossBuildBase=buildWorld;buildWorld=function(){bossBuildBase();state.worldBosses=state.worldBosses||{};for(const[id,name,x,y,hp,speed]of worldBossData)if(!state.worldBosses[id]){const e=enemy('boss',x,y,id);Object.assign(e,{name,hp,max:hp,speed,elite:true,dead:false});enemies.push(e)}};
function eliteReward(e){if(e.elite){state.worldBosses[e.id]=true;const d=worldBossData.find(v=>v[0]===e.id);loot.push({id:e.id+'Relic',item:d[6],n:1,x:e.x,y:e.y-14,scene:state.scene,bob:0});if(adventure){const coins=loot.findLast(o=>o.item==='coin'&&!o.taken);if(coins)coins.n+=40}
  else state.inventory.coin+=40;updateUI();notify('Premagan: '+e.name+'! Relikvija je padla na tla.');save()}};
const creatureBase=creature;creature=function(e){creatureBase(e);if(e.elite&&!e.dead){const x=sx(e.x),y=sy(e.y),pulse=24+Math.sin(time*4+e.phase)*5;X.strokeStyle=e.id==='morana'?'#c9e7ed99':e.id==='lesnik'?'#8fbd7199':e.id==='ajdBoss'?'#d19b6699':'#c1b7ef99';X.lineWidth=2;X.beginPath();X.arc(x,y,pulse,0,7);X.stroke();X.fillStyle='#f0d589';X.font='bold 11px Georgia';X.textAlign='center';X.fillText(e.name,x,y-47)}};
const enemyTickBase=updateEnemies;
updateEnemies=function(dt){
  // Ground attacks, including elite area effects, pause for the entire ride.
  if(state.ride||state.scene!=='world'||dialogue)return;
  enemyTickBase(dt);
  for(const e of enemies){
    if(!e.elite||e.dead)continue;
    const d=Math.hypot(state.x-e.x,state.y-e.y);
    if(d>250){e.pulse=0;e.special=3;continue}
    e.special=(e.special??3+Math.random()*2)-dt;
    if(e.hp<e.max*.5)e.speed=Math.min(62,e.speed+dt*2);
    if(view&&e.special<=0){
      if(!e.pulse){
        if(d>128||e.wind>0||e.opening>0||!openReach(e.x,e.y))continue;
        e.pulse=1.04;engage(e);A.play('goblin');continue
      }
      e.pulse=Math.max(0,e.pulse-dt);
      if(e.pulse)continue;
      e.attack=.8
    }
    if(e.special<=0){
      e.special=e.id==='ajdBoss'?4.8:3.6;
      emit(e.x,e.y,e.id==='morana'?'#d9f2f2':e.id==='lesnik'?'#8fbd71':'#d4b06a',28);
      if(d<160)shake=10;
      if(d<105&&openReach(e.x,e.y))hurt(e.id==='ajdBoss'?20:14,e);
      floatText(e.id==='wildHunt'?'DIVJA JAGA!':e.id==='morana'?'LEDENI KROG!':e.id==='lesnik'?'KORENINE!':'UDAR AJDA!',e.x,e.y-55,'#ffe2a0')
    }
  }
};
const tickBase=update;update=function(dt,lastStep=true){tickBase(dt,lastStep);if(lastStep)markExplored();if(view)travel.stroll(dt,time);else updateSchedules();if(lastStep)updateStory();eventClock-=dt;if(eventClock<=0){eventClock=75+Math.random()*70;randomWorldEvent()}};
const hydrateViewBase=hydrate;hydrate=function(s){hydrateViewBase(s);state.settings.screenShake=s?.settings?.screenShake??false};
const kresnikDrawBase=drawArin;drawArin=function(x,y,walk,dir,anim){const px=sx(x),py=sy(y);X.save();X.translate(px,py);X.scale(1.28,1.28);X.translate(-px,-py);kresnikDrawBase(x,y,walk,dir,anim);X.restore()};
function dropLoot(e){const drops=[{item:'bones',n:1},{item:'coin',n:e.type==='boss'?18:2+Math.floor(Math.random()*5)}];if(e.type==='goblin'&&Math.random()<.45)drops.push({item:Math.random()<.18?'ironScimitar':'scrap',n:1});if(e.type==='wolf'&&Math.random()<.55)drops.push({item:'hide',n:1});if(Math.random()<.28)drops.push({item:'bread',n:1});if(adventure)adventure.forgeDrop(e,drops);
  for(const [i,d] of drops.entries()){
    const x=e.x+Math.sin(i*2.39)*14,y=e.y+Math.cos(i*2.39)*12;
    const safe=!view||!solidAt(x,y,3);
    loot.push({id:e.id+'_'+i,item:d.item,n:d.n,x:safe?x:e.x,y:safe?y:e.y,scene:state.scene,bob:i*1.7,
      expires:view&&!items[d.item]?.rare?state.playtime+saveClock+480:null})
  }
}
function pickupLoot(o){state.inventory[o.item]=(state.inventory[o.item]||0)+o.n;o.taken=true;if(state.quest===14&&state.inventory.ore>=5&&state.inventory.scrap>=3)setQuest(15,'Material zbran. Vrni se h kovaču Borislavu.');A.play('pickup');floatText('+'+o.n+' '+items[o.item].name,o.x,o.y-18);updateUI();save()}
kill=function(e){e.dead=true;if(player.lock===e)player.lock=null;gain('combat',e.xp||(e.type==='boss'?55:e.type==='goblin'?12:e.type==='wolf'?10:7));dropLoot(e);eliteReward(e);if(e.id==='boglug'){state.bossDead=true;setQuest(7,'Boglug je premagan. Vrni se k Miroslavi.')}if(e.id==='gromovnik'){state.stormDead=true;setQuest(19,'Gromovnik je premagan. Vrni se k Radovanu.')}if(e.id==='povodni'){state.waterDead=true;state.inventory.waterPearl=1;setQuest(24,'Prejel si biser. Vrni se k mlinarju Jaromiru.')}A.play('quest');emit(e.x,e.y,'#edc568',e.type==='boss'?45:12)};
const buildBaseWorld=buildWorld;
let surveyResources=true;
buildWorld=function(){
  buildBaseWorld();
  if(lore)lore.thin(resources);
  else{
    const maze=portals.find(p=>p.id==='shadowMaze');
    for(let i=resources.length-1;i>=0;i--){
      const n=resources[i];
      if(exploreSites.some(o=>(o.x-n.x)**2+(o.y-n.y)**2<48**2)||
         portals.some(o=>(o.x-n.x)**2+(o.y-n.y)**2<(o===maze?4900:1024)))resources.splice(i,1)
    }
  }
  buckets.clear();resources.forEach(indexResource);surveyResources=true;resetScene()
};
// The visual meshes have their final widths only after the town has been built.
// Remove trunk and ore collisions from the resource index as well as the scene.
function clearFootprints(){
  if(!view||!surveyResources)return;
  surveyResources=false;
  let n=0;
  for(const node of resources){
    const r=node.type==='tree'?.64:node.type==='rock'?.52:.34;
    const u=node.x/T,v=node.y/T;
    if(view.wall(u,v,r))continue;
    // Sample the final terrain once, including cliff shelves and path cuttings.
    // Keep authored ore and herbs. A wild trunk or seam needs solid footing.
    if(node.type==='tree'||node.type==='rock'&&!node.id.startsWith('ore')){
      const rock=node.type==='rock',s=rock?.54:.24,limit=rock?.48:.38;
      const h=view.ground(u,v);
      if(Math.abs(h-view.ground(u+s,v))>limit||Math.abs(h-view.ground(u-s,v))>limit||
         Math.abs(h-view.ground(u,v+s))>limit||Math.abs(h-view.ground(u,v-s))>limit)continue
    }
    resources[n++]=node
  }
  if(resources.length!==n){
    resources.length=n;buckets.clear();resources.forEach(indexResource)
  }
}
const nearestBase=nearest;nearest=function(){nearestBase();for(const o of loot){if(o.taken||o.scene!==state.scene)continue;const q=Math.hypot(o.x-state.x,o.y-state.y);if(!dialogue&&q<44){target={kind:'loot',o,label:'Poberi: '+items[o.item].name};if(lore)return;ui.prompt.classList.add('show');ui.prompt.dataset.label='';ui.prompt.innerHTML=actionHint+target.label;break}}};
const interactBase=interact;interact=function(){if(menuOpen||state.hp<=0||!ui.questReward.classList.contains('hidden'))return;if(!dialogue&&target?.kind==='loot'){A.init();pickupLoot(target.o);target=null;return}interactBase()};
const solidBase=solidAt;solidAt=function(x,y,r=10){if(state.scene!=='shadowMaze')return solidBase(x,y,r);if(x<56||x>W-56||y<82||y>H-55)return true;for(const q of[[320,82,24,278],[320,430,24,115],[480,230,24,315],[650,82,24,278],[650,430,24,115]])if(x+r>q[0]&&x-r<q[0]+q[2]&&y+r>q[1]&&y-r<q[1]+q[3])return true;return false};
const interiorBase=drawInteriorDetails;drawInteriorDetails=function(){interiorBase();if(state.scene!=='shadowMaze')return;X.fillStyle='#141817';X.fillRect(0,72,W,H-122);X.fillStyle='#3f4742';for(let y=82;y<H-50;y+=32)for(let x=56;x<W-56;x+=32){X.fillStyle=(x+y)%64?'#3b433e':'#444b44';X.fillRect(x,y,30,30)}X.fillStyle='#171b19';for(const q of[[320,82,24,278],[320,430,24,115],[480,230,24,315],[650,82,24,278],[650,430,24,115]]){X.fillRect(q[0],q[1],q[2],q[3]);X.strokeStyle='#697067';X.strokeRect(q[0],q[1],q[2],q[3])}X.fillStyle='#9b7936';X.fillRect(W/2+115,H/2-15,40,30);X.fillStyle='#efcb55';X.fillRect(W/2+130,H/2-15,6,30)};
const chestBase=openChest;openChest=function(){if(state.scene!=='shadowMaze'){chestBase();return}if(state.chests.shadowMaze){notify('Zlata skrinja je prazna.');return}state.chests.shadowMaze=true;if(adventure)adventure.grant('goldScimitar');else state.inventory.goldScimitar=1;if(adventure)adventure.grant('sunShield');else state.inventory.sunShield=1;gain('combat',80);gain('defence',80);A.play('quest');showCeremony('LEGENDARNA NAJDBA','Zaklad kralja Samota','☾  Zlati krivec kralja Samota\n◉  Ščit treh sonc\n\n+80 bojnih EXP\n+80 obrambnih EXP','Vzemi zaklad');updateUI();save()};
function useInventoryItem(k){if(!state.inventory[k])return;if(k==='bones'){state.inventory[k]--;gain('spirit',12);A.play('quest');notify('Kosti si položil v zemljo. +12 izročila.')}else if(k==='bread'){if(state.hp>=state.maxHp)return;state.inventory[k]--;state.hp=Math.min(state.maxHp,state.hp+22);A.play('heal');notify('Kruh ti povrne 22 življenja.')}else useMushroom();updateUI();save()}
selectItem=function(k,quiet=false){
  selectedItem=k;
  const d=items[k],n=state.inventory[k]||0,required=d.level||1,canEquip=state.level>=required;
  const equipped=[state.weapon,state.armor,state.shield].includes(k),slot=d.weapon?'weapon':d.shield||k==='sunShield'||k==='oakShield'?'shield':'armor';
  const equip=d.weapon||d.armor;
  const stat=equip?' · '+(d.weapon?'Moč '+d.weapon:'Obramba '+d.armor)+' · R'+required:'';
  ui.detail.innerHTML=(d.use&&n?'<button id="useItem">Uporabi</button>':'')+
    (equip?'<button id="equipItem" '+(!canEquip&&!equipped?'disabled':'')+'>'+(equipped?(k==='sword'?'Opremljeno':'Snemi'):canEquip?'Opremi':'Raven '+required)+'</button>':'')+
    '<span>'+d.name+(n>1?' ×'+n:'')+stat+'</span><small>'+d.desc+'</small>';
  if(d.use&&n)$('useItem').onclick=()=>useInventoryItem(k);
  if(equip)$('equipItem').onclick=()=>{
    if(!state.inventory[k]||state.level<required&&!equipped)return;
    state[slot]=equipped?(d.weapon?'sword':null):k;
    adventure?.disarm();A.play('ui');updateUI();save()
  };
  if(adventure&&n)adventure.discard(k);
  if(!quiet)updateUI()
};
const drawBaseMinimap=drawMinimap;drawMinimap=function(){drawBaseMinimap();if(state.scene!=='world')return;const cx=view?92:MMC.width/2,cy=view?92:MMC.height/2,ptx=state.x/T,pty=state.y/T;MMX.save();for(const o of exploreSites){const x=cx+(o.x/T-ptx)*7,y=cy+(o.y/T-pty)*7;if(Math.hypot(x-cx,y-cy)>78)continue;MMX.fillStyle=state.discoveries[o.id]?'#8d8060':'#f0cf67';MMX.beginPath();MMX.moveTo(x,y-3);MMX.lineTo(x+3,y);MMX.lineTo(x,y+3);MMX.lineTo(x-3,y);MMX.closePath();MMX.fill()}MMX.restore()};

// World-art pass: organic coasts, soft biome seams and water that reads as a moving surface.
const coastNoise=(x,y)=>Math.sin(y*.19)*1.25+Math.sin(y*.071+1.8)*1.8+rnd(Math.floor(x/3),Math.floor(y/3),17)*1.4;
const waterTileOld=waterTile;waterTile=function(tx,ty,ford=false){const shore=3.2+coastNoise(tx,ty);const coast=tx<shore||ty<shore||tx>WW-1-shore||ty>WH-1-shore;return coast||waterTileOld(tx,ty,ford)};
function drawBiomeSeams(){if(state.scene!=='world')return;const x0=Math.max(1,Math.floor(camera.x/T)),x1=Math.min(WW-2,Math.ceil((camera.x+W)/T)),y0=Math.max(1,Math.floor(camera.y/T)),y1=Math.min(WH-2,Math.ceil((camera.y+H)/T));X.save();for(let ty=y0;ty<=y1;ty++)for(let tx=x0;tx<=x1;tx++){if(waterTile(tx,ty)||pathTile(tx,ty))continue;const b=biomeAt(tx*T,ty*T),near=[[1,0],[-1,0],[0,1],[0,-1]].find(d=>biomeAt((tx+d[0])*T,(ty+d[1])*T)!==b&&!waterTile(tx+d[0],ty+d[1]));if(!near)continue;const n=biomeAt((tx+near[0])*T,(ty+near[1])*T),colors={forest:'#526844',mountain:'#77796a',marsh:'#4b6150',goblin:'#727047',ruins:'#616758',river:'#5b714f',village:'#6c7954'};for(let i=0;i<5;i++){const ox=rnd(tx,ty,i)*T,oy=rnd(tx,ty,i+8)*T,r=5+rnd(tx,ty,i+21)*10;X.globalAlpha=.13+rnd(tx,ty,i+30)*.12;X.fillStyle=colors[n]||'#647253';X.beginPath();X.arc(tx*T-camera.x+ox,ty*T-camera.y+oy,r,0,7);X.fill()}}X.restore()}
function drawWorldCoast(){if(state.scene!=='world')return;X.save();const pulse=Math.sin(time*.85)*2;for(let side=0;side<4;side++){const horizontal=side<2,len=horizontal?WW:WH;X.beginPath();for(let i=0;i<=len;i+=.65){const tx=horizontal?i:(side===2?3.4+coastNoise(i,i):WW-3.4-coastNoise(i,i)),ty=horizontal?(side===0?3.4+coastNoise(i,i):WH-3.4-coastNoise(i,i)):i,x=tx*T-camera.x,y=ty*T-camera.y;if(i===0)X.moveTo(x,y);else X.lineTo(x,y)}X.strokeStyle='#d1c28c';X.lineWidth=14;X.globalAlpha=.78;X.stroke();X.strokeStyle='#789b91';X.lineWidth=5+pulse*.15;X.globalAlpha=.8;X.stroke()}X.globalAlpha=1;X.restore()}
const tileArtOld=tile;tile=function(tx,ty){tileArtOld(tx,ty);if(state.scene!=='world'||waterTile(tx,ty)||pathTile(tx,ty))return;const b=biomeAt(tx*T,ty*T),near=[[1,0],[-1,0],[0,1],[0,-1]].find(d=>biomeAt((tx+d[0])*T,(ty+d[1])*T)!==b&&!waterTile(tx+d[0],ty+d[1]));if(!near)return;const n=biomeAt((tx+near[0])*T,(ty+near[1])*T),colors={forest:'#526844',mountain:'#77796a',marsh:'#4b6150',goblin:'#727047',ruins:'#616758',river:'#5b714f',village:'#6c7954'};X.save();for(let i=0;i<5;i++){X.globalAlpha=.12+rnd(tx,ty,i+30)*.13;X.fillStyle=colors[n]||'#647253';X.beginPath();X.arc(tx*T-camera.x+rnd(tx,ty,i)*T,ty*T-camera.y+rnd(tx,ty,i+8)*T,5+rnd(tx,ty,i+21)*10,0,7);X.fill()}X.restore()};
const worldDrawOld=drawWorld;drawWorld=function(){worldDrawOld();if(state.scene==='world')drawWorldCoast()};

// Safer, less trivial southern maze. The entrance corridor never intersects a wall.
const mazeWalls=[[260,82,28,205],[260,350,28,125],[260,520,185,25],[405,180,28,270],[405,82,175,25],[552,82,28,235],[552,382,28,163],[700,82,28,180],[700,325,28,220],[580,315,148,25],[288,285,145,25]];
solidAt=function(x,y,r=10){if(state.scene!=='shadowMaze')return solidBase(x,y,r);if(x<56||x>W-56||y<82||y>H-55)return true;return mazeWalls.some(q=>x+r>q[0]&&x-r<q[0]+q[2]&&y+r>q[1]&&y-r<q[1]+q[3])};
const enterSceneSafe=enterScene;enterScene=function(p){enterSceneSafe(p);if(p.id==='shadowMaze'){state.x=W/2;state.y=H-92;if(solidAt(state.x,state.y,12)){state.x=815;state.y=H-92}save()}};
const hydrateSafe=hydrate;hydrate=function(s){hydrateSafe(s);if(state.scene==='shadowMaze'&&solidAt(state.x,state.y,12)){state.x=815;state.y=H-92}}
drawInteriorDetails=function(){interiorBase();if(state.scene!=='shadowMaze')return;const floor=X.createLinearGradient(0,72,0,H-50);floor.addColorStop(0,'#343a36');floor.addColorStop(1,'#272d2a');X.fillStyle=floor;X.fillRect(0,72,W,H-122);for(let i=0;i<85;i++){const x=60+rnd(i,41)*(W-120),y=84+rnd(i,73)*(H-146);X.fillStyle=i%4?'#87908313':'#b4aa7b12';X.beginPath();X.ellipse(x,y,2+rnd(i,9)*7,1+rnd(i,3)*3,rnd(i,5),0,7);X.fill()}for(const q of mazeWalls){X.fillStyle='#202522';X.fillRect(q[0],q[1],q[2],q[3]);X.strokeStyle='#7d8274';X.lineWidth=5;X.strokeRect(q[0]+2,q[1]+2,q[2]-4,q[3]-4);X.strokeStyle='#3b413c';X.lineWidth=2;for(let d=12;d<(q[2]>q[3]?q[2]:q[3]);d+=24){X.beginPath();if(q[2]>q[3]){X.moveTo(q[0]+d,q[1]+2);X.lineTo(q[0]+d-5,q[1]+q[3]-2)}else{X.moveTo(q[0]+2,q[1]+d);X.lineTo(q[0]+q[2]-2,q[1]+d-5)}X.stroke()}}X.fillStyle='#9b7936';X.fillRect(W/2+115,H/2-15,40,30);X.fillStyle='#efcb55';X.fillRect(W/2+130,H/2-15,6,30)};

// Important progression gets the same ceremonial parchment language as quest rewards.
function showCeremony(kicker,title,text,button='Nadaljuj pot'){const k=$('rewardKicker');if(k)k.textContent=kicker;ui.rewardTitle.textContent=title;ui.rewardText.textContent=text;$('rewardBtn').textContent=button;ui.questReward.classList.remove('hidden')}
const gainCeremony=gain;gain=function(skill,n){
  const before=state.level;gainCeremony(skill,n);
  if(state.level>before){
    emit(state.x,state.y,'#ffd76f',42);
    showCeremony('NOVA RAVEN','Kresnik je dosegel '+state.level+'. raven',skillNames[skill]+'  ·  +'+n+' XP\n+'+10*(state.level-before)+' življenjskih točk  ·  '+state.maxHp+' / '+state.maxHp,'Nadaljuj pot')
  }
};
const addItemCeremony=addItem;addItem=function(k,n=1){const first=!(state.inventory[k]||0),d=items[k];addItemCeremony(k,n);if(first&&d?.rare)showCeremony('REDKA NAJDBA',d.name,`${d.icon}\n\n${d.desc}\n\nPrejel si: ${n} × ${d.name}`,'Vzemi predmet')};
const completeQuestCeremony=completeQuest;completeQuest=function(title,reward,next){const k=$('rewardKicker');if(k)k.textContent='NALOGA OPRAVLJENA';$('rewardBtn').textContent='Nadaljuj pot';completeQuestCeremony(title,reward,next)};

// Kresnik silhouette pass: narrower armour, visible eyes and a wind-delayed red cape.
const kresnikArmoured=drawArin;drawArin=function(x,y,walk,dir,anim){kresnikArmoured(x,y,walk,dir,anim);const px=sx(x),py=sy(y),swing=Math.sin(time*5+walk)*2;X.save();X.translate(px,py);X.scale(1.28,1.28);X.fillStyle='#7b2528';X.beginPath();X.moveTo(-8,-17);X.quadraticCurveTo(-13-swing*.25,2,-9+swing,17);X.lineTo(4+swing*.35,14);X.quadraticCurveTo(7,-3,7,-16);X.closePath();X.fill();X.strokeStyle='#b15a46';X.lineWidth=1;X.stroke();X.fillStyle='#9a8b70';X.fillRect(-7,-14,14,18);X.fillStyle='#514a42';X.fillRect(-8,-8,16,4);X.fillStyle='#e5c9a0';X.fillRect(-6,-25,12,10);X.fillStyle='#2b241f';X.fillRect(-3,-21,2,2);X.fillRect(2,-21,2,2);X.restore()};

// Coast v3: terrain bands instead of a line painted over the finished scene.
function coastDepth(tx,ty){const edge=Math.min(tx,ty,WW-1-tx,WH-1-ty);return edge-(3.3+Math.sin((tx+ty)*.16)*.7+Math.sin((tx-ty)*.071)*1.15)}
const coastTileBase=tile;tile=function(tx,ty){const d=coastDepth(tx+.5,ty+.5),x=tx*T-camera.x,y=ty*T-camera.y;if(d<0){const deep=Math.min(1,Math.max(0,-d/3.4)),g=X.createLinearGradient(x,y,x+T,y+T);g.addColorStop(0,deep>.62?'#244b57':'#497e79');g.addColorStop(1,deep>.62?'#193b49':'#386d6c');X.fillStyle=g;X.fillRect(x,y,T+1,T+1);X.fillStyle=`rgba(174,205,183,${.08+(1-deep)*.12})`;X.beginPath();X.ellipse(x+8+rnd(tx,ty)*18,y+8+rnd(tx,ty,3)*15,6+rnd(tx,ty,5)*7,2,0,0,7);X.fill();if(d> -1.75&&rnd(tx,ty,12)>.27){const phase=(time*.32+rnd(tx,ty,14))%1,alpha=Math.sin(phase*Math.PI)*.58;X.strokeStyle=`rgba(231,226,190,${alpha})`;X.lineWidth=1.2+phase;X.beginPath();X.moveTo(x+4,y+7+phase*11);X.quadraticCurveTo(x+T*.45,y+3+phase*12,x+T-5,y+9+phase*10);X.stroke()}return}coastTileBase(tx,ty);if(d<3.25){const wet=d<1.15;X.fillStyle=wet?'#9f8b5f':'#c5ad70';X.globalAlpha=wet?.92:Math.max(.18,1-(d-1.15)/2.1);X.fillRect(x,y,T+1,T+1);X.globalAlpha=1;for(let i=0;i<2;i++){const q=rnd(tx,ty,i+51);X.fillStyle=q>.53?'#6f654d77':'#ead59770';X.beginPath();X.ellipse(x+4+q*23,y+5+rnd(tx,ty,i+61)*19,1+q*2,.7,0,0,7);X.fill()}}};
// Remove the obsolete beige outline pass; coast rendering now belongs to terrain.
drawWorld=worldDrawOld;

// A deterministic 11×7 perfect maze: connected, non-trivial and testable.
const MAZE={cols:11,rows:7,x:84,y:96,cw:72,ch:62,wall:9,start:[0,6],goal:[10,0]};
function buildMaze(seed=77){const {cols,rows}=MAZE,cells=Array.from({length:rows},()=>Array.from({length:cols},()=>({seen:false,w:[1,1,1,1]}))),stack=[[0,6]];cells[6][0].seen=true;while(stack.length){const [cx,cy]=stack[stack.length-1],opts=[[0,-1,0,2],[1,0,1,3],[0,1,2,0],[-1,0,3,1]].filter(([dx,dy])=>cells[cy+dy]?.[cx+dx]&&!cells[cy+dy][cx+dx].seen);if(!opts.length){stack.pop();continue}const pick=opts[Math.floor(rnd(cx+stack.length,cy,seed)*opts.length)],[dx,dy,a,b]=pick,nx=cx+dx,ny=cy+dy;cells[cy][cx].w[a]=0;cells[ny][nx].w[b]=0;cells[ny][nx].seen=true;stack.push([nx,ny])}return cells}
const mazeCells=buildMaze();
function mazeReachable(){const q=[MAZE.start],seen=new Set([MAZE.start.join('_')]);while(q.length){const [x,y]=q.shift();if(x===MAZE.goal[0]&&y===MAZE.goal[1])return true;[[0,-1,0],[1,0,1],[0,1,2],[-1,0,3]].forEach(([dx,dy,w])=>{const nx=x+dx,ny=y+dy,k=nx+'_'+ny;if(!mazeCells[y][x].w[w]&&mazeCells[ny]?.[nx]&&!seen.has(k)){seen.add(k);q.push([nx,ny])}})}return false}
if(!mazeReachable())throw new Error('Labirint nima poti do skrinje.');
function mazeCenter(c,r){return{x:MAZE.x+c*MAZE.cw+MAZE.cw/2,y:MAZE.y+r*MAZE.ch+MAZE.ch/2}}
function mazeSolid(x,y,r=10,cells=mazeCells){const m=MAZE;if(x<m.x+r||x>m.x+m.cols*m.cw-r||y<m.y+r||y>m.y+m.rows*m.ch-r)return true;const c=Math.max(0,Math.min(m.cols-1,Math.floor((x-m.x)/m.cw))),row=Math.max(0,Math.min(m.rows-1,Math.floor((y-m.y)/m.ch))),cell=cells[row][c],lx=(x-m.x)%m.cw,ly=(y-m.y)%m.ch,w=m.wall;return(cell.w[3]&&lx<r+w/2)||(cell.w[1]&&lx>m.cw-r-w/2)||(cell.w[0]&&ly<r+w/2)||(cell.w[2]&&ly>m.ch-r-w/2)}
solidAt=function(x,y,r=10,vault=false,ford=false){if(lore?.room())return mazeSolid(x,y,r,lore.room().cells)||lore.furniture(x/T,y/T,r/T);if(state.scene==='shadowMaze')return mazeSolid(x,y,r);if(state.scene!=='world')return !!(view&&lore?.furniture(x/T,y/T,r/T))||solidBase(x,y,r);const tx=Math.floor(x/T),ty=Math.floor(y/T),d=coastDepth(x/T,y/T);if(view&&d>2)return solidBase(x,y,r,vault,ford);if(waterTile(tx,ty)&&d<=-1.15)return true;if(waterTile(tx,ty)&&d>-1.15){if(view?.wall(x/T,y/T,r/T,-Infinity,vault))return true;if(!view)for(const h of cityPlots){const hx=h[0]*T,hy=h[1]*T,dx=Math.abs(x-hx),dy=y-hy;if(dx<40+r&&dy>-69-r&&dy<4+r&&!(dx<11&&dy>-20))return true}if(!view)for(const n of npcs)if(Math.hypot(x-n.x,y-n.y)<r+12)return true;for(const o of localResources(x,y))if(!state.harvested[o.id]&&!['mushroom','berry','flower'].includes(o.type)&&Math.hypot(x-o.x,y-o.y)<r+13)return true;return false}return solidBase(x,y,r,vault)};
enterScene=function(p){enterSceneSafe(p);if(lore?.room()){state.lavaPad=0;Object.assign(state,lore.room().start);state.dir=lore.room().heading;save();return}if(p.id==='shadowMaze'){const s=mazeCenter(...MAZE.start);state.x=s.x;state.y=s.y;save()}};
hydrate=function(s){hydrateSafe(s);if(state.scene==='shadowMaze'&&mazeSolid(state.x,state.y,12)){const p=mazeCenter(...MAZE.start);state.x=p.x;state.y=p.y}};
drawInteriorDetails=function(){interiorBase();if(state.scene!=='shadowMaze')return;const m=MAZE,g=X.createLinearGradient(0,m.y,0,m.y+m.rows*m.ch);g.addColorStop(0,'#343b37');g.addColorStop(1,'#252b28');X.fillStyle=g;X.fillRect(0,72,W,H-122);for(let i=0;i<110;i++){const x=m.x+rnd(i,91)*m.cols*m.cw,y=m.y+rnd(i,37)*m.rows*m.ch;X.fillStyle=i%5?'#a4aa9416':'#677b681d';X.beginPath();X.ellipse(x,y,2+rnd(i,3)*7,1+rnd(i,8)*3,rnd(i,5)*3,0,7);X.fill()}X.lineCap='square';for(let row=0;row<m.rows;row++)for(let c=0;c<m.cols;c++){const cell=mazeCells[row][c],x=m.x+c*m.cw,y=m.y+row*m.ch;X.strokeStyle='#1b211e';X.lineWidth=m.wall+6;X.beginPath();if(cell.w[0]){X.moveTo(x,y);X.lineTo(x+m.cw,y)}if(cell.w[3]){X.moveTo(x,y);X.lineTo(x,y+m.ch)}if(row===m.rows-1&&cell.w[2]){X.moveTo(x,y+m.ch);X.lineTo(x+m.cw,y+m.ch)}if(c===m.cols-1&&cell.w[1]){X.moveTo(x+m.cw,y);X.lineTo(x+m.cw,y+m.ch)}X.stroke();X.strokeStyle='#737b6e';X.lineWidth=m.wall;X.stroke();X.strokeStyle='#9a9b8466';X.lineWidth=2;X.stroke()}const marks=[[2,5,'#668c86'],[7,4,'#8a7248'],[4,1,'#6c8760']];for(const[c,r,color]of marks){const p=mazeCenter(c,r);X.fillStyle=color;X.beginPath();X.arc(p.x,p.y,9,0,7);X.fill();X.strokeStyle='#d5c98b88';X.beginPath();X.moveTo(p.x-13,p.y);X.lineTo(p.x+13,p.y);X.moveTo(p.x,p.y-13);X.lineTo(p.x,p.y+13);X.stroke()}const chest=mazeCenter(...m.goal);X.fillStyle=state.chests.shadowMaze?'#493b2c':'#9b7936';X.fillRect(chest.x-20,chest.y-15,40,30);X.fillStyle='#efcb55';X.fillRect(chest.x-3,chest.y-15,6,30)};
const mazeNearestBase=nearest;nearest=function(){mazeNearestBase();if(state.scene!=='shadowMaze')return;const start=mazeCenter(...MAZE.start),goal=mazeCenter(...MAZE.goal),ds=Math.hypot(state.x-start.x,state.y-start.y),dg=Math.hypot(state.x-goal.x,state.y-goal.y);if(ds<48)target={kind:'exit',label:'Zapusti Labirint treh senc'};else if(dg<50)target={kind:'chest',label:state.chests.shadowMaze?'Preglej prazno skrinjo':'Odpri zlato skrinjo'};else target=null;ui.prompt.classList.toggle('show',!!target&&!dialogue);ui.prompt.dataset.label='';ui.prompt.innerHTML=target?actionHint+target.label:''};

// Final directional Kresnik: profile, cape, armour and held tool share one transform.
drawArin=function(x,y,walk,dir,anim){const px=sx(x),py=sy(y),left=Math.cos(dir)<-.15,vertical=Math.abs(Math.sin(dir))>Math.abs(Math.cos(dir)),sign=left?-1:1,stride=Math.sin(walk),bob=Math.abs(stride)*-1.4;shadow(x,y,10);X.save();X.translate(px,py+bob);X.scale(sign*1.28,1.28);const capePull=vertical?Math.sin(time*3+walk)*1.5:-3-Math.abs(stride)*3;X.fillStyle='#7d282b';X.beginPath();X.moveTo(-7,-14);X.quadraticCurveTo(-13+capePull,1,-10+capePull,17);X.lineTo(4,13);X.lineTo(6,-14);X.closePath();X.fill();X.strokeStyle='#b25749';X.lineWidth=1;X.stroke();X.strokeStyle='#292820';X.lineWidth=3;X.beginPath();X.moveTo(-3,8);X.lineTo(-4-stride*3,22);X.moveTo(3,8);X.lineTo(4+stride*3,22);X.stroke();X.fillStyle='#91866f';X.beginPath();X.moveTo(-7,-10);X.lineTo(7,-10);X.lineTo(8,9);X.lineTo(-8,9);X.closePath();X.fill();X.fillStyle='#514940';X.fillRect(-8,-5,16,4);X.fillStyle='#c49b76';X.beginPath();X.ellipse(0,-17,5.5,7,0,0,7);X.fill();X.fillStyle='#4b3428';X.beginPath();X.arc(0,-20,6,Math.PI,Math.PI*2);X.fill();X.fillStyle='#1c1b17';if(vertical&&Math.sin(dir)<0){X.fillRect(-4,-18,8,2)}else if(vertical){X.fillRect(-3,-17,1.5,1.5);X.fillRect(2,-17,1.5,1.5)}else X.fillRect(2,-17,1.6,1.6);X.strokeStyle='#c49b76';X.lineWidth=2.5;X.beginPath();X.moveTo(-6,-5);X.lineTo(-8+stride*3,7);X.moveTo(6,-5);X.lineTo(8-stride*3,7);X.stroke();if(anim)drawTool(anim,vertical?dir:0);X.restore()};

// Knight equipment pass: sheathed sword, bright plate armour, open helm and a real equipped shield.
const knightFigureBase=drawArin;drawArin=function(x,y,walk,dir,anim){knightFigureBase(x,y,walk,dir,anim);const px=sx(x),py=sy(y),left=Math.cos(dir)<-.15,sign=left?-1:1,bob=Math.abs(Math.sin(walk))*-1.4;X.save();X.translate(px,py+bob);X.scale(sign*1.28,1.28);X.rotate(-.04);X.fillStyle='#40372d';X.fillRect(-10,2,4,18);X.fillStyle='#c8ccd0';X.fillRect(-10,-1,4,15);X.fillStyle='#e2c06d';X.fillRect(-13,-2,10,3);X.rotate(.04);const steel=X.createLinearGradient(-9,-14,9,10);steel.addColorStop(0,'#eef1ef');steel.addColorStop(.42,'#aeb5b7');steel.addColorStop(.72,'#687277');steel.addColorStop(1,'#d8dcda');X.fillStyle=steel;X.beginPath();X.moveTo(-8,-11);X.lineTo(8,-11);X.lineTo(9,7);X.lineTo(0,11);X.lineTo(-9,7);X.closePath();X.fill();X.strokeStyle='#424b50';X.lineWidth=1;X.stroke();X.strokeStyle='#eef3edaa';X.beginPath();X.moveTo(-5,-8);X.lineTo(-5,5);X.moveTo(0,-9);X.lineTo(0,8);X.moveTo(5,-8);X.lineTo(5,5);X.stroke();X.fillStyle='#c3c9c9';X.beginPath();X.arc(-8,-9,5,Math.PI*.75,Math.PI*1.75);X.arc(8,-9,5,Math.PI*1.25,Math.PI*.25);X.fill();X.fillStyle='#b8c0c1';X.beginPath();X.arc(0,-20,7,Math.PI,Math.PI*2);X.lineTo(6,-15);X.lineTo(-6,-15);X.closePath();X.fill();X.strokeStyle='#555f63';X.stroke();X.fillStyle='#dce1df';X.fillRect(-6,-18,12,2);if(state.shield){X.fillStyle='#8f999b';X.strokeStyle='#e1d9b5';X.lineWidth=1.5;X.beginPath();X.moveTo(9,-5);X.lineTo(17,-2);X.lineTo(16,10);X.quadraticCurveTo(13,16,8,18);X.quadraticCurveTo(4,12,5,1);X.closePath();X.fill();X.stroke();X.fillStyle='#8d2f30';X.beginPath();X.moveTo(10,1);X.lineTo(13,5);X.lineTo(10,9);X.lineTo(7,5);X.closePath();X.fill()}X.restore()};
const knightHydrateBase=hydrate;hydrate=function(s){knightHydrateBase(s);if(!state.inventory.kresnikShield)state.inventory.kresnikShield=1;if(state.shield===undefined)state.shield='kresnikShield';if(state.quest===11&&state.inventory.bell)state.quest=12};

// Biome blend v4: terrain colour is sampled across a broad neighbourhood, so
// region borders dissolve over several steps instead of meeting on a tile line.
const biomeBlendPalette={village:[105,120,78],forest:[72,94,61],river:[82,108,75],mountain:[108,111,94],marsh:[65,86,72],goblin:[103,105,69],ruins:[86,95,80]};
const biomeBlendCache=new Map();
function blendedGround(tx,ty){const key=tx+'_'+ty;if(biomeBlendCache.has(key))return biomeBlendCache.get(key);let rr=0,gg=0,bb=0,total=0;const radius=9;for(let oy=-radius;oy<=radius;oy++)for(let ox=-radius;ox<=radius;ox++){const dist=Math.hypot(ox,oy);if(dist>radius+.25)continue;const weight=Math.pow(Math.max(.08,radius+1-dist),1.55),c=biomeBlendPalette[biomeAt((tx+ox)*T,(ty+oy)*T)]||biomeBlendPalette.forest;rr+=c[0]*weight;gg+=c[1]*weight;bb+=c[2]*weight;total+=weight}const grain=(rnd(tx,ty,103)-.5)*3,value=[Math.round(rr/total+grain),Math.round(gg/total+grain),Math.round(bb/total+grain)];biomeBlendCache.set(key,value);return value}
const smoothBiomeTileBase=tile;tile=function(tx,ty){smoothBiomeTileBase(tx,ty);if(state.scene!=='world'||waterTile(tx,ty)||pathTile(tx,ty)||coastDepth(tx+.5,ty+.5)<3.25)return;const [r,g,b]=blendedGround(tx,ty),x=tx*T-camera.x,y=ty*T-camera.y;X.fillStyle=`rgb(${r},${g},${b})`;X.fillRect(x,y,T+1,T+1);if(rnd(tx,ty,109)>.64){X.strokeStyle=`rgba(${Math.min(255,r+40)},${Math.min(255,g+40)},${Math.min(255,b+25)},.16)`;X.lineWidth=1;X.beginPath();const q=6+rnd(tx,ty,111)*20;X.moveTo(x+q,y+22);X.lineTo(x+q+2,y+14);X.stroke()}};

// Face pass: the open knight helm must not erase Kresnik's identity.
const kresnikFaceBase=drawArin;drawArin=function(x,y,walk,dir,anim){kresnikFaceBase(x,y,walk,dir,anim);const px=sx(x),py=sy(y),left=Math.cos(dir)<-.15,vertical=Math.abs(Math.sin(dir))>Math.abs(Math.cos(dir)),up=vertical&&Math.sin(dir)<0,sign=left?-1:1,bob=Math.abs(Math.sin(walk))*-1.4;X.save();X.translate(px,py+bob);X.scale(sign*1.28,1.28);if(up){X.strokeStyle='#707a7d';X.lineWidth=1;X.beginPath();X.moveTo(-4,-21);X.lineTo(4,-21);X.moveTo(0,-24);X.lineTo(0,-16);X.stroke()}else{X.fillStyle='#c99c78';X.beginPath();if(vertical)X.roundRect(-4.8,-20,9.6,6,2);else X.roundRect(-1,-20,6,6,2);X.fill();X.fillStyle='#231f1b';if(vertical){X.fillRect(-3,-18,1.4,1.4);X.fillRect(1.7,-18,1.4,1.4);X.fillStyle='#8b5541';X.fillRect(-.6,-15.6,1.8,.8)}else{X.fillRect(2.2,-18,1.4,1.4);X.fillStyle='#8b5541';X.fillRect(4,-15.8,1.4,.8)}X.strokeStyle='#eef1ed';X.lineWidth=1;X.beginPath();X.moveTo(vertical?-5:-2,-20);X.lineTo(5,-20);X.stroke()}X.restore()};
const faceHydrateBase=hydrate;hydrate=function(s){faceHydrateBase(s);if(!s&&window.Dolina){state.dir=-1.82;state.faceRevision=1}if(!state.faceRevision){if(Math.abs(state.dir+Math.PI/2)<.08)state.dir=Math.PI/2;state.faceRevision=1}};
// Keep the player's arrow and tracked direction unobstructed when several pins coincide.
const drawLocalMap=drawMinimap;
drawMinimap=function(){
  if(!view){if(MMC.width!==184)MMC.width=MMC.height=184;drawLocalMap();return}
  if(MMC.width!==368){MMC.width=MMC.height=368;MMX.setTransform(2,0,0,2,0,0)}
  // Keep the 2D layer's logical radius of 92 while rendering at 2x.
  drawLocalMap();
  const c=MMX,cx=92,cy=92,g=questTarget(),pins=[],world=state.scene==='world';
  const dx=(g.x-state.x)/T,dz=(g.y-state.y)/T,distance=Math.hypot(dx,dz);
  const label=Dolina.i18n.t(player.lock?'Tarča  ·  '+Dolina.journey.name('r')+' za izklop':world?'◆  '+Math.round(distance)+' m   ·   '+(Dolina.i18n.en?['E','SE','S','SW','W','NW','N','NE']:['V','JV','J','JZ','Z','SZ','S','SV'])[ (Math.round(Math.atan2(dz,dx)*4/Math.PI)+8)%8]:
    lore.room()?Dolina.journey.name('m')+(lore.room().mode?'   ·   načrt votline':'   ·   pot skozi labirint'):Dolina.journey.name('e')+'   ·   pri vratih');
  if($('trailHint').textContent!==label)$('trailHint').textContent=label;
  c.save();c.textAlign='center';c.textBaseline='middle';c.font='bold 14px Georgia';
  const bearing=-Math.PI/2-view.yaw();
  c.save();c.translate(cx,cy);c.rotate(bearing);
  c.beginPath();c.arc(0,0,28,-.48,.48);c.lineTo(9,0);c.fillStyle='#ffefb53d';c.fill();
  c.beginPath();c.arc(0,0,28,-.48,.48);c.strokeStyle='#ffe9a8b8';c.lineWidth=1.6;c.stroke();c.restore();
  function pin(o,glyph,bg,r=7){
    const x=(o.x-state.x)*7/T,y=(o.y-state.y)*7/T,d=Math.hypot(x,y);
    if(d>71||d<11||pins.some(p=>Math.hypot(x-p.x,y-p.y)<r+6))return;
    pins.push({x,y});c.save();c.translate(cx+x,cy+y);
    c.lineWidth=1.5;c.fillStyle=bg;c.strokeStyle='#ffde97';c.beginPath();
    if(glyph==='!'){c.moveTo(0,-r-2);c.lineTo(r,0);c.lineTo(0,r+2);c.lineTo(-r,0);c.closePath()}
    else c.arc(0,0,r,0,Math.PI*2);
    c.fill();c.stroke();
    c.fillStyle='#ffeaad';c.fillText(glyph,0,.7);c.restore()
  }
  if(world){
    Dolina.atlas.mini?.(c,cx,cy,7,g);
    pin(g,'!','#58278e',9);
    for(const a of [npcs,lore.places])for(const o of a){
      if(o.id===g.id||Math.abs(o.x-state.x)>340||Math.abs(o.y-state.y)>340)continue;
      if(lore.starter(o.id))pin(o,'▼','#6834a4',7)
    }
    pin(lore.known('ajda'),'✧','#24425c',8);
    pin(lore.known('kresnikInn'),'♨','#612b19',8);
    for(const n of npcs)if(['bor','rok','usnjar'].includes(n.id))pin(n,'⚒','#2d2b2a');
    for(const o of lore.ledges)pin(o,'△','#244341');
    for(const o of lore.places)if(o.reward&&!state.discoveries[o.id])pin(o,'✦','#784716',8);
    for(const o of lore.places)if(o.shape==='ferry')pin(o,'⚓','#15555a',7);
    pin(lore.known('colnarka'),'⚑','#224549',7);
    for(const o of portals)if(!o.home&&(!o.secret||state.chests[o.id])&&lore.mazes[o.id])pin(o,'∩','#332434');
    if(distance*7>71){
      c.save();c.translate(cx,cy);c.rotate(Math.atan2(dz,dx));
      c.fillStyle='#ffd36d';c.strokeStyle='#4b2615';c.lineWidth=1.7;
      c.beginPath();c.moveTo(81,0);c.lineTo(66,8);c.lineTo(69,0);c.lineTo(66,-8);c.closePath();c.fill();c.stroke();c.restore()
    }
  }
  c.translate(cx,cy);c.beginPath();c.arc(0,0,86,0,2*Math.PI);
  c.lineWidth=12;c.strokeStyle='#112523f7';c.stroke();
  for(const [r,w,col] of [[78,.8,'#392415'],[79,1.3,'#e1ba76'],[89,.7,'#99773c'],[91,1.5,'#efd29a']]){
    c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.strokeStyle=col;c.lineWidth=w;c.stroke()
  }
  for(let i=0;i<4;i++){
    c.rotate(Math.PI/2);c.fillStyle='#cca468';c.beginPath();c.moveTo(54,54);c.lineTo(55,63);c.lineTo(63,63);c.lineTo(63,55);c.closePath();c.fill();
    c.fillStyle='#204139';c.fillRect(57,57,4,4)
  }
  for(let i=0;i<32;i++){
    if(i%8){
      c.fillStyle='#d3b672';c.fillRect(-.46,82,1,i%4?2:5)
    }
    c.rotate(Math.PI/16)
  }
  c.font='bold 13px Georgia';
  for(const [s,x,y] of [['S',0,-84],['J',0,85],['Z',-85,0],['V',85,0]]){
    c.fillStyle='#211c16';c.beginPath();c.arc(x,y,8,0,7);c.fill();
    c.fillStyle=s==='S'?'#ffbf6a':'#ffe6b4';c.fillText(Dolina.i18n.en?({S:'N',J:'S',Z:'W',V:'E'})[s]:s,x,y+.84)
  }
  c.restore()
};
$('minimapOpen').onclick=toggleMap;
function clearControls(){
  for(const k in keys)keys[k]=false;
  travel?.release();if(player){player.turn=0;player.queued=false}
}
addEventListener('pointerup',e=>{if(e.button===0&&e.pointerType!=='touch')keys.primary=false});
addEventListener('pointercancel',e=>{if(e.pointerType!=='touch')keys.primary=false});
addEventListener('blur',clearControls);
addEventListener('pagehide',()=>{if(view&&state&&!menuOpen)save()});
$('stage').addEventListener('contextmenu',e=>e.preventDefault());
let view, nextMini=0, nextMap=0, fresh=true;
let adventure=null,renderPaused=false;
function suspendRender(paused){
  renderPaused=paused;clearControls();last=performance.now();
  const panel=$('graphicsPause');
  if(panel)panel.hidden=!paused;
  if(paused){if(!menuOpen||saveClock>0)save()}
  else{player.invuln=Math.max(player.invuln,1.5);notify(Dolina.i18n.en?'Graphics restored':'Izris obnovljen')}
}
const game = {suspendRender,get adventure(){return adventure},T,WW,WH,W,H,npcs,resources,enemies,loot,particles,floaters,portals,exploreSites,items,
  standard,perunShrine,riverAltar,bridges,bridgeRoad,camp,cityPlots,MAZE,mazeCells,mazeCenter,waterTile,biomeAt,pathTile,
  riverCenter,riverBank,questTarget:()=>questTarget(),keys,get navigation(){return view},get lore(){return lore}, get state(){return state}, get player(){return player},
  get target(){return target},get travelChoices(){return travel?.count||0}, get weather(){return weather}, get shake(){return shake},
  get menu(){return menuOpen&&!shopOpen}, get map(){return mapOpen}, get dialogue(){return dialogue},
  get hour(){return ((state.playtime+saveClock)/10+6)%24}
};
// Run when both the building index and harvest data are live.
function reseatActors(){
  if(!view||state.scene!=='world')return;
  const props=lore?.places.filter(o=>o.storyProp&&!o.fixedProp)||[];
  for(const a of [...npcs,...enemies,...props]){
    if(a.dead||!solidAt(a.x,a.y))continue;
    search:for(let radius=10;radius<=224;radius+=10){
      for(let j=0;j<20;j++){
        const angle=j*Math.PI/10,x=a.x+radius*Math.sin(angle),y=a.y+radius*Math.cos(angle);
        if(solidAt(x,y,13)||view.cliff(x/T,y/T,x/T+.3,y/T)||npcs.some(b=>a!==b&&Math.hypot(b.x-x,b.y-y)<28))continue;
        a.x=x;a.y=y;
        if(a.homeX!=null){a.homeX=x;a.homeY=y}break search
      }
    }
  }
}
function wakeAtCamp(){
  if(state.hp>0)return;
  clearControls();delete state.ride;
  Object.assign(player,{air:0,jumpHeight:0,attack:0,follow:0,drop:null,safeGround:null,action:null,lock:null,foe:null,parry:0,parryCD:0,danger:0,cast:0,bolts:[],invuln:3,sitting:false});
  Object.assign(state,{hp:state.maxHp,scene:'world',x:camp.x,y:camp.y+2*T,dir:-Math.PI/2});
  if(view){
    for(let i=0;i<32;i++){
      const a=i*Math.PI/8,r=(i<16?2:3)*T,x=camp.x+r*Math.sin(a),y=camp.y+r*Math.cos(a);
      if(solidAt(x,y,16)||[...npcs,...enemies].some(o=>!o.dead&&Math.hypot(o.x-x,o.y-y)<36))continue;
      if(![[20,0],[-20,0],[0,20],[0,-20]].every(([u,v])=>!solidAt(x+u,y+v,11)))continue;
      state.x=x;state.y=y;state.dir=Math.atan2(camp.y-y,camp.x-x);break
    }
    restoreWalkablePosition();view.centre();travel.suspend()
  }
  ui.death.classList.add('hidden');nearest();updateUI();save()
}
function restoreWalkablePosition(){
  clearFootprints();reseatActors();
  const safe=(x,y)=>!solidAt(x,y,12,false,true)&&npcs.every(o=>(o.x-x)**2+(o.y-y)**2>=25**2);
  if(state.ride||!view||state.scene!=='world'||safe(state.x,state.y))return;
  for(let r=10;r<=1600;r+=10)for(let i=0;i<24;i++){
    const a=2*Math.PI*i/24,x=state.x+r*Math.sin(a),y=state.y+r*Math.cos(a);
    if(safe(x,y)){state.x=x;state.y=y;return}
  }
}
function resetTravel(){
  // The legacy page and a renderer fallback can both open a mid-flight save.
  // Ground the session safely without autosaving over the original flying slot.
  if(!lore&&(state.ride||state.scene==='hearthHome'||state.scene==='trentaLoft'||state.scene==='trenta80a'||state.scene?.startsWith('klet-'))){
    delete state.ride;
    delete state.activeSlot;
    Object.assign(state,camp,{scene:'world'})
  }
  travel?.reset()
}
function resetScene(){
  loot.length=particles.length=floaters.length=0; target=dialogue=null;
  if(Array.isArray(state.relics))for(const r of state.relics)if(r&&items[r.item]&&!r.taken)loot.push(r);
  $('taleChoices')?.remove();ui.dialogue.classList.add('hidden'); ui.questReward.classList.add('hidden');
  ui.death.classList.toggle('hidden',state.hp>0);
  ui.prompt.dataset.label=''; ui.prompt.classList.remove('show'); ui.prompt.textContent='';
  time=saveClock=0;adventure?.reset();lore?.restore();
  if(adventure&&Array.isArray(state.encounter)&&state.hp>0){
    for(const [id,hp,x,y] of state.encounter){
      const e=enemies.find(o=>o.id===id&&!o.dead);
      if(e&&hp>0&&hp<e.max&&Number.isFinite(x+y)&&Math.hypot(x-state.x,y-state.y)<330){
        Object.assign(e,{hp,x,y,attack:1.6});player.invuln=1.6
      }
    }
  }
  resetTravel();weatherUntil=28;eventClock=35;weather='sunny';
  if(state.quest===14&&state.inventory.ore>=5&&state.inventory.scrap>=3)state.quest=15;
  for(const n of npcs){n.x=n.homeX;n.y=n.homeY}
  if(view){view.reset();restoreWalkablePosition()}
  fresh=true;
}
let restoreClassic;
function fallback(error){
  restoreClassic?.();
  renderPaused=false;
  if($('graphicsPause'))$('graphicsPause').hidden=true;
  if(error) console.warn('3D ni na voljo. Uporabljam 2D.',error);
  view?.dispose();view=null;
  document.body.classList.remove('three','at-menu','bag-open');
  $('valley')?.remove();$('labels')?.remove();
  ART.props.src='assets/world-v3/folklore-props-atlas.png';ART.arin.src='assets/world-v3/arin-atlas.png';
}
function loop(now){
  const dt=Math.max(0,Math.min(.125,(now-last)/1000));last=now;
  if(document.hidden||holdingTale||renderPaused){requestAnimationFrame(loop);return}
  if(view&&Dolina.crossing.active)Dolina.crossing.step(dt);
  const playing=!occupiedUI()&&!menuOpen&&!mapOpen&&ui.questReward.classList.contains('hidden')&&!view?.bagOpen();
  A.mood?.(dialogue?'story':player.sitting?'fire':player.lock||player.attack||player.danger>0?'fight':state.ride?'sky':playing?'travel':'rest',dt);
  if(view)A.battle(playing&&!dialogue&&!state.ride&&state.hp>0&&state.scene==='world'&&
    enemies.some(e=>!e.dead&&e.type==='boss'&&Math.hypot(e.x-state.x,e.y-state.y)<(e.elite?286:246)));
  if(playing){
    const steps=Math.max(1,Math.ceil(dt/.022));
    for(let i=0;i<steps;i++)update(dt/steps,i===steps-1);
  }
  if(view){
    try{view.draw(now,dt)}catch(err){fallback(err)}
  }
  if(!view&&(playing||fresh))drawWorld();
  if(fresh||(!menuOpen&&!mapOpen&&!view?.bagOpen()&&now>=nextMini)){drawMinimap();nextMini=now+120}
  if(mapOpen&&!view&&now>=nextMap){drawMap();nextMap=now+180}
  fresh=false;requestAnimationFrame(loop)
}
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){clearControls();if(!menuOpen||saveClock>0)save()}});

function escapeMenu(){
  if(shopOpen)$('closeShop').click();
  else if(mapOpen)toggleMap();
  else if(view?.bagOpen())view.toggleBag();
  else if(menuOpen&&(!$('saveSlots').classList.contains('hidden')||!$('menuPanel').classList.contains('hidden'))){
    $('saveSlots').classList.add('hidden');$('menuPanel').classList.add('hidden')
  }else toggleMenu()
}
addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing)return;
  if(e.code==='Space'&&$('holdTale')&&!$('loadingScreen').classList.contains('hidden')){
    e.preventDefault();if(!e.repeat)$('holdTale').click();return
  }
  if(holdingTale){e.preventDefault();return}
  const k=window.Dolina?.journey?.input(e)??e.key.toLowerCase();
  if(!ui.questReward.classList.contains('hidden')&&(k==='e'||k==='escape')){
    e.preventDefault();if(!e.repeat)$('rewardBtn').click();return
  }
  if(view&&Dolina.crossing.active){
    e.preventDefault();if(!e.repeat&&['e','escape',' '].includes(k))Dolina.crossing.end();return
  }
  if(adventure?.open)return;
  if($('tavern')?.open)return;
  if(player.sitting&&!menuOpen){
    if(['e','escape','w','a','s','d',' '].includes(k)){e.preventDefault();if(!e.repeat)adventure.stand()}
    return
  }
  if(lore?.look){if(k==='escape'||k==='e'||k==='w'||k==='s'){e.preventDefault();if(!e.repeat)lore.closeLook()}return}
  if(dialogue?.riddle&&!menuOpen){
    if(['1','2','3','e','escape'].includes(k)){
      e.preventDefault();
      if(!e.repeat&&k!=='e'&&!(k==='3'&&dialogue.options!==3))dialogue.riddle(k==='escape'?-1:Number(k)-1)
    }
    return
  }
  if(k==='escape'){e.preventDefault();if(!e.repeat)escapeMenu();return}
  if(menuOpen||shopOpen||state.hp<=0||!ui.questReward.classList.contains('hidden'))return;
  if(view&&k==='tab'&&inControl()&&!state.ride&&!player.action&&travel.count>1){
    e.preventDefault();if(!e.repeat){travel.cycle();nearest()}return
  }
  if(!['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','e','f',' ','1','2','3','4','5','6','t','m','i','c','q','r','h','j','shift'].includes(k))return;
  e.preventDefault();
  if(e.repeat)return;
  A.init();
  if(view&&k==='j'){
    if(dialogue||mapOpen)return;
    if(view.bagOpen()&&$('quest').classList.contains('active'))view.toggleBag();
    else{if(!view.bagOpen())view.toggleBag();document.querySelector('[data-tab="quest"]').click();$('quest').scrollTop=0;$('questIndex').closest('.hud').scrollTop=0}
    return
  }
  if(dialogue&&k!=='e')return;
  if(view&&k==='i'){
    const other=!$('bag').classList.contains('active');
    if(!view.bagOpen()||!other)view.toggleBag();
    if(other)document.querySelector('[data-tab="bag"]').click();return
  }
  if(view?.bagOpen())return;
  if(k==='m'){toggleMap();return}
  if(mapOpen)return;
  if(k==='e'){
    if(state.ride)return;
    if(view&&!dialogue){if(player.attack||player.action)return;nearest();travel.hold(target)}
    interact();if(dialogue||menuOpen)clearControls();return
  }
  if(dialogue)return;
  if(view&&k==='shift'){parry();return}
  if(view&&k==='t'&&inControl()&&!state.ride&&state.scene==='world'){
    if(player.lock){player.lock=null;notify('Prost boj');return}
    let best=Infinity,foe=null;
    const range=items[state.weapon]?.ranged==='arrow'?items[state.weapon].range||320:135;
    for(const o of enemies){
      const x=o.x-state.x,y=o.y-state.y,d=Math.hypot(x,y);
      if(o.dead||o.passive||d>range||!bowLane(o))continue;
      const rank=d+52*(1-Math.cos(Math.atan2(y,x)-state.dir+view.orbit()));
      if(rank<best){best=rank;foe=o}
    }
    if(foe){stopWork();adventure.disarm();player.lock=foe;A.play('lock')}
    else notify(Dolina.i18n.en?'No target in sight':'Ni vidne tarče');
    return
  }
  if(view&&k==='r'){
    if(player.lock){player.lock=null;notify('Prost boj');return}
    view.centre();return
  }
  if(view&&k==='q'){if(inControl())travel.summon();return}
  if(view&&k==='1'){adventure.drawSword();return}
  if(view&&(k==='5'||k==='6')){adventure.tool(k==='5'?'rock':'tree');return}
  if(view&&k==='4'){dew();return}
  if(view&&k==='3'){flash();return}
  if(k===(view?'2':'1')||k==='h'){if(view)quickFood();else useMushroom();return}
  if(state.ride){keys[k]=true;if(k==='c')travel.startDive();return}
  if(k==='c'){toggleCrouch();return}
  if(k===' '&&view){jump();return}
  if((!dolinaControls&&k===' ')||(dolinaControls&&k==='f'))attack();
  keys[k]=true
});
addEventListener('keyup',e=>{
  const k=window.Dolina?.journey?.input(e)??e.key.toLowerCase();keys[k]=false;
  if(k==='c'&&state.ride)travel?.releaseDive();
  if(k==='e')travel?.release()
});
$('stage').addEventListener('pointerdown',e=>{
  if(!dolinaControls||e.pointerType!=='mouse'||!inControl()||state.ride)return;
  if(e.target!==($('valley')||C))return;
  if(e.button===0){e.preventDefault();keys.primary=true;attack()}
});
function toggleMenu(force){clearControls();menuOpen=force===undefined?!menuOpen:force;$('mainMenu').classList.toggle('hidden',!menuOpen);if(menuOpen){if(view)lore.arc.opening();if(view)$('pauseBag').hidden=!!dialogue||state.hp<=0||!ui.questReward.classList.contains('hidden');renderSlots();save()}else{$('menuPanel').classList.add('hidden');$('saveSlots').classList.add('hidden')}A.play('ui')}
function startNew(){if((sessionStorage.getItem('mah-save-current')||view&&localStorage.getItem('mah-dolina-auto'))&&!confirm((window.Dolina?.i18n?.t||String)('Začnem novo zgodbo in zamenjam samodejni zapis? Igro lahko prej shraniš v eno od svojih lokalnih rež.')))return;const difficulty=state.settings.difficulty;sessionStorage.removeItem('mah-save-current');hydrate(null);if(adventure)state.settings.difficulty=difficulty;resources.length=enemies.length=fireflies.length=clouds.length=0;buildWorld();updateUI();toggleMenu(false);save();if(view){lore.arc.opening();lore.arc.showStart()}else transitionTip()}
function showMenuPanel(kind){const p=$('menuPanel');$('saveSlots').classList.add('hidden');p.classList.remove('hidden');if(kind==='settings'){p.innerHTML=`<h3>Nastavitve in kontrole</h3><label>Polni vremenski učinki <input id="weatherSetting" type="checkbox" ${state.settings.weatherFx?'checked':''}></label><label>Tresenje zaslona <input id="shakeSetting" type="checkbox" ${state.settings.screenShake?'checked':''}></label><p>${view?'<kbd>W / S</kbd> hoja · <kbd>A / D</kbd> obrat in korak · <kbd>← ↑ ↓ →</kbd> pogled<br><kbd>R</kbd> poravnaj pogled in sprosti tarčo<br><kbd>E</kbd> dejanje · 5 kramp, 6 sekira, nato drži E<br><kbd>Tab</kbd> zamenjaj bližnji cilj<br><kbd>F</kbd> ali levi klik za napad · <kbd>1</kbd> meč · <kbd>2</kbd> hrana · <kbd>3</kbd> Kresnica<br><kbd>Space</kbd> skok · <kbd>C</kbd> počep · <kbd>J</kbd> naloge<br><kbd>Q</kbd> Lintvern ali pristanek · v letu <kbd>Space / C</kbd> višina<br><kbd>I</kbd> nahrbtnik':'<kbd>WASD</kbd> premik · <kbd>E</kbd> dejanje · <kbd>Space</kbd> napad'} · <kbd>M</kbd> zemljevid · <kbd>Esc</kbd> meni</p><button id="panelClose">Zapri</button>`;$('weatherSetting').onchange=e=>{state.settings.weatherFx=e.target.checked;save()};$('shakeSetting').onchange=e=>{state.settings.screenShake=e.target.checked;save()}}else p.innerHTML='<h3>Zasluge</h3><p>Zasnova, svet in izvedba: Mah in žerjavica.<br>Izvirni svet temelji na slovenskem pripovednem izročilu. Izvirna geometrija in teksture CC0 iz zbirke Poly Haven. Podrobnosti so v docs/3D.md. Glasbene datoteke in licence so navedene v assets/audio/CREDITS.md.</p><p>Navdih: počasno raziskovanje starih računalniških RPG-jev, slovenska krajina in ljudske pripovedke. Nobena mapa, melodija ali lik ni kopija druge igre.</p><button id="panelClose">Zapri</button>';if(kind==='settings'){view?.settings(p);if(view){Dolina.journey?.controls(p,clearControls);adventure.difficulty(p)}}$('panelClose').onclick=()=>p.classList.add('hidden');A.play('ui')}
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button,.tab-panel').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(b.dataset.tab).classList.add('active');A.play('ui')});document.querySelectorAll('[data-key]').forEach(b=>{const k=b.dataset.key;b.onpointerdown=e=>{e.preventDefault();if(!inControl())return;A.init();if(e.isTrusted)b.setPointerCapture(e.pointerId);keys[k]=true};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>keys[k]=false});document.querySelector('[data-tap="interact"]').onclick=()=>{nearest();interact()};document.querySelector('[data-tap="attack"]').onclick=attack;$('mapBtn').onclick=$('closeMap').onclick=toggleMap;$('soundBtn').onclick=()=>{$('soundBtn').textContent=A.toggle()?'♫':'♩'};$('menuBtn').onclick=()=>toggleMenu();$('continueBtn').onclick=()=>{toggleMenu(false);if(view)lore.arc.showStart()};$('loadBtn').onclick=()=>{$('menuPanel').classList.add('hidden');$('saveSlots').classList.toggle('hidden');renderSlots()};$('menuNewBtn').onclick=startNew;$('rewardBtn').onclick=()=>{clearControls();ui.questReward.classList.add('hidden');save()};$('wakeBtn').onclick=wakeAtCamp;addEventListener('pagehide',()=>{if(!menuOpen||saveClock>0)save()});
if(dolinaControls){
  const touchAction=(action,key,fn)=>{
    const b=document.querySelector('[data-tap="'+action+'"]');
    b.onpointerdown=e=>{
      if(!inControl())return;
      if(e.isTrusted)b.setPointerCapture(e.pointerId);
      e.preventDefault();
      if(state.ride){keys[key]=true;if(key==='c')travel.startDive()}else fn()
    };
    b.onpointercancel=b.onlostpointercapture=b.onpointerup=()=>{if(keys[key]&&key==='c')travel.releaseDive();keys[key]=false}
  };
  touchAction('parry','shift',parry);
  touchAction('jump',' ',jump);touchAction('crouch','c',toggleCrouch);
  document.querySelector('[data-tap="dragon"]').onclick=()=>{if(inControl()&&view)travel.summon()};
  ui.dialogue.onclick=()=>{if(dialogue&&!menuOpen)nextLine()};
  $('quickFood').onclick=quickFood;$('quickDew').onclick=dew;
  $('quickSpell').onclick=flash;document.querySelector('[data-tap="spell"]').onclick=flash;
  document.querySelector('[data-tap="heal"]').onclick=quickFood;
  $('pauseBag').onclick=()=>{toggleMenu(false);view?.toggleBag()};

}
$('settingsBtn').onclick=()=>showMenuPanel('settings');$('creditsBtn').onclick=()=>showMenuPanel('credits');
const travel=window.Dolina?.travel(game,{ground:(x,z)=>view?.ground(x,z)||0,threat,blocked:solidAt,notify,save,clear:clearControls,resources:localResources,syncStance,wall:(x,y,r)=>view?.wall(x,y,r)});
if(window.Dolina){
  adventure=Dolina.ognjisce(game,{take:pickupLoot,control:inControl,nearest:()=>nearest(),clock:()=>state.playtime+saveClock,stop:stopWork,threat,
    save,refresh:()=>updateUI(),notify,clear:clearControls,blocked:solidAt,enemy,enter:enterScene,emit,ceremony:showCeremony,kill:e=>kill(e),float:floatText,
    cliff:(x,z,u,v)=>view?.cliff(x,z,u,v)});
  adventure.recipes(recipes)
}
const mainTarget=questTarget;
let lore=window.Dolina?.lore(game,{showCeremony,choose,advance:setQuest,emit,ceremony:showCeremony,refresh:()=>updateUI(),fight:activateStandard,river:activateRiver,maze:buildMaze,blocked:solidAt,main:mainTarget,speak,ask(q,answer){
    clearControls();speak(q.name,[q.quiz[0]]);
    const box=document.createElement('div');box.id='taleChoices';
    const choose=i=>{
      box.remove();ui.dialogue.classList.add('hidden');dialogue=null;
      if(i>=0)answer(i)
    };
    dialogue.riddle=choose;
    for(const i of [0,1,-1]){
      const btn=document.createElement('button');
      btn.textContent=i<0?(Dolina.i18n.en?'Esc · Later':'Esc · Pozneje'):Dolina.journey.name(String(i+1))+' · '+q.quiz[1+i];
      btn.onclick=ev=>{ev.stopPropagation();choose(i)};box.append(btn)
    }
    ui.text.after(box)
  },save,notify,gain,updateUI:()=>updateUI(),weather:setWeather,clearControls,chest:()=>openChest(),closeBag:()=>{if(view?.bagOpen())view.toggleBag()}});
if(lore){
  Object.assign(items.banner,{icon:'🍞',name:Dolina.i18n.en?'Črnomir’s loaf':'Črnomirov hlebec',
    desc:Dolina.i18n.en?'Bait for Boglug. Take it to the banner post between the camps.':'Vaba za Bogluga. Odnesi jo k Zbornemu kolu med taboroma.'});
  items.bell.name=Dolina.i18n.en?'Mina’s silver bell':'Minin srebrni zvonček';
  const showQuest=()=>{
    if(!view||!inControl()||mapOpen||dialogue||menuOpen)return;
    view.toggleBag();document.querySelector('[data-tab="quest"]').click();
    $('quest').scrollTop=0;$('quest').closest('.hud').scrollTop=0
  };
  $('objectivePin').onclick=showQuest;
  $('objectivePin').onkeydown=ev=>{if(['Enter',' '].includes(ev.key)){ev.stopPropagation();ev.preventDefault();showQuest()}};
  questTarget=()=>lore.focus(mainTarget());
  const prevUI=updateUI,prevNearest=nearest,prevUse=interact;
  updateUI=()=>{
    prevUI();adventure.kits();lore.journal();$('quickDew').hidden=!state.blessing;
    if(!player.dew)$('dewCount').textContent='';
    const bag=state.inventory,count=(bag.bread||0)+(bag.mushroom||0)+(bag.herbStew||0);
    $('foodCount').textContent=count;$('quickFood').classList.toggle('empty',!count)
  };
  nearest=()=>{
    if(state.scene==='world')target=travel.focus();
    else{
      travel.suspend();if(!lore.room())prevNearest();else target=null;
      target=adventure.roomTarget(lore.closest(target));adventure.list([],null)
    }
    if(player.sitting)target=null;
    if(target?.kind==='npc'&&!lore.current(target.o.id)&&!['bor','rok','usnjar','mira','grub','nib','lada','radovan','miller'].includes(target.o.id))target.label='Pogovor';
    if(target?.o?.merchant)target.label=target.o.name;
    if(target&&['npc','place'].includes(target.kind)){
      const q=questTarget(),side=lore.current(target.o.id);
      if(q.id&&q.id===target.o.id){
        const en=Dolina.i18n.en;
        target.label=q.id==='minaRibbon'&&state.quest===0?(en?'Take ribbon':'Poberi trak'):
          q.id==='mira'&&state.quest===0?(en?'Show ribbon':'Pokaži trak'):
          q.id==='axle'?(en?'Inspect cart':'Preglej voz'):'◆ '+q.label
      }
      else if(side&&state.track!==side.id)target.label=(Dolina.i18n.en?'Optional · ':'Stranska · ')+side.name
    }
    if(target?.kind==='standard'&&state.quest===5&&state.truce==='loaf')
      target.label=Dolina.i18n.en?'Face Boglug':'Sooči se z Boglugom';
    if(target?.kind==='resource'&&['rock','tree'].includes(target.o.type))target.label+=' · '+(target.o.max-target.o.hp)+'/'+target.o.max;
    const label=target?.label||'';
    ui.prompt.classList.toggle('show',!!target&&!dialogue&&!occupiedUI());
    if(ui.prompt.dataset.label!==label+travel.count){ui.prompt.dataset.label=label+travel.count;ui.prompt.textContent=label?Dolina.journey.name('e')+'   ·   '+label+(travel.count>1?'    ['+Dolina.journey.name('tab')+']':''):''}
  };
  interact=()=>{
    if(state.ride||player.sitting||adventure.open)return;
    if(!dialogue&&inControl()&&(target?.kind==='fight'||target?.kind==='resource')){
      const foe=threat();
      if(foe){
        stopWork();view.face(Math.atan2(foe.y-state.y,foe.x-state.x));attack();return
      }
      if(target.kind==='fight')return
    }
    if(lore.look){lore.closeLook();return}
    if(!dialogue&&inControl()){
      if(target?.kind==='loot'){adventure.pickup(target.o);return}
      if(lore.arc.use(target)||adventure.use(target)||lore.use(target))return
    }
    if(!occupiedUI())prevUse()
  };
  const oldMap=drawMap,atlas=Dolina.atlas(game,MC);
  drawMap=()=>view?atlas():oldMap();
  function sealAt(ev){
    if(view&&mapOpen&&!lore.room())return atlas.pick(ev)
  }
  MC.onpointermove=ev=>{MC.style.cursor=sealAt(ev)?'pointer':'default'};
  MC.onclick=ev=>{
    const tale=sealAt(ev);if(!tale)return;
    state.track=tale.track;toggleMap();updateUI();save();notify(questTarget().label)
  };
  restoreClassic=()=>{
    if(!lore)return;
    const isHome=lore.known(state.scene)?.home;
    const newRoom=lore.room()&&state.scene!=='shadowMaze';
    portals.splice(portals.findIndex(p=>p.home));
    updateUI=prevUI;nearest=prevNearest;interact=prevUse;questTarget=mainTarget;drawMap=oldMap;
    lore.closeLook();lore=null;adventure=null;
    resetTravel();
    if(isHome||newRoom){state.scene='world';state.x=state.returnX||camp.x;state.y=state.returnY||camp.y}
    $('questIndex').replaceChildren()
  };
}
load();buildWorld();markExplored();
if(window.Dolina){
  try{view=window.Dolina.start(game);restoreWalkablePosition()}catch(error){fallback(error)}
}
updateUI();renderSlots();ui.track.textContent=A.trackName();if(view)lore.arc.opening();presentTale(true);setTimeout(()=>{const t=$('titleCard');if(t)t.remove()},6200);requestAnimationFrame(loop);
})();
