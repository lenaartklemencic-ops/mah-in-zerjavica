// The original canopy-gap rays use the disc in the sky and the camera depth buffer.
// The high tier alone needs an extra reduced-resolution AO and bloom pass.
Dolina.light=function(T,renderer){
  const supported=renderer.extensions.has('EXT_color_buffer_float');
  const quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const surface=new T.PlaneGeometry(2,2);
  const output=new T.Scene(),screen=new T.Mesh(surface,null);
  screen.frustumCulled=false;output.add(screen);
  let frame=null,reduced=null,shafts=null,hdr=false,tier=-1;
  const fromClip=new T.Matrix4(),toShadow=new T.Matrix4(),eye=new T.Vector3(),body=new T.Vector3();
  const disc=new T.Vector3(),tint=new T.Vector3(),facing=new T.Vector3();
  let activeSteps=0;
  // MSAA belongs on the actual scene target. The last full-screen quad has no geometry edges.
  const gl=renderer.getContext();
  const formats=fmt=>Array.from(gl.getInternalformatParameter(gl.RENDERBUFFER,fmt,gl.SAMPLES)||[]);
  const depth=formats(gl.DEPTH_COMPONENT24);
  const supportedSamples=fmt=>formats(fmt).filter(n=>n>1&&n<=4&&depth.includes(n));
  const ldrSamples=supportedSamples(gl.SRGB8_ALPHA8),hdrSamples=supported&&gl.RGBA16F?supportedSamples(gl.RGBA16F):[];
  let mode=localStorage.getItem('mah-smoothing');
  if(!['auto','fxaa','msaa'].includes(mode))mode='auto';
  let resolved=0,rejected=false;
  function selectSamples(q,w,h){
    if(rejected||mode==='fxaa'||mode==='auto'&&(!q||w*h>3250000))return 0;
    const pool=hdr?hdrSamples:ldrSamples;
    return pool.length?Math.max(...pool):0
  }
  const pixel=new T.Vector2(),clip=new T.Vector2();
  const common={picture:{value:null},depthImage:{value:null},pixel:{value:pixel},clip:{value:clip},warmth:{value:0},sunUV:{value:disc},tint:{value:tint},shaftMap:{value:null},energy:{value:0}};
  const shader=(code,uniforms)=>new T.ShaderMaterial({
    uniforms:{...common,...uniforms},depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 p;
      void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 p;
      uniform sampler2D picture,depthImage;
      uniform vec2 pixel,clip;
      uniform float warmth,energy;
      uniform vec3 sunUV,tint;
      uniform sampler2D shaftMap;
      float zAt(vec2 uv){
        float depth=texture2D(depthImage,uv).r;
        return clip.x*clip.y / (clip.y-depth*(clip.y-clip.x));
      }
      float valleyLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
      vec3 shaftsAt(vec3 rgb){
        if(energy<.001)return rgb;
        vec2 light=texture2D(shaftMap,p).rg;
        float z=zAt(p);
        float edge=min(1.,(z+.27)/(light.y*24.+.27));
        float highlight=1.-smoothstep(.19,.83,valleyLuma(rgb));
        return rgb+tint*(energy*light.x*light.x*edge*highlight);
      }
    `+code
  });
  // Directional FXAA in perceptual luma, with a bounded subpixel filter.
  // Limit smoothing across thin strokes. Typography is composited separately.
  const edges=`
    vec3 atOffset(vec2 d){return texture2D(picture,p+pixel*d).rgb;}
    float lum(vec3 c){return sqrt(max(.0,valleyLuma(c)));}
    vec3 smoothEdge(vec3 c){
      vec3 a=atOffset(vec2(-1.,-1.)),b=atOffset(vec2(1.,-1.));
      vec3 d=atOffset(vec2(-1.,1.)),e=atOffset(vec2(1.,1.));
      vec4 l=vec4(lum(a),lum(b),lum(d),lum(e));
      float m=lum(c),lo=min(m,min(min(l.x,l.y),min(l.z,l.w))),hi=max(m,max(max(l.x,l.y),max(l.z,l.w)));
      if(hi-lo<max(.030,hi*.112))return c;
      vec2 v=vec2(l.z+l.w-l.x-l.y,l.x+l.z-l.y-l.w);
      float low=max(.0078,dot(l,vec4(.03125)));
      v=clamp(v/(min(abs(v.x),abs(v.y))+low),-6.,6.);
      vec3 fine=(atOffset(-v/6.)+atOffset(v/6.))*.5;
      vec3 wide=fine*.5+.25*(atOffset(-v*.5)+atOffset(v*.5));
      float y=lum(wide);
      vec3 result=y<lo||y>hi?fine:wide;
      float isolated=smoothstep(.55,1.,abs(dot(l,vec4(.25))-m)/(hi-lo));
      return mix(c,mix(result,(a+b+d+e)*.25,.25*isolated),.8);
    }
`;
  const fast=shader(`
    ${edges}
    void main(){
      gl_FragColor=vec4(shaftsAt(smoothEdge(texture2D(picture,p).rgb)),1.);
      #include <colorspace_fragment>
    }`);
  const gather=shader(`
    float blocker(float rise,float width){
      return rise*inversesqrt(rise*rise+width*width)*(1.-smoothstep(.19,.81,abs(rise)));
    }
    void main(){
      float z=zAt(p);
      vec3 halo=vec3(0.);
      float occ=0.;
      // Opposed samples cancel the slope of a flat surface.
      vec2 dir=vec2(.792,.61);
      for(int i=0;i<6;i++){
        float f=(float(i)+.5)/6.;
        float radius=min(18.,.137/(max(1.,z)*pixel.y))*(.21+f);
        vec2 shift=dir*radius*pixel;
        float width=radius*pixel.y*z;
        float a=blocker(z-zAt(p+shift),width);
        float b=blocker(z-zAt(p-shift),width);
        occ+=max(0.,a+b-.08);
        vec3 c=texture2D(picture,p+pixel*dir*(2.+f*12.)).rgb;
        halo+=min(vec3(2.),c)*smoothstep(.38,1.1,valleyLuma(c));
        dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
      }
      float visibility=1.-min(.46,occ*.094)*(1.-smoothstep(11.,27.,z));
      vec3 glow=halo/6.;
      gl_FragColor=vec4(glow,visibility);
    }`);
  const compose=shader(`
    uniform sampler2D lightMap;
    ${edges}
    void main(){
      vec4 g=texture2D(lightMap,p);
      vec3 bloom=g.rgb*.36;
      vec2 s=pixel*4.;
      bloom+=.16*(texture2D(lightMap,p+vec2(s.x,s.y)).rgb+texture2D(lightMap,p+vec2(s.x,-s.y)).rgb+
                  texture2D(lightMap,p+vec2(-s.x,s.y)).rgb+texture2D(lightMap,p-s).rgb);
      vec3 rgb=smoothEdge(texture2D(picture,p).rgb);
      rgb*=mix(1.,g.a,.88);
      rgb+=bloom*.186;
      float y=valleyLuma(rgb);
      rgb*=mix(vec3(.84,.966,1.06),vec3(1.05,1.,.945),smoothstep(.003,.29,y));
      rgb=mix(vec3(y),rgb,1.04);
      rgb*=vec3(1.+warmth*.109,1.,1.-warmth*.089);
      // Compress highlights without hard clipping and retain detail in the shadows.
      rgb=max(rgb,vec3(0.));
      rgb*=mix(.79,1.12,smoothstep(.03,.24,y));
      rgb=(rgb*(2.03*rgb+.88))/(rgb*(2.00*rgb+1.07)+.68);
      rgb+=vec3(.001,.002,.003);
      gl_FragColor=vec4(shaftsAt(rgb),1.);
      #include <colorspace_fragment>
    }`,{lightMap:{value:null}});
  // Pixel rays point at the same disc drawn by land.js. Only visible gaps in a
  // canopy, roofline or ridge contribute. Completely open sky has no streaks.
  const scatter=shader(`
    #include <packing>
    uniform mat4 fromClip,toShadow;
    uniform sampler2D shadowAtlas;
    uniform vec3 key,eye;
    uniform float steps,hasAtlas;
    void main(){
      vec4 farPoint=fromClip*vec4(p*2.-1.,1.,1.);
      vec3 ray=(farPoint.xyz/farPoint.w-eye)/clip.y;
      float z=min(24.,zAt(p));
      float face=max(0.,dot(normalize(ray),key));
      float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      float light=0.;
      if(sunUV.z>0.&&face>.4){
        vec2 delta=sunUV.xy-p;
        float dist=length(delta*vec2(pixel.y/pixel.x,1.));
        float sky=0.,weight=0.;
        for(int i=0;i<20;i++){
          if(float(i)>=steps)break;
          float r=(float(i)+seed)/steps;
          vec2 pos=p+delta*r*.94;
          if(any(lessThan(pos,vec2(0.)))||any(greaterThan(pos,vec2(1.))))break;
          float w=1.-.86*r;
          sky+=w*smoothstep(164.,222.,zAt(pos));
          weight+=w;
        }
        float gap=clamp(sky/max(.001,weight),0.,1.);
        float canopy=pow(gap,1.32)*(1.-smoothstep(.67,1.,gap));
        light=canopy*exp(-3.85*dist)*sunUV.z*smoothstep(1.2,6.,z)*1.58;
      }
      // Integrate the shadow of real branches only up to the nearest surface.
      // Contrast with adjacent light cells removes the uniform haze in clearings.
      if(hasAtlas>.5&&face>.08){
        vec3 a=(toShadow*vec4(eye,1.)).xyz,b=(toShadow*vec4(ray,0.)).xyz;
        float stride=min(18.,z)/steps;
        float volume=0.;
        for(int i=0;i<20;i++){
          if(float(i)>=steps)break;
          float d=(float(i)+seed)*stride;
          vec3 q=a+b*d;
          float edge=1.-smoothstep(.39,.493,max(abs(q.x-.5),abs(q.y-.5)));
          float shade=unpackRGBAToDepth(texture2D(shadowAtlas,q.xy));
          float side=unpackRGBAToDepth(texture2D(shadowAtlas,q.xy+vec2(.044,.014)));
          float lit=smoothstep(-.001,.001,shade-q.z);
          float occluded=1.-smoothstep(-.001,.001,side-q.z);
          volume+=edge*lit*occluded*smoothstep(.35,2.1,d)*(1.-smoothstep(10.,18.,d));
        }
        light+=volume*stride*.050*smoothstep(.08,.72,face)*(.48+.52*face*face);
      }
      gl_FragColor=vec4(sqrt(clamp(light,0.,1.)),z/24.,0.,1.);
    }`,{fromClip:{value:fromClip},toShadow:{value:toShadow},eye:{value:eye},key:{value:body},
      shadowAtlas:{value:null},hasAtlas:{value:0},steps:{value:14}});
  function release(){
    frame?.dispose();reduced?.dispose();shafts?.dispose();
    shafts=common.shaftMap.value=scatter.uniforms.shadowAtlas.value=null;
    frame=reduced=null;hdr=false;
    common.picture.value=common.depthImage.value=compose.uniforms.lightMap.value=null
  }
  function allocate(w,h,quality){
    if(frame&&frame.width===w&&frame.height===h&&tier===quality)return;
    release();tier=quality;hdr=quality===2&&supported;
    const target=hdr?{type:T.HalfFloatType}:{colorSpace:T.SRGBColorSpace};
    resolved=selectSamples(quality,w,h);
    const make=()=>new T.WebGLRenderTarget(w,h,{...target,samples:resolved,depthTexture:new T.DepthTexture(w,h)});
    frame=make();
    if(resolved){
      renderer.setRenderTarget(frame);
      const ready=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
      renderer.setRenderTarget(null);
      if(!ready){frame.dispose();rejected=true;resolved=0;frame=make()}
    }
    if(hdr){
      reduced=new T.WebGLRenderTarget(Math.ceil(w/2),Math.ceil(h/2),{type:T.HalfFloatType,depthBuffer:false});
      compose.uniforms.lightMap.value=reduced.texture
    }
    const ratio=hdr?3:quality?4:5;
    shafts=new T.WebGLRenderTarget(Math.ceil(w/ratio),Math.ceil(h/ratio),{depthBuffer:false});
    common.shaftMap.value=shafts.texture;
    pixel.set(1/w,1/h);common.picture.value=frame.texture;common.depthImage.value=frame.depthTexture
  }
  renderer.info.autoReset=false;
  function draw(scene,camera,quality,source,indoor,shadow){
    const {day,heat}=source;
    const {width,height}=renderer.domElement;
    allocate(width,height,quality);clip.set(camera.near,camera.far);
    common.warmth.value=indoor?0:heat*day;
    try{
      renderer.setRenderTarget(frame);renderer.render(scene,camera);
      // Do not interpolate a synthetic disc between the sun and the moon at dawn.
      const daylight=day>.5;
      body.copy(daylight?source.solar:source.lunar);
      const dot=camera.getWorldDirection(facing).dot(body);
      eye.copy(camera.position);
      fromClip.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
      disc.copy(eye).addScaledVector(body,100).project(camera).multiplyScalar(.5).addScalar(.5);
      const outside=Math.max(0,Math.abs(disc.x-.5)-.49,Math.abs(disc.y-.5)-.49);
      disc.z=dot>.2?Math.max(0,1-outside*3.1):0;
      const u=scatter.uniforms,atlas=quality>0&&shadow?.map&&body.dot(source.key)>.996;
      if(atlas)toShadow.copy(shadow.matrix);
      u.shadowAtlas.value=atlas?shadow.map.texture:null;
      u.hasAtlas.value=atlas?1:0;
      u.steps.value=quality===2?20:quality?14:10;
      const dusk=heat*day;
      if(daylight)tint.set(1.,.844-.277*dusk,.53-.281*dusk);
      else tint.set(.31,.60,1.);
      const strength=indoor||(!atlas&&!disc.z)||dot<-.66?0:
        source.clear**2*source.energy*(daylight?(.119+.066*dusk)*day:.047*(1-day));
      common.energy.value=strength;
      activeSteps=strength>.001?u.steps.value:0;
      if(activeSteps){
        screen.material=scatter;renderer.setRenderTarget(shafts);renderer.render(output,quadCamera)
      }
      if(hdr){
        screen.material=gather;renderer.setRenderTarget(reduced);renderer.render(output,quadCamera)
      }
      screen.material=hdr?compose:fast;renderer.setRenderTarget(null);renderer.render(output,quadCamera);
    }finally{renderer.setRenderTarget(null)}
  }
  return {draw,steps:()=>activeSteps,active:()=>hdr,samples:()=>resolved,mode:()=>mode,setMode(value){
    mode=value;localStorage.setItem('mah-smoothing',mode);release()
  },dispose(){release();scatter.dispose();surface.dispose();fast.dispose();gather.dispose();compose.dispose()}}
};
