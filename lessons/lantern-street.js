/* The camera travels the same T-junction as the lesson map. World units are metres. */
window.winterStreet = function(host, url) {
 const T=window.THREE, pi=Math.PI, half=pi/2;
 const renderer=new T.WebGLRenderer({antialias:true,alpha:false,powerPreference:'high-performance'});
 const scene=new T.Scene(), camera=new T.PerspectiveCamera(61,1,.08,85), canvas=renderer.domElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 let live=true,raf,prev=0,t=0,yaw=0,tilt=0,side=0,z=15.8,tour=null,drag=null;
 const loader=new T.TextureLoader(), maps={}, mats={}, doors=[], lamps=[],draws=[],pending=[];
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
 scene.background=sky;scene.fog=new T.FogExp2(0x8c86ab,.021);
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
   if(Math.abs(i)<5&&i%2===0&&!(i===0&&rot===0))lantern(g,i*.87,h,0,i===0?.37:.265);
  }
  g.add(new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color:0x4a2d37})))
 }
 const stone=tex('stone');stone.wrapS=stone.wrapT=T.MirroredRepeatWrapping;
 function road(x,z,length,rot){
  const g=group(x,0,z,rot),m=stone.clone();m.repeat.set(1,length/5.5);m.needsUpdate=true;
  const ground=add(g,plane,new T.MeshBasicMaterial({map:m}),0,0,0,9,length);ground.rotation.x=-half;
 }
 road(0,12.75,16.5,0);road(0,0,42,half);
 road(0,-6.25,3.5,0);
 add(scene,plane,mat(0xb7bed7),0,-.06,0,72,72).rotation.x=-half;
 // Reusable real joinery. The light on these mouldings is baked into the vertices.
 // This keeps the geometry cheap on tablets and avoids per-frame shadow maps.
 const timber=mat(0xe9bc9c,'walnut'),jade=mat(0xf4ffec,'pine'),brick=mat(0xd0a6b0,'brick'),
       eaves=mat(0x2c3548),stoneTrim=mat(0xc6946b), mantle=mat(0xf3d7ab),brass=mat(0xeeb15a),
       trim=mat(0x6a392a),powder=mat(0xe2e4fa),paperLight=mat(0xffda83),darkwood=mat(0x41292a);
 const block=new T.BoxGeometry(),pillar=new T.CylinderGeometry(1,1,1,16),pod=new T.SphereGeometry(1,10,7);
 function relief(geometry){
  const pos=geometry.getAttribute('position'),normal=geometry.getAttribute('normal'), rgb=[];
  for(let i=0;i<pos.count;i++){
   const ny=normal.getY(i),nx=normal.getX(i),nz=normal.getZ(i);
   const v=(.77+pos.getY(i)*.27)*(.76+.26*ny+.19*nz-.16*nx);
   rgb.push(Math.max(.12,v*1.16+.04*ny),Math.max(.09,v*1.04+.1*ny),Math.max(.12,v+.24*ny))
  }
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));return geometry
 }
 [block,pillar,pod].forEach(relief);
 const lit=new Map();
 function tone(m){
  if(!lit.has(m)){const b=m.clone();b.vertexColors=true;lit.set(m,b)}
  return lit.get(m)
 }
 const box=(g,m,x,y,z,w,h,d)=>add(g,block,tone(m),x,y,z,w,h,d);
 const post=(g,m,x,y,z,r,h)=>add(g,pillar,tone(m),x,y,z,r,h,r);
 const snow=(g,x,y,z,w,h,d)=>add(g,pod,tone(powder),x,y,z,w,h,d);
 const glaze=new T.MeshBasicMaterial({map:paint(128,256,(c,w,h)=>{
  const grad=c.createLinearGradient(0,0,w,h);
  [[0,'#ffd58348'],[.26,'#ffeeb514'],[.29,'#ffeaca52'],[.32,'#fffabb21'],[.55,'#ffffff02'],[1,'#36548360']].forEach(([p,s])=>grad.addColorStop(p,s));
  c.fillStyle=grad;c.fillRect(0,0,w,h)
 }),transparent:true,depthWrite:false,side:T.DoubleSide});
 const shadow=new T.MeshBasicMaterial({map:paint(128,128,c=>{
  const g=c.createRadialGradient(64,64,5,64,64,64);
  g.addColorStop(0,'#100d239c');g.addColorStop(.64,'#14122575');g.addColorStop(1,'#09081900');
  c.fillStyle=g;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false});
 function shade(g,x,z,w,d,y=.011){
  add(g,plane,shadow,x,y,z,w,d).rotation.x=-half
 }
 const lightPool=new T.MeshBasicMaterial({map:glow,transparent:true,depthWrite:false,blending:T.AdditiveBlending,opacity:.43});
 function pool(g,x,z,w,d,y=.013){add(g,plane,lightPool,x,y,z,w,d).rotation.x=-half}
 function lamp(g,x,y,z){
  post(g,brass,x,y+.31,z,.015,.48);
  add(g,pod,paperLight,x,y,z,.16,.17,.16);
  post(g,trim,x,y+.15,z,.11,.08);aura(g,x,y,z,1.35)
 }
 function plaque(g,text,x,y,z,w,h,body=jade){
  const ratio=w/h,scale=256,vertical=h>w,chars=[...text];
  const draw=(c,width,height)=>{
   c.clearRect(0,0,width,height);
   c.textAlign='center';c.textBaseline='middle';
   const unit=Math.min(width/(vertical?1:chars.length),height/(vertical?chars.length:1));
   c.font='600 '+Math.floor(unit*.76)+'px KaiTi, STKaiti, Lantern, "Microsoft YaHei",sans-serif';
   c.strokeStyle='#e6ac50';c.lineWidth=3;c.strokeRect(7,7,width-14,height-14);
   c.lineWidth=1.5;c.strokeRect(14,14,width-28,height-28);
   c.fillStyle='#ffcb6b';
   for(const a of [23,width-23])for(const b of [23,height-23]){c.beginPath();c.arc(a,b,5,0,2*pi);c.fill()}
   const gold=c.createLinearGradient(0,0,0,height);gold.addColorStop(0,'#ffe484');gold.addColorStop(.46,'#fff4bf');gold.addColorStop(1,'#f8aa46');
   c.fillStyle=gold;c.shadowColor='#210d07';c.shadowBlur=6;c.shadowOffsetY=6;
   chars.forEach((v,i)=>c.fillText(v,vertical?width/2:width*(i+.5)/chars.length,vertical?height*(i+.5)/chars.length:height*.5));
   c.shadowBlur=0;c.shadowOffsetY=0
  };
  const lettering=paint(vertical?scale:scale*ratio,vertical?scale/ratio:scale,draw);
  if(document.fonts)pending.push(document.fonts.load('36px Lantern',text).then(()=>{
   const c=lettering.image;draw(c.getContext('2d'),c.width,c.height);lettering.needsUpdate=true
  }).catch(()=>{}));
  box(g,trim,x,y,z,w+.14,h+.14,.21);box(g,brass,x,y,z+.099,w+.045,h+.045,.044);
  box(g,body,x,y,z+.126,w,h,.043);
  add(g,plane,new T.MeshBasicMaterial({map:lettering,transparent:true,depthWrite:false}),x,y,z+.153,w,h)
 }
 function steps(g,width,start,count=3){
  for(let k=0;k<count;k++){
   const r=.145*(count-k),run=start+.34*k;
   box(g,mat(0x96858a),0,r/2,run,width+.32*k,r,.38);
   box(g,mantle,0,r-.021,run,width+.32*k+.04,.05,.41);
   for(const s of [-1,1])snow(g,s*(width*.5+k*.16-.1),r,run,.34,.075,.22);
  }
  shade(g,0,start+.34*(count-1)+.18,width*1.34,.83)
 }
 function column(g,x,z,h,r,m=timber){
  post(g,m,x,h/2,z,r,h);post(g,trim,x,.402,z,r*1.28,.116);
  box(g,mat(0x574858),x,.17,z,r*3.4,.34,r*3.4);
  for(const y of [.36,.5,h-.24,h-.13])post(g,brass,x,y,z,r*1.09,.064);
  box(g,trim,x,h-.1,z,r*3.4,.17,r*3.4);
  box(g,m,x,h+.065,z,r*4.6,.18,r*4.6);shade(g,x,z,r*7,r*6)
 }
 function canopy(g,w,y,z,reach,curve,chin=true){
  // The roof flares upwards at the ends. Snow and individual tile ends cast a broken silhouette.
  const n=Math.ceil(w/(chin?.215:.34)),dx=w/n;
  box(g,trim,0,y+.045,z,w-.25,.23,reach*.9);
  box(g,brass,0,y-.025,z+reach*.46,w-.05,.034,.05);
  for(let j=0;j<n;j++){
   const x=(j+.5)*dx-w/2,a=Math.pow(Math.abs(x)*2/w,5)*curve;
   const o=group(x,y+a,z,0,g);
   o.rotation.z=Math.sign(x)*a*7.7/w;
   const top=box(o,eaves,0,.24,0,dx*1.12,.151,reach+.08);top.rotation.x=.32;
   const cap=box(o,powder,0,.33+rnd()*.021,0,dx*1.12,.082,reach+.065);cap.rotation.x=.32;
   if(chin){
    const edge=post(o,eaves,0,.286,0,.081,reach+.16);edge.rotation.x=half+.32;
    const bead=post(o,mat(0x957047),0,.278-reach*.16,reach*.48+.087,.037,.018);bead.rotation.x=half;
    if(j%3===0)box(o,trim,0,-.076,0,.116,.16,reach*.91)
   }
   if(j%3!==0)snow(o,0,.368-reach*.16,reach*.44,dx*.81,.066,.136)
  }
 }
 const bookFaces=mat(0xfff8d8,'books'),boards=[0x903d26,0x263e43,0xe3aa5b,0x8c4c30,0x37534b,0x6d2630,0x2d3e50,0xecd7a8].map(x=>mat(x));
 function rack(g,x,y,z,w,h){
  const n=Math.max(1,Math.round(w/(h*.97)));
  for(let j=0;j<n;j++)add(g,plane,bookFaces,x-w/2+(j+.5)*w/n,y,z,w/n,h);
  for(const s of [-1,1])box(g,trim,x+s*w/2,y,z+.08,.075,h+.05,.22);
  for(let j=0;j<6;j++)box(g,timber,x,y-h/2+h*j/5,z+.035,w+.03,.038,.115)
 }
 function pile(g,x,y,z,how){
  for(let k=0;k<how;k++){
   const b=group(x,y+k*.079,z,(rnd()-.5)*.51,g),m=boards[(rnd()*8)|0];
   box(b,m,0,.039,0,.39,.079,.26);box(b,mantle,.009,.038,.009,.368,.057,.25)
  }
 }
 function showcase(g,x,z,w,lo,hi,body,goods){
  const h=hi-lo,mid=(lo+hi)/2,f=group(x,0,z,0,g);
  // A glass return on each side reveals the space between the display and the wall shelves.
  box(f,body,0,lo/2,-.54,w+.08,lo,1.20);
  box(f,body,0,hi+.09,-.54,w+.1,.22,1.23);
  box(f,darkwood,0,mid,-1.23,w,h,.12);
  rack(f,0,mid,-1.141,w-.08,h-.02);
  for(const s of [-1,1]){
   const edge=s*(w/2-.025);
   box(f,body,edge,mid,-.075,.115,h,.16);box(f,body,edge,mid,-1.11,.1,h,.14);
   box(f,brass,edge,mid,.012,.014,h,.015);
   add(f,plane,glaze,edge,mid,-.59,1.1,h).rotation.y=half;
   box(f,body,edge,hi-.385,-.58,.075,.062,1.12)
  }
  for(const y of [lo,hi-.385,hi])box(f,body,0,y,-.035,w+.11,.086,.165);
  for(let j=-1;j<=1;j++){
   box(f,body,j*w*.25,mid,-.01,.047,h,.095);
   box(f,body,(j+.5)*w*.25,hi-.195,-.01,.025,.39,.064)
  }
  for(const y of [lo*.55,lo-.075])box(f,brass,0,y,.068,w-.12,.022,.025);
  if(goods){
   for(const y of [lo+.02,lo+.61]){
    box(f,timber,0,y,-.44,w,.078,.71);
    for(let i=-1;i<=1;i++)pile(f,i*w*.29,y+.044,-.45,2+Math.floor(4*rnd()))
   }
  }
  add(f,plane,glaze,0,mid,.026,w,h);
  lamp(f,.12,hi-.5,-.51);aura(f,0,hi-.6,.14,2.7);pool(f,0,.4,3.8,2.8);
  box(f,body,0,lo-.017,.04,w+.21,.13,.28);
  for(let i=0;i<8;i++)snow(f,((i+.5)/8-.5)*w,lo+.054,.116,w*.096,.02+rnd()*.032,.079)
 }
 function foyer(g,w,base,top,z,m){
  const f=group(0,0,z,0,g),high=top-base,mid=(top+base)/2;
  // Actual floor, rear shelves, side walls, and glass leaves at different depths.
  box(f,timber,0,base-.04,-1.1,w+.3,.09,3.8);
  box(f,mat(0xe59a50),0,mid,-3.04,w+.3,high+.3,.14);
  rack(f,0,mid,-2.91,w+.1,high-.05);
  for(const s of [-1,1]){
   const inner=group(s*w*.5,0,-1.42,-s*half,f);rack(inner,0,mid,0,3.09,high);
   box(f,m,s*w*.5,mid,.04,.16,high,.26);
   const hinge=group(s*w*.5,0,0,0,f);
   const leaf=group(-s*w*.25,0,0,0,hinge);
   if(m===jade){doors.push([hinge,s]);leaf.userData.door=true}
   box(leaf,m,0,base+.29,0,w/2,.58,.13);
   box(leaf,trim,0,base+.29,.08,w*.5-.19,.398,.028);
   box(leaf,m,0,base+.29,.094,w*.5-.26,.32,.022);
   for(const x of [-w*.231,w*.231])box(leaf,m,x,mid,0,.082,high,.112);
   for(const y of [base+.59,top-.38,top])box(leaf,m,0,y,0,w/2,.087,.13);
   for(const x of [-w*.078,w*.078])box(leaf,m,x,base+.57+(high-.57)/2,0,.032,high-.57,.052);
   const handle=-s*(w*.25-.109);
   post(leaf,brass,handle,base+1.06,.165,.043,.48);
   for(const y of [base+.893,base+1.223])box(leaf,brass,handle,y,.088,.05,.05,.123);
   add(leaf,plane,glaze,0,mid,.054,w*.47,high-.08)
  }
  lamp(f,0,top-.52,-1.13);pool(g,0,.83,3,3,base+.013);
  if(m===jade){
   const table=group(0,0,-1.98,-.055,f);
   box(table,timber,0,.987,.0,1.56,.092,.772);
   for(const a of [-1,1])box(table,darkwood,.638*a,.610,.0,.149,.702,.64);
   for(const a of [-1,0,1])pile(table,a*.43,1.05,.03,a===0?2:4);
   aura(f,0,1.716,-2.36,2.573);pool(f,0,-.533,2,2.5,base+.026)
  }
 }

 function planter(g,x,z,size=1){
  const tree=group(x,0,z,0,g);tree.scale.setScalar(size);
  const clay=mat(0x994229);
  post(tree,clay,0,.255,0,.37,.49);post(tree,trim,0,.42,0,.41,.109);
  post(tree,powder,0,.511,0,.386,.09);post(tree,brass,0,.322,0,.38,.023);post(tree,brass,0,.114,0,.38,.022);
  for(let i=0;i<5;i++){
   const h=.68+(4-i)*.233,r=.13+i*.097;
   for(let j=0;j<5;j++){
    const a=pi*.4*j+i*1.1,x=Math.cos(a)*r*.53,z=Math.sin(a)*r*.53;
    add(tree,pod,tone(mat(0x2a5948)),x,h,z,r*.63,.207,r*.63);
    if((i+j)%3)snow(tree,x,h+.119,z,r*(.39+rnd()*.221),.06+rnd()*.071,r*.49);
    if((i+j)%2===0)add(tree,pod,gold,x*2,h+.012,z*2,.04,.04,.04)
   }
  }
  snow(tree,0,1.739,0,.14,.123,.14);shade(g,x,z,1.9,1.3)
 }
 function bookstore(){
  const g=group(20.8,0,0,-half);
  shade(g,0,1.01,15,4.8);
  // A set-back double door flanked by two oriel windows.
  box(g,jade,0,3.015,-3.96,10.7,6.12,1.2);
  box(g,jade,0,4.78,-1.69,10.7,3.02,3.32);
  box(g,timber,0,3.23,-.83,10.41,.4,2.1);
  box(g,trim,0,.154,-.4,10.78,.32,1.1);
  box(g,mantle,0,.144,.295,3.28,.29,1.34);
  steps(g,3.41,1.048,2);
  foyer(g,2.04,.29,3.067,-.205,jade);
  for(const s of [-1,1]){
   box(g,jade,s*1.42,1.58,-.595,.85,3.21,1.42);
   box(g,jade,s*4.44,1.7,-.85,1.93,3.4,1.75);
   box(g,timber,s*1.17,1.674,.034,.105,2.74,.22);
   showcase(g,s*2.965,.869,2.53,.61,2.97,jade,true);
   for(const dx of [1.50,4.43]){
    column(g,s*dx,1.21,3.30,.117,jade);
    box(g,timber,s*dx,3.40,.48,.21,.205,1.86)
   }
   for(const dx of [1.3,3.7]){
    const f=group(s*dx,4.835,.08,0,g);
    box(f,trim,0,0,0,2.07,1.95,.15);
    add(f,plane,bookFaces,0,0,.105,1.936,1.76);
    for(let i=-2;i<=2;i++)box(f,jade,i*.465,0,.185,.054,1.82,.123);
    for(const dy of [-.89,.44,.89])box(f,jade,0,dy,.197,2,.068,.122);
    box(f,jade,0,-.965,.25,2.23,.159,.64);
    aura(f,0,.11,.33,1.85)
   }
   lantern(g,s*2.177,3.49,1.37,.342);
   planter(g,s*2.2,1.55,.83);
   snow(g,s*3.47,.038,1.028,.88,.153,.46);
   snow(g,s*4.37,.013,1.207,.44,.23,.49)
  }
  box(g,jade,0,3.52,.864,10.3,.275,1.22);
  canopy(g,10.86,3.64,.72,1.89,.39);
  canopy(g,11.02,6.08,.04,1.94,.65);
  plaque(g,'书店',0,3.351,1.682,2.61,.91);
  for(const s of [-1,1])box(g,brass,s*.986,3.9,1.68,.04,.32,.034);
  const cart=group(3.43,0,1.885,-.36,g);
  box(cart,timber,0,.767,0,1.14,.085,.58);box(cart,jade,0,.434,0,1.017,.665,.459);
  for(let j=-1;j<=1;j++)pile(cart,.31*j,.814,0,3+(j==0?3:0));shade(cart,0,0,1.6,1.24);
  pool(g,0,2.49,5.2,3.8)
 }
 function library(){
  const g=group(0,0,-7.07);
  const wall=mat(0xb79288,'brick');
  shade(g,0,1.77,14,4.6);
  box(g,brick,0,3.4,-3.64,12.38,6.88,1.03);
  box(g,wall,0,4.81,-1.58,12.25,2.95,3.23);
  box(g,stoneTrim,0,.225,.49,5.24,.45,2.62);steps(g,5.22,1.955);
  box(g,stoneTrim,0,3.89,.61,5.74,.37,2.29);
  box(g,mantle,0,4.076,.64,5.88,.113,2.455);
  box(g,powder,0,4.19,.686,5.85,.149,2.47);
  for(const s of [-1,1]){
   const f=group(s*4.2,0,0,0,g);
   box(g,brick,s*2.029,1.91,-.76,1.57,3.77,2.67);
   box(g,brick,s*5.786,2.18,-.86,1.00,4.38,2.16);
   showcase(g,s*4.081,.355,2.415,.832,3.437,trim,false);
   box(g,stoneTrim,s*4.356,.343,.509,3.22,.677,.454);
   for(const d of [1.772,2.389])column(g,d*s,1.398,3.44,.162,mat(0xcea387));
   box(g,trim,2.028*s,3.635,1.32,1.34,.155,1.11);
   box(g,brick,s*2.1,5.22,.11,1.7,2.44,1.56);
   lantern(g,2.792*s,3.814,1.75,.302);
   planter(g,3.6*s,1.69,1.21);snow(g,4.257*s,.072,1.385,1.04,.39,.69);
   for(let j=0;j<3;j++){
    const unit=group(s*(3.52+j*.926),4.98,.058,0,g);
    box(unit,trim,0,0,0,.735,1.69,.122);
    add(unit,plane,bookFaces,0,0,.069,.608,1.55);
    box(unit,timber,0,0,.123,.052,1.577,.077);
    box(unit,timber,0,.228,.12,.609,.056,.071);
    for(const dy of [.876,-.876])box(unit,stoneTrim,0,dy,.087,.815,.088,.277);
    aura(unit,0,.129,.229,1.24)
   }
   pool(g,s*1.37,3.13,3.3,4.06)
  }
  foyer(g,2.63,.434,3.176,.14,timber);
  box(g,stoneTrim,0,3.315,.17,3.029,.382,.474);
  box(g,trim,0,3.538,1.144,5.35,.245,1.113);
  box(g,brick,0,5.644,.362,3.16,3.16,1.46);
  box(g,stoneTrim,0,6.292,-.038,12.46,.22,1.193);
  box(g,powder,0,6.444,-.049,12.52,.156,1.198);
  for(const s of [-1,1]){
   const wing=group(.827*s,7.144,.514,-.0,g);wing.rotation.z=-s*.328;
   box(wing,stoneTrim,0,0,0,1.913,.17,1.858);
   box(wing,powder,0,.104,0,1.9,.127,1.864)
  }
  plaque(g,'图书馆',0,3.502,1.86,2.35,.664,timber);
  const clock=paint(512,512,c=>{
   const g=c.createRadialGradient(251,240,64,256,256,251);
   g.addColorStop(0,'#fff6b8');g.addColorStop(1,'#e8a053');
   c.fillStyle=g;c.fillRect(0,0,512,512);c.translate(256,256);
   c.strokeStyle='#56321f';c.lineWidth=7;
   c.beginPath();c.arc(0,0,236,0,pi*2);c.stroke();
   for(let i=0;i<60;i++){c.beginPath();c.lineWidth=i%5?2:9;c.moveTo(0,-221);c.lineTo(0,i%5?-210:-187);c.stroke();c.rotate(pi/30)}
   for(let [a,len] of [[pi,180],[pi*.75,128]]){
    c.save();c.rotate(a);c.lineWidth=13;c.lineCap='round';c.beginPath();c.moveTo(0,17);c.lineTo(0,-len);c.stroke();c.restore()
   }
  });
  const bevel=relief(new T.CylinderGeometry(1,1,1,48));
  const dial=group(0,5.645,1.108,0,g);
  add(dial,bevel,tone(darkwood),0,0,0,1.116,.131,1.116).rotation.x=half;
  add(dial,bevel,tone(brass),0,0,.057,1.053,.125,1.053).rotation.x=half;
  add(dial,new T.CircleGeometry(.962,56),new T.MeshBasicMaterial({map:clock}),0,0,.126);
  aura(dial,0,0,.52,1.94)
 }
 function garden(){
  const g=group(-20.87,0,0,half);
  for(const s of [-1,1]){
   box(g,brick,s*4.697,1.28,-.43,5.24,2.56,.68);
   canopy(group(s*4.697,0,-.43,0,g),5.242,2.519,.0,1.06,.1,false);
   for(const dz of [1,-.82])column(g,2.2*s,dz,4.33,.218,mat(0xc43920));
   box(g,timber,2.2*s,4.22,0,.32,.283,2.72);
   planter(g,2.986*s,1.47,1.22);lantern(g,s*1.56,4.107,1.362,.416);
   snow(g,3.79*s,.03,.644,1.73,.46,.74);pool(g,s*1.86,1.43,3.02,2.21);
  }
  box(g,timber,0,4.168,.09,6.046,.44,2.208);
  canopy(g,7.096,4.533,.36,3.172,.992);
  plaque(g,'公园',0,4.096,1.34,1.986,.864);
  // A moon bridge with two rows of balusters, and a grove receding beyond it.
  for(let j=0;j<26;j++){
   const u=j/25,y=.86*Math.sin(pi*u),z=-j*.4;
   const o=group(0,y,z,0,g);o.rotation.x=.263*Math.cos(pi*u);
   box(o,timber,0,-.101,0,3.71,.19,.415);
   for(const s of [-1,1]){
    const x=s*1.662;
    box(o,mat(0xb73418),x,.76,0,.114,.122,.44);
    if(j%2===0)post(g,timber,x,y+.398,z,.067,.814);
    if(j%4===0)add(g,pod,brass,x,y+.92,z,.087,.107,.087)
   }
  }
  const conifer=relief(new T.ConeGeometry(1,1,9));
  for(let i=0;i<56;i++){
   const x=(i%2===0?1:-1)*(.5+2.55*rnd()+(i<42?2.36:0)),z=-2-rnd()*14-(i>41?10:0);
   const h=2+rnd()*5.4,f=group(x,0,z,0,g);
   post(f,darkwood,0,h*.36,0,.139,h*.69);
   for(let k=0;k<4;k++){
    const y=h*(.38+k*.155),w=h*(.206-k*.029);
    add(f,conifer,tone(mat(0x205048)),0,y,0,w,h*.4,w);
    add(f,conifer,tone(powder),0,y+.151,0,w*.918,h*.383,w*.918)
   }
  }
  for(const s of [-1,1])for(let i=0;i<5;i++){
   const f=group(s*2.185,0,-1.967-i*2.04,0,g);
   post(f,timber,0,1.948,0,.054,3.896);box(f,timber,-s*.2,3.772,0,.62,.068,.084);lantern(f,-s*.393,3.767,0,.274)
  }
 }
 // For the long streets each window uses its own section of the painted glazing.
 // Deep reveals, sills, jambs and separately lit doors make the side view readable.
 const crops=new Map();
 function windowMat(k,s){
  const key=k+'s'+s;
  if(crops.has(key))return crops.get(key);
  const texture=tex(['tea','craft','paper','bakery'][k]).clone();
  texture.repeat.set(.27,.266);texture.offset.set(s===-1?.062:.668,.147);texture.needsUpdate=true;
  const m=new T.MeshBasicMaterial({map:texture});crops.set(key,m);return m
 }
 function streetShop(x,z,a,k,slot){
  k=k%4;
  const g=group(x,0,z,a),base=[jade,timber,eaves,trim][k],name=['tea','craft','paper','bakery'][k];
  box(g,mat(0x876f7a,'brick'),0,2.967,-2.14,5.988,5.96,4.173);
  add(g,plane,mat(0xfff0e2,name),0,3,.038,6.001,6);
  shade(g,0,.49,9.34,2.38);
  const d=.50+.12*(slot%3);
  for(const s of [-1,1]){
   const win=group(s*1.838,0,0,0,g);
   box(win,base,0,.439,.31,1.816,.87,.56);
   box(win,base,0,2.508,.29,1.878,.24,.63);
   add(win,plane,windowMat(k,s),0,1.634,d-.085,1.671,1.57);
   for(const edge of [1,-1]){
    const side=group(edge*.852,1.64,.045+(d-.10)/2,edge*half,win);
    add(side,plane,windowMat(k,s),0,0,.03,d-.085,1.614);
    box(win,base,edge*.868,1.384,d,.102,2.635,.128);
    box(win,brass,edge*.868,2.18,d+.065,.072,.155,.026)
   }
   for(const y of [.84,2.436]){
    box(win,base,0,y,d/2,1.833,.097,d+.22);
    box(win,brass,0,y,d+.127,1.797,.022,.018);
   }
   box(win,base,0,1.652,d,.049,1.584,.058);
   box(win,base,0,2.155,d,1.764,.047,.07);
   add(win,plane,glaze,0,1.62,d+.036,1.683,1.516);
   for(const h of [.235,.671])box(win,trim,0,h,.617,1.634,.049,.048);
   for(let j=0;j<4;j++)snow(win,-.68+j*.43,.896,d+.03,.3,.031+.046*rnd(),.12);
   box(win,base,0,3.535,.32,1.86,.13,.61);
   box(win,base,0,4.086,.57,1.88,.08,.096);
   for(let j=-2;j<=2;j++)box(win,base,j*.392,3.78,.57,.047,.56,.056);
   for(let j=0;j<4;j++)snow(win,-.59+j*.42,4.132,.55,.278,.032+rnd()*.042,.088);
   aura(g,1.814*s,1.708,d+.149,2.11);
   pool(g,s*1.736,1.25,2.984,3.78);
   column(g,s*2.824,.742,2.667,.087,base);
   for(let j=0;j<6;j++)snow(g,s*(.991+j*.385),.039,.782,.31+rnd()*.17,.083+rnd()*.134,.246+rnd()*.17)
  }
  for(const y of [2.83,5.678]){
   box(g,base,0,y-.121,.343,6,.193,1.097);
   box(g,brass,0,y-.076,.886,5.98,.034,.024);
   box(g,eaves,0,y+.056,.355,6,.155,1.215).rotation.x=.2;
   box(g,powder,0,y+.141,.362,6,.093,1.242).rotation.x=.2;
   for(let j=0;j<10;j++){
    const dx=j*.609-2.704;
    box(g,trim,dx,y-.234,.407,.124,.119,.82);
    snow(g,dx,y+.086,.92,.432,.055+rnd()*.05,.095)
   }
  }
  box(g,mat(0x8c8081),0,.068,.37,1.786,.136,.624);
  box(g,powder,0,.119,.614,1.89,.048,.224);
  lantern(g,slot%2?1.27:-1.27,2.716,1.032,.302);
  if(slot===0){
   const f=group(0,0,.11,0,g);
   for(const y of [3.15,5.45])box(f,brass,0,y,.67,.085,.081,1.33);
   box(f,base,0,4.28,.97,.135,2.2,.826);
   for(const s of [-1,1]){
    const tag=group(s*.073,4.28,.97,s*half,f);
    plaque(tag,k===0?'茶馆':'文具',0,0,0,.753,1.416,base)
   }
  }
 }
 for(const s of [-1,1]){
  for(let i=0;i<3;i++){
   streetShop(s*4.5,7.5+i*6,-s*half,i+(s+1),i);
   streetShop(s*(7.5+i*6),4.5,pi,i+(s===1?1:0),i+1);
   streetShop(s*(9+i*6),-4.5,0,2+i+(s===1?0:1),i+1);
  }
  for(const d of [6.8,12.9])wire(d*s,0,half);
  // Return walls either side of the recessed library entrance.
  const ret=group(s*5.976,0,-5.7,-s*half);
  box(ret,wallInk(),0,3,0,2.73,6,.155);
  for(let y of [.62,3.45,5.928])box(ret,stoneTrim,0,y,.114,2.795,.131,.203);
  for(const x of [-.694,.47]){
   box(ret,timber,x,2.077,.067,.96,2.292,.124);
   add(ret,plane,bookFaces,x,2.085,.15,.822,2.124);
   box(ret,timber,x,2.16,.22,.038,2.273,.105);
   box(ret,timber,x,2.35,.22,.949,.062,.105)
  }
 }
 function wallInk(){return mat(0xaa94a1,'brick')}
 for(const d of [4.1,9.3,14.7])wire(0,d,0);


 bookstore();library();garden();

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
  if(!o.isMesh||o.parent.userData.door)return;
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
  const near=Math.min(1,Math.max(0,(side-13.84)/1.77));
  for(const [hinge,sign] of doors)hinge.rotation.y=-sign*near*near*(3-2*near)*1.01;
  camera.position.set(side+Math.sin(gait*.5)*bob*.043+Math.sin(z*.214)*Math.sin(z*.45)*.645,1.48+Math.sin(gait)*bob*.027,z-(side<0?-1:1)*1.17*Math.sin(Math.PI*Math.abs(side)/15.61));
  camera.rotation.order='YXZ';camera.rotation.y=-yaw;
  if(tour?.walk&&Math.abs(side)>.1)camera.rotation.y-=.162*Math.sin(Math.abs(side)*pi/15.61)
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
  async walk(){if(await tween([0,z,0,0],330))return tween([0,.679,0,.103],6950,true)},
  async branch(sign){if(await tween([0,0,sign*half,.014],1050))return tween([sign*15.61,sign*.79,sign*half-.148,.139],6900,true)},
  async reset(){side=0;z=15.8;yaw=0;tilt=0},
  destroy(){
   live=false;if(tour)tour.done(false);cancelAnimationFrame(raf);observer.disconnect();
   const used=new Set([sky,glow,lampSkin,flake,...Object.values(maps),...lit.keys(),...lit.values()]);
   scene.traverse(o=>{if(o.geometry)used.add(o.geometry);if(o.material){used.add(o.material);if(o.material.map)used.add(o.material.map)}if(o.isInstancedMesh)used.add(o)});
   used.forEach(t=>t.dispose());renderer.dispose();renderer.forceContextLoss();canvas.remove()
  }}
};

