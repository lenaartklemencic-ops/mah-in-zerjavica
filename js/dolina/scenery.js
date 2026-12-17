// Additional landmarks and furnishings use the same instanced batches as the village.
Dolina.scenery=function(K,G,L){
  const {model,add,shade,glow,pi}=K,{sin,cos,hypot}=Math;
  const gold=0xf6be58,ivory=0xffeed1,brown=0xad8154,oak=0x775538,moss=0x63833b,red=0x983937;
  const shapes={};
  // Story objects share the same atlas and instanced geometry as the village.
  shapes.salt=model(({b,s,pole})=>{
    b('wood',oak,0,.17,0,1.14,.34,.72);
    for(const i of [-1,1]){
      s('plain',i<0?ivory:0xcfb88b,.26*i,.57,0,.29,.34,.3);
      pole('plain',ivory,.26*i,.91,0,.13,.07,.17);
      pole('wood',brown,.26*i,.87,0,.1,.1,.055)
    }
  });
  shapes.pear=model(({s,line})=>{
    line('bark',oak,[0,0,0],[.09,1.78,0],.145,.07);
    for(let i=0;i<5;i++){
      const a=i*2.4,x=.57*cos(a),z=.57*sin(a),h=1.35+i*.21;
      line('bark',oak,[.05,h-.63,0],[x,h,z],.065,.024);
      s('plain',i%2?moss:0x84a247,x,h,z,.56,.45,.53);
      s('plain',gold,x*1.35,h-.35,z*1.35,.078,.115,.078)
    }
  });
  shapes.mask=model(({s,b,line})=>{
    s('stone',0x776b5a,0,.57,0,.89,.76,.53);
    s('stone',0xb7aa96,0,1.12,0,.62,.79,.51);
    for(const i of [-1,1]){
      line('stone',0x584b41,[i*.1,1.22,.5],[i*.37,1.31,.39],.035);
      line('stone',ivory,[i*.08,1.32,.5],[i*.42,1.44,.36],.053)
    }
    b('stone',0xcdb89e,0,1.12,.52,.13,.31,.12);
    b('stone',oak,0,.83,.5,.25,.036,.048)
  });
  shapes.sealBook=model(({b,pole})=>{
    pole('wood',oak,0,.48,0,.13,.24,.96);
    b('wood',brown,0,.97,0,.98,.08,.68);
    b('plain',ivory,0,1.04,0,.75,.05,.54);
    b('plain',red,.21,1.07,.15,.058,.02,.43);
    pole('plain',red,.21,1.1,.08,.095,.095,.05)
  });
  shapes.veil=model(({s,b})=>{
    for(const i of [-1,0,1])s('stone',0x687780,i*.42,.29,0,.49,.59-.21*Math.abs(i),.39);
    b('plain',ivory,0,.88,0,.38,.04,.57);
    b('plain',ivory,0,.57,.29,.38,.66,.042);
    b('plain',gold,0,.32,.32,.38,.037,.03)
  });
  shapes.horn=model(({line,b})=>{
    for(const i of [-1,1])b('wood',oak,i*.35,.46,0,.11,.92,.16);
    b('wood',brown,0,.74,0,1,.13,.2);
    line('metal',gold,[-.6,1.18,0],[0,.91,0],.046,.125);
    line('plain',ivory,[0,.91,0],[.45,1.08,0],.13,.24);
    line('metal',gold,[.45,1.08,0],[.53,1.11,0],.26,.27)
  });
  shapes.ledge=model(({b,pole,line})=>{
    for(const i of [-1,0,1]){
      pole('wood',brown,i*1.35,.53,1.21,.087,.07,1.32);
      pole('metal',gold,i*1.35,1.14,1.21,.091,.092,.053)
    }
    b('wood',brown,0,.91,1.21,3.15,.12,.17);
    for(let i=0;i<5;i++)b('wood',brown,0,.066,.15+i*.221,3.14,.093,.21);
    for(const i of [-1,1]){
      line('wood',oak,[i*1.28,.2,1.21],[0,.91,1.21],.046);
      b('wood',oak,1.44*i,-.41,.7,.14,1.2,.24);
      b('wood',brown,i*1.59,.49,-.51,.44,.118,1.52);
      for(const j of [-1,1])b('wood',oak,i*1.59,.23,-.51+j*.57,.117,.45,.133);
      pole('plain',0x4e3729,i*1.36,1.44,1.21,.04,.04,.72);
      pole('lit',0xffcc63,i*1.36,1.81,1.21,.108,.107,.319,6);
      pole('metal',oak,i*1.36,2.047,1.21,.19,.021,.17,6);
      for(let j=0;j<7;j++){
        const x=i*(1.93+.37*sin(j*3.27)),z=-1.15+.38*cos(j*2.39);
        pole('plain',moss,x,.19,z,.022,.021,.39+j*.04);
        pole('plain',j%3?0xffbe5b:ivory,x,.412+j*.023,z,.033,.095,.105,6)
      }
    }
  });
  shapes.goat=model(({s,line,pole})=>{
    s('plain',ivory,0,.78,0,.62,.75,1.35);
    line('plain',ivory,[0,.78,.36],[0,1.24,.63],.292,.176,10);
    s('plain',ivory,0,1.28,.73,.39,.43,.57,.32);
    s('plain',0x51392b,0,1.19,.982,.2,.13,.106);
    pole('plain',ivory,0,.99,.86,.021,.081,.31);
    for(const i of [-1,1]){
      for(const j of [-1,1]){
        const a=[.17*i,.39,j*.53];
        line('plain',ivory,[.18*i,.71,.37*j],a,.119,.067);
        line('plain',ivory,a,[i*.17,.09,.43*j],.072,.048);
        pole('plain',0x453123,i*.17,.067,.43*j,.078,.049,.12)
      }
      s('plain',oak,.24*i,1.39,.62,.25,.092,.119,0,.8*i,.2*i);
      s('plain',0x281b16,.157*i,1.325,.842,.054,.056,.055);
      let p=[i*.116,1.42,.7];
      for(let j=1;j<=13;j++){
        const a=j*.211,q=[i*(.116+j*.021),1.42+sin(a)*.59,.08+cos(a)*.62];
        line('metal',j%3?gold:0xc98626,p,q,.085-j*.005,.08-j*.005,8);p=q
      }
    }
  });
  shapes.green=model(({rock,s,line})=>{
    for(let j=0;j<52;j++){
      const a=j*2.4,r=j<14?.185:.27+j*.001,y=j<14?1.52:1.55-j*.023;
      if(y>1.1&&cos(a)>-.05)continue;
      rock('plain',[moss,0x36592c,0x8caa49][j%3],r*sin(a),y,r*cos(a),.21,.325,.098,-.34,a,.21*sin(j));
      if(j%4===0)s('plain',ivory,(r+.067)*sin(a),y,(r+.067)*cos(a),.077,.072,.077)
    }
    line('wood',brown,[.4,0,.21],[.41,1.99,.23],.031);
    for(let j=0;j<6;j++)rock('plain',moss,.4+.087*sin(j*4),1.73+.06*j,.23,.106,.23,.08,0,j,.8*cos(j*4))
  });
  shapes.bloom=model(({line,s})=>{
    for(let i=0;i<5;i++){
      const x=.31*sin(i*2.4),z=.28*cos(i*2.4),y=.32+i*.067;
      line('plain',moss,[0,0,0],[x,y,z],.02);
      for(let j=0;j<5;j++)s('plain',0xed3651,x+.07*sin(j*1.257),y,z+.07*cos(j*1.257),.133,.118,.123);
      s('lit',gold,x,y+.06,z,.084,.085,.081)
    }
  });
  shapes.loom=model(({b,line})=>{
    for(const i of [-1,1])b('wood',oak,i*.73,.76,0,.112,1.64,.13);
    for(const y of [.29,1.43])b('wood',brown,0,y,0,1.59,.116,.14);
    for(let i=-12;i<=12;i++)line('plain',i%3?ivory:red,[i*.05,.29,.03],[i*.05,1.43,.03],.015);
    for(let j=0;j<9;j++)b('plain',j%2?red:ivory,0,.39+j*.048,.053,1.33,.047,.07)
  });
  shapes.thread=model(({s,pole})=>{
    pole('wood',brown,0,.42,0,.055,.034,.89);
    s('plain',ivory,0,.35,0,.39,.52,.39);pole('metal',gold,0,.22,0,.27,.25,.058);
    for(let i=0;i<6;i++)pole('plain',red,0,.32+i*.036,0,.2,.2,.018)
  });
  shapes.oak=model(({line,rock})=>{
    line('bark',0x766856,[0,-.1,0],[.17,2.52,0],.46,.261,9);
    for(let i=0;i<10;i++){
      const x=1.27*cos(i*2.4),z=1.29*sin(i*2.4),y=1.8+i*.19;
      line('bark',0x846956,[.13,1.19+.108*i,0],[x,y,z],.15,.036);
      line('bark',oak,[x*.74,y-.31,z*.74],[x*.86,y+.55,z*.87],.058,.01);
      if(i%3)rock('plain',moss,x,y+.3,z,.82,.59,.78);
      line('bark',oak,[0,.3,0],[x*.76,0,z*.78],.15,.04)
    }
    line('lit',gold,[.05,.81,.38],[.269,1.82,.293],.019)
  });
  shapes.snake=model(({rock,line,s})=>{
    rock('cliff',0x9ca6a2,0,.42,0,1.6,1.23,1.33,.2,1,.53);
    let p=[.75,.086,0];
    for(let i=1;i<=27;i++){
      const a=i*.314,q=[.768*cos(a),.08+i*.033,.65*sin(a)];
      line('plain',0x407446,p,q,.04+i*.0022,.045+i*.0022);p=q
    }
    s('lit',gold,p[0],p[1]+.045,p[2]+.066,.054,.046,.09)
  });
  shapes.birch=model(({pole,rock,line})=>{
    pole('plain',ivory,0,1.52,0,.09,.036,3.17);
    for(let i=0;i<24;i++){
      const a=i*2.4,x=.357*sin(a),z=.357*cos(a);
      rock('plain',i%2?moss:0x93aa48,x,2.68,z,.26,.23,.24);
      if(i%4===0)line('plain',i%8?red:ivory,[x,2.68,z],[x+.22,1.61+.28*cos(a),z+.23],.035)
    }
  });
  const distantLandmarks={
    green:model(({pole})=>pole('plain',moss,0,.99,0,.36,.19,1.22,7)),
    oak:model(({pole,rock})=>{
      pole('plain',oak,0,1.17,0,.37,.22,2.6,6);
      rock('plain',moss,0,2.95,0,3.1,2.8,2.94)
    }),
    snake:model(({rock})=>rock('plain',0x7d8672,0,.42,0,1.62,1.23,1.33)),
    birch:model(({pole})=>{
      pole('plain',ivory,0,1.56,0,.09,.04,3.12,6);
      pole('plain',moss,0,2.68,0,.54,.42,.3)
    })
  };
  const jurij=G.lore.known('jurij');jurij.body=0x426536;jurij.facing=-1.05;
  const screens={oak:[2.18,5.25],loom:[1.19,2.1],snake:[.86,1.4],birch:[.56,3.21]};
  function world(see,t,actor,dt,occluded){
    for(const o of G.lore.places){
      if(o.shape==='cache'||o.custom||o.province||o.reward||o.id==='aerie'||o.id==='seal')continue;
      const x=o.x/32,z=o.y/32;
      const dist=hypot(x-G.state.x/32,z-G.state.y/32);
      if(dist>32||!see(x,z,2))continue;
      const simple=dist>[14,19,25][G.detail]&&distantLandmarks[o.shape];
      const y=L.ground(x,z),goat=o.shape==='goat';
      const bounds=screens[o.shape];
      if(bounds&&occluded(x,z,bounds[0],y+bounds[1]))continue;
      if(o===jurij){
        const dx=G.state.x-o.x,dz=G.state.y-o.y;
        const goal=hypot(dx,dz)<196?Math.atan2(dx,dz):-1.05;
        const delta=goal-o.facing;
        o.facing+=Math.atan2(sin(delta),cos(delta))*(G.dialogue?.partner===o?1:1-Math.exp(-dt*9));
        actor(o,false,false,t,dt,false)
      }
      add(shade,x,y+.02,z,0,1.49,1.13,1);
      add(simple||shapes[o.shape],x,y,z,goat?-.74+.047*sin(t):o===jurij?o.facing:0,1,goat?1+.009*sin(t*3):1,1)
    }
  }
  function stool(o,x,z){
    o.pole('wood',brown,x,.485,z,.34,.34,.111,10);
    for(let j=0;j<3;j++)o.line('wood',oak,[x+.22*sin(j*2.1),0,z+.22*cos(j*2.1)],[x+.18*sin(j*2.1),.47,z+.18*cos(j*2.1)],.05)
  }
  const rug=model(({b})=>{
    b('plain',0x9f4b39,0,.012,0,7,.021,4.6);
    for(let j=0;j<3;j++)for(const i of [-1,1]){
      b('plain',j===1?oak:gold,0,.027,i*(2.18-.107*j),6.86,.008,.045);
      b('plain',j===1?oak:gold,i*(3.38-.105*j),.027,0,.045,.008,4.34)
    }
    for(let j=-4;j<=4;j++)b('plain',j%2?ivory:gold,j*.672,.034,0,.41,.01,.41,0,pi/4)
  });
  const windowFrame=model(({b})=>{
    b('lime',ivory,0,1.65,0,5.95,3.3,.26);
    for(const i of [-1,1]){
      b('wood',oak,i*2.84,1.69,.2,.24,3.5,.27);
      b('wood',brown,0,1.66+i*1.54,.22,5.8,.21,.23)
    }
    b('wood',brown,0,1.84,.17,1.89,1.88,.18);
    for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)b('lit',y===1?0xffefb8:0xffc972,x*.499,1.86+y*.51,.279,.45,.46,.046);
    b('wood',oak,0,.99,.32,2.3,.16,.51)
  });
  const bed=model(o=>{
    o.b('wood',brown,0,.287,0,2.34,.54,3.72);
    o.b('plain',ivory,0,.626,0,2.22,.265,3.57);
    o.b('plain',0x475f55,0,.742,.613,2.265,.23,2.36);
    o.s('plain',ivory,0,.83,-1.16,1.86,.39,.89);
    for(const i of [-1,1])o.b('wood',brown,i*1.07,.646,-1.74,.19,1.46,.19)
  });
  const hearth=model(({b})=>{
    b('stone',0xffe6c6,0,1.27,-.67,2.72,2.65,.91);
    b('stone',0xd1c4ad,0,2.65,-.67,1.56,1.49,.94);
    b('plain',0x2a1812,0,.71,-.182,1.69,1.46,.122);
    for(const i of [-1,1])b('stone',ivory,i*1.11,.79,-.08,.46,1.68,.7);
    b('wood',brown,0,1.69,-.14,3.11,.186,.75);
    for(let j=0;j<3;j++)b('bark',brown,0,.125+j*.131,.15,1.2,.19,.2,0,j*1.11)
  });
  function cup(o,x,y,z){
    o.pole('wood',brown,x,y+.133,z,.114,.13,.265);
    for(const h of [.052,.236])o.pole('metal',gold,x,y+h,z,.133,.133,.024);
    o.pole('plain',ivory,x,y+.276,z,.114,.1,.041)
  }
  const bar=model(o=>{
    o.b('wood',brown,0,.527,0,4.52,1.04,.81);o.b('wood',oak,0,1.09,0,4.83,.16,1.12);
    for(const i of [-2,-1,0,1,2]){
      o.b('wood',oak,i,.546,.435,.081,1,.054);cup(o,i,1.17,.27)
    }
    for(const i of [-1,1]){
      stool(o,i*1.6,.89);
      o.pole('metal',gold,i*1.53,1.218,-.22,.095,.056,.127);
      o.pole('plain',ivory,i*1.53,1.398,-.22,.049,.048,.253);
      o.s('lit',0xffd26c,i*1.53,1.59,-.22,.075,.16,.07)
    }
  });
  function seated(o,x,z,a,coat,king=false){
    stool(o,x,z);
    o.pole('plain',coat,x,.867,z,.28,.218,.683);
    o.s('plain',0xd29b72,x,1.327,z,.368,.419,.377);
    o.s('plain',king?ivory:0x654028,x,1.425,z,.402,.262,.41);
    for(const i of [-1,1]){
      const u=x+i*.127*cos(a),v=z-i*.127*sin(a),p=[u+.32*sin(a),.547,v+.32*cos(a)];
      o.line('plain',oak,[u,.59,v],p,.101);o.line('wood',oak,p,[p[0],.07,p[2]],.089);
      o.line('plain',coat,[x+i*.234*cos(a),1.1,z-i*.234*sin(a)],[u+.45*sin(a),.874,v+.45*cos(a)],.09);
      o.s('plain',0xd59d6e,u+.47*sin(a),.904,v+.47*cos(a),.139,.119,.139);
      o.s('plain',0x49291a,x+.171*sin(a)+i*.065*cos(a),1.32,z+.171*cos(a)-i*.065*sin(a),.047,.015,.045)
    }
  }
  const cards=model(o=>{
    o.pole('wood',brown,0,.42,0,.29,.19,.88);
    o.pole('wood',brown,0,.825,0,1.03,1.03,.12,18);o.pole('plain',0x245044,0,.892,0,.971,.971,.025,18);
    for(let j=0;j<4;j++){
      const a=j*pi/2;
      if(j)seated(o,1.31*sin(a),1.31*cos(a),a+pi,[0,0x714154,0x365061,0x815e34][j]);
      else stool(o,0,1.35);
      cup(o,.767*sin(a+.54),.911,.767*cos(a+.54));
      for(let k=0;k<4;k++){
        const u=.664*sin(a)+.11*(k-1.5)*cos(a),v=.664*cos(a)-.11*(k-1.5)*sin(a);
        o.b('plain',ivory,u,.923+.004*k,v,.142,.006,.219,0,a);
        o.b('plain',k%2?red:oak,u,.927+.004*k,v,.065,.003,.065,0,a+.78)
      }
    }
  });
  const throne=model(o=>{
    o.b('wood',brown,0,.86,-.84,1.16,1.82,.23);
    seated(o,0,-.55,0,red,true);
    o.pole('metal',gold,0,1.55,-.56,.225,.238,.137,10);
    o.s('plain',0x9b2623,0,1.611,-.56,.417,.235,.42);
    o.s('plain',0xb87854,0,1.297,-.366,.063,.089,.073);
    for(const i of [-1,1]){
      o.s('plain',ivory,i*.17,1.299,-.544,.105,.32,.231);
      o.s('plain',0xc6ba9e,i*.075,1.371,-.383,.127,.039,.037,0,i*.32,-i*.11);
      o.s('plain',0xe2d5b9,i*.065,1.238,-.362,.17,.074,.104,0,0,-i*.29);
      o.s('plain',ivory,i*.089,1.183,-.401,.129,.19,.111,0,0,-i*.36);
      o.s('plain',0x7f2133,i*.113,1.55,-.361,.042,.054,.04);
      o.s('plain',0x77302a,i*.25,.967,-.516,.16,.38,.245);
      o.s('plain',ivory,i*.203,1.162,-.526,.213,.088,.219)
    }
    o.s('plain',0x2d844e,0,1.548,-.326,.083,.086,.061);
    for(let i=0;i<5;i++)o.line('wood',0xb5793c,[-.39,.895,-.08+i*.147],[.39,.895,-.08+i*.147],.009);
    for(let j=0;j<9;j++)o.pole('metal',gold,.21*sin(j*.7),1.684,-.56+.21*cos(j*.7),.064,.006,.24,5);
    o.pole('wood',brown,0,.439,.25,.211,.157,.799);
    o.pole('wood',brown,0,.827,.25,.578,.58,.113,16);
    let p=[0,1.28,-.38];
    for(let i=0;i<50;i++){
      const a=i*.298,q=[.572*sin(a)*Math.min(1,i*.16),.934-i*.0046,.25-.573*cos(a)];
      o.line('plain',ivory,p,q,.083-i*.001,.082-i*.001);p=q
    }
  });
  const hatch=model(({b,pole,line})=>{
    b('plain',0x201c1a,0,.053,0,1.66,.08,2.1);
    for(const s of [-1,1]){
      b('stone',0xb29672,s*.86,.11,0,.18,.28,2.44);
      b('wood',brown,s*.86,1,-1,.16,2.16,.19);
      line('lit',0xffce6e,[s*.41,1.86,-1],[0,1.41,-1],.052)
    }
    b('wood',brown,0,2.09,-1,1.96,.21,.23);
    for(let i=0;i<6;i++)b('wood',0x543c2a+i*0x14100a,0,.102-i*.005,.82-.307*i,1.35,.025,.22);
    for(const k of [-1,1]){
      b('wood',oak,k*.8,.133,0,.126,.22,2.26);
      pole('metal',brown,k*.8,.63,-.88,.085,.076,1.18);
      line('wood',brown,[k*.8,1.1,-.88],[k*.8,.18,.99],.064);
      pole('lit',0xffda73,k*.8,1.19,-.88,.12,.12,.23)
    }
  });
  const host={id:'kuharica',x:384,y:273,body:0x7d3334,facing:0};
  const cabinet=model(({b,s})=>{
    b('wood',brown,0,1.08,0,1.89,2.1,.69);
    for(const j of [-1,1]){
      b('wood',oak,.455*j,1.14,.36,.867,1.78,.084);
      for(const h of [.72,1.55])b('wood',0x94572a,.455*j,h,.419,.678,.667,.038);
      s('plain',gold,.108*j,1.021,.46,.085,.085,.063)
    }
    for(const y of [.158,2.089])b('wood',oak,0,y,0,2.04,.132,.846);
  });
  const supper=model(o=>{
    stool(o,0,1);cup(o,.76,.874,.176);
    o.pole('plain',ivory,0,.864,0,.321,.329,.046);
    for(let i=0;i<3;i++)o.s('plain',0xc87d34,(i-1)*.142,.961,0,.17,.138,.37);
    o.pole('plain',ivory,-.866,1,0,.051,.056,.36);
    o.s('lit',0xffd26c,-.866,1.217,0,.069,.154,.068)
  });
  const cupboard=model(({b,pole,s,part})=>{
    for(const i of [-1,1])b('wood',oak,i*1.04,1.02,0,.117,2.1,.71);
    for(let i=0;i<4;i++){
      const y=.18+.592*i;b('wood',brown,0,y,0,2.18,.086,.78);
      if(i===3)continue;
      for(let j=0;j<5;j++){
        const x=(j-2)*.389,material=[0xab5839,0x275958,0xe9ba7b,0x78969b][(j+2*i)%4];
        const h=.19+.109*(1+sin(j*3.14+i*7.9+j));
        s('plain',material,x,y+.05+h*.43,0,.299,h,.296);
        pole('plain',material,x,y+.049+h*.87,0,.083,.101,.092,9);
        pole('plain',0x34211a,x,y+.096+h*.87,0,.074,.084,.012,9);
        pole('metal',gold,x,y+.051+h*.55,0,.153,.149,.018,10);
        if(i%2)part(new K.T.TorusGeometry(.079,.016,5,9),'plain',material,x+.129,y+.05+h*.62,0)
      }
    }
  });
  const weaving=model(({b,line})=>{
    b('wood',oak,0,2.83,0,1.61,.086,.098);b('plain',red,0,1.96,0,1.36,1.72,.054);
    for(const k of [-1,1]){
      b('plain',gold,.588*k,1.96,.032,.048,1.67,.022);
      for(let i=0;i<5;i++){
        const y=1.36+i*.3;
        line('plain',ivory,[-.48,y,.042],[0,y+.142*k,.042],.022);
        line('plain',ivory,[0,y+.142*k,.042],[.48,y,.043],.022)
      }
    }
    for(let i=0;i<17;i++)b('reed',gold,.078*(i-8),1.021,0,.034,.2+.053*sin(i*1.24),.03)
  });
  const plants=model(({line,s,pole})=>{
    for(let j=-4;j<=4;j++){
      const h=2.16+.1*sin(j*4);
      line('wood',oak,[.153*j,3,0],[.153*j,h,0],.011);
      pole('plain',j%3?0x738144:0x9e4729,.153*j,h+.15,0,.123,.032,.374,6);
      s('plain',j%2?0xa66066:ivory,.153*j,h-.019,.052,.13,.142,.135)
    }
  });
  function room(id,goal,t,actor,dt,eye,occluded,{showHearth,showTable}){
    if(id==='matjazCave'){
      const {x,z,yaw}=G.lore.room().prop;
      add(throne,x+.2*sin(yaw),0,z+.2*cos(yaw),yaw,.53,.85,.53);return
    }
    if(G.lore.room())return;
    const style=G.lore.known(id)?.style||0;
    const {north,span,home,inn,mill,bed:sleeper,fireX,fireZ,hall}=G.lore.plan(id);
    const edge=span-.38;
    for(const side of [-1,1]){
      if(eye.z<17.16)add(windowFrame,15+side*3.1,0,17.24,pi,.73);
      if((eye.x-15)*side>edge)continue;
      const x=15+side*edge;
      add(weaving,x,0,12.76,-side*pi/2,.83,.96,1,[0xffffff,0x99ccff,0xdaf18b,0xffcca1][style]);
      for(const z of [north+2.35,15.39]){
        add(windowFrame,x,0,z,-side*pi/2,.79);
        add(glow,x-side*.26,1.64,z,-side*pi/2,2.1,2.26,1)
      }
    }
    if(eye.z>north+.38){
      for(const x of (home?[14.9]:[12.64,17.44]))add(windowFrame,x,0,north+.39,0,.7);
      if(mill)add(cabinet,11.45,0,7.68)
    }
    if(eye.z<17.16&&!inn&&!mill&&!hall&&!occluded(11.4,16.42,1.12,2.24,.51)){
      add(style%2?cupboard:cabinet,11.4,0,16.42,pi);
      add(shade,11.4,.022,16.42,0,3.17,1.81,1)
    }
    add(rug,15.25,0,12.34,-.03,.44,1,.62,[0xffffff,0xc0ffda,0xf6cb96,0xabddff][style]);
    if(G.lore.known(id)?.cellar)add(hatch,G.lore.stairs.x/32,0,G.lore.stairs.y/32);
    if(showHearth)add(hearth,fireX,0,fireZ);
    if(showTable){
      const x=mill?12.22:18.14,z=mill?11.06:13.52;
      add(supper,x,0,z);add(glow,x-.866,1.25,z,0,.75,.86,1)
    }
    if(inn){
      if(!occluded(12,9.45,2.42,1.65,.61)){
        add(bar,12,0,9.45);
        for(const i of [-1,1])add(glow,12+1.53*i,1.62,9.275,0,.94,1.11+.13*sin(9*t+i),1)
      }
      if(!occluded(18,11.67,1.71,1.84,1.19))add(cards,18,0,11.67);
      actor(host,false,false,t,dt,true)
    }
    if(sleeper&&!occluded(sleeper.x/32,sleeper.y/32,.76,1.24,1.25))
      add(bed,sleeper.x/32,0,sleeper.y/32,0,.65,.82,.67)
  }
  return {world,room}
};
