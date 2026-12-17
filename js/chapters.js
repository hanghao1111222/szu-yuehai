'use strict';
// Direct access to four stops, while retaining the continuous underlying route and sound.
const tourStops=[
 {name:'西门',time:5.3,hash:'gate'},
 {name:'天人广场',time:258.4,hash:'square'},
 {name:'图书馆',time:362.66,hash:'books'},
 {name:'文山湖',time:630.5,hash:'lakeside'}
];
const stationBar=document.createElement('div');
stationBar.className='stops';
stationBar.setAttribute('role','group');stationBar.ariaLabel='云游地点';
document.querySelector('.filmTools').prepend(stationBar);
tourStops.forEach(({name,time,hash},i)=>{
 const b=document.createElement('button');b.type='button';b.textContent=name;
 b.dataset.stop=hash;b.ariaLabel='跳到'+name;
 b.onclick=()=>{if(tourSession){seek(time);updateStation(time,true)}};
 stationBar.append(b)
});
const stopNodes=[...stationBar.children];
let currentStation=-1;
function updateStation(t,force=false){
 let idx=t>=527.25?3:t>=292.4?2:t>=225.6?1:t>=4.65?0:-1;
 if(!force&&idx===currentStation)return;
 currentStation=idx;stopNodes.forEach((b,i)=>{
  if(i===idx)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')
 })
}
function watchStop(key){
 let i=tourStops.findIndex(s=>s.hash===key);
 if(i<0)return false;
 startTour();seek(tourStops[i].time);return true
}
