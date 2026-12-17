'use strict';
// A single colour and depth pass. SSAO is optional on integrated/mobile hardware.
let finishFX=null,highQuality=!portable&&renderer.capabilities.isWebGL2&&renderer.extensions.has('EXT_color_buffer_float'),filmMode=false;
function makeCameraPass(){
 const rt=new T.WebGLRenderTarget(16,16,{type:T.HalfFloatType,depthBuffer:true,stencilBuffer:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter,samples:4});
 rt.depthTexture=new T.DepthTexture(16,16,T.UnsignedIntType);
 const fs=new T.Scene(),fc=new T.OrthographicCamera(-1,1,1,-1,0,1);
 const uniforms={frame:{value:rt.texture},depthMap:{value:rt.depthTexture},planes:{value:new T.Vector2()},lens:{value:new T.Vector2()},px:{value:new T.Vector2()},solar:{value:new T.Vector3()},grade:{value:0}};
 const shader=new T.ShaderMaterial({uniforms,depthWrite:false,depthTest:false,
  vertexShader:`varying vec2 uvP;void main(){uvP=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`varying vec2 uvP;
  uniform sampler2D frame,depthMap;
  uniform vec2 planes,lens,px;
  uniform vec3 solar;
  uniform float grade;
  vec3 where(vec2 uv){
   float d=texture2D(depthMap,uv).x;
   float z=planes.x*planes.y/(planes.y+d*(planes.x-planes.y));
   return vec3((uv*2.-1.)*lens,-1.)*z;
  }
  float shade(vec3 p,vec3 n){
   float z=-p.z,range=clamp(.49+z*.026,.5,3.45);
   float radius=min(.087,range/(z*lens.y)*.46);
   float angle=6.283185*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
   vec2 dir=vec2(cos(angle),sin(angle));
   float ao=0.;
   for(int i=0;i<12;i++){
    float s=(float(i)+.48)/12.;
    vec2 uv=uvP+dir*vec2(lens.y/lens.x,1.)*(max(px.y*1.55,radius*s*s));
    vec3 d=where(uv)-p;
    float len=length(d);
    float occ=max(dot(n,d)/max(len,.00002)-.138,0.);
    ao+=occ*(1.-smoothstep(range*.28,range,len))*smoothstep(.00021,.0045,len);
    dir=mat2(-.73737,.67549,-.67549,-.73737)*dir;
   }
   return clamp(1.-.158*ao,.50,1.);
  }
  vec3 film(vec3 c){
   vec3 t=max(vec3(0.),c-.0035);
   vec3 L=1.-exp(-1.18*t);
   return mix(t*1.054,L*.998+.015,smoothstep(.21,1.49,t));
  }
  void main(){
    vec3 p=where(uvP),normal=normalize(cross(dFdx(p),dFdy(p)));
    vec3 c=texture2D(frame,uvP).rgb;
    if(-p.z<190.&&normal.z>0.&&length(normal)>.88){
     float ao=shade(p,normal);
     c*=mix(ao,1.,smoothstep(112.,190.,-p.z));
    }
    vec3 ray=normalize(vec3((uvP*2.-1.)*lens,-1.));
    float sun=max(dot(ray,solar),0.);
    float y=dot(c,vec3(.2126,.7152,.0722));
    c=mix(c,vec3(y),.064);
    c=mix(c*vec3(.965,1.018,1.069),c*vec3(1.059,1.01,.958),smoothstep(.024,.42,y));
    c+=vec3(1.,.86,.64)*pow(sun,13.)*.048;
    c=film(c);
    float v=dot(uvP-.5,uvP-.5);
    c*=1.-(.19+.13*grade)*v;
    c+=vec3(.0036,.0046,.0069);
    gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
  }`});
 const plane=new T.Mesh(new T.PlaneGeometry(2,2),shader);
 plane.frustumCulled=false;fs.add(plane);
 let dims=new T.Vector2();
 return ()=>{
  renderer.getDrawingBufferSize(dims);
  if(rt.width!==dims.x||rt.height!==dims.y)rt.setSize(dims.x,dims.y);
  uniforms.planes.value.set(camera.near,camera.far);
  uniforms.lens.value.set(1/camera.projectionMatrix.elements[0],1/camera.projectionMatrix.elements[5]);
  uniforms.px.value.set(1/dims.x,1/dims.y);
  uniforms.solar.value.copy(skyM.uniforms.sdir.value).transformDirection(camera.matrixWorldInverse);
  uniforms.grade.value=(filmMode||tourSession)?1:0;
  renderer.setRenderTarget(rt);renderer.render(scene,camera);
  renderer.setRenderTarget(null);renderer.render(fs,fc)
 }
}
function drawScene(){
 if(exportMode||!highQuality){renderer.render(scene,camera);return}
 if(!finishFX)finishFX=makeCameraPass();
 finishFX()
}
