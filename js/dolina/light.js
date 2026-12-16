// Optional high tier. Keep the HUD and text outside the linear light pipeline.
// The small buffer carries scattered light in RGB and local occlusion in alpha.
Dolina.light=function(T,renderer){
  const supported=renderer.extensions.has('EXT_color_buffer_float');
  const quadCamera=new T.OrthographicCamera(-1,1,1,-1,0,1);
  const surface=new T.PlaneGeometry(2,2);
  const output=new T.Scene(),screen=new T.Mesh(surface,null);
  screen.frustumCulled=false;output.add(screen);
  let frame=null,reduced=null;
  const sunUV=new T.Vector3(),pixel=new T.Vector2(),clip=new T.Vector2();
  const common={
    picture:{value:null},depthImage:{value:null},pixel:{value:pixel},clip:{value:clip},
    sunUV:{value:sunUV},strength:{value:0},warmth:{value:0},day:{value:1},outdoor:{value:1}
  };
  const shader=(code,uniforms)=>new T.ShaderMaterial({
    uniforms:{...common,...uniforms},depthWrite:false,depthTest:false,
    vertexShader:`varying vec2 p;
      void main(){p=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:`
      varying vec2 p;
      uniform sampler2D picture,depthImage;
      uniform vec2 pixel,clip;
      uniform vec3 sunUV;
      uniform float strength,warmth,day,outdoor;
      float zAt(vec2 uv){
        float depth=texture2D(depthImage,uv).r;
        return clip.x*clip.y / (clip.y-depth*(clip.y-clip.x));
      }
      float valleyLuma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
    `+code
  });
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
      if(strength>.001){
        // Integrate light through real gaps in the canopy, not through walls.
        vec2 delta=sunUV.xy-p;
        float dist=length(delta*vec2(pixel.y/pixel.x,1.));
        float scatter=0.;
        float seed=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
        for(int i=0;i<14;i++){
          float r=(float(i)+seed)/14.;
          vec2 pos=p+delta*r*.88;
          float d=zAt(pos);
          float sky=smoothstep(42.,90.,d);
          scatter+=sky*(1.-r*.86);
        }
        float rays=pow(scatter/8.,1.32)*exp(-4.2*dist)*strength;
        glow+=vec3(1.77,1.19,.56)*rays;
      }
      gl_FragColor=vec4(glow,visibility);
    }`);
  const compose=shader(`
    uniform sampler2D lightMap;
    vec3 fetchAt(vec2 d){return texture2D(picture,p+pixel*d).rgb;}
    vec3 smoothEdge(vec3 c){
      vec3 a=fetchAt(vec2(-.75,-.75)),b=fetchAt(vec2(.75,-.75));
      vec3 d=fetchAt(vec2(-.75,.75)),e=fetchAt(vec2(.75,.75));
      vec4 l=vec4(valleyLuma(a),valleyLuma(b),valleyLuma(d),valleyLuma(e));
      float lo=min(min(l.x,l.y),min(l.z,l.w)),hi=max(max(l.x,l.y),max(l.z,l.w));
      if(hi-lo<max(.012,hi*.15))return c;
      vec2 v=vec2(l.x+l.y-l.z-l.w,l.y+l.w-l.x-l.z);
      v=clamp(v/(min(abs(v.x),abs(v.y))+.09*hi+.001),-3.,3.);
      vec3 along=(fetchAt(-v*.29)+fetchAt(v*.29))*.5;
      return mix(c,along,.72);
    }
    void main(){
      vec4 g=texture2D(lightMap,p);
      vec3 bloom=g.rgb*.36;
      vec2 s=pixel*4.;
      bloom+=.16*(texture2D(lightMap,p+vec2(s.x,s.y)).rgb+texture2D(lightMap,p+vec2(s.x,-s.y)).rgb+
                  texture2D(lightMap,p+vec2(-s.x,s.y)).rgb+texture2D(lightMap,p-s).rgb);
      float depth=zAt(p);
      vec3 rgb=smoothEdge(texture2D(picture,p).rgb);
      rgb*=mix(1.,g.a,.88);
      // Low mist near the valley floor, with cool shadows and warm sun-facing haze.
      float layer=smoothstep(5.,33.,depth)*(1.-smoothstep(58.,110.,depth))*outdoor;
      rgb=mix(rgb,mix(vec3(.021,.055,.098),vec3(.7,.74,.72),day),layer*mix(.081,.022,day));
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
  function release(){
    frame?.dispose();reduced?.dispose();frame=reduced=null;
    common.picture.value=common.depthImage.value=compose.uniforms.lightMap.value=null
  }
  function allocate(w,h){
    if(frame&&frame.width===w&&frame.height===h)return;
    release();
    frame=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,depthTexture:new T.DepthTexture(w,h)});
    reduced=new T.WebGLRenderTarget(Math.ceil(w/2),Math.ceil(h/2),{type:T.HalfFloatType,depthBuffer:false});
    pixel.set(1/w,1/h);common.picture.value=frame.texture;common.depthImage.value=frame.depthTexture;
    compose.uniforms.lightMap.value=reduced.texture
  }
  renderer.info.autoReset=false;
  const worldDir=new T.Vector3();
  function draw(scene,camera,quality,sun,day,dusk,cloud,indoor){
    if(quality<2||!supported){
      if(frame)release();
      renderer.render(scene,camera);return
    }
    const {width,height}=renderer.domElement;
    allocate(width,height);clip.set(camera.near,camera.far);
    sunUV.copy(camera.position).addScaledVector(sun,100).project(camera).multiplyScalar(.5).addScalar(.5);
    const facing=camera.getWorldDirection(worldDir).dot(sun);
    const outside=Math.max(0,Math.abs(sunUV.x-.5)-.49,Math.abs(sunUV.y-.5)-.49);
    common.strength.value=indoor||facing<.22?0:Math.max(0,1-outside*7)*day*(.23+.52*dusk)*(1-cloud);
    common.day.value=day;common.warmth.value=indoor?0:dusk*day*(1-cloud);common.outdoor.value=indoor?0:1;
    try{
      renderer.setRenderTarget(frame);renderer.render(scene,camera);
      screen.material=gather;renderer.setRenderTarget(reduced);renderer.render(output,quadCamera);
      screen.material=compose;renderer.setRenderTarget(null);renderer.render(output,quadCamera)
    }finally{renderer.setRenderTarget(null)}
  }
  return {draw,active:()=>!!frame,dispose(){release();surface.dispose();gather.dispose();compose.dispose()}}
};
