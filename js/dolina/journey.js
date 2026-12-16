Dolina.journey=(()=>{
  const $=id=>document.getElementById(id);
  const tales=[
    ['Zeleni Jurij','Ob jurjevem so v Beli krajini mladeniča odeli v zelenje. Z druščino je obiskal domačije. Zelena vejica je hiši obetala rodovitno leto.'],
    ['Kurent','Ko po Ptujskem polju zadonijo zvonci, se med hišami prikažejo kurenti. S poskoki odganjajo zimo in kličejo pomlad. Na pasu jim med zvonci plapolajo robci.'],
    ['Kralj Matjaž','Pod Peco spi kralj s svojo vojsko. Glavo je naslonil na mizo. Ko bo brada devetkrat objela mizo, se bo prebudil in ljudem prinesel pravičnost.'],
    ['Zlatorog','V gorah je bele črede vodil gams z zlatimi rogovi. Lovec iz Trente ga je ranil. Iz krvi je pognala triglavska roža in Zlatorogu povrnila moč. Lovca je pogubila želja po zakladu.'],
    ['Žalik žene','O dobrih ženah iz gozdov in gora so pripovedovali, da so kmetom svetovale, kdaj sejati in žeti. V tej dolini žalik žena čuva izvir pod bukvijo.'],
    ['Blejski zvon','Grajska vdova je dala uliti zvon za otoško cerkev. Potopil se je skupaj s čolnom. Pozneje je na otok prispel nov zvon. Starega naj bi še vedno slišali iz globin.'],
    ['Kresnik','Ko so bili dnevi najdaljši, so ljudje po gričih prižigali kresove. O Kresniku so pripovedovali kot o branilcu pridelka, ki se bori s sovražnimi silami.']
  ];
  const oak='M0 25Q-3 13-1 0L-3 -18M0 6Q-12 0-19 -14L-20 -21M-8 -3L-9 -18L-5 -24M-16 -9L-26 -11M0 12Q12 4 17 -8L21 -19M9 4L9 -13L13 -20M0 2L8 -10M-2 -10L4 -21L3 -26M0 14Q-9 5-24 3L-29 -2M-18 4L-25 9M12 2L24 -4L27 -10M16 0L26 5M-14 25Q-6 22 0 16Q6 22 15 25M-6 27L0 22L5 27';
  const leaves=[[-28,0],[-26,-10],[-21,-19],[-14,-24],[-6,-25],[2,-29],[10,-25],[19,-22],[26,-14],[29,-6],[27,3],[21,10],[13,11],[-26,8],[-17,10],[-14,-12],[-12,-18],[4,-16],[15,-12],[-21,-4],[20,-5]];
  const paths=oak+leaves.map(([x,y])=>' M'+(x-2)+' '+(y+2)+'q-4 -5 5 -6q2 6 -5 6Z').join('');
  const logo=document.querySelector('.sigil svg');
  if(logo)logo.innerHTML='<circle r="42"/><circle r="38"/><path stroke-width="2.55" stroke-linecap="round" stroke-linejoin="round" d="'+paths+'"/><path d="M0 -50l5 8 -5 6 -5 -6Z M0 50l5 -8 -5 -6 -5 6Z"/>';
  function crest(c){
    c.save();c.translate(256,351);c.scale(6.12,6.12);
    c.strokeStyle='#ffdc78';c.lineJoin='round';c.lineCap='round';c.lineWidth=3.12;
    c.stroke(new Path2D(paths));c.lineWidth=.95;c.beginPath();c.arc(0,0,35,0,2*Math.PI);c.stroke();c.restore()
  }
  let n=0;
  try{n=(Number(localStorage.getItem('mah-tale'))||0)%3;localStorage.setItem('mah-tale',''+(n+1))}catch{}
  function loading(){
    const [head,text]=tales[n%3];n++;
    $('loadingScreen').querySelector('h2').textContent=head;$('loadingTip').textContent=text
  }
  const stories='<div class="story-art"></div><h3>Izročilo ob ognju</h3>'+tales.map(([head,text],i)=>'<details '+(!i?'open':'')+'><summary>'+head+'</summary><p>'+text+'</p></details>').join('')+'<p class="sources">Priredbe po ljudskem izročilu. Poti, pogovori in darovi v igri so izmišljeni.</p>';
  loading();$('lore').insertAdjacentHTML('afterbegin','<div class="story-reader">'+stories+'</div>');
  $('storiesBtn').onclick=()=>{
    const p=$('menuPanel');$('saveSlots').classList.add('hidden');
    p.classList.remove('hidden');p.innerHTML='<button id="panelClose">Zapri</button><div class="story-reader">'+stories+'</div>';
    $('panelClose').onclick=()=>p.classList.add('hidden');p.scrollTop=0
  };
  const groups=[
    ['Premikanje',[['w','Naprej'],['s','Nazaj / zavri'],['a','Levo / zavij'],['d','Desno / zavij'],[' ','Skok / vzpon'],['c','Počep / preval / spust']]],
    ['Pogled',[['arrowleft','Levo'],['arrowright','Desno'],['arrowup','Navzgor'],['arrowdown','Navzdol'],['r','Poravnaj / sprosti tarčo']]],
    ['Dejanja',[['e','Uporabi / potrdi'],['tab','Zamenjaj cilj'],['f','Napad'],['1','Hrana'],['2','Kresnica'],['3','Vilinska rosa']]],
    ['Raziskovanje',[['q','Pokliči / pristani'],['i','Nahrbtnik'],['m','Zemljevid'],['j','Naloge']]]
  ];
  const list=groups.flatMap(([,a])=>a.map(b=>b[0])),defaults=()=>Object.fromEntries(list.map(a=>[a,a]));
  let binding=defaults(),pending=null;
  const valid=k=>/^[a-z0-9ščž]$/.test(k)||['arrowleft','arrowright','arrowup','arrowdown','tab',' ','shift','enter'].includes(k);
  try{
    const b=JSON.parse(localStorage.getItem('mah-bindings'));
    if(b&&list.every(k=>valid(b[k]))&&new Set(list.map(k=>b[k])).size===list.length)binding=Object.fromEntries(list.map(k=>[k,b[k]]))
  }catch{}
  const name=k=>({' ':'Presledek',arrowup:'↑',arrowdown:'↓',arrowleft:'←',arrowright:'→',tab:'Tab',shift:'Shift',enter:'Enter'})[binding[k]]||binding[k].toUpperCase();
  const input=e=>{
    const v=e.key.toLowerCase(),k=list.find(x=>binding[x]===v);
    return k??(list.includes(v)?'unbound':v)
  };
  function hints(){
    document.querySelectorAll('[data-bind]').forEach(b=>b.textContent=name(b.dataset.bind));
    for(const [id,key] of [['quickFood','1'],['quickSpell','2'],['quickDew','3']]){
      const btn=$(id);btn.querySelector('kbd').textContent=name(key);
      btn.title=name(key)+' · '+btn.getAttribute('aria-label')
    }
    $('dialogue').querySelector('kbd').textContent=name('e');$('pauseBag').querySelector('kbd').textContent=name('i');
    $('closeMap').querySelector('kbd').textContent=name('m');
    $('rewardBtn').dataset.shortcut=name('e');
    $('flightHUD').querySelector('span').textContent=name('w')+' let   ·   '+name('s')+' zavora   ·   '+name('a')+' / '+name('d')+' zavoj   ·   '+name(' ')+' vzpon   ·   '+name('c')+' preval / drži za spust   ·   '+name('q')+' pristanek'
  }
  hints();
  function controls(panel,clear){
    panel.querySelector('p')?.remove();pending=null;panel.scrollTop=0;
    const box=document.createElement('div');box.className='bindings';
    box.innerHTML='<p>Klikni tipko in pritisni novo. Če je že v uporabi, se tipki zamenjata. Esc prekliče izbiro.</p>'+groups.map(([group,items])=>'<section><h4>'+group+'</h4>'+items.map(([id,label])=>'<div>'+label+'<button data-bind="'+id+'" aria-label="'+label+'">'+name(id)+'</button></div>').join('')+'</section>').join('')+'<p>Desni gumb in vlečenje za pogled. Kolesce za povečavo. V letu tipko za počep na kratko pritisni za preval ali jo drži za spust.</p><button id="resetBindings">Privzete tipke</button>';
    panel.prepend($('panelClose'));panel.append(box);
    box.onclick=e=>{
      if(!e.target.matches('button'))return;
      clear();pending=null;hints();
      if(e.target.id==='resetBindings'){binding=defaults();persist();return}
      pending=e.target;e.target.textContent='…'
    }
  }
  function persist(){try{localStorage.setItem('mah-bindings',JSON.stringify(binding))}catch{}hints()}
  addEventListener('keydown',e=>{
    if(!pending||!pending.isConnected||pending.closest('.hidden')){pending=null;return}
    e.stopImmediatePropagation();e.preventDefault();if(e.repeat)return;
    const k=e.key.toLowerCase(),key=pending.dataset.bind;
    if(k==='escape'){pending=null;hints();return}
    if(!valid(k)||e.ctrlKey||e.altKey||e.metaKey)return;
    const prev=list.find(a=>binding[a]===k);
    if(prev)binding[prev]=binding[key];binding[key]=k;pending=null;persist()
  },true);
  return {crest,controls,input,name,loading}
})();
