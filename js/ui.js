'use strict';
const paths={
 play:'M6 3L21 12 6 21Z',pause:'M8 4V20M16 4V20',
 hide:'M3 3L21 21M4 7Q2 9 1 12Q5 20 12 20Q15 20 17 18M8 5Q17 2 23 12L20 16M10 10Q8 15 14 14',
 show:'M1 12Q12 -4 23 12Q12 28 1 12M16 12a4 4 0 1 1-8 0a4 4 0 1 1 8 0',
 volume:'M2 9H6L12 4V20L6 15H2ZM16 8Q20 12 16 16M19 5Q25 12 19 19',
 muted:'M2 9H6L12 4V20L6 15H2ZM16 9L22 15M16 15L22 9',
 air:'M12 3 1.5 8.5 12 14l10.5-5.5L12 3ZM2 12.5 12 18l10-5.5M2 16.5 12 22l10-5.5',
 walk:'M15 4a2 2 0 1 1-4 0 2 2 0 1 1 4 0M5 13l2-4 5-1 4 4 3 1M12 8l-2 6 4 3 1 5M9 15l-1 4-4 3',
 pin:'M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5',
 help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4.9 2.35c-1.5 1-1.9 1.65-1.9 2.65M12 17v.3',
 full:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 plus:'M4 12h16M12 4v16',minus:'M4 12h16',fit:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v5m0 12v5M1 12h5m12 0h5M12 11v2',
 left:'M15 5l-7 7 7 7',right:'M9 5l7 7-7 7',close:'M6 6l12 12M6 18 18 6',
 list:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h7v6H3zM14 15h7v6h-7z',
 expand:'M14 4h6v6m0-6-7 7M4 14v6h6m-6 0 7-7',speed:'M5 17l7-7 7 7M5 11l7-7 7 7',
 route:'M6 9a3 3 0 1 1 0-6 3 3 0 1 1 0 6M6 9v5c0 5 7 5 7 0v-1c0-5 6-5 6 0v8m-3-3 3 3 3-3'
};
function setBtn(id,icon,text=''){
 let b=typeof id==='string'?$(id):id;
 b.innerHTML='<svg viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[icon]+'"/></svg>';b.append(text)
}
document.querySelectorAll('[data-icon]').forEach(n=>setBtn(n,n.dataset.icon,n.textContent));
let toastTimer;
function say(s,t=1800){$('toast').textContent=s;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),t)}
const atlas=$('atlas'),mapctx=atlas.getContext('2d');
const mapBack=canvas(1120,1120,g=>{
 g.fillStyle='#ecf1ef';g.fillRect(0,0,1120,1120);g.scale(1120/N,1120/N);g.translate(1200,950);
 plot(g,D.boundary,'#aecca1');
 for(let p of D.walk)plot(g,p,'#dce5ce');
 for(let p of D.roads)plot(g,p,'#fdfbf1');
 for(let p of D.water)plot(g,p,'#59b3ce');
 for(let [type,p] of D.fields)plot(g,p,type==='swimming_pool'?'#64bdc9':'#77a871');
 for(let b of D.buildings)plot(g,b.p,'#788884');
 plot(g,D.stadium,'#b36d59');plot(g,[ellipse(-8,-569,52,82)],'#85af71')
});
let mapLast='',markers=[];
function drawMap(force=false){
 let {x,z,yaw,walk,r,select}=state,big=$('map').classList.contains('big');
 let chk=[big,walk,x|0,z|0,(yaw*50)|0,r|0,select,route.length].join();if(!force&&chk===mapLast)return;mapLast=chk;
 let g=mapctx,W=atlas.width,k=W/N;
 g.drawImage(mapBack,0,0,W,W);
 g.save();g.scale(k,k);g.translate(1200,950);
 if(route.length){g.beginPath();g.moveTo(x,z);for(let p of route)g.lineTo(...p);g.strokeStyle='#94234b';g.lineWidth=9;g.stroke()}
 if(big){
  g.textAlign='center';g.font='bold 34px sans-serif';g.lineJoin='round';g.lineWidth=7;g.strokeStyle='white';g.fillStyle='#243d40';
  for(let i of [0,3,4,5,7,8,10,12,15,16,17,21]){
   let p=spots[i];g.strokeText(p.key||p.n,p.x,p.z);g.fillText(p.key||p.n,p.x,p.z)
  }
 }
 let p=spots[select];g.fillStyle='#8a2344';g.strokeStyle='white';g.lineWidth=big?5:11;g.beginPath();g.arc(p.u,p.v,big?14:24,0,TAU);g.fill();g.stroke();
 g.translate(x,z);g.rotate(yaw);
 if(!walk){g.beginPath();g.rect(-r*.45,-r*.36,r*.9,r*.72);g.fillStyle='#ffffff30';g.fill();g.strokeStyle='#81284485';g.lineWidth=7;g.stroke()}
 const sc=big?.56:1;
 g.scale(sc,sc);g.fillStyle='#087aaa33';g.beginPath();g.moveTo(0,0);g.arc(0,0,180,-2.2,-.94);g.closePath();g.fill();
 g.beginPath();g.moveTo(0,-65);g.lineTo(42,42);g.lineTo(0,24);g.lineTo(-42,42);g.closePath();g.fillStyle='#006f99';g.strokeStyle='white';g.lineWidth=12;g.stroke();g.fill();g.restore();
}
function mkTags(){
 markers=spots.map((p,i)=>{
  let b=document.createElement('button');b.className='tag '+p.type;b.textContent=p.n;b.append(document.createElement('i'));b.onclick=()=>select(i);b.hidden=true;improvePin(i,b);
  $('tags').append(b);return b
 })
}
const vec=V(0,0,0);
let tagLast='';
function placeTags(force=false){
 let s=state;
 $('needle').setAttribute('transform','rotate('+(-s.yaw*180/PI)+')');
 let key=[s.walk,s.select,s.labels,innerWidth,innerHeight,s.x.toFixed(2),s.z.toFixed(2),s.r.toFixed(1),s.yaw.toFixed(4),s.pitch.toFixed(4)].join();
 if(tagLast===key&&!force)return;tagLast=key;
 let used=[],small=innerWidth<720,shown=new Set(),order=s.walk?[s.select,5,3,7,4,1,6,2,8,10,9,12,17,11,15,13,14,19,16,18,20,21,22,23]:[s.select,8,3,0,7,1,5,15,11,16,6,10,21,17,4,2,9,12,13,14,19,18,20,22,23];
 if(s.r<350||s.walk)for(let j=topCount;j<spots.length;j++)order.push(j);
 for(let i of order){
  if(!s.labels||used.length>=(small?(s.walk?3:6):s.walk?4:s.r>950?11:9))break;
  if(shown.has(i))continue;
  let p=spots[i],b=markers[i],d=hypot(s.x-p.x,s.z-p.z);
  if(s.walk&&(d>160||d<12||i===s.select&&d<36||i!==s.select&&(d>95||i>=topCount)))continue;
  vec.set(p.x,p.h+(s.walk?3:1.6),p.z).project(camera);
  if(vec.z>1||vec.z< -1)continue;
  let x=(vec.x+1)*innerWidth*.5,y=(1-vec.y)*innerHeight*.5-16,w=(small?12:13)*(p.key||p.n).length+(small?21:34);
  if(pinOffscreen(i,x,y,w,s,small))continue;
  if(used.some(([X,Y,W])=>abs(x-X)<(W+w)/2+(small?7:14)&&abs(y-Y)<(small?43:51)))continue;
  used.push([x,y,w]);shown.add(i);
  b.classList.toggle('selected',s.select===i);b.style.transform='translate('+Math.round(x)+'px,'+Math.round(y)+'px) translate(-50%,-100%)';b.hidden=false
 }
 markers.forEach((b,i)=>{if(!shown.has(i))b.hidden=true})
}
function showList(){
 let q=$('search').value.trim().toLowerCase();
 $('results').replaceChildren();let count=0;
 spots.forEach((p,i)=>{
  if(q&&!(p.n+p.sub+(i===24?'北图北馆台阶观景平台图书馆中轴':'')+(['中心广场','北图北馆','南图南馆','上文山湖天鹅湖','爬山','科技楼','体育馆','操场足球场','深大正门西门南海大道','日晷','文科楼','荔林','栈桥','教学楼','办公楼','北门','篮球场','乔木阁乔家大院'][i]||'')).toLowerCase().includes(q))return;
  let b=document.createElement('button');b.textContent=p.n;b.classList.toggle('selected',i===state.select);
  let d=document.createElement('small');d.textContent=state.walk?Math.round(hypot(p.u-state.x,p.v-state.z))+' 米':p.sub;
  b.append(d);b.onclick=()=>choosePlace(i);$('results').append(b);count++
 });
 if(!count)$('results').textContent='未找到相关地点';
 $('results').scrollTop=0
}
function hideList(){$('guide').hidden=true}
function refresh(){
 let s=state,p=spots[s.select],w=s.walk;
 document.body.classList.toggle('walk',w);document.body.classList.toggle('route',route.length>0);
 $('air').classList.toggle('active',!w);$('walk').classList.toggle('active',w);$('labels').classList.toggle('on',s.labels);
 $('name').textContent=(innerWidth<=515&&p.key)?p.key:p.n;$('sub').textContent=innerWidth<=515&&p.key?p.n.split(' · ')[1]:p.sub;
 setBtn('go',w?(route.length?'close':'route'):'walk',w?(route.length?'停止':'步行导航'):'在此步行');
 $('hint').innerHTML=(w?['W A S D 移动','拖动环顾','Shift 快走']:['拖动旋转','滚轮缩放','双击地面步行']).map(t=>'<span>'+t+'</span>').join('');
}
function toggleMap(){let on=$('map').classList.toggle('big');hideList();setBtn('expand',on?'close':'expand');drawMap(true)}
$('expand').onclick=toggleMap;
atlas.onclick=e=>{
 let r=atlas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*N-1200,z=(e.clientY-r.top)/r.height*N-950;
 if(!$('map').classList.contains('big'))return toggleMap();
 if(!inPoly(x,z,D.boundary)){say('请点击校区范围内的位置');return}
 toggleMap();let i=nearest(x,z),p=spots[i],at=hypot(x-p.x,z-p.z)<32;
 if(at)return select(i);
 if(state.walk)walkAt(...safe(x,z),state.yaw,0,i);else focus(x,z,380,i)
};
$('choose').onclick=()=>openPlaces(false);
$('search').oninput=showList;$('search').onkeydown=e=>{if(e.key==='Enter')$('results').querySelector('button')?.click();if(e.key==='Escape')hideList();e.stopPropagation()};
$('closeList').onclick=hideList;
$('help').onclick=()=>{hideList();$('info').showModal()};$('dismiss').onclick=()=>$('info').close();
$('labels').onclick=()=>{state.labels=!state.labels;refresh()};
$('light').onclick=()=>{state.day=(state.day+1)%3;light();say(['晴天 · 午后','暖阳 · 黄昏','清晨 · 柔光'][state.day])};
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch(e){say('当前浏览器不支持全屏')}};
$('next').onclick=()=>select((state.select+1)%topCount);$('prev').onclick=()=>select((min(state.select,topCount)+topCount-1)%topCount);
let chooseRoute=false;
function openPlaces(walking=false){
 if(!$('guide').hidden&&walking===chooseRoute)return hideList();
 chooseRoute=walking;$('guide').querySelector('b').textContent=walking?'步行去哪里？':state.walk?'直接到达':'选择目的地';
 $('map').classList.remove('big');setBtn('expand','expand');$('search').value='';showList();$('guide').hidden=false;if(innerWidth>800)$('search').focus()
}
function choosePlace(i){
 let p=spots[i];
 if(chooseRoute&&state.walk){
  hideList();if(hypot(p.u-state.x,p.v-state.z)<2)return say('你已在这里');
  state.select=i;moveTo(p.u,p.v);refresh()
 }else select(i)
}
function routeInfo(){
 if(!route.length)return;
 let d=hypot(route[0][0]-state.x,route[0][1]-state.z);
 for(let i=1;i<route.length;i++)d+=dist(route[i],route[i-1]);
 $('sub').textContent='自动步行中 · 还剩 '+Math.ceil(d)+' 米'
}
