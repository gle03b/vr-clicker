/**
 * VR Clicker & ГТаг — Forest Map Overhaul (Часть 1 из 3: Ядро, совместимость, персонажи и деревья)
 * Полностью автономный модуль на Three.js без упоминания сторонних брендов.
 */
(function (global) {
  "use strict";

  const GTagCore = {
    version: "1.0-part1",
    isRunning: false,
    mode: "forest", // "forest" | "forest2"
    scene: null,
    camera: null,
    renderer: null,
    clock: null,
    rafId: null,
    container: null,
    hudEl: null,
    colliders: [],
    dynamicEntities: [],
    bots: [],
    player: {
      pos: null,
      vel: null,
      yaw: 0,
      pitch: 0,
      onGround: false,
      radius: 0.55,
      height: 1.75,
      speed: 20.0,
      jumpForce: 14.5,
      gravity: 34.0,
      isTagger: false,
      swingTimer: 0,
      tagCooldown: 0,
      firstPersonRig: null,
      leftArm: null,
      rightArm: null
    },
    keys: {},
    pointerLocked: false
  };

  function createPixelTexture(type, baseColorHex) {
    const canvas = document.createElement("canvas");
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext("2d");

    const base = new THREE.Color(baseColorHex || 0x2b2d30);
    const r0 = Math.floor(base.r * 255);
    const g0 = Math.floor(base.g * 255);
    const b0 = Math.floor(base.b * 255);

    for (let y = 0; y < 16; y++) {
      for (let x = 0; x < 16; x++) {
        const noise = ((x * 37 + y * 17) % 19) - 9;
        const r = Math.max(0, Math.min(255, r0 + noise));
        const g = Math.max(0, Math.min(255, g0 + noise));
        const b = Math.max(0, Math.min(255, b0 + noise));
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(x, y, 1, 1);
      }
    }

    if (type === "chest") {
      for (let y = 2; y < 14; y++) {
        for (let x = 3; x < 13; x++) {
          const shade = 148 + (((x * 13 + y * 29) % 40) - 20);
          ctx.fillStyle = `rgb(${shade},${shade},${shade + 4})`;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    } else if (type === "face") {
      // Светло-серая пиксельная маска лица с большими глазами и ноздрями
      ctx.fillStyle = "#9da3aa";
      ctx.fillRect(3, 3, 10, 10);
      ctx.fillStyle = "#b5bbc2";
      ctx.fillRect(4, 4, 8, 8);
      // Глаза
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(4, 4, 3, 3);
      ctx.fillRect(9, 4, 3, 3);
      ctx.fillStyle = "#111315";
      ctx.fillRect(5, 5, 2, 2);
      ctx.fillRect(10, 5, 2, 2);
      // Ноздри и рот
      ctx.fillStyle = "#3a3e42";
      ctx.fillRect(6, 9, 1, 1);
      ctx.fillRect(9, 9, 1, 1);
      ctx.fillRect(5, 11, 6, 1);
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    return tex;
  }

  function createBotHat(hatIndex, accentColor) {
    const hatGroup = new THREE.Group();
    const matPrimary = new THREE.MeshStandardMaterial({
      color: accentColor,
      roughness: 0.6,
      flatShading: true
    });
    const matDark = new THREE.MeshStandardMaterial({
      color: 0x1c1e22,
      roughness: 0.7,
      flatShading: true
    });

    switch (hatIndex % 5) {
      case 0: {
        // Цилиндр
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.06, 8), matDark);
        const top = new THREE.Mesh(new THREE.CylinderGeometry(0.30, 0.32, 0.42, 8), matDark);
        const band = new THREE.Mesh(new THREE.CylinderGeometry(0.325, 0.325, 0.08, 8), matPrimary);
        top.position.y = 0.22;
        band.position.y = 0.08;
        hatGroup.add(brim, top, band);
        break;
      }
      case 1: {
        // Кепка с козырьком
        const dome = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), matPrimary);
        const visor = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.28), matDark);
        visor.position.set(0, 0.02, 0.30);
        hatGroup.add(dome, visor);
        break;
      }
      case 2: {
        // Золотая корона
        const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.31, 0.16, 6), new THREE.MeshStandardMaterial({ color: 0xffc82c, roughness: 0.35, flatShading: true }));
        base.position.y = 0.08;
        hatGroup.add(base);
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          const spike = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 4), new THREE.MeshStandardMaterial({ color: 0xffe066, flatShading: true }));
          spike.position.set(Math.cos(a) * 0.28, 0.22, Math.sin(a) * 0.28);
          hatGroup.add(spike);
        }
        break;
      }
      case 3: {
        // Ковбойская шляпа
        const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.05, 8), matPrimary);
        const crown = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.48), matPrimary);
        crown.position.y = 0.15;
        hatGroup.add(brim, crown);
        break;
      }
      default: {
        // Ушанка / шлем-шапка
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.32, 0.64), matPrimary);
        const earL = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.24), matDark);
        const earR = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.34, 0.24), matDark);
        cap.position.y = 0.12;
        earL.position.set(-0.34, -0.02, 0);
        earR.position.set(0.34, -0.02, 0);
        hatGroup.add(cap, earL, earR);
        break;
      }
    }
    return hatGroup;
  }

  /**
   * Сборка персонажа: гранёный торс, светло-серая пиксельная грудка,
   * голова с ушами и пиксельным лицом, длинные ломаные руки с 3 растопыренными пальцами, без ног.
   */
  function buildCharacterMesh(options) {
    const opts = options || {};
    const furColor = opts.furColor || 0x26282c;
    const isLavaBoss = !!opts.isLavaBoss;
    const root = new THREE.Group();

    const bodyTex = createPixelTexture("fur", furColor);
    const chestTex = createPixelTexture("chest", furColor);
    const faceTex = createPixelTexture("face", furColor);

    const furMat = new THREE.MeshStandardMaterial({
      map: bodyTex,
      color: isLavaBoss ? 0xff4500 : 0xffffff,
      emissive: isLavaBoss ? 0xaa1800 : 0x000000,
      emissiveIntensity: isLavaBoss ? 0.65 : 0,
      roughness: 0.78,
      flatShading: true
    });

    const chestMat = new THREE.MeshStandardMaterial({
      map: chestTex,
      emissive: isLavaBoss ? 0xff6a00 : 0x000000,
      emissiveIntensity: isLavaBoss ? 0.45 : 0,
      roughness: 0.75,
      flatShading: true
    });

    const faceMat = new THREE.MeshStandardMaterial({
      map: faceTex,
      emissive: isLavaBoss ? 0xff3300 : 0x000000,
      emissiveIntensity: isLavaBoss ? 0.4 : 0,
      roughness: 0.7,
      flatShading: true
    });

    // Гранёный торс (сужается книзу, ноги отсутствуют)
    const torsoGeo = new THREE.CylinderGeometry(0.46, 0.34, 0.92, 6);
    const torso = new THREE.Mesh(torsoGeo, furMat);
    torso.position.y = 0.95;
    torso.castShadow = true;
    root.add(torso);

    // Светло-серая пиксельная грудка
    const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.64, 0.14), chestMat);
    chestPlate.position.set(0, 0.98, 0.32);
    root.add(chestPlate);

    // Голова с ушами и пиксельным лицом
    const headGroup = new THREE.Group();
    headGroup.position.set(0, 1.62, 0.04);

    const cranium = new THREE.Mesh(new THREE.DodecahedronGeometry(0.36, 0), furMat);
    headGroup.add(cranium);

    const faceFront = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 0.12), faceMat);
    faceFront.position.set(0, -0.02, 0.28);
    headGroup.add(faceFront);

    const earGeo = new THREE.BoxGeometry(0.12, 0.18, 0.10);
    const earL = new THREE.Mesh(earGeo, furMat);
    const earR = new THREE.Mesh(earGeo, furMat);
    earL.position.set(-0.36, 0.02, 0);
    earR.position.set(0.36, 0.02, 0);
    headGroup.add(earL, earR);

    if (typeof opts.hatIndex === "number") {
      const hat = createBotHat(opts.hatIndex, opts.hatColor || 0x3b82f6);
      hat.position.set(0, 0.30, 0);
      headGroup.add(hat);
    }

    root.add(headGroup);

    // Длинные ломаные руки (плечо + предплечье + кисть с 3 растопыренными пальцами)
    function createBrokenArm(side) {
      const shoulderPivot = new THREE.Group();
      shoulderPivot.position.set(side * 0.52, 1.32, 0.02);

      const upperArm = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.13, 0.66, 5), furMat);
      upperArm.position.set(side * 0.10, -0.30, 0.06);
      upperArm.rotation.z = side * 0.22;
      upperArm.rotation.x = -0.18;
      shoulderPivot.add(upperArm);

      const elbowPivot = new THREE.Group();
      elbowPivot.position.set(side * 0.18, -0.60, 0.12);

      const foreArm = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.11, 0.72, 5), furMat);
      foreArm.position.set(side * 0.04, -0.34, 0.14);
      foreArm.rotation.x = -0.36;
      foreArm.rotation.z = -side * 0.10;
      elbowPivot.add(foreArm);

      // Кисть с 3 растопыренными пальцами
      const handGroup = new THREE.Group();
      handGroup.position.set(side * 0.06, -0.70, 0.26);

      const palm = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.18, 0.14), furMat);
      handGroup.add(palm);

      const fingerAngles = [-0.42, 0.0, 0.42];
      for (let i = 0; i < 3; i++) {
        const finger = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.22, 0.055), furMat);
        finger.position.set((i - 1) * 0.075, -0.15, 0.03);
        finger.rotation.z = fingerAngles[i];
        finger.rotation.x = -0.25;
        handGroup.add(finger);
      }

      elbowPivot.add(handGroup);
      shoulderPivot.add(elbowPivot);
      return { shoulderPivot, elbowPivot, handGroup };
    }

    const leftArm = createBrokenArm(-1);
    const rightArm = createBrokenArm(1);
    root.add(leftArm.shoulderPivot, rightArm.shoulderPivot);

    return {
      root,
      torso,
      headGroup,
      leftArm,
      rightArm
    };
  }

  /**
   * Деревья: конусные стволы без нижних выступов, ступенчатые ветки с коллизиями для паркура,
   * 4 вида листвы (тёмно-зелёная, розовая сакура, осенняя красная, голые ветки).
   */
  function buildParkourTree(scene, colliders, x, y, z, foliageType, scale) {
    const s = scale || 1.0;
    const treeGroup = new THREE.Group();
    treeGroup.position.set(x, y, z);

    const barkMat = new THREE.MeshStandardMaterial({
      color: 0x4a3321,
      roughness: 0.92,
      flatShading: true
    });

    const trunkHeight = 14.5 * s;
    const trunkBottomR = 1.05 * s;
    const trunkTopR = 0.28 * s;

    // Конусный ствол строго без нижних выступов
    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(trunkTopR, trunkBottomR, trunkHeight, 7),
      barkMat
    );
    trunk.position.y = trunkHeight * 0.5;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    treeGroup.add(trunk);

    // Коллизия ствола
    colliders.push({
      type: "cylinder",
      x: x,
      z: z,
      minY: y,
      maxY: y + trunkHeight,
      radius: trunkBottomR * 0.85,
      climbable: true
    });

    const foliageColors = {
      green: 0x1e5c2a,
      sakura: 0xf598b8,
      autumn: 0xc83e1d,
      bare: null
    };
    const leafColor = foliageColors[foliageType] !== undefined ? foliageColors[foliageType] : foliageColors.green;
    const leafMat = leafColor
      ? new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.8, flatShading: true })
      : null;

    // Ступенчатые ветки с коллизиями для паркура (спиральный подъём)
    const branchCount = 6;
    for (let i = 0; i < branchCount; i++) {
      const ratio = (i + 1) / (branchCount + 1);
      const by = trunkHeight * (0.24 + ratio * 0.68);
      const angle = i * 1.45;
      const bLen = (3.4 - ratio * 1.2) * s;
      const bThick = (0.32 - ratio * 0.10) * s;

      const branchPivot = new THREE.Group();
      branchPivot.position.set(0, by, 0);
      branchPivot.rotation.y = angle;

      // Пологая ступенчатая ветка
      const branchMesh = new THREE.Mesh(
        new THREE.BoxGeometry(bLen, bThick, bThick * 1.35),
        barkMat
      );
      branchMesh.position.set(bLen * 0.5, 0.25 * s, 0);
      branchMesh.rotation.z = 0.14;
      branchPivot.add(branchMesh);

      if (leafMat && i >= 1) {
        const crown = new THREE.Mesh(
          new THREE.DodecahedronGeometry(1.45 * s, 0),
          leafMat
        );
        crown.position.set(bLen * 0.85, 0.75 * s, 0);
        branchPivot.add(crown);
      }

      treeGroup.add(branchPivot);

      // Паркур-коллизия ветки в мировых координатах (набор шаговых платформ вдоль ветки)
      const steps = 3;
      for (let st = 1; st <= steps; st++) {
        const dist = (bLen / steps) * st;
        const wx = x + Math.cos(angle) * dist;
        const wz = z - Math.sin(angle) * dist;
        const wy = y + by + dist * Math.sin(0.14);
        colliders.push({
          type: "box",
          minX: wx - 0.65 * s,
          maxX: wx + 0.65 * s,
          minY: wy - 0.25 * s,
          maxY: wy + 0.28 * s,
          minZ: wz - 0.65 * s,
          maxZ: wz + 0.65 * s,
          climbable: true
        });
      }
    }

    // Верхняя крона дерева
    if (leafMat) {
      const topCrown = new THREE.Mesh(new THREE.DodecahedronGeometry(2.6 * s, 0), leafMat);
      topCrown.position.y = trunkHeight + 0.8 * s;
      treeGroup.add(topCrown);
    }

    scene.add(treeGroup);
    return treeGroup;
  }

  // Экспорт внутренней базы для Частей 2 и 3
  global._GTagInternals = {
    core: GTagCore,
    createPixelTexture,
    buildCharacterMesh,
    buildParkourTree
  };

  // Публичный API для интеграции с app.js
  global.ForestOverhaul = global.ForestOverhaul || {
    start: function (options) {
      if (global._GTagRuntime && typeof global._GTagRuntime.start === "function") {
        return global._GTagRuntime.start(options);
      }
      console.warn("[ForestOverhaul] Загружена Часть 1/3. Ожидается загрузка Части 2 и Части 3 для запуска.");
    },
    stop: function () {
      if (global._GTagRuntime && typeof global._GTagRuntime.stop === "function") {
        return global._GTagRuntime.stop();
      }
    }
  };

  if (typeof global.startGTag3D !== "function") {
    global.startGTag3D = function (mode) {
      global.ForestOverhaul.start({ mode: mode || "forest" });
    };
  }
})(window);
