// Shared construction and rendering tools. One world unit is one 32 px cell.
window.Dolina = {};
Dolina.kit = function (scene) {
  const T=THREE, V=T.Vector3, color=c=>new T.Color(c), pi=Math.PI;
  const rand=seed=>()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const sat=x=>Math.min(1,Math.max(0,x));
  const ease=(a,b,x)=>{const t=sat((x-a)/(b-a));return t*t*(3-2*t)};
  const loader=new T.TextureLoader(),maps={},materials={},time={value:0};
  function map(id) {
    if(!maps[id]){
      const size=id.endsWith('-n')?256:512;
      const tex=loader.load(window.mahEmbedded?.[id] || 'assets/materials/'+id+'.webp',loaded=>{
        // WebGL storage is immutable once uploaded. Reallocate if a replacement asset changes size.
        if(loaded.image.width!==size||loaded.image.height!==size){loaded.dispose();loaded.needsUpdate=true}
      },undefined,()=>console.warn('Material: '+id));
      // Stable albedo while the full image decodes, also on a slow first visit.
      const patch=document.createElement('canvas');patch.width=patch.height=size;
      const ctx=patch.getContext('2d');
      ctx.fillStyle=id.endsWith('-n')?'#8080ff':({meadow:'#675e34',trail:'#705237',slate:'#62594f',lime:'#d2bc9e',paving:'#8a7a68',bark:'#604b38'})[id]||'#a38b73';
      ctx.fillRect(0,0,size,size);tex.image=patch;tex.needsUpdate=true;
      tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=4;
      if(!id.endsWith('-n'))tex.colorSpace=T.SRGBColorSpace;
      maps[id]=tex;
    }
    return maps[id]
  }
  function paint(id,c=0xffffff,normal=false) {
    const p={vertexColors:true,color:c};
    if(id)p.map=map(id);
    if(normal){p.normalMap=map(id+'-n');p.normalScale=new T.Vector2(.65,.65)}
    return new T.MeshLambertMaterial(p)
  }
  materials.plain=paint();
  for(const key of ['wood','stone','slate','tile','reed','cliff','bark','lime','paving']){
    materials[key]=paint(key,0xffffff,['wood','slate','reed','stone','cliff'].includes(key));
  }
  materials.lit=new T.MeshBasicMaterial({vertexColors:true});
  materials.metal=new T.MeshStandardMaterial({roughness:.32,metalness:.48,vertexColors:true});
  // A soft sky rim keeps metal readable even when the sun is behind the actor.
  materials.metal.onBeforeCompile=s=>{
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float edge = pow(1.0-clamp(dot(normal,normalize(vViewPosition)),0.0,1.0),3.);
      vec3 r=reflect(-normalize(vViewPosition),normal);
      float horizon=dot(mat3(viewMatrix)*vec3(0.,1.,0.),r);
      vec3 shine=mix(vec3(.067,.043,.024),vec3(.31,.43,.58),smoothstep(-.16,.11,horizon));
      shine+=vec3(.68,.56,.4)*pow(max(0.,1.-abs(horizon-.115)),13.);
      outgoingLight += diffuseColor.rgb*shine*.76 + vec3(.27,.29,.34)*edge;
      #include <opaque_fragment>`)
  };
  function canvas(w,h,draw) {
    const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
  }
  const fade=canvas(64,64,c=>{const g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.38,'#ffffff8a');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,64,64)});
  materials.shade=new T.MeshBasicMaterial({color:0x15120c,map:fade,transparent:true,opacity:.83,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
  materials.glow=new T.MeshBasicMaterial({color:0xff9a34,map:fade,transparent:true,opacity:.47,blending:T.AdditiveBlending,depthWrite:false,side:T.DoubleSide});
  // Combine parts of a model once, then instance visible copies across the valley.
  const box=new T.BoxGeometry(),ball=new T.SphereGeometry(.5,10,7),plane=new T.PlaneGeometry(),poly=new T.IcosahedronGeometry(.5,1);
  // Match mesh density to the size of the detail, including buttons and rivets.
  const bead=new T.SphereGeometry(.5,6,4),pebble=new T.IcosahedronGeometry(.5,0);
  const pin=new T.SphereGeometry(.5,5,3),oval=new T.SphereGeometry(.5,8,5);
  function model(build) {
    const lists=new Map(),tmp=new T.Object3D();
    function part(shape,m,col,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0,u=1,v=1){
      // Keep shared vertices for spheres, boxes and tubes. All parts need indices for merging.
      const g=shape.clone();
      if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
      tmp.position.set(x,y,z);tmp.scale.set(w,h,d);
      if(rx instanceof T.Quaternion)tmp.quaternion.copy(rx);
      else tmp.rotation.set(rx,ry,rz,'YXZ');
      tmp.updateMatrix();g.applyMatrix4(tmp.matrix);
      const n=g.attributes.position.count,cc=color(col),rgb=new Float32Array(3*n);
      for(let i=0;i<n;i++)cc.toArray(rgb,i*3);
      g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
      const uv=g.attributes.uv;
      if(u!==1||v!==1)for(let i=0;i<n;i++)uv.setXY(i,uv.getX(i)*u,uv.getY(i)*v);
      if(!lists.has(m))lists.set(m,[]);lists.get(m).push(g);
    }
    const b=(...a)=>part(box,...a);
    const s=(...a)=>{
      const size=Math.max(a[5],a[6],a[7]);
      part(size<.133?pin:size<.26?bead:size<.57?oval:ball,...a)
    };
    const rock=(...a)=>part(Math.max(a[5],a[6],a[7])<.51?pebble:poly,...a);
    function pole(m,c,x,y,z,r,top,h,n=9,rx=0,ry=0,rz=0){part(new T.CylinderGeometry(top,r,h,n),m,c,x,y,z,1,1,1,rx,ry,rz)}
    function line(m,c,a,b,r,t=r,n=6){
      const start=new V(...a),end=new V(...b),mid=start.clone().lerp(end,.5),dir=end.sub(start);
      const fine=Math.max(r,t)<.075;
      const shape=new T.CylinderGeometry(t,r,dir.length(),fine?Math.min(n,5):n,1,fine);
      part(shape,m,c,mid.x,mid.y,mid.z,1,1,1,new T.Quaternion().setFromUnitVectors(up,dir.normalize()))
    }
    build({b,s,rock,pole,line,part,plane});
    return [...lists].map(([m,gs])=>{
      const g=gs.length===1?gs[0]:T.mergeGeometries(gs);
      if(!g||!materials[m])throw Error('Model '+m);
      return {g,m}
    })
  }
  // A cutout for roofs and trunks must never cut through a passer-by's head.
  function character(build){
    const group=model(build);
    for(const entry of group){
      const key='actor.'+entry.m;
      if(!materials[key]){
        const source=materials[entry.m];
        if(['plain','wood','metal','lit'].includes(entry.m)){
          const mat=materials[key]=source.clone();
          mat.onBeforeCompile=source.onBeforeCompile;
          mat.customProgramCacheKey=source.customProgramCacheKey
        }else materials[key]=source
      }
      entry.m=key
    }
    return group
  }
  const shade=model(({part,plane})=>part(plane,'shade',0xffffff,0,.025,0,1,1,1,-pi/2));
  const glow=model(({part,plane})=>part(plane,'glow',0xffffff,0,0,0));
  // Cut a feathered window through foreground fragments only. A roof or a tree
  // stays in place at the sides of the screen as the player turns past it.
  const viewDepth={value:0},cutRadius={value:1};
  const patched=new WeakSet();
  function reveal(m){
    if(patched.has(m))return;
    patched.add(m);
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-foreground';
    m.onBeforeCompile=function(s,r){
      compile.call(this,s,r);s.uniforms.heroDepth=viewDepth;s.uniforms.cutRadius=cutRadius;
      s.vertexShader='varying vec3 frontPos;\n'+s.vertexShader.replace('#include <project_vertex>',`
        #include <project_vertex>
        frontPos=vec3(gl_Position.xy,-mvPosition.z);
      `);
      s.fragmentShader='varying vec3 frontPos; uniform float heroDepth,cutRadius;\n'+s.fragmentShader.replace('#include <clipping_planes_fragment>',`
        #include <clipping_planes_fragment>
        if(heroDepth>0. && frontPos.z<heroDepth){
          float radius=length(frontPos.xy)/max(.01,frontPos.z*cutRadius);
          float nearEye=1.-smoothstep(.85,min(3.2,heroDepth),frontPos.z);
          float dissolve=max(nearEye,1.-smoothstep(.55,.74,radius));
          float pattern=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
          if(pattern<dissolve)discard;
        }
      `)
    }
  }
  const batches=new Map(),tmp=new T.Object3D(),tmpC=new T.Color(),up=new V(0,1,0);
  function begin(){for(const b of batches.values())b.n=0}
  function add(shape,x,y,z,angle=0,size=1,sy=size,sz=size,tint=0xffffff,rx=0,rz=0) {
    tmp.position.set(x,y,z);tmp.scale.set(size,sy,sz);tmp.rotation.set(rx,angle,rz,'YXZ');tmp.updateMatrix();
    put(shape,tmp.matrix,tint)
  }
  function put(shape,matrix,tint=0xffffff){
    for(const entry of shape){
      let b=batches.get(entry);
      if(!b){b={n:0,cap:0};batches.set(entry,b)}
      if(b.n===b.cap){
        const prev=b.mesh;b.cap=Math.max(8,b.cap*2);
        if(!entry.m.startsWith('actor.')&&!['glow','moon','shade','trace','lintvern','grass','flower','field'].includes(entry.m))reveal(materials[entry.m]);
        const mesh=new T.InstancedMesh(entry.g,materials[entry.m],b.cap);
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        mesh.setColorAt(0,tmpC.set(0xffffff));
        mesh.instanceColor.setUsage(T.DynamicDrawUsage);
        if(prev){
          mesh.instanceMatrix.array.set(prev.instanceMatrix.array);
          mesh.instanceColor.array.set(prev.instanceColor.array);
          scene.remove(prev);prev.dispose()
        }
        mesh.frustumCulled=false;
        if(!entry.far&&['wood','reed','tile','stone','slate','lime','glass','bark','cliff','pine','spray','leaf'].includes(entry.m))mesh.layers.enable(1);
        mesh.castShadow=!entry.far&&!['glow','shade','lit','actor.lit','actor.trace','flame','glass','trace','grass','field','flower','distant'].includes(entry.m);
        mesh.receiveShadow=!entry.far&&!['glow','shade','lit','actor.lit','actor.trace','flame','glass','trace'].includes(entry.m);
        b.mesh=mesh;scene.add(mesh)
      }
      const i=b.n++,mesh=b.mesh;
      // Camera rotation often leaves a whole batch of static props in exactly the same order.
      const data=mesh.instanceMatrix.array,values=matrix.elements;
      if(mesh.moved)mesh.setMatrixAt(i,matrix);
      else for(let j=0;j<16;j++)if(data[16*i+j]!==Math.fround(values[j])){
        mesh.setMatrixAt(i,matrix);mesh.moved=true;break
      }
      const old=mesh.instanceColor.array,k=3*i;
      tmpC.set(tint);
      if(old[k]!==Math.fround(tmpC.r)||old[k+1]!==Math.fround(tmpC.g)||old[k+2]!==Math.fround(tmpC.b)){
        mesh.setColorAt(i,tmpC);mesh.recolour=true
      }
    }
  }
  function end(){
    for(const {mesh,n} of batches.values()){
      mesh.visible=n>0;mesh.count=n;
      if(!n)continue;
      const m=mesh.instanceMatrix,c=mesh.instanceColor;
      if(mesh.moved){
        m.clearUpdateRanges();m.addUpdateRange(0,n*16);m.needsUpdate=true;mesh.moved=false
      }
      if(mesh.recolour){
        c.clearUpdateRanges();c.addUpdateRange(0,n*3);c.needsUpdate=true;mesh.recolour=false
      }
    }
  }
  function dispose(){
    for(const [entry,{mesh}] of batches){entry.g.dispose();mesh.dispose()}
    for(const m of new Set(Object.values(materials))){m.map?.dispose();m.dispose()}
    for(const t of Object.values(maps))t.dispose()
  }
  return {T,V,pi,sat,ease,rand,color,model,character,add,put,begin,end,dispose,shade,glow,materials,viewDepth,cutRadius,map,time,canvas,up,fade}
};
