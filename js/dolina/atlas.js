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
    if(labels&&p===c){
      const w=p.measureText(s).width/2+7;
      if(x-w<16||x+w>W-16||y-n<16||y+8>H-16||
        labels.some(([l,t,r,b])=>x+w>l&&x-w<r&&y+8>t&&y-n<b))return;
      reserve(x,y-n*.35,w,n*.72)
    }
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
  const guide=Dolina.routeGuide(G);
  let stamp=0,labels=null;
  function trail(p,points,mini=false){
    if(points.length<2)return;
    p.save();p.lineCap=p.lineJoin='round';
    p.beginPath();p.moveTo(...points[0]);
    for(let i=1;i<points.length-1;i++){
      const [x,y]=points[i],[u,v]=points[i+1];
      p.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
    }
    p.lineTo(...points[points.length-1]);
    p.strokeStyle='#ffedbe';p.lineWidth=mini?5:17;p.stroke();
    p.strokeStyle='#532077';p.lineWidth=mini?3:11;p.stroke();
    p.strokeStyle='#fff0bb';p.lineWidth=mini?1.5:4;
    p.setLineDash(mini?[1,10]:[8,19]);p.stroke();p.restore()
  }
  Dolina.atlas.mini=(p,cx,cy,scale,q)=>{
    if(!q||G.state.scene!=='world')return;
    const r=guide(q,true);
    if(!r)return;
    const points=[[cx,cy]];
    for(let i=r.at;i<r.steps.length;i++){
      const [x,z]=r.steps[i],a=scale*(x-r.x),b=scale*(z-r.z);
      points.push([cx+a,cy+b]);
      if(a*a+b*b>86*86)break
    }
    p.save();p.beginPath();p.arc(cx,cy,74,0,2*PI);p.clip();
    trail(p,points,true);p.restore()
  };
  function reserve(x,y,w,h){labels.push([x-w,y-h,x+w,y+h])}
  function legend(caption,y){
    const words=Dolina.i18n.t(caption).split(/\s+/),lines=[];
    c.save();c.textAlign='center';c.font='600 40px Jelsa, Georgia, serif';
    let line='';
    for(const word of words){
      const str=line?line+' '+word:word;
      if(line&&c.measureText(str).width>W*.59){lines.push(line);line=word}else line=str
    }
    lines.push(line);
    const w=Math.min(W-80,Math.max(...lines.map(s=>c.measureText(s).width))+164),h=38+lines.length*46;
    c.translate(W/2,y>H*.7?32+h/2:H-32-h/2);
    c.fillStyle='#341b40';c.strokeStyle='#f9d38c';c.lineWidth=3;
    c.fillRect(-w/2,-h/2,w,h);c.strokeRect(-w/2+6,-h/2+6,w-12,h-12);
    c.fillStyle='#fff2cd';
    lines.forEach((s,i)=>c.fillText(s,0,14+(i-(lines.length-1)/2)*46,w-120));
    for(const side of [-1,1]){
      c.save();c.translate(side*(w/2-41),0);c.rotate(PI/4);
      c.fillStyle='#ce96ff';c.fillRect(-10,-10,20,20);c.strokeRect(-10,-10,20,20);c.restore()
    }
    c.restore()
  }
  const onSeal=(x,y)=>Dolina.places.settings.some(v=>Math.hypot(x-v[3]*6,y-v[4]*6)<36);
  function mark(x,y,u,v,caption,points=[]){
    legend(caption,v);
    // Keep the hero visible even if the quest starts right next to the fire.
    const flip=v<140?-1:1;
    c.save();c.lineJoin='round';c.lineWidth=5;c.strokeStyle='#fff0be';
    if(Math.hypot(u-x,v-y)>30&&!onSeal(u,v)){
      c.fillStyle='#632991';c.beginPath();c.arc(u,v,13,0,2*PI);c.fill();c.stroke()
    }
    c.translate(x,y);c.rotate(G.state.dir);c.fillStyle='#992f1b';
    c.beginPath();c.moveTo(24,0);c.lineTo(-16,15);c.lineTo(-8,0);c.lineTo(-16,-15);
    c.closePath();c.fill();c.stroke();c.restore();
    // Repaint small patches around the pointer and the travelling highlights.
    const ax=Math.min(W-74,Math.max(74,Math.round(u))),ay=Math.round(v-75*flip);
    const a=ax-72,b=ay-72,back=layer(144,144),token=stamp;
    back.drawImage(canvas,a,b,144,144,0,0,144,144);
    const lights=[];
    let spacing=54;
    for(let i=1;i<points.length;i++){
      const [x0,y0]=points[i-1],[x1,y1]=points[i];
      const length=Math.hypot(x1-x0,y1-y0);
      if(!length)continue;
      while(spacing<=length){
        const px=Math.round(x0+(x1-x0)*spacing/length),py=Math.round(y0+(y1-y0)*spacing/length);
        if(!onSeal(px,py)&&Math.hypot(u-px,v-py)>50&&Math.hypot(ax-px,ay-py)>108&&
          px>30&&px<W-30&&py>30&&py<H-30&&(v>H*.7?py>200:py<H-200)){
          lights.push([px,py,Math.atan2(y1-y0,x1-x0)])
        }
        spacing+=130
      }
      spacing-=length
    }
    const strip=layer(Math.max(1,lights.length)*40,40);
    lights.forEach(([px,py],i)=>strip.drawImage(canvas,px-20,py-20,40,40,i*40,0,40,40));
    function animate(t){
      if(token!==stamp)return;
      lights.forEach(([px,py,angle],i)=>{
        c.drawImage(strip.canvas,i*40,0,40,40,px-20,py-20,40,40);
        c.save();c.translate(px,py);c.rotate(angle);
        const glow=.5+.5*sin(t*.004-i*1.35);
        c.lineCap=c.lineJoin='round';
        stroke(c,'#532077',11,[-6,-9],[5,0],[-6,9]);
        c.globalAlpha=.6+.4*glow;
        stroke(c,'#ffecb6',4+glow*2,[-6,-9],[5,0],[-6,9]);
        c.restore()
      });
      c.save();c.drawImage(back.canvas,a,b);
      const pulse=sin(t*.0031);
      c.translate(ax,ay-6*flip*pulse);c.scale(1,flip);
      dab(c,0,0,62,'#d7a3ffdb','#ab56ff00');
      c.lineJoin='round';c.fillStyle='#562086';
      c.beginPath();c.moveTo(-37,-24);c.lineTo(37,-24);c.lineTo(0,36);c.closePath();
      c.strokeStyle='#45204f';c.lineWidth=11;c.stroke();c.fill();
      c.strokeStyle='#ffeab0';c.lineWidth=5;c.stroke();
      c.fillStyle='#a869da';c.beginPath();c.moveTo(-30,-20);c.lineTo(29,-20);c.lineTo(0,-8);c.fill();
      c.fillStyle='#ffefd2';c.beginPath();c.moveTo(0,-18);c.lineTo(9,-4);c.lineTo(0,12);c.lineTo(-9,-4);c.fill();
      c.restore()
    }
    animate(0);
    if(!G.map||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches)return;
    let last=0;
    function frame(t){
      if(!G.map||token!==stamp)return;
      if(t-last>32){last=t;animate(t)}
      requestAnimationFrame(frame)
    }
    requestAnimationFrame(frame)
  }
  function caveRoute(s,m,r,visited,X,Y){
    const done=s.chests[s.scene]&&s.scene!=='bellCrypt'&&!G.lore.current(s.scene);
    let goal=done?m.start:m.goal;
    const points=[[X(s.x),Y(s.y)]];
    if(m.mode){
      const k=s.scene==='iceBell'?s.iceTune:s.chimes;
      const i=m.mode==='lava'?(s.lavaPad||0)+(done?-1:1):done?-1:
        m.mode==='chime'?m.order[k||0]:m.pads.findIndex((a,i)=>!(s.braziers&(1<<i)));
      const pad=m.pads[i];
      if(pad)goal={x:pad[0]*G.T,y:pad[1]*G.T};
      points.push([X(goal.x),Y(goal.y)])
    }else{
      // Show the explored part of the best corridor, never reveal unseen rooms.
      const id=o=>Math.floor((o.y-r.y)/r.ch)*r.cols+Math.floor((o.x-r.x)/r.cw);
      const from=id(s),to=id(goal),q=[from],seen=new Map([[from,-1]]);
      for(let j=0;j<q.length&&!seen.has(to);j++){
        const at=q[j],cell=m.cells[Math.floor(at/r.cols)]?.[at%r.cols];
        cell?.w.forEach((wall,i)=>{
          const n=at+[-r.cols,1,r.cols,-1][i];
          if(!wall&&!seen.has(n)){q.push(n);seen.set(n,at)}
        })
      }
      const path=[];
      if(seen.has(to))for(let i=to;i!==-1;i=seen.get(i))path.push(i);
      for(const i of path.reverse()){
        const a=G.mazeCenter(i%r.cols,Math.floor(i/r.cols));
        if(i!==from&&!visited[i]){
          const [x,y]=points[points.length-1];points.push([(x+X(a.x))/2,(y+Y(a.y))/2]);break
        }
        points.push([X(a.x),Y(a.y)])
      }
    }
    trail(c,points);
    if(!done)text(c,'Izhod',X(m.start.x),Y(m.start.y)+54,31);
    mark(X(s.x),Y(s.y),X(goal.x),Y(goal.y),G.lore.hint(G.questTarget()))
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
    caveRoute(s,m,r,visited,X,Y)
  }
  return ()=>{
    stamp++;labels=null;
    if(!paper)init();
    const s=G.state,m=G.lore.room(),t=performance.now()/1000;
    if(m){underground(s,m,t);return}
    const r=guide(G.questTarget()),u=6/G.T;
    const points=[[r.x*6,r.z*6],...r.steps.slice(r.at).map(([x,z])=>[6*x,6*z])];
    c.drawImage(paper.canvas,0,0);clouds(s,t);
    c.globalAlpha=.54;c.drawImage(fog.canvas,0,0);c.globalAlpha=1;
    labels=[];reserve(143,115,145,49);reserve(W-83,94,83,84);
    reserve(r.x*6,r.z*6,27,27);reserve(r.u*6,r.v*6,65,136);
    for(let i=0;i<points.length;i+=3)reserve(...points[i],15,15);
    for(const [,,,x,z] of Dolina.places.settings)reserve(x*6,z*6,27,27);
    // Numbered seals connect the six tales to the same locations as the journal.
    for(const [i,v] of Dolina.places.settings.entries()){
      const [id,,region,u,z]=v,active=s.track===id;
      text(c,region,(i===5?446:u)*6,(z+(i===2||i===3?-7:10))*6,active?36:32)
    }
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
    for(const h of Dolina.east.pins)text(c,h.kind==='mill'?'⚙':'⚑',h.x*6,h.z*6,27);
    for(const o of G.adventure.lots)if(G.adventure.eligible(o))text(c,G.adventure.own(o)?'⌂ Dom':'⌂ '+o.name,o.x*u,o.y*u,17);
    for(const o of [...G.lore.ledges,G.lore.known('kresnikInn'),G.lore.known('ajda'),...G.npcs.filter(n=>n.market)]){
      if(s.explored?.[Math.floor(o.x/160)+'_'+Math.floor(o.y/160)])text(c,o.merchant?'✧':o.shape==='ledge'?'▲':'⚑',o.x*u,o.y*u,22)
    }
    labels=null;
    c.save();c.translate(143,115);c.fillStyle='#702e1f';c.font='600 43px Jelsa, Georgia';c.fillText(Dolina.i18n.t('Dolina Jelše'),0,0);
    stroke(c,'#723819',1.6,[-93,11],[93,11]);c.font='bold 14px Georgia';c.fillText(Dolina.i18n.t('K R O N I K E'),0,31);c.restore();
    for(const [x,y] of [[24,24],[W-24,24],[24,H-24],[W-24,H-24]]){
      c.save();c.translate(x,y);c.rotate(PI/4);c.fillStyle='#712e1a';c.fillRect(-8,-8,16,16);c.strokeStyle='#ffdc96';c.lineWidth=1.4;c.strokeRect(-5,-5,10,10);c.restore()
    }
    c.strokeStyle='#634324';c.lineWidth=2;c.strokeRect(7,7,W-14,H-14);c.lineWidth=1;c.strokeRect(12,12,W-24,H-24);
    c.save();c.translate(W-83,94);
    c.beginPath();c.arc(0,0,34,0,PI*2);c.stroke();
    for(let i=0;i<8;i++){const h=i%2?26:49;c.fillStyle='#5a3921';c.beginPath();c.moveTo(0,0);c.lineTo(0,-h);c.lineTo(7,-7);c.closePath();c.fill();stroke(c,'#5a3921',1,[-7,-7],[0,-h]);c.rotate(PI/4)}
    text(c,'S',0,-53);text(c,'J',0,66);text(c,'Z',-60,6);text(c,'V',60,6);c.restore();
    const total=Object.keys(s.explored||{}).filter(key=>{const [x,y]=key.split('_').map(Number);return x>=0&&x<Math.ceil(G.WW/5)&&y>=0&&y<Math.ceil(G.WH/5)}).length;
    if(r.v*6<H*.7)text(c,'Raziskano  ·  '+Math.ceil(100*total/(Math.ceil(G.WW/5)*Math.ceil(G.WH/5)))+' %',W/2,53,24);
    trail(c,points);
    // Keep every interactive seal legible where a trail crosses it.
    for(const [i,[id,,,u,z]] of Dolina.places.settings.entries()){
      const active=s.track===id,done=s.tales[id]>=3;
      c.save();c.translate(u*6,z*6);
      c.fillStyle=done?'#3e5e48':active?'#622790':'#693c29';c.strokeStyle='#ffdc96';c.lineWidth=2;
      c.beginPath();c.arc(0,0,23,0,2*Math.PI);c.fill();c.stroke();
      c.font='bold 29px Georgia';c.fillStyle='#ffedbf';c.textAlign='center';c.fillText(done?'✓':i+1,0,10);
      c.restore();
    }
    const d=Math.round(Math.hypot(r.u-r.x,r.v-r.z));
    mark(6*r.x,6*r.z,6*r.u,6*r.v,Dolina.i18n.t(r.q.label)+(d>1?'   ·   '+d+' m':''),points)
  }
};
// A shared route for the folded map and the inset. Grid coordinates are metres.
// Road cells are cheaper, so paths win over shortcuts when they are nearby.
// Incremental search keeps long trips out of the walking and flight frame loop.
Dolina.routeGuide=function(G){
  const {WW:w,WH:h,T}=G,{abs,floor,hypot,min,max}=Math,total=w*h;
  let cache,search,record,roads,pass,heights,cost,prev,rank,index,heap;
  let count=0;
  const delta=[-1,1,-w,w,-w-1,-w+1,w-1,w+1],around=[0,...delta];
  function prepare(){
    if(!roads){
      roads=new Uint8Array(total);pass=new Int8Array(total);
      heights=new Float32Array(total);cost=new Float32Array(total);rank=new Float32Array(total);
      prev=new Int32Array(total);index=new Int32Array(total);heap=new Int32Array(total+1);
      for(const row of Dolina.paths.lines)for(const [x,z] of row){
        const i=floor(x)+floor(z)*w;
        roads[i]=2;
        for(let j=0;j<4;j++)roads[i+delta[j]]||=1
      }
      for(const [x,z] of G.bridges)for(let i=-5;i<=5;i++)roads[floor(x)+i+floor(z)*w]=2
    }
    const s=G.state;
    if(cache?.state!==s||cache.home!==s.cabin?.built||cache.resources!==G.resources.length){
      cache={state:s,home:s.cabin?.built,resources:G.resources.length};
      pass.fill(0);search=record=null;
      for(const o of G.resources){
        if((o.type!=='tree'&&o.type!=='rock')||s.harvested[o.id])continue;
        const x=o.x/T,z=o.y/T,base=floor(x)+floor(z)*w;
        for(const offset of around){
          const n=base+offset;
          if((n%w+.5-x)**2+(floor(n/w)+.5-z)**2<.54)pass[n]=-1
        }
      }
    }
  }
  function open(i){
    if(pass[i])return pass[i]>0;
    const x=i%w,z=floor(i/w),nav=G.navigation;
    if(x<=0||z<=0||x>=w-1||z>=h-1||G.waterTile(x,z)||nav?.wall(x+.5,z+.5,.43)){
      pass[i]=-1;return false
    }
    pass[i]=1;heights[i]=nav?.ground(x+.5,z+.5)||0;return true
  }
  // Indexed binary heap. Decrease-key never adds a second copy of the cell.
  function push(i){
    let k=index[i]||++count;
    while(k>1&&rank[heap[k>>1]]>rank[i]){
      heap[k]=heap[k>>1];index[heap[k]]=k;k>>=1
    }
    heap[k]=i;index[i]=k
  }
  function pop(){
    const first=heap[1],v=heap[count--];index[first]=-1;
    if(count){
      let k=1;
      while(2*k<=count){
        let j=k*2;if(j<count&&rank[heap[j+1]]<rank[heap[j]])j++;
        if(rank[heap[j]]>=rank[v])break;
        heap[k]=heap[j];index[heap[k]]=k;k=j
      }
      heap[k]=v;index[v]=k
    }
    return first
  }
  function start(x,z,u,v,id){
    count=0;index.fill(0);
    const pos=floor(x)+floor(z)*w;
    let best=Infinity,origin=-1;
    for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){
      const i=pos+a+b*w,d=(i%w+.5-x)**2+(floor(i/w)+.5-z)**2;
      if(d<best&&open(i)){best=d;origin=i}
    }
    // Most quest props occupy their own cell. End at their nearest approach.
    let reach=6.25;
    for(let b=-2;b<=2;b++)for(let a=-2;a<=2;a++){
      const i=floor(u)+a+(floor(v)+b)*w,d=(i%w+.5-u)**2+(floor(i/w)+.5-v)**2;
      if(d<reach&&open(i))reach=d
    }
    search={x,z,u,v,id,reach:max(2.25,reach),remaining:14000,weight:hypot(u-x,v-z)>70?2.3:1.24,nearest:origin,best:Infinity};
    if(origin!==-1){cost[origin]=rank[origin]=0;prev[origin]=-1;push(origin)}
  }
  function advance(limit){
    const s=search,{u,v}=s;
    while(count&&s.remaining>0&&limit-->0){
      s.remaining--;
      const i=pop(),x=i%w+.5,z=floor(i/w)+.5,d=(u-x)**2+(v-z)**2;
      if(d<s.best){s.best=d;s.nearest=i}
      if(d<=s.reach)break;
      if(d<16)s.remaining=min(s.remaining,550);
      for(let j=0;j<8;j++){
        const step=delta[j],n=i+step;
        if(index[n]<0||!open(n))continue;
        const diagonal=j>3;
        if(diagonal){
          const side=step>0?w:-w;
          if(!open(i+side)||!open(n-side))continue
        }
        const rise=abs(heights[n]-heights[i]),len=diagonal?1.4142:1;
        if(rise>1.57*len)continue;
        const g=cost[i]+len*(roads[n]===2?1:roads[n]?1.34:2.41)+rise*.94;
        if(index[n]&&cost[n]<=g)continue;
        const a=abs(n%w+.5-u),b=abs(floor(n/w)+.5-v);
        prev[n]=i;cost[n]=g;rank[n]=g+s.weight*(max(a,b)+.4142*min(a,b));push(n)
      }
    }
    if(count&&s.remaining&&s.best>s.reach)return;
    const steps=[];
    for(let j=s.nearest;j>=0;j=prev[j])steps.push([j%w+.5,floor(j/w)+.5]);
    steps.reverse();if(s.best<=6.25)steps.push([s.u,s.v]);
    record={...s,steps,at:0};search=null
  }
  function route(q,mini=false){
    const s=G.state,x=(s.scene==='world'?s.x:s.returnX??s.x)/T,z=(s.scene==='world'?s.y:s.returnY??s.y)/T;
    if(!s.ride){
      const island=Dolina.east.island(x,z)<1.17;
      if(island!==(Dolina.east.island(q.x/T,q.y/T)<1.17)){
        const stop=G.lore.known(island?'port':'ferry');
        if(stop)q={...stop,label:Dolina.i18n.en?(island?'Take the boat back to shore':'Board the boat on the south shore'):(island?'S pletno se vrni na obalo':'Na južnem bregu se vkrcaj na pletno')}
      }
    }
    const u=q.x/T,v=q.y/T,id=q.id;
    if(s.ride||hypot(u-x,v-z)<2.1)return {x,z,u,v,steps:[[u,v]],at:0,q};
    prepare();
    const same=r=>r&&r.id===id&&abs(r.u-u)<1.1&&abs(r.v-v)<1.1;
    if(same(record)){
      let best=Infinity,near=record.at;
      const steps=record.steps;
      for(let i=max(0,near-4),end=min(steps.length,near+16);i<end;i++){
        const p=steps[i],d=(x-p[0])**2+(z-p[1])**2;
        if(d<best){best=d;near=i}
      }
      if(best<=5.2){record.at=near;return {...record,x,z,u,v,q}}
    }
    if(!same(search)||hypot(x-search.x,z-search.z)>8)start(x,z,u,v,id);
    advance(mini?430:total);
    if(search)return null;
    return {...record,x,z,u,v,q}
  }
  return route
};

