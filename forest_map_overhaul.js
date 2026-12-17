/* ============================================================================
   FOREST_MAP_OVERHAUL.JS
   Полный 3D-движок режима ГТаг (GTag) на Three.js:
   - Карта Forest (каньон, Беседка с 4 столбами и табло, Double Walls, красный домик,
     платформы, подвесной мост, полый пень, костёр, сирена, звуковой пост, жуки Даг и Доглина)
   - Карта Forest 2.0 (1000x1000, награды x2.5, боссы tapo4ek и sane4ek с умножением баланса x1.5)
   - Честная физика (скорость 20, прыжок 14.5, строго без bhop)
   - 12 умных ботов (wall-climb, wall-run, анти-застревание без кружения на месте)
   - Мгновенный выход по 1 нажатию ESC
   ============================================================================ */

(function () {
  "use strict";

  const ForestOverhaul = {
    active: false,
    scene: null,
    camera: null,
    renderer: null,
    animId: null,
    clock: null,

    config: {
      mapId: "forest_1",
      difficulty: "easy",
      rewardMult: 1,
      mapSize: 360
    },

    physics: {
      moveSpeed: 20.0,
      jumpVelocity: 14.5,
      gravity: 34.0,
      playerRadius: 0.9,
      playerHeight: 2.3,
      tagDistance: 3.6,
      wallClimbForce: 15.5,
      wallRunGravityScale: 0.35
    },

    player: {
      pos: null,
      vel: null,
      yaw: 0,
      pitch: 0,
      onGround: false,
      onWall: false,
      wallNormal: null,
      sessionTags: 0,
      sessionEarned: 0
    },

    colliders: [],
    bots: [],
    bugs: [],
    dynamicMeshes: [],
    keys: {},
    hudEl: null,
    scoreboardMesh: null,

    start(options = {}) {
      if (this.active) this.stop();

      if (typeof THREE === "undefined") {
        alert("Ошибка: библиотека Three.js не загружена!");
        return;
      }

      const mapId = options.mapId || "forest_1";
      const isF2 = mapId === "forest_2";

      this.config = {
        mapId,
        difficulty: options.difficulty || (isF2 ? "forest2" : "easy"),
        rewardMult: options.rewardMult || (isF2 ? 2.5 : 1),
        mapSize: isF2 ? 1000 : 360
      };

      this.active = true;
      this.colliders = [];
      this.bots = [];
      this.bugs = [];
      this.dynamicMeshes = [];
      this.keys = {};
      this.clock = new THREE.Clock();

      this.player = {
        pos: new THREE.Vector3(0, 3.5, 42),
        vel: new THREE.Vector3(0, 0, 0),
        yaw: Math.PI,
        pitch: 0,
        onGround: false,
        onWall: false,
        wallNormal: new THREE.Vector3(),
        sessionTags: 0,
        sessionEarned: 0
      };

      this._initRendererAndScene();
      this._createHUD();
      this._buildEnvironment();
      this._spawnBugs();
      this._spawnBots();
      this._bindEvents();

      if (this.renderer.domElement.requestPointerLock) {
        this.renderer.domElement.requestPointerLock();
      }

      this._loop();
    },

    stop() {
      if (!this.active) return;
      this.active = false;

      if (this.animId) {
        cancelAnimationFrame(this.animId);
        this.animId = null;
      }

      this._unbindEvents();

      if (document.pointerLockElement) {
        try { document.exitPointerLock(); } catch (e) {}
      }

      if (this.renderer && this.renderer.domElement && this.renderer.domElement.parentNode) {
        this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
      }

      if (this.hudEl && this.hudEl.parentNode) {
        this.hudEl.parentNode.removeChild(this.hudEl);
      }

      this.renderer = null;
      this.scene = null;
      this.camera = null;
      this.hudEl = null;
    },

    _initRendererAndScene() {
      const isF2 = this.config.mapId === "forest_2";
      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(isF2 ? 0x1a1025 : 0x7ec8e3);
      this.scene.fog = new THREE.FogExp2(isF2 ? 0x1a1025 : 0x8fd3e8, isF2 ? 0.0018 : 0.0038);

      this.camera = new THREE.PerspectiveCamera(
        78,
        window.innerWidth / window.innerHeight,
        0.1,
        isF2 ? 1200 : 500
      );

      this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

      Object.assign(this.renderer.domElement.style, {
        position: "fixed",
        inset: "0",
        zIndex: "9998",
        display: "block"
      });
      document.body.appendChild(this.renderer.domElement);

      const hemiLight = new THREE.HemisphereLight(
        isF2 ? 0xa882ff : 0xdff6ff,
        isF2 ? 0x241734 : 0x3b5e2b,
        isF2 ? 0.95 : 0.85
      );
      this.scene.add(hemiLight);

      const dirLight = new THREE.DirectionalLight(isF2 ? 0xff9e7d : 0xfff5d6, 1.15);
      dirLight.position.set(110, 180, 90);
      dirLight.castShadow = true;
      dirLight.shadow.mapSize.width = 2048;
      dirLight.shadow.mapSize.height = 2048;
      const d = isF2 ? 260 : 140;
      dirLight.shadow.camera.left = -d;
      dirLight.shadow.camera.right = d;
      dirLight.shadow.camera.top = d;
      dirLight.shadow.camera.bottom = -d;
      this.scene.add(dirLight);
    },

    _makeTexture(type) {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");

      if (type === "grass") {
        ctx.fillStyle = this.config.mapId === "forest_2" ? "#263b32" : "#447a32";
        ctx.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 450; i++) {
          ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.06)" : "rgba(0,0,0,0.09)";
          ctx.fillRect(Math.random() * 128, Math.random() * 128, 3, 6);
        }
      } else if (type === "wood") {
        ctx.fillStyle = "#7a4e2d";
        ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = "#5c381e";
        for (let y = 0; y < 128; y += 16) ctx.fillRect(0, y, 128, 2);
        for (let i = 0; i < 180; i++) {
          ctx.fillStyle = "rgba(40,20,5,0.12)";
          ctx.fillRect(Math.random() * 128, Math.random() * 128, 18, 2);
        }
      } else if (type === "rock") {
        ctx.fillStyle = "#696e75";
        ctx.fillRect(0, 0, 128, 128);
        for (let i = 0; i < 240; i++) {
          ctx.fillStyle = i % 2 === 0 ? "rgba(255,255,255,0.08)" : "rgba(0,0,0,0.14)";
          ctx.fillRect(Math.random() * 128, Math.random() * 128, 8, 8);
        }
      } else if (type === "redwood") {
        ctx.fillStyle = "#a82828";
        ctx.fillRect(0, 0, 128, 128);
        ctx.fillStyle = "#7d1919";
        for (let y = 0; y < 128; y += 14) ctx.fillRect(0, y, 128, 2);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      return tex;
    },

    _addBox(w, h, d, x, y, z, mat, options = {}) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      if (options.rotY) mesh.rotation.y = options.rotY;
      if (options.rotX) mesh.rotation.x = options.rotX;
      if (options.rotZ) mesh.rotation.z = options.rotZ;
      mesh.castShadow = options.castShadow !== false;
      mesh.receiveShadow = options.receiveShadow !== false;
      this.scene.add(mesh);

      if (!options.noCollider) {
        const c = Math.abs(Math.cos(options.rotY || 0));
        const s = Math.abs(Math.sin(options.rotY || 0));
        const effW = w * c + d * s;
        const effD = w * s + d * c;

        this.colliders.push({
          minX: x - effW / 2,
          maxX: x + effW / 2,
          minY: y - h / 2,
          maxY: y + h / 2,
          minZ: z - effD / 2,
          maxZ: z + effD / 2
        });
      }
      return mesh;
    },

    _addRamp(x, baseY, startZ, width, height, length, axis, dir, mat) {
      const steps = 22;
      const stepH = height / steps;
      const stepL = length / steps;
      for (let i = 0; i < steps; i++) {
        const curY = baseY + (i + 0.5) * stepH;
        const offset = (i + 0.5) * stepL * dir;
        if (axis === "z") {
          this._addBox(width, stepH * 1.4, stepL * 1.35, x, curY, startZ + offset, mat);
        } else {
          this._addBox(stepL * 1.35, stepH * 1.4, width, x + offset, curY, startZ, mat);
        }
      }
    },

    _createLabelSprite(text, bgColor = "rgba(15,23,42,0.82)", textColor = "#ffffff", borderColor = null) {
      const canvas = document.createElement("canvas");
      canvas.width = 320;
      canvas.height = 80;
      const ctx = canvas.getContext("2d");

      ctx.fillStyle = bgColor;
      ctx.beginPath();
      ctx.roundRect(10, 12, 300, 56, 16);
      ctx.fill();

      if (borderColor) {
        ctx.lineWidth = 5;
        ctx.strokeStyle = borderColor;
        ctx.stroke();
      }

      ctx.font = "bold 30px sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = textColor;
      ctx.fillText(text, 160, 41);

      const tex = new THREE.CanvasTexture(canvas);
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
      const sprite = new THREE.Sprite(mat);
      sprite.scale.set(4.2, 1.05, 1);
      return sprite;
    },

    _buildEnvironment() {
      const size = this.config.mapSize;
      const isF2 = this.config.mapId === "forest_2";

      const grassTex = this._makeTexture("grass");
      grassTex.repeat.set(size / 14, size / 14);
      const woodTex = this._makeTexture("wood");
      const rockTex = this._makeTexture("rock");
      const redWoodTex = this._makeTexture("redwood");

      const matGrass = new THREE.MeshStandardMaterial({ map: grassTex, roughness: 0.9 });
      const matWood = new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.78 });
      const matDarkWood = new THREE.MeshStandardMaterial({ color: 0x472d18, roughness: 0.85 });
      const matRock = new THREE.MeshStandardMaterial({ map: rockTex, roughness: 0.92 });
      const matRedWood = new THREE.MeshStandardMaterial({ map: redWoodTex, roughness: 0.7 });
      const matLeaves = new THREE.MeshStandardMaterial({
        color: isF2 ? 0x2d4f44 : 0x2f6b24,
        roughness: 0.85
      });

      this._addBox(size, 2, size, 0, -1, 0, matGrass);

      const half = size / 2;
      const wallH = isF2 ? 68 : 48;
      const wallThick = 14;
      this._addBox(size + wallThick * 2, wallH, wallThick, 0, wallH / 2 - 1, -half - wallThick / 2, matRock);
      this._addBox(size + wallThick * 2, wallH, wallThick, 0, wallH / 2 - 1, half + wallThick / 2, matRock);
      this._addBox(wallThick, wallH, size, -half - wallThick / 2, wallH / 2 - 1, 0, matRock);
      this._addBox(wallThick, wallH, size, half + wallThick / 2, wallH / 2 - 1, 0, matRock);

      [
        { x: -half + 8, z: -30, ry: 0.25 },
        { x: half - 8, z: 25, ry: -0.25 },
        { x: -35, z: -half + 8, ry: 0.15 },
        { x: 40, z: half - 8, ry: -0.15 }
      ].forEach((c) => {
        this._addBox(16, 28, 36, c.x, 12, c.z, matRock, { rotY: c.ry });
      });

      this._addBox(18, 1.2, 18, 0, 0.6, 0, matWood);
      this._addBox(21, 0.6, 21, 0, 0.3, 0, matDarkWood);
      [[-7.2, -7.2], [7.2, -7.2], [-7.2, 7.2], [7.2, 7.2]].forEach(([px, pz]) => {
        this._addBox(1.3, 10.5, 1.3, px, 6.2, pz, matDarkWood);
      });
      this._addBox(21, 1.1, 21, 0, 11.8, 0, matRedWood);
      this._addBox(15, 1.3, 15, 0, 13.0, 0, matRedWood);
      this._addBox(8, 1.4, 8, 0, 14.3, 0, matDarkWood);

      const sbCanvas = document.createElement("canvas");
      sbCanvas.width = 512;
      sbCanvas.height = 256;
      const sbTex = new THREE.CanvasTexture(sbCanvas);
      const sbMesh = new THREE.Mesh(new THREE.PlaneGeometry(8.5, 4.2), new THREE.MeshBasicMaterial({ map: sbTex }));
      sbMesh.position.set(0, 8.8, 7.95);
      this.scene.add(sbMesh);
      this.scoreboardMesh = { mesh: sbMesh, canvas: sbCanvas, tex: sbTex };
      this._updateScoreboard();

      this._addBox(1.8, 22, 24, -46, 11, -6, matWood, { rotY: 0.14 });
      this._addBox(1.8, 22, 24, -37.5, 11, -6, matWood, { rotY: -0.14 });
      this._addBox(9.5, 0.8, 6, -41.8, 22.2, -14, matDarkWood);

      this._addBox(4.2, 5.5, 3.2, -55, 2.75, 16, matDarkWood);
      const speakerMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.4 });
      const coneMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5 });
      const spk1 = this._addBox(2.2, 2.4, 2.0, -54.5, 6.7, 14.4, speakerMat);
      const spk2 = this._addBox(2.2, 2.4, 2.0, -54.5, 6.7, 17.6, speakerMat);
      const cone1 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.3, 16), coneMat);
      cone1.rotation.z = Math.PI / 2;
      cone1.position.set(-53.3, 6.7, 14.4);
      this.scene.add(cone1);
      const cone2 = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 0.3, 16), coneMat);
      cone2.rotation.z = Math.PI / 2;
      cone2.position.set(-53.3, 6.7, 17.6);
      this.scene.add(cone2);
      this.dynamicMeshes.push({ type: "speakers", objects: [cone1, cone2, spk1, spk2] });

      const sx = 24, sz = 44, stumpR = 11.5, stumpH = 12, segments = 14;
      for (let i = 0; i < segments; i++) {
        const angle = (i / segments) * Math.PI * 2;
        if (Math.sin(angle) < -0.78) continue;
        const wx = sx + Math.cos(angle) * stumpR;
        const wz = sz + Math.sin(angle) * stumpR;
        this._addBox(4.8, stumpH, 3.2, wx, stumpH / 2, wz, matDarkWood, { rotY: -angle + Math.PI / 2 });
      }
      this._addBox(22, 1.4, 22, sx, stumpH + 0.7, sz, matWood);
      this._addRamp(sx, 0, sz - 12, 7.5, 1.6, 12, "z", -1, matWood);

      const fx = 14, fz = 21;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2;
        this._addBox(1.3, 0.85, 1.3, fx + Math.cos(a) * 3.1, 0.42, fz + Math.sin(a) * 3.1, matRock, { rotY: a });
      }
      this._addBox(3.4, 0.5, 0.5, fx, 0.4, fz, matDarkWood, { rotY: 0.5 });
      this._addBox(3.4, 0.5, 0.5, fx, 0.4, fz, matDarkWood, { rotY: -0.7 });
      const flame = new THREE.Mesh(new THREE.ConeGeometry(1.3, 2.8, 8), new THREE.MeshBasicMaterial({ color: 0xff6b00 }));
      flame.position.set(fx, 1.5, fz);
      this.scene.add(flame);
      const fireLight = new THREE.PointLight(0xff7711, 2.2, 24);
      fireLight.position.set(fx, 2.8, fz);
      this.scene.add(fireLight);
      this.dynamicMeshes.push({ type: "fire", flame, light: fireLight });

      const thx = 48, thz = -34;
      this._addBox(5.5, 28, 5.5, thx, 14, thz, matDarkWood);
      this._addBox(24, 6, 24, thx, 28, thz, matLeaves);
      this._addBox(14, 1.0, 14, thx, 14, thz, matWood);
      this._addBox(12, 6.5, 0.8, thx, 17.7, thz + 5.6, matRedWood);
      this._addBox(0.8, 6.5, 12, thx - 5.6, 17.7, thz, matRedWood);
      this._addBox(0.8, 6.5, 12, thx + 5.6, 17.7, thz, matRedWood);
      this._addBox(3.6, 6.5, 0.8, thx - 4.2, 17.7, thz - 5.6, matRedWood);
      this._addBox(3.6, 6.5, 0.8, thx + 4.2, 17.7, thz - 5.6, matRedWood);
      this._addBox(14.5, 1.2, 14.5, thx, 21.4, thz, matDarkWood);

      for (let i = 0; i < 14; i++) {
        const t = i / 13;
        const ly = 0.8 + t * 13.4;
        const lz = thz + 16.5 - t * 9.5;
        this._addBox(3.4, 0.55, 1.3, thx, ly, lz, matWood);
      }

      [
        { x: -34, z: -42, platY: 11 },
        { x: 0, z: -48, platY: 13 },
        { x: 36, z: 10, platY: 10.5 },
        { x: -28, z: 34, platY: 10.5 }
      ].forEach((tr) => {
        this._addBox(3.8, 26, 3.8, tr.x, 13, tr.z, matDarkWood);
        this._addBox(12.5, 0.9, 12.5, tr.x, tr.platY, tr.z, matWood);
        this._addBox(18, 5, 18, tr.x, 25, tr.z, matLeaves);
      });

      for (let i = 0; i <= 12; i++) {
        const t = i / 12;
        const bx = -28 + t * 22;
        const bz = -43 - t * 4;
        const sag = Math.sin(t * Math.PI) * -1.1;
        const by = 11 + t * 2 + sag;
        this._addBox(2.2, 0.45, 4.4, bx, by, bz, matWood, { rotY: -0.18 });
      }

      this._addRamp(-34, 0, -24, 4.2, 11, 16, "z", -1, matWood);
      this._addRamp(36, 0, 27, 4.2, 10.5, 15, "z", -1, matWood);

      const sirX = 2, sirZ = -26;
      this._addBox(1.1, 14, 1.1, sirX, 7, sirZ, matDarkWood);
      const sirenHead = new THREE.Group();
      sirenHead.position.set(sirX, 14.3, sirZ);
      const hornMat = new THREE.MeshStandardMaterial({ color: 0xdc2626, emissive: 0x991b1b, emissiveIntensity: 0.6 });
      const horn1 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 12), hornMat);
      horn1.rotation.z = Math.PI / 2;
      horn1.position.x = 1.1;
      const horn2 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.2, 12), hornMat);
      horn2.rotation.z = -Math.PI / 2;
      horn2.position.x = -1.1;
      sirenHead.add(horn1, horn2);
      this.scene.add(sirenHead);
      this.dynamicMeshes.push({ type: "siren", mesh: sirenHead });

      const extraCount = isF2 ? 55 : 14;
      for (let i = 0; i < extraCount; i++) {
        const angle = (i / extraCount) * Math.PI * 2 + (i % 3) * 0.4;
        const minR = 72;
        const maxR = half - 25;
        const dist = minR + ((i * 73) % Math.max(20, Math.floor(maxR - minR)));
        const tx = Math.cos(angle) * dist;
        const tz = Math.sin(angle) * dist;
        const h = 22 + (i % 4) * 5;
        this._addBox(3.6, h, 3.6, tx, h / 2, tz, matDarkWood);
        this._addBox(16, 5, 16, tx, h + 1, tz, matLeaves);
        if (isF2 && i % 3 === 0) {
          this._addBox(11, 0.9, 11, tx, 10 + (i % 3) * 3, tz, matWood);
        }
      }
    },

    _updateScoreboard() {
      if (!this.scoreboardMesh) return;
      const { canvas, tex } = this.scoreboardMesh;
      const ctx = canvas.getContext("2d");

      ctx.fillStyle = "#0f172a";
      ctx.fillRect(0, 0, 512, 256);
      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 8;
      ctx.strokeRect(8, 8, 496, 240);

      ctx.fillStyle = "#38bdf8";
      ctx.font = "bold 30px sans-serif";
      ctx.textAlign = "center";
      const mapTitle = this.config.mapId === "forest_2" ? "FOREST 2.0 (1000x1000) • x2.5" : "FOREST CANYON • GTAG 3D";
      ctx.fillText(mapTitle, 256, 52);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 28px sans-serif";
      ctx.fillText(`ТЕГОВ ЗА СЕССИЮ: ${this.player.sessionTags}`, 256, 115);

      ctx.fillStyle = "#4ade80";
      ctx.font = "bold 32px sans-serif";
      const earnedStr = window.formatNumber ? window.formatNumber(this.player.sessionEarned) : Math.floor(this.player.sessionEarned);
      ctx.fillText(`ЗАРАБОТАНО: $${earnedStr}`, 256, 175);

      ctx.fillStyle = "#94a3b8";
      ctx.font = "20px sans-serif";
      ctx.fillText("Нажми ESC для мгновенного выхода", 256, 224);

      tex.needsUpdate = true;
    },

    _spawnBugs() {
      [
        { name: "Даг", color: 0x3b82f6, pos: new THREE.Vector3(-12, 9, -10), vel: new THREE.Vector3(7.5, 2.2, 6.0) },
        { name: "Доглина", color: 0xec4899, pos: new THREE.Vector3(16, 11, 14), vel: new THREE.Vector3(-6.8, -2.5, 7.2) }
      ].forEach((cfg) => {
        const group = new THREE.Group();
        group.position.copy(cfg.pos);

        const body = new THREE.Mesh(
          new THREE.SphereGeometry(0.65, 14, 14),
          new THREE.MeshStandardMaterial({ color: cfg.color, roughness: 0.35 })
        );
        body.scale.set(1.3, 0.85, 1.0);
        group.add(body);

        const wingMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
        const wingL = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), wingMat);
        wingL.position.set(0, 0.45, 0.55);
        const wingR = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55), wingMat);
        wingR.position.set(0, 0.45, -0.55);
        group.add(wingL, wingR);

        const label = this._createLabelSprite(cfg.name, "rgba(15,23,42,0.75)", "#fde047");
        label.position.set(0, 1.35, 0);
        label.scale.set(2.8, 0.7, 1);
        group.add(label);

        this.scene.add(group);
        this.bugs.push({
          name: cfg.name,
          mesh: group,
          wingL,
          wingR,
          pos: cfg.pos.clone(),
          vel: cfg.vel.clone(),
          radius: 0.8
        });
      });
    },

    _createGTagCharacterMesh(colorHex, isBoss = false) {
      const group = new THREE.Group();
      const scale = isBoss ? 1.25 : 1.0;

      const bodyMat = new THREE.MeshStandardMaterial({
        color: colorHex,
        roughness: 0.45,
        emissive: isBoss ? colorHex : 0x000000,
        emissiveIntensity: isBoss ? 0.35 : 0
      });

      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.55 * scale, 0.68 * scale, 1.35 * scale, 12), bodyMat);
      torso.position.y = 1.05 * scale;
      torso.castShadow = true;
      group.add(torso);

      const head = new THREE.Mesh(new THREE.SphereGeometry(0.52 * scale, 14, 14), bodyMat);
      head.position.y = 2.05 * scale;
      head.castShadow = true;
      group.add(head);

      const face = new THREE.Mesh(
        new THREE.SphereGeometry(0.36 * scale, 10, 10),
        new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.6 })
      );
      face.position.set(0, 2.02 * scale, 0.28 * scale);
      group.add(face);

      const armGeo = new THREE.BoxGeometry(0.24 * scale, 1.35 * scale, 0.24 * scale);
      const armL = new THREE.Mesh(armGeo, bodyMat);
      armL.position.set(-0.78 * scale, 1.15 * scale, 0.2 * scale);
      armL.rotation.x = -0.35;

      const armR = new THREE.Mesh(armGeo, bodyMat);
      armR.position.set(0.78 * scale, 1.15 * scale, 0.2 * scale);
      armR.rotation.x = -0.35;

      group.add(armL, armR);
      return { group, armL, armR };
    },

    _spawnBots() {
      const botNames = [
        "MonkePro", "LavaRunner", "BranchKing", "WallClimber",
        "JukeMaster", "ForestFox", "SkyHopper", "TagHunter",
        "PineRunner", "GTagNinja", "RockJumper", "FastPaws"
      ];
      const palette = [
        0x22c55e, 0x3b82f6, 0xf59e0b, 0xa855f7,
        0x06b6d4, 0xf43f5e, 0x84cc16, 0xeab308,
        0x6366f1, 0x14b8a6, 0xf97316, 0xec4899
      ];

      const spread = this.config.mapId === "forest_2" ? 180 : 65;

      for (let i = 0; i < 12; i++) {
        const angle = (i / 12) * Math.PI * 2;
        const dist = 22 + (i % 4) * (spread / 4);
        const sx = Math.cos(angle) * dist;
        const sz = Math.sin(angle) * dist;

        const { group, armL, armR } = this._createGTagCharacterMesh(palette[i % palette.length], false);
        group.position.set(sx, 2, sz);

        const label = this._createLabelSprite(botNames[i], "rgba(15,23,42,0.8)", "#ffffff");
        label.position.set(0, 3.05, 0);
        group.add(label);

        this.scene.add(group);

        this.bots.push({
          id: `bot_${i}`,
          name: botNames[i],
          isBoss: false,
          mesh: group,
          armL,
          armR,
          pos: new THREE.Vector3(sx, 2, sz),
          vel: new THREE.Vector3(),
          dir: new THREE.Vector3(Math.cos(angle + 1), 0, Math.sin(angle + 1)).normalize(),
          speed: 14.5 + (i % 4) * 1.1,
          onGround: false,
          onWall: false,
          wallNormal: new THREE.Vector3(),
          wallClimbTimer: 0,
          decisionTimer: 0.5 + Math.random() * 1.5,
          lastPos: new THREE.Vector3(sx, 2, sz),
          tagCooldown: 0
        });
      }

      if (this.config.mapId === "forest_2") {
        [
          { name: "tapo4ek", x: -95, z: -85 },
          { name: "sane4ek", x: 105, z: 95 }
        ].forEach((b, idx) => {
          const { group, armL, armR } = this._createGTagCharacterMesh(0xff1e42, true);
          group.position.set(b.x, 3, b.z);

          const label = this._createLabelSprite(
            `★ ${b.name} ★`,
            "rgba(45, 5, 15, 0.92)",
            "#ff2a55",
            "#ff1e42"
          );
          label.scale.set(5.4, 1.35, 1);
          label.position.set(0, 3.7, 0);
          group.add(label);

          this.scene.add(group);

          this.bots.push({
            id: `boss_${idx}`,
            name: b.name,
            isBoss: true,
            mesh: group,
            armL,
            armR,
            pos: new THREE.Vector3(b.x, 3, b.z),
            vel: new THREE.Vector3(),
            dir: new THREE.Vector3(idx === 0 ? 1 : -1, 0, 0.5).normalize(),
            speed: 22.8,
            onGround: false,
            onWall: false,
            wallNormal: new THREE.Vector3(),
            wallClimbTimer: 0,
            decisionTimer: 0.8,
            lastPos: new THREE.Vector3(b.x, 3, b.z),
            tagCooldown: 0
          });
        });
      }
    },

    _createHUD() {
      const hud = document.createElement("div");
      hud.id = "gtag-3d-hud";
      Object.assign(hud.style, {
        position: "fixed",
        top: "14px",
        left: "14px",
        right: "14px",
        zIndex: "9999",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "flex-start",
        pointerEvents: "none",
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: "#ffffff"
      });

      const isF2 = this.config.mapId === "forest_2";
      const mapBadge = isF2
        ? `🌲 Forest 2.0 (1000×1000) • Награды ×${this.config.rewardMult} • Боссы: tapo4ek & sane4ek (×1.5 к балансу!)`
        : `🌲 Forest Canyon • Множитель наград ×${this.config.rewardMult}`;

      hud.innerHTML = `<div style="background:rgba(15,23,42,0.78);backdrop-filter:blur(8px);padding:12px 16px;border-radius:14px;border:1px solid rgba(255,255,255,0.15);"><div style="font-weight:800;font-size:15px;color:#38bdf8;margin-bottom:4px;">${mapBadge}</div><div id="gtag-hud-stats" style="font-size:14px;font-weight:600;">Тегов: 0 | Заработано: $0</div><div id="gtag-hud-toast" style="margin-top:6px;font-size:13px;color:#fde047;font-weight:700;min-height:18px;"></div></div><div style="background:rgba(15,23,42,0.78);backdrop-filter:blur(8px);padding:10px 14px;border-radius:14px;border:1px solid rgba(255,255,255,0.15);text-align:right;font-size:13px;"><div><b>WASD</b> — бег | <b>Пробел</b> — прыжок / wall-climb</div><div style="color:#f87171;font-weight:700;margin-top:2px;"><b>ESC</b> (1 нажатие) — выход в меню</div></div>`;

      const crosshair = document.createElement("div");
      Object.assign(crosshair.style, {
        position: "fixed",
        top: "50%",
        left: "50%",
        width: "10px",
        height: "10px",
        marginLeft: "-5px",
        marginTop: "-5px",
        borderRadius: "50%",
        border: "2px solid rgba(255,255,255,0.85)",
        background: "rgba(56,189,248,0.45)",
        pointerEvents: "none"
      });
      hud.appendChild(crosshair);

      document.body.appendChild(hud);
      this.hudEl = hud;
    },

    _showToast(msg, color = "#fde047") {
      const el = document.getElementById("gtag-hud-toast");
      if (!el) return;
      el.style.color = color;
      el.textContent = msg;
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        if (el) el.textContent = "";
      }, 3200);
    },

    _updateHUD() {
      const el = document.getElementById("gtag-hud-stats");
      if (!el) return;
      const earnedStr = window.formatNumber
        ? window.formatNumber(this.player.sessionEarned)
        : Math.floor(this.player.sessionEarned);
      el.textContent = `Тегов: ${this.player.sessionTags} | Заработано: $${earnedStr}`;
    },

    _resolveEntityCollisions(pos, vel, radius, height, stateObj) {
      stateObj.onGround = false;
      stateObj.onWall = false;
      if (stateObj.wallNormal) stateObj.wallNormal.set(0, 0, 0);

      const half = this.config.mapSize / 2 - radius;
      if (pos.x < -half) { pos.x = -half; if (vel.x < 0) vel.x = 0; }
      if (pos.x > half)  { pos.x = half;  if (vel.x > 0) vel.x = 0; }
      if (pos.z < -half) { pos.z = -half; if (vel.z < 0) vel.z = 0; }
      if (pos.z > half)  { pos.z = half;  if (vel.z > 0) vel.z = 0; }

      for (let i = 0; i < this.colliders.length; i++) {
        const c = this.colliders[i];
        if (pos.y + height <= c.minY || pos.y >= c.maxY) continue;

        const closestX = Math.max(c.minX, Math.min(pos.x, c.maxX));
        const closestZ = Math.max(c.minZ, Math.min(pos.z, c.maxZ));

        const dx = pos.x - closestX;
        const dz = pos.z - closestZ;
        const distSq = dx * dx + dz * dz;

        if (distSq >= radius * radius) continue;

        const penBottom = (pos.y + height) - c.minY;
        const penTop = c.maxY - pos.y;
        const dist = Math.sqrt(distSq);
        const penSide = radius - dist;

        if (penTop > 0 && penTop <= 0.85 && vel.y <= 2.5) {
          pos.y = c.maxY;
          if (vel.y < 0) vel.y = 0;
          stateObj.onGround = true;
          continue;
        }

        if (penTop < penBottom && penTop < penSide + 0.25 && vel.y <= 0) {
          pos.y = c.maxY;
          vel.y = 0;
          stateObj.onGround = true;
        } else if (penBottom < penTop && penBottom < penSide + 0.25 && vel.y > 0) {
          pos.y = c.minY - height;
          vel.y = 0;
        } else {
          let nx = 1, nz = 0;
          if (dist > 0.0001) {
            nx = dx / dist;
            nz = dz / dist;
          }
          pos.x += nx * penSide;
          pos.z += nz * penSide;

          const vn = vel.x * nx + vel.z * nz;
          if (vn < 0) {
            vel.x -= vn * nx;
            vel.z -= vn * nz;
          }

          stateObj.onWall = true;
          if (stateObj.wallNormal) stateObj.wallNormal.set(nx, 0, nz);
        }
      }

      if (pos.y <= 0) {
        pos.y = 0;
        if (vel.y < 0) vel.y = 0;
        stateObj.onGround = true;
      }
    },

    _updatePlayer(dt) {
      const p = this.player;
      const phys = this.physics;

      let forward = 0;
      let strafe = 0;
      if (this.keys["KeyW"] || this.keys["ArrowUp"]) forward += 1;
      if (this.keys["KeyS"] || this.keys["ArrowDown"]) forward -= 1;
      if (this.keys["KeyA"] || this.keys["ArrowLeft"]) strafe -= 1;
      if (this.keys["KeyD"] || this.keys["ArrowRight"]) strafe += 1;

      const sinY = Math.sin(p.yaw);
      const cosY = Math.cos(p.yaw);

      let moveX = (-sinY) * forward + (cosY) * strafe;
      let moveZ = (-cosY) * forward + (-sinY) * strafe;
      const len = Math.hypot(moveX, moveZ);
      if (len > 0) {
        moveX /= len;
        moveZ /= len;
      }

      const targetVx = moveX * phys.moveSpeed;
      const targetVz = moveZ * phys.moveSpeed;

      const accel = p.onGround ? 18.0 : 9.0;
      const blend = Math.min(1, accel * dt);
      p.vel.x += (targetVx - p.vel.x) * blend;
      p.vel.z += (targetVz - p.vel.z) * blend;

      const horizSpeed = Math.hypot(p.vel.x, p.vel.z);
      if (horizSpeed > phys.moveSpeed) {
        const k = phys.moveSpeed / horizSpeed;
        p.vel.x *= k;
        p.vel.z *= k;
      }

      const isWallRunning = p.onWall && !p.onGround && len > 0 && p.vel.y < 0;
      const grav = isWallRunning ? phys.gravity * phys.wallRunGravityScale : phys.gravity;
      p.vel.y -= grav * dt;

      if (this.keys["Space"] && p.onWall && !p.onGround) {
        p.vel.y = Math.max(p.vel.y, 9.5);
      }

      p.pos.x += p.vel.x * dt;
      p.pos.y += p.vel.y * dt;
      p.pos.z += p.vel.z * dt;

      this._resolveEntityCollisions(p.pos, p.vel, phys.playerRadius, phys.playerHeight, p);

      this.camera.position.set(p.pos.x, p.pos.y + 1.95, p.pos.z);
      this.camera.quaternion.setFromEuler(new THREE.Euler(p.pitch, p.yaw, 0, "YXZ"));
    },

    _updateBots(dt, elapsed) {
      const pPos = this.player.pos;

      for (let i = 0; i < this.bots.length; i++) {
        const b = this.bots[i];
        if (b.tagCooldown > 0) b.tagCooldown -= dt;

        const toPlayerX = pPos.x - b.pos.x;
        const toPlayerZ = pPos.z - b.pos.z;
        const distToPlayer = Math.hypot(toPlayerX, toPlayerZ);

        b.decisionTimer -= dt;

        if (b.decisionTimer <= 0) {
          b.decisionTimer = 0.65 + Math.random() * 0.75;
          const moved = b.pos.distanceTo(b.lastPos);
          b.lastPos.copy(b.pos);

          if (moved < 1.2) {
            const randomAngle = Math.random() * Math.PI * 2;
            b.dir.set(Math.cos(randomAngle), 0, Math.sin(randomAngle)).normalize();
            if (b.onGround || b.onWall) {
              b.vel.y = 14.2;
              b.onGround = false;
            }
          } else if (distToPlayer < (b.isBoss ? 55 : 32)) {
            const awayX = -toPlayerX / Math.max(0.1, distToPlayer);
            const awayZ = -toPlayerZ / Math.max(0.1, distToPlayer);
            const sideSign = ((i + Math.floor(elapsed)) % 2 === 0) ? 1 : -1;
            b.dir.set(awayX - awayZ * 0.45 * sideSign, 0, awayZ + awayX * 0.45 * sideSign).normalize();
          } else {
            const waypoints = [
              new THREE.Vector3(0, 0, 0),
              new THREE.Vector3(-42, 0, -6),
              new THREE.Vector3(24, 0, 44),
              new THREE.Vector3(48, 0, -34),
              new THREE.Vector3(-34, 0, -42),
              new THREE.Vector3(36, 0, 10)
            ];
            const wp = waypoints[(i + Math.floor(elapsed * 0.15)) % waypoints.length];
            b.dir.set(wp.x - b.pos.x, 0, wp.z - b.pos.z).normalize();
          }
        }

        b.vel.x = b.dir.x * b.speed;
        b.vel.z = b.dir.z * b.speed;

        if (b.onWall && !b.onGround) {
          b.wallClimbTimer += dt;
          if (b.wallClimbTimer < 1.35) {
            b.vel.y = 11.8;
          } else {
            b.vel.y = -3.0;
            if (b.wallNormal) {
              b.dir.set(b.wallNormal.x + (Math.random() - 0.5), 0, b.wallNormal.z + (Math.random() - 0.5)).normalize();
            }
            b.wallClimbTimer = 0;
          }
        } else {
          b.wallClimbTimer = 0;
          b.vel.y -= this.physics.gravity * dt;
        }

        if (b.onGround && distToPlayer < 24 && Math.random() < 0.025) {
          b.vel.y = 13.5;
          b.onGround = false;
        }

        b.pos.x += b.vel.x * dt;
        b.pos.y += b.vel.y * dt;
        b.pos.z += b.vel.z * dt;

        const rad = b.isBoss ? 1.15 : 0.9;
        const h = b.isBoss ? 2.8 : 2.3;
        this._resolveEntityCollisions(b.pos, b.vel, rad, h, b);

        b.mesh.position.copy(b.pos);
        b.mesh.rotation.y = Math.atan2(b.dir.x, b.dir.z);
        const swing = Math.sin(elapsed * 13 + i) * 0.65;
        b.armL.rotation.x = -0.35 + swing;
        b.armR.rotation.x = -0.35 - swing;

        const fullDist = b.pos.distanceTo(pPos);
        const reach = b.isBoss ? this.physics.tagDistance + 0.7 : this.physics.tagDistance;
        if (fullDist <= reach && b.tagCooldown <= 0) {
          this._handleTagBot(b);
        }
      }
    },

    _handleTagBot(bot) {
      bot.tagCooldown = 3.5;
      this.player.sessionTags += 1;

      const spread = this.config.mapId === "forest_2" ? 260 : 85;
      const angle = Math.random() * Math.PI * 2;
      bot.pos.set(Math.cos(angle) * spread, 4, Math.sin(angle) * spread);
      bot.vel.set(0, 0, 0);

      const baseTagReward = typeof window.getGTagBaseReward === "function"
        ? window.getGTagBaseReward()
        : (window.gameState && window.gameState.gtagTagReward ? window.gameState.gtagTagReward : 100);

      const earned = baseTagReward * this.config.rewardMult;
      this.player.sessionEarned += earned;

      if (window.gameState) {
        window.gameState.money = (window.gameState.money || 0) + earned;
        if (typeof window.gameState.totalGTagTags === "number") {
          window.gameState.totalGTagTags += 1;
        }

        if (bot.isBoss) {
          window.gameState.money *= 1.5;
          this._showToast(`🔥 БОСС ${bot.name} ПОЙМАН! Баланс умножен на ×1.5!`, "#ff2a55");
        } else {
          const fmt = window.formatNumber ? window.formatNumber(earned) : Math.floor(earned);
          this._showToast(`🦍 Тег: ${bot.name} (+$${fmt})`, "#4ade80");
        }

        if (typeof window.updateUI === "function") window.updateUI();
        if (typeof window.saveGame === "function") window.saveGame();
      }

      this._updateHUD();
      this._updateScoreboard();
    },

    _updateBugs(dt, elapsed) {
      const half = this.config.mapSize / 2 - 4;

      for (let i = 0; i < this.bugs.length; i++) {
        const bug = this.bugs[i];
        bug.pos.addScaledVector(bug.vel, dt);

        if (bug.pos.y < 2.2) { bug.pos.y = 2.2; bug.vel.y = Math.abs(bug.vel.y); }
        else if (bug.pos.y > 24) { bug.pos.y = 24; bug.vel.y = -Math.abs(bug.vel.y); }

        if (bug.pos.x < -half) { bug.pos.x = -half; bug.vel.x = Math.abs(bug.vel.x); }
        if (bug.pos.x > half)  { bug.pos.x = half;  bug.vel.x = -Math.abs(bug.vel.x); }
        if (bug.pos.z < -half) { bug.pos.z = -half; bug.vel.z = Math.abs(bug.vel.z); }
        if (bug.pos.z > half)  { bug.pos.z = half;  bug.vel.z = -Math.abs(bug.vel.z); }

        for (let j = 0; j < this.colliders.length; j++) {
          const c = this.colliders[j];
          if (
            bug.pos.x + bug.radius > c.minX && bug.pos.x - bug.radius < c.maxX &&
            bug.pos.y + bug.radius > c.minY && bug.pos.y - bug.radius < c.maxY &&
            bug.pos.z + bug.radius > c.minZ && bug.pos.z - bug.radius < c.maxZ
          ) {
            const penX = Math.min(Math.abs(bug.pos.x - c.minX), Math.abs(bug.pos.x - c.maxX));
            const penY = Math.min(Math.abs(bug.pos.y - c.minY), Math.abs(bug.pos.y - c.maxY));
            const penZ = Math.min(Math.abs(bug.pos.z - c.minZ), Math.abs(bug.pos.z - c.maxZ));

            if (penX < penY && penX < penZ) {
              bug.vel.x = -bug.vel.x;
              bug.pos.x += Math.sign(bug.vel.x) * 0.5;
            } else if (penY < penX && penY < penZ) {
              bug.vel.y = -bug.vel.y;
              bug.pos.y += Math.sign(bug.vel.y) * 0.5;
            } else {
              bug.vel.z = -bug.vel.z;
              bug.pos.z += Math.sign(bug.vel.z) * 0.5;
            }
            break;
          }
        }

        bug.mesh.position.copy(bug.pos);
        bug.mesh.rotation.y = Math.atan2(bug.vel.x, bug.vel.z);
        const flap = Math.sin(elapsed * 28 + i) * 0.6;
        bug.wingL.rotation.x = flap;
        bug.wingR.rotation.x = -flap;
      }
    },

    _updateDynamics(dt, elapsed) {
      for (let i = 0; i < this.dynamicMeshes.length; i++) {
        const item = this.dynamicMeshes[i];
        if (item.type === "siren") {
          item.mesh.rotation.y += dt * 2.2;
        } else if (item.type === "fire") {
          const pulse = 0.9 + Math.sin(elapsed * 14) * 0.18;
          item.flame.scale.set(pulse, 0.85 + Math.cos(elapsed * 17) * 0.25, pulse);
          item.light.intensity = 2.0 + Math.sin(elapsed * 19) * 0.45;
        } else if (item.type === "speakers") {
          const beat = 1.0 + Math.abs(Math.sin(elapsed * 7)) * 0.22;
          item.objects[0].scale.set(1, beat, beat);
          item.objects[1].scale.set(1, beat, beat);
        }
      }
    },

    _loop() {
      if (!this.active) return;
      this.animId = requestAnimationFrame(() => this._loop());

      const dt = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;

      this._updatePlayer(dt);
      this._updateBots(dt, elapsed);
      this._updateBugs(dt, elapsed);
      this._updateDynamics(dt, elapsed);

      this.renderer.render(this.scene, this.camera);
    },

    _bindEvents() {
      this._onKeyDown = (e) => {
        if (e.code === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          this.stop();
          return;
        }
        this.keys[e.code] = true;

        if (e.code === "Space") {
          if (this.player.onGround) {
            this.player.vel.y = this.physics.jumpVelocity;
            this.player.onGround = false;
          } else if (this.player.onWall) {
            this.player.vel.y = this.physics.wallClimbForce;
            this.player.vel.x += this.player.wallNormal.x * 11.5;
            this.player.vel.z += this.player.wallNormal.z * 11.5;
            this.player.onWall = false;
          }
        }
      };

      this._onKeyUp = (e) => {
        this.keys[e.code] = false;
      };

      this._onMouseMove = (e) => {
        if (!this.active) return;
        if (document.pointerLockElement === this.renderer.domElement) {
          const sens = 0.0022;
          this.player.yaw -= e.movementX * sens;
          this.player.pitch -= e.movementY * sens;
          const maxPitch = Math.PI / 2 - 0.05;
          this.player.pitch = Math.max(-maxPitch, Math.min(maxPitch, this.player.pitch));
        }
      };

      this._onCanvasClick = () => {
        if (this.active && document.pointerLockElement !== this.renderer.domElement) {
          this.renderer.domElement.requestPointerLock();
        }
      };

      this._onResize = () => {
        if (!this.active || !this.renderer || !this.camera) return;
        this.camera.aspect = window.innerWidth / window.innerHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(window.innerWidth, window.innerHeight);
      };

      window.addEventListener("keydown", this._onKeyDown, true);
      window.addEventListener("keyup", this._onKeyUp, true);
      window.addEventListener("mousemove", this._onMouseMove);
      window.addEventListener("resize", this._onResize);
      this.renderer.domElement.addEventListener("click", this._onCanvasClick);
    },

    _unbindEvents() {
      window.removeEventListener("keydown", this._onKeyDown, true);
      window.removeEventListener("keyup", this._onKeyUp, true);
      window.removeEventListener("mousemove", this._onMouseMove);
      window.removeEventListener("resize", this._onResize);
      if (this.renderer && this.renderer.domElement) {
        this.renderer.domElement.removeEventListener("click", this._onCanvasClick);
      }
    }
  };

  window.ForestOverhaul = ForestOverhaul;
  window.startGTag3D = function (options) {
    ForestOverhaul.start(options);
  };
})();
