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
    const fur=new THREE.MeshStandardMaterial({map:P.tex("fur",lava?0xff3300:(o.fur||0x26282c)),roughness:lava?.3:.85,emissive:lava?new THREE.Color(0xff2200):new THREE.Color(0),emissiveIntensity:lava?.85:0,flatShading:true});fur.userData.fur=1;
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
  let base=[110,100,90],vr=60;
  if(kind==="grass"){base=[86,126,48];vr=46;}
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
  t.anisotropy=4;return t;
}
function matOf(kind,rx,ry,extra){
  return new THREE.MeshStandardMaterial(Object.assign({map:texOf(kind,rx,ry),roughness:.95,metalness:0},extra||{}));
}

/* ================================================================
   Состояние и настройки
   ================================================================ */
const C={run:false,paused:false,mode:"forest",diff:"easy",rewardMult:1,withBots:true,
  sc:null,cam:null,ren:null,clk:null,raf:null,boxEl:null,hud:null,pauseEl:null,fpsEl:null,
  col:[],dyn:[],bots:[],keys:{},R:null,bound:null,half:35,ceil:60,roam:0,touch:false,tmove:{x:0,y:0},touchEl:null,mp:null,mpClient:false,mpOpt:null,remotes:{},
  fps:{t:0,n:0,v:0},
  pl:{pos:new THREE.Vector3(),vel:new THREE.Vector3(),yaw:0,pitch:0,gnd:false,r:.52,h:1.75,cd:0,sw:0,la:null,ra:null,lastWall:null}};

function settings(){
  try{if(g.GameSettings&&typeof g.GameSettings.get==="function")return g.GameSettings.get();}catch(e){}
  return{sens:1,fov:75,quality:"high",showFps:false};
}
function applySettings(){
  if(!C.run||!C.ren||!C.cam)return;
  const s=settings();
  const q=basePixelRatio();C.prCur=q;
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
  forest2:{label:"FOREST 2.0",count:20,spd:17, jmp:14.5,flee:30,react:.7, jit:.5, idle:0,  jumpCh:.03, wallJump:true, stun:3.5}
};
// внешние стены карты (forest_1): по ним можно wall run, выше их верха не подняться
const PERIM={t:"perim",cl:true};
const EDGE_WALL_TOP=44;
const CANYON_WALL_TOP=60;
const BOSS={spd:26.5,jmp:17,flee:48,react:.45,jit:.25,jumpCh:.05,stun:20,tiredEvery:[6.5,9],tiredFor:1.7,tiredSpd:.22};
function diffOf(d){return DIFF[d]||DIFF.easy;}


/* ================================================================
   Строительные помощники (коллизии всегда совпадают с картинкой)
   ================================================================ */
function addBox(sc,col,x,y,z,w,h,d,mat,cl){
  const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);sc.add(m);
  if(col)col.push({t:"box",x0:x-w*.5,x1:x+w*.5,y0:y-h*.5,y1:y+h*.5,z0:z-d*.5,z1:z+d*.5,cl:!!cl});return m;
}
function addCylCol(col,x,z,y0,y1,r,cl){const c={t:"cyl",x,z,y0,y1,r,cl:!!cl};col.push(c);return c;}
function addRingCol(col,x,z,r0,r1,y0,y1,g0,g1,cl){col.push({t:"ring",x,z,r0,r1,y0,y1,g0,g1,cl:!!cl});}

// Каньон: форма — плавная «капля». Граница в физике считается по ТЕМ ЖЕ плоским сегментам, что и нарисованы.
const WALL_N=96;
function canyonR(a){return 98+14*Math.sin(3*a+1.3)+6*Math.sin(5*a+.4)+3*Math.sin(7*a+2.1);}
function makeCanyonBound(){
  const segs=[];
  for(let i=0;i<WALL_N;i++){const a=(i+.5)/WALL_N*Math.PI*2;segs.push({nx:Math.cos(a),nz:Math.sin(a),d:canyonR(a)});}
  return function(p,v,r){
    let a=Math.atan2(p.z,p.x);if(a<0)a+=Math.PI*2;
    const i0=Math.floor(a/(Math.PI*2)*WALL_N);let hit=false;
    for(let k=-1;k<=1;k++){
      const s=segs[(i0+k+WALL_N)%WALL_N],lim=s.d-r,dot=p.x*s.nx+p.z*s.nz;
      if(dot>lim){const ex=dot-lim;p.x-=s.nx*ex;p.z-=s.nz*ex;const vn=v.x*s.nx+v.z*s.nz;if(vn>0){v.x-=s.nx*vn;v.z-=s.nz*vn;}hit=true;}
    }
    return hit;
  };
}

// Сосна: ствол (коллизия = радиус ствола), ветки-платформы в 4 осевых направлениях, кроны на концах веток (тоже твёрдые)
function pine(sc,col,x,z,h,s,mats,opts){
  opts=opts||{};s=s||1;
  const grp=new THREE.Group();grp.position.set(x,0,z);
  const rB=.95*s,rT=.3*s;
  const tr=new THREE.Mesh(new THREE.CylinderGeometry(rT,rB,h,10),mats.bark);tr.position.y=h*.5;grp.add(tr);
  addCylCol(col,x,z,0,h,rB*.92,true);
  for(let k=0;k<4;k++){const a=k*1.57+.4;const rt=new THREE.Mesh(new THREE.BoxGeometry(1.2*s,.5,.5*s),mats.bark);rt.position.set(Math.cos(a)*rB*1.1,.25,Math.sin(a)*rB*1.1);rt.rotation.y=-a;grp.add(rt);}
  const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
  let dirI=Math.floor(rnd()*4),by=(opts.firstBranch||4.5)+rnd()*1.5;
  const skipY=opts.skipY||[]; // высоты, где ветки не нужны (там платформа)
  while(by<h-3.5){
    if(skipY.some(sy=>Math.abs(sy-by)<2.2)){by+=1.6;continue;}
    const dir=dirs[dirI%4];dirI+=1+Math.floor(rnd()*2);
    const L=(3.4+rnd()*2.4)*s,th=.42*s;
    const bx=x+dir[0]*L*.5,bz=z+dir[1]*L*.5;
    const bm=new THREE.Mesh(new THREE.BoxGeometry(dir[0]?L:th,th,dir[1]?L:th),mats.bark);bm.position.set(dir[0]*L*.5,by,dir[1]*L*.5);grp.add(bm);
    col.push({t:"box",x0:bx-(dir[0]?L*.5:th*.5),x1:bx+(dir[0]?L*.5:th*.5),y0:by-th*.5,y1:by+th*.5,z0:bz-(dir[1]?L*.5:th*.5),z1:bz+(dir[1]?L*.5:th*.5),cl:false,pass:true});
    // крона на конце ветки + чуть ниже сбоку — по ветке можно пройти до кроны
    const lr=(1.25+rnd()*.4)*s;
    const lx=x+dir[0]*(L+lr*.4),lz=z+dir[1]*(L+lr*.4),ly=by+.1;
    const lf=new THREE.Mesh(new THREE.DodecahedronGeometry(lr,0),mats.leaf);lf.position.set(lx-x,ly,lz-z);lf.scale.set(1.3,.6,1.3);lf.rotation.y=rnd()*3;grp.add(lf);
    addCylCol(col,lx,lz,ly-lr*.55,ly+lr*.5,lr*1.15,false).pass=true;
    const sd=rnd()<.5?1:-1,lx2=x+dir[0]*L*.7+dir[1]*sd*lr*1.1,lz2=z+dir[1]*L*.7+dir[0]*sd*lr*1.1,ly2=by-.5;
    const lf2=new THREE.Mesh(new THREE.DodecahedronGeometry(lr*.85,0),mats.leaf);lf2.position.set(lx2-x,ly2,lz2-z);lf2.scale.set(1.3,.6,1.3);grp.add(lf2);
    addCylCol(col,lx2,lz2,ly2-lr*.5,ly2+lr*.4,lr,false).pass=true;
    by+=2.4+rnd()*1.4;
  }
  // верхушка
  for(let k=0;k<3;k++){const lr=(2.3-k*.55)*s,ly=h-1.4+k*1.4;const lf=new THREE.Mesh(new THREE.DodecahedronGeometry(lr,0),mats.leaf);lf.position.y=ly;lf.scale.set(1.3,.7,1.3);lf.rotation.y=k;grp.add(lf);addCylCol(col,x,z,ly-lr*.6,ly+lr*.6,lr*1.15,false);}
  sc.add(grp);return h;
}
// Деревянная платформа вокруг ствола (ствол проходит сквозь неё) с перилами
function platform(sc,col,x,y,z,w,d,mats){
  addBox(sc,col,x,y,z,w,.36,d,mats.plank,false);
  const rl=mats.darkbark;
  [[0,-d*.5],[0,d*.5]].forEach(o=>{addBox(sc,null,x+o[0],y+.75,z+o[1],w,.1,.12,rl,false);for(let k=-1;k<=1;k++)addBox(sc,null,x+k*(w*.5-.1),y+.45,z+o[1],.12,.7,.12,rl,false);});
  [[-w*.5,0],[w*.5,0]].forEach(o=>{addBox(sc,null,x+o[0],y+.75,z+o[1],.12,.1,d,rl,false);});
}
// Висячий мост: доски повёрнуты вдоль направления, коллизия — квадрат под каждой доской
function bridge(sc,col,x1,y1,z1,x2,y2,z2,mats,sag){
  const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz),n=Math.max(6,Math.round(len/1.6)),ang=Math.atan2(dx,dz);
  const rope=mats.rope,pw=len/n+.12;
  for(let i=0;i<n;i++){
    const t=(i+.5)/n,px=x1+dx*t,pz=z1+dz*t,py=y1+(y2-y1)*t-Math.sin(t*Math.PI)*(sag||1.3);
    const m=new THREE.Mesh(new THREE.BoxGeometry(2.6,.22,pw),mats.plank);m.position.set(px,py,pz);m.rotation.y=ang;sc.add(m);
    const hs=1.05;col.push({t:"box",x0:px-hs,x1:px+hs,y0:py-.11,y1:py+.11,z0:pz-hs,z1:pz+hs,cl:false});
    if(i%2===0){[1,-1].forEach(sd=>{const post=new THREE.Mesh(new THREE.BoxGeometry(.1,1.1,.1),rope);post.position.set(px+Math.cos(ang)*sd*1.25,py+.55,pz-Math.sin(ang)*sd*1.25);sc.add(post);});}
  }
  [1,-1].forEach(sd=>{
    const r=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,len),rope);
    r.position.set((x1+x2)/2+Math.cos(ang)*sd*1.25,(y1+y2)/2-(sag||1.3)*.75+1.05,(z1+z2)/2-Math.sin(ang)*sd*1.25);r.rotation.y=ang;sc.add(r);
  });
}
// Лестница, прислонённая к стволу: две тетивы + ступени-перекладины (по ним прыгаешь вверх)
function ladder(sc,col,x,z,dir,top,mats,offB,offT){ // dir: [dx,dz] — куда от ствола; offB/offT — отступ внизу/вверху (наклон к платформе)
  offB=offB||4.4;offT=offT||3.25;const alongX=dir[0]!==0,L=Math.hypot(top,offB-offT),ang=Math.atan2(offB-offT,top);
  const railMat=mats.darkbark,mx=x+dir[0]*(offB+offT)*.5,mz=z+dir[1]*(offB+offT)*.5;
  [1,-1].forEach(sd=>{
    const r=new THREE.Mesh(new THREE.BoxGeometry(.16,L,.16),railMat);
    r.position.set(mx+(alongX?0:sd*.7),top*.5,mz+(alongX?sd*.7:0));
    if(alongX)r.rotation.z=dir[0]*ang;else r.rotation.x=-dir[1]*ang;
    sc.add(r);
  });
  for(let y=.9;y<top-.2;y+=.85){const off=offB-(y/top)*(offB-offT);addBox(sc,col,x+dir[0]*off,y,z+dir[1]*off,alongX?.5:1.5,.14,alongX?1.5:.5,mats.plank,false);}
}
// Массивная лестница вокруг пня (ступени врезаны в стену пня)
function stumpStairs(sc,col,cx,cz,rOut,y0,y1,a0,steps,mats){
  for(let k=0;k<steps;k++){
    const a=a0+k*.21,rr=rOut+1.25,yTop=y0+.75+k*((y1-y0-.75)/(steps-1));
    addBox(sc,col,cx+Math.cos(a)*rr,yTop-.8,cz+Math.sin(a)*rr,3,1.6,3,mats.plank,false);
  }
}

/* ================================================================
   FOREST — большая плотная карта в стиле настоящей
   ================================================================ */
function buildForest1(sc,col,dyn){
  seed=424242;
  sc.background=new THREE.Color(0x9ccbf2);sc.fog=new THREE.FogExp2(0xa7cde8,.0042);
  sc.add(new THREE.HemisphereLight(0xdbeafe,0x2f4a1a,.6));
  const sun=new THREE.DirectionalLight(0xfff1d6,.85);sun.position.set(80,140,60);sc.add(sun);
  const fill=new THREE.DirectionalLight(0xbcd7ff,.22);fill.position.set(-60,80,-90);sc.add(fill);

  const mats={
    rock:matOf("rock",6,3,{color:0xbfb4a6}),rockBig:matOf("rock",2,2,{color:0xb5aa9c}),grass:matOf("grass",30,30,{color:0xcfd6bd}),dirt:matOf("dirt",6,6),
    plank:matOf("planks",2,2),red:matOf("redplanks",2,2),bark:matOf("bark",2,4),darkbark:matOf("darkbark",3,3),
    leaf:new THREE.MeshStandardMaterial({map:texOf("leaves",1,1),roughness:.9,flatShading:true}),
    rings:matOf("rings",1,1),rope:new THREE.MeshStandardMaterial({color:0x8b6b3e,roughness:1})
  };
  C.bound=makeCanyonBound();C.R=canyonR;C.half=0;C.ceil=46;C.roam=0;

  // Земля + проплешины
  const gnd=new THREE.Mesh(new THREE.CircleGeometry(140,64),mats.grass);gnd.rotation.x=-Math.PI*.5;sc.add(gnd);
  for(let i=0;i<12;i++){const a=rnd()*6.28,d=18+rnd()*60;const pt=new THREE.Mesh(new THREE.CircleGeometry(4+rnd()*7,14),mats.dirt);pt.rotation.x=-Math.PI*.5;pt.position.set(Math.cos(a)*d,.03,Math.sin(a)*d);sc.add(pt);}

  // Стены каньона: плоские сегменты ровно по границе физики
  for(let i=0;i<WALL_N;i++){
    const a=(i+.5)/WALL_N*Math.PI*2,R=canyonR(a),depth=12,r=R+depth*.5,w=(2*Math.PI*R)/WALL_N*1.6,hgt=64+Math.sin(i*1.7)*5+rnd()*5;
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,hgt,depth),i%2?mats.rock:mats.rockBig);
    m.position.set(Math.cos(a)*r,hgt*.5-1,Math.sin(a)*r);m.rotation.y=-a+Math.PI*.5;sc.add(m);
    if(i%4===0){const m2=new THREE.Mesh(new THREE.BoxGeometry(w*1.3,14,depth*.8),mats.rockBig);m2.position.set(Math.cos(a)*(r+2.5),hgt+4,Math.sin(a)*(r+2.5));m2.rotation.y=-a+Math.PI*.5;sc.add(m2);}
  }
  // Спираль уступов по стене каньона (врезаны в стену, можно забраться наверх по кругу)
  for(let i=0;i<30;i++){
    const a=(i/30)*Math.PI*2+.2,R=canyonR(a),y=2.2+i*.95,rr=3.2+rnd()*.8,cx=Math.cos(a)*(R-rr+2.2),cz=Math.sin(a)*(R-rr+2.2);
    const m=new THREE.Mesh(new THREE.CylinderGeometry(rr,rr*.8,1.2,10),mats.rock);m.position.set(cx,y,cz);m.rotation.y=rnd()*3;sc.add(m);
    addCylCol(col,cx,cz,y-.6,y+.6,rr*.97,false);
  }
  // Валуны
  for(let i=0;i<18;i++){
    const a=rnd()*6.28,d=30+rnd()*52,s=1.2+rnd()*2;
    const b=new THREE.Mesh(new THREE.DodecahedronGeometry(s,1),mats.rock);b.position.set(Math.cos(a)*d,s*.5,Math.sin(a)*d);b.rotation.set(rnd(),rnd(),rnd());b.scale.set(1.25,.8,1);sc.add(b);
    addCylCol(col,b.position.x,b.position.z,0,s*.95,s*1.05,true);
  }

  // ---- Холм (ровные ступени) с большим полым пнём ----
  const sx=0,sz=-28;
  const NYM=C.mode==="ny";
  if(!NYM)[[23,1.1],[17,2.2]].forEach(t=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(t[0],t[0],t[1],28),mats.dirt);m.position.set(sx,t[1]*.5,sz);sc.add(m);const cap=new THREE.Mesh(new THREE.CircleGeometry(t[0],28),mats.grass);cap.rotation.x=-Math.PI*.5;cap.position.set(sx,t[1]+.02,sz);sc.add(cap);addCylCol(col,sx,sz,0,t[1],t[0],false);});
  const baseY=2.2,r0=9,r1=11.4,sh=12.5,gap0=Math.PI*.5-.4,gap1=Math.PI*.5+.4;
  if(!NYM){
  const segs=48;
  for(let i=0;i<segs;i++){
    const a=(i+.5)/segs*Math.PI*2;if(a>gap0&&a<gap1)continue;
    const rr=(r0+r1)*.5,w=(2*Math.PI*rr)/segs*1.25;
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,sh+rnd()*1.0,r1-r0),mats.darkbark);
    m.position.set(sx+Math.cos(a)*rr,baseY+sh*.5,sz+Math.sin(a)*rr);m.rotation.y=-a+Math.PI*.5;sc.add(m);
  }
  addRingCol(col,sx,sz,r0,r1,baseY,baseY+sh,gap0,gap1,true);
  const inner=new THREE.Mesh(new THREE.CircleGeometry(r0,32),mats.rings);inner.rotation.x=-Math.PI*.5;inner.position.set(sx,baseY+.05,sz);sc.add(inner);
  const rim=new THREE.Mesh(new THREE.RingGeometry(r0-.2,r1+.2,48),mats.rings);rim.rotation.x=-Math.PI*.5;rim.position.set(sx,baseY+sh+.02,sz);sc.add(rim);
  // внутри пня: ступени-полки по стене до верха
  for(let k=0;k<7;k++){const a=gap1+.6+k*.62,rr=r0-1.4;addBox(sc,col,sx+Math.cos(a)*rr,baseY+1.6+k*1.6,sz+Math.sin(a)*rr,2.8,.4,2.8,mats.plank,false);}
  // снаружи: массивная лестница на рим
  stumpStairs(sc,col,sx,sz,r1,baseY,baseY+sh,gap1+.45,15,mats);
  }

  // ---- Кольцо: пень + 5 больших деревьев с платформами, всё соединено висячими мостами ----
  const nodes=[{x:sx,z:sz,py:baseY+sh,stump:true,edge:r1+.3}];
  const RING_R=36,rcz=6,pys=[11,13.2,15.4,13.2,11];
  for(let k=1;k<=5;k++){
    const a=Math.PI*1.5+k*(Math.PI/3),x=Math.cos(a)*RING_R,z=rcz+Math.sin(a)*RING_R*.94,py=pys[k-1];
    pine(sc,col,x,z,34+(k%2)*4,1.4,mats,{skipY:[py]});
    platform(sc,col,x,py,z,6,6,mats);
    nodes.push({x,z,py,a,edge:3.1});
  }
  for(let k=0;k<6;k++){
    if(NYM&&(k===0||k===5))continue;
    const A=nodes[k],B=nodes[(k+1)%6];
    const dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;
    bridge(sc,col,A.x+ux*A.edge,A.py,A.z+uz*A.edge,B.x-ux*B.edge,B.py,B.z-uz*B.edge,mats,1.6);
  }
  // лестницы на 3 дерева (снаружи кольца)
  [1,3,5].forEach(k=>{const T=nodes[k];const dir=Math.abs(Math.cos(T.a))>Math.abs(Math.sin(T.a))?[Math.sign(Math.cos(T.a)),0]:[0,Math.sign(Math.sin(T.a))];ladder(sc,col,T.x,T.z,dir,T.py+.2,mats);});
  const ringTrees=nodes;

  // ---- Деревья-заполнение (плотно, как в оригинале) ----
  const trees=[];const forbidden=[[sx,sz,27],[-58,30,11],[36,42,10],[0,2,7],[22,52,9],[-30,-34,11],[59,-26,8]];
  ringTrees.forEach(t=>{if(!t.stump)forbidden.push([t.x,t.z,7.5]);});
  let tries=0;
  while(trees.length<58&&tries<1500){
    tries++;
    const a=rnd()*6.28,d=16+rnd()*72,x=Math.cos(a)*d,z=Math.sin(a)*d;
    if(d>canyonR(a)-9)continue;
    if(forbidden.some(f=>Math.hypot(x-f[0],z-f[1])<f[2]))continue;
    if(trees.some(t=>Math.hypot(x-t.x,z-t.z)<7.2))continue;
    // не ставим деревья под мостами кольца (между соседними большими деревьями)
    let underBridge=false;
    for(let k=0;k<6;k++){const A=ringTrees[k],B=ringTrees[(k+1)%6];const t=((x-A.x)*(B.x-A.x)+(z-A.z)*(B.z-A.z))/((B.x-A.x)**2+(B.z-A.z)**2);if(t>0&&t<1){const px=A.x+(B.x-A.x)*t,pz=A.z+(B.z-A.z)*t;if(Math.hypot(x-px,z-pz)<4.5)underBridge=true;}}
    if(underBridge)continue;
    trees.push({x,z});pine(sc,col,x,z,22+rnd()*14,.9+rnd()*.5,mats);
  }

  // ---- Красный домик ----
  const hx=-58,hz=30;
  addBox(sc,col,hx,.25,hz,8,.5,7,mats.plank,false);
  addBox(sc,col,hx,2.1,hz-3.4,8,3.3,.3,mats.red,true);
  addBox(sc,col,hx-3.9,2.1,hz,.3,3.3,7,mats.red,true);
  addBox(sc,col,hx+3.9,2.1,hz-1.2,.3,3.3,4.4,mats.red,true);
  addBox(sc,col,hx-1.5,2.1,hz+3.4,5,3.3,.3,mats.red,true);
  addBox(sc,col,hx,3.95,hz,8.6,.4,7.6,mats.darkbark,false);
  const roofL=new THREE.Mesh(new THREE.BoxGeometry(4.8,.3,8),mats.red);roofL.position.set(hx-2.1,5.1,hz);roofL.rotation.z=.5;sc.add(roofL);
  const roofR=roofL.clone();roofR.position.set(hx+2.1,5.1,hz);roofR.rotation.z=-.5;sc.add(roofR);
  addBox(sc,col,hx,5.8,hz,1.2,.6,8,mats.red,false);
  for(let k=0;k<5;k++)addBox(sc,col,hx+6+k*.01,.9,hz-4.5+k*2.2,.2,1.2,1.6,mats.plank,true); // заборчик

  // ---- Беседка с табло ----
  const gx=36,gz=42;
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

  // ---- Костёр с брёвнами-сиденьями ----
  const fx=22,fz=52;
  for(let i=0;i<8;i++){const a=(i/8)*Math.PI*2;addBox(sc,null,fx+Math.cos(a)*1.3,.3,fz+Math.sin(a)*1.3,.6,.5,.6,mats.rock,false);}
  const fire=new THREE.Mesh(new THREE.ConeGeometry(.75,1.5,6),new THREE.MeshBasicMaterial({color:0xff5500}));fire.position.set(fx,.8,fz);fire.userData.dyn=1;sc.add(fire);
  const fl=new THREE.PointLight(0xff6a00,1.4,16);fl.position.set(fx,2,fz);sc.add(fl);
  dyn.push({up(dt,el){fire.scale.y=1+Math.sin(el*9)*.15;fl.intensity=1.3+Math.sin(el*13)*.3;}});
  [[fx-4,fz,0],[fx+4,fz,0],[fx,fz+4,1]].forEach(l=>{const m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,3.6,8),mats.bark);m.position.set(l[0],.5,l[1]);m.rotation.z=l[2]?0:Math.PI*.5;m.rotation.x=l[2]?Math.PI*.5:0;sc.add(m);col.push({t:"box",x0:l[0]-(l[2]?.5:1.8),x1:l[0]+(l[2]?.5:1.8),y0:0,y1:1,z0:l[1]-(l[2]?1.8:.5),z1:l[1]+(l[2]?1.8:.5),cl:false});});

  // ---- Поваленное бревно-тоннель ----
  const lx=-30,lz=-34,LL=16,LR=2.6;
  for(let k=0;k<12;k++){
    const a=k/12*Math.PI*2;if(Math.sin(a)<-.55)continue; // низ бревна открыт — внутри ровный пол
    const m=new THREE.Mesh(new THREE.BoxGeometry(LL,LR*.56,.9),mats.bark);
    m.position.set(lx,LR+.3+Math.sin(a)*LR,lz+Math.cos(a)*LR);m.rotation.x=-a;sc.add(m);
  }
  addBox(sc,col,lx,.2,lz,LL-.4,.4,LR*1.5,mats.rings,false);                     // пол внутри
  addBox(sc,col,lx,LR*2+.5,lz,LL,.8,LR*1.6,mats.bark,false);                 // крыша (можно стоять)
  addBox(sc,col,lx,LR+.3,lz-LR+.35,LL,LR*1.5,.8,mats.bark,true);             // стенки
  addBox(sc,col,lx,LR+.3,lz+LR-.35,LL,LR*1.5,.8,mats.bark,true);

  // ---- Двойные каменные стены (wall-jump) ----
  addBox(sc,col,56,8,-26,1.8,16,16,mats.rock,true);addBox(sc,col,62,8,-26,1.8,16,16,mats.rock,true);
  addBox(sc,col,59,13.4,-26,8,1.2,6,mats.plank,false);

  // ---- Летающие жуки ----
  [{n:"Даг",c:0xef4444,p:new THREE.Vector3(2,8.5,2),v:new THREE.Vector3(7.5,1.8,5.2)},
   {n:"Доглина",c:0x38bdf8,p:new THREE.Vector3(-6,9.2,-4),v:new THREE.Vector3(-6.8,-1.5,6.1)}].forEach(bg=>{
    const m=new THREE.Mesh(new THREE.SphereGeometry(.42,8,8),new THREE.MeshStandardMaterial({color:bg.c,roughness:.3}));
    const lb=P.tag(bg.n,false);lb.position.y=.9;m.add(lb);m.position.copy(bg.p);m.userData.dyn=1;sc.add(m);
    dyn.push({up(dt){m.position.addScaledVector(bg.v,dt);
      const d=Math.hypot(m.position.x,m.position.z);if(d>62){bg.v.x*=-1;bg.v.z*=-1;}
      if(m.position.y<6||m.position.y>24)bg.v.y*=-1;}});
  });

  return{spawn:new THREE.Vector3(0,.5,2)};
}
/* ================================================================
   FOREST 2.0 — сумеречная арена 500×500 с лавой и боссами
   ================================================================ */
// Простые сосны для массовой посадки — рисуются через InstancedMesh (2 вызова отрисовки на весь лес, не грузит ПК)
function makeSimpleForest(sc,col,list,mats){
  const n=list.length;if(!n)return;
  const trunk=new THREE.InstancedMesh(new THREE.CylinderGeometry(.3,1,1,7),mats.bark,n);
  const crown=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,0),mats.leaf,n*3);
  const M=new THREE.Matrix4(),q=new THREE.Quaternion(),pos=new THREE.Vector3(),scl=new THREE.Vector3(),e=new THREE.Euler();
  list.forEach((t,i)=>{
    const [x,z,h,s]=t,rB=.8*s;
    pos.set(x,h*.5,z);scl.set(rB/1,h,rB/1);q.identity();M.compose(pos,q,scl);trunk.setMatrixAt(i,M);
    addCylCol(col,x,z,0,h,rB*.92,true);
    for(let k=0;k<3;k++){const lr=(2.4-k*.5)*s,ly=h-1.6+k*1.5;pos.set(x,ly,z);scl.set(lr*1.3,lr*.7,lr*1.3);e.set(0,k+x,0);q.setFromEuler(e);M.compose(pos,q,scl);crown.setMatrixAt(i*3+k,M);}
    addCylCol(col,x,z,h-1.6-2.4*s*.6,h+1.4+1.4*s*.6,2.4*s*1.15,false); // одна коллизия на всю крону
  });
  trunk.instanceMatrix.needsUpdate=true;crown.instanceMatrix.needsUpdate=true;sc.add(trunk);sc.add(crown);
}
// Каменный столб с площадкой наверху
function pillar(sc,col,x,z,h,r,mats){
  const m=new THREE.Mesh(new THREE.CylinderGeometry(r*.85,r,h,9),mats.rock);m.position.set(x,h*.5,z);sc.add(m);addCylCol(col,x,z,0,h,r*.9,true);
  const cap=new THREE.Mesh(new THREE.CylinderGeometry(r*1.15,r*.9,.6,9),mats.rock);cap.position.set(x,h+.3,z);sc.add(cap);addCylCol(col,x,z,h,h+.6,r*1.1,false);
}
function buildForest2(sc,col,dyn){
  seed=777;
  sc.background=new THREE.Color(0x1f1116);sc.fog=new THREE.FogExp2(0x2a141c,.0042);
  sc.add(new THREE.HemisphereLight(0xffedd5,0x451a03,1.0));
  const sun=new THREE.DirectionalLight(0xff7b39,1.25);sun.position.set(120,180,90);sc.add(sun);
  const mats={rock:matOf("rock",40,4,{color:0x8a6a66}),rockS:matOf("rock",3,3,{color:0x7d6360}),plank:matOf("planks",2,2),darkbark:matOf("darkbark",3,3),bark:matOf("darkbark",2,4),rings:matOf("rings",1,1),
    rope:new THREE.MeshStandardMaterial({color:0x6b4b2e,roughness:1}),
    leaf:new THREE.MeshStandardMaterial({map:texOf("leaves",1,1),color:0xc08090,roughness:.9,flatShading:true})};
  C.R=null;C.bound=null;C.half=248;C.ceil=60;C.roam=190;
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(500,500),matOf("grass",60,60,{color:0x6a5a70}));gnd.rotation.x=-Math.PI*.5;sc.add(gnd);
  addBox(sc,col,0,22,-255,520,44,10,mats.rock,true);addBox(sc,col,0,22,255,520,44,10,mats.rock,true);
  addBox(sc,col,-255,22,0,10,44,500,mats.rock,true);addBox(sc,col,255,22,0,10,44,500,mats.rock,true);
  const lavaM=new THREE.MeshBasicMaterial({color:0xff3b00});
  const lavas=[];
  function lava(lx,lz,r){const pool=new THREE.Mesh(new THREE.CylinderGeometry(r,r+1,.12,10),lavaM);pool.position.set(lx,.06,lz);sc.add(pool);
    const pl=new THREE.PointLight(0xff4400,1.2,Math.max(30,r*4));pl.position.set(lx,3,lz);sc.add(pl);lavas.push([lx,lz,r]);}
  for(let i=0;i<22;i++){const lx=((i*173)%440)-220,lz=((i*293)%440)-220;if(Math.hypot(lx,lz)<60)continue;lava(lx,lz,8+(i%7)*2);}
  // лавовое кольцо вокруг центра (через него — по мостам из камня)
  for(let k=0;k<8;k++){const a=k*Math.PI/4+.3;lava(Math.cos(a)*48,Math.sin(a)*48,7);}
  const blocked=(x,z,pad)=>lavas.some(l=>Math.hypot(x-l[0],z-l[1])<l[2]+pad);

  // ---- Центр: каменная башня с полками-спиралью и площадкой наверху ----
  pillar(sc,col,0,0,26,7,mats);
  for(let i=0;i<16;i++){const a=i*.55,rr=7+2.2,y=2.4+i*1.45;const m=new THREE.Mesh(new THREE.CylinderGeometry(2.4,2,1,8),mats.rockS);m.position.set(Math.cos(a)*rr,y,Math.sin(a)*rr);sc.add(m);addCylCol(col,Math.cos(a)*rr,Math.sin(a)*rr,y-.5,y+.5,2.3,false);}
  platform(sc,col,0,27.2,0,9,9,mats);

  // ---- Кольцо из 8 больших деревьев с платформами и мостами (r=80) ----
  const nodes=[];
  for(let k=0;k<8;k++){
    const a=k*Math.PI/4,x=Math.cos(a)*80,z=Math.sin(a)*80,py=12+(k%2)*3;
    pine(sc,col,x,z,36,1.5,mats,{skipY:[py]});platform(sc,col,x,py,z,6.5,6.5,mats);nodes.push({x,z,py,a});
  }
  for(let k=0;k<8;k++){const A=nodes[k],B=nodes[(k+1)%8],dx=B.x-A.x,dz=B.z-A.z,len=Math.hypot(dx,dz),ux=dx/len,uz=dz/len;bridge(sc,col,A.x+ux*3.3,A.py,A.z+uz*3.3,B.x-ux*3.3,B.py,B.z-uz*3.3,mats,2);}
  [0,2,4,6].forEach(k=>{const T=nodes[k];const dir=Math.abs(Math.cos(T.a))>Math.abs(Math.sin(T.a))?[Math.sign(Math.cos(T.a)),0]:[0,Math.sign(Math.sin(T.a))];ladder(sc,col,T.x,T.z,dir,T.py+.2,mats);});
  // 4 моста от кольца к центральной башне через промежуточные деревья
  [1,3,5,7].forEach(k=>{const T=nodes[k],mx=Math.cos(T.a)*40,mz=Math.sin(T.a)*40,my=T.py+6;
    pine(sc,col,mx,mz,30,1.3,mats,{skipY:[my]});platform(sc,col,mx,my,mz,5,5,mats);
    const ux=(mx-T.x)/40,uz=(mz-T.z)/40;const l1=Math.hypot(mx-T.x,mz-T.z);
    bridge(sc,col,T.x+(mx-T.x)/l1*3.3,T.py,T.z+(mz-T.z)/l1*3.3,mx-(mx-T.x)/l1*2.5,my,mz-(mz-T.z)/l1*2.5,mats,1.5);
    const l2=Math.hypot(mx,mz);bridge(sc,col,mx-mx/l2*2.5,my,mz-mz/l2*2.5,mx/l2*4.6,27.2,mz/l2*4.6,mats,2.2);
  });

  // ---- Каменные столбы-прыжковые цепочки (4 направления) ----
  for(let q=0;q<4;q++){const a=q*Math.PI/2+Math.PI/4;
    for(let i=0;i<6;i++){const d=105+i*9,h=4+i*2.2;pillar(sc,col,Math.cos(a)*d+Math.sin(a)*(i%2?4:-4),Math.sin(a)*d-Math.cos(a)*(i%2?4:-4),h,2.4,mats);}
    const d=160;pine(sc,col,Math.cos(a)*d,Math.sin(a)*d,32,1.5,mats,{skipY:[17]});platform(sc,col,Math.cos(a)*d,17,Math.sin(a)*d,6,6,mats);
  }
  // ---- Парные стены для wall-jump (3 пары) ----
  [[35,0,0],[-120,60,1],[90,-130,0]].forEach(w=>{const [wx,wz,rot]=w;
    if(rot){addBox(sc,col,wx,12,wz,18,24,2,mats.rock,true);addBox(sc,col,wx,12,wz+6,18,24,2,mats.rock,true);addBox(sc,col,wx,20,wz+3,6,1.2,8,mats.plank,false);}
    else{addBox(sc,col,wx,12,wz,2,24,18,mats.rock,true);addBox(sc,col,wx+6,12,wz,2,24,18,mats.rock,true);addBox(sc,col,wx+3,20,wz,8,1.2,6,mats.plank,false);}
  });
  // ---- Руины: каменные блоки-ступени ----
  [[-70,-110],[130,70],[-150,-20]].forEach(r=>{for(let i=0;i<7;i++){const bx=r[0]+((i*37)%21)-10,bz=r[1]+((i*53)%21)-10,bh=2+(i%4)*1.6;addBox(sc,col,bx,bh*.5,bz,4+(i%3),bh,4+((i+1)%3),mats.rockS,false);}});
  // ---- Поваленные брёвна ----
  for(let i=0;i<10;i++){const a=i*.9+.2,d=120+(i%3)*25,lx=Math.cos(a)*d,lz=Math.sin(a)*d,L=14+(i%3)*4,alongX=i%2===0;
    if(blocked(lx,lz,10))continue;
    const m=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.2,L,8),mats.bark);m.position.set(lx,1.1,lz);if(alongX)m.rotation.z=Math.PI*.5;else m.rotation.x=Math.PI*.5;sc.add(m);
    col.push({t:"box",x0:lx-(alongX?L*.5:1.1),x1:lx+(alongX?L*.5:1.1),y0:0,y1:2.1,z0:lz-(alongX?1.1:L*.5),z1:lz+(alongX?1.1:L*.5),cl:false});}
  // ---- Ступеньки-платформы (как было) ----
  for(let i=0;i<10;i++)addBox(sc,col,-60+i*14,2+(i%4)*3,60,5,1,5,mats.plank,false);

  // ---- Деревья: плотный лес в центре (полные сосны) и массовый лес до стен (простые) ----
  const trees=[];const occupied=(x,z,min)=>trees.some(t=>Math.hypot(x-t[0],z-t[1])<min)||nodes.some(t=>Math.hypot(x-t.x,z-t.z)<9)||Math.hypot(x,z)<14||blocked(x,z,4);
  let tries=0;
  while(trees.length<70&&tries<3000){tries++;const a=rnd()*6.28,d=20+rnd()*165,x=Math.cos(a)*d,z=Math.sin(a)*d;
    if(occupied(x,z,9))continue;
    if(nodes.some((A,k)=>{const B=nodes[(k+1)%8];const t=((x-A.x)*(B.x-A.x)+(z-A.z)*(B.z-A.z))/((B.x-A.x)**2+(B.z-A.z)**2);if(t<=0||t>=1)return false;return Math.hypot(x-(A.x+(B.x-A.x)*t),z-(A.z+(B.z-A.z)*t))<4.5;}))continue;
    if(Math.abs(x-35)<14&&Math.abs(z)<14)continue;
    trees.push([x,z]);pine(sc,col,x,z,24+rnd()*12,1.1+rnd()*.4,mats);}
  tries=0;const simple=[];
  const cell=new Map(),ck=(x,z)=>((x/12)|0)+","+((z/12)|0);
  const nearTree=(x,z,min)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const l=cell.get(((x/12|0)+i)+","+((z/12|0)+j));if(l&&l.some(t=>Math.hypot(x-t[0],z-t[1])<min))return true;}return false;};
  trees.forEach(t=>{const k=ck(t[0],t[1]);(cell.get(k)||cell.set(k,[]).get(k)).push(t);});
  while(simple.length<260&&tries<40000){tries++;const x=(rnd()*2-1)*238,z=(rnd()*2-1)*238;const d=Math.hypot(x,z);
    if(d<183||nearTree(x,z,7)||blocked(x,z,4))continue;
    const t=[x,z];trees.push(t);const k=ck(x,z);(cell.get(k)||cell.set(k,[]).get(k)).push(t);simple.push([x,z,20+rnd()*14,1+rnd()*.5]);}
  makeSimpleForest(sc,col,simple,mats);
  // валуны (тоже через InstancedMesh)
  const nb=90,rocks=new THREE.InstancedMesh(new THREE.DodecahedronGeometry(1,1),mats.rockS,nb),M=new THREE.Matrix4(),q=new THREE.Quaternion(),e=new THREE.Euler();
  for(let i=0;i<nb;i++){const x=(rnd()*2-1)*236,z=(rnd()*2-1)*236,sz=1.2+rnd()*2.4;if(Math.hypot(x,z)<16||blocked(x,z,3)){i--;continue;}
    e.set(rnd(),rnd()*6,rnd());q.setFromEuler(e);M.compose(new THREE.Vector3(x,sz*.45,z),q,new THREE.Vector3(sz*1.25,sz*.8,sz));rocks.setMatrixAt(i,M);addCylCol(col,x,z,0,sz*.9,sz*1.05,true);}
  rocks.instanceMatrix.needsUpdate=true;sc.add(rocks);

  // ---- Светлячки (живость) ----
  makeFireflies(sc,dyn,40,170,rnd);

  return{spawn:new THREE.Vector3(0,.5,22)};
}

/* ================================================================
   Руки от первого лица
   ================================================================ */
function buildNY(sc,col,dyn){
  const md=buildForest1(sc,col,dyn);
  // зимняя атмосфера: светлое небо, снег на земле, снегопад
  sc.background=new THREE.Color(0xdbeafe);sc.fog=new THREE.FogExp2(0xe0ecf8,.0035);
  sc.add(new THREE.HemisphereLight(0xf0f9ff,0x9bb7c9,.55));
  const snowM=new THREE.MeshStandardMaterial({color:0xffffff,roughness:1});
  {const s=new THREE.Mesh(new THREE.CircleGeometry(160,64),snowM);s.rotation.x=-Math.PI*.5;s.position.set(0,.08,0);sc.add(s);} // снег сплошным слоем
  const N=260,pp=new Float32Array(N*3);for(let i=0;i<N;i++){pp[i*3]=(rnd()-.5)*120;pp[i*3+1]=rnd()*40;pp[i*3+2]=(rnd()-.5)*120;}
  const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(pp,3));
  sc.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xffffff,size:.35,transparent:true,opacity:.9})));
  dyn.push({up(dt){const a=sg.attributes.position;for(let i=0;i<N;i++){let y=a.getY(i)-dt*2.2;if(y<0)y=40;a.setY(i,y);}a.needsUpdate=true;}});
  // ёлка в центре
  const tree=new THREE.Group();
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.6,.8,3,8),new THREE.MeshStandardMaterial({color:0x6b4423}));trunk.position.y=1.5;tree.add(trunk);
  const greenM=new THREE.MeshStandardMaterial({color:0x166534,roughness:.8,flatShading:true});
  [[7,3.5,2.8],[5.5,3.4,5.2],[4,3.2,7.4],[2.4,2.8,9.4]].forEach(([r,h,y])=>{const c=new THREE.Mesh(new THREE.ConeGeometry(r,h,10),greenM);c.position.y=y;tree.add(c);});
  const star=new THREE.Mesh(new THREE.OctahedronGeometry(.7),new THREE.MeshStandardMaterial({color:0xfde047,emissive:0xfacc15,emissiveIntensity:.9}));star.position.y=11.4;tree.add(star);
  const ballCols=[0xef4444,0xfbbf24,0x3b82f6,0xf8fafc];
  for(let i=0;i<26;i++){const a=i*2.4,y=2+(i/26)*7.6,r=(1-i/26)*4.2+.6;const c=ballCols[i%4];const b=new THREE.Mesh(new THREE.SphereGeometry(.22,8,6),new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:.35}));b.position.set(Math.cos(a)*r,y,Math.sin(a)*r);tree.add(b);}
  // маленькая ёлка убрана: на её месте большая ёлка (buildSkalaz)
  // гирлянды: мигающие огоньки по кривым
  const lightCols=[0xff4d4d,0xffd166,0x4dd2ff,0x7dff8a,0xff7ad9];
  const bulbs=[];
  for(let k=0;k<7;k++){
    const pts=[];const a0=rnd()*6.28,d0=8+rnd()*30;
    for(let j=0;j<=4;j++){const a=a0+j*.5,d=d0+(j%2?4:0);pts.push(new THREE.Vector3(Math.cos(a)*d,5+Math.sin(j*1.3)*1.2,Math.sin(a)*d));}
    const curve=new THREE.CatmullRomCurve3(pts);
    for(let i=0;i<=24;i++){const p=curve.getPoint(i/24);const c=lightCols[(i+k)%lightCols.length];
      const m=new THREE.MeshBasicMaterial({color:c});const bulb=new THREE.Mesh(new THREE.SphereGeometry(.16,6,5),m);bulb.position.copy(p);sc.add(bulb);
      bulbs.push({m,c,ph:i*.7+k});}
  }
  dyn.push({up(dt,el){for(const b of bulbs){b.m.color.setHex(Math.sin(el*3+b.ph)>-.2?b.c:0x334155);}}});
  // подарки
  const giftCols=[0xdc2626,0x2563eb,0x16a34a,0xfbbf24];
  for(let i=0;i<10;i++){const a=rnd()*6.28,d=6+rnd()*6;const gm=new THREE.Mesh(new THREE.BoxGeometry(1.2,1.2,1.2),new THREE.MeshStandardMaterial({color:giftCols[i%4]}));gm.position.set(Math.cos(a)*d,.6,Math.sin(a)*d-4);gm.rotation.y=rnd()*3;sc.add(gm);}
  buildSkalaz(sc,col);
  return md;
}

/* ==== СКАЛОЛАЗ (новогодний ивент): большая ёлка на месте старого пня ==== */
const SKZ={x:0,z:-28,base:2.2,top:44,room:{x:56,z:48}};
const SKZ_H=SKZ.top-SKZ.base;            // высота ствола над холмом
const SKZ_N=61;                          // число ступенек спирали
const SKZ_STEP=SKZ_H/SKZ_N;              // высота одной ступеньки (меньше STEP_UP)
const SKZ_TIER_DY=(SKZ_H-5.1)/14;        // шаг между ярусами кроны
const SKZ_RING_R=12.2;                   // радиус спирали ступенек вокруг кроны
const SKZ_ST=[{id:1,x:11.6,z:0.7}, {id:2,x:23.7,z:-8.1}, {id:3,x:30.5,z:-22.6}, {id:4,x:29.1,z:-38.6}, {id:5,x:19.9,z:-51.7}, {id:6,x:5.4,z:-58.5}, {id:7,x:-10.6,z:-57.1}, {id:8,x:-23.7,z:-47.9}];                  // испытания: id и место (см. skz_trial.js)
window.SKZ_ST=SKZ_ST;

// радиус кроны на высоте y (ярусы-конусы)
function skzFoliageR(y){
  let R=0;
  for(let i=0;i<15;i++){
    const yc=SKZ.base+2.6+i*SKZ_TIER_DY,ri=10-.6*i;
    if(y>=yc-2.5&&y<=yc+2.5){const v=ri*(yc+2.5-y)/5;if(v>R)R=v;}
  }
  return R;
}
function skzMaxR(y0,y1){
  let m=0;for(let j=0;j<=6;j++){const v=skzFoliageR(y0+(y1-y0)*j/6);if(v>m)m=v;}
  return m;
}
function buildSkalaz(sc,col){
  const T=SKZ,RM=T.room,B=T.base,H=SKZ_H;
  const bark=new THREE.MeshStandardMaterial({color:0x5b3a1e,roughness:1});
  const gA=new THREE.MeshStandardMaterial({color:0x14532d,roughness:.8,flatShading:true});
  const gB=new THREE.MeshStandardMaterial({color:0x166534,roughness:.8,flatShading:true});
  const snow=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.9});
  const rock=new THREE.MeshStandardMaterial({color:0x8b7e6e,roughness:.9,flatShading:true});
  const glow=new THREE.MeshStandardMaterial({color:0xfde047,emissive:0xfacc15,emissiveIntensity:.8});
  const dirtM=new THREE.MeshStandardMaterial({color:0x7c5a33,roughness:1});
  const grassM=new THREE.MeshStandardMaterial({color:0x4d7c2a,roughness:1});

  // ---- холм под ёлкой (видимый, с ободом-столкновением только у внутреннего круга) ----
  [[23,1.1],[17,2.2]].forEach(t=>{
    const m=new THREE.Mesh(new THREE.CylinderGeometry(t[0],t[0],t[1],28),dirtM);m.position.set(T.x,t[1]*.5,T.z);sc.add(m);
    const cap=new THREE.Mesh(new THREE.CircleGeometry(t[0],28),grassM);cap.rotation.x=-Math.PI*.5;cap.position.set(T.x,t[1]+.02,T.z);sc.add(cap);
  });
  addCylCol(col,T.x,T.z,0,2.2,17,false);

  // ---- ствол (сплошной, блокирует проход) ----
  const trunk=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.4,H,8),bark);trunk.position.set(T.x,B+H/2,T.z);sc.add(trunk);
  addCylCol(col,T.x,T.z,B,T.top,1.2,false);

  // ---- ярусы кроны (видимые) ----
  for(let i=0;i<15;i++){
    const yc=B+2.6+i*SKZ_TIER_DY,ri=10-.6*i;
    const c=new THREE.Mesh(new THREE.ConeGeometry(ri,5,12),i%2?gA:gB);c.position.set(T.x,yc,T.z);sc.add(c);
    const sn=new THREE.Mesh(new THREE.ConeGeometry(ri*.45,.9,10),snow);sn.position.set(T.x,yc-2.05,T.z);sc.add(sn);
  }
  // ---- крона как препятствие: слои по высоте, сквозь ёлку не пройти ----
  for(let k=0;k<SKZ_N;k++){
    const y0=B+k*SKZ_STEP,y1=y0+SKZ_STEP,r=skzMaxR(y0,y1);
    if(r>.25)addCylCol(col,T.x,T.z,y0,y1,r+.03,false);
  }

  // ---- иголки-выступы: путь наверх прыжками, почти незаметный ----
  // настоящие иголки держат игрока, ложные выглядят так же, но не держат
  const needleA=new THREE.MeshStandardMaterial({color:0x1d4d2c,roughness:.7,flatShading:true});
  const needleB=new THREE.MeshStandardMaterial({color:0x265c39,roughness:.7,flatShading:true});
  const addNeedle=(x,y,z,ang,R,len,mat)=>{
    const g=new THREE.Group();
    const m=new THREE.Mesh(new THREE.ConeGeometry(.2,len,6),mat);m.rotation.z=-Math.PI/2;g.add(m);
    g.position.set(x,y,z);g.rotation.y=-ang;sc.add(g);
  };
  C.skzHolds=[];
  let ha=0;
  for(let i=0;;i++){
    const y=B+2.6+i*2.6;
    if(y>T.top-1.4)break;
    const R=skzMaxR(y-.2,y+1.9)+1.0;
    const x=T.x+Math.cos(ha)*R,z=T.z+Math.sin(ha)*R;
    C.skzHolds.push({x,y,z,a:ha,R});
    // настоящая иголка: держит игрока (коробка-невидимка сверху)
    addNeedle(x,y+.1,z,ha,R,1.7,needleB);
    col.push({t:"box",x0:x-.65,x1:x+.65,y0:y-.5,y1:y,z0:z-.65,z1:z+.65,cl:false});
    // ложная иголка на другой высоте и в стороне: выглядит так же, не держит
    const da=ha+(i%2?1:-1)*1.05, dy=y+1.3+((i*7)%3)*.2;
    const dR=skzMaxR(dy-.2,dy+1.9)+1.0;
    addNeedle(T.x+Math.cos(da)*dR,dy+.1,T.z+Math.sin(da)*dR,da,dR,1.7,needleA);
    ha+=3.2/R;
  }

  // ---- платформа на вершине: диск на последней ступеньке ----
  const disc=new THREE.Mesh(new THREE.CylinderGeometry(12.5,12.5,.4,32),glow);disc.position.set(T.x,T.top-.2,T.z);sc.add(disc);
  addCylCol(col,T.x,T.z,T.top-.4,T.top,12.5,false).pass=true; // только посадка сверху, без боковой стены
  const beacon=new THREE.PointLight(0xfde047,1.2,20);beacon.position.set(T.x,T.top+2,T.z);sc.add(beacon);

  // ---- ворота вокруг ёлки: закрыты, открываются после всех испытаний ----
  const gate={t:"ring",x:T.x,z:T.z,r0:14.6,r1:15.4,y0:0,y1:8,cl:false};col.push(gate);
  const gm=new THREE.Mesh(new THREE.CylinderGeometry(15,15,8,48,1,true),new THREE.MeshStandardMaterial({color:0x7dd3fc,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false}));
  gm.position.set(T.x,4,T.z);sc.add(gm);
  C.skzGate=gate;C.skzGateMesh=gm;

  // ---- белая комната (внутри границы каньона, без деревьев) ----
  const wall=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.7,emissive:0xf1f5f9,emissiveIntensity:.25});
  addBox(sc,col,RM.x,-.25,RM.z,16,.5,16,wall,false);
  addBox(sc,col,RM.x,2.5,RM.z-8,16,5,.6,wall,true);
  addBox(sc,col,RM.x,2.5,RM.z+8,16,5,.6,wall,true);
  addBox(sc,col,RM.x-8,2.5,RM.z,.6,5,16,wall,true);
  addBox(sc,col,RM.x+8,2.5,RM.z,.6,5,16,wall,true);
  const room=new THREE.PointLight(0xffffff,1.4,40);room.position.set(RM.x,4,RM.z);sc.add(room);
  const ped=new THREE.MeshStandardMaterial({color:0x334155});
  addBox(sc,col,RM.x,.55,RM.z-6,1.2,1.1,1.2,ped,false);
  addBox(sc,col,RM.x+6,.55,RM.z-6,1.2,1.1,1.2,ped,false);
  const bClaim=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,.3),new THREE.MeshStandardMaterial({color:0xdc2626,emissive:0xdc2626,emissiveIntensity:.7}));bClaim.position.set(RM.x,1.4,RM.z-6);sc.add(bClaim);
  const bExit=new THREE.Mesh(new THREE.BoxGeometry(1.2,.5,.3),new THREE.MeshStandardMaterial({color:0x16a34a,emissive:0x16a34a,emissiveIntensity:.7}));bExit.position.set(RM.x+6,1.4,RM.z-6);sc.add(bExit);

  // ---- испытания по пути ----
  C.skzStations=[];
  SKZ_ST.forEach(s=>{
    const ped2=new THREE.Mesh(new THREE.CylinderGeometry(.7,.9,1.1,10),new THREE.MeshStandardMaterial({color:0x475569}));ped2.position.set(s.x,.55,s.z);sc.add(ped2);
    const orb=new THREE.Mesh(new THREE.SphereGeometry(.42,12,10),new THREE.MeshStandardMaterial({color:0x38bdf8,emissive:0x0ea5e9,emissiveIntensity:.9}));orb.position.set(s.x,1.6,s.z);sc.add(orb);
    addCylCol(col,s.x,s.z,0,1.1,.8,false);
    C.skzStations.push({id:s.id,x:s.x,z:s.z,orb});
  });

  C.skz={x:T.x,z:T.z,base:B,top:T.top,room:RM,claim:{x:RM.x,y:1.4,z:RM.z-6},exitBtn:{x:RM.x+6,y:1.4,z:RM.z-6},exit:{x:T.x+3.5,y:0,z:T.z+27}};
  C.skzIn=false;C.skzBusy=false;C.skzAim=null;C.skzStationAim=null;C.skzLock=false;
}
function skzHint(t){
  let h=document.getElementById("skz-hint");
  if(!h){h=document.createElement("div");h.id="skz-hint";h.style.cssText="position:fixed;left:50%;bottom:130px;transform:translateX(-50%);background:rgba(15,23,42,.85);color:#fff;padding:8px 14px;border-radius:12px;font:700 14px system-ui,sans-serif;z-index:9000;pointer-events:none;display:none;";document.body.appendChild(h);}
  h.textContent=t||"";h.style.display=t?"block":"none";
}
// переход с затемнением белым экраном
function skzTeleport(x,y,z,yaw,toRoom){
  if(C.skzBusy||!C.pl)return;C.skzBusy=true;
  let f=document.getElementById("skz-fade");
  if(!f){f=document.createElement("div");f.id="skz-fade";f.style.cssText="position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .7s ease;z-index:15500;";document.body.appendChild(f);}
  skzHint("");
  f.style.pointerEvents="auto";f.style.opacity="1";
  setTimeout(()=>{
    if(C.pl){C.pl.pos.x=x;C.pl.pos.y=y;C.pl.pos.z=z;if(C.pl.vel){C.pl.vel.x=0;C.pl.vel.y=0;C.pl.vel.z=0;}C.pl.yaw=yaw;C.pl.pitch=0;}
    C.skzIn=toRoom;
    setTimeout(()=>{f.style.opacity="0";f.style.pointerEvents="none";C.skzBusy=false;},250);
  },750);
}
function skzOpenGate(){
  if(!C.skzGate||C.skzGate.open)return;
  C.skzGate.open=true;C.skzGate.r0=0;C.skzGate.r1=-1000; // кольцо больше не блокирует
  if(C.skzGateMesh)C.skzGateMesh.visible=false;
}
function skzUpdate(){
  const T=C.skz;
  if(!T||!C.pl||!C.pl.pos)return;
  if(C.skzLock){for(const k in C.keys)C.keys[k]=false;C.skzAim=null;C.skzStationAim=null;skzHint("");return;}
  if(!C.run||C.skzBusy){C.skzAim=null;C.skzStationAim=null;skzHint("");return;}
  const p=C.pl.pos;
  const V=window.VRTrials;
  if(V&&!C.skzGate.open&&V.count()>=V.total()){
    skzOpenGate();
    V.toast("Путь к ёлке открыт! Поднимись на вершину");
  }
  if(!C.skzIn){
    C.skzAim=null;
    let hit=null;
    for(const s of C.skzStations||[]){
      const solved=V&&V.isSolved(s.id);
      s.orb.material.color.setHex(solved?0x4ade80:0x38bdf8);s.orb.material.emissive.setHex(solved?0x16a34a:0x0ea5e9);
      if(!hit&&Math.hypot(p.x-s.x,p.z-s.z)<3.5)hit=s;
    }
    C.skzStationAim=hit?hit.id:null;
    if(hit){skzHint(V&&V.isSolved(hit.id)?"Испытание пройдено ✓":"E или ЛКМ — начать испытание");}
    else skzHint("");
    // вершина: переход в белую комнату
    if(Math.hypot(p.x-T.x,p.z-T.z)<4&&p.y>T.top-.6){skzTeleport(T.room.x,0,T.room.z+5,0,true);}
    return;
  }
  C.skzStationAim=null;
  const eye=new THREE.Vector3(p.x,p.y+1.55,p.z);
  const fwd=new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(C.pl.pitch,C.pl.yaw,0,"YXZ"));
  let aim=null;
  for(const t of [{id:"claim",b:T.claim},{id:"exit",b:T.exitBtn}]){
    const to=new THREE.Vector3(t.b.x,t.b.y,t.b.z).sub(eye);const d=to.length();
    if(d<6&&fwd.dot(to.normalize())>.93){aim=t.id;break;}
  }
  C.skzAim=aim;
  skzHint(aim==="claim"?"ЛКМ или E — забрать шлем":aim==="exit"?"ЛКМ или E — вниз, к ёлке":"");
}
function skzPress(){
  if(C.skzLock||C.skzBusy)return false;
  if(C.skzStationAim!=null){if(window.VRTrials)window.VRTrials.open(C.skzStationAim);return true;}
  const a=C.skzAim;if(!a)return false;
  if(a==="claim"){if(window.VRSkalaz)window.VRSkalaz.claim();return true;}
  if(a==="exit"){skzTeleport(C.skz.exit.x,C.skz.exit.y,C.skz.exit.z,0,false);return true;}
  return false;
}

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
   Оптимизация сцены: уровни качества, дешёвые материалы,
   склейка статичной геометрии (меньше draw calls), адаптивное разрешение
   ================================================================ */
function qLevel(){const q=settings().quality;return q==="low"?0:q==="medium"?1:2;}
function basePixelRatio(){
  const L=qLevel(),dpr=window.devicePixelRatio||1;
  if(L===0)return C.touch?.5:.6;
  if(L===1)return C.touch?.7:1;
  return Math.min(dpr,C.touch?1:2);
}
/* уровень для освещения/материалов: на телефоне «Высокое» = освещение среднего (PBR + много ламп телефон не тянет) */
function lmLevel(){const L=qLevel();return C.touch?Math.min(L,1):L;}
function isDynObj(o){for(let p=o;p;p=p.parent){if(p.userData&&p.userData.dyn)return true;}return false;}
/* MeshStandardMaterial (PBR, дорогой на телефоне) -> MeshLambertMaterial (дешёвый) */
const _cheapCache=new Map();
function cheapMat(m){
  if(!m||!m.isMeshStandardMaterial)return m;
  if(_cheapCache.has(m))return _cheapCache.get(m);
  const o={color:m.color.clone(),map:m.map||null,transparent:m.transparent,opacity:m.opacity,side:m.side,alphaTest:m.alphaTest,fog:m.fog!==false};
  if(m.emissive&&m.emissive.getHex()!==0){o.emissive=m.emissive.clone();o.emissiveIntensity=m.emissiveIntensity;}
  const n=new THREE.MeshLambertMaterial(o);n.userData=m.userData;_cheapCache.set(m,n);return n;
}
function cheapenMaterials(root){
  root.traverse(o=>{if(o.isMesh&&o.material&&!Array.isArray(o.material))o.material=cheapMat(o.material);});
}
function matKey(m){
  return [m.type,m.color?m.color.getHex():0,m.map?m.map.uuid:0,m.emissive?m.emissive.getHex():0,m.emissiveIntensity||0,
    m.roughness!==undefined?m.roughness:"",m.metalness!==undefined?m.metalness:"",m.flatShading?1:0,m.transparent?1:0,m.opacity,m.side,m.alphaTest||0,m.wireframe?1:0].join("|");
}
/* Склейка всех статичных мешей с одинаковым материалом в один меш (по чанкам, чтобы работал frustum culling) */
function mergeStatic(sc){
  sc.updateMatrixWorld(true);
  const CH=120,groups=new Map(),list=[];
  sc.traverse(o=>{
    if(!o.isMesh||o.isInstancedMesh||o.isSkinnedMesh||!o.geometry||!o.geometry.isBufferGeometry||!o.material||Array.isArray(o.material))return;
    if(!o.visible||isDynObj(o))return;
    const g=o.geometry;if(!g.attributes.position||!g.attributes.normal)return;
    if(g.morphAttributes&&Object.keys(g.morphAttributes).length)return;
    list.push(o);
  });
  if(list.length<40)return 0;
  const V=new THREE.Vector3();
  for(const o of list){
    V.setFromMatrixPosition(o.matrixWorld);
    const hasUv=!!o.geometry.attributes.uv;
    const key=matKey(o.material)+"#"+(hasUv?1:0)+"#"+Math.floor(V.x/CH)+","+Math.floor(V.z/CH);
    let gr=groups.get(key);if(!gr){gr={mat:o.material,uv:hasUv,items:[],n:0};groups.set(key,gr);}
    gr.items.push(o);
  }
  let merged=0,removed=0;
  groups.forEach(gr=>{
    if(gr.items.length<2)return;
    const pos=[],nor=[],uv=[];let total=0;
    for(const o of gr.items){
      let g=o.geometry;if(g.index)g=g.toNonIndexed();else g=g.clone();
      g.applyMatrix4(o.matrixWorld);
      pos.push(g.attributes.position.array);nor.push(g.attributes.normal.array);if(gr.uv)uv.push(g.attributes.uv.array);
      total+=g.attributes.position.count;
    }
    const cat=(arrs,n)=>{const out=new Float32Array(total*n);let off=0;for(const a of arrs){out.set(a,off);off+=a.length;}return out;};
    const ng=new THREE.BufferGeometry();
    ng.setAttribute("position",new THREE.BufferAttribute(cat(pos,3),3));
    ng.setAttribute("normal",new THREE.BufferAttribute(cat(nor,3),3));
    if(gr.uv)ng.setAttribute("uv",new THREE.BufferAttribute(cat(uv,2),2));
    ng.computeBoundingSphere();
    const m=new THREE.Mesh(ng,gr.mat);m.matrixAutoUpdate=false;m.userData.merged=1;sc.add(m);merged++;
    for(const o of gr.items){if(o.parent)o.parent.remove(o);try{o.geometry.dispose();}catch(e){}removed++;}
  });
  C.optInfo={merged,removed};return merged;
}
/* Применяется один раз при старте арены, сразу после постройки карты (до ботов и рук) */
function optimizeScene(sc,cam){
  const L=qLevel();
  // 1. Точечные источники света: на телефоне/низком — убираем, на среднем — оставляем 4 самых ярких
  const pls=[];sc.traverse(o=>{if(o.isPointLight)pls.push(o);});
  const LM=lmLevel();
  if(pls.length){
    pls.sort((a,b)=>b.intensity*b.distance-a.intensity*a.distance);
    const keep=LM===0?0:LM===1?4:10;
    pls.slice(keep).forEach(l=>{if(l.parent)l.parent.remove(l);});
  }
  // 2. Дешёвые материалы (Lambert вместо PBR)
  if(LM<2)cheapenMaterials(sc);
  // 3. Дальность камеры по туману (дальше всё равно ничего не видно)
  if(sc.fog&&sc.fog.isFogExp2&&cam){const d=sc.fog.density||.003;cam.far=L===0?Math.round(2/d):L===1?Math.round(2.6/d):1500;cam.updateProjectionMatrix();}
  // 4. Склейка статичной геометрии (всегда — чистый выигрыш по draw calls)
  try{mergeStatic(sc);}catch(e){console.warn("mergeStatic",e);}
}
/* Адаптивное разрешение: если FPS проседает — рендерим в меньшем разрешении */
function adaptiveRes(){
  if(!C.ren||C.paused)return;
  const base=basePixelRatio(),minPr=qLevel()===0?.35:qLevel()===1?.5:.7;
  if(C.prCur===undefined)C.prCur=base;
  const f=C.fps.v;if(!f)return;
  let pr=C.prCur;
  if(f<45&&pr>minPr)pr=Math.max(minPr,pr-.08);
  else if(f>57&&pr<base)pr=Math.min(base,pr+.04);
  if(Math.abs(pr-C.prCur)>.001){C.prCur=pr;C.ren.setPixelRatio(pr);C.ren.setSize(window.innerWidth,window.innerHeight);}
}

/* Уплотнение персонажа (бот / другой игрок): в каждой группе склеиваем дочерние меши с одним материалом.
   Иерархия (плечо/локоть/голова) сохраняется — анимация рук работает. ~22 draw calls -> ~9 на бота */
function compactChar(ch){
  if(!ch||!ch.root)return;
  if(lmLevel()<2)cheapenMaterials(ch.root);
  const groups=[];ch.root.traverse(o=>{if(o.isGroup||o===ch.root)groups.push(o);});
  for(const gp of groups){
    const byMat=new Map();
    for(const c of gp.children){if(!c.isMesh||c.isInstancedMesh||!c.geometry||Array.isArray(c.material))continue;const k=c.material.uuid;(byMat.get(k)||byMat.set(k,[]).get(k)).push(c);}
    byMat.forEach(list=>{
      if(list.length<2)return;
      const pos=[],nor=[],uv=[];let total=0,hasUv=list.every(c=>!!c.geometry.attributes.uv);
      for(const c of list){c.updateMatrix();let g=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();g.applyMatrix4(c.matrix);pos.push(g.attributes.position.array);nor.push(g.attributes.normal.array);if(hasUv)uv.push(g.attributes.uv.array);total+=g.attributes.position.count;}
      const cat=(arrs,n)=>{const out=new Float32Array(total*n);let off=0;for(const a of arrs){out.set(a,off);off+=a.length;}return out;};
      const ng=new THREE.BufferGeometry();ng.setAttribute("position",new THREE.BufferAttribute(cat(pos,3),3));ng.setAttribute("normal",new THREE.BufferAttribute(cat(nor,3),3));if(hasUv)ng.setAttribute("uv",new THREE.BufferAttribute(cat(uv,2),2));
      const m=new THREE.Mesh(ng,list[0].material);gp.add(m);for(const c of list)gp.remove(c);
    });
  }
}
function findFurMat(root){let f=null;root.traverse(o=>{if(!f&&o.isMesh&&o.material&&o.material.userData&&o.material.userData.fur)f=o.material;});return f;}
/* Светлячки одним объектом (1 draw call вместо 40) */
function makeFireflies(sc,dyn,n,radius,rnd){
  const pts=new Float32Array(n*3),base=[];
  for(let i=0;i<n;i++){const a=rnd()*6.28,d=rnd()*radius,x=Math.cos(a)*d,y=3+rnd()*10,z=Math.sin(a)*d;base.push([x,y,z,rnd()*6]);pts[i*3]=x;pts[i*3+1]=y;pts[i*3+2]=z;}
  const geo=new THREE.BufferGeometry();geo.setAttribute("position",new THREE.BufferAttribute(pts,3));
  const mat=new THREE.PointsMaterial({color:0xffd166,size:.45,transparent:true,opacity:.95,sizeAttenuation:true,depthWrite:false});
  const p=new THREE.Points(geo,mat);p.frustumCulled=false;p.userData.dyn=1;sc.add(p);
  if(dyn)dyn.push({up(dt,el){const a=geo.attributes.position;for(let i=0;i<n;i++){const b=base[i],on=Math.sin(el*3+b[3])>-.4;a.setXYZ(i,b[0]+Math.sin(el*.7+b[3])*3,on?b[1]+Math.sin(el*1.3+b[3])*1.2:-50,b[2]+Math.cos(el*.5+b[3])*3);}a.needsUpdate=true;}});
  return p;
}

/* ================================================================
   Боты и боссы
   ================================================================ */
function furMat(ch){try{compactChar(ch);return findFurMat(ch.root)||ch.root.children[0].material;}catch(e){return null;}}
function spawnBots(sc,mode,diff){
  C.bots=[];
  if(!C.withBots)return;
  const D=diffOf(diff);
  const names=["MonkePro","KiberKot","BananV2","ShadowTag","PixelRunner","LavaJumper","TreeKing","FastPaw","NeonFur","StumpMaster","SkyClimber","GTagNinja","QuickMonke","ZeroPing","DuskMonke","EmberTail","MossBack","RootRunner","FogWalker","CinderPaw","NightBranch","VinePro"];
  const cols=[0x26282c,0x3b82f6,0x10b981,0xf59e0b,0x8b5cf6,0xec4899,0x06b6d4,0x84cc16,0xf97316,0x6366f1,0x14b8a6,0xe11d48,0x0ea5e9,0xa3e635,0x7c2d12,0xb45309,0x365314,0x9a3412,0x475569,0x7f1d1d,0x1e3a8a,0x15803d];
  const hCols=[0xef4444,0x3b82f6,0xeab308,0x22c55e,0xa855f7];
  const n=Math.min(names.length,D.count);
  for(let i=0;i<n;i++){
    const ch=P.char({fur:cols[i],hat:i%5,hatCol:hCols[i%5],lava:false});
    const a=(i/n)*Math.PI*2,d=mode==="forest2"?60+(i%5)*22:14+(i%3)*7;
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
      if(lmLevel()>0){const lt=new THREE.PointLight(0xff3b00,2.2,18);lt.position.y=1.6;ch.root.add(lt);}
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
const BOUND={t:"bound"};
// Описанные окружности коллайдеров — быстрый отсев далёких объектов
const GS=16;
function finalizeCols(){
  const grid=new Map();
  for(const c of C.col){
    let x0,x1,z0,z1;
    if(c.t==="box"){x0=c.x0;x1=c.x1;z0=c.z0;z1=c.z1;}else if(c.t==="cyl"){x0=c.x-c.r;x1=c.x+c.r;z0=c.z-c.r;z1=c.z+c.r;}else{x0=c.x-c.r1;x1=c.x+c.r1;z0=c.z-c.r1;z1=c.z+c.r1;}
    const i0=Math.floor((x0-2)/GS),i1=Math.floor((x1+2)/GS),j0=Math.floor((z0-2)/GS),j1=Math.floor((z1+2)/GS);
    for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){const k=i*100000+j;let l=grid.get(k);if(!l){l=[];grid.set(k,l);}l.push(c);}
  }
  C.grid=grid;
}
const EMPTY=[];const STAM_MAX=1.3;const STEP_UP=.8; // высота ступеньки, на которую заходят без прыжка (мостики, доски) // секунд карабкания/бега по стене
function colsNear(p){if(!C.grid)return C.col;return C.grid.get(Math.floor(p.x/GS)*100000+Math.floor(p.z/GS))||EMPTY;}
function inGap(c,a){if(c.g0===undefined)return false;let x=a;while(x<0)x+=Math.PI*2;while(x>=Math.PI*2)x-=Math.PI*2;return x>c.g0&&x<c.g1;}
function stepPhys(e,dt,isPl){
  const p=e.pos,v=e.vel,r=isPl?C.pl.r:.55,h=isPl?C.pl.h:1.8;
  v.y-=32*dt;let wall=null;
  const yOv=c=>p.y+h>c.y0+.05&&p.y<c.y1-.05;
  // --- X ---
  p.x+=v.x*dt;
  for(let L=colsNear(p),i=0;i<L.length;i++){
    const c=L[i];if(!yOv(c))continue;
    if(c.pass)continue;
    if(c.t==="box"){
      if(isPl&&e.gnd&&c.y1-p.y<=STEP_UP&&c.y1-p.y>-.05)continue; // низкая ступенька — заходим на неё сами (Y-часть поднимет)
      if(p.z+r>c.z0&&p.z-r<c.z1&&p.x+r>c.x0&&p.x-r<c.x1){const sgn=v.x>0?-1:1;p.x=v.x>0?c.x0-r:c.x1+r;v.x=0;if(c.cl){wall=c;e.wn={x:sgn,z:0};}}
    }else if(c.t==="cyl"){
      const dx=p.x-c.x,dz=p.z-c.z,ds=Math.hypot(dx,dz),md=c.r+r;
      if(ds<md&&ds>.0001){p.x=c.x+(dx/ds)*md;p.z=c.z+(dz/ds)*md;if(c.cl){wall=c;e.wn={x:dx/ds,z:dz/ds};}}
    }else if(c.t==="ring"){
      const dx=p.x-c.x,dz=p.z-c.z,ds=Math.hypot(dx,dz);
      if(ds>c.r0-r&&ds<c.r1+r&&ds>.0001&&!inGap(c,Math.atan2(dz,dx))){
        const mid=(c.r0+c.r1)*.5,nd=ds<mid?c.r0-r:c.r1+r,sg=ds<mid?-1:1;p.x=c.x+(dx/ds)*nd;p.z=c.z+(dz/ds)*nd;if(c.cl){wall=c;e.wn={x:dx/ds*sg,z:dz/ds*sg};}
      }
    }
  }
  // --- Z ---
  p.z+=v.z*dt;
  for(let L=colsNear(p),i=0;i<L.length;i++){
    const c=L[i];if(c.t!=="box"||c.pass||!yOv(c))continue;
    if(isPl&&e.gnd&&c.y1-p.y<=STEP_UP&&c.y1-p.y>-.05)continue;
    if(p.x+r>c.x0&&p.x-r<c.x1&&p.z+r>c.z0&&p.z-r<c.z1){const sgn=v.z>0?-1:1;p.z=v.z>0?c.z0-r:c.z1+r;v.z=0;if(c.cl){wall=c;e.wn={x:0,z:sgn};}}
  }
  // --- Граница арены (каньон — по тем же плоским сегментам, что нарисованы) ---
  if(C.bound){
    if(C.bound(p,v,r)){
      // внешняя стена каньона (лес): по ней можно wall run; потолок леса ниже верха стены
      const d=Math.hypot(p.x,p.z)||1;e.wn={x:-p.x/d,z:-p.z/d};
      wall=(p.y+h<=CANYON_WALL_TOP)?PERIM:BOUND;
    }
  }else{
    const lim=C.half-r-.2;
    const low=p.y+h<=EDGE_WALL_TOP+.05; // ниже верха стены — это стена (можно wall run), выше — просто граница
    if(p.x<-lim){p.x=-lim;v.x=0;wall=low?PERIM:BOUND;e.wn={x:1,z:0};}
    if(p.x>lim){p.x=lim;v.x=0;wall=low?PERIM:BOUND;e.wn={x:-1,z:0};}
    if(p.z<-lim){p.z=-lim;v.z=0;wall=low?PERIM:BOUND;e.wn={x:0,z:1};}
    if(p.z>lim){p.z=lim;v.z=0;wall=low?PERIM:BOUND;e.wn={x:0,z:-1};}
  }
  // --- Y ---
  e.gnd=false;p.y+=v.y*dt;
  if(p.y<=0){p.y=0;v.y=0;e.gnd=true;}
  // у внешних стен потолок = верх стены, чтобы не улететь за карту
  const edgeZone=!C.bound&&(Math.abs(p.x)>C.half-r-.2-3||Math.abs(p.z)>C.half-r-.2-3);
  const ceilNow=edgeZone?EDGE_WALL_TOP:C.ceil;
  if(p.y+h>ceilNow){p.y=ceilNow-h;if(v.y>0)v.y=0;}
  for(let L=colsNear(p),i=0;i<L.length;i++){
    const c=L[i];let over=false;
    if(c.t==="box")over=p.x+r>c.x0&&p.x-r<c.x1&&p.z+r>c.z0&&p.z-r<c.z1;
    else if(c.t==="cyl")over=Math.hypot(p.x-c.x,p.z-c.z)<c.r+r*.6;
    else{const ds=Math.hypot(p.x-c.x,p.z-c.z);over=ds>c.r0-r*.6&&ds<c.r1+r*.6&&!inGap(c,Math.atan2(p.z-c.z,p.x-c.x));}
    if(!over)continue;
    if(v.y<=0&&p.y<=c.y1&&p.y>=c.y1-.9){p.y=c.y1;v.y=0;e.gnd=true;}
    else if(!c.pass&&v.y>0&&p.y+h>=c.y0&&p.y<c.y0&&p.y+h<c.y0+1){p.y=c.y0-h;v.y=0;}
  }
  if(!e.gnd&&wall&&wall!==BOUND&&v.y<-2.5)v.y=-2.5; // скольжение по стене (не по границе каньона)
  if(e.gnd)e.lastWall=null;
  return wall;
}

/* ================================================================
   Награды
   ================================================================ */
// сколько грисси даёт один тег в новогоднем лесу: 1 + улучшения из меню ивента
function nyGrissPer(){const st=state();const l=st&&st.ny?(Number(st.ny.tagLvl)||0):0;return 1+Math.max(0,Math.floor(l));}
function nyTagGriss(){
  // новогодняя карта, ивент идёт: грисси за КАЖДЫЙ тег
  const st=state();if(!st||C.mode!=="ny")return;
  if(!(g.VREcon&&g.VREcon.eventActive&&g.VREcon.eventActive()))return;
  st.griss=(st.griss||0)+nyGrissPer();
}
function tagReward(){
  let base=250;
  try{
    if(typeof g.getGTagTagReward==="function"){const v=Number(g.getGTagTagReward());if(v>0&&isFinite(v))base=v;}
    else if(typeof g.getGTagBaseReward==="function"){const v=Number(g.getGTagBaseReward());if(v>0&&isFinite(v))base=v;}
  }catch(e){}
  return Math.round(base*(C.rewardMult||1));
}
function state(){return g.gameState&&typeof g.gameState==="object"?g.gameState:null;}
// новогодний лес во время ивента: тег даёт ТОЛЬКО грисси, деньги не даются
function nyOnly(){return C.mode==="ny"&&!!(g.VREcon&&g.VREcon.eventActive&&g.VREcon.eventActive());}
function giveMoney(amount){
  const st=state();if(!st)return;
  st.totalGTagTags=(st.totalGTagTags||0)+1;
  if(nyOnly()){nyTagGriss();}
  else{
    if(typeof st.money!=="number"||!isFinite(st.money))st.money=0;
    st.money+=amount;nyTagGriss();
  }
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
  const st=state();el.innerHTML=`💰 Баланс: <b>$${fmt(st?st.money:0)}</b><br><span style="opacity:.85;font-size:12px;">${nyOnly()?'За тег: +'+nyGrissPer()+' грисси':'За тег: +$'+fmt(tagReward())}${C.mode==="forest2"?' • Босс: +баланс×2':''}</span>`;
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
function onLMB(x,y){
  if(!C.run||C.paused)return;
  if((C.skzAim||C.skzStationAim!=null)&&skzPress())return;
  if(C.cmOpen){if(x!==undefined)camClick(x,y);return;}
  C.pl.sw=.26;C.pl.actN=(C.pl.actN||0)+1;if(C.pl.cd>0)return;
  const fwd=new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(C.pl.pitch,C.pl.yaw,0,"YXZ"));
  const eye=C.pl.pos.clone().add(new THREE.Vector3(0,1.55,0));
  let hit=null,best=1e9,hitP=null;
  const canHit=(pos,reach)=>{const to=pos.clone().add(new THREE.Vector3(0,1.1,0)).sub(eye),d=to.length();if(d>reach)return -1;const dot=fwd.dot(to.clone().normalize());if(dot<.42&&d>1.6)return -1;return d;};
  for(const b of C.bots){
    if(b.cd>0)continue;
    const d=canHit(b.pos,b.boss?4.6:4.2);if(d<0)continue;
    if(d<best){best=d;hit=b;}
  }
  // другие игроки (мультиплеер)
  for(const uid in C.remotes){const r=C.remotes[uid];if(r.cd>0)continue;const d=canHit(r.root.position,4.2);if(d<0)continue;if(d<best){best=d;hit=null;hitP=r;}}
  C.pl.cd=.3;
  if(hitP){
    if(g.VRSound)g.VRSound.play("tag");if(g.VRAch)g.VRAch.inc("ptags");hitP.cd=3;const stP=state();if(stP){stP.totalGTagTags=(stP.totalGTagTags||0)+1;nyTagGriss();if(typeof g.saveGame==="function")try{g.saveGame();}catch(err){}}
    toast(`ТЕГ: ${hitP.name}! (за игроков деньги не даются)`);
    if(C.mp&&C.mp.onTagPlayer)try{C.mp.onTagPlayer(hitP.uid,hitP.name);}catch(err){}
    return;
  }
  if(hit){
    if(g.VRSound)g.VRSound.play(hit.boss?"boss":"tag");if(hit.boss&&g.VRAch)g.VRAch.inc("boss");hit.cd=hit.stun;hit.tm=0;
    const push=hit.pos.clone().sub(C.pl.pos).setY(0).normalize();
    hit.vel.set(push.x*14,8,push.z*14);
    const e=reward(hit);
    if(hit.boss)toast(`🔥 БОСС ${hit.name} ПОЙМАН! +$${fmt(e)} (баланс ×2!)`,true);
    else toast(nyOnly()?`ТЕГ: ${hit.name}! +${nyGrissPer()} грисси`:`ТЕГ: ${hit.name}! +$${fmt(e)}`);
    if(C.mp&&C.mp.onTagBot)try{C.mp.onTagBot(C.bots.indexOf(hit),hit.name);}catch(err){}
  }
}

/* ================================================================
   Ввод, захват мыши, пауза
   ================================================================ */
let lockT=null,wasLocked=false;
function isTouchDevice(){try{return (navigator.maxTouchPoints>0||"ontouchstart" in window)&&window.matchMedia("(pointer:coarse)").matches;}catch(e){return false;}}
function setOrientation(mode){ // "landscape" | "portrait" — для Android-приложения и браузеров, где это разрешено
  try{if(g.AndroidApp&&typeof g.AndroidApp.setOrientation==="function"){g.AndroidApp.setOrientation(mode);return;}}catch(e){}
  try{if(screen.orientation&&screen.orientation.lock){const p=screen.orientation.lock(mode==="landscape"?"landscape":"portrait");if(p&&p.catch)p.catch(()=>{});}}catch(e){}
  if(mode!=="landscape"){try{if(screen.orientation&&screen.orientation.unlock)screen.orientation.unlock();}catch(e){}}
}
function isLocked(){return !!(C.ren&&document.pointerLockElement===C.ren.domElement);}
function lockMouse(){
  if(C.touch)return;
  if(!C.run||C.paused||!C.ren||isLocked()||C.cmOpen)return;
  const el=C.ren.domElement;if(!el.requestPointerLock)return;
  try{const p=el.requestPointerLock();if(p&&typeof p.catch==="function")p.catch(()=>{});}catch(er){}
}
function plc(){
  if(!C.run)return;
  if(isLocked()&&C.cmOpen){wasLocked=false;try{document.exitPointerLock();}catch(e){}return;}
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
  if(e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;
  if(e.code==="Escape"||e.key==="Escape"){e.preventDefault();setPaused(!C.paused);return;}
  if(C.paused)return;
  if(e.code==="KeyE"&&(C.skzAim||C.skzStationAim!=null)){e.preventDefault();skzPress();return;}
  if(e.code==="KeyQ"){e.preventDefault();if(!e.repeat)camToggle();return;}
  C.keys[e.code]=true;
}
function ku(e){C.keys[e.code]=false;}
function mm(e){if(!C.run||C.paused)return;if(C.cmOpen){if(C.cmGrab)camMove(e.movementX,e.movementY);return;}if(Math.abs(e.movementX)>200||Math.abs(e.movementY)>200)return;const s=(Number(settings().sens)||1)*.0022;C.pl.yaw-=e.movementX*s;C.pl.pitch=Math.max(-1.48,Math.min(1.48,C.pl.pitch-e.movementY*s));}
// чат/голос открыт: отпускаем мышь, но меню паузы не открываем
function releaseMouseForMenu(){
  if(!C.run)return;
  wasLocked=false;C.keys={};
  if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}
  if(C.boxEl)C.boxEl.style.cursor="";
}
function md(e){
  if(e.target&&e.target.closest&&e.target.closest("#vc-menu,#vc-menu-btn,#cm-menu"))return;
  if(!C.run||C.paused)return;
  if(e.target&&C.hud&&C.hud.contains(e.target))return;
  if(C.cmOpen){if(e.button===0)onLMB(e.clientX,e.clientY);return;}
  if(e.button===0){lockMouse();onLMB();}
}
function rs(){if(!C.run||!C.ren||!C.cam)return;applySettings();}
function onSettingsChanged(){applySettings();}

function setPaused(p){
  if(!C.run||C.paused===p)return;
  C.paused=p;C.keys={};
  if(p&&C.cmOpen){C.cmOpen=false;C.cmGrab=false;if(C.cmEl)C.cmEl.style.display="none";}
  if(C.pauseEl)C.pauseEl.style.display=p?"flex":"none";
  if(p)refreshPauseStats();
  if(p){if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}if(C.boxEl)C.boxEl.style.cursor="";}
  else{if(C.clk)C.clk.getDelta();lockMouse();}
}
/* ================================================================
   Сенсорное управление (телефон/планшет)
   ================================================================ */
function buildTouchControls(box){
  const el=document.createElement("div");
  el.style.cssText="position:absolute;inset:0;z-index:10003;touch-action:none;user-select:none;-webkit-user-select:none;font-family:system-ui,sans-serif;";
  el.innerHTML=`
    <div id="tc-stick" style="position:absolute;left:28px;bottom:28px;width:150px;height:150px;border-radius:50%;background:rgba(15,23,42,.35);border:2px solid rgba(255,255,255,.35);">
      <div id="tc-knob" style="position:absolute;left:50%;top:50%;width:64px;height:64px;margin:-32px 0 0 -32px;border-radius:50%;background:rgba(255,255,255,.55);border:2px solid rgba(255,255,255,.8);"></div>
    </div>
    <div id="tc-jump" style="position:absolute;right:28px;bottom:36px;width:96px;height:96px;border-radius:50%;background:rgba(34,197,94,.75);border:3px solid rgba(255,255,255,.7);color:#fff;font-weight:900;font-size:15px;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.1;">ПРЫ-<br>ЖОК</div>
    <div id="tc-tag" style="position:absolute;right:140px;bottom:20px;width:82px;height:82px;border-radius:50%;background:rgba(239,68,68,.78);border:3px solid rgba(255,255,255,.7);color:#fff;font-weight:900;font-size:17px;display:flex;align-items:center;justify-content:center;">ТЕГ</div>
    <div id="tc-pause" style="position:absolute;top:64px;right:8px;padding:8px 16px;border-radius:12px;background:rgba(15,23,42,.78);border:1px solid rgba(255,255,255,.4);color:#fff;font-weight:800;font-size:15px;">⏸ МЕНЮ</div>
    <div id="tc-cam" style="position:absolute;top:112px;right:8px;padding:8px 12px;border-radius:12px;background:rgba(15,23,42,.78);border:1px solid rgba(255,255,255,.4);color:#fff;font-weight:800;font-size:15px;">📷</div>`;
  box.appendChild(el);
  const stick=el.querySelector("#tc-stick"),knob=el.querySelector("#tc-knob");
  let stickId=null,sx=0,sy=0,lookId=null,lx=0,ly=0,lt=0,lmoved=0;
  const R=52;
  function setKnob(dx,dy){knob.style.transform=`translate(${dx}px,${dy}px)`;}
  function stickFrom(t){
    const r=stick.getBoundingClientRect();let dx=t.clientX-(r.left+r.width/2),dy=t.clientY-(r.top+r.height/2);
    const L=Math.hypot(dx,dy);if(L>R){dx*=R/L;dy*=R/L;}
    setKnob(dx,dy);C.tmove.x=dx/R;C.tmove.y=dy/R;
  }
  el.addEventListener("touchstart",e=>{
    if(!C.run)return;
    for(const t of e.changedTouches){
      const tg=document.elementFromPoint(t.clientX,t.clientY);
      if(C.paused)continue;
      if(tg&&(tg===stick||stick.contains(tg))&&stickId===null){stickId=t.identifier;stickFrom(t);}
      else if(tg&&tg.id==="tc-jump"){C.keys["Space"]=true;tg.style.transform="scale(.92)";}
      else if(tg&&tg.id==="tc-tag"){onLMB();tg.style.transform="scale(.92)";}
      else if(tg&&tg.id==="tc-pause"){setPaused(true);}
      else if(tg&&tg.id==="tc-cam"){camToggle();}
      else if(lookId===null&&t.clientX>window.innerWidth*.35){lookId=t.identifier;lx=t.clientX;ly=t.clientY;lt=performance.now();lmoved=0;}
    }
    e.preventDefault();
  },{passive:false});
  el.addEventListener("touchmove",e=>{
    for(const t of e.changedTouches){
      if(t.identifier===stickId)stickFrom(t);
      else if(t.identifier===lookId&&!C.paused){
        const dx=t.clientX-lx,dy=t.clientY-ly;lx=t.clientX;ly=t.clientY;lmoved+=Math.abs(dx)+Math.abs(dy);
        if(C.cmOpen){if(C.cmGrab)camMove(dx,dy);}
        else{const sN=(Number(settings().sens)||1)*.0055;C.pl.yaw-=dx*sN;C.pl.pitch=Math.max(-1.48,Math.min(1.48,C.pl.pitch-dy*sN));}
      }
    }
    e.preventDefault();
  },{passive:false});
  const end=e=>{
    for(const t of e.changedTouches){
      if(t.identifier===stickId){stickId=null;setKnob(0,0);C.tmove.x=0;C.tmove.y=0;}
      else if(t.identifier===lookId){if(performance.now()-lt<220&&lmoved<12&&!C.paused)onLMB(t.clientX,t.clientY);lookId=null;}
    }
    el.querySelector("#tc-jump").style.transform="";el.querySelector("#tc-tag").style.transform="";C.keys["Space"]=false;
    e.preventDefault();
  };
  el.addEventListener("touchend",end,{passive:false});el.addEventListener("touchcancel",end,{passive:false});
  return el;
}
function buildPauseMenu(box){
  const el=document.createElement("div");
  el.style.cssText="position:absolute;inset:0;display:none;align-items:center;justify-content:center;background:rgba(15,23,42,.55);z-index:10005;font-family:system-ui,-apple-system,sans-serif;";
  const T=!!C.touch;
  el.innerHTML=`<div style="width:min(94vw,1100px);height:min(92vh,760px);background:#ffffff;border-radius:${T?16:26}px;border:1px solid #e2e8f0;padding:${T?"12px 16px":"34px 40px"};display:flex;flex-direction:column;color:#0f172a;box-shadow:0 30px 80px rgba(0,0,0,.35);overflow:auto;">
      <div style="font-size:${T?20:34}px;font-weight:900;color:#0284c7;">⏸ Пауза — ГТаг 3D</div>
      <div style="margin-top:6px;color:#64748b;font-weight:600;">${C.mode==="forest2"?"FOREST 2.0 • боссы tapo4ek и sane4ek":"FOREST • сложность: "+diffOf(C.diff).label} • награды ×${C.rewardMult}</div>
      <div id="gt-pause-stats" style="margin-top:${T?10:22}px;display:grid;grid-template-columns:repeat(3,1fr);gap:${T?8:14}px;"></div>
      <div style="margin-top:${T?"12px":"auto"};display:flex;flex-direction:column;gap:${T?8:12}px;max-width:520px;">
        <button id="gt-resume" style="padding:${T?12:16}px;border:none;border-radius:14px;background:#16a34a;color:#fff;font-weight:900;font-size:${T?16:18}px;cursor:pointer;">▶ Продолжить${T?"":" (ESC)"}</button>
        <button id="gt-settings" style="padding:${T?10:14}px;border:1px solid #cbd5e1;border-radius:14px;background:#f8fafc;color:#0f172a;font-weight:800;font-size:${T?14:16}px;cursor:pointer;">⚙ Настройки</button>
        <button id="gt-exit" style="padding:${T?10:14}px;border:none;border-radius:14px;background:#dc2626;color:#fff;font-weight:800;font-size:${T?14:16}px;cursor:pointer;">⏏ Выйти в главное меню</button>
      </div>
      <div style="margin-top:${T?8:14}px;font-size:12px;color:#94a3b8;">${T?"Джойстик — бег • правая часть экрана — поворот камеры • тап по экрану или ТЕГ — тег • ПРЫЖОК (у стены — отскок) • беги В стену — карабкаешься, ВДОЛЬ стены — wall run":"WASD — бег • Пробел — прыжок (у стены — отскок) • беги В стену — карабкаешься (wall climb), ВДОЛЬ — wall run • ЛКМ — тег • ESC — меню"}</div>
    </div>`;
  box.appendChild(el);
  el.querySelector("#gt-resume").onclick=()=>setPaused(false);
  el.querySelector("#gt-exit").onclick=()=>API.stop();
  el.querySelector("#gt-settings").onclick=()=>{if(g.GameSettings&&typeof g.GameSettings.open==="function")g.GameSettings.open();else toast("Файл settings.js не подключён");};
  el.addEventListener("mousedown",e=>e.stopPropagation());
  el.addEventListener("touchstart",e=>e.stopPropagation(),{passive:true});
  return el;
}
function refreshPauseStats(){
  if(!C.pauseEl)return;const st=state();const box=C.pauseEl.querySelector("#gt-pause-stats");if(!box)return;
  const card=(t,v)=>`<div style="border:1px solid #e2e8f0;border-radius:16px;padding:${C.touch?"8px 10px":"14px 16px"};background:#f8fafc;"><div style="font-size:12px;color:#64748b;font-weight:700;">${t}</div><div style="font-size:${C.touch?16:22}px;font-weight:900;color:#0f172a;margin-top:4px;">${v}</div></div>`;
  box.innerHTML=card("Баланс","$"+fmt(st?st.money:0))+card("За один тег","+$"+fmt(tagReward()))+card("Всего тегов",fmt(st?(st.totalGTagTags||0):0));
}

/* ================================================================
   Игровой цикл
   ================================================================ */
/* ================================================================
   Камера мод: вид от 1-го лица / от 3-го лица / селфи.
   Камеру-гаджет видно перед лицом. Берёшь её прицелом (курсор или тап),
   двигаешь, отпускаешь. В селфи камера — это сам гаджет.
   ================================================================ */
function buildCamParts(sc){
  const mat=new THREE.MeshStandardMaterial({color:0x1e293b,roughness:.5,emissive:0x0ea5e9,emissiveIntensity:0});
  const grp=new THREE.Group();
  grp.add(new THREE.Mesh(new THREE.BoxGeometry(.2,.13,.09),mat));
  const lens=new THREE.Mesh(new THREE.CylinderGeometry(.04,.045,.06,12),new THREE.MeshStandardMaterial({color:0x0f172a,metalness:.6,roughness:.2}));
  lens.rotation.x=Math.PI/2;lens.position.z=-.07;grp.add(lens);
  const scr=new THREE.Mesh(new THREE.PlaneGeometry(.16,.09),new THREE.MeshBasicMaterial({color:0x38bdf8}));
  scr.position.z=.046;grp.add(scr);
  grp.userData.mat=mat;grp.visible=false;
  sc.add(grp);C.cmObj=grp;
  const ch=P.char({fur:0x3b82f6,hat:0,hatCol:0xfacc15,lava:false});
  ch.root.visible=false;sc.add(ch.root);C.cmBody=ch;
}
function updateCamMod(el,dt){
  const PL=C.pl;
  const E=new THREE.Vector3(PL.pos.x,PL.pos.y+1.55,PL.pos.z);
  const rot=new THREE.Euler(PL.pitch,PL.yaw,0,"YXZ");
  const fwd=new THREE.Vector3(0,0,-1).applyEuler(rot);
  const size=.55*Math.max(.5,Math.min(2,Number(settings().modSize)||1));
  const o=C.cmOff||{x:0,y:-.05,z:.7};
  C.cmPos=E.clone().add(new THREE.Vector3(o.x,o.y,-o.z).applyEuler(rot));
  if(C.cmObj){
    C.cmObj.position.copy(C.cmPos);C.cmObj.quaternion.setFromEuler(rot);C.cmObj.scale.setScalar(size);
    C.cmObj.visible=!!C.cmOpen&&C.cm!==2;
    C.cmObj.userData.mat.emissiveIntensity=C.cmGrab?.6:0;
  }
  if(C.cm===0){
    C.cam.position.set(PL.pos.x,PL.pos.y+1.55,PL.pos.z);
    C.cam.rotation.order="YXZ";C.cam.rotation.y=PL.yaw;C.cam.rotation.x=PL.pitch;
  }else if(C.cm===1){
    C.cam.position.copy(E).addScaledVector(fwd,-2.8);C.cam.lookAt(E);
  }else{
    C.cam.position.copy(C.cmPos);C.cam.lookAt(E);
  }
  if(C.pl.la&&C.pl.la.parent)C.pl.la.parent.visible=C.cm===0;
  if(C.cmBody){
    const b=C.cmBody;b.root.visible=C.cm!==0;
    b.root.position.set(PL.pos.x,PL.pos.y,PL.pos.z);b.root.rotation.y=PL.yaw+Math.PI;
    const swP=C.pl.sw>0?1-C.pl.sw/.26:-1;
    animArms(b,C.cmAnim||(C.cmAnim={}),dt,el,Math.hypot(PL.vel.x,PL.vel.z),swP,PL.cd>0?1:0);
  }
}
function camMove(dx,dy){
  const k=.0014*(Number(settings().sens)||1),o=C.cmOff;
  o.x=Math.max(-.9,Math.min(.9,o.x+dx*k));o.y=Math.max(-.6,Math.min(.6,o.y-dy*k));
}
function camHit(x,y){
  if(!C.cmObj||!C.cmObj.visible||!C.cmPos||!C.cam)return false;
  const v=C.cmPos.clone().project(C.cam);if(v.z>1)return false;
  const sx=(v.x+1)/2*window.innerWidth,sy=(1-v.y)/2*window.innerHeight;
  const size=Math.max(.5,Math.min(2,Number(settings().modSize)||1));
  return Math.hypot(sx-x,sy-y)<36+30*size;
}
function camClick(x,y){
  if(C.cmGrab){C.cmGrab=false;return;}
  if(camHit(x,y))C.cmGrab=true;
}
function cmWheel(e){
  if(!C.cmOpen||!C.cmGrab)return;
  C.cmOff.z=Math.max(.4,Math.min(2.2,C.cmOff.z+(e.deltaY>0?.08:-.08)));
}
function camPaint(){
  if(!C.cmEl)return;
  C.cmEl.querySelectorAll("[data-mode]").forEach(b=>{b.style.background=String(C.cm)===b.dataset.mode?"#0284c7":"#1e293b";});
}
function camOpen(){
  if(!C.run||C.paused||C.cmOpen)return;
  C.cmOpen=true;if(C.cmEl)C.cmEl.style.display="flex";camPaint();
  if(!C.touch){wasLocked=false;if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}if(C.boxEl)C.boxEl.style.cursor="";}
}
function camClose(){
  if(!C.cmOpen)return;
  C.cmOpen=false;C.cmGrab=false;if(C.cmEl)C.cmEl.style.display="none";
  if(!C.touch&&C.run&&!C.paused)lockMouse();
}
function camToggle(){C.cmOpen?camClose():camOpen();}
function camHintHTML(){return `<div id="gt-cam-hint" style="position:absolute;bottom:12px;left:50%;transform:translateX(-50%);background:rgba(15,23,42,.8);padding:7px 16px;border-radius:10px;border:1px solid rgba(56,189,248,.55);font-size:14px;color:#fff;pointer-events:auto;cursor:pointer;white-space:nowrap;">📷 Камера мод — <b style="color:#38bdf8;font-size:16px;">Q</b></div>`;}
function camSetMode(m){C.cm=m;camPaint();}
function buildCamMenu(box){
  const el=document.createElement("div");el.id="cm-menu";
  const T=!!C.touch;
  el.style.cssText=`position:absolute;left:50%;bottom:${T?12:58}px;transform:translateX(-50%);display:none;flex-direction:column;align-items:center;gap:6px;width:max-content;white-space:nowrap;z-index:10004;background:rgba(15,23,42,.94);border:1px solid rgba(56,189,248,.6);border-radius:14px;padding:${T?"8px 10px":"12px 14px"};font-family:system-ui,-apple-system,sans-serif;color:#fff;text-align:center;box-shadow:0 10px 30px rgba(0,0,0,.4);`;
  const b=`padding:${T?"6px 8px":"9px 12px"};white-space:nowrap;border:none;border-radius:10px;background:#1e293b;color:#fff;font-weight:800;font-size:${T?12:14}px;cursor:pointer;`;
  el.innerHTML=`<div style="font-weight:900;color:#38bdf8;font-size:${T?13:15}px;">📷 Камера мод</div>
    <div style="display:flex;gap:6px;margin-top:8px;justify-content:center;">
      <button data-mode="0" style="${b}">👁 От 1-го лица</button>
      <button data-mode="1" style="${b}">🧍 От 3-го лица</button>
      <button data-mode="2" style="${b}">🤳 Селфи</button>
    </div>
    <div style="font-size:11px;color:#94a3b8;margin-top:8px;">${T?"Тапни по камере — возьми. Веди пальцем. Тап — отпусти.":"Наведи курсор на камеру и кликни — возьми. Двигай мышью. Клик — отпусти."}</div>
    <button data-close="1" style="${b}margin-top:8px;">✕ Закрыть${T?"":" (Q)"}</button>`;
  box.appendChild(el);
  el.querySelectorAll("[data-mode]").forEach(x=>x.onclick=()=>camSetMode(Number(x.dataset.mode)));
  el.querySelector("[data-close]").onclick=camClose;
  return el;
}

// Руки персонажа: ходьба по скорости (шаг), лёгкое дыхание, взмах при ударе/теге, дрожь когда оглушён
function animArms(ch,st,dt,el,speed,swingP,stun){
  st.spS=(st.spS||0)*.85+speed*.15;
  st.ph=(st.ph||0)+dt*st.spS*.9;
  const amp=Math.min(1,st.spS/6);
  let L=Math.sin(st.ph)*.7*amp+Math.sin(el*1.6)*.035;
  let R=-Math.sin(st.ph)*.7*amp+Math.sin(el*1.3+1)*.035;
  if(stun>0){L+=Math.sin(el*26)*.45;R+=Math.cos(el*23)*.45;}
  if(swingP>=0)R=-Math.sin(Math.min(1,swingP)*Math.PI)*1.9-.2;
  ch.la.rotation.x=L;ch.ra.rotation.x=R;
}
function loop(){
  if(!C.run)return;C.raf=requestAnimationFrame(loop);
  const rawDt=C.clk.getDelta(),dt=C.paused?0:Math.min(rawDt,.05),el=C.clk.elapsedTime;
  // FPS
  C.fps.n++;C.fps.t+=rawDt;if(C.fps.t>=.5){C.fps.v=Math.round(C.fps.n/C.fps.t);C.fps.n=0;C.fps.t=0;if(C.fpsEl)C.fpsEl.textContent=C.fps.v+" FPS • "+(C.ren?C.ren.info.render.calls:0)+" dc • "+settings().quality+" • x"+(C.prCur||basePixelRatio()).toFixed(2);}
  if(!C.paused){
    let mf=(C.keys["KeyW"]?1:0)-(C.keys["KeyS"]?1:0),mr=(C.keys["KeyD"]?1:0)-(C.keys["KeyA"]?1:0);
    if(C.tmove.x||C.tmove.y){mf-=C.tmove.y;mr+=C.tmove.x;}
    const dir=new THREE.Vector3(-Math.sin(C.pl.yaw)*mf+Math.cos(C.pl.yaw)*mr,0,-Math.cos(C.pl.yaw)*mf-Math.sin(C.pl.yaw)*mr);
    const PL=C.pl;if(!PL.imp)PL.imp={x:0,z:0};if(PL.stam===undefined)PL.stam=STAM_MAX;
    const hasDir=dir.lengthSq()>0;
    if(hasDir){const amp=Math.min(1,dir.length());dir.normalize();PL.vel.x=dir.x*20*amp;PL.vel.z=dir.z*20*amp;}else{PL.vel.x=0;PL.vel.z=0;}
    // импульс (отскок от стены) затухает сам
    const dk=Math.exp(-3.5*dt);PL.imp.x*=dk;PL.imp.z*=dk;if(Math.abs(PL.imp.x)<.05)PL.imp.x=0;if(Math.abs(PL.imp.z)<.05)PL.imp.z=0;
    PL.vel.x+=PL.imp.x;PL.vel.z+=PL.imp.z;
    if(C.keys["Space"]&&PL.gnd){PL.vel.y=14.5;PL.gnd=false;C.keys["Space"]=false;if(g.VRSound)g.VRSound.play("jump");}
    const wasClimb=PL.climb;PL.climb=0;
    const wall=stepPhys(PL,dt,true);
    if(PL.gnd){PL.stam=STAM_MAX;}
    if(wall&&wall!==BOUND&&!PL.gnd){
      const n=PL.wn||{x:0,z:0};
      // отскок от стены (Пробел / ПРЫЖОК у стены): вверх + от стены
      if(C.keys["Space"]&&wall!==PL.lastWall){PL.vel.y=11.5;PL.lastWall=wall;C.keys["Space"]=false;if(g.VRSound)g.VRSound.play("wall");if(g.VRAch)g.VRAch.inc("wall");PL.imp.x=n.x*9;PL.imp.z=n.z*9;PL.stam=Math.max(PL.stam,STAM_MAX*.5);}
      else if(hasDir&&PL.stam>0){
        const into=-(dir.x*n.x+dir.z*n.z);                 // >0 — бежим В стену
        const hs=Math.hypot(PL.vel.x,PL.vel.z);            // скорость ВДОЛЬ стены (после столкновения)
        if(into>.55){ // WALL CLIMB — карабкаемся вверх, пока есть «силы»
          PL.vel.y=Math.max(PL.vel.y,6.8);PL.stam-=dt;PL.climb=1;
        }else if(hs>8&&PL.stam>0){ // WALL RUN — бежим вдоль стены, почти не падаем
          if(PL.vel.y<0)PL.vel.y=Math.max(PL.vel.y*.4,-1.0);
          PL.stam-=dt*.7;PL.climb=2;
        }
      }
    }
    if(C.stamEl){const f=Math.max(0,PL.stam/STAM_MAX);C.stamEl.style.width=(f*100).toFixed(0)+"%";C.stamEl.parentNode.style.opacity=(f<.999||PL.climb)?"1":"0";}

    if(C.pl.cd>0)C.pl.cd-=dt;if(C.pl.sw>0)C.pl.sw-=dt;
    if(C.pl.la&&C.pl.ra){
      const wb=dir.lengthSq()>0&&C.pl.gnd?Math.sin(el*12)*.04:0;
      const sp=C.pl.sw>0?Math.sin((1-C.pl.sw/.26)*Math.PI):0;
      C.pl.ra.position.set(.42,-.34+wb+sp*.14,-.45-sp*.48);C.pl.ra.rotation.x=sp*.45;
      C.pl.la.position.set(-.42,-.34-wb,-.45);
    }
    for(const d of C.dyn)d.up(dt,el);
    C.adT=(C.adT||0)+dt;if(C.adT>1){C.adT=0;adaptiveRes();}

    // Боты: убегают от игрока, паркурят, боссы — очень быстрые, но иногда «выдыхаются»
    for(let i=0;i<C.bots.length;i++){
      const b=C.bots[i];
      if(b.cd>0){b.cd-=dt;if(b.fur){b.fur.emissive.setHex(0xff2200);b.fur.emissiveIntensity=.35+Math.sin(el*14)*.3;}}
      else if(b.fur&&!b.boss&&b.fur.emissiveIntensity!==0){b.fur.emissive.setHex(0);b.fur.emissiveIntensity=0;}
      if(C.mpClient){ // позиции ботов приходят от хоста комнаты
        if(b.net){const k=Math.min(1,dt*10);b.pos.x+=(b.net.x-b.pos.x)*k;b.pos.y+=(b.net.y-b.pos.y)*k;b.pos.z+=(b.net.z-b.pos.z)*k;b.ch.root.rotation.y=b.net.a;
          const mv=Math.hypot(b.net.x-b.pos.x,b.net.z-b.pos.z)>.05?1:0;const sw=Math.sin(el*11+i)*.65*mv;b.ch.la.rotation.x=sw;b.ch.ra.rotation.x=-sw;}
        continue;
      }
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
        const dc=Math.hypot(b.pos.x,b.pos.z),lim=C.R?C.R(Math.atan2(b.pos.z,b.pos.x))-10:(C.roam||C.half-14);
        if(dc>lim)b.ang=Math.atan2(-b.pos.x,-b.pos.z)+(Math.random()-.5)*1.2;
      }
      if(b.idling&&b.cd<=0){b.vel.x*=.8;b.vel.z*=.8;}
      else{b.vel.x=Math.sin(b.ang)*spd;b.vel.z=Math.cos(b.ang)*spd;}
      const hw=stepPhys(b,dt,false);
      if(hw){b.wc+=dt;if(b.wallJump&&hw!==BOUND&&hw!==b.lastWall&&b.gnd===false&&b.wc<1.2){b.vel.y=10.5;b.lastWall=hw;}else if(b.wc>.3){b.ang+=2.05+Math.random();b.wc=0;b.tm=Math.min(b.tm,.2);}}
      else{b.wc=0;if(b.gnd&&Math.random()<b.jumpCh){b.vel.y=b.jmp;b.gnd=false;}}
      b.ch.root.rotation.y=b.ang;const sw=Math.sin(el*11+i)*.65*(spd/Math.max(1,b.spd));b.ch.la.rotation.x=sw;b.ch.ra.rotation.x=-sw;
      if(b.boss&&b.ch.root.children){const lt=b.ch.root.children.find(c=>c.isPointLight);if(lt)lt.intensity=b.tired>0?.6:2.2+Math.sin(el*8)*.6;}
    }
  }
  if(!C.paused||true){
    for(const uid in C.remotes){const r=C.remotes[uid];if(r.cd>0)r.cd-=dt;
      if(r.fur){if(r.cd>0){r.fur.emissive.setHex(0xff2200);r.fur.emissiveIntensity=.35+Math.sin(el*14)*.3;}else if(r.fur.emissiveIntensity!==0){r.fur.emissive.setHex(0);r.fur.emissiveIntensity=0;}}
      const k=Math.min(1,dt*12),p=r.root.position;p.x+=(r.t.x-p.x)*k;p.y+=(r.t.y-p.y)*k;p.z+=(r.t.z-p.z)*k;
      let dy=r.t.yaw-r.root.rotation.y;while(dy>Math.PI)dy-=Math.PI*2;while(dy<-Math.PI)dy+=Math.PI*2;r.root.rotation.y+=dy*k;
      const spR=Math.hypot(p.x-(r.lx===undefined?p.x:r.lx),p.z-(r.lz===undefined?p.z:r.lz))/Math.max(dt,1e-3);r.lx=p.x;r.lz=p.z;
      if(r.swP>=0){r.swP+=dt/.3;if(r.swP>=1)r.swP=-1;}
      animArms(r.ch,r,dt,el,spR,r.swP,r.cd>0?1:0);
      if(r.tagEl)r.tagEl.lookAt(C.cam.position);
    }
    if(C.mp&&C.mp.tick)try{C.mp.tick(dt);}catch(e){}
  }
  updateCamMod(el,dt);
  if(C.skz)skzUpdate();
  C.ren.render(C.sc,C.cam);
}

/* ================================================================
   API
   ================================================================ */
const API={
  get active(){return C.run;},
  start(o){
    if(C.run)this.stop();
    const opt=typeof o==="string"?{mode:o}:(o||{});
    const key=String(opt.mode||opt.map||opt.mapId||"forest").toLowerCase();
    C.mode=key.includes("ny")?"ny":(key.includes("2")?"forest2":"forest");
    C.diff=C.mode==="forest2"?"forest2":String(opt.difficulty||opt.diff||"easy").toLowerCase();
    if(!DIFF[C.diff])C.diff="easy";
    C.rewardMult=Number(opt.rewardMult||opt.mult)||(C.mode==="forest2"?2.5:1);
    C.withBots=opt.withBots!==false;
    C.mpClient=!!(opt.mp&&opt.mp.client);C.mpOpt=opt.mp||null;C.remotes={};
    C.col=[];C.dyn=[];C.bots=[];C.keys={};C.paused=false;wasLocked=false;C.touch=isTouchDevice();C.tmove={x:0,y:0};
    if(C.touch)setOrientation("landscape");
    const box=document.createElement("div");box.id="gtag-overhaul-container";
    box.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:10000;background:#000;overflow:hidden;touch-action:none;";
    document.body.appendChild(box);C.boxEl=box;
    const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,window.innerWidth/window.innerHeight,.1,1500);sc.add(cam);
    const ren=new THREE.WebGLRenderer({antialias:settings().quality==="high",powerPreference:"high-performance",precision:settings().quality==="low"?"mediump":"highp"});ren.setSize(window.innerWidth,window.innerHeight);
    box.appendChild(ren.domElement);C.sc=sc;C.cam=cam;C.ren=ren;C.clk=new THREE.Clock();
    const md0=C.mode==="forest2"?buildForest2(sc,C.col,C.dyn):C.mode==="ny"?buildNY(sc,C.col,C.dyn):buildForest1(sc,C.col,C.dyn);
    C.pl.pos.copy(md0.spawn);C.pl.vel.set(0,0,0);C.pl.yaw=Math.PI;C.pl.pitch=0;C.pl.gnd=false;C.pl.imp={x:0,z:0};C.pl.stam=STAM_MAX;C.pl.climb=0;C.pl.lastWall=null;C.pl.wn=null;
    if(C.mpOpt&&C.mpOpt.spawnIndex){const si=C.mpOpt.spawnIndex,a=si*1.1;C.pl.pos.x+=Math.cos(a)*(2+si*.6);C.pl.pos.z+=Math.sin(a)*(2+si*.6);}
    if(g.VRSound)g.VRSound.music(C.mode==="ny"?"ny":(C.mode==="forest2"?"forest2":"forest"));
    finalizeCols();optimizeScene(sc,cam);buildFPHands(cam);spawnBots(sc,C.mode,C.diff);if(lmLevel()<2)cheapenMaterials(sc);C.prCur=undefined;C.adT=0;
    C.cm=0;C.cmOpen=false;C.cmGrab=false;if(!C.cmOff)C.cmOff={x:0,y:-.05,z:.7};buildCamParts(sc);
    const D=diffOf(C.diff);
    const hud=document.createElement("div");hud.style.cssText="position:absolute;inset:0;pointer-events:none;font-family:monospace;color:#fff;z-index:10002;";
    hud.innerHTML=`<div style="position:absolute;top:${C.touch?8:14}px;left:${C.touch?8:16}px;background:rgba(15,23,42,.78);padding:${C.touch?"6px 10px":"10px 14px"};border-radius:10px;border:1px solid rgba(56,189,248,.45);font-size:${C.touch?11:13}px;"><div style="font-weight:bold;color:#38bdf8;font-size:15px;">VR Clicker & ГТаг — ${C.mode==="forest2"?"FOREST 2.0 (×"+C.rewardMult+")":(C.mode==="ny"?"НОВЫЙ ГОД":"FOREST")+" • "+D.label+" (×"+C.rewardMult+")"}</div><div>${C.touch?"Джойстик — бег | Тап — тег | ПРЫЖОК | ⏸ — меню":"WASD — Бег | Пробел — Прыжок | ЛКМ — Тег | ESC — Меню"}</div>${C.mode==="forest2"?'<div style="color:#ff4d4d;font-weight:bold;">Боссы tapo4ek и sane4ek: тег = +ВЕСЬ БАЛАНС ×2</div>':""}</div>
      <div id="gt-money" style="position:absolute;top:${C.touch?8:14}px;right:${C.touch?8:16}px;background:rgba(15,23,42,.78);padding:${C.touch?"6px 10px":"10px 14px"};border-radius:10px;border:1px solid rgba(34,197,94,.5);font-size:14px;text-align:right;"></div>
      ${C.touch?"":camHintHTML()}
      <div id="gt-fps" style="position:absolute;bottom:12px;right:16px;background:rgba(15,23,42,.7);padding:4px 8px;border-radius:8px;font-size:12px;display:none;">0 FPS</div>
      <div style="position:absolute;top:50%;left:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.85);"></div>
      <div id="gt-msg" style="position:absolute;top:96px;left:50%;transform:translateX(-50%);background:rgba(22,163,74,.92);padding:10px 20px;border-radius:10px;font-weight:bold;font-size:16px;opacity:0;transition:opacity .25s;white-space:nowrap;"></div>`;
    box.appendChild(hud);C.hud=hud;C.fpsEl=hud.querySelector("#gt-fps");
    {const ch=hud.querySelector("#gt-cam-hint");if(ch)ch.onclick=()=>camToggle();}
    if(C.touch)C.touchEl=buildTouchControls(box);
    C.cmEl=buildCamMenu(box);
    C.pauseEl=buildPauseMenu(box);
    updateHudMoney();
    window.addEventListener("keydown",kd);window.addEventListener("keyup",ku);window.addEventListener("mousemove",mm);window.addEventListener("mousedown",md);window.addEventListener("resize",rs);window.addEventListener("wheel",cmWheel,{passive:true});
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
  /* ---- Мультиплеер (используется multiplayer.js) ---- */
  mpBind(h){C.mp=h||null;},
  mpAddPlayer(uid,name,fur,hat){
    if(!C.run||!C.sc||C.remotes[uid])return C.remotes[uid];
    const ch=P.char({fur:fur||0x3b82f6,hat:hat||0,hatCol:0xfacc15,lava:false});
    const tg=P.tag(String(name||"Игрок").slice(0,16),false);tg.position.y=2.35;ch.root.add(tg);
    ch.root.position.copy(C.pl.pos);C.sc.add(ch.root);
    const r={uid,name:String(name||"Игрок"),ch,root:ch.root,fur:furMat(ch),t:{x:C.pl.pos.x,y:C.pl.pos.y,z:C.pl.pos.z,yaw:0},cd:0,tagEl:null,swP:-1};
    C.remotes[uid]=r;return r;
  },
  mpUpdatePlayer(uid,d){const r=C.remotes[uid];if(!r||!d)return;if(d.an!==undefined){if(r.an===undefined)r.an=d.an;else if(d.an!==r.an){r.an=d.an;r.swP=0;}}r.t.x=+d.x||0;r.t.y=+d.y||0;r.t.z=+d.z||0;r.t.yaw=(+d.yaw||0)+Math.PI;
    if(Math.hypot(r.t.x-r.root.position.x,r.t.z-r.root.position.z)>25)r.root.position.set(r.t.x,r.t.y,r.t.z);},
  mpRemovePlayer(uid){const r=C.remotes[uid];if(!r)return;if(C.sc)C.sc.remove(r.root);delete C.remotes[uid];},
  mpPlayers(){return Object.keys(C.remotes);},
  mpSelf(){return {an:C.pl.actN||0,x:+C.pl.pos.x.toFixed(2),y:+C.pl.pos.y.toFixed(2),z:+C.pl.pos.z.toFixed(2),yaw:+C.pl.yaw.toFixed(3)};},
  mpGetBots(){return C.bots.map(b=>[+b.pos.x.toFixed(1),+b.pos.y.toFixed(1),+b.pos.z.toFixed(1),+b.ang.toFixed(2),b.cd>0?1:0]);},
  mpSetBots(arr){if(!C.mpClient||!Array.isArray(arr))return;for(let i=0;i<arr.length&&i<C.bots.length;i++){const a=arr[i],b=C.bots[i];if(!a)continue;b.net={x:+a[0],y:+a[1],z:+a[2],a:+a[3]};const st=+a[4]>0;if(st&&b.cd<=0)b.cd=b.stun;if(!st&&b.cd>0)b.cd=0;if(!b.netInit){b.netInit=true;b.pos.set(b.net.x,b.net.y,b.net.z);}}},
  mpStunBot(i){const b=C.bots[i];if(!b)return;b.cd=b.stun;b.tm=0;},
  mpTagged(byName){if(g.VRSound)g.VRSound.play("tagged");C.pl.cd=.8;toast(`😵 Тебя затегал ${byName}!`,true);if(C.hud){const f=document.createElement("div");f.style.cssText="position:absolute;inset:0;background:rgba(239,68,68,.35);pointer-events:none;transition:opacity .6s;";C.hud.appendChild(f);setTimeout(()=>{f.style.opacity="0";setTimeout(()=>f.remove(),650);},80);}},
  mpToast(m,big){toast(m,big);},
  releaseMouse(){releaseMouseForMenu();},
  get mode(){return C.mode;},
  get _debug(){return C;},
  get _BOUND(){return BOUND;},
  _step(e,dt,isPl){return stepPhys(e,dt,isPl);},
  stop(){
    if(!C.run)return;C.run=false;C.paused=false;if(C.raf)cancelAnimationFrame(C.raf);
    if(lockT){clearTimeout(lockT);lockT=null;}wasLocked=false;
    window.removeEventListener("keydown",kd);window.removeEventListener("keyup",ku);window.removeEventListener("mousemove",mm);window.removeEventListener("mousedown",md);window.removeEventListener("resize",rs);window.removeEventListener("wheel",cmWheel);C.cmObj=null;C.cmBody=null;C.cmEl=null;C.cmOpen=false;C.cmGrab=false;
    document.removeEventListener("pointerlockchange",plc);document.removeEventListener("pointerlockerror",ple);
    window.removeEventListener("gamesettingschange",onSettingsChanged);
    if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}
    if(C.touch)setOrientation("portrait");C.touchEl=null;C.tmove={x:0,y:0};
    if(C.mp&&C.mp.onStop)try{C.mp.onStop();}catch(e){}C.mp=null;C.remotes={};C.mpClient=false;C.mpOpt=null;
    if(C.ren)C.ren.dispose();if(C.boxEl&&C.boxEl.parentNode)C.boxEl.parentNode.removeChild(C.boxEl);
    C.boxEl=null;C.hud=null;C.pauseEl=null;C.fpsEl=null;C.stamEl=null;if(g.VRSound)g.VRSound.music("menu");C.sc=null;C.cam=null;C.ren=null;C.bots=[];C.col=[];C.grid=null;C.dyn=[];
    if(typeof g.updateUI==="function")try{g.updateUI();}catch(e){}
    if(typeof g.saveGame==="function")try{g.saveGame();}catch(e){}
  }
};
g.ForestOverhaul=API;
g.ForestDbg={C:C,stepPhys:stepPhys,skzUpdate:skzUpdate,skzPress:skzPress};
g.startGTag3D=function(m){return API.start({mode:m||"forest"});};
})(window);
