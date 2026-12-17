// The east road opens onto Bled, the walled town of Zvezdograd and the high passes.
Dolina.east=(()=>{
  const {min,max,sin,cos,hypot,abs}=Math;
  const smooth=(a,b,x)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
  const island=(x,z)=>hypot((x-286)/11,(z-152)/8);
  // Survey the coves clockwise from the eastern shore. Keep the two landings fixed.
  const coast=[31,34,32,27,26,30,29,30,34,34.2,28,30,26,28,32,28,29,34,35,32,29,24,28,33,31,26,27,32,35,34,30,27,32,34,27,28];
  function radius(a){
    const t=(a/(2*Math.PI)+1)*coast.length,i=Math.floor(t),f=t-i;
    const at=k=>coast[(i+k)%coast.length],A=at(-1),B=at(0),C=at(1),D=at(2);
    return B+.5*f*(C-A+f*(2*A-5*B+4*C-D+f*(3*(B-C)+D-A)))+.42*sin(23*a)+.24*sin(41*a)
  }
  const outline=Array.from({length:360},(_,i)=>{
    const a=i*Math.PI/180,r=radius(a);return [303+r*cos(a)/.68,150+r*sin(a)]
  });
  function shore(x,z){
    const u=(x-303)*.68,v=z-150,d=hypot(u,v);
    if(d>60)return d-34;
    const edge=d-radius(Math.atan2(v,u));
    return d<30?max(edge,(1-island(x,z))*8):edge
  }
  const city=(x,z)=>max(abs(x-408)-50,abs(z-214)-38);
  // The Savica pool uses the same water surface as the lake and river.
  const pool=(x,z)=>abs(x-238)>10||abs(z-104)>9?20:
      hypot((x-238)*.74,z-103.8)-2.04-.18*sin(2.4*x+z)-.14*cos(3*z);
  const snow=(x,z)=>x<211||z>104?0:smooth(211,246,x)*smooth(103,77,z+sin(x*.23)*2+cos(x*.08)*3)*smooth(3,10,z);
  const ridges=[[248,52,21,28,14],[269,61,24,17,17],[300,61,28,24,26],[330,54,23,23,22],
    [365,59,25,25,16],[391,65,21,19,21],[426,51,28,23,23],[458,62,18,16,14]];
  function height(x,z,h){
    if(abs(x-238)<19&&z<111&&z>76){
      const ridge=smooth(18,3,abs(x-238))*smooth(77,96,z)*smooth(103,99.4,z);
      const ravine=smooth(3.55,.61,abs(x-238))*smooth(97,100,z);
      const lip=8.9+1.5*sin(x*.53)+.81*cos(z*.74)+abs(x-238)*.21;
      const back=h+(lip+(7.65-lip)*ravine-h)*ridge;
      h=back+(h-back)*smooth(101,102.8,z)
    }
    if(x>=350&&z>170)return h+(.64-h)*smooth(7,0,city(x,z));
    if(x>230&&z>=94&&z<192){
      const q=island(x,z);
      if(q<1.17)return -.4+4.4*smooth(1.13,.53,q);
      const bluff=hypot((x-316)/16,(z-110)/10);
      if(bluff<2.1){
        const edge=min(smooth(2.03,.64,bluff),smooth(-.4,3.8,shore(x,z)));
        const bank=h+(15.1-h)*edge;
        return Dolina.paths.grade(x,z,bank)
      }
    }
    const a=snow(x,z);
    if(!a)return h;
    let crest=0;
    for(const [u,v,w,d,k] of ridges){
      const dx=abs(x-u)/w,dz=abs(z-v)/d;
      const r=dx**2.5+dz**2.5;if(r<1.9)crest=max(crest,k*smooth(1.9,.024,r))
    }
    const ripple=.67*sin(x*.32+z*.14)+.49*cos(z*.47-x*.21)+.17*sin(x*.78+z*.86);
    const base=3.6+crest+ripple*smooth(26,13,crest)+1.62*sin(x*.117)*cos(z*.16);
    const l=max(abs(x-281)-8,abs(z-82)-5);
    const plateau=base+(4.2-base)*smooth(6,0,l);
    const terrace=smooth(7,0,max(abs(x-331)-10.5,abs(z-24)-9));
    const village=plateau+(5.12-plateau)*terrace;
    const level=Dolina.paths.grade(x,z,h+(village-h)*a);
    if(abs(x-251)<6&&abs(z-32.7)<6)return level+(15.6-level)*smooth(5.8,2.1,max(abs(x-251),abs(z-32.7)));
    if(abs(x-410)<6&&abs(z-56.8)<6)return level+(26-level)*smooth(5.8,2.1,max(abs(x-410),abs(z-56.8)));
    return level
  }
  const paths=[
    [[178,49.6],[194,55],[220,62],[243,75],[265,87],[280,84],[292,94],[297,105],[289,113],[268,117],[254,128],[246,151],[258,174],[281,184],[301,186]],
    [[301,186],[325,185],[345,173],[360,158],[358,137],[344,118],[333,112],[327,99],[308,96],[297,105]],
    [[301,186],[304,204],[319,218],[341,212],[358,214],[408,214],[459,214],[469,201]],
    [[360,158],[384,147],[410,142],[443,153],[460,170],[459,200],[459,214]],
    [[408,142],[408,176],[408,214],[408,254],[409,264]],
    [[241,74],[239,95],[232,106],[219,124],[232,142],[246,151]],
    [[20,136],[26,163],[39,179],[48,182.5],[58,182.5],[78,181],[98,196],[125,194],[153,209],[194,196],[221,211],[252,204],[280,219],[304,204]],
    [[26,163],[12,196],[26,224],[48,234.5],[58,234.5],[72,232],[126,248],[165,234],[203,247],[258,239],[293,250],[316,218]],
    [[67,182],[70,174],[65,165]],[[69,233],[64,228],[59,221]],
    [[78,181],[83,151],[86,137]],[[126,248],[117,220],[125,194],[111,169],[106,142]],
    [[189,141],[205,164],[194,196],[203,247]],[[221,211],[240,185],[258,174]],
    [[443,153],[440,118],[416,98],[393,91],[371,88],[345,94],[327,99]],
    [[371,88],[356,71],[348,56],[355,41],[369,28],[394,19],[427,25],[451,12]],
    [[369,28],[344,27],[338,28],[331,28],[324,31],[305,33],[278,22],[250,30.42],[226,47],[219,53]],
    [[157,26],[175,17],[205,12],[226,21],[250,30.42]],
    [[28,101],[34,107],[41,121],[35,140]],[[128,113],[157,141],[143,168],[153,209]],
    [[297,105,2.7],[299,99,4.35],[308,95,7],[321,96,10],[322,99,12],[317,101,14.4],[316,104,15.1],[316,108,15.1],[316,112,15.1]],
    [[286,158.8],[286,155],[286,153.4]],
    [[281,84,4.2],[289,82,5],[299,83,8],[312,80,11],[320,74,16],[312,71,21],[302,70,25],[297,66,28.1],[300,61,29.6]]
  ];
  paths.push(
    [[300,61,29.6],[308,55,29.7],[319,51,25.9],[322,43,22],[316,38,16],[314,33,12],[319,30,8.5],[324,31,5.12],[331,28,5.12]],
    [[281,84,4.2],[270,84,6.6],[266,81,10],[267,74,16],[253,66,19.5],[255,49,18.3],[247,40,16.8],[246.9,32,16],[248.35,30.64,15.75],[250,30.42,15.6]],
    [[331,28],[335,32],[346,37],[355,41]],
    [[393,91,1],[384,82,6.8],[392,77,13.4],[401,72,21],[410,62,25.7],[401,54,21.7],[410,43,23.7],[427,25,8.9]],
    [[410,62],[424,55],[435,55],[449,65],[460,60]],
    [[189,141],[179,159],[181,171],[199,183],[194,196],[184,204],[184,214],[194,226],[203,247]],
    [[181,171],[168,176],[153,209]],[[184,214],[166,219],[165,234]],
    [[194,226],[211,228],[221,211]],[[326,28],[331,28],[338,28]],
    [[326,28],[321,27],[321,23],[326,21],[336,21],[341,24],[341,27],[338,28]]);
  const districts=['Lončarska četrt','Knežji breg','Trg tkalcev','Kovaška četrt'];
  const villages=[[277,82,'Podorlica'],[125,194,'Lipovec'],[203,247,'Brinov Dol'],[404,141,'Jesenik'],[232,141,'Višnje'],[26,224,'Dobrava']];
  const regions=[[408,215,'Zvezdograd'],[304,145,'Blejsko jezero'],[300,58,'Orlov vrh'],[353,12,'Ledena krajina'],[331,17,'Trenta'],[181,171,'Pri oglarjih'],[184,214,'Čebelji laz'],[415,52,'Volčje sedlo'],[389,69,'Srebrno gorovje'],...villages];
  const buildings=[],people=[],gates=[],stalls=[],pins=[];
  const home=(x,z,i,w,name,kind='house')=>buildings.push({x,z,i,w,name,kind});
  for(const z of [190,202,226,238])paths.push([[361,z],[389,z],[431,z],[455,z]]);
  for(const x of [372,390,426,444])paths.push([[x,179],[x,214],[x,250]]);
  for(const [j,z] of [186,198,210,222,234,246].entries()){
    for(const [i,x] of [365,379,385,397,403,413,419,432,438,451].entries()){
      if((j===2||j===3)&&x>390&&x<426)continue;
      if(j===0&&x>390&&x<426)continue;
      const k=(i*3+j*5)%4;
      home(x,z,k,1.08+((i*3+j*7)%7)*.078,['Pekarna','Hiša steklarja','Usnjarjev dom','Meščanska hiša','Izba tkalke','Lončarija'][(i+j*3)%6])
    }
  }
  for(const [x,z,name] of villages){
    paths.push([[x-8,z+2],[x,z+2],[x+8,z+2]]);
    for(const [i,[u,v]] of [[-6,0],[0,0],[6,0],[-5,7],[5,7]].entries())home(x+u,z+v,i%4,1,name+' · '+['Pastirska izba','Hiša pod gabrom','Čebelarska hiša','Domačija','Hiša pri lipi'][i]);
    const i=people.length;
    people.push([['Lovka Neža','Mizar Cene','Zeliščarka Jera','Pastir Gaber','Tkalka Urša','Ribič Tilen'][i],x-2,z+(i===0?3.41:2),[
      'Sledi serpentinam na vzhodu. Ko se steza obrne nazaj proti zahodu, boš že videl orlovo gnezdo.',
      'Med koreninami starih dreves včasih najdem pozabljene bisage.',
      'Na severu rastejo mesečnice. Njihovi cvetovi se odprejo šele v mraku.',
      'V Zvezdogradu poskusi remi. Pri zlatem jelenu se zbirajo najboljši igralci.',
      'Na drugi strani gozda leži Bled. Pletnarji čakajo ob južni obali.',
      'Kadar reka naraste, se zatečem v mlin pri vrbah. Poišči most vzhodno od tod.'
    ][i]])
  }
  for(const [id,x,z,name] of [['crown',399,211,'Pri zlatem jelenu'],['stag',93,189,'Krčma pod hrastom'],['bear',227,102,'Medvedji brlog'],['pine',375,143,'Pri rdečem boru'],['snow',289,90,'Gorska krčma'],['owl',156,203,'Pri čuku'],['star',33,80,'Krčma pod gradom']]){
    home(x,z,3,1.34,name,'inn');const h=buildings.at(-1);h.id=id;pins.push(h)
  }
  for(const x of [398,403,413,418])for(const z of [217,209])if(x!==398||z!==209)stalls.push([x,z]);
  for(const [x,z,rot] of [[358,214,1],[458,214,1],[408,176,0],[408,252,0]])gates.push([x,z,rot]);
  people.push(['Pek Urban',401,215,'Za južnimi vrati pot skozi breze vodi k reki.'],['Kronist',409,196,'Onkraj Orlovega vrha ni cestnih straž. Tam se pozimi še volkovi izgubijo.'],['Pletnarka',301,187,'Pletna vozi na otok. Na drugi strani jezera se pot do gradu vije po severnem pobočju.'],['Mlivar',66,183,'V lesu za mlinom so nekoč skrivali popotne torbe.'],['Romarka',317,111,'Pred odhodom na otok preberi pismo z grajskega dvorišča.']);
  // Append plots after the old east IDs so an existing save keeps its original door.
  for(const [j,z] of [186,198,210,222,234,246].entries()){
    for(const [i,x] of [374.9,393.05,422.95,447.1].entries()){
      home(x,z+.28,((j+i)%3===0?3:(j+i)%3),1.09,['Cehovska hiša','Zeliščarjeva izba','Hiša pri loku','Zidarska hiša'][(i+j)%4])
    }
  }
  for(const [x,z] of [[382,189],[435,189],[382,225],[435,225],[367,211.6],[449,211.6]])stalls.push([x,z]);
  const neighbours=[
    [362,215,'Vratar Janko','Kar naravnost. Za dvema križiščema zagledaš rdeče platno na tržnici.'],
    [371,212.9,'Pismonoša','Na severu je lončar naložil toliko gline, da so se mu polomile napere.'],
    [376,214.8,'Klicar','Svež kruh pri zahodnih vratih! Še vroč je!'],
    [384,213,'Branjevka','Zjutraj pridejo po jagode, zvečer samo še po cene sprašujejo.'],
    [391,215,'Goslač','Pri jelenu sem sinoči z eno samo pesmijo zaslužil več kot ves teden na ulici.'],
    [397,213.8,'Lučkar','Vse te luči moram obhoditi, preden zvon odbije večernice.'],
    [404,211.9,'Pisar','Kronista sem videl severno od tržnice. Najbrž še išče svoje pero.'],
    [410,215.4,'Perica','Vsa ta rdeča volna! Še potok je bil rožnat.'],
    [416,213,'Voznik','Če srečaš lokarko Vesno, ji povej, da je pošiljka prispela.'],
    [424,214.8,'Kamnar','Za ta tlak smo pripeljali kamen izpod Orlovega vrha.'],
    [431,213.5,'Vajenka','Pri Samu že tri zime vrtim meh. Jutri prvič primem kladivo.'],
    [441,214.8,'Potujoči pevec','Na vzhodu za obzidjem veter zveni kakor piščal.'],
    [454,213.4,'Vzhodna straža','Ob obzidju proti severu vodi pot v Jesenik.'],
    [372,190,'Lončar','Če po vrču potrkaš in zazveni, bo držal vodo.'],
    [389,190,'Barvarka','Za modro potrebujem celo košaro listov. Za zelene prste je dovolj eden.'],
    [379,201,'Studenčar','Voda iz severnega vodnjaka je najbolj mrzla sredi poletja.'],
    [397,202,'Apotekarka','Po mesečnice hodim šele po mraku. Tako jih lažje najdem.'],
    [407,180,'Severna straža','Za snegom leži dežela brez poti. Vrni se pred nočjo.'],
    [409,188,'Kočijaž','Do jezera pelji skozi zahodna vrata, potem zavij pri razcepu.'],
    [415,202,'Knežji sel','Za nocojšnjo pojedino so naročili kar šestdeset hlebcev.'],
    [426,190,'Čevljar','Dober podplat zdrži dve poti do Blejskega gradu. Slab niti ene.'],
    [444,201,'Zlatar','Pod svetilko je še medenina videti zlata. Oglej si jo podnevi.'],
    [450,190,'Čebelarka','Naš kostanjev med je temen kot jantar.'],
    [372,225,'Šivilja','Za tak plašč bi potrebovala tri dni in noč.'],
    [390,237,'Predica','Tkalci kupujejo lan pri južnem vodnjaku.'],
    [399,226,'Sodar','Po gorskih cestah vino še v sodu dobi morsko bolezen.'],
    [408,220,'Krojač','Zelene plašče šivam za lovce, rdeče pa za ljudi, ki hočejo biti opaženi.'],
    [407,231,'Poštarica','Od južnih vrat do trga štejem štiri pare svetilk.'],
    [409,246,'Južna straža','Po temi pazi, kje stopaš. Stražarji slišimo tudi volkove.'],
    [415,226,'Orožar','Kovač Samo ima delavnico na severni strani trga.'],
    [426,236,'Rudar','Če potrebuješ rudo, se oglasi v kovaški četrti.'],
    [440,226,'Oglarka','Tri noči sem pazila na kopo. Danes pa spat!'],
    [450,238,'Kolar','Sodi na voz gredo zlahka. Dol še lažje.']
  ];
  people.push(...neighbours.map(([x,z,n,t])=>[n,x,z,t]));
  function setup(G){
    for(const [i,z] of [162,218].entries()){
      const x=G.riverCenter(z)+4.54;
      home(x,z+1.55,0,1.12,i?'Mlin pri vrbah':'Mlin pod bukvijo','mill');
      const h=buildings.at(-1);h.id='mill'+i;pins.push(h);

    }
    // Append only. Existing east IDs refer to the same doors in every slot.
    for(const [i,[x,z,w,sl,en]] of [
      [324,26,1.08,'Pri pastirju','Shepherd’s house'],[330,26,1.18,'Trentarski dom','Trenta lodge'],
      [337,26,1.02,'Sirarna','Dairy'],[326,19,.98,'Hiša vodnice','Guide’s cottage'],
      [334,19,1.06,'Pod grebenom','Ridge cottage'],[339,32,.98,'Pri treh macesnih','Three larches'],
      [251,34,.97,'Zavetišče na prelazu','Pass shelter'],[410,58,.92,'Lovska koča','Hunting lodge'],
      [178,169,1.03,'Oglarska koča','Charcoal burner’s hut'],[188,212,1.06,'Pri čebelarju','Beekeeper’s house'],
      [209,229,1.04,'Jablana','Apple Tree Inn']
    ].entries()){
      home(x,z,i%3,w,Dolina.i18n.en?en:sl,i===1||i===10?'inn':'house');
      const h=buildings.at(-1);h.id='trailHouse'+i;h.alpine=i<8;
      if(h.kind==='inn')pins.push(h)
    }
    for(const [i,h] of buildings.entries()){
      h.id??='east'+i;
      G.portals.push({id:h.id,name:h.name,x:h.x*32,y:h.z*32,style:h.i,home:h.kind==='house',extension:true,inn:h.kind==='inn',mill:h.kind==='mill'})
    }
  }
  function name(x,z){
    if(city(x,z)<0)return 'Zvezdograd · '+districts[(x>408?1:0)+(z>214?2:0)];
    if(abs(x-331)<12&&abs(z-25)<10)return 'Trenta';
    if(abs(x-415)<11&&abs(z-52)<10)return 'Volčje sedlo';
    if(x>231&&z<37)return 'Ledena krajina';
    if(x>231&&z<75)return abs(x-300)<19?'Orlov vrh':'Srebrno gorovje';
    for(const [u,v,n] of villages)if(hypot(x-u,z-v)<11)return n;
    if(shore(x,z)<5)return island(x,z)<1.07?'Blejski otok':'Blejsko jezero'
  }
  function clear(x,z){
    return (abs(x-331)<11&&abs(z-25)<9)||pool(x,z)<1.9||city(x,z)<2||island(x,z)<1.1||hypot(x-316,z-110)<10||hypot(x-28,z-99)<10||
      villages.some(([a,b])=>abs(a-x)<9&&abs(b+2-z)<8)
  }
  function caches(G){
    const boxes=[];
    for(let i=0;i<78;i++){
      const tx=14+(i*83%448),tz=13+(i*137%244);
      for(let j=0;j<20;j++){
        const x=tx+cos(j*2.4)*j*.62,z=tz+sin(j*2.4)*j*.62;
        if(x<8||z<9||x>472||z>264||city(x,z)<4||clear(x,z)||G.waterTile(Math.floor(x),Math.floor(z))||
          G.portals.some(p=>hypot(x-p.x/32,z-p.y/32)<5)||Dolina.paths.distance(x,z)<1.9||
          x<221&&z<128||x>232&&z<80)continue;
        boxes.push({id:'bagCache'+i,name:'Skrite bisage',shape:'cache',x:x*32,y:z*32});break
      }
    }
    for(const [x,z] of [[25,68],[74,79],[227,112],[221,62],[244,79],[170,57],[139,112],[118,83],[40,100],[80,111],[218,92],[68,35],[35,127],[375,32],[432,37],[267,44],[359,90],[313,29]])
      boxes.push({id:'pouch'+x,name:'Skrite bisage',shape:'cache',x:x*32,y:z*32});
    return boxes
  }
  return {outline,caches,pool,shore,island,snow,city,paths,buildings,people,gates,stalls,regions,pins,setup,name,clear,height}
})();
