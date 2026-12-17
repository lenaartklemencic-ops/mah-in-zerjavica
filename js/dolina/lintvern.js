// Lintvern • local +Z is forward. The rider and saddle share the torso transform.
// The skin is generated once. Flexing parts update their own vertices, so the
// depth and shadow passes always see the same pose as the colour pass.
Dolina.lintvern=function(K){
  const {T,pi,put,sat,ease}=K,{sin,cos,abs,min,max}=Math;
  const fir=0x124638,deep=0x0b2928,fern=0x268052,leaf=0x65a557,moss=0x85a961;
  const straw=0xa7a77b,chin=0x859560,horn=0x334538,bone=0xd4c59a,coal=0x101b19;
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
  // A deep rib cage narrowing to a tucked waist and low tail. The shoulder
  // plates lie against the body and continue into the wing's leading edge.
  const body=skin(({shell,sweep})=>{
    shell([[-2.08,.114,.221,.219,fir],[-1.8,.108,.299,.294,fir],
      [-1.46,.103,.38,.344,fern],[-1.12,.123,.414,.39,fern],
      [-.641,.165,.357,.397,fir],[-.32,.132,.376,.453,fir],
      [.012,.104,.414,.493,fern],[.361,.087,.455,.54,fern],
      [.728,.068,.526,.605,fern],[1.07,.069,.495,.572,fern],
      [1.315,.138,.37,.45,fern],[1.61,.251,.274,.296,fir]],16);
    for(const s of sides){
      sweep([[s*.182,.093,-1.89,.089,fir],[s*.288,.114,-1.55,.173,fern],
        [s*.313,.079,-1.151,.235,fern],[s*.277,.014,-.875,.164,fir],
        [s*.207,.015,-.581,.054,fir]],9,1.35);
      sweep([[s*.291,.219,.009,.103,fir],[s*.385,.183,.47,.22,fern],
        [s*.397,.157,.857,.264,fern],[s*.351,.11,1.132,.174,fern],
        [s*.262,.193,1.441,.062,fir]],9,1.21);
      // A broken stripe along the shoulder and rear flank.
      for(let j=0;j<3;j++){
        const z=1.292-.16*j;
        sweep([[s*.232,.462,z,.085,fir],[s*.384,.504-.046*j,z-.149,.133,j?fern:leaf],
          [s*.474,.444-.046*j,z-.43,.088,fern],[s*.531,.38-.063*j,z-.715,.004,fir]],6,.48);
        sweep([[s*.217,.374,-.615-.153*j,.047,fir],[s*.363,.383-.053*j,-.884-.18*j,.097,fern],
          [s*.465,.259-.062*j,-1.391-.18*j,.004,leaf]],6,.49)
      }
      sweep([[s*.317,.595,-.289,.046,0x483223],[s*.423,.24,-.218,.055,0x392820],
        [s*.358,-.189,-.151,.052,0x392820],[s*.183,-.329,-.09,.042,0x483223]],5);
      sweep([[s*.231,.731,.367,.026,0x523924],[s*.391,.564,.846,.021,0x523825],
        [s*.237,.408,1.365,.021,0x503824]],5)
    }
    shell([[-.59,.608,.276,.096,0x39261e],[-.459,.664,.368,.13,0x704433],
      [-.362,.641,.369,.115,0x543a2d],[.19,.637,.359,.099,0x432821],
      [.39,.69,.32,.129,0x764b32],[.445,.658,.245,.056,0x352420]],12,0x39261e,.74);
    for(const z of [-.47,.374])sweep([[-.329,.704,z,.019,0xd4a155],[0,.801,z,.019,0xb58a48],[.329,.704,z,.019,0xc39850]],5);
    // Fused dorsal keel behind the saddle.
    sweep([[0,.467,-.608,.063,fir],[0,.509,-.917,.117,fern],[0,.499,-1.215,.105,leaf],
      [0,.449,-1.497,.074,fern],[0,.317,-2.059,.024,fir]],5,1.45)
  });
  const neck=skin(({shell,sweep})=>{
    shell([[1.032,.121,.378,.469,fern],[1.312,.187,.351,.422,fern],
      [1.698,.265,.279,.351,fern],[2.033,.309,.237,.309,fern],
      [2.386,.35,.204,.264,fern],[2.722,.438,.194,.245,fern],
      [3.001,.512,.225,.236,fern],[3.212,.516,.251,.236,fir]],12,straw);
    for(let i=0;i<6;i++){
      const z=1.483+i*.292,y=.555+.052*Math.max(0,i-2);
      sweep([[0,y,z,.082,fir],[0,y+.142,z-.11,.058,fern],
        [0,y+.208+i*.014,z-.312-i*.025,.005,leaf]],5,2.1)
    }
    for(const s of sides)sweep([[s*.315,.335,1.331,.031,leaf],[s*.246,.354,1.841,.039,leaf],
      [s*.182,.415,2.407,.029,moss],[s*.225,.524,3.019,.005,leaf]],5)
  });
  // Long keeled muzzle and narrow brow. A single pair of backswept horns
  // follows the skull, dark at the base with pale weathered tips.
  const head=skin(({shell,sweep})=>{
    shell([[-.416,.016,.18,.18,fir],[-.251,.039,.316,.287,fern],
      [.026,.052,.394,.337,fern],[.314,.022,.339,.278,fern],[.494,-.012,.285,.205,fern],
      [.805,-.026,.218,.153,fir],[1.041,-.015,.227,.157,fern],[1.194,-.022,.18,.145,fern],
      [1.283,-.072,.125,.09,deep]],14,deep,.716);
    for(const s of sides){
      sweep([[s*.163,.21,.174,.124,fir],[s*.223,.255,-.071,.149,deep],
        [s*.289,.327,-.36,.1,horn],[s*.424,.411,-.764,.065,0x586952],
        [s*.51,.544,-1.058,.039,0x94997e],[s*.532,.696,-1.311,.003,bone]],8,.83);
      sweep([[s*.24,-.013,.366,.123,fir],[s*.328,-.036,.123,.149,fern],
        [s*.382,-.036,-.104,.094,fir],[s*.504,.019,-.571,.004,horn]],7,1.1);
      sweep([[s*.238,.028,.611,.032,deep],[s*.318,.081,.423,.082,coal],
        [s*.379,.103,.257,.099,deep],[s*.411,.124,.088,.048,fir]],8);
      sweep([[s*.216,.108,.633,.041,fir],[s*.312,.157,.415,.059,leaf],
        [s*.394,.223,.171,.09,fern],[s*.454,.276,-.024,.048,leaf],
        [s*.512,.351,-.325,.004,horn]],7,.79);
      sweep([[s*.213,-.056,.626,.037,fern],[s*.271,-.054,.412,.066,leaf],
        [s*.421,-.09,.088,.004,fern]],6,.79);
      sweep([[s*.147,.115,.891,.021,fern],[s*.158,.113,1.034,.046,coal],
        [s*.137,.089,1.162,.014,fir]],7,.63);
      for(let j=0;j<4;j++){
        const x=s*[.238,.217,.202,.193][j],z=.484+j*.187;
        sweep([[x,-.116,z,.026,bone],[x*1.014,-.174,z-.008,.021,0xe3d39e],
          [x*.963,-.207-(j===2?.061:0),z-.029,.002,bone]],5)
      }
    }
    sweep([[0,.303,-.133,.112,fir],[0,.373,.039,.099,leaf],[0,.282,.312,.095,fern],
      [0,.171,.521,.048,leaf],[0,.112,.874,.021,fir]],7,.53)
  });
  const gaze=skin(({sweep})=>{
    for(const s of sides){
      sweep([[s*.333,.068,.503,.009,0xffbb29],[s*.399,.078,.405,.048,0xffe953],
        [s*.411,.081,.391,.056,coal],[s*.423,.085,.365,.054,coal],
        [s*.432,.089,.349,.053,0xffe643],[s*.475,.115,.223,.012,0xffb52e]],8,.79)
    }
  },'lit');
  const jaw=skin(({shell})=>{
    shell([[.042,-.104,.249,.109,fir],[.293,-.158,.261,.115,fern],
      [.548,-.222,.247,.097,fern],[.863,-.217,.206,.078,fern],[1.095,-.205,.203,.068,fern],
      [1.241,-.189,.131,.042,fir]],12,chin,.76);
    shell([[.298,-.126,.243,.059,0x2a1817],[.626,-.143,.21,.043,0x2a1817],
      [1.069,-.138,.19,.039,0x321f1d],[1.19,-.137,.14,.026,0x341e19]],10,0x301816,.67)
  });
  // Lean forelegs, powerful rear hocks and three articulated toes. The knees
  // face the opposite way to the elbows and tuck under the flanks in flight.
  const feet=[false,true].map(rear=>skin(({sweep})=>{
    const d=rear?1:-1;
    sweep([[0,.249,-.078*d,.087,fir],[0,.092,-.041*d,rear?.201:.16,fern],
      [0,-.191,.046*d,rear?.174:.139,fern],[0,-.386,.207*d,.094,fir]],8,1.31);
    sweep([[0,-.329,.182*d,.095,fir],[0,-.51,.123*d,.094,fern],
      [0,-.72,-.101*d,.067,fern],[0,-.881,.017,.058,deep]],7);
    sweep([[0,-.82,-.075,.063,fir],[0,-.889,.024,.114,fir],
      [0,-.898,.174,.092,horn],[0,-.944,.267,.047,horn]],7,.58);
    for(let i=-1;i<=1;i++)sweep([[i*.047,-.879,.128,.043,horn],
      [i*.081,-.861,.237,.032,0x979065],[i*.117,-.978,.354-abs(i)*.047,.003,bone]],5)
  }));
  // The tail narrows into a swept pair of steering fins joined by a fine spine.
  const tail=skin(({shell,sweep})=>{
    const rows=[];
    for(let i=0;i<=20;i++){
      const u=i/20,r=.031+.276*(1-u)**1.39,z=-1.751-4.81*u;
      rows.unshift([z,.105-.111*u,r*.895,r,u<.68?fern:fir]);
      if(i<11&&i%2){
        const h=r*.9+.1-.11*u;
        sweep([[0,h,z,r*.248,fir],[0,h+r*.291,z-.142,r*.178,fern],
          [0,h+r*.326,z-.445,.005,leaf]],5,1.14)
      }
    }
    shell(rows,10,chin);
    for(const s of sides)sweep([[0,.006,-5.514,.039,fir],[s*.077,.026,-5.833,.108,leaf],
      [s*.119,-.011,-6.11,.146,fern],[s*.239,-.026,-6.417,.075,fir],
      [s*.382,-.037,-6.733,.003,deep]],6,.23);
    sweep([[0,.011,-5.434,.048,fir],[0,.031,-5.897,.057,leaf],
      [0,-.008,-6.323,.041,fern],[0,-.021,-6.97,.003,bone]],6,.873)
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
  const rudder=rig(tail,13,(_,h,z)=>(-z-1.751)*12/4.81);
  // Scapula, elbow, high carpal joint and a fan of long, recurved fingers.
  // The leading edge is a muscular spar. Each triangular web has continuous
  // camber and a scalloped trailing edge drawn in toward the wrist.
  const S=[.345,.209,.931],E=[1.525,.352,.497],W=[2.725,.66,2.284],P=[4.269,.571,1.877];
  const end=[[6.83,.061,-.653],[5.075,-.152,-2.163],[3.556,-.123,-2.767],
    [1.971,-.105,-2.573],[.308,.061,-1.286]];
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
            const tone=j===m?0x103d33:i===0||i===n?0x204c38:j===1?0x226044:j===2?0x3c7b4e:j===3?0x689351:j===4?0x84a85f:0x507e47;
            const k=point(side*p[0],p[1]+arched+vein,p[2],tone,1-.092*cos(f*6*pi));
            if(!i){row=k;continue}
            if(j===1)tri(root,k-1,k);
            else {tri(prev+i-1,k-1,k);tri(prev+i-1,k,prev+i)}
          }
        }
      }
      web(W,P,end[0],0,6);
      for(let i=0;i<4;i++)web(W,end[i],end[i+1],[.146,.167,.176,.24][i]);
      web(W,end[4],E,0,6);web(E,end[4],S,0,5);
      spar(S,E,.173,.121,fern,fir,5);
      spar(E,W,.121,.097,fern,fir);
      spar(W,P,.101,.063,fern,fir);
      spar(P,end[0],.068,.011,fir,deep);
      for(let i=0;i<5;i++)spar(W,end[i],i===0?.055:.043,.011,fir,deep);
      sweep([finger(mix(E,W,.81),.087,deep),finger(W,.121,fern),
        finger([2.792,.819,2.375],.078,horn),finger([2.864,.917,2.534],.041,0xa49567),
        finger([2.923,.946,2.684],.004,bone)],7);
      for(let i=0;i<4;i++){
        const p=end[i],q=mix(W,p,1.046);q[1]-=.078;
        sweep([finger(mix(W,p,.963),.041,fir),finger(p,.039,horn),finger(q,.002,bone)],5)
      }
    },'lintvern');
    return rig(shape,5,x=>{
      x=abs(x);
      return ease(.38,1.076,x)+ease(1.281,1.874,x)+ease(2.449,3.246,x)+ease(4.21,5.235,x)
    })
  });
  const base=new T.Object3D(),local=new T.Object3D(),mat=new T.Matrix4(),neckFrame=new T.Object3D();
  const pivot=new T.Vector3(0,.156,1.158),snout=new T.Vector3();
  function part(m,x,y,z,rx=0,ry=0,rz=0){
    local.position.set(x,y,z);local.rotation.set(rx,ry,rz,'YXZ');local.updateMatrix();
    put(m,mat.multiplyMatrices(base.matrix,local.matrix))
  }
  const bankLag=new Float32Array(13),pitchLag=new Float32Array(13);
  // Three flame tongues advect from the moving jaw, sharing one dynamic buffer.
  // A wider translucent envelope and drifting sparks fade into the sky.
  const hot=0xffef97,fireMaterial=K.materials.dragonFire=new T.MeshBasicMaterial({
    vertexColors:true,transparent:true,opacity:.38,side:T.DoubleSide,
    blending:T.AdditiveBlending,depthWrite:false,fog:false
  });
  fireMaterial.forceSinglePass=true;
  function plume(haze){
    const count=haze?1:3,steps=17,n=7;
    const mesh=skin(({point,idx})=>{
      for(let j=0;j<count;j++)for(let i=0;i<=steps;i++){
        const color=haze?0xff6917:j===0?i<6?hot:i<10?0xffbf34:i<15?0xff6821:0xdd3a13:i<9?0xffbc2b:0xf64414;
        for(let k=0;k<n;k++){
          const a=k*2*pi/n;
          const p=point(.1*cos(a),.1*sin(a),i,color,haze?1-i/(steps+1):.89+.14*cos(j+a));
          if(i){
            const q=k===n-1?p-n+1:p+1;
            idx.push(p-n,q-n,q,p-n,q,p)
          }
        }
      }
    },haze?'dragonFire':'lit');
    mesh[0].far=true;
    const v=mesh[0].g.attributes.position;
    v.setUsage(T.DynamicDrawUsage);
    return (power,t,turn)=>{
      let index=0;
      for(let j=0;j<count;j++)for(let i=0;i<=steps;i++){
        const u=i/steps,u2=u*u,phase=17*u-20*t+j*2.7;
        const x=u*(.216*sin(phase*.623)+turn*u*1.25+(j===0?0:j===1?.43:-.43));
        const y=u*(.176*cos(phase*.763)+.53*u+(j===0?0:j===1?.14:-.21));
        const z=u*(j?4.03+j*.51:6.25)*(1+.054*cos(3*u-11*t));
        const r=(.044+.38*sin(pi*u**1.42)+.074*u)*(1+.24*sin(phase))*
          (haze?1.75:j?.408:1)*(1-ease(.74,1.02,u));
        for(let k=0;k<n;k++){
          const a=k*2*pi/n,swell=r*(1+.17*sin(a*3+phase));
          v.setXYZ(index++,power*(x+swell*cos(a)),power*(y+swell*sin(a)),power*(z+.37*u2*sin(a+phase)))
        }
      }
      v.needsUpdate=true;
      put(mesh,mat)
    }
  }
  const fireCore=plume(false),fireGlow=plume(true),ember=new T.Vector3();
  base.muzzle=new T.Vector3();
  function exhale(power,t,turn){
    fireMaterial.opacity=.46*power;
    fireCore(power,t,turn);fireGlow(power,t,turn);
    for(let i=0;i<13;i++){
      const u=(i*.618+t*1.46)%1,r=.91*u*power,a=i*2.4+u;
      ember.set(r*sin(a)+turn*u*u,r*(cos(a)+u),u*power*6.66).applyMatrix4(mat);
      const size=(i%3?.18:1.55)*power*sin(pi*u);
      K.add(K.glow,ember.x,ember.y,ember.z,0,size,size,1,i%3?0xffcc61:0xff8234)
    }
  }
  let breathing=0,delay=4,breathSide=1;
  let prev=0,lastRide;
  return function draw(s,y,t,ground=-Infinity,effects=true){
    const f=s.ride,w=t*4.49,rising=f.phase==='mount',landing=f.phase==='land';
    // Shallow turns and shorter strokes near the ground keep the tips clear.
    // Level the saddle before weight transfers to the legs on touchdown.
    const level=landing?1-ease(0,.57,f.t):1,high=ease(2.26,6.12,y-ground);
    const turn=f.turn*level,climb=f.climb*level;
    const bank=turn*(.13+.34*high)+(f.roll?f.hand*2*pi*ease(0,1,f.roll):0),dt=min(.09,max(0,t-prev));
    prev=t;
    if(lastRide!==f){
      bankLag.fill(0);pitchLag.fill(0);lastRide=f;delay=4.2;breathing=0
    }
    // A little warning breath rolls the neck to one side. No damage, auto-aim
    // or gameplay side effects. Wait for clear air after a dive or a barrel roll.
    const canBreathe=effects&&f.phase==='fly'&&!f.roll&&y-ground>4;
    if(!canBreathe)breathing=0;
    else if(breathing>0){
      const was=breathing;
      breathing+=dt;
      if(was<.42&&breathing>=.42&&typeof GameAudio!=='undefined')GameAudio.play('dragonBreath');
      if(breathing>=1.94)breathing=0
    }else if((delay-=dt)<=0&&abs(climb)<.6&&abs(turn)<.76){
      breathing=.001;delay=15+5*sin(2.71*t)**2;
      breathSide=abs(turn)>.1?-Math.sign(turn):-breathSide
    }
    const flare=ease(0,.51,breathing)*(1-ease(1.33,1.94,breathing));
    const burn=base.flame=ease(.395,.693,breathing)*(1-ease(1.1,1.62,breathing));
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
      part(feet[0],.402*i,-.168,.853,tuck+.18*(1-land),.034*i,-.056*i);
      part(feet[1],.337*i,-.162,-1.243,tuck+.406*(1-land),-.029*i,-.065*i)
    }
    const nod=.042+thrust*.089-.124*climb+.019*sin(w-.56)*beat-.12*land-.129*flare;
    const yaw=-.317*turn+.036*sin(t*1.72)+.277*breathSide*flare;
    neckFrame.rotation.set(nod,yaw,-.084*turn,'YXZ');
    neckFrame.position.copy(pivot).applyQuaternion(neckFrame.quaternion).negate().add(pivot);
    neckFrame.updateMatrix();put(neck,mat.multiplyMatrices(base.matrix,neckFrame.matrix));
    snout.set(0,.493,3.151).applyMatrix4(neckFrame.matrix);
    const pitch=.039+.041*thrust-.224*climb-.031*cos(w)*beat+.018*sin(w-.56)-.173*flare;
    const gazeYaw=yaw-.225*turn+.027*sin(t*2.41)+breathSide*flare*(.261+.108*sin(breathing*4.7)),tilt=-.258*turn;
    part(head,snout.x,snout.y,snout.z,pitch,gazeYaw,tilt);
    part(gaze,snout.x,snout.y,snout.z,pitch,gazeYaw,tilt);
    part(jaw,snout.x,snout.y,snout.z,pitch+.028+.019*sin(2.94*t)+.21*(1-reveal)+.095*land+.072*abs(climb)+.392*flare,gazeYaw,tilt);
    if(burn>0){
      local.position.copy(snout);local.rotation.set(pitch,gazeYaw,tilt,'YXZ');
      local.updateMatrix();mat.multiplyMatrices(base.matrix,local.matrix);
      base.muzzle.set(0,-.294,1.141).applyMatrix4(mat);
      mat.setPosition(base.muzzle);
      exhale(burn,t,turn)
    }
    for(let j=1;j<=12;j++){
      const u=j/12;
      const swing=(.049+.233*u)*sin(t*2.31-j*.432)+(.227+.769*u)*bankLag[j];
      const lift=(-.156+.216*u+(.085+.237*u)*sin(w*.84-j*.468)-(.186+.202*u)*pitchLag[j])*(1-land)-land*.122;
      rudder.rotate(j,0,.1-.1*u,-1.751-4.81*(j-1)/12,lift,swing,0)
    }
    rudder.draw(base.matrix);
    for(let i=0;i<2;i++){
      const r=wings[i],d=sides[i],load=1-d*turn*.092;
      // Power stroke leads at the shoulder. The forearm follows and the long
      // fingers roll into the wind last. On the ground the wrist sweeps aft.
      const power=beat*hover*load*(.422+.578*high);
      const flex=.178*(1-high)*(1-folded);
      r.rotate(1,S[0]*d,S[1],S[2],.062*sin(w+.33)*beat,
        d*(.083*cos(w)*beat+.52*folded),d*(.288+.548*sin(w)*power+.57*folded+flex*.38));
      r.rotate(2,E[0]*d,E[1],E[2],-.091*cos(w-.68)*beat-.184*folded,
        d*(.042+.093*cos(w-.28)*beat-.059*folded),d*(.148+.644*sin(w-.48)*power+.468*folded+flex*.62));
      r.rotate(3,W[0]*d,W[1],W[2],.175*cos(w-1.04)*beat-.051*glide-.164*folded,
        d*(.109*glide+.133*cos(w-.4)*beat+1.04*folded),d*(.021+.688*sin(w-1.047)*power-.173*folded+flex));
      r.rotate(4,P[0]*d,P[1],P[2],.241*cos(w-1.508)*beat-.067*glide-.195*folded,
        d*(.211*glide+.179*cos(w-.74)*beat+1.272*folded),d*(-.036+.708*sin(w-1.482)*power-.491*folded+flex));
      r.draw(base.matrix,d*folded)
    }
    return base
  }
};
