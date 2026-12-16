Dolina.land = function (K,G,scene) {
  const {T,V,rand,sat,ease,pi,model,add,materials,map,time,canvas,color,shade}=K;
  const {WW,WH,riverCenter}=G, {sin,cos,hypot,floor,abs,max,min}=Math;
  const seed=rand(47);
  const gates=[[riverCenter(49.5)+.5,49.5],[riverCenter(74.5)+.5,74.5]];
  const nearBridge=(x,z)=>gates.some(([cx,cz])=>abs(z-cz)<1.55 && abs(x-cx)<4.4);
  function shore(x,z){
    const coast=min(x,z,WW-x,WH-z)-3.4-sin((x+z)*.16)*.7-sin((x-z)*.071)*1.15;
    return min(coast,abs(x-riverCenter(z)-.4)-2.15, hypot((x-131.5)/1.2,z-76.5)-10)
  }
  function height(x,z) {
    const d=shore(x,z), ridge=ease(37,13,z)*ease(60,77,x)*ease(126,101,x);
    const hills=.22*sin(x*.38+z*.27)+.14*sin(z*.51)+.12*cos(x*.73-z*.13)+.03*sin(z*2+x);
    const level=1-ease(0,6,max(0,10-x,x-52,41-z,z-65));
    const shelf=ease(3.2,6.6,hypot(x-82,z-15.67));
    const surface=ease(-1,1.8,d)*(.82+hills*(1-level*.87)+ridge*(1.9+1.2*sin(x*.33)+.45*sin(z*.77)))-.41;
    return 3.13+(surface-3.13)*shelf;
  }
  const ground=(x,z)=>nearBridge(x,z)?.51:height(x,z);
  function road(x,z){
    const u=x+sin(z*1.1)*.16+sin(z*4.9)*.055,v=z+sin(x*.7)*.15+cos(x*4.7)*.075;
    let d=99;
    if(v>47&&v<65&&u>10&&u<29){
      d=min(abs(u-(16.1+.2*(v-52)+sin(v*.88)*.32))-.78,
          max(abs(u-21)-4,abs(v-54+.11*(u-20))-.52));
    }
    const grid=G.pathTile(floor(u),floor(v));
    return max(grid?1:0,ease(.38,-.16,d))
  }
  function terrain(){
    // The blend masks and relief are shared by adjacent patches. No tile seams.
    const mat=new T.MeshLambertMaterial({map:map('meadow'),vertexColors:true});
    mat.onBeforeCompile=s=>{
      Object.assign(s.uniforms,{dirt:{value:map('trail')},stone:{value:map('paving')},rocks:{value:map('cliff')}});
      s.vertexShader='attribute vec3 masks; varying vec3 vMasks;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvMasks=masks;');
      s.fragmentShader='uniform sampler2D dirt,stone,rocks; varying vec3 vMasks;\n'+s.fragmentShader.replace('#include <map_fragment>',`
        vec3 meadow=texture2D(map,vMapUv).rgb;
        vec3 path=texture2D(dirt,vMapUv*1.36).rgb*vec3(2.5,2.1,1.68);
        vec3 stonePath=texture2D(stone,vMapUv*1.7).rgb;
        vec3 cliff=texture2D(rocks,vMapUv*.7).rgb;
        float gravel=smoothstep(.15,.83,vMasks.x+.6*path.g-.07);
        vec3 ground=mix(meadow*vec3(.76,1.54,.79),mix(path,stonePath,vMasks.y),gravel);
        diffuseColor.rgb*=mix(ground,cliff*vec3(.84,.94,1.04),vMasks.z);
      `)
    };
    const holder=new T.Group();scene.add(holder);
    // 16 x 16 tile bounding boxes keep off-screen valleys off the GPU.
    for(let oz=0;oz<WH;oz+=16)for(let ox=0;ox<WW;ox+=16){
      const sizeX=min(16,WW-ox),sizeZ=min(16,WH-oz);
      const geo=new T.PlaneGeometry(sizeX,sizeZ,sizeX*2,sizeZ*2).rotateX(-pi/2).translate(ox+sizeX/2,0,oz+sizeZ/2);
      const {position:p,uv}=geo.attributes,colors=[],masks=[];
      for(let i=0;i<p.count;i++){
        const x=p.getX(i),z=p.getZ(i),h=height(x,z),d=shore(x,z);
        const village=ease(1,0,max((abs(x-41)-7)/3,(abs(z-53)-9)/3));
        const ice=ease(1.7,4.7,h),bank=ease(1.2,-.18,d);
        const heath=ease(113,131,x)*ease(59,73,z);
        const brightness=(1+.22*sin(x*.82+z*.36)+.18*cos(z*1.27-x*.42))*(.94+.14*sin(x*.3+z*.43));
        colors.push(brightness*(1+heath*.07+ice*1.9),brightness*(1-heath*.25+ice*1.85),brightness*(.94+heath*.19+ice*2.15));
        masks.push(max(road(x,z),bank,village*.78),village,max(ease(1,2.4,h)*.88,bank*.54));
        p.setY(i,h);uv.setXY(i,x/4,z/4);
      }
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setAttribute('masks',new T.Float32BufferAttribute(masks,3));
      geo.computeVertexNormals();geo.computeBoundingSphere();
      const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;holder.add(mesh)
    }
    return holder
  }
  const field=terrain();
  const skyUniforms={day:{value:1},cloud:{value:0},sun:{value:new V()},clock:time,haze:{value:new T.Color()}};
  // Sky rendered in display space. Ridgelines move in parallax below it.
  const sky=new T.Mesh(new T.SphereGeometry(195,40,18),new T.ShaderMaterial({
    side:T.BackSide,depthWrite:false,uniforms:skyUniforms,vertexShader:`
    varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`
    varying vec3 v; uniform float clock,day,cloud; uniform vec3 sun,haze;
    float hash(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
    void main(){
      vec3 n=normalize(v);float alt=max(n.y,0.);
      float cosS=max(0.,dot(n,sun));float dusk=1.-smoothstep(.2,.72,sun.y);
      vec3 noon=mix(vec3(.21,.41,.62),vec3(.42,.52,.57),cloud);
      vec3 zenith=mix(vec3(.026,.06,.135),noon,day);
      vec3 c=mix(haze,zenith,smoothstep(.01,.72,alt));
      vec2 p=2.*n.xz/(alt+.12)+clock*.012;
      float f=.52*noise(p)+.27*noise(p*2.08)+.14*noise(p*4.31)+.07*noise(p*8.83);
      float veil=smoothstep(.48-.27*cloud,.75-.23*cloud,f)*smoothstep(.015,.26,alt);
      c=mix(c,mix(vec3(.10,.15,.23),vec3(1.,.96,.87)-cloud*.3,day),veil*.93);
      c+=vec3(1.,.68,.34)*pow(cosS,8.)*(.09+.25*dusk)*day*(1.-cloud);
      c+=vec3(1.,.81,.48)*pow(cosS,116.)*.64*(1.-cloud);
      c+=vec3(1.,1.,.88)*smoothstep(.99935,.99951,cosS)*(1.-cloud);
      c+=step(.9982,hash(floor(n.xy*580.)))*(1.-day)*smoothstep(.1,.45,alt)*.8;
      gl_FragColor=vec4(c,1.);
    }`
  }));sky.renderOrder=-10;scene.add(sky);
  const mountains=[];
  for(let layer=0;layer<3;layer++){
    const count=430,rows=8,geo=new T.PlaneGeometry(1,1,count,rows),p=geo.attributes.position,cs=[];
    const radii=[139,112,89],r=radii[layer],ridges=[];
    for(let i=0;i<count;i++){
      const a=i/count*pi*2;
      let y=([28,19,10][layer]+[10,6,3][layer]*sin(a*9+layer*11)+4*sin(a*22)+2*sin(a*57)+seed()*2.2);
      if(layer===0)y+=12*max(0,cos(a*3));
      ridges.push(y)
    }
    const base=color([0x6d8294,0x4c646a,0x2a463d][layer]);
    for(let row=0;row<=rows;row++)for(let i=0;i<=count;i++){
      const t=row/rows,k=i%count,a=i/count*2*pi+.026*sin(i/count*46*pi+layer)*t+.019*sin(7*t+layer);
      const rr=r-row*1.4+sin(a*27+layer)*2+sin(a*89)*.9;
      const h=ridges[k]*(1-t)-5*t+sin(7*t+27*a)*t*2+sin(t*12+a*69)*sin(t*pi)*1.6;
      p.setXYZ(row*(count+1)+i,sin(a)*rr,h,-cos(a)*rr);
      geo.attributes.uv.setXY(row*(count+1)+i,i/count*53,t*3);
      const slope=(ridges[(k+3)%count]-ridges[(k+count-3)%count])*.096;
      const tint=base.clone().lerp(color(0xe4e2d3),layer===0?ease(29,40,h+slope*7+seed()*5):0);
      tint.multiplyScalar(max(.42,1+slope*.58+seed()*.13)).toArray(cs,cs.length)
    }
    geo.setAttribute('color',new T.Float32BufferAttribute(cs,3));
    const m=new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,map:map('cliff'),fog:false}));
    m.material.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>', 'diffuseColor.rgb *= .78 + texture2D(map,vMapUv).rgb * 1.55;')};
    scene.add(m);mountains.push(m)
  }
  const water=new T.Mesh(new T.PlaneGeometry(510,410).rotateX(-pi/2),new T.MeshLambertMaterial({color:0xffffff}));
  const waves={value:map('trail-n')};
  water.material.onBeforeCompile=s=>{
    s.uniforms.clock=time;s.uniforms.waves=waves;
    s.fragmentShader='uniform sampler2D waves;uniform float clock;\n'+s.fragmentShader.replace('#include <color_fragment>',`
      vec3 wp=(vec4(-vViewPosition,1.)*viewMatrix).xyz+cameraPosition;
      vec2 uv=wp.xz*vec2(.21,.46);
      vec2 rip=texture2D(waves,uv+clock*vec2(.018,.056)).xy+texture2D(waves,uv*.47-clock*.018).xy-1.;
      float glint=pow(max(0.,rip.y+.51),8.);
      float fres=pow(1.-abs(normalize(wp-cameraPosition).y),3.);
      diffuseColor.rgb=mix(vec3(.031,.153,.151),vec3(.41,.65,.76),clamp(fres+rip.x*.31,0.,1.))+glint*.7;
    `)
  };
  water.position.set(WW/2,0,WH/2);water.receiveShadow=true;scene.add(water);
  function update(cam,sun,day,cloud,indoor,dist){
    sky.visible=water.visible=!indoor;field.visible=!indoor;
    if(indoor){for(const m of mountains)m.visible=false;return}
    const u=skyUniforms;u.day.value=day;u.cloud.value=cloud;u.sun.value.copy(sun);
    u.haze.value.copy(scene.fog.color).convertLinearToSRGB();sky.position.copy(cam.position);
    mountains.forEach((m,i)=>{
      m.visible=true;m.position.set(cam.position.x*(.91+i*.023),-2,cam.position.z*(.91+i*.023));
      m.material.color.setScalar(.23+.82*day).lerp(new T.Color(0x9ca6b7),cloud*.36);
    });
    for(const mesh of field.children){
      const c=mesh.geometry.boundingSphere.center;
      mesh.visible=(c.x-cam.position.x)**2+(c.z-cam.position.z)**2<(dist+13)**2
    }
  }
  return {ground,height,road,shore,nearBridge,gates,update}
};

// Branches and meadow cutouts are generated from a fixed local seed.
Dolina.grove = function(K,G,L){
  const {T,pi,model,add,shade,rand,materials,canvas,time,color}=K;
  const {sin,cos,hypot,floor,max,min,abs}=Math,r=rand(1234);
  function green(key,tex,wind) {
    const m=materials[key]=new T.MeshLambertMaterial({map:tex,vertexColors:true,side:T.DoubleSide,alphaTest:.39});
    m.onBeforeCompile=s=>{
      s.uniforms.clock=time;
      s.vertexShader='uniform float clock;\n'+s.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 stem=instanceMatrix[3].xyz;
        transformed.x+=sin(clock*1.72+stem.x*.83+stem.z*.73+position.y*1.6)*${wind}*max(0.,position.y);
      `).replace('#include <defaultnormal_vertex>',`
        #include <defaultnormal_vertex>
        transformedNormal=normalize(transformedNormal*.35+mat3(viewMatrix)*vec3(.14,.86,.09));
      `);
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',`
        #include <normal_fragment_begin>
        normal*=faceDirection;
      `)
    };
    m.customProgramCacheKey=()=>key;
  }
  function stroke(c,x,z,u,v,w,col){
    c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()
  }
  const bough=canvas(512,512,c=>{
    const twig=(x,y,len,a,l)=>{
      const x2=x+cos(a)*len,y2=y+sin(a)*len;
      stroke(c,x,y,x2,y2,l*1.25,'#4e4932');
      if(l>0)for(let i=0;i<4;i++){
        const f=.24+.245*i;twig(x+cos(a)*len*f,y+sin(a)*len*f,len*(.51+r()*.21),a+(i%2?1:-1)*(.35+r()*.96),l-1)
      }
      else for(let j=0;j<20;j++){
        const px=x2+r()*40-20,py=y2+r()*35-17;
        let light=32+24*r()+22*(1-py/480);
        c.fillStyle='hsl('+(64+30*r())+' 45% '+light+'%)';c.beginPath();c.ellipse(px,py,3+r()*5,2+r()*2,r()*pi,0,2*pi);c.fill()
      }
    };
    twig(255,510,200,-pi/2,4);twig(245,450,157,-2.16,3);twig(252,422,162,-.98,3)
  });
  const pine=canvas(512,512,c=>{
    for(let i=0;i<78;i++){
      const side=i%2?1:-1,f=i/78,x=256,y=443-f*426,len=(1-f)*(.84+.19*sin(f*38))*(114+r()*102);
      const tx=x+side*len,ty=y+(1-f)*42-r()*32;
      stroke(c,x,y,tx,ty,5,'#4b5437');
      for(let j=0;j<36;j++){
        const t=r(),u=x+(tx-x)*t,v=y+(ty-y)*t,d=(1-t*.58)*(1-f*.91)*(36+r()*53),dir=(r()-.53)*2.1;
        const col='hsl('+(86+r()*30)+' 29% '+(27+f*31+r()*19)+'%)';
        stroke(c,u,v,u+side*d,v+dir*d*.65,5,col);
        for(let q=0;q<15;q++){
          const a=r(),px=u+side*a*d,py=v+dir*d*a*.65;
          stroke(c,px,py,px+side*(4+r()*14),py+r()*34-17,1.8,col)
        }
      }
    }
  });
  green('leaf',bough,.012);green('pine',pine,.009);
  for(const name of ['grass','flower','field']){
    green(name,canvas(256,128,c=>{
      for(let i=0;i<145;i++){
        const x=8+r()*240,f=r(),l=20+f*90,a=(r()-.5)*68;
        c.fillStyle=name==='field'?'hsl(47 65% '+(42+r()*36)+'%)':'hsl('+(62+33*r())+' 44% '+(22+r()*50)+'%)';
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
  const fir=model(({pole,part,plane})=>{
    pole('bark',0xe0d4c7,0,2.38,0,.148,.026,4.85,7);
    for(let i=0;i<5;i++)part(plane,'pine',0x678069,0,3.04,0,3.34,5.08,1,.013,i*pi/5)
  });
  const oak=model(({pole,part,line,plane})=>{
    pole('bark',0xf3ebde,0,1.34,0,.205,.102,2.78,8);
    for(let i=0;i<10;i++){
      const a=i*2.39,y=1.35+i*.157,w=.95-i*.042;
      line('bark',0xcfc4a6,[0,y,0],[sin(a)*w,y+.75,cos(a)*w],.096,.036,5);
      const tint=i<5?0x758151:0xa5ad66;
      for(let j=0;j<2;j++)part(plane,'leaf',tint,sin(a)*w,y+1.16+j*.24,cos(a)*w,2.62,2.4,1,.2+j*.64,a+j*1.39)
    }
  });
  const farFir=tuft('pine',3.3,5.3,2),farOak=tuft('leaf',4.2,5.1,2);
  const ore=model(({rock})=>{rock('cliff',0xc8d4e5,0,.31,0,1.28,.97,1.13,.1,.4,.15);
    for(let i=0;i<4;i++)rock('metal',0x59bad1,r()*.58-.24,.69+r()*.11,r()*.38-.17,.17,.41,.13,0,0,r()-.5)});
  const stone=model(({rock})=>rock('cliff',0xc2bdb2,0,.04,0,.67,.42,.55,.18,.4));
  const picks={};
  for(const id of ['flower','berry','mushroom']){
    picks[id]=model(({s,pole,line,part,plane})=>{
      if(id==='berry')for(let j=0;j<3;j++)part(plane,'leaf',0x99a152,0,.32,0,1,.74,1,0,j*pi/3);
      for(let j=0;j<(id==='berry'?14:5);j++){
        const x=r()*.56-.28,z=r()*.55-.27,h=(id==='mushroom'?.14:.41)+r()*.22;
        pole('plain',id==='mushroom'?0xfdeac1:0x788e30,x,h/2,z,.031,.016,h,5);
        if(id==='mushroom')s('plain',0xd74b20,x,h,z,.235,.145,.235);
        else s(id==='flower'?'lit':'plain',id==='flower'?0xfff6b6:0x957ad8,x,h,z,.127,.126,.127)
      }
    })
  }
  const trunkTints=[0xc3caaf,0xe2d892,0xfcf5e1,0xb7c391,0xd4e1bc,0xe1b360];
  const grove=[];
  // Frame the original starting clearing with a few non-harvestable boundary trees.
  for(const [x,z] of [[10,50],[8,55],[9,53],[10,56],[8.6,58],[11,61],[24.6,56],[25,57],[25.7,53],[27,52],[26,47],[18.8,46],[9,43],[10.5,46],[14.5,44],[22,44.5],[16,45.9],[27,60],[29,43],[26,59]]){
    grove.push({type:'tree',x:x*32,y:z*32,id:'glade'+x+'_'+z})
  }
  let trees=[],scatter=[],oldCount=-1,lastX=-99,lastZ=-99,lastD=0;
  function refresh(x,z,dist){
    lastX=x;lastZ=z;lastD=dist;oldCount=G.resources.length;
    trees=[];
    for(const o of G.resources.concat(grove)){
      const u=o.x/32,v=o.y/32,dx=u-x,dz=v-z;if(dx*dx+dz*dz>(dist+6)**2)continue;
      const dice=rand((u*14341+v*17897)|0);
      trees.push({o,u,v,h:L.ground(u,v),yaw:dice()*pi,size:.76+dice()*.63,conifer:dice()<(v<32?.85:.46),tone:trunkTints[floor(dice()*6)]})
    }
    scatter=[];
    for(let j=max(1,floor(z)-19);j<=min(WH-1,floor(z)+19);j++)for(let i=max(1,floor(x)-19);i<=min(WW-1,floor(x)+19);i++){
      const dice=rand(i*72547+j*89657);
      for(let f=0;f<6;f++){
        const u=i+dice(),v=j+dice(),a=dice()*6.28,scale=.48+dice()*.85,type=dice();
        const d=L.shore(u,v),path=L.road(u,v);
        if(d<.62||G.cityPlots.some(([hx,hz])=>abs(hx-u)<1.56&&v>hz-2.7&&v<hz+.52))continue;
        if(u>33&&u<49&&v>43&&v<64&&type>.08)continue;
        const stones=path>.21||type<.019;
        if(path>.21&&type>.075)continue;
        const kind=stones?-1:v>66&&v<76&&u>26&&u<48?2:type<.085?1:0;
        scatter.push([u,L.ground(u,v)-.04,v,a,scale,kind,f])
      }
    }
  }
  const {WH,WW}=G;
  function draw(x,z,quality,dist,see,occluded){
    if(abs(lastX-x)>3||abs(lastZ-z)>3||oldCount!==G.resources.length||lastD!==dist)refresh(x,z,dist);
    for(const {o,u,v,h,yaw,size,conifer,tone} of trees){
      if(G.state.harvested[o.id]||!see(u,v,3))continue;
      const d=(u-x)**2+(v-z)**2;
      if(o.type==='tree'){
        if(occluded(u,v,1.42*size,5.5*size))continue;
        const near=d<(quality===0?13:quality===1?20:29)**2;
        add(conifer?(near?fir:farFir):(near?oak:farOak),u,h-.11,v,yaw,size,size,size,tone,0,o.bump*.055||0);
        if(near)add(shade,u,h+.025,v,0,3.12*size,3.12*size,1)
      }else if(d<400){
        add(o.type==='rock'?ore:picks[o.type],u,h,v,yaw,size, size,size,0xffffff,0,o.bump*.14);
        if(d<120)add(shade,u,h,v,0,1.38,1.38,1)
      }
    }
    const cut=[8,11,15][quality],budget=[2,4,6][quality];
    for(const [u,h,v,a,s,k,f] of scatter){
      if(f>=budget||!see(u,v,1))continue;
      const d=(x-u)**2+(z-v)**2;if(d>cut*cut)continue;
      const amp=min(1,(cut-Math.sqrt(d))*.75);
      if(k<0)add(stone,u,h+.025,v,a,.38*s,.33*s*amp,.34*s);
      else add(flora[k===0&&d>36?3:k],u,h,v,a,s,s*amp,s,d<16?0xd9cf96:0xb8c493)
    }
  }
  return {draw,reset(){oldCount=-1},grove}
};
