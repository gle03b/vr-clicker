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
  tree(sc,col,x,y,z,type,s){
    s=s||1;const grp=new THREE.Group();grp.position.set(x,y,z);
    const bark=new THREE.MeshStandardMaterial({color:0x4a321f,roughness:.95,flatShading:true});
    const h=13*s,rB=.95*s,rT=.34*s;
    const tr=new THREE.Mesh(new THREE.CylinderGeometry(rT,rB,h,7),bark);tr.position.y=h*.5;grp.add(tr);
    col.push({t:"cyl",x,z,y0:y,y1:y+h,r:rB*.82,cl:true});
    const lc={green:0x1b4d24,sakura:0xf48fb1,autumn:0xc62828}[type];
    const lm=lc?new THREE.MeshStandardMaterial({color:lc,roughness:.85,flatShading:true}):null;
    const steps=[{y:3.4,a:.3,l:3.4},{y:5.5,a:2.4,l:3.6},{y:7.6,a:4.5,l:3.4},{y:9.6,a:1.2,l:3.2},{y:11.4,a:3.7,l:2.8}];
    steps.forEach(st=>{
      const by=st.y*s,bl=st.l*s,dx=Math.cos(st.a),dz=Math.sin(st.a);
      const bg=new THREE.Group();bg.position.set(0,by,0);bg.rotation.y=-st.a;
      const bm=new THREE.Mesh(new THREE.BoxGeometry(bl,.36*s,.52*s),bark);bm.position.set(bl*.5,0,0);bm.rotation.z=.12;bg.add(bm);
      if(lm){const lf=new THREE.Mesh(new THREE.DodecahedronGeometry(1.55*s,0),lm);lf.position.set(bl*.85,.55*s,0);lf.scale.set(1.3,.65,1.3);bg.add(lf);}
      grp.add(bg);
      const cx=x+dx*(bl*.55),cz=z+dz*(bl*.55),cy=y+by+.18*s;
      col.push({t:"box",x0:cx-bl*.55,x1:cx+bl*.55,y0:cy-.3*s,y1:cy+.3*s,z0:cz-.75*s,z1:cz+.75*s,cl:false});
    });
    if(lm){const top=new THREE.Mesh(new THREE.DodecahedronGeometry(2.3*s,0),lm);top.position.y=h+.5*s;top.scale.set(1.4,.75,1.4);grp.add(top);}
    sc.add(grp);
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
  box(sc,col,x,y,z,w,h,d,mat,cl){
    const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);sc.add(m);
    if(col)col.push({t:"box",x0:x-w*.5,x1:x+w*.5,y0:y-h*.5,y1:y+h*.5,z0:z-d*.5,z1:z+d*.5,cl:!!cl});return m;
  }
};

const C={run:false,mode:"forest",sc:null,cam:null,ren:null,clk:null,raf:null,boxEl:null,hud:null,col:[],dyn:[],bots:[],keys:{},
  pl:{pos:new THREE.Vector3(),vel:new THREE.Vector3(),yaw:0,pitch:0,gnd:false,r:.52,h:1.75,cd:0,sw:0,la:null,ra:null}};

function buildForest1(sc,col,dyn){
  sc.background=new THREE.Color(0x7cc4fa);sc.fog=new THREE.FogExp2(0x7cc4fa,.008);
  sc.add(new THREE.HemisphereLight(0xdbeafe,0x365314,.95));
  const sun=new THREE.DirectionalLight(0xfffbeb,1.1);sun.position.set(35,60,25);sc.add(sun);
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(76,76),new THREE.MeshStandardMaterial({color:0x4b772d,roughness:.95,flatShading:true}));
  gnd.rotation.x=-Math.PI*.5;sc.add(gnd);
  const rock=new THREE.MeshStandardMaterial({color:0x57534e,roughness:.95,flatShading:true});
  const wood=new THREE.MeshStandardMaterial({color:0x6b4423,roughness:.9,flatShading:true});
  const darkW=new THREE.MeshStandardMaterial({color:0x4a2e16,roughness:.9,flatShading:true});
  const redW=new THREE.MeshStandardMaterial({color:0xb91c1c,roughness:.8,flatShading:true});

  // Каньон-стены по периметру
  P.box(sc,col,0,14,-37,78,28,4,rock,1);P.box(sc,col,0,14,37,78,28,4,rock,1);
  P.box(sc,col,-37,14,0,4,28,74,rock,1);P.box(sc,col,37,14,0,4,28,74,rock,1);

  // Полый пень (Stump) с чистым интерьером, плоской крышей и трапом сбоку
  const sx=0,sz=-22,sr=6.2,sh=6.5;
  for(let i=0;i<14;i++){
    const a=(i/14)*Math.PI*2;if(Math.sin(a)>0.82)continue; // Вход в пень
    const wx=sx+Math.cos(a)*sr,wz=sz+Math.sin(a)*sr;
    const seg=P.box(sc,null,wx,sh*.5,wz,2.8,sh,1.1,darkW,1);seg.rotation.y=-a+Math.PI*.5;
    col.push({t:"box",x0:wx-1.3,x1:wx+1.3,y0:0,y1:sh,z0:wz-1.3,z1:wz+1.3,cl:true});
  }
  // Плоская крыша пня
  P.box(sc,col,sx,sh+.3,sz,sr*2.15,.6,sr*2.15,wood,0);
  // Трап сбоку на крышу пня
  for(let s=0;s<10;s++){
    const f=(s+1)/10;
    P.box(sc,col,sx+sr+1.2+f*7.5,f*sh,sz,1.6,.4,2.8,wood,0);
  }

  // Беседка (Gazebo) с 4 столбами, крышей, гирляндами, столом, табло и ёлкой
  const gx=-12,gz=6;
  P.box(sc,col,gx,.25,gz,7.6,.5,7.6,wood,0);
  [[-3.2,-3.2],[3.2,-3.2],[-3.2,3.2],[3.2,3.2]].forEach(p=>P.box(sc,col,gx+p[0],2.4,gz+p[1],.45,4.3,.45,darkW,1));
  P.box(sc,col,gx,4.7,gz,8.4,.45,8.4,redW,0);
  // Гирлянды на беседке
  const gCols=[0xff3b30,0xffcc00,0x34c759,0x007aff,0xaf52de];
  for(let i=0;i<16;i++){
    const b=new THREE.Mesh(new THREE.SphereGeometry(.14,6,6),new THREE.MeshBasicMaterial({color:gCols[i%5]}));
    b.position.set(gx-3.6+(i%4)*2.4,4.35,gz+(i<8?-3.8:3.8));sc.add(b);
  }
  // Стол и табло
  P.box(sc,col,gx,.95,gz,2.2,.2,1.4,wood,0);
  const boardCv=document.createElement("canvas");boardCv.width=256;boardCv.height=128;
  const bx=boardCv.getContext("2d");bx.fillStyle="#0f172a";bx.fillRect(0,0,256,128);
  bx.fillStyle="#38bdf8";bx.font="bold 24px monospace";bx.fillText("ГТАГ — FOREST",24,42);
  bx.fillStyle="#e2e8f0";bx.font="18px monospace";bx.fillText("ЛКМ — ТЕГ БОТОВ",24,80);bx.fillText("ESC — ВЫХОД",24,108);
  const board=new THREE.Mesh(new THREE.BoxGeometry(2.6,1.4,.15),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(boardCv)}));
  board.position.set(gx,2.4,gz-3.1);sc.add(board);
  // Ёлка рядом с беседкой
  const tx=gx+5.8,tz=gz-1;
  P.box(sc,col,tx,1,tz,.6,2,.6,darkW,0);
  for(let k=0;k<3;k++){
    const cn=new THREE.Mesh(new THREE.ConeGeometry(2.1-k*.45,2.2,7),new THREE.MeshStandardMaterial({color:0x14532d,flatShading:true}));
    cn.position.set(tx,2.4+k*1.3,tz);sc.add(cn);
  }

  // Двойные стены (Double Walls) справа
  P.box(sc,col,24,8,-4,1.6,16,14,rock,1);
  P.box(sc,col,29.5,8,-4,1.6,16,14,rock,1);

  // Красный домик на дереве со стремянкой
  const hx=-20,hz=-10,hy=7.5;
  P.tree(sc,col,hx,0,hz,"green",1.15);
  P.box(sc,col,hx+2.8,hy,hz,4.8,.4,4.8,wood,0);
  P.box(sc,col,hx+2.8,hy+1.6,hz-2.2,4.8,3,.3,redW,0);
  P.box(sc,col,hx+2.8,hy+1.6,hz+2.2,4.8,3,.3,redW,0);
  P.box(sc,col,hx+5.05,hy+1.6,hz,.3,3,4.8,redW,0);
  P.box(sc,col,hx+2.8,hy+3.3,hz,5.4,.5,5.4,darkW,0);
  // Стремянка в домик
  for(let r=0;r<9;r++)P.box(sc,col,hx+2.8,.8+r*.8,hz+2.7,1.4,.22,.6,wood,0);

  // Подвесные мостики и пологий пандус
  P.box(sc,col,-4,7.2,-10,3.6,.4,3.6,wood,0);
  for(let b=0;b<7;b++)P.box(sc,col,-16.5+b*1.8,7.2-Math.sin((b/6)*Math.PI)*.45,-10,1.5,.25,2.2,wood,0);
  for(let r=0;r<8;r++)P.box(sc,col,-4,1+r*.85,-17+r*.85,2.4,.3,1.5,wood,0);

  // Костёр с камнями
  const fx=6,fz=14;
  for(let i=0;i<8;i++){const a=(i/8)*Math.PI*2;P.box(sc,null,fx+Math.cos(a)*1.3,.3,fz+Math.sin(a)*1.3,.6,.5,.6,rock,0);}
  const fire=new THREE.Mesh(new THREE.ConeGeometry(.75,1.5,6),new THREE.MeshBasicMaterial({color:0xff5500}));fire.position.set(fx,.8,fz);sc.add(fire);

  // Сирена на столбе и звуковой пост с 2 динамиками
  P.box(sc,col,14,4,14,.4,8,.4,darkW,0);
  P.box(sc,null,14,8.2,14,1.2,.9,.9,redW,0);
  P.box(sc,col,-22,1.2,18,2.4,2.4,1.6,darkW,0);
  P.box(sc,null,-22.6,2.9,18,.9,1.1,.9,new THREE.MeshStandardMaterial({color:0x1e293b}),0);
  P.box(sc,null,-21.4,2.9,18,.9,1.1,.9,new THREE.MeshStandardMaterial({color:0x1e293b}),0);

  // Паркур-деревья 4 видов листвы
  P.tree(sc,col,12,0,-14,"sakura",1.05);
  P.tree(sc,col,15,0,5,"autumn",1.0);
  P.tree(sc,col,-8,0,22,"green",1.1);
  P.tree(sc,col,4,0,24,"bare",1.0);
  P.tree(sc,col,-25,0,4,"sakura",.95);

  // Летающие жуки Даг и Доглина с отскоком от поверхностей
  [{n:"Даг",c:0xef4444,p:new THREE.Vector3(2,4.5,2),v:new THREE.Vector3(5.5,1.8,4.2)},
   {n:"Доглина",c:0x38bdf8,p:new THREE.Vector3(-6,5.2,-4),v:new THREE.Vector3(-4.8,-1.5,5.1)}].forEach(bg=>{
    const m=new THREE.Mesh(new THREE.SphereGeometry(.42,8,8),new THREE.MeshStandardMaterial({color:bg.c,roughness:.3}));
    const lb=P.tag(bg.n,false);lb.position.y=.9;m.add(lb);m.position.copy(bg.p);sc.add(m);
    dyn.push({up(dt){
      m.position.addScaledVector(bg.v,dt);
      if(m.position.x<-32||m.position.x>32)bg.v.x*=-1;
      if(m.position.z<-32||m.position.z>32)bg.v.z*=-1;
      if(m.position.y<1.5||m.position.y>14)bg.v.y*=-1;
    }});
  });
  return{spawn:new THREE.Vector3(0,.5,-16),half:35};
}

function buildForest2(sc,col){
  sc.background=new THREE.Color(0x1f1116);sc.fog=new THREE.FogExp2(0x2a141c,.0026);
  sc.add(new THREE.HemisphereLight(0xffedd5,0x451a03,1.0));
  const sun=new THREE.DirectionalLight(0xff7b39,1.25);sun.position.set(120,180,90);sc.add(sun);
  const gnd=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),new THREE.MeshStandardMaterial({color:0x2d4a22,roughness:.92,flatShading:true}));
  gnd.rotation.x=-Math.PI*.5;sc.add(gnd);
  const rock=new THREE.MeshStandardMaterial({color:0x3f2e2b,roughness:.95,flatShading:true});
  P.box(sc,col,0,22,-505,1020,44,10,rock,1);P.box(sc,col,0,22,505,1020,44,10,rock,1);
  P.box(sc,col,-505,22,0,10,44,1000,rock,1);P.box(sc,col,505,22,0,10,44,1000,rock,1);
  const lavaM=new THREE.MeshBasicMaterial({color:0xff3b00});
  for(let i=0;i<24;i++){
    const lx=((i*173)%820)-410,lz=((i*293)%820)-410;if(Math.hypot(lx,lz)<35)continue;
    const pool=new THREE.Mesh(new THREE.CylinderGeometry(8+(i%7)*2,9+(i%7)*2,.12,8),lavaM);pool.position.set(lx,.06,lz);sc.add(pool);
  }
  const tp=["green","sakura","autumn","bare"];
  for(let i=0;i<60;i++){
    const a=i*2.39996,d=28+(i/60)*420;
    P.tree(sc,col,Math.cos(a)*d,0,Math.sin(a)*d,tp[i%4],1.35+(i%3)*.25);
  }
  P.box(sc,col,35,12,0,2,24,18,rock,1);P.box(sc,col,41,12,0,2,24,18,rock,1);
  return{spawn:new THREE.Vector3(0,.5,0),half:498};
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

function spawnBots(sc,mode){
  C.bots=[];
  const names=["MonkePro","KiberKot","BananV2","ShadowTag","PixelRunner","LavaJumper","TreeKing","FastPaw","NeonFur","StumpMaster","SkyClimber","GTagNinja"];
  const cols=[0x26282c,0x3b82f6,0x10b981,0xf59e0b,0x8b5cf6,0xec4899,0x06b6d4,0x84cc16,0xf97316,0x6366f1,0x14b8a6,0xe11d48];
  const hCols=[0xef4444,0x3b82f6,0xeab308,0x22c55e,0xa855f7];
  for(let i=0;i<12;i++){
    const ch=P.char({fur:cols[i],hat:i%5,hatCol:hCols[i%5],lava:false});
    const a=(i/12)*Math.PI*2,d=mode==="forest2"?32+(i%4)*24:11+(i%3)*5;
    ch.root.position.set(Math.cos(a)*d,.2,Math.sin(a)*d);
    const tg=P.tag(names[i],false);tg.position.y=2.35;ch.root.add(tg);sc.add(ch.root);
    C.bots.push({name:names[i],boss:false,ch,pos:ch.root.position,vel:new THREE.Vector3(),gnd:false,spd:14.5+(i%4)*1.1,jmp:13.8,ang:a,tm:(i*.3)%2,cd:0,wc:0});
  }
  if(mode==="forest2"){
    [{name:"tapo4ek",x:44,z:28,a:.8},{name:"sane4ek",x:-46,z:-34,a:3.9}].forEach(b=>{
      const ch=P.char({fur:0xff3300,hat:2,hatCol:0xffaa00,lava:true});
      ch.root.scale.set(1.25,1.25,1.25);ch.root.position.set(b.x,.2,b.z);
      const lt=new THREE.PointLight(0xff3b00,2.2,18);lt.position.y=1.6;ch.root.add(lt);
      const tg=P.tag(b.name,true);tg.position.y=2.55;ch.root.add(tg);sc.add(ch.root);
      C.bots.push({name:b.name,boss:true,ch,pos:ch.root.position,vel:new THREE.Vector3(),gnd:false,spd:22.5,jmp:15.5,ang:b.a,tm:.5,cd:0,wc:0});
    });
  }
}

function stepPhys(e,dt,half,isPl){
  const p=e.pos,v=e.vel,r=isPl?C.pl.r:.55,h=isPl?C.pl.h:1.8;
  v.y-=32*dt;let wall=false;
  p.x+=v.x*dt;
  for(let i=0;i<C.col.length;i++){
    const c=C.col[i];
    if(c.t==="box"){
      if(p.y+h>c.y0+.05&&p.y<c.y1-.05&&p.z+r>c.z0&&p.z-r<c.z1&&p.x+r>c.x0&&p.x-r<c.x1){
        p.x=v.x>0?c.x0-r:c.x1+r;v.x=0;if(c.cl)wall=true;
      }
    }else if(c.t==="cyl"&&p.y+h>c.y0+.05&&p.y<c.y1-.05){
      const dx=p.x-c.x,dz=p.z-c.z,ds=Math.hypot(dx,dz),md=c.r+r;
      if(ds<md&&ds>.0001){p.x=c.x+(dx/ds)*md;p.z=c.z+(dz/ds)*md;if(c.cl)wall=true;}
    }
  }
  p.z+=v.z*dt;
  for(let i=0;i<C.col.length;i++){
    const c=C.col[i];
    if(c.t==="box"&&p.y+h>c.y0+.05&&p.y<c.y1-.05&&p.x+r>c.x0&&p.x-r<c.x1&&p.z+r>c.z0&&p.z-r<c.z1){
      p.z=v.z>0?c.z0-r:c.z1+r;v.z=0;if(c.cl)wall=true;
    }
  }
  const lim=half-r-.2;
  if(p.x<-lim){p.x=-lim;v.x=0;wall=true;}if(p.x>lim){p.x=lim;v.x=0;wall=true;}
  if(p.z<-lim){p.z=-lim;v.z=0;wall=true;}if(p.z>lim){p.z=lim;v.z=0;wall=true;}
  e.gnd=false;p.y+=v.y*dt;
  if(p.y<=0){p.y=0;v.y=0;e.gnd=true;}
  for(let i=0;i<C.col.length;i++){
    const c=C.col[i];
    if(c.t==="box"&&p.x+r>c.x0&&p.x-r<c.x1&&p.z+r>c.z0&&p.z-r<c.z1){
      if(v.y<=0&&p.y<=c.y1&&p.y>=c.y1-.85){p.y=c.y1;v.y=0;e.gnd=true;}
      else if(v.y>0&&p.y+h>=c.y0&&p.y<c.y0){p.y=c.y0-h;v.y=0;}
    }
  }
  if(!e.gnd&&wall&&v.y<-2.5)v.y=-2.5;
  return wall;
}

function reward(boss){
  let base=25;
  if(typeof g.getGTagBaseReward==="function"){const v=Number(g.getGTagBaseReward());if(!Number.isNaN(v)&&v>0)base=v;}
  const earned=Math.round(base*(C.mode==="forest2"?2.5:1));
  const st=g.gameState||g.state||g.playerData||null;
  if(st&&typeof st==="object"){
    for(const k of["bananas","coins","balance","clicks","money","score"]){
      if(typeof st[k]==="number"){st[k]+=earned;if(boss)st[k]=Math.round(st[k]*1.5);break;}
    }
  }else if(typeof g.bananas==="number"){g.bananas+=earned;if(boss)g.bananas=Math.round(g.bananas*1.5);}
  else if(typeof g.coins==="number"){g.coins+=earned;if(boss)g.coins=Math.round(g.coins*1.5);}
  if(typeof g.updateUI==="function")try{g.updateUI();}catch(e){}
  if(typeof g.saveGame==="function")try{g.saveGame();}catch(e){}
  return earned;
}

let toastT=null;
function toast(msg){
  if(!C.hud)return;const el=C.hud.querySelector("#gt-msg");if(!el)return;
  el.textContent=msg;el.style.opacity="1";if(toastT)clearTimeout(toastT);
  toastT=setTimeout(()=>{if(el)el.style.opacity="0";},2400);
}

function onLMB(){
  if(!C.run)return;C.pl.sw=.26;if(C.pl.cd>0)return;
  const fwd=new THREE.Vector3(0,0,-1).applyEuler(new THREE.Euler(C.pl.pitch,C.pl.yaw,0,"YXZ"));
  const eye=C.pl.pos.clone().add(new THREE.Vector3(0,1.55,0));
  let hit=null,best=3.8;
  for(const b of C.bots){
    if(b.cd>0)continue;
    const to=b.pos.clone().add(new THREE.Vector3(0,1.1,0)).sub(eye),d=to.length();
    if(d<=best&&fwd.dot(to.normalize())>.55){best=d;hit=b;}
  }
  if(hit){
    C.pl.cd=.35;hit.cd=4;
    const push=hit.pos.clone().sub(C.pl.pos).setY(0).normalize();
    hit.vel.set(push.x*16,8.5,push.z*16);
    const e=reward(hit.boss);
    toast(hit.boss?`БОСС ${hit.name} ПОЙМАН! +${e} и БАЛАНС ×1.5!`:`ТЕГ: ${hit.name}! +${e}`);
  }
}

function kd(e){if(!C.run)return;if(e.code==="Escape"||e.key==="Escape"){e.preventDefault();g.ForestOverhaul.stop();return;}C.keys[e.code]=true;}
function ku(e){C.keys[e.code]=false;}
// Захват (блокировка) мыши: курсор прячется и не выходит за окно, обзор крутится движением мыши
let lockT=null,wasLocked=false;
function isLocked(){return !!(C.ren&&document.pointerLockElement===C.ren.domElement);}
function lockMouse(){
  if(!C.run||!C.ren||isLocked())return;
  const el=C.ren.domElement;if(!el.requestPointerLock)return;
  try{const p=el.requestPointerLock();if(p&&typeof p.catch==="function")p.catch(()=>{});}catch(er){}
}
function plc(){
  if(!C.run)return;
  const now=isLocked();
  if(now){wasLocked=true;if(C.boxEl)C.boxEl.style.cursor="none";}
  else{
    if(C.boxEl)C.boxEl.style.cursor="";
    if(wasLocked)toast("Мышь отпущена: ЛКМ — снова захватить, ESC — выход");
    wasLocked=false;
  }
}
function ple(){/* браузер отказал в захвате — повторим при следующем клике */}
function mm(e){if(!C.run)return;C.pl.yaw-=e.movementX*.0022;C.pl.pitch=Math.max(-1.48,Math.min(1.48,C.pl.pitch-e.movementY*.0022));}
function md(e){if(!C.run)return;if(e.button===0){lockMouse();onLMB();}}
function rs(){if(!C.run||!C.ren||!C.cam)return;C.cam.aspect=window.innerWidth/window.innerHeight;C.cam.updateProjectionMatrix();C.ren.setSize(window.innerWidth,window.innerHeight);}

function loop(){
  if(!C.run)return;C.raf=requestAnimationFrame(loop);
  const dt=Math.min(C.clk.getDelta(),.05),el=C.clk.elapsedTime,half=C.mode==="forest2"?498:35;
  const mf=(C.keys["KeyW"]?1:0)-(C.keys["KeyS"]?1:0),mr=(C.keys["KeyD"]?1:0)-(C.keys["KeyA"]?1:0);
  const dir=new THREE.Vector3(-Math.sin(C.pl.yaw)*mf+Math.cos(C.pl.yaw)*mr,0,-Math.cos(C.pl.yaw)*mf-Math.sin(C.pl.yaw)*mr);
  if(dir.lengthSq()>0){dir.normalize();C.pl.vel.x=dir.x*20;C.pl.vel.z=dir.z*20;}else{C.pl.vel.x=0;C.pl.vel.z=0;}
  if(C.keys["Space"]&&C.pl.gnd){C.pl.vel.y=14.5;C.pl.gnd=false;C.keys["Space"]=false;}
  const wall=stepPhys(C.pl,dt,half,true);
  if(wall&&C.keys["Space"]&&!C.pl.gnd){C.pl.vel.y=11.5;C.keys["Space"]=false;}

  C.cam.position.set(C.pl.pos.x,C.pl.pos.y+1.55,C.pl.pos.z);
  C.cam.rotation.order="YXZ";C.cam.rotation.y=C.pl.yaw;C.cam.rotation.x=C.pl.pitch;

  if(C.pl.cd>0)C.pl.cd-=dt;if(C.pl.sw>0)C.pl.sw-=dt;
  if(C.pl.la&&C.pl.ra){
    const wb=dir.lengthSq()>0&&C.pl.gnd?Math.sin(el*12)*.04:0;
    const sp=C.pl.sw>0?Math.sin((1-C.pl.sw/.26)*Math.PI):0;
    C.pl.ra.position.set(.42,-.34+wb+sp*.14,-.45-sp*.48);C.pl.ra.rotation.x=sp*.45;
    C.pl.la.position.set(-.42,-.34-wb,-.45);
  }
  for(const d of C.dyn)d.up(dt);
  for(let i=0;i<C.bots.length;i++){
    const b=C.bots[i];if(b.cd>0)b.cd-=dt;b.tm-=dt;
    const toP=C.pl.pos.clone().sub(b.pos),ds=toP.length();
    if(b.tm<=0){b.tm=.7+Math.random()*1.1;b.ang=ds<24?Math.atan2(-toP.x,-toP.z)+(Math.random()-.5)*.9:b.ang+(Math.random()-.5)*1.8;}
    b.vel.x=Math.sin(b.ang)*b.spd;b.vel.z=Math.cos(b.ang)*b.spd;
    const hw=stepPhys(b,dt,half,false);
    if(hw){b.wc+=dt;if(b.wc<1.35)b.vel.y=10.5;else{b.ang+=2.05;b.wc=0;}}
    else{b.wc=0;if(b.gnd&&Math.random()<.025){b.vel.y=b.jmp;b.gnd=false;}}
    b.ch.root.rotation.y=b.ang;const sw=Math.sin(el*11+i)*.65;b.ch.la.rotation.x=sw;b.ch.ra.rotation.x=-sw;
  }
  C.ren.render(C.sc,C.cam);
}

const API={
  get active(){return C.run;},
  start(o){
    if(C.run)this.stop();
    const opt=typeof o==="string"?{mode:o}:(o||{});
    C.mode=String(opt.mode||opt.map||"forest").toLowerCase().includes("2")?"forest2":"forest";
    C.col=[];C.dyn=[];C.bots=[];C.keys={};
    const box=document.createElement("div");box.id="gtag-overhaul-container";
    box.style.cssText="position:fixed;inset:0;width:100vw;height:100vh;z-index:10000;background:#000;overflow:hidden;";
    document.body.appendChild(box);C.boxEl=box;
    const sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(75,window.innerWidth/window.innerHeight,.1,1200);sc.add(cam);
    const ren=new THREE.WebGLRenderer({antialias:true});ren.setSize(window.innerWidth,window.innerHeight);ren.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
    box.appendChild(ren.domElement);C.sc=sc;C.cam=cam;C.ren=ren;C.clk=new THREE.Clock();
    const md=C.mode==="forest2"?buildForest2(sc,C.col):buildForest1(sc,C.col,C.dyn);
    C.pl.pos.copy(md.spawn);C.pl.vel.set(0,0,0);C.pl.yaw=0;C.pl.pitch=0;C.pl.gnd=false;
    buildFPHands(cam);spawnBots(sc,C.mode);
    const hud=document.createElement("div");hud.style.cssText="position:absolute;inset:0;pointer-events:none;font-family:monospace;color:#fff;z-index:10002;";
    hud.innerHTML=`<div style="position:absolute;top:14px;left:16px;background:rgba(15,23,42,.78);padding:10px 14px;border-radius:10px;border:1px solid rgba(56,189,248,.45);font-size:13px;"><div style="font-weight:bold;color:#38bdf8;font-size:15px;">VR Clicker & ГТаг — ${C.mode==="forest2"?"FOREST 2.0 (×2.5)":"FOREST"}</div><div>WASD — Бег | Пробел — Прыжок | ЛКМ — Тег | ESC — Выход</div>${C.mode==="forest2"?'<div style="color:#ff4d4d;font-weight:bold;">Боссы: tapo4ek и sane4ek (тег = баланс ×1.5)</div>':""}</div><div style="position:absolute;top:50%;left:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,.85);"></div><div id="gt-msg" style="position:absolute;top:88px;left:50%;transform:translateX(-50%);background:rgba(22,163,74,.92);padding:10px 20px;border-radius:10px;font-weight:bold;font-size:16px;opacity:0;transition:opacity .25s;"></div>`;
    box.appendChild(hud);C.hud=hud;
    window.addEventListener("keydown",kd);window.addEventListener("keyup",ku);window.addEventListener("mousemove",mm);window.addEventListener("mousedown",md);window.addEventListener("resize",rs);
    document.addEventListener("pointerlockchange",plc);document.addEventListener("pointerlockerror",ple);
    C.run=true;wasLocked=false;loop();
    // Сразу захватываем мышь при входе в ГТаг 3D (пока ещё действует клик игрока по кнопке), плюс пара повторных попыток
    ren.domElement.tabIndex=-1;try{ren.domElement.focus({preventScroll:true});}catch(e){}
    lockMouse();
    if(lockT)clearTimeout(lockT);
    lockT=setTimeout(()=>{lockT=null;lockMouse();if(!isLocked())lockT=setTimeout(()=>{lockT=null;lockMouse();},350);},120);
  },
  stop(){
    if(!C.run)return;C.run=false;if(C.raf)cancelAnimationFrame(C.raf);
    if(lockT){clearTimeout(lockT);lockT=null;}wasLocked=false;
    window.removeEventListener("keydown",kd);window.removeEventListener("keyup",ku);window.removeEventListener("mousemove",mm);window.removeEventListener("mousedown",md);window.removeEventListener("resize",rs);
    document.removeEventListener("pointerlockchange",plc);document.removeEventListener("pointerlockerror",ple);
    if(document.pointerLockElement)try{document.exitPointerLock();}catch(e){}
    if(C.ren)C.ren.dispose();if(C.boxEl&&C.boxEl.parentNode)C.boxEl.parentNode.removeChild(C.boxEl);
    C.boxEl=null;C.hud=null;C.sc=null;C.cam=null;C.ren=null;
    if(typeof g.updateUI==="function")try{g.updateUI();}catch(e){}
  }
};
g.ForestOverhaul=API;
g.startGTag3D=function(m){return API.start({mode:m||"forest"});};
})(window);
