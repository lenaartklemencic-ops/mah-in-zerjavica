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
      tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.anisotropy=id.endsWith('-n')?2:8;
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
  const shade=model(({part,plane})=>part(plane,'shade',0xffffff,0,.025,0,1,1,1,-pi/2));
  const glow=model(({part,plane})=>part(plane,'glow',0xffffff,0,0,0));
  const batches=new Map(),tmp=new T.Object3D(),tmpC=new T.Color(),up=new V(0,1,0);
  // Geometry is shared. Only transitional trees use a small pool of translucent materials.
  const fades=new WeakMap();
  function fadeModel(shape,f){
    if(f>=.98)return shape;
    const k=Math.max(1,Math.min(5,Math.round(f*6)));
    if(!fades.has(shape))fades.set(shape,[]);
    const rows=fades.get(shape);
    return rows[k]??=shape.map(({g,m})=>{
      const key=m+'fade'+k;
      if(!materials[key]){
        const a=materials[m],b=a.clone();b.onBeforeCompile=a.onBeforeCompile;b.customProgramCacheKey=()=>a.customProgramCacheKey()+'-fade';
        if(treated.has(a))treated.add(b);
        b.transparent=true;b.opacity=a.opacity*k/6;b.alphaTest=Math.min(a.alphaTest,.042);b.depthWrite=false;b.forceSinglePass=true;
        materials[key]=b
      }
      return {g,m:key,far:true}
    })
  }
  // Fold distant geometry into the same haze as the ground *before* range culling.
  // Compute horizontal distance per vertex so a wide field of view has no visible corners.
  const horizon={value:44},treated=new WeakSet();
  function aerial(m){
    if(treated.has(m)||!m.fog)return m;
    treated.add(m);
    const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
    m.customProgramCacheKey=()=>key+'-aerial';
    m.onBeforeCompile=function(s,r){
      compile.call(this,s,r);
      s.uniforms.horizon=horizon;
      s.vertexShader='varying float vHaze,vFlight;uniform float horizon;\n'+s.vertexShader.replace('#include <fog_vertex>',`
        #include <fog_vertex>
        vec4 groundPos=vec4(transformed,1.);
        #ifdef USE_INSTANCING
          groundPos=instanceMatrix*groundPos;
        #endif
        float span=length((modelMatrix*groundPos).xz-cameraPosition.xz);
        // In the air objects dissolve into the real foothills, not a fog-coloured disc.
        vHaze=smoothstep(horizon*.83,horizon+1.5,span);
        vFlight=horizon>64.&&horizon<230.?1.:0.;`);
      // Additive lights fade to black, otherwise the fog itself lights distant windows.
      if(m===materials.glow){
        s.fragmentShader='varying float vHaze;\n'+s.fragmentShader.replace('#include <fog_fragment>','gl_FragColor.rgb*=1.-vHaze;');
        return
      }
      s.fragmentShader='varying float vHaze,vFlight;\n'+s.fragmentShader.replace('#include <fog_fragment>',`
        #ifdef USE_FOG
          if(vFlight>.5){
            // Fine, stationary coverage at the very edge of the draw range only.
            if(vHaze>0.&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))<vHaze)discard;
          }else{
            #include <fog_fragment>
            gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,vHaze);
          }
        #endif`)
    };
    return m
  }
  const staticCopies=new WeakMap();
  function unshadowed(shape){
    let copy=staticCopies.get(shape);
    if(!copy){copy=shape.map(e=>({...e,far:true}));staticCopies.set(shape,copy)}
    return copy
  }
  function begin(){for(const b of batches.values())b.n=0}
  function add(shape,x,y,z,angle=0,size=1,sy=size,sz=size,tint=0xffffff,rx=0,rz=0) {
    // A soft halo should never turn edge-on. Leave projected pools on the ground.
    if(shape===glow&&api.eye&&!rx&&!rz){
      const dx=api.eye.x-x,dy=api.eye.y-y,dz=api.eye.z-z,r=Math.hypot(dx,dz),d=Math.hypot(r,dy);
      if(d<.085)return;
      const f=Math.min(.14,.071*size,.14*d)/d;
      x+=dx*f;y+=dy*f;z+=dz*f;
      angle=Math.atan2(dx,dz);rx=-Math.atan2(dy,r)
    }
    if(!rx&&!rz){
      const c=Math.cos(angle),s=Math.sin(angle);
      tmp.matrix.set(c*size,0,s*sz,x, 0,sy,0,y, -s*size,0,c*sz,z, 0,0,0,1)
    }else{
      tmp.position.set(x,y,z);tmp.scale.set(size,sy,sz);tmp.rotation.set(rx,angle,rz,'YXZ');tmp.updateMatrix()
    }
    put(shape,tmp.matrix,tint)
  }
  function put(shape,matrix,tint=0xffffff){
    if(api.actorFade<.98){
      if(api.actorFade<.08)return;
      shape=fadeModel(shape,api.actorFade)
    }
    for(const entry of shape){
      let b=batches.get(entry);
      if(!b){b={n:0,cap:0};batches.set(entry,b)}
      if(b.n===b.cap){
        const prev=b.mesh;b.cap=Math.max(8,b.cap*2);
        const mesh=new T.InstancedMesh(entry.g,aerial(materials[entry.m]),b.cap);
        mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        mesh.setColorAt(0,tmpC.set(0xffffff));
        mesh.instanceColor.setUsage(T.DynamicDrawUsage);
        if(prev){
          mesh.instanceMatrix.array.set(prev.instanceMatrix.array);
          mesh.instanceColor.array.set(prev.instanceColor.array);
          scene.remove(prev);prev.dispose()
        }
        mesh.frustumCulled=false;
        mesh.renderOrder=materials[entry.m].alphaTest>0?2:0;
        if(!entry.far&&['wood','reed','tile','stone','slate','lime','glass','bark','cliff','pine','spray','leaf'].includes(entry.m))mesh.layers.enable(1);
        mesh.castShadow=!entry.far&&!['glow','shade','lit','flame','glass','trace','grass','field','flower','distant'].includes(entry.m);
        mesh.receiveShadow=!entry.far&&!['glow','shade','lit','flame','glass','trace'].includes(entry.m);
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
    for(const m of Object.values(materials)){m.map?.dispose();m.dispose()}
    for(const t of Object.values(maps))t.dispose()
  }
  const api={actorFade:1,T,V,pi,sat,ease,rand,color,model,fadeModel,unshadowed,aerial,horizon,add,put,begin,end,dispose,shade,glow,materials,map,time,canvas,up,fade};return api
};
