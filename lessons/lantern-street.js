/* The camera travels the same T-junction as the lesson map. World units are metres. */
window.winterStreet = function(host, url) {
 const T=window.THREE, pi=Math.PI, half=pi/2;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(61,1,.08,85), canvas=renderer.domElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let live=true,active=0,raf,prev=0,t=0,yaw=0,tilt=0,side=0,z=15.8,point=null,tour=null,drag=null,dir=0;
 const loader=new T.TextureLoader(), maps={}, mats={}, meshes=new Set(), lamps=[],draws=[],pending=[];
 let seed=217;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function tex(name){
  if(maps[name])return maps[name];
  let res,rej;pending.push(new Promise((resolve,reject)=>{res=resolve;rej=reject}));
  const map=loader.load(url(name+'.webp'),res,undefined,rej);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=Math.min(8,renderer.capabilities.getMaxAnisotropy());maps[name]=map;return map
 }
 function mat(color,map=''){
  const id=color+map;
  return mats[id]||=new T.MeshBasicMaterial(map?{color,map:tex(map)}:{color})
 }
 const white=0xffffff,plane=new T.PlaneGeometry(1,1),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,16,10),rod=new T.CylinderGeometry(1,1,1,8);
 function add(parent,geo,m,x,y,z,w=1,h=1,d=1){
  const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
 }
 function group(x,y,z,a=0,parent=scene){
  let g=new T.Group();g.position.set(x,y,z);g.rotation.y=a;parent.add(g);return g
 }
 function paint(w,h,fn){
  const c=document.createElement('canvas');c.width=w;c.height=h;fn(c.getContext('2d'),w,h);
  const a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;return a
 }
 const tmp=new T.Matrix4();
 const sky=paint(1200,768,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,0,h);['#14223f','#192d57','#435883','#797ea8','#ffb591'].forEach((col,i)=>grad.addColorStop(i*.25,col));
  c.fillStyle=grad;c.fillRect(0,0,w,h);
  for(let i=0;i<5800;i++){c.fillStyle=rnd()>.5?'#13133010':'#ccd6fd0c';c.fillRect(rnd()*w,rnd()*h,2+rnd()*14,rnd()*6)}
  for(let i=0;i<370;i++){c.beginPath();c.arc(w*rnd(),h*rnd(),rnd()*1.45,0,2*pi);c.fillStyle='#ffeddecc';c.fill()}
 });
 scene.background=sky;scene.fog=new T.FogExp2(0x9589ae,.029);
 const glow=paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64);
  ['#ffd987fa','#ffac5270','#ff803420','#fa763000'].forEach((s,i)=>g.addColorStop([0,.27,.54,1][i],s));
  c.fillStyle=g;c.fillRect(0,0,128,128)
 });
 const lampSkin=paint(512,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);
  ['#66102a','#df2813','#ff7437','#ffbd5b','#fc5425','#d3231b','#530920'].forEach((s,i)=>g.addColorStop(i/6,s));
  c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let i=0;i<w;i+=16){c.fillStyle='#ffab3766';c.fillRect(i,0,1.3,h);c.fillStyle='#7d1a1835';c.fillRect(i+2,0,2,h)}
  for(const y of [65,71,186,192]){c.fillStyle='#ffd477bc';c.fillRect(0,y,w,2)}
  for(let i=0;i<5500;i++){c.fillStyle=rnd()>.5?'#ffd8803a':'#bc24162a';c.fillRect(rnd()*w,rnd()*h,3,2)}
 });
 const bulb=new T.MeshBasicMaterial({map:lampSkin}), gold=mat(0xffbc47),copper=mat(0x52293a);
 const halo=new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,opacity:.57,depthWrite:false,transparent:true});
 function aura(g,x,y,z,r){
  const a=new T.Sprite(halo);g.add(a);a.position.set(x,y,z);a.scale.set(r,r,1)
 }
 function lantern(g,x,y,z,r){
  const f=group(x,y,z,0,g);f.scale.setScalar(r);
  add(f,rod,copper,0,-.6,0,.03,1.2,.03);
  add(f,ball,bulb,0,-1.77,0,1,.94,1);
  add(f,rod,gold,0,-.88,0,.44,.17,.44);
  add(f,rod,gold,0,-2.67,0,.38,.16,.38);
  add(f,rod,mat(0xc32915),0,-3.15,0,.097,.94,.097);
  aura(f,0,-1.82,.05,6);lamps.push([f,rnd()*8])
 }
 function wire(x,z,rot){
  const g=group(x,0,z,rot);
  const points=[];for(let i=-5;i<=5;i++){
   const h=4.26+i*i*.032;points.push(new T.Vector3(i*.87,h,0));
   if(Math.abs(i)<5&&i%2===0)lantern(g,i*.87,h,0,i===0?.37:.265);
  }
  g.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x4a2d37})))
 }
 const stone=tex('stone');stone.wrapS=stone.wrapT=T.MirroredRepeatWrapping;
 function road(x,z,length,rot){
  const g=group(x,0,z,rot),m=stone.clone();m.repeat.set(1,length/5.5);m.needsUpdate=true;
  const ground=add(g,plane,new T.MeshBasicMaterial({map:m}),0,0,0,9,length);ground.rotation.x=-half;
 }
 road(0,12.75,16.5,0);road(0,0,42,half);
 add(scene,plane,mat(0xb7bed7),0,-.06,0,72,72).rotation.x=-half;
 function home(x,z,a,k){
  const g=group(x,0,z,a);
  add(g,cube,mat(0x503745),0,3,-2.1,5.92,5.97,4.14);
  add(g,plane,mat(0xfff1de,['tea','craft','paper','bakery'][k%4]),0,3,.035,6.01,6);
  for(let y of [3.04,5.86]){
   const slab=add(g,cube,mat(0x373047),0,y,.24,6.03,.15,.65);slab.rotation.x=.15;
   add(g,cube,mat(0xb6b8cf),0,y+.105,.28,6.01,.095,.64).rotation.x=.15
  }
  for(const p of [-2.84,2.84])add(g,rod,mat(0x692e2d),p,1.46,.1,.087,2.95,.087);
  for(let i=0;i<6;i++)add(g,ball,mat(i%2?0xc2c7dc:0xb8bace),i-2.55,.01,.18,.48+rnd()*.46,.15+rnd()*.25,.3+rnd()*.34);
  aura(g,1.5,1.8,.24,2.8);aura(g,-1.4,1.9,.24,2.7);
  lantern(g,2,3.03,.55,.3)
 }
 for(let sign of [-1,1]){
  for(let i=0;i<3;i++)home(sign*4.5,7.5+i*6,-sign*half,i+(sign+1));
  for(let i=0;i<3;i++){
   home(sign*(7.5+i*6),4.5,pi,i+(sign==1?1:0));
   home(sign*(9+i*6),-4.5,0,2+i+(sign==1?0:1));
  }
  for(const d of [6.8,12.9])wire(d*sign,0,half)
 }
 for(const d of [4.1,9.3,14.7])wire(0,d,0);
 function landmark(x,z,angle,name,w,h){
  const g=group(x,0,z,angle);
  const map=tex(name);map.offset.y=.105;map.repeat.y=.895;
  const elevation=mat(white,name);
  add(g,plane,elevation,0,h/2-.04,0,w,h);
  const border=add(g,cube,mat(0x32304a),0,h-.025,.025,w+.15,.23,.36);
  add(g,cube,mat(0xcacbe1),0,h+.095,.04,w+.2,.08,.37);
  for(let i=0;i<5;i++){
   const x=(i-2)*2.1,d=.5+rnd()*.44;
   add(g,cube,mat(0x363855),x,h+d/2-.2,-1.05,2.1,d,1);
   add(g,cube,mat(0x9ca6c8),x,h+d-.2,-1,2.16,.06,1.08)
  }
  for(const p of [-1,1]){
   const px=p*3.86;add(g,rod,copper,px,1.75,1,.093,3.5,.093);
   add(g,cube,copper,px-p*.34,3.52,1,1,.1,.1);lantern(g,px-p*.68,3.5,1,.35);
   add(g,ball,mat(0xc3c8dd),px,.04,1,.62,.34,.7);
   aura(g,p*2.15,2,.48,3.8)
  }
 }
 landmark(0,-4.55,0,'library',12.15,6.25);
 landmark(20.8,0,-half,'shop',11.4,5.95);
 landmark(-20.8,0,half,'park',11.4,5.95);
 const snowGeo=new T.BufferGeometry(),pts=new Float32Array(680*3);
 function scatter(i){pts[i]=(rnd()-.5)*43;pts[i+1]=rnd()*7;pts[i+2]=rnd()*24-5}
 for(let i=0;i<pts.length;i+=3)scatter(i);
 snowGeo.setAttribute('position',new T.BufferAttribute(pts,3));
 const flake=paint(32,32,c=>{c.fillStyle='#fff';c.beginPath();c.arc(16,16,14,0,7);c.fill()});
 scene.add(new T.Points(snowGeo,new T.PointsMaterial({color:white,size:.044,opacity:.78,transparent:true,map:flake,depthWrite:false})));
 // Batch all stationary pieces that share material and geometry.
 const batches=new Map();
 scene.updateMatrixWorld(true);
 scene.traverse(o=>{
  if(!o.isMesh)return;
  
  const key=o.geometry.uuid+o.material.uuid;
  if(!batches.has(key))batches.set(key,[]);
  batches.get(key).push(o);
 });
 for(const batch of batches.values()){
  if(batch.length<2)continue;
  const inst=new T.InstancedMesh(batch[0].geometry,batch[0].material,batch.length);
  let swing=[];
  batch.forEach((o,i)=>{inst.setMatrixAt(i,o.matrixWorld);if(lamps.some(([f])=>o.parent===f))swing.push([o.parent,o.matrix,i]);o.removeFromParent()});scene.add(inst);
  if(swing.length){inst.frustumCulled=false;draws.push([inst,swing])}
 }
 let pixelBudget=1320000, performanceFrames=0, performanceStart=0;
 function size(){
  const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1);
  renderer.setPixelRatio(Math.min(1.6,window.devicePixelRatio,Math.sqrt(pixelBudget/w/h)));
  renderer.setSize(w,h,false);camera.aspect=w/h;camera.fov=w<h?74:61;camera.updateProjectionMatrix()
 }
 host.appendChild(canvas);
 const observer=new ResizeObserver(size);observer.observe(host);size();
 function tween(end,ms,walk=false){
  return new Promise(resolve=>{
   if(tour)tour.done(false);
   tour={from:[side,z,yaw,tilt],end,time:0,dur:reduced?.05:ms/1000,walk,done:resolve}
  })
 }
 function loop(now){
  if(!live)return;raf=requestAnimationFrame(loop);
  const dt=Math.min(.17,(now-prev)/1000);prev=now;if(document.hidden||document.querySelector("dialog")?.open)return;t+=dt;
  let bob=0;
  if(tour){
   const f=tour;f.time+=dt;
   const a=Math.min(1,f.time/f.dur),k=f.walk?a-Math.sin(a*pi*2)*.077:a*a*(3-2*a);
   [side,z,yaw,tilt]=f.from.map((v,i)=>v+(f.end[i]-v)*k);
   if(f.walk&&!reduced)bob=Math.sin(pi*a);
   if(a===1){tour=null;f.done(true)}
  }
  const gait=t*9.5;
  camera.position.set(side+Math.sin(gait*.5)*bob*.043,1.48+Math.sin(gait)*bob*.027,z);
  camera.rotation.order='YXZ';camera.rotation.y=-yaw;
  camera.rotation.x=tilt+.112+(reduced?0:Math.sin(t*1.6)*.005);camera.rotation.z=Math.sin(gait*.5)*bob*.006;
  if(!reduced){
   lamps.forEach(([f,i])=>{f.rotation.z=Math.sin(t*1.52+i)*.074;f.updateMatrixWorld()});
   for(const [inst,swing] of draws){for(const [f,m,i] of swing)inst.setMatrixAt(i,tmp.multiplyMatrices(f.matrixWorld,m));inst.instanceMatrix.needsUpdate=true}
   for(let i=0;i<pts.length;i+=3){
    pts[i+1]-=(.54+(i%7)*.09)*dt;pts[i]+=.16*dt*Math.cos(t+pts[i+2]);
    if(pts[i+1]<0)pts[i+1]=7
   }
   snowGeo.attributes.position.needsUpdate=true;
  }
  renderer.render(scene,camera);
  if(!performanceStart)performanceStart=now;
  if(++performanceFrames>=10||now-performanceStart>1000){
   if(pixelBudget>280000&&(now-performanceStart)/performanceFrames>45){pixelBudget*=.53;size()}
   performanceFrames=0;performanceStart=now
  }
 }
 canvas.onpointerdown=e=>{if(!tour){canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,yaw,tilt]}};
 canvas.onpointermove=e=>{if(!drag||tour)return;
  const max=side?0.79:z>2?1.12:1.75,center=side?Math.sign(side)*half:0;
  yaw=Math.max(center-max,Math.min(center+max,drag[2]+(drag[0]-e.clientX)*.006));
  tilt=Math.min(.46,Math.max(-.39,drag[3]+(e.clientY-drag[1])*.004))
 };
 canvas.onlostpointercapture=canvas.onpointerup=()=>drag=null;
 const ready=Promise.all(pending).then(()=>{if(live){prev=performance.now();raf=requestAnimationFrame(loop)}});
 return {ready,look:n=>tween([side,z,n*half,.02],1100),
  async walk(){if(await tween([0,z,0,0],330))return tween([0,.66,0,.10],6950,true)},
  async branch(sign){if(await tween([0,0,sign*half,.014],1050))return tween([sign*15.3,0,sign*half,.095],6900,true)},
  async reset(){side=0;z=15.8;yaw=0;tilt=0},
  destroy(){
   live=false;if(tour)tour.done(false);cancelAnimationFrame(raf);observer.disconnect();
   const used=new Set([sky,glow,lampSkin,flake,...Object.values(maps)]);
   scene.traverse(o=>{if(o.geometry)used.add(o.geometry);if(o.material){used.add(o.material);if(o.material.map)used.add(o.material.map)}if(o.isInstancedMesh)used.add(o)});
   used.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss();canvas.remove()
  }}
};

