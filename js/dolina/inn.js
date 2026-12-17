// Quick four-seat rummy: one deck, seven cards each, low aces. No stakes.
Dolina.inn=(()=>{
  const names=['Kresnik','Zora','Vid','Lipa'];
  const rank=c=>c%13,suit=c=>Math.floor(c/13),score=c=>Math.min(10,rank(c)+1);
  function valid(a){
    if(a.length<3||new Set(a).size!==a.length)return false;
    const b=[...a].sort((x,y)=>x-y);
    return b.every(c=>rank(c)===rank(b[0]))||b.every((c,i)=>suit(c)===suit(b[0])&&c===b[0]+i)
  }
  function deal(){
    const stock=Array.from({length:52},(_,i)=>i);
    for(let i=51;i>0;i--){const j=Math.floor(Math.random()*(i+1));[stock[i],stock[j]]=[stock[j],stock[i]]}
    return {hands:names.map(()=>stock.splice(0,7)),stock,discard:[stock.pop()],melds:[],turn:0,round:0,drawn:false,won:null,log:[]}
  }
  function draw(g,open){
    if(g.drawn||g.won!==null)return;
    const deck=open?g.discard:g.stock;
    if(!deck.length)return;
    const card=deck.pop();if(open)(g.taken??=[])[g.turn]=card;g.hands[g.turn].push(card);g.open=open?card:-1;g.drawn=true
  }
  function meld(g,cards,at=-1){
    const hand=g.hands[g.turn],old=at<0?[]:g.melds[at];
    if(!g.drawn||!cards.length||!old||!cards.every(c=>hand.includes(c))||!valid(old.concat(cards)))return false;
    const group=old.concat(cards).sort((a,b)=>a-b);
    if(at<0)g.melds.push(group);else g.melds[at]=group;
    for(const c of cards)hand.splice(hand.indexOf(c),1);
    if(!hand.length)g.won=g.turn;
    return true
  }
  function drop(g,c){
    const h=g.hands[g.turn];
    if(!g.drawn||!h.includes(c)||(c===g.open&&h.length>1))return false;
    h.splice(h.indexOf(c),1);g.discard.push(c);
    if(!h.length)g.won=g.turn;
    else if(!g.stock.length||++g.round>=72){
      const points=g.hands.map(a=>a.reduce((s,n)=>s+score(n),0));
      g.won=points.indexOf(Math.min(...points));g.points=points
    }
    g.drawn=false;g.turn=(g.turn+1)%4;return true
  }
  // Three opponents with different priorities. Read only the active hand and public plays.
  // Weigh every non-overlapping set/run and legal extension, including multi-card lay-offs.
  const styles=[
    [2,1,1], [3.8,.7,1.2], [1.35,1.7,.45], [2.4,.85,3.8]
  ];
  const link=(a,b)=>a===b?0:rank(a)===rank(b)?1:suit(a)===suit(b)?[0,1.28,.6][Math.abs(a-b)]||0:0;
  function plan(g,h,open){
    const full=(1<<h.length)-1,opts=[],seen=new Set(),memo=new Map();
    const [pair,loss,deny]=styles[g.turn],late=g.stock.length<6||g.round>63;
    const hint=g.taken?.[(g.turn+1)%4];
    const visible=new Set([...g.discard,...g.melds.flat()]);
    const risk=c=>hint==null||visible.has(hint)?0:link(c,hint)*deny;
    const cards=mask=>h.filter((_,i)=>mask&(1<<i));
    for(let mask=1;mask<=full;mask++){
      const part=cards(mask);
      if(valid(part))opts.push({mask,part,at:-1});
      for(let at=0;at<g.melds.length;at++){
        const pile=g.melds[at];
        if(part.some(c=>suit(c)!==suit(pile[0])&&rank(c)!==rank(pile[0])))continue;
        if(valid(pile.concat(part)))opts.push({mask,part,at})
      }
    }
    let best=null;
    function finish(mask){
      if(memo.has(mask))return memo.get(mask);
      const left=cards(mask);
      let result={cost:Infinity};
      for(const c of left.length?left:[null]){
        if(c===open&&left.length>1)continue;
        const rest=left.filter(x=>x!==c);
        let cost=rest.length?risk(c)+rest.length*12:-200;
        for(const [i,x] of rest.entries()){
          cost+=score(x)*(late?3:loss);
          if(!late)for(let j=0;j<i;j++)cost-=link(x,rest[j])*pair
        }
        cost+=Math.random()*.55;
        if(cost<result.cost)result={cost,discard:c}
      }
      memo.set(mask,result);return result
    }
    function visit(mask,start,used,plays){
      const key=mask+'|'+start+'|'+used;
      if(seen.has(key))return;
      seen.add(key);
      const choice=finish(mask);
      if(!best||choice.cost<best.cost)best={...choice,plays};
      for(let i=start;i<opts.length;i++){
        const o=opts[i],bit=o.at<0?0:1<<o.at;
        if((mask&o.mask)!==o.mask||(bit&used))continue;
        visit(mask^o.mask,i+1,used|bit,plays.concat(o))
      }
    }
    visit(full,0,0,[]);return best
  }
  function bot(g){
    if(g.won!==null||g.drawn)return;
    const h=g.hands[g.turn],top=g.discard.at(-1),start=h.length,who=names[g.turn];
    const offer=top==null?null:plan(g,h.concat(top),top);
    const combo=offer?.plays.some(p=>p.part.includes(top));
    const ties=top==null?0:h.reduce((n,c)=>n+link(c,top),0);
    const take=!!offer&&(combo||g.stock.length>4&&ties>1.3&&score(top)<=Math.max(...h.map(score)));
    draw(g,take);
    const move=take?offer:plan(g,h,-1);
    for(const o of move.plays)meld(g,o.part,o.at);
    const used=start+1-h.length,c=move.discard;
    if(h.length)drop(g,c);
    g.log.push(who+(take?' vzame '+face(top):' vleče')+(used?' · odloži '+used+' na mizo':'')+(c!=null?' in odvrže '+face(c):''));
    g.log=g.log.slice(-3)
  }
  const face=c=>['A','2','3','4','5','6','7','8','9','10','J','Q','K'][rank(c)]+'♠♥♦♣'[suit(c)];
  function open(id,s,save,title='Srebrni petelin'){
    const el=document.getElementById('tavern');
    let g,selected=[],msg='',timer;
    const btn=(k,v,css='')=>'<button data-move="'+k+'" class="'+css+'">'+v+'</button>';
    const card=c=>{
      const f=face(c),suit=f.slice(-1),rank=f.slice(0,-1),active=selected.includes(c);
      return '<button class="card '+('♥♦'.includes(suit)?'red ':'')+(active?'held':'')+'" data-move="c'+c+'" aria-label="'+f+'" aria-pressed="'+active+'"><b>'+rank+'</b><i>'+suit+'</i><b>'+rank+'</b></button>'
    };
    const meals=[['Jabolčnik',2,14],['Rženi kruh',3,22],['Ješprenj z jurčki',5,46],['Studenčnica',0,4]];
    function paint(){
      const expanded=el.querySelector('details')?.open,focus=el.querySelector(':focus')?.dataset.move;
      let html='<header><div><small>'+(g?'HIŠNI REMI':'KRČMA')+'</small><h2>'+title+'</h2></div>'+btn('close','Vstani ×')+'</header>';
      if(!g){
        html+='<p>Življenje '+s.hp+' / '+s.maxHp+'　 ·　 '+s.inventory.coin+' bakrencev</p><div class="meals">'+meals.map(([n,c,h],i)=>btn('eat'+i,n+' <small>+'+h+' življenja · '+(c?c+' bakr.':'brezplačno')+'</small>')).join('')+'</div><p>'+msg+'</p>'+btn('play','Prisedi k remiju · 3 računalniški tekmeci');
      }else{
        const h=g.hands[0],end=g.won!==null;
        html+='<div class="seats">'+names.map((n,i)=>'<span class="'+(g.turn===i?'turn':'')+'">'+n+(i?' <small>AI</small>':'')+' <b>'+g.hands[i].length+'</b></span>').join('')+'</div>';
        html+='<div class="felt">'+(g.melds.map((a,i)=>btn('m'+i,a.map(face).join(' '))).join('')||'<span>Prostor za nize in skupine</span>')+'</div><div class="moves">';
        if(end)html+='<h3>'+names[g.won]+' zmaga! '+(g.points?'Točke v roki · '+g.points.join(' / '):'')+'</h3>'+btn('play','Nova igra')+btn('bar','K točilnemu pultu');
        else if(g.turn)html+='<p>Na potezi · '+names[g.turn]+'</p>';
        else if(!g.drawn)html+=btn('draw','Vzemi s kupa · '+g.stock.length)+btn('take','Vzemi odprto · '+face(g.discard.at(-1)));
        else html+=btn('meld','Položi niz ali skupino')+btn('drop','Odvrzi eno');
        const prompt=end?'':g.turn?g.log.at(-1):!g.drawn?g.log.length?g.log.join('　·　'):'Najprej vzemi karto.':selected.length?'Označene karte · '+selected.length:'Izberi karte za mizo ali eno za odmet.';
        html+='</div><div class="hand">'+h.sort((a,b)=>a-b).map(card).join('')+'</div><p aria-live="polite">'+(msg||prompt||'')+'</p>'+
        '<details><summary>Pravila hišnega remija</summary><p>Zora gradi nize. Vid se hitro znebi dragih kart. Lipa si zapomni, kaj pobiraš.</p>Ti in trije domačini dobite po sedem kart. Vzemi eno. Označi vsaj tri iste vrednosti ali zaporedne karte iste barve in jih položi. As je nizek. Izbrane karte lahko dodaš tudi s klikom na niz na mizi. Odvrzi eno karto, vendar ne ravnokar vzete odprte. Zmaga prvi brez kart. Če zmanjka kupa ali po 72 potezah zmaga najmanjši seštevek (as 1, slike 10, ob izenačenju prvi po vrstnem redu). Brez stav. Ko vstaneš, se partija konča.</details>'
      }
      el.innerHTML=html;
      if(expanded&&el.querySelector('details'))el.querySelector('details').open=true;
      if(focus)el.querySelector('[data-move="'+focus+'"]')?.focus({preventScroll:true})
    }
    function next(){
      if(g&&g.won===null&&g.turn)timer=setTimeout(()=>{if(!el.open||!g)return;bot(g);paint();next()},610)
    }
    if(id==='cards')g=deal();
    el.onclose=()=>{clearTimeout(timer);el.onclick=null};
    el.onclick=e=>{
      const a=e.target.closest('button')?.dataset.move;if(!a)return;
      if(a==='close'){el.close();return}
      if(g&&g.turn&&g.won===null)return;
      msg='';
      if(a==='play'){g=deal();selected=[]}
      else if(a==='bar'){g=null;selected=[]}
      else if(a.startsWith('eat')){
        const [n,c,h]=meals[+a.slice(3)];
        if(s.hp>=s.maxHp)msg='Življenje je že polno.';
        else if(s.inventory.coin<c)msg='Premalo bakrencev. Voda je na hišo.';
        else{s.inventory.coin-=c;s.hp=Math.min(s.maxHp,s.hp+h);GameAudio.play('heal');msg=n+' ti povrne moči.';save()}
      }else if(!g||g.won!==null)return;
      else if(a==='draw'||a==='take'){draw(g,a==='take');msg='Izberi karte za mizo ali eno za odmet.'}
      else if(!g.drawn)msg='Najprej vzemi karto.';
      else if(a[0]==='c'){const c=+a.slice(1);selected=selected.includes(c)?selected.filter(v=>v!==c):selected.concat(c);GameAudio.play('paper')}
      else if(a==='drop'){
        if(selected.length===1&&drop(g,selected[0])){selected=[];next()}else msg='Izberi eno drugo karto za odmet.'
      }else if(a[0]==='m'){
        if(meld(g,selected,a==='meld'?-1:+a.slice(1))){selected=[];msg='Dodaj še karte ali eno odvrzi.'}
        else msg='Izbor ne sestavlja veljavne skupine ali niza.'
      }
      paint()
    };
    paint();el.showModal()
  }
  return {open,valid,deal,draw,bot,meld,drop}
})();
