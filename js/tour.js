'use strict';
// Measured camera samples in campus metres, east/up/south. Angles in degrees.
const passages=[
 [0,'深圳大学','粤海校区 · 从西门到文山湖'],[5,'西门','立德门'],[36,'林荫道','往时光广场'],[90.5,'时光广场','日晷'],[126.65,'汇元楼','林间校道'],
 [225.6,'水边小径','往天人广场'],[247.4,'天人广场','球形喷泉'],[292.4,'图书馆','北馆 · 汇典楼'],[339.25,'北馆台阶','拾级而上'],
 [375.7,'北馆平台','回望天人广场'],[401.6,'荫凉小路','向南走'],[527.25,'路口','往文山湖'],[556.5,'文山湖','湖畔步道'],[628.4,'文山湖','湖边暮色']
];
let shotIndex=-1;
const guideLength=644,tourAudio=new Audio();
const liveAngle=PI/180;
function eased(v,a,b){
 let t=clamp((v-a)/(b-a),0,1);return t*t*(3-2*t)
}
function sampleCamera(t){
 const d=window.trip,idx=clamp(t*d.hz,0,d.frames.length-1.0001),j=Math.floor(idx);
 const xyz=d.frames[j].map((n,i)=>lerp(n,d.frames[j+1][i],idx-j));
 let [distance,x,y,z,yaw,pitch,roll,fov]=xyz;
 const portrait=innerHeight>innerWidth;
 if(portrait){
  const near=eased(distance,2,16)*(1-eased(distance,24,40));
  yaw+=28*near+.91*(1-eased(distance,1,6));
  const library=eased(distance,510.63,518.18)*(1-eased(distance,525.21,529.31));
  if(library){
   const [tx,tz]=lib.pt(.12,31.49);
   const az=atan2(tx-x,z-tz)/liveAngle;
   yaw=lerp(yaw,az,library*.962)
  }
  const plaza=eased(distance,387,394)*(1-eased(distance,410,413));
  if(plaza)yaw=lerp(yaw,atan2(-533-x,z+131)/liveAngle,plaza*.86);

  fov=lerp(103,82,eased(distance,1,25))+5.6*library;
 }
 yaw+=17.64*eased(t,635.1,641.83);pitch-=2.35*eased(t,634,643);
 return {x,y,z,yaw:yaw*liveAngle,pitch:-pitch*liveAngle,roll:roll*liveAngle,fov,distance}
}
function arriveFromAbove(t,p){
 const a=campusFrame(),q=eased(t,.52,4.92),m=eased(t,.52,3.80),low=eased(t,2.9,4.95);
 const pitch=lerp(a.pitch,.81,eased(t,.65,2.32))*(1-low)+p.pitch*low;
 const yaw=lerp(a.yaw,p.yaw,m),r=a.r*Math.exp(-5.8*q)*(1-eased(t,3.33,4.99));
 const u=lerp(a.x,p.x,eased(t,.72,3.44)),v=lerp(a.z,p.z,eased(t,.72,3.44));
 return {x:u-r*sin(yaw)*cos(pitch),y:p.y+max(0,sin(pitch))*r+1.22*eased(t,1.9,3.9)*(1-eased(t,3.9,4.88)),z:v+r*cos(yaw)*cos(pitch),pitch,yaw,roll:0,fov:lerp(44,p.fov,q),distance:0,r,u,v}
}
function updateTourTime(t){
 if(!tourSession)return;
 const k=clamp(t,0,guideLength);tourSession.at=k;updateStation(k);
 let idx=0;while(idx+1<passages.length&&k>=passages[idx+1][0])idx++;
 $('playhead').value=k;$('elapsed').textContent=Math.floor(k/60)+':'+String(Math.floor(k%60)).padStart(2,'0');
 if(idx!==shotIndex){
  $('tourSpot').textContent=passages[idx][1];$('tourSub').textContent=passages[idx][2];
  shotIndex=idx
 }
 $('tourEnter').disabled=k<4.45;
 document.querySelector('.filmText').style.opacity=tourSession.paused?'1':String(1-eased(k-passages[idx][0],4.6,5.26));
 let p=sampleCamera(k);
 if(k<5)p=arriveFromAbove(k,p);
 const {x,y,z,yaw,pitch,roll,fov,distance,r}=p;
 tourSession.pose=p;
 Object.assign(state,{walk:!(r>94),x:p.u??x,z:p.v??z,yaw,pitch,r:r||96,day:0,labels:false,people:true,lens:fov});
 camera.rotation.set(-pitch,-yaw,roll,'YXZ');camera.position.set(x,y,z);
 camera.near=max(.157,min(15,y*.018));camera.far=6800;camera.fov=fov;
 camera.updateProjectionMatrix();camera.updateMatrixWorld(true);sky.position.copy(camera.position);
 setAirStyle();
 const warm=eased(distance,527,892),eve=eased(distance,640,882);
 sun.color.set(0xfff1d9).lerp(color('#ffcc8e'),warm);sun.intensity=lerp(2.81,2.96,warm);
 skyLight.color.set(0xd6eaff).lerp(color('#f7e2ff'),warm);skyLight.intensity=lerp(1.39,1.20,warm);
 skyM.uniforms.top.value.set(0x80c0ff).lerp(color('#cca595'),warm);
 skyM.uniforms.low.value.set(0xe8f7ff).lerp(color('#ffcd9c'),warm);
 if(!overhead)scene.fog.color.set(0xdbeef9).lerp(color('#ffdcbd'),warm);
 if(state.walk)scene.fog.density=.000985+.00008*eve;
 const warmth=Math.round(eve*25);
 shadows(tourSession.warmth!==warmth);tourSession.warmth=warmth;
 drawWorld(k*1000)
}
function leaveTour(here=false){
 if(!tourSession)return;
 const {pose,old,oldEye,at}=tourSession;
 Object.assign(state,old);eye=oldEye;
 tourAudio.pause();tourSession=null;shotIndex=-1;lastDraw=0;lastFrame=performance.now();reflectLast='';refTime=-1e6;
 document.body.classList.remove('touring');$('theatre').hidden=true;
 if(here&&at>=4.45){
  state.day=pose.distance>770?1:0;
  walkAt(pose.x,pose.z,pose.yaw,pose.pitch,nearest(pose.x,pose.z));
  state.lens=pose.fov;eye=pose.y
 }else refresh();
 light();view.focus({preventScroll:true})
}
function adjacentPassage(dir){
 if(!tourSession)return;
 let i=(shotIndex+dir+passages.length)%passages.length;
 seek(passages[i][0]+.001)
}


tourAudio.preload='none';tourAudio.volume=.84;tourAudio.muted=true;
let tourSession=null,cleanMode=false;
function hidePanels(value){
 cleanMode=value;document.body.classList.toggle('uncluttered',value);
 $('restore').hidden=!value;hideList();
 if($('map').classList.contains('big'))toggleMap();
 view.focus({preventScroll:true})
}
$('quiet').onclick=()=>hidePanels(true);$('restore').onclick=()=>hidePanels(false);
function soundSync(){
 if(!tourSession)return;
 if(tourAudio.readyState||tourAudio.src)try{tourAudio.currentTime=tourSession.at}catch{}
 if(!tourSession.paused&&!tourAudio.muted)tourAudio.play().catch(()=>{});else tourAudio.pause()
}
function playPause(force){
 if(!tourSession)return;
 if(tourSession.at>=guideLength&&tourSession.paused&&force!==true)seek(0);
 tourSession.paused=typeof force==='boolean'?force:!tourSession.paused;
 tourSession.ref=performance.now()-tourSession.at*1000;
 document.querySelector('.filmText').style.opacity=tourSession.paused?'1':document.querySelector('.filmText').style.opacity;
 setBtn('pauseTour',tourSession.paused?'play':'pause');
 $('pauseTour').ariaLabel=tourSession.paused?'继续播放':'暂停播放';
 soundSync()
}
function seek(t){
 if(!tourSession)return;
 t=clamp(t,0,guideLength-.005);
 tourSession.ref=performance.now()-1000*t;refTime=-1e6;
 updateTourTime(t);soundSync()
}
function startTour(){
 if(tourSession||exportMode)return;
 outdoor?.setActive(false);
 stop();focusAnim=null;keys.clear();ptrs.clear();hidePanels(false);lastDraw=0;
 if(!tourAudio.src)tourAudio.src=audioData;
 tourSession={old:{...state},oldEye:eye,at:0,ref:performance.now(),paused:false};
 document.body.classList.add('touring');$('theatre').hidden=false;
 $('playhead').max=guideLength;shotIndex=-1;updateTourTime(0);playPause(false)
}
function playTourFrame(t){
 if(!tourSession)return;
 let k=(t-tourSession.ref)/1000;
 if(tourSession.paused){
  if(tourSession.size!==innerWidth*innerHeight){updateTourTime(tourSession.at);tourSession.size=innerWidth*innerHeight}
  return
 }
 if(k>=guideLength){updateTourTime(guideLength);playPause(true);return}
 if(!tourAudio.muted&&!tourAudio.paused&&abs(k-tourAudio.currentTime)>.24)soundSync();
 updateTourTime(k)
}
$('tour').onclick=startTour;$('pauseTour').onclick=()=>playPause();
$('tourExit').onclick=()=>leaveTour();$('tourEnter').onclick=()=>leaveTour(true);
$('playhead').oninput=e=>seek(+e.target.value);
$('tourNext').onclick=()=>adjacentPassage(1);
$('tourPrev').onclick=()=>adjacentPassage(-1);
$('tourSound').onclick=()=>{
 tourAudio.muted=!tourAudio.muted;setBtn('tourSound',tourAudio.muted?'muted':'volume');
 $('tourSound').ariaLabel=tourAudio.muted?'打开配乐':'关闭配乐';soundSync()
};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&tourSession)playPause(true)});
view.addEventListener('click',()=>{if(tourSession)playPause()});
function tourKey(e){
 let k=e.code;
 if(k==='KeyI'&&!e.repeat&&!tourSession){hidePanels(!cleanMode);return true}
 if(k==='Escape'&&cleanMode){hidePanels(false);return true}
 if(k==='KeyV'&&!e.repeat){tourSession?leaveTour():startTour();return true}
 if(!tourSession)return false;
 if(k==='Tab')return true;
 if(e.target===$('playhead')&&['Home','End','PageUp','PageDown','ArrowDown','ArrowUp'].includes(k))return true;
 if(k==='Enter'&&e.target.tagName==='BUTTON')return true;
 e.preventDefault();
 if(e.repeat)return true;
 if(k==='Space')playPause();
 if(k==='Escape')leaveTour();
 if(k==='ArrowRight')$('tourNext').click();
 if(k==='ArrowLeft')$('tourPrev').click();
 if(k==='KeyF')$('full').click();
 return true
}
