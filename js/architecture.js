'use strict';
const chalk='#f3f1e7',plaster='#e6dfcf',slate='#415562',silver='#b5c5c4',bronze='#88573f',sand='#d9c6a7';
function frame(x,z,a){
 const pt=(u,v)=>local(x,z,u,v,a),xyz=(u,y,v)=>{let [x,z]=pt(u,v);return[x,y,z]};
 return {pt,xyz,b:(u,y,v,w,h,d,c,m='solid',f=1,cap=c)=>box(...xyz(u,y,v),w,h,d,c,a,m,f,cap),
  txt:(s,u,y,v,w,h,c,bg)=>sign(s,...xyz(u,y,v),w,h,a,c,bg),
  pole:(u,y,v,r,h,c,n)=>cyl(...xyz(u,y,v),r,h,c,n)}
}
function generic(o){
 let {k,n,p,h,f,c:[x,z],t}=o;
 const dorm=t==='dormitory',res=t==='apartments',newer=f>=10||x>-215||z< -765,food=t==='food';
 const body=dorm?(newer?pick(['#f3f4f2','#eeebe5','#f4f3ef']):pick(['#e0c8b9','#dbc0b1','#ebd3bd','#ead3bc'])):res?'#ede1cf':food?'#f1dfbd':newer?'#f5f5f2':pick(['#f3eee5','#efe6d5','#f1eade','#faf8f2']);
 let m=dorm?'dorm':newer?'tower':res?'campus':food?'glass':(n.includes('汇元楼')||n.includes('汇紫'))?'band':'campus';
 if(n==='演会中心'||n==='深圳大学演会中心')m='stone';
 let base=f>1?min(4,h/f):h;
 sides(p,-.35,base,tint(body,.79),f===1?'campus':'glass',1);
 if(h>base)sides(p,base,h,body,m,f-1,tint(body,1.03));
 flat(p,h,'#d7d5c9','roof',10);
 let maxL=0,front;
 for(let ring of p)for(let i=0;i<ring.length;i++){
  let a=ring[i],b=ring[(i+1)%ring.length],L=dist(a,b);if(L<.4)continue;
  if(L>maxL){maxL=L;front=[a,b]}
  if(L>2.2){
   bar(a,b,.33,.55,h-.09,body);
   if(L>5&&f>1){bar(a,b,.65,.36,base-.13,body);bar(a,b,.48,.22,h-.75,body)}
   hallDetails(o,a,b,L,body);
   if(L>12&&newer&&!res){
    let steps=Math.ceil(L/(dorm?6.4:4.3)),A=atan2(b[1]-a[1],b[0]-a[0]);
    for(let j=0;j<steps;j++){let [x,z]=local(...a,j*L/steps,0,A);box(x,base,z,.35,h-base+.08,.52,tint(body,1.03),A)}
   }
  }
 }
 if(!front||maxL<9||f<2)return;
 let [a,b]=front,ang=atan2(b[1]-a[1],b[0]-a[0]),u=(a[0]+b[0])/2,v=(a[1]+b[1])/2;
 if(inPoly(u-sin(ang)*.7,v+cos(ang)*.7,p))ang+=PI;
 const F=frame(u,v,ang);
 if(!res){
  let w=min(maxL*.51,13);F.b(0,base-.6,1,w,.32,2.8,body);
  F.b(0,.05,.06,w*.6,base-.72,.18,'#7f9aa4','glass');
  if(w>=6)for(let i of [-1,1])F.b(i*(w*.5-.35),0,2.08,.27,base-.5,.27,plaster);
  if(n&&w>5&&n.length<12&&(!dorm||f>=10))F.txt(n,0,base+.22,.39,w*.94,1.1,'#69363a');
 }
 for(let j=0;j<(maxL>50?3:1);j++){
  let dx=(j-1)*maxL/3,loc=F.pt(dx,-4);
  if(!inPoly(...loc,p))continue;
  F.b(dx,h,-4,5,1.56,3.6,'#cbc9bb');F.b(dx,h+1.55,-4,5.3,.16,3.9,plaster);
  for(let k of [-1,1])F.pole(dx+k,h+1.7,-4,.72,.17,'#819496',10)
 }
}
const libAng=-.185,lib=frame(-558.7,-268.4,libAng);
function architecture(){
 section('建筑群');
 for(let o of D.buildings){
  if(exportMode)section(o.n||'校舍 '+o.k);
  switch(o.k){
   case '230847103':scienceBlock();break;
   case '230847105':libraryNorth();break;
   case '237484981':librarySouth(o);break;
   case '230956722':gymBlock();break;
   case '317029242':archives(o);break;
   default:generic(o)
  }
 }
 section('汇文楼 · 门廊');humanitiesAtrium();
 section('南山 · 城市背景',context);
 for(let [p,h,n] of D.city){
  let c=pick(['#c6d8de','#bad1db','#d4dfe1','#f4f0e7','#cadada']);prism(p,-8,h,c,h>60?'tower':'campus','#d5dede',Math.round(h/3.65));
  if(n==='汉京中心'||n==='腾讯大厦'){
   let [x,z]=n==='汉京中心'?[-456,-1058]:[-654,-1047];box(x,h,z,34,7,23,'#a7b3bd');
   if(n==='腾讯大厦')sign('Tencent 腾讯',x,h-20,z+18,45,7,0,'#faffff')
  }
 }
 box(-460,-9,-240,5500,1.5,5500,'#c3cebf')
}
