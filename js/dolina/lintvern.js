// Lintvern. Local +Z points towards the snout. The seat and rider share the spine frame.
Dolina.lintvern=function(K){
  const {T,model,put,pi}=K,{sin,cos}=Math;
  const scale=0x103326,jade=0x4e9855,emerald=0x20613a,dark=0x091b19;
  const ivory=0xc3b78a,brass=0xa58356,belly=0x899957,crest=0x7d9952;
  const body=model(({s,line,pole,b,rock})=>{
    s('plain',emerald,0,0,.2,1.58,1.36,3.18);
    s('plain',scale,0,.07,-.82,1.16,.94,1.88);
    s('plain',belly,0,-.309,.27,1.17,.816,2.51);
    // Green flank scales and swept spines run from the saddle to the tail.
    for(const i of [-1,1]){
      for(let j=0;j<8;j++){
        const a=.27+j*.31,r=.4+.289*sin(a),z=1.38-j*.344;
        rock('plain',j%2?jade:emerald,i*r,.122,z,.192,.57,.53,.2,i*.34,i*.27);
        if(j>4)pole('plain',ivory,.192*i,.54-(j-5)*.069,z,.083,.005,.35,5,-.51,0,-.31*i)
      }

      // Shoulder plates radiate from the base of each wing.
      s('plain',emerald,.55*i,.014,.61,.77,.94,1.52,-.17);
      for(let j=0;j<5;j++){
        rock('plain',j%2?scale:emerald,(.58+.065*sin(j))*i,.4-j*.018,1.06-j*.22,.48,.225,.566,.19,-i*.57,-i*.37);
        line('plain',j<2?jade:scale,[.58*i,.383,1.06-j*.22],[(.99+.07*j)*i,.6,.61-j*.22],.096,.004)
      }
      line('plain',0x382f37,[.47*i,.45,.05],[.74*i,-.1,.05],.052);
      line('metal',brass,[.66*i,.05,.05],[.66*i,.04,.32],.023)
    }
    s('plain',0x42343c,0,.599,-.07,1.06,.208,1.13);
    b('plain',0x2d2330,0,.717,-.472,.813,.221,.161,.29);
    for(const z of [-.54,.414])line('metal',brass,[-.39,.721,z],[.39,.721,z],.024);
  });
  // A low, outstretched neck. Ridges, throat plates and scales follow its centreline.
  const spine=[[0,.15,.71],[0,.32,1.56],[0,.31,2.43],[0,.48,3.19]];
  const neck=model(({s,line,rock})=>{
    for(let i=0;i<3;i++){
      const a=spine[i],b=spine[i+1],r=.542-i*.088;
      line('plain',emerald,a,b,r,r-.084,12);
      line('plain',belly,[0,a[1]-.57*r,a[2]],[0,b[1]-.57*(r-.084),b[2]],r*.57,(r-.084)*.57,9);
      if(i)s('plain',emerald,0,a[1],a[2],r*2,r*2,r*1.67);
      for(let j=0;j<3;j++){
        const f=(j+.38)/3,h=a[1]+(b[1]-a[1])*f,z=a[2]+(b[2]-a[2])*f;
        const w=r-.084*f;
        line('plain',i===2?crest:jade,[0,h+w*.84,z],[0,h+w*1.64,z-.34],w*.27,.005,6);
        for(const k of [-1,1])rock('plain',j%2?jade:scale,k*w*.86,h+w*.22,z,.151,w*.77,.409,-.22,.25*k,.16*k)
      }
    }
  });
  const head=model(({s,line,rock,pole})=>{
    rock('plain',scale,0,.037,.13,1.126,.755,1.32);
    rock('plain',emerald,0,.173,.196,.91,.493,1.25);
    for(let i=0;i<5;i++)rock('plain',i%2?jade:emerald,0,.384-.042*i,-.041+i*.212,.42-i*.042,.132,.408,.21);
    s('plain',emerald,0,-.04,.793,.743,.403,1.397);
    rock('plain',scale,0,-.058,1.248,.618,.328,.473);
    s('plain',0x341e20,0,-.194,.811,.664,.138,1.21);
    for(const i of [-1,1]){
      line('plain',crest,[.124*i,.085,.944],[.179*i,.206,.861],.061,.004);
      s('plain',dark,i*.178,.062,1.281,.113,.087,.193);
      line('plain',dark,[.21*i,-.192,.423],[.25*i,-.182,1.073],.054,.021);
      line('plain',ivory,[i*.316,-.146,.885],[i*.305,-.41,.84],.064,.003);
      line('plain',crest,[i*.34,.091,.012],[i*.819,.251,-.875],.134,.003);
      s('lit',0xffe26b,i*.433,.102,.434,.166,.144,.251);
      s('plain',dark,i*.518,.106,.445,.024,.105,.041);
      line('plain',scale,[i*.247,.15,.69],[i*.554,.254,.112],.074,.12);
      let p=[i*.213,.256,.04];
      for(let j=1;j<=6;j++){
        const a=j*.245,q=[i*(.214+.692*sin(a)),.26+.12*sin(a)+.46*(1-cos(a)),.04-j*.303];
        line('plain',j<=2?scale:j<5?crest:ivory,p,q,.154-j*.022,.132-j*.021,8);p=q
      }
      for(let j=0;j<3;j++){
        line('plain',jade,[.255*i,.063-j*.071,.019],[i*(.886-j*.055),.29-j*.26,-.59],.12,.005);
        pole('plain',ivory,i*.245,-.212,.791-j*.127,.005,.046,.138,6)
      }
      line('plain',scale,[.37*i,.169,.058],[.36*i,-.254,.149],.034)
    }
  });
  const jaw=model(({s,line})=>{
    s('plain',scale,0,-.266,.794,.731,.204,1.282);
    s('plain',belly,0,-.32,.803,.578,.169,1.148);
    for(const i of [-1,1]){
      line('plain',dark,[.21*i,-.32,.54],[.31*i,-.49,.033],.091,.002);
      for(let j=0;j<4;j++)line('plain',ivory,[(.31-.011*j)*i,-.221,.75+j*.152],[(.32-.011*j)*i,-.113,.738+j*.152],.031,.003)
    }
  });
  const tail=model(({pole,rock,line})=>{
    pole('plain',scale,0,0,-.54,.78,1,1.21,9,pi/2);
    pole('plain',jade,0,1.092,-.54,.281,.005,1.23,5,-.69);
    for(const i of [-1,1]){
      rock('plain',emerald,.64*i,.466,-.51,.74,.669,1.43,.22,.11*i);
      line('plain',crest,[.62*i,.61,-.3],[1.04*i,1.03,-1.19],.181,.003)
    }
  });
  const fin=model(({line,rock})=>{
    rock('plain',jade,0,0,-.27,.45,.129,.72);
    rock('plain',emerald,0,.033,-.527,.621,.113,.691);
    for(const i of [-1,1]){
      line('plain',crest,[0,0,0],[.35*i,.09,-.45],.067,.006);
      line('plain',ivory,[.22*i,0,-.34],[0,.02,-.943],.057,.001)
    }
    line('plain',emerald,[0,0,0],[0,.065,-.91],.127,.001)
  });
  // Each finger supports a separate scallop. Bend the outer span more than the shoulder.
  const fingers=[[.31,.04,.46],[2.07,.42,1.59],[3.31,.51,2.07],[6.36,.16,-.19],[5.04,-.23,-1.97],[3.45,-.29,-2.87],[1.72,-.245,-2.56],[.56,-.1,-.974]];
  const wings=[-1,1].map(side=>{
    const mesh=new T.BufferGeometry(),verts=[],colors=[],bones=[];
    const vertex=(x,y,z,tint)=>{
      const c=new T.Color(tint);verts.push(x*side,y,z);colors.push(c.r,c.g,c.b);return verts.length/3-1
    };
    const wr=fingers[1],idx=[];
    for(const k of [0,2,3,4,5,6]){
      const a=k===0?fingers[0]:fingers[k],b=k===0?fingers[7]:fingers[k+1],n=16,m=10,start=verts.length/3;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const f=i/n,g=j/m,sag=sin(pi*f);
        const point=wr.map((p,d)=>p+(a[d]*(1-f)+b[d]*f-p)*g);
        const id=vertex(point[0]-(k>=3?sag*.34*g*g:0),point[1]-.23*sag*sin(g*2.7)+.032*sin(f*19)*g*sag,point[2]+sag*g*g*.43,
          j===m?0x243b27:i===0||i===n?0x112f24:i%4===0?0x295a38:j>=m-2?0x688743:j<=3?0x194331:0x387444);
        if(i&&j)idx.push(id-n-2,id-n-1,id,id-n-2,id,id-1)
      }
    }
    for(const k of [0,2,3,4,5,6,7]){
      // Match the membrane's radial subdivisions so the tips never detach at full flex.
      const end=fingers[k],r=k===0||k===2?.158:k===3?.092:.064;
      let p=wr;
      for(let j=1;j<=10;j++){
        const point=wr.map((x,d)=>x+(end[d]-x)*j/10);
        bones.push([p,point,r+(.024-r)*(j-1)/10,r+(.024-r)*j/10]);
        p=point
      }
    }
    // Short hooks at the outer joints.
    for(const end of fingers.slice(2,7))bones.push([end,[end[0]+.13,end[1]+.067,end[2]-.26],.064,.001]);
    bones.push([wr,[wr[0]+.203,wr[1]+.277,wr[2]+.45],.119,.002]);
    const axis=new T.Vector3(),v=new T.Vector3(),u=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
    for(const [a,b,r,t] of bones){
      u.fromArray(a);v.fromArray(b);axis.subVectors(v,u);
      const cyl=new T.CylinderGeometry(t,r,axis.length(),6,1);
      cyl.applyQuaternion(q.setFromUnitVectors(up,axis.normalize()));u.lerp(v,.5);cyl.translate(u.x,u.y+.034,u.z);
      const p=cyl.attributes.position,off=verts.length/3;
      for(let i=0;i<p.count;i++)vertex(p.getX(i),p.getY(i),p.getZ(i),t<.003?ivory:scale);
      for(const i of cyl.index.array)idx.push(i+off);
      cyl.dispose()
    }
    mesh.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh.setIndex(idx);mesh.computeVertexNormals();
    return {entry:[{g:mesh,m:'lintvern'}]}
  });
  // Fold each wing around its shoulder on the GPU. Normals and membrane follow the same bend.
  const glide={value:0},flap={value:0},unfurl={value:1},roll={value:0};
  const membrane=K.materials.lintvern=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  membrane.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{glide,flap,unfurl,roll});
    shader.vertexShader='uniform float glide, flap, unfurl, roll;\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        float spread=abs(position.x), wing=sign(position.x);
        float tip=smoothstep(1.7,6.4,spread);
        float beat=sin(flap-spread*.254+position.z*.103);
        float curl=tip*(.21*cos(flap-1.)-.115)*(1.-glide);
        float bend=wing*(.14+beat*.55*(1.-glide)+curl+.83*(1.-unfurl))-.13*roll;
        bend*=smoothstep(.26,1.17,spread);
        mat2 arc=mat2(cos(bend),sin(bend),-sin(bend),cos(bend));
        objectNormal.xy=arc*objectNormal.xy;
      `)
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.xy=arc*transformed.xy;
        transformed.z+=sin(flap)*spread*.051-tip*(.58*glide+2.35*(1.-unfurl));
        transformed.y+=tip*.29*cos(flap-1.11)*(1.-glide);
      `)
  };
  const base=new T.Object3D(),local=new T.Object3D(),mat=new T.Matrix4();
  function part(m,x,y,z,rx=0,ry=0,rz=0,w=1,h=w,d=w){
    local.position.set(x,y,z);local.rotation.set(rx,ry,rz,'YXZ');local.scale.set(w,h,d);local.updateMatrix();
    put(m,mat.multiplyMatrices(base.matrix,local.matrix))
  }
  const paw=model(({line,s})=>{
    line('plain',emerald,[0,0,0],[.09,-.42,-.22],.213,.148,8);
    line('plain',jade,[.09,-.42,-.22],[.05,-.89,-.06],.147,.085,7);
    s('plain',scale,.05,-.9,.045,.276,.19,.42);
    for(let i=-1;i<=1;i++)line('plain',ivory,[.05+i*.073,-.89,.1],[.05+i*.108,-.995,.32],.053,.002)
  });
  const neckFrame=new T.Object3D(),pivot=new T.Vector3(...spine[0]),snout=new T.Vector3();
  const spineFrame=new T.Matrix4(),flapLag=new Float32Array(13),riseLag=new Float32Array(13);
  let prev=0,lastRide;
  function draw(s,y,t){
    const f=s.ride,w=t*4.49,bank=f.turn*.49+(f.roll?f.hand*2*pi*K.ease(0,1,f.roll):0),dt=Math.min(.09,Math.max(0,t-prev));prev=t;
    if(lastRide!==f){flapLag.fill(0);riseLag.fill(0);lastRide=f}
    for(let i=12;i>=0;i--){
      const k=1-Math.exp(-dt*(i?16:9));
      flapLag[i]+=((i?flapLag[i-1]:f.turn)-flapLag[i])*k;
      riseLag[i]+=((i?riseLag[i-1]:f.climb)-riseLag[i])*k
    }
    const reveal=f.phase==='mount'?K.ease(.72,1.43,f.t):1;
    const land=f.phase==='land'?K.ease(.16,.85,f.t):0;
    base.scale.setScalar(Math.max(.004,reveal*(f.phase==='land'?1-K.ease(1.11,1.265,f.t):1)));
    base.position.set(s.x/32,y+.157*sin(w-.91)*(1-land)-land*.07*sin(K.ease(.8,1.1,f.t)*pi),s.y/32);
    base.rotation.set(-f.climb*.16+.043*cos(w),pi/2-s.dir,bank,'YXZ');base.updateMatrix();
    put(body,base.matrix);
    for(const i of [-1,1])for(const j of [-1,1])part(paw,.55*i,-.135,.76*j,(1-land)*1.16,.09*i,-.09*i);
    // Pitch the neck down into the slipstream; the head compensates for the wing beat.
    const thrust=K.sat(Math.abs(f.speed||0)/14.4),breath=sin(w-.56);
    const nod=.018+thrust*.082-.158*f.climb+.024*breath;
    const yaw=-.305*f.turn+.032*sin(t*1.94);
    neckFrame.rotation.set(nod,yaw,-.084*f.turn,'YXZ');
    neckFrame.position.copy(pivot).applyQuaternion(neckFrame.quaternion).negate().add(pivot);
    neckFrame.updateMatrix();put(neck,spineFrame.multiplyMatrices(base.matrix,neckFrame.matrix));
    snout.fromArray(spine[3]).applyMatrix4(neckFrame.matrix);
    const pitch=.057+.028*thrust-.294*f.climb-.041*cos(w)+.018*breath;
    const gaze=yaw-.235*f.turn+.035*sin(t*2.52);
    part(head,snout.x,snout.y,snout.z,pitch,gaze,-.31*f.turn,1.17);
    part(jaw,snout.x,snout.y,snout.z,pitch+.035+.039*breath+.125*(1-reveal+land)+.08*Math.abs(f.climb),gaze,-.31*f.turn,1.17);
    let x=0,h=.068,z=-1.29,rot=0,tilt=0;
    for(let j=0;j<13;j++){
      const u=j/12,r=.475-.43*u,l=.375-.104*u;
      rot=(.11+.41*u)*sin(t*3.1-j*.43)+(.28+.97*u)*flapLag[j];
      tilt=-.21+(.13+.32*u)*sin(w-j*.465)+.28*u-(.28+.5*u)*riseLag[j];
      part(tail,x,h,z,tilt,rot,0,r,r,l);
      x-=l*sin(rot)*cos(tilt);z-=l*cos(rot)*cos(tilt);h+=l*sin(tilt)
    }
    part(fin,x,h,z,tilt,rot);
    glide.value=.89*thrust*K.ease(.06,.68,sin(t*.85))*(1-land)*(1-K.sat(Math.abs(f.climb)));
    flap.value=w;roll.value=f.turn;
    unfurl.value=f.phase==='mount'?Math.min(1,Math.max(0,f.t-.8)):f.phase==='land'?1-K.ease(.5,1.1,f.t):1;
    for(const {entry} of wings)put(entry,base.matrix)
    return base
  }
  return draw
};
