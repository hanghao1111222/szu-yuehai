'use strict';
// Road engineering. The edge lines and stone kerbs follow the union of the mapped
// road surfaces, so junctions are open and driveways do not terminate in a wall.
function paint(x,z,a,w,d,col='#f9f6df',h=.066){
 const p=rect(x,z,w,d,a);
 flat(p,h,col,'solid',6,true)
}
function verge(points,w,base,h,col,m,stone=false){
 let list=[];for(let p of points)if(!list.length||dist(p,list[list.length-1])>.026)list.push(p);
 if(list.length<2)return;
 let closed=dist(list[0],list[list.length-1])<.08,N=list.length;
 const cross=i=>{
  let P=list[i],A=i>0?list[i-1]:(closed?list[N-2]:P),B=i<N-1?list[i+1]:(closed?list[1]:P);
  let a=atan2(P[1]-A[1],P[0]-A[0]),b=atan2(B[1]-P[1],B[0]-P[0]);
  if(A===P)a=b;if(B===P)b=a;
  let t=atan2(sin(a)+sin(b),cos(a)+cos(b)),k=w*.5/min(1,max(.62,abs(cos(t-a))));
  return [local(...P,0,k,t),local(...P,0,-k,t)]
 };
 const point=(p,y)=>[p[0],y+elevation(...p),p[1]];
 const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t)];
 for(let i=1;i<N;i++){
  let L=dist(list[i-1],list[i]),[a,b]=cross(i-1),[c,d]=cross(i);
  if(L<.045)continue;
  let S=Math.ceil(L/(stone?2.14:4.25)),length=L/S;
  for(let j=0;j<S;j++){
   let p=j/S,q=(j+1)/S;
   let A=mix(a,c,p),B=mix(b,d,p),C=mix(a,c,q),E=mix(b,d,q);
   let top=stone?tint(col,rnd(.85,1.11)):col;
   quad(point(A,h),point(C,h),point(E,h),point(B,h),top,m,length/2.8,w/2.8);
   if(!stone)continue;
   let bottom=tint(col,.59);
   quad(point(A,base),point(C,base),point(C,h),point(A,h),bottom,'grit',length/2.8,.09,col);
   quad(point(E,base),point(B,base),point(B,h),point(E,h),bottom,'grit',length/2.8,.09,col);
  }
 }
}
function waymark(x,z,a,limit=true){
 let F=frame(x,z,a),h=elevation(x,z);
 F.pole(0,h,0,.054,3.06,'#747881',8);
 F.pole(0,h+.07,0,.115,.37,'#59616a',10);
 if(!mats.speed20){
  material('speed20',texture(canvas(256,256,(g,w,H)=>{
   for(let [r,c] of [[126,'white'],[121,'#b51023'],[96,'#fcfaf6']]){g.fillStyle=c;g.beginPath();g.arc(128,128,r,0,TAU);g.fill()}
   g.fillStyle='#191e24';g.font='bold 132px Arial';g.textAlign='center';g.textBaseline='middle';g.fillText('20',128,137,183)
  }),false),{alphaTest:.46})
 }
 for(let k of [0,PI]){
  let G=frame(x,z,a+k);
  quad(G.xyz(-.422,h+2.5,.056),G.xyz(.422,h+2.5,.056),G.xyz(.422,h+3.344,.056),G.xyz(-.422,h+3.344,.056),'#ffffff','speed20')
 }
}
function arrow(x,z,a,turn){
 if(elevation(x,z)>.1)return;
 let p=[[-2.54,-.114],[.57,-.114],[.57,-.48],[2.59,0],[.57,.48],[.57,.114],[-2.54,.114]];
 flat([p.map(([u,v])=>local(x,z,u,v,a))],.071,'#f8f6e7');
 if(turn){
  let q=[[-.86,.1],[-.47,.1],[-.93,.84],[-.68,.94],[-1.79,1.35],[-1.61,.45],[-1.34,.66]];
  flat([q.map(([u,v])=>local(x,z,u,turn*v,a))],.072,'#f8f6e7')
 }
}
function stormGrid(F,x,z,a){
 let [u,v]=F.pt(x,z);if(elevation(u,v)>.22)return;
 let G=frame(u,v,a);G.b(0,.045,0,.84,.013,.41,'#53555a');
 for(let i=0;i<10;i++)G.b(-.355+i*.078,.057,0,.037,.012,.33,'#282b2b');
 G.b(0,.069,0,.804,.008,.023,'#777671')
}
function roadside(){
 section('校道 · 路缘石与标线');
 material('paint',sourceMaps.stucco,{side:T.DoubleSide});
 for(let a of LAND.kerb)verge(a,.214,-.105,.156,'#f2f0e8','tile',true);
 for(let a of LAND.yellow)verge(a,.093,0,.059,'#ffda74','paint');
 const lines=[],plates=[];
 for(let [w,l,k,n] of D.routes){
  if(w<7.8||['220071397','222088984','611264729'].includes(k))continue;
  let run=0,prev=-235;
  for(let i=1;i<l.length;i++){
   let p=l[i-1],q=l[i],L=dist(p,q),a=atan2(q[1]-p[1],q[0]-p[0]);
   if(L<.01)continue;
   if(L>26&&run+.5*L-prev>138){
    let f=frame(...local(...p,L*.48,0,a),a);
    arrow(...f.pt(-3,-w*.236),a,0);arrow(...f.pt(3,w*.236),a+PI,0);
    let signPos=f.pt(-6,-w*.5-.72);
    if(pass(...signPos)&&!inLake(...signPos)&&abs(signPos[0]+445)>12)waymark(...signPos,a-PI/2);
    let s=(k==='222088986'||k==='1434756580'||k==='231407864'||k==='488453361');
    if(s){
     for(let j=0;j<5;j++)paint(...f.pt(7.34+j*.62,0),a,.217,w-.87,'#ecd885',.074);
     for(let j=-4;j<=4;j++)paint(...f.pt(11.86,j*(w-.92)/9),a,3.04,(w-.92)/9*.49,'#fcf9e9',.078)
    }
    prev=run+L*.5
   }
   if(L>6){
    for(let j=4;j<L-1;j+=24.4)for(let k of [-1,1])plates.push([...local(...p,j,k*(w*.5-.27),a),a])
   }
   run+=L
  }
 }
 for(let [x,z,a] of plates)stormGrid(frame(x,z,a),0,0,a);
 // Campus lamp banners, paired school colours.
 if(!mats.banner){
  material('banner',texture(canvas(256,512,(g,w,h)=>{
   const stamps=['深圳大学','自立自律自强'];
   for(let j=0;j<2;j++){
    g.fillStyle=j?'#e5b03e':'#9d1240';g.fillRect(j*128+3,0,122,h);
    g.fillStyle=j?'#882137':'#fff5dd';g.font='bold 53px "Songti SC",serif';g.textAlign='center';g.textBaseline='middle';
    let y=j?74:118;
    for(let c of stamps[j]){g.fillText(c,j*128+64,y);y+=j?64:81}
    g.font='600 16px Arial';g.fillText('S Z U',j*128+64,477)
   }
  }),false),{side:T.DoubleSide,alphaTest:.35})
 }
 for(let [x,z,a,mode] of D.lights){
  if(!mode||rnd()>.44)continue;
  let F=frame(x,z,a+PI/2),h=elevation(x,z);
  for(let y of [2.49,4.81])F.b(0,h+y,0,1.18,.047,.064,slate);
  quad(F.xyz(-.54,h+2.53,.061),F.xyz(.54,h+2.53,.061),F.xyz(.54,h+4.79,.061),F.xyz(-.54,h+4.79,.061),'#fffefa','banner')
 }
}
function lakeshore(){
 section('文山湖 · 滨水路');
 for(let p of LAND.bank)flat(p,.072,'#f4f1ed','grit',3.44);
 // Pale stone seating, stepped facing and the sheltered waterfront landing.
 for(let [x,z,a,w] of [[-745,-26,-.167,6],[-737,-27.28,-.164,4.6],[-716,-30,-.16,5.2],[-761,-21.74,-.39,4],[-771,-16,-.55,4],[-702,-33.66,-.213,6]]){
  if(inLake(x,z))continue;
  const F=frame(x,z,a);
  F.b(0,.04,0,w-.28,.31,.44,'#c7c7c2','grit');
  F.b(0,.35,0,w,.189,.65,ice,'tile');
  for(let j=-1;j<=1;j++)F.b(j*w*.247,.35,0,.014,.195,.66,'#98988f');
  addObstacle(rect(x,z,w,.87,a))
 }
 const L=frame(-726,-27.92,-.16);
 L.b(0,.012,-2.5,13,.15,4.3,'#fcfdfc','grit');
 for(let i=0;i<3;i++)L.b(0,.012,-.19+i*.42,13,.13-i*.026,.44,ice,'tile');
 for(let k of [-1,1]){
  L.b(k*6.35,.13,-3.66,.32,.34,1.27,'#f2f2ec','stonewall');
  L.b(k*6.35,.46,-3.66,.39,.11,1.43,ice,'tile');
  L.pole(k*6.14,.15,-4.93,.079,2.38,coal,8);
  blob(...L.xyz(k*6.14,2.68,-4.93),.228,.229,.224,'#fcf3d8',2,.006);
 }
 // Irregular warm grey bank stones below the coping line.
 for(let p of D.water.slice(1))for(let r of p)for(let i=0;i<r.length;i++){
  let [A,B]=[r[i],r[(i+1)%r.length]],L=dist(A,B);
  if(L<.43)continue;
  for(let t=0;t<L;t+=rnd(.73,1.57)){
   let x=lerp(A[0],B[0],t/L),z=lerp(A[1],B[1],t/L);
   if(abs(x+726)<7||abs(x+972)<3||rnd()<.41)continue;
   blob(x+rnd(-.29,.28),.042,z+rnd(-.27,.27),rnd(.31,.82),rnd(.15,.39),rnd(.26,.74),'#eceadf',0,.17,'rock')
  }
 }
}

const groundGroups=[];
function bushes(name,records,builder,scale=1){
 let o=model.children.length;
 let group=exportMode&&records.length>2000?records.filter((_,i)=>i%2===0):records;
 instances(name,group,builder,(m,x,z,r)=>{
  m.position.set(x,elevation(x,z)-.025,z);m.scale.set(r*scale,r*scale*rnd(.77,1.29),r*scale);m.rotation.y=rnd(0,TAU)
 });
 if(!exportMode){
  const objs=model.children.slice(o);
  groundGroups.push({group:objs,src:objs[0].instanceMatrix.array.slice()})
 }
}
function understory(){
 section('荔林 · 林下与路缘');
 let bank=LAND.small.slice();
 for(let [x,z,r,t]of D.trees){
  if(abs(x+534)<40&&z>-214&&z<-85||rnd()<.64)continue;
  for(let k=0;k<3;k++){
   let a=rnd(0,TAU),X=x+cos(a)*1.48,Z=z+sin(a)*1.48;
   if(pass(X,Z)&&grid[indexOf(X,Z)]<196&&!inLake(X,Z))bank.push([X,Z,rnd(.51,.94)])
  }
 }
 bushes('林下 · 常绿灌木',bank,()=>{
  for(let j=0;j<22;j++){
   let a=j*2.4,r=rnd(.06,.45);
   leafFan([cos(a)*r,.04,sin(a)*r],a,rnd(.08,1.89),rnd(.68,1.27),rnd(.46,1.13),pick(['#d6eda4','#b1d674','#8ac063','#c6e682','#6faf83']),'litchi',rnd(-.92,.86))
  }
 });
 bushes('林下 · 蕨丛',LAND.forest,()=>{
  for(let j=0;j<23;j++){
   let a=j*2.4,span=rnd(.31,.82),r=rnd(.36,.95);
   let at=(t,s)=>[r*t*cos(a)+s*sin(a),.035+sin(t*2.51)*span+.05*t,r*t*sin(a)-s*cos(a)];
   let b=batch('fern'),col=pick(['#91bf71','#bdd575','#98c657','#97d984','#e1edb1']);
   let id=~~rnd(0,4);
   let [lo,hi]=[[.018,.229],[.241,.474],[.48,.744],[.747,.987]][id];
   for(let k=0;k<3;k++){
    let p=k/3,q=(k+1)/3,n=b.p.length/3,W=.114*r;
    vert(b,...at(p,-W),tint(col,.52+.4*p),lo,p);vert(b,...at(p,W),tint(col,.52+.4*p),hi,p);vert(b,...at(q,W),tint(col,.52+.4*q),hi,q);vert(b,...at(q,-W),tint(col,.52+.4*q),lo,q);
    b.i.push(n,n+1,n+2,n,n+2,n+3)
   }
  }
 });
 bushes('绿带 · 麦冬',LAND.hedge,()=>{
  for(let j=0;j<27;j++){
   let x=rnd(-.85,.85),z=rnd(-.57,.57),h=rnd(.25,.58),a=j*2.4;
   let b=batch('tuft'),o=b.p.length/3,k=~~rnd(0,4),u0=.248*k,u1=u0+.239,v0=.466,v1=.719;
   let col=pick(['#cce086','#a4ba6e','#ccf59e','#fbf6c0','#cfe578']);
   let v=(s,y)=>[x+cos(a)*s+(y?.053:0),y,z+sin(a)*s];
   vert(b,...v(-h*.79,0),tint(col,.41),u0,v0);vert(b,...v(h*.79,0),tint(col,.41),u1,v0);
   vert(b,...v(h*.79,h),col,u1,v1);vert(b,...v(-h*.79,h),col,u0,v1);b.i.push(o,o+1,o+2,o,o+2,o+3)
  }
 });
 const understoryBeds=[];
 for(let [x,z,dx,dz,n] of [[-754,-27,2.05,-.3,9],[-713,-33,1.94,-.27,17],[-603,-95,.13,1.26,16],[-491,-416,1.42,0,17],[-426,-416,1.42,0,17],[-819,-241,.05,-1.13,11],[-819,-201,.05,1.13,10]]){
  for(let j=0;j<n;j++)if(!inLake(x+dx*j,z+dz*j))understoryBeds.push([x+j*dx,z+j*dz,rnd(.95,1.6)])
 }
 bushes('簕杜鹃',understoryBeds,()=>{
  for(let j=0;j<32;j++){
   let a=j*2.4;
   leafFan([cos(a)*rnd(.1,.68),.08,sin(a)*rnd(.1,.61)],a,rnd(.26,1.74),rnd(.57,1.24),rnd(.54,.89),j%4?'#e1e6cb':'#ffc7c4','bougainvillea',rnd(-1,1))
  }
 });
 // A scatter of fallen leaves in dappled shade, instanced close to the visitor.
 if(!exportMode)bushes('树荫 · 落叶',D.trees.filter(t=>t[3]!==1&&elevation(...t)<.01).map(([x,z,r])=>[x,z,r*.256]),()=>{
  for(let i=0;i<69;i++){
   let a=rnd(0,TAU),x=rnd(-5,5),z=rnd(-5,5),y=rnd(.089,.108),w=rnd(.018,.049),l=rnd(.041,.129);
   let f=(u,v,h)=>[x+cos(a)*u-sin(a)*v,y+h,z+sin(a)*u+cos(a)*v];
   quad(f(0,-w,0),f(-l,0,.007),f(0,w,.012),f(l,0,.019),pick(['#b0a057','#8e7438','#767131','#c1a466','#67562f','#b48536']),'metal')
  }
 })
}
function urbanHorizon(){
 if(!exportMode)southernView();
 section('南山远景 · 城市天际线',context);
 // Distant silhouettes approximate the glass and steel cluster south of the campus.
 for(let [x,z,h,w,d,c] of [



  [237,904,198,55,61,'#708ea5'],[424,950,170,68,48,'#8a99ae'],[852,767,217,64,57,'#94b1bc'],
  [592,-511,211,64,51,'#879cac'],[553,-182,155,56,58,'#8397a7'],[610,-82,245,55,60,'#889eb6']
 ]){
  box(x,-2,z,w,h,d,c,-.11,'tower',Math.round(h/3.8));
  box(x,h-2,z,w,4,d,'#9fa7ad',-.11);box(x,h+2,z,w*.79,4,d*.81,'#7a8997',-.11);
  for(let i of [0,1,2])box(x,h*(.33+i*.245),z,w+.37,1.1,d+.39,'#8a949b',-.11)
 }
 // A belt of trees stands between the boundary and off-campus arterial roads.
 flush()
}

function cityEdge(){
 section('南山远景 · 街区与行道树',context);
 for(let [x,z,w,d,h,a] of LAND.skyline){
  let color=pick(['#e0e1dc','#eeeeea','#d5d5d3','#dae3e4','#b8c6ce']);
  box(x,-3.15,z,w,h+3.15,d,color,a,h>37?'tower':'campus',Math.round(h/3.4),'#c1c8c9');
  box(x,h,z,w*.41,1.56,d*.44,'#b2b9b7',a)
 }
 instances('市区绿化',LAND.citytrees,()=>{
  plantCylinder([0,0,0],[0,1.15,0],.058,.028,'bark',4);
  for(let k=0;k<10;k++)leafFan([0,.74+sin(k)*.19,0],k*2.31,rnd(.13,1.28),rnd(1.24,1.92),rnd(.97,1.51),pick(['#9fb3a4','#b1c8a6','#b0c794']),'litchi',rnd(-.51,.78))
 },(o,x,z,r)=>{o.position.set(x,-2,z);o.scale.setScalar(r);o.rotation.y=rnd(0,TAU)});
 // The two gate drives continue up to Nanhai Avenue.
 section('校门接驳',context);
 flat(rect(-845,-220,32.41,37.1,.029),.041,'#fdfcf7','road',5.32);
 for(let j=-4;j<=4;j++){
  flat(rect(-838,-220+j*3.7,25.74,.105,.63),.059,'#f2d580');
  flat(rect(-838,-220+j*3.7,25.74,.105,-.63),.057,'#f2d580')
 }
 for(let k of [-1,1]){
  flat(rect(-839,-220+k*20,27,3.22,.03),.089,ice,'grit',3.94);
  for(let i=0;i<4;i++){
   let x=-824-i*7.15,z=-220+k*23.35;
   cyl(x,-2,z,.24,8.7,'#695746',9,.17);
   for(let j=0;j<26;j++)leafFan([x,5.51,z],j*2.31,rnd(.16,1.43),rnd(4.9,8.1),rnd(4.1,7.94),'#97b796','litchi',rnd(-.81,.87))
  }
 }
 flush()
}
function fountainEffects(){
 const points=[],attr=[],colors=[];
 // Thin arcs and falling beads, deterministic in both real time and offline capture.
 let n=portable?650:2400;
 for(let j=0;j<n;j++){
  let i=j%10,a=i*TAU/10+.04;
  if(j%3===0){
   let b=rnd(0,TAU),r=rnd(.19,1.29);points.push(-533+cos(b)*r,1.17,-131+sin(b)*r);attr.push(rnd(),rnd(2.37,4.1),rnd(.1,.33));
  }else{
   let t=rnd(.02,.99),r=6.28-t*5.89;
   points.push(-533+cos(a)*r+rnd(-.055,.055),.57+9.24*t*(1-t)-t*.11,-131+sin(a)*r+rnd(-.049,.049));attr.push(t,0,a)
  }
 }
 let g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('spray',new T.Float32BufferAttribute(attr,3));
 const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{clock:foliageTime},vertexShader:`
  attribute vec3 spray;
  uniform float clock;varying float opacity;
  void main(){
   float t=fract(spray.x+clock*.82);
   vec3 p=position;
   opacity=.31+sin(38.*t+position.z*20.)*.17;
   if(spray.y>.2){p.y+=spray.y*(1.-t*t);p.x+=spray.z*sin(7.*t+position.z);opacity*=.8;}
   else{p.y+=.046*sin(clock*6.+spray.x*62.);}
   vec4 v=modelViewMatrix*vec4(p,1.);
   gl_Position=projectionMatrix*v;
   gl_PointSize=clamp(33./-v.z,1.,5.2);
  }`,fragmentShader:`varying float opacity;void main(){
   float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.78,.92,1.,opacity*(1.-smoothstep(.07,.5,r)));
  }`});
 const obj=new T.Points(g,mat);obj.name='天人广场 · 喷泉飞沫';detail.add(obj)
}
function stadiumDetails(){
 section('运动场 · 球门与看台');
 material('goalNet',texture(canvas(128,128,(g,w,h)=>{
  g.strokeStyle='#edece5';g.lineWidth=2;
  for(let j=0;j<=4;j++){g.beginPath();g.moveTo(0,j*32);g.lineTo(128,j*32);g.moveTo(j*32,0);g.lineTo(j*32,128);g.stroke()}
 })),{side:T.DoubleSide,alphaTest:.32});
 const F=frame(-8,-569,PI/2),{xyz,b}=F;
 for(let s of [-1,1]){
  let x=s*52.5;
  for(let k of [-1,1]){
   beam(xyz(x,.156,k*3.64),xyz(x+1.98*s,.16,k*3.64),.045,ice,5);
   beam(xyz(x+1.98*s,.16,k*3.64),xyz(x+.84*s,2.55,k*3.64),.038,ice,5);
   beam(xyz(x+.84*s,2.55,k*3.64),xyz(x,2.55,k*3.64),.04,ice,5);
   quad(xyz(x,.16,k*3.64),xyz(x+1.98*s,.16,k*3.64),xyz(x+.84*s,2.55,k*3.64),xyz(x,2.55,k*3.64),ice,'goalNet',2.6,4)
  }
  quad(xyz(x+s*1.98,.16,-3.64),xyz(x+s*1.98,.16,3.64),xyz(x+s*.84,2.55,3.64),xyz(x+s*.84,2.55,-3.64),ice,'goalNet',12,4.4);
  quad(xyz(x,2.55,-3.64),xyz(x,2.55,3.64),xyz(x+s*.84,2.55,3.64),xyz(x+s*.84,2.55,-3.64),ice,'goalNet',12,1.5);
  for(let j=0;j<9;j++)for(let k=0;k<3;k++)b(-28+j*5.72,.163,(37+k*1.251)*s,.112,.01,1.25,'#f6eee0')
 }
}
