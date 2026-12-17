// Smooth centre lines shared by the path material, cleared planting corridors and both maps.
Dolina.paths=(()=>{
  const routes=[
    [[6,49.5],[14,50],[23,49.5],[30,49.4],[39,49.6],[48,49.5],[55,49.5],[62,49.5],[71,50.4],[82,49],[92,47.9],[100,49.6],[110,49.5],[125,50.2],[138,48.3],[151,49.5],[169,49.3],[178,49.6]],
    [[16,46],[15.4,49.7],[16.4,53],[17.9,57.3],[16.8,62.2]],
    [[16.4,53],[21,54],[25,53.8],[29,55.1],[34,55.2],[38,54.7],[44,56.9],[46,57.6]],
    [[44.6,39.2],[44.2,45.4],[44.6,49.4],[43.5,53],[45,57.8],[46.3,61],[46,64.7],[45.1,66.1],[41.4,71],[44.7,74.9],[51,74.5],[56,74.5],[62,74.1]],
    [[82,16.9],[81,24],[83.3,30],[81,39],[82,49]],
    [[100,43],[99.7,46],[100,49.6]],[[110,49.5],[108.4,54],[110,57.1],[116,57.8],[123,56.8]],
    [[62,49.5],[63,55],[62.1,66],[62,74.1],[63.2,83.5],[62.2,89.3],[62.9,93.7],[61.3,101.2],[63.3,109],[62,115]],
    [[58.6,94],[62.9,93.7],[66,94.9],[72,93]],
    [[146,35],[154,35.9],[161.5,34.4],[169,35.7],[181,35.1],[188,35.9]],
    [[169,35.7],[170.8,42],[169,49.3]],[[150,46],[151,49.5],[149.8,54],[151,58]],
    [[76.6,17.8],[79,18.9],[82,18.8],[86.6,18.2],[90.8,14.4]],
    [[90.8,14.4,7.23],[91,12.4,8.52],[91,11,9.42],[91,10.3,9.42]],
    [[76.5,23],[79,22.3],[81.3,21.6],[85,21.9],[87,23.2],[90.6,23.4]],
    [[90.6,23.4,7.1],[100,25,5.1],[110,27,3.7],[119,25,5.9],[128,23,9.3],[134,17,14.1],[141,16,16.9],[149,19,12.4],[157,26,4.2]],
    [[90.8,14.4,7.23],[93.5,17.4,9.57],[98,19.65,12.48],[103.2,17.5,15.77],
      [103.3,15.6,16.79],[99.9,14.9,18.45],[95.7,14.4,20.23],[96.2,11.9,21.14],[99.96,10.6,22.15]],
    [[151,58],[149.5,63.4],[153,68.6],[155,72.1],[153,78]],
    [[41.4,71],[34,77],[36,85],[30,92],[28,99],[22,104],[14,111],[16,121],[25,135],[35,140]],
    [[62,115],[75,125],[86,137],[106,142],[125,135],[128,113],[131,99],[130,88]],
    [[125,50.2],[132,54],[139,58],[139,65]],
    [[155,72.1],[148,79],[144,87],[137,90],[130,88]],
    [[188,35.9],[204,40],[219,53],[228,68],[240,72],[246,82],[248,92],[246,102],[238,107.1],[232,106],[219,124],[204,134],[189,141],[157,141],[125,135]]
  ];
  routes.push(...Dolina.east.paths,
    [[106,142],[109,150],[106,156],[112,159],[118,161],[125,194]],
    [[67,201],[61,203],[59,207]],
    [[128,23,9.3],[135,21,11.25],[140,23,11.25],[146,23,11.25],[150,22,10],[157,26,4.2]],
    [[344,100],[350,103],[357,106]],
    [[232,106],[238,107.1],[243,112],[248,116]],
    [[457,214],[462,215],[464,197]]);
  const bins=new Map(),lines=[],grades=new Map(),climbs=[];
  for(const [j,route] of routes.entries()){
    const points=[],radius=j===0?1.13:j===3?.92:.81;lines.push(points);
    if(route[0].length===3)climbs.push(points);
    for(let i=1;i<route.length;i++){
      const a=route[Math.max(i-2,0)],b=route[i-1],c=route[i],d=route[Math.min(i+1,route.length-1)];
      const steps=Math.ceil(Math.hypot(b[0]-c[0],b[1]-c[1])*2);
      for(let k=i===1?0:1;k<=steps;k++){
        const t=k/steps;
        const [x,z,h]=b.map((v,q)=>v+.5*t*(c[q]-a[q]+t*(2*a[q]-5*v+4*c[q]-d[q]+t*(3*v-a[q]-3*c[q]+d[q]))));
        points.push([x,z,h]);
        for(let u=Math.floor((x-2.6)/4);u<=Math.floor((x+2.6)/4);u++)for(let v=Math.floor((z-2.6)/4);v<=Math.floor((z+2.6)/4);v++){
          const key=u+160*v;
          if(!bins.has(key))bins.set(key,[]);
          bins.get(key).push(x,z,radius)
          if(h!==undefined){
            if(!grades.has(key))grades.set(key,[]);
            grades.get(key).push(x,z,h)
          }
        }
      }
    }
  }
  function distance(x,z){
    const pts=bins.get(Math.floor(x/4)+160*Math.floor(z/4));
    let nearest=12;
    if(pts)for(let i=0;i<pts.length;i+=3){
      const sq=(x-pts[i])**2+(z-pts[i+1])**2;
      if(sq<7)nearest=Math.min(nearest,Math.sqrt(sq)-pts[i+2])
    }
    return nearest
  }
  function ink(ctx,scale,dx,dz,border,fill,width){
    ctx.save();ctx.translate(dx,dz);ctx.lineCap=ctx.lineJoin='round';
    ctx.beginPath();
    for(const line of lines){
      ctx.moveTo(line[0][0]*scale,line[0][1]*scale);
      for(let j=2;j<line.length;j+=2)ctx.lineTo(line[j][0]*scale,line[j][1]*scale)
    }
    ctx.lineWidth=width;ctx.strokeStyle=border;ctx.stroke();
    ctx.lineWidth=width*.63;ctx.strokeStyle=fill;ctx.stroke();ctx.restore()
  }
  // Interpolate elevation along the very same switchbacks inked on both maps.
  // Blend into the existing rock faces outside the walking corridor.
  function grade(x,z,base){
    const pts=grades.get(Math.floor(x/4)+160*Math.floor(z/4));
    if(!pts)return base;
    let weight=0,total=0;
    for(let i=0;i<pts.length;i+=3){
      const sq=(x-pts[i])**2+(z-pts[i+1])**2;
      if(sq>=5.29)continue;
      const w=(1-sq/5.29)**6;
      weight+=w;total+=pts[i+2]*w
    }
    const f=Math.min(1,weight/.31);
    return weight?base+(total/weight-base)*f*f*(3-2*f):base
  }
  return {distance,ink,grade,climbs,lines}
})();
Dolina.land = function (K,G,scene) {
  const {T,V,rand,sat,ease,pi,model,add,materials,map,time,canvas,color,shade}=K;
  const {WW,WH,riverCenter}=G, {sin,cos,hypot,floor,abs,max,min}=Math;
  const wild=Dolina.wilds;
  const gates=G.bridges;
  const nearBridge=(x,z)=>gates.some(([cx,cz])=>abs(z-cz)<1.55 && abs(x-cx)<4.4);
  function shore(x,z){
    // The sea remains to the south. The other edges climb into the ranges beyond.
    const coast=min(WH-z,WW-x+max(0,187-z)*.72)-3.4-sin((x+z)*.16)*.7-sin((x-z)*.071)*1.15;
    return min(Dolina.east.pool(x,z),coast,abs(x-riverCenter(z)-.4)-2.15, Dolina.east.shore(x,z))
  }
  // One continuous ridge. A broad northern approach curls around two south-facing scarps.
  function ridgeHeight(x,z){
    if(x<3||x>57||z<17||z>43)return 0;
    const west=ease(27,15,x),east=ease(25,36,x),step=35+3*west;
    const face=z-step-.21*sin(x*.85);
    const summit=ease(9,3,abs(x-11))+ease(10,3,abs(x-41));
    const bank=ease(17,30,z)*ease(3,10,x)*ease(57,44,x);
    const rim=ease(5,1.4,face);
    return bank*((3.05+west*.68+east*.74)*rim+summit*(4.67+east*1.25)*ease(2.46,1.28,face))
  }
  function surfaceAt(x,z) {
    const d=shore(x,z), ridge=ease(37,13,z)*ease(60,77,x)*ease(126,101,x);
    const hills=.22*sin(x*.38+z*.27)+.14*sin(z*.51)+.12*cos(x*.73-z*.13)+.03*sin(z*2+x);
    const level=1-ease(0,6,max(0,10-x,x-52,41-z,z-65));
    const surface=ease(-1,1.8,d)*(.82+hills*(1-level*.87)+ridge*(1.9+1.2*sin(x*.33)+.45*sin(z*.77)))-.41;
    // Carry the river channel through the foot of Vranji vrh at a walkable grade.
    const bed=max(surface,min(.105,(d-.33)*.15));
    const base=bed+min(ridgeHeight(x,z),max(0,1.63*d-bed)),bog=wild.bog(x,z);
    if(bog)return base+(wild.mireLevel(x,z)-base)*bog;
    const ruins=ease(21,7.5,hypot(x-28,(z-99)*.92));
    if(ruins)return base+(13.6-base)*ruins;
    if(x>210)return Dolina.east.height(x,z,base);
    if(z>144&&x>142){
      const edge=ease(145,165,z)*ease(142,169,x)*ease(210,201,x);
      const mound=(u,v,r)=>ease(r,0,hypot(x-u,z-v));
      const bank=4.3*mound(170,165,18)+5.9*mound(190,176,14)+6.2*mound(176,216,17)+4.8*mound(204,231,15);
      const ground=base+edge*bank*(1-.82*ease(5,.25,Dolina.paths.distance(x,z)));
      const patio=(u,v,h)=>ground+(h-ground)*ease(5,2.2,max(abs(x-u),abs(z-v)));
      if(z<177)return patio(178,167.6,.79);
      if(z>205&&z<219)return patio(188,210.6,.96);
      if(z>220)return patio(209,227.6,.51);
      return ground
    }
    const mountain=wild.mountain(x,z,base);
    // A continuous shelf beneath the face, connected to the switchbacks on both sides.
    if(x>128&&x<154&&z>17&&z<33){
      const shelf=ease(17.2,20.4,z)*ease(33,26,z)*ease(128,133,x)*ease(154,148,x);
      return mountain+(11.25-mountain)*shelf
    }
    return mountain;
  }
  // One profile controls the channel bed and water strip at the karst spring.
  function savica(z){
    const t=sat((z-90)/9.5),bend=sin(pi*t);
    return {x:238+bend*(.72*cos(t*5.2)-.12),y:7.77+1.74*(1-t)+.13*sin(2*pi*t),
      w:.68+.56*ease(3,.6,abs(z-91.6))+.09*sin(pi*t*3)}
  }
  function height(x,z){
    let h=surfaceAt(x,z);
    if(abs(x-238)<6&&z>85&&z<101){
      const bed=savica(z),offset=abs(x-bed.x);
      const bank=ease(bed.w-.22,bed.w+.76,offset);
      const stone=bed.y-.27+bank*(1.12+.31*sin(x*3+z)) + 2.45*ease(91.4,88.8,z);
      const blend=ease(85,89,z)*ease(100.65,99.5,z)*ease(4.3,1.58,offset);
      h+=blend*(stone-h)
    }
    const edge=min(x,z,WW-x+max(0,z-176),WH-z+30);
    if(edge<5.4){
      const riverGap=ease(3.1,8.8,abs(x-riverCenter(z)));
      h+=ease(5.4,-5,edge)*(4.7+1.1*cos(x*.29)+sin(z*.42))*riverGap*ease(WH-5,WH-15,z)
    }
    return h
  }
  const ground=(x,z)=>nearBridge(x,z)?.51:height(x,z);
  function road(x,z){
    const u=x+sin(z*1.1)*.16+sin(z*4.9)*.055,v=z+sin(x*.7)*.15+cos(x*4.7)*.075;
    return ease(.43,-.29,Dolina.paths.distance(u,v))
  }
  // Bake one small atlas of canopy shade, roads and biomes in world coordinates.
  // Both meshes sample the same data. The lighting still follows the sky.
  const sheet=document.createElement('canvas');
  sheet.width=WW;sheet.height=WH;
  const brush=sheet.getContext('2d'),atlas=brush.createImageData(WW,WH),cells=atlas.data;
  const cover=new T.CanvasTexture(sheet);
  cover.flipY=false;
  for(let z=0,j=0;z<WH;z++)for(let x=0;x<WW;x++,j+=4){
    const u=x+.5,v=z+.5,track=Dolina.paths.distance(u,v);
    cells[j+1]=255*max(ease(.82,-.24,track),.36*ease(3,0,Dolina.east.city(u,v)));
    // Snow and bog do not overlap. Keep the final channel opaque on canvas.
    cells[j+2]=128+127*(wild.snow(u,v)-wild.bog(u,v));
    cells[j+3]=255
  }
  function paintForest(stands){
    for(let i=0;i<cells.length;i+=4)cells[i]=0;
    for(const group of stands.values())for(const {o,u,v,size} of group){
      if(o.type!=='tree'||o.snag||G.state.harvested[o.id])continue;
      const r=2.61*size;
      for(let z=max(0,floor(v-r));z<min(WH,v+r);z++)for(let x=max(0,floor(u-r));x<min(WW,u+r);x++){
        const a=1-((x+.5-u)**2+(z+.5-v)**2)/(r*r);
        if(a>0){
          const j=4*(z*WW+x);
          cells[j]+=Math.round((255-cells[j])*a*a)
        }
      }
    }
    brush.putImageData(atlas,0,0);
    cover.needsUpdate=true
  }
  // Detail distance changes with quality. Atmospheric perspective must not.
  // The valley, crowns and lake meet the same sky in every camera mode.
  const depthFade=`
    float valleyVeil(float d,float cloud){
      float thin=(.055+.16*cloud)*smoothstep(48.,111.,d);
      return mix(thin,1.,smoothstep(112.,188.,d));
    }`;
  const ranges=depthFade+`
    uniform vec3 ridgeKey,ridgeAir;
    uniform float ridgeHeat,ridgeDay,ridgeCloud,reach;
    uniform sampler2D cover;
    uniform vec2 valley;
    vec3 ridgeColour(vec3 site,vec3 norm){
      vec2 uv=site.xz/valley;
      vec3 mask=texture2D(cover,uv).rgb;
      mask.b=(mask.b*255.-128.)/127.;
      mask*=step(0.,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
      float ribs=sin(site.x*.94+site.z*.44+site.y*.29)*.57+sin(site.x*1.41-site.z*.8+site.y*.61)*.43;
      float slope=1.-clamp(norm.y,0.,1.);
      float stripe=sin(site.z*.17+site.x*.103+2.*sin(site.x*.102-site.z*.058));
      float pasture=smoothstep(-.8,1.,stripe+.64*sin(site.x*.26-site.z*.12)+ribs*.36);
      vec3 hill=mix(vec3(.065,.128,.045),vec3(.249,.248,.085),pasture);
      hill=mix(hill,vec3(.091,.085,.043),max(0.,-mask.b));
      float crag=smoothstep(.094,.455,slope+.042*ribs+.011*max(0.,site.y-4.));
      vec3 rock=mix(vec3(.097,.104,.121),vec3(.29,.262,.226),.48+.38*ribs+.11*stripe);
      hill=mix(hill,rock,crag);
      float snow=max(mask.b,smoothstep(13.,20.,site.y+3.1*ribs))* (1.-.91*crag);
      vec3 base=mix(hill,vec3(.775,.861,.92),snow);
      base=mix(base,vec3(.315,.245,.144),.73*mask.g);
      base*=mix(vec3(1.),vec3(.26,.41,.42),mask.r);
      float lit=smoothstep(-.14,.91,dot(norm,ridgeKey)+.095*ribs);
      vec3 sunTint=mix(vec3(.91,.935,.96),vec3(1.15,.62,.34),ridgeHeat);
      vec3 tint=mix(vec3(.12,.21,.38),vec3(.4,.5,.68)+sunTint*lit*(1.-ridgeCloud*.7),ridgeDay);
      return base*tint;
    }`;
  function lighting(){
    return {ridgeKey:skyUniforms.key,ridgeHeat:skyUniforms.heat,ridgeCloud:skyUniforms.cloud,
      cover:{value:cover},valley:{value:new T.Vector2(WW,WH)},ridgeDay:skyUniforms.day,ridgeAir:{value:scene.fog.color},reach:K.horizon}
  }
  function terrain(){
    // The blend masks and relief are shared by adjacent patches. No tile seams.
    const trail=map('trail');
    const mat=new T.MeshLambertMaterial({map:map('meadow'),vertexColors:true});
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{dirt:{value:trail},stone:{value:map('paving')},rocks:{value:map('cliff')}});
      s.vertexShader='attribute vec3 masks,zone; varying vec2 vZone; varying vec3 vMasks;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMasks=masks; vZone=zone.xy;');
      s.fragmentShader='uniform sampler2D dirt,stone,rocks; varying vec2 vZone; varying vec3 vMasks;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        vec3 meadow=texture2D(map,vMapUv).rgb;
        vec3 path=texture2D(dirt,vMapUv*1.36).rgb*vec3(2.5,2.1,1.68);
        vec3 stonePath=texture2D(stone,vMapUv*1.7).rgb;
        // Project cliff strata across each exposed side in metres. Ground UVs
        // alone stretch a single patch of colour across an entire escarpment.
        vec3 cliff=vec3(.39);
        if(vMasks.z>.005){
          vec3 weights=abs(landNormal);
          weights*=weights;weights*=weights;
          weights/=max(.001,weights.x+weights.y+weights.z);
          vec3 stoneUV=site*vec3(.357,.472,.357);
          stoneUV.y+=.23*sin(.47*site.x-.39*site.z)+.09*sin(site.z*1.37+.55*site.x);
          cliff=weights.x*texture2D(rocks,stoneUV.zy).rgb+
                weights.y*texture2D(rocks,stoneUV.xz).rgb+
                weights.z*texture2D(rocks,stoneUV.xy).rgb;
          float seam=.95+.083*sin(stoneUV.y*5.7+cliff.g*3.9);
          cliff*=seam;
        }
        float gravel=smoothstep(.15,.83,vMasks.x+.6*path.g-.07);
        vec3 ground=mix(meadow*vec3(.76,1.54,.79),mix(path,stonePath,vMasks.y),gravel);
        diffuseColor.rgb*=mix(ground,cliff*vec3(.84,.94,1.04),vMasks.z);
        // Fresh snow settles on upward faces, showing blue rock at the breaks.
      `).replace('#include <color_fragment>',`
        #include <color_fragment>
        float ice=vZone.x;
        float frost=smoothstep(.04,.62,ice);
        float crust=clamp(.65+.57*cliff.g+.17*path.g,.55,1.);
        vec3 snowColor=mix(vec3(.48,.62,.75),vec3(.88,.94,1.),smoothstep(.2,.94,ice))*crust;
        vec3 track=mix(snowColor,vec3(.29,.265,.215)*(.61+path.g),.77*gravel);
        diffuseColor.rgb=mix(diffuseColor.rgb,track,frost);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.236,.192,.142)*(.78+path.g),.64*gravel*min(1.,ice*3.));
        vec3 peat=mix(vec3(.091,.078,.041),vec3(.17,.18,.064),smoothstep(.04,.22,meadow.g));
        diffuseColor.rgb=mix(diffuseColor.rgb,peat*(.69+.87*path.g),vZone.y*.91);
      `);
      Object.assign(s.uniforms,lighting());
      s.vertexShader='uniform float reach; varying vec3 site,landNormal;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        // Flatten the last band onto the same triangles that continue to the skyline.
        float span=length(position.xz-cameraPosition.xz);
        transformed.y=mix(position.y,zone.z,smoothstep(.72*reach,reach-2.,span));
        site=transformed;landNormal=normal;`);
      s.fragmentShader='varying vec3 site,landNormal;\n'+ranges+s.fragmentShader.replace('#include <opaque_fragment>',`
        float span=length(site.xz-cameraPosition.xz);
        if(span>reach)discard;
        float beyond=smoothstep(.72*reach,reach-.5,span);
        if(beyond>0.){
          vec3 farColour=mix(ridgeColour(site,normalize(landNormal)),ridgeAir,valleyVeil(span,ridgeCloud));
          outgoingLight=mix(outgoingLight,farColour,beyond);
        }
        #include <opaque_fragment>`).replace('#include <fog_fragment>','')
    };
    const holder=new T.Group();scene.add(holder);
    // 16 x 16 tile bounding boxes keep off-screen valleys off the GPU.
    const ready=new Set();
    function patch(ox,oz){
      ready.add(oz*WW+ox);
      const sizeX=min(16,WW-ox),sizeZ=min(16,WH-oz);
      const geo=new T.PlaneGeometry(sizeX,sizeZ,sizeX*2,sizeZ*2).rotateX(-pi/2).translate(ox+sizeX/2,0,oz+sizeZ/2);
      const {position:p,uv}=geo.attributes,colors=[],masks=[],zones=[];
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),h=height(x,z),d=shore(x,z);
        const town=ease(3,0,Dolina.east.city(x,z));
        const square=Math.hypot((x-408)*.56,z-214)-7.7;
        const main=min(abs(x-408),abs(z-214));
        const paving=town?max(ease(1.8,0,square),ease(2.16,1.58,main),ease(.76,.15,Dolina.paths.distance(x,z))):0;
        const village=max(town*paving,ease(1,0,max((abs(x-41)-7)/3,(abs(z-53)-9)/3)));
        const alpine=wild.snow(x,z),bog=wild.bog(x,z);
        const steep=alpine||h>1.3?ease(.46,1.39,hypot(height(x,z+.41)-height(x,z-.41),height(x+.41,z)-height(x-.41,z))):0;
        const ice=steep*.18,bank=ease(1.2,-.18,d);
        const heath=bog*.91;
        const brightness=(1+.22*sin(x*.82+z*.36)+.18*cos(z*1.27-x*.42))*(.94+.14*sin(x*.3+z*.43));
        colors.push(brightness*(1+heath*.07+ice*1.9),brightness*(1-heath*.25+ice*1.85),brightness*(.94+heath*.19+ice*2.15));
        masks.push(max(road(x,z),bank,village*.94,town*.29),village,max(steep,bank*.54));
        zones.push(alpine*(1-.91*steep)*(.9+.12*sin(x*2+z)),bog,reliefHeight(x,z));
        p.setY(i,h);
        uv.setXY(i,x/4,z/4);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('masks',new T.Float32BufferAttribute(masks,3));
      geo.setAttribute('zone',new T.Float32BufferAttribute(zones,3));
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,mat);mesh.renderOrder=1;mesh.receiveShadow=true;holder.add(mesh);
      // Airborne mesh reuses every second row/column and the same GPU attributes.
      // All patches switch together so borders always have matching heights.
      const air=new T.BufferGeometry(),indices=[],stride=2*sizeX+1;
      for(const [name,a] of Object.entries(geo.attributes))air.setAttribute(name,a);
      for(let j=0;j<sizeZ;j++)for(let i=0;i<sizeX;i++){
        const a=2*(j*stride+i),b=a+stride*2;
        indices.push(a,b,a+2,b,b+2,a+2)
      }
      air.setIndex(indices);air.boundingSphere=geo.boundingSphere;
      mesh.landscape=geo;mesh.airscape=air;mesh.layers.enable(1);
    }
    // Draw the complete visible disk first. Warm one nearby patch per frame up to
    // flight distance so walking across a boundary never builds a whole row at once.
    let prevX=-999,prevZ=-999,lastDist=-1,queue=[];
    holder.ensure=(x,z,dist)=>{
      if(dist!==lastDist||abs(x-prevX)>3||abs(z-prevZ)>3){
        prevX=x;prevZ=z;lastDist=dist;queue=[];
        const r=max(128,dist+22);
        for(let oz=max(0,floor((z-r)/16)*16);oz<min(WH,z+r);oz+=16){
          for(let ox=max(0,floor((x-r)/16)*16);ox<min(WW,x+r);ox+=16){
            if(ready.has(oz*WW+ox))continue;
            const d=hypot(ox+8-x,oz+8-z);
            if(d<=dist+19)patch(ox,oz);
            else if(d<=r)queue.push({ox,oz,d})
          }
        }
        queue.sort((a,b)=>b.d-a.d)
      }
      if(queue.length){
        const {ox,oz}=queue.pop();patch(ox,oz)
      }
    }
    return holder
  }
  const field=terrain(),airGrove=new T.Group();scene.add(airGrove);
  const skyUniforms={moon:{value:new V()},key:{value:new V()},heat:{value:0},energy:{value:1},day:{value:1},cloud:{value:0},sun:{value:new V()},clock:time,haze:{value:new T.Color()}};
  // Sky rendered in display space. Ridgelines move in parallax below it.
  const sky=new T.Mesh(new T.SphereGeometry(195,40,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:skyUniforms,vertexShader:`
    varying vec3 v;void main(){
        v=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_Position.z=gl_Position.w;
      }`,
    fragmentShader:`
    varying vec3 v; uniform float clock,day,cloud,heat; uniform vec3 sun,moon,haze;
    float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    void main(){
      vec3 n=normalize(v);float alt=max(n.y,0.);
      float cosS=max(0.,dot(n,sun));float dusk=heat;
      vec3 noon=mix(vec3(.24,.50,.72),vec3(.39,.50,.56),cloud);
      vec3 zenith=mix(vec3(.018,.04,.113),mix(noon,vec3(.39,.245,.391),heat),day);
      vec3 c=mix(haze,zenith,smoothstep(.0,.64,alt));
      float ribbon=exp(-19.*(alt-.21)*(alt-.21))*heat*day;
      c=mix(c,vec3(1.,.317,.151),ribbon*(.15+.46*cosS));
      float r=length(n-sun);
      vec3 warm=mix(vec3(1.,.945,.84),vec3(1.,.506,.18),dusk);
      // A soft solar disc behind two drifting layers. Shafts depend on canopy depth.
      float scatter=.14*exp(-4.3*r)+.31*exp(-14.*r)+.3*exp(-46.*r);
      c+=warm*scatter*day*(1.-cloud*.93);
      float apparent=.023+.009*heat;
      c=mix(c,vec3(1.18,1.086,.976),day*(1.-cloud)*(1.-smoothstep(apparent-.002,apparent+.002,r)));
      vec2 drift=clock*vec2(.018,-.0052);
      vec2 p=n.xz*vec2(1.59,2.1)/(alt+.16)+drift;
      float bank=noise(p*.61);
      vec2 fold=p+vec2(bank,-bank)*.63;
      float billow=noise(fold*1.73+drift*.18);
      float detail=noise(fold*4.68-drift*.28);
      float f=.52*bank+.32*billow+.12*detail+.04*noise(p*10.8);
      float cover=smoothstep(.524-.208*cloud,.65-.175*cloud,f);
      float veil=cover*smoothstep(.033,.205,alt);
      float shadow=noise(fold*1.73+drift*.18+sun.xz*.19);
      float shape=clamp(.65+(billow-shadow)*2.1+.36*(detail-.6)-.48*cover,0.,1.);
      vec3 shade=mix(vec3(.575,.681,.77),vec3(.374,.428,.52),cloud);
      shade=mix(shade,vec3(.507,.178,.255),dusk*.87);
      vec3 lit=mix(vec3(1.,.985,.916),vec3(1.,.531,.236),dusk)-cloud*.21;
      vec3 pigment=mix(shade,lit,.52*shape+.48*smoothstep(.15,.55,shape));
      pigment+=warm*(.22+.48*(1.-cover))*pow(cosS,16.)*(1.-cloud);
      // Silver lining along moving banks of cloud, with the bright limb facing the moon.
      float md=length(n-moon);
      float halo=exp(-4.5*md)*(1.-day)*(1.-cloud);
      vec3 silver=vec3(.081,.116,.21)+vec3(.33,.51,.76)*halo*(.32+.68*shape);
      pigment+=vec3(.37,.2,.08)*day*pow(cosS,12.)*4.*veil*(1.-veil)*(1.-cloud);
      c=mix(c,mix(silver,pigment,day),veil*(.91+.08*cloud));
      float clear=(1.-cloud*.91)*(1.-veil*.86);
      vec2 cell=n.xz/(1.+alt)*89.;
      vec2 cellId=floor(cell);
      float star=hash(cellId);
      vec2 off=.23+.54*vec2(hash(cellId+12.),hash(cellId-27.));
      float size=mix(.058,.17,star*star);
      float stars=step(.819,star)*(1.-smoothstep(.0,size,length(fract(cell)-off)));
      float moonlight=(1.-day)*smoothstep(.038,.19,alt)*(1.-cloud*.94)*(1.-veil*(.32+.59*cloud));
      float night=(1.-day)*clear*smoothstep(.038,.19,alt)*smoothstep(.052,.09,md);
      float belt=exp(-19.*abs(n.x-.41*n.z+.34*n.y+.09*noise(n.xz*12.)));
      c+=night*vec3(.26,.26,.56)*belt*(.26+.54*noise(n.xz*26.)+.21*noise(n.xz*87.));
      vec2 dp=abs(fract(cell)-off);
      float flare=step(.987,star)*exp(-min(dp.x,dp.y)*43.-length(dp)*6.);
      c+=mix(vec3(.74,.87,1.),vec3(1.,.86,.64),hash(cellId+9.))*(stars*1.42+flare)*night*(.86+.14*sin(clock*1.7+star*536.));
      vec3 east=normalize(vec3(-moon.z,0.,moon.x));
      vec2 lunar=vec2(dot(n,east),dot(n,cross(east,moon)))/.053;
      float radius=md/.053;
      float maria=smoothstep(.38,.76,noise(lunar*4.4)+.19*noise(lunar*13.)+.055*noise(lunar*29.));
      float limb=sqrt(max(0.,1.-radius*radius));
      c+=moonlight*vec3(.46,.69,1.)*(.23*exp(-radius*.29)+.27*exp(-abs(radius-1.)*2.1));
      vec3 disc=vec3(.921,1.014,1.115)*(.883+.25*limb-.148*maria-.03*lunar.x);
      c=mix(c,disc,moonlight*(1.-smoothstep(.96,1.012,radius)));
      gl_FragColor=sRGBTransferEOTF(vec4(mix(haze,c,smoothstep(.0,.115,alt)),1.));
      #include <colorspace_fragment>
    }`
  }));sky.renderOrder=8;scene.add(sky);
  // Static distant relief. Sample playable peaks from the walkable terrain.
  // Two-metre grid in the valley, four-metre grid beyond its boundaries.
  const skirt=40,cols=WW/2+skirt*2,rows=WH/2+skirt*2;
  const relief=new T.PlaneGeometry(2*cols,2*rows,cols,rows);
  relief.rotateX(-pi/2).translate(WW/2,0,WH/2);
  const pts=relief.attributes.position;
  function reliefHeight(x,z){
    const u=floor(x*.5),v=floor(z*.5),dx=x*.5-u,dz=z*.5-v;
    const i=u+skirt+(v+skirt)*(cols+1),j=i+cols+1;
    return dx+dz<=1
      ?pts.getY(i)*(1-dx-dz)+pts.getY(i+1)*dx+pts.getY(j)*dz
      :pts.getY(j+1)*(dx+dz-1)+pts.getY(j)*(1-dx)+pts.getY(i+1)*(1-dz)
  }
  const fanOut=(n,limit)=>n+min(n,0)+max(0,n-limit);
  for(let i=0;i<pts.count;i++){
    const x=fanOut(pts.getX(i),WW),z=fanOut(pts.getZ(i),WH),rim=max(-x,x-WW,-z,z-WH);
    let h;
    if(rim<=0)h=height(x,z);
    else{
      const k=rim+6*sin(x*.084+z*.094)+5*cos(z*.14-x*.065);
      const near=ease(27,4,abs(k-43)),far=ease(55,5,abs(k-108));
      const crest=1-.29*abs(sin(x*.076+z*.12))+.17*cos(x*.081-z*.061)+.15*sin(x*.16+z*.173);
      const mainland=ease(WH+8,WH-13,z)*ease(194,167,z-max(0,WW-x));
      const pass=z<5?ease(2.4,7,abs(x-riverCenter(0))):1;
      const ridge=ease(0,20,rim)*max(.8,near*12*crest,far*(37*crest+2.8*sin(x*.38-z*.31)));
      const footing=height(max(0,min(WW,x)),max(0,min(WH,z)));
      const wooded=6.91+1.8*cos(.26*x+.11*z)+1.2*sin(.34*z-.21*x)+.63*sin(x-z);
      h=footing+(wooded*mainland*pass-1.6-footing)*ease(0,10,rim)+ridge*max(mainland,.84*ease(48,85,rim))
    }
    pts.setXYZ(i,x,h,z)
  }
  relief.computeVertexNormals();
  const peaks=new T.Mesh(relief,new T.ShaderMaterial({
    uniforms:{...lighting(),bounds:{value:new T.Vector2(WW,WH)}},
    vertexShader:`varying vec3 wp,n;
      void main(){wp=position;n=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:ranges+`varying vec3 wp,n;uniform vec2 bounds;
      void main(){
        float d=length(wp.xz-cameraPosition.xz);
        vec2 rim=max(-wp.xz,wp.xz-bounds);
        float edge=max(rim.x,rim.y);
        if((edge<=0.&&d<reach-.06)||d>193.)discard;
        gl_FragColor=vec4(mix(ridgeColour(wp,normalize(n)),ridgeAir,valleyVeil(d,ridgeCloud)),1.);
        #include <colorspace_fragment>
      }`
  }));
  peaks.renderOrder=7;scene.add(peaks);
  // Reflect the sky, distant ridges, trees and buildings in a small linear buffer.
  // Clip everything below the water plane in the reflected camera's view space.
  const water=new T.Mesh(new T.PlaneGeometry(WW+260,WH+260).rotateX(-pi/2),new T.MeshLambertMaterial({color:0xffffff}));
  const mirror=new T.PerspectiveCamera(),vp=new T.Matrix4(),target=new V();
  mirror.layers.set(1);
  for(const m of [sky,peaks,...field.children])m.layers.enable(1);
  const clipPlane=new T.Plane(),plane4=new T.Vector4(),q=new T.Vector4();
  // A seamless slope and crest field. The independent frequencies tile at both edges.
  const waveMap=canvas(256,256,c=>{
    const dst=c.createImageData(256,256),data=dst.data;
    const frequencies=[[2,5,.44],[4,2,.29],[-4,8,.29],[1,11,.17],[10,-5,.21],[-9,-12,.14],[6,19,.085],[-16,22,.074]];
    const table=new Float32Array(256);for(let i=0;i<256;i++)table[i]=sin(i*pi/128);
    for(let i=0;i<65536;i++){
      const u=i%256,v=i>>8;
      let ax=0,az=0,level=0;
      for(let j=0;j<frequencies.length;j++){
        const f=frequencies[j],p=f[0]*u+f[1]*v+47*j;
        const dy=table[(p+64)&255]*f[2];
        ax+=dy*f[0];az+=dy*f[1];level+=table[p&255]*f[2]
      }
      data[4*i]=128+ax*27;data[4*i+1]=128+az*18;data[4*i+2]=128+level*92;data[4*i+3]=255
    }
    c.putImageData(dst,0,0)
  });
  waveMap.wrapS=waveMap.wrapT=T.RepeatWrapping;waveMap.colorSpace='';waveMap.anisotropy=2;
  const waves={value:waveMap},reflected={value:null},blend={value:0};
  let reservoir=null,refreshAt=-1,reflectionActive=false;
  // The foam reads the exact same contour as the terrain and navigation.
  const lakeDepth=canvas(512,384,c=>{
    const image=c.createImageData(512,384);
    for(let i=0;i<512*384;i++){
      const u=239+((i%512)+.5)/4,v=198-(floor(i/512)+.5)/4;
      image.data[i*4]=Math.round(255*sat(.5-Dolina.east.shore(u,v)/10));
      image.data[i*4+3]=255
    }
    c.putImageData(image,0,0)
  });
  lakeDepth.colorSpace='';
  water.material.onBeforeCompile=s=>{
    s.uniforms.lakeDepth={value:lakeDepth};
    Object.assign(s.uniforms,{clock:time,waves,reflected,blend,reflectionVP:{value:vp},
      sunlight:skyUniforms.key,heat:skyUniforms.heat,energy:skyUniforms.energy,sunPower:skyUniforms.day,cloudy:skyUniforms.cloud});
    s.fragmentShader=depthFade+`
      uniform sampler2D waves,reflected,lakeDepth;
      uniform float clock,blend,sunPower,cloudy,heat,energy;
      uniform vec3 sunlight;
      uniform mat4 reflectionVP;
    `+s.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 wp=(vec4(-vViewPosition,0.)*viewMatrix).xyz+cameraPosition;
      // Lake, river and plunge pool share the navigation contour. Distances are
      // positive in water. The shoreline changes tint and foams before the bank.
      float stream=sin(wp.z*.13)*5.+54.;
      stream+=smoothstep(80.,101.,wp.z)*6.7*sin(wp.z*.169+.7)+smoothstep(103.,118.,wp.z)*3.1*cos(wp.z*.341);
      stream=max(stream,53.8-max(max(39.-wp.z,wp.z-47.),0.)*.65);
      stream=mix(stream,56.96,smoothstep(0.,9.2,11.-abs(wp.z-90.45)));
      float riverEdge=2.15-abs(wp.x-stream-.4);
      float pondEdge=(texture2D(lakeDepth,(wp.xz-vec2(239.,102.))/vec2(128.,96.)).r-.5)*10.;
      float poolEdge=2.04+.18*sin(2.4*wp.x+wp.z)+.14*cos(3.*wp.z)-length((wp.xz-vec2(238.,103.8))*vec2(.74,1.));
      float shoreEdge=3.4+sin((wp.x+wp.z)*.16)*.7+sin(wp.x*.071-wp.z*.071)*1.15-min(272.-wp.z,480.-wp.x+max(0.,187.-wp.z)*.72);
      float edge=max(max(shoreEdge,poolEdge),max(riverEdge,pondEdge));
      float current=smoothstep(-1.,1.,riverEdge);
      float distanceToEye=length(cameraPosition-wp);
      float nearWater=1.-smoothstep(13.,47.,distanceToEye);
      vec2 uvLake=wp.xz*vec2(.054,.084);
      vec2 uvRiver=vec2(wp.x-stream,wp.z-clock*.88)*vec2(.12,.081);
      vec2 waterUV=mix(uvLake,uvRiver,smoothstep(-5.,-1.,riverEdge));
      vec3 wA=texture2D(waves,waterUV+clock*vec2(.014,-.023)).rgb-.5;
      vec3 wB=texture2D(waves,waterUV.yx*2.39+clock*vec2(-.046,.009)).grb-.5;
      vec2 ripple=wA.xy+wB.xy*(.27+.42*nearWater);
      float waveHeight=wA.z+.46*wB.z;
      float ring=length(wp.xz-vec2(238.,103.68));
      float spray=(1.-smoothstep(.66,2.4,ring))*smoothstep(-.3,.16,poolEdge);
      float breaker=sin(14.*ring-clock*6.3+waveHeight*1.35);
      ripple+=.21*spray*breaker;
      vec3 N=normalize(vec3(ripple.x*.314,1.,ripple.y*.245));
      vec3 V=normalize(cameraPosition-wp),R=reflect(-V,N);
      float face=clamp(dot(N,V),0.,1.);
      float deep=smoothstep(-.34,mix(4.5,2.5,current),edge+.22*waveHeight);
      float fresnel=(.12+.17*deep+.59*pow(1.-face,2.6))*(.62+.38*smoothstep(-.4,.74,edge));
      vec3 skyColour=mix(vec3(.021,.055,.137),vec3(.265,.536,.749),sunPower);
      skyColour=mix(skyColour,vec3(.935,.353,.142),heat*sunPower*.86);
      vec3 reflectedSky=skyColour*(.64+.42*clamp(R.y,0.,1.)+.21*ripple.x)*(1.-.49*cloudy);
      if(blend>.001){
        vec4 proj=reflectionVP*vec4(wp,1.);
        vec2 st=(proj.xy/max(proj.w,.0001))*.5+.5;
        float bounds=smoothstep(.0,.06,min(min(st.x,1.-st.x),min(st.y,1.-st.y)));
        reflectedSky=mix(reflectedSky,texture2D(reflected,st+ripple*vec2(.027,.073)).rgb,blend*bounds);
      }
      float sunDot=clamp(dot(R,sunlight),0.,1.);
      float glitter=pow(sunDot,246.)*1.42+pow(sunDot,23.)*.21;

      // Turquoise shelf, jade middle water and deep blue channel. Bright seams
      // migrate across the bed independently of the surface normals.
      vec2 loom=wp.xz*vec2(4.5,6.)+2.17*ripple;
      float cells=abs(sin(loom.x+clock*.52)+cos(loom.y-clock*.39)+.63*sin(.8*loom.y+loom.x));
      float shafts=(1.-smoothstep(.034,.32,cells))*nearWater*(1.-deep)*sunPower*(1.-cloudy);
      float wash=edge+.27+.13*sin(clock*1.6-edge*4.+waveHeight*2.)+.31*waveHeight;
      float shoreWidth=clamp(fwidth(edge)*1.1,.035,.23);
      float lace=1.-smoothstep(.01,.107+shoreWidth,abs(wash));
      float retreat=(1.-smoothstep(.16,.33+shoreWidth,abs(wash-.28)))*smoothstep(.19,.51,wB.z+wA.x);
      float foam=(.85*lace+retreat)*(.53+.47*smoothstep(-.26,.15,wA.z+wB.y))+
        spray*(.34+.48*smoothstep(.54,.91,breaker)+.39*wB.y);
      vec3 shelf=mix(vec3(.159,.452,.372),vec3(.018,.28,.265),smoothstep(.0,.35,deep));
      vec3 floorTint=mix(shelf,vec3(.006,.072,.118),deep);
      floorTint=mix(floorTint,vec3(.024,.219,.234),current*.32);
      vec3 lake=outgoingLight*floorTint*(.83+.28*waveHeight+.32*ripple.y+.21*shafts);
      lake+=vec3(.44,.94,.89)*(.093*shafts+.046*smoothstep(.38,.51,waveHeight)*nearWater)*sunPower;
      float bay=1.-deep;
      float marsh=smoothstep(141.,151.,wp.x)*smoothstep(70.,80.,wp.z)*(1.-smoothstep(210.,215.,wp.x))*(1.-smoothstep(119.,124.,wp.z));
      lake=mix(lake,outgoingLight*vec3(.017,.046,.032)*(1.+ripple.y*.72),marsh);
      reflectedSky=mix(reflectedSky,reflectedSky*vec3(.55,.82,.65),marsh);
      // Broken glints run down the light's azimuth toward the observer.
      vec2 bearing=normalize(sunlight.xz);
      vec2 viewDir=-V.xz/max(length(V.xz),.001);
      float side=dot(viewDir,vec2(-bearing.y,bearing.x))+.11*ripple.x;
      float path=exp(-92.*side*side)*smoothstep(.71,.97,dot(viewDir,bearing));
      float slope=V.y-sunlight.y;
      float wave=sin(dot(wp.xz,bearing)*15.8+10.*ripple.y+1.6*clock);
      float sparkle=smoothstep(.63,.995,wave*.71+.55*ripple.x+.35*ripple.y+.16)*(.31+.69*nearWater);
      glitter+=path*exp(-6.3*slope*slope)*(.046+.52*sparkle)*(1.-.84*bay);
      vec3 sheen=mix(vec3(.44,.77,1.43),mix(vec3(2.3,1.98,1.55),vec3(3.1,.884,.19),heat),sunPower);
      vec3 gleam=mix(lake,reflectedSky,fresnel)+sheen*glitter*(1.-.82*marsh)*energy*(1.-cloudy);
      vec3 whiteWater=mix(vec3(.061,.119,.23),vec3(.74,.924,.923),sunPower)*(1.-cloudy*.47);
      outgoingLight=mix(gleam,whiteWater,clamp(foam*(1.-marsh),0.,.92));
      float distanceToHorizon=length(wp.xz-cameraPosition.xz);
      float veil=valleyVeil(distanceToHorizon,cloudy);
      outgoingLight=mix(outgoingLight,fogColor,veil);
      #include <opaque_fragment>`).replace('#include <fog_fragment>','')
  };
  water.position.set(WW/2,0,WH/2);water.renderOrder=5;water.receiveShadow=true;scene.add(water);
  function releaseWater(){
    reservoir?.dispose();reservoir=null;reflected.value=null;blend.value=0;reflectionActive=false;
  }
  function reflectWater(renderer,cam,quality,x,z,now){
    const d=Dolina.wilds.bog(x,z)>.48?0:shore(x,z);
    if(!quality||!water.visible||d>10){
      if(reservoir)releaseWater();
      return
    }
    blend.value=1-ease(4,8.5,d);reflectionActive=blend.value>0;
    if(!reflectionActive||now<refreshAt&&reservoir)return;
    const w=quality===2?384:224,h=min(448,max(116,Math.round(w/cam.aspect)));
    if(!reservoir){
      reservoir=new T.WebGLRenderTarget(w,h);reservoir.texture.colorSpace=T.SRGBColorSpace;
      reflected.value=reservoir.texture
    }
    if(reservoir.width!==w||reservoir.height!==h)reservoir.setSize(w,h);
    mirror.position.copy(cam.position);mirror.position.y*=-1;
    cam.getWorldDirection(target);target.y*=-1;target.add(mirror.position);
    mirror.up.set(0,-1,0);mirror.lookAt(target);mirror.updateMatrixWorld();
    mirror.near=cam.near;mirror.far=cam.far;
    mirror.projectionMatrix.copy(cam.projectionMatrix);
    clipPlane.normal.set(0,1,0);clipPlane.constant=.004;
    clipPlane.applyMatrix4(mirror.matrixWorldInverse);
    const n=clipPlane.normal;
    plane4.set(n.x,n.y,n.z,clipPlane.constant);
    q.set(Math.sign(n.x),Math.sign(n.y),1,1).applyMatrix4(cam.projectionMatrixInverse);
    const denom=plane4.dot(q);
    if(denom<=.0001){blend.value=0;reflectionActive=false;return}
    plane4.multiplyScalar(2/denom);
    const e=mirror.projectionMatrix.elements;
    e[2]=plane4.x;e[6]=plane4.y;e[10]=plane4.z+1;e[14]=plane4.w;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    vp.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    const shadowUpdate=renderer.shadowMap.autoUpdate,needsUpdate=renderer.shadowMap.needsUpdate;
    try{
      renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false;
      renderer.setRenderTarget(reservoir);renderer.render(scene,mirror);refreshAt=now+(quality===2?49:108)
    }finally{
      renderer.shadowMap.autoUpdate=shadowUpdate;renderer.shadowMap.needsUpdate=needsUpdate;
      renderer.setRenderTarget(null)
    }
  }
  function update(cam,source,day,cloud,indoor,dist){
    sky.visible=water.visible=peaks.visible=!indoor;field.visible=!indoor;
    airGrove.visible=!indoor;
    if(indoor)return;
    const u=skyUniforms;u.day.value=day;u.cloud.value=cloud;u.sun.value.copy(source.solar);
    u.moon.value.copy(source.lunar);u.key.value.copy(source.key);
    u.heat.value=source.heat;u.energy.value=source.energy;
    u.haze.value.copy(scene.fog.color).convertLinearToSRGB();sky.position.copy(cam.position);
    field.ensure(cam.position.x,cam.position.z,dist);
    for(const mesh of field.children){
      mesh.geometry=G.state.ride||G.detail===0&&mesh.landscape.boundingSphere.center.x>25&&mesh.landscape.boundingSphere.center.z>46?mesh.airscape:mesh.landscape;
      const c=mesh.geometry.boundingSphere.center;
      mesh.visible=(c.x-cam.position.x)**2+(c.z-cam.position.z)**2<(dist+13)**2
    }
  }
  return {airGrove,airColor:scene.fog.color,depthFade,cloud:skyUniforms.cloud,paintForest,ground,height,road,shore,savica,nearBridge,gates,update,reflectWater,
    releaseWater(){releaseWater();cover.dispose();for(const mesh of airGrove.children){mesh.dispose();mesh.geometry.dispose()}},
    reflecting:()=>reflectionActive}
};

// Branches and meadow cutouts are generated from a fixed local seed.
Dolina.grove = function(K,G,L){
  const {T,pi,model,add,shade,rand,materials,canvas,time,color}=K;
  const {sin,cos,hypot,floor,max,min,abs}=Math,r=rand(1234);
  // Light broad patches at the vertices instead of paying for shadow taps
  // on every overlapping leaf pixel. The ground still receives their shadows.
  const tint={value:new T.Color()},sunVec={value:new T.Vector3()};
  function green(key,tex,wind) {
    const foliage=['leaf','pine','spray'].includes(key);
    const m=materials[key]=new T.MeshBasicMaterial({map:tex,vertexColors:true,side:T.DoubleSide,alphaTest:foliage?.32:.44,alphaToCoverage:true});
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{clock:time,canopy:tint,sunVec});
      s.vertexShader='uniform float clock;uniform vec3 canopy,sunVec;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 stem=instanceMatrix[3].xyz;
        transformed.x+=sin(clock*1.72+stem.x*.83+stem.z*.73+position.y*1.6)*${wind}*max(0.,position.y);
        vec3 N=normalize(mat3(instanceMatrix)*(normal*.44+vec3(position.x*.54,1.36,position.z*.54)));
        float scatter=max(0.,dot(normalize(cameraPosition-stem),-sunVec));
        vColor.rgb*=canopy*(.64+.53*max(0.,dot(N,sunVec))+.29*scatter*scatter*scatter);
      `)
    };
    m.customProgramCacheKey=()=>key+'-leaf'
  }
  function stroke(c,x,z,u,v,w,col){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
  }
  const bough=canvas(512,512,c=>{
    const dice=rand(453);
    c.lineCap='round';
    stroke(c,255,510,246,167,6,'#645437');
    for(let i=0;i<42;i++){
      const angle=i*2.4,radius=182*Math.sqrt(1-i/43);
      const x=251+radius*cos(angle),y=242+radius*.93*sin(angle);
      stroke(c,252,408,x,y,1.9,'#565238');
      const tone=48+(405-y)*.051+dice()*8;
      for(let j=0;j<93;j++){
        const a=j*2.4,l=51*Math.sqrt(dice()),u=x+l*cos(a),v=y+l*.84*sin(a);
        c.fillStyle='hsl('+(74+22*dice())+' 34% '+(tone+(y-v)*.25+dice()*12-6)+'%)';
        c.beginPath();c.ellipse(u,v,6+7*dice(),4+3*dice(),a*.73,0,2*pi);c.fill()
      }
    }
  });
  // Paint spruce silhouettes for distant stands and the tips of the crowns.
  // Uneven whorls, bowed branches, pendulous side shoots and upright new growth.
  const pine=canvas(512,512,c=>{
    const dice=rand(718);
    c.lineCap='round';
    stroke(c,256,459,256,16,6,'#67533d');
    for(let i=0;i<48;i++){
      const side=i%2?1:-1,f=i/48,x=256,y=423-f*399+dice()*14;
      const len=(1-f*.94)*(151+dice()*72),sag=(.42-.56*f)*len;
      const col='hsl('+(130-33*f)+' 23% '+(26+f*22)+'%)';
      let px=x,py=y;
      for(let j=1;j<=20;j++){
        const t=j/20,u=x+side*len*t,v=y+sag*t+len*.079*sin(t*pi);
        stroke(c,px,py,u,v,3+6*(1-t)*(1-f),col);px=u;py=v;
        const L=(.11+dice()*.19)*len*(1-.59*t),ang=(j%3===0?-.63:1.04)+dice()*.34-f*.58;
        const dx=side*cos(ang)*L,dy=sin(ang)*L;
        const tone='hsl('+(126+dice()*10-f*29)+' 24% '+(29+f*24+12*t+dice()*10)+'%)';
        stroke(c,u,v,u+dx,v+dy,3+4*(1-f),tone);
        for(let q=0;q<7;q++){
          const a=q/7,b=u+dx*a,d=v+dy*a;
          stroke(c,b,d,b+side*(4+dice()*9),d+(q%2?1:-1)*(3+dice()*13),2.1,tone)
        }
      }
    }
  });
  green('leaf',bough,.012);green('pine',pine,.009);
  for(const name of ['grass','flower','field']){
    green(name,canvas(256,128,c=>{
      for(let i=0;i<145;i++){
        const x=8+r()*240,f=r(),l=20+f*90,a=(r()-.5)*68;
        c.fillStyle=name==='field'?'hsl(47 65% '+(42+r()*36)+'%)':'hsl('+(66+38*r())+' 37% '+(17+r()*46)+'%)';
        c.beginPath();c.moveTo(x-2,129);c.quadraticCurveTo(x+a*.2,124-l*.76,x+a,128-l);
        c.quadraticCurveTo(x+a*.28,128-l*.68,x+3,129);c.fill();
        if(name==='field')stroke(c,x+a,128-l,x+a+2,112-l,3,'#fecb72');
        if(name==='flower'&&i%3===0){
          c.fillStyle=['#fff2c7','#fee8cb','#c1abff','#ffc54a'][i%4];
          c.beginPath();c.ellipse(x+a,128-l,3+r()*2,3,r()*pi,0,2*pi);c.fill()
        }
      }
    }),.095)
  }
  function tuft(kind,w,h,n){
    return model(({part,plane})=>{for(let i=0;i<n;i++)part(plane,kind,0xffffff,0,h/2,0,w,h,1,0,i*pi/n)})
  }
  const flora=[tuft('grass',1.22,.44,2),tuft('flower',1.02,.52,2),tuft('field',1.37,.98,2),tuft('grass',1.42,.4,1)];
  // Swept spruce boughs. Paint one spray of needles, then wrap it over bent
  // triangular fans in staggered whorls. Far trees use the matching silhouette.
  const spr=rand(9254);
  const spray=canvas(384,384,c=>{
    c.lineCap='round';
    stroke(c,192,384,192,6,6,'#5e503c');
    for(let i=0;i<60;i++){
      const sign=i%2?1:-1,f=i/60,y=376-352*f;
      const len=(1-f*.87)*(102+spr()*80),tx=192+sign*len,ty=y-18-len*(.18+spr()*.56);
      stroke(c,192,y,tx,ty,3,'#574936');
      for(let j=0;j<20;j++){
        const k=spr(),u=192+(tx-192)*k,v=y+(ty-y)*k;
        const l=(18+spr()*46)*(1-k*.42)*(1-f*.62),q=sign*(spr()*1.5-.44);
        const hue=137-33*f+spr()*14,light=24+spr()*22+13*f+13*k;
        const tint='hsl('+hue+' 25% '+light+'%)';
        stroke(c,u,v,u+sin(q)*l,v-cos(q)*l,4.4,tint);
        for(let n=0;n<11;n++){
          const a=spr(),px=u+sin(q)*l*a,py=v-cos(q)*l*a;
          const ang=q+(n%2?1:-1)*(.51+spr()*.65);
          stroke(c,px,py,px+sin(ang)*9,py-cos(ang)*10,1.8,tint)
        }
      }
    }
  });
  green('spray',spray,.006);
  const fan=new T.PlaneGeometry(1,1,2,2);
  const fp=fan.attributes.position;
  for(let i=0;i<fp.count;i++){
    const u=fp.getX(i),v=fp.getY(i)+.5;
    fp.setXYZ(i,u*(.65+.35*v),-.27*sin(2.26*v)-.38*abs(u)+.11*v,v)
  }
  fan.computeVertexNormals();
  // Same permanent scaffold in balanced and high detail. The smaller forked
  // sprays attach to the elbow of each bent branch, never to empty space.
  const twig=new T.PlaneGeometry(1,1,1,2),tp=twig.attributes.position;
  for(let i=0;i<tp.count;i++){
    const u=tp.getX(i),v=tp.getY(i)+.5;
    tp.setXYZ(i,u*(.65+.25*v),-.18*sin(pi*v)-.26*v+u*.36,v)
  }
  twig.computeVertexNormals();
  function spruce(fine,cheap=false){
    return model(({pole,part,plane,line})=>{
      const dice=rand(97741);
      pole('bark',0xd6c6ab,0,2.8,0,.175,.011,6.65,fine?9:7);
      for(let i=0;i<(fine?7:4);i++){
        const a=i*2.39;
        line('bark',0x938569,[0,.43,0],[.52*sin(a),-.24,.49*cos(a)],.117,.033,4);
        if(fine)line('bark',0xbba486,[0,.67+i*.13,0],[.58*sin(a),.44+i*.13,.47*cos(a)],.038,.009,4)
      }
      for(let j=0;j<10;j++){
        const f=j/10,n=j<6?6:5;
        for(let i=0;i<n;i++){
          const a=i/n*2*pi+j*2.4+dice()*.32,y=1.49+4.74*f+.24*(dice()-.5);
          const l=(1.74-1.42*f)*(.81+.37*dice())*(j===0?.81:1);
          const dye=j<2?0x859e8b:j<6?0x98b78f:0xb5c995;
          const down=.2-f*.67+.22*(dice()-.5),twist=(dice()-.5)*.8;
          if(cheap&&(i+j)%2===0)continue;
          part(fan,'spray',dye,0,y,0,l*.98,l*.86,l,down,a,twist);
          // Midpoint of the deformed fan, transformed in YXZ rotation order.
          const h=-.162*l,R=.5*l*cos(down)+h*sin(down),H=.5*l*sin(down)-h*cos(down);
          const x=R*sin(a),z=R*cos(a);
          if(fine||!cheap&&j<4&&i%2===0)line('bark',0x967454,[0,y,0],[x,y-H,z],.032-.019*f,.009,3);
          if(!cheap&&j<8){
            const side=(i+j)%2?1:-1;
            const fork=s=>part(twig,'spray',j<3?0x788f7b:0x9ab389,x,y-H,z,l*.43,l*.51,l*.54,down+.47,a+s*.67,s*.21);
            fork(side);if(fine)fork(-side)
          }
          if(fine&&i%2===0)part(fan,'spray',dye,0,y+.031,0,l*.72,l*.84,l*.82,down-.15,a+.38,-twist)
        }
      }
      for(let i=0;i<3;i++)part(plane,'pine',0xbad59d,0,5.08,0,1.47,2.54,1,0,i*pi/3)
    })
  }
  const fir=spruce(true),midFir=spruce(false),lowFir=spruce(false,true);
  const crownlet=new T.PlaneGeometry(1,1,2,2),cp=crownlet.attributes.position;
  for(let i=0;i<cp.count;i++){
    const u=cp.getX(i),v=cp.getY(i);
    cp.setXYZ(i,u*(1-.38*v*v),v-.28*u*u,.208-.72*u*u-.47*v*v)
  }
  crownlet.computeVertexNormals();
  const oak=model(({pole,part,line,plane})=>{
    pole('bark',0xd7d1bf,0,1.205,0,.275,.102,3.84,9);
    for(let i=0;i<6;i++)line('bark',0x958672,[0,.67,0],[.54*sin(i*2.4),-.27,.49*cos(i*2.4)],.143,.047,5);
    for(let i=0;i<13;i++){
      const a=i*2.39,y=1.15+i*.132,w=1.03-i*.052;
      const u=sin(a)*w,v=cos(a)*w;
      line('bark',0xcfc4a6,[0,y,0],[u,y+.76,v],.113,.047,5);
      line('bark',0xc5ac91,[u,y+.76,v],[u*1.6,y+1.23,v*1.5],.048,.019,4);
      const tint=i<5?0x81905a:i<9?0xafb570:0xcdd688;
      const span=1.71+spr()*.59,h=y+1.27+.32*sin(a*4);
      line('bark',0xb7af8c,[u,y+.76,v],[u*1.45+.49*cos(a),h+.3,v*1.45-.49*sin(a)],.041,.014,4);
      for(let j=0;j<4;j++)part(crownlet,'leaf',tint,u*1.5+.25*sin(j*2.4),h+j*.191,v*1.5+.22*cos(j*2.4),
        span*(.9+.3*spr()),1.76+spr()*.29,1.34,j===3?-1.18:-.31-spr()*.31,a+j*1.87,sin(j*2.71+a)*.42)
    }
  });
  // Off-axis cards fill the crown from above without a second full-detail tree.
  const midOak=model(({pole,part,line})=>{
    pole('bark',0xd1c9a9,0,1.24,0,.25,.071,3.88,6);
    for(let j=0;j<4;j++)line('bark',0xa89176,[0,.51,0],[.54*sin(j*2.4),-.27,.49*cos(j*2.4)],.12,.032,4);
    for(let j=0;j<10;j++){
      const a=j*2.395,u=sin(a)*(1.23-j*.094),v=cos(a)*(1.23-j*.094),h=2.41+j*.23+.171*sin(a*4);
      if(j<6){
        const elbow=[u*.61,h-.64,v*.61];
        line('bark',0xcdb795,[0,1.27+.15*j,0],elbow,.102,.062,5);
        line('bark',0xd3bc95,elbow,[u,h,v],.067,.023,4)
      }
      for(let i=0;i<2;i++)part(crownlet,'leaf',j<4?0x8e9a54:j<7?0xb7bd67:0xd9da87,u,h+i*.17,v,2.28,2.11,1.15,i?-.98:-.21,a+i*1.64,.32*sin(j))
    }
  });
  // Carry actual stands into the hills even when walking. Where the detailed
  // crown gives up depth in K.aerial, take the complementary pixels here.
  for(const src of ['pine','spray','leaf','lit']){
    const m=materials[src],key='ridge'+src,b=materials[key]=m.clone();
    b.fog=false;
    const compile=m.onBeforeCompile;
    b.onBeforeCompile=s=>{
      compile(s);
      Object.assign(s.uniforms,{canopy:tint,airColor:{value:L.airColor},horizon:K.horizon,cloud:L.cloud});
      const wood=src==='lit';
      s.vertexShader=L.depthFade+(wood?'uniform vec3 canopy;':'')+'uniform float cloud,horizon;varying float veil,coverage;\n'+s.vertexShader.replace('#include <project_vertex>',`
        vec4 groundPos=instanceMatrix*vec4(transformed,1.);
        float span=length((modelMatrix*groundPos).xz-cameraPosition.xz);
        veil=valleyVeil(span,cloud);
        coverage=horizon>64.?1.:smoothstep(horizon*.83,horizon+1.5,span);
        ${wood?'vColor.rgb*=canopy;':''}
        #include <project_vertex>`);
      s.fragmentShader='uniform vec3 airColor;varying float veil,coverage;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
        if(coverage<1.&&fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))))>=coverage)discard;
        outgoingLight=mix(outgoingLight,airColor,veil);
        #include <opaque_fragment>`)
    };
    b.customProgramCacheKey=()=>key
  }
  const farFir=model(({part,plane,b})=>{
    b('ridgelit',0x654932,0,.68,0,.235,3,.235);
    for(let i=0;i<3;i++)part(plane,'ridgepine',0xb7cbae,0,3.1,0,3.72,6.2,1,-.078,i*pi/3);
    for(let j=0;j<6;j++)part(plane,'ridgespray',0x839d6a,.67*sin(j*1.047),2.65+.55*(j%2),.67*cos(j*1.047),2,2.17,1,-1.22,j*1.047)
  });
  const farOak=model(({part,plane,b})=>{
    b('ridgelit',0x725842,0,.91,0,.29,3.42,.29);
    for(let j=0;j<5;j++){
      const a=j*2.4,u=.825*sin(a),v=.825*cos(a);
      part(plane,'ridgeleaf',j<3?0x859751:0xbac472,u,3.31+j*.122,v,2.93,2.94,1,-.42,a);
      part(plane,'ridgeleaf',0xbcc477,u,3.82+j*.11,v,2.46,2.42,1,-1.25,a+.92)
    }
  });
  const farWinter=model(({part,plane,b,line})=>{
    b('ridgelit',0x715342,0,.84,0,.25,3.2,.25);
    for(let i=0;i<3;i++)part(plane,'ridgepine',0x749e98,0,3.3,0,3.3,5.25,1,0,i*pi/3);
    for(let j=0;j<9;j++){
      const a=j*2.39,y=1.98+j*.41,r=1.45-.112*j;
      const u=r*sin(a),v=r*cos(a);
      part(plane,'ridgespray',0xbfdce2,.46*u,y-.25,.46*v,1.61*r,1.62*r,1,-1.06,a);
      line('ridgelit',0xdbecfa,[0,y+.031,0],[.94*u,y-.46*r,.94*v],.149*r,.029,3)
    }
  });
  for(const entry of [...farFir,...farOak,...farWinter])entry.far=true;
  const shrub=model(({part,plane})=>{
    for(let i=0;i<7;i++){
      const a=i*2.399;
      part(plane,'leaf',i%2?0xa38d4a:0xacc361,sin(a)*.37,.33+(i%3)*.07,cos(a)*.37,1.28,1.08,1,.21,a,.25*sin(i))
    }
  });
  const fern=model(({part})=>{
    for(let i=0;i<9;i++){
      const a=i*2.4,l=.42+spr()*.38;
      part(fan,'spray',0xbccb64,0,.23,0,l*.55,l*.8,l,-spr()*1.03,a)
    }
  });
  const smallRock=new T.IcosahedronGeometry(.5,0);
  // A low saddle of broken stone with metal seams embedded in its upper face.
  const ledge=new T.IcosahedronGeometry(.5,1);
  const verts=ledge.attributes.position;
  for(let i=0;i<verts.count;i++){
    const x=verts.getX(i),y=verts.getY(i),z=verts.getZ(i);
    const chip=1+.09*sin(13*x-6*z+5*y)+.055*cos(15*z+8*y);
    verts.setXYZ(i,x*chip+.16*y,min(y,.364+.08*x-.12*z)*chip,z*chip-.08*x)
  }
  ledge.computeVertexNormals();
  const ore=model(({part})=>{
    part(ledge,'cliff',0x969da0,-.055,.158,.046,1.42,1.18,1.1);
    part(smallRock,'cliff',0x807d77,.345,.102,-.229,.92,.79,.87,.23,.68,.31);
    part(smallRock,'cliff',0xa5aaa0,-.23,.037,.393,.93,.62,.65,.15,-.17,-.21);
    for(let i=0;i<4;i++)part(smallRock,'metal',i%2?0xa58055:0xd9ab72,
      -.305+.146*i,.545+.021*i,.152-.053*i,.27,.215,.157,.13,.3,-.17+.28*sin(i))
  });
  const stone=model(({part})=>part(smallRock,'cliff',0xc2bdb2,0,.04,0,.67,.42,.55,.18,.4));
  const picks={};
  // Pale six-petal bells. Keep their centres for the tiny moving pools of
  // light instead of crossing two large glowing squares over the whole herb.
  const blooms=[],petal=new T.PlaneGeometry(1,1,1,2),pp=petal.attributes.position;
  for(let i=0;i<pp.count;i++){
    const u=pp.getX(i),v=pp.getY(i)+.5;
    pp.setXYZ(i,-u*(v===.5?1:.13),.44*v+.15*sin(v*pi),v)
  }
  petal.computeVertexNormals();
  for(const id of ['flower','berry','mushroom']){
    picks[id]=model(({s,pole,line,part,plane})=>{
      if(id==='berry')for(let j=0;j<3;j++)part(plane,'leaf',0x99a152,0,.32,0,1,.74,1,0,j*pi/3);
      for(let j=0;j<(id==='berry'?14:5);j++){
        let x=r()*.56-.28,z=r()*.55-.27,h=(id==='mushroom'?.14:.41)+r()*.22;
        if(id==='flower'){
          x=j ? .235*sin(1.57*j):0;z=j ? .235*cos(1.57*j):0;h=j ? .44+.1*cos(j*2.7):.65;
          blooms.push([x,h+.044,z]);
          for(let k=0;k<6;k++){
            const a=k*pi/3+j;
            part(petal,'lit',k%2?0xa9d7fc:0xd9f4ff,x,h,z,.089,.129,.124,-.18,a);
            if(k%2===0)part(petal,'plain',0x619c83,x,h*.3,z,.099,.14,.196,-.4,a)
          }
          part(smallRock,'lit',0xfff8d8,x,h+.048,z,.097,.097,.097)
        }
        pole('plain',id==='mushroom'?0xfdeac1:0x788e30,x,h/2,z,.031,.016,h,5);
        if(id==='mushroom')s('plain',0xd74b20,x,h,z,.235,.145,.235);
        if(id==='berry')part(smallRock,'plain',0x957ad8,x,h,z,.127,.126,.127)
      }
    })
  }
  const halo=canvas(96,96,c=>{
    const g=c.createRadialGradient(48,48,0,48,48,48);
    g.addColorStop(0,'#fffedb');g.addColorStop(.079,'#deffffda');
    g.addColorStop(.28,'#94d9ff7d');g.addColorStop(.58,'#87a4ff30');g.addColorStop(1,'#886bf700');
    c.fillStyle=g;c.fillRect(0,0,96,96)
  });
  materials.moon=new T.MeshBasicMaterial({map:halo,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false});
  const aura=model(({part,plane})=>part(plane,'moon',0xffffff,0,0,0));
  aura[0].far=true;
  const glowColor=new T.Color();
  function moonlit(u,h,v,yaw,size,light,d,clock){
    const eye=K.eye;if(!eye)return;
    const c=cos(yaw),s=sin(yaw),phase=u*4+v*3+clock*1.63;
    const dx=eye.x-u,dz=eye.z-v,dy=eye.y-h-.52*size;
    const rot=Math.atan2(dx,dz),pitch=-Math.atan2(dy,hypot(dx,dz));
    const show=(x,y,z,span,power)=>{
      glowColor.setScalar(light*power);
      add(aura,u+size*(x*c+z*s),h+size*y,v+size*(z*c-x*s),rot,size*span,size*span,1,glowColor,pitch)
    };
    const close=1-K.ease(81,225,d);
    show(0,.52,0,1.94+.115*sin(phase),.84-.35*close);
    if(close>0){
      for(const [x,y,z] of blooms)show(x,y,z,.64+.061*sin(phase+9*x),.79*close);
      for(let j=0;j<3;j++){
        const a=phase*.51+j*2.4;
        show(.34*sin(a),.77+.22*sin(1.82*a),.36*cos(a),.118,close*(.56+.51*cos(a*3.13)))
      }
    }
  }
  const trunkTints=[0xd4e1cf,0xf1dfac,0xfff9e8,0xe3dcad,0xbfdcc8,0xe8c992];
  const grove=[];
  // Frame the original starting clearing with a few non-harvestable boundary trees.
  for(const [x,z] of [[10,50],[8,55],[9,53],[10,56],[10,59.5],[24.6,56],[26.5,52],[26,47],[18.8,46],[8,43],[8.5,46],[22,44.5],[16,45.9],[27,60],[29,43]]){
    if(abs(L.ground(x,z+.55)-L.ground(x,z-.55))>.64||abs(L.ground(x+.55,z)-L.ground(x-.55,z))>.64)continue;
    grove.push({type:'tree',x:x*32,y:z*32,id:'glade'+x+'_'+z})
  }
  // Stationary crowns follow the wooded western flank and northern pass.
  const skirt=rand(9204);
  function edgeTree(x,z){
    if(abs(x-G.riverCenter(z))<5||Dolina.paths.distance(x,z)<.7||L.ground(x,z)<.25||abs(L.ground(x,z+.4)-L.ground(x,z-.4))>.72||abs(L.ground(x+.4,z)-L.ground(x-.4,z))>.72)return;
    grove.push({type:'tree',x:x*32,y:z*32,id:'slope'+grove.length,frost:z<8})
  }
  for(let z=7;z<G.WH-13;z+=1.46+skirt()*1.28)edgeTree(.18+skirt()*1.69,z);
  for(let x=3;x<G.WW-3;x+=1.45+skirt()*1.8)edgeTree(x,.41+skirt()*1.7);
  for(let z=7;z<169;z+=2.1+skirt()*1.6)edgeTree(G.WW-.49-skirt()*1.6,z);
  const trees=[],stands=new Map(),distant=[];
  let oldCount=-1,lastX=-99,lastZ=-99,lastD=0;
  // Cache 4 x 4 patches and retain a bounded neighbourhood on long walks.
  const patches=new Map();
  function patchAt(bx,bz,budget){
    const id=(bz*160+bx)*7+budget;
    if(patches.has(id))return patches.get(id);
    const values=[];
    for(let j=max(1,bz*4);j<min(WH,bz*4+4);j++)for(let i=max(1,bx*4);i<min(WW,bx*4+4);i++){
      if(abs(L.ground(i+.81,j+.5)-L.ground(i+.19,j+.5))>.37||
         abs(L.ground(i+.5,j+.81)-L.ground(i+.5,j+.19))>.37)continue;
      const dice=rand(i*72547+j*89657);
      for(let f=0;f<budget;f++){
        const u=i+dice(),v=j+dice(),a=dice()*6.28,scale=.48+dice()*.85,type=dice();
        if(Dolina.east.city(u,v)<1||abs(u-238)<2.45&&v>89&&v<103.5)continue;
        if(u>33&&u<49&&v>43&&v<64&&type>.08)continue;
        if(G.bridgeRoad(u,v)||L.shore(u,v)<.62)continue;
        if(Dolina.wilds.bog(u,v)>.18||Dolina.wilds.snow(u,v)>.24)continue;
        const path=L.road(u,v);
        if(path>.21&&type>.023||abs(u-316)<8&&v>103&&v<115)continue;
        if(u>29&&u<52&&v>39&&v<67&&G.cityPlots.some(([hx,hz])=>abs(hx-u)<1.56&&v>hz-2.7&&v<hz+.52))continue;
        const kind=path>.21||type<.009?-1:v>66&&v<76&&u>26&&u<48?2:type<.085?1:0;
        const patch=sin(.96*u+.51*v)+.61*sin(1.7*v-.2*u);
        values.push(u,L.ground(u,v)-.045,v,a,scale*(.86+.23*patch),kind===0&&patch>.75&&type>.94?4:kind)
      }
    }
    if(patches.size>=262)patches.delete(patches.keys().next().value);
    const packed=new Float32Array(values);patches.set(id,packed);return packed
  }
  // A tree has one transform, even if its trunk and foliage use three materials.
  // Cache it once and share one culled instance buffer per species on the GPU.
  const forest=[farFir,farOak,farWinter].map(shape=>({shape,meshes:[],n:0,cap:0}));
  const pose=new T.Object3D(),toneColor=new T.Color();
  function prepareForest(){
    for(const f of forest)f.n=0;
    for(const group of stands.values())for(const t of group){
      if(t.o.type!=='tree'||t.o.snag)continue;
      const {o,u,v,h,yaw,size,conifer,tone}=t;
      const width=o.frost?size:size*(conifer?.97+.19*sin(3*yaw):1.03+.16*cos(4*yaw));
      pose.position.set(u,h-(o.frost?.35:.11),v);
      pose.rotation.set(0,yaw,o.bump*.055||0,'YXZ');
      pose.scale.set(width,size*(o.frost?1:conifer?1.13:.99),width);
      pose.updateMatrix();
      t.matrix=new Float32Array(pose.matrix.elements);
      t.shade=toneColor.set(o.frost?0xffffff:conifer?0xc2d5bf:tone).toArray();
      t.batch=forest[o.frost?2:conifer?0:1];
      t.batch.n++
    }
    for(const f of forest){
      if(f.cap>=f.n)continue;
      for(const m of f.meshes){L.airGrove.remove(m);m.dispose()}
      f.cap=f.n;
      f.poses=new T.InstancedBufferAttribute(new Float32Array(f.cap*16),16).setUsage(T.DynamicDrawUsage);
      f.colors=new T.InstancedBufferAttribute(new Float32Array(f.cap*3),3).setUsage(T.DynamicDrawUsage);
      f.meshes=f.shape.map(({g,m})=>{
        const mesh=new T.InstancedMesh(g,materials[m],0);
        mesh.instanceMatrix=f.poses;mesh.instanceColor=f.colors;
        mesh.renderOrder=materials[m].alphaTest?2:0;mesh.frustumCulled=false;
        L.airGrove.add(mesh);return mesh
      })
    }
  }
  function submit(t){
    const f=t.batch,i=f.n++;
    f.poses.array.set(t.matrix,i*16);f.colors.array.set(t.shade,i*3)
  }
  function finishForest(){
    for(const f of forest){
      for(const mesh of f.meshes){mesh.visible=f.n>0;mesh.count=f.n}
      if(!f.n)continue;
      for(const a of [f.poses,f.colors]){
        a.clearUpdateRanges();a.addUpdateRange(0,f.n*a.itemSize);a.needsUpdate=true
      }
    }
  }
  function refresh(x,z,dist){
    lastX=x;lastZ=z;lastD=dist;
    if(oldCount!==G.resources.length){
      oldCount=G.resources.length;
      stands.clear();
      for(const o of G.resources.concat(grove)){
        const u=o.x/32,v=o.y/32,dice=rand((u*14341+v*17897)|0);
        const id=floor(u/16)+64*floor(v/16);
        if(!stands.has(id))stands.set(id,[]);
        const prop={o,u,v,h:L.ground(u,v),yaw:dice()*pi,size:.76+dice()*.63,conifer:dice()<(v<32?.85:.46),tone:trunkTints[floor(dice()*6)]};
        if(o.type==='rock'){
          const dx=L.ground(u+.5,v)-L.ground(u-.5,v),dz=L.ground(u,v+.5)-L.ground(u,v-.5);
          const c=cos(prop.yaw),s=sin(prop.yaw),slope=min(1,hypot(dx,dz));
          prop.rx=-Math.atan(max(-.74,min(.74,dx*s+dz*c)));
          prop.rz=Math.atan(max(-.74,min(.74,dx*c-dz*s)));
          prop.h-=(.024+.104*slope)*prop.size;
          prop.size*=.96-.19*slope
        }
        stands.get(id).push(prop)
      }
      L.paintForest(stands);prepareForest()
    }
    // Distant stands never enter per-label occlusion or near-field animation tests.
    // The overlap accounts for the follow camera, half a cell and the refresh stride.
    const r=232;
    trees.length=distant.length=0;
    for(let j=floor((z-r)/16);j<=floor((z+r)/16);j++)for(let i=floor((x-r)/16);i<=floor((x+r)/16);i++){
      const group=stands.get(i+64*j);
      if(!group)continue;
      const u=i*16+8,v=j*16+8,d=(u-x)**2+(v-z)**2;
      if(d>r*r)continue;
      if(d>(dist+38)**2){distant.push({u,v,group});continue}
      for(const t of group)if(t.batch||(t.u-x)**2+(t.v-z)**2<(t.o.snag?dist+24:31)**2)trees.push(t)
    }
  }
  const {WH,WW}=G;
  const winter=Dolina.winterTrees(K,fan);
  function draw(x,z,quality,dist,see,occluded,day,clock,source,cloud){
    sunVec.value.copy(source.key);
    const fire=source.heat*day;
    tint.value.setRGB(.064+day*1.22+fire*.39,.135+day*1.08-fire*.47,.315+day*.77-fire*.59).multiplyScalar(1-cloud*.38);

    if(abs(lastX-x)>3||abs(lastZ-z)>3||oldCount!==G.resources.length||lastD!==dist)refresh(x,z,dist);
    const air=G.state.ride,vista=dist>64;
    const eye=K.eye||{x,z},start=(.83*dist-5.8)**2,end=(dist+7.5)**2;
    for(const f of forest)f.n=0;
    for(const stand of distant){
      if(!see(stand.u,stand.v,18,188))continue;
      for(const t of stand.group)if(t.batch&&see(t.u,t.v,5.6,188)&&!G.state.harvested[t.o.id])submit(t)
    }
    const fade=(tree,block)=>{
      if(!block&&(tree.alpha==null||tree.alpha===1)&&!tree.hidden)return 1;
      tree.hidden=block;
      const gap=clock-(tree.clock??clock-.016),d=gap>.12?.016:max(0,gap);tree.clock=clock;
      const prev=tree.alpha??1;
      return tree.alpha=K.sat(prev+(block?-5.15:3.3)*d)
    };
    for(const tree of trees){
      const {o,u,v,h,yaw,size,conifer,tone}=tree;
      if(G.state.harvested[o.id])continue;
      const d=(u-x)**2+(v-z)**2;
      if(!see(u,v,5.6,tree.batch?188:dist))continue;
      if(o.type==='tree'){
        if(tree.batch){
          if(vista&&d>1024){submit(tree);continue}
          if(!vista){
            const span=(u-eye.x)**2+(v-eye.z)**2;
            if(span>start)submit(tree);
            if(span>end)continue
          }
        }
        // Cull the crown, trunk, undergrowth and contact shadow together.
        if(o.snag||o.frost){
          const radius=(o.snag?.31:1.12)*size;
          const alpha=fade(tree,occluded(u,v,.21*size,h+3*size,.21*size,tree.hidden,h)||
            occluded(u,v,radius,h+size*(o.snag?4.7:5.8),radius,tree.hidden,h+1.38*size));
          if(alpha>.04){
            if(vista&&!o.snag&&alpha>=.98)submit(tree);
            else add(K.fadeModel(o.snag?winter.dead[(o.x+o.y*7>>5)%3]:vista?farWinter:winter.pine,alpha),u,h-(o.frost?.35:.12),v,yaw,size,size,size,0xffffff,0,o.bump*.055||0);
            if(d<156&&h>0)add(shade,u,h+.019,v,0,1.87*size,1.87*size,1)
          }
          continue
        }
        const width=size*(conifer?.97+.19*sin(3*yaw):1.03+.16*cos(4*yaw));
        const r=(conifer?1.04:1.56)*width;
        const alpha=fade(tree,occluded(u,v,.195*size,h+3.1*size,.195*size,tree.hidden,h)||
          occluded(u,v,r,h+size*(conifer?6.51:5.46),r,tree.hidden,h+size*(conifer?1.33:1.97)));
        if(alpha<.04)continue;
        // An identical silhouette for the entire walk. Only the shadow pass has a short radius.
        const detailed=quality===2&&!air&&!G.lore.look;
        const crown=vista?(conifer?farFir:farOak):detailed?(conifer?fir:oak):(conifer?(quality?midFir:lowFir):midOak);
        const near=tree.near=d<(tree.near?324:256);
        const mesh=near||vista||!quality?crown:K.unshadowed(crown);
        if(vista&&alpha>=.98)submit(tree);
        else add(K.fadeModel(mesh,alpha),u,h-.11,v,yaw,width,size*(conifer?1.13:.99),width,conifer?0xc2d5bf:tone,0,o.bump*.055||0);
        if(d<324&&size>1.08&&quality&&!air)add(K.fadeModel(shrub,alpha*(1-K.ease(144,324,d))),u+.53*sin(yaw),h-.128,v+.45*cos(yaw),-yaw,.89,.82,.89,tone);
        if(near&&alpha>.6)add(shade,u,h+.025,v,0,3.12*size,3.12*size,1)
      }else{
        const limit=air?21:o.type==='flower'?25:o.type==='rock'?[17,22,25][quality]:[12,16,20][quality];
        if(d>=limit*limit)continue;
        const alpha=(1-K.ease((limit-5)**2,limit*limit,d))*fade(tree,o.type==='rock'&&occluded(u,v,.58*size,h+.92*size));
        if(alpha<.08)continue;
        const light=alpha*(1-K.ease(.19,.88,day));
        if(o.type==='flower'&&light>.003)moonlit(u,h,v,yaw,size,light,d,clock);
        add(K.fadeModel(o.type==='rock'?ore:picks[o.type],alpha),u,h,v,yaw,size,size,size,0xffffff,tree.rx||0,(tree.rz||0)+(o.bump*.14||0));
        if(d<120)add(shade,u,h,v,0,1.38,1.38,1)
      }
    }
    finishForest();
    if(air)return;
    const cut=[8,11,14][quality],budget=[2,4,5][quality];
    for(let j=floor((z-cut)/4);j<=floor((z+cut)/4);j++)for(let i=floor((x-cut)/4);i<=floor((x+cut)/4);i++){
      if(!see(i*4+2,j*4+2,3.8))continue;
      const v=patchAt(i,j,budget);
      for(let k=0;k<v.length;k+=6){
        const u=v[k],vz=v[k+2],d=(x-u)**2+(z-vz)**2;
        if(d>cut*cut||!see(u,vz,1))continue;
        const a=v[k+3],s=v[k+4],type=v[k+5],h=v[k+1],amp=min(1,(cut-Math.sqrt(d))*.75);
        if(type<0)add(stone,u,h+.025,vz,a,.33*s,.23*s*amp,.31*s);
        else if(type===4&&quality)add(fern,u,h,vz,a,s,s*amp,s);
        else add(flora[type===4?0:type],u,h,vz,a,s,s*amp,s,0xcbd198)
      }
    }
  }
  function hides(x,y,z,eye){
    const vx=x-eye.x,vz=z-eye.z,k=vx*vx+vz*vz;
    for(const t of trees){
      if((t.u-eye.x)**2+(t.v-eye.z)**2>k+16||G.state.harvested[t.o.id]||t.o.type!=='tree'&&t.o.type!=='rock')continue;
      const f=((t.u-eye.x)*vx+(t.v-eye.z)*vz)/k;
      if(f<=0||f>.956)continue;
      const h=eye.y+f*(y-eye.y)-t.h,rock=t.o.type==='rock';
      if(h>(rock?1:5.3)*t.size)continue;
      const r=t.size*(rock?.52:h>1.92?.84:.19);
      if((eye.x+f*vx-t.u)**2+(eye.z+f*vz-t.v)**2<r*r)return true
    }
    return false
  }
  return {draw,hides,reset(){oldCount=-1},grove}
};
