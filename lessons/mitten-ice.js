/* A short, first-person skate. Distances are in metres, the two benches share a sightline. */
window.mittenIce=function(container,getAsset){
 'use strict';
 const T=window.THREE,pi=Math.PI,half=pi/2;
 const motion=window.matchMedia('(prefers-reduced-motion: reduce)');
 const photos={straight:'gate.webp',left:'bag.webp',right:'glove.webp'};
 const fit='display:block;width:100%;height:100%;object-fit:cover';
 let live=true,view='straight',fallback,renderer,raf,observer,move,release;
 function still(){
  if(!fallback){
   fallback=new Image();fallback.alt='';fallback.style.cssText=fit;
   container.append(fallback);
  }
  fallback.src=getAsset(photos[view]);
 }
 function destroy(){
  if(!live)return;
  live=false;
  if(move)move.resolve(false);
  if(release)release();
  fallback?.remove();
 }
 function step(dir){
  if(!live||!Object.hasOwn(photos,dir))return Promise.resolve(false);
  view=dir;
  if(fallback){
   const old=fallback.src;
   still();
   if(old!==fallback.src&&!motion.matches)fallback.animate?.([{opacity:.55},{opacity:1}],{duration:280});
   return Promise.resolve(true)
  }
  if(move)move.resolve(false);
  return new Promise(resolve=>{
   const yaw=dir==='straight'?0:dir==='left'?half:-half;
   const dur=dir==='straight'?3450:Math.abs(yaw-heading)>2?2070:1340;
   move={from:[z,heading,pitch],to:[0,yaw,yaw?-.33:.252],resolve,start:performance.now(),dur};
   if(motion.matches)draw(performance.now());
   else if(!raf)raf=requestAnimationFrame(draw);
  });
 }
 const api={step,destroy};
 try{
  if(T)renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 }catch{}
 if(!renderer){still();return api}
 const canvas=renderer.domElement;
 canvas.style.cssText=fit;
 const scene=new T.Scene(),eye=new T.PerspectiveCamera(58,1.5,.05,95);
 const world=new T.Group();scene.add(world);
 let seed=341,heading=0,pitch=.057,z=10,then=0,t=0;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const maps=new Set(),mats=new Map(),fixed=new Map(),bulbs=[];
 function paint(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;maps.add(a);return a;
 }
 function grad(c,h,stops){
  const g=c.createLinearGradient(0,0,0,h);
  for(const [a,b] of stops)g.addColorStop(a,b);
  c.fillStyle=g;
 }
 const sky=paint(1200,820,(c,w,h)=>{
  grad(c,h,[[0,'#83bed6'],[.27,'#badcef'],[.57,'#ffecce'],[.74,'#fff6df'],[1,'#e1f4ff']]);c.fillRect(0,0,w,h);
  for(let i=0;i<68;i++){
   c.fillStyle='#fffcf327';c.beginPath();c.ellipse(rand()*w,rand()*h*.56,15+rand()*140,1+rand()*7,0,0,pi*2);c.fill();
  }
 });
 scene.background=sky;
 scene.fog=new T.FogExp2(0xffefd7,.024);
 const sun=new T.DirectionalLight(0xffdfa6,2.1);sun.position.set(-7,9,4);
 scene.add(sun,new T.HemisphereLight(0xfff9eb,0xb7d3f0,1.67));
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,13,9),
 barrel=new T.CylinderGeometry(1,1,1,12),torus=new T.TorusGeometry(1,.11,6,24),cone=new T.ConeGeometry(1,1,11);
 const resources=new Set([cube,ball,barrel,torus,cone]);
 function mat(c){
  if(c.isMaterial)return c;
  if(!mats.has(c))mats.set(c,new T.MeshLambertMaterial({color:c}));
  return mats.get(c)
 }
 function flat(c){const m=new T.MeshBasicMaterial({color:c});resources.add(m);return m}
 function at(p,x,y,z,yaw=0){
  const a=new T.Group();p.add(a);a.position.set(x,y,z);a.rotation.y=yaw;return a
 }
 function part(p,g,c,x,y,z,w,h,d){
  const m=new T.Mesh(g,mat(c));p.add(m);m.position.set(x,y,z);m.scale.set(w,h,d);return m
 }
 function box(p,c,...v){return part(p,cube,c,...v)}
 function oval(p,c,...v){return part(p,ball,c,...v)}
 function cyl(p,c,x,y,z,r,h,d=r){return part(p,barrel,c,x,y,z,r,h,d)}
 const up=new T.Vector3(0,1,0);
 function stroke(p,c,a,b,r){
  const vec=new T.Vector3(...b).sub(new T.Vector3(...a));
  const k=cyl(p,c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,r,vec.length());
  k.quaternion.setFromUnitVectors(up,vec.normalize());return k
 }
 const snow=0xfffafa,red=0xa23824,gold=0xf6b343,teal=0x22545a,wood=0x663f37,bronze=0x493632;
 const glow=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,63);
  ['#fff8c6','#ffe996aa','#ffb74b4d','#ffc45000'].forEach((col,i)=>g.addColorStop([0,.17,.48,1][i],col));
  c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const light=new T.SpriteMaterial({map:glow,transparent:true,opacity:.57,depthWrite:false,blending:T.AdditiveBlending});
 resources.add(light);
 function gleam(p,x,y,z,r,m=light){
  const a=new T.Sprite(m);p.add(a);a.position.set(x,y,z);a.scale.set(r,r,1);return a
 }
 const flame=paint(384,192,(c,w,h)=>{
  grad(c,h,[[0,'#9b1218'],[.27,'#e6391d'],[.5,'#ff8b38'],[.75,'#df3118'],[1,'#951516']]);c.fillRect(0,0,w,h);
  for(let j=0;j<w;j+=16){c.fillStyle='#ffda746e';c.fillRect(j,0,1,h);c.fillStyle='#980a172d';c.fillRect(j+1,0,2,h)}
  c.fillStyle='#ffcf79';for(const j of [47,51,141,145])c.fillRect(0,j,w,1.5);
 });
 const paper=new T.MeshBasicMaterial({map:flame});resources.add(paper);
 const twinkle=flat(0xffef99);
 function lamp(p,x,y,z,r){
  const a=at(p,x,y,z);a.scale.setScalar(r);
  cyl(a,bronze,0,-.55,0,.026,1.1);oval(a,paper,0,-1.85,0,1,.97,1);
  for(const h of [-.93,-2.77])cyl(a,gold,0,h,0,.42,.18);
  cyl(a,red,0,-3.3,0,.095,1.04);cyl(a,gold,0,-3.04,0,.14,.15);
  gleam(a,0,-1.85,.1,4.7);bulbs.push([a,rand()*6])
 }
 const frosty=paint(1536,1536,(c,w,h)=>{
  grad(c,h,[[0,'#daebea'],[.35,'#b3d5df'],[.74,'#caf0fe'],[1,'#a8cfe1']]);c.fillRect(0,0,w,h);
  for(let i=0;i<4900;i++){
   const x=rand()*w,y=rand()*h;
   c.fillStyle=rand()<.52?'#fff7dd25':'#92b3ca21';c.fillRect(x,y,rand()*100,rand()*4);
  }
  for(let i=0;i<870;i++){
   const x=rand()*w,y=rand()*h,a=rand()*pi*2,r=35+rand()*510;
   c.lineWidth=.25+rand()*1.7;c.strokeStyle=i%4?'#fffef95e':'#6d9fc45f';
   c.beginPath();c.arc(x,y,r,a,a+.18+rand()*.63);c.stroke();
  }
 });
 frosty.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());
 const frozen=new T.MeshBasicMaterial({map:frosty,opacity:.73,transparent:true,depthWrite:true});
 const plane=new T.PlaneGeometry(19,22);resources.add(frozen);resources.add(plane);
 const surface=part(scene,plane,frozen,0,0,3,1,1,1);surface.rotation.x=-half;surface.renderOrder=-2;
 const shade=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#42375577');g.addColorStop(.58,'#55487545');g.addColorStop(1,'#5d6e9200');c.fillStyle=g;c.fillRect(0,0,128,128);
 });
 const shadowMat=new T.MeshBasicMaterial({transparent:true,map:shade,depthWrite:false});
 const patch=new T.PlaneGeometry(1,1);resources.add(patch);resources.add(shadowMat);
 function shadow(p,x,y,z,w,d){
  const a=part(p,patch,shadowMat,x,y,z,w,d,1);a.rotation.x=-half;return a
 }
 function fence(x,z,yaw,n){
  const p=at(world,x,0,z,yaw);
  for(let k=0;k<n;k++){
   const a=1.5*(k-(n-1)/2);
   for(let j=0;j<4;j++)box(p,j%2?0xa6603d:0x935234,a,.15+j*.148,0,1.49,.142,.08);
   box(p,wood,a,.74,0,1.5,.104,.145);box(p,snow,a,.82,0,1.5,.075,.16);
   box(p,gold,a,.64,.052,1.5,.023,.02);
   const v=a-.75;
   box(p,red,v,.47,0,.13,.94,.18);box(p,gold,v,.88,0,.157,.046,.2);
   oval(p,snow,v,.96,0,.14,.078,.16);
   for(let j=0;j<3;j++)oval(p,snow,a+rand()-.5,.005,.12,rand()*.5+.43,.1+rand()*.2,.2+rand()*.21);
  }
 }
 fence(0,-3.8,0,6);
 for(const side of [-1,1]){
  fence(4.5*side,4.45,-side*half,11);
  const p=at(world,side*3.64,0,0,-side*half);
  for(let j=-1;j<5;j++){
   const a=(3.12*j+1.4)*side;
   box(p,wood,a,1.8,0,.14,3.8,.14);
   box(p,red,a,3.48,.35,.15,.13,.95);
   stroke(p,red,[a,3.05,0],[a,3.48,.55],.045);
   oval(p,snow,a,3.74,0,.16,.11,.15);
   lamp(p,a,3.48,.75,.30);
  }
 }
 function garland(z,h,n){
  let q;
  for(let j=-n;j<=n;j++){
   const k=j/n,x=4.5*k,y=h+1.15*k*k;
   if(q)stroke(world,bronze,q,[x,y,z],.017);
   if(j%2===0)lamp(world,x,y,z,.22+(j%4===0?.045:0));
   else{oval(world,twinkle,x,y-.044,z,.074,.09,.074);gleam(world,x,y-.07,z,.67)}
   q=[x,y,z];
  }
 }
 garland(6.6,3.73,8);garland(2.4,5.25,8);

 // Ridged tiles and upturned, snow-laden eaves are built as separate pieces.
 function roof(p,y,w,d,h){
  const n=Math.ceil(w*5),tile=w/n;
  let previous;
  for(let i=0;i<n;i++){
   const x=(i+.5)*tile-w/2,u=x/(w/2),lift=h*.55*Math.pow(u,6),out=d*(1+.1*u*u);
   const shift=h*.31*Math.pow(u,4);
   const top=[x,y+h+shift,0],edge=[x,y+lift,out];
   const rib=Math.atan2(h+shift-lift,out);
   const length=Math.hypot(out,h+shift-lift);
   box(p,teal,x,(edge[1]+top[1])/2,out*.5,tile+.005,.14,length).rotation.x=rib;
   box(p,snow,x,(edge[1]+top[1])/2+.1,out*.5,tile+.01,.09,length).rotation.x=rib;
   stroke(p,0xe2e7ec,[x,top[1]+.14,0],[x,edge[1]+.14,out],tile*.2);
   const z=out+.014;
   cyl(p,teal,x,edge[1],z,tile*.49,.14).rotation.x=half;
   cyl(p,gold,x,edge[1],z+.075,tile*.2,.016).rotation.x=half;
   if(previous)stroke(p,gold,previous,[x,edge[1]-.12,out-.06],.043);
   previous=[x,edge[1]-.12,out-.06];
  }
  box(p,teal,0,y+h,0,w,.27,.25);box(p,snow,0,y+h+.17,0,w,.13,.29);
  for(const s of [-1,1]){
   const x=s*(w/2-.08);
   stroke(p,teal,[x-s*.55,y+h,.01],[x,y+h+.46,.04],.13);
   oval(p,gold,x,y+h+.51,.04,.116,.14,.116);
   for(let j=0;j<3;j++)oval(p,gold,x-s*.12*j,y+h+.2+.089*(2-j),.29+j*.14,.06,.12,.064);
   stroke(p,teal,[x-s*.47,y+.19*h,d],[x+s*.21,y+.79*h,d*1.12],.11);
  }
  if(y<5){lamp(p,-w*.39,y+.06,d*.79,.28);lamp(p,w*.39,y+.06,d*.79,.28)}
 }
 function arch(x,y,w,h){
  const g=at(world,x,0,-6.8);
  box(g,red,0,y-.05,0,w+.3,.27,.58);
  box(g,teal,0,y-.48,.02,w+.18,.69,.34);
  box(g,red,0,y-.98,.02,w+.3,.27,.42);
  for(const u of [-.21,-.81,-1.09])box(g,gold,0,y+u,.23,w+.24,.048,.045);
  for(let v=-3;v<=3;v++){
   const u=v*w/8;
   box(g,0x356e64,u,y-.52,.206,.37,.37,.08).rotation.z=pi/4;
   box(g,gold,u,y-.52,.266,.235,.235,.059).rotation.z=pi/4;
   box(g,red,u,y-.52,.306,.122,.122,.05).rotation.z=pi/4;
   box(g,teal,u,y+.21,0,.24,.46,.9);
   box(g,red,u,y+.398,.16,.44,.17,1.3);
   box(g,gold,u,y+.03,.43,.12,.14,.08);
  }
  for(const k of [-1,1]){
   const u=k*w/2;
   stroke(g,red,[u,y-2.22,0],[u-k*.92,y-1.11,0],.12);
   stroke(g,gold,[u,y-2.02,.11],[u-k*.82,y-1,.11],.036);
   stroke(g,red,[u,y-.77,0],[u+k*.67,y+.12,0],.093);
   for(let i=1;i<=3;i++)box(g,teal,u-i*.096*k,y-1.76+i*.21,.13,i*.23,.19,.3);
  }
  roof(g,y+.52,w+1.78,1.07,h);
 }
 for(const s of [-1,1])arch(s*3.93,3.98,2.88,.8);
 arch(0,5.08,4.98,1.13);
 for(const x of [-5.37,-2.49,2.49,5.37]){
  const h=Math.abs(x)<4?5.55:4.45;
  cyl(world,red,x,h/2,-6.8,.25,h);
  cyl(world,bronze,x,.325,-6.8,.4,.65);
  for(const y of [.17,.68,.78,h-1.16,h-1.03,h-.33])cyl(world,gold,x,y,-6.8,y<.68?.41:.275,.065);
  for(const dx of [-.105,.105])box(world,0xd9512b,x+dx,h/2,-6.575,.02,h-.6,.029);
  if(h>5)lamp(world,x,h-.87,-6.27,.32);
 }
 const jewel=at(world,0,4.56,-6.35);
 for(const [r,m] of [[.49,gold],[.437,red],[.36,teal]])cyl(jewel,m,0,0,(.5-r)*.5,r,.092).rotation.x=half;
 for(let j=0;j<6;j++){
  const a=at(jewel,0,0,.13);a.rotation.z=j*pi/3;
  box(a,gold,0,.16,0,.028,.29,.036);
  for(const sign of [-1,1])box(a,gold,sign*.044,.195,0,.024,.115,.022).rotation.z=-sign*pi/4;
 }
 // Winter park and the warm windows of the tea shops beyond the boards.
 const amber=flat(0xffcc79);
 function shop(x,z,yaw){
  const p=at(world,x,0,z,yaw);
  box(p,0xdfb57b,0,1.73,-1,7.77,3.46,2);
  box(p,0x313d45,0,3.62,-.3,8.2,.39,3.34);
  box(p,snow,0,3.85,-.3,8.3,.16,3.44);
  box(p,0x456762,0,4.34,-.16,7.86,.34,2.9).rotation.x=.34;
  box(p,snow,0,4.45,-.16,7.88,.31,2.9).rotation.x=.34;
  for(let i=-2;i<=2;i++){
   box(p,wood,i*1.48,1.92,.1,1.42,2.61,.3);box(p,amber,i*1.48,2,.26,1.18,1.99,.1);
   for(let j=-1;j<=1;j++){
    box(p,wood,i*1.48+j*.31,2,.34,.046,2.2,.09);
    box(p,wood,i*1.48,2.36+j*.35,.34,1.27,.053,.08);
   }
   if(i%2===0)lamp(p,i*1.48,3.66,1.48,.315);
  }
 }
 for(const s of [-1,1]){
  for(let j=-1;j<=2;j++)shop(s*13,j*8,-s*half);
  shop(s*8.46,-11.6,0)
 }
 function pine(x,z,h){
  const a=at(world,x,0,z);
  cyl(a,wood,0,.82,0,.16,1.64);
  for(let j=0;j<5;j++){
   const b=.15+j*.143,r=h*(.24-j*.033),y=h*(b+.141),c=h*.34;
   part(a,cone,j<2?0x356263:0x51786f,0,y,0,r,c,r);
   part(a,cone,snow,0,y+.04*h,0,r*.98,c*.93,r*.98).rotation.z=(rand()-.5)*.11;
   for(let k=0;k<4;k++){
    const u=rand()*pi*2;oval(a,snow,r*.66*Math.cos(u),y-.058*h,r*.67*Math.sin(u),r*.29,r*.13,r*.26);
   }
  }
 }
 for(let j=0;j<16;j++)pine((rand()-.5)*39,-15-rand()*12,4+rand()*9);
 for(const s of [-1,1]){
  for(let j=0;j<9;j++)pine(s*(6.12+rand()*1.9),-8.6+j*2.9,3+rand()*4.1);
  for(let j=0;j<27;j++)oval(world,snow,s*(5+rand()*1.32),-.03,-6+j*.73,1.4,.51+rand()*.6,1.65);
 }
 box(world,0xfffcf6,0,-.04,-14.5,50,.12,20);
 for(const s of [-1,1])box(world,snow,s*16.5,-.05,3,23,.12,26);
 // Seats face inward. Local +Z points toward the viewer when the turn ends.
 function bench(side){
  const p=at(world,side*1.94,.014,0,-side*half);
  shadow(p,.07,.009,0,3.35,1.27);
  for(const s of [-1,1]){
   const x=s*.86;
   for(const z of [-.22,.22])box(p,bronze,x,.26,z,.085,.52,.08);
   box(p,bronze,x,.188,0,.085,.064,.61);
   box(p,bronze,x,.78,-.31,.079,.81,.065).rotation.x=-.14;
   box(p,bronze,x,.665,.235,.07,.36,.065);
   box(p,bronze,x,.829,-.02,.11,.08,.642);
   box(p,snow,x,.89,-.02,.125,.061,.65);
   part(p,torus,bronze,x,.682,.14,.115,.126,.11).rotation.y=half;
   for(let j=0;j<7;j++)oval(p,snow,x*.85+rand()*.25*s,.54,-.27+.54*rand(),.14,.058,.13);
  }
  for(let k=0;k<4;k++){
   const z=-.21+k*.147,y=.63+k*.162;
   box(p,k%2?0xa35d37:0xb76e43,0,.487,z,2.38,.078,.135);
   box(p,k%2?0xb76e43:0x995032,0,y,-.286-k*.023,2.38,.143,.08).rotation.x=-.14;
   for(const s of [-1,1])cyl(p,gold,.857*s,y,-.242-k*.023,.017,.024).rotation.x=half;
   for(let j=0;j<8;j++){
    const pos=(rand()-.5)*1.83;
    box(p,0x8e5039,pos,y+rand()*.125-.065,-.246-k*.023,.12+.28*rand(),.004,.003);
   }
  }
  for(let j=0;j<24;j++)oval(p,snow,-1.105+j*.096,1.197,-.36,.154,.054+rand()*.043,.088);
  for(const s of [-1,1]){
   oval(p,snow,s*1.3,.02,-.18,.54,.27,.51);
   oval(p,snow,s*1.04,.014,.14,.24,.17,.22);
  }
  return p
 }
 // Warm winter sun and a line of hills, visible through the arch.
 const sunDisc=flat(0xfff9cd);
 oval(world,sunDisc,-11,11.9,-25,1.24,1.24,1.24);
 gleam(world,-10.65,11.8,-24,18);
 for(let i=0;i<18;i++){
  const h=12+9*rand(),x=-49+i*5.87;
  oval(world,i%2?0x7890a0:0x9eb7c0,x,-2,-37-rand()*12,7,h,4);
 }
 for(let i=0;i<14;i++){
  const sign=i%2?1:-1,z=-20+i*1.14;
  oval(world,0xd1e4ed,sign*(3+rand()*2.2),.057,z,2.4,.51+rand()*.45,1.6);
 }
 for(let i=0;i<9;i++){
  const dist=i*1.28;
  box(world,0xddb99b,0,.044,-5.12-dist,3.2-dist*.21,.02,1.0);
 }
 for(const s of [-1,1]){
  for(let i=0;i<6;i++){
   const x=s*(1.9-.18*i),z=-7.55-i*1.61;
   box(world,red,x,.62,z,.086,1.2,.086);
   box(world,bronze,x,1.26,z,.55,.09,.55);
   box(world,snow,x,1.35,z,.51,.11,.52);
   box(world,amber,x,1.03,z,.31,.38,.31);
   gleam(world,x,1.03,z+.22,1.36);
   shadow(world,x+.43,.073,z-.26,2.2,.69)
  }
  shadow(world,s*2.9,.075,-7,4.6,2.9);
 }
 const left=bench(-1),right=bench(1);
 shadow(left,0,.532,0,1.12,.85);
 const bag=at(left,0,.548,0,-.23);
 const blue=0x235594,denim=0x193961,leather=0xae6734;
 const fabric=0x3872ba;
 part(bag,torus,leather,0,.741,0,.124,.088,.183);
 for(const u of [-1,1]){
  part(bag,torus,denim,u*.24,.365,-.072,.124,.319,.347).rotation.z=u*.4;
  oval(bag,denim,u*.316,.216,.018,.105,.177,.146);
 }
 cyl(bag,blue,0,.253,0,.359,.51,.19);
 oval(bag,blue,0,.504,0,.359,.264,.19);
 cyl(bag,denim,0,.028,0,.362,.078,.202);
 for(const u of [-1,1])box(bag,leather,u*.22,.452,.154,.042,.502,.041);
 oval(bag,fabric,0,.473,.116,.335,.203,.109);
 oval(bag,fabric,0,.21,.169,.259,.18,.091);
 box(bag,gold,0,.264,.263,.406,.011,.013);
 box(bag,leather,.141,.231,.267,.029,.076,.018);
 box(bag,leather,0,.517,.229,.101,.101,.011).rotation.z=pi/4;
 for(const u of [-1,1])box(bag,denim,.016*u,.517,.239,.009,.05,.009);
 shadow(right,0,.533,.02,1.05,.74);
 const glove=at(right,0,.572,.153,.03);
 glove.rotation.order='YXZ';glove.rotation.x=-.605;glove.rotation.z=.36;
 const wool=0xc31c20,ivory=0xffeed3;
 oval(glove,wool,0,.386,0,.213,.314,.09);
 cyl(glove,wool,0,.224,0,.167,.224,.081);
 oval(glove,wool,.205,.317,0,.089,.164,.081).rotation.z=-.49;
 cyl(glove,ivory,0,.089,0,.18,.154,.104);
 for(let i=0;i<32;i++){
  const u=i*pi/16;cyl(glove,ivory,.172*Math.sin(u),.09,.1*Math.cos(u),.021,.151)
 }
 for(let j=0;j<6;j++){
  const star=at(glove,0,.433,.095);star.rotation.z=j*pi/3;
  box(star,ivory,0,.078,0,.012,.151,.01);
  for(const s of [-1,1])box(star,ivory,s*.022,.095,0,.011,.056,.011).rotation.z=-s*.85;
  oval(star,ivory,0,.156,0,.012,.012,.011);
 }

 // Batch the park by shape. Lamp strings keep their pivots. A mirrored pass below
 // translucent, scored ice gives real parallax in the reflection on the approach.
 const opaque=mat(0xffffff),batches=[];
 const reflected=new T.Group();reflected.scale.y=-1;scene.add(reflected);
 world.updateMatrixWorld();
 world.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return;
  const shared=o.material.isMeshLambertMaterial?opaque:o.material;
  const id=o.geometry.id+'/'+shared.id;
  if(!fixed.has(id))fixed.set(id,[]);
  fixed.get(id).push(o);
 });
 for(const desks of fixed.values()){
  const first=desks[0],classic=first.material.isMeshLambertMaterial;
  const mesh=new T.InstancedMesh(first.geometry,classic?opaque:first.material,desks.length),pending=[];
  desks.forEach((item,i)=>{
   mesh.setMatrixAt(i,item.matrixWorld);
   if(classic)mesh.setColorAt(i,item.material.color);
   if(bulbs.some(([a])=>item.parent===a))pending.push([item.parent,item.matrix,i]);
   item.removeFromParent()
  });
  mesh.frustumCulled=false;scene.add(mesh);resources.add(mesh);
  const mirror=new T.InstancedMesh(mesh.geometry,mesh.material,mesh.count);
  mirror.instanceMatrix=mesh.instanceMatrix;mirror.instanceColor=mesh.instanceColor;
  mirror.frustumCulled=false;reflected.add(mirror);resources.add(mirror);
  if(pending.length)batches.push([mesh,pending])
 }
 fixed.clear();
 const temp=new T.Matrix4();
 const mist=paint(64,64,c=>{
  const g=c.createRadialGradient(32,32,1,32,32,31);
  g.addColorStop(0,'#fff');g.addColorStop(.52,'#fffffff2');g.addColorStop(1,'#ffffff00');
  c.fillStyle=g;c.fillRect(0,0,64,64)
 });
 const points=new Float32Array(2100);
 for(let i=0;i<points.length;i+=3){
  points[i]=rand()*16-8;points[i+1]=rand()*8;points[i+2]=rand()*22-10
 }
 const flakes=new T.BufferGeometry();
 flakes.setAttribute('position',new T.BufferAttribute(points,3));
 const spark=new T.PointsMaterial({map:mist,transparent:true,size:.042,opacity:.91,depthWrite:false});
 resources.add(flakes);resources.add(spark);
 const snowFall=new T.Points(flakes,spark);snowFall.frustumCulled=false;scene.add(snowFall);
 let budget=965000,slow=0;
 function resize(){
  const w=Math.max(container.clientWidth,1),h=Math.max(container.clientHeight||w/1.5,1);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2,Math.sqrt(budget/(w*h))));
  renderer.setSize(w,h,false);eye.aspect=w/h;
  eye.fov=Math.max(61,2*Math.atan(.7/eye.aspect)*180/pi);eye.updateProjectionMatrix();
  if(!raf)draw(performance.now())
 }
 function draw(now){
  raf=0;
  if(!live||fallback)return;
  const reduced=motion.matches;
  const dt=then?Math.min(.13,(now-then)/1000):0;
  then=now;t+=dt;
  let bob=0,gliding=0,bank=0;
  if(move){
   const f=move,a=reduced?1:Math.min(1,Math.max(0,(now-f.start)/f.dur));
   const k=a*a*(3-2*a);
   [z,heading,pitch]=f.from.map((v,i)=>v+(f.to[i]-v)*k);
   if(f.from[0]!==f.to[0]){
    const gain=Math.sin(pi*a);
    gliding=gain*Math.sin(4*pi*a);
    bob=gain*Math.cos(8*pi*a)*.024
   }else bank=(f.to[1]-f.from[1])*.01*Math.sin(2*pi*a);
   if(a===1){move=null;f.resolve(true)}
  }
  eye.position.set(gliding*.14,1.495+bob,z);
  eye.rotation.set(pitch,heading,gliding*.024+bank,'YXZ');
  if(!reduced){
   for(const [a,offset] of bulbs){
    a.rotation.z=.048*Math.sin(t*1.52+offset);a.updateMatrixWorld(true)
   }
   for(const [mesh,items] of batches){
    for(const [a,local,i] of items)mesh.setMatrixAt(i,temp.multiplyMatrices(a.matrixWorld,local));
    mesh.instanceMatrix.needsUpdate=true
   }
   for(let i=0;i<points.length;i+=3){
    points[i]+=.087*dt*Math.cos(points[i+2]+t);
    points[i+1]-=(.31+.087*(i%6))*dt;
    if(points[i+1]<0)points[i+1]=8
   }
   flakes.attributes.position.needsUpdate=true;
  }
  renderer.render(scene,eye);
  if(!reduced){
   if(dt>.065&&budget>320000&&++slow>=9){budget=Math.floor(budget*.55);slow=0;raf=requestAnimationFrame(draw);resize();return}
   raf=requestAnimationFrame(draw)
  }
 }
 function preventLoss(e){
  e.preventDefault();
  if(!live)return;
  if(move){move.resolve(true);move=null}
  release();still()
 }
 function animate(){if(!raf)draw(performance.now())}
 release=()=>{
  canvas.removeEventListener('webglcontextlost',preventLoss);
  observer?.disconnect();window.removeEventListener('resize',resize);
  motion.removeEventListener?.('change',animate);
  cancelAnimationFrame(raf);
  for(const a of [...maps,...mats.values(),...resources])a.dispose();
  renderer.dispose();renderer.forceContextLoss();canvas.remove();release=null
 };
 canvas.addEventListener('webglcontextlost',preventLoss);
 container.append(canvas);
 motion.addEventListener?.('change',animate);
 if(window.ResizeObserver){observer=new ResizeObserver(resize);observer.observe(container)}
 else window.addEventListener('resize',resize);
 resize();
 return api;
};
