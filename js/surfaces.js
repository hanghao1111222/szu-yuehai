'use strict';
// Real-scale texture bindings. The static site uses only same-site assets.
const sourceMaps={}, foliageTime={value:0};
async function loadMaterials(){
 let entries=Object.entries(embedded).filter(([k])=>!portable||!k.endsWith("N")||["tileN","grassN","roadN","barkN"].includes(k));
 await Promise.all(entries.map(async ([name,url])=>{
  let img=new Image();img.src=url;await img.decode();
  let t=new T.Texture(img);t.name=name;t.needsUpdate=true;
  t.colorSpace=name.endsWith('N')?T.NoColorSpace:T.SRGBColorSpace;
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=name==='cloud'?1:(portable?4:8);
  sourceMaps[name]=t;
 }));
 mats.roof.map=sourceMaps.stucco;
 skyM.uniforms.skyTex={value:sourceMaps.cloud};
 for(let [id,normal,spec] of [['road',.55,12],['tile',.52,16],['grass',.46,4],['grit',.45,12],['stonewall',.48,7],['bark',.67,3],['palm',.72,4],['timber',.55,9],['stucco',0,10],['petals',0,4],['rock',0,5]]){
  const m=mats[id]=new T.MeshPhongMaterial({name:id,map:sourceMaps[id],vertexColors:true,shininess:spec,specular:new T.Color().setRGB(.006,.007,.008)});
  if(normal&&(!portable||['tile','grass','road','bark'].includes(id))){
   m.normalMap=sourceMaps[id+'N'];m.normalScale.setScalar(normal)
  }
 }
 for(let style of ['campus','glass','dorm','stone','band','tower','atrium','ribbon','louvers'])windows(style);
 material('brushed',texture(canvas(256,256,(g,w,h)=>{
  g.fillStyle='#e9e9e5';g.fillRect(0,0,w,h);for(let k=0;k<h;k++){g.globalAlpha=rnd(.028,.085);g.fillStyle=k%4?'#8f8d7a':'white';g.fillRect(0,k,w,1)}
 })),{side:T.DoubleSide});
 if(!exportMode)reflectMetal(mats.brushed);
 makeLeafMaterials()
}
function reflectMetal(m){
 m.onBeforeCompile=s=>{
  s.uniforms.uCloud={value:sourceMaps.cloud};
  s.fragmentShader='uniform sampler2D uCloud;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 vIn=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
    vec3 vSky=texture2D(uCloud,vec2(atan(vIn.z,vIn.x)/6.2831853+.5,asin(abs(vIn.y))/3.141593+.5)).rgb;
    outgoingLight=outgoingLight*.48+diffuseColor.rgb*(vSky*.77+vec3(.21))*mix(.44,1.25,smoothstep(-.04,.05,vIn.y));
    #include <opaque_fragment>`)
 }
}
function windows(style){
 const isGlass=['glass','tower','atrium'].includes(style),dorm=style==='dorm',band=style==='band',stone=style==='stone',ribbon=style==='ribbon';
 let map=texture(canvas(1024,1024,(g,w,h)=>{
  function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function shade(x,y,w,h,c,d){let gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,c);gr.addColorStop(1,d);rect(x,y,w,h,gr)}
  g.drawImage(sourceMaps.stucco.image,0,0,w,h);
  let cols=style==='tower'?7:style==='atrium'?6:isGlass?5:4,rows=3,W=w/cols,H=h/rows;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
   let x=W*i,y=H*j;
   if(style==='louvers'){
    for(let j=0;j<19;j++){
     let y0=y+j*H/19;shade(x,y0,W,H/19,'#a1a0a0','#4a5157');rect(x,y0,W,4,'#e6e3d8')
    }rect(x,y,7,H,'#dad7d2');continue
   }
   rect(x,y,W,2,'#6c72697f');shade(x,y+1,W,24,'#41413855','#2f2e2400');
   let mx=isGlass?2:band?2:stone?78:dorm?13:ribbon?1:27,my=isGlass?2:band?H*.39:ribbon?H*.32:stone?H*.045:H*.144,ww=W-2*mx,hh=isGlass?H-4:band?H*.43:ribbon?H*.37:stone?H*.9:H*.62;
   if(dorm){shade(x+4,y,W-8,H,'#483f37','#b8a79b');my=H*.1;hh=H*.75}
   if(!isGlass){rect(x+mx-4,y+my-4,ww+8,hh+8,'#9c9a92');rect(x+mx-1,y+my-1,ww+3,hh+3,'#364347')}
   const n=stone?1:style==='atrium'?2:style==='tower'?2:band?4:3;
   for(let k=0;k<n;k++){
    let p=x+mx+k*ww/n,t=y+my,V=ww/n,A=hh;
    let v=~~rnd(-11,15),dark=band||stone||ribbon,base=dark?32:style==='tower'?86:51,B=base+v;
    shade(p,t,V,A,'rgb('+B+','+(B+(dark?13:25))+','+(B+(dark?20:37))+')','rgb('+max(8,B-26)+','+(B-4)+','+(B+2)+')');
    if(!stone&&!band&&rnd()<(ribbon?.12:.35)){
     let len=rnd(.15,1)*A;
     shade(p,t,V,len,'#bab6a177','#d9d7cdb2');for(let l=2;l<len;l+=5)rect(p,t+l,V,.86,'#31383452')
    }else if(!ribbon&&rnd()<.39){
     rect(p,t+A*.18,V,2.2,'#dfdbb666');rect(p+V*.21,t+A*.24,V*.6,1.5,'#fafae359')
    }
    shade(p,t,V,A*.17,'#060e19a0','#0f1a2100');
    rect(p,t,3,A,'#1e282b');rect(p+3,t,2,A,style==='tower'?'#ced1cd':'#7a8588');
    if(!stone&&style!=='tower'){rect(p,t+A*.30,V,4,'#273339');rect(p,t+A*.30+4,V,1.7,'#818f91')}
    rect(p,t+A-4,V,4,'#283134');
    if(style==='tower'){rect(p,t+A*.84,V,A*.16,'#8e9ca7');rect(p,t+A*.84,V,1,'#3a4247')}
   }
   if(!isGlass){
    rect(x+mx-4,y+my+hh,ww+8,3,'#fcfcf7');shade(x+mx-4,y+my+hh+3,ww+8,10,'#3a37315e','#26241f00');
    if(ribbon){rect(x,y+H-7,W,1.5,'#665f52aa');rect(x,y,1,H,'#827e7377')}
    if(dorm){
     rect(x,y+H*.62,W,4,'#d7d3c9');for(let a=4;a<W;a+=9)rect(x+a,y+H*.62,2.6,H*.24,'#b0b0a7');
     shade(x,y+H*.79,W,H*.21,'#f5f4ed','#dfdad1');rect(x,y+H*.79,W,4,'#fffdfd');
     if(rnd()<.72){rect(x+W*.66,y+H*.56,W*.31,H*.18,'#d7d6cd');for(let j=0;j<10;j++)rect(x+W*.67,y+H*.57+j*5,W*.28,2,'#6b7477')}
    }
   }
  }
  grain(g,w,h,36000,3,.049)
 }));
 material(style,map);
 if(!exportMode&&style!=='louvers'){
  mats[style].onBeforeCompile=s=>{
   s.uniforms.uCloud={value:sourceMaps.cloud};
   s.vertexShader='varying vec3 facadeP;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n facadeP=position;');
   s.fragmentShader='uniform sampler2D uCloud; varying vec3 facadeP;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
    vec3 aim=normalize(vViewPosition);
    vec3 re=inverseTransformDirection(reflect(-aim,normal),viewMatrix);
    vec3 hSky=texture2D(uCloud,vec2(atan(re.z,re.x)/6.2831853+.5,asin(clamp(abs(re.y),0.,.9999))/3.141593+.5),2.5).rgb;
    vec3 surf=texture2D(map,vMapUv).rgb;
    float windows=smoothstep(.001,.025,surf.b-surf.r)*(1.-smoothstep(.34,.56,surf.g));
    float id=floor(facadeP.x/2.)*.017+floor(facadeP.z/2.)*.011;
    float skyline=sin(facadeP.x*.41+facadeP.z*.34+re.x*24.)+sin(facadeP.x*.84+facadeP.z*.21+re.z*16.)*.54;
    float canopy=1.-smoothstep(-1.,1.,facadeP.y+re.y*36.-8.-skyline*1.52);
    float grazing=pow(1.-abs(dot(aim,normal)),2.);
    vec3 glint=mix(hSky*vec3(.75,.85,.96),vec3(.026,.058,.028)*(1.1+skyline*.43),canopy);
    float gloss=(.14+.58*grazing)*windows;
    outgoingLight=outgoingLight*(1.-gloss)+glint*gloss*(.48+.1*sin(id*315.)+min(1.,surf.g*1.6));
    #include <opaque_fragment>`)
  }
 }
}
