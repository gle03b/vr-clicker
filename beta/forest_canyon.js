// forest_canyon.js - Карта лесного каньона для VR Clicker & ГТаг
(function() {
  function buildForestCanyon(scene, isForest2, THREE) {
    if (!scene || !THREE) return;
    const scale = isForest2 ? 2.5 : 1.0;

    const barkMat = new THREE.MeshLambertMaterial({ color: 0x5c3a21 });
    const woodMat = new THREE.MeshLambertMaterial({ color: 0x8b5a2b });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0x2d6e32 });
    const rockMat = new THREE.MeshLambertMaterial({ color: 0x696969 });
    const slideMat = new THREE.MeshLambertMaterial({ color: 0x4aa3df });
    const trampMat = new THREE.MeshLambertMaterial({ color: 0x1e3799 });
    const roofMat = new THREE.MeshLambertMaterial({ color: 0x7a3b2e });

    const colliders = [];
    function addBox(w, h, d, x, y, z, mat, isSlide = false, isTramp = false) {
      const geo = new THREE.BoxGeometry(w, h, d);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, y, z);
      scene.add(mesh);
      colliders.push({
        minX: x - w / 2, maxX: x + w / 2,
        minY: y - h / 2, maxY: y + h / 2,
        minZ: z - d / 2, maxZ: z + d / 2,
        isSlide, isTramp
      });
      return mesh;
    }

    // 1. Гигантский полый пень (Stump) с трапом на крышу
    const sx = 0, sz = -25 * scale;
    addBox(16, 12, 2, sx, 6, sz - 7, barkMat); // задняя стена пня
    addBox(2, 12, 16, sx - 7, 6, sz, barkMat); // левая стена
    addBox(2, 12, 16, sx + 7, 6, sz, barkMat); // правая стена
    addBox(5, 12, 2, sx - 4.5, 6, sz + 7, barkMat); // передняя левая (проход в центре)
    addBox(5, 12, 2, sx + 4.5, 6, sz + 7, barkMat); // передняя правая
    addBox(16, 1.5, 16, sx, 12.5, sz, woodMat); // крыша-платформа пня

    // Плавный наклонный трап на крышу пня (24 ступени без прыжков)
    for (let i = 0; i < 24; i++) {
      const stepY = (i + 1) * 0.52;
      const stepZ = sz + 18 - i * 0.45;
      addBox(4.5, 0.6, 1.2, sx + 9, stepY, stepZ, woodMat);
    }

    // 2. Деревья с гладкими стволами, круглыми ветками и изогнутыми мостиками
    const treeCoords = [
      [-35, -35], [35, -35], [-40, 20], [40, 20],
      [-18, 45], [22, 45], [-60, -10], [60, -10]
    ];
    if (isForest2) {
      treeCoords.push([-120, -120], [120, -120], [-140, 90], [140, 90], [0, 150], [-90, 180], [90, 180]);
    }

    treeCoords.forEach(([tx, tz], idx) => {
      const h = (idx % 2 === 0 ? 36 : 44) * (isForest2 ? 1.3 : 1.0);
      addBox(3.2, h, 3.2, tx, h / 2, tz, barkMat); // гладкий ствол без нижних выступов
      addBox(14, 6, 14, tx, h + 2, tz, leafMat); // крона
      // Ветки-мостики на высоте для паркура
      addBox(14, 0.8, 2.2, tx + 6, 14, tz, barkMat);
      addBox(2.2, 0.8, 14, tx, 22, tz + 6, barkMat);
      // Домик на дереве на каждом 3-м дереве
      if (idx % 3 === 0) {
        addBox(9, 0.8, 9, tx, 18, tz, woodMat);
        addBox(9.5, 1.2, 9.5, tx, 24, tz, roofMat);
      }
    });

    // 3. Изогнутые ветки-мостики между деревьями
    for (let i = 0; i < 16; i++) {
      const t = i / 15;
      const bx = -35 + t * 70;
      const by = 14 + Math.sin(t * Math.PI) * 5;
      const bz = -35;
      addBox(5.2, 0.7, 2.8, bx, by, bz, woodMat);
    }

    // 4. Горка-слайд (Slide) и синий батут (Trampoline)
    for (let i = 0; i < 18; i++) {
      addBox(3.5, 0.5, 1.4, -22, 10 - i * 0.52, -5 + i * 0.9, slideMat, true, false);
    }
    addBox(6.5, 0.8, 6.5, -12, 0.4, 8, trampMat, false, true);

    // 5. Беседка (Gazebo) со всеми 4 столбами и черепичной крышей
    const gx = 25, gz = 10;
    addBox(10, 0.4, 10, gx, 0.2, gz, woodMat);
    addBox(0.8, 7, 0.8, gx - 4.2, 3.5, gz - 4.2, barkMat);
    addBox(0.8, 7, 0.8, gx + 4.2, 3.5, gz - 4.2, barkMat);
    addBox(0.8, 7, 0.8, gx - 4.2, 3.5, gz + 4.2, barkMat);
    addBox(0.8, 7, 0.8, gx + 4.2, 3.5, gz + 4.2, barkMat);
    addBox(11.5, 1.2, 11.5, gx, 7.5, gz, roofMat);

    // 6. Скалистые стены каньона по периметру
    const bound = isForest2 ? 480 : 110;
    const wallH = isForest2 ? 95 : 55;
    addBox(bound * 2, wallH, 6, 0, wallH / 2, -bound, rockMat);
    addBox(bound * 2, wallH, 6, 0, wallH / 2, bound, rockMat);
    addBox(6, wallH, bound * 2, -bound, wallH / 2, 0, rockMat);
    addBox(6, wallH, bound * 2, bound, wallH / 2, 0, rockMat);

    window.ForestCanyonColliders = colliders;
    return colliders;
  }

  window.ForestCanyonBuilder = { build: buildForestCanyon };
})();
