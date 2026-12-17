// Adventure rules shared by the save, inventory, world and rendered actors.
Dolina.ognjisce=function(G,ops){
  const {items,T}=G;
  const {sin,cos,hypot,PI,min,max,round}=Math;
  const {save,refresh,notify,clear,blocked}=ops;
  const $=id=>document.getElementById(id),key=k=>Dolina.journey.name(k);
  const s=()=>G.state,p=()=>G.player;
  const jobs={war:'Bojevnik',bow:'Lokostrelec',mage:'Čarovnik'};
  const ready=k=>items[k]&&s().inventory[k]>0&&s().level>=(items[k].level||1);
  const role=d=>d?.role||(d?.ranged==='arrow'?'bow':d?.ranged?'mage':'war');
  const tier=[
    [4,'Jeklo','steelSword','Jekleni lamelni oklep','Lok iz bresta','Lovski jopič','Leskova palica','Plašč kresnic',5,0xc3deeb],
    [8,'Srebrni gaj','mithrilSword','Srebrna verižnjača','Lok srnjaka','Oprava iz gaja','Palica zarje','Ogrinjalo zarje',9,0x89e2c7],
    [12,'Perun','runeSword','Gromov oklep','Lok burje','Plašč burje','Žezlo bliska','Perunov talar',14,0xb7b2fc],
    [15,'Zlatorog','dragonSword','Oklep planinskih sonc','Lok jutranjice','Plašč gamsa','Palica triglavske rože','Zlatorogov plašč',18,0xffcb69]
  ];
  items.ranger.role='bow';items.sage.role='mage';
  items.oakShield.shield=items.sunShield.shield=true;
  items.oakShield.level=2;items.sunShield.level=7;items.leatherArmor.level=2;
  const pools=[['goblinVest','yewBow','ranger','starWand','sage','ironSword']];
  for(const [lv,title,sword,mail,bow,jerkin,wand,robe,power,tint] of tier){
    const pool=[sword];
    Object.assign(items[sword],{weapon:power,tint});
    for(const [slot,role,name,stat,icon,ranged] of [
      ['mail','war',mail,lv+1,'♜'],['bow','bow',bow,power,'➶','arrow'],['hood','bow',jerkin,lv-1,'♣'],
      ['staff','mage',wand,power+1,'✧','star'],['robe','mage',robe,lv-2,'✵']
    ]){
      const id=slot+lv;
      const desc=title+' · '+lv+'. raven · '+(ranged?'Moč ':'Obramba ')+stat;
      items[id]={name,icon,role,tint,level:lv,desc,rare:1,...(ranged?{ranged,range:(ranged==='arrow'?325:295)+lv*9,weapon:stat}:{armor:stat})};
      pool.push(id)
    }
    pools.push(pool)
  }
  function recipes(book){
    for(const [j,row] of tier.entries())for(const k of pools[j+1]){
      const lv=row[0],d=items[k],cost=role(d)==='war'?{ore:2+j*2,wood:2+j}:{wood:3+2*j,ore:1+j};
      if(j>0)cost.scrap=j;
      if(j>1)cost.hide=j-1;
      book.push({out:k,n:1,level:lv,cost,skill:d.armor?'defence':'combat',xp:lv*3})
    }
  }
  const limits=['Zgodba','Pustolovščina','Preizkušnja'];
  function difficulty(panel){
    const row=panel.querySelector('.display-controls');
    row.insertAdjacentHTML('beforeend','<label>Težavnost <select id="difficulty">'+limits.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label>');
    const sel=$('difficulty');sel.value=s().settings.difficulty;
    sel.onchange=()=>{s().settings.difficulty=+sel.value;save();notify(limits[+sel.value])}
  }
  // [name, level, HP, damage, XP]. A quiet first valley, then increasingly dangerous wilderness.
  const beasts={
    slime:['Sluzavec',1,4,7,10],wolf:['Volk',2,9,10,19],goblin:['Goblin',3,12,12,26],
    boglug:['Boglug',4,43,16,92],riverTroll:['Rečni trol',6,52,22,82],caveTroll:['Jamski trol',8,73,28,112],
    mountainTroll:['Gorski trol',10,95,34,142],lesnik:['Lesnik',9,111,30,235],gromovnik:['Gromovnik',10,136,35,245],
    morana:['Morana',11,160,40,290],povodni:['Povodni mož',12,176,43,330],
    wildHunt:['Jezdec Divje jage',13,214,47,370],ajdBoss:['Poslednji ajd',15,270,54,480],
    pack:['Sivi čuvaj',5,38,19,66],sentry:['Goblinski stražar',7,56,25,93],stone:['Kamniti ajd',12,139,41,182],
    frost:['Ledeni ajd',15,191,49,265]
  };
  const packs=[['pack','wolf',31,109],['sentry','goblin',116,36],['sentry','goblin',131,55],['stone','caveTroll',233,69],
    ['stone','caveTroll',222,98],['frost','mountainTroll',149,18],['frost','mountainTroll',123,13],
    ['pack','wolf',89,164],['pack','wolf',139,212],['sentry','goblin',175,179],['pack','wolf',231,225],
    ['sentry','goblin',258,196],['pack','wolf',334,228],['stone','caveTroll',377,119],
    ['pack','wolf',448,134],['pack','wolf',357,85],['frost','mountainTroll',371,35],
    ['frost','mountainTroll',429,34],['pack','wolf',349,17],['pack','wolf',274,43],['stone','caveTroll',391,58],['pack','wolf',448,50],['frost','mountainTroll',318,64],['pack','wolf',164,197],['sentry','goblin',217,219]];
  function tune(e,variant){
    const row=beasts[variant||e.id]||beasts[e.type];if(!row||e.passive)return e;
    const [name,level,hp,force,xp]=row;
    Object.assign(e,{name:e.name||name,level,hp,max:hp,force,xp,variant});
    return e
  }
  const grade=l=>l>=15?4:l>=12?3:l>=8?2:l>=4?1:0;
  function damage(n,e,guard){
    if(!e?.level)return max(1,n-guard);
    const gap=min(7,max(0,e.level-s().level-1)),factor=[.63,1,1.39][s().settings.difficulty];
    const hit=(e.force+(n>=20?4:0))*factor*(1+gap*.063);
    return max(1,round(max(hit*.26,hit-guard)))
  }
  function strike(power){return max(1,round(power*[1.23,1,.87][s().settings.difficulty]))}
  function forgeDrop(e,drops){
    if(!e.level)return;
    const unique=e.elite||e.type==='boss',heavy=e.type.includes('Troll');
    if(e.type==='wolf'&&!drops.some(o=>o.item==='hide'))drops.push({item:'hide',n:1});
    if(e.type==='goblin'&&!drops.some(o=>o.item==='scrap'))drops.push({item:'scrap',n:1});
    if(unique||heavy||e.variant||e.level>1&&Math.random()<.30){
      const pool=pools[grade(e.level)];
      const list=pool.filter(k=>!s().inventory[k]&&!s().cabin.chest[k]);
      const picks=list.length?list:pool;
      drops.push({item:picks[Math.floor(Math.random()*picks.length)],n:1})
    }
    if(!unique&&!e.id.startsWith('event'))s().cleared[e.id]=ops.clock()+135
  }
  // Save permanent story finds in a separate pouch. A backpack slot holds one stack.
  const special=new Set(['coin','pick','axe','sword','kresnikShield','banner','bell','thunderRune','waterPearl','flameCharm',
    'wood','mushroom','ore','berry','scrap','flower','bread','herbStew']);
  const cap=20,slots=()=>Object.keys(s().inventory).filter(k=>!special.has(k)&&s().inventory[k]>0).length;
  function space(k,quiet=false){
    if(special.has(k)||s().inventory[k]>0||slots()<cap)return true;
    if(!quiet)notify('Nahrbtnik je poln. Odloži predmet ali ga spravi doma.');
    return false
  }
  const worn=k=>[s().weapon,s().armor,s().shield].includes(k);
  function grant(k,n=1){
    const inv=s().inventory;
    if(space(k,true))inv[k]=(inv[k]||0)+n;
    else{
      const bag=s().cabin.chest;bag[k]=(bag[k]||0)+n;
      notify('Nagrada je shranjena v tvoji domači skrinji.')
    }
  }
  function match(job){
    const bag=s().inventory,preset=s().kits[job];
    const best=stat=>Object.keys(bag).filter(k=>ready(k)&&items[k][stat]&&!items[k].shield&&role(items[k])===job)
      .sort((a,b)=>items[b][stat]-items[a][stat])[0];
    const weapon=best('weapon'),armor=best('armor');
    const shield=job==='war'?['sunShield','oakShield','kresnikShield'].find(ready):null;
    if(preset&&ready(preset.weapon)&&items[preset.weapon].weapon&&role(items[preset.weapon])===job&&
      (!preset.armor||ready(preset.armor)&&items[preset.armor].armor&&!items[preset.armor].shield)&&
      (!preset.shield||ready(preset.shield)&&items[preset.shield].shield))return preset;
    return {weapon,armor:armor||null,shield}
  }
  function kits(){
    toolHud();
    const a=s(),box=$('kits'),as=role(items[a.weapon]);
    box.innerHTML='<header><b>Oprave</b><span>'+slots()+' / '+cap+' mest</span></header><div>'+
      Object.entries(jobs).map(([id,label])=>{
        const kit=match(id),on=a.weapon===kit.weapon&&a.armor===kit.armor&&a.shield===kit.shield;
        return '<button data-wearkit="'+id+'" aria-pressed="'+on+'" title="'+[kit.weapon,kit.armor,kit.shield].filter(Boolean).map(k=>items[k].name).join(' · ')+'">'+label+'</button>'
      }).join('')+'</div><section class="kit-save"><button data-keep>Shrani · '+jobs[as]+'</button><button data-best>Samodejna izbira</button></section>'+
      '<small>Kovanci, zaloge za pot in naloge ter začetna oprema imajo svoj prostor.</small>';
    box.onclick=e=>{
      const b=e.target.closest('button');if(!b)return;
      if(b.hasAttribute('data-keep')){
        a.kits[as]={weapon:a.weapon,armor:a.armor,shield:a.shield};notify('Oprava shranjena · '+jobs[as])
      }else if(b.hasAttribute('data-best')){delete a.kits[as];Object.assign(a,match(as));notify('Najboljša razpoložljiva oprava · '+jobs[as])}
      else{
        const id=b.dataset.wearkit,kit=match(id);
        if(!kit.weapon){notify('Pri Bogdani v Kresnikovem poišči '+(id==='mage'?'palico.':'lok.'));return}
        Object.assign(a,kit);notify(jobs[id]+' · '+items[kit.weapon].name)
      }
      p().tool=null;toolHud();clear();GameAudio.play('ui');refresh();save()
    }
  }
  function discard(k){
    if(special.has(k)||worn(k)&&s().inventory[k]===1||s().scene!=='world'||s().ride)return;
    const b=document.createElement('button');b.textContent='Odloži';
    b.onclick=()=>{
      if(!s().inventory[k]||worn(k)&&s().inventory[k]===1)return;
      s().inventory[k]--;G.loot.push({id:'bag-'+(++s().dropId),item:k,n:1,x:s().x,y:s().y,scene:'world',bob:0});
      refresh();save()
    };$('itemDetail').prepend(b)
  }
  function drawSword(){
    if(!ops.control()||s().ride)return;
    const a=s(),current=items[a.weapon];
    // Keep an explicitly equipped sword. From bow or staff, honour the warrior preset.
    const blade=ready(a.weapon)&&current.weapon&&role(current)==='war'?a.weapon:match('war').weapon||'sword';
    ops.stop();p().tool=null;a.weapon=blade;
    toolHud();GameAudio.play('ui');ops.nearest();refresh();save();notify(items[blade].name)
  }
  $('quickSword').onclick=drawSword;
  function toolHud(){
    $('quickSword').setAttribute('aria-pressed',String(!p().tool&&!!items[s().weapon]?.weapon&&role(items[s().weapon])==='war'));
    for(const [id,k] of [['quickPick','rock'],['quickAxe','tree']])$(id).setAttribute('aria-pressed',p().tool===k)
  }
  function tool(kind){
    if(!ops.control()||s().ride||s().scene!=='world')return;
    const next=p().tool===kind?null:kind,en=Dolina.i18n.en;
    if(next&&(ops.threat()||p().attack)){notify('Najprej končaj boj.');return}
    ops.stop();p().tool=next;p().lock=null;toolHud();GameAudio.play('ui');
    notify(next?(next==='rock'?'Kramp':'Sekira')+(en?' · Hold ':' · Drži ')+key('e')+'    '+key('1')+(en?' · Sword':' · Meč'):items[s().weapon]?.name||'Meč');
    ops.nearest()
  }
  $('quickPick').onclick=()=>tool('rock');$('quickAxe').onclick=()=>tool('tree');
  function disarm(){if(p().tool){p().tool=null;toolHud()}}
  let cache='',rows=[];
  const category=k=>k==='coin'?0:k==='bones'?2:1;
  function list(choices,winner){
    rows=choices.filter(t=>t.kind==='loot');
    const box=$('groundLoot');
    if(!rows.length||!ops.control()){box.hidden=true;cache='';return}
    const stamp=rows.map(({o})=>o.item+':'+o.n+(winner?.o===o?'*':'')).join('|')+':'+slots();
    if(cache===stamp&&!box.hidden)return;
    cache=stamp;box.hidden=false;
    const groups=['Bakrenci','Predmeti','Kosti'];
    box.innerHTML='<header>Plen <small>'+key('e')+' · vzemi　'+key('tab')+' · izberi</small></header>'+
      groups.map((name,i)=>{
        const group=rows.filter(({o})=>category(o.item)===i);
        if(!group.length)return '';
        return '<section><h4>'+name+'</h4>'+group.map(r=>{
          const {o}=r,d=items[o.item];
          return '<button data-loot="'+rows.indexOf(r)+'" aria-pressed="'+(winner?.o===o)+'" '+(i&&rows.some(l=>l.o.item==='coin')?'disabled':'')+'><i>'+d.icon+'</i><span>'+d.name+(d.level?' · R'+d.level:'')+'</span><b>×'+o.n+'</b></button>'
        }).join('')+'</section>'
      }).join('')+'<div class="loot-count">'+slots()+' / '+cap+' mest</div>'
  }
  $('groundLoot').onclick=e=>{
    const b=e.target.closest('[data-loot]');if(!b||b.disabled||!ops.control())return;
    const o=rows[+b.dataset.loot]?.o;
    if(o&&!o.taken&&hypot(s().x-o.x,s().y-o.y)<59)pickup(o)
  };
  function pickup(o){
    if(!o||o.taken||!ops.control())return;
    const coins=rows.filter(t=>t.o.item==='coin'&&!t.o.taken).map(t=>t.o);
    if(coins.length){
      const first=coins[0];first.n=coins.reduce((n,k)=>n+k.n,0);for(const k of coins.slice(1))k.taken=true;
      ops.take(first)
    }else if(space(o.item))ops.take(o);
    ops.nearest()
  }

  const spot=(id,name,x,z,shape)=>({id,name,x:x*T,y:z*T,shape,custom:true});
  const lots=[spot('jasna','Jasna jasa',17,79,'plot'),spot('gabra','Pod gabri',78,86,'plot'),spot('tisa','Pri tisi',218,58,'plot')];
  const home=()=>lots.find(o=>s().cabin.plot===o.id);
  const own=o=>o.id===s().cabin.plot&&s().cabin.built;
  const room={id:'hearthHome',home:true,style:0,name:'Kresnikova koča'};
  const inside=[spot('vault','Domača skrinja',13.64,9.08),spot('fireplace','Sedi ob ognju',19.22,10.05),
    spot('bed','Prespi do jutra',12.22,9.68),spot('prayer','Moli pri znamenju',16.5,9),spot('song','Izberi glasbo',18.14,12.9)];
  const places=[...lots,spot('trail','Sled v blatu',19,64,'trail'),spot('rescue','Lumi',24,73,'dog')];
  const dogStory={id:'lumi',name:'Po sledeh v blatu',reward:25,skill:'spirit',path:[
    ['iva','V Jelševi vasi vprašaj Živano za Lumija','Moj hrt Lumi je med nevihto pobegnil. Poišči njegove sledi v blatu na južnem robu vasi.'],
    ['trail','Preglej odtise južno od vasi','V blatu je košček Lumijeve rdeče ovratnice. Na jugovzhodu slišiš cviljenje. Preveri trnje pod bukvami.'],
    ['rescue','Reši Lumija iz trnja','Odmakneš trnje in Lumi skoči na prosto. Steče domov. Vrni se k Živani po njegovo ovratnico.'],
    ['iva','Vzemi Lumijevo ovratnico pri Živani','Odkar si ga rešil, te čaka na pragu. Vzemi ovratnico. Lumi te bo spremljal in ti pomagal v boju.']
  ]};
  const dogActive=()=>s().tales.lumi>=dogStory.path.length;
  const eligible=o=>o.shape==='plot'?!s().cabin.plot||s().cabin.plot===o.id:
    o.shape==='dog'?s().tales.lumi===2:o.shape==='trail'?s().tales.lumi===1:true;
  const plotLabel=o=>own(o)?'Vstopi v domačo kočo':s().cabin.plot?'Zgradi kočo':'Oglej si parcelo · '+o.name;
  const cost={wood:12,ore:4};
  function plotJournal(row){
    const cabin=s().cabin;
    return '<h3>Lasten dom</h3>'+lots.filter(eligible).map(o=>row(o.id,own(o)?'Domača koča · '+o.name:o.name,
      own(o)?'Skrinja, počitek, glasba in molitev':(cabin.plot?'Tvoja parcela':'Gozdna parcela')+' · '+min(12,s().inventory.wood)+'/12 lesa · '+min(4,s().inventory.ore)+'/4 rude',false,s().track===o.id)).join('')
  }
  const dialog=document.createElement('dialog');dialog.id='hutPanel';
  document.body.append(dialog);
  dialog.addEventListener('close',clear);
  function close(){dialog.close();clear();ops.nearest()}
  function panel(title,content,action){
    clear();dialog.innerHTML='<header><small>DOMAČE OGNJIŠČE</small><button data-act="close">Zapri ×</button></header><h2>'+title+'</h2>'+content;
    dialog.onclick=e=>{
      const b=e.target.closest('button');if(!b||b.disabled)return;
      if(b.dataset.act==='close')close();else action(b.dataset.act)
    };
    if(!dialog.open)dialog.showModal()
  }
  const button=(act,txt,disabled=false)=>'<button data-act="'+act+'" '+(disabled?'disabled':'')+'>'+txt+'</button>';
  function reserve(){
    const a=s(),q=a.quest;
    return q===4?{ore:3,berry:5}:q===15?{ore:5,scrap:3}:q===22?{wood:3,mushroom:4}:q===12?{flower:6}:{}
  }
  function free(k){return max(0,(s().inventory[k]||0)-max(reserve()[k]||0,worn(k)?1:0))}
  function plot(o){
    const a=s(),h=a.cabin;
    if(own(o)){a.track=null;disarm();clear();ops.enter(room);return}
    const picked=h.plot===o.id,ready=Object.entries(cost).every(([k,n])=>free(k)>=n);
    panel(o.name,'<p>'+(picked?'Na tej jasi lahko zgradiš svojo kočo.':'Obišči vse tri jase ali izberi to. Dokler ne zgradiš koče, lahko izbiro spremeniš.')+'</p>'+
      '<div class="hut-cost"><span>Les <b>'+free('wood')+' / 12</b></span><span>Ruda <b>'+free('ore')+' / 4</b></span></div>'+
      '<p>S tipko '+key('5')+' izberi kramp ali s '+key('6')+' sekiro. Ob skali ali drevesu drži '+key('e')+'. Sestavine za oddajo nalog so prihranjene.</p>'+
      (picked?button('build','Zgradi kočo',!ready)+button('reset','Opusti parcelo'):button('pick','Izberi parcelo')),act=>{
      if(h.built)return;
      if(act==='pick'&&!h.plot){h.plot=o.id;a.track=o.id;refresh();save();plot(o);return}
      if(act==='reset'){h.plot=null;a.track=null}
      if(act==='build'&&h.plot===o.id&&Object.entries(cost).every(([k,n])=>free(k)>=n)){
        for(const [k,n] of Object.entries(cost))a.inventory[k]-=n;
        h.built=true;a.track=null;a.x=o.x;a.y=o.y+.86*T;a.dir=-PI/2;
        GameAudio.play('timber');ops.emit(o.x,o.y,'#d7ad69',28);
        ops.ceremony('DOMAČE OGNJIŠČE',o.name,'Koča stoji. Pri vratih pritisni '+key('e')+' in vstopi. V skrinji lahko pustiš, kar je pretežko za pot.','Poglej kočo')
      }
      close();refresh();save()
    })
  }
  function vault(){
    const bag=s().inventory,box=s().cabin.chest;
    const column=(from,title,put)=>{
      let html='';
      for(const [k,n] of Object.entries(from)){
        if(!n||!items[k]||['coin','axe','pick','sword','kresnikShield','bell','waterPearl','banner','thunderRune'].includes(k))continue;
        const count=put?free(k):n;
        html+='<div class="stock-line"><span>'+items[k].name+' ×'+n+'</span>'+
          button((put?'p':'g')+':'+k,put?'Shrani':'Vzemi',!count||(!put&&!space(k,true)))+(count>1?button((put?'p':'g')+':'+k+':all','Vse'):'')+'</div>'
      }
      return '<section><h3>'+title+'</h3>'+(html||'<p>Prazno</p>')+'</section>'
    };
    const top=dialog.scrollTop;
    panel('Domača skrinja','<p>Oprema, ki jo nosiš, in pripravljene daritve ostanejo pri tebi.</p><div class="stock">'+column(bag,'Nahrbtnik · '+slots()+'/'+cap,true)+column(box,'V koči',false)+'</div>',act=>{
      const [dir,k,all]=act.split(':'),put=dir==='p',from=put?bag:box,to=put?box:bag;
      const n=put?free(k):box[k];if(!items[k]||!n||!put&&!space(k))return;
      const amount=all?n:1;from[k]-=amount;to[k]=(to[k]||0)+amount;
      GameAudio.play('paper');refresh();save();vault()
    });dialog.scrollTop=top
  }
  const music={forest:'Čarovnija Belega gaja',village:'Stari trg pod Jelšo',river:'Pot ob Šepetalki',marsh:'Sanje pod močvirjem',mountain:'Klic Sivih zob'};
  function songs(){
    panel('Pesem ob ognju','<div class="songs">'+Object.entries(music).map(([k,v])=>button(k,(k===s().cabin.music?'♫  ':'')+v)).join('')+'</div>',id=>{
      if(!music[id])return;
      if($('soundBtn').textContent!=='♫')$('soundBtn').click();
      s().cabin.music=id;$('trackName').textContent=GameAudio.setRegion(id);
      save();close();notify('♫ '+music[id])
    })
  }
  function sleep(){
    const a=s(),hero=p();clear();
    a.hp=a.maxHp;a.mana=100;hero.cooldown=hero.dew=0;
    $('spellCount').textContent=$('dewCount').textContent='';
    a.playtime+=((6.5-G.hour+24)%24||24)*10;
    GameAudio.play('heal');refresh();save();
    notify('Svita se. Življenje in mana sta obnovljena.');
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      $('stage').animate([{opacity:1},{opacity:.04,offset:.34},{opacity:.04,offset:.54},{opacity:1}],{duration:940})
  }
  function roomTarget(base){
    if(s().scene!==room.id)return base;
    let t=base?.kind==='exit'?base:null,d=57;
    for(const o of inside){
      const q=hypot(s().x-o.x,s().y-o.y);
      if(q<d||!t&&o.id==='fireplace'&&q<78){d=q;t={kind:'home',label:o.name,o}}
    }
    return t
  }
  function stand(){
    if(!p().sitting)return;
    p().sitting=false;s().y=10.36*T;clear();$('sitHint').hidden=true
  }
  function use(t){
    if(!t)return false;
    if(t.o?.shape==='plot'){plot(t.o);return true}
    if(t.kind!=='home')return false;
    const a=s(),id=t.o.id;clear();
    if(id==='vault')vault();
    if(id==='song')songs();
    if(id==='fireplace'){
      p().sitting=true;a.x=19.22*T;a.y=11.4*T;a.dir=-PI/2;
      $('sitHint').textContent=key('e')+'  Vstani     ·     ♫  Glasba';$('sitHint').hidden=false;
      GameAudio.play('hearth')
    }
    if(id==='bed'){sleep();return true}
    if(id==='prayer'){
      if(a.prayer>0)notify('Blagoslov že varuje tvoj korak.');
      else{a.prayer=3;GameAudio.play('quest');notify('Blagoslov doma · naslednji trije udarci povzročijo pol manj škode.')}
    }
    refresh();save();return true
  }
  $('stage').insertAdjacentHTML('beforeend','<button id="sitHint" hidden></button>');
  $('sitHint').onclick=songs;
  let dog=null,checkAt=0;
  function reset(){
    const a=s();dog=null;checkAt=0;rows=[];cache='';$('groundLoot').hidden=$('sitHint').hidden=true;
    if(dialog.open)dialog.close();toolHud();
    a.settings.difficulty=[0,1,2].includes(a.settings.difficulty)?a.settings.difficulty:1;
    a.cabin??={};a.cabin.chest??={};a.cabin.music??='forest';a.cleared??={};a.kits??={};a.dropId??=0;
    for(const k of ['weapon','armor','shield'])if(a[k]&&!ready(a[k]))a[k]=k==='weapon'?'sword':null;
    for(const [variant,type,x,z] of packs)G.enemies.push(tune(ops.enemy(type,x,z,'wild-'+x+'-'+z),variant));
    for(const e of G.enemies){
      tune(e,e.variant);e.spawnX=e.x;e.spawnY=e.y;
      if(a.cleared[e.id]>ops.clock())e.dead=true
    }
    if(a.scene===room.id&&!home())Object.assign(a,G.camp,{scene:'world'})
  }
  function update(dt,last){
    const a=s(),now=ops.clock(),hero=p();
    if(a.ride||a.scene!=='world')disarm();
    if(hero.sitting&&a.scene===room.id){
      const prior=a.hp;a.hp=min(a.maxHp,a.hp+dt*4);
      if(Math.ceil(a.hp)!==Math.ceil(prior))refresh()
    }
    if(a.scene==='world'&&last&&now>=checkAt){
      for(let i=G.loot.length-1;i>=0;i--){const o=G.loot[i];if(o.taken||o.expires&&o.expires<=now)G.loot.splice(i,1)}
      checkAt=now+1;
      for(const e of G.enemies){
        if(!e.dead||!a.cleared[e.id]||a.cleared[e.id]>now||hypot(a.x-e.spawnX,a.y-e.spawnY)<490||blocked(e.spawnX,e.spawnY,7))continue;
        Object.assign(e,{dead:false,x:e.spawnX,y:e.spawnY,hp:e.max,attack:0,hit:0,opening:0,parried:false,pulse:0,wind:0,prepare:0});delete a.cleared[e.id]
      }
    }
    if(a.scene!=='world'&&a.scene!==room.id||a.ride||!dogActive()||a.hp<=0){dog=null;return}
    if(G.dialogue)return;
    const inside=a.scene===room.id;
    if(!dog||hypot(a.x-dog.x,a.y-dog.y)>400){
      dog={x:a.x,y:a.y,rot:PI/2-a.dir,walk:0,v:0,cd:.5,hit:0,wait:0};
      for(let j=0;j<12;j++){
        const angle=a.dir+2+j*PI/6,x=a.x+cos(angle)*45,y=a.y+sin(angle)*45;
        if(!blocked(x,y,7)){dog.x=x;dog.y=y;break}
      }
    }
    const d=dog;d.cd-=dt;d.hit=max(0,d.hit-dt);
    const enemy=inside?null:ops.threat();
    const target=enemy||(!inside&&hero.lock&&!hero.lock.dead&&hypot(a.x-hero.lock.x,a.y-hero.lock.y)<168?hero.lock:null);
    const direction=a.dir+PI+1.35*sin(now*.41)+.39*sin(now*.97);
    const dist=inside?41:55+23*sin(now*.83);
    const x=target?target.x:a.x+cos(direction)*dist,y=target?target.y:a.y+sin(direction)*dist;
    const dx=x-d.x,dy=y-d.y,length=hypot(dx,dy),angle=Math.atan2(dy,dx);
    const face=PI/2-angle;
    d.rot+=Math.atan2(sin(face-d.rot),cos(face-d.rot))*min(1,dt*11);
    const gap=hypot(a.x-d.x,a.y-d.y);
    const step=min(max(0,length-(target?23:9)),dt*(target?236:gap>88?213:inside?69:102));
    let moved=0;
    if(step>.05){
      for(const offset of [0,.62,-.62,1.26,-1.26]){
        const u=d.x+cos(angle+offset)*step,v=d.y+sin(angle+offset)*step;
        if(blocked(u,v,6)||!inside&&ops.cliff(d.x/T,d.y/T,u/T,v/T))continue;
        d.x=u;d.y=v;moved=step;break
      }
    }
    d.walk+=moved*.13;d.v+=(min(1,moved/(dt*83+.001))-d.v)*min(1,dt*12);
    if(target&&length<35&&d.cd<=0){
      for(let j=1;j<5;j++)if(blocked(d.x+dx*j/5,d.y+dy*j/5,3))return;
      d.cd=1.38;d.hit=.31;
      const n=2+Math.floor(a.level/3);target.hp-=n;target.hit=.18;
      GameAudio.play('lumi');ops.float('Lumi  −'+n,target.x,target.y-16,'#a1f2c9');
      if(target.hp<=0)ops.kill(target)
    }
  }
  $('bestiary').insertAdjacentHTML('afterbegin','<section class="field-guide"><h3>Priporočena raven</h3>'+
    Object.values(beasts).sort((a,b)=>a[1]-b[1]).map(([name,l,hp])=>'<div><b>'+l+'</b><span>'+name+'</span><small>'+hp+' življenja</small></div>').join('')+
    '<p>Močnejša oprema se odklene na 4., 8., 12. in 15. ravni. Troli in poglavarji vedno pustijo kos opreme. Nove oprave lahko izdelaš tudi sam.</p></section>');
  return {damage,strike,difficulty,tune,forgeDrop,recipes,kits,discard,grant,space,free,reserve,slots,
    drawSword,tool,disarm,category,list,pickup,reset,update,home,lots,own,room,inside,places,dogStory,eligible,plotLabel,plotJournal,
    get dog(){return dog},use,sleep,roomTarget,stand,get open(){return dialog.open},close}
};
