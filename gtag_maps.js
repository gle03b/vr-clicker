// gtag_maps.js - Геометрия карт Forest и Forest 2.0 (1000x1000) без пропавших текстур и выступов
window.GTagMaps = {
  build: function(scene, colliders, safeMat, isForest2) {
    colliders.length = 0;

    function addBox(x, y, z, w, h, d, material, isWall, invisible) {
      if (isWall === undefined) isWall = true;
      if (invisible === undefined) invisible = false;
      if (!invisible && material) {
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
        mesh.position.set(x, y, z);
        scene.add(mesh);
      }
      colliders.push({
        minX: x - w / 2, maxX: x + w / 2,
        minY: y - h / 2, maxY: y + h / 2,
        minZ: z - d / 2, maxZ: z + d / 2,
        isWall: isWall
      });
    }

    function addRamp(x, yStart, yEnd, zStart, zEnd, width, thickness, material) {
      const dy = yEnd - yStart;
      const dz = zEnd - zStart;
      const length = Math.hypot(dy, dz);
      const angle = Math.atan2(dy, dz);

      const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, thickness, length), material);
      mesh.position.set(x, (yStart + yEnd) / 2 - thickness / 2, (zStart + zEnd) / 2);
      mesh.rotation.x = -angle;
      scene.add(mesh);

      const steps = 40;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const sy = yStart + dy * t;
        const sz = zStart + dz * t;
        colliders.push({
          minX: x - width / 2, maxX: x + width / 2,
          minY: sy - 2.0, maxY: sy,
          minZ: sz - 1.2, maxZ: sz + 1.2,
          isWall: false
        });
      }
    }

    const grassMat = safeMat('grass', 0x3b7a37);
    const barkMat = safeMat('bark', 0x5c3a21);
    const leavesMat = safeMat('leaves', isForest2 ? 0x38bdf8 : 0xf472b6);
    const rockMat = safeMat('rock', 0x6b7280);
    const woodMat = safeMat('wood', 0x92400e);
    const roofMat = safeMat('roof', 0x78350f);

    const mapHalf = isForest2 ? 500 : 115;
    const arena = mapHalf + 7;
    const groundSize = mapHalf * 2 + 60;

    // Земля
    addBox(0, -5, 0, groundSize, 10, groundSize, grassMat, false, false);

    // Внешние скалы каньона и барьеры
    const wallH = isForest2 ? 55 : 38;
    addBox(0, wallH / 2, -arena, arena * 2 + 20, wallH, 14, rockMat, true, false);
    addBox(0, wallH / 2, arena, arena * 2 + 20, wallH, 14, rockMat, true, false);
    addBox(-arena, wallH / 2, 0, 14, wallH, arena * 2 + 20, rockMat, true, false);
    addBox(arena, wallH / 2, 0, 14, wallH, arena * 2 + 20, rockMat, true, false);

    const barrierPos = mapHalf + 2.05;
    const barrierH = 110;
    addBox(0, barrierH / 2, -barrierPos, groundSize, barrierH, 4, null, true, true);
    addBox(0, barrierH / 2, barrierPos, groundSize, barrierH, 4, null, true, true);
    addBox(-barrierPos, barrierH / 2, 0, 4, barrierH, groundSize, null, true, true);
    addBox(barrierPos, barrierH / 2, 0, 4, barrierH, groundSize, null, true, true);
    addBox(0, wallH + 1.5, 0, groundSize, 4, groundSize, null, false, true);

    // Центральный пень (The Stump)
    addBox(0, 5.5, 0, 24, 11, 24, barkMat, true, false);
    addBox(0, 17, -11, 24, 12, 2.5, barkMat, true, false);
    addBox(-11, 17, 0, 2.5, 12, 22, barkMat, true, false);
    addBox(11, 17, 0, 2.5, 12, 22, barkMat, true, false);
    addBox(0, 24, 0, 28, 3, 28, barkMat, true, false);
    addBox(0, 27, 0, 36, 4, 36, leavesMat, false, false);

    // Плавный выход-ветка из Пня
    addRamp(0, 11.0, 0.0, 11.5, 34.0, 9.5, 1.8, barkMat);

    // Деревянная рампа (Slide) — плавный подъём без прыжков
    addRamp(38, 0.0, 12.0, 26.0, 2.0, 11.0, 1.5, woodMat);
    addBox(38, 11.2, -3, 12, 1.6, 10, woodMat, false, false);

    // Домик на дереве №1 и подвесной мост
    addBox(-45, 15, -35, 7, 30, 7, barkMat, true, false);
    addBox(-45, 32, -35, 28, 8, 28, leavesMat, false, false);
    addBox(-45, 15, -35, 18, 1.5, 18, woodMat, false, false);
    addBox(-52, 19, -42, 1.2, 7, 1.2, woodMat, true, false);
    addBox(-38, 19, -42, 1.2, 7, 1.2, woodMat, true, false);
    addBox(-52, 19, -28, 1.2, 7, 1.2, woodMat, true, false);
    addBox(-38, 19, -28, 1.2, 7, 1.2, woodMat, true, false);
    addBox(-45, 23, -35, 20, 1.5, 20, roofMat, false, false);

    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const bx = -13 * (1 - t) + (-36) * t;
      const bz = -8 * (1 - t) + (-27) * t;
      const by = 18 - Math.sin(t * Math.PI) * 1.4;
      addBox(bx, by, bz, 5.2, 1.0, 5.2, woodMat, false, false);
    }

    // Домик на дереве №2 и мост с опорами
    addBox(55, 16, -45, 7, 32, 7, barkMat, true, false);
    addBox(55, 34, -45, 30, 8, 30, leavesMat, false, false);
    addBox(55, 17, -45, 18, 1.5, 18, woodMat, false, false);
    addBox(48, 21, -52, 1.2, 7, 1.2, woodMat, true, false);
    addBox(62, 21, -52, 1.2, 7, 1.2, woodMat, true, false);
    addBox(48, 21, -38, 1.2, 7, 1.2, woodMat, true, false);
    addBox(62, 21, -38, 1.2, 7, 1.2, woodMat, true, false);
    addBox(55, 24.5, -45, 20, 1.5, 20, roofMat, false, false);

    for (let i = 0; i < 14; i++) {
      const t = i / 13;
      const bx = 42 * (1 - t) + 52 * t;
      const bz = -6 * (1 - t) + (-36) * t;
      const by = 12 + t * 5 - Math.sin(t * Math.PI) * 1.0;
      addBox(bx, by, bz, 5.2, 1.0, 5.2, woodMat, false, false);
    }

    // Беседка (Gazebo) — все 4 столба на месте
    addBox(-55, 0.6, 55, 18, 1.2, 18, woodMat, false, false);
    addBox(-62, 5.0, 48, 1.4, 9.0, 1.4, woodMat, true, false);
    addBox(-48, 5.0, 48, 1.4, 9.0, 1.4, woodMat, true, false);
    addBox(-62, 5.0, 62, 1.4, 9.0, 1.4, woodMat, true, false);
    addBox(-48, 5.0, 62, 1.4, 9.0, 1.4, woodMat, true, false);
    addBox(-55, 9.8, 55, 20, 1.5, 20, roofMat, false, false);

    // Горка и вышка
    addBox(50, 9, 65, 10, 1.5, 10, woodMat, false, false);
    addBox(46, 4.5, 61, 1.3, 9, 1.3, woodMat, true, false);
    addBox(54, 4.5, 61, 1.3, 9, 1.3, woodMat, true, false);
    addBox(46, 4.5, 69, 1.3, 9, 1.3, woodMat, true, false);
    addBox(54, 4.5, 69, 1.3, 9, 1.3, woodMat, true, false);
    addRamp(50, 9.0, 0.0, 60.0, 38.0, 6.5, 1.2, woodMat);

    // Гладкие деревья БЕЗ нижних выступов (ветки только высоко у кроны)
    const treeCoords = [
      [-26, 26], [26, 46], [-72, 0], [76, 15],
      [-16, -64], [20, -72], [-80, -70], [80, -75],
      [-80, 80], [80, 80], [0, 78], [-32, -5]
    ];

    if (isForest2) {
      for (let gx = -420; gx <= 420; gx += 140) {
        for (let gz = -420; gz <= 420; gz += 140) {
          if (Math.abs(gx) < 120 && Math.abs(gz) < 120) continue;
          treeCoords.push([gx, gz]);
          addRamp(gx + 22, 0.0, 16.0, gz + 35, gz + 5, 10.0, 1.5, woodMat);
          addBox(gx + 22, 16.0, gz, 16, 1.5, 16, woodMat, false, false);
        }
      }
    }

    treeCoords.forEach(([tx, tz]) => {
      const h = (isForest2 ? 32 : 24) + (Math.abs(tx + tz) % 8);
      // Гладкий ствол без выступов для удобного wall-climb
      addBox(tx, h / 2, tz, 4.6, h, 4.6, barkMat, true, false);
      // Крона и ветки только наверху
      addBox(tx + 4.5, h - 3.5, tz, 6, 1.4, 2.5, barkMat, false, false);
      addBox(tx - 4.5, h - 2.0, tz + 2, 6, 1.4, 2.5, barkMat, false, false);
      addBox(tx, h + 2, tz, 22, 7, 22, leavesMat, false, false);
    });

    return mapHalf;
  }
};
