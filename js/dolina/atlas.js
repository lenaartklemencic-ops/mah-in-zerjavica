// The paper, shading and feathered brush are built only when the atlas is opened.
Dolina.atlas=function(G,canvas){
  const W=G.WW*6,H=G.WH*6,c=canvas.getContext('2d'),{sin,cos,PI}=Math;
  const layer=(w=W,h=H)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')};
  let paper,fog,sky,brush,mask,cache;
  let seed=739;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function stroke(p,ink,w,...points){
    p.strokeStyle=ink;p.lineWidth=w;p.beginPath();p.moveTo(...points[0]);points.slice(1).forEach(v=>p.lineTo(...v));p.stroke()
  }
  function text(p,s,x,y,n=19){
    s=Dolina.i18n.t(s);n=Math.max(26,n);
    p.textAlign='center';p.font='600 '+n+'px Jelsa, Georgia, serif';p.lineJoin='round';
    p.strokeStyle='#e7c78fe6';p.lineWidth=4;p.strokeText(s,x,y);p.fillStyle='#422216';p.fillText(s,x,y)
  }
  function dab(p,x,y,r,a,b){
    const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r)
  }
  function init(){
    canvas.width=W;canvas.height=H;
    const p=paper=layer();fog=layer();mask=layer();brush=layer(108,108);sky=layer(512,512);
    const edge=brush.createRadialGradient(54,54,24,54,54,53);
    edge.addColorStop(0,'black');edge.addColorStop(1,'#0000');brush.fillStyle=edge;brush.fillRect(0,0,108,108);
    // Stained paper. Unvisited areas keep faint contours and the principal towns.
    const texture=layer(256,256);
    for(let i=0;i<19900;i++){
      texture.fillStyle=i%2?'#4922081c':'#fff4ce34';
      texture.fillRect(rnd()*256,rnd()*256,rnd()*2+.32,.37+rnd())
    }
    const grain=p.createPattern(texture.canvas,'repeat');
    sky.fillStyle='#bb915e';sky.fillRect(0,0,512,512);
    for(let i=0;i<430;i++){
      const x=rnd()*512,y=rnd()*512,r=16+rnd()*99;
      for(let u=-512;u<=512;u+=512)for(let v=-512;v<=512;v+=512){
        if(x+u<-r||y+v<-r||x+u>512+r||y+v>512+r)continue;
        dab(sky,x+u,y+v,r,i%6?'#ebd7a826':'#68310e27','#b6894700')
      }
    }
    sky.fillStyle=grain;sky.fillRect(0,0,512,512);
    p.fillStyle='#895537';p.fillRect(0,0,W,H);
    dab(p,W*.51,H*.51,828,'#f9dfab','#ad7541');
    for(let i=0;i<1600;i++)dab(p,rnd()*W,rnd()*H,rnd()*64,'#702e0710','#84470f00');
    for(const o of G.resources)if(o.type==='tree')dab(p,o.x*6/32,o.y*6/32,11+rnd()*28,'#4e652133','#6a733100');
    const ink='#623822',sea='#72918a';
    const coast=new Path2D();
    for(let side=0;side<4;side++){
      const count=side%2?H:W;
      for(let t=0;t<=count;t+=6){
        const edge=side===2||side===1&&t>186*6?19+6*sin(t*.022+side)+2*sin(t*.086)+rnd()*3:0;
        const x=[t,W-edge,W-t,edge][side],y=[edge,t,H-edge,H-t][side];
        if(!side&&!t)coast.moveTo(x,y);else coast.lineTo(x,y)
      }
    }
    coast.closePath();
    const outside=new Path2D(coast);outside.rect(0,0,W,H);
    p.fillStyle=sea;p.fill(outside,'evenodd');p.strokeStyle=ink;p.lineWidth=2;p.stroke(coast);
    const river=new Path2D();
    for(let z=0;z<=G.WH;z+=.4)river.lineTo(6*(G.riverCenter(z)+.4),6*z);
    for(const [color,w] of [[ink,27],['#e3bf81',24],[sea,20],['#97b6ae',9]]){
      p.strokeStyle=color;p.lineWidth=w;p.stroke(river)
    }
    const pond=new Path2D();
    for(const [x,z] of Dolina.east.outline)pond.lineTo(x*6,z*6);
    pond.closePath();
    p.fillStyle=sea;p.fill(pond);p.lineWidth=2;p.strokeStyle=ink;p.stroke(pond);
    for(let j=0;j<125;j++){
      const x=1522+rnd()*592,y=703+rnd()*398;
      if(p.isPointInPath(pond,x,y))stroke(p,'#e1cf9d9a',1,[x,y],[x+5+rnd()*13,y])
    }
    // Marsh wash and water channels follow the same height field as the game.
    const {bog,wet}=Dolina.wilds;
    p.save();
    for(let z=70;z<124;z+=.5)for(let x=141;x<215;x+=.5){
      const cover=bog(x,z);if(!cover)continue;
      p.globalAlpha=.44*cover;p.fillStyle=wet(x,z)?'#437a7a':'#797338';p.fillRect(x*6,z*6,3,3)
    }
    p.restore();
    for(let i=0;i<176;i++){
      const x=144+rnd()*68,z=72+rnd()*51;
      if(bog(x,z)<.62)continue;
      const a=x*6,b=z*6;
      if(wet(x,z))stroke(p,'#f3db9d99',1.25,[a-3,b],[a+6,b]);
      else for(const s of [-1,0,1])stroke(p,'#67553393',1,[a,b],[a+3*s,b-5+rnd()*2])
    }
    for(let x=225;x<476;x+=1)for(let z=5;z<101;z++){
      const a=Dolina.east.snow(x,z);if(!a)continue;
      p.fillStyle='rgba(226,234,225,'+a*(.83-.34*Math.sin(x*.31)*Math.sin(z*.09))+')';p.fillRect(x*6,z*6,6,6)
    }
    // The ink follows the actual masonry and its four open entrances.
    p.save();p.lineCap='round';
    for(const [x,z,u,v] of Dolina.east.walls)stroke(p,'#614432',7,[x*6,z*6],[u*6,v*6]);
    for(const [x,z,k] of Dolina.east.watchtowers){
      p.beginPath();p.arc(6*x,6*z,6*k,0,PI*2);p.fillStyle='#be8753';p.fill();
      p.strokeStyle='#5e3827';p.lineWidth=2.8;p.stroke()
    }
    for(const [x,z,r] of Dolina.east.gates)for(const d of [-24,24]){
      p.fillStyle='#5e3827';p.fillRect(x*6+(r?0:d)-9,z*6+(r?d:0)-9,18,18)
    }
    p.restore();
    Dolina.paths.ink(p,6,0,0,'#805033','#f4d18e',5.2);
    for(const [x,z] of G.bridges){
      p.save();p.translate(x*6,z*6);
      p.fillStyle='#ebd69b';p.fillRect(-18,-5,36,10);
      for(const y of [-5,5])stroke(p,ink,2,[-19,y],[19,y]);
      for(let i=-16;i<17;i+=4)stroke(p,ink,.84,[i,-5],[i,5]);
      p.restore()
    }
    for(let j=0;j<3;j++)for(let i=0;i<55;i++){
      const x=i*25+rnd()*20,y=28+j*29+19*sin(i*.27),h=rnd()*43+20;
      p.beginPath();p.moveTo(x-26,y);p.lineTo(x-6,y-h*.78);p.lineTo(x,y-h);p.lineTo(x+10,y-h*.42);p.lineTo(x+14,y-h*.56);p.lineTo(x+32,y);
      p.fillStyle='#dfc797';p.fill();p.strokeStyle='#5b412f';p.lineWidth=1.3;p.stroke();
      if(x>402&&x<652){p.fillStyle='#efe2be';p.beginPath();p.moveTo(x-7,y-.68*h);p.lineTo(x,y-h);p.lineTo(x+5,y-.73*h);p.lineTo(x+1,y-.81*h);p.closePath();p.fill()}
      for(let k=0;k<7;k++)stroke(p,'#795235',.84,[x+k*1.35,y-h*.83+k*.055*h],[x+2+k*2,y-2])
    }
    for(const o of G.resources)if(o.type==='tree'){
      const x=o.x*6/32,y=o.y*6/32;
      if(o.snag){
        stroke(p,ink,1.3,[x-1,y],[x,y-6],[x-3,y-10]);stroke(p,ink,1.1,[x-1,y-4],[x+5,y-9]);continue
      }
      p.fillStyle=rnd()>.5?'#788049':'#57683d';
      p.strokeStyle='#41341e';p.lineWidth=1;
      p.beginPath();p.moveTo(x-3.7,y-1);p.lineTo(x-1,y-6);p.lineTo(x-3,y-5);
      p.lineTo(x,y-11-rnd()*3);p.lineTo(x+3,y-5);p.lineTo(x+1.6,y-6);p.lineTo(x+4,y-1);
      p.closePath();p.fill();p.stroke();stroke(p,'#564228',1,[x,y-4],[x,y+1])
    }
    p.fillStyle='#98a15e';p.beginPath();p.ellipse(1716,912,66,48,0,0,PI*2);p.fill();p.strokeStyle=ink;p.stroke();
    for(const o of G.portals){
      if(o.secret)continue;
      const x=o.x*6/32,y=o.y*6/32;
      if(G.lore.mazes[o.id]){
        p.fillStyle='#533829';p.beginPath();p.arc(x,y,7,PI,2*PI);p.fill();continue
      }
      p.fillStyle='#f0d7a1';p.strokeStyle=ink;p.lineWidth=1.6;
      p.fillRect(x-5,y-8,10,9);p.strokeRect(x-5,y-8,10,9);
      p.beginPath();p.moveTo(x-8,y-7);p.lineTo(x,y-15);p.lineTo(x+8,y-7);p.closePath();
      p.fillStyle='#9c4030';p.fill();p.stroke();p.fillStyle=ink;p.fillRect(x-1.6,y-4,3.2,5)
    }
    p.fillStyle=grain;p.fillRect(0,0,W,H);
    for(const x of [W/3,W*2/3]){
      const fold=p.createLinearGradient(x-21,0,x+19,0);
      for(const [at,color] of [[0,'#602c1400'],[.47,'#71331533'],[.51,'#fff6dc73'],[1,'#ffeecc00']])fold.addColorStop(at,color);
      p.fillStyle=fold;p.fillRect(x-21,0,40,H)
    }
  }
  function clouds(s,t){
    const entries=Object.entries(s.explored||{}),stamp=entries.length;
    if(!cache||cache.s!==s||stamp!==cache.stamp||cache.fading){
      mask.clearRect(0,0,W,H);cache={s,stamp,fading:false};
      for(const [key,at] of entries){
        const [x,y]=key.split('_').map(Number),a=Math.max(.2,Math.min(1,(Date.now()-at)/1200));
        if(a<1)cache.fading=true;
        mask.globalAlpha=a;mask.drawImage(brush.canvas,x*30-63,y*30-63,156,156)
      }
    }
    if(cache.drawn&&!cache.fading)return;
    const pattern=fog.createPattern(sky.canvas,'repeat');
    fog.globalAlpha=1;fog.fillStyle=pattern;fog.fillRect(0,0,W,H);
    fog.globalCompositeOperation='destination-out';fog.drawImage(mask.canvas,0,0);
    fog.globalCompositeOperation='source-over';cache.drawn=true
  }
  function pin(x,y,hero,t){
    c.save();c.translate(x,y);
    c.strokeStyle=hero?'#fff5cd':'#593816';c.fillStyle=hero?'#942a1c':'#ffd967';c.lineWidth=2;
    c.beginPath();c.arc(0,0,15+2*sin(3*t),0,7);c.stroke();
    c.beginPath();
    if(hero){
      c.rotate(G.state.dir);c.moveTo(13,0);c.lineTo(-10,9);c.lineTo(-5,0);c.lineTo(-10,-9)
    }else{
      c.moveTo(0,-12);c.lineTo(9,0);c.lineTo(0,12);c.lineTo(-9,0)
    }
    c.closePath();c.fill();c.stroke();c.restore()
  }
  function underground(s,m,t){
    const r=G.MAZE,k=2.65,X=x=>W/2+(x-480)*k,Y=y=>H/2+(y-313)*k;
    c.fillStyle=c.createPattern(sky.canvas,'repeat');c.fillRect(0,0,W,H);
    c.strokeStyle='#583017';c.lineWidth=4;c.strokeRect(15,15,W-30,H-30);
    text(c,G.lore.known(s.scene).name,W/2,53,28);
    const visited=s.roomPaths[s.scene]||{};
    m.cells.forEach((row,j)=>row.forEach((cell,i)=>{
      if(!m.mode&&!visited[j*r.cols+i])return;
      const x=X(r.x+r.cw*i),y=Y(r.y+r.ch*j),w=k*r.cw,h=k*r.ch;
      c.fillStyle='#edcf96';c.fillRect(x,y,w+1,h+1);
      const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
      cell.w.forEach((wall,l)=>{if(wall)stroke(c,'#56301c',6,corners[l],corners[(l+1)%4])})
    }));
    if(m.mode){
      if(m.mode==='lava'){c.fillStyle='#aa3925';c.fillRect(X(r.x),Y(r.y),k*r.cols*r.cw,k*r.rows*r.ch)}
      for(const [i,[a,b]] of m.pads.entries()){
        c.beginPath();c.arc(X(a*32),Y(b*32),m.mode==='lava'?90:51,0,2*PI);
        c.fillStyle=m.mode==='lava'?'#d2b37c':m.mode==='chime'?['#eaac22','#3c63c1','#238e57'][i]:'#88402a';c.fill()
      }
    }
    pin(X(m.goal.x),Y(m.goal.y),false,t);text(c,'Izhod',X(m.start.x),Y(m.start.y)+33);pin(X(s.x),Y(s.y),true,t)
  }
  return ()=>{
    if(!paper)init();
    const s=G.state,m=G.lore.room(),t=performance.now()/1000;
    if(m){underground(s,m,t);return}
    const q=G.questTarget(),world=s.scene==='world',u=6/32;
    c.drawImage(paper.canvas,0,0);clouds(s,t);
    c.globalAlpha=.54;c.drawImage(fog.canvas,0,0);c.globalAlpha=1;
    for(const [x,y,n] of [[17,61,'Jelševa vas'],[43,69,'Kresnikovo'],[83,28,'Matjaževo'],[166,98,'Tihi marost'],[63,100,'Jaromirov mlin'],[152,61,'Lipov Dol'],[185,29,'Beli gaj'],[110,65,'Goblinska tabora'],[178,16,'Perunove ruševine']])text(c,n,x*6,y*6,22);
    for(const [x,z,title] of Dolina.province.regions)text(c,title,6*x,6*z,17);
    for(const [i,title] of Dolina.east.districts.entries()){
      const x=i%2?431:385,z=i<2?201:231;
      text(c,title,x*6,z*6,26)
    }
    text(c,'Sivi zobje',102*6,14*6,17);
    text(c,'Matjaževa jama',84*6,9*6,16);
    for(const o of G.portals)if(o.secret&&s.chests[o.id])text(c,'∩',o.x*u,o.y*u,25);
    for(const o of G.lore.places)if(o.reward&&!s.discoveries[o.id]&&s.explored?.[Math.floor(o.x/160)+'_'+Math.floor(o.y/160)])
      text(c,'✦',o.x*u,o.y*u,28);
    c.save();c.translate(143,115);c.fillStyle='#702e1f';c.font='600 43px Jelsa, Georgia';c.fillText(Dolina.i18n.t('Dolina Jelše'),0,0);
    stroke(c,'#723819',1.6,[-93,11],[93,11]);c.font='bold 14px Georgia';c.fillText(Dolina.i18n.t('K R O N I K E'),0,31);c.restore();
    for(const [x,y] of [[24,24],[W-24,24],[24,H-24],[W-24,H-24]]){
      c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle='#712e1a';c.fillRect(-8,-8,16,16);c.strokeStyle='#ffdc96';c.lineWidth=1.4;c.strokeRect(-5,-5,10,10);c.restore()
    }
    for(const h of Dolina.east.pins)text(c,h.kind==='mill'?'⚙':'⚑',h.x*6,h.z*6,27);
    for(const o of G.adventure.lots)if(G.adventure.eligible(o))text(c,G.adventure.own(o)?'⌂ Dom':'⌂ '+o.name,o.x*u,o.y*u,17);
    for(const o of [...G.lore.ledges,G.lore.known('kresnikInn'),G.lore.known('ajda'),...G.npcs.filter(n=>n.market)]){
      if(s.explored?.[Math.floor(o.x/160)+'_'+Math.floor(o.y/160)])text(c,o.merchant?'✧':o.shape==='ledge'?'▲':'⚑',o.x*u,o.y*u,22)
    }
    // Numbered seals connect the six tales to the same locations as the journal.
    for(const [i,v] of Dolina.places.settings.entries()){
      const [id,,region,u,z]=v,active=s.track===id,done=s.tales[id]>=3;
      c.save();c.translate(u*6,z*6);
      c.fillStyle=done?'#3e5e48':active?'#904023':'#693c29';c.strokeStyle='#ffdc96';c.lineWidth=2;
      c.beginPath();c.arc(0,0,23,0,2*Math.PI);c.fill();c.stroke();
      c.font='bold 29px Georgia';c.fillStyle='#ffedbf';c.textAlign='center';c.fillText(done?'✓':i+1,0,10);
      c.restore();
      text(c,region,(i===5?446:u)*6,(z+(i===2||i===3?-7:10))*6,active?36:32)
    }
    const a=Date.now()/1000;
    pin(q.x*u,q.y*u,false,a);pin((world?s.x:s.returnX)*u,(world?s.y:s.returnY)*u,true,a);
    c.strokeStyle='#634324';c.lineWidth=2;c.strokeRect(7,7,W-14,H-14);c.lineWidth=1;c.strokeRect(12,12,W-24,H-24);
    c.save();c.translate(W-83,94);
    c.beginPath();c.arc(0,0,34,0,PI*2);c.stroke();
    for(let i=0;i<8;i++){const h=i%2?26:49;c.fillStyle='#5a3921';c.beginPath();c.moveTo(0,0);c.lineTo(0,-h);c.lineTo(7,-7);c.closePath();c.fill();stroke(c,'#5a3921',1,[-7,-7],[0,-h]);c.rotate(PI/4)}
    text(c,'S',0,-53);text(c,'J',0,66);text(c,'Z',-60,6);text(c,'V',60,6);c.restore();
    const total=Object.keys(s.explored||{}).filter(key=>{const [x,y]=key.split('_').map(Number);return x>=0&&x<Math.ceil(G.WW/5)&&y>=0&&y<Math.ceil(G.WH/5)}).length;
    text(c,'Raziskano  ·  '+Math.ceil(100*total/(Math.ceil(G.WW/5)*Math.ceil(G.WH/5)))+' %',W/2,53,24);
    c.save();c.translate(W/2,H-42);c.font='600 23px Jelsa, Georgia';
    const caption='◆   '+Dolina.i18n.t(q.label),len=Math.min(W-68,c.measureText(caption).width+74);
    c.fillStyle='#522d20';c.fillRect(-len/2,-22,len,44);
    c.strokeStyle='#dcad66';c.strokeRect(-len/2+4,-18,len-8,36);
    c.fillStyle='#ffeab5';c.fillText(caption,0,7,len-18);c.restore()
  }
};
