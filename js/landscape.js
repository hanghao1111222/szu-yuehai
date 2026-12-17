'use strict';
const ballShapes=[new T.IcosahedronGeometry(1,0),new T.IcosahedronGeometry(1,1),new T.IcosahedronGeometry(1,2)];
function blob(x,y,z,rx,ry,rz,c,l=0,k=.08,m='solid'){
 let b=batch(m),arr=ballShapes[l].attributes.position.array;
 for(let i=0;i<arr.length;i+=9){
  let C=tint(c,rnd(.89,1.07)),n=b.p.length/3;
  for(let j=i;j<i+9;j+=3){
   let u=arr[j],v=arr[j+1],w=arr[j+2],r=1+k*sin(u*9+v*11+w*17);
   vert(b,x+u*rx*r,y+v*ry*r,z+w*rz*r,tint(C,.83+v*.23),u,v)
  }
  b.i.push(n,n+1,n+2)
 }
}
function instances(name,data,builder,place){
 flush();let orig=target,tmp=new T.Group();target=tmp;category=name;builder();flush();target=orig;
 let dummy=new T.Object3D(),ms=data.map(item=>{place(dummy,...item);dummy.updateMatrix();return dummy.matrix.clone()});
 for(let mesh of tmp.children){
  const group=new T.InstancedMesh(mesh.geometry,mesh.material,ms.length);group.name=name;
  ms.forEach((m,i)=>group.setMatrixAt(i,m));group.castShadow=true;group.receiveShadow=true;group.computeBoundingSphere();orig.add(group)
 }
}
function vegetation(){
 // Align auto-placed lamps with the border of the central lawn.
 for(const item of D.lights){
  let [x,z]=item;
  if(hypot(x+544.42,z+192.57)<.24)[item[0],item[1]]=lib.pt(-25.1,77.16);
  if(hypot(x+553.24,z+200.94)<.24)[item[0],item[1]]=lib.pt(-26.38,67.31);
 }
 section('园林');
 for(let s of [-1,1]){
  for(let j of [53,68,83,99,116,133]){let [x,z]=lib.pt(37*s,j);if(!D.water.some(p=>inPoly(x,z,p)))D.trees.push([x,z,rnd(3.2,4.1),1])}
  for(let i=0;i<5;i++){
   D.trees.push([...local(-228,-538,s*(29+i*3),rnd(49,56),-.28),3.6,1]);
   D.trees.push([-445+s*(32+i*5),-423,3.8,1])
  }
  for(let i=0;i<8;i++){gardenTree(-146+10*s,-847+i*12,3.75,1);gardenTree(-803+i*12,-218+17*s,3.7,1)}
 }
 for(let i=0;i<23;i++)D.trees.push([-290+i*3.3,-390-i*.24,2.5,i%3?0:2]);
 for(let [x,z,r,t] of D.trees.slice(surveyTrees))addObstacle(rect(x,z,1.2,1.2));
 plantCampusTrees();
 for(let mode of [0,1])instances(mode?'路灯':'庭灯',D.lights.filter(l=>l[3]===mode),()=>{
  let h=mode?5.16:3.08;
  cyl(0,0,0,.12,.53,mode?'#bec3c2':slate,8);cyl(0,.5,0,.069,h-.47,mode?'#e1e3e1':'#506166',8,.048);
  if(mode){
   cyl(0,h-.08,0,.09,.37,'#dbdbca',12,.39);cyl(0,h+.28,0,.397,.073,'#b3baba',16,.413);cyl(0,h+.35,0,.406,.045,'#f3f0e2',16,.25)
  }else{cyl(0,h,0,.23,.36,'#fff2ce',8,.28);cyl(0,h+.36,0,.36,.13,slate,8,.08)}
 },(d,x,z,a)=>{d.position.set(x,elevation(x,z),z);d.rotation.y=-a});
}
function bench(x,z,a){
 addObstacle(rect(x,z,2.52,1.08,a));
 let F=frame(x,z,a);
 for(let i=-2;i<=2;i++)F.b(0,.43,i*.12,2.28,.075,.104,'#b07043');
 for(let i=0;i<3;i++)F.b(0,.58+i*.14,-.28,2.28,.105,.076,'#a6643b');
 for(let s of [-.82,.82]){
  F.b(s,.02,0,.085,.42,.5,slate);F.b(s,.12,-.28,.069,.8,.08,slate)
 }
}
function garden(){
 section('广场与湖畔');
 terrace();westAxis();
 section('湖畔与校道');
 for(let i=0;i<4;i++)bench(-760+i*20,-28.3-i*3.4,-.161);
 for(let [x,z,a] of [[-731,-40,-.03],[-808,32,-.6],[-755,107,PI],[-676,-391,.1],[-835,-187,1.93],[-193,-792,1.58],[-321,-478,.1],[-493,97,.18],[-976,234,2.8]]){
  if(elevation(x,z)>1)continue;
  let F=frame(x,z,a);
  F.b(0,0,0,.13,2.95,.13,slate);
  F.b(0,1.99,0,2.35,.49,.13,'#7a243e');F.txt('深圳大学  SZU',0,2,.072,2.28,.45,'#fff6da');
  F.b(0,1.51,0,2.33,.38,.11,slate);F.txt('粤 海 校 区',0,1.51,.065,2.1,.38,'#ffffff')
 }
 for(let i=-2;i<=2;i++)cyl(-141+i*2.8,0,-564,1.45,1.1,'#79a74d',10);
 let G=frame(-146,-853,PI);
 for(let s of [-1,1]){
  G.b(12*s,0,0,7,3,4,'#b4ced2','glass');G.b(12*s,3,0,10,.35,5.6,chalk);
  G.b(s*18,0,-.6,1.25,5.3,3.32,'#d2bd9d')
 }
 G.b(0,0,0,2,2.95,3.5,'#cadcda','glass');G.b(0,3,0,4.1,.21,4.5,chalk);
 // Monument and the red cursive motto.
 blob(-467,1.7,-418,5.3,2.07,1.2,'#7c7165',1,.085);
 sign('自立  自律  自强',-467,1.12,-416.65,8.7,1.45,0,'#ec4545');
 for(let [x,z,a] of [[-755,42,.4],[-745,45,-.4],[-788,63,.4],[-703,16,-.25],[-723,14,1.3],[-973,193,2.3]]){
  let F=frame(x,z,a);blob(x,.24,z,.58,.22,.32,'#fffefa',1,.02);beam(F.xyz(.32,.24,0),F.xyz(.36,.74,0),.061,chalk,6);blob(...F.xyz(.39,.74,0),.12,.11,.11,chalk);beam(F.xyz(.45,.74,0),F.xyz(.63,.7,0),.065,'#ed962c',5,.02)
 }
}
function stadium(){
 section('运动场');
 for(let [name,p] of D.fields){
  let a=p[0],x=(min(...a.map(p=>p[0]))+max(...a.map(p=>p[0])))/2,z=(min(...a.map(p=>p[1]))+max(...a.map(p=>p[1])))/2;
  if(name==='golf'){flat(p,.04,'#efefe3','grass');for(let i=0;i<6;i++)ring(6+25*cos(i),-792+48*sin(i),6,3,.087,'#aacd66');continue}
  let b=a.map((v,i)=>[v,a[(i+1)%a.length]]).sort(([a,b],[c,d])=>dist(c,d)-dist(a,b))[0],ang=atan2(b[1][1]-b[0][1],b[1][0]-b[0][0]);
  if(name==='soccer')ang=.838;
  let W=max(...a.map(p=>abs((p[0]-x)*cos(ang)+(p[1]-z)*sin(ang))))*2,H=max(...a.map(p=>abs((p[0]-x)*sin(ang)-(p[1]-z)*cos(ang))))*2;
  let col=({futsal:'#67ac78',soccer:'#6dae5c',basketball:'#c47756',tennis:'#479992',swimming_pool:'#4bbfd7'})[name]||'#7fbd7b';
  flat(p,.09,col);
  if(name==='soccer'||name==='futsal'){football(x,z,W*.96,H*.94,ang);continue}
  let F=frame(x,z,ang),line=(u,v,w,h,c='#fcf7e4')=>flat(rect(...F.pt(u,v),w,h,ang),.11,c);
  if(name==='swimming_pool'){
   for(let v=-H*.42;v<H*.47;v+=2.5)line(0,v,W,.15,'#fdf7c9');continue
  }
  let l=W*.44,h=H*.43;line(0,0,.1,h*2);
  for(let s of [-1,1]){
   line(s*l,0,.11,2*h);line(0,s*h,2*l,.11);
   if(name==='basketball'){
    line(s*(l-2.7),0,5.4,5.1,'#447c8e');ring(...F.pt(s*(l-5.4),0),1.75,.1,.126,chalk);
    F.pole(s*(l+.45),0,0,.08,3.1,slate,5);F.b(s*(l-.05),2.96,0,.08,1.05,1.85,chalk);
    ring(...F.pt(s*(l-.42),0),.26,.048,3.11,'#d96134')
   }else{line(s*l*.51,0,.11,1.55*h);line(0,s*h*.78,l*2,.11)}
  }
  if(name==='basketball')ring(x,z,1.8,.1,.12,chalk);else F.b(0,.1,0,.05,.8,h*2,'#bdc6c6')
 }
 flat(D.stadium,.061,'#d8d2c4');
 let x=-8,z=-569;
 function track(r){
  let a=[];for(let s of [1,-1])for(let j=0;j<=40;j++){let ang=j*PI/40;a.push([x+s*r*cos(ang),z+s*(42+r*sin(ang))])}return a
 }
 flat([track(54)],.08,'#55a8a2');flat([track(47)],.09,'#cd5c45');flat([track(37)],.11,'#74af68');
 for(let i=0;i<=8;i++)flat([track(37+i*1.25+.088),track(37+i*1.25)],.125,'#f3ddc8');
 football(x,z,105,68,PI/2);
 for(let s of [-1,1]){
  for(let j=0;j<12;j++){
   let r=55+j*1.38,R=track(r+1.4),P=track(r);
   for(let i=0;i<41;i++){
    let a=P[i],b=P[i+1],c=R[i+1],d=R[i];if(s<0){a=P[i+41];b=P[(i+42)%82];c=R[(i+42)%82];d=R[i+41]}
    let y=.5+j*.59;function at(a,y){return [a[0],y,a[1]]}
    if(i===40){
     for(let k of [-1,1]){
      let lo=z+k*6,hi=z+k*42,L=x+s*r,H=x+s*(r+1.38);
      quad([L,y,lo],[L,y,hi],[H,y,hi],[H,y,lo],j%4?'#b2c6ce':'#ecede5','metal');
      quad([L,y-.61,lo],[L,y-.61,hi],[L,y,hi],[L,y,lo],'#c1c4be','metal');
      quad([L,0,lo],[H,0,lo],[H,y,lo],[L,y,lo],plaster,'metal');
      if(j===11)quad([H,0,lo],[H,0,hi],[H,y,hi],[H,y,lo],plaster,'metal')
     }
     continue
    }
    quad(at(a,y),at(b,y),at(c,y),at(d,y),i%8===0?'#ebebe6':pick(['#acc4c4','#eeebe6','#9cbfc9']),'metal');
    quad(at(a,y-.62),at(b,y-.62),at(b,y),at(a,y),'#cbcecc','metal');
    if(j===11)quad(at(c,0),at(d,0),at(d,y),at(c,y),'#d6d3c4','metal')
   }
  }
  box(x+s*64,5.6,z,7,.5,12.25,chalk);for(let h of [-5.9,5.9])box(x+s*64,0,z+h,7,5.7,.3,plaster);for(let sz of [-1,1]){
   let X=x+68*s,Z=z+62*sz;cyl(X,0,Z,.46,28,slate,8,.23);
   box(X,27,Z,1,3.1,6.4,'#ece9cd',.3*s*sz)
  }
 }
 for(let i=-4;i<=4;i++){
  let t=z+i*10;beam([-78,0,t],[-81,17,t],.35,slate,6);beam([-81,16,t],[-54,21,t],.27,plaster);
  quad([-85,15.3,t-5],[-54,21,t-5],[-54,21,t+5],[-85,15.3,t+5],'#edf4ef','metal')
 }
}
function football(x,z,w,h,a){
 let F=frame(x,z,a);
 let paint=(u,v,l,h,y=.154,c=chalk)=>flat(rect(...F.pt(u,v),l,h,a),y,c,y===.14?'grass':'solid',3.5);
 for(let i=0;i<12;i++)paint((i-5.5)*w/12,0,w/12+.01,h,.14,i%2?'#b4d59b':'#c0e7b4');
 for(let s of [-1,1]){
  paint(s*w/2,0,.18,h);paint(0,s*h/2,w,.18);paint(s*w*.345,0,.18,h*.6);
  for(let k of [-1,1]){
   paint(s*w*.421,k*h*.3,w*.158,.18);paint(s*w*.47,k*h*.13,w*.06,.18);
   F.pole(s*w*.5,.1,k*3.64,.073,2.5,chalk,6)
  }
  F.b(w*.5*s,2.55,0,.15,.13,7.42,chalk);paint(s*w*.44,0,.16,h*.26);
 }
 paint(0,0,.18,h);ring(x,z,w*.086,.17,.169,chalk)
}
