'use strict';
// Small angular waves at different scales. All frequencies are in metres or seconds.
function lakesideLight(){
 const prior=waterMat.onBeforeCompile;
 const sunvec=skyM.uniforms.sdir;
 waterMat.onBeforeCompile=s=>{
  prior(s);s.uniforms.rim=sunvec;
  s.fragmentShader=('uniform vec3 rim;\n'+s.fragmentShader)
   .replace('vec2 shift=vec2(sin(.82*a.x+.21*a.y+uTime)*.002+(q-.5)*.0013,(q-.5)*.008+(t-.5)*.004);',`
     vec3 L=normalize(cameraPosition-wp);
     float r=length(cameraPosition-wp);
     vec2 wv=a;
     float phaseX=dot(wv,vec2(2.93,1.35))+.622*sin(dot(wv,vec2(1.22,1.56))-.67*uTime);
     float phaseY=dot(wv,vec2(-1.255,5.69))+.7*cos(dot(wv,vec2(-1.24,.53))+uTime*.76);
     vec2 waves=vec2(cos(phaseX+uTime*1.8),sin(phaseY+uTime*2.94));
     vec2 waves2=vec2(sin(phaseX*3.99+waves.y+uTime*4.9),cos(phaseY*3.27+waves.x-uTime*5.83));
     vec2 ripples=vec2(cos(phaseX*11.11-phaseY+waves.y-uTime*7.34),sin(phaseY*7.+waves2.x+uTime*8.7));
     vec2 gr=waves*.73+waves2*(.64-.4*smoothstep(21.,60.,r))+ripples*.51*(1.-smoothstep(12.,44.,r));
     vec3 nWater=normalize(vec3(gr.x*.032,1.,gr.y*.031));
     float wake=dot(gr,L.xz);
     vec2 shift=vec2(gr.x*.0027,gr.y*.0048+wake*.0062);
     shift*=min(1.28,.62+r*.025);
   `)
   .replace('outgoingLight=mix(cWater,m,.32+.54*f)+.013*q*t+.07*pow(q*t,10.);',`
     float sunsp=clamp(dot(reflect(-rim,nWater),L),0.,1.);
     float sparkle=pow(sunsp,600.)*1.8+.39*pow(sunsp,111.);
     float spread=pow(max(dot(normalize(rim.xz),-normalize(L.xz)),0.),42.);
     float nearLake=1.-smoothstep(.05,.29,L.y);
     vec3 colWater=mix(vec3(.021,.079,.067),vec3(.049,.161,.127),nearLake*.5);
     outgoingLight=mix(colWater,m,.19+.61*f+.024*gr.y);
     outgoingLight+=vec3(1.,.64,.28)*(sparkle*1.1+spread*(.56+gr.y*.19)*.134);
     outgoingLight+=.005*gr.x+.012;
   `);
 };
 waterMat.customProgramCacheKey=()=> 'Wenshan film 2';
 waterMat.needsUpdate=true;
 const previous=skyM.fragmentShader;
 skyM.fragmentShader=previous.replace('gl_FragColor=vec4(c,1.);',`
  float hWarm=1.-smoothstep(.29,.58,sdir.y);
  vec3 haze=mix(vec3(1.,.465,.14),vec3(1.,.8,.6),smoothstep(.2,1.,sdir.y));
  c=mix(c,c*vec3(1.11,.95,.91)+vec3(.041,.002,.0),hWarm*(1.-smoothstep(.05,.75,y)));
  c+=haze*hWarm*(.55*pow(s,49.)+.062*pow(s,5.)+.62*pow(s,745.));
  c+=vec3(1.,.95,.83)*(.77+.72*hWarm)*smoothstep(.99988,.99997,s);
  gl_FragColor=vec4(c,1.);
 `);skyM.needsUpdate=true;
 // Three small egrets fly above the water with reflected, articulated wings.
 const group=new T.Group();scene.add(group);
 const coat=new T.MeshLambertMaterial({color:'#fff7ec',side:T.DoubleSide,emissive:0x322519}),
 trim=new T.MeshLambertMaterial({color:'#525151',side:T.DoubleSide}),bill=new T.MeshLambertMaterial({color:'#e3ac5c',side:T.DoubleSide});
 const globe=new T.SphereGeometry(1,12,9);
 const egret=(k,body)=>{
  const root=new T.Group();group.add(root);
  const sph=(x,y,z,a,b,c,m=coat)=>{
   const o=new T.Mesh(globe,m);o.scale.set(a,b,c);o.position.set(x,y,z);root.add(o);return o
  };
  const link=(from,to,r,m,r2=r)=>{
   let a=V(...from),b=V(...to),d=b.clone().sub(a),o=new T.Mesh(new T.CylinderGeometry(r2,r,d.length(),7),m);
   o.position.lerpVectors(a,b,.5);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());root.add(o)
  };
  sph(0,0,0,.268,.096,.092);sph(.176,.04,0,.106,.087,.074);
  sph(.296,.093,0,.076,.051,.049);
  link([.325,.092,0],[.503,.074,0],.019,bill,.002);
  link([.118,.02,0],[.289,.101,0],.065,coat,.038);
  for(let s of [-1,1]){
   link([-.127,-.017,.041*s],[-.552,-.084,.059*s],.013,trim,.009);
   link([-.114,0,.035*s],[-.309,.052,.046*s],.064,coat,.014)
  }
  let wingData=[];
  for(let s of [-1,1]){
   let geom=new T.BufferGeometry(),points=[],index=[];
   let cols=22,rows=6;
   for(let u=0;u<=cols;u++)for(let v=0;v<=rows;v++){
    let i=u*(rows+1)+v;points.push(0,0,0);
    if(u<cols&&v<rows)index.push(i,i+rows+1,i+1,i+1,i+rows+1,i+rows+2)
   }
   geom.setIndex(index);geom.setAttribute('position',new T.Float32BufferAttribute(points,3));
   let wing=new T.Mesh(geom,coat);wing.frustumCulled=false;root.add(wing);
   wingData.push({s,cols,rows,geom})
  }
  return time=>{
   // The flock glides across the lake toward the campus shore.
   let dt=time-639.25-k*.61;
   let phase=dt*TAU*2.31+.17*sin(dt*3.7)+k*1.3,glide=.12+.88*(.5+.5*cos(2.32*dt+k*.47));
   root.position.set(-744.8+dt*4.9-k*2.2,2.73+k*.42+.33*sin(k+dt*.59)+.056*glide*sin(phase+1.04),-14.71+dt*4.63+k*1.41);
   root.rotation.set(.23*sin(dt*.74),-.765,.034+.041*glide*sin(phase-.6),'YXZ');
   for(let {s,cols,rows,geom} of wingData){
    let attr=geom.attributes.position;
    for(let i=0;i<=cols;i++){
     let t=i/cols,D=max(0,t-.53),L=.792*t,tuck=.04+.81*glide*sin(phase-.63*t);
     let y=L*sin(tuck)+.17*sin(t*PI)*(.45+.35*glide*cos(phase))-.061*D;
     let z=L*cos(tuck)*(1-.11*D*(1+cos(phase)));
     let span=.258*(1+.13*sin(t*PI)-.78*(t**6))+(i%2===0?.019:-.018)*D;
     for(let j=0;j<=rows;j++){
      let v=j/rows;
      attr.setXYZ(i*(rows+1)+j,.119+.085*sin(t*PI)-.226*D-.088*t-v*span,y+.04*sin(v*PI)+.057*v*t*cos(phase-1.04*t),z*s)
     }
    }
    attr.needsUpdate=true;geom.computeVertexNormals()
   }
  }
 };
 let birds=[0,1,2].map(egret);
 return t=>{group.visible=t>629&&t<649;if(group.visible)for(let animate of birds)animate(t)}
}
