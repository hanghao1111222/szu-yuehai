'use strict';
const $=id=>document.getElementById(id),view=$('view'),renderer=new T.WebGLRenderer({canvas:view,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false});
const portable=matchMedia('(pointer: coarse)').matches||screen.width<=760;
const camera=new T.PerspectiveCamera(44,1,.8,4400);
const sun=new T.DirectionalLight(0xfff1d3,2.16),skyLight=new T.HemisphereLight(0xe6f3ff,0xffe7cf,1.63);
scene.add(sun,sun.target,skyLight);
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
sun.castShadow=true;sun.shadow.mapSize.setScalar(portable?2048:4096);sun.shadow.bias=-.000012;sun.shadow.normalBias=.033;
let skyM=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color('#579ed8')},low:{value:new T.Color('#ecf7ff')},sdir:{value:V(1,1,1)}},
vertexShader:'varying vec3 v; void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
fragmentShader:`varying vec3 v;uniform vec3 top,low,sdir;
uniform sampler2D skyTex;
void main(){
 vec3 d=normalize(v);float y=clamp(d.y,0.,.99999);
 float rot=atan(d.z,d.x)-atan(sdir.z,sdir.x);
 vec2 skyuv=vec2(rot/6.283185+.599,asin(y)/3.141593+.5);
 #if __VERSION__ >= 300
 vec3 cloud=textureLod(skyTex,skyuv,0.).rgb;
 #else
 vec3 cloud=texture2D(skyTex,skyuv,-10.).rgb;
 #endif
 float u=smoothstep(.001,.29,y);
 vec3 c=mix(low,cloud*top*vec3(1.83,1.69,1.06)+vec3(.066,.14,.165),.95*u);
 float s=max(dot(d,sdir),0.);
 c+=vec3(1.,.81,.59)*(.12*pow(s,9.)+.45*pow(s,650.)+2.*pow(s,6400.));
 gl_FragColor=vec4(c,1.);
 #include <colorspace_fragment>
}`});
const sky=new T.Mesh(new T.SphereGeometry(3400,32,18),skyM);scene.add(sky);sky.renderOrder=-100;sky.material.depthTest=false;
scene.fog=new T.FogExp2(0xdceef6,.00054);
const state={walk:false,x:-518,z:-236,yaw:-.34,pitch:.76,r:796,day:0,people:true,lens:66,select:0,labels:true};
let shadowX=0,shadowZ=0,shadowR=0;
function shadows(force=false){
 const s=state,r=s.walk?92:clamp(s.r*.94,230,1050),x=s.x+sin(s.yaw)*(s.walk?30:0),z=s.z-cos(s.yaw)*(s.walk?30:0);
 if(!force&&hypot(shadowX-x,shadowZ-z)<r*.23&&abs(r-shadowR)<r*.23)return;
 shadowX=x;shadowZ=z;shadowR=r;
 let sc=sun.shadow.camera;sc.left=sc.bottom=-r;sc.right=sc.top=r;sc.near=1900-r*1.45;sc.far=2240+r*1.45;sc.updateProjectionMatrix();
 let dir=[V(-.81,1,.56),V(-1,.42,.18),V(.75,.84,-.42)][s.day].normalize();
 if(tourSession){const warm=(tourSession.warmth||0)/25;dir=V(-1,1.11-.808*warm,.46+.252*warm).normalize()}
 sun.target.position.set(x,0,z);sun.position.copy(dir).multiplyScalar(2100).add(sun.target.position);skyM.uniforms.sdir.value.copy(dir);
 renderer.shadowMap.needsUpdate=true
}
function light(){
 let i=state.day;
 sun.color.set([0xfff2da,0xffce92,0xfff4e2][i]);sun.intensity=[2.74,2.94,2.38][i];
 skyLight.color.set([0xd5e8ff,0xf3dcff,0xd7eaff][i]);skyLight.intensity=[1.36,1.29,1.58][i];
 skyM.uniforms.top.value.set([0x91d2ff,0xc19d93,0x93caff][i]);skyM.uniforms.low.value.set([0xe8f7ff,0xffcd9c,0xf5f6f6][i]);
 scene.fog.color.set([0xdceef6,0xffdebd,0xe6edf4][i]);shadows(true)
}
function resize(){
 camera.aspect=innerWidth/innerHeight;
 renderer.setPixelRatio(min(devicePixelRatio,portable?1.33:1.7,Math.max(1,sqrt(3400000/innerWidth/innerHeight))));
 renderer.setSize(innerWidth,innerHeight,false);camera.updateProjectionMatrix()
}
addEventListener('resize',resize);
function build(){
 terrain();architecture();stadium();garden();vegetation();flush();streetscape();campusImprovements();flush();outskirts();connectCampus();if(!exportMode){occlusion();mirror()}
 light();resize()
}
