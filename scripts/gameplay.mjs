// Playwright integration test. Only this browser's script response gets a test adapter.
// Start the static site first. Override the URL with MAH_URL if needed.
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const browser=await chromium.launch({headless:true,executablePath:process.env.MAH_CHROMIUM||undefined,
  args:['--enable-unsafe-swiftshader']});
const url=process.env.MAH_URL||'http://127.0.0.1:8123/index.html';
const src=readFileSync(new URL('../js/game.js',import.meta.url),'utf8');
const errors=[];
const setup=async(page,webgl=true,entry=url)=>{
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',e=>{if(e.type()==='error'&&!(e.text().includes('WebGL')&&!webgl))errors.push(e.text().slice(-300))});
  await page.addInitScript(active=>{
    localStorage.setItem('mah-graphics','eco');
    if(!active){
      const ctx=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(k,...args){return k.startsWith('webgl')?null:ctx.call(this,k,...args)}
    }
  },webgl);
  await page.route('**/js/game.js',route=>route.fulfill({contentType:'application/javascript',body:
    src.replace('load();buildWorld();', 'window.test={game,indexResource,endDialogue(){dialogue=null},get view(){return view},saveSlot,loadSlot,nearest,interact,applyAction,solidAt,mazeReachable,attackHit,kill,setWeather,shops,save,updatePlayer,updateEnemies,update,updateUI,startNew};load();buildWorld();')
  }));
  await page.goto(entry);
  await page.waitForSelector('#mainMenu:not(.hidden)',{timeout:45000});
};
try{
  const p=await browser.newPage({viewport:{width:720,height:460}});
  await setup(p);
  assert(await p.evaluate(()=>window.mahGraphics?.stats().textures>12),'WebGL scene did not load '+errors);
  await p.click('#settingsBtn');
  assert.equal(await p.inputValue('.display-controls select'),'eco');
  const tiers=await p.evaluate(()=>{
    const sel=document.querySelector('.display-controls select'),{game,view}=window.test;
    const {x,y}=game.state,frames=[];
    let now=performance.now();
    const float=!!document.getElementById('valley').getContext('webgl2').getExtension('EXT_color_buffer_float');
    for(const [mode,u,v] of [['high',53,49],['high',17,57],['medium',17,57],['native',17,57],['eco',17,57]]){
      if(sel.value!==mode){sel.value=mode;sel.dispatchEvent(new Event('change'))}
      game.state.x=u*32;game.state.y=v*32;
      view.draw(now+=200,.016);
      frames.push(view.stats());
    }
    game.state.x=x;game.state.y=y;
    return {frames,float}
  });
  assert.deepEqual(tiers.frames.map(f=>f.reflections),[true,false,false,false,false]);
  assert.deepEqual(tiers.frames.map(f=>f.hdr),[tiers.float,tiers.float,false,false,false]);
  assert.deepEqual(tiers.frames.map(f=>f.quality),['Visoko','Visoko','Uravnoteženo','Native','Varčno']);
  assert.deepEqual(tiers.frames[3].size,await p.evaluate(()=>{const stage=document.getElementById('stage');return [stage.clientWidth,stage.clientHeight].map(x=>Math.round(x*devicePixelRatio))}));
  assert(tiers.frames.every(f=>f.triangles>100));
  assert(tiers.frames.every(f=>[0,10,14,20].includes(f.shaftSamples)),'canopy light follows view and tier budget');
  console.log('PASS quality changes, optional HDR and water reflections');
  await p.click('#panelClose');
  await p.click('#continueBtn');
  await p.waitForFunction(()=>!document.body.classList.contains('at-menu'));
  // Drive the real keyboard and pointer listeners inside one frame so even a
  // slow software renderer cannot skip the impact or the recovery.
  const inputChecks=await p.evaluate(()=>{
    const {game:g,view,updatePlayer,nearest}=test,s=g.state,p=g.player;
    const {x,y,dir}=s,enemy=g.enemies.find(e=>e.type==='goblin'&&!e.dead),old={...enemy};
    let now=performance.now();
    const key=(k,down)=>window.dispatchEvent(new KeyboardEvent(down?'keydown':'keyup',{key:k,cancelable:true}));
    const tap=k=>{key(k,true);key(k,false)};
    const point=(type,button=0)=>document.querySelector('#valley').dispatchEvent(new PointerEvent(type,{bubbles:true,button,pointerType:'mouse'}));
    const tick=n=>{for(let i=0;i<n;i++)updatePlayer(.01)};
    const check=(v,why)=>{if(!v)throw Error(why)};
    const draw=()=>view.draw(now+=200,.016);
    const behind=()=>Math.abs(Math.cos(view.yaw()+s.dir+Math.PI/2)-1)<.036;
    draw();check(behind(),'initial camera');
    key('d',true);tick(18);key('d',false);draw();
    check(Math.sin(s.dir-dir)>.999&&Math.cos(view.yaw()+dir+Math.PI/2)>.999&&Math.hypot(s.x-x,s.y-y)>22&&Math.abs((s.x-x)*Math.cos(dir)+(s.y-y)*Math.sin(dir))<.02,'strafe right without drift');
    key('a',true);tick(18);key('a',false);
    check(Math.sin(s.dir-dir)<-.999&&Math.hypot(s.x-x,s.y-y)<.1,'turn and return with left');
    key('w',true);key('d',true);tick(15);key('w',false);key('d',false);
    check(Math.abs(Math.hypot(s.x-x,s.y-y)-23.1)<.01&&Math.cos(s.dir-dir-Math.PI/4)>.999,'diagonal speed and yaw');
    Object.assign(s,{x,y,dir});view.centre();draw();
    tap('i');document.querySelector('[data-tab="bestiary"]').click();tap('i');
    check(view.bagOpen()&&document.getElementById('bag').classList.contains('active'),'return to bag');tap('i');
    document.getElementById('questReward').classList.remove('hidden');tap('e');
    check(document.getElementById('questReward').classList.contains('hidden')&&!g.dialogue,'confirm reward');
    check(!g.adventure.dog,'quest must precede Lumi');
    const beforeOrbit=s.dir;
    key('arrowleft',true);for(let n=0;n<6;n++)view.draw(now+=280,.28);key('arrowleft',false);
    const orbit=view.yaw();draw();
    check(s.dir===beforeOrbit&&Math.abs(view.yaw()-orbit)<.001&&Math.cos(orbit+s.dir+Math.PI/2)<-.99,'fixed front orbit');
    tap('r');draw();check(behind(),'reset orbit');
    const heading=s.dir;
    key('s',true);tick(3);key('s',false);draw();
    check(Math.cos(s.dir-heading)<-.999&&Math.cos(view.yaw()+heading+Math.PI/2)>.999&&s.y>y,'reverse turns actor only');
    Object.assign(s,{x,y,dir});view.centre();
    key('w',true);tick(3);key('w',false);
    const walk=Math.hypot(s.x-x,s.y-y);
    Object.assign(s,{x,y,dir});view.centre();tap('c');tick(22);draw();
    check(p.crouched&&p.stance>.95&&behind(),'crouch');
    key('w',true);tick(3);key('w',false);
    check(Math.abs(Math.hypot(s.x-x,s.y-y)/walk-.46)<.001,'crouched movement');
    tap('c');tick(30);check(!p.crouched&&p.stance<.01,'stand');
    Object.assign(s,{x,y,dir});view.centre();
    Object.assign(enemy,{x:x+39*Math.cos(dir),y:y+39*Math.sin(dir),hp:20,maxHp:20,hit:0});
    point('pointerdown',2);check(!p.attack,'right click');
    tap(' ');tick(31);check(p.jumpHeight>.91&&!p.attack,'jump');draw();tick(39);check(!p.jumpHeight,'landing');
    tap('i');
    const filter=name=>[...document.querySelectorAll('#bagTabs button')].find(el=>el.textContent===name).click();
    filter('Hrana');
    check(document.querySelector('#inventory [data-item="mushroom"]').textContent.includes('+35')&&
      !document.querySelector('#inventory [data-item="sword"]'),'food card and filter');
    filter('Vse');tap('i');
    s.hp=65;tap('2');check(s.hp===100&&!s.inventory.mushroom,'quick food');s.inventory.mushroom=1;
    for(const k of ['f','mouse']){
      const hp=enemy.hp;
      if(k==='mouse'){point('pointerdown');point('pointerup')}else tap(k);
      check(p.attack>0,'attack '+k);tick(7);check(enemy.hp===hp,'windup');tick(6);draw();
      check(enemy.hp===hp-1&&p.attackHit&&enemy.hit>0,'impact '+k);
      tick(15);check(!p.attack&&enemy.hp===hp-1,'single hit '+k)
    }
    key('f',true);tick(15);const side=p.swingSide;tick(24);draw();key('f',false);
    check(p.swingSide===-side&&enemy.hp===16,'repeat on hold');tick(40);
    // Start mining in peace. A hostile entering reach must cancel the hit
    // and a held E, even without a counterattack or a damage event.
    const threatPos={x:enemy.x,y:enemy.y};enemy.x=x+155;
    const tree={x:x+2,y:y-34,id:'qaTree',type:'tree',hp:4,max:4};
    const ore={x:x+28,y:y-27,id:'qaOre',type:'rock',hp:4,max:4};
    test.indexResource(tree);test.indexResource(ore);nearest();
    tap('e');tick(22);check(!p.action&&ore.hp===4&&tree.hp===4&&g.target?.kind!=='resource','no work without a tool');
    tap('5');tap('5');check(!p.tool&&s.weapon==='sword','toggle off pickaxe');
    tap('5');tap('1');check(!p.tool&&s.weapon==='sword','weapon shortcut');
    s.inventory.yewBow=1;s.weapon='yewBow';tap('1');check(s.weapon==='sword','switch from bow to sword');delete s.inventory.yewBow;
    tap('6');check(g.target?.o===tree&&g.travelChoices===1,'axe filters ore');
    tap('5');check(g.target?.o===ore,'pick filters trees');
    key('e',true);tick(13);nearest();
    check(p.action?.o===ore&&p.action.type==='mine','locked work');
    const beforeHit=enemy.hp;
    Object.assign(enemy,threatPos);tick(40);nearest();
    check(!p.action&&!g.keys.e&&g.target?.kind==='fight'&&ore.hp===4&&tree.hp===4,'enemy interrupts held mining');
    check(enemy.hp===beforeHit,'no automatic counterattack');
    key('e',false);tap('e');tick(43);
    check(enemy.hp===beforeHit-1&&ore.hp===4&&tree.hp===4,'fight has priority over work');
    enemy.x=x+155;s.dir=dir;nearest();tick(75);check(!p.action&&ore.hp===4,'work does not resume');
    tap('6');key('e',true);tick(13);check(p.action?.o===tree&&s.dir===dir,'fresh chop, steady camera');
    Object.assign(enemy,threatPos);tap('f');tick(43);key('e',false);
    check(!p.action&&enemy.hp===beforeHit-2&&tree.hp===4,'attack interrupts chopping');
    Object.assign(enemy,{x:tree.x,y:tree.y-56,speed:45,attack:10});
    for(let i=0;i<118;i++){
      test.updateEnemies(.01);
      check(Math.hypot(enemy.x-tree.x,enemy.y-tree.y)>=19.99,'enemy clips trunk')
    }
    const wallet=s.inventory.coin,oldBones=s.inventory.bones,look=s.dir;
    enemy.x=x+155;
    for(const item of ['bones','scrap','coin','coin'])g.loot.push({x:x-5,y:y-12,n:1,item,bob:0,scene:'world'});
    nearest();tap('e');check(s.inventory.coin===wallet+2&&s.inventory.bones===oldBones&&s.dir===look,'all nearby coins first, camera unchanged');
    check(g.target.o.item==='scrap','items before bones');tap('Tab');check(g.target.o.item==='bones','choose stack');tap('e');
    check(s.inventory.bones===oldBones+1&&ore.hp===4&&tree.hp===4,'selective loot');
    g.loot.length=0;s.inventory.coin=wallet;s.inventory.bones=oldBones;
    s.harvested[tree.id]=s.harvested[ore.id]=1;nearest();
    check(view.wall(47,55.25,.25),'balcony rail is solid');
    // The sweep must stop at a fence on foot, then clear it on the same heading.
    Object.assign(enemy,old);
    Object.assign(s,{x:18.54*32,y:53.13*32,dir:-Math.PI/2});view.centre();
    key('w',true);tick(29);check(s.y>52*32,'rail on foot');
    tap(' ');tick(70);key('w',false);check(s.y<51.6*32&&!test.solidAt(s.x,s.y),'vault');
    Object.assign(s,{x:17*32,y:59*32,dir:-Math.PI/2});view.centre();
    Object.assign(enemy,{x:s.x,y:s.y-90,hp:100});
    s.weapon='starWand';tap('3');tap('3');draw();check(p.bolts.length===1&&s.mana===80,'magic cooldown and mana');
    tick(17);enemy.x+=29;draw();tick(33);check(enemy.hp===89,'magic tracks a moving foe');enemy.x-=29;
    tap('f');tick(60);check(enemy.hp===85,'wand damage');
    s.weapon='yewBow';s.dir=.07;tap('f');tick(8);
    check(!p.lock&&enemy.hp===85,'bow assist without hard lock');
    tick(52);check(enemy.hp===82,'arrow damage');
    s.weapon='sword';enemy.x=s.x;enemy.y=s.y-45;
    key('w',true);tick(41);key('w',false);
    check(s.y-enemy.y>=24&&s.y-enemy.y<27,'solid monster');
    enemy.x=s.x;enemy.y=s.y;test.update(.01);
    check(Math.hypot(s.x-enemy.x,s.y-enemy.y)>=23.9,'spawn overlap');
    test.attackHit();check(enemy.hp===81,'contact hit');
    const wasHp=s.hp;
    Object.assign(enemy,{x:s.x+29,y:s.y,passive:false,attack:0,speed:0});p.invuln=0;
    test.update(.01);test.update(.01);
    check(!p.lock&&enemy.wind>0&&s.hp===wasHp,'windup leaves camera free');tap('t');check(p.lock===enemy,'manual target');
    const beforeWait=enemy.hp;
    for(let i=0;i<96;i++)test.update(.01);
    check(p.lock===enemy&&enemy.hp===beforeWait,'no automatic damage while locked');
    tap('r');check(!p.lock,'unlock');s.hp=wasHp;p.invuln=0;p.release=0;
    Object.assign(enemy,{x:s.x+29,y:s.y,wind:.12,prepare:.49,aim:Math.PI,opening:0,attack:0,hit:0});
    s.mana=60;tap('Shift');draw();
    for(let i=0;i<14;i++){tick(1);test.updateEnemies(.01)}
    check(s.hp===wasHp&&enemy.parried&&enemy.opening>0&&s.mana>=66&&s.mana<67,'parry a telegraphed hit');
    tap('f');tick(14);check(!enemy.parried&&enemy.hp<=beforeWait-3,'counterattack bonus');
    tick(40);Object.assign(enemy,old);Object.assign(s,{x,y,dir});view.centre();view.reset();
    const npc=g.npcs.find(n=>n.id==='mira');
    s.x=npc.x;s.y=npc.y+20;nearest();
    check(document.getElementById('prompt').textContent.startsWith('E'),'interaction prompt');
    tap('e');check(g.dialogue,'talk');point('pointerdown');tap('f');tap(' ');
    check(!p.attack&&!g.keys.primary,'block attacks in dialogue');
    draw();const angle2=view.yaw();draw();check(Math.abs(view.yaw()-angle2)<.00001,'steady conversation');
    // End the test conversation without advancing quests.
    document.getElementById('dialogue').classList.add('hidden');
    test.endDialogue();
    Object.assign(s,{x,y,dir});view.centre();nearest();
    const pitch=view.stats().pitch;key('arrowdown',true);draw();key('arrowdown',false);
    check(view.stats().pitch>pitch,'tilt');
    const before=g.npcs.map(n=>[n.x,n.y]);for(let i=0;i<100;i++)test.update(.025);
    check(g.npcs.some((n,i)=>Math.hypot(n.x-before[i][0],n.y-before[i][1])>12),'walkers');
    tap('q');check(s.ride?.phase==='mount','summon');draw();tick(290);
    check(s.ride?.phase==='fly','flight');draw();
    const elite=g.enemies.find(n=>n.elite&&!n.dead),savedElite={...elite},beforeFlight=s.hp;
    Object.assign(elite,{x:s.x,y:s.y,special:.001});
    p.invuln=0;
    test.update(.01);
    check(s.hp===beforeFlight&&elite.special===.001,'ground effects must not hit Lintvern');
    Object.assign(elite,savedElite);
    key('w',true);key(' ',true);key('d',true);tick(67);draw();
    check(s.ride.height>15&&s.dir>dir&&Math.hypot(s.x-x,s.y-y)>122,'steering and climb');
    key('arrowleft',true);tick(10);draw();key('arrowleft',false);check(Math.abs(view.stats().orbit)>1,'orbit in flight');tap('r');
    key(' ',false);key('c',true);key('w',false);key('d',false);tick(80);key('c',false);
    check(s.ride.height<16,'descend');
    tick(110);const stopped=s.x;key('s',true);tick(38);key('s',false);
    check(s.ride.speed>=0&&Math.abs(s.x-stopped)<.1,'no reverse');tap('c');tick(22);
    check(s.ride.roll>.1,'roll');tick(94);
    const end={x:s.x,y:s.y};
    s.x=318*32;s.y=150*32;tap('q');
    check(s.ride?.phase==='fly','cannot land in the middle of the lake');
    Object.assign(s,end);tap('q');tick(134);
    check(!s.ride&&!test.solidAt(s.x,s.y),'safe landing');
    Object.assign(s,{x:88*32,y:10.6*32,dir:0,ride:{phase:'fly',height:37,absolute:true,speed:14.4,t:1,turn:0,climb:0}});
    key('w',true);
    for(let i=0;i<32;i++){
      const before=s.x;tick(10);
      check(s.ride.height===37&&Math.abs((s.x-before)/32-1.44)<.001,'ridge crossing at constant altitude and speed')
    }
    key('w',false);delete s.ride;Object.assign(s,{x,y,dir});view.centre();
    tap('q');tick(286);key('c',true);tick(143);check(s.ride?.phase==='land','automatic descent');tick(133);key('c',false);
    check(!s.ride&&!test.solidAt(s.x,s.y),'feet on ground');
    Object.assign(s,{x:41*32,y:35*32,dir:Math.PI/2});view.centre();tap(' ');key('w',true);tick(149);key('w',false);
    check(s.hp===0&&!document.getElementById('death').classList.contains('hidden'),'fatal drop off lookout');
    document.getElementById('wakeBtn').click();check(s.hp>0,'recover after a fall');
    Object.assign(s,{x,y,dir});view.centre();nearest();
    // The same nearby merchant must disappear behind a cottage, even if its roof
    // is omitted from the camera-to-hero line to prevent clipping.
    const merchant=g.npcs.find(n=>n.id==='rok'),orig={...merchant};
    const labels=document.querySelector('#labels').getContext('2d'),text=labels.fillText;
    let visible=false;
    labels.fillText=function(label,...args){if(label===merchant.name)visible=true;return text.call(this,label,...args)};
    function faceMerchant(px,py){
      visible=false;s.x=px*32;s.y=py*32;s.dir=Math.PI/2;
      merchant.x=s.x+31;merchant.y=s.y+37;view.reset();draw();
      return visible
    }
    check(faceMerchant(17,58),'nearby merchant label');
    check(!faceMerchant(13,48),'occluded merchant name');
    labels.fillText=text;Object.assign(merchant,orig);Object.assign(s,{x,y,dir});view.centre();view.reset();nearest();
    return true
  });
  assert(inputChecks);
  console.log('PASS follow camera, reverse, crouch, click, F, Space, hold, damage timing, E, dialogue guard, NPC patrols, tilt, Tab, mixed targets, interrupted work, balcony, label occlusion, flight and landing');
  await p.keyboard.press('Escape');
  await p.click('#settingsBtn');
  assert(await p.locator('#cameraPitch').isVisible());
  await p.keyboard.press('Escape');
  await p.click('#pauseBag');
  assert(await p.evaluate(()=>document.body.classList.contains('bag-open')));
  await p.keyboard.press('Escape');
  await p.keyboard.press('i');
  assert(await p.evaluate(()=>document.body.classList.contains('bag-open')));
  await p.click('#bagClose');
  await p.keyboard.press('m');
  assert(await p.evaluate(()=>test.game.map));
  await p.click('#closeMap');
  await p.keyboard.press('j');
  assert.equal(await p.locator('#questIndex .story-row').count(),42+await p.evaluate(()=>test.game.lore.steps.length));
  await p.click('[data-track="spring"]');
  assert(await p.evaluate(()=>test.game.questTarget().id==='jurij'&&!test.view.bagOpen()));
  await p.keyboard.press('j');await p.click('[data-track="main"]');
  assert(await p.evaluate(()=>!test.game.state.track));
  await p.keyboard.down('w');
  await p.waitForFunction(()=>test.game.state.y<57*32-1);
  await p.keyboard.up('w');
  console.log('PASS menu, settings, WebGL, keyboard movement, map, inventory');
  const results=await p.evaluate(()=>{
    const t=window.test,G=t.game,S=()=>G.state,$=id=>document.getElementById(id);
    const ok=(v,m)=>{if(!v)throw Error(m+' at quest '+S().quest+' / '+S().scene)};
    function warp(x,y){S().x=x;S().y=y;t.nearest()}
    function approach(o,kind){
      for(const r of [30,39,48,22,12,53,4])for(let i=0;i<32;i++){
        const a=i*Math.PI/16,x=o.x+r*Math.sin(a),y=o.y+r*Math.cos(a);
        if(t.solidAt(x,y))continue;
        S().dir=Math.atan2(o.y-y,o.x-x);warp(x,y);
        if(kind?G.target?.kind===kind:G.target?.o===o)return
      }
      throw Error('Cannot interact with '+(kind||o.id)+' at '+o.x/32+','+o.y/32)
    }
    function finish(choice=0){
      for(let j=0;G.dialogue&&j<12;j++){
        if(G.dialogue.riddle){
          const q=G.lore.steps.find(q=>q.id===S().track);
          G.dialogue.riddle(q?.quiz&&S().tales[q.id]===1?q.quiz[3]:choice)
        }else t.interact()
      }
      ok(!G.dialogue,'dialogue still open');
      if(!$('questReward').classList.contains('hidden'))$('rewardBtn').click()
    }
    function use(o,kind){
      approach(o,kind);t.interact();finish()
    }
    function talk(id,q){
      use(G.npcs.find(n=>n.id===id));ok(S().quest===q,'expected quest '+q+' after '+id)
    }
    function slay(id,q){
      const e=G.enemies.find(a=>a.id===id);
      ok(e&&!e.dead,'boss missing '+id);
      warp(e.x,e.y+32);S().dir=-Math.PI/2;
      for(let i=0;i<120&&!e.dead;i++)t.attackHit();
      ok(e.dead&&S().quest===q,'boss '+id);finish()
    }
    function gather(type,n){
      const nodes=G.resources.filter(o=>o.type===type&&!S().harvested[o.id]).slice(0,n);
      ok(nodes.length===n,'missing '+type);
      for(const o of nodes){
        for(let i=0;i<12&&!S().harvested[o.id];i++)t.applyAction({o});
        ok(S().harvested[o.id],'harvest '+o.id);finish()
      }
    }
    let timer=performance.now();
    function draw(){t.view.draw(timer+=100,.03);ok(t.view.stats().triangles>100,'empty scene')}
    ok(G.portals.length===49+Dolina.east.buildings.length&&t.mazeReachable(),'maze or portal count');
    const east=Dolina.east,city=G.npcs.filter(n=>east.city(n.homeX/32,n.homeY/32)<0);
    ok(city.length>=44&&city.filter(n=>n.market&&t.shops[n.id]).length>=9,'city markets');
    ok(east.outline.every(([x,z])=>Math.abs(east.shore(x,z))<.0001),'Bled map and terrain');
    ok(east.shore(303,185.25)>0&&east.shore(303,182.45)<0,'south pier and boat');
    // Flood-fill the outdoor collision grid at quarter-tile resolution. Keep candidates
    // only if a player can actually stand there and choose the correct interaction.
    const stride=G.WW*4,cells=stride*G.WH*4,seen=new Uint8Array(cells),reachable=[];
    function visit(i){
      if(seen[i]||i<0||i>=cells)return;
      seen[i]=1;
      const x=i%stride,y=Math.floor(i/stride);
      if(x>=4&&x<stride-4&&y>=4&&y<G.WH*4-4&&!t.solidAt(x*8,y*8))reachable.push(i)
    }
    visit(stride*228+68);
    for(let i=0;i<reachable.length;i++){
      const n=reachable[i];visit(n-1);visit(n+1);visit(n-stride);visit(n+stride)
    }
    // The island forms a second component. Test both legs of the actual crossing.
    const ferry=G.lore.known('ferry');
    ok(reachable.some(i=>Math.hypot(i%stride*8-ferry.x,Math.floor(i/stride)*8-ferry.y)<38),'pier off the network');
    use(ferry);
    if(Dolina.crossing.active){
      const dryX=S().x,dryY=S().y;Dolina.crossing.step(5.4);draw();
      ok(S().x===dryX&&S().y===dryY&&Dolina.east.shore(Dolina.crossing.active.x,Dolina.crossing.active.z)<0,'dry save during ferry ride');
      Dolina.crossing.step(5.41)
    }
    ok(!t.solidAt(S().x,S().y)&&Dolina.east.island(S().x/32,S().y/32)<1,'ferry arrival');
    const before=reachable.length;visit(Math.round(S().y/8)*stride+Math.round(S().x/8));
    for(let i=before;i<reachable.length;i++){
      const n=reachable[i];visit(n-1);visit(n+1);visit(n-stride);visit(n+stride)
    }
    use(G.lore.known('port'));Dolina.crossing.end();ok(!t.solidAt(S().x,S().y)&&S().y>184*32,'ferry return');
    const failures=[];
    for(const o of [...G.portals,...G.lore.places.filter(o=>o.id!=='minaHome'),G.lore.known('tkalka'),G.lore.known('pevka'),...G.npcs.slice(-4),...G.exploreSites,...G.npcs.slice(0,8),...G.npcs.filter(n=>t.shops[n.id]),G.standard,G.perunShrine,G.riverAltar]){
      if(o.id==='rescue'||o.id==='trail')S().tales.lumi=o.id==='trail'?1:2;
      const special=o===G.standard?'standard':o===G.perunShrine?'perun':o===G.riverAltar?'river':null;
      const x0=Math.floor(o.x/8),y0=Math.floor(o.y/8);
      let found=false;
      search:for(let u=x0-7;u<=x0+7;u++)for(let v=y0-7;v<=y0+7;v++){
        const x=u*8,y=v*8;
        if(!seen[v*stride+u]||t.solidAt(x,y)||Math.hypot(x-o.x,y-o.y)>=55)continue;
        S().dir=Math.atan2(o.y-y,o.x-x);warp(x,y);
        if(special?G.target?.kind===special:G.target?.o===o){found=true;break search}
      }
      if(!found)failures.push(special||o.id)
    }
    delete S().tales.lumi;
    ok(!failures.length,'no connected interaction cell '+failures.join(', '))
    const savedSkills={...S().skills};
    for(const type of ['tree','rock']){
      const node=G.resources.find(n=>n.type===type),hp=node.hp;
      G.adventure.tool(type);approach(node);t.interact();ok(G.player.action?.o===node,'start work');
      for(let j=0;j<10;j++)t.updatePlayer(.03);
      ok(node.hp===hp,'premature work impact');draw();
      for(let j=0;j<14;j++)t.updatePlayer(.03);
      ok(node.hp===hp-1&&!G.player.action,'work impact '+type);node.hp=hp
    }
    G.adventure.disarm();
    ok(S().skills.woodcut===savedSkills.woodcut&&S().skills.mining===savedSkills.mining,'early XP');
    S().hp=0;$('wakeBtn').click();
    ok(S().hp===S().maxHp&&Math.hypot(S().x-G.camp.x,S().y-G.camp.y)>=60,'revive outside campfire');
    for(const [x,y] of [[0,0],[20,0],[-20,0],[0,20],[0,-20]])ok(!t.solidAt(S().x+x,S().y+y,11),'camp exit');
    let mazesChecked=0;
    for(const [x,z] of G.bridges){
      for(let j=-17;j<=17;j++)ok(!t.solidAt((x+j/4)*32,z*32),'bridge span');
      ok(!G.resources.some(o=>G.bridgeRoad(o.x/32,o.y/32)),'empty bridge')
    }
    ok(Math.abs(G.riverCenter(90.45)+.4-59.04)<2.15,'paddles in water');
    for(const portal of G.portals){
      use(portal);ok(S().scene===portal.id,'enter '+portal.id);
      if(!portal.home||portal.id==='dom1'||portal.id==='east1')draw();
      const outside=[S().returnX,S().returnY];
      if(portal.id==='trenta80a'){
        draw();warp(14.4*32,11.86*32);ok(G.target?.kind==='loft','Trenta ladder');
        t.interact();draw();ok(S().scene==='trentaLoft','Trenta upstairs');
        warp(18.25*32,11.7*32);ok(G.target?.kind==='bed','Trenta loft bed');
        S().hp=41;S().mana=14;t.interact();ok(S().hp===S().maxHp&&S().mana===100,'sleep upstairs');
        warp(480,530);t.interact();ok(S().scene===portal.id,'Trenta downstairs')
      }
      if(portal.id==='riverMill'){
        for(const [x,z] of [[11.45,7.68],[12.22,11.06],[15,7.88],[19.22,8.52],[7,10]])ok(t.solidAt(x*32,z*32),'mill furnishings');
        ok(!t.solidAt(15*32,15*32),'mill floor')
      }
      if(portal.home||portal.id==='miraHouse'){
        const {bed,span,north}=G.lore.plan();
        ok(span*2*(17.56-north)<115&&t.solidAt(bed.x,bed.y),'compact room and solid bed');
        S().hp=8;S().mana=2;G.player.cooldown=2;G.player.dew=13;
        approach(bed);t.interact();
        ok(S().hp===S().maxHp&&S().mana===100&&!G.player.dew&&!G.player.cooldown&&Math.abs(G.hour-6.5)<.001,'sleep in '+portal.id);
        ok(!t.solidAt(S().x,S().y),'wake up beside bed');
      }
      if(portal.cellar){
        ok(t.solidAt(18.14*32,14.52*32),'stool');
        warp(13*32,13.2*32);t.interact();
        ok(S().scene===portal.cellar,'stairs '+portal.id)
      }
      const room=G.lore.room(),maze=portal.id==='shadowMaze';
      const goal=room?.goal||{x:615,y:portal.id==='trenta80a'?317:300};
      const exit=room?.start||{x:480,y:523};
      if(room?.mode){
        mazesChecked++;
        if(room.mode==='lava'){
          t.view.centre();G.keys.w=true;
          for(let i=1;i<=6;i++){
            window.dispatchEvent(new KeyboardEvent('keydown',{key:' '}));window.dispatchEvent(new KeyboardEvent('keyup',{key:' '}));
            for(let j=0;j<68;j++)t.updatePlayer(.01);
            ok(S().lavaPad===i,'missed stepping stone '+i)
          }
          G.keys.w=false
        }else{
          warp(goal.x,goal.y);t.interact();ok(!S().chests[portal.id],'locked trial');
          for(const i of room.order||[0,1,2]){
            const [x,z]=room.pads[i];warp(x*32,(z+1)*32);ok(G.target?.kind==='rite','trial point');t.interact()
          }
        }
        warp(goal.x,goal.y);t.interact();finish();ok(S().chests[portal.id],'trial reward')
      }else if(room){
        mazesChecked++;
        ok(t.solidAt(room.prop.x*32,room.prop.z*32),'reward collision');
        if(!maze&&portal.id!=='bellCrypt')ok(room.length>20,'trivial maze');
        const todo=[[0,6]],seen=new Set(['0,6']);
        for(let i=0;i<todo.length;i++){
          const [x,y]=todo[i],a=G.mazeCenter(x,y);
          [[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dy],k)=>{
            if(room.cells[y][x].w[k])return;
            const key=[x+dx,y+dy].join(',');
            if(seen.has(key))return;
            seen.add(key);todo.push([x+dx,y+dy]);
            for(let j=0;j<=18;j++)ok(!t.solidAt(a.x+j*dx*4,a.y+j*dy*62/18),'maze blocked')
          })
        }
        ok(todo.length===77,'unreachable cell')
      }
      warp(goal.x,goal.y);ok(G.target?.kind===(portal.home&&!room?'hearth':'chest')&&!t.solidAt(goal.x,goal.y),'chest '+portal.id);
      if(maze){t.interact();finish();ok(S().inventory.sunShield&&S().inventory.goldScimitar,'maze treasure')}
      warp(exit.x,exit.y);ok(G.target?.kind==='exit','exit '+portal.id);
      t.interact();
      if(portal.cellar){
        ok(S().scene===portal.id&&S().returnX===outside[0]&&S().returnY===outside[1],'parent return '+portal.id);
        warp(615,300);
        ok(G.target?.kind===(portal.home?'hearth':'chest')&&!t.solidAt(615,300),'home interaction');
        warp(480,523);t.interact()
      }
      ok(S().scene==='world'&&!t.solidAt(S().x,S().y),'blocked return '+portal.id);
    }
    use(G.lore.known('bellCrypt'));
    const crypt=G.lore.room();warp(crypt.goal.x,crypt.goal.y);t.interact();finish();
    warp(crypt.goal.x,crypt.goal.y);ok(G.target?.kind==='secretExit','door behind the bell');t.interact();
    ok(S().scene==='world'&&!t.solidAt(S().x,S().y)&&Math.abs(S().x/32-316)<.1,'exit at the castle');
    for(const site of G.exploreSites)approach(site);
    ok(mazesChecked===41,'expected all 11 underground sites and 30 cellars');
    const cache=G.lore.places.find(o=>o.shape==='cache'),roll=S().cacheRolls[cache.id];
    ok(G.items[roll],'valid stash');const beforeLoot={...S().inventory};use(cache);finish();ok(S().discoveries[cache.id],'open cache');t.saveSlot(2);t.loadSlot(2);ok(S().cacheRolls[cache.id]===roll&&S().discoveries[cache.id],'persistent loot');
    // Keep an item from the randomly rolled chest out of the subsequent shop test.
    S().inventory=beforeLoot;t.updateUI();
    ok(G.resources.filter(o=>o.snag).length>20&&G.resources.some(o=>o.frost),'regional trees');
    ok(Dolina.wilds.mountain(100,10.6,0)>21&&Dolina.wilds.mountain(82,17,0)>6,'mountain relief');
    // Walk the switchbacks with normal collision and movement, stopping within reach
    // of the nest instead of teleporting to the summit.
    for(const summit of [G.lore.known('castle'),G.lore.known('aerie'),G.lore.known('eastNest')]){
    const climb=Dolina.paths.climbs.find(c=>Math.hypot(c.at(-1)[0]-summit.x/32,c.at(-1)[1]-summit.y/32)<.5);
    ok(climb,'marked switchbacks for '+summit.id);
    warp(climb[0][0]*32,climb[0][1]*32);G.keys.w=true;
    for(const [x,z] of climb.slice(1)){
      if(Math.hypot(x*32-summit.x,z*32-summit.y)<36)break;
      for(let j=0;j<20&&Math.hypot(x*32-S().x,z*32-S().y)>1.65;j++){
        S().dir=Math.atan2(z*32-S().y,x*32-S().x);t.view.centre();t.updatePlayer(.01)
      }
      ok(Math.hypot(x*32-S().x,z*32-S().y)<=1.65,'blocked on climb '+x+','+z+' at '+S().x/32+','+S().y/32)
    }
    G.keys.w=false;t.nearest();draw();ok(G.target?.o===summit,'climb on foot '+summit.id+' '+Math.hypot(summit.x-S().x,summit.y-S().y)+' '+G.target?.o?.id);
    }
    let shallow=0;
    for(let x=149;x<208;x++)for(let z=77;z<119;z++)if(Dolina.wilds.wet(x,z)&&!t.solidAt(x*32,z*32))shallow++;
    ok(shallow>1200,'large wadeable shallows');
    for(const id of ['fenStone','fenBoat']){
      const site=G.lore.known(id);approach(site);draw();t.interact();finish();draw();t.nearest();
      ok(S().discoveries[id]&&S().inventory[site.reward]===1&&G.target?.o!==site,'unique find '+id);
      $('inventory').querySelector('[data-item="'+site.reward+'"]').click();$('equipItem').click();
      const normal=S().level;
      if(normal<G.items[site.reward].level){
        ok($('equipItem').disabled&&S().weapon!==site.reward,'gate '+id);
        S().level=G.items[site.reward].level;t.updateUI();$('equipItem').click()
      }
      ok(S().weapon===site.reward,'equip '+id);S().weapon='sword';S().level=normal
    }
    S().weapon='sword';
    t.saveSlot(2);t.loadSlot(2);
    ok(S().inventory.fenSword===1&&S().inventory.fenBow===1&&S().discoveries.fenBoat&&S().discoveries.fenStone,'relic persistence');
    ok(G.items.fenBow.range>320&&G.items.fenBow.weapon>G.items.yewBow.weapon,'upgraded bow');
    for(const k of Object.keys(t.shops)){
      use(G.npcs.find(o=>o.id===k));
      ok(!$('shopOverlay').classList.contains('hidden'),'shop '+k);
      if(k==='ajda'){
        const coins=S().inventory.coin;S().inventory.coin=400;
        for(const [id,price] of Object.entries(t.shops[k].stock)){
          const before=S().inventory.coin;
          document.querySelector('[data-buy="'+id+'"]').click();
          ok(S().inventory.coin===before-price&&S().inventory[id]===1,'buy '+id);
          const wear=()=>document.querySelector('[data-wear="'+id+'"]').click();
          wear();draw();ok([S().weapon,S().armor].includes(id),'equip '+id);
          wear();document.querySelector('[data-sell="'+id+'"]').click();
          ok(!S().inventory[id]&&![S().weapon,S().armor].includes(id),'sell '+id)
        }
        S().inventory.coin=coins
      }
      $('closeShop').click()
    }
    ok(G.questTarget().id==='minaRibbon'&&!G.lore.starter('mira'),'begin with the ribbon');
    use(G.lore.known('minaRibbon'));
    ok(G.questTarget().id==='mira'&&G.lore.starter('mira')?.id==='main','show Miroslava only after finding the ribbon');
    talk('mira',1);
    ok(!G.lore.starter('mira')&&G.lore.starter('jurij'),'retire the completed marker');
    const guide=Dolina.routeGuide(G);
    const line=guide(G.questTarget()).steps;
    ok(line.some(([x,z])=>x>54&&x<57&&Math.abs(z-49)<2),'route the cart quest across the bridge');
    ok(G.questTarget().id==='axle','cart before goblins');
    approach(G.lore.known('jurij'));t.interact();ok(G.dialogue?.riddle,'tracking choice');finish(1);
    ok(!S().track&&G.questTarget().id==='axle'&&G.lore.starter('jurij'),'a declined quest stays available');
    use(G.lore.known('axle'));talk('grub',2);talk('nib',5);ok(S().inventory.banner===1&&S().truce==='loaf','banner and peace offering');
    t.saveSlot(1);t.saveSlot(2); // Keep the pre-choice branch in slot 1 while the peaceful route autosaves.
    approach(G.standard,'standard');$('quickFood').click();finish();
    ok(S().quest===7&&S().truce==='peace'&&!G.enemies.some(e=>e.id==='boglug'),'peaceful ending');
    t.loadSlot(1);ok(S().truce==='loaf','restore choice');
    approach(G.standard,'standard');t.interact();finish(1);slay('boglug',7);talk('mira',9);
    talk('lada',10);gather('flower',6);
    use(G.portals.find(o=>o.id==='velesCave'));const cave=G.lore.room();warp(cave.goal.x,cave.goal.y);t.interact();finish();
    warp(cave.start.x,cave.start.y);t.interact();talk('lada',13);talk('bor',14);gather('rock',5);
    for(let i=0;i<3;i++){
      G.loot.unshift({item:'scrap',id:'test'+i,n:1,x:S().x,y:S().y,scene:'world',bob:0});
      t.nearest();t.interact()
    }
    ok(S().quest===15,'last buckle did not advance story');
    talk('bor',16);talk('radovan',17);use(G.perunShrine,'perun');
    ok(G.weather==='storm','storm');draw();
    t.saveSlot(1);t.loadSlot(1);slay('gromovnik',19);
    talk('radovan',20);talk('miller',21);gather('tree',3);gather('mushroom',4);
    approach(G.riverAltar,'river');t.interact();finish(1);ok(G.weather==='rain','rain');draw();
    slay('povodni',24);talk('miller',25);
    use(G.lore.known('minaRibbon'));ok(S().embers.ending,'final choice at the fire');
    ok(S().inventory.dragonSword&&S().inventory.waterPearl&&S().inventory.runeSword,'rewards');
    const boss=G.enemies.find(o=>o.id==='lesnik');t.kill(boss);finish();
    ok(S().worldBosses.lesnik,'elite');
    t.saveSlot(2);t.loadSlot(2);
    const relic=G.loot.find(o=>o.item==='lesnikHeart');ok(relic,'lost relic');
    warp(relic.x,relic.y);t.interact();ok(!relic.taken,'coin precedence above relics');
    const card=[...$('groundLoot').querySelectorAll('button')].find(b=>b.textContent.includes(G.items.lesnikHeart.name));
    ok(card,'lost relic card');card.click();
    ok(S().inventory.lesnikHeart===1,'pickup relic');
    t.saveSlot(3);t.loadSlot(3);
    ok(!G.loot.some(o=>o.item==='lesnikHeart')&&S().quest===25,'duplicate relic or lost quest');
    for(const tale of G.lore.steps)for(const [idx,[id]] of tale.path.entries()){
      const o=G.lore.known(id);ok(o,'missing '+id);
      if(idx===1&&tale.quiz){
        approach(o);t.interact();ok(G.dialogue?.riddle,'missing choice');
        G.dialogue.riddle(1-tale.quiz[3]);finish();
        ok(S().tales[tale.id]===1,'retry question')
      }
      use(o);
      if(id==='matjazCave'||['iceEye','iceBell','iceForge'].includes(id)){
        const room=G.lore.room();
        warp(room.goal.x,room.goal.y);t.interact();finish();
        warp(room.start.x,room.start.y);t.interact()
      }
      if(G.lore.look){draw();G.lore.closeLook()}
      ok(S().tales[tale.id]===idx+1,'tale '+tale.id+' '+id)
    }
    t.saveSlot(3);t.loadSlot(3);
    ok(S().blessing&&JSON.parse(localStorage.getItem('mah-dolina-auto')).blessing,'persistent blessing');
    S().mana=100;S().hp-=34;const lowHp=S().hp;$('quickDew').click();
    ok(S().mana===70&&S().hp===lowHp+32&&G.player.invuln===3,'forest blessing');$('quickDew').click();
    ok(S().hp===lowHp+32,'dew cooldown');
    ok(S().tales.eagle===4&&G.lore.steps.every(q=>S().tales[q.id]===q.path.length),'lost tales');
    use(G.lore.known('kresnikInn'));S().hp=S().maxHp-10;use(G.lore.inn[0]);ok($('tavern').open,'counter');
    const move=k=>$('tavern').querySelector('[data-move="'+k+'"]').click();
    // Overlapping runs, sets and table extensions must never duplicate or lose a card.
    for(let i=0;i<12;i++){
      const hand=Dolina.inn.deal();
      for(let j=0;j<72&&hand.won===null;j++){
        Dolina.inn.bot(hand);
        const deck=[...hand.hands.flat(),...hand.stock,...hand.discard,...hand.melds.flat()];
        ok(deck.length===52&&new Set(deck).size===52&&hand.melds.every(Dolina.inn.valid),'legal rummy turn')
      }
      ok(hand.won!==null,'rummy finished')
    }
    move('eat3');ok(S().hp===S().maxHp-6,'drink');move('play');move('draw');
    ok($('tavern').querySelectorAll('.hand button').length===8,'rummy draw');
    $('tavern').querySelector('.hand button').click();move('drop');
    ok($('tavern').querySelectorAll('.hand button').length===7,'rummy discard');
    move('close');
    warp(480,545);t.interact();ok(S().scene==='world','leave inn');
    const a=G.adventure;
    ok(S().tales.lumi===4,'Lumi quest');t.update(.01);ok(a.dog,'Lumi follows');
    const enemy=G.enemies.find(e=>e.type==='goblin'&&!e.dead),oldEnemy={...enemy};
    Object.assign(S(),{x:17*32,y:59*32,dir:-Math.PI/2});t.view.centre();G.player.lock=null;
    Object.assign(enemy,{hp:80,speed:0,x:S().x+35,y:S().y,attack:30});
    for(let i=0;i<120;i++)a.update(.016,false);
    ok(enemy.hp<80,'Lumi assists');
    Object.assign(enemy,oldEnemy);
    const trial=G.enemies.find(e=>e.type==='mountainTroll'),base=G.enemies.find(e=>e.type==='goblin');
    const damage=[0,1,2].map(n=>{S().settings.difficulty=n;return a.damage(14,trial,3)});
    ok(damage[2]>damage[1]&&damage[1]>damage[0]&&trial.max>base.max*5&&trial.level>base.level,'difficulty and monster levels');
    S().settings.difficulty=1;
    const plot=a.lots[0],click=act=>$('hutPanel').querySelector('[data-act="'+act+'"]').click();
    use(plot);click('pick');ok(S().cabin.plot===plot.id,'claim clearing');
    ok($('hutPanel').querySelector('[data-act="build"]').disabled,'cannot build for free');
    click('close');S().inventory.wood=12;S().inventory.ore=4;use(plot);click('build');finish();
    ok(S().cabin.built&&!S().inventory.wood&&!S().inventory.ore,'building cost');
    ok(t.solidAt(plot.x,plot.y-52)&&!t.solidAt(S().x,S().y),'cabin footprint');draw();
    use(plot);ok(S().scene==='hearthHome','enter home');draw();
    const station=id=>{const o=a.inside.find(v=>v.id===id);approach(o);t.interact()};
    station('vault');click('p:fenBow');click('close');ok(S().cabin.chest.fenBow===1&&!S().inventory.fenBow,'bank deposit');
    S().mana=0;station('bed');ok(S().mana===100&&S().hp===S().maxHp&&Math.abs(G.hour-6.5)<.001,'sleep');
    station('prayer');ok(S().prayer===3,'home blessing');
    station('song');click('river');ok(S().cabin.music==='river','song');
    station('fireplace');draw();ok(G.player.sitting,'sit');a.stand();
    t.saveSlot(2);t.loadSlot(2);ok(S().scene==='hearthHome'&&S().cabin.built&&S().cabin.chest.fenBow===1&&!S().inventory.fenBow,'house save');
    station('vault');click('g:fenBow');click('close');ok(!S().cabin.chest.fenBow&&S().inventory.fenBow===1,'bank retrieval');
    warp(480,545);t.interact();ok(S().scene==='world'&&!t.solidAt(S().x,S().y),'exit home');
    // Loadouts must not manufacture gear or bypass a level check.
    Object.assign(S().inventory,{robe8:1,staff8:1,yewBow:1,ranger:1,mail8:1});
    t.updateUI();
    const equip=id=>$('kits').querySelector('[data-wearkit="'+id+'"]').click();
    equip('mage');ok(S().weapon==='staff8'&&S().armor==='robe8','mage kit');$('kits').querySelector('[data-keep]').click();
    equip('bow');ok(G.items[S().weapon].ranged==='arrow'&&S().armor==='ranger','ranger kit');
    equip('war');ok(!G.items[S().weapon].ranged&&S().armor==='mail8','warrior kit');
    t.saveSlot(2);t.loadSlot(2);equip('mage');ok(S().kits.mage&&S().weapon==='staff8'&&S().armor==='robe8','saved outfit');
    const inventory={...S().inventory};
    for(const k of Object.keys(G.items))if(a.slots()<20&&!S().inventory[k]&&G.items[k].weapon)S().inventory[k]=1;
    const k=Object.keys(G.items).find(k=>!S().inventory[k]&&G.items[k].armor);
    ok(a.slots()===20&&!a.space(k,true)&&a.space('coin')&&a.space('staff8'),'capacity and stacking');
    S().inventory=inventory;t.updateUI();t.save();
    return [G.portals.length,G.exploreSites.length,Object.keys(t.shops).length,S().quest,G.resources.length,reachable.length,damage.join('/')]
  });
  console.log('PASS 36 underground routes, 5 trials, 23 tales, homestead, rummy, skills, saves. Portals, sites, shops, main stage, resources, connected cells',results);
  await p.close();
  const mobile=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  await setup(mobile);
  await mobile.tap('#continueBtn');
  await mobile.waitForFunction(()=>!document.body.classList.contains('at-menu'));
  await mobile.tap('[data-tap="crouch"]');
  assert(await mobile.evaluate(()=>test.game.player.crouched));
  await mobile.tap('[data-tap="crouch"]');
  assert(await mobile.evaluate(()=>!test.game.player.crouched));
  await mobile.waitForFunction(()=>!test.game.menu);
  const position=await mobile.evaluate(()=>{
    const rect=s=>document.querySelector(s).getBoundingClientRect();
    const start=test.game.state.y,button=document.querySelector('[data-key="w"]');
    button.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true}));
    test.updatePlayer(.03);
    button.dispatchEvent(new PointerEvent('pointerup',{pointerType:'touch',bubbles:true}));
    return [rect('#minimapOpen').width>=100&&rect('#minimapOpen').top>=rect('.top-actions').bottom,rect('#vitals').top>=rect('.mobile-controls').bottom&&rect('.touch-actions').right<=innerWidth&&rect('.dpad').right<=rect('.touch-actions').left,test.game.state.y<start&&!test.game.keys.w]
  });
  assert.deepEqual(position,[true,true,true]);
  await mobile.close();console.log('PASS touch movement, portrait controls');
  const low=await browser.newPage();
  await setup(low,false);
  assert(await low.evaluate(()=>!window.mahGraphics&&!!document.querySelector('#game')&&!document.body.classList.contains('three')));
  await low.click('#continueBtn');await low.keyboard.down('w');await low.waitForFunction(()=>test.game.state.y<57*32-1);
  await low.close();console.log('PASS 2D fallback without WebGL');
  // Use fresh contexts. The automatic session and a manual slot must both
  // survive switching between the two renderers while a flight is in progress.
  for(const mode of ['3d','fallback','legacy']){
    const page=await browser.newPage({viewport:{width:720,height:460}});
    await page.addInitScript(()=>{
      const airborne=JSON.stringify({x:131*32,y:76*32,scene:'world',quest:5,inventory:{coin:54},
        activeSlot:2,ride:{phase:'fly',height:23,t:2}});
      sessionStorage.setItem('mah-save-current',airborne);
      localStorage.setItem('mah-save-2',airborne);
    });
    await setup(page,mode==='3d',mode==='legacy'?new URL('legacy.html',url).href:url);
    const result=await page.evaluate(()=>{
      const g=test.game,valid=()=>{
        const s=g.state;
        if(s.quest!==5||s.inventory.coin!==54||s.scene!=='world')return false;
        if(test.view)return s.ride?.phase==='fly'&&s.ride.height===23&&s.x===131*32&&s.y===76*32;
        return !s.ride&&!test.solidAt(s.x,s.y)&&s.x===g.camp.x&&s.y===g.camp.y
      };
      const session=valid();
      test.save();test.loadSlot(2);
      const manual=valid();test.save();
      return [!!test.view,session,manual,JSON.parse(localStorage.getItem('mah-save-2')).ride?.height]
    });
    assert.deepEqual(result,[mode==='3d',true,true,23],mode+' flight save');
    if(mode!=='3d'){
      await page.keyboard.press(mode==='legacy'?'Space':'f');
      assert(await page.evaluate(()=>test.game.player.attack>0||test.game.player.follow>0),'ground controls in '+mode)
    }
    await page.close()
  }
  console.log('PASS resumed 3D flight, safe return in both 2D modes and preserved save slot');
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
