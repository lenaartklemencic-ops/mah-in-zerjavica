// The east road opens onto Bled, the walled town of Zvezdograd and the high passes.
Dolina.east=(()=>{
  const {min,max,sin,cos,hypot,abs}=Math;
  const smooth=(a,b,x)=>{const u=max(0,min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
  const island=(x,z)=>hypot((x-286)/11,(z-152)/8);
  // Survey the coves clockwise from the eastern shore. Keep the two landings fixed.
  const coast=[31,34,32,27,26,30,29,30,34,34.2,28,30,26,28,32,28,29,34,35,32,29,24,28,33,31,26,27,28,28,29,30,27,32,34,27,28];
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
  // Survey the same wall in the terrain, collision grid and parchment maps.
  // The southern and uphill wards bow out slightly between the four gates.
  const bulge=(u,v)=>1+u*v*(.071*(u*u-v*v)+.023*(u+v));
  function city(x,z){
    const u=(x-408)/50,v=(z-214)/43,r=Math.sqrt(u*u+v*v);
    if(r<.71||r>1.3)return (r-1)*43;
    return (r-bulge(u/r,v/r))*43
  }
  const walls=[],watchtowers=[];
  for(let q=0;q<4;q++){
    const turn=Math.PI/2,lo=q*turn+4/(q%2?50:43),hi=(q+1)*turn-4/(q%2?43:50);
    let last;
    for(let i=0;i<=16;i++){
      const a=lo+(hi-lo)*i/16,u=cos(a),v=sin(a),r=bulge(u,v);
      const here=[408+50*u*r,214+43*v*r];
      if(i)walls.push([...last,...here]);
      if(i===4||i===8||i===12)watchtowers.push([...here,i===8?1.52:1.16]);
      last=here
    }
  }
  // The Savica pool uses the same water surface as the lake and river.
  const pool=(x,z)=>abs(x-238)>10||abs(z-104)>9?20:
      hypot((x-238)*.74,z-103.8)-2.04-.18*sin(2.4*x+z)-.14*cos(3*z);
  const snow=(x,z)=>x<211||z>104?0:smooth(211,246,x)*smooth(103,77,z+sin(x*.23)*2+cos(x*.08)*3)*smooth(3,10,z);
  const ridges=[[248,52,21,28,14],[269,61,24,17,17],[300,61,28,24,26],[330,54,23,23,22],
    [365,59,25,25,16],[391,65,21,19,21],[426,51,28,23,23],[458,62,18,16,14]];
  // A single continuous limestone spur supports the keep and its curtain wall.
  // Leave the bank at the foot of the cliff walkable in both directions.
  function castleHill(x,z,h){
    const across=smooth(292.6,309,x)*smooth(347,324,x);
    const turn=smooth(306,321,x)*smooth(87,94,z)*smooth(102,96,z);
    const north=smooth(87,104,z+1.31*turn);
    const ribs=.45*sin(x*1.17)+.29*sin(x*2.83+.14*z)+.27*cos(x*.49);
    const ledge=115.6+.49*ribs-.019*max(0,abs(x-316)-7)**2;
    const south=smooth(120.3,ledge,z);
    const relief=.14*sin(2.4*z+.37*x)*south*(1-south);
    return h+(15.1-h)*across*north*(south+relief)
  }
  function height(x,z,h){
    if(abs(x-238)<19&&z<111&&z>76){
      const ridge=smooth(18,3,abs(x-238))*smooth(77,96,z)*smooth(103,99.4,z);
      const ravine=smooth(3.55,.61,abs(x-238))*smooth(97,100,z);
      const lip=8.9+1.5*sin(x*.53)+.81*cos(z*.74)+abs(x-238)*.21;
      const back=h+(lip+(7.65-lip)*ravine-h)*ridge;
      h=back+(h-back)*smooth(101,102.8,z)
    }
    if(x>=348&&z>163)return h+(.64-h)*smooth(7,0,city(x,z));
    if(x>230&&z>=94&&z<192){
      const q=island(x,z);
      if(q<1.17)return -.4+4.4*smooth(1.13,.53,q);
    }
    const castle=x>292&&x<347&&z>87&&z<120.3;
    const a=snow(x,z);
    if(!a)return castle?castleHill(x,z,h):h;
    let crest=0;
    for(const [u,v,w,d,k] of ridges){
      const dx=abs(x-u)/w,dz=abs(z-v)/d;
      const r=dx**2.5+dz**2.5;if(r<1.9)crest=max(crest,k*smooth(1.9,.024,r))
    }
    const ripple=.67*sin(x*.32+z*.14)+.49*cos(z*.47-x*.21)+.17*sin(x*.78+z*.86);
    const base=3.6+crest+ripple*smooth(26,13,crest)+1.62*sin(x*.117)*cos(z*.16);
    const l=max(abs(x-277)-16,abs(z-84)-7);
    const plateau=base+(4.2-base)*smooth(6,0,l);
    // A small level shelf for the cottage, feathered into the approach from Trenta.
    const ledge=smooth(4.9,0,max(abs(x-357)-5.35,abs(z-14.5)-4.21));
    const terrace=max(ledge,smooth(6,0,max(abs(x-331)-19.8,abs(z-23)-11.8)));
    const village=plateau+(5.12-plateau)*terrace;
    const slope=h+(village-h)*a;
    if(castle)return castleHill(x,z,slope);
    const level=Dolina.paths.grade(x,z,slope);
    for(const [u,v,h] of terraces)if(abs(x-u)<6&&abs(z-v)<6)
      return level+(h-level)*smooth(5.9,2.4,max(abs(x-u),abs(z-v)));
    if(abs(x-251)<6&&abs(z-32.7)<6)return level+(15.6-level)*smooth(5.8,2.1,max(abs(x-251),abs(z-32.7)));
    if(abs(x-410)<6&&abs(z-56.8)<6)return level+(26-level)*smooth(5.8,2.1,max(abs(x-410),abs(z-56.8)));
    return level
  }
  // Shelves for the cave mouths and alpine crofts, with the approach facing downhill.
  const terraces=[[248,56,18],[356,55,18],[456,60,17],[426,51,26.8],[242,38,14.4],[367,71,13],[464,41,7.5],[380,42,6.6]];
  const paths=[
    [[178,49.6],[194,55],[220,62],[243,75],[265,87],[280,84],[292,94],[297,105],[289,113],[268,117],[254,128],[246,151],[258,174],[281,184],[301,186]],
    [[301,186],[325,185],[345,173],[360,158],[358,137],[344,118],[333,112],[327,99],[322,99]],
    [[301,186],[304,204],[319,218],[341,212],[351,214],[358,214],[379,214],[408,214],[439,214],[458,214],[463,214],[469,201]],
    [[360,158],[384,147],[410,142],[443,153],[460,170],[464,197],[463,214]],
    [[408,142],[408,171],[408,196],[408,214],[408,235],[408,257],[409,264]],
    [[241,74],[237,82],[231,90],[230,98],[232,106],[219,124],[232,142],[246,151]],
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
  paths.push(
    [[247,40],[242,40],[240,49],[244,59],[248,59],[254,61]],
    [[267,84],[263,83],[258,85]],[[268,84],[266,89],[269,92],[277,94],[286,92],[288,89],[293,86],[291,83]],
    [[305,33],[315,27],[320,27],[326,28]],[[315,27],[317,21],[323,17],[332,18],[343,18],[347,23],[347,28],[344,30],[338,28]],
    [[343,18],[350,20],[358,25],[369,28]],[[350,20],[353,20.2],[356.6,18.9],[357,16.9]],[[317,21],[313,18],[307,17],[298,20],[290,26]],
    [[350,58],[352,58],[356,58],[362,62],[365,71],[367,74],[371,88]],
    [[355,41],[365,46],[380,44],[387,37],[394,19]],
    [[410,62,25.7],[416,65,21.5],[422,63,21.4],[428,59,25],[426,51,26.8]],
    [[427,25],[438,35],[458,42],[464,43],[469,51],[461,60],[456,59],[449,65]],
    [[253,66],[266,56],[279,47],[292,45],[317,39]],[[348,56],[339,67],[345,78],[345,94]]
  );
  const districts=['Lončarska četrt','Knežji breg','Trg tkalcev','Kovaška četrt'];
  const villages=[[277,82,'Podorlica'],[125,194,'Lipovec'],[203,247,'Brinov Dol'],[404,141,'Jesenik'],[232,141,'Višnje'],[26,224,'Dobrava']];
  const regions=[[408,215,'Zvezdograd'],[304,145,'Blejsko jezero'],[300,58,'Orlov vrh'],[383,11,'Ledena krajina'],[331,11.8,'Trenta'],[426,48,'Orlov rob'],[248,53,'Ledena žila'],[356,52,'Pojoča jama'],[456,57,'Ognjeno brezno'],[181,171,'Pri oglarjih'],[184,214,'Čebelji laz'],[415,52,'Volčje sedlo'],[389,69,'Srebrno gorovje'],...villages];
  const buildings=[],people=[],gates=[],stalls=[],pins=[];
  const home=(x,z,i,w,name,kind='house')=>buildings.push({x,z,i,w,name,kind});
  // A walk along the walls, crosstown roads through the square, then lanes
  // linking the four guilds. The court is to the east of the north road.
  paths.push(
    [[366,214],[364.51,211.3],[369,202],[374,195],[382,191.9],[391,184],[399,179],[408,178]],
    [[408,196],[420,195.2],[429,196],[435,191.9],[442,193],[447,203],[451.8,212],[450,214],[444,230],[434,240],[423,247],[408,250],[394,247],[380,240],[371,231],[366,214]],
    [[384,214],[384,203],[397,196],[408,196]],
    [[384,214],[386.3,222],[383,227.5],[395,234],[408,233],[422,233],[435,227.5],[430.8,223],[432,214],[433,201],[429,196]],
    [[382,191.9],[384,203]],[[435,191.9],[433,201]],
    [[408,225],[395,223],[391,214],[391,206],[396,205],[408,204],[421,204],[426,206],[425.8,214],[423.5,223],[408,225]],
    [[383,227.5],[378,232],[380,240]],[[435,227.5],[440,231],[434,240]],
    [[395,234],[392,240],[394,247]],[[422,233],[425,240],[423,247]],
    [[397,196],[395,188],[391,184]],[[420,195.2],[420,192]]);
  // Surveyed door positions, scale, facade and workshop. Keep the two batches
  // in save-slot order, including their former ward and interior styles.
  const trades=['Pekarna','Hiša steklarja','Usnjarjev dom','Meščanska hiša','Izba tkalke','Lončarija','Cehovska hiša','Zeliščarjeva izba','Hiša pri loku','Zidarska hiša'];
  const plots=[
    [371.3,194.36,1.02,0,0],[380.2,185.94,1.08,3,1],[385.1,186.12,1.07,2,2],[433.4,185.9,1.05,1,1],
    [437.7,185.28,0.96,0,2],[441.2,190.36,1.1,3,3],[366,202.16,1.02,1,3],[379.6,198.76,1.02,0,4],
    [387.4,197.87,1.03,3,5],[401.4,202.44,1.23,2,0],[400.5,192.77,1.18,1,1],[421,201.84,1.08,0,2],
    [425.8,202.1,0.98,3,3],[430.2,203.37,1.03,2,4],[438.7,200.6,1.05,1,5],[449.7,202.63,1,0,0],
    [371.5,209.31,1.21,2,0],[377.9,208.46,1.1,1,1],[387.1,208.54,1.16,0,2],[429.5,208.1,0.98,3,1],
    [441,207.9,0.98,2,2],[445.6,208.91,1.06,1,3],[364.6,225.06,1.1,3,3],[375.9,222.71,1.06,2,4],
    [383.2,222.47,1.03,1,5],[433.8,222.62,0.99,0,4],[441,222.99,1.12,3,5],[451.3,223.42,1.07,2,0],
    [367.1,231.13,1,0,0],[382.3,234.13,1,3,1],[383.7,239.51,1.21,2,2],[400,232.19,1.27,1,3],
    [398.9,239.62,1.14,0,4],[413.4,231.09,1.12,3,5],[418.2,229.95,0.94,2,0],[430.6,234.82,0.99,1,1],
    [435.2,234.12,1.14,0,2],[449.5,233.9,0.98,3,3],[377.7,244.85,1.09,1,3],[384.4,248.95,1.09,0,4],
    [388.8,242.68,1.04,3,5],[396.8,246.04,0.93,2,0],[401.4,247.3,1.2,1,1],[415,247.15,1.09,0,2],
    [419.8,246.03,1.15,3,3],[431.3,248.59,1.12,2,4],[436.1,245.1,1.13,1,5],[443.3,238.97,1.18,0,0],
    [376.3,191.83,1,3,6],[396.6,185.87,1.03,1,7],[419.1,179.13,1,2,8],[431.5,181,0.98,3,9],
    [375,203.48,1.11,1,7],[392.2,203.31,1.21,2,8],[423,208.9,1.05,3,9],[436.6,205.67,1.03,1,6],
    [400.9,186.9,0.98,2,8],[392.9,179.88,1.04,3,9],[424.6,178.2,1.13,1,6],[413.6,177.86,1.1,2,7],
    [371.3,221.82,1.07,3,9],[389.9,225.7,1.05,1,6],[427.2,225.68,1.04,2,7],[449.7,229.15,1.09,3,8],
    [377.9,228.24,1.08,1,6],[392.4,230.84,0.93,2,7],[422.8,230.84,1.16,3,8],[430.4,239.92,1.07,1,9],
    [393.4,252.86,1.1,2,7],[398,253.97,1.03,3,8],[421,240.91,1.06,1,9],[415.4,238.2,1.13,2,6]
  ];
  function townHomes(from,to){
    for(const [x,z,w,i,trade] of plots.slice(from,to))home(x,z,i,w,trades[trade])
  }
  townHomes(0,48);
  for(const [x,z,name] of villages){
    paths.push([[x-8,z+2],[x,z+2],[x+8,z+2]]);
    for(const [i,[u,v]] of (x===277?[[-15,-1],[0,0],[12,-2],[-7,8],[7,9]]:[[-6,0],[0,0],[6,0],[-5,7],[5,7]]).entries())home(x+u,z+v,i%4,1,name+' · '+['Pastirska izba','Hiša pod gabrom','Čebelarska hiša','Domačija','Hiša pri lipi'][i]);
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
  for(const [x,z,rot] of [[358,214,1],[458,214,1],[408,171,0],[408,257,0]])gates.push([x,z,rot]);
  people.push(['Pek Urban',401,215.28,'Za južnimi vrati pot skozi breze vodi k reki.'],['Kronist',409.6,196,'Onkraj Orlovega vrha ni cestnih straž. Tam se pozimi še volkovi izgubijo.'],['Pletnarka',301,187,'Pletna vozi na otok. Na drugi strani jezera se pot do gradu vije po severnem pobočju.'],['Mlivar',66,183,'V lesu za mlinom so nekoč skrivali popotne torbe.'],['Romarka',317.2,109.5,'Pred odhodom na otok preberi pismo z grajskega dvorišča.']);
  // Append plots after the old east IDs so an existing save keeps its original door.
  townHomes(48,72);
  for(const [x,z] of [[382,188.66],[435,188.66],[382,224.64],[435,224.64],[367,211.13],[449,211.13]])stalls.push([x,z]);
  const neighbours=[
    [362.5,215.16,'Vratar Janko','Kar naravnost. Za dvema križiščema zagledaš rdeče platno na tržnici.'],
    [370.52,212.65,'Pismonoša','Na severu je lončar naložil toliko gline, da so se mu polomile napere.'],
    [376,215.31,'Klicar','Svež kruh pri zahodnih vratih! Še vroč je!'],
    [384,212.65,'Branjevka','Zjutraj pridejo po jagode, zvečer samo še po cene sprašujejo.'],
    [391,215.31,'Goslač','Pri jelenu sem sinoči z eno samo pesmijo zaslužil več kot ves teden na ulici.'],
    [397.2,215.29,'Lučkar','Vse te luči moram obhoditi, preden zvon odbije večernice.'],
    [404,211.9,'Pisar','Kronista sem videl severno od tržnice. Najbrž še išče svoje pero.'],
    [410,215.4,'Perica','Vsa ta rdeča volna! Še potok je bil rožnat.'],
    [416,212.54,'Voznik','Če srečaš lokarko Vesno, ji povej, da je pošiljka prispela.'],
    [424,215.29,'Kamnar','Za ta tlak smo pripeljali kamen izpod Orlovega vrha.'],
    [431,212.69,'Vajenka','Pri Samu že tri zime vrtim meh. Jutri prvič primem kladivo.'],
    [441.67,215.3,'Potujoči pevec','Na vzhodu za obzidjem veter zveni kakor piščal.'],
    [453.1,212.61,'Vzhodna straža','Ob obzidju proti severu vodi pot v Jesenik.'],
    [372,190,'Lončar','Če po vrču potrkaš in zazveni, bo držal vodo.'],
    [389,190,'Barvarka','Za modro potrebujem celo košaro listov. Za zelene prste je dovolj eden.'],
    [379,201,'Studenčar','Voda iz severnega vodnjaka je najbolj mrzla sredi poletja.'],
    [397,202,'Apotekarka','Po mesečnice hodim šele po mraku. Tako jih lažje najdem.'],
    [406.52,179.6,'Severna straža','Za snegom leži dežela brez poti. Vrni se pred nočjo.'],
    [409.32,188,'Kočijaž','Do jezera pelji skozi zahodna vrata, potem zavij pri razcepu.'],
    [415,202,'Knežji sel','Za nocojšnjo pojedino so naročili kar šestdeset hlebcev.'],
    [426.3,194.65,'Čevljar','Dober podplat zdrži dve poti do Blejskega gradu. Slab niti ene.'],
    [444,201,'Zlatar','Pod svetilko je še medenina videti zlata. Oglej si jo podnevi.'],
    [440.15,192.65,'Čebelarka','Naš kostanjev med je temen kot jantar.'],
    [372,225,'Šivilja','Za tak plašč bi potrebovala tri dni in noč.'],
    [390,237,'Predica','Tkalci kupujejo lan pri južnem vodnjaku.'],
    [399,226,'Sodar','Po gorskih cestah vino še v sodu dobi morsko bolezen.'],
    [409.55,220,'Krojač','Zelene plašče šivam za lovce, rdeče pa za ljudi, ki hočejo biti opaženi.'],
    [406.35,231,'Poštarica','Od južnih vrat do trga štejem štiri pare svetilk.'],
    [409.42,246,'Južna straža','Po temi pazi, kje stopaš. Stražarji slišimo tudi volkove.'],
    [415,226,'Orožar','Kovač Samo ima delavnico na severni strani trga.'],
    [426,236,'Rudar','Če potrebuješ rudo, se oglasi v kovaški četrti.'],
    [440,226,'Oglarka','Tri noči sem pazila na kopo. Danes pa spat!'],
    [441,234,'Kolar','Sodi na voz gredo zlahka. Dol še lažje.']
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
      [316,25,1.08,'Pri pastirju','Shepherd’s house'],[330,26,1.18,'Trentarski dom','Trenta lodge'],
      [345,26,1.02,'Sirarna','Dairy'],[321,15,.98,'Hiša vodnice','Guide’s cottage'],
      [339,15,1.06,'Pod grebenom','Ridge cottage'],[347,34,.98,'Pri treh macesnih','Three larches'],
      [251,34,.97,'Zavetišče na prelazu','Pass shelter'],[410,58,.92,'Lovska koča','Hunting lodge'],
      [178,169,1.03,'Oglarska koča','Charcoal burner’s hut'],[188,212,1.06,'Pri čebelarju','Beekeeper’s house'],
      [209,229,1.04,'Jablana','Apple Tree Inn'],
      [242,39,1,'Dom pod skalo','Stonewatch lodge'],[367,72,.99,'Planina pod macesni','Larch farm'],
      [464,42,1.03,'Gozdarska koča','Forester’s hut'],[380,43,1.12,'Pri orlu','Eagle Inn'],
      [314,17,.94,'Čuvajnica','Watch house'],[335,33,1,'Predilnica','Spinning house']
    ].entries()){
      home(x,z,i%3,w,Dolina.i18n.en?en:sl,[1,10,14].includes(i)?'inn':'house');
      const h=buildings.at(-1);h.id='trailHouse'+i;h.alpine=i<8||i>10;
      if(h.kind==='inn')pins.push(h)
    }
    for(const [i,h] of buildings.entries()){
      h.id??='east'+i;
      G.portals.push({id:h.id,name:h.name,x:h.x*32,y:h.z*32,style:h.i,home:h.kind==='house',extension:true,inn:h.kind==='inn',mill:h.kind==='mill'})
    }
  }
  function name(x,z){
    if(city(x,z)<0)return 'Zvezdograd · '+districts[(x>408?1:0)+(z>214?2:0)];
    if(abs(x-357)<6&&abs(z-14.5)<5)return 'Trenta 80A';
    if(abs(x-331)<20&&abs(z-24)<13)return 'Trenta';
    if(abs(x-426)<7&&abs(z-51)<7)return 'Orlov rob';
    if(abs(x-415)<11&&abs(z-52)<10)return 'Volčje sedlo';
    if(abs(x-248)<7&&abs(z-57)<7)return 'Ledena žila';
    if(abs(x-356)<7&&abs(z-56)<7)return 'Pojoča jama';
    if(abs(x-456)<7&&abs(z-61)<7)return 'Ognjeno brezno';
    if(abs(x-277)<16&&abs(z-84)<7)return 'Podorlica';
    if(x>231&&z<37)return 'Ledena krajina';
    if(x>231&&z<75)return abs(x-300)<19?'Orlov vrh':'Srebrno gorovje';
    for(const [u,v,n] of villages)if(hypot(x-u,z-v)<11)return n;
    if(shore(x,z)<5)return island(x,z)<1.07?'Blejski otok':'Blejsko jezero'
  }
  function clear(x,z){
    return (abs(x-357)<5.4&&abs(z-14.5)<4.4)||(abs(x-238)<2.6&&z>88&&z<104)||(abs(x-331)<21&&abs(z-25)<13)||pool(x,z)<1.9||city(x,z)<2||island(x,z)<1.1||(abs(x-316)<10&&abs(z-109)<7)||(x>293&&x<343&&z>=114&&z<=121)||hypot(x-28,z-99)<10||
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
  return {outline,caches,pool,shore,island,snow,city,walls,watchtowers,districts,paths,buildings,people,gates,stalls,regions,pins,setup,name,clear,height}
})();
