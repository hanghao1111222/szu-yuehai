'use strict';
// Outdoor street furniture, landscaping and wayfinding
function streetscape(){
 section('步道与庭院');
 for(let [x,z,a,w] of [[-524,-86,-.18,9],[-597,-74,-.14,9],[-447,-405,.18,10],[-489,-409,-.12,10],[-203,-468,-.21,10],[-142,-609,PI/2,10],[-146,-832,PI/2,10],[-410,-282,1.24,8],[-362,-131,1.31,8],[-873,-70,-1.14,10],[-883,75,1.28,10],[-871,198,PI/2,10],[-862,338,.93,10],[-747,-311,-.84,10],[-781,-252,-.96,10]]){
  for(let j=-4;j<=4;j++)flat(rect(...local(x,z,0,j*.9,a),3.9,.42,a),.071,'#f8f5dd')
 }
 // Flush stone planters with clipped hedging and bougainvillea.
 const bed=(x,z,w,d,a=0,pink=true)=>{
  addObstacle(rect(x,z,w+.5,d+.42,a));
  let F=frame(x,z,a);F.b(0,.03,0,w,.4,d,'#c4b9a7');F.b(0,.4,0,w+.05,.07,d+.05,'#ece6d7');
  F.b(0,.46,0,w-.17,.08,d-.17,'#67573f');
  for(let i=0;i<w-.4;i+=.48){
   let xx=i-w/2+.36,col=pick(['#537d35','#74a749','#7ca539','#648733']);
   blob(...F.xyz(xx,.67,0),.49,rnd(.3,.45),d*.48,col);
   if(pink)for(let j=0;j<4;j++)blob(...F.xyz(xx+rnd(-.24,.24),rnd(.91,1.13),rnd(-d*.23,d*.23)),.145,.11,.13,pick(['#ea6288','#ee91b8','#f05983','#f3b4c2']))
  }
 };
 for(let s of [-1,1]){
  bed(...lib.pt(12*s,53.8),11,1.36,libAng);
  bed(...lib.pt(25*s,65),10,1.25,libAng,false);
  for(let j=0;j<4;j++)bed(...lib.pt(39.6*s,72+j*13),10,1.34,libAng+PI/2,j%2===0);
  bed(...local(-228,-538,22*s,47,-.28),18,1.6,-.28);
  bed(-445+s*30,-417.5,14,1.45,-.009);
  bed(-146+s*7,-840,12,1.12,PI/2,false)
 }
 // Additional planting around the lakes, leaving clear views from the paths.
 let banks=[];
 for(let p of D.water){
  for(let ring of p)for(let i=0;i<ring.length;i++){
   let a=ring[i],b=ring[(i+1)%ring.length],l=dist(a,b);if(l<2)continue;
   for(let j=0;j<l;j+=1.65){
    let x=lerp(a[0],b[0],j/l),z=lerp(a[1],b[1],j/l);
    if(rnd()>.52||abs(x+726)<10||abs(x+970)<8)continue;
    banks.push([x,z,rnd(.65,1.45)])
   }
  }
 }
 instances('湖边水草',banks,()=>{
  for(let j=0;j<27;j++){
   let a=rnd(0,TAU),r=rnd(.08,.63),h=rnd(.16,.79),x=r*cos(a),z=r*sin(a);
   tri([x-.065,0,z],[x+.065,0,z],[x*1.7,h,z*1.7],pick(['#628c37','#80ab47','#b1bb52']),'leaves','#bbd477')
  }
 },(d,x,z,r)=>{d.position.set(x,.06,z);d.rotation.y=rnd(0,6.28);d.scale.set(r,r,r)});
 for(let j=0;j<33;j++){
  let x=-699+rnd(-13,13),z=20+rnd(-4,4);
  flat([ellipse(x,z,rnd(.24,.58),rnd(.24,.55),0,11)],rnd(.02,.062),pick(['#7da54d','#95b958','#537d43']));
  if(j%4===0)blob(x,.15,z,.135,.15,.12,'#f4a1b7')
 }
 // Shelves of shared bicycles.
 let bikeSpots=[];
 for(let [x,z,a,n] of [[-598,-223,1.38,6],[-495,-184,1.18,8],[-484,-422,0,6],[-424,-421,0,5],[-152,-683,PI/2,9],[-699,-178,-.1,6],[-229,-388,-.23,9],[-788,-44,.02,8],[-659,172,1.35,7],[-546,-75,-.18,6]]){
  addObstacle(rect(...local(x,z,.4*(n-1),0,a),n*.8,2.1,a));
  for(let j=0;j<n;j++)bikeSpots.push([...local(x,z,j*.8,0,a),a+rnd(-.04,.07)])
 }
 for(let c of ['#edb638','#21adbc']){
  let part=bikeSpots.filter((p,i)=>i%2===(c==='#edb638'?0:1));
  instances('单车',part,()=>{
   for(let z of [-.54,.54]){
    const rim=j=>[0,.37+.314*cos(j*TAU/16),z+.314*sin(j*TAU/16)];
    for(let i=0;i<16;i++){
     beam(rim(i),rim(i+1),.027,'#343738',4);
     if(!(i%4))beam([0,.37,z],rim(i),.009,silver,3)
    }
    beam([0,.37,z],[0,.77,z*.58],.028,c,5);beam([0,.37,z],[0,.32,0],.027,c,4);
    beam([0,.32,0],[0,.77,z*.58],.034,c,5)
   }
   beam([0,.37,.54],[0,1.16,.33],.03,slate,5);beam([-.25,1.16,.33],[.25,1.16,.33],.028,slate,5);
   box(0,.88,.59,.4,.2,.32,slate);box(0,.79,-.29,.17,.11,.28,'#3d4141')
  },(d,x,z,a)=>{d.position.set(x,.04,z);d.rotation.y=-a;d.scale.set(1,1,1)})
 }
 // Small white campus shuttles at stops.
 for(let [x,z,a] of [[-771,-209,.046],[-475,-404,.12],[-142,-727,1.55],[-377,-178,1.25],[-880,110,-1.85]]){
  addObstacle(rect(x,z,6.34,2.38,a));const F=frame(x,z,a);
  F.b(0,.29,0,5.7,.83,1.89,chalk);F.b(0,.54,0,5.78,.19,1.92,'#992949');
  F.b(0,2.12,0,5.92,.16,2,chalk);
  for(let j=0;j<5;j++){F.b(-2.66+j*1.33,1.12,0,.07,1.03,1.8,'#56747c','glass')}
  for(let k of [-1,1]){
   for(let i=-2;i<=2;i++)F.b(i*1.36,1.12,k*.9,.07,1.04,.08,slate);
   for(let i of [-1.85,1.85]){
    beam(F.xyz(i,.4,.81*k),F.xyz(i,.4,k*1.05),.37,'#353835',12);
    beam(F.xyz(i,.4,1.05*k),F.xyz(i,.4,1.08*k),.18,silver,10)
   }
   for(let j=-1;j<=1;j++)F.b(j*1.32,1.13,k*.5,.86,.19,.72,'#8aa4a4')
  }
  F.txt('深 圳 大 学',0,.74,.96,2.72,.32,'#8f2445')
 }
 flush()
}
