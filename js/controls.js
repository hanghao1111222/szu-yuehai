'use strict';
let route=[],keys=new Set(),joyX=0,joyY=0,sprint=false,focusAnim=null,eye=1.68,walkDist=0,lastDraw=0,lastFrame=performance.now(),captured=false;
function nearest(x,z){let d=Infinity,j=0;spots.forEach((p,i)=>{let l=hypot(x-p.u,z-p.v);if(l<d){d=l;j=i}});return j}
function stop(){if(route.length){route=[];refresh()}}
function moveTo(x,z){
 let dest=safe(x,z),path=findRoute(state.x,state.z,...dest);
 if(path.length===0){say('这里暂时无法步行到达');return}
 route=path;refresh();say(portable?'正在步行，拖动摇杆或点「停止」可中断':'正在步行，按方向键或 Esc 可停止')
}
function focus(x,z,r,i=state.select,yaw=state.yaw,pitch=.75){
 let s=state;stop();hideList();s.select=i;
 if(s.walk){s.walk=false;s.r=115;s.pitch=.65}
 focusAnim={from:{x:s.x,z:s.z,r:s.r,yaw:s.yaw,pitch:s.pitch},to:{x,z,r,yaw:s.yaw+angle(yaw-s.yaw),pitch},time:performance.now()};
 refresh()
}
function walkAt(x,z,yaw,pitch=0,i=state.select){
 stop();hideList();focusAnim=null;let [u,v]=safe(x,z);
 Object.assign(state,{walk:true,x:u,z:v,yaw,pitch,select:i,lens:i===24?30:(innerHeight>innerWidth?82:66)});
 eye=groundHeight(u,v)+1.68;keys.clear();joyX=joyY=0;refresh();shadows(true);view.focus({preventScroll:true})
}
function enter(i=state.select){
 if(i===8)return walkFromWest();
 let p=spots[i];walkAt(p.u,p.v,atan2(p.tx-p.u,p.v-p.tz),i===24?-.072:i===0?-.116:i===5?-.383:i===10?-.254:p.h>35?-.45:p.h>13?-.11:.025,i)
}
function select(i){
 if(state.walk)enter(i);else{
  let p=spots[i];focus(p.x,p.z,(p.h>55?390:p.type?408:297)*(innerWidth<innerHeight?1.21:1),i,atan2(p.x-p.u,p.v-p.z),.69)
 }
}
function angle(a){return atan2(sin(a),cos(a))}
function zoom(k){
 if(tourSession)return;
 if(state.walk){state.lens=clamp(state.lens*k,24,innerHeight>innerWidth?110:88);return}
 focusAnim=null;state.r=clamp(state.r*k,55,5200)
}
function home(){resetMap(false)}
$('fit').onclick=home;
$('air').onclick=home;
$('walk').onclick=()=>{if(!state.walk)enter()};
$('go').onclick=()=>{if(state.walk){if(route.length)return stop();openPlaces(true)}else enter()};
$('compass').onclick=()=>{focusAnim=null;state.yaw=0};
$('plus').onclick=()=>zoom(.78);$('minus').onclick=()=>zoom(1.28);
$('sprint').onclick=()=>{sprint=!sprint;$('sprint').classList.toggle('on',sprint)};
function handleKey(e){
 if($('info').open||e.target===$('search')||e.ctrlKey||e.metaKey||e.altKey)return;
 if(tourKey(e))return;
 let k=e.code;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();
 keys.add(k);if(e.repeat)return;
 if(k==='Escape'){
  if(!$('guide').hidden)hideList();else if($('map').classList.contains('big'))toggleMap();else if(route.length)stop();else if(state.walk)$('air').click();
 }
 if((k==='Digit0'||k==='Numpad0')&&state.walk)state.lens=66;
 if(k==='KeyB'&&state.walk)$('ambient').click();
 if(k==='KeyG'){if(!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float'))return say('当前设备使用兼容画质');highQuality=!highQuality;lastDraw=0;say(highQuality?'精细画质':'流畅画质')}
 if(k==='KeyP'){state.people=!state.people;say(state.people?"显示行人":"隐藏行人")}if(k==='Space')$(state.walk?'air':'walk').click();
 const acts={KeyM:'expand',KeyL:'labels',KeyF:'full',KeyH:'fit',KeyT:'light',Equal:'plus',Minus:'minus'};
 if(acts[k])$(acts[k]).click()
}
addEventListener('keydown',handleKey);addEventListener('keyup',e=>keys.delete(e.code));addEventListener('blur',()=>{keys.clear();joyX=joyY=0;ptrs.clear()});
function turn(dx,dy){
 let s=state;s.yaw+=dx*(s.walk?-.0043*s.lens/66:-.005);
 s.pitch=clamp(s.pitch+dy*(s.walk?-.0039*s.lens/66:.004),s.walk?-1.42:.19,s.walk?1.45:1.54)
}
function pan(dx,dy){
 let s=state,k=.8*s.r/innerHeight;
 s.x+=(-dx*cos(s.yaw)+dy*sin(s.yaw)/sin(s.pitch))*k;
 s.z+=(-dx*sin(s.yaw)-dy*cos(s.yaw)/sin(s.pitch))*k;
 s.x=clamp(s.x,-1140,239);s.z=clamp(s.z,-903,480)
}
function pickGround(cx,cy){
 const origin=camera.position.clone(),dir=V(cx/innerWidth*2-1,1-2*cy/innerHeight,.25).unproject(camera).sub(origin).normalize();
 if(dir.y>=0)return null;
 let t=-origin.y/dir.y;
 for(let i=0;i<5;i++){let p=origin.clone().addScaledVector(dir,t);t=(elevation(p.x,p.z)-origin.y)/dir.y}
 if(t<0||t>4000)return null;
 let p=origin.addScaledVector(dir,t);return inPoly(p.x,p.z,D.boundary)?[p.x,p.z]:null
}
const ptrs=new Map();let firstTap=null;
view.onpointerdown=e=>{if(tourSession)return;
 hideList();if($('map').classList.contains('big'))toggleMap();focusAnim=null;
 view.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY,t:performance.now(),m:0,b:e.button});
 if(ptrs.size>1)for(let p of ptrs.values())p.m=100
};
view.onpointermove=e=>{
 let p=ptrs.get(e.pointerId);if(!p)return;
 let dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(ptrs.size===2){
  let [a,b]=[...ptrs.values()],v=a===p?b:a;
  zoom(max(1,hypot(v.x-p.x,v.y-p.y))/max(1,hypot(v.x-e.clientX,v.y-e.clientY)));if(!state.walk)pan(dx*.5,dy*.5)
 }else if(ptrs.size===1){if(!state.walk&&(p.b===2||p.b===1||e.shiftKey))pan(dx,dy);else turn(dx,dy)}
 p.x=e.clientX;p.y=e.clientY;p.m+=hypot(dx,dy)
};
view.onpointerup=e=>{
 let p=ptrs.get(e.pointerId);ptrs.delete(e.pointerId);if(!p||p.m>7||p.b!==0)return;
 let now=performance.now();
 if(firstTap&&now-firstTap.t<360&&hypot(p.x-firstTap.x,p.y-firstTap.y)<28){
  firstTap=null;let pos=pickGround(p.x,p.y);
  if(!pos)return say('请双击校内地面');
  if(state.walk){state.select=nearest(...pos);moveTo(...pos)}else {let [x,z]=safe(...pos);walkAt(x,z,state.yaw,0,nearest(x,z))}
 }else firstTap={x:p.x,y:p.y,t:now}
};
view.onpointercancel=e=>ptrs.delete(e.pointerId);view.oncontextmenu=e=>e.preventDefault();
view.addEventListener('wheel',e=>{e.preventDefault();zoom(Math.exp(clamp(e.deltaY*(e.ctrlKey?.006:.0013),-.35,.35)))},{passive:false});
let joystick=$('joy');
joystick.onpointerdown=e=>{joystick.setPointerCapture(e.pointerId);joystick.onpointermove(e)};
joystick.onpointermove=e=>{if(!joystick.hasPointerCapture(e.pointerId))return;let r=joystick.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2,l=max(38,hypot(x,y));joyX=x/l;joyY=-y/l;joystick.firstElementChild.style.transform='translate('+joyX*36+'px,'+(-joyY*36)+'px)'};
joystick.onpointerup=joystick.onlostpointercapture=joystick.onpointercancel=()=>{joyX=joyY=0;joystick.firstElementChild.style.transform='none'};
function step(dt){
 let s=state,has=k=>Number(keys.has(k)),forward=has('KeyW')+has('ArrowUp')-has('KeyS')-has('ArrowDown')+joyY,right=has('KeyD')+has('ArrowRight')-has('KeyA')-has('ArrowLeft')+joyX;
 let l=hypot(right,forward),fast=sprint||keys.has('ShiftLeft')||keys.has('ShiftRight');
 s.yaw+=(has('KeyE')-has('KeyQ'))*dt*1.6;
 if(l>.02){stop();focusAnim=null}
 if(!s.walk){
  if(focusAnim){
   let {from,to,time}=focusAnim,t=clamp((performance.now()-time)/720,0,1),q=t*t*(3-2*t);
   for(let k in from)s[k]=lerp(from[k],to[k],q);if(t===1)focusAnim=null
  }
  if(l>.02)pan(-right*dt*480,forward*dt*460);
  return
 }
 let dx=0,dz=0;
 if(l>.02){
  let k=dt*(fast?5.7:1.64)/max(1,l);
  dx=k*(forward*sin(s.yaw)+right*cos(s.yaw));dz=k*(-forward*cos(s.yaw)+right*sin(s.yaw))
 }else if(route.length){
  let [x,z]=route[0],d=hypot(x-s.x,z-s.z),a=atan2(x-s.x,s.z-z),ds=min(d,dt*(fast?9:5.4));
  s.yaw+=angle(a-s.yaw)*min(1,dt*4.5);s.pitch=lerp(s.pitch,.02,dt*2);
  dx=sin(a)*ds;dz=-cos(a)*ds;
  if(d<=ds+.001){route.shift();if(!route.length){let p=spots[s.select];if(hypot(p.u-s.x,p.v-s.z)<1){s.yaw=atan2(p.tx-s.x,s.z-p.tz);if(s.select===24)s.lens=30;s.pitch=s.select===24?-.072:p.h>35?-.45:p.h>13?-.11:0}refresh();say('已到达目的地')}}
 }
 if(dx||dz){
  if(s.lens<65.9&&s.select===24&&hypot(s.x-spots[24].u,s.z-spots[24].v)>1.8)s.lens=lerp(s.lens,66,1-Math.exp(-dt*2.3));
  let ox=s.x,oz=s.z;
  if(pass(s.x+dx,s.z+dz)){s.x+=dx;s.z+=dz}
  else if(pass(s.x+dx,s.z))s.x+=dx;else if(pass(s.x,s.z+dz))s.z+=dz;
  if(route.length&&hypot(s.x-ox,s.z-oz)<.0001&&hypot(dx,dz)>.001){stop();say('前方有障碍，请重新选点')}
  walkDist+=hypot(s.x-ox,s.z-oz);
  if(!route.length&&walkDist>6){walkDist=0;let i=nearest(s.x,s.z),p=spots[i],t=spots[s.select];if(i!==s.select&&hypot(p.u-s.x,p.v-s.z)+12<hypot(t.u-s.x,t.v-s.z)){s.select=i;refresh()}}
 }
 eye=lerp(eye,groundHeight(s.x,s.z)+1.68,1-Math.exp(-dt*18))
}
function updateCamera(){
 let s=state,dir=V(sin(s.yaw)*cos(s.pitch),-sin(s.pitch),-cos(s.yaw)*cos(s.pitch));
 if(s.walk)camera.position.set(s.x,eye,s.z);
 else camera.position.set(s.x,elevation(s.x,s.z),s.z).addScaledVector(dir,-s.r);
 camera.lookAt(camera.position.clone().add(dir));camera.near=s.walk?.17:max(.4,s.r*.036);camera.far=s.walk?4200:max(6400,s.r+3500);camera.fov=s.walk?s.lens:44;camera.updateProjectionMatrix();camera.updateMatrixWorld();
 sky.position.copy(camera.position);scene.fog.density=s.walk?.00115:min(.00026,.42/s.r);
 setAirStyle();shadows()
}
function frameLoop(t){
 if(filmMode)return;requestAnimationFrame(frameLoop);
 if(document.hidden||$('info').open&&lastDraw){outdoor?.setActive(false);return}
 if(tourSession){outdoor?.setActive(false);playTourFrame(t);return}
 let dt=clamp((t-lastFrame)/1000,.001,.08);lastFrame=t;
 for(let j=0;j<Math.ceil(dt*60);j++)step(dt/Math.ceil(dt*60));
 updateCamera();outdoor?.tick();
 let s=state,stamp=[innerWidth,innerHeight,s.walk,s.x,s.z,s.yaw,s.pitch,s.r,s.lens,s.labels,s.day,s.select,eye.toFixed(3),route.length].join();
 if(stamp===lastDraw&&t-lastWater<(s.walk&&s.people?31:overhead?350:90))return;
 lastDraw=stamp;lastWater=t;
 if(!exportMode)drawWorld(t);else drawScene();placeTags();drawMap();routeInfo()
}
let lastWater=0,leafUpdate,peopleUpdate,cullDistant;
function loadView(){
 if(exportMode||filmMode)return;
 const match=/^#look=(\d+)$/.exec(location.hash);
 const picked=match&&overlooks[Number(match[1])-1];
 if(tourSession)leaveTour(false);
 if(picked){
  const [,id,[x,z,yaw,pitch,day]]=picked;
  state.day=day;light();walkAt(x,z,yaw,pitch,id);state.lens=picked[2][5]||60
 }else if(location.hash==='#west'){enter(8)}
 else if(location.hash==='#plaza'){enter(0)}
 else if(location.hash==='#library'){enter(1)}
 else if(location.hash==='#lake'){enter(3)}
 else{resetMap(true);if(location.hash==='#tour')startTour();else if(location.hash.startsWith('#tour/'))watchStop(location.hash.slice(6))}
}
function setupCampus(){
 build();
 if(!exportMode){installGround();leafUpdate=foliage();peopleUpdate=pedestrians()}
 mkTags();
 if(exportMode)refresh();
 else{loadView();addEventListener('hashchange',loadView)}
 view.focus({preventScroll:true});
 frameLoop(performance.now());$('load').style.display='none';window.ready=true;window.onCampusReady?.()
}
loadMaterials().then(()=>requestAnimationFrame(setupCampus)).catch(e=>{console.error(e);window.campusFallback()})
