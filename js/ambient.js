'use strict';
// Local Web Audio soundscape. The only listener is the walking camera.
// No recordings, microphone access or network requests. Nothing starts before a user gesture.
let outdoor=null,ambientEnabled=false;
function soundscape(){
 const A=window.AudioContext||window.webkitAudioContext;
 const engine=new A({latencyHint:'interactive'}),rate=engine.sampleRate,main=engine.createGain();
 main.gain.value=0;main.connect(engine.destination);
 let get=(lo,hi)=>lo+(hi-lo)*Math.random();
 let pcm=(n,fn)=>{
  let buf=engine.createBuffer(1,Math.ceil(n*rate),rate),p=buf.getChannelData(0);
  for(let i=0;i<p.length;i++)p[i]=fn(i/rate,i);
  return buf
 };
 function smooth(param,target,t=.15){param.setTargetAtTime(target,engine.currentTime,t)}
 function pan(node,x){
  if(!engine.createStereoPanner){node.connect(main);return null}
  const p=engine.createStereoPanner();p.pan.value=x;node.connect(p);p.connect(main);return p
 }
 const noise=pcm(7.83,()=>Math.random()*2-1);
 function layer(kind,hz,q,speed,p){
  const s=engine.createBufferSource(),filter=engine.createBiquadFilter(),out=engine.createGain();
  s.buffer=noise;s.playbackRate.value=speed;s.loop=true;
  filter.type=kind;filter.frequency.value=hz;filter.Q.value=q;out.gain.value=0;
  s.connect(filter);filter.connect(out);
  const speaker=pan(out,p);
  s.start(0,get(0,7.8));
  return (gain,side=p)=>{
    smooth(out.gain,gain,.37);if(speaker)smooth(speaker.pan,side,.13)
  }
 }
 const west=layer('lowpass',545,-2,.89,-.55),east=layer('lowpass',634,-2,.83,.57);
 const canopy=layer('bandpass',2160,.82,.95,.08),lake=layer('bandpass',1130,.63,.82,0);
 const jet=layer('lowpass',5850,-1,.99,0),falls=layer('bandpass',870,.82,.77,0);
 // Very short heel, sole and toe transients, with different decay on timber and earth.
 const feet=[0,1,2].map(kind=>[0,1,2,3].map(()=>{
  let a=0,b=0,f=get(77,106),wood=kind===2,soft=kind===1;
  const gap=get(.062,.094);
  return pcm(.325,t=>{
   const n=get(-1,1);a+=.144*(n-a);b+=.031*(n-b);
   const thud=(1-Math.exp(-t*570))*Math.exp(-t*(soft?32:46));
   const heel=(1-Math.exp(-t*1620))*Math.exp(-t*(soft?36:105));
   const u=max(0,t-gap),toe=(1-Math.exp(-u*345))*Math.exp(-u*(soft?25:47));
   let sound=(sin(TAU*f*t+.48*(1-Math.exp(-t*80)))*.15+b*3.2)*thud;
   if(wood)sound+=(.23*sin(TAU*202*t)+.06*sin(TAU*480*t))*Math.exp(-t*35)*(1-Math.exp(-t*690));
   if(soft)sound+=n*.05*(toe+heel)*(1+.78*sin(TAU*53*t));
   return (sound+(a-b)*(heel*1.02+toe*.43)+n*(soft?.013:.066)*(heel+toe*.50))*.96
  })
 }));
 function sample(buf,level,side,when,adj=1){
  const s=engine.createBufferSource(),g=engine.createGain();
  s.buffer=buf;s.playbackRate.value=adj;g.gain.value=level;
  s.connect(g);pan(g,side);s.start(when)
 }
 function callBird(at,amp){
  let f=get(1780,2920),side=get(-.84,.84),n=get(1.12,3.67);
  for(let j=0;j<n;j++){
   let L=get(.094,.208),rise=get(.135,.37),mod=get(1.5,4.6),wave=f;
   const buf=pcm(L,t=>{
    const u=t/L,a=TAU*(wave*t+wave*rise*t*u*.5+mod*sin(PI*u)+.041*sin(32*PI*u));
    return (sin(a)+.104*sin(2*a))*sin(PI*u)**1.88
   });
   sample(buf,amp*get(.66,1.06),side,at);
   at+=L+get(.05,.144);f*=get(.86,1.07)
  }
 }
 // Distance to real ring segments rather than to the centre of a lake.
 const banks=D.water.flatMap(p=>p.flatMap(r=>r.map(([x,z],j)=>{
  const [b,c]=r[(j+1)%r.length],u=b-x,v=c-z;
  return [x,z,u,v,1/max(.0001,u*u+v*v)]
 })));
 function shore(x,z){
  let best=70,px=0,pz=0;
  for(let [xx,zz,u,v,l] of banks){
   let a=xx-x,b=zz-z,k=clamp(-(a*u+b*v)*l,0,1),m=a+k*u,n=b+k*v,d=hypot(m,n);
   if(d<best){best=d;px=m;pz=n}
  }
  return [best,px,pz]
 }
 let active=false,nextChirp=0,nextSpatial=0,lastStep=0,length=0,foot=1,timer=0,prev=null;
 function setActive(want){
  if(active===want)return;
  active=want;clearTimeout(timer);
  if(want){
   engine.resume().catch(()=>{});prev=null;length=0;
   nextSpatial=0;nextChirp=engine.currentTime+get(.79,2.6);
   smooth(main.gain,.86,.16)
  }else{
   smooth(main.gain,0,.048);
   timer=setTimeout(()=>{if(!active)engine.suspend().catch(()=>{})},330)
  }
 }
 function tick(){
  setActive(ambientEnabled&&state.walk&&!tourSession&&!document.hidden&&!$('info').open);
  if(!active)return;
  const t=engine.currentTime,{x,z,yaw}=state,dt=prev?hypot(x-prev.x,z-prev.z):0;
  if(dt<1.1)length+=dt;else length=0;
  prev={x,z};
  if(dt>.0001&&length>.87&&t-lastStep>.26){
   let k=x<-880&&z>110&&inLake(x,z)?2:grid[indexOf(x,z)]<190||elevation(x,z)>3?1:0;
   let run=t-lastStep<.33;
   sample(feet[k][Math.floor(get(0,4))],get(.086,.116)*(run?1.18:1),foot*.145,t,get(.94,1.075));
   foot*=-1;lastStep=t;length=0
  }
  if(t<nextSpatial)return;
  nextSpatial=t+.095;
  let [d,X,Z]=shore(x,z);
  let panTo=(a,b)=>clamp((a*cos(yaw)+b*sin(yaw))/max(hypot(a,b),1),-1,1);
  let forest=clamp(max(0,elevation(x,z)*.08,1-hypot(x+475,z+618)/95),0,1);
  let edge=Math.exp(-d*.082);
  let breeze=.87+.18*sin(t*.51)+.078*cos(t*1.2);
  west(.040*breeze);east(.038*(1+.15*sin(t*.66)));
  canopy((.0062+.013*forest+.003*edge)*breeze,.31*sin(t*.29));
  lake(edge*.037*(.93+.196*sin(t*2.45)+.23*sin(t*1.45)),.61*panTo(X,Z));
  let a=-533-x,b=-131-z,amount=clamp((53-hypot(a,b))/45,0,1)**1.65,side=.67*panTo(a,b);
  jet(amount*(.052+.002*sin(t*7.5)),side);
  falls(amount*.068,side);
  if(t>=nextChirp){
   callBird(t+.017,.0096+forest*.01+edge*.0065);
   nextChirp=t+get(4.32,11.2)/(1+.59*forest+.34*edge)
  }
 }
 return {tick,setActive,engine,main}
}
$('ambient').onclick=()=>{
 if(!outdoor)try{outdoor=soundscape()}catch{return say('当前浏览器未能开启环境音')}
 ambientEnabled=!ambientEnabled;
 $('ambient').setAttribute('aria-pressed',String(ambientEnabled));
 $('ambient').ariaLabel=ambientEnabled?'关闭环境音':'打开环境音';
 $('ambient').title=$('ambient').ariaLabel+' (B)';
 setBtn('ambient',ambientEnabled?'volume':'muted');
 outdoor.tick();say(ambientEnabled?'步行环境音已开启':'环境音已关闭')
};
document.addEventListener('visibilitychange',()=>outdoor?.tick());
$('info').addEventListener('close',()=>outdoor?.tick());
window.addEventListener('pagehide',()=>outdoor?.setActive(false));
window.addEventListener('pageshow',()=>outdoor?.tick());
