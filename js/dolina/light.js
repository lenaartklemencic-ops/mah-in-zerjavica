// Shafts are integrated at reduced resolution. Only the high tier runs HDR, AO and bloom.
// The small buffer carries scattered light in RGB and local occlusion in alpha.
Dolina.light=function(T,renderer){
  const supported=renderer.extensions.has('EXT_color_buffer_float');
  const quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const surface=new T.PlaneGeometry(2,2);
  const output=new T.Scene(),screen=new T.Mesh(surface,null);
  screen.frustumCulled=false;output.add(screen);
  let frame=null,reduced=null,shafts=null,hdr=false,tier=-1;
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
  const fromClip=new T.Matrix4(),toShadow=new T.Matrix4(),origin=new T.Vector3(),key=new T.Vector3();
  const shaftColor=new T.Vector3();
  const sunUV=new T.Vector3(),pixel=new T.Vector2(),clip=new T.Vector2();
  const common={
    picture:{value:null},depthImage:{value:null},pixel:{value:pixel},clip:{value:clip},
    sunUV:{value:sunUV},shaftColor:{value:shaftColor},rays:{value:null},strength:{value:0},warmth:{value:0},day:{value:1},outdoor:{value:1}
  };
  const shader=(code,uniforms)=>new T.ShaderMaterial({
    uniforms:{...common,...uniforms},depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 p;
      void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 p;
      uniform sampler2D picture,depthImage;
      uniform vec2 pixel,clip;
      uniform vec3 sunUV,shaftColor;
      uniform sampler2D rays;
      uniform float strength,warmth,day,outdoor;
      float zAt(vec2 uv){
        float depth=texture2D(depthImage,uv).r;
        return clip.x*clip.y / (clip.y-depth*(clip.y-clip.x));
      }
      vec3 sunlightAt(float z){
        vec2 light=texture2D(rays,p).rg;
        // Limit interpolation across a foreground silhouette.
        float edge=min(1.,(z+.28)/(light.y*22.+.28));
        return shaftColor*(light.x*light.x)*edge;
      }
      float valleyLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
    `+code
  });
  // Three's PCF shadow map contains packed orthographic light depth.
  // March a camera ray only as far as the nearest opaque surface, reusing
  // the exact matrix cached with this frame's tree and roof shadows.
  const beams=shader(`
    #include <packing>
    uniform mat4 fromClip,toShadow;
    uniform vec3 eye,key;
    uniform sampler2D shadowAtlas;
    uniform float clock,hasAtlas,steps;
    void main(){
      vec4 farPoint=fromClip*vec4(p*2.-1.,1.,1.);
      vec3 ray=(farPoint.xyz/farPoint.w-eye)/clip.y;
      float z=min(22.,zAt(p));
      float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
      float forward=max(0.,dot(normalize(ray),key));
      float phase=.073+.49*forward*forward+.34*pow(forward,6.);
      float intensity=0.;
      if(hasAtlas>.5){
        vec3 a=(toShadow*vec4(eye,1.)).xyz;
        vec3 b=(toShadow*vec4(ray,0.)).xyz;
        float stride=z/steps;
        float volume=0.,total=0.;
        for(int i=0;i<36;i++){
          if(float(i)>=steps)break;
          float d=(float(i)+seed)*stride;
          vec3 q=a+b*d;
          float border=max(abs(q.x-.5),abs(q.y-.5));
          float edge=1.-smoothstep(.404,.494,border);
          float closest=unpackRGBAToDepth(texture2D(shadowAtlas,q.xy));
          float lit=smoothstep(-.0014,.0014,closest-q.z+.00014);
          vec3 w=eye+ray*d;
          // Slow airborne veils in world space make shafts breathe as the sun moves.
          float haze=.81+.12*sin(dot(w,vec3(.69,.34,.47))+clock*.61)
                       +.07*sin(dot(w,vec3(-1.51,.15,.91))-clock*.41);
          float weight=haze*edge*smoothstep(.35,2.4,d)*(1.-smoothstep(12.,22.,d));
          volume+=weight*lit;total+=weight;
        }
        float blocked=1.-volume/max(.001,total);
        float dapple=smoothstep(.018,.28,blocked);
        intensity=phase*volume*stride*mix(.019,.103,dapple);
      }
      // During flight there is no local shadow atlas. Use only partial sky
      // openings here so looking directly into clear sky adds no second halo.
      else if(sunUV.z>0.&&forward>.49){
        vec2 delta=sunUV.xy-p;
        float light=0.;
        for(int i=0;i<12;i++){
          float r=(float(i)+seed)/12.;
          vec2 pos=p+delta*r*.94;
          float visibility=smoothstep(104.,186.,zAt(pos));
          light+=visibility*(1.-r*.77);
        }
        float gap=clamp(light/(12.-.77*(5.5+seed)),0.,1.);
        float radial=4.*gap*(1.-gap);
        float facing=pow(forward,7.);
        intensity+=radial*facing*sunUV.z*smoothstep(.8,8.,z)*.23;
      }
      gl_FragColor=vec4(sqrt(clamp(intensity*strength,0.,1.)),z/22.,0.,1.);
    }`,{fromClip:{value:fromClip},toShadow:{value:toShadow},eye:{value:origin},key:{value:key},
         shadowAtlas:{value:null},clock:{value:0},hasAtlas:{value:0},steps:{value:20}});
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
      gl_FragColor=vec4(smoothEdge(texture2D(picture,p).rgb),1.);
      #include <colorspace_fragment>
    }`);
  const simple=shader(`
    ${edges}
    void main(){
      vec3 rgb=smoothEdge(texture2D(picture,p).rgb);
      rgb+=sunlightAt(zAt(p));
      gl_FragColor=vec4(rgb,1.);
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
      float depth=zAt(p);
      vec3 rgb=smoothEdge(texture2D(picture,p).rgb);
      rgb*=mix(1.,g.a,.88);
      rgb+=bloom*.253+sunlightAt(depth);
      float y=valleyLuma(rgb);
      rgb*=mix(vec3(.84,.966,1.06),vec3(1.05,1.,.945),smoothstep(.003,.29,y));
      rgb=mix(vec3(y),rgb,1.04);
      rgb*=vec3(1.+warmth*.109,1.,1.-warmth*.089);
      // Compress highlights without hard clipping and retain detail in the shadows.
      rgb=max(rgb,vec3(0.));
      rgb*=mix(.79,1.12,smoothstep(.03,.24,y));
      rgb=(rgb*(2.03*rgb+.88))/(rgb*(2.00*rgb+1.07)+.68);
      rgb+=vec3(.001,.002,.003);
      gl_FragColor=vec4(rgb,1.);
      #include <colorspace_fragment>
    }`,{lightMap:{value:null}});
  function release(){
    frame?.dispose();reduced?.dispose();shafts?.dispose();
    frame=reduced=shafts=null;hdr=false;
    beams.uniforms.shadowAtlas.value=null;
    common.rays.value=common.picture.value=common.depthImage.value=compose.uniforms.lightMap.value=null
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
    const ratio=[5,4,3][quality];
    shafts=new T.WebGLRenderTarget(Math.ceil(w/ratio),Math.ceil(h/ratio),{depthBuffer:false});
    pixel.set(1/w,1/h);common.picture.value=frame.texture;common.depthImage.value=frame.depthTexture;
    common.rays.value=shafts.texture
  }
  renderer.info.autoReset=false;
  const worldDir=new T.Vector3();
  function draw(scene,camera,quality,source,indoor,shadow,clock){
    const {day,heat,clear,energy}=source;
    key.copy(source.key);
    const facing=camera.getWorldDirection(worldDir).dot(key);
    const {width,height}=renderer.domElement;
    allocate(width,height,quality);clip.set(camera.near,camera.far);
    if(quality===0||indoor&&quality<2){
      try{
        renderer.setRenderTarget(frame);renderer.render(scene,camera);
        screen.material=fast;renderer.setRenderTarget(null);renderer.render(output,quadCamera)
      }finally{renderer.setRenderTarget(null)}
      return
    }
    origin.copy(camera.position);
    fromClip.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
    sunUV.copy(origin).addScaledVector(key,100).project(camera).multiplyScalar(.5).addScalar(.5);
    const outside=Math.max(0,Math.abs(sunUV.x-.5)-.49,Math.abs(sunUV.y-.5)-.49);
    sunUV.z=facing<.25?0:Math.max(0,1-outside*4.5);
    common.strength.value=indoor?0:energy*clear*clear*(.154+.126*day+.11*heat*day);
    shaftColor.set(.059+.242*day+.18*heat*day,.112+.152*day-.024*heat*day,.219-.05*day-.063*heat*day);
    common.day.value=day;common.warmth.value=indoor?0:heat*day;common.outdoor.value=indoor?0:1;
    try{
      renderer.setRenderTarget(frame);renderer.render(scene,camera);
      const u=beams.uniforms;
      const useShadow=!indoor&&quality>0&&shadow?.map;
      if(useShadow)toShadow.copy(shadow.matrix);
      u.shadowAtlas.value=useShadow?shadow.map.texture:null;
      u.hasAtlas.value=useShadow?1:0;u.steps.value=hdr?36:24;u.clock.value=clock;
      screen.material=beams;renderer.setRenderTarget(shafts);renderer.render(output,quadCamera);
      if(hdr){
        screen.material=gather;renderer.setRenderTarget(reduced);renderer.render(output,quadCamera)
      }
      screen.material=hdr?compose:simple;renderer.setRenderTarget(null);renderer.render(output,quadCamera)
    }finally{renderer.setRenderTarget(null)}
  }
  return {draw,active:()=>hdr,samples:()=>resolved,mode:()=>mode,setMode(value){
    mode=value;localStorage.setItem('mah-smoothing',mode);release()
  },dispose(){release();surface.dispose();fast.dispose();simple.dispose();beams.dispose();gather.dispose();compose.dispose()}}
};
