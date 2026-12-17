'use strict';
function inRing(x,z,r){
 let hit=false;
 for(let i=0,j=r.length-1;i<r.length;j=i++){
  let [a,b]=r[i],[u,v]=r[j];
  if((b>z)!=(v>z)&&x<(u-a)*(z-b)/(v-b)+a)hit=!hit
 }
 return hit
}
function inPoly(x,z,p){return inRing(x,z,p[0])&&!p.slice(1).some(r=>inRing(x,z,r))}
const spots=[
 ['天人广场','图书馆南北馆之间',-533,-131,0,-538.8,-151.3,-533,-131],
 ['汇典楼','图书馆北馆',-559,-269,26,-548,-185,-558,-265],
 ['汇智楼','图书馆南馆',-498,-38,24,-527,-110,-519,-51],
 ['文山湖','上文山湖北岸',-742,35,0,-726,-30,-739,73,'water'],
 ['杜鹃山','山林步道',-515,111,29,-513.5,87.5,-517,101,'park'],
 ['汇星楼','科技楼 · 日月广场',-445,-463,97,-439,-362,-445,-457],
 ['元平体育馆','校友广场北侧',-227,-538,20,-205,-452,-228,-533],
 ['田径运动场','东部体育区',-8,-569,2,-41,-545,21,-593,'park'],
 ['立德门','西门 · 南海大道',-818,-221,5,-830,-220,-736,-219],
 ['时光广场','日晷与林荫道',-674,-213,7,-708,-213,-674,-213],
 ['汇文楼','文科楼组团',-634,-729,30,-642,-667,-642,-709],
 ['荔枝林','北区林荫步道',-473,-615,14,-468,-598,-438,-659,'park'],
 ['下文山湖','湖心岛与曲桥',-967,176,0,-971,165,-984,135,'water'],
 ['汇紫楼','教学楼组团',-448,-205,21,-398,-218,-460,-207],
 ['汇元楼','行政楼',-633,-192,21,-599,-188,-635,-179],
 ['立功门','北门 · 深南大道',-146,-858,5,-146,-831,-146,-752],
 ['南区运动广场','足球场与球场',-202,7,0,-142,-37,-108,-93,'park'],
 ['乔家大院','西南宿舍区',-761,409,65,-752,350,-761,411],
 ['汇意楼','建筑与城市规划学院',-227,-814,20,-189,-772,-227,-811],
 ['听湖苑','文山湖南侧',-713,148,13,-704,188,-713,145],
 ['本原楼','杜鹃山东侧',-388,17,20,-350,36,-390,14],
 ['高尔夫练习场','东北运动区',4,-785,0,-83,-798,28,-812,'park'],
 ['汇真楼','实验楼',-723,-125,20,-711,-69,-723,-125],
 ['荔天餐厅','学生生活区',-253,-291,17,-275,-257,-259,-293],
 ['北馆平台','汇典楼前 · 两侧可下楼',...lib.pt(0,36.4),5,...lib.pt(0,36.4),-533,-131]
].map(([n,sub,x,z,h,u,v,tx,tz,type])=>({n,sub,x,z,h,u,v,tx,tz,type:type||''}));
const topCount=spots.length;
function plot(g,p,c){

 // Explicit subpaths for courtyards and islands.
 g.beginPath();for(let ring of p){g.moveTo(...ring[0]);for(let j=1;j<ring.length;j++)g.lineTo(...ring[j]);g.closePath()}
 g.fillStyle=c;g.fill('evenodd')
}
const N=1500,offsetX=1200,offsetZ=950;
const surveyTrees=D.trees.length;
const ng=canvas(N,N,g=>{
 g.translate(offsetX,offsetZ);plot(g,D.boundary,'#777');
 for(let p of D.roads)plot(g,p,'#eee');
 for(let p of D.walk)plot(g,p,'#fff');
 for(let p of D.block)plot(g,p,'#000');
 for(let [x,z,r] of [[-674,-213,3],[-141,-564,5],[-467,-418,4],[-146,-853,2]]){
  g.fillStyle='black';g.beginPath();g.arc(x,z,r,0,TAU);g.fill()
 }
 for(let p of [rect(-813,-206.5,6.6,4),rect(-813,-233.5,6.6,4),rect(-134,-853,8,5),rect(-158,-853,8,5)])plot(g,p,'#000');
 for(let [x,z,r,t] of D.trees){
  if(r<2.2)continue;
  g.fillStyle='#222';g.beginPath();g.arc(x,z,.52,0,TAU);g.fill()
 }
});
// The library platform can only be approached along its two stairs.
const navInk=ng.getContext('2d');
function forbid(p){plot(navInk,p,'#000')}
function localMask(F,u,v,w,h){forbid([[F.pt(u-w/2,v-h/2),F.pt(u+w/2,v-h/2),F.pt(u+w/2,v+h/2),F.pt(u-w/2,v+h/2)]])}
localMask(lib,0,41,38.2,2);
for(let s of [-1,1]){
 localMask(lib,32*s,33,2.6,20);localMask(lib,29*s,26.6,7.5,3);
 localMask(lib,30*s,46.7,1.85,12.8);
 localMask(lib,18.6*s,46.7,1.42,12.8);
 localMask(lib,24*s,28.5,1.8,1.8);
 localMask(lib,24*s,31,1.8,1.8)
}
for(let j=-687;j<-450;j++)for(let i=-82;i<66;i++){
 let r=hypot(i+8,max(0,abs(j+569)-42));
 if((r>69.8&&r<73.3&&abs(j+569)>5)||(r>54&&r<73&&abs(abs(j+569)-6)<1.1)){
  navInk.fillStyle='black';navInk.fillRect(i,j,1,1)
 }
}
let raw=ng.getContext('2d').getImageData(0,0,N,N).data;
const grid=new Uint8Array(N*N);
for(let i=0;i<grid.length;i++)grid[i]=raw[i*4+3]>175&&raw[i*4]>63?raw[i*4]:0;raw=null;
function addObstacle(p){
 const a=p[0],x0=Math.floor(min(...a.map(v=>v[0]))),x1=Math.ceil(max(...a.map(v=>v[0]))),z0=Math.floor(min(...a.map(v=>v[1]))),z1=Math.ceil(max(...a.map(v=>v[1])));
 for(let x=x0;x<x1;x++)for(let z=z0;z<z1;z++)if(inPoly(x+.5,z+.5,p))grid[indexOf(x,z)]=0
}
const indexOf=(x,z)=>Math.floor(x+offsetX)+Math.floor(z+offsetZ)*N;
const toXZ=i=>[i%N-offsetX+.5,Math.floor(i/N)-offsetZ+.5];
function pass(x,z){return x>-1150&&x<260&&z>-920&&z<500&&!!grid[indexOf(x,z)]}
function safe(x,z,preferred=false){
 if(pass(x,z)&&(!preferred||grid[indexOf(x,z)]>195))return [x,z];
 for(let r=1;r<=100;r++)for(let i=0;i<r*6;i++){let a=i*TAU/(6*r),u=x+cos(a)*r,v=z+sin(a)*r;if(pass(u,v)&&(!preferred||grid[indexOf(u,v)]>195))return [u,v]}
 return preferred?safe(x,z):[-540,-171]
}
for(let p of spots)[p.u,p.v]=safe(p.u,p.v);
for(let o of D.buildings){
 if(!o.n||spots.some(p=>p.n===o.n)||o.n.includes('栋')||o.n.includes('号楼'))continue;
 let [x,z]=o.c,[u,v]=safe(x,z,true),dx=u-x,dz=v-z,L=hypot(dx,dz)||1;
 for(let i=1;i<16;i++){if(!pass(u+dx/L,v+dz/L))break;u+=dx/L;v+=dz/L}
 spots.push({n:o.n,sub:({'汇昀楼':'学生活动中心','四海楼':'留学生宿舍','汇萃楼':'艺术综合楼','汇语楼':'外语楼','北夏馆':'游泳馆','朝夕楼':'综合服务楼','汇德楼 A座':'师范学院','汇德楼 B座':'师范学院'})[o.n]||({dormitory:'学生生活区',food:'校园餐饮',university:'教学科研区'})[o.t]||'校园建筑',x,z,h:o.h,u,v,tx:x,tz:z,type:''})
}
function clearLine(x,z,u,v){
 let k=Math.ceil(hypot(u-x,v-z)*2.2);for(let i=1;i<=k;i++)if(!pass(lerp(x,u,i/k),lerp(z,v,i/k)))return false;return true
}
let parent,cost;
function findRoute(x,z,u,v){
 if(!pass(u,v))[u,v]=safe(u,v);
 if(!pass(x,z)||!pass(u,v))return [];
 if(hypot(u-x,v-z)<42&&clearLine(x,z,u,v))return [[u,v]];
 if(!parent){parent=new Int32Array(N*N);cost=new Float32Array(N*N)}
 cost.fill(Infinity);
 let start=indexOf(x,z),end=indexOf(u,v),q=[],keys=[];
 function push(id,k){
  let i=q.length;while(i>0){let j=(i-1)>>1;if(keys[j]<=k)break;q[i]=q[j];keys[i]=keys[j];i=j}
  q[i]=id;keys[i]=k
 }
 function pop(){
  let id=q[0],e=q.pop(),k=keys.pop();if(!q.length)return id;
  let i=0;while(i*2+1<q.length){
   let j=i*2+1;if(j+1<q.length&&keys[j+1]<keys[j])j++;
   if(keys[j]>=k)break;q[i]=q[j];keys[i]=keys[j];i=j
  }
  keys[i]=k;q[i]=e;return id
 }
 const step=[1,-1,N,-N,N+1,N-1,-N+1,-N-1];cost[start]=0;push(start,0);
 while(q.length){
  let i=pop();if(i===end)break;
  if(cost[i]<0)continue;
  for(let j=0;j<8;j++){
   let b=i+step[j];if(!grid[b]||cost[b]<0)continue;
   if(j>=4&&(!grid[i+step[j%2]]||!grid[i+step[j<6?2:3]]))continue;
   let d=cost[i]+(j<4?1:1.4142)*(grid[b]>=190?1:1.85);
   if(d>=cost[b])continue;
   cost[b]=d;parent[b]=i;
   push(b,d+Math.hypot(b%N-end%N,Math.floor(b/N)-Math.floor(end/N))*1.16)
  }
  cost[i]=-1
 }
 if(!Number.isFinite(cost[end]))return [];
 let path=[];for(let i=end;i!==start;i=parent[i])path.push(toXZ(i));
 path.reverse();let out=[],a=[x,z];
 for(let i=0;i<path.length;i++){
  let j=min(i+10,path.length-1);while(j>i&&!clearLine(...a,...path[j]))j--;
  out.push(a=path[j]);i=j
 }
 out.push([u,v]);return out
}
function groundHeight(x,z){
 let a=(x+445)*cos(-.009)+(z+463)*sin(-.009),d=-(x+445)*sin(-.009)+(z+463)*cos(-.009);
 if(abs(a)<9.12&&d>27.57&&d<43.08)return min(4.26,.115+(43.08-d)*.485);
 let g=(x+228)*cos(-.28)+(z+538)*sin(-.28),q=-(x+228)*sin(-.28)+(z+538)*cos(-.28);
 if(abs(g)<9.56&&q>39.31&&q<48.16)return min(1.44,.112+(48.16-q)*.42);
 let u=(x+558.7)*cos(libAng)+(z+268.4)*sin(libAng),v=-(x+558.7)*sin(libAng)+(z+268.4)*cos(libAng);
 if(abs(u)<32.5&&v>26&&v<41.5)return 4.13;
 if(abs(abs(u)-24)<5.55&&v>=41.5&&v<52.6)return (52.6-v)/11.1*4.12;
 if(abs(u)<18&&v>41.5&&v<52.6)return .5;
 if(abs(z+569)>5.95&&hypot(x+8,max(0,abs(z+569)-42))<72){
  let r=hypot(x+8,max(0,abs(z+569)-42));if(r>55)return .6+min(11,(r-55)/1.38)*.59
 }
 return elevation(x,z)+.1
}
// Reject enclosed courtyards with no mapped outdoor entrance. Choose a viewpoint on
// the connected side of each building, with a clear view of a facade.
function connectCampus(){
 let q=new Int32Array(grid.length),visited=new Uint8Array(grid.length),w=0,r=0;
 let i=indexOf(spots[0].u,spots[0].v);visited[i]=1;q[w++]=i;
 while(r<w){
  let a=q[r++];for(let j=0;j<4;j++){
   let b=a+(j===0?1:j===1?-1:j===2?N:-N);
   if(grid[b]&&!visited[b]){visited[b]=1;q[w++]=b}
  }
 }
 for(let i=0;i<grid.length;i++)if(!visited[i])grid[i]=0;
 for(let [i,p] of spots.entries()){
  if(i<topCount){[p.u,p.v]=safe(p.u,p.v);continue}
  let o=D.buildings.find(o=>o.n===p.n);if(!o)continue;
  let best=-Infinity;
  for(let ring of o.p.slice(0,1))for(let k=0;k<ring.length;k++){
   let a=ring[k],b=ring[(k+1)%ring.length],L=dist(a,b);
   if(L<2)continue;
   let ang=atan2(b[1]-a[1],b[0]-a[0]);
   for(let side of [-1,1])for(let t of [.5,.24,.76]){
    let x=lerp(a[0],b[0],t),z=lerp(a[1],b[1],t);
    if(inPoly(...local(x,z,0,side,ang),o.p))continue;
    for(let j=2;j<42;j++){
     let [u,v]=local(x,z,0,j*side,ang);
     if(!pass(u,v)){if(j>3)break;continue}
     let score=min(L,30)*.49-abs(j-clamp(o.h*1.4,17,36))+(grid[indexOf(u,v)]>192?4:0)-(t===.5?0:1);
     if(score>best){best=score;Object.assign(p,{u,v,tx:x,tz:z})}
    }
   }
  }
  if(!Number.isFinite(best)){
   [p.u,p.v]=safe(p.x,p.z,true);
   if(hypot(p.u-p.x,p.v-p.z)<4)[p.u,p.v]=safe(p.x,p.z+16)
  }
 }
}
