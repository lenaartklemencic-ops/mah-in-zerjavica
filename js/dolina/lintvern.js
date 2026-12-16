// Lintvern. Local +Z points towards the snout. The seat and rider share the spine frame.
Dolina.lintvern=function(K){
  const {T,model,put,pi}=K,{sin,cos}=Math;
  const scale=0x164421,jade=0x65b347,emerald=0x318534,dark=0x0c2615;
  const ivory=0xe6ddac,brass=0xc6ad64,belly=0xaac66a,crest=0x9ccf53;
  const body=model(({s,line,pole,b,rock})=>{
    s('plain',emerald,0,0,.2,1.42,1.31,2.95);
    s('plain',scale,0,.07,-.82,1.16,.94,1.88);
    s('plain',belly,0,-.309,.27,1.17,.816,2.51);
    // Green flank scales and swept spines run from the saddle to the tail.
    for(const i of [-1,1]){
      for(let j=0;j<8;j++){
        const a=.27+j*.31,r=.4+.289*sin(a),z=1.38-j*.344;
        rock('plain',j%2?jade:emerald,i*r,.122,z,.192,.57,.53,.2,i*.34,i*.27);
        if(j>4)pole('plain',ivory,.192*i,.54-(j-5)*.069,z,.083,.005,.35,5,-.51,0,-.31*i)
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
    s('plain',jade,0,.03,.175,.94,.717,1.26);
    rock('plain',emerald,0,-.055,.701,.759,.452,1.235);
    rock('plain',belly,0,-.268,.8,.655,.24,1.069);
    for(const i of [-1,1]){
      line('plain',crest,[.124*i,.085,.944],[.179*i,.206,.861],.061,.004);
      s('plain',dark,i*.178,.036,1.196,.094,.078,.147);
      line('plain',dark,[.21*i,-.192,.423],[.25*i,-.182,1.073],.054,.021);
      line('plain',ivory,[i*.316,-.146,.885],[i*.305,-.41,.84],.064,.003);
      line('plain',crest,[i*.34,.091,.012],[i*.819,.251,-.875],.134,.003);
      s('lit',0xffe26b,i*.386,.102,.434,.166,.144,.251);
      s('plain',dark,i*.465,.106,.445,.024,.105,.041);
      line('plain',scale,[i*.229,.193,.601],[i*.478,.242,.112],.064,.092);
      let p=[i*.213,.256,.04];
      for(let j=1;j<=6;j++){
        const a=j*.245,q=[i*(.214+.536*sin(a)),.26+.21*sin(a)+.21*(1-cos(a)),.04-j*.243];
        line('plain',j===1?crest:ivory,p,q,.154-j*.022,.132-j*.021,8);p=q
      }
      for(let j=0;j<3;j++){
        line('plain',jade,[.255*i,.063-j*.071,.019],[i*(.886-j*.055),.29-j*.26,-.59],.12,.005);
        pole('plain',ivory,i*.245,-.212,.791-j*.127,.005,.046,.138,6)
      }
      line('plain',scale,[.37*i,.169,.058],[.36*i,-.254,.149],.034)
    }
  });
  const tail=model(({pole})=>{
    pole('plain',scale,0,0,-.54,.78,1,1.21,9,pi/2);
    pole('plain',crest,0,.881,-.45,.359,.003,1.05,5,-.54)
  });
  const fin=model(({line,rock})=>{
    rock('plain',jade,0,0,-.27,.45,.129,.72);
    for(const i of [-1,1]){
      line('plain',crest,[0,0,0],[.35*i,.09,-.45],.067,.006);
      line('plain',ivory,[.22*i,0,-.34],[0,.02,-.943],.057,.001)
    }
    line('plain',emerald,[0,0,0],[0,.065,-.91],.127,.001)
  });
  // Each finger supports a separate scallop. Bend the outer span more than the shoulder.
  const fingers=[[.31,.04,.46],[1.84,.257,1.694],[2.84,.46,2.16],[5.66,.19,.301],[4.83,-.18,-1.23],[3.57,-.29,-2.253],[1.79,-.245,-2.44],[.56,-.1,-.974]];
  const wings=[-1,1].map(side=>{
    const mesh=new T.BufferGeometry(),verts=[],colors=[],bones=[];
    const vertex=(x,y,z,tint)=>{
      const c=new T.Color(tint);verts.push(x*side,y,z);colors.push(c.r,c.g,c.b);return verts.length/3-1
    };
    const wr=fingers[1],idx=[];
    for(const k of [0,2,3,4,5,6]){
      const a=k===0?fingers[0]:fingers[k],b=k===0?fingers[7]:fingers[k+1],n=7,m=5,start=verts.length/3;
      for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
        const f=i/n,g=j/m,sag=sin(pi*f);
        const point=wr.map((p,d)=>p+(a[d]*(1-f)+b[d]*f-p)*g);
        const id=vertex(point[0]-(k>=3?sag*.34*g*g:0),point[1]-.19*sag*sin(g*2.7),point[2]+sag*g*g*.43,
          j===m?0x9acf52:i===0||i===n?0x153e1d:j===m-1?0x67ab36:j<=2?0x247333:0x42a342);
        if(i&&j)idx.push(id-n-2,id-n-1,id,id-n-2,id,id-1)
      }
    }
    for(const k of [0,2,3,4,5,6,7]){
      const end=fingers[k],p=wr.map((x,j)=>x+(end[j]-x)*.58);
      bones.push([wr,p,k<3?.109:.058,k<3?.089:.039],[p,end,k<3?.089:.039,.025])
    }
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
  const flap={value:0},unfurl={value:1},roll={value:0};
  const membrane=K.materials.lintvern=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  membrane.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,{flap,unfurl,roll});
    shader.vertexShader='uniform float flap, unfurl, roll;\n'+shader.vertexShader
      .replace('#include <beginnormal_vertex>',`
        #include <beginnormal_vertex>
        float spread=abs(position.x), wing=sign(position.x);
        float bend=wing*(-.21+.34*unfurl+sin(flap-spread*.284+position.z*.174)*(.155+.335*unfurl))-.15*roll;
        mat2 arc=mat2(cos(bend),sin(bend),-sin(bend),cos(bend));
        objectNormal.xy=arc*objectNormal.xy;
      `)
      .replace('#include <begin_vertex>',`
        #include <begin_vertex>
        transformed.xy=arc*transformed.xy;
        transformed.z+=sin(flap)*spread*.042;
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
    part(head,snout.x,snout.y,snout.z,pitch,yaw-.235*f.turn+.035*sin(t*2.52),-.31*f.turn,1.09);
    let x=0,h=.068,z=-1.29,rot=0,tilt=0;
    for(let j=0;j<13;j++){
      const u=j/12,r=.475-.43*u,l=.375-.104*u;
      rot=(.11+.41*u)*sin(t*3.1-j*.43)+(.28+.97*u)*flapLag[j];
      tilt=-.21+(.13+.32*u)*sin(w-j*.465)+.28*u-(.28+.5*u)*riseLag[j];
      part(tail,x,h,z,tilt,rot,0,r,r,l);
      x-=l*sin(rot)*cos(tilt);z-=l*cos(rot)*cos(tilt);h+=l*sin(tilt)
    }
    part(fin,x,h,z,tilt,rot);
    flap.value=w;roll.value=f.turn;
    unfurl.value=f.phase==='mount'?Math.min(1,Math.max(0,f.t-.8)):f.phase==='land'?1-K.ease(.5,1.1,f.t):1;
    for(const {entry} of wings)put(entry,base.matrix)
    return base
  }
  return draw
};
