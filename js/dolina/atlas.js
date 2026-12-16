// The paper, cloud tile and feathered brush are built only when the atlas is opened.
Dolina.atlas=function(G,canvas){
  const W=1320,H=780,c=canvas.getContext('2d'),{sin,cos,PI}=Math;
  const layer=(w=W,h=H)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a.getContext('2d')};
  let paper,fog,sky,brush,mask,cache;
  let seed=739;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  function stroke(p,ink,w,...points){
    p.strokeStyle=ink;p.lineWidth=w;p.beginPath();p.moveTo(...points[0]);points.slice(1).forEach(v=>p.lineTo(...v));p.stroke()
  }
  function text(p,s,x,y,n=19){
    p.textAlign='center';p.font='italic bold '+n+'px Georgia';p.lineJoin='round';p.strokeStyle='#eddbabe6';p.lineWidth=4;p.strokeText(s,x,y);p.fillStyle='#452e1c';p.fillText(s,x,y)
  }
  function dab(p,x,y,r,a,b){
    const g=p.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,a);g.addColorStop(1,b);p.fillStyle=g;p.fillRect(x-r,y-r,2*r,2*r)
  }
  function init(){
    canvas.width=W;canvas.height=H;
    const p=paper=layer();fog=layer();mask=layer();brush=layer(108,108);sky=layer(512,512);
    const edge=brush.createRadialGradient(54,54,24,54,54,53);
    edge.addColorStop(0,'black');edge.addColorStop(1,'#0000');brush.fillStyle=edge;brush.fillRect(0,0,108,108);
    sky.fillStyle='#adafa6';sky.fillRect(0,0,512,512);
    for(let i=0;i<224;i++){
      const x=rnd()*512,y=rnd()*512,r=20+rnd()*65;
      for(let u=-512;u<=512;u+=512)for(let v=-512;v<=512;v+=512){
        if(x+u<-r||y+v<-r||x+u>512+r||y+v>512+r)continue;
        dab(sky,x+u,y+v,r,i%4?'#faf0ce9f':'#4654638a','#c9cbc000')
      }
    }
    // Engraved cloud banks. Wrap both edges so the two moving layers tile cleanly.
    for(let i=0;i<38;i++){
      const x=rnd()*512,y=rnd()*512,u=.41+rnd()*.85;
      for(let dx=-512;dx<=512;dx+=512)for(let dy=-512;dy<=512;dy+=512){
        const a=x+dx,b=y+dy;if(a<-116||a>628||b<-60||b>580)continue;
        sky.save();sky.translate(a,b);sky.scale(u,u);
        const g=sky.createLinearGradient(0,-37,0,24);
        g.addColorStop(0,'#fff6d8ed');g.addColorStop(.58,'#dddac79c');g.addColorStop(1,'#686d7100');
        const cloud=new Path2D('M-87 5 Q-72 -10 -54 -6 Q-48 -24 -27 -17 C-21 -48 19 -45 24 -19 Q47 -29 56 -6 Q76 -10 88 4 C42 30 -39 31 -87 5');
        sky.fillStyle=g;sky.fill(cloud);sky.strokeStyle='#7d725b4f';sky.lineWidth=1.1;
        sky.stroke(new Path2D('M-87 5 Q-72 -10 -54 -6 Q-48 -24 -27 -17 C-21 -48 19 -45 24 -19 Q47 -29 56 -6 Q76 -10 88 4 M-28 -18 C-33 9 2 4 -8 -9 C-15 -16 -22 -8 -17 -5 M12 -11 Q26 -23 36 -11 M-46 6 Q-12 15 37 6'));
        for(let l=0;l<9;l++)stroke(sky,'#76654935',.75,[-50+l*3,2],[-42+l*3,7]);
        sky.restore()
      }
    }
    dab(p,W/2,H/2,850,'#fae9ba','#b58a53');
    for(let i=0;i<2400;i++)dab(p,rnd()*W,rnd()*H,rnd()*70,'#84470f0c','#84470f00');
    for(let y=0;y<G.WH;y++)for(let x=0;x<G.WW;x++){
      if(G.waterTile(x,y)){p.fillStyle='#44777fa8';p.fillRect(x*6,y*6,6,6);if(rnd()<.24)stroke(p,'#f1e7c49f',1,[x*6,y*6],[x*6+5,y*6-.7])}
      else if(G.pathTile(x,y)){p.fillStyle='#98551537';p.fillRect(x*6,y*6,6,6);if(rnd()<.22)stroke(p,'#753916a4',1,[x*6,y*6],[x*6+2,y*6])}
    }
    for(let j=0;j<3;j++)for(let i=0;i<55;i++){
      const x=i*25+rnd()*20,y=28+j*29+19*sin(i*.27),h=rnd()*43+20;
      p.beginPath();p.moveTo(x-26,y);p.lineTo(x-6,y-h*.78);p.lineTo(x,y-h);p.lineTo(x+10,y-h*.42);p.lineTo(x+14,y-h*.56);p.lineTo(x+32,y);
      p.fillStyle='#dfc797';p.fill();p.strokeStyle='#5b412f';p.lineWidth=1.3;p.stroke();
      for(let k=0;k<7;k++)stroke(p,'#795235',.84,[x+k*1.35,y-h*.83+k*.055*h],[x+2+k*2,y-2])
    }
    for(const o of G.resources)if(o.type==='tree'){
      const x=o.x*6/32,y=o.y*6/32;
      for(let k=0;k<3;k++)stroke(p,'#3a4b2d',1.45,[x-2-k,y-5+k*2],[x,y-10+k*2],[x+2+k,y-5+k*2]);
      stroke(p,'#564228',1,[x,y-4],[x,y+1])
    }
    for(const o of G.portals){
      const x=o.x*6/32,y=o.y*6/32;p.fillStyle='#693820';p.fillRect(x-4,y-6,8,7);
      stroke(p,'#64351d',2,[x-6,y-5],[x,y-11],[x+6,y-5]);p.fillStyle='#e7c787';p.fillRect(x-1,y-4,2,5)
    }
    for(const [x,y,n] of [[17,61,'Jelševa vas'],[45,66,'Kresnikovo'],[84,29,'Sivi zobje'],[62,99,'Mlin'],[133,77,'Jezero'],[152,61,'Škratovje'],[188,29,'Gaj vil']])text(p,n,x*6,y*6);
    for(let i=0;i<84000;i++){p.fillStyle=i%2?'#4a2b121c':'#fff4ce34';p.fillRect(rnd()*W,rnd()*H,rnd()*2,1)}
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
    for(let i=0;i<2;i++){
      const h=512+i*279;
      fog.globalAlpha=i?.26:1;
      for(let x=(t*(i?3:7))%h-h;x<W;x+=h)for(let y=(t*(i?4:1))%h-h;y<H;y+=h)fog.drawImage(sky.canvas,x,y,h,h)
    }
    fog.globalAlpha=1;fog.globalCompositeOperation='destination-out';fog.drawImage(mask.canvas,0,0);fog.globalCompositeOperation='source-over';c.drawImage(fog.canvas,0,0)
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
    const r=G.MAZE,k=1.4,X=x=>W/2+(x-480)*k,Y=y=>H/2+(y-313)*k;
    c.fillStyle='#282c29';c.fillRect(0,0,W,H);
    text(c,G.lore.known(s.scene).name,W/2,53,28);
    const visited=s.roomPaths[s.scene]||{};
    m.cells.forEach((row,j)=>row.forEach((cell,i)=>{
      if(!visited[j*r.cols+i])return;
      const x=X(r.x+r.cw*i),y=Y(r.y+r.ch*j),w=k*r.cw,h=k*r.ch;
      c.fillStyle='#927a54';c.fillRect(x,y,w+1,h+1);
      const corners=[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
      cell.w.forEach((wall,l)=>{if(wall)stroke(c,'#f4da99',6,corners[l],corners[(l+1)%4])})
    }));
    pin(X(m.goal.x),Y(m.goal.y),false,t);text(c,'Izhod',X(m.start.x),Y(m.start.y)+33);pin(X(s.x),Y(s.y),true,t)
  }
  return ()=>{
    if(!paper)init();
    const s=G.state,m=G.lore.room(),t=performance.now()/1000;
    if(m){underground(s,m,t);return}
    const q=G.questTarget(),world=s.scene==='world',u=6/32;
    c.drawImage(paper.canvas,0,0);clouds(s,t);
    for(const o of [...G.lore.ledges,G.lore.known('kresnikInn'),G.lore.known('ajda')]){
      if(s.explored?.[Math.floor(o.x/160)+'_'+Math.floor(o.y/160)])text(c,o.merchant?'✧':o.shape==='ledge'?'▲':'⚑',o.x*u,o.y*u,22)
    }
    const a=Date.now()/1000;
    pin(q.x*u,q.y*u,false,a);pin((world?s.x:s.returnX)*u,(world?s.y:s.returnY)*u,true,a);
    c.strokeStyle='#634324';c.lineWidth=2;c.strokeRect(7,7,W-14,H-14);c.lineWidth=1;c.strokeRect(12,12,W-24,H-24);
    c.save();c.translate(W-83,94);
    c.beginPath();c.arc(0,0,34,0,PI*2);c.stroke();
    for(let i=0;i<8;i++){const h=i%2?26:49;c.fillStyle='#5a3921';c.beginPath();c.moveTo(0,0);c.lineTo(0,-h);c.lineTo(7,-7);c.closePath();c.fill();stroke(c,'#5a3921',1,[-7,-7],[0,-h]);c.rotate(PI/4)}
    text(c,'S',0,-53);c.restore();
    const total=Object.keys(s.explored||{}).filter(key=>{const [x,y]=key.split('_').map(Number);return x>=0&&x<44&&y>=0&&y<26}).length;
    text(c,'Raziskano  ·  '+Math.ceil(100*total/(44*26))+' %',W/2,53,25);
    text(c,'◆   '+q.label,W/2,H-33,21)
  }
};
