(function(){
  'use strict';
  let ctx,master,sfxBus,muted=false,region='village',active=null,level=1;
  const MUSIC_VOLUME=.27,FADE_MS=3200;
  const musicFiles={
    village:'the-britons.mp3',
    forest:'magic-forest.mp3',
    river:'lord-of-the-land.mp3',
    mountain:'call-to-adventure.mp3',
    marsh:'private-reflection.mp3',
    goblin:'division.mp3',
    ruins:'rising-game.mp3'
  };
  const names={village:'Stari trg pod Jelšo',forest:'Čarovnija Belega gaja',river:'Pot ob Šepetalki',mountain:'Klic Sivih zob',marsh:'Sanje pod močvirjem',goblin:'Prepir za tri barve',ruins:'Prebujenje starega kralja'};
  const players=new Map();
  function init(){
    if(!ctx){ctx=new(window.AudioContext||window.webkitAudioContext)();master=ctx.createGain();sfxBus=ctx.createGain();master.gain.value=.34;sfxBus.gain.value=.58;sfxBus.connect(master);master.connect(ctx.destination);startTrack(musicFiles[region],false)}
    else if(ctx.state==='suspended')ctx.resume();
  }
  // Preserve all audible stems through fast border crossings. Resume each from its own playhead.
  function startTrack(file){
    if(!players.has(file)){
      const p=new Audio('assets/audio/'+file);p.loop=true;p.volume=0;
      players.set(file,p)
    }
    active=players.get(file);
    if(!muted)active.play().catch(()=>{})
  }
  function mood(name,dt){
    if(!ctx)return;
    const goal=fighting?.19:({fire:1.08,story:.42,fight:.63,rest:.55,sky:1.03})[name]||1;
    level+=(goal-level)*(1-Math.exp(-dt*2.7));
    const rate=1-Math.exp(-dt*4100/FADE_MS);
    for(const p of players.values()){
      const gain=muted||p!==active?0:MUSIC_VOLUME*level;
      const v=p.volume+(gain-p.volume)*rate;
      if(!gain&&v<.001){p.volume=0;if(!p.paused)p.pause()}
      else p.volume=v
    }
  }
  function env(time,duration,volume){const g=ctx.createGain();g.gain.setValueAtTime(.0001,time);g.gain.exponentialRampToValueAtTime(volume,time+.018);g.gain.exponentialRampToValueAtTime(.0001,time+duration);g.connect(sfxBus);return g}
  function tone(freq,duration,type='sine',volume=.18,slide=0,delay=0){init();const now=ctx.currentTime+delay,o=ctx.createOscillator(),g=env(now,duration,volume);o.type=type;o.frequency.setValueAtTime(freq,now);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(35,freq+slide),now+duration);o.connect(g);o.start(now);o.stop(now+duration+.02)}
  // Reuse a single noise buffer. Short band sweeps shape the texture of each footfall.
  let grain;
  function rustle(from,to,duration,volume,delay=0,q=.91){
    init();
    if(!grain){
      grain=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
      const data=grain.getChannelData(0);
      for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
    }
    const now=ctx.currentTime+delay,source=ctx.createBufferSource(),filter=ctx.createBiquadFilter();
    source.buffer=grain;filter.type='bandpass';filter.Q.value=q;
    filter.frequency.setValueAtTime(from,now);filter.frequency.exponentialRampToValueAtTime(to,now+duration);
    source.connect(filter);filter.connect(env(now,duration,volume));source.start(now,Math.random()*.7);source.stop(now+duration+.01)
  }
  const noise=(duration=.08,volume=.16)=>rustle(3800,1030,duration,volume);
  const step=(f=130,v=.23)=>tone(f+Math.random()*18,.133,'sine',v,-62);
  const squelch=()=>{
    step(119);rustle(690,135,.19,.48);rustle(620,1780,.13,.21,.076,2.4);
    tone(137+Math.random()*30,.126,'sine',.083,124,.082)
  };
  function chime(base){
    rustle(450,3950,.54,.18);
    tone(base*.51,.43,'sine',.154,base*.69);
    for(const [i,n] of [1,1.5,2,2.5].entries())tone(base*n,.58,'sine',.12/(1+i*.36),9,i*.067)
  }
  let rumble;
  function thunder(){
    init();
    if(!rumble){
      rumble=ctx.createBuffer(1,4*ctx.sampleRate,ctx.sampleRate);
      const data=rumble.getChannelData(0);
      for(let j=0;j<data.length;j++)data[j]=Math.random()*2-1
    }
    const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain(),t=ctx.currentTime;
    n.buffer=rumble;n.playbackRate.value=.86+.13*Math.random();
    f.type='lowpass';f.frequency.setValueAtTime(340,t);f.frequency.exponentialRampToValueAtTime(83,t+3.4);
    for(const [x,y] of [[0,0],[.12,.97],[.38,.47],[.77,.84],[1.56,.33],[1.97,.45],[3.93,0]])v.gain.linearRampToValueAtTime(y,t+x);
    n.connect(f);f.connect(v);v.connect(sfxBus);n.start();n.stop(t+4)
  }
  const sounds={step,thunder,mud:squelch,
    knock:()=>{for(const [delay,len] of [[0,.09],[.19,.09],[.52,.38]]){
      tone(202,len,'sine',.26,-74,delay);tone(494,len*.51,'triangle',.064,-100,delay)
    }},
    lumi:()=>{rustle(740,290,.14,.18);tone(325,.11,'triangle',.11,-176);tone(166,.085,'sawtooth',.025,-89,.042)},
    snow:()=>{step(108,.13);rustle(3150,845,.22,.21);rustle(1190,475,.17,.19,.056)},
    wade:()=>{step(92,.27);rustle(510,2120,.17,.31);rustle(2750,540,.31,.25,.07);tone(240,.087,'sine',.041,110,.123)},
    grass:()=>{step();rustle(2150+Math.random()*350,380,.21,.21);rustle(950,620,.122,.16,.049)},
    boards:()=>{step(149);tone(219+Math.random()*55,.112,'triangle',.11,-28);rustle(710,240,.102,.28)},
    stone:()=>{step(176);rustle(2400,600,.097,.21);rustle(3800,1750,.063,.13,.058)},
    jump:()=>rustle(220,970,.26,.23),land:()=>{step(104,.39);rustle(1750,170,.32,.45)},
    door:()=>{rustle(532,165,.37,.31);tone(244,.29,'triangle',.074,-125);tone(108,.21,'sine',.26,-41,.23)},
    paper:()=>{rustle(2040,4350,.22,.123);rustle(3140,590,.28,.112,.091)},
    bow:()=>{tone(281,.134,'triangle',.13,-141);rustle(4000,580,.25,.24)},
    firefly:()=>chime(587),star:()=>chime(418),burst:()=>{rustle(2700,230,.38,.28);tone(990,.29,'sine',.115,-420)},
    guard:()=>{rustle(1140,540,.115,.098);tone(215,.081,'triangle',.061,44)},
    parry:()=>{noise(.046,.089);tone(934,.168,'triangle',.129,-81);tone(1483,.334,'sine',.084,-12);tone(1864,.18,'sine',.046,18,.03)},
    lock:()=>{tone(307,.139,'triangle',.13,-64);tone(460,.133,'triangle',.105,21,.059)},
    dragonBreath:()=>{rustle(315,94,.96,.46);rustle(1720,230,.86,.27,.11);tone(83,.72,'triangle',.11,-39)},
    wings:()=>{rustle(335,74,.69,.36,0,.53);rustle(690,149,.4,.15,.118)},
    summon:()=>{chime(392);rustle(177,1600,1.23,.38);rustle(620,73,1.15,.66,.72);tone(95,1,'triangle',.19,-34,.79)},
    hearth:()=>rustle(1700+Math.random()*1500,591,.059,.12),rain:()=>rustle(2900,1630,.94,.062,0,.54),
    chop:()=>{noise(.136,.214);tone(175+Math.random()*27,.167,'triangle',.29,-88);tone(322,.108,'sine',.17,-83)},
    mine:()=>{noise(.111,.16);tone(165,.16,'triangle',.25,-44);tone(962+Math.random()*30,.47,'sine',.12,-29);tone(1558,.29,'sine',.075,-24)},
    timber:()=>{tone(113,.43,'triangle',.19,-75);noise(.44,.16)},
    crumble:()=>{noise(.38,.178);tone(95,.29,'sine',.16,-46)},
    pickup:()=>{tone(450,.08,'sine',.12,210);setTimeout(()=>tone(720,.11,'sine',.09,150),70)},sword:()=>{noise(.055,.1);tone(260,.09,'sawtooth',.07,280)},hit:()=>{noise(.085,.3);tone(92,.09,'square',.2,-38)},goblin:()=>tone(145,.12,'square',.1,-30),hurt:()=>tone(175,.2,'sawtooth',.17,-105),heal:()=>[0,80,160].forEach((t,i)=>setTimeout(()=>tone(420+i*125,.14,'sine',.09,75),t)),quest:()=>[0,120,250].forEach((t,i)=>setTimeout(()=>tone([392,523,659][i],.3,'triangle',.1,28),t)),talk:()=>tone(255+Math.random()*48,.045,'square',.025,-12),level:()=>[0,90,180,300].forEach((t,i)=>setTimeout(()=>tone([330,440,550,740][i],.24,'triangle',.1,45),t)),ui:()=>tone(520,.06,'sine',.06,80)};
  // A 7/8 ostinato, bowed drone and skin drums. Schedule against the audio clock.
  let nextBeat=0,beat=0,fighting=false;
  function battle(on){
    if(!ctx)return;
    if(fighting!==on){
      fighting=on;beat=0;nextBeat=ctx.currentTime;
      level=Math.max(.15,level)
    }
    if(!on||muted)return;
    nextBeat=Math.max(ctx.currentTime,nextBeat);
    while(nextBeat<ctx.currentTime+.095){
      const offset=nextBeat-ctx.currentTime,i=beat%7,bar=Math.floor(beat/7)%4;
      const root=[73.42,73.42,65.41,69.3][bar];
      if(!i){tone(root,.94,'triangle',.29,-1,offset);tone(1.49*root,.91,'triangle',.14,2,offset)}
      if(i===0||i===2||i===4){
        tone(148,.23,'sine',.51,-99,offset);rustle(740,110,.135,.11,offset)
      }
      tone(root*[2,3,2,2.38,3,3.56,3][i],.157,'triangle',.18,-2,offset);
      if(i===6)rustle(2200,450,.124,.084,offset);
      beat++;nextBeat+=.167
    }
  }
  window.GameAudio={init,mood,battle,play(name){if(!muted&&sounds[name])sounds[name]()},setRegion(next){if(!musicFiles[next]||next===region)return names[region];region=next;if(ctx)startTrack(musicFiles[region],true);return names[region]},trackName(){return names[region]},toggle(){init();muted=!muted;if(muted){for(const p of players.values()){p.volume=0;p.pause()}}else startTrack(musicFiles[region]);return !muted}};
})();
