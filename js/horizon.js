'use strict';
// A distant backdrop. Bearings and angular heights follow the view from the north library.
// It stays separate from the campus mesh just like the rest of the city.
function southernView(){
 section('南山远景 · 广场中轴',context);
 let seed2=3913425;
 const rand=()=>{seed2=Math.imul(seed2,1664525)+1013904223>>>0;return seed2/4294967296};
 const newMat=(key,map)=>{
  const m=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,map,fog:true});
  m.name=key;mats[key]=m;
  m.onBeforeCompile=s=>s.fragmentShader=s.fragmentShader.replace('#include <fog_fragment>',`
   #ifdef USE_FOG
    float distanceSky=vFogDepth*min(.000588,fogDensity*.477);
    float fogSky=1.-exp(-distanceSky*distanceSky);
    gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,clamp(fogSky,0.,.64));
   #endif`)
 };
 const glass=texture(canvas(512,512,(g,w,h)=>{
  g.fillStyle='#a6b6c5';g.fillRect(0,0,w,h);
  for(let i=0;i<16;i++)for(let j=0;j<20;j++){
   let L=round(148+rand()*57);
   g.fillStyle='rgb('+L+','+(L+8)+','+(L+14)+')';
   g.fillRect(i*32,j*25.6,30,20);
   g.fillStyle='rgba(21,39,52,.37)';g.fillRect(i*32,j*25.6+21,32,3);
   g.fillStyle='rgba(238,238,238,.25)';g.fillRect(i*32,j*25.6,1.5,25.6)
  }
  function round(v){return Math.round(v)}
 }));
 newMat('skylineGlass',glass);newMat('skylineFrame',null);
 const panel='skylineGlass',metal='skylineFrame',pale='#abc0cf',dark='#46596d';
 function facade(u,v,h,width,depth,angle,col,topColor=col){
  let F=frame(...lib.pt(u,v),libAng+angle);
  let [a,b,c,d]=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[i*width/2,j*depth/2]);
  const face=(a,b,c)=>{
   let A=y=>F.xyz(a[0],y,a[1]),B=y=>F.xyz(b[0],y,b[1]);
   quad(A(-3.5),B(-3.5),B(h),A(h),tint(col,c*.79),panel,dist(a,b)/29,h/71,tint(topColor,c))
  };
  face(a,b,1);face(b,c,1.23);face(c,d,.86);face(d,a,.61);
  const top=([i,j])=>F.xyz(i,h,j);
  quad(top(a),top(b),top(c),top(d),pale,metal);
  return F
 }
 const line=(F,u,v,w,h,c=.89)=>quad(F.xyz(u-w/2,h-c,v),F.xyz(u+w/2,h-c,v),F.xyz(u+w/2,h+c,v),F.xyz(u-w/2,h+c,v),pale,metal);
 for(let [u,v,h,w,d,a,t] of [
   [648,1034,172,86,96,.1,'#9aaabb'],[534,1179,121,52,48,.13,'#b1bbc0'],[456,1041,212,62,75,-.22,'#7393a0'],
   [350,1130,129,53,43,.18,'#9cabb9'],[294,984,142,58,48,-.2,'#84919e'],
   [259,1004,161,49,41,.09,'#889db2'],[282,1190,225,47,52,-.24,'#487289'],[196,1049,193,47,44,.36,'#5c7b94'],
   [214,953,142,39,42,.01,'#849eb0'],[170,1167,133,56,71,-.32,'#718aa0'],[125,993,144,46,33,.01,'#90a4b7'],
   [85,1065,159,54,47,.13,'#7194ac'],[87,1245,222,37,40,-.34,'#6f99b2'],[62,1003,136,44,50,-.03,'#869cae'],
   [-58,1013,137,72,56,-.11,'#9fbbd0'],[-117,1280,213,52,57,.06,'#7891a8'],
   [-149,984,208,61,50,.03,'#344f65'],[-126,962,212,13,46,.03,'#617d90'],
   [-217,1246,312,104,87,-.17,'#8fa6bd'],[-221,1056,235,73,62,.12,'#a4c0cf'],[-191,895,137,40,35,.18,'#49637a'],
   [-381,1132,255,35,53,-.04,'#738eae'],[-544,1046,190,64,38,.44,'#697e91'],[-687,1195,176,63,92,-.3,'#7791a1']
 ]){
  let F=facade(u,v,h,w,d,a,t,tint(t,1.12));
  line(F,0,-d/2-.09,w,h,.81);
  if(h>190){
   for(let j=0;j<3;j++)line(F,0,-d/2-.13,w,(.455+.19*j)*h,.37);
   for(let k of [-1,1]){
    let p=F.xyz(k*w*.42,h,-d*.31);beam(p,[p[0],h+4,p[2]],.42,pale,4,.3,metal)
   }
  }
  if(u===-221){
   for(let i=0;i<13;i++)for(let j=0;j<6;j++)if(rand()<.61){
    let x=-w*.456+i*5.13,y=h-6.9-j*6.49;
    quad(F.xyz(x,y,-31.24),F.xyz(x+2.8,y,-31.24),F.xyz(x+2.8,y+6.4,-31.24),F.xyz(x,y+6.4,-31.24),rand()<.54?'#697f94':'#d9dace',metal)
   }
   line(F,-17,-31.72,39,h-20,3.8);line(F,14,-31.72,41,h-64,2.7);
  }
 }
 // The diamond bracing on the high-rise visible through the south library's rectangular opening.
 let F=facade(23,1097,219,55,48,.008,'#385b78','#68869e');
 line(F,0,-24.13,55,218,1.06);
 for(let k=0;k<9;k++)for(let j=0;j<4;j++){
  let x=j*13.75-27.5,y=219-12.1*k;
  let d=(k+j)%2?1:-1;
  beam(F.xyz(x,y-(d>0?0:12.1),-24.23),F.xyz(x+13.75,y-(d<0?0:12.1),-24.23),.54,'#c8deeb',4,.54,metal);
  beam(F.xyz(x,y-(d<0?0:12.1),-24.23),F.xyz(x+13.75,y-(d>0?0:12.1),-24.23),.44,'#abbfca',4,.44,metal);
 }
 // A tapered glass silhouette to the southeast.
 let [xx,zz]=lib.pt(630,2050);
 let profile=[[0,57],[236,57],[307,43],[347,36],[382,27],[414,16],[439,3],[448,.64]];
 for(let i=0;i<24;i++){
  const p=(j,h,r)=>[xx+r*cos(j*TAU/24),h,zz+r*sin(j*TAU/24)];
  for(let j=1;j<profile.length;j++){
   const [h0,r0]=profile[j-1],[h1,r1]=profile[j];
   let A=p(i,h0,r0),B=p(i+1,h0,r0),C=p(i+1,h1,r1),D=p(i,h1,r1);
   quad(A,B,C,D,tint('#557794',.7+.42*cos((i-21)*TAU/24)),panel,.5,(h1-h0)/70);
   beam(A,D,.38,dark,4,.36,metal)
  }
 }
 flush()
}
function breezeFlags(){
 material('plazaFlags',null,{side:T.DoubleSide});
 const cloth=mats.plazaFlags;
 cloth.onBeforeCompile=s=>{
  s.uniforms.uBreeze=foliageTime;
  s.vertexShader='uniform float uBreeze;\n'+s.vertexShader.replace('#include <begin_vertex>',`
  #include <begin_vertex>
  float k=uv.x;
  float mood=sin(4.53*uBreeze+position.z*1.36-7.2*k);
  transformed.z+=.194*k*mood;
  transformed.y+=k*(.075*sin(2.52*uBreeze+position.z*.27-5.1*k)+.04*mood);
  transformed.x+=k*.083*sin(uBreeze*2.0+position.z*.47);
  `)
 }
}
