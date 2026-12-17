// Lintvern • local +Z is forward. The rider and saddle share the torso transform.
// The skin is generated once. Flexing parts update their own vertices, so the
// depth and shadow passes always see the same pose as the colour pass.
Dolina.lintvern=function(K){
  const {T,pi,put,sat,ease}=K,{sin,cos,abs,min,max}=Math;
  const fir=0x193f31,deep=0x112f29,fern=0x366844,leaf=0x56834b,moss=0x6a8c54;
  const straw=0xafac75,chin=0x989d62,horn=0x4d523d,bone=0xd4c59a,coal=0x101b19;
  const sides=[-1,1],Y=new T.Vector3(0,1,0),X=new T.Vector3(1,0,0);
  const V=p=>new T.Vector3(...p);
  const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
  const signPow=(v,e)=>Math.sign(v)*Math.pow(abs(v),e);
  // Longitudinal cross sections and tapered, curved swept shapes. All the
  // coloured plates of one rigid or skinned part share a single batch.
  function skin(build,mat='plain'){
    const xyz=[],rgb=[],idx=[],tint=new T.Color();
    function point(x,y,z,c,f=1){
      tint.set(c);xyz.push(x,y,z);rgb.push(tint.r*f,tint.g*f,tint.b*f);
      return xyz.length/3-1
    }
    function stitch(n,j){
      const offset=xyz.length/3-n;
      if(j)for(let k=0;k<n;k++){
        const a=offset+k,b=offset+(k+1)%n;
        idx.push(a-n,b-n,b,a-n,b,a)
      }
    }
    // Sections in ascending Z, each [z,y,radius X,radius Y,dorsal colour].
    function shell(rows,n=12,underside=chin,e=1){
      const start=xyz.length/3;
      rows.forEach(([z,y,w,h,c],i)=>{
        for(let k=0;k<n;k++){
          const a=k*2*pi/n,dy=signPow(sin(a),e),dx=signPow(cos(a),e);
          point(w*dx,y+h*dy,z,dy<-.65?underside:dy>.77&&c===fern?leaf:c,
            (1-.08*abs(dx))*(i%2?.983:1))
        }
        stitch(n,i)
      });
      const end=xyz.length/3-n;
      for(let k=1;k<n-1;k++)idx.push(start,start+k+1,start+k,end,end+k,end+k+1)
    }
    // Rings stay perpendicular to a curved axis. The side vector is parallel
    // transported to keep each silhouette free of twists at bent joints.
    function sweep(rows,n=6,flat=1){
      const p=rows.map(V),a=new T.Vector3(),b=new T.Vector3(),d=new T.Vector3();
      const start=xyz.length/3;
      rows.forEach(([x,y,z,r,c],j)=>{
        d.subVectors(p[min(rows.length-1,j+1)],p[max(0,j-1)]).normalize();
        if(!j)a.crossVectors(abs(d.y)<.9?Y:X,d);
        else a.addScaledVector(d,-a.dot(d));
        a.normalize();b.crossVectors(d,a);
        for(let k=0;k<n;k++){
          const u=cos(k*2*pi/n)*r,v=sin(k*2*pi/n)*r*flat;
          point(x+a.x*u+b.x*v,y+a.y*u+b.y*v,z+a.z*u+b.z*v,c,1+.065*sin(k*2*pi/n))
        }
        stitch(n,j)
      });
      const end=xyz.length/3-n;
      for(let k=1;k<n-1;k++)idx.push(start,start+k+1,start+k,end,end+k,end+k+1)
    }
    build({point,idx,sweep,shell});
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
    g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
    g.setIndex(idx);g.computeVertexNormals();
    return [{g,m:mat}]
  }
  const body=skin(({shell,sweep})=>{
    shell([[-1.88,.012,.39,.39,fir],[-1.57,.026,.566,.494,fern],
      [-1.12,-.017,.718,.604,fern],[-.64,-.047,.669,.588,fir],
      [-.17,-.032,.603,.617,fern],[.24,-.018,.704,.669,fern],
      [.72,-.028,.914,.778,fern],[1.08,-.033,.859,.781,fern],
      [1.42,.021,.658,.656,fir],[1.72,.133,.436,.433,fern]],16);
    for(const s of sides){
      // Strong haunches, muscular wing roots and overlapping scapular plates.
      sweep([[s*.336,.018,-1.76,.152,fir],[s*.5,-.035,-1.41,.335,fern],
        [s*.563,-.069,-.996,.421,fern],[s*.523,-.093,-.648,.313,fir],
        [s*.395,-.074,-.37,.122,fir]],10,1.19);
      sweep([[s*.502,.09,.019,.24,fir],[s*.625,.07,.45,.403,fern],
        [s*.63,.027,.88,.497,fern],[s*.58,.033,1.225,.339,fern],
        [s*.43,.108,1.5,.143,fir]],10,1.08);
      for(let j=0;j<3;j++){
        const z=1.36-.245*j;
        sweep([[s*.36,.441,z,.13,fir],[s*.626,.503,z-.153,.238,j===1?fern:leaf],
          [s*.88,.459,z-.34,.137,fern],[s*1.04,.413,z-.63,.013,fir]],6,.42);
        sweep([[s*.34,.333,-.55-.226*j,.137,fir],[s*.546,.358,-.774-.226*j,.208,fern],
          [s*.742,.307,-1.13-.231*j,.019,leaf]],6,.43)
      }
      sweep([[s*.42,.564,-.289,.046,0x483223],[s*.608,.215,-.218,.06,0x392820],
        [s*.61,-.226,-.151,.053,0x392820],[s*.35,-.487,-.09,.042,0x483223]],5);
      // A leather rein leads toward the rider's hand.
      sweep([[s*.32,.831,.524,.028,0x392820],[s*.499,.574,.984,.019,0x392820],
        [s*.441,.449,1.645,.021,0x392820]],5)
    }
    shell([[-.59,.671,.35,.075,0x39261e],[-.459,.689,.47,.108,0x704433],
      [-.362,.641,.48,.099,0x543a2d],[.19,.637,.464,.092,0x432821],
      [.39,.69,.38,.129,0x764b32],[.445,.658,.31,.056,0x352420]],12,0x39261e,.74);
    for(const z of [-.47,.374])sweep([[-.39,.704,z,.022,0xd4a155],[0,.801,z,.022,0xb58a48],[.39,.704,z,.022,0xc39850]],5);
    for(let i=0;i<5;i++){
      const y=.516-.078*i,z=-.69-.237*i;
      sweep([[0,y,z,.158,fir],[0,y+.151,z-.079,.113,fern],
        [0,y+.253,z-.26,.006,moss]],5,1.25)
    }
  });
  const neck=skin(({shell,sweep})=>{
    shell([[.997,.013,.59,.56,fir],[1.32,.104,.622,.632,fern],
      [1.616,.183,.542,.554,fern],[1.994,.234,.458,.481,fern],
      [2.32,.246,.414,.417,fern],[2.697,.273,.446,.423,fir]],12,straw);
    for(let i=0;i<5;i++){
      const z=1.276+i*.249,y=.646+.052*sin(i*.88);
      sweep([[0,y,z,.166,fir],[0,y+.183,z-.112,.119,fern],
        [0,y+.314+i*.015,z-.32,.009,moss]],5,1.36);
      for(const s of sides){
        const r=.5-.031*i;
        sweep([[s*r,.204,z+.059,.118,fir],[s*(r+.046),.303,z-.086,.122,fern],
          [s*(r+.12),.403,z-.281,.011,leaf]],5,.72)
      }
    }
  });
  // The head is a low wedge with a flared cheek, recessed orbital socket,
  // broad nasal bridge and a second moving piece for the mandible.
  const head=skin(({shell,sweep})=>{
    shell([[-.38,.003,.31,.292,fir],[-.21,.047,.551,.423,fern],
      [.036,.066,.661,.445,fern],[.318,.048,.584,.404,fern],[.554,.027,.47,.294,fern],
      [.854,.004,.377,.207,fir],[1.133,.008,.427,.227,fern],[1.274,.022,.4,.213,fern],
      [1.391,.006,.318,.139,fir]],14,deep,.72);
    for(const s of sides){
      sweep([[s*.29,.306,.25,.225,fir],[s*.377,.392,-.084,.218,deep],
        [s*.544,.479,-.377,.149,horn],[s*.754,.622,-.752,.099,0x808059],
        [s*.812,.734,-1.056,.054,0xb4a773],[s*.805,.869,-1.242,.003,bone]],8,.83);
      sweep([[s*.443,-.049,.463,.191,fir],[s*.578,-.036,.15,.265,fern],
        [s*.651,.012,-.136,.186,fir],[s*.859,.098,-.524,.083,horn],
        [s*.971,.157,-.756,.01,0x989164]],7,1.1);
      sweep([[s*.46,.052,.654,.044,deep],[s*.548,.079,.519,.124,coal],
        [s*.603,.114,.332,.141,deep],[s*.671,.13,.123,.064,fir]],8);
      sweep([[s*.385,.144,.748,.073,fir],[s*.527,.238,.526,.104,leaf],
        [s*.641,.281,.247,.155,fern],[s*.712,.366,-.054,.087,leaf],
        [s*.754,.441,-.299,.012,horn]],7,.76);
      sweep([[s*.363,-.079,.704,.083,fern],[s*.495,-.066,.478,.094,leaf],
        [s*.719,-.073,.121,.043,fern]],6,.79);
      sweep([[s*.249,.173,1.06,.062,fern],[s*.264,.203,1.189,.068,coal],
        [s*.266,.161,1.312,.023,fir]],7,.53);
      for(let j=0;j<4;j++){
        const x=s*(j>1?.392:.412-j*.031),z=.617+j*.201;
        sweep([[x,-.154,z,.044,bone],[x*1.014,-.224,z-.008,.034,0xe3d39e],
          [x*.963,-.279-(j===2?.094:0),z-.039,.002,bone]],5)
      }
    }
    sweep([[0,.396,-.135,.225,fir],[0,.47,.037,.191,leaf],[0,.418,.319,.157,fern],
      [0,.284,.56,.091,leaf],[0,.194,.938,.023,fir]],7,.53)
  });
  const gaze=skin(({sweep})=>{
    for(const s of sides){
      sweep([[s*.572,.086,.626,.015,0xeb8837],[s*.616,.086,.561,.066,0xffcb37],
        [s*.624,.086,.545,.071,coal],[s*.638,.089,.516,.072,coal],
        [s*.645,.092,.501,.068,0xffcb37],[s*.67,.121,.359,.017,0xeba43e]],8,.81)
    }
  },'lit');
  const jaw=skin(({shell})=>{
    shell([[.042,-.144,.422,.157,fir],[.293,-.218,.461,.189,fern],
      [.548,-.264,.404,.156,fern],[.863,-.264,.357,.14,fern],[1.095,-.252,.39,.123,fern],
      [1.319,-.234,.306,.072,fir]],12,chin,.76);
    shell([[.369,-.162,.45,.074,0x2a1817],[.626,-.188,.423,.064,0x2a1817],
      [1.139,-.161,.412,.068,0x321f1d],[1.354,-.153,.265,.042,0x341e19]],10,0x301816,.67)
  });
  // Four weight-bearing limbs. The elbows fold back and hocks point forward.
  const feet=[false,true].map(rear=>skin(({sweep})=>{
    const d=rear?1:-1;
    sweep([[0,.19,-.12*d,.164,fir],[0,.016,-.046*d,rear?.347:.291,fern],
      [0,-.214,.073*d,rear?.309:.252,fern],[0,-.396,.207*d,.194,fir]],8,1.27);
    sweep([[0,-.329,.182*d,.166,fir],[0,-.51,.123*d,.18,fern],
      [0,-.72,-.12*d,.113,fern],[0,-.884,.016,.096,deep]],7);
    sweep([[0,-.82,-.075,.093,fir],[0,-.889,.024,.17,fir],
      [0,-.898,.177,.147,horn],[0,-.944,.267,.071,horn]],7,.58);
    for(let i=-1;i<=1;i++)sweep([[i*.084,-.869,.116,.068,horn],
      [i*.126,-.868,.218,.057,0x979065],[i*.168,-.968,.356-abs(i)*.054,.003,bone]],5)
  }));
  // The tail is a single tapered hide. Each section shares edges with the next
  // even when Lintvern banks hard or changes direction during a climb.
  const tail=skin(({shell,sweep})=>{
    const rows=[];
    for(let i=0;i<17;i++){
      const u=i/16,r=.046+.442*(1-u)**1.43;
      rows.unshift([-1.465-4.1*u,0,r*.98,r,u<.55?fern:fir]);
      if(i<14&&i>0){
        const z=-1.465-4.1*u,h=r*.87;
        sweep([[0,h,z,r*.31,fir],[0,h+r*.334,z-.114,r*.249,fern],
          [0,h+r*.539,z-.296,.005,u<.4?moss:leaf]],5,1.08)
      }
    }
    shell(rows,10,chin);
    shell([[-6.319,.008,.01,.004,horn],[-5.957,0,.189,.067,fir],
      [-5.838,0,.218,.064,fern],[-5.695,0,.135,.052,fern],
      [-5.498,0,.052,.054,fir]],8,fir);
    sweep([[0,.018,-5.464,.046,fir],[0,.058,-5.897,.052,leaf],
      [0,.013,-6.315,.004,horn]],5)
  });
  // CPU skinning. The weight table never changes. Each vertex needs only the
  // two adjacent rigid transforms, and lighting uses rotated rest normals.
  function rig(shape,count,weight){
    const g=shape[0].g,a=g.attributes.position,b=g.attributes.normal;
    const rest=a.array.slice(),norm=b.array.slice(),n=a.count;
    const joint=new Uint8Array(n),blend=new Float32Array(n);
    const bone=Array.from({length:count},()=>new T.Matrix4());
    const rot=new T.Object3D().rotation,pivot=new T.Vector3(),p=new T.Vector3(),arm=new T.Vector3();
    for(let j=0;j<n;j++){
      const w=max(0,min(count-1,weight(rest[3*j],rest[3*j+1],rest[3*j+2])));
      joint[j]=min(count-2,Math.floor(w));blend[j]=w-joint[j]
    }
    a.setUsage(T.DynamicDrawUsage);b.setUsage(T.DynamicDrawUsage);
    function rotate(j,x,y,z,rx,ry,rz){
      pivot.set(x,y,z);
      p.copy(pivot).applyMatrix4(bone[j-1]);
      const m=bone[j].makeRotationFromEuler(rot.set(rx,ry,rz,'YXZ'));
      m.setPosition(p.sub(arm.copy(pivot).applyMatrix4(m)))
    }
    function draw(mat,fold=0){
      const pts=a.array,ns=b.array;
      for(let j=0;j<n;j++){
        const i=j*3,r=joint[j],v=blend[j],u=1-v;
        const A=bone[r].elements,B=bone[r+1].elements;
        const x=rest[i],y=rest[i+1],z=rest[i+2],nx=norm[i],ny=norm[i+1],nz=norm[i+2];
        for(let c=0;c<3;c++){
          const dx=A[c]*u+B[c]*v,dy=A[c+4]*u+B[c+4]*v,dz=A[c+8]*u+B[c+8]*v;
          pts[i+c]=x*dx+y*dy+z*dz+A[c+12]*u+B[c+12]*v;
          ns[i+c]=nx*dx+ny*dy+nz*dz
        }
        if(fold)pts[i]+=fold*max(0,1.91-z)*ease(1.19,3.54,abs(x))*.463
      }
      a.needsUpdate=b.needsUpdate=true;
      put(shape,mat)
    }
    return {rotate,draw}
  }
  const rudder=rig(tail,13,(_,h,z)=>(-z-1.465)*12/4.1);
  // Scapula, elbow, high carpal joint and a fan of long, recurved fingers.
  // The leading edge is a muscular spar. Each triangular web has continuous
  // camber and a scalloped trailing edge drawn in toward the wrist.
  const S=[.545,.179,.913],E=[1.776,.332,.665],W=[2.825,.579,1.954],P=[4.594,.482,1.901];
  const end=[[6.674,.188,.441],[5.547,-.094,-1.69],[3.953,-.163,-2.61],
    [2.223,-.111,-2.716],[.516,-.038,-1.294]];
  K.materials.lintvern=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  const wings=sides.map(side=>{
    const shape=skin(({sweep,point,idx})=>{
      const finger=(a,r,c)=>[a[0]*side,a[1],a[2],r,c];
      const spar=(a,b,r,t,c1,c2,samples=6)=>{
        const rows=[];
        for(let j=0;j<=samples;j++)rows.push(finger(mix(a,b,j/samples),r+(t-r)*j/samples,j*2<samples?c1:c2));
        sweep(rows,6)
      };
      // Each fan starts at a single vertex. Web and ribs share exactly the
      // same attachment coordinates and have matching radial subdivisions.
      function web(hub,a,b,curve,n=8){
        const m=6,root=point(side*hub[0],hub[1],hub[2],fir);
        let row=0;
        function tri(i,j,k){if(side<0)idx.push(i,k,j);else idx.push(i,j,k)}
        for(let j=1;j<=m;j++){
          const g=j/m,prev=row;
          for(let i=0;i<=n;i++){
            const f=i/n,s=sin(f*pi),ease=g-curve*g*g*s;
            const p=mix(hub,mix(a,b,f),ease);
            const arched=(.183*sin(pi*g)-(curve?.066:0)*g*g)*s;
            const vein=.034*cos(6*pi*f)*(curve?g:sin(pi*g))*s;
            const tone=j===m?0x2a5137:i===0||i===n?0x244d37:j===1?0x2d5537:j===2?0x477145:j===3?0x598451:j===4?0x6a9258:0x789964;
            const k=point(side*p[0],p[1]+arched+vein,p[2],tone,1-.092*cos(f*6*pi));
            if(!i){row=k;continue}
            if(j===1)tri(root,k-1,k);
            else {tri(prev+i-1,k-1,k);tri(prev+i-1,k,prev+i)}
          }
        }
      }
      web(W,P,end[0],0,6);
      for(let i=0;i<4;i++)web(W,end[i],end[i+1],[.113,.121,.133,.16][i]);
      web(W,end[4],E,0,6);web(E,end[4],S,0,5);
      spar(S,E,.259,.189,fern,fir,5);
      spar(E,W,.169,.148,fern,fir);
      spar(W,P,.151,.093,fern,fir);
      spar(P,end[0],.089,.018,fir,deep);
      for(let i=0;i<5;i++)spar(W,end[i],i===0?.077:.067,.016,fir,deep);
      sweep([finger(mix(E,W,.81),.087,deep),finger(W,.179,fern),
        finger([2.94,.793,2.088],.117,horn),finger([2.99,.944,2.296],.056,0xa49567),
        finger([3.008,.985,2.435],.004,bone)],7);
      for(let i=0;i<4;i++){
        const p=end[i],q=mix(W,p,1.046);q[1]-=.078;
        sweep([finger(mix(W,p,.963),.041,fir),finger(p,.039,horn),finger(q,.002,bone)],5)
      }
    },'lintvern');
    return rig(shape,5,x=>{
      x=abs(x);
      return ease(.625,1.153,x)+ease(1.379,2.029,x)+ease(2.449,3.246,x)+ease(4.21,5.235,x)
    })
  });
  const base=new T.Object3D(),local=new T.Object3D(),mat=new T.Matrix4(),neckFrame=new T.Object3D();
  const pivot=new T.Vector3(0,.146,1.19),snout=new T.Vector3();
  function part(m,x,y,z,rx=0,ry=0,rz=0){
    local.position.set(x,y,z);local.rotation.set(rx,ry,rz,'YXZ');local.updateMatrix();
    put(m,mat.multiplyMatrices(base.matrix,local.matrix))
  }
  const bankLag=new Float32Array(13),pitchLag=new Float32Array(13);
  let prev=0,lastRide;
  return function draw(s,y,t,ground=-Infinity){
    const f=s.ride,w=t*4.49,rising=f.phase==='mount',landing=f.phase==='land';
    // Shallow turns and shorter strokes near the ground keep the tips clear.
    // Level the saddle before weight transfers to the legs on touchdown.
    const level=landing?1-ease(0,.57,f.t):1,high=ease(2.26,6.12,y-ground);
    const turn=f.turn*level,climb=f.climb*level;
    const bank=turn*(.13+.34*high)+(f.roll?f.hand*2*pi*ease(0,1,f.roll):0),dt=min(.09,max(0,t-prev));
    prev=t;
    if(lastRide!==f){bankLag.fill(0);pitchLag.fill(0);lastRide=f}
    for(let i=12;i>=0;i--){
      const k=1-Math.exp(-dt*(i?16:9));
      bankLag[i]+=((i?bankLag[i-1]:turn)-bankLag[i])*k;
      pitchLag[i]+=((i?pitchLag[i-1]:climb)-pitchLag[i])*k
    }
    const reveal=rising?ease(.72,1.43,f.t):1,land=landing?ease(.094,.66,f.t):0;
    const folded=landing?ease(.35,1.05,f.t):rising?1-ease(.74,1.91,f.t):0;
    const thrust=sat((f.speed||0)/14.4);
    const glide=.963*thrust*ease(-.27,.53,sin(.861*t))*(1-sat(abs(climb)))*(1-land);
    const beat=(1-glide)*(1-folded),hover=.84+.16*(1-thrust);
    const pulse=.116*sin(w-1.68)*beat+.022*sin(t*2.08)*(1-land);
    const squash=landing?.063*sin(pi*ease(.604,.91,f.t)):0;
    base.scale.setScalar(max(.004,reveal*(landing?1-ease(1.11,1.265,f.t):1)));
    base.position.set(s.x/32,y+pulse-squash,s.y/32);
    base.rotation.set(-climb*.174+.029*cos(w)*beat,pi/2-s.dir,bank,'YXZ');base.updateMatrix();
    put(body,base.matrix);
    for(const i of sides){
      const tuck=(1-land)*(.91+.268*thrust+.065*sin(w-.58));
      part(feet[0],.677*i,-.168,.876,tuck,.086*i,-.073*i);
      part(feet[1],.62*i,-.162,-1.062,tuck+.268*(1-land),-.082*i,-.09*i)
    }
    const nod=.014+thrust*.079-.129*climb+.019*sin(w-.56)*beat-.12*land;
    const yaw=-.336*turn+.037*sin(t*1.72);
    neckFrame.rotation.set(nod,yaw,-.084*turn,'YXZ');
    neckFrame.position.copy(pivot).applyQuaternion(neckFrame.quaternion).negate().add(pivot);
    neckFrame.updateMatrix();put(neck,mat.multiplyMatrices(base.matrix,neckFrame.matrix));
    snout.set(0,.273,2.567).applyMatrix4(neckFrame.matrix);
    const pitch=.047+.033*thrust-.224*climb-.031*cos(w)*beat+.018*sin(w-.56);
    const gazeYaw=yaw-.245*turn+.027*sin(t*2.41),tilt=-.258*turn;
    part(head,snout.x,snout.y,snout.z,pitch,gazeYaw,tilt);
    part(gaze,snout.x,snout.y,snout.z,pitch,gazeYaw,tilt);
    part(jaw,snout.x,snout.y,snout.z,pitch+.028+.019*sin(2.94*t)+.21*(1-reveal)+.095*land+.072*abs(climb),gazeYaw,tilt);
    for(let j=1;j<=12;j++){
      const u=j/12;
      const swing=(.084+.284*u)*sin(t*2.84-j*.369)+(.21+.841*u)*bankLag[j];
      const lift=(-.18+.243*u+(.108+.254*u)*sin(w-j*.437)-(.212+.224*u)*pitchLag[j])*(1-land)-land*.134;
      rudder.rotate(j,0,0,-1.465-4.1*(j-1)/12,lift,swing,0)
    }
    rudder.draw(base.matrix);
    for(let i=0;i<2;i++){
      const r=wings[i],d=sides[i],load=1-d*turn*.092;
      // Power stroke leads at the shoulder. The forearm follows and the long
      // fingers roll into the wind last. On the ground the wrist sweeps aft.
      const power=beat*hover*load*(.422+.578*high);
      const flex=.178*(1-high)*(1-folded);
      r.rotate(1,S[0]*d,S[1],S[2],.062*sin(w+.33)*beat,
        d*(.083*cos(w)*beat+.52*folded),d*(.206+.59*sin(w)*power+.66*folded+flex*.38));
      r.rotate(2,E[0]*d,E[1],E[2],-.091*cos(w-.68)*beat-.184*folded,
        d*(.042+.093*cos(w-.28)*beat-.059*folded),d*(.089+.686*sin(w-.48)*power+.552*folded+flex*.62));
      r.rotate(3,W[0]*d,W[1],W[2],.175*cos(w-1.04)*beat-.051*glide-.164*folded,
        d*(.109*glide+.133*cos(w-.4)*beat+1.04*folded),d*(.021+.688*sin(w-1.047)*power-.173*folded+flex));
      r.rotate(4,P[0]*d,P[1],P[2],.241*cos(w-1.508)*beat-.067*glide-.195*folded,
        d*(.211*glide+.179*cos(w-.74)*beat+1.272*folded),d*(-.036+.708*sin(w-1.482)*power-.491*folded+flex));
      r.draw(base.matrix,d*folded)
    }
    return base
  }
};
