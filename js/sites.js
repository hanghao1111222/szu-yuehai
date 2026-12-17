'use strict';
// Photo studies for the entrance axis, Tianren Plaza and Wenshan Lake.
function inLake(x,z){return D.water.some(p=>inPoly(x,z,p))}
function gardenTree(x,z,r,t=0){
 if(inLake(x,z)||!pass(x,z)||D.trees.some(p=>hypot(p[0]-x,p[1]-z)<1.38))return;
 D.trees.push([x,z,r,t])
}
function tubeLoop(origin,A,B,r,w,thick,col,segments=80){
 // Square-section cast rings, with a broad outer band and a narrow polished edge.
 let O=V(...origin),X=V(...A).normalize(),Y=V(...B).normalize(),Z=X.clone().cross(Y).normalize();
 let p=(t,k,j)=>O.clone().addScaledVector(X,(r+k)*cos(t)).addScaledVector(Y,(r+k)*sin(t)).addScaledVector(Z,j).toArray();
 let w0=w/2,h=thick/2;
 for(let i=0;i<segments;i++){
  let a=i*TAU/segments,b=(i+1)*TAU/segments;
  for(let k of [-w0,w0])quad(p(a,k,-h),p(b,k,-h),p(b,k,h),p(a,k,h),k>0?col:tint(col,.6),'brushed');
  for(let j of [-h,h])quad(p(a,-w0,j),p(a,w0,j),p(b,w0,j),p(b,-w0,j),col,'brushed')
 }
}
function sphereFountain(){
 let x=-533,z=-131;
 let mat='#cbb27f',pale='#efdfbb';
 const pos=(r,a,h)=>[x+r*cos(a),h,z+r*sin(a)];
 cyl(x,.028,z,7.63,.177,'#d9d5c4',96);
 cyl(x,.207,z,7.42,.13,'#777367',96);
 cyl(x,.329,z,7.25,.054,'#446b61',96);
 ring(x,z,7.19,.28,.396,'#9c988d');ring(x,z,7.48,.24,.224,'#e7dfcc');
 for(let j=0;j<3;j++)cyl(x,.373+j*.234,z,1.82-.201*j,.234,j===2?'#4b4846':'#343734',56);
 cyl(x,1.07,z,.61,.65,'#856a4c',24,.26);
 // Gold armillary sphere set above the three dark plinth steps.
 for(let [a,r,w] of [[-.18,2.96,.22],[PI/2-.18,2.91,.16]])tubeLoop([x,4.36,z],[cos(a),0,sin(a)],[0,1,0],r,w,.32,pale);
 tubeLoop([x,4.36,z],[1,0,0],[0,0,1],2.95,.17,.21,mat);
 tubeLoop([x,4.36,z],[1,0,0],[0,.52,1],2.38,.17,.24,mat);
 tubeLoop([x,4.36,z],[0,0,1],[1,-.52,0],2.18,.17,.22,mat);
 // Radial granite strips in grass joints.
 for(let i=0;i<126;i++){
  let a=i*TAU/126,b=(i+.91)*TAU/126;
  let q=(r,t)=>[x+r*cos(t),z+r*sin(t)];
  flat([[q(7.63,a),q(16.14,a),q(16.14,b),q(7.63,b)]],.088,tint('#fff9e7',rnd(.91,1.12)),'tile',4.1);
  flat([[q(7.63,b),q(16.1,b),q(16.1,a+TAU/126),q(7.63,a+TAU/126)]],.084,'#cee0aa','grass',3.6)
 }
 for(let i=0;i<10;i++){
  let a=i*TAU/10+.04;
  const f=t=>pos(6.28-t*5.89,a,.57+9.24*t*(1-t)-t*.11);
  for(let j=0;j<18;j++)beam(f(j/18),f((j+1)/18),.016,'#cee1e1',4,.017,'brushed');
  let [X,,Z]=f(0);
  cyl(X,.376,Z,.108,.28,'#4c4c44',8,.046);
 }
 for(let i=0;i<4;i++)ring(x,z,7.68+i*2.58,.039,.092,'#a6a292');
}
function terrace(){
 section('天人广场 · 中轴景观');
 sphereFountain();
 if(!exportMode)breezeFlags();

 for(let k of [-1,1]){
  for(let i=0;i<13;i++){
   const u=k*(4.8+i*.74),v=84+i*.44;
   let [x,z]=lib.pt(u,v);
   if(!inLake(x,z))flat(rect(x,z,.65,.57,libAng+k*.46),.076,ice,'tile',3.7)
  }
  for(let i=0;i<6;i++){
   let v=79+i*7.83;
   const [x,z]=lib.pt(6.84*k,v);if(inLake(x,z))continue;
   flat(rect(x,z,7,.48,libAng),.075,'#fcf6ec','tile',3.79);
   const lamp=lib.pt(4.12*k,v);
   cyl(lamp[0],.02,lamp[1],.047,.52,coal,8);
   cyl(lamp[0],.536,lamp[1],.055,.074,'#fffbe4',8);
   cyl(lamp[0],.608,lamp[1],.055,.023,coal,8)
  }
 }
 // Discontinuous arc of rectangular stepping stones.

 for(let j=0;j<229;j++){
  let a=TAU*j/229;
  let u=37.69*cos(a),v=139.3+34.7*sin(a);
  const [x,z]=lib.pt(u,v);
  if(abs(u)<4.04||v>184||inLake(x,z)||D.water.some(p=>inPoly(x-.89,z-.77,p)||inPoly(x+.89,z+.77,p)))continue;
  flat(rect(x,z,.845,1.27,libAng+atan2(34.7*cos(a),-37.69*sin(a))),.085,ice,'tile',3.5)
 }
 for(let k of [-1,1]){
  for(let i=0;i<8;i++){
   const u=k*23.13,v=88.47+i*3.54;
   let [x,z]=lib.pt(u,v);if(inLake(x,z))continue;
   cyl(x,.03,z,.074,9.1,silver,7,.036);cyl(x,.057,z,.21,.22,slate,8);
   let c=['#b91850','#f5f4ee','#77b7ce','#991b5a','#eaebf2','#eb919e','#e7f0e7','#c9deed'][i];
   for(let j=0;j<9;j++){
    let f=(j,h)=>[x+j*.228,h-.027*j+.081*sin(j*.61+i)+.062*(h-8)*sin(j*.73),z+.19*sin(j*.86+i)];
    const mat=exportMode?'metal':'plazaFlags';
    const buf=batch(mat);
    quad(f(j,7.81),f(j+1,7.81),f(j+1,9.08),f(j,9.08),c,mat);
    const n=buf.uv.length;
    buf.uv[n-8]=buf.uv[n-2]=j/9;
    buf.uv[n-6]=buf.uv[n-4]=(j+1)/9
   }
  }
 }
 for(const [u,v,r,t] of [[23,149,3.96,0],[28,130,3.72,0],[37,94,6,0],[36,80,5.23,0],[-34,84,5.84,0],[-30,74,5.33,0],[-28,167,3.2,0],[24,177,3.3,0],[34.2,165,5.2,0],[-17,55,3.74,1],[17,55,3.57,1]])gardenTree(...lib.pt(u,v),r,t);
 for(let i=0;i<8;i++)gardenTree(...lib.pt(-16.96-i%2*3.71,168+i*2.35),rnd(3.93,5.45),1);
 // Low borders along the north stair landing.
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){let [x,z]=lib.pt(33*s,77+i*13);if(!inLake(x,z))bench(x,z,libAng+s*PI/2)}
  lib.b(26.48*s,0,57.74,18.73,.47,1.24,'#dbd8c9','stonewall');
  lib.b(26.48*s,.48,57.74,18.5,.094,1.03,'#cfdfac','grass');
 }
}
function westAxis(){
 section('立德门 · 时光广场');
 const a=PI/2+.033,F=frame(-817,-220,a),G=frame(-817,-220,a+PI);
 for(let s of [-1,1]){
  F.b(s*13.17,.01,0,3.91,12.93,5.54,'#878883','stucco');
  F.b(s*11.62,.01,-2.88,2.19,11.26,3.58,'#666860','stucco');
  F.b(s*13.25,.02,-.47,7.37,3.22,6.07,'#84908d','atrium');
  F.b(s*12.57,3.2,-.69,9.13,.62,8.31,'#a5a7a1','stucco');
  for(let i=0;i<44;i++){
   F.b(s*13.17,3.88+i*.204,0,4.03,.059,5.65,'#c4c5bf');
   if(i<36)F.b(s*11.62,3.88+i*.204,-2.88,2.33,.044,3.68,'#888b85')
  }
  F.b(s*18.38,0,0,6.61,4.06,1.87,'#949691','stucco');
  for(let i=0;i<20;i++)F.b(s*18.38,.11+i*.202,0,6.71,.067,2.01,'#bec0ba');
  for(let i=0;i<6;i++)F.pole(s*(7.83+.55*i),0,-2.61,.082,.86,slate,7);
  addObstacle(rect(...F.pt(13.17*s,-.46),7.9,6.34,a));
 }
 for(let frame of [F,G]){
  frame.b(13.06,.15,2.86,1.03,2.92,.12,porcelain,'stucco');
  let chars='深圳大学';for(let i=0;i<4;i++)frame.txt(chars[i],13.06,2.34-i*.67,2.944,.86,.706,'#373836');
 }
 // The long green strip follows the western approach.
 flat(rect(-748,-219.94,88,13.04,.028),.09,'#e9f4c8','grass',3.6);
 for(let s of [-1,1])bar(local(-748,-219.94,-44,6.51*s,.028),local(-748,-219.94,44,6.51*s,.028),.23,.14,.03,ice,'tile');
 for(let i=0;i<10;i++){
  let x=-783.6+i*8.05;
  for(let s of [-1,1])gardenTree(x,-219.94+s*17.52+(x+748)*.028,3.04+i%3*.29,i%3===1?1:0)
 }
 let X=-674,Z=-213;
 flat([ellipse(X,Z,19.77,19.77,0,80)],.095,'#e9f0ca','grass',3.47);
 ring(X,Z,19.73,.25,.104,'#b9b29d');
 let tilt=.407;
 const p=(x,z,y=0)=>[X+x,1.86-z*sin(tilt)+y*cos(tilt),Z+z*cos(tilt)+y*sin(tilt)];
 cyl(X,.06,Z,2.14,1.5,'#98978d',44,1.74);
 for(let j=0;j<64;j++){
  let q=(a,h)=>p(3.44*cos(a),3.44*sin(a),h),a=TAU*j/64,b=TAU*(j+1)/64;
  tri(p(0,0),q(b,0),q(a,0),ice,'metal');
  quad(q(a,-.26),q(b,-.26),q(b,0),q(a,0),'#75766d','brushed')
 }
 beam(p(0,0),p(.16,-1,3.26),.12,'#9d804a',7,.037,'brushed');
 for(let j=0;j<24;j++){
  let a=j*TAU/24;beam(p((j%2?2.99:2.67)*cos(a),(j%2?2.99:2.67)*sin(a),.028),p(3.22*cos(a),3.22*sin(a),.028),j%2?.034:.069,coal,5)
 }
 addObstacle(rect(X,Z,7,7))
}
function campusImprovements(){roadside();lakeshore();understory();stadiumDetails();urbanHorizon();cityEdge();if(!exportMode)fountainEffects()}
