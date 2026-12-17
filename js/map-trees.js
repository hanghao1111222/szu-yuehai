'use strict';
function mapTree(index){
 const wood='#735544',g=pick(['#598749','#649c46','#87ac4f','#5f9146','#49855b','#679b54','#669347','#88b653']);
 if(index===1){
  beam([0,-.06,0],[.08,2.4,0],.054,'#997961',7,.035,'leaves');
  for(let i=0;i<13;i++){
   let a=i*2.4,h=rnd(.1,.8),r=rnd(.72,1.18),width=rnd(.095,.16);
   let c=pick(['#76a544','#468045','#428446','#91ad49']);
   let leaf=(t,k)=>[.08+r*t*cos(a)+k*sin(a),2.38+h*t+.36*sin(t*PI)-.49*t*t-abs(k)*.45,r*t*sin(a)-k*cos(a)];
   for(let j=0;j<4;j++)for(let s of [-1,1]){
    let u=j/4,v=(j+1)/4;
    let A=leaf(u,0),B=leaf(v,0),C=leaf(v,s*width*sin(v*PI)),D=leaf(u,s*width*sin(u*PI)),col=tint(c,s>0?1:.89);
    if(j===0)tri(A,B,C,col,'leaves');else if(j===3)tri(A,B,D,col,'leaves');else quad(A,B,C,D,col,'leaves')
   }
  }
 }else{
  beam([0,-.1,0],[0,1.5,0],.071,wood,6,.036,'leaves');
  let pink=index===2,spire=index===3,C=pink?pick(['#f08394','#db637e','#ffb1b6']):g;
  if(portable){
   if(spire){blob(0,1.8,0,.6,1.56,.6,C,0,.13,'leaves');return}
   blob(0,1.73,0,1.033,1.019,1.029,tint(C,.93),0,.14,'leaves');
   for(let j=0;j<3;j++){
    let az=j*2.094+index*.74;
    let r=rnd(.645,.754);blob(.565*cos(az),rnd(1.54,2.12),.565*sin(az),r,r*1.07,r,tint(C,rnd(.81,1.13)),0,.12,'leaves')
   }
   return
  }
  if(spire){blob(0,1.8,0,.6,1.56,.6,C,1,.12,'leaves');return}
  blob(0,1.88,0,.81,.81,.78,C,1,.125,'leaves');
  for(let i=0;i<6;i++){
   let a=i*2.399,s=rnd(.44,.72),u=s*cos(a),v=s*sin(a),y=rnd(1.29,1.94),r=rnd(.48,.67);
   if(i%2)beam([0,.7,0],[u,y,v],.038,wood,4,.017,'leaves');
   blob(u,y,v,r,r*rnd(.84,1.2),r,tint(C,rnd(.78,1.14)),i%3===0?1:0,.09,'leaves')
  }
  for(let i=0;i<5;i++){
   let a=i*2.39;blob(.57*cos(a),rnd(1.88,2.48),.57*sin(a),.37,.33,.41,tint(C,rnd(.96,1.23)),0,.15,'leaves')
  }
 }
}

function makeMapTrees(){
 const trees=Array.from({length:13},()=>[]);
 for(let [x,z,r,t] of D.trees){
  let i=t===0?4+~~rnd(0,9):t;
  trees[i].push([x,z,r])
 }
 trees.forEach((a,i)=>{if(a.length)instances(i===1?'棕榈':i===2?'花树':i===3?'常绿乔木':'荔林 '+i,a,()=>mapTree(i),(d,x,z,r)=>{
  d.position.set(x,elevation(x,z),z);d.rotation.y=rnd(0,TAU);d.scale.set(r,r*rnd(.89,1.22),r)
 })});

}
