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
  if(view===dir&&dir!=='straight'&&!move)return Promise.resolve(true);
  view=dir;
  if(fallback){
   const old=fallback.src;
   still();
   if(old!==fallback.src&&!motion.matches)fallback.animate?.([{opacity:.55},{opacity:1}],{duration:280});
   return Promise.resolve(true)
  }
  if(move)move.resolve(false);
  if(!raf)then=0;
  return new Promise(resolve=>{
   const yaw=dir==='straight'?0:dir==='left'?half:-half;
   const dur=dir==='straight'?3250:Math.abs(yaw-heading)>2?2910:2120;
   move={from:[z,heading,pitch,lean,reach],to:[0,yaw,yaw?.027:.252,dir==='right'?1:0,dir==='left'?1:0],resolve,start:performance.now(),dur};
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
 let seed=341,heading=0,pitch=.057,z=10,then=0,t=0,lean=0,reach=0;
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
 // Tiers of individually tilted, snow-laden boughs, shared across the park.
 function branchGeom(cover){
  const pos=[],idx=[],rows=7,cols=5;
  for(let j=0;j<=rows;j++){
   const k=j/rows;
   const radius=[.26,.70,.99,.83,.68,.39,.22,.02][j];
   const bend=.34*(1-k)**2-.13*k+.12*k**5;
   for(let i=0;i<=cols;i++){
    const a=2*pi*i/cols;
    const drift=.022*Math.sin(5.1*j+i*.785)*Math.sin(3.142*k);
    pos.push((.3*radius+drift)*Math.sin(a),bend+(cover?.071*radius+.02:0)+(.13*radius+drift)*Math.cos(a),
     k*(cover?.966:1)+.04*Math.sin(4*k)+.03*Math.sin(a)*Math.sin(k*3.14));
    const l=j*(cols+1)+i,r=l+cols+1;
    if(j<rows&&i<cols)idx.push(l,r,l+1,r,r+1,l+1)
   }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  resources.add(g);return g
 }
 const twig=branchGeom(false),frost=branchGeom(true);
 function pine(x,z,h){
  const tree=at(world,x,0,z,rand()*pi*2);
  cyl(tree,0x684943,0,h*.457,0,h*.013,h*.914);
  const height=h*(.12+rand()*.05),r=h*(.185+rand()*.06);
  part(tree,cone,0x35615c,0,h*.868,0,r*.17,h*.21,r*.17);
  part(tree,cone,0xe3edf8,0,h*.902,0,r*.162,h*.192,r*.162);
  for(let j=0;j<9;j++){
   const span=r*(1-j*.086),n=(z<-14?6:9)-Math.floor(j*.39);
   const shift=rand()*2*pi;
   for(let i=0;i<n;i++){
    const ang=2*pi*(i+.1*rand())/n+shift;
    const arm=at(tree,0,height+h*(j*.086+.035*rand()),0,ang);
    arm.rotation.order='YXZ'; arm.rotation.x=.22*rand()-.08-j*j*.01;
    arm.rotation.z=rand()*.24-.12;
    const s=span*(.77+.34*rand());
    part(arm,twig,[0x174c46,0x24574e,0x34615d][Math.floor(rand()*3)],0,0,0,s*1.51,s,s);
    if(rand()>.16||j>=6)part(arm,frost,rand()>.42?0xe7eefb:0xf9fafa,0,.022*s,0,s*1.38,s*1.18,s)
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
 // Side-lit cedar boards. The grain, nail holes, and dusting are anchored to the planks.
 const cedar=[];
 for(let k=0;k<4;k++){
  const map=paint(2048,144,(c,w,h)=>{
   grad(c,h,[[0,'#5d332a'],[.015,'#9b5b40'],[.09,'#b9744b'],[.52,k%2?'#a5623f':'#9a583b'],[.965,'#b66f46'],[.98,'#dc9f61'],[1,'#804732']]);
   c.fillRect(0,0,w,h);
   const cx=w*(.4+rand()*.21),cy=h*(.12+rand()*.78);
   for(let j=0;j<1750;j++){
    const y=rand()*h,x=rand()*w-198;
    c.lineWidth=.25+rand()**3*3.1;c.lineCap='round';
    c.strokeStyle=['#4924292b','#68292341','#fedf9127','#ee986420','#4a1f1f30','#ebbc8735'][Math.floor(rand()*6)];
    let length=15+rand()**2*650;
    c.beginPath();
    for(let n=0;n<length;n+=6){
     let a=x+n,d=Math.hypot((a-cx)*.28,(y-cy)*1.3);
     c.lineTo(a,y+Math.sin(y*.19+a*.024)*1.4+Math.sin(a*.008+y*.11)*2+(y-cy)*.95*Math.exp(-d*d*.0015))
    }
    c.stroke()
   }
   for(let n=0;n<6;n++){
    c.strokeStyle='#4517196e';c.lineWidth=.7+rand()*1.7;c.beginPath();c.ellipse(cx,cy,6+n*6,1+n*1.35,.04,0,2*pi);c.stroke()
   }
   flecks(c,w,h,24000);
   for(let i=0;i<800;i++){
    const x=w*(.34+rand()*.32),y=h*rand();
    if(rand()<(1-Math.abs(x-w*.5)/310)*.52)continue;
    const r=rand()**3*1.9+.3;
    c.fillStyle='#563a3652';c.beginPath();c.arc(x+1.4,y+1.2,r,0,2*pi);c.fill();
    c.fillStyle=rand()<.48?'#fff9eede':'#c3d6e0d9';c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
   }
   const band=c.createLinearGradient(w*.3,0,w*.7,h);
   for(const [a,b] of [[0,'#34284d77'],[.27,'#40305657'],[.37,'#dc914718'],[.48,'#ffd99134'],[.7,'#efaf5918'],[.8,'#37245248'],[1,'#3f2a4c88']])band.addColorStop(a,b);
   c.fillStyle=band;c.fillRect(0,0,w,h)
  });
  cedar.push(painted(map))
 }
 const powderMap=paint(384,384,(c,w,h)=>{
  c.fillStyle='#deebfc';c.fillRect(0,0,w,h);
  c.globalAlpha=.46;flecks(c,w,h,26600)
 });
 powderMap.wrapS=powderMap.wrapT=T.RepeatWrapping;
 const powder=painted(powderMap,{side:T.DoubleSide});
 // A continuous surface of light snow. Leave the edges of each plank exposed
 // under the mitten and pile snow up against the back rail.
 function drift(p,sign){
  const n=218,m=10,pts=[],uv=[],tri=[];
  for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){
   const s=i/n-.5,x=.53*s+7.24*s*s*s;
   const start=sign===1?.223:.204;
   const u=x*sign;
   const edge=start+.017*Math.sin(16*u)+.009*Math.sin(48*u)+.004*Math.sin(100*u)+.0015*Math.sin(293*u)-.043*Math.sin(6*u+2)-.08*Math.min(Math.abs(x),.93);
   const z=sign*(Math.min(edge,.274)*(1-j/m)+.286*j/m);
   const d=(j/m)**.58;
   const y=.526+.00075*rand()+d*(.026+.009*Math.sin(45*z+u*5)+.006*Math.sin(24*u+z*13)+.003*Math.cos(95*u+z*35));
   pts.push(x,y,z);uv.push(x*3,z*3);
   if(i<n&&j<m){
    const l=i*(m+1)+j,r=l+m+1;
    if(sign>0)tri.push(l,l+1,r,r,l+1,r+1);else tri.push(l,r,l+1,l+1,r,r+1)
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals();resources.add(g);part(p,g,powder,0,0,0,1,1,1)
 }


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
   box(p,cedar[k],0,.487,z,2.38,.078,.143);
   box(p,cedar[3-k],0,y,-.286-k*.023,2.38,.143,.08).rotation.x=-.14;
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
  drift(p,1);drift(p,-1);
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
 const left=bench(-1);bench(1);
 shadow(left,0,.532,0,1.12,.85);
 // Soft denim satchel with a rounded front pocket and fabric piping.
 const bag=at(left,0,.528,.01,-.19);
 const denimWeave=paint(512,512,(c,w,h)=>{
  c.fillStyle='#445883';c.fillRect(0,0,w,h);
  c.lineWidth=.9;
  for(let n=-w;n<w;n+=2.5){
   c.strokeStyle=rand()<.25?'#19244691':'#8fa2cd99';
   c.beginPath();c.moveTo(n,0);c.lineTo(n+w,h);c.stroke()
  }
  for(let i=0;i<270;i++){
   const x=rand()*w,y=rand()*h;
   const shade=c.createRadialGradient(x,y,0,x,y,10+rand()**3*120);
   shade.addColorStop(0,i%3?'#12203f46':'#e4faff34');shade.addColorStop(1,'#1b2c5400');
   c.fillStyle=shade;c.fillRect(x-130,y-130,260,260)
  }
  flecks(c,w,h,52000);
  for(let i=0;i<44;i++){
   const x=rand()*w,y=rand()*h,r=rand()**4*3+.4;
   c.fillStyle='#fff9ede0';c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()
  }
 });
 const denim=painted(denimWeave),trim=0xe6b784,brass=0xffbc50;
 function cord(points,r,color,closed=false){
  const path=new T.CatmullRomCurve3(points.map(q=>new T.Vector3(...q)),closed);
  const g=new T.TubeGeometry(path,Math.max(28,points.length),r,7,closed);
  resources.add(g);part(bag,g,color,0,0,0,1,1,1)
 }
 function satchel(x,y,z,w,h,d,p,taper,border){
  const v=[],uv=[],tri=[],rim=[],n=60;
  const root=a=>Math.sign(a)*Math.pow(Math.abs(a),p);
  const ring=[[-1,.1],[-.98,.8],[-.82,.964],[-.55,1],[.48,1],[.72,.97],[.87,.929],[.94,.885],[.983,.696],[1,.284],[1.005,.001]];
  ring.forEach(([depth,f],j)=>{
   for(let i=0;i<=n;i++){
    const a=pi*2*i/n,uy=f*root(Math.cos(a)),ux=f*root(Math.sin(a))*(1-uy*taper);
    const xyz=[x+ux*w,y+uy*h,z+depth*d];
    v.push(...xyz);uv.push(.5+.413*ux+depth*.053,.5+uy*.46+depth*.031);
    if(j===6&&i<n)rim.push(xyz);
    if(i<n&&j<ring.length-1){
     let l=j*(n+1)+i,r=l+n+1;tri.push(l,r,l+1,r,r+1,l+1)
    }
   }
  });
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(tri);g.computeVertexNormals();resources.add(g);part(bag,g,denim,0,0,0,1,1,1);
  if(border)cord(rim,.0033,trim,true)
 }
 satchel(0,.222,0,.185,.222,.103,.58,.178,true);
 satchel(0,.139,.10,.146,.114,.05,.334,.036,true);
 for(const side of [-1,1]){

  const draw=(pts,r,col)=>cord(pts.map(([x,y,z])=>[x*side,y,z]),r,col);
  draw([[.056,.401,-.079],[.103,.46,-.105],[.15,.42,-.151],[.222,.208,-.135]],.022,denim);
  draw([[.222,.214,-.135],[.268,.038,-.135],[.259,.019,-.017],[.159,.053,-.011]],.016,trim);
  box(bag,brass,.222*side,.211,-.127,.059,.025,.048).rotation.z=side*.21;
  satchel(.18*side,.116,-.002,.048,.108,.073,.77,.1,false);
  draw([[.151,.189,.04],[.192,.191,.056],[.225,.187,.007],[.196,.186,-.049]],.006,trim)
 }
 cord([[-.05,.427,-.019],[-.043,.493,-.026],[0,.512,-.033],[.043,.493,-.026],[.05,.427,-.019]],.013,trim);
 cord([[-.13,.205,.135],[-.096,.206,.149],[0,.206,.15],[.096,.206,.149],[.13,.205,.135]],.005,trim);
 for(let i=-22;i<23;i++){
  const x=i*.0053;
  box(bag,brass,x,.206,.154-.012*(x/.125)**6,.003,.006,.003)
 }
 part(bag,torus,brass,-.102,.181,.159,.007,.023,.013);
 box(bag,brass,-.102,.205,.157,.016,.013,.012);
 for(let i=0;i<38;i++){
  const x=(rand()-.5)*.216;
  oval(bag,powder,x,.253-rand()*.002,.105+rand()*.023,.006+rand()*.01,.001+rand()*.004,.009)
 }

 // The wrist, thumb and palm are lofts in metres. The knit follows each curved surface.
 const woolGroup=at(scene,1.94,.014,0,-half);
 const glove=at(woolGroup,-.008,.5261,.036,1.04);
 function painted(map,opts={}){
  const m=new T.MeshLambertMaterial({map,...opts});resources.add(m);
  map.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return m
 }
 function flecks(c,w,h,n){
  for(let i=0;i<n;i++){
   c.fillStyle=i%3?'#fff5ce2a':'#31192c30';
   c.fillRect(rand()*w,rand()*h,rand()*2.2+.2,rand()*2.2+.2)
  }
 }
 function thread(red){
  const pitch=24,cols=32,rows=32;
  const tex=paint(cols*pitch,rows*pitch,(c,w,h)=>{
   c.fillStyle=red?'#841025':'#b38969';c.fillRect(0,0,w,h);
   c.lineCap='round';
   const colors=red?['#6d0f1f','#a41426','#ce1c2b','#ed3640','#ff7453']:['#916754','#b49672','#d2b88e','#f2d5a5','#fff5d5'];
   for(let j=-1;j<rows+1;j++)for(let i=-1;i<=cols;i++){
    const x=i*pitch,y=j*pitch,skew=rand()-.5;
    for(const dir of [-1,1]){
     c.save();c.translate(x+pitch/2,y);c.scale(dir,1);
     c.globalAlpha=.87+.13*rand();
     for(let k=0;k<5;k++){
      c.lineWidth=[14,11,8,4,1.4][k];c.strokeStyle=colors[k];
      const off=skew+k*.38;
      c.beginPath();c.moveTo(1+off,23);c.bezierCurveTo(8+off,18,8+off,13,9+off,3);c.stroke()
     }
     c.restore()
    }
   }
   for(let i=0;i<14400;i++){
    c.strokeStyle=i%2?'#ffffdd38':'#4c132331';c.lineWidth=.9;
    let x=rand()*w,y=rand()*h;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+rand()*4-2,y-3,x+rand()*8-4,y-8);c.stroke()
   }
   flecks(c,w,h,52000)
  });
  tex.wrapS=tex.wrapT=T.RepeatWrapping;
  return painted(tex,{side:T.DoubleSide})
 }
 const knit=thread(true),rib=thread(false);
 const shape=(rows)=>rows.map(([z,w,h,c])=>({z,w,h,c}));
 const palm=shape([[-.146,.001,.001,.024],[-.144,.017,.007,.024],[-.138,.033,.014,.024],[-.126,.049,.019,.024],[-.11,.06,.021,.024],[-.093,.065,.022,.024],[-.055,.066,.023,.024],[-.029,.065,.023,.024],[.01,.062,.022,.023],[.042,.059,.02,.021],[.075,.056,.018,.02],[.092,.054,.017,.02]]);
 function section(form,z){
  const i=z>=form[form.length-1].z?form.length-1:Math.max(1,form.findIndex(r=>r.z>=z));
  const a=form[i-1],b=form[i],k=(z-a.z)/(b.z-a.z);
  return [a.w+k*(b.w-a.w),a.h+k*(b.h-a.h),a.c+k*(b.c-a.c)]
 }
 function loft(node,form,m,cols,spacing,flute=0){
  const v=[],uv=[],tri=[],count=flute?160:72;
  form.forEach(({z,w,h,c},j)=>{
   for(let i=0;i<=count;i++){
    const u=i/count,a=2*pi*u-pi,k=Math.cos(a),q=Math.sin(a);
    const rr=flute*Math.cos(cols*2*pi*u);
    const wavy=.00052*Math.sin(5.5*a+z*85)*Math.sin(14*a-z*12);
    const x=(w+rr)*q,y=c+(h+wavy+rr)*k;
    v.push(x,y,z);
    uv.push(u*cols/32,(.16-z)/spacing/32);
    if(i<count&&j<form.length-1){
     let l=j*(count+1)+i,r=l+count+1;tri.push(l,r,l+1,r,r+1,l+1)
    }
   }
  });
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(tri);g.computeVertexNormals();resources.add(g);
  return part(node,g,m,0,0,0,1,1,1)
 }
 loft(glove,palm,knit,46,.0066,0);
 const thumb=at(glove,.046,.001,.017,-.68);
 loft(thumb,shape([[-.101,.001,.001,.02],[-.1,.008,.006,.02],[-.095,.015,.013,.02],[-.082,.021,.018,.02],[-.06,.023,.018,.02],[-.022,.026,.019,.02],[.009,.025,.018,.02],[.03,.013,.01,.02]]),knit,18,.0066);
 loft(glove,shape([[.065,.055,.018,.023],[.067,.061,.021,.023],[.07,.062,.022,.023],[.076,.061,.021,.023],[.087,.06,.021,.023],[.113,.061,.022,.023],[.126,.062,.022,.023],[.131,.061,.02,.023],[.133,.059,.019,.023],[.134,.05,.011,.023],[.132,.047,.009,.023],[.122,.046,.008,.023],[.111,.042,.006,.023]]),rib,30,.0052,.00135);
 oval(glove,0x56352c,0,.023,.113,.048,.009,.012);
 function handY(x,z){const [w,h,c]=section(palm,z);return c+h*Math.sqrt(Math.max(0,1-x*x/(w*w)))+.001}
 // Each branch of the embroidery follows the curve of the palm.
 const stitches=[],dots=[];
 function stitch(x0,z0,x1,z1){
  const a=new T.Vector3(x0,handY(x0,z0),z0),b=new T.Vector3(x1,handY(x1,z1),z1);
  const delta=b.clone().sub(a),orientation=new T.Quaternion().setFromUnitVectors(up,delta.clone().normalize());
  stitches.push(new T.Matrix4().compose(a.clone().lerp(b,.5),orientation,new T.Vector3(.00195,delta.length()+.00065,.00195)));
  dots.push(new T.Matrix4().makeScale(.0021,.00198,.0021).setPosition(b))
 }
 for(let i=0;i<6;i++){
  const a=i*pi/3+.06,ax=Math.sin(a),az=Math.cos(a);
  for(let k=0;k<8;k++)stitch(ax*.006*k,-.045+az*.006*k,ax*.006*(k+1),-.045+az*.006*(k+1));
  for(let j of [.017,.032])for(const side of [-1,1]){
   const x=ax*j,z=-.045+az*j;
   for(let k=0;k<3;k++){
    const dx=(ax+az*side)*.00345,dz=(az-ax*side)*.00345;stitch(x+dx*k,z+dz*k,x+dx*(k+1),z+dz*(k+1))
   }
  }
 }
 for(const [array,g] of [[stitches,barrel],[dots,ball]]){
  const mesh=new T.InstancedMesh(g,mat(0xffefd0),array.length);
  array.forEach((m,i)=>mesh.setMatrixAt(i,m));glove.add(mesh);resources.add(mesh)
 }
 const shadeContact=paint(192,256,(c,w,h)=>{
  const grad=c.createRadialGradient(96,128,12,96,128,94);
  grad.addColorStop(0,'#1b0c1bfa');grad.addColorStop(.63,'#301025be');grad.addColorStop(.82,'#35152367');grad.addColorStop(1,'#35152300');
  c.translate(0,-48);c.scale(1,1.38);c.fillStyle=grad;c.fillRect(0,0,192,226)
 });
 const darkness=new T.MeshBasicMaterial({map:shadeContact,transparent:true,opacity:.73,depthWrite:false});resources.add(darkness);
 function contact(p,x,y,z,w,d){
  const a=part(p,patch,darkness,x,y,z,w,d,1);a.rotation.x=-half;a.renderOrder=2;
 }
 contact(bag,.007,.0008,.029,.67,.442);
 contact(bag,-.027,.001,.038,.49,.395);
 contact(glove,.008,.001,-.034,.19,.33);
 contact(glove,.008,.001,.085,.177,.176);
 contact(thumb,.002,.0004,-.052,.09,.16);
 contact(glove,.028,.0008,-.012,.166,.376);


 // Batch the park by shape. Lamp strings keep their pivots. A mirrored pass below
 // translucent, scored ice gives real parallax in the reflection on the approach.
 const opaque=mat(0xffffff),batches=[];
 const reflected=new T.Group();reflected.scale.y=-1;scene.add(reflected);
 world.updateMatrixWorld();
 world.traverse(o=>{
  if(!o.isMesh||o.material.transparent)return;
  const shared=o.material.isMeshLambertMaterial&&!o.material.map?opaque:o.material;
  const id=o.geometry.id+'/'+shared.id;
  if(!fixed.has(id))fixed.set(id,[]);
  fixed.get(id).push(o);
 });
 for(const desks of fixed.values()){
  const first=desks[0],classic=first.material.isMeshLambertMaterial&&!first.material.map;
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
   const smooth=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x)};
   const swap=f.from[3]||f.from[4],start=swap ? .20 : 0;
   const pan=smooth((a-start)/(.66-start));
   const rise=1-smooth(a/.33),closer=smooth((a-(swap ? .54 : .41))/(swap ? .46 : .59));
   z=f.from[0]+(f.to[0]-f.from[0])*k;
   heading=f.from[1]+(f.to[1]-f.from[1])*pan;
   pitch=f.from[2]+(f.to[2]-f.from[2])*(f.to[1]?pan:k);
   lean=f.from[3]*rise+f.to[3]*closer;
   reach=f.from[4]*rise+f.to[4]*closer;
   if(f.from[0]!==f.to[0]){
    const gain=Math.sin(pi*a);
    gliding=gain*Math.sin(4*pi*a);
    bob=gain*Math.cos(8*pi*a)*.024
   }else bank=(f.to[1]-f.from[1])*.01*Math.sin(2*pi*a);
   if(a===1){move=null;f.resolve(true)}
  }
  const x=1.543*lean-.94*reach,y=1.495+bob-.468*lean-.277*reach;
  eye.position.set(gliding*.14+x,y,z);
  const tilt=heading<0?Math.atan2(y-.569,1.91-x):Math.atan2(y-.803,1.94+x);
  const look=lean+reach;
  eye.fov=Math.max(61,2*Math.atan(.7/eye.aspect)*180/pi)-27*lean-19*reach;eye.updateProjectionMatrix();
  eye.rotation.set(pitch*(1-look)-tilt*look,heading,gliding*.024+bank,'YXZ');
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
  spark.size=.042-.031*lean;
  reflected.visible=look<.82; snowFall.visible=look<.93;
  renderer.render(scene,eye);
  // Stop drawing when the camera is resting over either bench. The next step,
  // resize or motion preference change will request a frame.
  if(!reduced&&(look<1||move)){
   if(dt>.065&&budget>425000&&++slow>=9){budget=Math.floor(budget*.55);slow=0;raf=requestAnimationFrame(draw);resize();return}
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
