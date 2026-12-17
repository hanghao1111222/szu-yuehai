'use strict';

// Fine planting, bike stands and ground-level architecture observed from the walk.
function closeUpSite(){
 const reserve=seed;seed=130711;
 section('花池 · 细部',model);
 let beds=[],flower=[],ferns=[];
 for(let s of [-1,1]){
  for(let j=0;j<39;j++){
   let xy=lib.pt(s*(17.86+j*.448),57.75+rnd(-.25,.25));
   beds.push([...xy,.54,rnd(.41,.65)]);
  }
  for(let i=0;i<25;i++)for(let j=-1;j<=1;j++){
   let X=s*(6.97+i*.432)+rnd(-.08,.08),Z=53.8+j*.386;
   flower.push([...lib.pt(X,Z),.85,rnd(.49,.77)])
  }
  for(let i=0;i<53;i++){
   let xi=s*rnd(11.72,15.32),zi=rnd(33.76,38.56);
   beds.push([...lib.pt(xi,zi),4.68,rnd(.42,.69)]);
   if(i%3===0)flower.push([...lib.pt(xi,zi),4.83,rnd(.32,.58)])
  }
  for(let i=0;i<4;i++){
   let xi=s*(11.91+i*.941);
   let [x,z]=lib.pt(xi,35.92+.48*cos(i*.77));
   for(let j=0;j<7;j++){
    let a=TAU*j/7;
    plantCylinder([x,4.63,z],[x+.063*cos(a),5.29+.26*sin(i),z+.061*sin(a)],.014,.012,'bark',5);
    leafFan([x,5.13+.22*sin(i),z],a,rnd(.4,1.3),rnd(.5,.83),rnd(.52,1.06),'#ceeb99','litchi',rnd(-.31,.51))
   }
  }
  for(let j=0;j<28;j++){
   const x=-819.8+.37*sin(j),z=-220+s*(20.81+j*.54);beds.push([x,z,.04,rnd(.64,1.21)]);
   if(j%2===0)flower.push([x-.44,z,.2,rnd(.6,.89)])
  }
  for(let i=0;i<20;i++){
   const [x,z]=lib.pt(39.6*s,67+i*.485);
   flower.push([x,z,.86,rnd(.49,.86)])
  }
 }
 for(let j=0;j<126;j++){
  let x=-788.9+j*.632;let z=-219.94+(x+748)*.028;
  if(j<5||j>121||j%32>25){
   beds.push([x,z,.115,rnd(.61,.92)]);
   if(j%2===0)flower.push([x,z+.2,.24,rnd(.54,.81)])
  }
 }
 for(let j=0;j<37;j++){
  let angle=PI*1.25+j*.114,x=-674+cos(angle)*6.35,z=-213+sin(angle)*6.35;
  beds.push([x,z,.12,rnd(.52,.83)]);
  if(j%3!==0)flower.push([x,z,.28,rnd(.38,.67)])
 }
 for(let [x,z,dx,dz,n]of [
  [-717.56,-29.14,-.52,.085,4],[-733,-26.35,-.47,.073,19],[-700,-31.65,.48,-.075,43],
  [-664.21,-36.71,.483,-.067,38],[-663.54,-179.8,.08,.75,12],[-661.32,-157.33,.084,.51,39],[-665.48,-170.72,-.81,.104,31],[-650.41,-98.09,.628,-.105,43],[-581.12,-116,-.624,.105,22],[-806,-235,.63,.04,49],
  [-647.04,-45.29,-.52,.072,40],[-607.45,-143,.42,-.59,22]
 ]){
  for(let j=0;j<n;j++){
   let u=x+dx*j+sin(j*1.862)*.21,v=z+dz*j+cos(j*3.41)*.28;
   if(inLake(u,v))continue;
   if(window.trip.frames.some((p,i)=>i%10===0&&(p[1]-u)**2+(p[3]-v)**2<2.43))continue;
   beds.push([u,v,.01,rnd(.43,.94)]);
   if(j%13>6)flower.push([u,v,.14,rnd(.38,.75)])
  }
 }
 function shrubs(name,sets,mat){
  instances(name,sets,()=>{
   for(let n=0;n<20;n++){
    let a=2.399*n,r=rnd(.051,.4);
    let col=mat==='bougainvillea'?pick(['#ffdedb','#f6f9e8','#fff2e1']):pick(['#d3e390','#a4cf68','#d3efa8','#a3c588']);
    leafFan([r*cos(a),-.02,r*sin(a)],a,rnd(.53,1.77),rnd(.49,1.17),rnd(.49,.9),col,mat,rnd(-1.22,1.22))
   }
  },(obj,x,z,y,r)=>{obj.position.set(x,y,z);obj.rotation.y=rnd(0,TAU);obj.scale.set(r,r*rnd(.76,1.11),r)})
 }
 shrubs('校道灌丛',beds,'litchi');shrubs('簕杜鹃花池',flower,'bougainvillea');
 // Bicycle parking reuses the detailed frames already built in the campus scene.
 const arr=model.children.filter(o=>o.name==='单车'&&o.isInstancedMesh);
 const pts=[];
 for(let [x,z,a,n]of [[-763,-201.3,.029,8],[-751,-200.9,.03,3],[-677,-165.09,-.18,5],[-657.8,-135.72,1.42,6],[-647,-105.04,-.17,6],[-586,-202,-.185,6],[-578,-204,-.185,4],[-591.41,-104.9,1.42,7],[-612.65,-51.54,1.34,3],[-716.63,-40.21,-.105,4]]){
  for(let j=0;j<n;j++)pts.push([...local(x,z,j*.89,rnd(-.15,.15),a),a+rnd(-.12,.12)])
 }
 arr.forEach((o,i)=>{
  let sites=pts.filter((p,j)=>j%arr.length===i),inst=new T.InstancedMesh(o.geometry,o.material,sites.length);
  let dummy=new T.Object3D();
  sites.forEach(([x,z,a],j)=>{dummy.position.set(x,.05,z);dummy.rotation.y=-a;dummy.updateMatrix();inst.setMatrixAt(j,dummy.matrix)});
  inst.castShadow=inst.receiveShadow=true;model.add(inst)
 });
 section('过街设施与灯光',model);
 for(let [x,z,a] of [[-807.2,-220,.02],[-701.54,-213.9,.05],[-605.38,-108.2,-.17]]){
  if(x===-807.2)continue;
  for(let j=-3;j<=3;j++)flat(rect(...local(x,z,j*.83,0,a),.406,2.84,a),.0693,'#e4e2d2','paint')
 }
 // The repeated gate ribs meet a pale cap. Keep the real vertical name plaques unobstructed.
 const F=frame(-817,-220,PI/2+.033);
 for(let s of [-1,1]){
  F.b(s*13.17,12.93,0,4.08,.097,5.66,'#cbc7b9','stucco');
  F.b(s*13.17,3.79,-.69,9.07,.052,8.32,'#d6d4c9','stonewall');
  for(let j=-3;j<=3;j++){
    F.b(13.17*s+j*1.09,.06,2.605,.064,3,.086,slate);
    F.b(13.17*s+j*1.09,3.125,2.95,.042,.01,.046,'#ece7d7')
  }
  for(let j of [1.02,2.69])F.b(13.17*s,j,2.608,7.22,.045,.091,'#a9b0ae','brushed')
 }
 flush();seed=reserve
}

function walkDetail(){
 const old=seed;seed=496501;
 section('西门 · 接驳与绿化带',model);
 flat(rect(-860,-220,89,310,.02),-1.61,'#cee6b9','grass',3.88);
 flat(rect(-845,-220,32.9,113,.028),-1.11,'#a4be88','grass',3.7);
 flat(rect(-868,-220,34,201,.023),-.06,'#dfdfdf','road',4.25);
 flat(rect(-850,-220,8.4,171,.029),-.039,'#c6c7c1','tile',3.9);
 for(let j=0;j<10;j++)flat(rect(-859.56,-220+(j-4.5)*3.68,1.83,.24,.02),.046,'#f6eaca','paint');
 for(let s of [-1,1]){
  let x=-867.1;
  flat(rect(x,-220+s*68,3.4,92,.023),.037,'#bbd693','grass',4.6);
  for(let j=0;j<11;j++)for(let d of [-13,-8,8,13])flat(rect(x+d,-220+s*(j*8+4),.132,3.9,.023),-.047,'#fdfdf0');
  for(let i=0;i<6;i++){
   let x=-845+rnd(-1,1),z=-220+s*(31+i*8);
   plantCylinder([x,-2,z],[x,4.52,z],.31,.18);
   for(let j=0;j<28;j++)leafFan([x,3.04,z],j*2.396,rnd(0,1.54),rnd(4,6),rnd(4,5.83),pick(['#99b269','#80aa65','#7eae72']),'litchi',rnd(-1,.9))
  }
 }
 section('慢行道 · 铺地与路缘',model);
 const tilePath=(line,w=2.34)=>{
  verge(line,w,-.088,.092,'#faf7ef','tile',true);
  for(let s of [-1,1]){
   let edge=line.map((P,i)=>{
    let a=line[max(0,i-1)],b=line[min(line.length-1,i+1)],angle=atan2(b[1]-a[1],b[0]-a[0]);
    return local(...P,0,s*w*.494,angle)
   });
   verge(edge,.105,.01,.105,'#dfd8ca','grit',true)
  }
 };
 tilePath([[-663.8,-182.65],[-663.76,-174.1],[-663.63,-168.5],[-664.45,-164.1],[-663.7,-158.4],[-662.5,-150.1],[-660.21,-136.9],[-659.16,-127.8],[-658.89,-121.3],[-659.35,-117.7]],2.28);
 tilePath([[-660.63,-110.5],[-660.67,-105],[-659.4,-102.32],[-656.94,-100.99],[-655.43,-100.72]],2.17);
 tilePath([[-595.71,-68.8],[-597.5,-66.87],[-600.04,-65.21],[-607.35,-61.34],[-612.7,-59.06],[-615.57,-56.5]],2.44);
 for(let j=0;j<34;j++){
  let x=-788+j*2.45,z=-212.95+.028*(x+785);
  if(x<-785||x>-709)continue;
  flat(rect(x,z,2.442,.287,.028),.062,'#f3d484','grit',1.35);
  for(let i=-2;i<=2;i++)flat(rect(x,z+i*.052,2.404,.026,.028),.069,'#ead8a9','grit',1.08)
 }
 section('校巴 · 西门站',model);
 const A=frame(-771,-209,.046);
 for(const s of [-1,1]){
  let B=frame(...A.pt(s*2.903,0),.046-PI/2*s);
  B.b(0,.355,0,1.87,.094,.079,'#5c6b71');
  B.b(0,1.131,-.216,1.74,.934,.049,'#9aabae','atrium');
  for(let side of [-1,1]){
   B.b(side*.672,.62,.031,.283,.152,.073,s<0?'#fffce1':'#ae2f3c');
   B.b(side*.84,.648,.044,.068,.108,.091,'#efa43a');
   B.b(side*.824,1.76,.06,.037,.081,.32,slate);
   B.b(side*1.015,1.639,.216,.216,.23,.069,'#3a4850');
  }
  B.b(0,.517,.024,.46,.17,.06,'#55768e');B.txt('深 大',0,.84,.02,.705,.211,'#942a4d');
  B.b(0,1.824,.032,1.446,.265,.094,'#202c30');
  B.txt('校园巴士',0,1.841,.092,1.24,.19,'#ffca72');
  B.b(0,1.268,.037,.049,.56,.065,'#434948');
 }
 for(let i=-2;i<=1;i++){
  for(let j of [-1,1]){
   A.b(i*1.33+.654,1.07,j*.55,1.1,.57,.18,'#52636a');
   A.b(i*1.33+.654,1.36,j*.55,1.08,.17,.17,'#b5c5bb');
  }
  A.b(i*1.33+1.3,.39,-.97,.04,.667,.043,'#6d8085')
 }
 A.b(0,.529,-.969,5.66,.155,.022,'#902642');
 const side=frame(-771,-209,.046+PI);
 side.txt('深圳大学',0,.777,.959,1.85,.3,'#892142');
 for(let k of [-1,1])side.txt('校巴',k*1.81,.757,.961,.697,.206,'#7d2945');
 section('路标 · 林间指引',model);
 const marker=(x,z,a,rows)=>{
  const F=frame(x,z,a);
  const texName='walk'+(x*100|0);
  material(texName,texture(canvas(640,1016,(g,w,h)=>{
   g.fillStyle='#313b42';g.fillRect(0,0,w,h);g.fillStyle='#8e2645';g.fillRect(0,0,w,228);
   g.textBaseline='middle';g.textAlign='left';
   let text=(s,x,y,sz,ink='white',weight=550)=>{g.fillStyle=ink;g.font=weight+' '+sz+'px "PingFang SC",sans-serif';g.fillText(s,x,y)};
   text('深圳大学',46,87,76,'white',680);text('SHENZHEN UNIVERSITY',48,169,30,'#ffe2e5');
   for(let [j,[ch,en,to]]of rows.entries()){
    let y=322+j*218;
    text(ch,49,y,65);text(en,50,y+77,29,'#cadcdb',400);text(to,489,y,84);
    if(j<rows.length-1){g.fillStyle='#738189';g.fillRect(42,y+145,542,2)}
   }
  }),false),{side:T.DoubleSide});
  F.b(0,.02,0,1.13,2.16,.173,'#3c4b51');F.b(0,.03,0,1.21,.163,.33,'#adaeaa','grit');
  F.b(0,.18,0,1.121,.178,.18,'#2c363b');
  quad(F.xyz(-.552,.398,.091),F.xyz(.552,.398,.091),F.xyz(.552,2.152,.091),F.xyz(-.552,2.152,.091),'white',texName)
 };
 marker(-715.13,-207.7,1.37,[['时光广场','Sundial Plaza','↑'],['天人广场','Tianren Plaza','↗'],['文山湖','Wenshan Lake','→']]);
 marker(-649.1,-98.27,1.39,[['天人广场','Tianren Plaza','↑'],['图书馆','Library','↖'],['西门','West Gate','↓']]);
 marker(-594.76,-116.91,-2.84,[['文山湖','Wenshan Lake','↑'],['图书馆','Library','↙'],['天人广场','Tianren Plaza','←']]);
 marker(-617.83,-61.19,-1.06,[['文山湖','Wenshan Lake','↑'],['杜鹃山','Dujuan Hill','↖'],['西门','West Gate','→']]);
 flush();seed=old;
}
