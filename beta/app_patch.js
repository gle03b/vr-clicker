(function() {
  if (window.__APP_PATCH_V2__) return;
  window.__APP_PATCH_V2__ = true;

  function patchUpgradesAndStats() {
    if (window.gtagStats) {
      window.gtagStats.speedLvl = 0;
      window.gtagStats.jumpLvl = 0;
    }
    if (Array.isArray(window.GTAG_UPGRADES)) {
      for (let i = window.GTAG_UPGRADES.length - 1; i >= 0; i--) {
        const u = window.GTAG_UPGRADES[i];
        if (u && (u.id === 'speed' || u.id === 'jump' || /скорост|прыж/i.test(u.name || ''))) {
          window.GTAG_UPGRADES.splice(i, 1);
        }
      }
    }
    document.querySelectorAll('.shop-card, .upgrade-item').forEach(el => {
      if (/скорость бега|сила прыжка|скорость/i.test(el.textContent || '')) {
        el.style.display = 'none';
      }
    });
  }

  function extendHeadsets() {
    if (!Array.isArray(window.HEADSETS)) return;
    if (window.HEADSETS.some(h => h.id === 'quest_pro_max')) return;
    const extra = [
      { id: 'quest_pro_max', name: 'Meta Quest Pro Max', price: 2.5e12, cpc: 1.8e9, desc: 'Флагманский шлем нового поколения' },
      { id: 'starvr_titan', name: 'StarVR One Titan', price: 8.5e13, cpc: 4.5e10, desc: 'Панорамный обзор 210 градусов' },
      { id: 'hololens_4', name: 'HoloLens 4 Neural', price: 3.2e15, cpc: 1.4e12, desc: 'Прямой нейроинтерфейс' },
      { id: 'quantum_vr', name: 'Quantum Reality Helmet', price: 1.5e17, cpc: 5.5e13, desc: 'Квантовая симуляция реальности' },
      { id: 'omniverse_pod', name: 'Omniverse Pod VR', price: 9.0e18, cpc: 2.8e15, desc: 'Полное погружение сознания' },
      { id: 'singularity_core', name: 'Singularity Core ∞', price: 7.5e20, cpc: 1.9e17, desc: 'Абсолютный предел технологий' }
    ];
    extra.forEach(item => window.HEADSETS.push(item));
  }

  function makeProceduralTex(type) {
    const c = document.createElement('canvas');
    c.width = 256; c.height = 256;
    const ctx = c.getContext('2d');
    if (type === 'grass') {
      ctx.fillStyle = '#3f5a2c';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 3200; i++) {
        const g = 55 + Math.floor(Math.random() * 55);
        ctx.fillStyle = `rgb(${Math.floor(g*0.65)},${g},${Math.floor(g*0.35)})`;
        ctx.fillRect(Math.random()*256, Math.random()*256, 3, 5);
      }
      for (let i = 0; i < 400; i++) {
        ctx.fillStyle = 'rgba(92, 74, 48, 0.35)';
        ctx.fillRect(Math.random()*256, Math.random()*256, 6, 6);
      }
    } else if (type === 'bark') {
      ctx.fillStyle = '#4a3321';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        const v = 35 + Math.floor(Math.random() * 45);
        ctx.fillStyle = `rgb(${v+22},${v+8},${Math.max(10, v-8)})`;
        ctx.fillRect(Math.random()*256, Math.random()*256, 4, 24);
      }
    } else if (type === 'wood') {
      ctx.fillStyle = '#8b5a2b';
      ctx.fillRect(0, 0, 256, 256);
      ctx.fillStyle = '#5c3a18';
      for (let y = 0; y < 256; y += 32) {
        ctx.fillRect(0, y, 256, 3);
      }
      for (let i = 0; i < 700; i++) {
        ctx.fillStyle = 'rgba(60, 35, 12, 0.25)';
        ctx.fillRect(Math.random()*256, Math.random()*256, 18, 2);
      }
    } else if (type === 'leaves') {
      ctx.fillStyle = '#244b1e';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 2200; i++) {
        const g = 55 + Math.floor(Math.random() * 80);
        ctx.fillStyle = `rgb(${Math.floor(g*0.35)},${g},${Math.floor(g*0.3)})`;
        ctx.beginPath();
        ctx.arc(Math.random()*256, Math.random()*256, 4 + Math.random()*5, 0, Math.PI*2);
        ctx.fill();
      }
    } else if (type === 'rock') {
      ctx.fillStyle = '#6c635b';
      ctx.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 1800; i++) {
        const s = 75 + Math.floor(Math.random() * 65);
        ctx.fillStyle = `rgb(${s+10},${s+4},${s-4})`;
        ctx.fillRect(Math.random()*256, Math.random()*256, 8, 8);
      }
    } else if (type === 'roof') {
      ctx.fillStyle = '#5a463a';
      ctx.fillRect(0, 0, 256, 256);
      ctx.strokeStyle = '#33251d';
      ctx.lineWidth = 3;
      for (let y = 0; y < 256; y += 24) {
        for (let x = 0; x < 256; x += 32) {
          ctx.strokeRect(x + ((y/24)%2)*16, y, 32, 24);
        }
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }

  function makeNameSprite(text, isBoss) {
    const c = document.createElement('canvas');
    c.width = 512; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = isBoss ? 'rgba(127, 0, 0, 0.85)' : 'rgba(15, 23, 42, 0.75)';
    ctx.beginPath();
    ctx.roundRect(40, 24, 432, 80, 20);
    ctx.fill();
    if (isBoss) {
      ctx.strokeStyle = '#ff2a55';
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.shadowColor = '#ff1e42';
      ctx.shadowBlur = 18;
    }
    ctx.font = 'bold 42px Segoe UI, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isBoss ? '#ff4d6d' : '#ffffff';
    ctx.fillText(text, 256, 65);
    const tex = new THREE.CanvasTexture(c);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const spr = new THREE.Sprite(mat);
    spr.scale.set(4.2, 1.05, 1);
    return spr;
  }

  function buildGorillaMesh(colorHex, hatType, labelText, isBoss) {
    const group = new THREE.Group();
    const furMat = new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.85 });
    const faceMat = new THREE.MeshStandardMaterial({ color: 0x3b3532, roughness: 0.7 });
    const chestMat = new THREE.MeshStandardMaterial({ color: 0x5c534e, roughness: 0.8 });

    const torso = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 0.8), furMat);
    torso.position.y = 1.15;
    group.add(torso);

    const chest = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.9, 0.12), chestMat);
    chest.position.set(0, 1.15, 0.38);
    group.add(chest);

    const head = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.82, 0.82), furMat);
    head.position.set(0, 2.1, 0.05);
    group.add(head);

    const muzzle = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.45, 0.25), faceMat);
    muzzle.position.set(0, 1.98, 0.44);
    group.add(muzzle);

    const eyeWhite = new THREE.MeshBasicMaterial({ color: 0xffffff });
    const eyePupil = new THREE.MeshBasicMaterial({ color: isBoss ? 0xff0033 : 0x111111 });
    [-0.18, 0.18].forEach(ex => {
      const ew = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.06), eyeWhite);
      ew.position.set(ex, 2.22, 0.45);
      group.add(ew);
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 0.08), eyePupil);
      ep.position.set(ex, 2.22, 0.47);
      group.add(ep);
    });

    const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.55, 0.34), furMat);
    leftArm.position.set(-0.78, 1.05, 0.18);
    leftArm.rotation.x = -0.35;
    group.add(leftArm);

    const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.34, 1.55, 0.34), furMat);
    rightArm.position.set(0.78, 1.05, 0.18);
    rightArm.rotation.x = -0.35;
    group.add(rightArm);

    if (hatType === 'tophat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.62, 0.08, 16), new THREE.MeshStandardMaterial({ color: 0x111111 }));
      brim.position.set(0, 2.54, 0.05);
      group.add(brim);
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.42, 0.65, 16), new THREE.MeshStandardMaterial({ color: 0x18181b }));
      top.position.set(0, 2.86, 0.05);
      group.add(top);
    } else if (hatType === 'crown') {
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.4, 0.35, 8), new THREE.MeshStandardMaterial({ color: 0xfacc15, metalness: 0.6, roughness: 0.2 }));
      crown.position.set(0, 2.68, 0.05);
      group.add(crown);
    } else if (hatType === 'party') {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.75, 16), new THREE.MeshStandardMaterial({ color: 0xec4899 }));
      cone.position.set(0, 2.88, 0.05);
      group.add(cone);
    }

    const spr = makeNameSprite(labelText, isBoss);
    spr.position.set(0, 3.65, 0);
    group.add(spr);

    group.userData = { leftArm, rightArm };
    return group;
  }

  function launchForest3D(mapId, diff) {
    const overlay = document.getElementById('gtag-overlay');
    const canvas = document.getElementById('gtag-canvas');
    if (!overlay || !canvas || !window.THREE) return;

    overlay.style.display = 'block';
    const isMap2 = (mapId === 'forest2');
    const halfSize = isMap2 ? 500 : 140;
    const rewardMult = isMap2 ? 2.5 : 1.0;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87a89e);
    scene.fog = new THREE.FogExp2(0x87a89e, isMap2 ? 0.0022 : 0.0045);

    const camera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 1200);
    const hemi = new THREE.HemisphereLight(0xdff5e8, 0x3b4d2b, 1.05);
    scene.add(hemi);
    const dir = new THREE.DirectionalLight(0xfff4d6, 0.9);
    dir.position.set(80, 160, 60);
    scene.add(dir);

    const texGrass = makeProceduralTex('grass');
    texGrass.repeat.set(halfSize / 6, halfSize / 6);
    const texBark = makeProceduralTex('bark');
    texBark.repeat.set(2, 8);
    const texWood = makeProceduralTex('wood');
    texWood.repeat.set(2, 6);
    const texLeaves = makeProceduralTex('leaves');
    texLeaves.repeat.set(3, 3);
    const texRock = makeProceduralTex('rock');
    texRock.repeat.set(halfSize / 12, 6);
    const texRoof = makeProceduralTex('roof');
    texRoof.repeat.set(3, 3);

    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(halfSize * 2, halfSize * 2),
      new THREE.MeshStandardMaterial({ map: texGrass, roughness: 0.9 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const colliders = [];
    function addSolidBox(x, y, z, w, h, d, mat, climbable) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      scene.add(m);
      colliders.push({
        minX: x - w / 2, maxX: x + w / 2,
        minY: y - h / 2, maxY: y + h / 2,
        minZ: z - d / 2, maxZ: z + d / 2,
        climbable: !!climbable
      });
      return m;
    }

    const wallMat = new THREE.MeshStandardMaterial({ map: texRock, roughness: 0.95 });
    const wallH = 65;
    addSolidBox(0, wallH/2, -halfSize, halfSize*2, wallH, 8, wallMat, true);
    addSolidBox(0, wallH/2, halfSize, halfSize*2, wallH, 8, wallMat, true);
    addSolidBox(-halfSize, wallH/2, 0, 8, wallH, halfSize*2, wallMat, true);
    addSolidBox(halfSize, wallH/2, 0, 8, wallH, halfSize*2, wallMat, true);

    const barkMat = new THREE.MeshStandardMaterial({ map: texBark, roughness: 0.9 });
    const woodMat = new THREE.MeshStandardMaterial({ map: texWood, roughness: 0.8 });
    const leafMat = new THREE.MeshStandardMaterial({ map: texLeaves, roughness: 0.85 });
    const roofMat = new THREE.MeshStandardMaterial({ map: texRoof, roughness: 0.85 });

    // Беседка (Gazebo) со всеми 4 столбами и черепичной крышей
    const gzX = 18, gzZ = -18;
    addSolidBox(gzX, 0.3, gzZ, 12, 0.6, 12, wallMat, false);
    [[-5, -5], [5, -5], [-5, 5], [5, 5]].forEach(([ox, oz]) => {
      addSolidBox(gzX + ox, 3.6, gzZ + oz, 0.7, 6.4, 0.7, woodMat, true);
    });
    const gzRoof = new THREE.Mesh(new THREE.ConeGeometry(9.2, 4.2, 4), roofMat);
    gzRoof.position.set(gzX, 8.8, gzZ);
    gzRoof.rotation.y = Math.PI / 4;
    scene.add(gzRoof);

    // Гладкие деревья с платформами и мостиками (без выступов на стволе)
    const treeCount = isMap2 ? 42 : 14;
    const treeCoords = [];
    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 2 + (i % 3) * 0.35;
      const dist = isMap2 ? (45 + (i * 11) % (halfSize - 60)) : (26 + (i % 4) * 24);
      const tx = Math.cos(angle) * dist;
      const tz = Math.sin(angle) * dist;
      if (Math.hypot(tx - gzX, tz - gzZ) < 18) continue;
      treeCoords.push({ x: tx, z: tz });

      const h = 34 + (i % 4) * 5;
      addSolidBox(tx, h / 2, tz, 3.2, h, 3.2, barkMat, true);

      const platY = 12 + (i % 3) * 3;
      addSolidBox(tx, platY, tz, 9.5, 0.7, 9.5, woodMat, false);

      const crown = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 16), leafMat);
      crown.position.set(tx, h + 1.5, tz);
      scene.add(crown);
    }

    // Плавные пологие рампы (45 ступенек для захода без прыжков)
    function addSmoothRamp(x1, z1, x2, z2, yTop) {
      const steps = 45;
      const dx = (x2 - x1) / steps;
      const dz = (z2 - z1) / steps;
      const yaw = Math.atan2(x2 - x1, z2 - z1);
      for (let s = 1; s <= steps; s++) {
        const sy = (yTop / steps) * s;
        const m = addSolidBox(x1 + dx * s, sy / 2, z1 + dz * s, 5.2, sy, 2.2, woodMat, false);
        m.rotation.y = yaw;
      }
    }
    addSmoothRamp(-16, 12, -16, -14, 12);
    if (treeCoords[0]) addSmoothRamp(treeCoords[0].x - 18, treeCoords[0].z, treeCoords[0].x - 4, treeCoords[0].z, 12);
    if (isMap2 && treeCoords[5]) addSmoothRamp(treeCoords[5].x, treeCoords[5].z + 22, treeCoords[5].x, treeCoords[5].z + 4, 15);

    // Руки игрока от первого лица
    const playerRig = new THREE.Group();
    const armMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.7 });
    const pLeftArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.75), armMat);
    pLeftArm.position.set(-0.36, -0.32, -0.45);
    const pRightArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.75), armMat);
    pRightArm.position.set(0.36, -0.32, -0.45);
    camera.add(pLeftArm);
    camera.add(pRightArm);
    scene.add(camera);

    const player = { x: 0, y: 2.2, z: 18, vx: 0, vy: 0, vz: 0, yaw: 0, pitch: 0, onGround: false, armSwing: 0 };

    // Спавн умных ботов-горилл, которые УБЕГАЮТ от водящего и лазают по деревьям
    const bots = [];
    const botPresets = [
      { name: 'Echo_Bot', color: 0xef4444, hat: 'party', boss: false },
      { name: 'Monke_Bot', color: 0x8b5cf6, hat: 'tophat', boss: false },
      { name: 'K9_Bot', color: 0xf59e0b, hat: 'none', boss: false },
      { name: 'Elliot_Bot', color: 0x10b981, hat: 'crown', boss: false },
      { name: 'Forest_Bot', color: 0x06b6d4, hat: 'none', boss: false }
    ];
    const diffSpeed = diff === 'hard' ? 17.8 : (diff === 'medium' ? 15.2 : 12.6);

    botPresets.forEach((bp, idx) => {
      const mesh = buildGorillaMesh(bp.color, bp.hat, bp.name, false);
      const bx = -22 + idx * 11;
      const bz = -24 - (idx % 2) * 10;
      mesh.position.set(bx, 0, bz);
      scene.add(mesh);
      bots.push({
        name: bp.name, mesh, x: bx, y: 0, z: bz, vy: 0,
        speed: diffSpeed, isBoss: false, tagCooldown: 0,
        evadeAngle: (idx - 2) * 0.5, decisionTimer: 0
      });
    });

    if (isMap2) {
      [
        { name: 'tapo4ek', color: 0xdc2626, hat: 'crown', x: -65, z: -65 },
        { name: 'sane4ek', color: 0x991b1b, hat: 'tophat', x: 65, z: -65 }
      ].forEach(boss => {
        const mesh = buildGorillaMesh(boss.color, boss.hat, '👑 ' + boss.name, true);
        mesh.position.set(boss.x, 0, boss.z);
        scene.add(mesh);
        bots.push({
          name: boss.name, mesh, x: boss.x, y: 0, z: boss.z, vy: 0,
          speed: 19.6, isBoss: true, tagCooldown: 0,
          evadeAngle: 0.4, decisionTimer: 0
        });
      });
    }

    const keys = {};
    let active = true;
    let roundTime = 60;
    let roundNum = 1;

    function onKeyDown(e) {
      keys[e.code] = true;
      if (e.code === 'Escape') cleanup();
    }
    function onKeyUp(e) { keys[e.code] = false; }
    function onMouseMove(e) {
      if (document.pointerLockElement === canvas) {
        player.yaw -= e.movementX * 0.0022;
        player.pitch = Math.max(-1.45, Math.min(1.45, player.pitch - e.movementY * 0.0022));
      }
    }
    function onCanvasClick() {
      if (document.pointerLockElement !== canvas && canvas.requestPointerLock) {
        canvas.requestPointerLock();
      }
      player.armSwing = 1.0;
      // Проверка тага по клику
      bots.forEach(b => {
        if (b.tagCooldown > 0) return;
        const d = Math.hypot(b.x - player.x, b.z - player.z);
        if (d < 4.5 && Math.abs((b.y + 1.5) - player.y) < 3.5) {
          b.tagCooldown = 3.0;
          // Телепорт бота подальше после тага
          b.x = (Math.random() - 0.5) * (halfSize * 1.4);
          b.z = (Math.random() - 0.5) * (halfSize * 1.4);
          b.y = 0;
          if (b.isBoss) {
            if (typeof window.money === 'number') window.money = Math.floor(window.money * 1.5);
            showTagToast('🔥 ТАГ БОССА ' + b.name + '! БАЛАНС ×1.5!');
          } else {
            const gain = Math.floor((2500 + (window.cpc || 100) * 3) * rewardMult);
            if (typeof window.money === 'number') window.money += gain;
            showTagToast('🖐 Таг ' + b.name + '! +$' + gain.toLocaleString());
          }
          if (window.SaveSystem && typeof window.SaveSystem.saveNow === 'function') window.SaveSystem.saveNow();
        }
      });
    }

    function showTagToast(msg) {
      const warn = document.getElementById('hud-warning');
      if (!warn) return;
      warn.style.display = 'block';
      warn.style.color = '#4ade80';
      warn.textContent = msg;
      clearTimeout(warn._t);
      warn._t = setTimeout(() => { warn.style.display = 'none'; }, 2200);
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    document.addEventListener('mousemove', onMouseMove);
    canvas.addEventListener('click', onCanvasClick);

    function cleanup() {
      active = false;
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      document.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('click', onCanvasClick);
      if (document.pointerLockElement === canvas && document.exitPointerLock) document.exitPointerLock();
      overlay.style.display = 'none';
      renderer.dispose();
    }

    let lastTime = performance.now();
    function loop(now) {
      if (!active) return;
      requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      roundTime -= dt;
      if (roundTime <= 0) {
        roundTime = 60;
        roundNum++;
      }

      // Физика игрока: честная скорость 20, без bhop, мгновенная остановка при отпускании клавиш
      const forward = new THREE.Vector3(-Math.sin(player.yaw), 0, -Math.cos(player.yaw));
      const right = new THREE.Vector3(Math.cos(player.yaw), 0, -Math.sin(player.yaw));
      const move = new THREE.Vector3();
      if (keys['KeyW']) move.add(forward);
      if (keys['KeyS']) move.sub(forward);
      if (keys['KeyD']) move.add(right);
      if (keys['KeyA']) move.sub(right);

      const BASE_SPEED = 20.0;
      const BASE_JUMP = 14.5;
      if (move.lengthSq() > 0) {
        move.normalize().multiplyScalar(BASE_SPEED);
        player.vx = move.x;
        player.vz = move.z;
        player.armSwing += dt * 10;
      } else {
        player.vx = 0;
        player.vz = 0;
      }

      // Проверка стен для прыжка и скалолазания
      let nearWall = false;
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (player.y >= c.minY - 0.5 && player.y <= c.maxY + 1.0) {
          if (player.x > c.minX - 1.1 && player.x < c.maxX + 1.1 && player.z > c.minZ - 1.1 && player.z < c.maxZ + 1.1) {
            nearWall = true;
            break;
          }
        }
      }

      if (keys['Space']) {
        if (player.onGround) {
          player.vy = BASE_JUMP;
          player.onGround = false;
        } else if (nearWall) {
          player.vy = 11.5;
        }
      }

      player.vy -= 34.0 * dt;
      let nx = player.x + player.vx * dt;
      let nz = player.z + player.vz * dt;
      let ny = player.y + player.vy * dt;

      player.onGround = false;
      if (ny <= 2.2) {
        ny = 2.2;
        player.vy = 0;
        player.onGround = true;
      }

      const r = 0.65;
      for (let i = 0; i < colliders.length; i++) {
        const c = colliders[i];
        if (nx + r > c.minX && nx - r < c.maxX && nz + r > c.minZ && nz - r < c.maxZ) {
          const feetY = ny - 2.2;
          // Плавный заход на ступеньки рампы без прыжков
          if (c.maxY - feetY > 0 && c.maxY - feetY <= 0.85 && player.vy <= 0.5) {
            ny = c.maxY + 2.2;
            player.vy = 0;
            player.onGround = true;
          } else if (feetY < c.maxY - 0.1 && ny > c.minY) {
            if (player.x + r <= c.minX) nx = c.minX - r;
            else if (player.x - r >= c.maxX) nx = c.maxX + r;
            if (player.z + r <= c.minZ) nz = c.minZ - r;
            else if (player.z - r >= c.maxZ) nz = c.maxZ + r;
          }
        }
      }

      player.x = Math.max(-halfSize + 5, Math.min(halfSize - 5, nx));
      player.y = ny;
      player.z = Math.max(-halfSize + 5, Math.min(halfSize - 5, nz));

      camera.position.set(player.x, player.y, player.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = player.yaw;
      camera.rotation.x = player.pitch;

      pLeftArm.position.y = -0.32 + Math.sin(player.armSwing) * 0.06;
      pRightArm.position.y = -0.32 - Math.sin(player.armSwing) * 0.06;

      // Умный ИИ ботов: УБЕГАЮТ от игрока на полной скорости, огибают препятствия и карабкаются по деревьям!
      bots.forEach((b, idx) => {
        if (b.tagCooldown > 0) b.tagCooldown -= dt;
        b.decisionTimer -= dt;
        if (b.decisionTimer <= 0) {
          b.decisionTimer = 0.5 + Math.random() * 0.6;
          b.evadeAngle = (Math.random() - 0.5) * 1.1;
        }

        // Вектор ОТ игрока (убегание!)
        let awayX = b.x - player.x;
        let awayZ = b.z - player.z;
        const distToPlayer = Math.hypot(awayX, awayZ) || 1;
        awayX /= distToPlayer;
        awayZ /= distToPlayer;

        // Поворачиваем вектор побега, чтобы маневрировать и не упираться в стены каньона
        const cosA = Math.cos(b.evadeAngle);
        const sinA = Math.sin(b.evadeAngle);
        let dirX = awayX * cosA - awayZ * sinA;
        let dirZ = awayX * sinA + awayZ * cosA;

        // Отталкивание от границ карты (чтобы не бежали в тупик у стены)
        const margin = halfSize - 25;
        if (b.x > margin) dirX -= 1.6;
        if (b.x < -margin) dirX += 1.6;
        if (b.z > margin) dirZ -= 1.6;
        if (b.z < -margin) dirZ += 1.6;

        const len = Math.hypot(dirX, dirZ) || 1;
        dirX /= len; dirZ /= len;

        let bnx = b.x + dirX * b.speed * dt;
        let bnz = b.z + dirZ * b.speed * dt;
        let blocked = false;

        for (let i = 0; i < colliders.length; i++) {
          const c = colliders[i];
          if (bnx + 0.8 > c.minX && bnx - 0.8 < c.maxX && bnz + 0.8 > c.minZ && bnz - 0.8 < c.maxZ) {
            if (c.maxY - b.y <= 0.95) {
              b.y = c.maxY;
              b.vy = 0;
            } else if (b.y < c.maxY) {
              blocked = true;
              // Если упёрся в дерево или стену — делает wall-climb вверх!
              b.vy = 13.5;
              // И огибает препятствие вбок (wall-run)
              bnx = b.x - dirZ * b.speed * dt;
              bnz = b.z + dirX * b.speed * dt;
            }
          }
        }

        if (!blocked) {
          b.vy -= 30.0 * dt;
        }
        b.y = Math.max(0, b.y + b.vy * dt);
        b.x = Math.max(-halfSize + 6, Math.min(halfSize - 6, bnx));
        b.z = Math.max(-halfSize + 6, Math.min(halfSize - 6, bnz));

        b.mesh.position.set(b.x, b.y, b.z);
        b.mesh.rotation.y = Math.atan2(dirX, dirZ);

        // Анимация бега руками гориллы
        const swing = Math.sin(now * 0.014 + idx) * 0.65;
        b.mesh.userData.leftArm.rotation.x = -0.35 + swing;
        b.mesh.userData.rightArm.rotation.x = -0.35 - swing;
      });

      const hudRound = document.getElementById('hud-round');
      if (hudRound) {
        const mapLabel = isMap2 ? 'Forest 2.0 (1000×1000) [×2.5]' : 'Forest (' + diff + ')';
        hudRound.textContent = '⏳ Раунд ' + roundNum + ': ' + Math.ceil(roundTime) + ' с | ' + mapLabel;
      }
      const hudMoney = document.getElementById('hud-money');
      if (hudMoney && typeof window.money === 'number') {
        hudMoney.textContent = Math.floor(window.money).toLocaleString();
      }

      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
  }

  function openMapModal() {
    let modal = document.getElementById('gtag-map-select-modal');
    if (modal) modal.remove();

    const unlocked = localStorage.getItem('forest2_unlocked') === '1';
    const curMoney = typeof window.money === 'number' ? window.money : 0;

    modal = document.createElement('div');
    modal.id = 'gtag-map-select-modal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.72);display:flex;align-items:center;justify-content:center;z-index:99998;backdrop-filter:blur(4px);';
    modal.innerHTML = `
      <div style="background:#fff;border-radius:22px;padding:24px 28px;width:480px;max-width:94%;box-shadow:0 24px 60px rgba(0,0,0,0.35);font-family:'Segoe UI',sans-serif;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h2 style="font-size:19px;font-weight:800;color:#0f172a;">🦍 Выбор карты и сложности (ГТаг)</h2>
          <button id="close-map-modal" style="background:none;border:none;font-size:20px;cursor:pointer;color:#64748b;">✕</button>
        </div>

        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:16px;margin-bottom:14px;">
          <div style="font-weight:800;font-size:15px;color:#16a34a;margin-bottom:4px;">🌲 1. Forest (Лесной каньон)</div>
          <div style="font-size:12px;color:#64748b;margin-bottom:12px;">Классическая карта с беседкой, мостами и деревьями. Выбери скорость и ловкость ботов:</div>
          <div style="display:flex;gap:8px;">
            <button data-diff="easy" class="f1-btn" style="flex:1;padding:10px;border:none;border-radius:10px;background:#22c55e;color:#fff;font-weight:800;cursor:pointer;">Лёгкая</button>
            <button data-diff="medium" class="f1-btn" style="flex:1;padding:10px;border:none;border-radius:10px;background:#0284c7;color:#fff;font-weight:800;cursor:pointer;">Средняя</button>
            <button data-diff="hard" class="f1-btn" style="flex:1;padding:10px;border:none;border-radius:10px;background:#f97316;color:#fff;font-weight:800;cursor:pointer;">Сложная</button>
          </div>
        </div>

        <div style="background:#fff1f2;border:1px solid #fecdd3;border-radius:16px;padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:800;font-size:15px;color:#be123c;">🌋 2. Forest 2.0 (1000×1000)</span>
            <span style="background:#be123c;color:#fff;font-size:11px;font-weight:800;padding:3px 8px;border-radius:99px;">×2.5 деньги</span>
          </div>
          <div style="font-size:12px;color:#881337;margin-bottom:12px;line-height:1.4;">
            Огромная карта 1000×1000! Обитают 2 сверхбыстрых босса <b>tapo4ek</b> и <b>sane4ek</b>. За таг любого из них твой баланс умножается на <b>×1.5</b>!
          </div>
          <button id="forest2-btn" style="width:100%;padding:12px;border:none;border-radius:12px;background:${unlocked || curMoney >= 1e8 ? '#e11d48' : '#94a3b8'};color:#fff;font-weight:800;font-size:14px;cursor:pointer;">
            ${unlocked ? '🔥 Играть в Forest 2.0 (×2.5)' : (curMoney >= 1e8 ? '🔓 Разблокировать Forest 2.0 за $100M' : '🔒 Нужно $100M для открытия')}
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('close-map-modal').onclick = () => modal.remove();
    modal.querySelectorAll('.f1-btn').forEach(btn => {
      btn.onclick = () => {
        const d = btn.getAttribute('data-diff');
        modal.remove();
        launchForest3D('forest1', d);
      };
    });

    document.getElementById('forest2-btn').onclick = () => {
      const isUnl = localStorage.getItem('forest2_unlocked') === '1';
      if (isUnl) {
        modal.remove();
        launchForest3D('forest2', 'boss');
        return;
      }
      if (typeof window.money === 'number' && window.money >= 1e8) {
        window.money -= 1e8;
        localStorage.setItem('forest2_unlocked', '1');
        if (window.SaveSystem && typeof window.SaveSystem.saveNow === 'function') window.SaveSystem.saveNow();
        modal.remove();
        launchForest3D('forest2', 'boss');
      } else {
        alert('Нужно накопить $100M, чтобы открыть карту Forest 2.0!');
      }
    };
  }

  function bindStartButton() {
    const btn = document.getElementById('play-gtag-btn');
    if (btn && !btn.dataset.patchedV2) {
      btn.dataset.patchedV2 = '1';
      btn.textContent = '🦍 Играть в ГТаг (3D)';
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openMapModal();
      };
    }
  }

  setInterval(() => {
    patchUpgradesAndStats();
    extendHeadsets();
    bindStartButton();
  }, 400);
})();
