'use strict';
// Rebuild the gold rings' normals across curved bands and add the shallow reflective pool.
function plazaPolish(){
 const brushed=model.children.filter(o=>o.material===mats.brushed&&o.name.includes('天人广场'));
 for(let obj of brushed){
  const pos=obj.geometry.attributes.position,n=obj.geometry.attributes.normal;
  let common=new Map();
  for(let i=0;i<pos.count;i++){
   let key=[pos.getX(i),pos.getY(i),pos.getZ(i)].map(a=>Math.round(a*10100)).join('-');
   if(!common.has(key))common.set(key,[]);
   common.get(key).push([i,V(n.getX(i),n.getY(i),n.getZ(i))])
  }
  for(let verts of common.values()){
   for(let [i,a]of verts){
    let sum=V(0,0,0);
    for(let [,b]of verts)if(a.dot(b)>.934)sum.add(b);
    sum.normalize();n.setXYZ(i,sum.x,sum.y,sum.z)
   }
  }
  n.needsUpdate=true;
 }
 const material=new T.MeshPhongMaterial({color:'#3b7769',shininess:81,specular:0x8ce8bb,side:T.FrontSide});
 material.onBeforeCompile=s=>{
  s.uniforms.seconds=foliageTime;s.uniforms.lit=skyM.uniforms.sdir;
  s.uniforms.projectionR={value:refMat};s.uniforms.poolTex=refTexture;s.uniforms.canReflect=reflective;
  s.vertexShader='varying vec3 Wpool;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   Wpool=(modelMatrix*vec4(position,1.)).xyz;
  `);
  s.fragmentShader='uniform float seconds,canReflect; uniform mat4 projectionR;uniform sampler2D poolTex;uniform vec3 lit;varying vec3 Wpool;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 rel=Wpool.xz-vec2(-533.,-131.);
   float t=seconds;
   vec2 ripple=vec2(sin(dot(rel,vec2(6.7,11.1))+.77*sin(7.1*rel.x+t*2.)+t*4.7),
                    cos(dot(rel,vec2(-11.2,9.6))+.68*sin(12.2*rel.y-t*1.7)+t*3.5));
   ripple+=.52*vec2(cos(dot(rel,vec2(15.21,21.))+.62*sin(21.56*rel.x-t*2.9)-t*6.4),
                    sin(dot(rel,vec2(-24.,16.37))+.77*sin(17.*rel.y+t*2.25)+t*7.3));
   float impact=length(rel)-1.66;
   ripple+=.76*sin(impact*17.8-t*8.22)*normalize(rel)*exp(-.63*impact);
   vec3 dir=normalize(cameraPosition-Wpool);
   vec3 n=normalize(vec3(.024*ripple.x,1.,.033*ripple.y));
   float shine=pow(max(0.,dot(dir,reflect(-lit,n))),182.);
   float f=pow(1.-max(0.,dot(dir,n)),3.7);
   if(canReflect>.5){
    vec4 projection=projectionR*vec4(Wpool,1.);
    vec2 tex=.5+.5*projection.xy/projection.w;
    tex+=vec2(.008,.014)*ripple;
    vec3 m=texture2D(poolTex,tex).rgb;
    outgoingLight=mix(outgoingLight*.59+vec3(.0,.031,.032),m,.22+.48*f);
   }
   outgoingLight+=shine*vec3(1.,.8,.4)+.02*max(ripple.x,0.)*max(ripple.y,0.);
   #include <opaque_fragment>
  `)
 };
 const disc=new T.Mesh(new T.CircleGeometry(7.026,171),material);
 disc.rotation.x=-PI/2;disc.position.set(-533,.395,-131);disc.receiveShadow=true;disc.name='天人广场 · 喷泉水面';
 scene.add(disc);return disc;
}
