/**
 * VR Clicker & ГТаг — Forest Map Overhaul (Часть 2 из 3: Карта Forest, постройки, декор и жуки Даг и Доглина)
 * Полностью автономный модуль на Three.js без упоминания сторонних брендов.
 */
(function (global) {
  "use strict";

  const internals = global._GTagInternals;
  if (!internals) {
    console.error("[ForestOverhaul] Сначала должен быть подключён forest_map_overhaul_part1.js");
    return;
  }

  function addBoxCollider(colliders, minX, minY, minZ, maxX, maxY, maxZ, climbable) {
    colliders.push({
      type: "box",
      minX: Math.min(minX, maxX),
      maxX: Math.max(minX, maxX),
      minY: Math.min(minY, maxY),
      maxY: Math.max(minY, maxY),
      minZ: Math.min(minZ, maxZ),
      maxZ: Math.max(minZ, maxZ),
      climbable: !!climbable
    });
  }

  function addMeshWithCollider(parent, colliders, geo, mat, x, y, z, rx, ry, rz, climbable) {
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    if (rx) mesh.rotation.x = rx;
    if (ry) mesh.rotation.y = ry;
    if (rz) mesh.rotation.z = rz;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);

    geo.computeBoundingBox();
    const bb = geo.boundingBox;
    const sx = (bb.max.x - bb.min.x) * 0.5;
    const sy = (bb.max.y - bb.min.y) * 0.5;
    const sz = (bb.max.z - bb.min.z) * 0.5;

    // Если есть поворот по Y на 90 градусов, меняем X и Z полуразмеры
    const rotY = Math.abs(ry || 0) % Math.PI;
    const swapXZ = rotY > 0.7 && rotY < 2.4;
    const hx = swapXZ ? sz : sx;
    const hz = swapXZ ? sx : sz;

    addBoxCollider(colliders, x - hx, y - sy, z - hz, x + hx, y + sy, z + hz, climbable);
    return mesh;
  }

  /**
   * Полый пень (Stump) с чистым интерьером, плоской крышей и трапом сбоку
   */
  function buildHollowStump(scene, colliders, cx, cz) {
    const stumpGroup = new THREE.Group();
    stumpGroup.position.set(cx, 0, cz);

    const barkMat = new THREE.MeshStandardMaterial({ color: 0x4b3422, roughness: 0.9, flatShading: true });
    const innerWoodMat = new THREE.MeshStandardMaterial({ color: 0x7c5838, roughness: 0.85, flatShading: true });

    const height = 7.2;
    const innerR = 4.6;
    const wallThick = 1.2;
    const segments = 12;

    // Кольцо стен с проёмом спереди (в сторону центра карты +Z)
    for (let i = 0; i < segments; i++) {
      const a0 = (i / segments) * Math.PI * 2;
      const a1 = ((i + 1) / segments) * Math.PI * 2;
      const midA = (a0 + a1) * 0.5;

      // Оставляем широкий вход со стороны +Z (угол около PI/2)
      const sinA = Math.sin(midA);
      const cosA = Math.cos(midA);
      if (sinA > 0.72 && Math.abs(cosA) < 0.68) {
        continue;
      }

      const rMid = innerR + wallThick * 0.5;
      const segW = (Math.PI * 2 * rMid) / segments + 0.35;
      const wx = Math.cos(midA) * rMid;
      const wz = Math.sin(midA) * rMid;

      const wall = new THREE.Mesh(new THREE.BoxGeometry(wallThick, height, segW), barkMat);
      wall.position.set(wx, height * 0.5, wz);
      wall.rotation.y = -midA;
      wall.castShadow = true;
      wall.receiveShadow = true;
      stumpGroup.add(wall);

      addBoxCollider(
        colliders,
        cx + wx - 1.1,
        0,
        cz + wz - 1.1,
        cx + wx + 1.1,
        height,
        cz + wz + 1.1,
        true
      );
    }

    // Чистый деревянный пол внутри пня
    const floor = new THREE.Mesh(new THREE.CylinderGeometry(innerR + 0.4, innerR + 0.4, 0.2, 12), innerWoodMat);
    floor.position.y = 0.1;
    floor.receiveShadow = true;
    stumpGroup.add(floor);

    // Плоская крыша пня со спилом (годичные кольца)
    const roofCanvas = document.createElement("canvas");
    roofCanvas.width = 64;
    roofCanvas.height = 64;
    const rctx = roofCanvas.getContext("2d");
    rctx.fillStyle = "#9c744c";
    rctx.fillRect(0, 0, 64, 64);
    rctx.strokeStyle = "#6e4d2e";
    rctx.lineWidth = 2;
    for (let r = 4; r <= 30; r += 4) {
      rctx.beginPath();
      rctx.arc(32, 32, r, 0, Math.PI * 2);
      rctx.stroke();
    }
    const roofTex = new THREE.CanvasTexture(roofCanvas);
    roofTex.magFilter = THREE.NearestFilter;

    const roofMat = new THREE.MeshStandardMaterial({ map: roofTex, roughness: 0.85 });
    const roof = new THREE.Mesh(new THREE.CylinderGeometry(innerR + wallThick, innerR + wallThick, 0.6, 12), roofMat);
    roof.position.y = height + 0.3;
    roof.castShadow = true;
    roof.receiveShadow = true;
    stumpGroup.add(roof);

    addBoxCollider(
      colliders,
      cx - (innerR + wallThick - 0.4),
      height,
      cz - (innerR + wallThick - 0.4),
      cx + (innerR + wallThick - 0.4),
      height + 0.6,
      cz + (innerR + wallThick - 0.4),
      true
    );

    // Пологий трап сбоку для захода на крышу пня (ступенчатый подъём с коллизиями)
    const rampSteps = 14;
    const rampStartX = cx - innerR - wallThick - 6.5;
    const rampEndX = cx - innerR - 0.5;
    const rampZ = cz + 1.2;
    for (let s = 0; s < rampSteps; s++) {
      const t = s / (rampSteps - 1);
      const sx = rampStartX + (rampEndX - rampStartX) * t;
      const sy = 0.25 + (height + 0.35) * t;
      addMeshWithCollider(
        scene,
        colliders,
        new THREE.BoxGeometry(0.95, 0.4, 2.2),
        innerWoodMat,
        sx,
        sy,
        rampZ,
        0,
        0,
        0,
        true
      );
    }

    scene.add(stumpGroup);
  }

  /**
   * Беседка (Gazebo) с 4 столбами, гирляндами, столом, табло и ёлкой
   */
  function buildGazebo(scene, colliders, gx, gz) {
    const gazebo = new THREE.Group();
    gazebo.position.set(gx, 0, gz);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x6b492d, roughness: 0.85, flatShading: true });
    const roofMat = new THREE.MeshStandardMaterial({ color: 0x3b2a1d, roughness: 0.9, flatShading: true });

    // Платформа-пол беседки
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(7.6, 0.35, 7.6), woodMat, gx, 0.175, gz, 0, 0, 0, false);

    // 4 столба
    const postOffsets = [
      [-3.3, -3.3],
      [3.3, -3.3],
      [-3.3, 3.3],
      [3.3, 3.3]
    ];
    postOffsets.forEach(([px, pz]) => {
      addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(0.45, 4.4, 0.45), woodMat, gx + px, 2.35, gz + pz, 0, 0, 0, true);
    });

    // Крыша беседки
    const roof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 2.4, 4), roofMat);
    roof.position.set(0, 5.7, 0);
    roof.rotation.y = Math.PI * 0.25;
    gazebo.add(roof);
    addBoxCollider(colliders, gx - 3.8, 4.45, gz - 3.8, gx + 3.8, 4.9, gz + 3.8, true);

    // Стол в центре беседки
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(2.4, 0.2, 1.4), woodMat, gx, 1.15, gz + 0.8, 0, 0, 0, false);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(0.3, 0.9, 0.3), woodMat, gx - 0.8, 0.65, gz + 0.8, 0, 0, 0, false);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(0.3, 0.9, 0.3), woodMat, gx + 0.8, 0.65, gz + 0.8, 0, 0, 0, false);

    // Информационное табло (Leaderboard / Статус режима ГТаг)
    const boardCanvas = document.createElement("canvas");
    boardCanvas.width = 256;
    boardCanvas.height = 128;
    const bctx = boardCanvas.getContext("2d");
    bctx.fillStyle = "#14181f";
    bctx.fillRect(0, 0, 256, 128);
    bctx.strokeStyle = "#38bdf8";
    bctx.lineWidth = 6;
    bctx.strokeRect(4, 4, 248, 120);
    bctx.fillStyle = "#f8fafc";
    bctx.font = "bold 24px monospace";
    bctx.fillText("GTAG // ЛЕС", 22, 42);
    bctx.fillStyle = "#4ade80";
    bctx.font = "18px monospace";
    bctx.fillText("БОТЫ: 12 АКТИВНЫ", 22, 76);
    bctx.fillStyle = "#fbbf24";
    bctx.fillText("ТЕГ СТРОГО ПО ЛКМ", 22, 104);

    const boardTex = new THREE.CanvasTexture(boardCanvas);
    const boardMesh = new THREE.Mesh(
      new THREE.BoxGeometry(2.6, 1.4, 0.18),
      new THREE.MeshStandardMaterial({ map: boardTex, emissive: 0x112233, emissiveIntensity: 0.4 })
    );
    boardMesh.position.set(0, 2.3, -2.9);
    gazebo.add(boardMesh);

    // Гирлянды по периметру крыши беседки
    const bulbColors = [0xff4d4d, 0x4dff88, 0x4db8ff, 0xffd24d, 0xe066ff];
    for (let side = 0; side < 4; side++) {
      for (let b = 0; b <= 6; b++) {
        const t = b / 6;
        const sag = Math.sin(t * Math.PI) * 0.35;
        let lx = 0;
        let lz = 0;
        if (side === 0) { lx = -3.3 + t * 6.6; lz = -3.3; }
        if (side === 1) { lx = 3.3; lz = -3.3 + t * 6.6; }
        if (side === 2) { lx = 3.3 - t * 6.6; lz = 3.3; }
        if (side === 3) { lx = -3.3; lz = 3.3 - t * 6.6; }

        const col = bulbColors[(side + b) % bulbColors.length];
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 6, 6),
          new THREE.MeshBasicMaterial({ color: col })
        );
        bulb.position.set(lx, 4.35 - sag, lz);
        gazebo.add(bulb);
      }
    }

    // Новогодняя ёлка с гирляндой рядом с беседкой
    const treeX = gx + 4.8;
    const treeZ = gz - 2.2;
    const pineTrunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.25, 0.35, 1.4, 6),
      woodMat
    );
    pineTrunk.position.set(treeX, 0.7, treeZ);
    scene.add(pineTrunk);

    const pineMat = new THREE.MeshStandardMaterial({ color: 0x165b29, roughness: 0.85, flatShading: true });
    for (let tier = 0; tier < 3; tier++) {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(1.7 - tier * 0.38, 1.9, 7),
        pineMat
      );
      cone.position.set(treeX, 2.0 + tier * 1.2, treeZ);
      cone.castShadow = true;
      scene.add(cone);

      for (let k = 0; k < 5; k++) {
        const ang = (k / 5) * Math.PI * 2 + tier;
        const r = (1.35 - tier * 0.3);
        const ornament = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 6, 6),
          new THREE.MeshBasicMaterial({ color: bulbColors[(tier + k) % bulbColors.length] })
        );
        ornament.position.set(treeX + Math.cos(ang) * r, 1.45 + tier * 1.2, treeZ + Math.sin(ang) * r);
        scene.add(ornament);
      }
    }
    const star = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.26, 0),
      new THREE.MeshBasicMaterial({ color: 0xffe600 })
    );
    star.position.set(treeX, 5.45, treeZ);
    scene.add(star);
    addBoxCollider(colliders, treeX - 1.1, 0, treeZ - 1.1, treeX + 1.1, 4.8, treeZ + 1.1, true);

    scene.add(gazebo);
  }

  /**
   * Красный домик на дереве со стремянкой, подвесные мостики, двойные стены справа, костёр, сирена и звуковой пост
   */
  function buildForestStructures(scene, colliders) {
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a5230, roughness: 0.85, flatShading: true });
    const redWoodMat = new THREE.MeshStandardMaterial({ color: 0xb83227, roughness: 0.8, flatShading: true });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x4b4e54, roughness: 0.92, flatShading: true });
    const darkMetalMat = new THREE.MeshStandardMaterial({ color: 0x22252a, roughness: 0.5, flatShading: true });

    // 1. Двойные стены справа (Double Walls) для отпрыгивания вверх (wall-bounce)
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(1.4, 16.0, 9.5), rockMat, 25.0, 8.0, -2.0, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(1.4, 16.0, 9.5), rockMat, 29.2, 8.0, -2.0, 0, 0, 0, true);

    // 2. Красный домик на дереве со стремянкой (слева-сзади, как на фото)
    const thX = -18.0;
    const thY = 6.2;
    const thZ = 14.0;
    // Опорное дерево под домиком
    internals.buildParkourTree(scene, colliders, thX, 0, thZ, "green", 1.15);

    // Платформа и стены красного домика
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(5.2, 0.35, 5.2), woodMat, thX, thY, thZ, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(0.3, 2.8, 5.2), redWoodMat, thX - 2.45, thY + 1.55, thZ, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(0.3, 2.8, 5.2), redWoodMat, thX + 2.45, thY + 1.55, thZ, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(5.2, 2.8, 0.3), redWoodMat, thX, thY + 1.55, thZ + 2.45, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(5.2, 2.8, 0.3), redWoodMat, thX, thY + 1.55, thZ - 2.45, 0, 0, 0, true);
    // Крыша домика
    const thRoof = new THREE.Mesh(new THREE.ConeGeometry(4.1, 2.0, 4), redWoodMat);
    thRoof.position.set(thX, thY + 3.9, thZ);
    thRoof.rotation.y = Math.PI * 0.25;
    scene.add(thRoof);
    addBoxCollider(colliders, thX - 2.7, thY + 2.9, thZ - 2.7, thX + 2.7, thY + 3.4, thZ + 2.7, true);

    // Стремянка к домику на дереве (лестница с перекладинами и коллизиями)
    const ladderX = thX + 1.4;
    const ladderZ = thZ - 3.1;
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(0.16, thY + 0.4, 0.16), woodMat, ladderX - 0.55, (thY + 0.4) * 0.5, ladderZ, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(0.16, thY + 0.4, 0.16), woodMat, ladderX + 0.55, (thY + 0.4) * 0.5, ladderZ, 0, 0, 0, true);
    const rungs = 9;
    for (let r = 1; r <= rungs; r++) {
      const ry = (thY / rungs) * r;
      addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(1.1, 0.14, 0.35), woodMat, ladderX, ry, ladderZ, 0, 0, 0, true);
    }

    // 3. Высокие древесные платформы и подвесные мостики (как на фото сверху)
    const platA = { x: -8.0, y: 7.4, z: -2.0 };
    const platB = { x: 4.5, y: 8.2, z: 3.0 };
    const platC = { x: 14.5, y: 7.8, z: -9.5 };

    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(4.4, 0.4, 4.4), woodMat, platA.x, platA.y, platA.z, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(4.4, 0.4, 4.4), woodMat, platB.x, platB.y, platB.z, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(4.4, 0.4, 4.4), woodMat, platC.x, platC.y, platC.z, 0, 0, 0, true);

    function buildSuspensionBridge(p1, p2) {
      const segments = 10;
      for (let i = 0; i <= segments; i++) {
        const t = i / segments;
        const bx = p1.x + (p2.x - p1.x) * t;
        const bz = p1.z + (p2.z - p1.z) * t;
        const sag = Math.sin(t * Math.PI) * 0.65;
        const by = p1.y + (p2.y - p1.y) * t - sag;
        addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(1.6, 0.22, 2.2), woodMat, bx, by, bz, 0, 0, 0, true);
      }
    }
    buildSuspensionBridge(platA, platB);
    buildSuspensionBridge(platB, platC);

    // Пологий пандус от земли на платформу A
    const rampCount = 12;
    for (let i = 0; i < rampCount; i++) {
      const t = i / (rampCount - 1);
      const rx = -16.5 + (platA.x - (-16.5)) * t;
      const rz = -9.0 + (platA.z - (-9.0)) * t;
      const ry = 0.25 + (platA.y - 0.25) * t;
      addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(1.5, 0.35, 2.0), woodMat, rx, ry, rz, 0, 0, 0, true);
    }

    // 4. Костёр с камнями в центральной поляне
    const fireX = -2.5;
    const fireZ = 7.5;
    for (let s = 0; s < 10; s++) {
      const a = (s / 10) * Math.PI * 2;
      const stone = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), rockMat);
      stone.position.set(fireX + Math.cos(a) * 1.15, 0.2, fireZ + Math.sin(a) * 1.15);
      scene.add(stone);
    }
    const log1 = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 1.5, 6), woodMat);
    log1.position.set(fireX, 0.22, fireZ);
    log1.rotation.z = Math.PI * 0.45;
    const log2 = log1.clone();
    log2.rotation.y = Math.PI * 0.5;
    const flame = new THREE.Mesh(
      new THREE.ConeGeometry(0.55, 1.35, 6),
      new THREE.MeshBasicMaterial({ color: 0xff6b1a })
    );
    flame.position.set(fireX, 0.85, fireZ);
    const fireLight = new THREE.PointLight(0xff7722, 1.6, 14);
    fireLight.position.set(fireX, 1.5, fireZ);
    scene.add(log1, log2, flame, fireLight);

    // 5. Сирена на столбе
    const sirenX = 11.0;
    const sirenZ = 14.5;
    addMeshWithCollider(scene, colliders, new THREE.CylinderGeometry(0.18, 0.22, 5.2, 6), darkMetalMat, sirenX, 2.6, sirenZ, 0, 0, 0, true);
    const sirenBox = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.8, 0.7), redWoodMat);
    sirenBox.position.set(sirenX, 5.3, sirenZ);
    const horn1 = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.75, 8), darkMetalMat);
    horn1.position.set(sirenX + 0.55, 5.3, sirenZ);
    horn1.rotation.z = -Math.PI * 0.5;
    const horn2 = horn1.clone();
    horn2.position.set(sirenX - 0.55, 5.3, sirenZ);
    horn2.rotation.z = Math.PI * 0.5;
    scene.add(sirenBox, horn1, horn2);

    // 6. Звуковой пост (Музыкальный стенд) с 2 большими динамиками
    const spkX = -11.5;
    const spkZ = -14.5;
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(3.4, 1.5, 1.2), woodMat, spkX, 0.75, spkZ, 0, 0, 0, false);
    [-1.1, 1.1].forEach((dx) => {
      const cabinet = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.8, 0.9), darkMetalMat);
      cabinet.position.set(spkX + dx, 2.4, spkZ);
      const woofer = new THREE.Mesh(
        new THREE.CylinderGeometry(0.36, 0.36, 0.12, 12),
        new THREE.MeshStandardMaterial({ color: 0x111111, roughness: 0.4 })
      );
      woofer.rotation.x = Math.PI * 0.5;
      woofer.position.set(spkX + dx, 2.1, spkZ + 0.45);
      const tweeter = new THREE.Mesh(
        new THREE.CylinderGeometry(0.20, 0.20, 0.12, 10),
        new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.4 })
      );
      tweeter.rotation.x = Math.PI * 0.5;
      tweeter.position.set(spkX + dx, 2.85, spkZ + 0.45);
      scene.add(cabinet, woofer, tweeter);
    });
  }

  /**
   * Летающие жуки Даг и Доглина с отскоком от поверхностей и границ каньона
   */
  function spawnBugsDougAndDouglina(scene, dynamicEntities, mapHalfSize) {
    const bugsConfig = [
      { name: "Даг", bodyColor: 0x2563eb, wingColor: 0x93c5fd, pos: new THREE.Vector3(-4, 4.5, -3), vel: new THREE.Vector3(4.2, 1.4, 3.6) },
      { name: "Доглина", bodyColor: 0xec4899, wingColor: 0xfbcfe8, pos: new THREE.Vector3(6, 5.2, 4), vel: new THREE.Vector3(-3.8, -1.2, 4.4) }
    ];

    bugsConfig.forEach((cfg) => {
      const bugGroup = new THREE.Group();
      bugGroup.position.copy(cfg.pos);

      const shell = new THREE.Mesh(
        new THREE.SphereGeometry(0.36, 8, 6),
        new THREE.MeshStandardMaterial({ color: cfg.bodyColor, roughness: 0.4, flatShading: true })
      );
      shell.scale.set(1.0, 0.75, 1.35);
      bugGroup.add(shell);

      const wingMat = new THREE.MeshBasicMaterial({ color: cfg.wingColor, transparent: true, opacity: 0.75, side: THREE.DoubleSide });
      const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.28), wingMat);
      const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.28), wingMat);
      wingL.position.set(-0.38, 0.22, 0);
      wingR.position.set(0.38, 0.22, 0);
      bugGroup.add(wingL, wingR);

      scene.add(bugGroup);

      dynamicEntities.push({
        type: "bug",
        name: cfg.name,
        mesh: bugGroup,
        wingL,
        wingR,
        vel: cfg.vel.clone(),
        radius: 0.45,
        update: function (dt, colliders, time) {
          // Взмахи крыльев
          const flap = Math.sin(time * 28.0) * 0.65;
          this.wingL.rotation.z = flap;
          this.wingR.rotation.z = -flap;

          const nextPos = this.mesh.position.clone().addScaledVector(this.vel, dt);

          // Отскок от пола и потолка каньона
          if (nextPos.y < 1.3) {
            nextPos.y = 1.3;
            this.vel.y = Math.abs(this.vel.y);
          } else if (nextPos.y > 14.5) {
            nextPos.y = 14.5;
            this.vel.y = -Math.abs(this.vel.y);
          }

          // Отскок от стен каньона
          const limit = mapHalfSize - 2.5;
          if (nextPos.x < -limit) { nextPos.x = -limit; this.vel.x = Math.abs(this.vel.x); }
          if (nextPos.x > limit) { nextPos.x = limit; this.vel.x = -Math.abs(this.vel.x); }
          if (nextPos.z < -limit) { nextPos.z = -limit; this.vel.z = Math.abs(this.vel.z); }
          if (nextPos.z > limit) { nextPos.z = limit; this.vel.z = -Math.abs(this.vel.z); }

          // Отскок от препятствий (деревья, стены, беседка)
          for (let i = 0; i < colliders.length; i++) {
            const c = colliders[i];
            if (c.type === "box") {
              if (
                nextPos.x + this.radius > c.minX && nextPos.x - this.radius < c.maxX &&
                nextPos.y + this.radius > c.minY && nextPos.y - this.radius < c.maxY &&
                nextPos.z + this.radius > c.minZ && nextPos.z - this.radius < c.maxZ
              ) {
                this.vel.x = -this.vel.x;
                this.vel.z = -this.vel.z;
                nextPos.copy(this.mesh.position).addScaledVector(this.vel, dt);
                break;
              }
            } else if (c.type === "cylinder") {
              const dx = nextPos.x - c.x;
              const dz = nextPos.z - c.z;
              const dist = Math.hypot(dx, dz);
              if (dist < c.radius + this.radius && nextPos.y >= c.minY && nextPos.y <= c.maxY) {
                const nx = dx / (dist || 1);
                const nz = dz / (dist || 1);
                const dot = this.vel.x * nx + this.vel.z * nz;
                this.vel.x -= 2 * dot * nx;
                this.vel.z -= 2 * dot * nz;
                nextPos.copy(this.mesh.position).addScaledVector(this.vel, dt);
                break;
              }
            }
          }

          this.mesh.position.copy(nextPos);
          this.mesh.lookAt(nextPos.clone().add(this.vel));
        }
      });
    });
  }

  /**
   * Полная сборка классической карты Forest
   */
  internals.buildClassicForestMap = function (scene, colliders, dynamicEntities) {
    const mapHalfSize = 36;

    // Небо и атмосферный туман каньона
    scene.background = new THREE.Color(0x87b5d6);
    scene.fog = new THREE.FogExp2(0x87b5d6, 0.0085);

    // Освещение
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x365314, 0.95);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfffbeb, 1.1);
    sun.position.set(28, 46, 22);
    sun.castShadow = true;
    scene.add(sun);

    // Травяная земля
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x3b6e28, roughness: 0.92, flatShading: true });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(mapHalfSize * 2, mapHalfSize * 2, 16, 16), groundMat);
    ground.rotation.x = -Math.PI * 0.5;
    ground.receiveShadow = true;
    scene.add(ground);

    // Скалистые стены каньона по периметру (с возможностью wall-climb / wall-run)
    const cliffMat = new THREE.MeshStandardMaterial({ color: 0x57534e, roughness: 0.95, flatShading: true });
    const wallHeight = 24;
    const wallThick = 4;

    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(mapHalfSize * 2 + wallThick * 2, wallHeight, wallThick), cliffMat, 0, wallHeight * 0.5, -mapHalfSize - wallThick * 0.5, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(mapHalfSize * 2 + wallThick * 2, wallHeight, wallThick), cliffMat, 0, wallHeight * 0.5, mapHalfSize + wallThick * 0.5, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(wallThick, wallHeight, mapHalfSize * 2), cliffMat, -mapHalfSize - wallThick * 0.5, wallHeight * 0.5, 0, 0, 0, 0, true);
    addMeshWithCollider(scene, colliders, new THREE.BoxGeometry(wallThick, wallHeight, mapHalfSize * 2), cliffMat, mapHalfSize + wallThick * 0.5, wallHeight * 0.5, 0, 0, 0, 0, true);

    // Полый пень (Stump) сзади-справа
    buildHollowStump(scene, colliders, 12.0, -23.0);

    // Беседка (Gazebo) с гирляндами, столом, табло и ёлкой
    buildGazebo(scene, colliders, -16.0, -21.0);

    // Двойные стены, красный домик со стремянкой, мостики, пандус, костёр, сирена и звуковой пост
    buildForestStructures(scene, colliders);

    // Паркур-деревья всех 4 видов листвы (тёмно-зелёная, розовая сакура, осенняя красная, голые ветки)
    const trees = [
      [-6.0, -11.0, "green", 1.0],
      [6.5, -12.5, "sakura", 1.05],
      [-12.0, 2.0, "autumn", 0.95],
      [14.0, 5.5, "bare", 1.0],
      [0.0, 16.5, "sakura", 1.1],
      [-23.5, -8.5, "green", 1.0],
      [21.0, 16.0, "autumn", 1.05],
      [3.5, -2.0, "green", 0.92]
    ];
    trees.forEach(([tx, tz, type, sc]) => {
      internals.buildParkourTree(scene, colliders, tx, 0, tz, type, sc);
    });

    // Летающие жуки Даг и Доглина
    spawnBugsDougAndDouglina(scene, dynamicEntities, mapHalfSize);

    return {
      spawnPos: new THREE.Vector3(12.0, 0.2, -23.0), // Старт прямо внутри чистого полого пня!
      mapHalfSize: mapHalfSize
    };
  };
})(window);
