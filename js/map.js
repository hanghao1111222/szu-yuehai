'use strict';
// Fit the real campus polygon in the space between the map controls, including perspective.
const normalView = {yaw:Math.PI+.008, pitch:.429};
function campusFrame(yaw,pitch,width=innerWidth,height=innerHeight) {
 const portrait=height>width,aspect=width/height,small=width<=720;
 const y0=portrait?3.82:normalView.yaw;
 yaw??=y0;pitch??=portrait?.732:normalView.pitch;
 const c=cos(yaw),s=sin(yaw),cp=cos(pitch),sp=sin(pitch),f=Math.tan(PI*22/180);
 const points=D.boundary[0].map(([x,z])=>[x*c+z*s,x*s-z*c,0]);
 for(const b of D.buildings)if(b.h>16)points.push([b.c[0]*c+b.c[1]*s,b.c[0]*s-b.c[1]*c,min(100,b.h)]);
 // NDC bounds line up with the dominant map controls on mobile and wide screens.
 const xx=portrait?.92:aspect>2?.865:.844;
 const yTop=portrait?max(.28,1-2*min(height*.265,145)/height):height<480?.57:.77;
 const yBtm=portrait?max(.35,1-2*min(height*.25,148)/height):height<480?.46:.595;
 const left=-xx,right=xx;
 function solve(r) {
  let lo=-1e6,hi=1e6;
  for(const [u,v,h]of points){
   lo=max(lo,v-(yTop*f*(r-h*sp)-h*cp)/max(.003,sp-yTop*f*cp));
   hi=min(hi,v-(-yBtm*f*(r-h*sp)-h*cp)/(sp+yBtm*f*cp))
  }
  if(lo>hi)return null;
  let v0=(hi+lo)/2;
  // Balance the apparent top and bottom instead of the model-space extents.
  let a=lo,b=hi;
  for(let j=0;j<10;j++){
   let top=-1e4,bot=1e4;v0=(a+b)/2;
   for(let [,v,h]of points){let y=((v-v0)*sp+h*cp)/((r+(v-v0)*cp-h*sp)*f);top=max(top,y);bot=min(bot,y)}
   if(top+bot>yTop-yBtm)a=v0;else b=v0
  }
  let uLo=-1e6,uHi=1e6;
  for(const [u,v,h]of points){
   let ratio=(r+(v-v0)*cp-h*sp)*f*aspect;
   uLo=max(uLo,u-right*ratio);uHi=min(uHi,u-left*ratio)
  }
  if(uHi<uLo)return null;
  let a1=uLo,b1=uHi,u0=(a1+b1)/2;
  for(let j=0;j<10;j++){
   let l=1e6,h1=-1e6;u0=(a1+b1)/2;
   for(const [u,v,h]of points){let x=(u-u0)/((r+(v-v0)*cp-h*sp)*f*aspect);l=min(l,x);h1=max(h1,x)}
   if(l+h1>0)a1=u0;else b1=u0
  }
  return {x:u0*c+v0*s,z:u0*s-v0*c,yaw,pitch,r}
 }
 let near=300,far=8600;
 for(let i=0;i<17;i++){let m=(near+far)/2;if(solve(m))far=m;else near=m}
 return solve(far+.05)
}
const atlasTrees=new T.Group();
const skyMap=new T.Color('#e5e9df');
let overhead=null,reflectionPool,birdMotion;
function installGround(){
 // The gate sits just outside the OSM campus limit. Connect its entrance to the path network.
 for(let x=-849;x<=-829;x++)for(let z=-225;z<=-215;z++)grid[indexOf(x,z)]=255;
 const start=window.trip.frames[0];
 Object.assign(spots[8],{n:'西门 · 立德门',sub:'南海大道',u:start[1],v:start[3],tx:-785,tz:-219.87});
 spots[1].n='图书馆 · 汇典楼';spots[1].sub='北馆';
 spots[8].key='西门';spots[1].key='图书馆';
 const saved=seed;seed=5183;atlasTrees.name='全景 · 乔木与花树';scene.add(atlasTrees);
 section('地图树冠',atlasTrees);makeMapTrees();flush();section('校园近景',model);seed=saved;
 walkDetail();closeUpSite();reflectionPool=plazaPolish();birdMotion=lakesideLight();birdMotion(0);
}
function swapDetail(overview){
 if(overview===overhead)return;
 overhead=overview;atlasTrees.visible=overview;
 if(overview){
  for(let list of [vegetationSets,groundGroups])for(let {group} of list)for(let o of group)o.visible=false;
 }else{leafUpdate=foliage();leafUpdate()}
 renderer.shadowMap.needsUpdate=true
}
function drawWorld(time){
 if(!overhead)leafUpdate();
 peopleUpdate(time*.001);
 birdMotion(tourSession?tourSession.at:state.walk?629+(time*.001%36):0);
 if(waterMat.userData.clock)waterMat.userData.clock.value=time*.001;
 foliageTime.value=time*.001;
 reflectionPool.visible=false;reflect(time);reflectionPool.visible=true;
 if(overhead)renderer.render(scene,camera);else drawScene()
}
function setAirStyle(){
 const isMap=!state.walk&&state.r>290;
 swapDetail(isMap);
 context.visible=state.walk||(!isMap&&state.pitch<.53);
 scene.fog.density=state.walk?.00102:min(.000206,.236/state.r);
 if(isMap){
  scene.fog.color.copy(skyMap);sky.visible=false;scene.background=skyMap;
 }else{
  sky.visible=true;scene.background=null;
  scene.fog.color.set([0xdceef6,0xffdebd,0xe6edf4][state.day])
 }
}
function resetMap(jump=false){
 const a=campusFrame();
 if(jump){
  focusAnim=null;stop();hideList();
  Object.assign(state,a,{walk:false,select:8,labels:true,lens:66});refresh()
 }else focus(a.x,a.z,a.r,8,a.yaw,a.pitch)
}
function walkFromWest(){
 const p=window.trip.frames[0];
 walkAt(p[1]-(innerHeight>innerWidth?3.36:0),p[3],(p[4]+(innerHeight>innerWidth?.75:0))*PI/180,-p[5]*PI/180,8);
 eye=p[2];state.lens=innerWidth<innerHeight?102:p[7]
}
function improvePin(i,b){
 const p=spots[i];if(p.key){b.replaceChildren(p.key,document.createElement('i'));b.ariaLabel=p.n}
 b.dataset.place=String(i);b.title=p.n+' · '+p.sub
}
function pinOffscreen(i,x,y,w,s,small){
 const H=innerHeight,W=innerWidth,slim=H<530;
 const margin=small?6:9;
 if(x<w/2+margin||x>W-w/2-margin||y<(slim?88:small?144:100)||y>H-29)return true;
 if(small){
  if(s.walk&&x<199&&y<224)return true;
  if(!s.walk&&y>H-136||s.walk&&x>W-144&&y>H-144)return true
 }else if(x<355&&y>H-158||W-x<222&&y>H-210)return true;
 if(x>W-(small?52:80)-w/2&&y<(slim?128:small?319:327))return true;
 return false
}
let homeSized=0;
function fitAfterResize(){
 clearTimeout(homeSized);homeSized=setTimeout(()=>{
  if(!tourSession&&state.walk){state.lens=state.select===24?30:innerWidth<innerHeight?(state.select===8?102:82):66;refresh();lastDraw=0}
  if(!tourSession&&!state.walk&&!focusAnim&&state.r>795){
   Object.assign(state,campusFrame());refresh();lastDraw=0
  }
 },85)
}
addEventListener('resize',fitAfterResize);
