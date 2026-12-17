// Forest light is integrated against the resolved scene depth on all tiers.
// The high tier alone needs an extra reduced-resolution AO and bloom pass.
Dolina.light=function(T,renderer){
  const supported=renderer.extensions.has('EXT_color_buffer_float');
  const quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const surface=new T.PlaneGeometry(2,2);
  const output=new T.Scene(),screen=new T.Mesh(surface,null);
  screen.frustumCulled=false;output.add(screen);
  let frame=null,reduced=null,hdr=false,tier=-1;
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
  const common={picture:{value:null},depthImage:{value:null},pixel:{value:pixel},clip:{value:clip},warmth:{value:0}};
  const shader=(code,uniforms)=>new T.ShaderMaterial({
    uniforms:{...common,...uniforms},depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 p;
      void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 p;
      uniform sampler2D picture,depthImage;
      uniform vec2 pixel,clip;
      uniform float warmth;
      float zAt(vec2 uv){
        float depth=texture2D(depthImage,uv).r;
        return clip.x*clip.y / (clip.y-depth*(clip.y-clip.x));
      }
      float valleyLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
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
      gl_FragColor=vec4(smoothEdge(texture2D(picture,p).rgb),1.);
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
      rgb+=bloom*.253;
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
  // Back faces enclose the illuminated air. For each covered pixel intersect the
  // camera ray with the finite cylinder, then trim the interval at opaque depth.
  // One instanced draw, no noisy temporal sampling and no shadow-map dependency.
  const air=new T.Scene(),uAir={
    depthImage:common.depthImage,pixel:common.pixel,clip:common.clip,
    towards:{value:new T.Vector3()},lightTint:{value:new T.Vector3()},
    seconds:{value:0},strength:{value:0}
  };
  const beamSource=`
    varying vec3 vStart,vExit;
    varying vec4 vTube;
    uniform vec3 towards;
    vec3 sideAxis(){return normalize(vec3(-towards.z,0.,towards.x));}
  `;
  const volume=new T.ShaderMaterial({
    uniforms:uAir,transparent:true,side:T.BackSide,depthTest:false,depthWrite:false,
    blending:T.AdditiveBlending,toneMapped:false,
    vertexShader:beamSource+`
      void main(){
        float r=instanceMatrix[0].x, len=instanceMatrix[1].y;
        vec3 start=instanceMatrix[3].xyz;
        vec3 U=sideAxis(),V=cross(U,-towards);
        vec3 pos=start-towards*((position.y+.5)*len)+1.06*r*(position.x*U+position.z*V);
        vStart=start-cameraPosition;
        vExit=pos-cameraPosition;
        vTube=vec4(r,len,instanceMatrix[2].z,fract(dot(start.xz,vec2(.735,.218))));
        gl_Position=projectionMatrix*viewMatrix*vec4(pos,1.);
      }`,
    fragmentShader:beamSource+`
      uniform sampler2D depthImage;
      uniform vec2 clip,pixel;
      uniform vec3 lightTint;
      uniform float strength,seconds;
      void main(){
        vec3 D=normalize(vExit), A=-towards, origin=-vStart;
        float q=dot(D,A),k=dot(origin,A),r=vTube.x,len=vTube.y;
        vec3 P=D-q*A, O=origin-k*A;
        float aa=max(1e-7,dot(P,P));
        float mid=-dot(P,O)/aa;
        vec3 closest=O+P*mid;
        float delta=r*r-dot(closest,closest);
        if(delta<=0.)discard;
        float span=sqrt(delta/aa);
        float iq=1./(abs(q)<1e-6?1e-6:q);
        float bottom=-k*iq,top=(len-k)*iq;
        float z=texture2D(depthImage,gl_FragCoord.xy*pixel).x;
        float viewZ=clip.x*clip.y/(clip.y-z*(clip.y-clip.x));
        float stopAt=viewZ/max(.002,-(viewMatrix*vec4(D,0.)).z);
        float lo=max(max(mid-span,min(bottom,top)),.08);
        float hi=min(min(mid+span,max(bottom,top)),stopAt);
        if(hi<=lo)discard;
        vec3 U=sideAxis(),V=cross(U,A);
        float scatter=0.,dust=0.;
        float seed=vTube.w;
        float wave=sin(seed*41.+seconds*.71);
        // Stripes run parallel to the incoming light. Integrate the density of
        // a broad shaft and a pair of softer filaments through the visible air.
        for(int i=0;i<3;i++){
          float t=mix(lo,hi,(float(i)+.5)/3.);
          vec3 b=(O+P*t)/r;
          float y=(k+t*q)/len;
          float f=dot(b,U)+.035*wave;
          float band=.34+.34*exp(-29.*f*f);
          float fringe=1.-smoothstep(.015,1.,dot(b,b));
          scatter+=fringe*band*smoothstep(0.,.135,y)*(1.-smoothstep(.77,1.,y))*smoothstep(.11,1.9,t);
        }
        // Trace the two narrow openings separately. Their axes stay fixed to the
        // trees, even when the observer turns perpendicular to the shaft.
        float threads=0.;
        for(int i=0;i<2;i++){
          float side=i==0?-.245:.33;
          float width=i==0?.255:.148;
          vec3 slit=O-r*(U*(side+.031*wave)+V*(.19-.26*float(i)));
          float t=clamp(-dot(slit,P)/aa,lo,hi);
          vec3 off=(slit+P*t)/(r*width);
          float drift=(k+t*q)/len;
          float fade=smoothstep(.03,.18,drift)*(1.-smoothstep(.76,.994,drift));
          float edge=smoothstep(0.,r*width,min(t-lo,hi-t));
          threads+=exp(-1.3*dot(off,off))*fade*edge*smoothstep(.36,2.4,t)*(i==0?.68:.49);
        }
        // Dust travels with the air inside each individual shaft in world space.
        for(int j=0;j<2;j++){
          float y=fract(seed+.5*float(j)+seconds*(.034+.016*seed));
          float angle=6.28*y+18.*seed;
          vec3 mote=vStart+A*(y*len)+r*(U*.39*sin(angle)+V*.37*cos(angle*2.));
          float t=dot(D,mote);
          vec3 gap=mote-t*D;
          if(t>lo&&t<hi) dust+=exp(-dot(gap,gap)/(.00019+.000005*t*t))*sin(3.14159*y)*smoothstep(.75,2.,t);
        }
        float energy=(.211*min(2.51,(hi-lo)/r)*scatter+threads)*(.94+.26*max(0.,-q));
        gl_FragColor=vec4(lightTint,strength*vTube.z*(energy*(1.+.055*wave)+dust*1.65));
      }`
  });
  const beams=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,12,1,false),volume,128);
  beams.instanceMatrix.setUsage(T.DynamicDrawUsage);
  beams.frustumCulled=false;beams.count=0;air.add(beams);
  function illuminate(camera,source,seconds){
    const {day,clear,energy,heat}=source;
    if(!beams.count||clear<.11)return;
    const warm=heat*day;
    uAir.towards.value.copy(source.key);
    uAir.lightTint.value.set(.38+.62*day,.62+.268*day-.271*warm,1.-.39*day-.282*warm);
    uAir.strength.value=clear**1.48*energy*(.156+.075*day+.062*warm);
    uAir.seconds.value=seconds;
    beams.instanceMatrix.needsUpdate=true;
    const previous=renderer.autoClear;
    renderer.autoClear=false;
    try{renderer.render(air,camera)}finally{renderer.autoClear=previous}
  }
  function release(){
    frame?.dispose();reduced?.dispose();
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
    pixel.set(1/w,1/h);common.picture.value=frame.texture;common.depthImage.value=frame.depthTexture
  }
  renderer.info.autoReset=false;
  function draw(scene,camera,quality,source,indoor,_shadow,seconds=0){
    const {day,heat}=source;
    const {width,height}=renderer.domElement;
    allocate(width,height,quality);clip.set(camera.near,camera.far);
    common.warmth.value=indoor?0:heat*day;
    try{
      renderer.setRenderTarget(frame);renderer.render(scene,camera);
      if(hdr){
        screen.material=gather;renderer.setRenderTarget(reduced);renderer.render(output,quadCamera)
      }
      screen.material=hdr?compose:fast;renderer.setRenderTarget(null);renderer.render(output,quadCamera);
      if(!indoor)illuminate(camera,source,seconds)
    }finally{renderer.setRenderTarget(null)}
  }
  return {draw,beams,active:()=>hdr,samples:()=>resolved,mode:()=>mode,setMode(value){
    mode=value;localStorage.setItem('mah-smoothing',mode);release()
  },dispose(){release();beams.dispose();beams.geometry.dispose();volume.dispose();surface.dispose();fast.dispose();gather.dispose();compose.dispose()}}
};
