Dolina.buildings=function(K,G,L,boundaryTrees){
  const {T,model,pi,add,shade,glow,rand}=K,{sin,cos,hypot,abs,max,min}=Math;
  const oak=0xb28a69, beam=0x77533c,cream=0xffe6bd,black=0x231913,gold=0xd6ac53;
  const monuments=[],houses=[],fires=[],smoke=[],solid=[],rng=rand(702);
  function put(shape,x,z,w=1,h=w,a=0,y=L.ground(x,z),depth=w){
    monuments.push({shape,x,z,w,h,depth,a,y})
  }
  function sun({line,pole},x,y,z,s){
    pole('plain',gold,x,y,z,s*.3,s*.3,.03,10,pi/2);
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      line('plain',gold,[x+s*.37*sin(a),y+s*.37*cos(a),z],[x+s*sin(a),y+s*cos(a),z],s*.075,s*.044,5)
    }
  }
  function roof({b,line},width,depth,y,rise,type){
    const l=hypot(depth/2,rise),a=Math.atan2(rise,depth/2);
    for(const sign of [-1,1]){
      b(type,type==='tile'?0xc2a095:0xc9bd9e,0,y+rise/2,sign*depth/4,width,.145,l+.08,a*sign,0,0,width/2.1,l/1.76);
      for(const x of [-width/2,width/2])
        line('wood',beam,[x,y-.05,sign*depth/2],[x,y+rise+.12,-sign*.12],.069)
    }
    b('wood',oak,0,y+rise+.086,0,width+.29,.115,.115);
  }
  // Light through a leaded window. Cold daylight replaces the amber interior at noon.
  const glassLight={value:.5};
  K.materials.glass=new T.MeshBasicMaterial({map:K.canvas(192,256,c=>{
    const f=c.createRadialGradient(114,180,4,91,144,157);
    f.addColorStop(0,'#fff9e8');f.addColorStop(.52,'#d7c6ab');f.addColorStop(1,'#615043');
    c.fillStyle=f;c.fillRect(0,0,192,256);
    c.lineWidth=4;c.strokeStyle='#392d27';
    for(let i=-6;i<8;i++){
      c.beginPath();c.moveTo(i*48,0);c.lineTo(i*48+192,256);c.stroke();
      c.beginPath();c.moveTo(i*48,0);c.lineTo(i*48-192,256);c.stroke()
    }
    const r=rand(821);
    for(let i=0;i<1100;i++){
      c.fillStyle=r()<.45?'#ffe9c632':'#150d081e';c.fillRect(192*r(),256*r(),1+r()*4,1+r()*5)
    }
  })});
  K.materials.glass.onBeforeCompile=s=>{
    s.uniforms.sunlight=glassLight;
    s.fragmentShader='uniform float sunlight;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 cold=vec3(.11,.18,.205)*(.5+vMapUv.y*.53);
       vec3 warm=vec3(4.3,1.42,.235);
      outgoingLight*=mix(warm,cold,max(sunlight,1.-smoothstep(.085,.29,vColor.r)));
      #include <opaque_fragment>`)
  };
  const floral=rand(5832);
  K.materials.ivy=new T.MeshLambertMaterial({side:T.DoubleSide,alphaTest:.42,map:K.canvas(256,512,c=>{
    for(let i=0;i<12;i++){
      const end=155+floral()*353,base=16+floral()*223;
      const vine=y=>base+sin(y/59+i)*19+sin(y/23)*6;
      c.beginPath();c.lineWidth=3;c.strokeStyle='#503e20';c.moveTo(base,0);
      for(let y=0;y<end;y+=6)c.lineTo(vine(y),y);c.stroke();
      for(let y=1;y<end;y+=9+floral()*14){
        const x=vine(y),dir=floral()<.5?1:-1,d=.37+.87*floral();
        c.save();c.translate(x,y);c.rotate(-dir*(.53+floral()*.8));c.scale(d,d);
        c.fillStyle='hsl('+(64+floral()*37)+' 48% '+(20+floral()*30)+'%)';
        c.beginPath();c.moveTo(0,0);c.bezierCurveTo(10,-6,19,11,0,29);c.bezierCurveTo(-16,12,-13,-5,0,0);c.fill();
        c.strokeStyle='#e7e18c8c';c.lineWidth=1;c.beginPath();c.moveTo(0,0);c.lineTo(0,22);c.stroke();c.restore()
      }
    }
  })});
  const porch=model(o=>{
    const {b,line,part,plane,pole}=o;
    for(const k of [-1,1]){
      const x=.88*k;
      // Iron straps, braces and a planted window box.
      for(const j of [-1,1]){
        for(const y of [.874,1.21])b('plain',0x342921,x+j*.331,y,1.359,.141,.029,.028);
        b('wood',0xb7a177,x+j*.333,1.052,1.356,.033,.357,.026,0,0,j*.27)
      }
      b('wood',oak,x,.69,1.42,.61,.138,.151);
      b('wood',beam,x,.762,1.421,.642,.03,.184);
      for(const sx of [-.21,.21])b('plain',black,x+sx,.685,1.5,.034,.157,.021);
      for(let j=0;j<13;j++){
        const xx=x-.269+j*.044,y=.775+floral()*.094,z=1.414+floral()*.124;
        line('plain',0x67812c,[xx,.744,1.422],[xx+.013,y,z],.024,.012,4);
        part(new T.IcosahedronGeometry(.028,0),'plain',j%3===0?0xffdda7:j%2?0xb82521:0xe54630,xx,y,z)
      }
      line('wood',0x8c694d,[k*.427,1.32,1.322],[k*.702,1.665,1.358],.031,.037,5);
      b('wood',beam,k*1.35,1.626,.05,.22,.11,2.88);
      part(plane,'ivy',0xffffff,k*1.31,1.26,1.37,.406,1.046,1,0,k*.3);
      part(plane,'ivy',0xffffff,k*.898,1.577,1.414,.87,.377,1,.04);
      part(plane,'ivy',0xffffff,k*1.45,1.149,.851,.72,1.226,1,0,k*pi/2);
    }
    for(let j=-2;j<=2;j++)b('wood',j%2?0xd4ad85:0xa88261,j*.119,.751,1.348,.113,1.418,.024);
    for(const y of [.32,1.12]){
      b('plain',black,.133,y,1.366,.344,.043,.023);
      b('metal',0x523e2f,-.044,y,1.371,.077,.077,.017,0,0,.785)
    }
    part(new T.TorusGeometry(.049,.009,5,12),'metal',gold,-.19,.662,1.403);
    for(let i=-8;i<=8;i++){
      const x=i*.194;
      b('wood',oak,x,1.637,1.475,.081,.087,.266,.04);
      b('wood',beam,x,1.57,1.539,.07,.07,.087,.01,0,.785)
    }
  });
  const barrel=model(({pole,b})=>{
    pole('wood',0xcca073,0,.177,0,.21,.252,.352,12);
    pole('wood',0xcca073,0,.51,0,.252,.21,.32,12);
    for(const y of [.06,.26,.45,.61]){
      const radius=y<.12||y>.54?.225:.253;
      pole('metal',0x403831,0,y,0,radius,radius,.038,12)
    }
    b('wood',oak,0,.672,0,.397,.036,.089)
  });
  const smallStack=model(({pole})=>{
    for(let i=0;i<5;i++)pole('plain',i%2?0x8c6645:0xba9664,(i-2)*.24,.15,0,.142,.135,.66,6,pi/2);
    for(let i=0;i<4;i++)pole('plain',0xa47c52,(i-1.5)*.24,.365,0,.13,.127,.65,6,pi/2)
  });
  const logStack=model(({pole,b})=>{
    for(let j=0;j<3;j++)for(let i=0;i<7-j;i++){
      const x=(i-3+j*.5)*.177,y=.11+j*.151,z=floral()*.091;
      pole('bark',0x8f7756,x,y,z,.092,.088,.66,7,pi/2);
      pole('plain',0xc38d5e,x,y,z+.331,.077,.074,.009,7,pi/2)
    }
    for(const x of [-.632,.632])b('wood',beam,x,.22,0,.051,.56,.14)
  });
  const straw=model(({b})=>{
    for(const side of [-1,1]){
      for(let j=-15;j<=15;j++){
        const w=.074+.04*floral(),h=.047+.12*floral();
        b('reed',floral()>.5?0xdaca97:0xb39b74,j*.106,1.71-h*.4,side*1.586,w,h,.176,side*.7,0,0,.11,.5)
      }
      for(let i=1;i<=5;i++)
        b('reed',0xd1bc88,0,1.81+i*.23,side*(1.576-i*.255),3.37,.056,.223,side*.73,0,0,2.77,.16)
    }
  });
  function cottage(style){
    return model(o=>{
      const {b,pole,line,s}=o;
      const roofMat=['reed','slate','tile','slate'][style],e=style===3?2.68:1.84;
      const wood=style===0?0x946748:0x785339;
      b('stone',0xb7af9c,0,-.264,0,2.77,1.284,2.46,0,0,0,1.8,.52);
      b(style===3?'stone':'lime',style===0?0xeed6aa:cream,0,(e+.29)/2,0,2.69,e-.23,2.4,0,0,0,1.45,1.1);
      for(const side of [-1,1]){
        for(const y of [.34,e-.105]){
          b('wood',wood,0,y,1.223*side,2.86,.125,.11);
          b('wood',wood,1.375*side,y,0,.12,.125,2.55)
        }
        for(const x of [-1.34,-.42,.42,1.34])b('wood',wood,x,e/2,side*1.231,.115,e+.1,.112);
        for(let i=0;i<9;i++){
          b('wood',i%2===0?oak:0xa38160,side*1.35,e+i*.129,0,.11,.13,2.47-i*.269)
        }
        b('wood',wood,1.4*side,e+.46,0,.115,1.24,.105);
        b('wood',wood,1.38*side,e/2,0,.11,e,.11);
        for(const v of [-1,1])line('wood',wood,[1.403*side,.35,v*1.14],[1.403*side,e-.13,0],.059);
        for(const x of [-.88,.88]){
          b('plain',black,x,1.05,1.29*side,.51,.68,.054);
          b('glass',0xfff4dd,x,1.05,1.323*side,.395,.534,.03);
          b('wood',wood,x,1.05,1.36*side,.034,.59,.034);
          b('wood',wood,x,1.05,1.36*side,.46,.045,.03);
          b('wood',wood,x,.699,1.34*side,.63,.079,.17);
          for(const j of [-1,1])b('wood',style===1?0x6a846f:oak,x+.319*j,1.06,side*1.324,.168,.63,.048,0,j*.21);
        }
      }
      b('wood',0x604633,0,.755,1.246,.743,1.49,.117);
      b('wood',0xc39c73,0,.751,1.31,.602,1.43,.058);
      for(const y of [.32,1.12])b('plain',black,.162,y,1.347,.29,.037,.023);
      s('metal',gold,-.19,.71,1.38,.074,.074,.074);
      b('stone',0xddd4c6,0,.055,1.4,1.08,.157,.41);
      b('wood',wood,0,1.563,1.31,.98,.14,.27);
      sun(o,0,1.565,1.454,.106);
      for(const x of [-1.42,-.57,.57,1.42])b('wood',oak,x,e-.212,0,.098,.14,2.94);
      roof(o,3.35,3.15,e-.1,1.414,roofMat);
      b('stone',0xd1c7b9,.78,e+.86,-.33,.384,2.21,.38,0,0,0,.32,1.6);
      b('stone',0xbcb2a2,.78,e+1.933,-.33,.5,.122,.52);
      if(style===3){
        b('wood',oak,0,1.76,1.42,2.81,.09,.63);
        for(let j=0;j<=11;j++)b('wood',wood,-1.34+j*.244,2,1.72,.05,.47,.045);
        b('wood',wood,0,2.235,1.72,2.8,.063,.078)
      }
    })
  }
  const styles=[0,1,2,3].map(cottage);
  // Reuse batches when the only difference between buildings is the roof or the timber.
  function share(models,parts,materials){
    const base=models[parts[0]];
    for(const i of parts.slice(1))models[i]=models[i].map(entry=>
      materials.includes(entry.m)?base.find(other=>other.m===entry.m):entry)
  }
  share(styles,[0,1,2,3],['glass','plain','metal']);
  share(styles,[0,1,2],['stone']);
  share(styles,[1,2],['lime']);
  // Trenta: a masonry byre, timber ganjk, overlapping larch shakes and a hipped ridge.
  const alpineHomes=[0,1,2].map(style=>model(({b,pole,line,part})=>{
    const wood=[0x72422c,0x563325,0x875a3a][style],trim=[0x466050,0x803b2d,0x44606b][style];
    const snow=0xeeeef1,random=rand(753+style);
    b('stone',0xb7b2a1,0,.32,0,3.04,1.98,2.38,0,0,0,2,1.5);
    b('lime',0xf3e7d2,0,1.77,0,3,1.15,2.33);
    for(const side of [-1,1]){
      for(let j=0;j<4;j++)b('stone',j%2?0xa99984:0xd9cfbc,side*1.41,.2+.31*j,1.185,j%2?.28:.36,.274,.087);
      b('wood',wood,side*1.511,1.77,0,.052,1.15,2.3);
      for(let j=-5;j<=5;j++)b('wood',j%3?wood:oak,side*1.54,2.28,.19*j,.06,1.37-.146*Math.abs(j),.177);
      for(const x of [-.98,.02,1.02]){
        if(x===.02&&side>0)continue;
        b('wood',wood,x,1.8,side*1.18,.52,.65,.065);
        b('glass',0xffd695,x,1.8,side*1.23,.38,.51,.054);
        b('wood',wood,x,1.8,side*1.27,.043,.55,.035);
        b('wood',wood,x,1.81,side*1.27,.41,.039,.035);
        for(const k of [-1,1])b('wood',trim,x+k*.309,1.8,side*1.215,.145,.617,.06)
      }
    }
    for(const y of [.53,1.74]){
      b('wood',0x34251c,0,y,1.193,.71,1.13,.14);
      for(let j=-2;j<=2;j++)b('wood',j%2?wood:beam,j*.108,y,1.279,.104,1,.045);
      b('metal',gold,.18,y,1.335,.07,.07,.06)
    }
    b('wood',wood,0,1.18,1.43,3.37,.136,.66);
    for(let i=-3;i<=3;i++)b('wood',beam,.483*i,1.08,1.41,.096,.112,.724);
    for(const i of [-1,1])b('wood',wood,1.45*i,1.71,1.64,.084,1.49,.084);
    b('wood',oak,.62,1.78,1.741,1.99,.062,.063);
    for(let j=0;j<12;j++)b('wood',wood,1.54-j*.166,1.5,1.741,.074,.54,.035);
    for(let j=0;j<9;j++)b('wood',j%2?wood:beam,-1.55+j*.16,.09+.13*j,1.94,.178,.1,.414);
    line('wood',wood,[-1.64,.59,2.12],[-.2,1.78,2.12],.039);
    for(let j=0;j<4;j++)b('wood',wood,-1.55+j*.42,.36+.35*j,2.12,.044,.6,.046);
    for(const side of [-1,1]){
      const depth=side>0?2.16:1.55,rise=2.04,slope=Math.atan2(rise,depth)*side;
      const len=hypot(depth,rise);
      // Successive courses widen from the clipped gable to the deep front eave.
      for(let j=0;j<14;j++){
        const f=(j+.5)/14,z=side*f*depth,y=4.26-f*rise,w=1.1+Math.min(.78,f*1.61);
        b('wood',wood,0,y,z,w*2,.113,len/14+.042,slope);
        const cols=Math.floor(w*9);
        for(let i=0;i<cols;i++){
          const x=w*((i+.5)*2/cols-1),coat=j<9+1.6*sin(3*x+style)+1.4*random();
          b(coat?'plain':'wood',coat?(random()<.33?0xd4e1e9:snow):random()<.5?0x997458:0x73543e,
            x,y+.098+(coat?.057:0),z,2*w/cols-.004,.071,len/14+.031+random()*.022,slope)
        }
      }
      for(let j=0;j<7;j++){
        const f=(j+.5)/7;
        b('wood',wood,side*(1.09+.77*f),4.29-.99*f,.145*f,.21,.122,1.87*f,0,0,-side*.91);
        b('plain',snow,side*(1.09+.77*f),4.42-.99*f,.145*f,.21,.113,1.87*f,0,0,-side*.91)
      }
      b('wood',wood,0,2.19,side*depth,3.91,.146,.1);
      for(let i=-3;i<=3;i++)b('wood',beam,.55*i,2.16,side*(depth-.18),.086,.12,.58,slope)
    }
    b('plain',snow,0,4.41,0,2.31,.123,.23);
    b('stone',0xbdb6a3,.78,3.74,-.33,.33,1.61,.39);
    b('slate',0x766356,.78,4.54,-.33,.47,.13,.5)
  }));
  function house(x,z,i=0,w=1,enter=false,alpine=false){
    const y=L.ground(x,z);
    const house={x,z:z-1.33*w,i,w,y,enter,alpine,hidden:false};
    house.dye=[0xffffff,0xfee8d3,0xe4ddca,0xd8e6e3,0xffdfca][Math.floor(x*27+z*41)%5];
    houses.push(house);smoke.push([x+.78*w,y+(alpine?4.6:i===3?4.65:3.81)*w,z-1.66*w,house]);
    if(!G.cityPlots.some(h=>h[0]===x&&h[1]===z))solid.push([x,z-1.39*w,1.34*w,1.11*w]);
  }
  for(const [x,z,c,i] of G.cityPlots)house(x,z,(x===40&&z===57||x===36&&z===61)?3:i,.815+.045*Math.sin(x*5+z*2));
  house(13,47,0,1.39,true);house(23,48,1,1.25);house(20.3,56.9,0,1.26);
  house(145,47,1);house(153,46,0);house(157,56,1);
  house(82,17,3,1.37,true);house(172,32,1,1.22,true);house(61,92,0,1.17,true);house(194,19,3);
  house(47,55,3,.94,true);house(49,47,1,.91,true);house(41,47,3,.9,true);house(47,45,2,.97,true);
  for(const [x,z,i] of Dolina.wilds.huts)house(x,z,i,1,true);
  for(const {x,z,i,w,alpine} of Dolina.east.buildings)house(x,z,i,w,true,alpine||Math.abs(x-277)<17&&Math.abs(z-84)<10);
  const snowCap=model(({b,pole})=>{
    for(const dir of [-1,1]){
      b('plain',0xe2edf7,0,.718,dir*.812,3.44,.14,2.25,dir*.732);
      for(let j=0;j<15;j++){
        const len=.102+.194*sin(31.45+j*2.7)**2;
        pole('plain',0xceeaf4,(j-7)*.214,-.036-len/2,1.61*dir,.003,.041,len,5)
      }
    }
    b('plain',0xf3f7fa,0,1.47,0,3.53,.145,.218)
  });
  const millHouse=houses.find(h=>h.x===61);
  const hay=model(o=>{
    for(const x of [-1.65,0,1.65])o.b('wood',oak,x,1,0,.116,2.04,.17);
    for(let i=0;i<8;i++)o.b('wood',oak,0,.25+i*.213,.05,3.55,.069,.082);
    for(const x of [-.825,.825])o.b('reed',0xd4b761,x,.965,.045,1.44,1.31,.28);
    roof(o,3.92,1.46,1.922,.73,'slate')
  });
  const fence=model(({b})=>{
    for(const x of [-.847,0,.847])b('wood',oak,x,.32,0,.078,.89,.091,.02,0,x*.077);
    for(const y of [.24,.57])b('wood',0xb59475,0,y,.048,1.84,.077,.055,0,0,y*.11)
  });
  const post=model(o=>{
    o.pole('wood',oak,0,1.14,0,.097,.079,2.36,8);
    for(let j=0;j<2;j++)o.b('wood',0xdebe80,j?.16:-.154,1.69-j*.33,0,1.16,.27,.11,0,0,j?.07:-.05);
    for(const j of [-1,1]){
      o.line('plain',black,[j*.23,1.525+j*.165,.062],[-j*.52,1.525+j*.165,.062],.015);
      for(const t of [-1,1])o.line('plain',black,[-j*.396,1.525+j*.165+t*.069,.062],[-j*.52,1.525+j*.165,.062],.016)
    }
    sun(o,0,2.08,.093,.162)
  });
  put(post,14.55,53,1.02,1.02,.37);put(hay,28,59);put(hay,146,58);put(hay,11.3,52.3,.91,.9,.51);
  for(const [x,z,a,n] of [[10.76,48.9,.07,1],[9,57,1.4,3],[18.54,52,-.17,4],[12,57,.28,2],[25,65,.04,10],[141,54,1.16,4],[151,60,.44,5],[21,58,.17,3]]){
    for(let j=0;j<n;j++)put(fence,x+j*1.72*cos(a),z-j*1.72*sin(a),1,.8+rng()*.29,a)
  }
  const pit=model(o=>{
    for(let j=0;j<10;j++)o.rock('cliff',0xcebaa0,.47*sin(j*.628),.08,.47*cos(j*.628),.31,.24,.31);
    for(let j=0;j<6;j++)o.line('wood',0x75412b,[.36*sin(j),.13,.36*cos(j)],[-.28*sin(j),.24,-.26*cos(j)],.076);
    o.rock('lit',0xff7a17,0,.21,0,.59,.24,.63)
  });
  // Three intersecting sheets of animated flame with a hot, irregular core.
  K.materials.flame=new T.ShaderMaterial({
    transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:K.time},
    vertexShader:`
      varying vec2 pos;
      void main(){
        pos=uv;
        gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec2 pos;
      uniform float t;
      float fire(vec2 uv, float k) {
        float h=uv.y, f=h*h;
        float flicker=.07*sin(k+t*10.+uv.x*13.)+.08*sin(k+t*4.-h*8.);
        float bend=(.31*sin(k+7.*h-t*6.)+.17*cos(17.*h-4.*t))*h;
        float core=(.65+flicker)*(1.-h)-abs(uv.x*2.-1.+bend);
        return (smoothstep(-.095,.26,core)+.14*smoothstep(-.33,.23,core))*smoothstep(0.,.16,h)*(1.-smoothstep(.48,1.,h));
      }
      void main() {
        vec2 st=pos;
        float flame=fire(st,1.3)+fire(st+vec2(.19,.12),2.1)*.52+fire(st+vec2(-.18,.19),6.2)*.73;
        gl_FragColor=vec4(mix(vec3(1.,.112,.003),vec3(1.,.81,.32),smoothstep(.12,1.,flame)),flame*.89);
      }`
  });
  const flame=model(o=>{for(let j=0;j<3;j++)o.part(o.plane,'flame',0xffffff,0,.668,0,.87,1.12,1,0,j*pi/3)});

  const fire=(x,z)=>{put(pit,x,z);fires.push([x,L.ground(x,z),z])};fire(17,55);fire(100,47);fire(116,56);fire(28.6,81);fire(42,31);
  fire(84.51,20.72);
  const lantern=model(({b,pole,line})=>{
    pole('wood',beam,0,1.37,0,.089,.076,2.77,6);
    b('wood',oak,0,2.47,0,.26,.12,.87);
    b('wood',beam,0,2.28,.21,.08,.57,.093,-.78);
    b('lit',0xffda73,0,2.04,.39,.244,.382,.246);
    for(const y of [1.84,2.25])b('plain',black,0,y,.39,.31,.051,.31);
    for(const side of [-1,1])line('plain',black,[.117*side,1.82,.51],[.117*side,2.24,.51],.016)
  });
  const gates=[[361,214,0],[372,214,0],[389,214,0],[427,214,0],[444,214,0],[454.65,214,0],
    ...[174,177,194,205,222,236,252].map(z=>[408,z,pi/2]),[88.81,15.22,0],[79.6,20.74,0],[29,49.5,0],[50,49.5,0],[45.1,66.1,pi/2],[45.1,40.5,-pi/2]];
  for(const [x,z,a] of gates){
    for(const side of [-1,1]){
      const u=x+1.79*side*sin(a),v=z+1.79*side*cos(a);
      put(lantern,u,v,1,1,a+(side>0?pi:0));
      monuments.at(-1).lamp=[u-.39*side*sin(a),L.ground(u,v)+2.04,v-.39*side*cos(a)]
    }
  }
  const bridge=model(({b,pole})=>{
    b('paving',0xd7d1b4,0,.15,0,8.6,.68,2.97,0,0,0,4,1.5);
    for(let side of [-1,1]){
      b('stone',0xc7c1ad,0,.62,1.44*side,7.88,.51,.237,0,0,0,4,.5);
      for(let j=-4;j<=4;j+=2){
        b('stone',0xb9b299,j,.26,1.4*side,.49,1.6,.5);
        b('stone',0xe1d6b7,j,1.08,1.4*side,.58,.11,.57)
      }
    }
  });
  for(const [x,z] of L.gates)put(bridge,x,z,1,1,0,0);
  const ruin=model(({b,rock,pole})=>{
    for(let i=-1;i<2;i+=2){
      b('stone',0xbab5a5,1.07*i,1.04,0,.64,2.24,1.48);
      for(let j=0;j<7;j++)rock('cliff',0xada99c,i*(1.2+rng()*1.28),rng()*.7,-rng()*2,1.86,1.75+rng()*2.9,2.72)
    }
    b('stone',0xd4c59f,0,2.23,0,2.89,.44,1.84);
    b('plain',0x0d1213,0,.99,-.61,1.88,2.12,.12);
    for(let i=0;i<3;i++)b('stone',0x9e9a86,0,.07-i*.053,.44+i*.27,1.84,.19,.3);
    pole('lit',0xfbc45d,0,2.25,.95,.12,.12,.1,6,pi/2)
  });
  const well=model(o=>{
    o.pole('stone',0xdcd1bb,0,.35,0,.76,.71,.83,12);
    o.pole('plain',0x1e2523,0,.771,0,.57,.57,.04,12);
    for(let i of [-1,1])o.b('wood',beam,.67*i,1.2,0,.082,1.52,.092);
    roof(o,1.82,1.54,1.87,.52,'slate')
  });
  for(const p of G.portals){
    const x=p.x/32,z=p.y/32;
    if(p.home||p.extension||p.secret)continue;
    if(p.id==='kresnikSewer')put(well,x,z);
    else if(!houses.some(q=>q.enter&&q.x===x&&abs(q.z+q.w*1.33-z)<.1)){put(ruin,x,z-.56);solid.push([x,z-1.54,1.95,.94])}
  }
  const idol=model(o=>{
    o.pole('wood',oak,0,1.24,0,.33,.31,2.55,8);
    for(const s of [-1,1]){o.line('plain',black,[.02,2.09,.32],[.225*s,2.17,.23],.039);o.s('lit',gold,s*.114,2,.3,.06,.045,.04)}
    o.b('wood',oak,0,1.93,.31,.095,.35,.15);sun(o,0,1.18,.34,.27);
    o.pole('stone',cream,0,.124,0,.69,.58,.32);
    o.pole('wood',beam,0,2.67,0,.46,.06,.36,8)
  });
  put(idol,209,12,1.6);put(idol,59,113,1.19);put(idol,22.94,52.37);put(idol,171,35);
  for(let i=0;i<11;i++)put(idol,198+6*cos(i*.571),20+5*sin(i*.571),1,1+rng()*.6,-i*.571-pi/2);
  const banner=model(o=>{o.pole('wood',oak,0,1.45,0,.063,.05,2.96);o.b('plain',0xf9eccd,.38,2.26,0,.73,1.12,.049);sun(o,.38,2.32,.031,.28)});
  put(banner,109,49);
  const stall=colour=>model(({b,pole,rock,line})=>{
    for(const x of [-.94,.94])for(const z of [-.43,.43])pole('wood',beam,x,1.09,z,.056,.049,2.16,7);
    for(let i=-3;i<=3;i++){
      const dye=i%2?colour:0xf1dfbc;
      b('plain',dye,i*.336,2.182,0,.338,.048,1.56,.158);
      b('plain',dye,i*.336,1.949,.765,.338,.221,.044)
    }
    b('wood',oak,0,.78,0,2.2,.119,1.05);
    for(let j=0;j<4;j++)b('wood',oak,0,.15+j*.17,.44,2,.157,.056);
    if(colour===0x456783){
      for(const i of [-1,1]){
        pole('plain',i===1?0x293d76:0x25513d,i*.66,1.108,.06,.24,.093,.535,9);
        pole('metal',gold,i*.66,1.121,.06,.18,.176,.059,9);
        line('wood',beam,[.055,1.42,.09],[-.144,1.42+i*.48,.09],.029,.017);
        line('plain',cream,[-.144,1.42,.09],[-.144,1.42+i*.48,.09],.007)
      }
      pole('metal',gold,.322,1.262,.21,.023,.02,.809);
      rock('lit',0x66ecfb,.322,1.716,.21,.155,.245,.155);
      return
    }
    for(let i=-1;i<=1;i++){
      b('wood',beam,i*.63,.86,.066,.585,.132,.63);
      for(let j=0;j<6;j++)pole('plain',[0xcb4734,0xa5ad60,0xe29239][i+1],i*.63+(j%3-1)*.177,.973,.24-.26*(j%2),.082,.054,.152,5)
    }
  });
  const stalls=[stall(0x456783),stall(0x993627)];
  for(const [x,z] of Dolina.east.stalls)put(stalls[Math.floor(x+z)%2],x,z,1.22,1.21);
  for(const [x,z] of [[391,194],[437.9,190],[389,229.3],[427.5,228],[412.8,201.6]])put(well,x,z,1.3);
  const flags=model(({line,b})=>{
    for(let i=0;i<14;i++){
      const x=i*.49-3.43,h=4.04+.062*x*x;
      line('wood',beam,[x,h,0],[x+.49,4.04+.062*(x+.49)**2,0],.014);
      const dye=[0x963839,0xf5c371,0x236658,0xecc78d][i%4];
      for(let j=0;j<4;j++)b('plain',dye,x,h-.074-j*.102,.036*j,.42-.09*j,.113,.029)
    }
  });
  // Pools of light at turns in the four guild walks. Keep the centre of
  // each road clear, including the route from the market to the north gate.
  for(const [x,z,a] of [[370.3,202.5,-1.3],[375,196.3,-.6],[390,182.4,.6],[398,177.8,.4],
    [395.48,193.34,0],[414,194.1,0],[428.2,194.6,0],[436,193.5,2.8],[445,203,1.5],
    [382.3,203,.9],[434.7,201,-1.3],[373,231,2.3],[394.3,232.2,.3],[420,231.3,0],
    [439.7,227.5,-.6],[445.2,231,-2.2],[392,247.8,2.8],[424.9,247.9,-2.7]]){
    put(lantern,x,z,1,1,a);
    monuments.at(-1).lamp=[x+.39*sin(a),L.ground(x,z)+2.04,z+.39*cos(a)]
  }
  for(const x of [374.3,393.6,423.3,440.7]){
    for(const side of [-1,1])put(banner,x+.32,214+side*3.43,1,1.78);
    put(flags,x+.32,214,1,1,pi/2)
  }
  for(const {x,z,kind} of Dolina.east.pins)if(kind==='inn')put(post,x-2.55,z+.44);
  for(const [x,z] of [[405.3,202.6],[411,222],[400.8,194.26],[415,197.1],[277,85],[130,197],[20,227]])put(post,x,z,1.28);
  const farStalls=[0x456783,0x993627].map(colour=>model(({b})=>{
    for(const x of [-.94,.94])for(const z of [-.43,.43])b('plain',beam,x,1.09,z,.09,2.16,.09);
    for(let i=-3;i<=3;i++){
      const dye=i%2?colour:0xf1dfbc;
      b('plain',dye,i*.336,2.182,0,.338,.048,1.56,.158);
      b('plain',dye,i*.336,1.949,.765,.338,.221,.044)
    }
    b('plain',oak,0,.418,0,2.2,.816,1.05);
    for(let i=-1;i<=1;i++)b('plain',colour===0x456783?0x354752:[0xcb4734,0xa5ad60,0xe29239][i+1],i*.63,.94,0,.52,.21,.51)
  }));
  const tent=model(({b,pole})=>{for(let i of [-1,1])b('plain',0xffebc3,i*.68,.82,0,.09,2.2,2.63,0,0,i*.68);pole('wood',beam,0,1,1.24,.055,.05,2)});
  for(const [x,z,red] of [[93,46.6,1],[123.9,59.7,0],[40,53,1],[45.8,58.4,0],[51,52,1]]){
    if(x<90){put(stalls[red],x,z,.88,.93);continue}
    put(tent,x,z-.69,.88,.97);monuments.at(-1).tint=red?0xb54733:0x39628f;
    if(x>90){put(banner,x+1.22,z);monuments.at(-1).tint=red?0xc04531:0x4c79be}
  }
  const wheel=model(({line,part,b})=>{
    const axis=new T.CylinderGeometry(.131,.131,1.48,8);
    part(axis,'wood',beam,.36,0,0,1,1,1,0,0,pi/2);
    for(let a=0;a<pi;a+=pi/6)line('wood',beam,[0,1.12*cos(a),1.12*sin(a)],[0,-1.12*cos(a),-1.12*sin(a)],.052);
    for(let a=0;a<pi*2;a+=pi/8)b('wood',oak,0,1.11*cos(a),1.11*sin(a),.62,.27,.09,a);
    for(let x of [-.23,.23])part(new T.TorusGeometry(1.03,.071,6,22),'wood',oak,x,0,0,1,1,1,0,pi/2)
  });
  const coping=model(({b})=>b('stone',0xb7af97,0,.98,0,1,.093,1));
  const coffer=model(o=>{
    o.b('wood',0xe7be89,0,.27,0,.96,.62,.65);
    for(const x of [-.36,.36])o.b('metal',0x514839,x,.3,0,.08,.622,.69);
    o.b('metal',gold,0,.37,.352,.17,.19,.052);
    o.b('metal',gold,0,.48,0,1,.052,.7)
  });
  const circle=model(o=>{for(let j=0;j<5;j++)o.rock('cliff',0xd6d0bb,1.19*sin(j*1.257),.56,1.19*cos(j*1.257),.56,1.43,.71)});
  const siteShapes={shrine:idol,stones:circle,wreck:wheel,hut:hay,tower:post,idol,apiary:coffer,camp:pit,bones:circle,fire:pit};
  for(const s of G.exploreSites)put(siteShapes[s.type],s.x/32,s.y/32);
  const earth=model(({pole})=>pole('cliff',0x49443f,0,-.55,0,1,1,1,12));
  const thickWalls=model(o=>o.b('stone',0xbbbdad,0,.5,0,1,1,1));
  const slabs=model(o=>o.b('wood',0xc6a47b,0,.5,0,1,1,1));
  const floor=model(o=>o.b('paving',0xbeae90,0,-.1,0,1,.2,1,0,0,0,11,7));
  const woodFloor=model(o=>o.b('wood',0xd4b88e,0,-.1,0,1,.2,1,0,0,0,9,7));
  const boulder=model(o=>o.rock('cliff',0xaaa79c,0,0,0,1,1,1));
  const spike=model(o=>o.pole('metal',0x77bbc8,0,.52,0,.32,.001,1.5,6));
  const table=model(o=>{o.b('wood',oak,0,.78,0,2.72,.15,.93);for(const x of [-1.11,1.11])o.b('wood',beam,x,.35,0,.17,.77,.77)});
  const door=model(({b,pole,s})=>{
    b('wood',0x604129,0,1.28,0,1.8,2.58,.18);
    for(let i=-3;i<=3;i++)b('wood',i%2?0xb4804c:0xa87342,i*.216,1.18,.118,.204,2.35,.094);
    for(const y of [.39,1.64])b('plain',0x3b3024,0,y,.174,1.45,.094,.04);
    for(const x of [-.91,.91])b('wood',beam,x,1.32,.08,.154,2.69,.29);
    b('wood',oak,0,2.58,.08,2.18,.18,.38);
    b('lit',0xffca71,0,.044,.186,1.53,.042,.08);
    for(let j=-1;j<=1;j++)b('lit',0xffd691,j*.222,2.02,.17,.184,.302,.038);
    s('plain',gold,.515,1,.25,.125,.125,.118)
  });
  const wainscot=model(({b})=>{
    b('wood',0xd8b080,0,2.36,0,1,4.78,.41,0,0,0,1,2);
    for(const y of [.15,1,3.2,4.42])b('wood',beam,0,y,.221,1,.142,.115)
  });
  // A cutaway at the eye end reveals the connected passage without hiding distant masonry.
  const crypt=model(({b,line,pole})=>{
    b('stone',0x817762,0,1.04,0,1,2.1,1);
    for(let i=0;i<6;i++)for(let j=0;j<4;j++)for(const d of [-1,1]){
      const x=j*.25-.375;
      b('stone',[0xab9d85,0xbfb5a1,0x918b82,0xb4a38d][(j+3*i)%4],x,.184+.347*i,d*.479,.243,.318,.156,0,0,.014*sin(i+j))
    }
    for(const x of [-.47,.47]){
      b('cliff',0x978573,x,1.06,0,.128,2.18,1.29);
      for(const y of [.14,1.85,2.1])b('stone',0xbcb2a0,x,y,0,.166,.14,1.51)
    }
    for(const i of [-1,1]){
      for(let j=0;j<10;j++){
        const a=j*pi/9;
        b('stone',j%3===0?0xc6b399:0x988872,.366*cos(a),1.31+.605*sin(a),.606*i,.12,.19,.24,0,0,a-pi/2)
      }
      b('stone',0x8c8275,0,.073,i*.59,.98,.18,.21)
    }
  });
  const ossuary=model(({s,b,pole})=>{
    b('plain',0x241e1b,0,.97,0,.79,.78,.038);
    for(const side of [-1,1]){
      b('stone',0x988d7c,0,.58,.181*side,.94,.13,.43);
      for(let i=-1;i<=1;i++){
        s('lime',0xead6ac,.22*i,.79,side*.13,.204,.221,.209);
        b('lime',0xe6d7b6,.22*i,.701,side*.153,.135,.091,.149);
        for(let j of [-1,1])s('plain',0x35291c,.22*i+j*.039,.793,side*.217,.051,.056,.031)
      }
    }
  });
  const sconce=model(({line,pole,s})=>{
    line('metal',black,[0,.86,0],[0,1.29,.21],.032,.053);pole('metal',beam,0,1.29,.21,.076,.163,.16,7);
    pole('lit',0xff9426,0,1.52,.21,.104,.005,.39,6,0,0,-.17);
    s('lit',0xffed94,0,1.423,.26,.125,.23,.112)
  });
  const rootWeb=model(({line})=>{
    for(let j=0;j<6;j++){
      const x=.194*j-.49;
      line('bark',0x6a4830,[x,2.16,0],[x-.16,1.73,.11],.042,.022);
      line('bark',0x624b37,[x-.16,1.73,.11],[x+.09,1.44+.24*sin(j*6.67),.166],.022,.003)
    }
  });
  const buttress=model(({b,line})=>{
    for(const i of [-1,1]){
      line('wood',beam,[i*.19,2.61,0],[i*1.76,3.98,0],.125,.094,6);
      b('wood',oak,i*.135,3.2,0,.14,1.52,.14)
    }
    b('wood',beam,0,3.99,0,3.92,.22,.21)
  });
  const sconces=model(({pole,line,part})=>{
    part(new T.TorusGeometry(.704,.059,5,16),'metal',0x754f29,0,2.92,0,1,1,1,pi/2);
    for(let i=0;i<8;i++){
      const x=.704*sin(i*pi/4),z=.704*cos(i*pi/4);
      if(!(i%2))line('metal',0x73583f,[0,4.23,0],[x,2.93,z],.017);
      pole('lime',cream,x,3.04,z,.044,.038,.24,6);
      pole('lit',0xffcf70,x,3.217,z,.047,.005,.139,6)
    }
  });
  const ceiling=model(({b})=>{
    b('wood',0x77614e,0,4.52,0,1,.16,1,0,0,0,7,5);
    for(let i=-3;i<=3;i++)b('wood',0x76513b,0,4.275,i*.154,1,.28,.014)
  });
  const eaves=model(({b})=>{
    b('wood',0x684930,0,5.51,0,1,2.1,.24,0,0,0,6,1)
  });
  const basalt=model(({pole,rock})=>{
    pole('cliff',0x584653,0,-.16,0,1.26,1.12,.34,9);
    pole('stone',0xd1beb1,0,-.044,0,1.09,1,.142,9);
    for(let i=0;i<9;i++)rock('plain',0x614148,sin(i*.698)*1.1,-.068,cos(i*.698)*1.1,.29,.15,.28)
  });
  const hot=model(({b})=>b('lit',0xff5017,0,-.056,0,24.7,.036,13.42));
  const veins=model(({line})=>{
    const dice=rand(4321);
    for(let i=0;i<99;i++){
      const u=dice()*23-11.5,v=dice()*12-6;
      line('lit',i%3?0xffbe38:0xa01e13,[u,-.031,v],[u+dice()-.4,-.031,v+.41],.023+dice()*.036)
    }
  });
  const chime=model(({pole})=>{
    pole('stone',0xb7bdcb,0,.24,0,.53,.42,.62,8);
    for(let j=-1;j<=1;j++){
      const h=j?.61:1.04;
      pole('lit',0xffffff,j*.24,.54+h*.49,0,.15,.16,h,6,0,0,-j*.21);
      pole('lit',0xffffff,j*.32,.64+h,0,.16,.005,.23,6,0,0,-j*.21)
    }
  });
  const wayOut=model(({b,pole,line})=>{
    for(const i of [-1,1])pole('stone',0xbca887,0,.8,i*.76,.176,.146,1.78,8);
    for(let i=-5;i<=5;i++)b('stone',cream,0,1.59+.76*cos(i*.294),.76*sin(i*.294),.42,.37,.229,i*.294);
    b('lit',0xffb345,0,1,0,.02,2,1.36);
    for(const i of [-1,1])line('wood',black,[.06,1.47,0],[.06,1.14,i*.36],.059)
  });
  const sunkenBell=model(({b,pole,line,s})=>{
    for(const i of [-1,1])b('stone',0xb7b199,i*.79,1,0,.24,2.37,.32);
    b('wood',0x60412d,0,2.24,0,1.95,.25,.32);
    pole('metal',0x7d9a7a,0,1.54,0,.34,.23,.74,16);
    pole('metal',0xd3a152,0,1.17,0,.54,.34,.18,16);
    pole('metal',0x917142,0,1.91,0,.21,.08,.36,9);
    s('metal',0xca8536,0,1.04,0,.19,.23,.19)
  });
  function interior(id,t,eye,occluded){
    const room=G.lore.room(),plan=room?null:G.lore.plan(id);
    if(room)add(floor,15,0,9.7,0,27.7,1,15.92);
    else add(woodFloor,15,0,(17.56+plan.north)/2,0,2*plan.span+.08,1,17.62-plan.north);
    let furniture;
    if(room){
      // Frame the maze with a broken rock wall beyond the navigable grid.
      add(earth,15,-.084,10,0,34,1,27);
      const random=rand(771+id.length);
      if(id==='bellCrypt'){
        add(sunkenBell,room.goal.x/32,.1,room.goal.y/32-.69);
        add(glow,room.goal.x/32,1.54,room.goal.y/32-.46,0,2.75,2.52,1,0x82e0db)
      }
      add(wayOut,room.start.x/32-.76,0,room.start.y/32);
      add(glow,room.start.x/32,.09,room.start.y/32,0,3.8,2.1,1,0xffbb4a,-pi/2);
      if(room.mode==='lava'){
        add(hot,15,0,9.78);add(veins,15+.13*sin(t),0,9.78+.12*cos(t));
        for(const [x,z] of room.pads){
          add(basalt,x,0,z,x);
          add(glow,x,.052,z,0,3.1+.4*sin(4*t+x),2.95,1,0xff6722,-pi/2)
        }
      }else if(room.mode)for(const [i,[x,z]] of room.pads.entries()){
        const g=G.state;
        if(room.mode==='chime'){
          const lit=room.order.indexOf(i)<((id==='iceBell'?g.iceTune:g.chimes)||0),hue=[0xffac20,0x4595ff,0x36f968][i];
          add(chime,x,0,z,t*.25,1,1,1,hue);
          add(glow,x,1.35,z,0,lit?4.7:1.6,lit?4:1.9,1,hue)
        }else{
          add(pit,x,0,z);
          if(g.braziers&(1<<i))firelight(x,.26,z,t)
        }
      }
      const hue={bellCrypt:0x57b8bc,iceEye:0x7af7ff,iceBell:0xc2ecfa,iceForge:0xff7d39,velesCave:0x9875ca,kresnikSewer:0x85a581,matjazCave:0xe9a05f,ajdTomb:0xa57973,trollMine:0x4ea2c8,vilenica:0x92e6d9}[id]||0xc9a458;
      for(let j=0;j<68;j++){
        const x=j<24?2.45+j*1.08:j<40?1.86:j<56?28.05:2.86+(j-56)*2.12;
        const z=j<24?2.5:j<56?3.13+(j-24)%16*.89:17.44;
        const tall=.84+random()*2;
        if(!occluded(x,z,1.27,tall)){
          add(boulder,x,.23,z,j,1.59,tall,1.46);
          if(!(j%3))add(spike,x,.2,z,j,.59,tall*.93,.6,hue)
        }
      }
      const m=G.MAZE,w=m.wall/32,dx=m.cw/32,dz=m.ch/32;
      for(let j=0;j<m.rows;j++)for(let i=0;i<m.cols;i++){
        const cell=room.cells[j][i],x=m.x/32+i*dx,z=m.y/32+j*dz;
        const px=G.state.x/32,pz=G.state.y/32,mark=i*17+j*31+id.length;
        const segment=(u,v,a,len,k)=>{
          // A permanent waist-high cutaway keeps the floor plan readable at every angle.
          add(crypt,u,0,v,a,len,.55,w,0xece5d8);
          add(coping,u,.68,v,a,len+w,.53,w*1.35);
          const side=(mark+k)%2?1:-1;
          const r=a+(side<0?pi:0),sx=u+sin(r)*w*.67,sz=v+cos(r)*w*.67;
          if((mark+k)%5===0){
            add(sconce,sx,0,sz,r,.75,.57,.75);
            add(glow,sx+sin(r)*.33,.89,sz+cos(r)*.33,r,1.55+.1*sin(t*9+mark),1.22,1,hue);
            add(glow,sx+sin(r)*.55,.061,sz+cos(r)*.55,r,2.49,2.47,1,0xffb76a,-pi/2)
          }else if((mark+k)%4===0)add(ossuary,sx,0,sz,r,.71,.54,.71);
          else if((mark+k)%3===0)add(rootWeb,sx,0,sz,r,1.24,.55,1)
        };
        if(cell.w[0])segment(x+dx/2,z,0,dx,0);
        if(cell.w[3])segment(x,z+dz/2,pi/2,dz,2);
        if(i===m.cols-1)segment(x+dx,z+dz/2,pi/2,dz,4);
        if(j===m.rows-1)segment(x+dx/2,z+dz,0,dx,3)
      }
    }else{
      // Only remove the wall separating the eye from the player. A turned camera sees a closed room.
      const {home,north,span,mill,inn,hall,fireX,fireZ}=plan,mid=(17.56+north)/2;
      if(eye.y<4.27)add(ceiling,15,0,mid,0,span*2+.44,1,17.92-north);
      const panel=(x,z,a,w)=>{
        add(eaves,x,0,z,a,w,1,1);
        add(wainscot,x,0,z,a,w,1,1,home?[0xffead9,0xead4b5,0xbcb4a8,0xf4dda1][G.lore.known(id).style||0]:0xf3dbbe);
        const count=Math.ceil(w/3.5);
        for(let i=0;i<=count;i++){
          const u=(i/count-.5)*(w-.27);
          if(i&&i<count)add(buttress,x+cos(a)*u+sin(a)*.37,0,z-sin(a)*u+cos(a)*.37,a);
          add(slabs,x+cos(a)*u+sin(a)*.23,0,z-sin(a)*u+cos(a)*.23,a,.16,4.64,.18)
        }
      };
      for(const z of [mid+.57]){
        for(const sx of (inn||hall?[11.7,18.3]:[15])){
          if(!occluded(sx,z,.81,4.25)){
            add(sconces,sx,0,z,0,.83,1,.83);
            add(glow,sx,3.19,z,0,2.9,1.44,1);
            add(glow,sx,.05,z,0,5.7,5.6,1,0xffc48a,-pi/2)
          }
        }
      }
      if(eye.z>north+.38)panel(15,north,0,span*2+.24);
      if(eye.z<17.16){
        panel(15,17.56,pi,span*2+.24);
        add(door,15,0,17.22,pi);add(glow,15,1.18,16.91,pi,2.93,2.98,1)
      }
      for(const side of [-1,1])if((eye.x-15)*side<span-.33)panel(15+span*side,mid,-side*pi/2,17.56-north);
      if(hall)for(const u of [10.1,19.9])if(!occluded(u,6.99,.68,3.4))add(idol,u,0,6.99,0,1.38);
      const showHearth=eye.z>north+.57&&!occluded(fireX,fireZ-.57,1.36,3.4,.7);
      if(showHearth)firelight(fireX,0,fireZ+.28,t);
      const tx=mill?12.22:18.14,tz=mill?11.06:13.52;
      const showTable=!inn&&!hall&&!occluded(tx,tz,1.37,1.41,.57);
      if(showTable)add(table,tx,0,tz);
      furniture={showHearth,showTable}
    }
    const goal=room?.goal||{x:615,y:300};
    const exit=room?.start||{x:480,y:545};
    if(!G.lore.known(id)?.home&&id!=='matjazCave')add(coffer,room?.prop.x??goal.x/32,0,room?.prop.z??8.52,room?.prop.yaw||0,.79,.87,.79,G.state.chests[id]?0x5b5445:0xfff1bc);
    if(!G.lore.known(id)?.home)add(shade,room?.prop.x??goal.x/32,.012,room?.prop.z??8.52,0,1.43,.95,1);
    add(slabs,exit.x/32,-.05,exit.y/32,0,1.6,.11,.98,0xffd18c);
    return {goal,exit,...furniture}
  }
  function firelight(x,y,z,t){
    add(flame,x,y,z,t*.34,1,1+.077*sin(11*t)+.048*cos(t*19),1);
    add(glow,x,y+.55,z,0,2.89,2.65,1);
    add(glow,x,y+.064,z,0,4.72,4.72,1,0xffbc70,-pi/2)
  }
  // Geometry and navigation share the same placements, including the front ledge.
  const barriers=new Map();
  function obstacle(x,z,w,h,top,a=0,fenceRail=false){
    const c=cos(a),s=sin(a),rx=abs(w*c)+abs(h*s)+.6,rz=abs(h*c)+abs(w*s)+.6;
    const rect={x,z,w,h,c,s,fenceRail,top:L.ground(x,z)+top};
    for(let i=Math.floor((x-rx)/4);i<=Math.floor((x+rx)/4);i++)for(let j=Math.floor((z-rz)/4);j<=Math.floor((z+rz)/4);j++){
      const id=j*160+i;
      if(!barriers.has(id))barriers.set(id,[]);
      barriers.get(id).push(rect)
    }
  }
  for(const {x,z,kind} of Dolina.east.pins)if(kind==='mill')obstacle(x-2.06,z-1.55,.37,1.14,2.28);
  const trailBarriers={kiln:[.94,.94,1.26],hives:[1.24,.64,1.88],signal:[.38,.38,1.9],anvil:[.38,.33,1.08],blossom:[.18,.16,2.4]};
  for(const [,x,z,shape] of Dolina.places.trail){
    if(shape==='kiln')smoke.push([x,L.ground(x,z)+1.2,z,{kiln:true}]);
    if(shape==='anvil')obstacle(x+.6,z-1.23,.94,.58,2.98);
    if(trailBarriers[shape])obstacle(x,z,...trailBarriers[shape]);
    if(shape==='rope')obstacle(x,z,1.09,.078,1.07,0,true)
  }
  const renderLandmarks=Dolina.landmarks(K,G,L,obstacle);
  obstacle(59.04,90.45,.38,1.22,2.31);
  obstacle(162,108,.68,.56,1.53);
  obstacle(197,91,1.25,.354,.53);
  obstacle(238,90.68,1.77,.77,2.1);
  obstacle(426,51,.66,.63,.79);
  obstacle(300,61,.59,.56,.78);
  obstacle(89,11.38,.49,.33,1.48);
  for(const o of boundaryTrees)obstacle(o.x/32,o.y/32,.18,.18,2.4);
  for(const [x,z,w,h] of solid)obstacle(x,z,w,h,2.4);
  for(const {x,z,w,i,alpine} of houses){
    if(alpine){
      obstacle(x,z,1.51*w,1.21*w,4.22*w);
      obstacle(x-.93*w,z+1.88*w,.73*w,.26*w,1.42*w);
      continue
    }
    obstacle(x,z,1.39*w,1.275*w,(i===3?4.1:3.26)*w);
    if(i===3){
      // Keep the gallery posts and the projecting front rail clear of a jumping hero.
      obstacle(x,z+1.51*w,1.4*w,.217*w,2.29*w);
      continue
    }
    for(const k of [-1,1])obstacle(x+k*.88*w,z+1.41*w,.212*w,.105*w,.88*w);
    obstacle(x+1.317*w,z+1.59*w,.21*w,.21*w,.63*w);
    obstacle(x-1.6*w,z+.278*w,.33*w,.651*w,.58*w)
  }
  for(const o of monuments){
    const {x,z,w,shape,a}=o;
    // Compute a world-space box once for signs, awnings, ruins and other fixed props.
    const c=abs(cos(a)),s=abs(sin(a));
    o.rx=o.rz=o.top=0;
    for(const entry of shape){
      if(!entry.g.boundingBox)entry.g.computeBoundingBox();
      const bounds=entry.g.boundingBox;
      const rw=max(abs(bounds.min.x),abs(bounds.max.x))*w;
      const rd=max(abs(bounds.min.z),abs(bounds.max.z))*o.depth;
      o.rx=max(o.rx,c*rw+s*rd);o.rz=max(o.rz,s*rw+c*rd);
      o.top=max(o.top,bounds.max.y*o.h)
    }
    if(shape===fence)obstacle(x,z,.92,.063,.76,a,true);
    if(shape===bridge)for(const i of [-1,1])obstacle(x,z+i*1.44,4,.162,1.1);
    if(shape===hay)obstacle(x,z,1.69*w,.54*w,2.13*w,a);
    if(shape===tent)obstacle(x,z,.947*w,1.189*w,1.9*w);
    if(stalls.includes(shape))obstacle(x,z,1.14*w,.563*w,2.16*w);
    if([lantern,idol,post,well,pit,banner].includes(shape)){
      const radius=[lantern,post,banner].includes(shape)?.115:shape===well?.56:.35;
      obstacle(x,z,radius*w,radius*w,shape===pit?.28:2.2)
    }
  }
  for(const v of G.lore.ledges){
    obstacle(v.x/32,v.y/32+1.21,1.57,.084,1.14,0,true);
    for(const i of [-1,1])obstacle(v.x/32+i*1.59,v.y/32-.51,.22,.76,.55)
  }
  for(const o of G.lore.places)if(o.shape==='oak'||o.shape==='snake'||o.shape==='loom')obstacle(o.x/32,o.y/32,.45,.387,1.22);
  function wall(x,z,r,y=-Infinity,vault=false){
    if(Dolina.places.solid(x,z,r)&&y<L.ground(x,z)+3)return true;
    const lot=G.adventure.home();
    if(lot&&G.state.cabin.built&&abs(x-lot.x/32)<1.53+r&&abs(z-lot.y/32+1.69)<1.33+r&&y<L.ground(lot.x/32,lot.y/32)+4.41)return true;
    const near=barriers.get(Math.floor(z/4)*160+Math.floor(x/4));
    if(!near)return false;
    for(const b of near){
      if(y>b.top||(vault&&b.fenceRail))continue;
      const dx=x-b.x,dz=z-b.z;
      if(abs(dx*b.c-dz*b.s)<b.w+r&&abs(dx*b.s+dz*b.c)<b.h+r)return true
    }
    return false
  }
  // Close the gable up to the two roof slopes with one triangle per side.
  const gable=new T.BufferGeometry();
  gable.setAttribute('position',new T.Float32BufferAttribute([-1.43,0,0,1.43,0,0,0,1.32,0],3));
  gable.setAttribute('uv',new T.Float32BufferAttribute([0,0,1,0,.5,1],2));
  gable.computeVertexNormals();
  const distantHomes=[0,1,2,3].map(i=>model(({b,part,plane})=>{
    const e=i===3?2.68:1.84;
    b('plain',i===3?0x918471:i===0?0xcbb699:0xd9cbb4,0,e/2-.08,0,2.73,e+.16,2.46);
    b('plain',beam,0,e+1.385,0,3.54,.114,.117);
    for(const side of [-1,1]){
      b(['reed','slate','tile','slate'][i],i===2?0xc2a095:0xc9bd9e,0,e+.607,side*.788,3.35,.145,2.2,side*.732,0,0,1.595,1.202);
      b('plain',beam,0,e-.11,side*1.243,2.81,.128,.096);
      for(const j of [-1,1])b('plain',beam,j*1.334,e*.5,side*1.23,.127,e,.123);
      if(side>0){
        b('plain',0x604027,0,.718,side*1.251,.622,1.43,.08);
        part(plane,'plain',0xb48353,0,.714,1.295,.51,1.32)
      }
      for(const j of [-1,1]){
        part(plane,'plain',0x533625,j*.894,1.04,side*1.242,.55,.69,1,0,side>0?0:pi);
        part(plane,'glass',0xffdc98,j*.894,1.05,side*1.336,.395,.534,1,0,side>0?0:pi)
      }
      part(gable,'plain',0x574431,side*1.352,e-.024,0,1,1,1,0,side*pi/2)
    }
    b('plain',0x736356,.78,e+.86,-.33,.384,2.21,.38);
    b('plain',0x82766b,.78,e+1.933,-.33,.5,.122,.52)
  }));
  share(distantHomes,[0,1,2,3],['glass']);
  share(distantHomes,[1,2],['plain']);
  for(const group of distantHomes)for(const entry of group)entry.far=true;
  const mound=model(({b})=>{
    b('plain',0x878273,0,1.05,-.27,3.42,2.1,1.86);
    b('plain',0x4a4031,0,1.1,.69,1.82,2.2,.03);
    b('plain',0xb29b78,0,2.16,-.05,3.49,.44,1.72)
  });
  const cairn=model(({pole})=>{
    pole('plain',beam,0,1.24,0,.31,.29,2.55,7);
    pole('plain',gold,0,2.64,0,.46,.02,.35,7)
  });
  // Depth-tested instanced halos keep light out of intervening walls and tree trunks.
  // A separate tinted pane batch lets the same house sleep while its neighbours glow.
  const panes=new WeakMap();
  function houseParts(mesh,h,opacity=1){
    let pair=panes.get(mesh);
    if(!pair){pair=[mesh.filter(e=>e.m!=='glass'),mesh.filter(e=>e.m==='glass')];panes.set(mesh,pair)}
    const {x,y,z,w}=h;
    add(K.fadeModel(pair[0],opacity),x,y-.055,z,0,w,w,w,h.dye);
    add(K.fadeModel(pair[1],opacity),x,y-.055,z,0,w,w,w,h.lit?0xffffff:0x303743)
  }
  const drawWays=Dolina.waymarks(K,G,L,wall,obstacle);
  function draw(see,occluded,t,quality,day,dusk,eye,cloud){
    renderLandmarks(see,occluded,t);
    drawWays(see,occluded);
    const lot=G.adventure.home();
    if(lot&&G.state.cabin.built){
      const u=lot.x/32,v=lot.y/32-1.69,y=L.ground(u,v);
      if(see(u,v,4)&&!occluded(u,v,1.66,y+4.18,1.66)){
        houseParts(styles[1],{x:u,z:v,y,w:1.04,dye:0xffe6bc,lit:true});
        add(shade,u,y+.024,v,0,5.47,5.13,1);
        for(const i of [-1,1])add(glow,u+i*.88,y+1.05,v+1.51,0,1.65,1.02,1,0xffcb79)
      }
    }
    glassLight.value=day*(1.-dusk*.82)*(1.-.44*cloud);
    const strength=1-glassLight.value,air=G.state.ride||G.lore.look;
    const px=G.state.x/32,pz=G.state.y/32;
    for(const o of G.lore.places)if(o.shape==='cache'&&!G.state.discoveries[o.id]){
      const u=o.x/32,v=o.y/32;
      if((u-px)**2+(v-pz)**2<400&&see(u,v,1)){
        const high=L.ground(u,v);
        add(coffer,u,high,v,u*2,.68,.74,.66,0xe9c87a);
        add(glow,u,high+.51,v,0,.81+.23*sin(t*3),.79,1,0xffcb70)
      }
    }
    for(const h of houses){
      const {x,z,y,w,i}=h;
      if(!see(x,z,3*w)){h.offscreen=true;continue}
      h.offscreen=false;
      h.hidden=occluded(x,z,(h.alpine?1.83:1.42)*w,y+(h.alpine||i===3?4.6:3.81)*w,(h.alpine?1.85:1.34)*w,h.hidden,y-.61);
      const step=min(.08,max(0,t-(h.when??t-.02)));h.when=t;
      const opacity=h.alpha=K.sat((h.alpha??1)+(h.hidden?-6.5:3.8)*step);
      if(opacity<.04)continue;
      const d=(x-px)**2+(z-pz)**2;
      // Window occupancy belongs to the plot. Only the sky changes its brightness.
      h.lit=sin(.73*x+z)>-.51||x===61;
      const far=!!G.state.ride;
      if(h.alpine){
        houseParts(alpineHomes[i%3],h,opacity);
        if(h.lit&&strength>.015)for(const side of [-1,1])if((eye.z-z)*side>1.3*w)
          for(const j of [-1,1])add(glow,x+j*w,y+1.78*w,z+side*1.31*w,0,w*1.31*opacity*strength,w*.81*opacity*strength,1,0xffbc70);
        continue
      }
      if(h.lit&&strength>.015){
        const rad=w*strength*opacity*(1.76+.18*cloud);
        for(const side of [-1,1])for(const j of [-1,1]){
          const u=x+j*.894*w;
          // Keep the luminous quad on its own facade and below the eaves.
          if((eye.z-z)*side<1.34*w)continue;
          add(glow,u,y+.99*w,z+side*1.39*w,0,rad,min(1.03*w,rad*.66),1,0xffb661);
          add(glow,u,y+.063,z+side*1.87*w,0,rad*1.63,rad*1.49,1,0xffa354,-pi/2)
        }
      }
      if(x>72&&x<94&&z<24||Dolina.east.snow(x,z)>.56)add(K.fadeModel(snowCap,opacity),x,y+(i===3?2.674:1.834)*w,z,0,w);
      // Keep roofline, facade and porch fixed through the entire approach.
      if(far){houseParts(distantHomes[i],h,opacity);continue}
      const mesh=d>400&&quality?K.unshadowed(styles[i]):styles[i];
      houseParts(mesh,h,opacity);
      if(opacity>.55)add(shade,x,y+.024,z,0,5.23*w,4.88*w,1);
      if(i!==3){
        add(K.fadeModel(porch,opacity),x,y-.055,z,0,w);
        if(i===0&&quality===2)add(K.fadeModel(straw,opacity),x,y-.055,z,0,w);
        if(quality||d<324){
          const detail=opacity*(quality?1:1-K.ease(144,324,d));
          add(K.fadeModel(barrel,detail),x+1.317*w,y-.072,z+1.59*w,.016,w*.89);
          if(x!==61)add(K.fadeModel(quality===2?logStack:smallStack,detail),x-1.6*w,y-.087,z+.278*w,-pi/2,w)
        }
      }
    }
    for(const o of monuments){
      if(!see(o.x,o.z,3))continue;
      if(o.shape!==bridge&&o.shape!==pit){
        o.hidden=occluded(o.x,o.z,o.rx,o.y+o.top,o.rz,o.hidden);
        if(o.hidden)continue
      }
      if(o.lamp){
        const [x,y,z]=o.lamp;
        const halo=1.4+strength*1.15;
        add(glow,x,y,z,Math.atan2(eye.x-x,eye.z-z),halo,halo,1,0xffac52);
        if(strength>.01)add(glow,x,y-1.97,z,0,4.2*strength,4.2*strength,1,0xffa44a,-pi/2)
      }
      const d2=(o.x-px)**2+(o.z-pz)**2,far=d2>[15,20,26][quality]**2;
      const stallId=stalls.indexOf(o.shape);
      const shape=stallId!==-1&&d2>[6,9,13][quality]**2?farStalls[stallId]:
        far&&o.shape===ruin?mound:far&&o.shape===idol?cairn:o.shape;
      add(shape,o.x,o.y,o.z,o.a,o.w,o.h,o.depth,o.tint)
    }
    for(const h of Dolina.east.pins)if(h.kind==='mill'&&see(h.x,h.z,3))add(wheel,h.x-2.06,.95,h.z-1.55,0,1.08,1.08,1.08,0xffffff,t*.68);
    if(!millHouse.hidden&&see(59,90,3)&&!occluded(59.04,90.45,.41,2.31,1.22)){
      add(wheel,59.04,.956,90.45,0,1,1,1,0xffffff,t*.69);
      for(let j=0;j<7;j++){
        const f=(t*1.55+j*.371)%1;
        add(glint,58.74+.113*j,.056+.165*sin(pi*f),89.8-f*.99,0,.168,.044,.167+f*.23)
      }
    }
    for(const [x,y,z] of fires)if(see(x,z,1))firelight(x,y,z,t)
  }
  const glint=model(o=>o.rock('lit',0xc2e3df,0,0,0,1,1,1));
  return {draw,wall,interior,fires,smoke,coffer,footprints:houses.map(h=>[h.x,h.z])}
};
