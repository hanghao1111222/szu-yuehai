'use strict';
// Subtropical canopy. Each crown is built from branched, independently oriented leaf clusters.
function clusterTexture(type){
 return texture(canvas(768,768,(g,W,H)=>{
  let photo=sourceMaps.leavesA.image;
  const leafCrops=[[17,20,107,333],[144,15,129,311],[286,5,89,268],[398,32,109,281],[531,21,89,286],[8,445,98,314],[140,420,107,341],[277,440,119,291]];
  function drawLeaf(x,y,a,len){
   let c=pick(leafCrops),w=len*rnd(.26,.58);
   g.save();g.translate(x,y);g.rotate(a);g.drawImage(photo,...c,-w*.5,-len,w,len);g.restore()
  }
  function stick(x,y,u,v,w,shade){
   g.strokeStyle=shade;g.lineWidth=w;g.lineCap='round';g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
  }
  function twig(x,y,a,len,d,k){
   let endx=x+sin(a)*len,endy=y-cos(a)*len;
   stick(x,y,endx,endy,d,type==='pink'?'#614131':'#57502c');
   if(k){
    for(let i=0;i<5;i++){
     let s=(i+1)/5;
     twig(lerp(x,endx,s),lerp(y,endy,s),a+(i===4?0:(i%2?1:-1)*rnd(.53,1.25)),len*rnd(.35,.57),d*.46,k-1)
    }
   }else{
    for(let i=0;i<5;i++){
     let s=rnd(.19,1);
     let u=lerp(x,endx,s),v=lerp(y,endy,s),theta=a+(i%2?1:-1)*rnd(.44,1.86);
     drawLeaf(u,v,theta,rnd(35,68));
     if(type==='pink'&&rnd()<.12){
      g.fillStyle=pick(['#ff9aaf','#ec6677','#f976a3','#fec4c3','#ef6288']);
      for(let j=0;j<5;j++){
       let r=j*1.26;g.beginPath();g.ellipse(u+6*cos(r),v+6*sin(r),8,5,r,0,TAU);g.fill()
      }
     }
    }
   }
  }
  if(type==='palm'){
   for(let i=0;i<56;i++)for(let s of [-1,1]){
    let t=(i+rnd(-.32,.32))/56,dy=755-710*t,L=(33+288*Math.pow(max(0,sin(PI*(.12+t*.87))),.62))*rnd(.77,1.14);
    g.fillStyle=pick(['#679139','#92ac39','#617c2a','#5c812c','#728c37','#86a744']);
    g.beginPath();g.moveTo(385,dy);g.quadraticCurveTo(384+s*L*.54,dy-20,384+s*L,dy-65-t*81+rnd(-19,14));g.quadraticCurveTo(384+s*L*.48,dy-52,384+s*3,dy-rnd(10,23));g.fill()
   }
   stick(384,765,384,23,9,'#b3ae55')
  }else if(type==='spray'){
   for(let j=0;j<18;j++){
    let a=(j-8.5)*.151;
    g.save();g.translate(384,727);g.rotate(a);g.drawImage(sourceMaps.acacia.image,222,0,528,427,-100,-rnd(410,687),200,420);g.restore()
   }
  }else{
   stick(384,764,384,526,12,'#695337');
   for(let j=0;j<8;j++){
    let a=(j-3.5)*.355;
    twig(384,562-abs(a)*15,a,(abs(a)>.82?146:233)*rnd(.85,1.19),6,2)
   }
  }
 }),false)
}
function makeLeafMaterials(){
 for(let [m,type] of [['litchi','round'],['bougainvillea','pink'],['frond','palm'],['acacia','spray'],['fern','fern'],['tuft','tuft']]){
  const map=['fern','tuft'].includes(m)?sourceMaps[m]:clusterTexture(type);
  map.name=m;
  material(m,map,{alphaTest:m==='tuft'?.34:.36,side:T.DoubleSide});
  const mat=mats[m];
  if(exportMode)continue;
  mat.shadowSide=T.DoubleSide;
  mat.onBeforeCompile=s=>{
   s.uniforms.breeze=foliageTime;
   s.vertexShader='uniform float breeze; varying float lift;\n'+s.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 p=position;
    #ifdef USE_INSTANCING
      p=vec3(instanceMatrix*vec4(position,1.));
    #endif
    lift=sin(p.x*.56+p.z*.48+breeze*1.51)+.5*sin(p.y*.8+p.z+breeze*2.6);
    transformed.x+=uv.y*lift*.009;
    transformed.z+=uv.y*lift*.004;
   `);
   s.fragmentShader='varying float lift;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    float ao=mix(.55,1.,smoothstep(.0,.83,vMapUv.y));
    vec3 cLeaf=outgoingLight*vec3(.99,.99,1.08)*ao+diffuseColor.rgb*(.046+.012*lift+.024*vMapUv.y);
    outgoingLight=mix(cLeaf,vec3(dot(cLeaf,vec3(.19,.73,.08))),.084);
    #include <opaque_fragment>`)
  }
 }
}
function plantCylinder(A,B,r,R,m='bark',n=7,col='#efeee4'){
 let axis=V(...B).sub(V(...A)),len=axis.length();if(len<.0001)return;
 axis.normalize();let right=V(0,0,1);if(abs(axis.z)>.98)right.set(1,0,0);
 right.cross(axis).normalize();let up=axis.clone().cross(right);
 let b=batch(m),start=b.p.length/3;
 for(let i=0;i<=n;i++){
  let q=i*TAU/n,dir=right.clone().multiplyScalar(cos(q)).addScaledVector(up,sin(q));
  vert(b,...V(...A).addScaledVector(dir,r).toArray(),tint(col,.8),i/n,0);
  vert(b,...V(...B).addScaledVector(dir,R).toArray(),col,i/n,len*2.1);
  if(i<n){let k=start+i*2;b.i.push(k,k+2,k+3,k,k+3,k+1)}
 }
}
function leafFan(P,az,tilt,w,L,col,m,roll=0){
 let centre=V(...P),dir=V(cos(az)*cos(tilt),sin(tilt),sin(az)*cos(tilt)),across=V(-sin(az),0,cos(az)).applyAxisAngle(dir,roll).multiplyScalar(w*.5);
 let top=centre.clone().addScaledVector(dir,L),v=(Q,s)=>Q.clone().addScaledVector(across,s).toArray();
 quad(v(centre,-1),v(centre,1),v(top,1),v(top,-1),tint(col,.48),m,1,1,col)
}
function realPalm(near){
 let end=[.079,2.64,-.038];
 plantCylinder([0,-.13,0],end,.065,.042,'palm',near?12:6);
 plantCylinder([.067,2.24,-.032],end,.051,.066,'palm',8,'#b4c474');
 let N=near?21:13;
 for(let i=0;i<N;i++){
  let a=i*2.399,h=.16+i/N*.86,r=rnd(.81,1.2),width=rnd(.11,.16),n=near?7:3;
  let p=(t,k)=>[end[0]+r*t*cos(a)+k*sin(a),end[1]+h*t+.26*sin(t*PI)-.7*t*t-abs(k)*.92,end[2]+r*t*sin(a)-k*cos(a)];
  let b=batch('frond'),c=pick(['#dfd57e','#e3f49f','#c9da9a','#f7fec4','#d9eaad']);
  for(let j=0;j<n;j++)for(let s of [-1,1]){
   let u=j/n,v=(j+1)/n,k=b.p.length/3;
   vert(b,...p(u,0),c,.5,u);vert(b,...p(v,0),c,.5,v);vert(b,...p(v,s*width),c,.5+s*.495,v);vert(b,...p(u,s*width),c,.5+s*.495,u);
   b.i.push(k,k+1,k+2,k,k+2,k+3);
   if(near&&j<3&&s===1)plantCylinder(p(u,0),p(v,0),.007,.005,'palm',4,'#adbe64')
  }
 }
}
function treeTemplate(i,near){
 if(i===1){realPalm(near);return}
 let m=i===2?'bougainvillea':i===3||i===7?'acacia':'litchi',spire=i===3;
 let u=rnd(-.163,.165),v=rnd(-.16,.16),h=spire?1.12:rnd(.45,.88);
 let colour=i===2?'#fff6fa':pick(['#a6cca3','#82b0a8','#8ab5a4','#c2d3b4','#d6eeb7','#bccd8c','#a4c5b7']),radius=spire?.49:i===6||i===10?1.25:i===7?.89:1;
 let trunk=spire?.068:rnd(.047,.075),A=[0,-.13,0],B=[u,h,v],C=[u*.27+.014,h*.285,v*.51-.01];
 if(near){
  plantCylinder(A,C,trunk*1.31,trunk,'bark',11);
  plantCylinder(C,B,trunk*1.03,trunk*.74,'bark',10);
  for(let k=0;k<6;k++)plantCylinder(C,[rnd(.12,.26)*cos(k*1.05),-.041,rnd(.12,.26)*sin(k*1.05)],trunk*.566,.01,'bark',5)
 }else plantCylinder(A,B,trunk*1.22,trunk*.75,'bark',5);
 const count=spire?14:9;
 let axis=[u+.044,2.075,v-.054];
 plantCylinder(B,axis,trunk*.71,.027,'bark',near?8:4);
 for(let j=0;j<count;j++){
  let a=j*2.399+sin(i*2)*.25,t=j/count,l=radius*rnd(.31,.84)*(1-t*.53);
  let y=spire?.85+t*1.95:h+.17+t*.8+rnd(-.14,.16),dx=cos(a)*l,dz=sin(a)*l;
  let P=[u+(spire?0:dx*.45+.089*cos(a+1.81)),spire?y-.17:h+.07+t*.48,v+(spire?0:dz*.41+.11*sin(a+1.6))],Q=[u+dx,y,v+dz];
  if(near||j%2===0){
   if(!spire)plantCylinder([u+.019*t,h*.91+t*.54,v-.033*t],P,trunk*.73,.029,'bark',near?7:4);
   if(near){
    let middle=[lerp(P[0],Q[0],.59)+.047*cos(4*a),y*.43+P[1]*.57+.039*sin(3*a),lerp(P[2],Q[2],.59)+.046*sin(4*a)];
    plantCylinder(P,middle,.034,.023,'bark',6);
    plantCylinder(middle,Q,.025,.016,'bark',5)
   }else plantCylinder(P,Q,.033,.018,'bark',3)
  }
  const K=near?(spire?5:10):3;
  for(let k=0;k<K;k++){
   let az=a+rnd(-1.32,1.32),lu=radius*rnd(.11,.32),e=[Q[0]+lu*cos(az),Q[1]+rnd(.03,.43),Q[2]+lu*sin(az)],tilt=rnd(-.21,1.33);
   if(near&&k%2===0)plantCylinder(Q,e,.018,.006,'bark',4);
   let W=radius*rnd(.54,.91)*(near?1:1.38),L=rnd(.5,.81)*(near?1:1.26)*(spire?.87:1);
   if(j>count*.68)tilt+=.42;
   leafFan(k%2===0&&near?e:Q,az,tilt,W,L,tint(colour,rnd(.48,1.15)*(.61+.65*t)),m,rnd(-1.1,1.1))
  }
 }
 if(!spire)for(let j=0;j<(near?19:6);j++)leafFan([u,1.75+rnd(-.17,.24),v],j*2.4,rnd(.45,1.46),rnd(.67,1.13),rnd(.68,1.14),colour,m,rnd(-.8,.8))
}
const vegetationSets=[];
function plantCampusTrees(){
 let trees=Array.from({length:11},()=>[]);
 for(let [x,z,r,t] of D.trees){
  let i=t===0?4+~~rnd(0,7):t;
  if(i===2&&rnd()<.64)i=4;
  let q=i===1?.95:i===3?1:i===6?1.19:1.1;
  trees[i].push([x,z,r*q,r*rnd(.96,1.18),rnd(0,TAU)])
 }
 for(let [i,a] of trees.entries()){
  if(!a.length)continue;
  let k=seed;
  for(let near of (exportMode?[true]:[false,true])){
   seed=k;
   let title=['','大王椰子','花树','常绿乔木'][i]||'荔林 '+i;
   let start=model.children.length;
   instances(title,a,()=>treeTemplate(i,near),(d,x,z,r,h,angle)=>{
    d.position.set(x,elevation(x,z),z);d.rotation.y=angle;d.scale.set(r,h*(hypot(x+621,z+102.3)<.08?1.54:1),r)
   });
   let group=model.children.slice(start);
   if(!exportMode)vegetationSets.push({near,group,src:group[0].instanceMatrix.array.slice()})
  }
 }
}
function foliage(){
 let prev=null;
 return ()=>{
  let {x,z,walk,r}=state;
  let low=!walk&&r>=240;
  if(prev&&prev.w===walk&&prev.low===low&&(low||hypot(prev.x-x,prev.z-z)<13))return;
  prev={x,z,w:walk,low};
  for(let {near,group,src} of vegetationSets){
   let count=0,R=portable?64:112;
   for(let j=0;j<src.length;j+=16){
    let d=low?Infinity:hypot(src[j+12]-x,src[j+14]-z);
    if((walk&&d>(portable?360:645))||(d<R)!==near)continue;
    for(let obj of group)obj.instanceMatrix.array.set(src.subarray(j,j+16),count*16);
    count++
   }
   for(let o of group){
    o.visible=count>0;o.count=count;o.instanceMatrix.needsUpdate=true
   }
  }
  for(let {group,src} of groundGroups){
   let count=0,limit=group[0].name.startsWith('树荫')?37:(portable?77:165);
   if(!low)for(let j=0;j<src.length;j+=16){
    if(hypot(src[j+12]-x,src[j+14]-z)>limit)continue;
    for(let obj of group)obj.instanceMatrix.array.set(src.subarray(j,j+16),count*16);
    count++
   }
   for(let o of group){o.visible=count>0;o.count=count;o.instanceMatrix.needsUpdate=true}
  }
  renderer.shadowMap.needsUpdate=true
 }
}
