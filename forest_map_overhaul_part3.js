/**
 * VR Clicker & ГТаг — Forest Map Overhaul (Часть 3 из 3: Forest 2.0 1000x1000, боссы tapo4ek и sane4ek, физика, 12 ботов и рантайм)
 * Полностью автономный модуль на Three.js без упоминания сторонних брендов.
 */
(function (global) {
  "use strict";

  const internals = global._GTagInternals;
  if (!internals) {
    console.error("[ForestOverhaul] Сначала должен быть подключён forest_map_overhaul_part1.js");
    return;
  }

  const core = internals.core;

  /**
   * Создание 3D-плашки с ником над головой бота или босса
   */
  function createNameTagSprite(nameText, isLavaBoss) {
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 64;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = isLavaBoss ? "rgba(40, 0, 0, 0.78)" : "rgba(15, 23, 42, 0.68)";
    ctx.fillRect(16, 12, 224, 40);

    if (isLavaBoss) {
      ctx.strokeStyle = "#ff2a2a";
      ctx.lineWidth = 4;
      ctx.strokeRect(16, 12, 224, 40);
      ctx.shadowColor = "#ff0000";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#ff3333";
      ctx.font = "bold 28px monospace";
    } else {
      ctx.fillStyle = "#f8fafc";
      ctx.font = "bold 22px monospace";
    }

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(nameText, 128, 33);

    const tex = new THREE.CanvasTexture(canvas);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
    const sprite = new THREE.Sprite(mat);
    sprite.scale.set(2.4, 0.6, 1);
    return sprite;
  }

  /**
   * Сборка карты Forest 2.0 (1000x1000) с наградами x2.5 и лавовыми зонами
   */
  internals.buildForest2Map = function (scene, colliders, dynamicEntities) {
    const mapHalfSize = 500; // 1000 x 1000

    scene.background = new THREE.Color(0x1f1218);
    scene.fog = new THREE.FogExp2(0x2a141c, 0.0028);

    const hemi = new THREE.HemisphereLight(0xffedd5, 0x451a03, 1.0);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xff7b39, 1.25);
    sun.position.set(120, 180, 90);
    scene.add(sun);

    // Земля 1000x1000
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x2f4f24, roughness: 0.9, flatShading: true });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1000, 1000, 32, 32), groundMat);
    ground.rotation.x = -Math.PI * 0.5;
    scene.add(ground);

    // Внешние вулканически-скальные стены 1000x1000
    const cliffMat = new THREE.MeshStandardMaterial({ color: 0x3f2e2b, roughness: 0.95, flatShading: true });
    const wh = 42;
    const wt = 10;
    const addWall = (x, y, z, w, h, d) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), cliffMat);
      m.position.set(x, y, z);
      scene.add(m);
      colliders.push({
        type: "box",
        minX: x - w * 0.5, maxX: x + w * 0.5,
        minY: y - h * 0.5, maxY: y + h * 0.5,
        minZ: z - d * 0.5, maxZ: z + d * 0.5,
        climbable: true
      });
    };
    addWall(0, wh * 0.5, -mapHalfSize - wt * 0.5, 1000 + wt * 2, wh, wt);
    addWall(0, wh * 0.5, mapHalfSize + wt * 0.5, 1000 + wt * 2, wh, wt);
    addWall(-mapHalfSize - wt * 0.5, wh * 0.5, 0, wt, wh, 1000);
    addWall(mapHalfSize + wt * 0.5, wh * 0.5, 0, wt, wh, 1000);

    // Декоративные лавовые трещины / озера на земле
    const lavaMat = new THREE.MeshBasicMaterial({ color: 0xff3b00 });
    for (let i = 0; i < 24; i++) {
      const lx = ((i * 173) % 820) - 410;
      const lz = ((i * 293) % 820) - 410;
      if (Math.hypot(lx, lz) < 35) continue;
      const pool = new THREE.Mesh(new THREE.CylinderGeometry(8 + (i % 7) * 2, 9 + (i % 7) * 2, 0.12, 8), lavaMat);
      pool.position.set(lx, 0.06, lz);
      scene.add(pool);
    }

    // Расставляем гигантские паркур-деревья и скальные башни по всему миру 1000x1000
    const foliageTypes = ["green", "sakura", "autumn", "bare"];
    for (let i = 0; i < 65; i++) {
      const angle = i * 2.39996;
      const dist = 28 + (i / 65) * 430;
      const tx = Math.cos(angle) * dist;
      const tz = Math.sin(angle) * dist;
      const fType = foliageTypes[i % foliageTypes.length];
      internals.buildParkourTree(scene, colliders, tx, 0, tz, fType, 1.35 + (i % 3) * 0.25);
    }

    // Двойные паркур-стены в Forest 2.0
    addWall(35, 12, 0, 2, 24, 18);
    addWall(41, 12, 0, 2, 24, 18);

    return {
      spawnPos: new THREE.Vector3(0, 0.5, 0),
      mapHalfSize: mapHalfSize
    };
  };

  /**
   * Руки игрока от 1-го лица с анимацией удара по ЛКМ
   */
  function buildFirstPersonHands(camera) {
    const rig = new THREE.Group();
    const furTex = internals.createPixelTexture("fur", 0x26282c);
    const armMat = new THREE.MeshStandardMaterial({
      map: furTex,
      roughness: 0.75,
      flatShading: true
    });

    function makeFPArm(side) {
      const pivot = new THREE.Group();
      pivot.position.set(side * 0.42, -0.34, -0.45);

      const foreArm = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 0.55, 5), armMat);
      foreArm.rotation.x = Math.PI * 0.42;
      foreArm.rotation.z = -side * 0.15;
      foreArm.position.set(0, -0.02, -0.18);
      pivot.add(foreArm);

      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.14), armMat);
      palm.position.set(-side * 0.03, 0.02, -0.44);
      pivot.add(palm);

      // 3 растопыренных пальца на руке от 1-го лица
      for (let f = 0; f < 3; f++) {
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.035, 0.14), armMat);
        finger.position.set(-side * 0.03 + (f - 1) * 0.05, 0.02, -0.54);
        finger.rotation.y = (f - 1) * -0.28;
        pivot.add(finger);
      }

      rig.add(pivot);
      return pivot;
    }

    const leftArm = makeFPArm(-1);
    const rightArm = makeFPArm(1);
    camera.add(rig);

    core.player.firstPersonRig = rig;
    core.player.leftArm = leftArm;
    core.player.rightArm = rightArm;
  }

  /**
   * Спавн 12 умных ботов (wall-climb и wall-run) + 2 огненно-лавовых босса на Forest 2.0
   */
  function spawnBotsAndBosses(scene, mode, mapHalfSize) {
    core.bots = [];
    const botNames = [
      "MonkePro", "KiberKot", "BananV2", "ShadowTag",
      "PixelRunner", "LavaJumper", "TreeKing", "FastPaw",
      "NeonFur", "StumpMaster", "SkyClimber", "GTagNinja"
    ];
    const furColors = [
      0x26282c, 0x3b82f6, 0x10b981, 0xf59e0b,
      0x8b5cf6, 0xec4899, 0x06b6d4, 0x84cc16,
      0xf97316, 0x6366f1, 0x14b8a6, 0xe11d48
    ];
    const hatColors = [0xef4444, 0x3b82f6, 0xeab308, 0x22c55e, 0xa855f7];

    // 12 умных ботов
    for (let i = 0; i < 12; i++) {
      const charObj = internals.buildCharacterMesh({
        furColor: furColors[i % furColors.length],
        hatIndex: i % 5,
        hatColor: hatColors[i % hatColors.length],
        isLavaBoss: false
      });

      const angle = (i / 12) * Math.PI * 2;
      const dist = mode === "forest2" ? 35 + (i % 4) * 25 : 10 + (i % 3) * 6;
      const bx = Math.cos(angle) * dist;
      const bz = Math.sin(angle) * dist;

      charObj.root.position.set(bx, 0.2, bz);
      const nameTag = createNameTagSprite(botNames[i], false);
      nameTag.position.set(0, 2.35, 0);
      charObj.root.add(nameTag);
      scene.add(charObj.root);

      core.bots.push({
        id: "bot_" + i,
        name: botNames[i],
        isLavaBoss: false,
        meshObj: charObj,
        pos: charObj.root.position,
        vel: new THREE.Vector3(),
        onGround: false,
        speed: 14.5 + (i % 4) * 1.1,
        jumpForce: 13.8,
        dirAngle: angle,
        decisionTimer: (i * 0.35) % 2.0,
        taggedCooldown: 0,
        wallClimbTimer: 0
      });
    }

    // На карте Forest 2.0 добавляем 2 быстрых огненно-лавовых боссов: tapo4ek и sane4ek
    if (mode === "forest2") {
      const bosses = [
        { name: "tapo4ek", x: 48, z: 32, angle: 0.8 },
        { name: "sane4ek", x: -52, z: -38, angle: 3.9 }
      ];

      bosses.forEach((bCfg, idx) => {
        const bossObj = internals.buildCharacterMesh({
          furColor: 0xff3300,
          hatIndex: 2, // Корона
          hatColor: 0xffaa00,
          isLavaBoss: true
        });
        bossObj.root.scale.set(1.25, 1.25, 1.25);
        bossObj.root.position.set(bCfg.x, 0.2, bCfg.z);

        const bossLight = new THREE.PointLight(0xff3b00, 2.2, 18);
        bossLight.position.set(0, 1.6, 0);
        bossObj.root.add(bossLight);

        const nameTag = createNameTagSprite(bCfg.name, true);
        nameTag.position.set(0, 2.55, 0);
        nameTag.scale.set(3.2, 0.8, 1);
        bossObj.root.add(nameTag);

        scene.add(bossObj.root);

        core.bots.push({
          id: "boss_" + idx,
          name: bCfg.name,
          isLavaBoss: true,
          meshObj: bossObj,
          pos: bossObj.root.position,
          vel: new THREE.Vector3(),
          onGround: false,
          speed: 22.5, // Быстрые огненно-лавовые боссы
          jumpForce: 15.5,
          dirAngle: bCfg.angle,
          decisionTimer: 0.5,
          taggedCooldown: 0,
          wallClimbTimer: 0
        });
      });
    }
  }

  /**
   * Физика столкновений и поддержка wall-climb / wall-run (строго без bhop)
   */
  function resolveEntityPhysics(entity, dt, mapHalfSize, isPlayer) {
    const p = entity.pos;
    const v = entity.vel;
    const radius = isPlayer ? core.player.radius : 0.55;
    const height = isPlayer ? core.player.height : 1.8;

    // Гравитация
    v.y -= core.player.gravity * dt;

    let touchingClimbableWall = false;

    // Шаг по X
    p.x += v.x * dt;
    for (let i = 0; i < core.colliders.length; i++) {
      const c = core.colliders[i];
      if (c.type === "box") {
        if (p.y + height > c.minY + 0.05 && p.y < c.maxY - 0.05 &&
            p.z + radius > c.minZ && p.z - radius < c.maxZ) {
          if (p.x + radius > c.minX && p.x - radius < c.maxX) {
            if (v.x > 0) p.x = c.minX - radius;
            else if (v.x < 0) p.x = c.maxX + radius;
            v.x = 0;
            if (c.climbable) touchingClimbableWall = true;
          }
        }
      } else if (c.type === "cylinder") {
        if (p.y + height > c.minY + 0.05 && p.y < c.maxY - 0.05) {
          const dx = p.x - c.x;
          const dz = p.z - c.z;
          const dist = Math.hypot(dx, dz);
          const minDist = c.radius + radius;
          if (dist < minDist && dist > 0.0001) {
            const nx = dx / dist;
            const nz = dz / dist;
            p.x = c.x + nx * minDist;
            p.z = c.z + nz * minDist;
            if (c.climbable) touchingClimbableWall = true;
          }
        }
      }
    }

    // Шаг по Z
    p.z += v.z * dt;
    for (let i = 0; i < core.colliders.length; i++) {
      const c = core.colliders[i];
      if (c.type === "box") {
        if (p.y + height > c.minY + 0.05 && p.y < c.maxY - 0.05 &&
            p.x + radius > c.minX && p.x - radius < c.maxX) {
          if (p.z + radius > c.minZ && p.z - radius < c.maxZ) {
            if (v.z > 0) p.z = c.minZ - radius;
            else if (v.z < 0) p.z = c.maxZ + radius;
            v.z = 0;
            if (c.climbable) touchingClimbableWall = true;
          }
        }
      }
    }

    // Ограничение периметра карты
    const limit = mapHalfSize - radius - 0.2;
    if (p.x < -limit) { p.x = -limit; v.x = 0; touchingClimbableWall = true; }
    if (p.x > limit) { p.x = limit; v.x = 0; touchingClimbableWall = true; }
    if (p.z < -limit) { p.z = -limit; v.z = 0; touchingClimbableWall = true; }
    if (p.z > limit) { p.z = limit; v.z = 0; touchingClimbableWall = true; }

    // Шаг по Y (пол и верхние грани платформ/веток)
    entity.onGround = false;
    p.y += v.y * dt;

    if (p.y <= 0) {
      p.y = 0;
      v.y = 0;
      entity.onGround = true;
    }

    for (let i = 0; i < core.colliders.length; i++) {
      const c = core.colliders[i];
      if (c.type === "box") {
        if (p.x + radius > c.minX && p.x - radius < c.maxX &&
            p.z + radius > c.minZ && p.z - radius < c.maxZ) {
          // Приземление сверху
          if (v.y <= 0 && p.y <= c.maxY && p.y >= c.maxY - 0.85) {
            p.y = c.maxY;
            v.y = 0;
            entity.onGround = true;
          } else if (v.y > 0 && p.y + height >= c.minY && p.y < c.minY) {
            p.y = c.minY - height;
            v.y = 0;
          }
        }
      }
    }

    // Wall-run / wall-climb замедление падения при касании стены в движении
    if (!entity.onGround && touchingClimbableWall && v.y < -2.5) {
      v.y = -2.5;
    }

    return touchingClimbableWall;
  }

  /**
   * Начисление наград в VR Clicker через функции app.js
   */
  function grantTagReward(isBoss) {
    let baseReward = 25;
    if (typeof global.getGTagBaseReward === "function") {
      const val = Number(global.getGTagBaseReward());
      if (!Number.isNaN(val) && val > 0) baseReward = val;
    }

    // На карте Forest 2.0 награда x2.5
    const mapMult = core.mode === "forest2" ? 2.5 : 1.0;
    const earned = Math.round(baseReward * mapMult);

    // Поиск и пополнение баланса в app.js / window.gameState / localStorage
    const stateObj = global.gameState || global.state || global.playerData || null;
    if (stateObj && typeof stateObj === "object") {
      const keys = ["bananas", "coins", "balance", "clicks", "money", "score"];
      for (let i = 0; i < keys.length; i++) {
        const k = keys[i];
        if (typeof stateObj[k] === "number") {
          stateObj[k] += earned;
          if (isBoss) {
            stateObj[k] = Math.round(stateObj[k] * 1.5);
          }
          break;
        }
      }
    } else if (typeof global.bananas === "number") {
      global.bananas += earned;
      if (isBoss) global.bananas = Math.round(global.bananas * 1.5);
    } else if (typeof global.coins === "number") {
      global.coins += earned;
      if (isBoss) global.coins = Math.round(global.coins * 1.5);
    }

    if (typeof global.updateUI === "function") {
      try { global.updateUI(); } catch (e) {}
    }
    if (typeof global.saveGame === "function") {
      try { global.saveGame(); } catch (e) {}
    }

    return earned;
  }

  /**
   * Обработка удара и тега строго по ЛКМ
   */
  function performLeftClickTag() {
    if (!core.isRunning) return;
    core.player.swingTimer = 0.26;
    if (core.player.tagCooldown > 0) return;

    const forward = new THREE.Vector3(0, 0, -1).applyEuler(new THREE.Euler(core.player.pitch, core.player.yaw, 0, "YXZ"));
    const eyePos = core.player.pos.clone().add(new THREE.Vector3(0, 1.55, 0));

    let bestTarget = null;
    let bestDist = 3.8; // Дистанция удара длинной рукой

    for (let i = 0; i < core.bots.length; i++) {
      const bot = core.bots[i];
      if (bot.taggedCooldown > 0) continue;

      const botCenter = bot.pos.clone().add(new THREE.Vector3(0, 1.1, 0));
      const toBot = botCenter.clone().sub(eyePos);
      const dist = toBot.length();

      if (dist <= bestDist) {
        toBot.normalize();
        const dot = forward.dot(toBot);
        if (dot > 0.55) {
          bestDist = dist;
          bestTarget = bot;
        }
      }
    }

    if (bestTarget) {
      core.player.tagCooldown = 0.35;
      bestTarget.taggedCooldown = 4.0;

      // Отбрасывание бота при теге
      const pushDir = bestTarget.pos.clone().sub(core.player.pos).setY(0).normalize();
      bestTarget.vel.x = pushDir.x * 16;
      bestTarget.vel.z = pushDir.z * 16;
      bestTarget.vel.y = 8.5;

      const earned = grantTagReward(bestTarget.isLavaBoss);
      showHudToast(
        bestTarget.isLavaBoss
          ? `БОСС ${bestTarget.name} ПОЙМАН! +${earned} и БАЛАНС ×1.5!`
          : `ТЕГ: ${bestTarget.name}! +${earned}`
      );
    }
  }

  let toastTimeout = null;
  function showHudToast(msg) {
    if (!core.hudEl) return;
    const toast = core.hudEl.querySelector("#gtag-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.style.opacity = "1";
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      if (toast) toast.style.opacity = "0";
    }, 2400);
  }

  function createOverlayHUD(container, mode) {
    const hud = document.createElement("div");
    hud.style.cssText = "position:absolute;inset:0;pointer-events:none;font-family:monospace;color:#fff;z-index:10002;";
    hud.innerHTML = `
      <div style="position:absolute;top:14px;left:16px;background:rgba(15,23,42,0.75);padding:10px 14px;border-radius:10px;border:1px solid rgba(56,189,248,0.45);font-size:13px;line-height:1.45;">
        <div style="font-weight:bold;color:#38bdf8;font-size:15px;">VR Clicker & ГТаг — ${mode === "forest2" ? "FOREST 2.0 (×2.5)" : "FOREST"}</div>
        <div>WASD — Бег | Пробел — Прыжок | ЛКМ — Удар / Тег | ESC — Выход</div>
        ${mode === "forest2" ? '<div style="color:#ff4d4d;font-weight:bold;">Боссы: tapo4ek и sane4ek (тег = баланс ×1.5)</div>' : ""}
      </div>
      <div style="position:absolute;top:50%;left:50%;width:8px;height:8px;margin:-4px 0 0 -4px;border-radius:50%;background:rgba(255,255,255,0.85);box-shadow:0 0 6px #000;"></div>
      <div id="gtag-toast" style="position:absolute;top:88px;left:50%;transform:translateX(-50%);background:rgba(22,163,74,0.92);padding:10px 20px;border-radius:10px;font-weight:bold;font-size:16px;opacity:0;transition:opacity 0.25s;box-shadow:0 4px 16px rgba(0,0,0,0.4);"></div>
    `;
    container.appendChild(hud);
    core.hudEl = hud;
  }

  // Обработчики ввода
  function onKeyDown(e) {
    if (!core.isRunning) return;
    // Выход строго по 1 нажатию ESC
    if (e.code === "Escape" || e.key === "Escape") {
      e.preventDefault();
      global.ForestOverhaul.stop();
      return;
    }
    core.keys[e.code] = true;
  }

  function onKeyUp(e) {
    core.keys[e.code] = false;
  }

  function onMouseMove(e) {
    if (!core.isRunning) return;
    if (document.pointerLockElement === core.renderer.domElement || e.buttons === 2) {
      core.player.yaw -= e.movementX * 0.0022;
      core.player.pitch -= e.movementY * 0.0022;
      core.player.pitch = Math.max(-Math.PI * 0.47, Math.min(Math.PI * 0.47, core.player.pitch));
    }
  }

  function onMouseDown(e) {
    if (!core.isRunning) return;
    if (e.button === 0) {
      if (document.pointerLockElement !== core.renderer.domElement && core.renderer.domElement.requestPointerLock) {
        try { core.renderer.domElement.requestPointerLock(); } catch (err) {}
      }
      performLeftClickTag();
    }
  }

  function onResize() {
    if (!core.isRunning || !core.renderer || !core.camera) return;
    core.camera.aspect = window.innerWidth / window.innerHeight;
    core.camera.updateProjectionMatrix();
    core.renderer.setSize(window.innerWidth, window.innerHeight);
  }

  /**
   * Главный игровой цикл
   */
  function animate() {
    if (!core.isRunning) return;
    core.rafId = requestAnimationFrame(animate);

    const dt = Math.min(core.clock.getDelta(), 0.05);
    const elapsed = core.clock.elapsedTime;
    const mapHalfSize = core.mode === "forest2" ? 500 : 36;

    // Управление игроком (скорость 20, прыжок 14.5, строго без bhop)
    const moveForward = (core.keys["KeyW"] ? 1 : 0) - (core.keys["KeyS"] ? 1 : 0);
    const moveRight = (core.keys["KeyD"] ? 1 : 0) - (core.keys["KeyA"] ? 1 : 0);

    const forwardVec = new THREE.Vector3(-Math.sin(core.player.yaw), 0, -Math.cos(core.player.yaw));
    const rightVec = new THREE.Vector3(Math.cos(core.player.yaw), 0, -Math.sin(core.player.yaw));

    const wishDir = new THREE.Vector3()
      .addScaledVector(forwardVec, moveForward)
      .addScaledVector(rightVec, moveRight);

    if (wishDir.lengthSq() > 0) {
      wishDir.normalize();
      // Фиксированная скорость 20 без разгона bhop
      core.player.vel.x = wishDir.x * 20.0;
      core.player.vel.z = wishDir.z * 20.0;
    } else {
      core.player.vel.x = 0;
      core.player.vel.z = 0;
    }

    // Прыжок 14.5 только с опоры (без авто-распрыжки bhop)
    if (core.keys["Space"] && core.player.onGround) {
      core.player.vel.y = 14.5;
      core.player.onGround = false;
      core.keys["Space"] = false; // Сброс зажатия пробела, чтобы исключить bhop
    }

    const touchingWall = resolveEntityPhysics(core.player, dt, mapHalfSize, true);

    // Поддержка wall-climb отталкивания при нажатии пробела у стены
    if (touchingWall && core.keys["Space"] && !core.player.onGround) {
      core.player.vel.y = 11.5;
      core.keys["Space"] = false;
    }

    // Позиция и поворот камеры 1-го лица
    core.camera.position.set(
      core.player.pos.x,
      core.player.pos.y + 1.55,
      core.player.pos.z
    );
    core.camera.rotation.order = "YXZ";
    core.camera.rotation.y = core.player.yaw;
    core.camera.rotation.x = core.player.pitch;

    // Анимация рук от 1-го лица (покачивание при беге + удар по ЛКМ)
    if (core.player.tagCooldown > 0) core.player.tagCooldown -= dt;
    if (core.player.swingTimer > 0) core.player.swingTimer -= dt;

    if (core.player.leftArm && core.player.rightArm) {
      const walkBob = wishDir.lengthSq() > 0 && core.player.onGround ? Math.sin(elapsed * 12) * 0.04 : 0;
      const swingProgress = core.player.swingTimer > 0 ? Math.sin((1 - core.player.swingTimer / 0.26) * Math.PI) : 0;

      core.player.rightArm.position.z = -0.45 - swingProgress * 0.48;
      core.player.rightArm.position.y = -0.34 + walkBob + swingProgress * 0.14;
      core.player.rightArm.rotation.x = swingProgress * 0.45;

      core.player.leftArm.position.z = -0.45;
      core.player.leftArm.position.y = -0.34 - walkBob;
    }

    // Обновление динамических объектов (жуки Даг и Доглина)
    for (let i = 0; i < core.dynamicEntities.length; i++) {
      core.dynamicEntities[i].update(dt, core.colliders, elapsed);
    }

    // ИИ 12 умных ботов (wall-climb, wall-run) + 2 босса
    for (let i = 0; i < core.bots.length; i++) {
      const bot = core.bots[i];
      if (bot.taggedCooldown > 0) bot.taggedCooldown -= dt;

      bot.decisionTimer -= dt;
      const toPlayer = core.player.pos.clone().sub(bot.pos);
      const distToPlayer = toPlayer.length();

      if (bot.decisionTimer <= 0) {
        bot.decisionTimer = 0.7 + Math.random() * 1.1;
        if (distToPlayer < 24) {
          // Убегают от игрока с небольшим манёвром
          const awayAngle = Math.atan2(-toPlayer.x, -toPlayer.z);
          bot.dirAngle = awayAngle + (Math.random() - 0.5) * 0.9;
        } else {
          bot.dirAngle += (Math.random() - 0.5) * 1.8;
        }
      }

      const bx = Math.sin(bot.dirAngle);
      const bz = Math.cos(bot.dirAngle);
      bot.vel.x = bx * bot.speed;
      bot.vel.z = bz * bot.speed;

      const botHitWall = resolveEntityPhysics(bot, dt, mapHalfSize, false);

      // Если бот упёрся в стену или дерево — применяет wall-climb / прыжок на ветки
      if (botHitWall) {
        bot.wallClimbTimer += dt;
        if (bot.wallClimbTimer < 1.35) {
          bot.vel.y = 10.5; // Взбирается по стене (wall-climb)
        } else {
          bot.dirAngle += Math.PI * 0.65;
          bot.wallClimbTimer = 0;
        }
      } else {
        bot.wallClimbTimer = 0;
        if (bot.onGround && Math.random() < 0.025) {
          bot.vel.y = bot.jumpForce;
          bot.onGround = false;
        }
      }

      // Поворот модели бота и взмахи длинными ломаными руками
      bot.meshObj.root.rotation.y = bot.dirAngle;
      const armSwing = Math.sin(elapsed * 11 + i) * 0.65;
      bot.meshObj.leftArm.shoulderPivot.rotation.x = armSwing;
      bot.meshObj.rightArm.shoulderPivot.rotation.x = -armSwing;
    }

    core.renderer.render(core.scene, core.camera);
  }

  /**
   * Запуск и остановка 3D-режима (совместимость с app.js)
   */
  global._GTagRuntime = {
    start: function (options) {
      if (core.isRunning) this.stop();

      const opts = typeof options === "string" ? { mode: options } : (options || {});
      const rawMode = String(opts.mode || opts.map || "forest").toLowerCase();
      core.mode = (rawMode.includes("2") || rawMode === "forest2") ? "forest2" : "forest";

      core.colliders = [];
      core.dynamicEntities = [];
      core.bots = [];
      core.keys = {};

      const container = document.createElement("div");
      container.id = "gtag-overhaul-container";
      container.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;z-index:10000;background:#000;overflow:hidden;";
      document.body.appendChild(container);
      core.container = container;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1200);
      scene.add(camera);

      const renderer = new THREE.WebGLRenderer({ antialias: true });
      renderer.setSize(window.innerWidth, window.innerHeight);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      container.appendChild(renderer.domElement);

      core.scene = scene;
      core.camera = camera;
      core.renderer = renderer;
      core.clock = new THREE.Clock();

      // Сборка выбранной карты (Forest или Forest 2.0)
      const mapData = core.mode === "forest2"
        ? internals.buildForest2Map(scene, core.colliders, core.dynamicEntities)
        : internals.buildClassicForestMap(scene, core.colliders, core.dynamicEntities);

      core.player.pos = mapData.spawnPos.clone();
      core.player.vel = new THREE.Vector3(0, 0, 0);
      core.player.yaw = 0;
      core.player.pitch = 0;
      core.player.onGround = false;

      buildFirstPersonHands(camera);
      spawnBotsAndBosses(scene, core.mode, mapData.mapHalfSize);
      createOverlayHUD(container, core.mode);

      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
      window.addEventListener("mousemove", onMouseMove);
      window.addEventListener("mousedown", onMouseDown);
      window.addEventListener("resize", onResize);

      core.isRunning = true;
      animate();
    },

    stop: function () {
      if (!core.isRunning) return;
      core.isRunning = false;

      if (core.rafId) {
        cancelAnimationFrame(core.rafId);
        core.rafId = null;
      }

      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("resize", onResize);

      if (document.pointerLockElement) {
        try { document.exitPointerLock(); } catch (e) {}
      }

      if (core.renderer) {
        core.renderer.dispose();
        core.renderer = null;
      }

      if (core.container && core.container.parentNode) {
        core.container.parentNode.removeChild(core.container);
      }
      core.container = null;
      core.hudEl = null;
      core.scene = null;
      core.camera = null;

      if (typeof global.updateUI === "function") {
        try { global.updateUI(); } catch (e) {}
      }
    }
  };

  // Перепривязка глобальных методов запуска
  global.ForestOverhaul.start = function (options) {
    return global._GTagRuntime.start(options);
  };
  global.ForestOverhaul.stop = function () {
    return global._GTagRuntime.stop();
  };
  global.startGTag3D = function (mode) {
    return global._GTagRuntime.start({ mode: mode || "forest" });
  };
})(window);
