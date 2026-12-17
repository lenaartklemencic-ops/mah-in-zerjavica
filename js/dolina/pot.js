// Instanced props for the homestead, dropped items and Lumi. Forward is local +Z.
Dolina.pot=function(K,G,L,buildings){
  const {model,shade,add,glow,pi}=K,{sin,cos,hypot}=Math;
  const ivory=0xffefd2,honey=0xbf7548,coat=0x9a5637,dark=0x241d1c,gold=0xeeba56,red=0xb3251f;
  const body=model(({s,line})=>{
    s('plain',coat,0,.60,-.038,.251,.256,.72);
    s('plain',honey,0,.558,.207,.28,.414,.42,.19);
    s('plain',honey,0,.6,-.294,.245,.238,.295);
    s('plain',ivory,0,.57,.324,.201,.36,.19,.3);
    line('plain',honey,[0,.64,.257],[0,.88,.40],.132,.073,9);
    line('plain',ivory,[0,.556,.35],[0,.88,.451],.066,.054,8);
    line('plain',red,[0,.76,.32],[0,.827,.364],.11,.099,9);
    s('metal',gold,0,.739,.438,.056,.059,.02)
  });
  const head=model(({s,line})=>{
    s('plain',honey,0,0,0,.205,.194,.251);
    line('plain',ivory,[0,-.018,.058],[0,-.042,.286],.084,.044,9);
    s('plain',dark,0,-.038,.279,.087,.069,.077);
    s('plain',ivory,0,.066,.062,.047,.046,.16,.41);
    for(const i of [-1,1]){
      s('plain',dark,i*.076,.02,.071,.037,.046,.041);
      s('lit',0xfff0cc,i*.086,.027,.087,.012,.012,.012);
      s('plain',0x56332c,i*.087,.052,-.079,.077,.10,.176,-.26,.19*i,-.41*i)
    }
  });
  const legs=[false,true].map(back=>model(({s,line})=>{
    const j=back?.094:-.033;
    s('plain',honey,0,-.052,0,.112,back?.31:.23,back?.162:.108);
    line('plain',coat,[0,0,0],[0,-.22,j],back?.066:.044,.032);
    line('plain',honey,[0,-.22,j],[0,-.405,-j],.033,.021);
    line('plain',ivory,[0,-.405,-j],[0,-.55,-j+.017],.022,.026);
    s('plain',ivory,0,-.544,-j+.047,.058,.053,.105)
  }));
  const tail=model(({line})=>{
    line('plain',coat,[0,0,0],[0,-.17,-.23],.032,.023);
    line('plain',honey,[0,-.17,-.23],[0,-.33,-.38],.023,.014);
    line('plain',ivory,[0,-.33,-.38],[0,-.38,-.50],.015,.009)
  });
  function dog(d,t,inside){
    const x=d.x/32,z=d.y/32,a=d.rot,u=sin(a),v=cos(a),stride=d.walk,k=d.v;
    const floor=inside?0:L.ground(x,z),leap=sin((d.hit||0)*pi/.31);
    const y=floor+.012+.014*sin(t*3)+.036*k*Math.abs(cos(stride))+.11*leap;
    const at=(m,b,h,f,rx=0,yaw=0)=>add(m,x+b*v+u*f,y+h,z+f*v-b*u,a+yaw,1,1,1,0xffffff,rx);
    add(shade,x,floor+.022,z,a,.76,1.63,1);
    at(body,0,0,0,-.12*leap);
    at(head,0,.903+.022*k*cos(stride),.415+.077*leap,.052*sin(t*2)+leap*.25,.26*sin(t*1.82)*(1-k));
    at(tail,0,.652,-.338,.12*cos(t*4)+.43*k,.41*sin(t*7));
    for(const i of [-1,1])for(const j of [0,1]){
      const phase=stride+pi*j,turn=i*.59*k*sin(phase);
      at(legs[j],i*.084,.568-.025*j+.041*k*Math.max(0,i*cos(phase)),j?-.252:.229,turn+(j?-.11:.14)*leap)
    }
  }
  const coins=model(({pole})=>{
    for(const [x,z,n] of [[-.065,.031,4],[.066,-.05,3],[.113,.06,1]])for(let i=0;i<n;i++)
      pole('metal',i%2?0xffd961:0xf9aa33,x,.016+i*.033,z,.084,.085,.029,12)
  });
  const bones=model(({line,s})=>{
    for(const i of [-1,1]){
      line('plain',ivory,[-.16,.057,.12*i],[.16,.057,-.12*i],.033);
      for(const j of [-1,1])for(const k of [-1,1])s('plain',ivory,j*.16,.057,-.12*i*j+k*.03,.079,.081,.074)
    }
  });
  const pouch=model(({s,pole})=>{
    s('plain',0x89523a,0,.127,0,.31,.302,.29);
    pole('plain',0xd29154,0,.283,0,.068,.142,.094,8);
    pole('metal',gold,0,.231,0,.094,.093,.027,9);
    s('metal',gold,0,.117,.141,.082,.08,.019)
  });
  const stake=model(({b,line})=>{
    for(const i of [-1,1]){
      b('wood',0x95502e,i*.55,.54,0,.097,1.2,.11);
      b('wood',0xf3cb8b,0,.81+i*.17,0,1.38,.33,.13);
      line('plain',0x4e2f1e,[0,1.04,.071],[i*.326,.814,.071],.031);
      b('plain',0x5a3620,i*.205,.73,.073,.043,.24,.036)
    }
    b('plain',0x5a3620,0,.61,.077,.475,.041,.035);
    b('plain',0x5a3620,0,.704,.077,.114,.21,.03)
  });
  const print=model(({s})=>{
    for(const i of [-1,1]){
      s('plain',0x492f20,i*.117,.038,i*.27,.17,.047,.153);
      for(let j=-1;j<=1;j++)s('plain',0x432d24,i*.117+j*.085,.039,i*.27-.13+.044*Math.abs(j),.068,.039,.096)
    }
  });
  const marker=model(({pole,line,b,s})=>{
    pole('stone',0xb7ae89,0,.49,0,.33,.237,.98,8);
    pole('wood',0x9b6949,0,1.24,0,.081,.063,.87);
    for(let i=0;i<8;i++){
      const a=i*pi/4;line('metal',gold,[0,1.51,0],[sin(a)*.37,1.51+cos(a)*.37,0],.025);
      s('lit',gold,sin(a)*.37,1.51+cos(a)*.37,0,.055,.055,.06)
    }
    s('metal',gold,0,1.51,0,.285,.28,.066);
    for(const i of [-1,1]){
      b('plain',ivory,i*.25,1.08,.14,.064,.24,.068);
      s('lit',0xffc549,i*.25,1.26,.14,.061,.118,.053)
    }
  });
  const seat=model(({b})=>{
    b('wood',0xc58b5e,0,.392,0,.79,.095,.43);
    for(const i of [-1,1])b('wood',0x9b6042,.28*i,.19,0,.091,.38,.319)
  });
  const lute=model(({s,b,line})=>{
    s('wood',0xd59048,0,.11,0,.47,.21,.56);
    b('wood',0x7d4326,0,.149,-.46,.091,.075,.57);
    s('plain',0x291e17,0,.205,-.056,.13,.021,.135);
    for(const i of [-1,0,1])line('metal',gold,[i*.023,.211,.12],[i*.023,.2,-.714],.005)
  });
  function world(see,t){
    for(const o of G.adventure.places){
      const x=o.x/32,z=o.y/32;
      if(!G.adventure.eligible(o)||!see(x,z,2))continue;
      if(o.shape==='plot'&&!G.adventure.own(o))add(stake,x,L.ground(x,z-.69),z-.69);
      if(o.shape==='trail')add(print,x,L.ground(x,z),z);
      if(o.shape==='dog')dog({...o,v:0,walk:0,rot:pi},t,false)
    }
  }
  function home(t,occluded){
    if(!occluded(13.64,8.47,.72,1.01,.44))add(buildings.coffer,13.64,0,8.47,0,1.17);
    add(marker,16.5,0,8.4);add(glow,16.5,1.3,8.5,0,1.5,1.45,1);
    add(seat,19.22,0,11.4);add(lute,18.14,.91,13.49,1.25)
  }
  function drop(o,x,y,z,t){
    const coin=o.item==='coin',bone=o.item==='bones';
    add(coin?coins:bone?bones:pouch,x,y+.026,z,o.bob+t*.31,1.07);
    add(shade,x,y+.019,z,0,.64,.52,1);
    if(!bone)add(glow,x,y+.14,z,0,.7+.1*sin(t*3),.66,1,coin?0xffc324:0xffe6cd,-pi/2)
  }
  return {world,home,drop,dog}
};
