// Pozoj. Local +Z points towards the snout. The seat and rider share the spine frame.
Dolina.pozoj=function(K){
  const {T,model,put,pi}=K,{sin,cos}=Math;
  const scale=0x284943,jade=0x467566,teal=0x376053,dark=0x172b2a,ivory=0xe3c68d,brass=0xc48e44;
  const body=model(({s,line,pole,b,rock})=>{
    s('plain',teal,0,0,.2,1.42,1.31,2.95);
    s('plain',scale,0,.07,-.82,1.16,.94,1.88);
    s('plain',0xa77b4c,0,-.309,.27,1.17,.816,2.51);
    // Guard scales overlap along the flanks, with a warm ridge on the crest.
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
      line('plain',0x542a1a,[.47*i,.45,.05],[.74*i,-.1,.05],.052);
      line('metal',brass,[.66*i,.05,.05],[.66*i,.04,.32],.023)
    }
    s('plain',0x6a2e19,0,.599,-.07,1.06,.208,1.13);
    b('plain',0x512719,0,.717,-.472,.813,.221,.161,.29);
    for(const z of [-.54,.414])line('metal',brass,[-.39,.721,z],[.39,.721,z],.024);
    line('plain',teal,[0,.15,.78],[0,.676,2.2],.55,.301,12);
    for(let i=0;i<6;i++)pole('plain',i%2?brass:ivory,0,.77+i*.079,.76+i*.236,.12,.005,.46-i*.026,6,-.58);
    for(const i of [-1,1]){
      line('plain',0x774425,[i*.33,1.07,.34],[i*.381,.74,1.95],.018)
    }
  });
  const head=model(({s,line,rock,pole})=>{
    s('plain',jade,0,.04,.176,.789,.714,1.07);
    rock('plain',teal,0,-.069,.677,.612,.394,.91);
    rock('plain',0xb18a5a,0,-.222,.647,.532,.209,.897);
    for(const i of [-1,1]){
      s('plain',dark,i*.148,.029,.982,.071,.071,.149);
      s('lit',0xffb835,i*.331,.109,.434,.113,.096,.219);
      line('plain',scale,[i*.21,.208,.552],[i*.439,.258,.139],.066,.088);
      let p=[i*.213,.256,.04];
      for(let j=1;j<=6;j++){
        const a=j*.26,q=[i*(.214+.351*sin(a)),.26+.512*(1-cos(a)),.04-j*.144];
        line('plain',j===1?brass:ivory,p,q,.154-j*.022,.132-j*.021,8);p=q
      }
      for(let j=0;j<3;j++){
        line('plain',jade,[.255*i,.063-j*.071,.019],[i*(.664-j*.038),.24-j*.178,-.419],.12,.005);
        pole('plain',ivory,i*.245,-.212,.791-j*.127,.005,.046,.138,6)
      }
      line('plain',0x643a20,[.37*i,.169,.058],[.36*i,-.254,.149],.034)
    }
  });
  const tail=model(({pole})=>{
    pole('plain',scale,0,0,-.54,.78,1,1.21,9,pi/2);
    pole('plain',brass,0,.881,-.45,.359,.003,1.05,5,-.54)
  });
  // Each finger supports a separate scallop. Bend the outer span more than the shoulder.
  const fingers=[[.31,.04,.46],[1.61,.198,1.55],[2.43,.268,1.96],[4.86,.015,.264],[4.09,-.11,-.867],[2.81,-.22,-1.815],[1.55,-.226,-1.75],[.56,-.1,-.974]];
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
        const id=vertex(point[0]-(k>=3?sag*.18*g*g:0),point[1]-.19*sag*sin(g*2.7),point[2]+sag*g*g*.27,
          j===m?0xc2874a:i===0||i===n?0x522822:j%2?0xa64c33:0x93422d);
        if(i&&j)idx.push(id-n-2,id-n-1,id,id-n-2,id,id-1)
      }
    }
    for(const k of [0,2,3,4,5,6,7]){
      const end=fingers[k],p=wr.map((x,j)=>x+(end[j]-x)*.58);
      bones.push([wr,p,k<3?.109:.058,k<3?.089:.039],[p,end,k<3?.089:.039,.025])
    }
    const axis=new T.Vector3(),v=new T.Vector3(),u=new T.Vector3(),q=new T.Quaternion(),up=new T.Vector3(0,1,0);
    for(const [a,b,r,t] of bones){
      u.fromArray(a);v.fromArray(b);axis.subVectors(v,u);
      const cyl=new T.CylinderGeometry(t,r,axis.length(),6,1);
      cyl.applyQuaternion(q.setFromUnitVectors(up,axis.normalize()));u.lerp(v,.5);cyl.translate(u.x,u.y+.034,u.z);
      const p=cyl.attributes.position,off=verts.length/3;
      for(let i=0;i<p.count;i++)vertex(p.getX(i),p.getY(i),p.getZ(i),scale);
      for(const i of cyl.index.array)idx.push(i+off);
      cyl.dispose()
    }
    mesh.setAttribute('position',new T.Float32BufferAttribute(verts,3).setUsage(T.DynamicDrawUsage));
    mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3));mesh.setIndex(idx);mesh.computeVertexNormals();
    return {entry:[{g:mesh,m:'pozoj'}],verts,mesh}
  });
  K.materials.pozoj=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const base=new T.Object3D(),local=new T.Object3D(),mat=new T.Matrix4();
  function part(m,x,y,z,rx=0,ry=0,rz=0,w=1,h=w,d=w){
    local.position.set(x,y,z);local.rotation.set(rx,ry,rz,'YXZ');local.scale.set(w,h,d);local.updateMatrix();
    put(m,mat.multiplyMatrices(base.matrix,local.matrix))
  }
  function draw(s,y,t){
    const f=s.ride,w=t*4.49,beat=sin(w),bank=f.turn*.34;
    base.position.set(s.x/32,y+.157*sin(w-.91),s.y/32);
    base.rotation.set(-f.climb*.16+.043*cos(w),pi/2-s.dir,bank,'YXZ');base.updateMatrix();
    put(body,base.matrix);part(head,0,.652,2.18,.096+.093*sin(w-.56),-.23*f.turn);
    let x=0,h=.068,z=-1.29;
    for(let j=0;j<10;j++){
      const r=.482-j*.046,l=.387-j*.011,rot=f.turn*.35+.147*sin(t*2.36-j*.52),tilt=-.33+.25*sin(w-j*.44);
      part(tail,x,h,z,tilt,rot,0,r,r,l);
      x-=l*sin(rot)*cos(tilt);z-=l*cos(rot)*cos(tilt);h+=l*sin(tilt)
    }
    const open=f.phase==='mount'?Math.min(1,Math.max(0,f.t-0.8)):f.phase==='land'?Math.max(0,1-f.t):1;
    for(const {entry,verts,mesh} of wings){
      const p=mesh.attributes.position;
      for(let i=0;i<p.count;i++){
        const x=verts[i*3],v=verts[i*3+1],z=verts[i*3+2],d=Math.abs(x);
        const angle=(-.21+.34*open)+sin(w-d*.284+z*.174)*(.155+.335*open);
        p.setXYZ(i,x*cos(angle),v+d*sin(angle),z+beat*d*.042)
      }
      p.needsUpdate=true;mesh.computeVertexNormals();put(entry,base.matrix)
    }
    return base
  }
  return draw
};
