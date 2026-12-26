(function(g){"use strict";
const P={
  tex(t,c){
    const cv=document.createElement("canvas");cv.width=16;cv.height=16;const x=cv.getContext("2d");
    const col=new THREE.Color(c||0x26282c),r=Math.round(col.r*255),gr=Math.round(col.g*255),b=Math.round(col.b*255);
    for(let y=0;y<16;y++)for(let i=0;i<16;i++){
      const d=((i*37+y*17)%11)-5;
      x.fillStyle=`rgb(${Math.min(255,Math.max(0,r+d*4))},${Math.min(255,Math.max(0,gr+d*4))},${Math.min(255,Math.max(0,b+d*4))})`;
      x.fillRect(i,y,1,1);
    }
    if(t==="chest"){
      x.fillStyle="#9ca3af";x.fillRect(2,2,12,12);
      for(let y=3;y<13;y++)for(let i=3;i<13;i++){const v=145+((i*19+y*23)%45);x.fillStyle=`rgb(${v},${v},${v+4})`;x.fillRect(i,y,1,1);}
    }else if(t==="face"){
      x.fillStyle="#d1d5db";x.fillRect(2,2,12,12);
      x.fillStyle="#111827";x.fillRect(3,4,4,4);x.fillRect(9,4,4,4);
      x.fillStyle="#ffffff";x.fillRect(4,5,2,2);x.fillRect(10,5,2,2);
      x.fillStyle="#000000";x.fillRect(5,5,1,1);x.fillRect(11,5,1,1);
      x.fillStyle="#6b7280";x.fillRect(6,9,4,2);
      x.fillStyle="#1f2937";x.fillRect(5,12,6,1);
    }
    const tx=new THREE.CanvasTexture(cv);tx.magFilter=THREE.NearestFilter;tx.minFilter=THREE.NearestFilter;return tx;
  },
  char(o){
    const root=new THREE.Group(),lava=!!o.lava;
    const fur=new THREE.MeshStandardMaterial({map:P.tex("fur",lava?0xff3300:(o.fur||0x26282c)),roughness:lava?.3:.85,emissive:lava?new THREE.Color(0xff2200):new THREE.Color(0),emissiveIntensity:lava?.85:0,flatShading:true});
    const torso=new THREE.Mesh(new THREE.CylinderGeometry(.42,.34,.88,6),fur);torso.position.y=1.05;root.add(torso);
    const chest=new THREE.Mesh(new THREE.PlaneGeometry(.52,.58),new THREE.MeshStandardMaterial({map:P.tex("chest"),roughness:.8,emissive:lava?new THREE.Color(0xff5500):new THREE.Color(0),emissiveIntensity:lava?.4:0}));
    chest.position.set(0,1.06,.37);chest.rotation.x=-.08;root.add(chest);
    const head=new THREE.Group();head.position.set(0,1.68,.04);
    head.add(new THREE.Mesh(new THREE.DodecahedronGeometry(.34,0),fur));
    const face=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42),new THREE.MeshStandardMaterial({map:P.tex("face"),roughness:.7}));
    face.position.set(0,-.02,.31);head.add(face);
    [-1,1].forEach(s=>{const ear=new THREE.Mesh(new THREE.BoxGeometry(.12,.16,.08),fur);ear.position.set(s*.34,0,0);head.add(ear);});
    const hm=new THREE.MeshStandardMaterial({color:o.hatCol||0xef4444,roughness:.5,flatShading:true});
    const hi=(o.hat||0)%5;
    if(hi===0){const b=new THREE.Mesh(new THREE.CylinderGeometry(.46,.46,.04,10),hm),t=new THREE.Mesh(new THREE.CylinderGeometry(.26,.3,.34,10),hm);b.position.y=.26;t.position.y=.44;head.add(b,t);}
    else if(hi===1){const c=new THREE.Mesh(new THREE.ConeGeometry(.32,.5,8),hm);c.position.y=.48;head.add(c);}
    else if(hi===2){const cr=new THREE.Mesh(new THREE.CylinderGeometry(.28,.25,.18,6),new THREE.MeshStandardMaterial({color:0xfacc15,metalness:.6,roughness:.2}));cr.position.y=.34;head.add(cr);}
    else if(hi===3){const d=new THREE.Mesh(new THREE.SphereGeometry(.3,8,6,0,Math.PI*2,0,Math.PI*.5),hm),v=new THREE.Mesh(new THREE.BoxGeometry(.34,.04,.24),hm);d.position.y=.22;v.position.set(0,.22,.26);head.add(d,v);}
    else{const h=new THREE.Mesh(new THREE.TorusGeometry(.24,.04,6,12),new THREE.MeshBasicMaterial({color:0x38bdf8}));h.rotation.x=Math.PI*.5;h.position.y=.46;head.add(h);}
    root.add(head);
    const arm=s=>{
      const sh=new THREE.Group();sh.position.set(s*.46,1.36,0);
      const u=new THREE.Mesh(new THREE.CylinderGeometry(.11,.1,.62,5),fur);u.position.set(s*.08,-.28,.06);u.rotation.z=s*.22;u.rotation.x=-.15;sh.add(u);
      const el=new THREE.Group();el.position.set(s*.15,-.56,.14);
      const f=new THREE.Mesh(new THREE.CylinderGeometry(.1,.09,.66,5),fur);f.position.set(0,-.3,.14);f.rotation.x=-.42;el.add(f);
      const palm=new THREE.Mesh(new THREE.BoxGeometry(.16,.16,.1),fur);palm.position.set(0,-.62,.28);el.add(palm);
      for(let i=0;i<3;i++){const fg=new THREE.Mesh(new THREE.BoxGeometry(.04,.16,.04),fur);fg.position.set((i-1)*.06,-.75,.31);fg.rotation.z=(i-1)*-.28;el.add(fg);}
      sh.add(el);root.add(sh);return sh;
    };
    return{root,la:arm(-1),ra:arm(1)};
  },
  tag(txt,boss){
    const cv=document.createElement("canvas");cv.width=256;cv.height=64;const x=cv.getContext("2d");
    x.fillStyle=boss?"rgba(45,0,0,.8)":"rgba(15,23,42,.7)";x.fillRect(14,12,228,40);
    if(boss){x.strokeStyle="#ff2222";x.lineWidth=4;x.strokeRect(14,12,228,40);x.shadowColor="#ff0000";x.shadowBlur=14;x.fillStyle="#ff3333";x.font="bold 28px monospace";}
    else{x.fillStyle="#f8fafc";x.font="bold 22px monospace";}
    x.textAlign="center";x.textBaseline="middle";x.fillText(txt,128,33);
    const sp=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthTest:false}));
    sp.scale.set(boss?3.2:2.4,boss?.8:.6,1);return sp;
  },
};

/* ================================================================
   Процедурные «реалистичные» текстуры (камень, трава, доски, кора, листва)
   ================================================================ */
let seed=987654;
function rnd(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;}
function clamp255(v){return Math.max(0,Math.min(255,Math.round(v)));}
const TEXC={};
function makeCanvasTex(kind){
  if(TEXC[kind])return TEXC[kind];
  const n=kind==="rock"||kind==="grass"||kind==="rings"?128:64;
  const cv=document.createElement("canvas");cv.width=n;cv.height=n;const x=cv.getContext("2d");
  const img=x.createImageData(n,n),d=img.data;
  let base=[96,88,78],vr=60;
  if(kind==="grass"){base=[74,112,44];vr=46;}
  else if(kind==="planks"){base=[158,110,64];vr=26;}
  else if(kind==="redplanks"){base=[176,46,36];vr=26;}
  else if(kind==="bark"){base=[92,64,42];vr=40;}
  else if(kind==="darkbark"){base=[66,44,28];vr=36;}
  else if(kind==="leaves"){base=[34,92,40];vr=58;}
  else if(kind==="rings"){base=[196,150,92];vr=18;}
  else if(kind==="dirt"){base=[104,82,56];vr=34;}
  for(let j=0;j<n;j++)for(let i=0;i<n;i++){
    const k=(j*n+i)*4,v=(rnd()-.5)*vr,v2=(rnd()-.5)*vr*.4;
    d[k]=clamp255(base[0]+v+v2);d[k+1]=clamp255(base[1]+v);d[k+2]=clamp255(base[2]+v-v2);d[k+3]=255;
  }
  x.putImageData(img,0,0);
  if(kind==="rock"){
    for(let b=0;b<70;b++){
      const r=3+rnd()*13,px=rnd()*n,py=rnd()*n,l=rnd()<.5;
      x.fillStyle=l?"rgba(190,180,168,.22)":"rgba(40,34,30,.28)";
      x.beginPath();x.ellipse(px,py,r,r*(.6+rnd()*.6),rnd()*3,0,Math.PI*2);x.fill();
    }
    x.strokeStyle="rgba(30,24,20,.55)";x.lineWidth=1.4;
    for(let c=0;c<16;c++){x.beginPath();let px=rnd()*n,py=rnd()*n;x.moveTo(px,py);for(let s=0;s<6;s++){px+=(rnd()-.5)*26;py+=(rnd()-.5)*26;x.lineTo(px,py);}x.stroke();}
  }else if(kind==="grass"){
    for(let b=0;b<900;b++){
      const px=rnd()*n,py=rnd()*n,g=rnd();
      x.strokeStyle=g<.5?"rgba(140,190,70,.5)":"rgba(40,80,20,.5)";x.lineWidth=1;
      x.beginPath();x.moveTo(px,py);x.lineTo(px+(rnd()-.5)*2,py-2-rnd()*4);x.stroke();
    }
    for(let b=0;b<12;b++){x.fillStyle="rgba(120,100,60,.18)";x.beginPath();x.ellipse(rnd()*n,rnd()*n,6+rnd()*14,4+rnd()*8,rnd()*3,0,Math.PI*2);x.fill();}
  }else if(kind==="planks"||kind==="redplanks"){
    const rows=4,rh=n/rows;
    for(let r=0;r<rows;r++){
      x.fillStyle="rgba(30,18,8,.75)";x.fillRect(0,Math.floor(r*rh),n,2);
      x.fillStyle="rgba(255,230,190,.14)";x.fillRect(0,Math.floor(r*rh)+2,n,1);
      const sx=Math.floor(rnd()*n);x.fillStyle="rgba(30,18,8,.7)";x.fillRect(sx,Math.floor(r*rh),2,rh);
      for(let s=0;s<3;s++){x.fillStyle="rgba(60,36,16,.3)";x.fillRect(0,Math.floor(r*rh+3+rnd()*(rh-5)),n,1);}
      for(let s=0;s<2;s++){x.fillStyle="rgba(20,12,6,.8)";x.beginPath();x.arc(sx+4+rnd()*6,r*rh+rh*.5,1.2,0,Math.PI*2);x.fill();}
    }
  }else if(kind==="bark"||kind==="darkbark"){
    for(let s=0;s<60;s++){const px=rnd()*n;x.fillStyle=rnd()<.5?"rgba(28,16,8,.5)":"rgba(170,130,90,.18)";x.fillRect(px,rnd()*n,1+rnd()*2,8+rnd()*30);}
  }else if(kind==="leaves"){
    for(let b=0;b<160;b++){x.fillStyle=rnd()<.5?"rgba(90,170,70,.35)":"rgba(10,40,14,.4)";x.beginPath();x.arc(rnd()*n,rnd()*n,1.5+rnd()*3,0,Math.PI*2);x.fill();}
  }else if(kind==="rings"){
    for(let r=2;r<n*.72;r+=2.6+rnd()*2.4){x.strokeStyle=`rgba(90,55,25,${.25+rnd()*.35})`;x.lineWidth=1+rnd();x.beginPath();x.arc(n/2,n/2,r,0,Math.PI*2);x.stroke();}
    x.strokeStyle="rgba(40,22,10,.7)";x.lineWidth=2;for(let c=0;c<3;c++){x.beginPath();x.moveTo(n/2,n/2);x.lineTo(n/2+Math.cos(rnd()*6.28)*n*.7,n/2+Math.sin(rnd()*6.28)*n*.7);x.stroke();}
  }
  TEXC[kind]=cv;return cv;
}
function texOf(kind,rx,ry){
  const t=new THREE.CanvasTexture(makeCanvasTex(kind));
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx||1,ry||rx||1);
  return t;
}
function matOf(kind,rx,ry,extra){
  return new THREE.MeshStandardMaterial(Object.assign({map:texOf(kind,rx,ry),roughness:.95,metalness:0},extra||{}));
}

/* ================================================================
   Состояние и настройки
   ================================================================ */
const C={run:false,paused:false,mode:"forest",diff:"easy",rewardMult:1,withBots:true,
  sc:null,cam:null,ren:null,clk:null,raf:null,boxEl:null,hud:null,pauseEl:null,fpsEl:null,
  col:[],dyn:[],bots:[],keys:{},R:null,half:35,
  fps:{t:0,n:0,v:0},
  pl:{pos:new THREE.Vector3(),vel:new THREE.Vector3(),yaw:0,pitch:0,gnd:false,r:.52,h:1.75,cd:0,sw:0,la:null,ra:null}};

function settings(){
  try{if(g.GameSettings&&typeof g.GameSettings.get==="function")return g.GameSettings.get();}catch(e){}
  return{sens:1,fov:75,quality:"high",showFps:false};
}
function applySettings(){
  if(!C.run||!C.ren||!C.cam)return;
  const s=settings();
  const q=s.quality==="low"?.6:s.quality==="medium"?1:Math.min(window.devicePixelRatio||1,2);
  C.ren.setPixelRatio(q);C.ren.setSize(window.innerWidth,window.innerHeight);
  C.cam.fov=Math.max(55,Math.min(115,Number(s.fov)||75));C.cam.aspect=window.innerWidth/window.innerHeight;C.cam.updateProjectionMatrix();
  if(C.fpsEl)C.fpsEl.style.display=s.showFps?"block":"none";
}

/* ================================================================
   Сложности
   ================================================================ */
const DIFF={
  easy:   {label:"ЛЁГКАЯ",   count:10,spd:9.5, jmp:11,  flee:11,react:1.6,jit:1.1,idle:.3, jumpCh:.006,wallJump:false,stun:5},
  medium: {label:"СРЕДНЯЯ",  count:12,spd:15,  jmp:13.5,flee:22,react:1.0,jit:.7, idle:.05,jumpCh:.02, wallJump:true, stun:4},
  hard:   {label:"СЛОЖНАЯ",  count:14,spd:19,  jmp:15,  flee:34,react:.6, jit:.45,idle:0,  jumpCh:.04, wallJump:true, stun:3},
  forest2:{label:"FOREST 2.0",count:12,spd:17, jmp:14.5,flee:30,react:.7, jit:.5, idle:0,  jumpCh:.03, wallJump:true, stun:3.5}
};
const BOSS={spd:26.5,jmp:17,flee:48,react:.45,jit:.25,jumpCh:.05,stun:20,tiredEvery:[6.5,9],tiredFor:1.7,tiredSpd:.22};
function diffOf(d){return DIFF[d]||DIFF.easy;}

/* ================================================================
   Строительные помощники
   ================================================================ */
function addBox(sc,col,x,y,z,w,h,d,mat,cl){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);sc.add(m);
  if(col)col.push({t:"box",x0:x-w*.5,x1:x+w*.5,y0:y-h*.5,y1:y+h*.5,z0:z-d*.5,z1:z+d*.5,cl:!!cl});return m;
}
function addCylCol(col,x,z,y0,y1,r,cl){col.push({t:"cyl",x,z,y0,y1,r,cl:!!cl});}
function addRingCol(col,x,z,r0,r1,y0,y1,g0,g1,cl){col.push({t:"ring",x,z,r0,r1,y0,y1,g0,g1,cl:!!cl});}

// Каньон: радиус стены зависит от угла (неровная «капля», как на настоящей карте)
function canyonR(a){return 96+13*Math.sin(3*a+1.3)+7*Math.sin(7*a+.4)+4*Math.sin(11*a+2.1)+3*Math.sin(17*a);}

// Сосна с ветками-платформами и кронами. Возвращает высоту.
function pine(sc,col,x,z,h,s,mats,opts){
  opts=opts||{};s=s||1;
  const grp=new THREE.Group();grp.position.set(x,0,z);
  const rB=.95*s,rT=.3*s;
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(rT,rB,h,9),mats.bark);tr.position.y=h*.5;grp.add(tr);
  addCylCol(col,x,z,0,h,rB*.8,true);
  // корни
  for(let k=0;k<4;k++){const a=k*1.57+.4;const rt=new THREE.Mesh(new THREE.BoxGeometry(1.1*s,.5,.5*s),mats.bark);rt.position.set(Math.cos(a)*rB*1.1,.25,Math.sin(a)*rB*1.1);rt.rotation.y=-a;grp.add(rt);}
  // ветки каждые ~3.4 м, в 4 осевых направлениях (так по ним можно точно бегать)
  let dirI=Math.floor(rnd()*4),by=4.2+rnd()*1.5;
  const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
  while(by<h-3.2){
    const dir=dirs[dirI%4];dirI+=1+Math.floor(rnd()*2);
    const L=(3.6+rnd()*2.6)*s,th=.42*s;
    const bx=x+dir[0]*L*.5,bz=z+dir[1]*L*.5;
    const bm=new THREE.Mesh(new THREE.BoxGeometry(dir[0]?L:th,th,dir[1]?L:th),mats.bark);bm.position.set(dir[0]*L*.5,by,dir[1]*L*.5);grp.add(bm);
    col.push({t:"box",x0:bx-(dir[0]?L*.5:th*.5),x1:bx+(dir[0]?L*.5:th*.5),y0:by-th*.5,y1:by+th*.5,z0:bz-(dir[1]?L*.5:th*.5),z1:bz+(dir[1]?L*.5:th*.5),cl:false});
    // кроны на ветке
    const nL=2+Math.floor(rnd()*2);
    for(let k=0;k<nL;k++){
      const f=.45+k*(.5/nL)+rnd()*.1,lf=new THREE.Mesh(new THREE.DodecahedronGeometry((1.3+rnd()*.6)*s,0),mats.leaf);
      lf.position.set(dir[0]*L*f+(rnd()-.5)*.8,by+.6*s+(rnd()-.3)*.5,dir[1]*L*f+(rnd()-.5)*.8);lf.scale.set(1.35,.55,1.35);lf.rotation.y=rnd()*3;grp.add(lf);
    }
    by+=2.6+rnd()*1.6;
  }
  // верхушка
  for(let k=0;k<3;k++){const lf=new THREE.Mesh(new THREE.DodecahedronGeometry((2.2-k*.5)*s,0),mats.leaf);lf.position.y=h-1.2+k*1.5;lf.scale.set(1.3,.7,1.3);lf.rotation.y=k;grp.add(lf);}
  sc.add(grp);return h;
}
// Деревянная платформа на стволе
function platform(sc,col,x,y,z,w,d,mats){
  addBox(sc,col,x,y,z,w,.32,d,mats.plank,false);
  // перила
  const rl=matOf("darkbark",2,1);
  addBox(sc,null,x,y+.7,z-d*.5,w,.1,.1,rl,false);addBox(sc,null,x,y+.7,z+d*.5,w,.1,.1,rl,false);
}
// Висячий дощатый мост между двумя точками (дуга с провисанием)
function bridge(sc,col,x1,y1,z1,x2,y2,z2,mats,sag){
  const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),n=Math.max(6,Math.round(len/1.9));
  const ux=dx/len,uz=dz/len,alongX=Math.abs(ux)>Math.abs(uz);
  const rope=new THREE.MeshStandardMaterial({color:0x8b6b3e,roughness:1});
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,px=x1+dx*t,pz=z1+dz*t,py=y1+(y2-y1)*t-Math.sin(t*Math.PI)*(sag||1.3);
    const pw=len/n+.1;
    addBox(sc,col,px,py,pz,alongX?pw:2.6,.22,alongX?2.6:pw,mats.plank,false);
    if(i%2===0){
      // канаты-стойки
      const post=new THREE.Mesh(new THREE.BoxGeometry(.1,1.1,.1),rope);post.position.set(px+(alongX?0:1.25),py+.55,pz+(alongX?1.25:0));sc.add(post);
      const post2=post.clone();post2.position.set(px-(alongX?0:1.25),py+.55,pz-(alongX?1.25:0));sc.add(post2);
    }
  }
  // натянутые канаты
  const mid=new THREE.Vector3((x1+x2)/2,(y1+y2)/2-(sag||1.3)*.75+1,(z1+z2)/2);
  [1,-1].forEach(sd=>{
    const r=new THREE.Mesh(new THREE.BoxGeometry(alongX?len:.08,.08,alongX?.08:len),rope);
    r.position.set(mid.x+(alongX?0:sd*1.25),mid.y,mid.z+(alongX?sd*1.25:0));sc.add(r);
  });
}

/* ================================================================
   FOREST — большая карта в стиле настоящей (каньон, пень, мост, домик)
   ================================================================ */
function buildForest1(sc,col,dyn){
  seed=424242;
  sc.background=new THREE.Color(0x9ccbf2);sc.fog=new THREE.FogExp2(0xa7cde8,.0045);
  sc.add(new THREE.HemisphereLight(0xdbeafe,0x2f4a1a,.6));
  const sun=new THREE.DirectionalLight(0xfff1d6,.85);sun.position.set(80,140,60);sc.add(sun);
  const fill=new THREE.DirectionalLight(0xbcd7ff,.22);fill.position.set(-60,80,-90);sc.add(fill);

  const mats={
    rock:matOf("rock",6,3,{color:0xbfb4a6}),rockBig:matOf("rock",2,2,{color:0xb5aa9c}),grass:matOf("grass",30,30,{color:0xcfd6bd}),dirt:matOf("dirt",6,6),
    plank:matOf("planks",2,2),red:matOf("redplanks",2,2),bark:matOf("bark",2,4),darkbark:matOf("darkbark",3,3),
    leaf:new THREE.MeshStandardMaterial({map:texOf("leaves",1,1),roughness:.9,flatShading:true}),
    rings:matOf("rings",1,1)
  };
  C.R=canyonR;C.half=0;

  // Земля
  const gnd=new THREE.Mesh(new THREE.CircleGeometry(135,64),mats.grass);gnd.rotation.x=-Math.PI*.5;sc.add(gnd);
  // Тропинки/проплешины
  for(let i=0;i<9;i++){const a=rnd()*6.28,d=20+rnd()*55;const pt=new THREE.Mesh(new THREE.CircleGeometry(4+rnd()*7,12),mats.dirt);pt.rotation.x=-Math.PI*.5;pt.position.set(Math.cos(a)*d,.03,Math.sin(a)*d);sc.add(pt);}

  // Стены каньона (72 сегмента вокруг, высота 70, с уступами)
  const N=72;
  for(let i=0;i<N;i++){
    const a=(i+.5)/N*Math.PI*2,r=canyonR(a)+5,w=(2*Math.PI*r)/N*1.35,hgt=62+Math.sin(i*1.7)*6+rnd()*6;
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,hgt,10),i%2?mats.rock:mats.rockBig);
    m.position.set(Math.cos(a)*r,hgt*.5-1,Math.sin(a)*r);m.rotation.y=-(a)+Math.PI*.5;m.rotation.x=(rnd()-.5)*.06;sc.add(m);
    // второй, наклонённый ряд сверху — визуально «нависающий» каньон
    if(i%3===0){const m2=new THREE.Mesh(new THREE.BoxGeometry(w*1.6,18,12),mats.rockBig);m2.position.set(Math.cos(a)*(r-2),hgt-6,Math.sin(a)*(r-2));m2.rotation.y=-(a)+Math.PI*.5;m2.rotation.z=(rnd()-.5)*.3;sc.add(m2);}
  }
  // Уступы на стенах каньона — паркур-путь наверх (осевые боксы с коллизией)
  for(let i=0;i<14;i++){
    const a=(i/14)*Math.PI*2+.3,r=canyonR(a)-4-rnd()*3,y=3+(i%7)*3.4+rnd();
    addBox(sc,col,Math.cos(a)*r,y,Math.sin(a)*r,5+rnd()*3,1.2,5+rnd()*3,mats.rock,false);
  }
  // Валуны
  for(let i=0;i<16;i++){
    const a=rnd()*6.28,d=30+rnd()*50,s=1.2+rnd()*2.2;
    const b=new THREE.Mesh(new THREE.DodecahedronGeometry(s,0),mats.rock);b.position.set(Math.cos(a)*d,s*.55,Math.sin(a)*d);b.rotation.set(rnd(),rnd(),rnd());b.scale.set(1.3,.8,1);sc.add(b);
    addCylCol(col,b.position.x,b.position.z,0,s*1.1,s*1.1,true);
  }

  // Холм с большим полым пнём в центре-севере
  const sx=0,sz=-26;
  [[22,1.1],[16,2.2]].forEach(t=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(t[0],t[0]+3,t[1],24),mats.dirt);m.position.set(sx,t[1]*.5,sz);sc.add(m);addCylCol(col,sx,sz,0,t[1],t[0]+.4,false);});
  const baseY=2.2,r0=9,r1=11.4,sh=12.5,gap0=Math.PI*.5-.42,gap1=Math.PI*.5+.42; // вход со стороны центра карты (+z)
  const segs=40;
  for(let i=0;i<segs;i++){
    const a=(i+.5)/segs*Math.PI*2;if(a>gap0&&a<gap1)continue;
    const rr=(r0+r1)*.5,w=(2*Math.PI*rr)/segs*1.2;
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,sh+rnd()*1.2,r1-r0),mats.darkbark);
    m.position.set(sx+Math.cos(a)*rr,baseY+sh*.5,sz+Math.sin(a)*rr);m.rotation.y=-a+Math.PI*.5;sc.add(m);
  }
  addRingCol(col,sx,sz,r0,r1,baseY,baseY+sh,gap0,gap1,true);
  // Пол внутри и кольцо-рим сверху (по нему можно ходить)
  const inner=new THREE.Mesh(new THREE.CircleGeometry(r0,32),mats.rings);inner.rotation.x=-Math.PI*.5;inner.position.set(sx,baseY+.05,sz);sc.add(inner);
  const rim=new THREE.Mesh(new THREE.RingGeometry(r0-.2,r1+.2,40),mats.rings);rim.rotation.x=-Math.PI*.5;rim.position.set(sx,baseY+sh+.02,sz);sc.add(rim);
  // Платформа-«язык» внутри пня на высоте и лесенка на рим снаружи (спираль)
  addBox(sc,col,sx,baseY+5.5,sz-3,6,.4,4,mats.plank,false);
  for(let k=0;k<16;k++){
    const a=gap1+.5+k*.27,rr=r1+2.2,y=baseY+.6+k*((sh-.2)/15);
    addBox(sc,col,sx+Math.cos(a)*rr,y,sz+Math.sin(a)*rr,2.6,.36,2.6,mats.plank,false);
  }

  // Деревья: кольцами вокруг, не задевая пень/строения
  const trees=[];
  const placeTree=(x,z,h,s)=>{trees.push({x,z,h,s});pine(sc,col,x,z,h,s,mats);};
  const forbidden=[[sx,sz,26],[-54,32,10],[34,38,9],[0,0,8]];
  let tries=0;
  while(trees.length<46&&tries<900){
    tries++;
    const a=rnd()*6.28,d=20+rnd()*66,x=Math.cos(a)*d,z=Math.sin(a)*d;
    if(d>canyonR(a)-11)continue;
    if(forbidden.some(f=>Math.hypot(x-f[0],z-f[1])<f[2]))continue;
    if(trees.some(t=>Math.hypot(x-t.x,z-t.z)<8.2))continue;
    placeTree(x,z,24+rnd()*14,.95+rnd()*.5);
  }

  // Два дерева-опоры с платформами и большой висячий мост между ними (как на фото)
  placeTree(-19,8,34,1.3);placeTree(19,6,34,1.3);
  platform(sc,col,-19,10.5,8,5.5,5.5,mats);platform(sc,col,19,10.5,6,5.5,5.5,mats);
  bridge(sc,col,-16.3,10.5,8,16.3,10.5,6,mats,1.6);
  // Лестница-стремянка на платформу слева
  for(let r=0;r<12;r++)addBox(sc,col,-22.6,.6+r*.85,8+r*.55,1.6,.22,.7,mats.plank,false);
  // Ещё мостики от платформ к пню и к уступам
  bridge(sc,col,19,10.5,3.3,8,baseY+sh,sz+r1+1.4,mats,1.0);
  platform(sc,col,8,baseY+sh,sz+r1+1.4,4,4,mats);
  bridge(sc,col,-19,10.5,10.8,-38,14,38,mats,1.4);platform(sc,col,-38,14,38,4.5,4.5,mats);

  // Красный домик (сарай) у стены
  const hx=-54,hz=32;
  addBox(sc,col,hx,.25,hz,8,.5,7,mats.plank,false);
  addBox(sc,col,hx,2.1,hz-3.4,8,3.3,.3,mats.red,true);
  addBox(sc,col,hx-3.9,2.1,hz,.3,3.3,7,mats.red,true);
  addBox(sc,col,hx+3.9,2.1,hz-1.2,.3,3.3,4.4,mats.red,true);   // стена с проёмом-дверью
  addBox(sc,col,hx-1.5,2.1,hz+3.4,5,3.3,.3,mats.red,true);
  addBox(sc,col,hx,3.95,hz,8.6,.4,7.6,mats.darkbark,false);      // плоский потолок-крыша (можно стоять)
  const roofL=new THREE.Mesh(new THREE.BoxGeometry(4.8,.3,8),mats.red);roofL.position.set(hx-2.1,5.1,hz);roofL.rotation.z=.5;sc.add(roofL);
  const roofR=roofL.clone();roofR.position.set(hx+2.1,5.1,hz);roofR.rotation.z=-.5;sc.add(roofR);
  addBox(sc,col,hx,5.8,hz,1.2,.6,8,mats.red,false);

  // Беседка с гирляндами и табло
  const gx=34,gz=38;
  addBox(sc,col,gx,.25,gz,8,.5,8,mats.plank,false);
  [[-3.4,-3.4],[3.4,-3.4],[-3.4,3.4],[3.4,3.4]].forEach(p=>addBox(sc,col,gx+p[0],2.5,gz+p[1],.45,4.5,.45,mats.darkbark,true));
  addBox(sc,col,gx,4.95,gz,9,.4,9,mats.red,false);
  const gCols=[0xff3b30,0xffcc00,0x34c759,0x007aff,0xaf52de];
  for(let i=0;i<16;i++){const b=new THREE.Mesh(new THREE.SphereGeometry(.15,6,6),new THREE.MeshBasicMaterial({color:gCols[i%5]}));b.position.set(gx-3.8+(i%4)*2.5,4.6,gz+(i<8?-4.1:4.1));sc.add(b);}
  addBox(sc,col,gx,1,gz,2.4,.2,1.5,mats.plank,false);
  const boardCv=document.createElement("canvas");boardCv.width=256;boardCv.height=128;
  const bx=boardCv.getContext("2d");bx.fillStyle="#0f172a";bx.fillRect(0,0,256,128);
  bx.fillStyle="#38bdf8";bx.font="bold 24px monospace";bx.fillText("ГТАГ — FOREST",24,42);
  bx.fillStyle="#e2e8f0";bx.font="18px monospace";bx.fillText("ЛКМ — ТЕГ БОТОВ",24,80);bx.fillText("ESC — МЕНЮ",24,108);
  const board=new THREE.Mesh(new THREE.BoxGeometry(2.8,1.5,.15),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(boardCv)}));
  board.position.set(gx,2.5,gz-3.3);sc.add(board);

  // Костёр
  const fx=12,fz=52;
  for(let i=0;i<8;i++){const a=(i/8)*Math.PI*2;addBox(sc,null,fx+Math.cos(a)*1.3,.3,fz+Math.sin(a)*1.3,.6,.5,.6,mats.rock,false);}
  const fire=new THREE.Mesh(new THREE.ConeGeometry(.75,1.5,6),new THREE.MeshBasicMaterial({color:0xff5500}));fire.position.set(fx,.8,fz);sc.add(fire);
  const fl=new THREE.PointLight(0xff6a00,1.4,16);fl.position.set(fx,2,fz);sc.add(fl);
  dyn.push({up(dt,el){fire.scale.y=1+Math.sin(el*9)*.15;fl.intensity=1.3+Math.sin(el*13)*.3;}});

  // Двойные каменные стены для wall-jump
  addBox(sc,col,52,8,-28,1.8,16,16,mats.rock,true);addBox(sc,col,58,8,-28,1.8,16,16,mats.rock,true);
  // Пара каменных столбов-ступеней
  for(let i=0;i<5;i++)addBox(sc,col,-48-i*4,1.5+i*2.2,-30+i*3,3.5,3+i*4.4,3.5,mats.rock,true);

  // Летающие жуки Даг и Доглина
  [{n:"Даг",c:0xef4444,p:new THREE.Vector3(2,6.5,2),v:new THREE.Vector3(7.5,1.8,5.2)},
   {n:"Доглина",c:0x38bdf8,p:new THREE.Vector3(-6,7.2,-4),v:new THREE.Vector3(-6.8,-1.5,6.1)}].forEach(bg=>{
    const m=new THREE.Mesh(new THREE.SphereGeometry(.42,8,8),new THREE.MeshStandardMaterial({color:bg.c,roughness:.3}));
    const lb=P.tag(bg.n,false);lb.position.y=.9;m.add(lb);m.position.copy(bg.p);sc.add(m);
    dyn.push({up(dt){m.position.addScaledVector(bg.v,dt);
      const d=Math.hypot(m.position.x,m.position.z);if(d>60){bg.v.x*=-1;bg.v.z*=-1;}
      if(m.position.y<2||m.position.y>22)bg.v.y*=-1;}});
  });

  return{spawn:new THREE.Vector3(0,.5,2)};
}

/* ================================================================
   FOREST 2.0 — сумеречная арена 1000×1000 с лавой и боссами
   ================================================================ */
function buildForest2(sc,col){
  seed=777;
  sc.background=new THREE.Color(0x1f1116);sc.fog=new THREE.FogExp2(0x2a141c,.0026);
  sc.add(new THREE.HemisphereLight(0xffedd5,0x451a03,1.0));
  const sun=new THREE.DirectionalLight(0xff7b39,1.25);sun.position.set(120,180,90);sc.add(sun);
  const mats={rock:matOf("rock",40,4,{color:0x8a6a66}),plank:matOf("planks",2,2),bark:matOf("darkbark",2,4),
    leaf:new THREE.MeshStandardMaterial({map:texOf("leaves",1,1),color:0xc08090,roughness:.9,flatShading:true})};
  C.R=null;C.half=498;
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),matOf("grass",120,120,{color:0x6a5a70}));gnd.rotation.x=-Math.PI*.5;sc.add(gnd);
  addBox(sc,col,0,22,-505,1020,44,10,mats.rock,true);addBox(sc,col,0,22,505,1020,44,10,mats.rock,true);
  addBox(sc,col,-505,22,0,10,44,1000,mats.rock,true);addBox(sc,col,505,22,0,10,44,1000,mats.rock,true);
  const lavaM=new THREE.MeshBasicMaterial({color:0xff3b00});
  for(let i=0;i<24;i++){
    const lx=((i*173)%820)-410,lz=((i*293)%820)-410;if(Math.hypot(lx,lz)<35)continue;
    const pool=new THREE.Mesh(new THREE.CylinderGeometry(8+(i%7)*2,9+(i%7)*2,.12,8),lavaM);pool.position.set(lx,.06,lz);sc.add(pool);
    const pl=new THREE.PointLight(0xff4400,1.2,40);pl.position.set(lx,3,lz);sc.add(pl);
  }
  for(let i=0;i<60;i++){
    const a=i*2.39996,d=28+(i/60)*420;
    pine(sc,col,Math.cos(a)*d,Math.sin(a)*d,22+(i%3)*6,1.3+(i%3)*.2,mats);
  }
  addBox(sc,col,35,12,0,2,24,18,mats.rock,true);addBox(sc,col,41,12,0,2,24,18,mats.rock,true);
  for(let i=0;i<10;i++)addBox(sc,col,-60+i*14,2+(i%4)*3,60,5,1,5,mats.plank,false);
  return{spawn:new THREE.Vector3(0,.5,0)};
}

/* ================================================================
   Руки от первого лица
   ================================================================ */
function buildFPHands(cam){
  const rig=new THREE.Group(),mat=new THREE.MeshStandardMaterial({map:P.tex("fur",0x26282c),roughness:.75,flatShading:true});
  const mk=s=>{
    const pv=new THREE.Group();pv.position.set(s*.42,-.34,-.45);
    const fa=new THREE.Mesh(new THREE.CylinderGeometry(.08,.09,.55,5),mat);fa.rotation.x=Math.PI*.42;fa.rotation.z=-s*.15;fa.position.set(0,-.02,-.18);pv.add(fa);
    const pm=new THREE.Mesh(new THREE.BoxGeometry(.14,.08,.14),mat);pm.position.set(-s*.03,.02,-.44);pv.add(pm);
    for(let f=0;f<3;f++){const fg=new THREE.Mesh(new THREE.BoxGeometry(.035,.035,.14),mat);fg.position.set(-s*.03+(f-1)*.05,.02,-.54);fg.rotation.y=(f-1)*-.28;pv.add(fg);}
    rig.add(pv);return pv;
  };
  C.pl.la=mk(-1);C.pl.ra=mk(1);cam.add(rig);
}


/* ================================================================
   Боты и боссы
   ================================================================ */
function furMat(ch){try{return ch.root.children[0].material;}catch(e){return null;}}
function spawnBots(sc,mode,diff){
  C.bots=[];
  if(!C.withBots)return;
  const D=diffOf(diff);
  const names=["MonkePro","KiberKot","BananV2","ShadowTag","PixelRunner","LavaJumper","TreeKing","FastPaw","NeonFur","StumpMaster","SkyClimber","GTagNinja","QuickMonke","ZeroPing"];
  const cols=[0x26282c,0x3b82f6,0x10b981,0xf59e0b,0x8b5cf6,0xec4899,0x06b6d4,0x84cc16,0xf97316,0x6366f1,0x14b8a6,0xe11d48,0x0ea5e9,0xa3e635];
  const hCols=[0xef4444,0x3b82f6,0xeab308,0x22c55e,0xa855f7];
  const n=Math.min(names.length,D.count);
  for(let i=0;i<n;i++){
    const ch=P.char({fur:cols[i],hat:i%5,hatCol:hCols[i%5],lava:false});
    const a=(i/n)*Math.PI*2,d=mode==="forest2"?32+(i%4)*24:14+(i%3)*7;
    ch.root.position.set(Math.cos(a)*d,.2,Math.sin(a)*d);
    const tg=P.tag(names[i],false);tg.position.y=2.35;ch.root.add(tg);sc.add(ch.root);
    C.bots.push({name:names[i],boss:false,ch,fur:furMat(ch),pos:ch.root.position,vel:new THREE.Vector3(),gnd:false,
      spd:D.spd*(.92+(i%4)*.05),jmp:D.jmp,flee:D.flee,react:D.react,jit:D.jit,idle:D.idle,jumpCh:D.jumpCh,wallJump:D.wallJump,stun:D.stun,
      ang:a,tm:(i*.3)%2,cd:0,wc:0,idling:false,tired:0,nextTired:0});
  }
  if(mode==="forest2"){
    [{name:"tapo4ek",x:44,z:28,a:.8},{name:"sane4ek",x:-46,z:-34,a:3.9}].forEach((b,i)=>{
      const ch=P.char({fur:0xff3300,hat:2,hatCol:0xffaa00,lava:true});
      ch.root.scale.set(1.25,1.25,1.25);ch.root.position.set(b.x,.2,b.z);
      const lt=new THREE.PointLight(0xff3b00,2.2,18);lt.position.y=1.6;ch.root.add(lt);
      const tg=P.tag(b.name,true);tg.position.y=2.55;ch.root.add(tg);sc.add(ch.root);
      C.bots.push({name:b.name,boss:true,ch,fur:furMat(ch),pos:ch.root.position,vel:new THREE.Vector3(),gnd:false,
        spd:BOSS.spd,jmp:BOSS.jmp,flee:BOSS.flee,react:BOSS.react,jit:BOSS.jit,idle:0,jumpCh:BOSS.jumpCh,wallJump:true,stun:BOSS.stun,
        ang:b.a,tm:.5,cd:0,wc:0,idling:false,tired:0,nextTired:BOSS.tiredEvery[0]+i*1.5});
    });
  }
}

/* ================================================================
   Физика: боксы, цилиндры (стволы/валуны), кольца (полый пень), граница каньона
   ================================================================ */
function inGap(c,a){if(c.g0===undefined)return false;let x=a;while(x<0)x+=Math.PI*2;while(x>=Math.PI*2)x-=Math.PI*2;return x>c.g0&&x<c.g1;}
function stepPhys(e,dt,isPl){
  const p=e.pos,v=e.vel,r=isPl?C.pl.r:.55,h=isPl?C.pl.h:1.8;
  v.y-=32*dt;let wall=false;
  const yOv=c=>p.y+h>c.y0+.05&&p.y<c.y1-.05;
  // --- X ---
  p.x+=v.x*dt;
  for(let i=0;i<C.col.length;i++){
    const c=C.col[i];if(!yOv(c))continue;
    if(c.t==="box"){
      if(p.z+r>c.z0&&p.z-r<c.z1&&p.x+r>c.x0&&p.x-r<c.x1){p.x=v.x>0?c.x0-r:c.x1+r;v.x=0;if(c.cl)wall=true;}
    }else if(c.t==="cyl"){
      const dx=p.x-c.x,dz=p.z-c.z,ds=Math.hypot(dx,dz),md=c.r+r;
      if(ds<md&&ds>.0001){p.x=c.x+(dx/ds)*md;p.z=c.z+(dz/ds)*md;if(c.cl)wall=true;}
    }else if(c.t==="ring"){
      const dx=p.x-c.x,dz=p.z-c.z,ds=Math.hypot(dx,dz);
      if(ds>c.r0-r&&ds<c.r1+r&&ds>.0001&&!inGap(c,Math.atan2(dz,dx))){
        const mid=(c.r0+c.r1)*.5,nd=ds<mid?c.r0-r:c.r1+r;p.x=c.x+(dx/ds)*nd;p.z=c.z+(dz/ds)*nd;if(c.cl)wall=true;
      }
    }
  }
  // --- Z ---
  p.z+=v.z*dt;
  for(let i=0;i<C.col.length;i++){
    const c=C.col[i];if(c.t!=="box"||!yOv(c))continue;
    if(p.x+r>c.x0&&p.x-r<c.x1&&p.z+r>c.z0&&p.z-r<c.z1){p.z=v.z>0?c.z0-r:c.z1+r;v.z=0;if(c.cl)wall=true;}
  }
  // --- Граница арены ---
  if(C.R){
    const ds=Math.hypot(p.x,p.z);if(ds>.001){const lim=C.R(Math.atan2(p.z,p.x))-r-1.2;if(ds>lim){p.x*=lim/ds;p.z*=lim/ds;v.x*=.2;v.z*=.2;wall=true;}}
  }else{
    const lim=C.half-r-.2;
    if(p.x<-lim){p.x=-lim;v.x=0;wall=true;}if(p.x>lim){p.x=lim;v.x=0;wall=true;}
    if(p.z<-lim){p.z=-lim;v.z=0;wall=true;}if(p.z>lim){p.z=lim;v.z=0;wall=true;}
  }
  // --- Y ---
  e.gnd=false;p.y+=v.y*dt;
  if(p.y<=0){p.y=0;v.y=0;e.gnd=true;}
  for(let i=0;i<C.col.length;i++){
    const c=C.col[i];let over=false;
    if(c.t==="box")over=p.x+r>c.x0&&p.x-r<c.x1&&p.z+r>c.z0&&p.z-r<c.z1;
    else if(c.t==="cyl")over=Math.hypot(p.x-c.x,p.z-c.z)<c.r+r*.6;
    else{const ds=Math.hypot(p.x-c.x,p.z-c.z);over=ds>c.r0-r*.6&&ds<c.r1+r*.6&&!inGap(c,Math.atan2(p.z-c.z,p.x-c.x));}
    if(!over)continue;
    if(v.y<=0&&p.y<=c.y1&&p.y>=c.y1-.9){p.y=c.y1;v.y=0;e.gnd=true;}
    else if(v.y>0&&p.y+h>=c.y0&&p.y<c.y0&&p.y+h<c.y0+1){p.y=c.y0-h;v.y=0;}
  }
  if(!e.gnd&&wall&&v.y<-2.5)v.y=-2.5; // скольжение по стене
  return wall;
}

/* ================================================================
   Награды
   ================================================================ */
function tagReward(){
  let base=250;
  try{
    if(typeof g.getGTagTagReward==="function"){const v=Number(g.getGTagTagReward());if(v>0&&isFinite(v))base=v;}
    else if(typeof g.getGTagBaseReward==="function"){const v=Number(g.getGTagBaseReward());if(v>0&&isFinite(v))base=v;}
  }catch(e){}
  return Math.round(base*(C.rewardMult||1));
}
function state(){return g.gameState&&typeof g.gameState==="object"?g.gameState:null;}
function giveMoney(amount){
  const st=state();if(!st)return;
  if(typeof st.money!=="number"||!isFinite(st.money))st.money=0;
  st.money+=amount;st.totalGTagTags=(st.totalGTagTags||0)+1;
  if(typeof g.updateUI==="function")try{g.updateUI();}catch(e){}
  if(typeof g.saveGame==="function")try{g.saveGame();}catch(e){}
  updateHudMoney();
}
function reward(bot){
  const st=state();
  if(bot.boss){
    // Босс: выдаём ВЕСЬ баланс игрока ×2 (баланс утраивается). Минимум — 100 обычных тегов.
    const bal=st&&typeof st.money==="number"?st.money:0;
    const earned=Math.max(Math.round(bal*2),tagReward()*100);
    giveMoney(earned);return earned;
  }
  const earned=tagReward();giveMoney(earned);return earned;
}
function fmt(n){try{if(typeof g.formatNumber==="function")return g.formatNumber(n);}catch(e){}return Math.floor(n).toString();}
function updateHudMoney(){
  if(!C.hud)return;const el=C.hud.querySelector("#gt-money");if(!el)return;
  const st=state();el.innerHTML=`💰 Баланс: <b>$${fmt(st?st.money:0)}</b><br><span style="opacity:.85;font-size:12px;">За тег: +$${fmt(tagReward())}${C.mode==="forest2"?' • Босс: +баланс×2':''}</span>`;
}

let toastT=null;
function toast(msg,big){
  if(!C.hud)return;const el=C.hud.querySelector("#gt-msg");if(!el)return;
  el.textContent=msg;el.style.opacity="1";el.style.background=big?"rgba(220,38,38,.95)":"rgba(22,163,74,.92)";el.style.fontSize=big?"22px":"16px";
  if(toastT)clearTimeout(toastT);toastT=setTimeout(()=>{if(el)el.style.opacity="0";},big?4000:2400);
}

/* ================================================================
   Тег по ЛКМ
   ================================================================ */
function onLMB(){
  if(!C.run||C.paused)return;C.pl.sw=.26;if(C.pl.cd>0)return;
  const fwd=new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(C.pl.pitch,C.pl.yaw,0,"YXZ"));
  const eye=C.pl.pos.clone().add(new THREE.Vector3(0,1.55,0));
  let hit=null,best=1e9;
  for(const b of C.bots){
    if(b.cd>0)continue;
    const reach=b.boss?4.6:4.2;
    const to=b.pos.clone().add(new THREE.Vector3(0,1.1,0)).sub(eye),d=to.length();
    if(d>reach)continue;
    const dot=fwd.dot(to.clone().normalize());
    if(dot<.42&&d>1.6)continue; // вплотную — засчитываем даже сбоку
    if(d<best){best=d;hit=b;}
  }
  C.pl.cd=.3;
  if(hit){
    hit.cd=hit.stun;hit.tm=0;
    const push=hit.pos.clone().sub(C.pl.pos).setY(0).normalize();
    hit.vel.set(push.x*14,8,push.z*14);
    const e=reward(hit);
    if(hit.boss)toast(`🔥 БОСС ${hit.name} ПОЙМАН! +$${fmt(e)} (баланс ×2!)`,true);
    else toast(`ТЕГ: ${hit.name}! +$${fmt(e)}`);
  }
}

/* ================================================================
   Ввод, захват мыши, пауза
   ================================================================ */
let lockT=null,wasLocked=false;
function isLocked(){return !!(C.ren&&document.pointerLockElement===C.ren.domElement);}
function lockMouse(){
  if(!C.run||C.paused||!C.ren||isLocked())return;
  const el=C.ren.domElement;if(!el.requestPointerLock)return;
  try{const p=el.requestPointerLock();if(p&&typeof p.catch==="function")p.catch(()=>{});}catch(er){}
}
function plc(){
  if(!C.run)return;
  if(isLocked()){wasLocked=true;if(C.boxEl)C.boxEl.style.cursor="none";}
  else{
    if(C.boxEl)C.boxEl.style.cursor="";
    // Мышь отпущена (ESC / свёрнуто окно) — открываем меню паузы
    if(wasLocked&&!C.paused)setPaused(true);
    wasLocked=false;
  }
}
function ple(){}
function kd(e){
  if(!C.run)return;
  if(e.code==="Escape"||e.key==="Escape"){e.preventDefault();setPaused(!C.paused);return;}
  if(C.paused)return;
  C.keys[e.code]=true;
}
function ku(e){C.keys[e.code]=false;}
function mm(e){if(!C.run||C.paused)return;const s=(Number(settings().sens)||1)*.0022;C.pl.yaw-=e.movementX*s;C.pl.pitch=Math.max(-1.48,Math.min(1.48,C.pl.pitch-e.movementY*s));}
function md(e){
  if(!C.run||C.paused)return;
  if(e.target&&C.hud&&C.hud.contains(e.target))return;
  if(e.button===0){lockMouse();onLMB();}
}
function rs(){if(!C.run||!C.ren||!C.cam)return;applySettings();}
function onSettingsChanged(){applySettings();}

function setPaused(p){
  if(!C.run||C.paused===p)return;
  C.paused=p;C.keys={};
  if(C.pauseEl)C.pauseEl.style.display=p?"flex":"none";
  if(p)refreshPauseStats();
  if(p){if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}if(C.boxEl)C.boxEl.style.cursor="";}
  else{if(C.clk)C.clk.getDelta();lockMouse();}
}
function buildPauseMenu(box){
  const el=document.createElement("div");
  el.style.cssText="position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(15,23,42,.55);z-index:10005;font-family:system-ui,-apple-system,sans-serif;";
  el.innerHTML=`<div style="width:min(92vw,1100px);height:min(90vh,760px);background:#ffffff;border-radius:26px;border:1px solid #e2e8f0;padding:34px 40px;display:flex;flex-direction:column;color:#0f172a;box-shadow:0 30px 80px rgba(0,0,0,.35);">
      <div style="font-size:34px;font-weight:900;color:#0284c7;">⏸ Пауза — ГТаг 3D</div>
      <div style="margin-top:6px;color:#64748b;font-weight:600;">${C.mode==="forest2"?"FOREST 2.0 • боссы tapo4ek и sane4ek":"FOREST • сложность: "+diffOf(C.diff).label} • награды ×${C.rewardMult}</div>
      <div id="gt-pause-stats" style="margin-top:22px;display:grid;grid-template-columns:repeat(3,1fr);gap:14px;"></div>
      <div style="margin-top:auto;display:flex;flex-direction:column;gap:12px;max-width:520px;">
        <button id="gt-resume" style="padding:16px;border:none;border-radius:14px;background:#16a34a;color:#fff;font-weight:900;font-size:18px;cursor:pointer;">▶ Продолжить (ESC)</button>
        <button id="gt-settings" style="padding:14px;border:1px solid #cbd5e1;border-radius:14px;background:#f8fafc;color:#0f172a;font-weight:800;font-size:16px;cursor:pointer;">⚙ Настройки</button>
        <button id="gt-exit" style="padding:14px;border:none;border-radius:14px;background:#dc2626;color:#fff;font-weight:800;font-size:16px;cursor:pointer;">⏏ Выйти в главное меню</button>
      </div>
      <div style="margin-top:14px;font-size:12px;color:#94a3b8;">WASD — бег • Пробел — прыжок (у стены — отскок) • ЛКМ — тег • ESC — меню</div>
    </div>`;
  box.appendChild(el);
  el.querySelector("#gt-resume").onclick=()=>setPaused(false);
  el.querySelector("#gt-exit").onclick=()=>API.stop();
  el.querySelector("#gt-settings").onclick=()=>{if(g.GameSettings&&typeof g.GameSettings.open==="function")g.GameSettings.open();else toast("Файл settings.js не подключён");};
  el.addEventListener("mousedown",e=>e.stopPropagation());
  return el;
}
function refreshPauseStats(){
  if(!C.pauseEl)return;const st=state();const box=C.pauseEl.querySelector("#gt-pause-stats");if(!box)return;
  const card=(t,v)=>`<div style="border:1px solid #e2e8f0;border-radius:16px;padding:14px 16px;background:#f8fafc;"><div style="font-size:12px;color:#64748b;font-weight:700;">${t}</div><div style="font-size:22px;font-weight:900;color:#0f172a;margin-top:4px;">${v}</div></div>`;
  box.innerHTML=card("Баланс","$"+fmt(st?st.money:0))+card("За один тег","+$"+fmt(tagReward()))+card("Всего тегов",fmt(st?(st.totalGTagTags||0):0));
}

/* ================================================================
   Игровой цикл
   ================================================================ */
function loop(){
  if(!C.run)return;C.raf=requestAnimationFrame(loop);
  const rawDt=C.clk.getDelta(),dt=C.paused?0:Math.min(rawDt,.05),el=C.clk.elapsedTime;
  // FPS
  C.fps.n++;C.fps.t+=rawDt;if(C.fps.t>=.5){C.fps.v=Math.round(C.fps.n/C.fps.t);C.fps.n=0;C.fps.t=0;if(C.fpsEl)C.fpsEl.textContent=C.fps.v+" FPS";}
  if(!C.paused){
    const mf=(C.keys["KeyW"]?1:0)-(C.keys["KeyS"]?1:0),mr=(C.keys["KeyD"]?1:0)-(C.keys["KeyA"]?1:0);
    const dir=new THREE.Vector3(-Math.sin(C.pl.yaw)*mf+Math.cos(C.pl.yaw)*mr,0,-Math.cos(C.pl.yaw)*mf-Math.sin(C.pl.yaw)*mr);
    if(dir.lengthSq()>0){dir.normalize();C.pl.vel.x=dir.x*20;C.pl.vel.z=dir.z*20;}else{C.pl.vel.x=0;C.pl.vel.z=0;}
    if(C.keys["Space"]&&C.pl.gnd){C.pl.vel.y=14.5;C.pl.gnd=false;C.keys["Space"]=false;}
    const wall=stepPhys(C.pl,dt,true);
    if(wall&&C.keys["Space"]&&!C.pl.gnd){C.pl.vel.y=11.5;C.keys["Space"]=false;}

    if(C.pl.cd>0)C.pl.cd-=dt;if(C.pl.sw>0)C.pl.sw-=dt;
    if(C.pl.la&&C.pl.ra){
      const wb=dir.lengthSq()>0&&C.pl.gnd?Math.sin(el*12)*.04:0;
      const sp=C.pl.sw>0?Math.sin((1-C.pl.sw/.26)*Math.PI):0;
      C.pl.ra.position.set(.42,-.34+wb+sp*.14,-.45-sp*.48);C.pl.ra.rotation.x=sp*.45;
      C.pl.la.position.set(-.42,-.34-wb,-.45);
    }
    for(const d of C.dyn)d.up(dt,el);

    // Боты: убегают от игрока, паркурят, боссы — очень быстрые, но иногда «выдыхаются»
    for(let i=0;i<C.bots.length;i++){
      const b=C.bots[i];
      if(b.cd>0){b.cd-=dt;if(b.fur){b.fur.emissive.setHex(0xff2200);b.fur.emissiveIntensity=.35+Math.sin(el*14)*.3;}}
      else if(b.fur&&!b.boss&&b.fur.emissiveIntensity!==0){b.fur.emissive.setHex(0);b.fur.emissiveIntensity=0;}
      b.tm-=dt;
      const toP=C.pl.pos.clone().sub(b.pos),ds=Math.hypot(toP.x,toP.z);
      let spd=b.spd;
      if(b.boss){
        b.nextTired-=dt;
        if(b.tired>0){b.tired-=dt;spd*=BOSS.tiredSpd;}
        else if(b.nextTired<=0){b.tired=BOSS.tiredFor;b.nextTired=BOSS.tiredEvery[0]+Math.random()*(BOSS.tiredEvery[1]-BOSS.tiredEvery[0]);}
      }
      if(b.tm<=0){
        b.tm=b.react*(.6+Math.random()*.8);
        b.idling=Math.random()<b.idle;
        if(ds<b.flee&&!b.idling){b.ang=Math.atan2(-toP.x,-toP.z)+(Math.random()-.5)*b.jit*2;}
        else b.ang+=(Math.random()-.5)*2.0;
        // Не упираться в край арены — поворачиваем к центру
        const dc=Math.hypot(b.pos.x,b.pos.z),lim=C.R?C.R(Math.atan2(b.pos.z,b.pos.x))-10:C.half-14;
        if(dc>lim)b.ang=Math.atan2(-b.pos.x,-b.pos.z)+(Math.random()-.5)*1.2;
      }
      if(b.idling&&b.cd<=0){b.vel.x*=.8;b.vel.z*=.8;}
      else{b.vel.x=Math.sin(b.ang)*spd;b.vel.z=Math.cos(b.ang)*spd;}
      const hw=stepPhys(b,dt,false);
      if(hw){b.wc+=dt;if(b.wallJump&&b.wc<1.2)b.vel.y=10.5;else if(b.wc>.3){b.ang+=2.05+Math.random();b.wc=0;b.tm=Math.min(b.tm,.2);}}
      else{b.wc=0;if(b.gnd&&Math.random()<b.jumpCh){b.vel.y=b.jmp;b.gnd=false;}}
      b.ch.root.rotation.y=b.ang;const sw=Math.sin(el*11+i)*.65*(spd/Math.max(1,b.spd));b.ch.la.rotation.x=sw;b.ch.ra.rotation.x=-sw;
      if(b.boss&&b.ch.root.children){const lt=b.ch.root.children.find(c=>c.isPointLight);if(lt)lt.intensity=b.tired>0?.6:2.2+Math.sin(el*8)*.6;}
    }
  }
  C.cam.position.set(C.pl.pos.x,C.pl.pos.y+1.55,C.pl.pos.z);
  C.cam.rotation.order="YXZ";C.cam.rotation.y=C.pl.yaw;C.cam.rotation.x=C.pl.pitch;
  C.ren.render(C.sc,C.cam);
}

/* ================================================================
   API
   ================================================================ */
const API={
  get active(){return C.run;},
  get _debug(){return C;},
  start(o){
    if(C.run)this.stop();
    const opt=typeof o==="string"?{mode:o}:(o||{});
    const key=String(opt.mode||opt.map||opt.mapId||"forest").toLowerCase();
    C.mode=key.includes("2")?"forest2":"forest";
    C.diff=C.mode==="forest2"?"forest2":String(opt.difficulty||opt.diff||"easy").toLowerCase();
    if(!DIFF[C.diff])C.diff="easy";
    C.rewardMult=Number(opt.rewardMult||opt.mult)||(C.mode==="forest2"?2.5:1);
    C.withBots=opt.withBots!==false;
    C.col=[];C.dyn=[];C.bots=[];C.keys={};C.paused=false;wasLocked=false;
    const box=document.createElement("div");box.id="gtag-overhaul-container";
    box.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:10000;background:#000;overflow:hidden;";
    document.body.appendChild(box);C.boxEl=box;
    const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,window.innerWidth/window.innerHeight,.1,1500);sc.add(cam);
    const ren=new THREE.WebGLRenderer({antialias:settings().quality!=="low"});ren.setSize(window.innerWidth,window.innerHeight);
    box.appendChild(ren.domElement);C.sc=sc;C.cam=cam;C.ren=ren;C.clk=new THREE.Clock();
    const md0=C.mode==="forest2"?buildForest2(sc,C.col):buildForest1(sc,C.col,C.dyn);
    C.pl.pos.copy(md0.spawn);C.pl.vel.set(0,0,0);C.pl.yaw=0;C.pl.pitch=0;C.pl.gnd=false;
    buildFPHands(cam);spawnBots(sc,C.mode,C.diff);
    const D=diffOf(C.diff);
    const hud=document.createElement("div");hud.style.cssText="position:absolute;inset:0;pointer-events:none;font-family:monospace;color:#fff;z-index:10002;";
    hud.innerHTML=`<div style="position:absolute;top:14px;left:16px;background:rgba(15,23,42,.78);padding:10px 14px;border-radius:10px;border:1px solid rgba(56,189,248,.45);font-size:13px;"><div style="font-weight:bold;color:#38bdf8;font-size:15px;">VR Clicker & ГТаг — ${C.mode==="forest2"?"FOREST 2.0 (×"+C.rewardMult+")":"FOREST • "+D.label+" (×"+C.rewardMult+")"}</div><div>WASD — Бег | Пробел — Прыжок | ЛКМ — Тег | ESC — Меню</div>${C.mode==="forest2"?'<div style="color:#ff4d4d;font-weight:bold;">Боссы tapo4ek и sane4ek: тег = +ВЕСЬ БАЛАНС ×2</div>':""}</div>
      <div id="gt-money" style="position:absolute;top:14px;right:16px;background:rgba(15,23,42,.78);padding:10px 14px;border-radius:10px;border:1px solid rgba(34,197,94,.5);font-size:14px;text-align:right;"></div>
      <div id="gt-fps" style="position:absolute;bottom:12px;right:16px;background:rgba(15,23,42,.7);padding:4px 8px;border-radius:8px;font-size:12px;display:none;">0 FPS</div>
      <div style="position:absolute;top:50%;left:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.85);"></div>
      <div id="gt-msg" style="position:absolute;top:96px;left:50%;transform:translateX(-50%);background:rgba(22,163,74,.92);padding:10px 20px;border-radius:10px;font-weight:bold;font-size:16px;opacity:0;transition:opacity .25s;white-space:nowrap;"></div>`;
    box.appendChild(hud);C.hud=hud;C.fpsEl=hud.querySelector("#gt-fps");
    C.pauseEl=buildPauseMenu(box);
    updateHudMoney();
    window.addEventListener("keydown",kd);window.addEventListener("keyup",ku);window.addEventListener("mousemove",mm);window.addEventListener("mousedown",md);window.addEventListener("resize",rs);
    document.addEventListener("pointerlockchange",plc);document.addEventListener("pointerlockerror",ple);
    window.addEventListener("gamesettingschange",onSettingsChanged);
    C.run=true;applySettings();loop();
    ren.domElement.tabIndex=-1;try{ren.domElement.focus({preventScroll:true});}catch(e){}
    lockMouse();
    if(lockT)clearTimeout(lockT);
    lockT=setTimeout(()=>{lockT=null;lockMouse();if(!isLocked())lockT=setTimeout(()=>{lockT=null;lockMouse();},350);},120);
    if(!C.withBots)toast("Тренировка: ботов нет");
  },
  pause(){setPaused(true);},
  resume(){setPaused(false);},
  stop(){
    if(!C.run)return;C.run=false;C.paused=false;if(C.raf)cancelAnimationFrame(C.raf);
    if(lockT){clearTimeout(lockT);lockT=null;}wasLocked=false;
    window.removeEventListener("keydown",kd);window.removeEventListener("keyup",ku);window.removeEventListener("mousemove",mm);window.removeEventListener("mousedown",md);window.removeEventListener("resize",rs);
    document.removeEventListener("pointerlockchange",plc);document.removeEventListener("pointerlockerror",ple);
    window.removeEventListener("gamesettingschange",onSettingsChanged);
    if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}
    if(C.ren)C.ren.dispose();if(C.boxEl&&C.boxEl.parentNode)C.boxEl.parentNode.removeChild(C.boxEl);
    C.boxEl=null;C.hud=null;C.pauseEl=null;C.fpsEl=null;C.sc=null;C.cam=null;C.ren=null;C.bots=[];C.col=[];C.dyn=[];
    if(typeof g.updateUI==="function")try{g.updateUI();}catch(e){}
    if(typeof g.saveGame==="function")try{g.saveGame();}catch(e){}
  }
};
g.ForestOverhaul=API;
g.startGTag3D=function(m){return API.start({mode:m||"forest"});};
})(window);
