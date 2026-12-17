'use strict';
// Small, non-identifying figures for scale. All animation is local to the viewer.
function pedestrians(){
 const people=[],up=V(0,1,0),dummy=new T.Object3D();
 function path(a,b){
  if(!clearLine(...a,...b))return false;
  let len=dist(a,b);
  if(len<12)return false;
  people.push({a,b,len,raw:rnd(0,2),speed:rnd(1.12,1.52),scale:rnd(.9,1.08),backpack:rnd()<.7,
   skin:pick(['#c7865d','#f1bc91','#e3ac80','#f2c599']),top:pick(['#f4eee0','#9f2c46','#5684a2','#f6f4f3','#51797a','#e19748','#303752','#bdcedc']),
   pants:pick(['#28384c','#4e5971','#7c6357','#233139','#395874']),hair:pick(['#292228','#3b2b26','#1d2026']),long:rnd()>.53,bag:pick(['#3c4246','#a06848','#bc8662','#6c806b'])});return true
 }
 for(let v of [57,60,64,70])path(lib.pt(-24,v),lib.pt(27,v));
 for(let u of [-1.8,1.7])path(lib.pt(u,66),lib.pt(u,109));
 for(let u of [-152.2,-136.5])path([u,-811],[u,-702]);
 for(let z of [-411,-415,-421])path([-455,z],[-416,z]);
 for(let v of [49,51,53])path(local(-228,-538,-25,v,-.28),local(-228,-538,28,v,-.28));
 for(let [w,r,k] of D.routes){
  if(w>5||r.length<2)continue;
  for(let i=1;i<r.length;i++)if(dist(r[i-1],r[i])>18&&rnd()<.58)path(r[i-1],r[i])
 }
 let group=new T.Group();detail.add(group);
 let bodies=new T.InstancedMesh(new T.SphereGeometry(1,9,7),new T.MeshLambertMaterial(),2000);
 let limbs=new T.InstancedMesh(new T.CylinderGeometry(.93,1,1,8),new T.MeshLambertMaterial(),2000);
 let shadows=new T.InstancedMesh(new T.CircleGeometry(1,18),new T.MeshBasicMaterial({color:0x151b28,transparent:true,opacity:.18,depthWrite:false}),200);
 for(let mesh of [bodies,limbs,shadows]){
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;mesh.receiveShadow=mesh!==shadows;group.add(mesh)
 }
 function place(mesh,pos,sx,sy,sz,q,col){
  dummy.position.copy(pos);dummy.scale.set(sx,sy,sz);dummy.quaternion.copy(q);dummy.updateMatrix();
  mesh.setMatrixAt(mesh.count,dummy.matrix);if(col)mesh.setColorAt(mesh.count,color(col));mesh.count++
 }
 function bone(A,B,r,c){
  let d=B.clone().sub(A),h=d.length(),q=new T.Quaternion().setFromUnitVectors(up,d.normalize());
  place(limbs,A.clone().lerp(B,.5),r,h+.024,r,q,c)
 }
 let groundQ=new T.Quaternion().setFromAxisAngle(V(1,0,0),-PI/2);
 return time=>{
  group.visible=state.walk&&state.people;
  if(!group.visible)return;
  bodies.count=limbs.count=shadows.count=0;
  for(let p of people){
   let {a,b,scale:s,len,speed,skin,pants,top,hair}=p,t=(time*speed/len+p.raw)%2,j=t>1?2-t:t,x=lerp(a[0],b[0],j),z=lerp(a[1],b[1],j);
   let d=hypot(state.x-x,state.z-z);
   if(d>120||(!filmMode&&shotIndex===-1&&d<10))continue;
   if(shotIndex>=0&&d<8)continue;
   let h=groundHeight(x,z),q=new T.Quaternion().setFromAxisAngle(up,atan2(b[0]-a[0],b[1]-a[1])+(t>1?PI:0));
   let P=(u,y,v)=>V(u*s,y*s,v*s).applyQuaternion(q).add(V(x,h-.05,z));
   let round=(u,y,v,a,b,c,color)=>place(bodies,P(u,y,v),a*s,b*s,c*s,q,color);
   let phase=time*speed*TAU/1.46+p.raw*7,dy=.026*(1-cos(phase*2));
   place(shadows,P(0,.035,.03),.29,.43,1,groundQ);
   round(0,.945+dy,0,.175,.17,.14,pants);
   round(0,1.196+dy,0,.229,.343,.157,top);
   bone(P(0,1.365+dy,0),P(0,1.55+dy,.01),.071*s,skin);
   round(0,1.605+dy,.024,.118,.15,.122,skin);
   round(0,1.672+dy,-.005,.127,.115,.136,hair);
   round(0,1.592+dy,-.054,.124,.126,.075,hair);
   if(p.long)round(0,1.52+dy,-.099,.143,.178,.076,hair);
   if(p.backpack)round(0,1.19+dy,-.157,.161,.232,.098,p.bag);
   for(let k of [-1,1]){
    let swap=k*sin(phase),lift=max(0,k*cos(phase)),ankle=P(.106*k,.097+.145*lift,.345*swap),knee=P(.12*k,.52+.085*lift+dy,.163*swap+.146*lift);
    bone(P(.099*k,.935+dy,0),knee,.086*s,pants);bone(knee,ankle,.071*s,pants);
    round(.106*k,.064+.145*lift,.345*swap+.045,.083,.06,.154,'#f1ede3');
    let shoulder=P(.192*k,1.364+dy,0),elbow=P(.245*k,1.107+dy,-.14*swap),palm=P(.23*k,.872+dy+.057*abs(swap),-.252*swap+.067);
    bone(shoulder,elbow,.067*s,top);bone(elbow,palm,.045*s,skin);place(bodies,palm,.054,.079,.05,q,skin);
    if(p.backpack)bone(P(k*.151,1.391+dy,.09),P(k*.17,1.14+dy,.108),.018,p.bag)
   }
  }
  for(let m of [bodies,limbs,shadows]){m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true}
 }
}
