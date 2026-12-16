// A continuous world. Renderers, the journal and the travel map share these places.
Dolina.province=(()=>{
  const {sin,cos,hypot,PI}=Math;
  const regions=[[28,96,'Stari grad Smlednik'],[16,120,'Žalikin gaj'],[131,28,'Zlatorogov prelaz'],
    [138,58,'Blejski grad'],[83,143,'Kurentova domačija'],[186,146,'Kresna poljana'],[238,78,'Gromov log']];
  const points=[
    ['oldKeep','Zvon na ruševinah',28,100,'bell'],['witch','Žalik žena',14,111,'fairy'],
    ['dew','Izvir pod bukvijo',25,135,'spring'],['flowerSprig','Rdeči mežikelj',35,140,'bloom'],
    ['ferry','Pletna na otok',129,87.6,'ferry'],['port','Pletna na obalo',126.45,79.63,'ferry'],
    ['wish','Zvon želja',126,78.79,'bell'],['castle','Grajsko dvorišče',139,64.6,'scroll'],
    ['winter','Kurent',86,137,'kurent'],['ash','Kres pod lipo',189,141,'fire'],
    ['thunderWood','Razklani hrast',240,72,'stormOak'],['pass','Sledi belih žen',141,16,'cairn'],
    ['redSupply','Rdeči tabor · zaloge',97.5,44,'crate'],['blueSupply','Modri tabor · zaloge',121,57,'crate']
  ];
  const passages={ferry:[126.44,79.48,-PI/2],port:[129.1,87.8,PI/2]};
  const tales=[
    {id:'glade',name:'Dar žalik žene',reward:45,skill:'spirit',path:[
      ['witch','Obišči žalik ženo v gozdu pod Smlednikom','Pastirica mi je vsako pomlad prinesla vodo. Letos je ni. Na jugu poišči njen izvir, morda je še čas.'],
      ['dew','Zajemi vodo iz izvira','Z dlani spereš mah. V njem je vrezano dekletovo ime in poleg njega majhen rdeč cvet.'],
      ['flowerSprig','Zalij mežikelj na robu gozda','Ko se listi zravnajo, zadiši po nageljnih. Eno seme ti pade v dlan.'],
      ['witch','Vrni seme v gaj','Na mestu, kjer je sedela pastirica, bo zdaj cvetel njen vrt. Če te kdaj zapustijo moči, pokliči roso s tipko 3.']]},
    {id:'island',name:'Zvon pod gladino',reward:42,skill:'spirit',path:[
      ['castle','Poišči vdovino pismo na Blejskem gradu','»Vse srebro sem dala za zvon. Čoln se je prevrnil tik pred otokom. Včasih ob brezvetrju ga še slišim.«'],
      ['wish','S pletno z južne obale na otok. Pozvoni pri cerkvi.','Ko potegneš vrv, ti iz globine odgovori zamolkel ton. Ostrmiš. Še enkrat ga zaslišiš, čeprav se je vrv že umirila.'],
      ['castle','Vrni se na grad in dopolni zapis','K pismu pripišeš, kako je zazvenel novi zvon na otoku. Pod gladino stari še vedno poje.']]},
    {id:'winterRoad',name:'Od vrat do vrat',reward:56,skill:'forage',path:[
      ['winter','Poišči kurenta v južnih poljih','Zvonci so mi utihnili. Pri starem gradu visi pozabljen zvon. Daj mi njegov glas, da predramim polja.'],
      ['oldKeep','Zazvoni v ruševinah Smlednika','Ko udariš po bronu, iz razpoke v zidu zleti jata kavk. Z juga odgovori globoko zvonjenje.'],
      ['winter','Vrni glas zvoncem','Skozi vas greva! Gospodinji zaželiva dobro letino, na tem pragu pa pustiva zadnji sneg.']]},
    {id:'solstice',name:'Kresna noč',reward:60,skill:'spirit',path:[
      ['ash','Prisluhni oglarjem na Kresni poljani','V pepelu leži kos ožganega lesa. Z vzhoda prinese veter vonj po nevihti.'],
      ['thunderWood','Poišči hrast v Gromovem logu','Prastari hrast je razklal grom. Med koreninami še tli košček suhega lesa. Previdno ga zaviješ v gobo.'],
      ['ash','Z žerjavico prižgi kres','S hriba na hrib si odgovarjajo ognji. V soju isker končno prepoznaš pot domov.']]},
    {id:'truce',name:'Prazni kašči',reward:25,skill:'forage',path:[
      ['redSupply','Preglej kaščo pri rdečih praporih','Po dnu zaboja je raztresena moka. Sledi drobnih tačk vodijo pod deske.'],
      ['blueSupply','Primerjaj zaloge pri modrih praporih','Tudi tu je pregrizena vreča. Niti enega odtisa čevlja ni v moki.'],
      ['redSupply','Dvigni vreče s tal','Obe straži pomagata podložiti zaboje. Vsaj zaradi moke se danes nihče ne bo prepiral.']]}
  ];
  const resettle={
    gostilnicar:[44.7,62.2,'V gostilni za modro stojnico že diši po enolončnici. Pod večer igramo tudi karte.'],
    tat:[29,102,'Tukaj je nekoč stal mogočen stolp. Če pogledaš skozi razpoko v zidu, še vidiš pot v dolino.'],
    cebelar:[23,129,'Od izvira nesem vodo čebelam. Vidiš tiste cvetove na vzhodu? Tja gredo vsako jutro.'],
    grobar:[32,94,'Kamen za ta zid je prišel iz doline. Vsak večer sem ga pomagal voziti v klanec.'],
    'berač':[127,88,'Slišim veslo in dva zvonova. Eden je na otoku. Drugi pa ... poslušaj sam.'],
    karavanar:[156,27,'Za prelazom je pod snegom še ena pot. Videl boš sledi drobnih parkljev.'],
    ucenjak:[140,65.6,'Graščakinja je za cerkev darovala srebro. Na dvorišču še hranijo njeno pismo.'],
    kuharica:[84,138,'Repa je že kuhana. Še malo, pa bodo pri vratih pozvonili kurenti.'],
    straza2:[224,61,'Pri razklanem hrastu zavij proti jugu. Ob jasnih večerih se s poti vidijo kresovi.'],
    zala:[187,140,'Mati je rekla, da na kresno noč praprot spusti seme. Kdor ga ujame, sliši govorico živali.'],
    redovnica:[143,84,'Čolnarji se zbirajo na južni obali. Če se megla zgosti, poslušaj zvon.']
  };
  const hints={vid:'Pojdi po široki cesti na vzhod. Za mostom se poti razcepijo proti taboroma.',neza:'Na južnem koncu trga poišči modro platno. Tam prodaja Bogdana.',tine:'Kruh je ravno iz peči. Če ti ga zmanjka, imajo v gostilni še enolončnico.',bojan:'Zapisal sem, kdo je šel čez most. Oba vojvodi sta to jutro poslala sle.',brina:'Mesečinke najlaže opaziš ponoči, ko se na vzhodu prižgejo med koreninami.',jan:'Letos je bila žetev dobra. Do mlina sledim reki, da voz ne zapelje v blato.',meta:'Pogrešam dve ovci. Pod previsom ju vsako pomlad najdem med zvončki.',mostar:'Prisluhni škripanju mostu. Včeraj je Kolpa prinesla celo deblo.',dren:'Če greš iz Lipovega Dola proti zahodu, boš na skali zagledal rdeče grajske strehe.',vesna:'S hriba za gradom se vidi otok. Najlepši je čisto zgodaj, ko nad vodo še leži megla.',knez:'Stražam sem naročil, naj pustijo oba izhoda odprta. Vojvodi se bosta morali pogovoriti.',oznanjevalec:'Oznanjam, da bo danes pri kovaču odprto do zadnje svetlobe!',loncar:'Glina ob okljuku je gladka kot maslo. Iz nje delam vrče za gostilno.',orodjar:'Kovač kupuje rudo. Na severnih pobočjih jo prepoznaš po modrih žilah.',usnjar:'Koža se mora sušiti v senci. Če jo pustiš na soncu, otrdi kot deska.'};
  function populate(npcs,T){
    for(const n of npcs){
      const p=resettle[n.id];
      if(p){n.x=p[0]*T;n.y=p[1]*T;n.ambient=p[2]}
      else if(hints[n.id])n.ambient=hints[n.id]
    }
  }
  function name(x,z){
    if(hypot(x-131,z-76)<14)return 'Blejsko jezero';
    if(x>110&&x<165&&z<32)return 'Zlatorogov prelaz';
    for(const [u,v,n] of regions)if(hypot(x-u,z-v)<14)return n
  }
  function clear(x,z){
    return hypot(x-126,z-78)<5||hypot(x-139,z-62)<6||hypot(x-28,z-99)<6||
      hypot(x-100,z-44)<6||hypot(x-119,z-57)<6||hypot(x-86,z-137)<5
  }
  return {regions,points,tales,populate,passages,name,clear}
})();

// Silhouettes remain visible from a distance. Only near props need collision boxes.
Dolina.landmarks=function(K,G,L,wall){
  const {model,add,glow,pi}=K,{sin,cos,hypot}=Math;
  const chalk=0xf7eccd,rock=0xc4bca7,oak=0x674228,roof=0xb15537,dark=0x352a29,gold=0xf8ce61;
  const props=[];
  const place=(shape,x,z,w,d,h,angle=0,k=1,y=L.ground(x,z))=>{
    props.push({shape,x,z,w,d,h,angle,k,y});
    if(w)wall(x,z,w,d,h,angle)
  };
  function cottage({b,line},x,z,w,h,d){
    b('lime',chalk,x,h*.5-.19,z,w,h+.4,d);
    for(const i of [-1,1]){
      b('tile',roof,x+i*w*.25,h+w*.19,z,.13,w*.81,d+.23,0,0,i*.87);
      for(let j=0;j<3;j++){
        const a=z+d*(j-1)/3.45;
        b('wood',oak,x+i*(w*.5+.013),h*.63,a,.07,.61,.32);
        b('lit',0xffcf77,x+i*(w*.5+.06),h*.63,a,.036,.42,.19)
      }
    }
    for(const f of [-1,1]){
      for(let i=0;i<8;i++)b('lime',chalk,x,h+.048*w*i,z+f*d*.49,w*(1-i/8),w*.06,.085);
      b('wood',oak,x,.58,z+f*d*.51,.51,1.27,.086)
    }
  }
  const church=model(o=>{
    const {pole,b}=o;cottage(o,-.16,-.06,1.21,1.63,1.92);
    pole('lime',chalk,-.16,.71,-1.03,.58,.54,1.68,9);
    pole('tile',roof,-.16,1.71,-1.03,.68,.15,.46,9);
    const x=.52,z=.25;
    b('lime',chalk,x,1.67,z,.71,3.54,.71);
    for(const i of [-1,1])for(const j of [0,1]){
      const u=x+(j?i*.363:0),v=z+(j?0:i*.363);
      b('wood',dark,u,3.12,v,j?.025:.23,.49,j?.23:.025);
      pole('metal',gold,u,2.52,v,.12,.12,.04,10,j?0:pi/2,0,j?pi/2:0)
    }
    for(const [h,r,s,d] of [[3.48,.61,.33,.23],[3.75,.33,.51,.31],[4.12,.51,.12,.46],[4.65,.17,.01,.69]])pole('slate',0x67807b,x,h,z,r,s,d,8);
    b('metal',gold,x,5.08,z,.04,.48,.04);b('metal',gold,x,5.15,z,.26,.043,.043);
    for(let i=0;i<9;i++)b('stone',rock,-.33,-.065*i,.94+.15*i,.78,.109,.19)
  });
  place(church,126,77.37,.91,1.02,5.35);
  const lime=model(({pole,rock,line})=>{
    pole('bark',oak,0,1.14,0,.14,.08,2.6,7);
    for(let i=0;i<9;i++){
      const x=.53*sin(i*2.39),z=.53*cos(i*2.39),y=1.88+.77*sin(i*7);
      line('wood',oak,[0,.77,0],[x,y,z],.085,.024);
      rock('plain',[0x6e8d37,0x405e2e,0x86a447][i%3],x,y,z,1.31,1.21,1.06,0,i)
    }
  });
  for(const [x,z,k] of [[123.9,77.6,.89],[124.67,76.8,1.03],[127.9,77.23,.83],[128.3,78.4,.65],[124,78.9,.45]])place(lime,x,z,.1,.1,k*3.1,0,k);
  const manor=model(o=>cottage(o,0,0,2.31,2.52,4.87));
  place(manor,137.37,61.25,1.13,2.38,3.6);
  place(manor,140.77,61.4,1.08,2.29,3.65,0,.92);
  const tower=model(({pole,b})=>{
    pole('stone',rock,0,1.37,0,.91,.75,4.71,12);
    pole('lime',chalk,0,3.64,0,.81,.82,.99,12);
    pole('tile',roof,0,5.01,0,1.17,.03,1.91,12);
    pole('metal',gold,0,6.12,0,.035,.035,.69);
    b('plain',0xa11b24,.25,6.25,0,.52,.24,.051);
    for(let i=0;i<10;i++){
      const a=i*pi/5;
      b('wood',dark,sin(a)*.797,3.71,cos(a)*.797,.21,.4,.046,0,a);
      b('lit',gold,sin(a)*.821,3.7,cos(a)*.821,.103,.31,.03,0,a)
    }
  });
  for(const [x,z,k] of [[136.8,63.6,.81],[141.4,63.6,.74],[139,59.48,1]])place(tower,x,z,.82*k,.82*k,k*6,0,k);
  const face=model(({pole})=>{for(let i=-3;i<=3;i++)pole('cliff',i%2?0xa2a19a:0xc2bbb1,i*1.03,-4.93,.44*cos(i*2),1.25,.78,9.5-.2*i*i,5,i*.027,i,-.038*i)});
  place(face,139,66.09,0,1,1,0,1,8.48);
  const ruins=model(({b})=>{
    for(let i=-5;i<=5;i++)for(let j=0;j<3+Math.round(2*cos(i*1.2)+2.4);j++){
      b('stone',(i+j)%3?0xb7ae96:0xd9cfaf,i*.586+(j%2)*.13,.321*j-.066,0,.58,.327,.61,j*.011,i*.021,.021*i)
    }
  });
  place(ruins,28,96.78,3.24,.32,2.36);
  place(ruins,24.9,100.2,3.21,.32,2.36,pi/2);
  const keep=model(({b})=>{
    for(let j=0;j<15;j++)for(let i=0;i<4;i++){
      if(j>11+Math.round(2.4*sin(i*3+.4)))continue;
      for(let k=-1;k<=1;k++){
        if(!k&&((j<6&&i===0)||(j>7&&j<11)))continue;
        b('stone',(k+j)%3?0xb7b59d:0x938f79,1.16*sin(i*pi/2)+k*.775*cos(i*pi/2),j*.39,1.16*cos(i*pi/2)-k*.775*sin(i*pi/2),.772,.388,.47,0,i*pi/2,.01*j%0.04)
      }
    }
  });place(keep,30.05,98.8,1.36,1.36,5.4);
  const barn=model(({b,pole,line})=>{
    for(const i of [-1,1]){
      for(let j=0;j<9;j++)b('wood',j%3?0x996c49:0x714635,i*1.32,j*.19-.05,0,.19,.187,2.71);
      b('reed',0xac8c58,i*.74,1.99,0,.16,2.02,3.11,0,0,i*.99);
      for(const j of [-1,1])pole('bark',oak,1.29*i,.81,j*1.32,.132,.099,2.17);
      b('wood',0x6a462d,i*.92,.66,1.28,.83,1.81,.16);
      line('wood',0x623921,[i*1.52,1.42,1.49],[0,2.61,1.49],.093)
    }
    b('wood',oak,0,.66,-1.33,2.54,1.86,.18);b('wood',dark,0,.59,1.19,.97,1.51,.19)
  });
  for(const [x,z] of [[97.33,41.82],[102.53,42.22],[116.86,53.79],[121.5,54.29],[83.19,135.2],[88.38,134.84]])place(barn,x,z,1.43,1.38,2.61);
  const stakes=model(({pole,b})=>{
    for(let i=-6;i<=6;i++){
      const h=1.36+.19*sin(i*3.1);
      pole('bark',oak,i*.26,.43,0,.146,.119,h,6);pole('wood',0xcd9d62,i*.26,.56+h/2,0,.12,0,.31,6)
    }
    b('wood',oak,0,.74,.12,3.32,.138,.141)
  });
  for(const [x,z] of [[100,44],[119,57]]){
    for(const i of [-1,1])place(stakes,x+i*4.77,z,1.69,.13,1.54,pi/2)
  }
  const boat=model(({b,pole})=>{
    for(const i of [-1,1]){
      b('wood',0x9d542c,i*.49,.22,0,.12,.41,2.85,0,0,-i*.25);
      for(const j of [-1,1])pole('wood',oak,i*.44,.82,j*.81,.046,.039,1.45)
    }
    b('wood',oak,0,.06,0,1,.11,2.88);
    for(let i=-3;i<=3;i++)b('plain',i%2?0x204e69:chalk,i*.178,1.54,0,.187,.071,2.05);
    for(let j=-1;j<2;j++)b('wood',0xca8652,0,.22,j*.82,.93,.12,.21)
  });
  place(boat,129,85.26,0,1,1,.27,1,0);place(boat,126.75,81.79,0,1,1,.33,.85,0);
  const icons={};
  icons.bell=model(({pole,b})=>{
    for(const i of [-1,1])b('wood',oak,i*.39,.89,0,.11,1.86,.12);
    b('wood',oak,0,1.82,0,1.01,.14,.18);
    pole('metal',gold,0,1.41,0,.31,.15,.52,10);pole('metal',gold,0,1.14,0,.38,.27,.12,10);
    pole('wood',dark,0,.79,0,.022,.023,.69)
  });
  icons.crate=model(({b,s})=>{
    b('wood',0xbb8b59,0,.28,0,1,.63,.77);
    for(const i of [-1,1])b('wood',oak,i*.38,.326,0,.11,.73,.81);
    s('reed',0xe8c177,-.16,.78,.09,.59,.56,.58);s('reed',0xddbf91,.2,.81,0,.41,.83,.43)
  });
  icons.scroll=model(({b})=>{b('wood',oak,0,.57,0,.15,1.24,.14);b('wood',oak,0,1.1,0,.94,.13,.69,.34);b('plain',chalk,0,1.17,0,.61,.033,.52,.34)});
  icons.fairy=model(({s,pole,line})=>{
    for(const i of [-1,1]){
      pole('plain',0xa3eacb,i*.34,1.23,-.27,.07,.23,.87,6,.45,0,-i*.68);
      line('plain',chalk,[i*.13,1.13,0],[i*.33,.79,.19],.06,.04);
      for(let j=0;j<4;j++)s('lit',0xc1ffff,i*(.42+.14*j),1+.49*sin(j*4),-.32*cos(j),.052,.052,.052)
    }
    pole('lime',0xb6edde,0,.67,0,.39,.148,1.14,9);
    s('plain',0xffdeb7,0,1.38,0,.32,.38,.31);
    s('plain',0xf3daa1,0,1.42,-.082,.46,.54,.39);
    for(const i of [-1,1])s('plain',dark,i*.057,1.391,.141,.029,.029,.032)
  });
  icons.kurent=model(({s,pole,line,b})=>{
    s('reed',chalk,0,.97,0,.94,1.38,.83);
    for(let j=0;j<24;j++)pole('reed',j%3?chalk:rock,.39*sin(j*2.39),.93+.26*cos(j*3),.084,.13,1.12,5,0,j,.07);
    s('wood',dark,0,1.71,.19,.58,.61,.51);
    for(const i of [-1,1]){
      line('plain',chalk,[.19*i,1.89,.16],[.52*i,2.4,0],.133,.008);
      s('lit',gold,i*.11,1.76,.425,.078,.062,.047);
      b('wood',oak,.17*i,.18,0,.26,.38,.33);
      for(let j=0;j<4;j++)b('plain',[0xef5239,0x235f91,chalk,0x368452][j],i*(.5+.064*j),2.01,-.14*j,.041,.65,.071,0,0,i*.33)
    }
    b('plain',0xbe281e,0,1.44,.46,.124,.422,.045);
    for(let j=0;j<5;j++)pole('metal',gold,.41*sin(j*1.257),.77,.41*cos(j*1.257),.16,.115,.27,7)
  });
  icons.stormOak=model(({line})=>{
    for(const i of [-1,1]){
      line('bark',dark,[.19*i,0,0],[.54*i,4.4,0],.47,.16);
      line('bark',oak,[.39*i,2.1,0],[2.14*i,3.7,-.14],.21,.073);
      line('bark',oak,[1.78*i,3.4,0],[1.84*i,4.57,-.41],.095,.019)
    }
  });
  icons.cairn=model(({pole})=>{for(let i=0;i<5;i++)pole('cliff',rock,0,.11+.22*i,0,.58-.08*i,.52-.08*i,.26,6,.04,i)});
  icons.spring=model(({pole,s})=>{
    pole('stone',rock,0,.22,0,.8,.67,.56,9);pole('lit',0x79d6d3,0,.51,0,.53,.53,.03,12);
    for(let i=0;i<9;i++)s('lit',chalk,.26*sin(i),.65+.14*sin(i*7),.26*cos(i),.035,.035,.035)
  });
  icons.bloom=model(({line,s})=>{for(let j=0;j<9;j++){
    const a=[.34*sin(j*4),.34+.16*sin(j*3),.34*cos(j*4)];line('plain',0x488742,[0,0,0],a,.018);s('plain',0xd82927,...a,.17,.14,.17)
  }});
  icons.fire=model(({line,pole})=>{for(let i=0;i<9;i++)line('wood',oak,[sin(i*4),0,cos(i*4)],[0,1.67,0],.13,.081);pole('lit',0xff9621,0,.62,0,.66,.07,1.36)});
  for(const o of G.lore.places)if(o.province&&icons[o.shape]){
    const x=o.x/32,z=o.y/32,r=({fire:.84,stormOak:.6,crate:.46,spring:.64,bell:.26,cairn:.5,scroll:.21})[o.shape];
    if(r)wall(x,z,r,r,1.63)
  }
  return (see,occluded,t)=>{
    for(const p of props){
      const {x,y,z,angle,k,w,d,h,shape}=p;
      if(see(x,z,5)&&(!w||!occluded(x,z,w,y+h,d)))add(shape,x,y,z,angle,k)
    }
    for(const o of G.lore.places){
      const m=icons[o.shape];if(!o.province||!m)continue;
      const x=o.x/32,z=o.y/32,y=L.ground(x,z),f=o.shape==='fairy',fire=o.shape==='fire';
      if(!see(x,z,2))continue;
      add(m,x,y+(f?.32+.098*sin(2*t):0),z,f?.44*sin(t):0);
      if(f||fire)add(glow,x,y+1,z,0,fire?4.7:2.41,2.93,1,f?0x7afff4:0xff9a27,-pi/2)
    }
  }
};
