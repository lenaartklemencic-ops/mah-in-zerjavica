Dolina.actors=function(K,G,L,B){
  const {T,pi,model,add,put,shade}=K,{sin,cos,hypot,atan2,abs,min,max}=Math;
  const metal=0x9ca8a9,edge=0xd6c087,leather=0x543a2b,red=0x922523,skin=0xc58b67;
  const coat=model(({pole,s,b})=>{
    pole('plain',0xffffff,0,.92,0,.186,.244,.44,12);
    pole('plain',0xe8e5de,0,.677,0,.245,.178,.24,12);
    s('plain',0xffffff,0,1.103,0,.46,.198,.39)
  });
  const dress=model(({pole})=>pole('plain',0xd1c9ba,0,.382,0,.257,.159,.721,11));
  const belt=model(({pole,b,s})=>{
    pole('plain',leather,0,.795,0,.2,.2,.084,13);
    b('metal',edge,0,.79,.203,.093,.069,.021);
    s('plain',0x633f25,.185,.739,.064,.148,.176,.124)
  });
  const helm=model(({s,pole,b,line})=>{
    s('metal',metal,0,1.484,0,.343,.315,.373);
    pole('metal',0x4d5656,0,1.447,0,.177,.169,.046,16);
    pole('metal',edge,0,1.462,0,.178,.176,.016,16);
    for(let i of [-1,1]){
      b('metal',metal,i*.144,1.346,.051,.041,.191,.174,-.11,0,i*.083);
      s('metal',edge,i*.126,1.453,.131,.025,.025,.025);
      s('metal',metal,i*.237,1.13,0,.217,.177,.347)
    }
    b('metal',metal,0,1.393,.17,.036,.16,.036,.08);
    line('metal',edge,[0,1.6,-.112],[0,1.64,.01],.014);
    line('metal',edge,[0,1.64,.01],[0,1.5,.165],.012);
    pole('plain',red,0,1.216,0,.221,.161,.11,15);
    s('plain',red,0,1.176,-.165,.526,.128,.302)
  });
  const armour=model(({s,pole,b,line,part})=>{
    pole('metal',0x819099,0,.992,0,.209,.253,.319,18);
    pole('metal',edge,0,.849,0,.215,.217,.022,18);
    pole('metal',0x545e5d,0,.738,0,.221,.199,.043,18);
    pole('metal',edge,0,.586,0,.244,.242,.024,18);
    for(let i of [-1,1]){
      s('metal',0xb7bcb8,i*.244,1.14,0,.23,.184,.374);
      for(let j=0;j<3;j++){
        pole('metal',j===0?edge:0x788684,i*(.255+j*.009),1.113-.044*j,0,.113,.108,.038,13,0,0,i*.16)
      }
      line('metal',edge,[i*.19,1.118,.168],[0,.957,.23],.009);
      s('metal',edge,i*.176,1.14,.176,.052,.052,.027);
      for(let j=0;j<4;j++)s('metal',edge,i*(.04+j*.037),.794,.196-j*j*.006,.014,.014,.014);
      line('metal',edge,[i*.159,1.431,.142],[i*.154,1.272,.128],.009)
    }
    part(new T.TorusGeometry(.051,.008,5,16),'metal',edge,0,1.099,.252);
    for(let i=0;i<8;i++){
      const a=i*pi/4;
      line('metal',edge,[.02*sin(a),1.099+.02*cos(a),.255],[.071*sin(a),1.099+.071*cos(a),.255],.006,.002)
    }
    s('metal',edge,0,1.099,.255,.037,.037,.012);
    line('plain',leather,[-.17,.816,.127],[.078,.721,.218],.018)
  });
  const greave=model(({pole,s})=>{
    pole('metal',0x687274,0,-.483,.01,.067,.088,.259,10);
    pole('metal',edge,0,-.583,.01,.074,.073,.018,10);
    s('metal',metal,0,-.334,.066,.15,.144,.103)
  });
  const wrist=model(({pole})=>{
    for(const j of [0,1,2])pole('metal',j===1?0x727d7b:edge,0,-.35+.072*(j-1),.05-.027*(j-1),.072,.079,j===1?.146:.016,10,-.35)
  });
  // One shared simple mesh for a distant tunic and the two sleeves.
  const distant=model(({pole,b})=>{
    pole('plain',0xffffff,0,.888,0,.228,.255,.646,6);
    for(const i of [-1,1])b('plain',0xeee7db,i*.236,.953,0,.125,.358,.142,0,0,i*.16)
  });
  const distantGown=model(({pole})=>pole('plain',0xffffff,0,.473,0,.279,.199,.658,6));
  const farLeg=model(({b})=>b('plain',0x342e27,0,-.339,0,.139,.671,.157));
  const farFace=[false,true].map(gob=>model(({pole,line,b})=>{
    pole('plain',gob?0x8c9f55:skin,0,1.37,0,.123,.155,.31,6);
    pole('plain',0x543828,0,1.51,0,.174,.121,.133,5);
    b('plain',gob?leather:0xe1ceaa,0,1.187,.084,.307,.099,.218);
    pole('plain',leather,0,.795,0,.243,.243,.081,6);
    if(gob)for(const i of [-1,1])line('plain',0x869b58,[i*.1,1.364,0],[i*.316,1.513,0],.083,0)
  }));
  const neckguard=model(({pole,line,part,s,b})=>{
    // Tapered nape plates and a narrow brass rim follow the helmet.
    for(let i=0;i<3;i++){
      const nape=new T.CylinderGeometry(.164+i*.004,.172+i*.004,.068,17,1,true,1.26,3.762);
      part(nape,'metal',i===0?0x53626b:0x758289,0,1.417-i*.058,-.014);
      const trim=new T.CylinderGeometry(.173+i*.004,.173+i*.004,.011,19,1,true,1.26,3.762);
      part(trim,'metal',i===2?edge:0x373f41,0,1.384-i*.058,-.014)
    }
    for(let i=0;i<16;i++){
      const u=i*pi/8;
      s('metal',edge,sin(u)*.18,1.452,cos(u)*.183,.017,.017,.017)
    }
    for(let i=0;i<6;i++)for(let j=0;j<5;j++){
      const a=i*pi/3;
      const at=k=>[.171*sin(a)*cos(k),1.487+.16*sin(k),.188*cos(a)*cos(k)];
      line('metal',0x716447,at(j*pi/10),at((j+1)*pi/10),.004,.005,4)
    }
    pole('metal',edge,0,1.649,0,.043,.018,.036,10);
    for(let i=0;i<3;i++){
      s('plain',i===0?0x681b16:0xa62e1f,0,1.176+i*.024,-.181,.472-i*.052,.104,.291-i*.033)
    }
    for(const k of [-1,1]){
      s('plain',0x56372b,k*.098,1.306,.129,.054,.096,.029);
      s('plain',0x452a1e,k*.036,1.315,.166,.089,.027,.023,0,0,k*-.17);
      s('metal',edge,k*.215,1.172,-.159,.052,.045,.039);
      line('metal',0xb7c2ce,[k*.027,1.432,.175],[k*.127,1.449,.134],.015,.009)
    }
    s('plain',0x58372a,0,1.267,.124,.194,.099,.098);
    s('plain',0x3c2a22,0,1.249,.14,.123,.052,.054);
    b('plain',0x2d1f1b,0,1.284,.175,.057,.009,.009)
  });
  const townDress=model(({pole,line,s,b})=>{
    pole('plain',0xe8c897,0,.127,0,.254,.252,.035,16);
    pole('plain',0xa9825f,0,.079,0,.259,.257,.027,16);
    for(const i of [-1,1]){
      s('plain',0xd9ae71,i*.071,1.065,.219,.026,.026,.023);
      line('plain',0xedcd92,[i*.16,1.147,.161],[i*.075,1.057,.221],.012);
      line('plain',0xe5cc9d,[i*.075,1.057,.221],[0,1.018,.232],.009);
      s('plain',0x51362c,i*.126,1.354,-.029,.094,.218,.14)
    }
    s('metal',edge,0,1.015,.233,.056,.069,.021);
    b('plain',0xe3c398,0,.995,.229,.01,.093,.012)
  });
  const headScarf=model(({s,pole})=>{
    s('plain',0xf3e9ce,0,1.518,-.019,.348,.179,.357);
    pole('plain',0xb89c73,0,1.495,-.016,.174,.165,.029,15);
    s('plain',0xe3d5ad,0,1.342,-.107,.388,.397,.211)
  });
  const head=model(({s,b,line})=>{
    s('plain',0xffffff,0,1.382,.02,.285,.358,.298);
    s('plain',0xf3ebdf,0,1.302,.067,.228,.196,.181);
    s('plain',0xffe6d1,0,1.352,.166,.043,.074,.051);
    s('plain',0xffffff,0,1.212,0,.172,.181,.178);
    b('plain',0x743c2e,0,1.284,.155,.066,.01,.013);
    for(let i of [-1,1]){
      s('plain',0x291e18,i*.058,1.386,.156,.036,.015,.013);
      b('plain',0x462e1c,i*.058,1.411,.156,.061,.012,.014,0,0,i*.139);
      s('plain',0xf0d4c5,i*.14,1.35,0,.05,.083,.045)
    }
  });
  const hair=model(({s})=>{s('plain',0xffffff,0,1.487,.005,.315,.191,.326);s('plain',0xeeeeee,0,1.377,-.078,.306,.292,.205)});
  const beard=model(({s,pole})=>{s('plain',0xdddddd,0,1.254,.088,.244,.154,.162);pole('plain',0xffffff,0,1.177,.15,.035,.109,.183,8,.13)});
  const ears=model(({pole})=>{for(let k of [-1,1])pole('plain',0xffffff,k*.194,1.394,0,.069,0,.22,6,0,0,-k*.96)});
  // Reuse a single mesh per clothing layer, with all decorative stitches baked in.
  const gem=new T.SphereGeometry(.5,7,4);
  const apron=model(({line,b,pole})=>{
    const linen=0xeed8ac;
    pole('plain',linen,0,1.176,0,.209,.154,.097,12);
    b('plain',linen,0,.466,.219,.236,.57,.031,-.155);
    for(const i of [-1,1]){
      b('plain',0xa82e26,i*.093,.465,.235,.015,.565,.014,-.155);
      for(let j=0;j<3;j++)b('plain',0xb64c2e,i*.05,.268+j*.053,.268,.03,.03,.012,-.155,0,.785);
      line('plain',0xffe6a3,[i*.13,1.357,.004],[i*.168,1.302,.023],.014,.009);
      line('plain',0x56372b,[i*.128,1.326,-.051],[i*.17,1.128,.128],.044,.03);
      line('plain',0xb93727,[i*.17,1.128,.128],[i*.17,1.092,.147],.032,.04)
    }
  });
  const jerkin=model(({line,b,pole})=>{
    pole('plain',0xeee0bf,0,1.172,0,.201,.14,.106,12);
    for(const i of [-1,1]){
      line('plain',0xd7b68a,[i*.138,1.166,.149],[i*.029,1.052,.239],.019,.011);
      line('plain',0x382119,[i*.029,1.052,.239],[i*.032,.83,.207],.013,.018)
    }
    for(let i=0;i<4;i++)b('plain',0xd9a85d,0,.87+i*.049,.224+i*.006,.078,.012,.021,0,0,i%2?.21:-.21);
    line('plain',leather,[-.214,1.14,.127],[-.118,1.054,.211],.038);
    line('plain',leather,[-.118,1.054,.211],[.18,.81,.132],.037);
    b('plain',edge,-.108,1.044,.236,.072,.054,.021,0,0,-.69)
  });
  const caps=[0x963824,0x34615c,0x573f34].map((c,i)=>model(({pole,line,part})=>{
    pole('plain',c,0,1.492,0,.179,.146,.119,11,0,0,.085);
    pole('plain',i===2?0x503225:0x37221c,0,1.453,0,i===2?.254:.182,.18,.039,12);
    pole('plain',0xd3a963,0,1.478,0,.181,.177,.014,12);
    part(gem,'plain',c,-.022,1.568,-.024,.391,.163,.379,.078,0,.26);
    if(i!==1){
      line('plain',0xefd498,[.144,1.466,.091],[.204,1.704,-.012],.012,.003);
      part(gem,'plain',0xf3dbb2,.187,1.624,.038,.057,.207,.04,-.4,0,-.32)
    }
  }));
  const eyes=model(({part,b})=>{
    for(const i of [-1,1]){
      part(gem,'plain',0xf1d6b7,i*.058,1.384,.159,.05,.024,.021);
      part(gem,'plain',0x291e19,i*.057,1.384,.167,.022,.024,.013);
      b('plain',0x4b2b1c,i*.056,1.41,.156,.066,.015,.016,0,0,-.085*i)
    }
  });
  const imp=model(({b,line,part,pole})=>{
    part(gem,'plain',0x869958,0,1.306,.147,.257,.153,.177);
    part(gem,'plain',0x99a75d,0,1.371,.197,.09,.13,.089,-.49);
    b('plain',0x38211e,0,1.294,.232,.157,.018,.018);
    pole('plain',0x5b3928,0,1.201,0,.265,.153,.157,10);
    line('plain',0x472517,[.21,1.15,.151],[-.154,.821,.166],.055);
    line('plain',0x865538,[.145,1.165,.194],[-.098,.849,.22],.041);
    for(const i of [-1,1]){
      line('plain',0x7d924e,[i*.101,1.37,0],[i*.337,1.526,-.059],.085,.003,6);
      line('plain',0x985e43,[i*.141,1.383,.05],[i*.291,1.493,-.027],.037,.001,4);
      part(gem,'plain',0x2d2818,i*.072,1.389,.147,.107,.079,.049,0,0,i*.34);
      part(gem,'plain',0xffcc48,i*.072,1.393,.162,.083,.047,.04,0,0,i*.34);
      b('plain',0x30160e,i*.064,1.391,.182,.014,.038,.009);
      line('plain',0x486136,[i*.02,1.413,.173],[i*.138,1.467,.101],.032,.02);
      line('plain',0xffe7b6,[i*.075,1.27,.2],[i*.091,1.343,.246],.024,.002);
      part(gem,'plain',0x684235,i*.241,1.128,0,.275,.228,.332);
      for(let j=-1;j<2;j++)part(gem,'plain',0xd6ac60,i*(.243+j*.076),1.132,.155-.025*Math.abs(j),.031,.031,.023)
    }
    part(new T.TorusGeometry(.046,.009,4,10),'plain',0xf7ba4f,-.218,1.373,.017)
  });
  const cuffs=model(({pole,part})=>{
    pole('plain',0xe4c89e,0,-.259,0,.086,.093,.069);
    pole('plain',0xa03d2c,0,-.25,0,.094,.094,.013);
    part(gem,'plain',skin,0,-.493,.1,.132,.179,.149)
  });
  const claws=model(({part,pole})=>{
    part(gem,'plain',0x819452,0,-.488,.101,.144,.182,.157);
    pole('plain',0xd7a45d,0,-.27,.021,.083,.079,.031)
  });
  const thigh=model(({pole,s})=>{
    pole('plain',0x332e2b,0,-.165,0,.073,.106,.346);
    s('plain',0x493227,0,-.32,0,.148,.154,.151)
  });
  const boot=model(({pole,s})=>{
    pole('plain',0x452a1e,0,-.476,0,.064,.084,.359);
    pole('plain',0x71442b,0,-.354,0,.086,.093,.068);
    s('plain',0x382119,0,-.642,.044,.155,.139,.264)
  });
  // The calf, knee cup and shoe overlap at the joints. The flat soles can
  // roll off the toes without rotating the entire shin through the ground.
  const calf=model(({pole,s})=>{
    pole('plain',0x452a1e,0,-.153,0,.063,.084,.331);
    pole('plain',0x71442b,0,-.036,0,.086,.093,.068);
    s('plain',0x472d20,0,-.307,0,.135,.137,.142)
  });
  const shoe=model(({pole,s,b})=>{
    s('plain',0x4b2d20,0,-.012,.037,.153,.127,.237);
    s('plain',0x3e261c,0,-.029,.112,.156,.085,.141);
    b('plain',0x271f1a,0,-.065,.047,.131,.026,.222);
    b('plain',0x271f1a,0,-.065,.144,.114,.026,.054);
    pole('plain',0x68422c,0,.018,.002,.071,.068,.025,10)
  });
  const arm=model(({pole,s})=>{pole('plain',0xffffff,0,-.13,0,.071,.104,.281);
    s('plain',0xffffff,0,-.236,.008,.148,.135,.149);
    pole('plain',0x59402e,0,-.346,.051,.057,.075,.233,9,-.35);
    s('plain',skin,0,-.489,.098,.124,.168,.135)});
  // The border travels with the cloth, so it never floats over deep folds.
  const cloakWind={value:new T.Vector4()},stillAir={value:new T.Vector4()};
  function weave(heraldry,playerCloak=heraldry){
    const fabric=K.canvas(1024,1536,c=>{
      c.scale(2,2);
      const dye=c.createLinearGradient(0,0,0,768);
      dye.addColorStop(0,heraldry?'#7f1614':'#aca19a');
      dye.addColorStop(.24,heraldry?'#ce3422':'#ffeadd');
      dye.addColorStop(.71,heraldry?'#9c1918':'#d7c6bb');
      dye.addColorStop(1,heraldry?'#541416':'#867974');
      c.fillStyle=dye;c.fillRect(0,0,512,768);
      function stroke(path,w,col,fill=false){
        c.beginPath();for(const [x,y] of path)c.lineTo(x,y);
        c.strokeStyle=col;c.lineWidth=w;c.stroke();
        if(fill){c.fillStyle=col;c.fill()}
      }
      const silk=heraldry?'#e7ac4c':'#d8ceb9',golden=heraldry?'#fff0ae':'#fffadf';
      for(const x of [10,23,489,502])stroke([[x,0],[x,768]],x%2===0?6:3,silk);
      for(const y of [667,679,729,744])stroke([[0,y],[512,y]],5,silk);
      for(let x=0;x<=512;x+=64){
        stroke([[x-32,704],[x,680],[x+32,704],[x,728],[x-32,704]],6,silk);
        stroke([[x-13,704],[x,693],[x+13,704],[x,715],[x-13,704]],4,golden,true)
      }
      if(heraldry){
        c.save();c.lineWidth=2;c.strokeStyle='#ffcb69';
        for(const x of [36,476])for(let i=0;i<24;i++){
          const y=19+i*27;c.beginPath();c.moveTo(x,y-12);c.bezierCurveTo(x-15,y,x+15,y,x,y+12);c.stroke()
        }
        c.beginPath();c.ellipse(256,351,187,209,0,0,Math.PI*2);c.stroke();
        c.translate(256,351);c.scale(1.09,1.09);c.translate(-256,-351);Dolina.journey.crest(c);c.restore();
        for(const sign of [-1,1])for(let i=0;i<7;i++){
          const x=256+sign*(38+i*22);
          stroke([[x-13,81],[x,97],[x+13,81]],6,silk)
        }
      }
      const r=K.rand(381);
      for(let x=0;x<512;x++){
        const f=x/512-.5;
        const shadow=.135+.135*cos(f*29)+.046*sin(f*51);
        c.fillStyle='rgba(20,0,0,'+max(0,shadow)+')';c.fillRect(x,0,1,768)
      }
      for(let i=0;i<9000;i++){
        c.fillStyle=i%2?'#ffdfb129':'#200d1022';c.fillRect(r()*512,r()*768,1+r()*2,1+r()*6)
      }
    });
    fabric.anisotropy=8;
    const cloth=new T.MeshLambertMaterial({map:fabric,side:T.DoubleSide,vertexColors:true});
    cloth.onBeforeCompile=s=>{
      s.uniforms.clothTime=K.time;s.uniforms.wind=playerCloak?cloakWind:stillAir;
      s.vertexShader='uniform vec4 wind;uniform float clothTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float hem=1.-uv.y,pull=hem*hem;
        float wave=clothTime*4.8-hem*8.+uv.x*2.;
        float ripple=sin(wave)+.42*sin(wave*2.35+uv.x*5.);
        float gust=wind.x+.65*wind.w;
        transformed.z+=pull*((.046+.079*gust)*ripple-.069-.12*wind.x);
        transformed.x+=pull*((.065+.072*gust)*sin(clothTime*3.1-hem*6.)+wind.y*.35);
        transformed.y+=pull*(.036*sin(wave+uv.x*5.)+.104*wind.z-.13*wind.w);
        transformed.x*=1.+hem*gust*.067;
      `);
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
        float velvet=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),2.);
        outgoingLight+=diffuseColor.rgb*(velvet*.74+.087);
        #include <opaque_fragment>`)
    };
    return cloth
  }
  K.materials.solar=weave(true);K.materials.wool=weave(false);K.materials.travelWool=weave(false,true);
  function capeShape(m){
    return model(o=>{
      const g=new T.PlaneGeometry(1,1,48,28),p=g.attributes.position;
      for(let i=0;i<p.count;i++){
        const u=p.getX(i),v=.5-p.getY(i),hem=abs(u)*2;
        const pleat=cos(u*29+v*.49)*(.033+.032*v)+sin(43*u+v*1.6)*.012;
        p.setXYZ(i,u*(.603+.476*v)+.02*sin(6*v)*v,-1.128*v+.143*v*hem*hem-.037*v*sin(18*u),
          -.164-.185*K.ease(0,.27,v)-v*.108+pleat*(.24+.76*K.ease(0,.3,v))+hem*hem*(.091+.136*v)-.013*sin(9*v))
      }
      g.computeVertexNormals();o.part(g,m,0xffffff,0,0,0)
    })
  }
  const mantle=capeShape('wool'),regalia=capeShape('solar'),travelMantle=capeShape('travelWool');
  const clasps=model(o=>{
    for(const i of [-1,1]){
      o.line('plain',0x633333,[i*.225,1.209,-.104],[i*.168,1.198,.161],.062,.043,9);
      o.s('metal',0xefbc56,i*.197,1.206,-.153,.093,.092,.047);
      o.s('metal',0xfed987,i*.168,1.193,.183,.091,.089,.055)
    }
  });
  const shield=model(o=>{
    o.pole('metal',metal,0,-.412,.138,.302,.303,.065,16,0,0,pi/2);
    o.pole('plain',0x683328,-.041,-.412,.138,.267,.267,.037,16,0,0,pi/2);
    o.s('metal',edge,-.067,-.412,.138,.13,.174,.174);
    for(let j=0;j<8;j++)o.b('metal',edge,-.066,-.412+.168*cos(j*pi/4),.138+.168*sin(j*pi/4),.019,.15,.028,j*pi/4)
  });
  const forester=model(({pole,line,rock})=>{
    pole('plain',0x2d5239,0,1.501,0,.259,.26,.048,13,-.1,0,.15);
    line('plain',0x46714a,[0,1.5,0],[.025,1.69,-.26],.197,.02,10);
    line('plain',0xf3b754,[.152,1.525,0],[.258,1.83,-.18],.018,.006);
    rock('plain',0xc54226,.213,1.719,-.11,.079,.261,.075,-.54,0,-.35);
    line('plain',leather,[-.17,.69,-.29],[.21,1.26,-.33],.09,.124,9);
    for(let i=0;i<4;i++){
      const x=.146+i*.047;
      line('plain',edge,[x,1.205,-.33],[x+.136,1.48,-.357],.011);
      line('plain',i%2?edge:0xe26230,[x+.11,1.41,-.35],[x+.163,1.51,-.36],.024,.012)
    }
  });
  const sageHat=model(({pole,line,rock})=>{
    pole('plain',0x263552,0,1.53,0,.34,.355,.053,16,-.065);
    pole('plain',0x50659c,0,1.69,-.022,.236,.127,.342,13,-.16);
    line('plain',0x42527f,[0,1.82,-.05],[-.07,2.067,-.152],.145,.052,11);
    line('plain',0x405681,[-.07,2.043,-.139],[-.22,2.094,-.189],.061,.004);
    pole('metal',metal,0,1.59,0,.224,.22,.034,14);
    rock('lit',0x9addee,0,1.621,.221,.1,.132,.038);
    for(const i of [-1,1])line('plain',0xd1d2c3,[i*.14,1.475,-.052],[i*.168,1.131,-.127],.06,.075)
  });
  // Two vents let the long coat open between the legs. The belt stays
  // attached to the torso while the hem follows each thigh independently.
  const robe=model(({part})=>{
    for(const side of [-1,1]){
      const panel=(r1,r2,h,y,m,c,rings)=>{
        const g=new T.CylinderGeometry(r1,r2,h,10,rings,true,side<0?pi:0,pi);
        const p=g.attributes.position;
        for(let i=0;i<p.count;i++){
          const drop=K.ease(.68,.24,y+p.getY(i)),edge=1-abs(p.getX(i))/r2;
          p.setX(i,p.getX(i)+side*(.003+.042*drop*edge**3));
          p.setY(i,p.getY(i)+.074*drop*edge**4)
        }
        part(g,m,c,0,y,0)
      };
      panel(.19,.317,.549,.539,'plain',0x31486f,6);
      panel(.316,.321,.021,.275,'metal',0xc3cae0,1);
      panel(.307,.311,.012,.311,'metal',0xc3cae0,1)
    }
  });
  for(const {g} of robe){
    g.userData.rest=g.attributes.position.array.slice();
    g.attributes.position.setUsage(T.DynamicDrawUsage);
    g.attributes.normal.setUsage(T.DynamicDrawUsage)
  }
  const bows=Array.from({length:6},(_,frame)=>model(({line})=>{
    const draw=frame/5;
    if(draw>.06){
      line('wood',0x94633b,[0,-.49,-.164-draw*.4],[0,-.49,.53-draw*.4],.014);
      line('metal',edge,[0,-.49,.53-draw*.4],[0,-.49,.649-draw*.4],.039,.002)
    }
    for(const i of [-1,1]){
      const elbow=[0,-.49+i*.369,.053],tip=[0,-.49+i*.645,-.132];
      line('wood',0xb78445,[0,-.49,.112],elbow,.035,.025);
      line('wood',0xc09158,elbow,tip,.025,.013);
      line('metal',edge,tip,[0,-.49+i*.68,-.08],.016,.005);
      line('plain',0xffe6bb,tip,[0,-.49,-.164-draw*.4],.006)
    }
  }));
  const wand=model(({line,rock})=>{
    line('wood',0x865337,[0,-.49,-.087],[0,-.49,.75],.03,.017);
    for(const i of [-1,1])line('metal',edge,[0,-.49,.695],[i*.078,-.49,.836],.022,.008);
    rock('lit',0x84f5fe,0,-.49,.826,.115,.122,.179)
  });
  const shawl=model(({pole,b})=>{
    pole('plain',0xffffff,0,1.18,0,.265,.182,.128,9);
    b('plain',0xffffff,-.105,1.025,.199,.114,.31,.033,0,0,-.11)
  });
  const farCap=model(({pole})=>pole('plain',0xffffff,0,1.58,0,.209,.118,.123,7,0,0,.12));
  const dyes=[0xa94532,0xc17b35,0x345f69,0x579367,0x633f5f,0x4764a3,0x80502c];
  const sword=model(o=>{
    o.pole('plain',leather,0,-.495,.108,.027,.027,.283,7,pi/2);
    o.b('metal',edge,0,-.495,.255,.231,.034,.045);
    o.b('metal',0xffffff,0,-.495,.623,.067,.028,.74);
    o.pole('metal',0xffffff,0,-.495,1.058,.039,0,.165,4,pi/2)
  });
  const tools=['chop','mine'].map((type,i)=>model(o=>{
    o.pole('wood',0xe0c598,0,-.489,.445,.033,.027,.88,7,pi/2);
    o.pole('plain',leather,0,-.489,.091,.039,.037,.254,8,pi/2);
    o.b('metal',metal,0,-.489,.822,.119,.162,.135);
    if(i){
      for(const j of [-1,1]){
        o.line('metal',metal,[0,-.49,.829],[0,-.49+j*.21,.773],.065,.044);
        o.line('metal',edge,[0,-.49+j*.21,.773],[0,-.49+j*.359,.67],.044,.006)
      }
    }else{
      o.b('metal',metal,0,-.601,.82,.078,.19,.207,.19);
      o.b('metal',edge,0,-.717,.794,.038,.071,.296,.238)
    }
  }));
  const horns=model(o=>{for(let i of [-1,1]){
    o.line('plain',edge,[i*.1,1.47,0],[i*.305,1.678,.03],.065,.044);
    o.line('plain',edge,[i*.305,1.678,.03],[i*.372,1.883,.108],.044,.004);
    o.line('plain',edge,[i*.305,1.678,.03],[i*.23,1.804,-.03],.035,.004)
  }});
  const bodies={
    deer:model(o=>{o.s('plain',0x96542d,0,.7,0,.336,.457,1.01);o.line('plain',0xa46431,[0,.6,.28],[0,1.17,.54],.181,.083);o.s('plain',0xb97544,0,1.15,.62,.214,.24,.425);o.s('plain',0x251a10,0,1.134,.826,.09,.075,.062);
      for(let i of [-1,1]){o.line('plain',edge,[.051*i,1.18,.531],[.244*i,1.57,.32],.028,.01);o.line('plain',edge,[.178*i,1.41,.4],[.245*i,1.538,.55],.024,.003)}}),
    wolf:model(o=>{o.s('plain',0x62584d,0,.55,0,.437,.542,1.071);o.s('plain',0x83786c,0,.717,.413,.419,.474,.445);o.s('plain',0xb7aa92,0,.615,.638,.223,.181,.341);o.s('plain',0x191510,0,.652,.79,.095,.096,.073);
      o.line('plain',0x675e55,[0,.643,-.444],[.05,.347,-.887],.124,.043);
      for(let i of [-1,1]){o.pole('plain',0x60594f,.131*i,.956,.385,.079,0,.238,5);o.s('lit',0xffb351,.117*i,.76,.586,.051,.029,.026)}}),
    chicken:model(o=>{o.s('plain',cream(),0,.327,0,.34,.407,.531);o.s('plain',cream(),0,.54,.183,.21,.23,.253);o.s('plain',red,0,.678,.186,.075,.108,.168);o.pole('plain',edge,0,.542,.328,.04,0,.117,6,pi/2)}),
    slime:model(o=>{o.s('plain',0x7eaa59,0,.248,0,.94,.624,.942);for(let i of [-1,1])o.s('lit',0xeaff9b,i*.137,.377,.383,.098,.067,.054)})
  };
  function cream(){return 0xf3e7d4}
  const paw=model(o=>o.pole('plain',0x493729,0,-.25,0,.037,.075,.55,6));
  const moving=new WeakMap(),base=new T.Object3D(),joint=new T.Object3D(),jointWorld=new T.Matrix4();
  function part(shape,x,y,z,rx=0,ry=0,rz=0,tint=0xffffff){
    joint.position.set(x,y,z);joint.rotation.set(rx,ry,rz,'YXZ');joint.updateMatrix();
    put(shape,jointWorld.multiplyMatrices(base.matrix,joint.matrix),tint)
  }
  const bolts={fenSword:0x50f5df,ironSword:0x9aa9ad,steelSword:0xe9f5ff,blackSword:0x594650,mithrilSword:0x7fbac8,adamantSword:0x709a76,runeSword:0x77dcff,dragonSword:0xe96246,sword:0xe3b676};
  // The trace follows the same shoulder and wrist transforms as the visible swing.
  // Reuse a single short ribbon and its position buffer for the whole session.
  const gleam=K.canvas(128,64,c=>{
    const tint=c.createLinearGradient(0,0,0,64);
    tint.addColorStop(0,'#fff6b100');tint.addColorStop(.045,'#fffae9');
    tint.addColorStop(.12,'#ffc177ad');tint.addColorStop(.47,'#ffa34d3a');
    tint.addColorStop(1,'#ff964600');c.fillStyle=tint;c.fillRect(0,0,128,64);
    const fade=c.createLinearGradient(0,0,128,0);
    fade.addColorStop(0,'#ffffff00');fade.addColorStop(1,'#fff');
    c.globalCompositeOperation='destination-in';c.fillStyle=fade;c.fillRect(0,0,128,64)
  });
  const traceMat=K.materials.trace=new T.MeshBasicMaterial({map:gleam,transparent:true,
    depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending});
  const ribbon=model(({part})=>part(new T.PlaneGeometry(1,1,14,1),'trace',0xffffff,0,0,0));
  const coords=ribbon[0].g.attributes.position,uv=ribbon[0].g.attributes.uv;
  coords.setUsage(T.DynamicDrawUsage);
  const bladePoint=new T.Vector3(),pose=new T.Object3D();
  const simple=matchMedia('(prefers-reduced-motion: reduce)').matches;
  function slash(u,side){
    // The return stroke travels uphill. Both blades cross the aim line at impact.
    const sweep=K.ease(.235,.73,u),rise=K.ease(0,.235,u);
    pose.rotation.set(.26-(.98-.61*sweep)*rise+.19*sweep+(side<0?.46*rise*(1-2*sweep):0),
      side*(1.17*rise-2.37*sweep),.152+.33*rise-.18*sweep,'YXZ');
    return pose.rotation
  }
  function trail(u,side){
    if(simple||u<=.29||u>=1)return;
    for(let i=0;i<coords.count;i++){
      const along=uv.getX(i),r=.56+uv.getY(i)*.56;
      const rot=slash(max(.22,u-(1-along)*.32),side);
      bladePoint.set(0,-.495,r).applyEuler(rot);
      coords.setXYZ(i,bladePoint.x+.246,bladePoint.y+1.12,bladePoint.z)
    }
    coords.needsUpdate=true;
    traceMat.opacity=.82*K.ease(.29,.45,u)*(1-K.ease(.68,.95,u));
    part(ribbon,0,0,0)
  }
  // A leg has two 32 cm links and a hinged ankle. Work in a level frame
  // facing the character's heading so a sword swing or a forward lean can't
  // lift a planted boot. The two hips come from the actual torso transform.
  const legs=new T.Object3D(),hipFrame=new T.Matrix4(),hip=new T.Vector3();
  const panelFrames=[new T.Matrix4(),new T.Matrix4()],panelPoint=new T.Vector3();
  function drape(){
    for(const {g} of robe){
      const p=g.attributes.position,r=g.userData.rest;
      for(let j=0;j<p.count;j++){
        const x=r[j*3],y=r[j*3+1],z=r[j*3+2],i=x<0?-1:1;
        const bend=K.ease(.736,.367,y);
        panelPoint.set(x-i*.101,y-.707,z).applyMatrix4(panelFrames[x<0?0:1]);
        p.setXYZ(j,x+(panelPoint.x-x)*bend,y+(panelPoint.y-y)*bend,z+(panelPoint.z-z)*bend)
      }
      p.needsUpdate=true;g.computeVertexNormals()
    }
    put(robe,base.matrix)
  }
  // The calf always starts at the end of the thigh. This same chain
  // works on foot, on a bench, on the boat and in the saddle.
  function lowerLeg(frame,i,lower,tilt,roll){
    put(thigh,jointWorld.multiplyMatrices(frame,joint.matrix));
    joint.position.set(0,-.32,0).applyMatrix4(joint.matrix);
    joint.rotation.set(lower,0,tilt,'ZXY');joint.updateMatrix();
    put(calf,jointWorld.multiplyMatrices(frame,joint.matrix));
    // The existing greave was authored relative to the hip.
    joint.position.set(0,.32,0).applyMatrix4(joint.matrix);joint.updateMatrix();
    put(greave,jointWorld.multiplyMatrices(frame,joint.matrix));
    joint.position.set(0,-.64,0).applyMatrix4(joint.matrix);
    joint.rotation.set(roll,.061*i,0,'YXZ');joint.updateMatrix();
    put(shoe,jointWorld.multiplyMatrices(frame,joint.matrix))
  }
  function seatedLegs(sitting,robeOn){
    for(const i of [-1,1]){
      joint.position.set(i*(sitting?.117:.217),.707,0);
      if(robeOn){
        joint.rotation.set(sitting?-.91:-.57,0,sitting?0:i*.47,'YXZ');
        joint.scale.y=.74;joint.updateMatrix();joint.scale.y=1;
        panelFrames[i<0?0:1].copy(joint.matrix)
      }
      joint.rotation.set(sitting?-1.55:-.91,0,sitting?0:i*.68,'YXZ');joint.updateMatrix();
      lowerLeg(base.matrix,i,sitting?.019:.08,sitting?0:i*.314,sitting?0:.26)
    }
    if(robeOn)drape()
  }
  function stride(a,x,y,z,f,p,stance,lunge,air,indoor,robeOn){
    const c=cos(a.rot),s=sin(a.rot),dismount=p.dismount||0;
    legs.position.set(x+c*dismount,y+(p.ascent||0)+air,z-s*dismount);
    legs.rotation.y=a.rot;legs.scale.setScalar(f);legs.updateMatrix();
    hipFrame.copy(legs.matrix).invert().multiply(base.matrix);
    const jump=K.ease(0,.84,air),move=a.v*(1-jump)*(1-.32*stance);
    const side=move*a.side,forward=move*a.fore;
    // Slower steps retain double support. At speed the two shoes can
    // briefly clear the ground together between heel strikes.
    const running=K.ease(.66,.97,a.v)*(1-stance)*abs(a.fore);
    for(const i of [-1,1]){
      hip.set(i*.101,.707,0).applyMatrix4(hipFrame);
      // One support interval per side, half a stride apart. The toe stays
      // down through push-off and the heel leads into the next footfall.
      const phase=i*sin(a.walk),support=i*cos(a.walk);
      const swing=1-K.ease(-.76+.34*running,.085+.67*running,support),behind=max(0,phase*a.fore);
      const roll=move*(behind*.39*K.ease(.23,.86,behind)-.11*max(0,-phase*a.fore))+.21*jump;
      const toe=.171*max(0,sin(roll))+.064*max(0,-sin(roll));
      const across=i*(.108+.12*abs(side)+.025*stance)-.156*phase*side;
      const along=-.359*phase*forward+i*(lunge*.135+jump*.158);
      const wx=legs.position.x+f*(c*across+s*along),wz=legs.position.z+f*(c*along-s*across);
      const relief=indoor||air||p.ascent?0:max(-.065,min(.128,(L.ground(wx,wz)-y)/f));
      const lift=.078*cos(roll)+toe+relief+(.063+.022*max(0,-support))*move*swing+jump*(i===1?.157:.085);
      const dx=across-hip.x,down=max(.085,hip.y-lift),dz=along-hip.z;
      const tilt=atan2(dx,down),reach=hypot(dx,down);
      const axis=-atan2(dz,reach),bend=Math.acos(min(.996,hypot(reach,dz)/.64));
      const upper=axis-bend,lower=axis+bend;
      joint.position.copy(hip);
      if(robeOn){
        // Cloth rides over the raised thigh and falls back under gravity.
        joint.rotation.set(upper*.46,0,tilt*.61,'ZXY');
        joint.scale.y=1-.21*stance;joint.updateMatrix();
        panelFrames[i<0?0:1].copy(hipFrame).invert().multiply(joint.matrix);
        joint.scale.y=1
      }
      joint.rotation.set(upper,0,tilt,'ZXY');joint.updateMatrix();
      lowerLeg(legs.matrix,i,lower,tilt,roll)
    }
    if(robeOn)drape()
  }
  function draw(o,hero,enemy,t,dt,indoor,seat){
    const x=o.x/32,z=o.y/32,y=indoor?0:L.ground(x,z),g=G.state,type=o.type;
    const d=hypot(g.x/32-x,g.y/32-z),p=G.player;
    let a=moving.get(o);
    if(!a){a={x,z,rot:hero&&G.menu?pi-.21:o.facing??(o.homeX?sin(x*2+z)*1.95:0),walk:0,v:0};moving.set(o,a)}
    const dx=x-a.x,dz=z-a.z,v=hypot(dx,dz);
    const partner=G.dialogue?.partner;
    const committed=enemy&&(o.wind>0||o.opening>0||o.prepare&&o.attack>(o.prepare===.64?.88:.62));
    const dir=committed?pi/2-o.aim:hero&&partner?atan2(partner.x-g.x,partner.y-g.y):o===partner?atan2(g.x-o.x,g.y-o.y):hero?(G.menu?pi-.21:pi/2-(p.action?.dir??g.dir)):o.facing??(v>.001?atan2(dx,dz):(enemy&&d<3||!enemy&&d<2.3)?atan2(g.x-o.x,g.y-o.y):a.rot);
    const delta=atan2(sin(dir-a.rot),cos(dir-a.rot));
    // Only the rendered body eases into a turn. Collision never waits on the animation.
    const smooth=hero&&!seat&&!partner&&!G.menu&&!p.lock&&!p.attack&&!p.action&&v<2;
    a.rot=smooth?a.rot+delta*(1-Math.exp(-dt*24)):hero||o===partner||o.id==='jurij'?dir:a.rot+delta*min(1,dt*16);
    a.x=x;a.z=z;
    const sitting=hero&&(p.sitting||seat?.boat),stance=hero&&!G.menu?p.stance:0;
    // Distance advances the cycle even when strafing or backing out of
    // combat. Smooth the direction separately to keep the knee on its side.
    if(hero){
      if(a.fore==null){a.fore=1;a.side=0}
      if(v>.0001&&v<1&&!seat){
        const c=cos(a.rot),s=sin(a.rot),k=1-Math.exp(-dt*17);
        a.fore+=((dx*s+dz*c)/v-a.fore)*k;
        a.side+=((dx*c-dz*s)/v-a.side)*k
      }
    }
    // Match the footstep intervals in the movement loop (39 px / 30 px).
    const stepping=hero&&!sitting&&!seat;
    if(!hero)a.walk+=min(.44,v)*3.34;
    else if(stepping&&v<1)a.walk+=min(.44,v)*pi*32/(39-9*stance);
    const pace=hero&&(!stepping||v>=1)?0:min(1,v/max(.001,dt*(hero?3.3:1.02)));
    a.v+=(pace-a.v)*(1-Math.exp(-dt*12));
    const swing=sin(a.walk)*a.v,hit=enemy&&o.hit>.01;
    const troll=o.troll||type?.endsWith('Troll'),gob=o.goblin||type==='goblin',boss=type==='boss';
    const seed=o.styleSeed??0,shadeColor=dyes[seed%dyes.length];
    const f=troll?1.115:boss?1.19:o.dwarf?.78:gob?.697:hero?1.056:o.id==='krpanVrh'?1.235:enemy?(o.passive?.89:.78):o.id==='jurij'?.98:.851+(seed%7)*.026;
    const ranged=hero&&G.items[g.weapon]?.ranged,robeOn=hero&&G.items[g.armor]?.role==='mage',hood=hero&&G.items[g.armor]?.role==='bow';
    const calling=hero&&g.ride?.phase==='mount'&&!seat;
    const guarding=hero&&p.parry>0?K.ease(0,.055,p.guardTime-p.parry)*K.ease(0,.064,p.parry):0;
    const casting=hero&&(calling||p.cast>0);
    const age=casting&&!calling?p.castLength-p.cast:0;
    const castLift=casting&&!calling?K.ease(0,p.charge,age)*K.ease(0,.18,p.cast):0;
    const snapCast=castLift?castLift*sin(pi*K.ease(p.charge*.6,p.charge+.14,age)):0;
    const phase=hero&&p.attack?1-p.attack/(p.windup||.23):hero&&p.follow?1:0;
    const recovery=hero&&!p.attack?K.ease(0,.14,p.follow):1;
    const archer=ranged==='arrow'&&!seat&&!casting&&!guarding&&phase>0;
    const drawn=archer?K.ease(.035,.55,phase)*(1-K.ease(.6,.68,phase)):0;
    const raise=archer?K.ease(0,.28,phase)*recovery:0;
    const action=hero&&!G.menu&&!p.action&&phase>0&&!ranged&&!casting;
    const carry=action?p.combo*(1-K.ease(0,.22,phase)):0;
    const wind=action?(carry+(1-carry)*K.ease(0,.25,phase))*recovery:0;
    const twist=action?wind*p.swingSide*(.42-.9*K.ease(.18,.78,phase)):guarding*.16+castLift*.24-.42*snapCast;
    const lunge=action?sin(K.ease(.105,.86,phase)*pi):0;
    const brace=action?sin(pi*K.ease(0,.45,phase))*.048:0;
    const kick=hit?sin(pi*Math.sqrt(max(0,1-o.hit/.2))):0;
    const liftOff=hero?p.jumpHeight||0:0;
    const sway=sin(a.walk-.37)*a.v;
    const jump=stepping?liftOff-.003+.003*sin(2.9*t+x)
      -(.002+(.017+.041*abs(a.fore))*sin(a.walk)**2)*a.v-.027*lunge:
      liftOff+.024*(1-cos(a.walk*2-.25))*a.v+.009*sin(2.9*t+x)+kick*.045;
    const w=f*(troll||o.dwarf?1.4:gob?1.17:hero?.884:enemy?.91:.82+.051*(seed%5));
    if(!seat&&(!hero||!p.ascent))add(shade,x,y+.015,z,0,1.09*w,.84*w,1);
    const windBack=enemy&&o.wind>0?K.ease(0,.82,1-o.wind/o.prepare):0;
    const snap=enemy&&o.prepare&&o.attack>0?K.ease(0,.17,o.attack-(o.prepare===.64?.88:.62)):0;
    const lean=-.22*windBack+.29*snap+(hero?.085:.045)*a.v+min(1.275,liftOff)*.14+stance*.34+lunge*.19-.24*kick-brace-.106*guarding-.12*castLift+.2*snapCast;
    // Rotate around the pelvis and shorten the leg projection as the knees bend.
    const drop=sitting?.305:.707*(1-cos(.87*stance));
    const offset=-.707*sin(lean)*w+lunge*(simple?.055:.15)+snap*.12;
    const recoil=kick*(simple?.035:.14)/max(.001,d);
    base.position.set(x+sin(a.rot)*offset+(x-g.x/32)*recoil,
      y+(hero?p.ascent||0:0)+jump+(.707*(1-cos(lean))-drop)*f,z+cos(a.rot)*offset+(z-g.y/32)*recoil);
    if(hero&&p.dismount){base.position.x+=cos(a.rot)*p.dismount;base.position.z-=sin(a.rot)*p.dismount}
    base.scale.set(w,f,w);base.rotation.set(lean,a.rot+twist,kick*.073+lunge*p.swingSide*.063,'YXZ');base.updateMatrix();
    const cutoff=g.ride||G.lore.look?0:(enemy?[3,5.8,7.7]:[4.2,8.6,11.4])[G.detail]+(a.full?.93:0);
    a.full=hero||d<cutoff||o===partner||troll||boss||o.elite||bodies[type];
    if(!a.full){
      part(distant,0,0,0,0,0,0,o.body||(gob?0x983925:0xa77154));
      part(farFace[gob?1:0],0,0,0);
      if(!enemy&&!gob){
        if(seed%6<3)part(farCap,0,0,0,0,0,0,shadeColor);
        if(seed%3===1)part(distantGown,0,0,0,0,0,0,o.body||shadeColor)
      }
      for(const i of [-1,1])part(farLeg,i*.107,.667,0,i*swing*.48);
      return 1.66*f
    }
    if(type==='chicken'&&d>5){
      base.scale.setScalar(.66);base.updateMatrix();part(littleHen,0,0,0);return .77
    }
    if(bodies[type]){
      if(type==='slime')base.scale.y=f*(1+.13*sin(t*4)-.33*windBack+.36*snap);
      if(type==='chicken')base.scale.setScalar(.66);base.updateMatrix();
      part(bodies[type],0,0,0,0,0,0,hit?0xff7357:windBack>.5?0xffb36b:o.variant==='pack'?0xbbccee:0xffffff);
      if(type!=='slime')for(const i of [-1,1])for(const j of (type==='chicken'?[0]:[-1,1])){
        part(paw,i*.12,type==='chicken'?.51:.534,j*.287,i*(j||1)*swing*.52)
      }
      return type==='chicken'?.77:type==='slime'?.66:type==='deer'?1.56:1.04
    }
    const lady=['minaHome','mira','iva','lada','ajda','neza','zala','brina','meta','vesna','tisa','jelka','pehta','redovnica','pevka','ucenjak','perica','tkalka','kuharica','milka','ana','straza2','morana'].includes(o.id);
    const body=hit?0xff7353:windBack>.48?0xd17846:hero?G.items[g.armor]?.tint||(robeOn?0x364978:hood?0x295a36:g.armor?0x816146:0x829199):o.body||({frost:0x9bbace,stone:0x827164,sentry:0x60456d})[o.variant]||(troll?0x535f49:gob?(x<110?0xa3301f:0x374b7a):o.id==='morana'?0xdbe9ed:o.id==='lesnik'?0x365335:0x4d3936);
    const flesh=troll?0x7a805f:gob?0x7e8f4b:hero?skin:[0xbe835e,0xd39872,0xd5a17e,0xb87c55,0xd2a07c][seed%5];
    const act=hero&&p.action;
    const strike=act?sin(act.t/act.total*pi):o.attack>.76?sin((1.15-o.attack)/.39*pi):0;
    const work=act&&act.type!=='pick',u=work?act.t/act.total:0;
    const prep=K.ease(0,.31,u),contact=K.ease(.31,.53,u),settle=1-K.ease(.58,1,u);
    const chop=work&&act.type==='chop';
    if(work){
      base.rotation.y+=((chop?.69:.29)*prep-(chop?1.01:.38)*contact)*settle;
      base.rotation.x+=(contact*(chop?.234:.435)-prep*.1)*settle
    }else if(act)base.rotation.x+=strike*.29;
    if(seat){
      base.position.set(0,seat.boat?0:.028,seat.boat?0:-.19);base.rotation.set(seat.boat?.045:.224,0,0,'YXZ')
    }else{
      base.rotation.y+=sway*(hero?.119:.087);base.rotation.z+=.042*sway;
      base.position.x+=cos(a.rot)*sway*.051;base.position.z-=sin(a.rot)*sway*.051
    }
    base.updateMatrix();if(seat)base.matrix.premultiply(seat.matrix);
    part(coat,0,0,0,0,0,0,body);part(belt,0,0,0);
    if(lady){
      part(dress,0,0,0,swing*.06,0,0,body);part(townDress,0,0,0,swing*.06);
      if(!o.elf&&o.id!=='morana'&&seed%3===0)part(headScarf,0,0,0)
    }
    part(head,0,0,0,o===partner?.052*sin(t*6.4):0,hero?-sway*.064:0,hero?-.018*sway:0,flesh);
    if(robeOn||hood){part(hair,0,0,0,0,0,0,hood?0x643a28:0xcdccc6);part(robeOn?sageHat:forester,0,0,0);part(eyes,0,0,0)}
    else if(hero){part(helm,0,0,0);part(neckguard,0,0,0);part(armour,0,0,0,0,0,0,G.items[g.armor]?.tint||(g.armor?0xc99978:0xffffff))}
    else{
      part(hair,0,0,0,0,0,0,o.hair||0x382925);
      if(o.elf)part(ears,0,0,0,0,0,0,flesh);
      if(gob)part(imp,0,0,0);
      else{
        const style=o.id==='krpanVrh'?4:seed%6;
        if(!lady&&o.id!=='jurij'&&(style>2||o.dwarf||boss||troll))part(beard,0,0,0,0,0,0,o.hair||0x56493a);
        if(!boss&&!troll){
          part(eyes,0,0,0);
          if(style%3!==2)part(lady?apron:jerkin,0,0,0);
          if(o.styleSeed!=null&&style!==1)part(shawl,0,0,0,0,0,0,shadeColor);
          if(lady&&style%3!==0)part(caps[style%3],0,0,0);
          if(!lady&&!o.elf&&style<3&&o.id!=='jurij')part(caps[style],0,0,0)
        }
      }
    }
    if(boss||troll)part(horns,0,0,0);
    if(hero||boss||o.elf||o.id==='mira'){
      let ripple=.024*sin(K.time.value*3.6)+a.v*.29+stance*.44+lunge*.16;
      if(hero){
        const air=g.ride&&seat?K.sat((g.ride.speed||0)/14.4):0;
        const jumpRate=max(-1,min(1,((a.lift??liftOff)-liftOff)/max(.001,dt*5)));
        a.lift=liftOff;
        const motion=cloakWind.value,relax=1-Math.exp(-dt*8);
        const turn=seat?-(g.ride?.turn||0):max(-1,min(1,delta*1.9+(dx*cos(a.rot)-dz*sin(a.rot))/max(.001,dt*4)));
        motion.x+=((seat?.4+air*.6:a.v)-motion.x)*relax;
        motion.y+=(turn-motion.y)*relax;
        motion.z+=((seat?(g.ride?.climb||0):jumpRate)-motion.z)*relax;
        motion.w+=((seat?1:0)-motion.w)*relax;
        const trail=seat?.boat?.47:seat?.88+.29*air+.082*sin(K.time.value*4.49-1.6)+.13*motion.z:
          .04+(.56-.24*stance)*motion.x+.45*stance+.18*min(1,liftOff)+.37*max(0,motion.z)+.18*lunge+(sitting?.57:0);
        a.trail=(a.trail??trail)+(trail-(a.trail??trail))*(1-Math.exp(-dt*12));
        ripple=a.trail+.035*sin(K.time.value*3.6)+.043*sway
      }
      part(hero?(robeOn||hood?travelMantle:regalia):mantle,0,1.208-.158*sin(ripple),-.158*(1-cos(ripple)),ripple,-twist*.11,-twist*.07,hero&&!hood&&!robeOn?0xffffff:body);
      if(hero)part(clasps,0,0,0)
    }
    if(stepping)stride(a,x,y,z,f,p,stance,lunge,liftOff,indoor,robeOn);
    else if(hero)seatedLegs(sitting,robeOn);
    for(const i of [-1,1]){
      if(lady){
        part(boot,i*.091,.699,.135*i*swing,.165*i*swing)
      }else if(!hero){
        const lift=max(0,i*cos(a.walk))*a.v;
        const hip=i*swing*.65-lift*.49-.051-lean,shin=hip+.1+lift*.98;
        const u=.707-.32*cos(hip)+.32*cos(shin),v=-.32*sin(hip)+.32*sin(shin);
        part(thigh,i*.101,.707,0,hip);
        part(boot,i*.101,u,v,shin);
      }
      const rest=-i*.57*sin(a.walk-.32)*a.v*(hero?a.fore:1)-(i===1?strike*1.27:0)+(hero&&i===1?.26-.145*a.v:0)-stance*.42;
      const armArgs=[i*.246,1.12,0,rest,hero&&i===-1?.34:0,i*(hero?.152:.108)];
      // Keep the carried blade clear of the ground on the backswing.
      if(stepping&&i===1&&!work&&!guarding&&!ranged&&!action&&!p.tool)
        armArgs[3]-=(.318*a.v+.255*stance)*K.ease(.07-.42*stance,.61-.42*stance,rest);
      if(sitting){armArgs[3]=-.61;armArgs[4]=-.08*i}
      else if(seat){armArgs[3]=-1.04;armArgs[4]=-.12*i;armArgs[5]=.084*i}
      else if(work){
        const lift=prep*(chop?1.24:1.98),arc=lift-contact*(chop?1.36:2.08);
        armArgs[3]=rest*(1-settle)+settle*(-arc-(i===1?.23:.43));
        armArgs[4]=settle*(i===1?-.1:(chop?.53:.21));
        armArgs[5]=settle*(i===1?.06:-.14)+(chop?.4:.165)*(prep-contact)*settle;
      }else if(guarding){
        armArgs[3]+=(i===-1?-1.38-rest:-.58-rest)*guarding;
        armArgs[4]+=(i===-1?.93:-.66)*guarding;
        armArgs[5]+=i*.13*guarding
      }else if(calling&&i===1){
        armArgs[3]=-2.54*K.ease(0,.35,g.ride.t);armArgs[4]=.08;armArgs[5]=.26
      }else if(casting&&!calling){
        if(i===1){
          armArgs[3]+=(-2.01-rest)*castLift+.56*snapCast;
          armArgs[4]=-.33*castLift+.38*snapCast;
          armArgs[5]=.21+.28*castLift-.26*snapCast
        }else{
          armArgs[3]-=.64*castLift;armArgs[4]+=.38*castLift;armArgs[5]-=.32*snapCast
        }
      }else if(ranged&&!act&&!seat){
        armArgs[3]=i===1?-.38-(phase>0?1.16:.02):rest;
        if(archer){
          armArgs[3]=rest+(-1.59-rest)*raise;armArgs[4]=-.39*i*raise;armArgs[5]=.02*i;
          if(i===-1){armArgs[2]-=.31*drawn;armArgs[1]+=.14*drawn;armArgs[4]+=.32*drawn}
        }
      }else if(enemy&&i===1&&(windBack||snap)){
        armArgs[3]-=2.15*windBack+.86*snap;armArgs[5]-=.61*windBack
      }else if(o===partner&&i===1){
        armArgs[3]=-.67-.3*sin(t*3.1)
      }else if(action&&i===1){
        const rot=slash(phase,p.swingSide);
        armArgs[3]+=(rot.x-rest)*recovery;
        armArgs[4]=rot.y*recovery;
        armArgs[5]+=(rot.z-armArgs[5])*recovery;
        if(carry){
          const prev=slash(1,-p.swingSide);
          armArgs[3]+=(prev.x-armArgs[3])*carry;
          armArgs[4]+=(prev.y-armArgs[4])*carry;
          armArgs[5]+=(prev.z-armArgs[5])*carry
        }
        trail(phase,p.swingSide)
      }else if(action){
        armArgs[3]-=.64*wind;armArgs[4]-=.42*twist;armArgs[5]-=.19*wind
      }
      part(arm,...armArgs,hero&&!robeOn&&!hood?metal:body);
      if(!hero&&!troll&&!boss)part(gob?claws:cuffs,...armArgs);
      if(hero){
        part(wrist,...armArgs);
      }
      if(i===-1&&hero&&!sitting&&!partner&&!seat&&!p.tool&&g.shield&&!work&&!ranged&&!calling)part(shield,...armArgs,g.shield==='sunShield'?0xffc763:g.shield==='oakShield'?0xa88763:0xffffff);
      if(!sitting&&!partner&&!seat&&i===1&&(hero||gob||boss)){
        if(hero&&p.tool&&!act&&!calling)part(tools[p.tool==='tree'?0:1],...armArgs);
        else if(act&&act.type!=='pick')part(tools[chop?0:1],...armArgs);
        else if(archer)part(bows[Math.round(drawn*5)],.26-.18*raise,1.16+.42*raise,.19+.27*raise,.54*(1-raise),0,.05,G.items[g.weapon]?.tint||(g.weapon==='fenBow'?0x9bfdcd:0xffffff));
        else if(!act&&ranged&&!calling&&!(casting&&ranged==='arrow'))part(ranged==='arrow'?bows[0]:wand,...armArgs,G.items[g.weapon]?.tint||(g.weapon==='fenBow'?0x9bfdcd:0xffffff));
        else if(!act&&!casting)part(sword,...armArgs,hero?G.items[g.weapon]?.tint||bolts[g.weapon]||0xe6e1d3:0x988776)
      }
    }
    return f*((boss||troll?1.98:1.72)-drop)
  }
  const littleHen=model(o=>{
    o.rock('plain',cream(),0,.327,0,.34,.407,.531);
    o.rock('plain',cream(),0,.54,.183,.21,.23,.253);
    o.rock('plain',red,0,.663,.186,.075,.108,.168);
    for(const i of [-1,1])o.b('plain',edge,i*.112,.104,0,.05,.22,.059)
  });
  return draw
};
