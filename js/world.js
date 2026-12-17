'use strict';
'use strict';
const T=THREE, PI=Math.PI, TAU=PI*2, {sin,cos,abs,hypot,min,max,sqrt,atan2}=Math, clamp=(v,a,b)=>min(b,max(v,a)),lerp=(a,b,t)=>a+(b-a)*t;
let seed=19830927;
function rnd(a=0,b=1){seed=Math.imul(seed,1664525)+1013904223>>>0;return a+(seed/4294967296)*(b-a)}
const pick=a=>a[Math.floor(rnd(0,a.length))],V=(x,y,z)=>new T.Vector3(x,y,z),dist=(a,b)=>hypot(a[0]-b[0],a[1]-b[1]);
const scene=new T.Scene(),model=new T.Group(),context=new T.Group(),detail=new T.Group(),exportMode=location.hash==='#export';
scene.add(model,context,detail);model.name='深圳大学 · 粤海校区';context.name='南山天际线';
function elevation(x,z){
 let m=(x+518)/119,n=(z-123)/124,d=m*m+n*n;
 let u=(x+760)/78,v=(z+661)/186,w=(x+442)/132,q=(z+643)/117;
 return 22*max(0,1-d)**2*(1+.065*sin(x/15)*cos(z/20))+10*max(0,1-u*u-v*v)**2+6.4*max(0,1-w*w-q*q)**2;
}
const cache=new Map();
function color(c){if(typeof c!=='string')return c;if(!cache.has(c))cache.set(c,new T.Color(c));return cache.get(c)}
function tint(c,k){return color(c).clone().multiplyScalar(k)}
function canvas(w,h,fn){let a=document.createElement('canvas');a.width=w;a.height=h;fn(a.getContext('2d'),w,h);return a}
function texture(c,repeat=true){let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;if(repeat)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;return t}
const mats={};
function material(name,map=null,params={}){
 const m=new T.MeshLambertMaterial({vertexColors:true,map,...params});m.name=name;mats[name]=m;return name
}
material('solid');material('roof');material('leaves',null,{side:T.DoubleSide});material('metal',null,{side:T.DoubleSide});
function grain(g,w,h,n,sz,a){
 for(let i=0;i<n;i++){g.fillStyle=rnd()>.48?'rgba(33,39,31,'+rnd(0,a)+')':'rgba(255,255,251,'+rnd(0,a)+')';g.fillRect(rnd(0,w),rnd(0,h),rnd(1,sz),rnd(1,sz))}
}
material('water',texture(canvas(512,512,(g,w,h)=>{g.fillStyle='#e8f5fa';g.fillRect(0,0,w,h);for(let i=0;i<6000;i++){g.fillStyle=rnd()<.6?'#4378802e':'#ffffffa0';g.fillRect(rnd(0,512),rnd(0,512),rnd(3,30),rnd(.3,2.5))}})));
const waterMat=mats.water;
if(!exportMode)waterMat.onBeforeCompile=s=>{
 s.uniforms.uTime={value:0};waterMat.userData.clock=s.uniforms.uTime;
 s.vertexShader='varying vec3 wp;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nwp=position;');
 s.fragmentShader='varying vec3 wp; uniform float uTime;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
 vec2 a=wp.xz;
 float q=sin(a.y*11.0+sin(a.x*2.4+uTime*1.4)+uTime)*0.5+0.5;
 float t=cos(a.y*21.0+a.x*1.5+uTime)*0.5+0.5;
 float f=pow(1.-max(0.,normalize(cameraPosition-wp).y),3.);
 outgoingLight=mix(outgoingLight,vec3(.51,.82,.92),.63*f+.1*q*t)+pow(q*t,15.)*vec3(.055,.069,.072);
 #include <opaque_fragment>`);
};
let target=model,batches={},category='地貌';
function batch(m){return batches[m]??=( {p:[],c:[],uv:[],i:[]} )}
function flush(){
 for(let [m,b] of Object.entries(batches)){
  if(!b.i.length)continue;
  let geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(b.c,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2));
  geo.setIndex(b.i);geo.computeVertexNormals();geo.computeBoundingSphere();
  let obj=new T.Mesh(geo,mats[m]);obj.name=category+' · '+m;
  obj.castShadow=category!=='草坪'&&category!=='路网'&&category!=='校道 · 路缘石与标线'&&m!=='water'&&target!==context&&target!==surroundings;
  obj.receiveShadow=target!==context;
  target.add(obj);
 }
 batches={};
}
function section(name,parent=model){flush();category=name;target=parent}
function vert(b,x,y,z,c,u=0,v=0){let k=color(c);b.p.push(x,y,z);b.c.push(k.r,k.g,k.b);b.uv.push(u,v)}
function quad(a,b,c,d,col,m='solid',u=1,v=1,top=col){
 let buf=batch(m),i=buf.p.length/3;
 vert(buf,...a,col,0,0);vert(buf,...b,col,u,0);vert(buf,...c,top,u,v);vert(buf,...d,top,0,v);buf.i.push(i,i+1,i+2,i,i+2,i+3)
}
function tri(a,b,c,col,m='solid',col2=col){let buf=batch(m),i=buf.p.length/3;vert(buf,...a,col);vert(buf,...b,col,1,0);vert(buf,...c,col2,0,1);buf.i.push(i,i+1,i+2)}
function flat(p,h,c,m='solid',scale=8,terrain=false,flip=false){
 let rings=p.map(a=>a.map(([x,z])=>new T.Vector2(x,z))),idx=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1)),pts=rings.flat(),b=batch(m),off=b.p.length/3;
 for(let {x,y:z} of pts)vert(b,x,h+(terrain?elevation(x,z):0),z,typeof c==='function'?c(x,z):c,x/scale,z/scale);
 for(let [i,j,k] of idx){
  let a=pts[i],d=pts[j],e=pts[k],dir=(d.x-a.x)*(e.y-a.y)-(e.x-a.x)*(d.y-a.y);
  if(abs(dir)<.00001)continue;
  if((dir>0)!==flip)b.i.push(off+i,off+k,off+j);else b.i.push(off+i,off+j,off+k)
 }
}
const metreMaterials={stucco:3.5,stonewall:3.1,grit:2.9,timber:2.5,tile:3.65,rock:3.4,road:4.5};
function sides(p,y,Y,c,m='solid',floors=1,top=c){
 for(let [j,ring] of p.entries()){
  if((T.ShapeUtils.area(ring.map(([x,z])=>new T.Vector2(x,z)))>0)!==(j===0))ring=[...ring].reverse();
  ring.forEach(([x,z],i)=>{
   const [X,Z]=ring[(i+1)%ring.length],w=hypot(x-X,z-Z);if(w<.01)return;
   quad([X,y,Z],[x,y,z],[x,Y,z],[X,Y,Z],c,m,metreMaterials[m]?w/metreMaterials[m]:max(1,Math.round(w/(m==='stone'?2.55:3.45)))/4,metreMaterials[m]?(Y-y)/metreMaterials[m]:floors/3,top)
  })
 }
}
function prism(p,y,Y,c,m='solid',top='#e5e2d9',f=1){sides(p,y,Y,c,m,f);flat(p,Y,top,'roof',16)}
function local(x,z,u,v,a=0){return [x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)]}
function rect(x,z,w,d,a=0){return [[local(x,z,-w/2,-d/2,a),local(x,z,w/2,-d/2,a),local(x,z,w/2,d/2,a),local(x,z,-w/2,d/2,a)]]}
function box(x,y,z,w,h,d,c,a=0,m='solid',fl=1,cap=c){
 let p=rect(x,z,w,d,a);sides(p,y,y+h,c,m,fl);
 let [A,B,C,E]=p[0].map(([u,v])=>[u,y+h,v]);quad(E,C,B,A,cap,metreMaterials[m]?m:'solid',w/(metreMaterials[m]||1),d/(metreMaterials[m]||1));if(y>.18)quad([A[0],y,A[2]],[B[0],y,B[2]],[C[0],y,C[2]],[E[0],y,E[2]],tint(c,.7))
}
function bar(a,b,w,h,y,c,m='solid'){
 let [x,z]=a,[X,Z]=b;box((x+X)/2,y,(z+Z)/2,hypot(X-x,Z-z)+.01,h,w,c,atan2(Z-z,X-x),m)
}
function beam(A,B,r,c,n=6,r2=r,m='solid'){
 let v=V(...B).sub(V(...A)).normalize(),u=V(0,1,0);
 if(abs(v.y)>.97)u.set(1,0,0);
 u.cross(v).normalize();let w=v.clone().cross(u);
 let R=(P,i,r)=>V(...P).addScaledVector(u,r*cos(i*TAU/n)).addScaledVector(w,r*sin(i*TAU/n)).toArray();
 for(let i=0;i<n;i++){let a=R(A,i,r),b=R(A,i+1,r),d=R(B,i,r2),e=R(B,i+1,r2);quad(a,b,e,d,c,m);tri(B,d,e,c,m)}
}
function cyl(x,y,z,r,h,c,n=16,r2=r){beam([x,y,z],[x,y+h,z],r,c,n,r2)}
function ellipse(x,z,rx,rz,a=0,N=48){return Array.from({length:N},(_,i)=>local(x,z,rx*cos(i*TAU/N),rz*sin(i*TAU/N),a))}
function ring(x,z,r,w,y,c,a=0,end=TAU,scale=1){
 let N=Math.ceil(64*(end-a)/TAU),t=(r,i)=>[x+cos(a+(end-a)*i/N)*r,y,z+sin(a+(end-a)*i/N)*r*scale];
 for(let i=0;i<N;i++)quad(t(r,i),t(r,i+1),t(r+w,i+1),t(r+w,i),c)
}
function sign(label,x,y,z,w,h,a=0,ink='#91273f',bg=null){
 let key='字 · '+label+ink;
 if(!mats[key]){
  const tw=1024,th=Math.max(64,Math.round(tw*h/w));
  let tex=texture(canvas(tw,th,(g,W,H)=>{
   if(bg){g.fillStyle=bg;g.fillRect(0,0,W,H)}
   g.font='bold '+~~(H*.82)+'px "Songti SC","STSong","PingFang SC",serif';g.textBaseline='middle';g.textAlign='center';g.fillStyle=ink;g.fillText(label,W/2,H*.52,W*.94)
  }),false);material(key,tex,{alphaTest:.42,side:T.DoubleSide})
 }
 let [x1,z1]=local(x,z,-w/2,0,a),[x2,z2]=local(x,z,w/2,0,a);
 quad([x1,y,z1],[x2,y,z2],[x2,y+h,z2],[x1,y+h,z1],'#ffffff',key)
}
function terrain(){
 section('草坪');
 for(let p of D.ground)flat(p,0,(x,z)=>tint('#fcfff4',.93+.11*sin(x*.075+z*.061)+.09*cos(z*.045-x*.071)),'grass',3.65,true);
 // A narrow backing layer fills survey rounding seams.
 flat(D.boundary,-.24,'#ecf7eb','grass');sides(D.boundary,-7,0,'#c2b59e');
 section('路网');
 for(let p of D.r3)flat(p,.036,'#f6f6fb','road',5.3,true);
 for(let p of D.w3){
  let [x,z]=p[0][0],hill=hypot(x+519,z-113)<122;
  flat(p,.045,hill?'#f1cda7':'#fbfaf7',hill?'grit':'tile',hill?2.56:3.65,true)
 }
 for(let p of D.water){
  flat(p,.008,'#537c6b','water',10);
  for(let line of p)for(let i=0;i<line.length;i++)bar(line[i],line[(i+1)%line.length],.54,.26,-.12,'#ebe9e5','stonewall')
 }
 for(let [width,l,k] of D.routes){
  if(width>=8 && k!=='231530787'){
   let next=2;
   for(let i=1;i<l.length;i++){
    let a=l[i-1],b=l[i],len=dist(a,b),ang=atan2(b[1]-a[1],b[0]-a[0]);
    if(len<.1)continue;
    for(;next<len;next+=7){
     let [x,z]=local(...a,next,0,ang);if(elevation(x,z)>.01)continue;
     flat(rect(x,z,3.4,.131,ang),.057,'#f3f1e7')
    }next-=len;
   }
  }
  if(['231304732','231664129','1275154044','231304733'].includes(k)){
   for(let i=1;i<l.length;i++){
    let a=l[i-1],b=l[i],ang=atan2(b[1]-a[1],b[0]-a[0]);bar(a,b,3.4,.2,-.025,'#ffe7d2','timber');
    for(let s of [-1,1]){
     let p=local(...a,0,s*1.5,ang),q=local(...b,0,s*1.5,ang);
     bar(p,q,.16,.12,1.12,'#f7e8d1','timber');bar(p,q,.08,.084,.61,'#d3cdc4','timber');
     for(let j=0;j<dist(p,q);j+=2){let [x,z]=local(...p,j,0,ang);box(x,0,z,.134,1.16,.134,'#dad0c2',ang,'timber')}
    }
   }
  }
 }
}
