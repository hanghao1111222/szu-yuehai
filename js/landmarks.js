'use strict';
// Elevations rebuilt against the campus photographs. Local +z is always the public face.
const ice='#f9faf8',porcelain='#e5e7e4',basalt='#444544',ivory='#ede8dd',coal='#26343b',darkGlass='#b6c9ce';
function doors(F,x,y,z,width,height,n){
 let w=width/n;
 F.b(x,y,z,width,height,.145,darkGlass,'atrium');
 for(let k=0;k<=n;k++)F.b(x+(k-n/2)*w,y,z+.079,.065,height,.091,coal);
 for(let j of [.13,height*.7,height-.07])F.b(x,y+j,z+.104,width,.075,.09,slate);
 for(let k=1;k<n;k+=2){
  for(let s of [-1,1])F.b(x+(k-n/2)*w+s*.105,y+.81,z+.18,.032,.64,.051,silver,'brushed')
 }
}
function roofLine(F,w,d,h){
 for(let s of [-1,1]){
  F.b(0,h,s*(d/2-.12),w,.61,.26,porcelain,'stucco');
  F.b(s*(w/2-.12),h,0,.25,.61,d,porcelain,'stucco');
 }
}
function libraryNorth(){
 let {b,pt,txt,pole,xyz}=lib;
 // Suspended book stacks, recessed slits, projecting porcelain fins, vent strips.
 b(0,-.14,0,54,7.93,51,'#819795','atrium',2);
 b(0,7.75,0,61.6,.49,60.1,'#a8aaa5','stucco');
 b(0,8.21,0,59.9,17.1,58.54,'#adbfc1','atrium',4);
 for(let k=0;k<4;k++){
  let side=k%2===1,w=side?59.3:60.7,d=side?30.11:29.43;
  let G=frame(-558.7,-268.4,libAng+k*PI/2),N=side?13:14,m=w/N;
  for(let i=0;i<=N;i++){
   let u=(i-N/2)*m;
   let t=i===0||i===N?1.38:m*.66;
   if(i===0)u+=.44;if(i===N)u-=.44;
   G.b(u,8.06,d,t,17.34,.97,ice,'stucco');
   G.b(u-.07,8.25,d+.49,t-.26,16.82,.065,ice,'stucco');
   if(i===N)break;
   const mid=(i+.5-N/2)*m;
   for(let j=0;j<4;j++){
    let Y=8.16+j*4.25;
    G.b(mid,Y,d-.12,m*.43,.61,.59,porcelain,'stucco');
    G.b(mid,Y+.56,d-.07,m*.385,.09,.62,ivory);
    G.b(mid,Y+.6,d-.15,.081,3.65,.23,'#54606b');
    G.b(mid,Y+2,d-.13,m*.395,.063,.24,'#506066')
   }
   G.b(mid,25.06,d-.11,m*.47,.37,.43,porcelain);
  }
  for(let i=-3;i<=3;i++){
   let u=i*8.46;
   G.b(u,0,d-1.47,.91,7.87,.93,'#c6c9bf','stucco');
   G.b(u-.12,.04,d-1.46,.88,.28,.91,'#828480','grit');
   G.b(u-.5,7.8,d-1.02,.21,.27,2.84,porcelain)
  }
  G.b(0,25.31,d-.12,w+.72,.16,1.22,porcelain);
 }
 b(0,25.32,0,59.74,.12,58.8,'#cccac3','grit');
 b(0,25.41,0,23,1.06,21,'#d7d6ce','stucco');b(0,26.46,0,24,.28,22,ice);
 for(let i=-3;i<=3;i++)b(i*2.9,26.75,0,2.2,.2,18,'#88a4ad');
 // The undercroft and the raised public landing.
 b(0,-.12,33.47,63,4.05,15.2,'#d1d0c7','stonewall');b(0,3.92,33.47,64,.22,15.5,'#ffffff','tile');
 b(0,4.12,26.42,21,3.54,1.93,'#89999c','atrium');doors(lib,0,4.14,27.51,15.32,3.49,12);
 b(0,7.43,28.4,25,.34,5.77,porcelain,'stucco');
 b(0,6.47,31.26,24.98,.98,.38,'#e4e3d9','stucco');
 txt('深 圳 大 学 图 书 馆',0,6.58,31.5,13.9,.76,'#4d4d46');
 for(let k of [-1,1]){
  for(let j=0;j<24;j++){
   let y=(24-j)*4.14/24;
   b(k*24,-.06,41.38+j*.466,11,y+.06,.478,ice,'tile');
   b(k*24,y-.037,41.615+j*.466,10.98,.028,.024,'#979485');
  }
  for(let dx of [-5.35,5.35]){
   let u=k*24+dx;
   for(let y of [.48,1.02])beam(xyz(u,y+4.16,41.12),xyz(u,y+.04,52.75),.042,'#7f8783',8,.043,'brushed');
   for(let j=0;j<=24;j+=3)pole(u,(24-j)*4.14/24,41.31+j*.466,.04,1.04,slate,6)
  }
  b(k*13.06,4.10,40.91,10.65,.85,.41,porcelain,'stucco');
  b(k*13.06,4.95,40.91,10.78,.069,.49,ice);
  b(k*24,4.12,30.93,1,3.68,1,porcelain,'stucco');
  b(k*13.36,4.11,36.16,4.29,.48,5.93,'#d3d2c8','stonewall');
  b(k*13.36,4.59,36.16,4.1,.09,5.72,'#687331','grass');
  for(let j=0;j<3;j++)b(k*(12.9+j*.48),4.62,36.15,.09,.48,.06,'#617631');
 }
 b(0,0,41.15,36.8,3.9,.48,'#d1d1c6','stucco');
 for(let i=-16;i<=16;i+=4)b(i,.25,41.39,.11,3.58,.07,'#c5c5b9');
 for(let [u1,u2,z] of [[-48,-27,16],[27,51,13]]){
  b((u1+u2)/2,3.58,z,u2-u1,.51,5.2,porcelain,'stucco');
  for(let s of [-1,1])b((u1+u2)/2,4,z+2.4*s,u2-u1,.79,.24,ice,'stucco');
  for(let u=u1+3;u<u2;u+=7.5)b(u,0,z,.57,3.78,3.31,'#c6beac','stucco')
 }
 b(0,.015,46.93,36.2,.43,11.31,'#e6efcf','grass');
 for(let i=0;i<10;i++)b(0,.42,41.56+i*1.166,36,.08,.88,'#c7db8d','grass');
}
function librarySouth(o){
 const F=frame(-499,-63,PI+libAng),{b,txt}=F;
 // The book stacks on either side of the courtyard have separate structural grids.
 for(const [u,w] of [[-22.53,60.65],[43.54,24.36]]){
  b(u,-.08,-14.56,w,4.42,28.09,'#adc1c6','atrium',1);
  b(u,4.34,-14.62,w,18.79,28.43,'#cbdbdc','atrium',4);
  b(u,23.14,-14.64,w+.57,.41,28.91,porcelain,'stucco');
  for(let s of [-1,1]){
   b(u+w*.5*s,.06,-14.36,.56,23.46,28.64,ice,'stucco');
   for(let k=0;k<6;k++)b(u+w*.52*s,6.2+k*2.76,-15,.38,.69,10.8,slate,'louvers');
   b(u+s*(w/2-1.48),4.1,-.09,2.96,19.49,.94,ice,'stucco');
  }
  const N=Math.round((w-5.9)/4.27),pitch=(w-5.91)/N;
  for(let i=0;i<=N;i++){
   let x=u+(i-N*.5)*pitch;
   b(x,3.89,-.12,.31,19.61,.91,ice,'stucco');
   if(i===N)continue;
   const mid=x+pitch*.5;
   for(let k=-2;k<=2;k++)b(mid+k*pitch*.166,4.41,-.26,.054,18.6,.23,'#b3c0be');
   for(let j=0;j<4;j++){
    let y=j*4.64+4.47;
    if((i+j)%3!==0)b(mid,y+.94,-.21,pitch,.083,.24,'#8a9496');
    if((i*3+j)%4===0)b(mid,y,-.13,pitch*.28,4.48,.3,slate,'louvers');
   }
  }
  for(let y of [4.1,8.92,13.54,18.19,22.83])b(u,y,-.16,w,.3,.82,ice,'stucco');
  for(let k=-1;k<=1;k++)b(u+k*w*.22,23.54,-13,4.21,1.06,6.74,'#d4d9d6','grit');
 }
 for(let [x,w] of [[-21.68,59.55],[33.7,4.11]]){
  b(x,-.28,-41.1,w,21.96,24.1,'#cfdbd9','tower',5);
  b(x,21.67,-41.13,w+.41,.55,24.45,ice)
 }
 b(19.6,-.28,-41.1,23.6,4.16,24.11,'#9caaad','atrium');
 b(19.6,3.86,-41.1,23.8,.34,24.19,porcelain,'stucco');
 b(19.6,.1,-14.5,23.74,4.02,23.1,'#b6cacb','atrium');
 b(19.6,4.12,-10.74,24.08,.62,16.49,porcelain,'stucco');
 b(19.6,15.93,-12.35,23.68,1.44,3.61,ice,'stucco');
 for(let k of [-1,1])b(19.6+k*6.04,4.6,-12.32,.41,11.38,.45,porcelain);
 for(let j=0;j<=24;j++)b(7.6+j,4.73,-2.74,.042,1.13,.044,coal);
 b(19.6,5.81,-2.74,24.16,.058,.055,coal);
 b(19.6,4.32,-19.75,23.5,1.64,6.77,ice,'stucco');
 doors(F,19.6,.13,-2.85,15,3.87,12);
 b(19.6,3.89,-1.23,19.54,.5,5.49,porcelain,'stucco');
 txt('汇 智 楼',19.6,4.43,1.55,6.3,.79,'#434a4d');
 for(let i=-5;i<=5;i++)b(19.6+i*1.69,3.77,-.88,.087,.14,4.45,'#596b6e');
 b(0,.051,-13,110,.042,27,'#eeeeeb','tile');
}

function scienceBlock(){
 let F=frame(-445,-463,-.009),{b,txt,xyz}=F,ash='#d4cdbf',pale='#eeeae2',edge='#aba99d';
 // Raised plinth and a deeply recessed curtain wall behind the entrance stair.
 b(0,-.13,-1.79,104.1,4.21,58.38,'#a2b7b9','atrium');
 b(0,3.96,-1,105.46,.52,61.07,ash,'stucco');
 b(0,4.41,-1.49,105.06,4.39,60.97,'#c1d2d3','atrium');
 b(0,8.76,-1,107.3,.61,63.24,pale,'stucco');
 for(let s of [-1,1]){
  for(let i=-50;i<=50;i+=5){
   b(i,.05,-1+s*29.93,.61,3.94,.88,pale,'stucco');
   b(i,4.41,-1+s*30.68,.106,4.37,.36,edge)
  }
  for(let x=-50;x<50;x+=2.5)b(x,4.43,-1+s*30.70,.067,4.37,.27,'#b4b6b0');
  b(s*51.56,.06,-1,2.65,8.89,61.55,pale,'stucco');
 }
 doors(F,0,.05,27.58,12.86,3.89,10);
 b(0,3.92,31.77,19.5,.27,5.34,porcelain,'tile');
 for(let j=0;j<23;j++)b(0,.03,34.6+j*.365,18.13,(23-j)*4.12/23,.371,ice,'tile');
 for(let k of [-1,1])beam(xyz(k*9,5.14,34.43),xyz(k*9,1.08,43.04),.092,'#8e887b',8,.09,'brushed');
 for(let k of [-1,1])for(let j=0;j<23;j+=3)b(k*9,(23-j)*4.12/23,34.6+j*.365,.069,1,.065,'#999989');
 b(0,9.35,0,49.6,5.04,43.86,'#718086','atrium');
 for(let u of [-21,-13,13,21])b(u,9.33,0,4.6,5.1,49.25,porcelain,'stucco');
 // Horizontal spandrel strips around the open storeys and side façades.
 function ribbon(u,w,y,n,depth=48.7){
  b(u,y,0,w-.5,n*3.54,depth-.62,'#c9cccc','ribbon',n);
  for(let j=0;j<n;j++){
   let i=y+j*3.54;
   b(u,i,0,w,1.08,depth,ash,'stucco');
   b(u,i+2.36,0,w,1.18,depth,ash,'stucco');
   b(u,i+2.33,0,w+.13,.104,depth+.11,edge);
   b(u,i+.991,0,w+.14,.12,depth+.12,pale);
   for(let s of [-1,1]){
    for(let z of [-1,1])b(u+s*(w/2-.36),i+1.08,z*(depth/2-.26),.7,1.29,.45,ash);
    let n=Math.max(1,Math.floor(w/5.71));
    for(let j=0;j<n;j++)b(u+(j-n*.5+.5)*w/n,i+1.065,s*(depth/2-.09),.21,1.37,.17,'#88887d')
   }
  }
 }
 ribbon(0,54,14.29,9);
 for(let k of [-1,1]){
  ribbon(k*22,10,46.15,4);
  b(k*16.92,46.14,0,.19,14.16,48.5,edge,'stucco')
 }
 b(0,45.84,2.18,10.47,25.99,12.48,'#aab4b9','atrium',7);
 for(let j=0;j<8;j++)b(0,46.12+j*3.51,2.14,10.85,.28,12.74,slate);
 b(0,48.88,6,34.1,.52,4.14,edge);
 for(let i=-4;i<=4;i++)b(i*3.6,60.19,19.4,.32,.39,9.75,'#8f8b85');
 for(let k of [-1,1]){
  ribbon(k*22,10,60.31,3);
  b(k*22,70.92,0,10.23,.54,48.87,ash,'stucco');
  for(let j=0;j<3;j++){
   let y=60.31+j*3.54;
   b(0,y,k*19.41,34,3.54,9.35,'#ccd0d2','ribbon',1);
   for(let h of [0,2.36])b(0,y+h,k*19.42,34.05,1.13,9.86,ash,'stucco');
   b(0,y+2.34,k*19.42,34.1,.107,10.01,edge);
  }
  b(0,70.86,k*19.42,34.12,.6,9.93,ash,'stucco')
 }
 for(let k of [-1,1])b(k*19,71.46,0,9.64,1.58,29,edge,'stucco');
 b(0,71.45,0,10.27,21.04,10.25,'#a8babb','atrium',5);
 for(let i=-2;i<=2;i++)for(let s of [-1,1]){b(i*2.53,71.5,s*5.2,.18,21,.18,slate);b(s*5.2,71.5,i*2.53,.18,21,.18,slate)}
 for(let i=0;i<6;i++)b(0,71.42+i*4.21,0,10.66,.29,10.66,slate);
 b(0,92.76,0,10.67,.16,10.7,edge);b(0,92.92,0,.14,4.3,.14,slate);
 txt('汇 星 楼',0,8.83,30.67,7.58,.51,'#533e35');
 txt('深 圳 大 学',0,68.64,24.48,11.9,1.11,'#53473c')
}
function gymBlock(){
 const F=frame(-228,-538,-.28),{b,txt,xyz}=F;
 let rust='#763d2e',beamColor='#4b352f';
 b(0,-.1,-1.85,85.4,14.07,78.19,ice,'band',3);
 b(0,0,38.1,81.4,5.87,2.08,'#bfcfd1','atrium');
 b(0,5.75,39.8,83,.48,6.33,ice,'stucco');
 b(0,6.22,38.92,78.6,7.86,3.24,ice,'stucco');
 for(let sy of [-1,1]){
  for(let i=-6;i<=6;i++){
   let u=i*5.31;
   b(u,7.5,sy*40.68,4.98,4.9,.35,'#d8bd8a','stucco');
   // Relief figures in motion, individual poses across the frieze.
   let X=(x,y)=>xyz(u+x,7.5+y,sy*40.935);
   let arm=sin(i*2.4),leg=cos(i*2.8);
   let col='#e0c99b';
   blob(...X(.28,3.87),.42,.41,.124,col,1,.01);
   for(let [x,y,U,Y,r] of [[-.31,2.11,.08,3.29,.29],[-.11,3.13,1.11,2.87+arm,.157],[1.11,2.87+arm,1.84,3.28+arm,.154],[.02,3.13,-1.54,3.26-arm,.16],[-.32,2.09,-1.71,.87+leg*.53,.2],[-.31,2.06,.86,1.52-leg*.39,.22],[.86,1.52-leg*.39,1.51,.49,.157]])beam(X(x,y),X(U,Y),r,col,6,r*.9);
  }
  b(0,14.07,sy*42.41,90,.4,3.8,rust);
  for(let i=-46;i<=46;i+=5.75){
   beam(xyz(i,14.19,44*sy),xyz(i,18.82,46.65*sy),.079,beamColor,5);
   if(i===46)break;
   for(let u of [0,5.75])beam(xyz(i+2.875,13.98,44.54*sy),xyz(i+u,18.97,46.93*sy),.135,rust,6);
   for(let z of [38.03,43.94])beam(xyz(i,14.28,z*sy),xyz(i+5.75,18.92,(z+2)*sy),.091,beamColor,5)
  }
  for(let i of [14.01,14.3,18.72])b(0,i,sy*(i>17?46.89:44.61),93,.141,.156,rust);
  for(let u of [-39,-34,-10,10,34,39])b(u,0,sy*38.9,1.34,14,1.78,ice,'stucco')
 }
 b(0,18.93,0,98.3,.79,96.5,ice,'stucco');
 for(let i=-13;i<=13;i++)b(i*3.72,18.67,0,.18,1.26,95.94,'#847e72');
 for(let i=-6;i<=6;i++)b(0,18.72,i*7.75,97.96,.18,.17,beamColor);
 b(0,.04,41.69,37,1.33,6.19,ice,'tile');
 doors(F,0,1.37,39.33,17.53,4.36,14);
 for(let s of [-1,1]){
  b(8.44*s,1.36,44.34,2.05,8.8,2.34,ivory,'stucco');
  b(15.74*s,.04,44.64,7.28,1.67,2.76,ivory,'stonewall');
 }
 b(0,9.21,44.38,18.92,1.78,2.28,ivory,'stucco');b(0,10.98,44.36,1.67,1.58,1.47,'#9c1d37');
 b(0,10.99,45.11,1.61,1.59,.33,'#184e98');
 txt('元 平 体 育 馆',0,9.47,45.55,10.39,1.17,'#61452e');
 for(let i=0;i<8;i++)b(0,.06,45+i*.39,19.13,(8-i)*.164,.417,ice,'tile')
}

function archives(o){
 const a=-.1947,F=frame(...o.c,a),{b,txt}=F;
 b(0,0,0,60.45,23.62,30.88,ice,'stucco');
 for(let side of [-1,1]){
  let E=frame(...o.c,a-side*PI/2);
  E.b(0,.43,30.28,27.97,22.82,.19,'#dce0dd','stucco');
  for(let i=-12;i<=12;i++)E.b(i*1.115,.39,30.386,.024,22.88,.018,'#899393');
  for(let j=0;j<=14;j++)E.b(0,.63+j*1.61,30.39,27.9,.021,.025,'#949b99');
  // The narrow crimson recesses are arranged like the strokes of a seal.
  let band=(x,y,X,Y,c='#822030')=>E.b(-12.7+(x+X)*.636,22.83-max(y,Y)*1.21,30.455,abs(x-X)*1.272+.32,abs(y-Y)*1.21+.34,.152,c);
  for(let path of [
   [[0,0],[6,0],[6,3]],[[1,2],[1,8],[10,8],[10,6]],[[3,2],[3,7]],[[3,3],[5,3]],[[3,5],[6,5],[6,2]],[[8,0],[8,6]],[[10,0],[10,3]],[[11,1],[14,1]],[[13,3],[13,7],[20,7]],[[11,8],[20,8],[20,5]],[[16,0],[20,0],[20,3],[18,3]],[[13,3],[17,3],[17,5],[15,5],[15,4]],[[0,9],[0,14],[4,14],[4,17]],[[0,12],[2,12],[2,10],[8,10],[8,13],[2,13]],[[3,11.4],[8,11.4]],[[0,15],[2,15],[2,17],[0,17]],[[6,15],[9,15],[9,18],[0,18]],[[10,9],[10,13],[1,13]],[[12,10],[18,10]],[[12,12],[18,12]],[[12,18],[12,14],[19,14],[19,16],[14,16]],[[12,18],[20,18]]
  ])for(let i=1;i<path.length;i++)band(...path[i-1],...path[i]);
  let G=frame(...o.c,a+(side>0?0:PI));
  G.b(-22,.17,15.58,5.63,3.18,.37,'#454951','atrium');
  G.txt('档 案 馆',-22,3.97,15.62,4.83,.82,'#3d454a');
  for(let j=0;j<4;j++)G.b(-22,.01,15.87+j*.42,6.75,(4-j)*.106,.43,ice,'grit');
  for(let i=-31;i<=31;i++){
   let k=Math.floor(sqrt(max(0,31**2-i*i))*.5);
   for(let j=-k;j<k;j++){
    if((j+i*7)%4===0)continue;
    G.b(i*.514,11.9+j*.598,15.48,.364,.396,.057,abs(i)<14?'#b6c1be':'#ced3d1')
   }
  }
 }
 roofLine(F,60.45,30.88,23.63)
}
function hallDetails(o,a,b,L,body){
 let {n,p,h,f,t}=o,dorm=t==='dormitory',admin=n.includes('汇元')||n.includes('汇紫'),human=n.includes('汇文楼');
 if(f<2||L<13||(!dorm&&!human&&!admin&&L<31))return;
 let u=(a[0]+b[0])/2,v=(a[1]+b[1])/2,ang=atan2(b[1]-a[1],b[0]-a[0]);
 if(inPoly(u-sin(ang)*.5,v+cos(ang)*.5,p))ang+=PI;
 let F=frame(u,v,ang),w=min(11.7,L*.2),N=Math.round(L/4.53),dh=h/f;
 if(admin){
  for(let j=1;j<=f;j++){
   F.b(0,dh*j-.16,.38,L,.34,1.24,ice,'stucco');
   F.b(0,dh*j-.29,.57,L,.13,.66,'#a6a6a0');
   if(j<f){F.b(0,j*dh+.14,.7,L,.99,.34,ivory,'stucco');F.b(0,j*dh+1.12,.7,L,.061,.38,porcelain)}
  }
  for(let j=0;j<=N;j++)F.b((j-N/2)*L/N,.03,.333,.37,h,.39,admin?'#e8e8df':body,'stucco');
 }else if(dorm){
  for(let j=1;j<=f;j++){
   F.b(0,j*dh-.16,.24,L,.19,.67,porcelain,'stucco');
   if(j>1)F.b(0,j*dh-.38,.27,L,.16,.33,'#bebbbc')
  }
  if(f>=6)for(let i=0;i<=N;i++){
   let x=(i-N/2)*L/N;
   F.b(x,dh,.26,.22,h-dh,.65,ice,'stucco');
   if(i&&i%2===0){
    F.b(x-.42,dh,.11,.078,h-dh,.077,'#b4aca0');
    if(L<65)for(let j=1;j<f;j+=1){
     F.b(x-.93,dh*j+.42,.247,.79,.54,.49,'#f7f6ef','louvers')
    }
   }
  }
 }else{
  for(let j=0;j<N;j++){
   let x=(j+.5-N/2)*L/N;
   F.b(x,dh,.17,.21,h-dh,.48,human?'#f3efe6':body,'stucco');
  }
  for(let j=1;j<f;j++)F.b(0,j*dh-.04,.13,L,.25,.57,'#e3e1da','stucco');
  if(human&&L>37){
   let x=L*.5-4.7;
   F.b(x,dh,.42,7.78,h-dh-.04,.98,'#944237','stucco');
   for(let j=1;j<f;j++)for(let i of [-1.85,0,1.85])F.b(x+i,j*dh+1.47,.956,1.28,1.14,.12,'#cbd9db','atrium')
  }
 }
}
function humanitiesAtrium(){
 // Deep entrance portal, elevated glazed reading room and open passage.
 let F=frame(-642,-705,-.08);
 const {b}=F;
 for(let s of [-1,1]){
  b(s*13.1,.06,0,3.1,23.6,13.05,ice,'stucco');
  b(s*12.1,.25,-3,1.21,16,5.67,'#d6d6cf','grit');
  addObstacle(rect(...F.pt(s*13.1,0),3.18,13.18,-.08))
 }
 b(0,13.5,-1.03,23.37,9.24,11.31,'#c1d0d3','atrium',2);
 b(0,22.67,0,29.32,1.11,13.1,ice,'stucco');
 for(let i=-8;i<=8;i++)b(i*1.36,13.53,4.71,.125,9.24,.21,'#574f46');
 for(let j=0;j<6;j++)b(0,13.51+j*1.76,4.71,23.54,.135,.24,'#766450');
 b(0,13.35,-.96,23.61,.26,11.48,slate);
 F.txt('汇 文 楼',0,22.94,6.58,6.67,.57,'#77382d')
}
