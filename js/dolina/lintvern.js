// Lintvern. Local +Z points towards the snout. The seat and rider share the spine frame.
Dolina.lintvern=function(K){
  const {T,model,put,pi}=K,{sin,cos}=Math;
  const scale=0x152338,jade=0x447f86,teal=0x203e52,dark=0x0b1621,ivory=0xcbdeda,brass=0x83aeb5;
  const body=model(({s,line,pole,b,rock})=>{
    s('plain',teal,0,0,.2,1.42,1.31,2.95);
    s('plain',scale,0,.07,-.82,1.16,.94,1.88);
    s('plain',0x78969b,0,-.309,.27,1.17,.816,2.51);
    // Slate scales on the flanks, pearl tips along the ridge.
    for(const i of [-1,1]){
      for(let j=0;j<8;j++){
        const a=.27+j*.31,r=.4+.289*sin(a),z=1.38-j*.344;
        rock('plain',j%2?jade:teal,i*r,.122,z,.192,.57,.53,.2,i*.34,i*.27);
        if(j>4)pole('plain',ivory,.192*i,.54-(j-5)*.069,z,.083,.005,.35,5,-.51,0,-.31*i)
      }
      for(const j of [-1,1]){
        const p=[.48*i,-.05,j*.72],q=[.8*i,-.48,j*.72-.44],r=[.65*i,-.68,j*.72-.17];
        line('plain',teal,p,q,.218,.153,8);line('plain',jade,q,r,.161,.084);
        for(let l=-1;l<=1;l++)line('plain',ivory,r,[r[0]+l*.09,-.748,r[2]+.23],.042,.002)
      }
      line('plain',0x382f37,[.47*i,.45,.05],[.74*i,-.1,.05],.052);
      line('metal',brass,[.66*i,.05,.05],[.66*i,.04,.32],.023)
    }
    s('plain',0x42343c,0,.599,-.07,1.06,.208,1.13);
    b('plain',0x2d2330,0,.717,-.472,.813,.221,.161,.29);
    for(const z of [-.54,.414])line('metal',brass,[-.39,.721,z],[.39,.721,z],.024);
  });
  const neck=model(({line,rock})=>{
    const spine=[[0,.13,.71],[0,.41,1.39],[0,.96,1.89],[0,1.217,2.51]];
    for(let i=0;i<3;i++){
      line('plain',teal,spine[i],spine[i+1],.561-.092*i,.497-.094*i,12);
      line('plain',0x799498,spine[i].map((c,k)=>k===1?c-.25:c),spine[i+1].map((c,k)=>k===1?c-.23:c),.337-.043*i,.301-.044*i,9)
    }
    for(let i=0;i<8;i++){
      const h=.63+i*.124,z=.86+i*.193;
      line('plain',brass,[0,h,z],[0,h+.492-i*.019,z-.247],.133,.008,5);
      for(const k of [-1,1])rock('plain',i%2?jade:scale,k*(.451-i*.026),h-.29,z,.18,.373,.414,-.47,.2*k,.15*k)
    }
  });
  const head=model(({s,line,rock,pole})=>{
    s('plain',jade,0,.04,.176,.89,.792,1.241);
    rock('plain',teal,0,-.069,.677,.71,.433,1.14);
    rock('plain',0x759198,0,-.288,.742,.622,.239,1.085);
    for(const i of [-1,1]){
      line('plain',ivory,[.082*i,.079,1.04],[.124*i,.288,1.037],.069,.003);
      s('plain',dark,i*.177,.029,1.136,.09,.075,.159);
      line('plain',dark,[.21*i,-.192,.423],[.25*i,-.182,1.073],.054,.021);
      line('plain',ivory,[i*.316,-.146,.885],[i*.305,-.41,.84],.064,.003);
      line('plain',ivory,[i*.34,.091,.012],[i*.846,.49,-.71],.134,.003);
      s('lit',0x90fff0,i*.381,.109,.434,.163,.144,.26);
      s('plain',dark,i*.462,.108,.438,.019,.098,.034);
      line('plain',scale,[i*.21,.208,.552],[i*.439,.258,.139],.066,.088);
      let p=[i*.213,.256,.04];
      for(let j=1;j<=6;j++){
        const a=j*.26,q=[i*(.214+.592*sin(a)),.26+.806*(1-cos(a)),.04-j*.206];
        line('plain',j===1?brass:ivory,p,q,.154-j*.022,.132-j*.021,8);p=q
      }
      for(let j=0;j<3;j++){
        line('plain',jade,[.255*i,.063-j*.071,.019],[i*(.886-j*.055),.29-j*.26,-.59],.12,.005);
        pole('plain',ivory,i*.245,-.212,.791-j*.127,.005,.046,.138,6)
      }
      line('plain',0x374858,[.37*i,.169,.058],[.36*i,-.254,.149],.034)
    }
  });
  const tail=model(({pole})=>{
    pole('plain',scale,0,0,-.54,.78,1,1.21,9,pi/2);
    pole('plain',brass,0,.881,-.45,.359,.003,1.05,5,-.54)
  });
  const fin=model(({line,rock})=>{
    rock('plain',jade,0,0,-.27,.45,.129,.72);
    for(const i of [-1,1]){
      line('plain',brass,[0,0,0],[.35*i,.09,-.45],.067,.006);
      line('plain',ivory,[.22*i,0,-.34],[0,.02,-.943],.057,.001)
    }
    line('plain',teal,[0,0,0],[0,.065,-.91],.127,.001)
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
          j===m?0x75b4b1:i===0||i===n?0x13263e:j===m-1?0x345f78:0x264960);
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
  const neckFrame=new T.Object3D(),pivot=new T.Vector3(0,.15,.71),snout=new T.Vector3();
  const spineFrame=new T.Matrix4(),flapLag=new Float32Array(13),riseLag=new Float32Array(13);
  let prev=0,lastRide;
  function draw(s,y,t){
    const f=s.ride,w=t*4.49,bank=f.turn*.49,dt=Math.min(.09,Math.max(0,t-prev));prev=t;
    if(lastRide!==f){flapLag.fill(0);riseLag.fill(0);lastRide=f}
    for(let i=12;i>=0;i--){
      const k=1-Math.exp(-dt*(i?16:9));
      flapLag[i]+=((i?flapLag[i-1]:f.turn)-flapLag[i])*k;
      riseLag[i]+=((i?riseLag[i-1]:f.climb)-riseLag[i])*k
    }
    const reveal=f.phase==='mount'?K.ease(.72,1.43,f.t):1;
    base.scale.setScalar(Math.max(.004,reveal));
    base.position.set(s.x/32,y+.157*sin(w-.91),s.y/32);
    base.rotation.set(-f.climb*.16+.043*cos(w),pi/2-s.dir,bank,'YXZ');base.updateMatrix();
    put(body,base.matrix);
    // Rotate the whole neck at the shoulder, then articulate the skull about the end of the neck.
    const nod=-.21*f.climb+.059*sin(w-.56),yaw=-.34*f.turn+.061*sin(t*1.94);
    neckFrame.rotation.set(nod,yaw,-.13*f.turn,'YXZ');
    neckFrame.position.copy(pivot).applyQuaternion(neckFrame.quaternion).negate().add(pivot);
    neckFrame.updateMatrix();put(neck,spineFrame.multiplyMatrices(base.matrix,neckFrame.matrix));
    snout.set(0,1.221,2.49).applyMatrix4(neckFrame.matrix);
    part(head,snout.x,snout.y,snout.z,nod-.17*f.climb+.105*sin(w-.91),yaw-.31*f.turn+.085*sin(t*2.52),-.19*f.turn,1.1);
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
    unfurl.value=f.phase==='mount'?Math.min(1,Math.max(0,f.t-.8)):f.phase==='land'?Math.max(0,1-f.t):1;
    for(const {entry} of wings)put(entry,base.matrix)
    return base
  }
  return draw
};
