(function () {
  "use strict";

  const FO = {
    active: false, scene: null, camera: null, renderer: null, animId: null, clock: null,
    config: { mapId: "forest_1", difficulty: "easy", rewardMult: 1, mapSize: 360, withBots: true },
    phys: { speed: 20.0, jump: 14.5, grav: 34.0, r: 0.9, h: 2.3, reach: 4.2, climb: 14.5, wallGrav: 0.35 },
    player: { pos: null, vel: null, yaw: 0, pitch: 0, ground: false, wall: false, wNorm: null, tags: 0, earned: 0, swingT: 0 },
    colliders: [], bots: [], bugs: [], dyn: [], keys: {}, hud: null, sb: null, arms: null,

    start(opt = {}) {
      if (this.active) this.stop();
      if (typeof THREE === "undefined") return alert("Three.js не загружен!");
      const isF2 = opt.mapId === "forest_2";
      this.config = {
        mapId: opt.mapId || "forest_1",
        difficulty: opt.difficulty || (isF2 ? "forest2" : "easy"),
        rewardMult: opt.rewardMult || (isF2 ? 2.5 : 1),
        mapSize: isF2 ? 1000 : 360,
        withBots: opt.withBots !== false
      };
      this.active = true;
      this.colliders = []; this.bots = []; this.bugs = []; this.dyn = []; this.keys = {};
      this.clock = new THREE.Clock();
      this.player = {
        pos: new THREE.Vector3(14, 1.5, -66), vel: new THREE.Vector3(),
        yaw: Math.PI, pitch: 0, ground: false, wall: false, wNorm: new THREE.Vector3(), tags: 0, earned: 0, swingT: 0
      };
      this._initThree();
      this._initHUD();
      this._buildWorld();
      this._spawnBugs();
      if (this.config.withBots) this._spawnBots();
      this._bind();
      if (this.renderer.domElement.requestPointerLock) {
        try { this.renderer.domElement.requestPointerLock(); } catch (e) {}
      }
      this._loop();
    },

    stop() {
      if (!this.active) return;
      this.active = false;
      if (this.animId) cancelAnimationFrame(this.animId);
      this._unbind();
      if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) {}
      if (this.renderer?.domElement?.parentNode) this.renderer.domElement.remove();
      if (this.hud?.parentNode) this.hud.remove();
      this.renderer = this.scene = this.camera = this.hud = null;
    },

    _initThree() {
      const isF2 = this.config.mapId === "forest_2";
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(isF2 ? 0x090d1a : 0x0b132b);
      this.scene.fog = new THREE.FogExp2(isF2 ? 0x090d1a : 0x101c3d, isF2 ? 0.0016 : 0.0034);
      this.camera = new THREE.PerspectiveCamera(80, innerWidth / innerHeight, 0.1, isF2 ? 1300 : 600);
      this.renderer = new THREE.WebGLRenderer({ antialias: true });
      this.renderer.setSize(innerWidth, innerHeight);
      this.renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      Object.assign(this.renderer.domElement.style, { position: "fixed", inset: "0", zIndex: "9998" });
      document.body.appendChild(this.renderer.domElement);

      this.scene.add(new THREE.HemisphereLight(0x93c5fd, 0x1e293b, 0.95));
      const moonLight = new THREE.DirectionalLight(0xe0f2fe, 1.0);
      moonLight.position.set(90, 190, 80);
      moonLight.castShadow = true;
      this.scene.add(moonLight);

      const armGrp = new THREE.Group();
      const armMat = new THREE.MeshStandardMaterial({ color: 0x3b82f6, roughness: 0.6 });
      const handMat = new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.7 });
      const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.75), armMat);
      lArm.position.set(-0.38, -0.32, -0.55);
      const lHand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.22), handMat);
      lHand.position.set(0, 0, -0.42); lArm.add(lHand);

      const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.18, 0.75), armMat);
      rArm.position.set(0.38, -0.32, -0.55);
      const rHand = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.22), handMat);
      rHand.position.set(0, 0, -0.42); rArm.add(rHand);

      armGrp.add(lArm, rArm);
      this.camera.add(armGrp);
      this.scene.add(this.camera);
      this.arms = { grp: armGrp, l: lArm, r: rArm };
    },

    _tex(t) {
      const c = document.createElement("canvas"); c.width = c.height = 128;
      const g = c.getContext("2d");
      if (t === "face") {
        g.fillStyle = "#4b5563"; g.fillRect(0, 0, 128, 128);
        g.fillStyle = "#9ca3af"; g.fillRect(14, 16, 100, 96);
        g.fillStyle = "#111827";
        g.fillRect(24, 30, 28, 26); g.fillRect(76, 30, 28, 26);
        g.fillStyle = "#ffffff";
        g.fillRect(36, 36, 8, 8); g.fillRect(88, 36, 8, 8);
        g.fillStyle = "#1f2937";
        g.fillRect(50, 66, 10, 8); g.fillRect(68, 66, 10, 8);
        g.fillRect(38, 92, 52, 8);
      } else if (t === "lava") {
        g.fillStyle = "#1c0a05"; g.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 65; i++) {
          g.fillStyle = i % 2 ? "#ff4500" : "#fbbf24";
          g.fillRect(Math.random() * 116, Math.random() * 116, 14, 14);
        }
      } else {
        g.fillStyle = t === "snow" ? "#cbd5e1" : t === "wood" ? "#784b2a" : t === "red" ? "#b82c2c" : "#475569";
        g.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 220; i++) {
          g.fillStyle = i % 2 ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.14)";
          g.fillRect(Math.random() * 128, Math.random() * 128, t === "wood" ? 16 : 6, 4);
        }
      }
      const tx = new THREE.CanvasTexture(c);
      tx.wrapS = tx.wrapT = THREE.RepeatWrapping;
      return tx;
    },

    _box(w, h, d, x, y, z, mat, ry = 0, rx = 0, rz = 0, col = true) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z);
      if (ry) m.rotation.y = ry;
      if (rx) m.rotation.x = rx;
      if (rz) m.rotation.z = rz;
      m.castShadow = m.receiveShadow = true;
      this.scene.add(m);
      if (col) {
        const cs = Math.abs(Math.cos(ry)), sn = Math.abs(Math.sin(ry));
        const ew = w * cs + d * sn, ed = w * sn + d * cs;
        this.colliders.push({ minX: x - ew / 2, maxX: x + ew / 2, minY: y - h / 2, maxY: y + h / 2, minZ: z - ed / 2, maxZ: z + ed / 2 });
      }
      return m;
    },

    // Точная лестница от точки (x0, y0, z0) до точки (x1, y1, z1) без вылета в небо и текстуры
    _stairs(x0, y0, z0, x1, y1, z1, width, steps, mat) {
      for (let i = 0; i < steps; i++) {
        const t = (i + 0.5) / steps;
        const cx = x0 + (x1 - x0) * t;
        const cy = y0 + (y1 - y0) * t;
        const cz = z0 + (z1 - z0) * t;
        const stepH = Math.abs(y1 - y0) / steps;
        const stepL = Math.hypot(x1 - x0, z1 - z0) / steps;
        const angle = Math.atan2(x1 - x0, z1 - z0);
        this._box(width, stepH * 1.25, stepL * 1.35, cx, cy, cz, mat, angle);
      }
    },

    _garland(x1, y1, z1, x2, y2, z2, count = 10) {
      const cols = [0xef4444, 0x22c55e, 0x3b82f6, 0xfacc15, 0xec4899];
      for (let i = 0; i <= count; i++) {
        const t = i / count;
        const b = new THREE.Mesh(
          new THREE.SphereGeometry(0.24, 6, 6),
          new THREE.MeshBasicMaterial({ color: cols[i % cols.length] })
        );
        b.position.set(x1 + (x2 - x1) * t, y1 + (y2 - y1) * t, z1 + (z2 - z1) * t);
        this.scene.add(b);
      }
    },

    _label(txt, bg = "rgba(15,23,42,0.82)", fg = "#fff", brd = null) {
      const c = document.createElement("canvas"); c.width = 320; c.height = 80;
      const g = c.getContext("2d");
      g.fillStyle = bg; g.beginPath(); g.roundRect(10, 12, 300, 56, 16); g.fill();
      if (brd) { g.lineWidth = 5; g.strokeStyle = brd; g.stroke(); }
      g.font = "bold 28px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillStyle = fg; g.fillText(txt, 160, 41);
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthTest: false }));
      sp.scale.set(4.2, 1.05, 1);
      return sp;
    },

    _buildWorld() {
      const sz = this.config.mapSize, half = sz / 2, isF2 = this.config.mapId === "forest_2";
      const sTex = this._tex("snow"); sTex.repeat.set(sz / 14, sz / 14);
      const mGround = new THREE.MeshStandardMaterial({ map: sTex, roughness: 0.92 });
      const mWood = new THREE.MeshStandardMaterial({ map: this._tex("wood"), roughness: 0.8 });
      const mDark = new THREE.MeshStandardMaterial({ color: 0x3f2614, roughness: 0.85 });
      const mRock = new THREE.MeshStandardMaterial({ map: this._tex("rock"), roughness: 0.92 });
      const mRed = new THREE.MeshStandardMaterial({ map: this._tex("red"), roughness: 0.7 });
      const mPine = new THREE.MeshStandardMaterial({ color: 0x166534 });

      this._box(sz, 2, sz, 0, -1, 0, mGround);
      const wh = isF2 ? 75 : 54;
      this._box(sz + 28, wh, 14, 0, wh / 2 - 1, -half - 7, mRock);
      this._box(sz + 28, wh, 14, 0, wh / 2 - 1, half + 7, mRock);
      this._box(14, wh, sz, -half - 7, wh / 2 - 1, 0, mRock);
      this._box(14, wh, sz, half + 7, wh / 2 - 1, 0, mRock);

      const dome = new THREE.Mesh(
        new THREE.IcosahedronGeometry(isF2 ? 520 : 195, 2),
        new THREE.MeshBasicMaterial({ color: 0x93c5fd, wireframe: true, transparent: true, opacity: 0.24 })
      );
      dome.position.set(0, 15, 0);
      this.scene.add(dome);

      const moon = new THREE.Mesh(new THREE.SphereGeometry(9, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfef9c3 }));
      moon.position.set(45, isF2 ? 220 : 125, -60);
      this.scene.add(moon);

      // 1. ПОЛЫЙ ПЕНЬ (Stump) — чистый круглый интерьер без лишних колонн внутри и чёткая крыша
      const sx = 14, szp = -66, stumpR = 14.5, stumpH = 14;
      for (let i = 0; i < 20; i++) {
        const a = (i / 20) * Math.PI * 2;
        if (Math.sin(a) > 0.68) continue; // широкий выход в лес (+Z)
        this._box(4.6, stumpH, 2.6, sx + Math.cos(a) * stumpR, stumpH / 2, szp + Math.sin(a) * stumpR, mDark, -a + Math.PI / 2);
      }
      // Плоская круглая вершина пня на высоте stumpH
      this._box(29, 1.2, 29, sx, stumpH + 0.6, szp, mWood);
      // Лестница строго от земли до края вершины пня (не уходит в небо и не врезается в стены)
      this._stairs(sx - 18, 0, szp - 26, sx - 12, stumpH + 1.1, szp - 12, 4.4, 22, mWood);

      // 2. БЕСЕДКА (Gazebo) в центре с гирляндами, столом, табло и ёлкой
      this._box(17, 1.0, 17, 0, 0.5, 0, mWood);
      [[-7, -7], [7, -7], [-7, 7], [7, 7]].forEach(([px, pz]) => this._box(1.1, 9.5, 1.1, px, 5.2, pz, mDark));
      this._box(11.2, 0.8, 19, -4.4, 11.4, 0, mWood, 0, 0, 0.45);
      this._box(11.2, 0.8, 19, 4.4, 11.4, 0, mWood, 0, 0, -0.45);
      this._garland(-8.5, 9.4, 9.2, 0, 13.3, 9.2, 10);
      this._garland(0, 13.3, 9.2, 8.5, 9.4, 9.2, 10);
      this._garland(-8.5, 9.4, -9.2, 0, 13.3, -9.2, 10);
      this._garland(0, 13.3, -9.2, 8.5, 9.4, -9.2, 10);

      this._box(4.2, 0.35, 2.4, -2.5, 2.2, 0, mWood);
      this._box(0.5, 1.7, 2.0, -2.5, 1.35, 0, mDark);
      this._box(4.2, 0.25, 0.9, -2.5, 1.3, 1.9, mWood);
      this._box(4.2, 0.25, 0.9, -2.5, 1.3, -1.9, mWood);

      const sbc = document.createElement("canvas"); sbc.width = 512; sbc.height = 256;
      const sbt = new THREE.CanvasTexture(sbc);
      const sbm = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 4.1), new THREE.MeshBasicMaterial({ map: sbt }));
      sbm.position.set(0, 6.2, -6.5);
      this.scene.add(sbm);
      this.sb = { c: sbc, t: sbt };
      this._updSB();

      const tx0 = -13, tz0 = 6;
      this._box(1.0, 2.5, 1.0, tx0, 1.25, tz0, mDark);
      [5.2, 4.0, 2.8, 1.6].forEach((r, idx) => {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, 3.2, 10), mPine);
        cone.position.set(tx0, 3.4 + idx * 2.1, tz0);
        this.scene.add(cone);
      });
      this._garland(tx0 - 2.5, 4.5, tz0 + 2.5, tx0 + 2.5, 7.5, tz0 + 2.5, 8);

      // 3. ДВОЙНЫЕ СТЕНЫ (Double Walls) справа
      this._box(1.8, 24, 26, 36, 12, -10, mRock, 0.12);
      this._box(1.8, 24, 26, 44.5, 12, -10, mRock, -0.12);

      // 4. КРАСНЫЙ ДОМИК НА ДЕРЕВЕ (ствол строго до пола домика Y=14, лестница точно до края пола)
      const thx = 28, thz = 46;
      this._box(5.0, 14, 5.0, thx, 7, thz, mDark);
      this._box(14, 1.0, 14, thx, 14, thz, mWood);
      this._box(12, 6.2, 0.8, thx, 17.6, thz + 5.6, mRed);
      this._box(0.8, 6.2, 12, thx - 5.6, 17.6, thz, mRed);
      this._box(0.8, 6.2, 12, thx + 5.6, 17.6, thz, mRed);
      this._box(3.6, 6.2, 0.8, thx - 4.2, 17.6, thz - 5.6, mRed);
      this._box(3.6, 6.2, 0.8, thx + 4.2, 17.6, thz - 5.6, mRed);
      this._box(14.5, 1.2, 14.5, thx, 21.2, thz, mRed);
      this._garland(thx - 7, 21.2, thz - 7, thx + 7, 21.2, thz - 7, 10);
      this._stairs(thx - 22, 0, thz - 5.6, thx - 7.2, 14.0, thz - 5.6, 3.8, 22, mWood);

      // 5. ДЕРЕВЬЯ С МНОЖЕСТВОМ СВИСАЮЩИХ ВЕТОК, ПЛАТФОРМЫ И МОСТИКИ
      const treeList = [
        { x: -34, z: -28, py: 12 },
        { x: -24, z: 4,   py: 13.5 },
        { x: -16, z: 36,  py: 11.5 },
        { x: -56, z: 12,  py: 12 },
        { x: 58,  z: 22,  py: 12.5 }
      ];
      treeList.forEach((tr) => {
        this._box(3.4, 34, 3.4, tr.x, 17, tr.z, mDark);
        this._box(12, 0.9, 12, tr.x, tr.py, tr.z, mWood);
        // Много свисающих веток на разной высоте для паркура
        this._box(13, 0.9, 1.2, tr.x + 6.5, tr.py + 3.8, tr.z, mDark, 0.15, 0, -0.22);
        this._box(13, 0.9, 1.2, tr.x - 6.5, tr.py + 5.2, tr.z + 2, mDark, -0.15, 0, 0.22);
        this._box(1.2, 0.9, 13, tr.x + 1, tr.py + 7.5, tr.z + 6.5, mDark, 0.1, 0.22, 0);
        this._box(1.2, 0.9, 13, tr.x - 1, tr.py + 9.0, tr.z - 6.5, mDark, -0.1, -0.22, 0);
        this._garland(tr.x - 6, tr.py + 0.5, tr.z - 6, tr.x + 6, tr.py + 0.5, tr.z - 6, 8);
      });

      // Подвесные мостики строго между краями платформ
      for (let i = 0; i <= 10; i++) {
        const t = i / 10;
        this._box(4.2, 0.45, 2.2, -34 + t * 10, 12 + t * 1.5 - Math.sin(t * Math.PI) * 0.9, -22 + t * 20, mWood, -0.3);
        this._box(4.2, 0.45, 2.2, -24 + t * 8, 13.5 - t * 2.0 - Math.sin(t * Math.PI) * 0.9, 10 + t * 20, mWood, -0.25);
      }
      this._garland(-34, 13.2, -22, -24, 14.7, -2, 10);
      // Лестница строго до края первой платформы
      this._stairs(-34, 0, -49, -34, 12.0, -34.2, 4.4, 20, mWood);

      // 6. КОСТЁР, СИРЕНА И ЗВУКОВОЙ ПОСТ
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        this._box(1.3, 0.85, 1.3, 14 + Math.cos(a) * 3.1, 0.42, 21 + Math.sin(a) * 3.1, mRock, a);
      }
      const flame = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.8, 8), new THREE.MeshBasicMaterial({ color: 0xff6b00 }));
      flame.position.set(14, 1.5, 21);
      const fLight = new THREE.PointLight(0xff7711, 2.4, 26); fLight.position.set(14, 2.8, 21);
      this.scene.add(flame, fLight);
      this.dyn.push({ t: "fire", f: flame, l: fLight });

      this._box(4.2, 5.5, 3.2, -55, 2.75, -12, mDark);
      const spM = new THREE.MeshStandardMaterial({ color: 0x1e293b });
      const cnM = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6 });
      this._box(2.2, 2.4, 2.0, -54.5, 6.7, -13.6, spM);
      this._box(2.2, 2.4, 2.0, -54.5, 6.7, -10.4, spM);
      const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.3, 16), cnM); c1.rotation.z = Math.PI / 2; c1.position.set(-53.3, 6.7, -13.6);
      const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.3, 16), cnM); c2.rotation.z = Math.PI / 2; c2.position.set(-53.3, 6.7, -10.4);
      this.scene.add(c1, c2);
      this.dyn.push({ t: "spk", o: [c1, c2] });

      this._box(1.1, 14, 1.1, -10, 7, -36, mDark);
      const sir = new THREE.Group(); sir.position.set(-10, 14.3, -36);
      const hMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.6 });
      const h1 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 12), hMat); h1.rotation.z = Math.PI / 2; h1.position.x = 1.1;
      const h2 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 12), hMat); h2.rotation.z = -Math.PI / 2; h2.position.x = -1.1;
      sir.add(h1, h2); this.scene.add(sir);
      this.dyn.push({ t: "sir", m: sir });

      const extra = isF2 ? 55 : 14;
      for (let i = 0; i < extra; i++) {
        const a = (i / extra) * Math.PI * 2 + (i % 3) * 0.4;
        const dist = 80 + ((i * 73) % Math.max(25, Math.floor(half - 105)));
        const tx = Math.cos(a) * dist, tz = Math.sin(a) * dist, h = 26 + (i % 4) * 6;
        this._box(3.4, h, 3.4, tx, h / 2, tz, mDark);
        this._box(11, 0.9, 1.2, tx + 5.5, h * 0.65, tz, mDark, 0.2, 0, -0.2);
        if (isF2 && i % 3 === 0) this._box(11, 0.9, 11, tx, 12, tz, mWood);
      }
    },

    _updSB() {
      if (!this.sb) return;
      const g = this.sb.c.getContext("2d");
      g.fillStyle = "#064e3b"; g.fillRect(0, 0, 512, 256);
      g.strokeStyle = "#34d399"; g.lineWidth = 8; g.strokeRect(8, 8, 496, 240);
      g.fillStyle = "#a7f3d0"; g.font = "bold 25px sans-serif"; g.textAlign = "center";
      g.fillText(this.config.mapId === "forest_2" ? "FOREST 2.0 (1000x1000) • x2.5" : "ROOM ID: GTAG_FOREST", 256, 46);
      g.fillStyle = "#fff"; g.fillText(`ИГРОКОВ: ${this.bots.length + 1} • ТЕГОВ: ${this.player.tags}`, 256, 106);
      const es = window.formatNumber ? window.formatNumber(this.player.earned) : Math.floor(this.player.earned);
      g.fillStyle = "#fde047"; g.fillText(`ЗАРАБОТАНО: $${es}`, 256, 166);
      g.fillStyle = "#d1fae5"; g.font = "19px sans-serif"; g.fillText("ЛКМ — тегнуть | ESC (1 раз) — выход", 256, 220);
      this.sb.t.needsUpdate = true;
    },

    _spawnBugs() {
      [
        { name: "Даг", col: 0x3b82f6, p: new THREE.Vector3(-12, 9, -10), v: new THREE.Vector3(7.5, 2.2, 6.0) },
        { name: "Доглина", col: 0xec4899, p: new THREE.Vector3(16, 11, 14), v: new THREE.Vector3(-6.8, -2.5, 7.2) }
      ].forEach((b) => {
        const gr = new THREE.Group(); gr.position.copy(b.p);
        const bd = new THREE.Mesh(new THREE.SphereGeometry(0.65, 12, 12), new THREE.MeshStandardMaterial({ color: b.col }));
        bd.scale.set(1.3, 0.85, 1); gr.add(bd);
        const wm = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
        const wl = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), wm); wl.position.set(0, 0.45, 0.55);
        const wr = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), wm); wr.position.set(0, 0.45, -0.55);
        const lb = this._label(b.name, "rgba(15,23,42,0.75)", "#fde047"); lb.position.y = 1.35; lb.scale.set(2.8, 0.7, 1);
        gr.add(wl, wr, lb); this.scene.add(gr);
        this.bugs.push({ gr, wl, wr, pos: b.p.clone(), vel: b.v.clone() });
      });
    },

    _charMesh(col, hatIdx = 0, isLavaBoss = false) {
      const gr = new THREE.Group(), s = isLavaBoss ? 1.25 : 1;
      const bodyMat = isLavaBoss
        ? new THREE.MeshStandardMaterial({ map: this._tex("lava"), emissive: 0xff3b00, emissiveIntensity: 0.45 })
        : new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 });
      const faceMat = new THREE.MeshStandardMaterial({ map: this._tex("face") });

      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * s, 0.68 * s, 1.35 * s, 10), bodyMat); tr.position.y = 1.05 * s;
      const hd = new THREE.Mesh(new THREE.SphereGeometry(0.52 * s, 12, 12), bodyMat); hd.position.y = 2.05 * s;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(0.62 * s, 0.62 * s), faceMat);
      face.position.set(0, 2.05 * s, 0.51 * s);

      if (hatIdx === 1) {
        const banana = new THREE.Mesh(new THREE.CylinderGeometry(0.14 * s, 0.14 * s, 0.75 * s, 8), new THREE.MeshBasicMaterial({ color: 0xfacc15 }));
        banana.position.set(0, 2.68 * s, 0); banana.rotation.z = 0.45; gr.add(banana);
      } else if (hatIdx === 2) {
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.65 * s, 0.65 * s, 0.08 * s, 12), new THREE.MeshStandardMaterial({ color: 0x111827 }));
        brim.position.set(0, 2.52 * s, 0);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * s, 0.42 * s, 0.55 * s, 12), new THREE.MeshStandardMaterial({ color: 0x111827 }));
        top.position.set(0, 2.8 * s, 0); gr.add(brim, top);
      } else if (hatIdx === 3) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45 * s, 0.85 * s, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
        cone.position.set(0, 2.85 * s, 0); gr.add(cone);
      }

      const aG = new THREE.BoxGeometry(0.24 * s, 1.35 * s, 0.24 * s);
      const aL = new THREE.Mesh(aG, bodyMat); aL.position.set(-0.78 * s, 1.15 * s, 0.2 * s);
      const aR = new THREE.Mesh(aG, bodyMat); aR.position.set(0.78 * s, 1.15 * s, 0.2 * s);
      gr.add(tr, hd, face, aL, aR);
      return { gr, aL, aR };
    },

    _spawnBots() {
      const names = ["MonkePro", "LavaRunner", "BranchKing", "WallClimber", "JukeMaster", "ForestFox", "SkyHopper", "TagHunter", "PineRunner", "GTagNinja", "RockJumper", "FastPaws"];
      const cols = [0x22c55e, 0x3b82f6, 0xf59e0b, 0xa855f7, 0x06b6d4, 0xf43f5e, 0x84cc16, 0xeab308, 0x6366f1, 0x14b8a6, 0xf97316, 0xec4899];
      const diffMult = this.config.difficulty === "hard" ? 1.22 : this.config.difficulty === "medium" ? 1.1 : 1.0;
      const spread = this.config.mapId === "forest_2" ? 180 : 65;

      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2, d = 22 + (i % 4) * (spread / 4);
        const sx = Math.cos(a) * d, sz = Math.sin(a) * d;
        const { gr, aL, aR } = this._charMesh(cols[i], i % 4, false);
        gr.position.set(sx, 2, sz);
        const lb = this._label(names[i]); lb.position.y = 3.25; gr.add(lb);
        this.scene.add(gr);
        this.bots.push({
          name: names[i], boss: false, gr, aL, aR, pos: new THREE.Vector3(sx, 2, sz), vel: new THREE.Vector3(),
          dir: new THREE.Vector3(Math.cos(a + 1), 0, Math.sin(a + 1)).normalize(),
          speed: (14.2 + (i % 4) * 1.0) * diffMult, ground: false, wall: false, wNorm: new THREE.Vector3(),
          climbT: 0, decT: 0.5 + Math.random(), lastP: new THREE.Vector3(sx, 2, sz), cd: 0
        });
      }

      if (this.config.mapId === "forest_2") {
        [{ name: "tapo4ek", x: -95, z: -85 }, { name: "sane4ek", x: 105, z: 95 }].forEach((b, idx) => {
          const { gr, aL, aR } = this._charMesh(0xff1e42, 2, true);
          gr.position.set(b.x, 3, b.z);
          const lb = this._label(`★ ${b.name} ★`, "rgba(45,5,15,0.92)", "#ff2a55", "#ff1e42");
          lb.scale.set(5.4, 1.35, 1); lb.position.y = 3.9; gr.add(lb);
          this.scene.add(gr);
          this.bots.push({
            name: b.name, boss: true, gr, aL, aR, pos: new THREE.Vector3(b.x, 3, b.z), vel: new THREE.Vector3(),
            dir: new THREE.Vector3(idx ? -1 : 1, 0, 0.5).normalize(), speed: 22.5,
            ground: false, wall: false, wNorm: new THREE.Vector3(), climbT: 0, decT: 0.7, lastP: new THREE.Vector3(b.x, 3, b.z), cd: 0
          });
        });
      }
      this._updSB();
    },

    _tryTagWithLMB() {
      this.player.swingT = 0.25; // Замах правой рукой при клике ЛКМ
      const pPos = this.player.pos;
      let closestBot = null;
      let minD = Infinity;

      for (let i = 0; i < this.bots.length; i++) {
        const b = this.bots[i];
        if (b.cd > 0) continue;
        const reach = b.boss ? this.phys.reach + 0.8 : this.phys.reach;
        const d = b.pos.distanceTo(pPos);
        if (d <= reach && d < minD) {
          minD = d;
          closestBot = b;
        }
      }

      if (!closestBot) return;

      const b = closestBot;
      b.cd = 3.0;
      this.player.tags++;
      const sp = this.config.mapId === "forest_2" ? 260 : 85, ag = Math.random() * Math.PI * 2;
      b.pos.set(Math.cos(ag) * sp, 4, Math.sin(ag) * sp);

      const base = typeof window.getGTagBaseReward === "function" ? window.getGTagBaseReward() : 250;
      const earn = base * this.config.rewardMult;
      this.player.earned += earn;

      if (window.gameState) {
        window.gameState.money = (window.gameState.money || 0) + earn;
        window.gameState.totalGTagTags = (window.gameState.totalGTagTags || 0) + 1;
        if (b.boss) window.gameState.money *= 1.5;
        if (typeof window.updateUI === "function") window.updateUI();
        if (typeof window.saveGame === "function") window.saveGame();
      }

      const stEl = document.getElementById("gt-hud-st"), msgEl = document.getElementById("gt-hud-msg");
      const fEarn = window.formatNumber ? window.formatNumber(this.player.earned) : Math.floor(this.player.earned);
      const fOne = window.formatNumber ? window.formatNumber(earn) : Math.floor(earn);
      if (stEl) stEl.textContent = `Тегов: ${this.player.tags} | Доход: $${fEarn}`;
      if (msgEl) msgEl.textContent = b.boss ? `🔥 БОСС ${b.name} ПОЙМАН! Баланс ×1.5!` : `🦍 Тег по ЛКМ: ${b.name} (+$${fOne})`;
      this._updSB();
    },

    _initHUD() {
      const h = document.createElement("div");
      Object.assign(h.style, {
        position: "fixed", top: "14px", left: "14px", right: "14px", zIndex: "9999",
        display: "flex", justifyContent: "space-between", pointerEvents: "none", fontFamily: "sans-serif", color: "#fff"
      });
      const title = this.config.mapId === "forest_2"
        ? `🌲 Forest 2.0 (1000×1000) • ×${this.config.rewardMult} • Боссы: tapo4ek & sane4ek (×1.5 к балансу!)`
        : `🌲 Forest Canyon • Награды ×${this.config.rewardMult}`;
      h.innerHTML = `
        <div style="background:rgba(15,23,42,0.8);padding:12px 16px;border-radius:14px;">
          <div style="font-weight:800;font-size:15px;color:#38bdf8;">${title}</div>
          <div id="gt-hud-st" style="font-size:14px;font-weight:600;margin-top:4px;">Тегов: 0 | Доход: $0</div>
          <div id="gt-hud-msg" style="font-size:13px;color:#fde047;font-weight:700;margin-top:4px;"></div>
        </div>
        <div style="background:rgba(15,23,42,0.8);padding:10px 14px;border-radius:14px;text-align:right;font-size:13px;">
          <div><b>ЛКМ</b> — тегнуть | <b>WASD</b> — бег | <b>Пробел</b> — прыжок / wall-climb</div>
          <div style="color:#f87171;font-weight:700;"><b>ESC</b> (1 нажатие) — выход</div>
        </div>
        <div style="position:fixed;top:50%;left:50%;width:10px;height:10px;margin:-5px 0 0 -5px;border-radius:50%;border:2px solid #fff;background:rgba(56,189,248,0.5);"></div>
      `;
      document.body.appendChild(h);
      this.hud = h;
    },

    _collide(pos, vel, r, h, st) {
      st.ground = false; st.wall = false; st.wNorm.set(0, 0, 0);
      const half = this.config.mapSize / 2 - r;
      if (pos.x < -half) { pos.x = -half; if (vel.x < 0) vel.x = 0; }
      if (pos.x > half)  { pos.x = half;  if (vel.x > 0) vel.x = 0; }
      if (pos.z < -half) { pos.z = -half; if (vel.z < 0) vel.z = 0; }
      if (pos.z > half)  { pos.z = half;  if (vel.z > 0) vel.z = 0; }

      for (let i = 0; i < this.colliders.length; i++) {
        const c = this.colliders[i];
        if (pos.y + h <= c.minY || pos.y >= c.maxY) continue;
        const cx = Math.max(c.minX, Math.min(pos.x, c.maxX));
        const cz = Math.max(c.minZ, Math.min(pos.z, c.maxZ));
        const dx = pos.x - cx, dz = pos.z - cz, d2 = dx * dx + dz * dz;
        if (d2 >= r * r) continue;

        const pTop = c.maxY - pos.y, pBot = (pos.y + h) - c.minY, dist = Math.sqrt(d2), pSide = r - dist;
        if (pTop > 0 && pTop <= 0.85 && vel.y <= 2.5) { pos.y = c.maxY; if (vel.y < 0) vel.y = 0; st.ground = true; continue; }
        if (pTop < pBot && pTop < pSide + 0.25 && vel.y <= 0) { pos.y = c.maxY; vel.y = 0; st.ground = true; }
        else if (pBot < pTop && pBot < pSide + 0.25 && vel.y > 0) { pos.y = c.minY - h; vel.y = 0; }
        else {
          const nx = dist > 1e-4 ? dx / dist : 1, nz = dist > 1e-4 ? dz / dist : 0;
          pos.x += nx * pSide; pos.z += nz * pSide;
          const vn = vel.x * nx + vel.z * nz;
          if (vn < 0) { vel.x -= vn * nx; vel.z -= vn * nz; }
          st.wall = true; st.wNorm.set(nx, 0, nz);
        }
      }
      if (pos.y <= 0) { pos.y = 0; if (vel.y < 0) vel.y = 0; st.ground = true; }
    },

    _loop() {
      if (!this.active) return;
      this.animId = requestAnimationFrame(() => this._loop());
      const dt = Math.min(this.clock.getDelta(), 0.05), el = this.clock.elapsedTime;

      const p = this.player, ph = this.phys;
      let fwd = (this.keys.KeyW || this.keys.ArrowUp ? 1 : 0) - (this.keys.KeyS || this.keys.ArrowDown ? 1 : 0);
      let str = (this.keys.KeyD || this.keys.ArrowRight ? 1 : 0) - (this.keys.KeyA || this.keys.ArrowLeft ? 1 : 0);
      const sy = Math.sin(p.yaw), cy = Math.cos(p.yaw);
      let mx = -sy * fwd + cy * str, mz = -cy * fwd - sy * str;
      const ml = Math.hypot(mx, mz);
      if (ml > 0) { mx /= ml; mz /= ml; }

      const bl = Math.min(1, (p.ground ? 18 : 9) * dt);
      p.vel.x += (mx * ph.speed - p.vel.x) * bl;
      p.vel.z += (mz * ph.speed - p.vel.z) * bl;
      const hs = Math.hypot(p.vel.x, p.vel.z);
      if (hs > ph.speed) { p.vel.x *= ph.speed / hs; p.vel.z *= ph.speed / hs; }

      const wRun = p.wall && !p.ground && ml > 0 && p.vel.y < 0;
      p.vel.y -= (wRun ? ph.grav * ph.wallGrav : ph.grav) * dt;
      // Лазание вдоль стены только если игрок реально упирается в стену (не в воздухе!)
      if (this.keys.Space && p.wall && !p.ground) {
        p.vel.y = Math.max(p.vel.y, 8.8);
      }

      p.pos.addScaledVector(p.vel, dt);
      this._collide(p.pos, p.vel, ph.r, ph.h, p);
      this.camera.position.set(p.pos.x, p.pos.y + 1.95, p.pos.z);
      this.camera.quaternion.setFromEuler(new THREE.Euler(p.pitch, p.yaw, 0, "YXZ"));

      // Анимация рук (удар по ЛКМ + лёгкое покачивание при беге)
      if (this.arms) {
        if (p.swingT > 0) {
          p.swingT -= dt;
          const punch = Math.sin((1 - p.swingT / 0.25) * Math.PI);
          this.arms.r.position.z = -0.55 - punch * 0.45;
          this.arms.r.rotation.x = punch * 0.35;
        } else {
          this.arms.r.position.z = -0.55;
          const swing = ml > 0 ? Math.sin(el * 12) * 0.12 : Math.sin(el * 2) * 0.02;
          this.arms.l.rotation.x = swing;
          this.arms.r.rotation.x = -swing;
        }
      }

      for (let i = 0; i < this.bots.length; i++) {
        const b = this.bots[i];
        if (b.cd > 0) b.cd -= dt;
        const dx = p.pos.x - b.pos.x, dz = p.pos.z - b.pos.z, dist = Math.hypot(dx, dz);
        b.decT -= dt;
        if (b.decT <= 0) {
          b.decT = 0.65 + Math.random() * 0.7;
          if (b.pos.distanceTo(b.lastP) < 1.2) {
            const ra = Math.random() * Math.PI * 2;
            b.dir.set(Math.cos(ra), 0, Math.sin(ra)).normalize();
            if (b.ground || b.wall) { b.vel.y = 14.2; b.ground = false; }
          } else if (dist < (b.boss ? 55 : 32)) {
            const ax = -dx / Math.max(0.1, dist), az = -dz / Math.max(0.1, dist);
            const sgn = (i + Math.floor(el)) % 2 ? 1 : -1;
            b.dir.set(ax - az * 0.45 * sgn, 0, az + ax * 0.45 * sgn).normalize();
          } else {
            const wps = [[0, 0], [38, -12], [14, -66], [28, 46], [-34, -28], [-16, 36]];
            const [wx, wz] = wps[(i + Math.floor(el * 0.15)) % wps.length];
            b.dir.set(wx - b.pos.x, 0, wz - b.pos.z).normalize();
          }
          b.lastP.copy(b.pos);
        }

        b.vel.x = b.dir.x * b.speed;
        b.vel.z = b.dir.z * b.speed;
        if (b.wall && !b.ground) {
          b.climbT += dt;
          if (b.climbT < 1.35) b.vel.y = 11.8;
          else { b.vel.y = -3; b.dir.set(b.wNorm.x + (Math.random() - 0.5), 0, b.wNorm.z + (Math.random() - 0.5)).normalize(); b.climbT = 0; }
        } else { b.climbT = 0; b.vel.y -= ph.grav * dt; }

        if (b.ground && dist < 24 && Math.random() < 0.025) { b.vel.y = 13.5; b.ground = false; }
        b.pos.addScaledVector(b.vel, dt);
        this._collide(b.pos, b.vel, b.boss ? 1.15 : 0.9, b.boss ? 2.8 : 2.3, b);
        b.gr.position.copy(b.pos);
        b.gr.rotation.y = Math.atan2(b.dir.x, b.dir.z);
        const sw = Math.sin(el * 13 + i) * 0.65;
        b.aL.rotation.x = -0.35 + sw; b.aR.rotation.x = -0.35 - sw;
      }

      const half = this.config.mapSize / 2 - 4;
      this.bugs.forEach((bg, idx) => {
        bg.pos.addScaledVector(bg.vel, dt);
        if (bg.pos.y < 2.2) { bg.pos.y = 2.2; bg.vel.y = Math.abs(bg.vel.y); }
        if (bg.pos.y > 24)  { bg.pos.y = 24;  bg.vel.y = -Math.abs(bg.vel.y); }
        if (Math.abs(bg.pos.x) > half) { bg.pos.x = Math.sign(bg.pos.x) * half; bg.vel.x *= -1; }
        if (Math.abs(bg.pos.z) > half) { bg.pos.z = Math.sign(bg.pos.z) * half; bg.vel.z *= -1; }
        for (let j = 0; j < this.colliders.length; j++) {
          const c = this.colliders[j];
          if (bg.pos.x + 0.8 > c.minX && bg.pos.x - 0.8 < c.maxX && bg.pos.y + 0.8 > c.minY && bg.pos.y - 0.8 < c.maxY && bg.pos.z + 0.8 > c.minZ && bg.pos.z - 0.8 < c.maxZ) {
            bg.vel.x *= -1; bg.vel.z *= -1; bg.pos.addScaledVector(bg.vel, dt * 2); break;
          }
        }
        bg.gr.position.copy(bg.pos);
        bg.gr.rotation.y = Math.atan2(bg.vel.x, bg.vel.z);
        bg.wl.rotation.x = Math.sin(el * 28 + idx) * 0.6;
        bg.wr.rotation.x = -bg.wl.rotation.x;
      });

      this.dyn.forEach((d) => {
        if (d.t === "sir") d.m.rotation.y += dt * 2.2;
        else if (d.t === "fire") { const s = 0.9 + Math.sin(el * 14) * 0.18; d.f.scale.set(s, s, s); }
        else if (d.t === "spk") { const b = 1 + Math.abs(Math.sin(el * 7)) * 0.2; d.o.forEach((o) => o.scale.set(1, b, b)); }
      });

      this.renderer.render(this.scene, this.camera);
    },

    _bind() {
      this._kd = (e) => {
        if (e.code === "Escape") {
          e.preventDefault(); e.stopPropagation();
          this.stop();
          return;
        }
        this.keys[e.code] = true;
        if (e.code === "Space") {
          if (this.player.ground) { this.player.vel.y = this.phys.jump; this.player.ground = false; }
          else if (this.player.wall) {
            this.player.vel.y = this.phys.climb;
            this.player.vel.x += this.player.wNorm.x * 11.5;
            this.player.vel.z += this.player.wNorm.z * 11.5;
            this.player.wall = false;
          }
        }
      };
      // Выход по 1 нажатию ESC даже когда браузер перехватывает Escape для выхода из PointerLock
      this._plc = () => {
        if (this.active && !document.pointerLockElement) {
          this.stop();
        }
      };
      this._ku = (e) => { this.keys[e.code] = false; };
      this._mm = (e) => {
        if (this.active && document.pointerLockElement === this.renderer.domElement) {
          this.player.yaw -= e.movementX * 0.0022;
          this.player.pitch = Math.max(-1.5, Math.min(1.5, this.player.pitch - e.movementY * 0.0022));
        }
      };
      this._md = (e) => {
        if (!this.active || e.button !== 0) return;
        if (document.pointerLockElement !== this.renderer.domElement) {
          try { this.renderer.domElement.requestPointerLock(); } catch (err) {}
        }
        this._tryTagWithLMB();
      };
      this._rs = () => { if (this.active) { this.camera.aspect = innerWidth / innerHeight; this.camera.updateProjectionMatrix(); this.renderer.setSize(innerWidth, innerHeight); } };
      addEventListener("keydown", this._kd, true);
      addEventListener("keyup", this._ku, true);
      addEventListener("mousemove", this._mm);
      addEventListener("mousedown", this._md);
      addEventListener("resize", this._rs);
      document.addEventListener("pointerlockchange", this._plc);
    },

    _unbind() {
      removeEventListener("keydown", this._kd, true);
      removeEventListener("keyup", this._ku, true);
      removeEventListener("mousemove", this._mm);
      removeEventListener("mousedown", this._md);
      removeEventListener("resize", this._rs);
      document.removeEventListener("pointerlockchange", this._plc);
    }
  };

  window.ForestOverhaul = FO;
  window.startGTag3D = (opt) => FO.start(opt);
})();
