'use strict';
const surroundings=new T.Group();scene.add(surroundings);
function outskirts(){
 section('城市道路',surroundings);
 flat(rect(-470,-185,15000,15000),-1.9,'#e5e6da');
 D.street.forEach(p=>flat(p,-1.34,'#c7cfce'));
 D.border.forEach(p=>flat(p,-.13,'#bdceae'));
 section('城市轮廓',surroundings);
 for(let [p,h,n] of D.city)flat(p,-.8,'#d2d8d5')
 flush()
}
function occlusion(){
 const size=portable?1536:3072,k=size/1500;
 let ao=canvas(size,size,(g,W,H)=>{
  g.fillStyle='white';g.fillRect(0,0,W,H);
  g.save();g.scale(k,k);g.translate(1200,950);
  for(let [x,z,r,t] of D.trees){
   let R=t===1?r*.8:r*1.75;
   let a=g.createRadialGradient(x,z,.05,x,z,R);
   a.addColorStop(0,'#0d190da0');a.addColorStop(.45,'#0d190d4a');a.addColorStop(1,'#0d190d00');g.fillStyle=a;g.fillRect(x-R,z-R,2*R,2*R)
  }
  g.restore();
  let f=canvas(size,size,b=>{
   b.scale(k,k);b.translate(1200,950);for(let o of D.buildings)plot(b,o.p,'black');
   plot(b,rect(-445,-463,55,54),'black');plot(b,rect(-558,-268,62,62,libAng),'black');
  });
  for(let [r,a] of [[13,.48],[4,.51],[1,.4]]){
   g.filter='blur('+r+'px)';g.globalAlpha=a;g.drawImage(f,0,0)
  }
  g.filter='none';g.globalAlpha=1;
  g.scale(k,k);g.translate(1200,950);
  for(let p of D.water){plot(g,p,'#eef4ee');g.strokeStyle='#56654755';g.lineJoin='round';g.lineWidth=3;g.stroke()}
 });
 let tex=texture(ao,false);tex.colorSpace=T.NoColorSpace;
 for(let m of [mats.tile,mats.road,mats.grass,mats.grit,mats.solid,mats.stucco,mats.stonewall,mats.timber]){
  m.onBeforeCompile=s=>{
   s.uniforms.aoGround={value:tex};
   s.vertexShader='varying vec3 gpos;\n'+s.vertexShader.replace('#include <worldpos_vertex>',`
    #include <worldpos_vertex>
    gpos=position;
    #ifdef USE_INSTANCING
    gpos=(instanceMatrix * vec4(position,1.)).xyz;
    #endif
   `);
   s.fragmentShader='uniform sampler2D aoGround; varying vec3 gpos;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec2 uvG=(gpos.xz+vec2(1200.,950.))/1500.;
    float ao=texture2D(aoGround,vec2(uvG.x,1.-uvG.y)).g;
    float sun=sin(0.05*gpos.x)*sin(0.05*gpos.z+.5);
    outgoingLight*=mix(.13+.87*ao+sun*.035,1.,smoothstep(.21,6.0,gpos.y));
    #include <opaque_fragment>
   `)
  }
 }
}
let refTarget=null,refCam=new T.PerspectiveCamera(),refMat=new T.Matrix4(),reflectLast='',refTime=0;
const reflective={value:0},refTexture={value:null};
function mirror(){
 const previous=waterMat.onBeforeCompile;
 waterMat.onBeforeCompile=s=>{
  previous(s);
  s.uniforms.mirrorProjection={value:refMat};s.uniforms.mirrorTexture=refTexture;s.uniforms.reflectionOn=reflective;
  s.fragmentShader='uniform mat4 mirrorProjection;uniform sampler2D mirrorTexture;uniform float reflectionOn;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(reflectionOn>.1){
    vec4 uvQ=mirrorProjection*vec4(wp,1.);
    vec2 uv=.5+.5*uvQ.xy/uvQ.w;
    vec2 shift=vec2(sin(.82*a.x+.21*a.y+uTime)*.002+(q-.5)*.0013,(q-.5)*.008+(t-.5)*.004);
    vec3 m=texture2D(mirrorTexture,uv+shift).rgb;
    vec3 cWater=vec3(.041,.1,.059);
    outgoingLight=mix(cWater,m,.32+.54*f)+.013*q*t+.07*pow(q*t,10.);
   }
   #include <opaque_fragment>
  `)
 };
}
function reflect(time){
 let s=state;
 reflective.value=0;
 if(!s.walk||s.z< -265||s.z>310||s.x> -383||s.pitch<-.52)return;
 if(!refTarget){refTarget=new T.WebGLRenderTarget(portable?480:1024,portable?312:640,{type:!portable&&renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType});refTexture.value=refTarget.texture}
 let key=(filmMode||shotIndex>=0)?time:[s.x.toFixed(1),s.z.toFixed(1),s.yaw.toFixed(3),s.pitch.toFixed(3),s.day,innerWidth,innerHeight].join();
 if(key!==reflectLast&&time-refTime>55){
  reflectLast=key;refTime=time;
  refCam.copy(camera);
  refCam.position.y=.016-camera.position.y;
  let dir=camera.getWorldDirection(V(0,0,0));dir.y*=-1;
  refCam.up.set(0,-1,0);refCam.lookAt(refCam.position.clone().add(dir));refCam.updateMatrixWorld(true);
  // Oblique clip plane removes geometry under the water from its reflected image.
  const plane=new T.Plane(V(0,1,0),-.011).applyMatrix4(refCam.matrixWorldInverse);
  const c=new T.Vector4(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant);
  const p=refCam.projectionMatrix.elements;
  const clip=new T.Vector4((Math.sign(c.x)+p[8])/p[0],(Math.sign(c.y)+p[9])/p[5],-1,(1+p[10])/p[14]);
  c.multiplyScalar(2/c.dot(clip));p[2]=c.x;p[6]=c.y;p[10]=c.z+1;p[14]=c.w;
  refCam.projectionMatrixInverse.copy(refCam.projectionMatrix).invert();
  refMat.multiplyMatrices(refCam.projectionMatrix,refCam.matrixWorldInverse);
  waterMat.visible=false;sky.position.copy(refCam.position);
  renderer.setRenderTarget(refTarget);renderer.render(scene,refCam);renderer.setRenderTarget(null);
  waterMat.visible=true;sky.position.copy(camera.position)
 }
 reflective.value=1
}
