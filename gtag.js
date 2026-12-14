// gtag.js - 3D Gorilla Tag (невидимый барьер точно на уровне внутренних стен каньона)
const GorillaTag3D = (() => {
    let active = false;
    let scene = null, camera = null, renderer = null, animId = null, skyMesh = null;
    let colliders = [];
    let bots = [];
    let remotePlayerMeshes = {};
    let keys = {};
    let yaw = Math.PI, pitch = 0;
    let playerPos = new THREE.Vector3(0, 14, -2);
    let playerVel = new THREE.Vector3(0, 0, 0);
    let onGround = false;
    let leftArm = null, rightArm = null, swingTime = 0;
    let armMaterial = null;

    let roundNumber = 1;
    let roundTime = 60;
    let roundInterval = null;
    let isHuntedRound = false;
    let lastTime = 0;
    let hudBannerTimeout = null;

    let callbacks = {
        getTagBonus: () => 0,
        getGTagStats: () => ({ speed: 17.0, jump: 14.5, climb: 12.0, reach: 4.8, hat: 'none' }),
        getSensitivity: () => 0.0022,
        getFov: () => 75,
        getGraphicsHigh: () => true,
        getNickname: () => "Gorilla",
        getColor: () => "#3a86ff",
        getMoneyFormatted: () => "0",
        playSound: () => {},
        onEarnMoney: () => {},
        onTagBot: () => {},
        onExit: () => {}
    };

    function getSafeRemotePlayers() {
        try {
            if (typeof GTagMultiplayer !== 'undefined') {
                if (typeof GTagMultiplayer.getRemotePlayers === 'function') {
                    return GTagMultiplayer.getRemotePlayers() || {};
                }
                if (typeof GTagMultiplayer.getPlayers === 'function') {
                    return GTagMultiplayer.getPlayers() || {};
                }
                if (GTagMultiplayer.remotePlayers && typeof GTagMultiplayer.remotePlayers === 'object') {
                    return GTagMultiplayer.remotePlayers;
                }
            }
        } catch (e) {}
        return {};
    }

    function isSafeMPConnected() {
        try {
            if (typeof GTagMultiplayer !== 'undefined' && typeof GTagMultiplayer.isConnected === 'function') {
                return !!GTagMultiplayer.isConnected();
            }
        } catch (e) {}
        return false;
    }

    function showInGameToast(text, isBad = false) {
        let toast = document.getElementById('gtag-ingame-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'gtag-ingame-toast';
            toast.style.cssText = 'position:absolute;top:88px;left:50%;transform:translateX(-50%);padding:12px 24px;border-radius:12px;font-size:16px;font-weight:800;z-index:120;pointer-events:none;box-shadow:0 10px 28px rgba(0,0,0,0.45);transition:opacity 0.25s;text-align:center;';
            const overlay = document.getElementById('gtag-overlay');
            if (overlay) overlay.appendChild(toast);
        }
        toast.style.background = isBad ? 'rgba(153, 27, 27, 0.94)' : 'rgba(6, 95, 70, 0.94)';
        toast.style.border = isBad ? '2px solid #f87171' : '2px solid #34d399';
        toast.style.color = '#ffffff';
        toast.textContent = text;
        toast.style.opacity = '1';
        clearTimeout(hudBannerTimeout);
        hudBannerTimeout = setTimeout(() => {
            if (toast) toast.style.opacity = '0';
        }, 3200);
    }

    function addColliderBox(x, y, z, w, h, d, material, isWall = true, invisible = false) {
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

    function addSmoothRamp(x, yStart, yEnd, zStart, zEnd, width, thickness, material) {
        const dy = yEnd - yStart;
        const dz = zEnd - zStart;
        const length = Math.hypot(dy, dz);
        const angle = Math.atan2(dy, dz);

        const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, thickness, length), material);
        mesh.position.set(x, (yStart + yEnd) / 2 - thickness / 2, (zStart + zEnd) / 2);
        mesh.rotation.x = -angle;
        scene.add(mesh);

        const steps = 22;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const sy = yStart + dy * t;
            const sz = zStart + dz * t;
            colliders.push({
                minX: x - width / 2, maxX: x + width / 2,
                minY: sy - 2.0, maxY: sy,
                minZ: sz - 1.5, maxZ: sz + 1.5,
                isWall: false
            });
        }
    }

    function createHatMesh(hatId) {
        const hatGroup = new THREE.Group();
        if (!hatId || hatId === 'none') return hatGroup;

        if (hatId === 'tophat') {
            const mat = new THREE.MeshLambertMaterial({ color: 0x111827 });
            const bandMat = new THREE.MeshLambertMaterial({ color: 0xef4444 });
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.78, 0.78, 0.08, 16), mat);
            const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.48, 0.72, 16), mat);
            cyl.position.y = 0.36;
            const band = new THREE.Mesh(new THREE.CylinderGeometry(0.49, 0.49, 0.14, 16), bandMat);
            band.position.y = 0.12;
            hatGroup.add(brim, cyl, band);
        } else if (hatId === 'crown') {
            const gold = new THREE.MeshLambertMaterial({ color: 0xfacc15, emissive: 0x422006 });
            const gem = new THREE.MeshLambertMaterial({ color: 0xef4444 });
            const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.32, 12), gold);
            ring.position.y = 0.16;
            hatGroup.add(ring);
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2;
                const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.25, 4), gold);
                spike.position.set(Math.cos(a) * 0.46, 0.42, Math.sin(a) * 0.46);
                hatGroup.add(spike);
            }
            const jewel = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.14, 0.14), gem);
            jewel.position.set(0, 0.18, 0.52);
            hatGroup.add(jewel);
        } else if (hatId === 'propeller') {
            const capMat = new THREE.MeshLambertMaterial({ color: 0x3b82f6 });
            const bladeMat = new THREE.MeshLambertMaterial({ color: 0xfef08a });
            const dome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
            const visor = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.06, 0.42), new THREE.MeshLambertMaterial({ color: 0xef4444 }));
            visor.position.set(0, 0.02, 0.48);
            const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.22, 8), bladeMat);
            pin.position.y = 0.58;
            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.14), bladeMat);
            blade.position.y = 0.68;
            hatGroup.add(dome, visor, pin, blade);
        } else if (hatId === 'vr_headset') {
            const white = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
            const dark = new THREE.MeshLambertMaterial({ color: 0x0f172a });
            const visor = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 0.34), white);
            visor.position.set(0, -0.35, 0.44);
            const screen = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.32, 0.06), dark);
            screen.position.set(0, -0.35, 0.60);
            const strap = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.14, 1.06), dark);
            strap.position.set(0, -0.32, 0);
            hatGroup.add(visor, screen, strap);
        } else if (hatId === 'cowboy') {
            const brown = new THREE.MeshLambertMaterial({ color: 0x78350f });
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.07, 16), brown);
            const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.52, 14), brown);
            top.position.y = 0.26;
            hatGroup.add(brim, top);
        }
        return hatGroup;
    }

    function safeMat(texFn, fallbackColor) {
        try {
            if (typeof GameTextures !== 'undefined' && typeof GameTextures[texFn] === 'function') {
                return new THREE.MeshLambertMaterial({ map: GameTextures[texFn]() });
            }
        } catch (e) {}
        return new THREE.MeshLambertMaterial({ color: fallbackColor });
    }

    function buildOriginalForestMap() {
        colliders = [];

        const grassMat = safeMat('grass', 0x3b7a37);
        const barkMat = safeMat('bark', 0x5c3a21);
        const leavesMat = safeMat('leaves', 0xf472b6);
        const rockMat = safeMat('rock', 0x6b7280);
        const woodMat = safeMat('wood', 0x92400e);
        const roofMat = safeMat('roof', 0x78350f);

        try {
            if (typeof GameTextures !== 'undefined' && typeof GameTextures.sky === 'function') {
                const skyTex = GameTextures.sky();
                if (skyTex) {
                    const skyGeo = new THREE.SphereGeometry(280, 28, 20);
                    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
                    skyMesh = new THREE.Mesh(skyGeo, skyMat);
                    scene.add(skyMesh);
                }
            }
        } catch (e) {}

        // Земля Forest
        addColliderBox(0, -5, 0, 280, 10, 280, grassMat, false);

        // Внутренние скалы каньона (центр 122, толщина 14 -> внутренняя поверхность ровно на ±115.0)
        const wallH = 38;
        const arena = 122;
        addColliderBox(0, wallH / 2, -arena, arena * 2 + 16, wallH, 14, rockMat, true);
        addColliderBox(0, wallH / 2, arena, arena * 2 + 16, wallH, 14, rockMat, true);
        addColliderBox(-arena, wallH / 2, 0, 14, wallH, arena * 2 + 16, rockMat, true);
        addColliderBox(arena, wallH / 2, 0, 14, wallH, arena * 2 + 16, rockMat, true);

        // НЕВИДИМЫЕ ВНЕШНИЕ СТЕНЫ-БАРЬЕРЫ: поставлены ровно вплотную к стене (±115.05), чтобы можно было подойти вплотную к скале и лазить по ней, но нельзя было залезть на её верхнюю кромку!
        const barrierCenter = 117.05; // внутренняя грань при толщине 4 будет на 115.05 (на 0.05 дальше видимой стены)
        const barrierH = 90;
        addColliderBox(0, barrierH / 2, -barrierCenter, 260, barrierH, 4, null, true, true);
        addColliderBox(0, barrierH / 2, barrierCenter, 260, barrierH, 4, null, true, true);
        addColliderBox(-barrierCenter, barrierH / 2, 0, 4, barrierH, 260, null, true, true);
        addColliderBox(barrierCenter, barrierH / 2, 0, 4, barrierH, 260, null, true, true);

        // НЕВИДИМЫЙ ПОТОЛОК-БАРЬЕР НАВЕРХУ (чуть ниже верхнего края скал, чтобы никто не мог вылезти выше стены)
        addColliderBox(0, 39.5, 0, 260, 4, 260, null, false, true);

        // Уступы у стен
        addColliderBox(-109, 7, 0, 12, 14, 76, rockMat, true);
        addColliderBox(109, 9, -20, 12, 18, 86, rockMat, true);

        // Центральный пень (The Stump)
        addColliderBox(0, 5.5, 0, 24, 11, 24, barkMat, true);
        addColliderBox(0, 17, -11, 24, 12, 2.5, barkMat, true);
        addColliderBox(-11, 17, 0, 2.5, 12, 22, barkMat, true);
        addColliderBox(11, 17, 0, 2.5, 12, 22, barkMat, true);
        addColliderBox(0, 24, 0, 28, 3, 28, barkMat, true);
        addColliderBox(0, 27, 0, 36, 4, 36, leavesMat, false);

        // Гладкий выход-ветка из Пня
        addSmoothRamp(0, 11.0, 0.0, 11.5, 34.0, 9.5, 1.8, barkMat);

        // Деревянная рампа (Slide)
        addSmoothRamp(38, 0.0, 12.0, 26.0, 2.0, 11.0, 1.5, woodMat);
        addColliderBox(38, 11.2, -3, 12, 1.6, 10, woodMat, false);

        // Домик на дереве №1 и подвесной мост
        addColliderBox(-45, 15, -35, 7, 30, 7, barkMat, true);
        addColliderBox(-45, 32, -35, 28, 8, 28, leavesMat, false);
        addColliderBox(-45, 15, -35, 18, 1.5, 18, woodMat, false);
        addColliderBox(-52, 19, -42, 1.2, 7, 1.2, woodMat, true);
        addColliderBox(-38, 19, -42, 1.2, 7, 1.2, woodMat, true);
        addColliderBox(-52, 19, -28, 1.2, 7, 1.2, woodMat, true);
        addColliderBox(-38, 19, -28, 1.2, 7, 1.2, woodMat, true);
        addColliderBox(-45, 23, -35, 20, 1.5, 20, roofMat, false);

        for (let i = 0; i < 12; i++) {
            const t = i / 11;
            const bx = -13 * (1 - t) + (-36) * t;
            const bz = -8 * (1 - t) + (-27) * t;
            const by = 18 - Math.sin(t * Math.PI) * 1.6;
            addColliderBox(bx, by, bz, 4.8, 0.9, 4.8, woodMat, false);
        }

        // Домик на дереве №2 и мост
        addColliderBox(55, 16, -45, 7, 32, 7, barkMat, true);
        addColliderBox(55, 34, -45, 30, 8, 30, leavesMat, false);
        addColliderBox(55, 17, -45, 18, 1.5, 18, woodMat, false);
        addColliderBox(55, 24.5, -45, 20, 1.5, 20, roofMat, false);

        for (let i = 0; i < 12; i++) {
            const t = i / 11;
            const bx = 42 * (1 - t) + 52 * t;
            const bz = -6 * (1 - t) + (-36) * t;
            const by = 12 + t * 5 - Math.sin(t * Math.PI) * 1.1;
            addColliderBox(bx, by, bz, 4.8, 0.9, 4.8, woodMat, false);
        }

        // Беседка (Gazebo)
        addColliderBox(-55, 0.6, 55, 18, 1.2, 18, woodMat, false);
        addColliderBox(-62, 5, 48, 1.2, 8, 1.2, woodMat, true);
        addColliderBox(-48, 5, 48, 1.2, 8, 1.2, woodMat, true);
        addColliderBox(-62, 5, 62, 1.2, 8, 1.2, woodMat, true);
        addColliderBox(-48, 5, 62, 1.2, 8, 1.2, woodMat, true);
        addColliderBox(-55, 9.5, 55, 20, 1.5, 20, roofMat, false);

        // Горка
        addColliderBox(50, 9, 65, 10, 1.5, 10, woodMat, false);
        addColliderBox(46, 4.5, 61, 1.2, 9, 1.2, woodMat, true);
        addColliderBox(54, 4.5, 61, 1.2, 9, 1.2, woodMat, true);
        addColliderBox(46, 4.5, 69, 1.2, 9, 1.2, woodMat, true);
        addColliderBox(54, 4.5, 69, 1.2, 9, 1.2, woodMat, true);
        addSmoothRamp(50, 9.0, 0.0, 60.0, 38.0, 6.0, 1.0, woodMat);

        // Деревья на поляне
        const treeCoords = [
            [-26, 26], [26, 46], [-72, 0], [76, 15],
            [-16, -64], [20, -72], [-80, -70], [80, -75],
            [-80, 80], [80, 80], [0, 78], [-32, -5]
        ];
        treeCoords.forEach(([tx, tz]) => {
            const h = 22 + (Math.abs(tx + tz) % 8);
            addColliderBox(tx, h / 2, tz, 4.5, h, 4.5, barkMat, true);
            addColliderBox(tx + 4, h * 0.45, tz, 6, 1.4, 2.5, barkMat, false);
            addColliderBox(tx - 4, h * 0.68, tz + 2, 6, 1.4, 2.5, barkMat, false);
            addColliderBox(tx, h + 2, tz, 20, 7, 20, leavesMat, false);
        });
    }

    function createNicknameSprite(text, isLava = false) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        ctx.fillStyle = isLava ? 'rgba(153, 27, 27, 0.85)' : 'rgba(15, 23, 42, 0.78)';
        ctx.fillRect(46, 24, 420, 80);

        ctx.lineWidth = 5;
        ctx.strokeStyle = isLava ? '#f87171' : '#38bdf8';
        ctx.strokeRect(46, 24, 420, 80);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 42px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text || 'Gorilla', 256, 65);

        const tex = new THREE.CanvasTexture(canvas);
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(4.2, 1.05, 1);
        sprite.position.set(0, 3.85, 0);
        return sprite;
    }

    function createGorillaMesh(colorHex, isLava = false, nickText = "Gorilla", hatId = 'none') {
        const group = new THREE.Group();
        let furTex = null;
        try {
            if (typeof GameTextures !== 'undefined' && typeof GameTextures.fur === 'function') {
                furTex = GameTextures.fur();
            }
        } catch (e) {}

        const mat = new THREE.MeshLambertMaterial({
            map: furTex,
            color: isLava ? 0xff3b00 : colorHex,
            emissive: isLava ? 0x661100 : 0x000000
        });
        const faceMat = new THREE.MeshLambertMaterial({ color: 0x222222 });

        const torso = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.6, 1.0), mat);
        torso.position.y = 1.6;
        group.add(torso);

        const head = new THREE.Mesh(new THREE.BoxGeometry(1.0, 1.0, 1.0), mat);
        head.position.y = 2.8;
        group.add(head);

        const face = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.55, 0.2), faceMat);
        face.position.set(0, 2.75, 0.48);
        group.add(face);

        const hatContainer = createHatMesh(hatId);
        hatContainer.position.set(0, 3.32, 0);
        group.add(hatContainer);

        const armGeo = new THREE.BoxGeometry(0.45, 2.1, 0.45);
        const lArm = new THREE.Mesh(armGeo, mat);
        lArm.position.set(-1.05, 1.2, 0.25);
        lArm.rotation.x = -0.35;
        group.add(lArm);

        const rArm = new THREE.Mesh(armGeo, mat);
        rArm.position.set(1.05, 1.2, 0.25);
        rArm.rotation.x = -0.35;
        group.add(rArm);

        const nickSprite = createNicknameSprite(nickText, isLava);
        group.add(nickSprite);

        group.userData = { lArm, rArm, mat, nickSprite, hatContainer, currentHat: hatId, nickText, isLava };
        return group;
    }

    function spawnBots() {
        clearBots();
        const botConfigs = [
            { color: 0x3a86ff, nick: "JmanCurly_Bot", hat: "propeller" },
            { color: 0x8338ec, nick: "VMT_Bot", hat: "tophat" },
            { color: 0xff006e, nick: "Pursuit_Bot", hat: "crown" },
            { color: 0xfb5607, nick: "Elliot_Bot", hat: "cowboy" },
            { color: 0xffbe0b, nick: "K9_Bot", hat: "vr_headset" },
            { color: 0x06d6a0, nick: "PBBV_Bot", hat: "none" },
            { color: 0x118ab2, nick: "Daisy09_Bot", hat: "propeller" },
            { color: 0xef476f, nick: "Echo_Bot", hat: "tophat" },
            { color: 0x9b5de5, nick: "Monke_Bot", hat: "none" },
            { color: 0x00f5d4, nick: "Forest_Bot", hat: "cowboy" }
        ];
        const spawnSpots = [
            [-15, 0.5, 42], [18, 0.5, 45], [-28, 0.5, 32], [28, 0.5, 34],
            [-45, 16, -35], [55, 18, -45], [-55, 2, 55], [0, 0.5, 62],
            [-35, 0.5, 15], [35, 0.5, 48]
        ];

        for (let i = 0; i < 10; i++) {
            const cfg = botConfigs[i];
            const mesh = createGorillaMesh(cfg.color, isHuntedRound, cfg.nick, cfg.hat);
            const [sx, sy, sz] = spawnSpots[i];
            mesh.position.set(sx, sy, sz);
            scene.add(mesh);
            bots.push({
                mesh,
                velY: 0,
                speed: isHuntedRound ? (13.4 + (i % 3) * 0.4) : (12.6 + (i % 3) * 0.5),
                dir: new THREE.Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize(),
                changeDirTimer: 1 + Math.random() * 2,
                jumpTimer: 1 + Math.random() * 2,
                taggedCooldown: 0
            });
        }
    }

    function clearBots() {
        bots.forEach(b => scene.remove(b.mesh));
        bots = [];
    }

    function syncRemotePlayers() {
        const remoteMap = isSafeMPConnected() ? getSafeRemotePlayers() : {};
        const remoteIds = Object.keys(remoteMap);

        if (remoteIds.length > 0) {
            if (bots.length > 0) clearBots();
        } else {
            if (bots.length === 0) spawnBots();
        }

        Object.keys(remotePlayerMeshes).forEach(id => {
            if (!remoteMap[id]) {
                scene.remove(remotePlayerMeshes[id]);
                delete remotePlayerMeshes[id];
            }
        });

        remoteIds.forEach(id => {
            const p = remoteMap[id];
            let mesh = remotePlayerMeshes[id];
            if (!mesh) {
                mesh = createGorillaMesh(p.color || "#3a86ff", !!p.isLava, p.nick || "Player", p.hat || 'none');
                scene.add(mesh);
                remotePlayerMeshes[id] = mesh;
            }
            if (mesh.userData.nickText !== p.nick || mesh.userData.isLava !== !!p.isLava) {
                mesh.remove(mesh.userData.nickSprite);
                mesh.userData.nickSprite = createNicknameSprite(p.nick || "Player", !!p.isLava);
                mesh.add(mesh.userData.nickSprite);
                mesh.userData.nickText = p.nick;
                mesh.userData.isLava = !!p.isLava;
                mesh.userData.mat.color.set(p.isLava ? 0xff3b00 : (p.color || "#3a86ff"));
                mesh.userData.mat.emissive.set(p.isLava ? 0x661100 : 0x000000);
            }
            if (p.hat && mesh.userData.currentHat !== p.hat) {
                mesh.remove(mesh.userData.hatContainer);
                const newHat = createHatMesh(p.hat);
                newHat.position.set(0, 3.32, 0);
                mesh.add(newHat);
                mesh.userData.hatContainer = newHat;
                mesh.userData.currentHat = p.hat;
            }
            mesh.position.lerp(new THREE.Vector3(p.x, p.y, p.z), 0.35);
            mesh.rotation.y = p.yaw || 0;
            const sw = p.swing || 0;
            mesh.userData.lArm.rotation.x = -0.35 + Math.sin(sw) * 0.55;
            mesh.userData.rArm.rotation.x = -0.35 - Math.sin(sw) * 0.55;
        });
    }

    function init(opts) {
        callbacks = { ...callbacks, ...opts };
    }

    function start() {
        const overlay = document.getElementById('gtag-overlay');
        if (!overlay) return;
        overlay.style.display = 'block';

        const canvas = document.getElementById('gtag-canvas');
        if (!canvas) return;
        if (canvas.focus) canvas.focus();
        canvas.requestPointerLock = canvas.requestPointerLock || canvas.mozRequestPointerLock;
        if (canvas.requestPointerLock) {
            try { canvas.requestPointerLock(); } catch (e) {}
        }

        if (typeof THREE === 'undefined') {
            showInGameToast("Ошибка: библиотека Three.js не загрузилась", true);
            return;
        }

        try {
            if (!renderer) {
                scene = new THREE.Scene();
                scene.background = new THREE.Color(0xb8739e);
                scene.fog = new THREE.Fog(0xb8739e, 65, 250);

                const w = window.innerWidth || 1280;
                const h = window.innerHeight || 720;
                camera = new THREE.PerspectiveCamera(callbacks.getFov(), w / h, 0.1, 400);
                renderer = new THREE.WebGLRenderer({ canvas, antialias: callbacks.getGraphicsHigh() });
                renderer.setSize(w, h);
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

                const hemi = new THREE.HemisphereLight(0xffd6ec, 0x3b2a3e, 0.95);
                scene.add(hemi);
                const dirLight = new THREE.DirectionalLight(0xffcce6, 0.85);
                dirLight.position.set(60, 120, 40);
                scene.add(dirLight);

                let furTex = null;
                try {
                    if (typeof GameTextures !== 'undefined' && typeof GameTextures.fur === 'function') {
                        furTex = GameTextures.fur();
                    }
                } catch (e) {}

                armMaterial = new THREE.MeshLambertMaterial({ map: furTex, color: callbacks.getColor() });
                leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.85), armMaterial);
                rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.85), armMaterial);
                leftArm.position.set(-0.42, -0.35, -0.55);
                rightArm.position.set(0.42, -0.35, -0.55);
                camera.add(leftArm);
                camera.add(rightArm);
                scene.add(camera);

                buildOriginalForestMap();
            }

            if (armMaterial) {
                armMaterial.color.set(isHuntedRound ? "#ff3b00" : callbacks.getColor());
            }
            camera.fov = callbacks.getFov();
            camera.aspect = (window.innerWidth || 1280) / (window.innerHeight || 720);
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth || 1280, window.innerHeight || 720);

            active = true;
            keys = {};
            roundNumber = 1;
            startRound();
            renderer.render(scene, camera);
            lastTime = performance.now();
            cancelAnimationFrame(animId);
            animId = requestAnimationFrame(animate);
        } catch (err) {
            showInGameToast("Ошибка 3D: " + err.message, true);
        }
    }

    function startRound() {
        roundTime = 60;
        isHuntedRound = (roundNumber % 2 === 0);

        playerPos.set(0, 13.5, -2);
        playerVel.set(0, 0, 0);
        yaw = Math.PI;
        pitch = 0;

        if (armMaterial) {
            armMaterial.color.set(isHuntedRound ? "#ff3b00" : callbacks.getColor());
        }

        const warnEl = document.getElementById('hud-warning');
        const roleEl = document.getElementById('hud-role');
        const tagReward = 100 + callbacks.getTagBonus();

        if (isHuntedRound) {
            warnEl.style.display = 'block';
            roleEl.textContent = "Режим: УБЕГАЙ ОТ ЛАВА-ГОРИЛЛ!";
            roleEl.style.color = "#ff4d6d";
        } else {
            warnEl.style.display = 'none';
            roleEl.textContent = "Режим: Водящий (+$" + tagReward + " за таг)";
            roleEl.style.color = "#4ade80";
        }

        const hasRemote = Object.keys(getSafeRemotePlayers()).length > 0;
        if (!hasRemote) {
            spawnBots();
        } else {
            clearBots();
        }
        updateHUD();

        clearInterval(roundInterval);
        roundInterval = setInterval(() => {
            if (!active) return;
            roundTime--;
            updateHUD();

            if (roundTime <= 0) {
                if (isHuntedRound) {
                    const survReward = 1500 + callbacks.getTagBonus() * 2;
                    callbacks.onEarnMoney(survReward);
                    callbacks.playSound('win');
                    showInGameToast("Ты выжил 60 секунд! Награда: +$" + survReward, false);
                }
                roundNumber++;
                startRound();
            }
        }, 1000);
    }

    function exit() {
        if (!active) return;
        active = false;
        keys = {};
        clearInterval(roundInterval);
        cancelAnimationFrame(animId);
        document.getElementById('gtag-overlay').style.display = 'none';
        if (document.pointerLockElement && document.exitPointerLock) {
            try { document.exitPointerLock(); } catch (e) {}
        }
        callbacks.onExit();
    }

    function updateHUD() {
        const hasRemote = Object.keys(getSafeRemotePlayers()).length > 0;
        const modeLabel = hasRemote ? "Онлайн" : "Боты (комната пуста)";
        document.getElementById('hud-round').textContent = `⏳ Раунд ${roundNumber}: ${roundTime} с | ${modeLabel} | ${callbacks.getNickname()}`;
        document.getElementById('hud-money').textContent = callbacks.getMoneyFormatted();
    }

    function moveAndCollideAxis(pos, radius, height, dx, dy, dz) {
        let grounded = false;
        let touchingWall = false;

        if (dx !== 0) {
            pos.x += dx;
            for (let i = 0; i < colliders.length; i++) {
                const c = colliders[i];
                if (pos.x + radius > c.minX && pos.x - radius < c.maxX &&
                    pos.z + radius > c.minZ && pos.z - radius < c.maxZ &&
                    pos.y + height > c.minY + 0.05 && pos.y < c.maxY - 0.05) {
                    if (dx > 0) pos.x = c.minX - radius;
                    else pos.x = c.maxX + radius;
                    if (c.isWall) touchingWall = true;
                }
            }
        }

        if (dz !== 0) {
            pos.z += dz;
            for (let i = 0; i < colliders.length; i++) {
                const c = colliders[i];
                if (pos.x + radius > c.minX && pos.x - radius < c.maxX &&
                    pos.z + radius > c.minZ && pos.z - radius < c.maxZ &&
                    pos.y + height > c.minY + 0.05 && pos.y < c.maxY - 0.05) {
                    if (dz > 0) pos.z = c.minZ - radius;
                    else pos.z = c.maxZ + radius;
                    if (c.isWall) touchingWall = true;
                }
            }
        }

        if (dy !== 0) {
            pos.y += dy;
            for (let i = 0; i < colliders.length; i++) {
                const c = colliders[i];
                if (pos.x + radius > c.minX && pos.x - radius < c.maxX &&
                    pos.z + radius > c.minZ && pos.z - radius < c.maxZ &&
                    pos.y + height > c.minY && pos.y < c.maxY) {
                    if (dy < 0) {
                        pos.y = c.maxY;
                        grounded = true;
                    } else if (dy > 0) {
                        pos.y = c.minY - height;
                    }
                }
            }
        }

        // Ограничитель точно по внутренней грани скал (±115.0 - 0.85 = ±114.15)
        if (pos.x < -114.15) { pos.x = -114.15; touchingWall = true; }
        if (pos.x > 114.15) { pos.x = 114.15; touchingWall = true; }
        if (pos.z < -114.15) { pos.z = -114.15; touchingWall = true; }
        if (pos.z > 114.15) { pos.z = 114.15; touchingWall = true; }
        if (pos.y > 35.3) { pos.y = 35.3; }
        if (pos.y < 0) { pos.y = 0; grounded = true; }

        return { grounded, touchingWall };
    }

    function checkWallProximity(pos, radius, height) {
        const probe = radius + 0.35;
        for (let i = 0; i < colliders.length; i++) {
            const c = colliders[i];
            if (!c.isWall) continue;
            if (pos.x + probe > c.minX && pos.x - probe < c.maxX &&
                pos.z + probe > c.minZ && pos.z - probe < c.maxZ &&
                pos.y + height > c.minY + 0.1 && pos.y < c.maxY - 0.1) {
                return true;
            }
        }
        return false;
    }

    function animate(now) {
        if (!active) return;
        animId = requestAnimationFrame(animate);

        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        const stats = callbacks.getGTagStats();
        const moveSpeed = stats.speed || 17.0;
        let forward = 0, right = 0;
        if (keys['KeyW']) forward -= 1;
        if (keys['KeyS']) forward += 1;
        if (keys['KeyA']) right -= 1;
        if (keys['KeyD']) right += 1;

        const sinY = Math.sin(yaw);
        const cosY = Math.cos(yaw);
        let moveX = (right * cosY + forward * sinY);
        let moveZ = (-right * sinY + forward * cosY);
        const len = Math.hypot(moveX, moveZ);
        if (len > 0) {
            moveX = (moveX / len) * moveSpeed;
            moveZ = (moveZ / len) * moveSpeed;
            swingTime += dt * 12;
        } else {
            swingTime = 0;
        }

        if (leftArm && rightArm) {
            leftArm.position.y = -0.35 + Math.sin(swingTime) * 0.08;
            rightArm.position.y = -0.35 - Math.sin(swingTime) * 0.08;
        }

        const nearWall = checkWallProximity(playerPos, 0.85, 2.2);

        if (keys['Space']) {
            if (onGround) {
                playerVel.y = stats.jump || 14.5;
                onGround = false;
            } else if (nearWall && playerPos.y < 34.5) {
                playerVel.y = stats.climb || 12.0;
            }
        }

        playerVel.y -= 32 * dt;
        if (playerVel.y < -45) playerVel.y = -45;

        const res = moveAndCollideAxis(playerPos, 0.85, 2.2, moveX * dt, playerVel.y * dt, moveZ * dt);
        if (res.grounded && playerVel.y <= 0) {
            playerVel.y = 0;
            onGround = true;
        } else if (playerVel.y < 0) {
            onGround = false;
        }
        if (playerPos.y >= 35.3 && playerVel.y > 0) {
            playerVel.y = 0;
        }

        if (skyMesh) {
            skyMesh.position.copy(playerPos);
        }

        camera.position.set(playerPos.x, playerPos.y + 1.8, playerPos.z);
        camera.rotation.order = 'YXZ';
        camera.rotation.y = yaw;
        camera.rotation.x = pitch;

        if (isSafeMPConnected()) {
            try {
                if (typeof GTagMultiplayer.sendState === 'function') {
                    GTagMultiplayer.sendState({
                        nick: callbacks.getNickname(),
                        color: callbacks.getColor(),
                        hat: stats.hat || 'none',
                        x: playerPos.x,
                        y: playerPos.y,
                        z: playerPos.z,
                        yaw: yaw + Math.PI,
                        swing: swingTime,
                        isLava: isHuntedRound
                    });
                }
            } catch (e) {}
            syncRemotePlayers();
        } else if (bots.length === 0) {
            spawnBots();
        }

        for (let idx = 0; idx < bots.length; idx++) {
            const b = bots[idx];
            if (b.taggedCooldown > 0) b.taggedCooldown -= dt;

            const toPlayer = new THREE.Vector3().subVectors(playerPos, b.mesh.position);
            const dist = toPlayer.length();
            toPlayer.y = 0;

            if (isHuntedRound) {
                if (dist > 0.1) b.dir.copy(toPlayer).normalize();
                if (dist < 2.2) {
                    callbacks.onEarnMoney(-1000);
                    callbacks.playSound('tag');
                    showInGameToast("Тебя поймала лава-горилла! Штраф -$1,000", true);
                    roundNumber++;
                    startRound();
                    return;
                }
            } else {
                if (dist < 22 && dist > 0.1) {
                    b.dir.copy(toPlayer).normalize().negate();
                } else {
                    b.changeDirTimer -= dt;
                    if (b.changeDirTimer <= 0) {
                        b.changeDirTimer = 1.5 + Math.random() * 2.5;
                        const angle = Math.random() * Math.PI * 2;
                        b.dir.set(Math.cos(angle), 0, Math.sin(angle));
                    }
                }
            }

            b.mesh.rotation.y = Math.atan2(b.dir.x, b.dir.z);
            b.jumpTimer -= dt;
            b.velY -= 32 * dt;

            const bCol = moveAndCollideAxis(b.mesh.position, 0.9, 3.0, b.dir.x * b.speed * dt, b.velY * dt, b.dir.z * b.speed * dt);
            if (bCol.grounded && b.velY <= 0) {
                b.velY = 0;
                if (b.jumpTimer <= 0 || bCol.touchingWall) {
                    b.velY = 13.5;
                    b.jumpTimer = 1.2 + Math.random() * 2.5;
                }
            } else if (bCol.touchingWall && b.mesh.position.y < 33) {
                b.velY = 11.5;
            }
            if (b.mesh.position.y >= 35.3 && b.velY > 0) {
                b.velY = 0;
            }

            const t = now * 0.012 + idx;
            b.mesh.userData.lArm.rotation.x = -0.35 + Math.sin(t) * 0.55;
            b.mesh.userData.rArm.rotation.x = -0.35 - Math.sin(t) * 0.55;
        }

        renderer.render(scene, camera);
    }

    window.addEventListener('keydown', (e) => {
        if (!active) return;
        if (e.code === 'Space') e.preventDefault();
        keys[e.code] = true;
        if (e.code === 'Escape') exit();
    }, true);

    window.addEventListener('keyup', (e) => {
        keys[e.code] = false;
    }, true);

    document.addEventListener('pointerlockchange', () => {
        if (active && document.pointerLockElement !== document.getElementById('gtag-canvas')) {
            exit();
        }
    });

    window.addEventListener('mousemove', (e) => {
        if (!active) return;
        if (document.pointerLockElement === document.getElementById('gtag-canvas')) {
            const sens = callbacks.getSensitivity();
            yaw -= e.movementX * sens;
            pitch -= e.movementY * sens;
            pitch = Math.max(-Math.PI / 2.1, Math.min(Math.PI / 2.1, pitch));
        }
    });

    window.addEventListener('mousedown', (e) => {
        if (!active) return;
        const canvas = document.getElementById('gtag-canvas');
        if (document.pointerLockElement !== canvas) {
            if (canvas.requestPointerLock) {
                try { canvas.requestPointerLock(); } catch (err) {}
            }
            return;
        }
        if (e.button === 0 && !isHuntedRound) {
            if (rightArm) {
                rightArm.position.z = -0.95;
                setTimeout(() => { if (rightArm) rightArm.position.z = -0.55; }, 140);
            }

            const stats = callbacks.getGTagStats();
            const reach = stats.reach || 4.8;
            const reward = 100 + callbacks.getTagBonus();

            bots.forEach((b) => {
                if (b.taggedCooldown <= 0 && playerPos.distanceTo(b.mesh.position) < reach) {
                    b.taggedCooldown = 3.0;
                    callbacks.onEarnMoney(reward);
                    callbacks.onTagBot();
                    callbacks.playSound('tag');
                    updateHUD();
                    showInGameToast("Таг! +$" + reward, false);
                    b.mesh.position.set((Math.random() - 0.5) * 140, 12, (Math.random() - 0.5) * 140);
                }
            });

            if (isSafeMPConnected()) {
                const remoteMap = getSafeRemotePlayers();
                Object.keys(remoteMap).forEach(id => {
                    const mesh = remotePlayerMeshes[id];
                    if (mesh && playerPos.distanceTo(mesh.position) < reach && typeof GTagMultiplayer.sendTag === 'function') {
                        GTagMultiplayer.sendTag(id);
                        callbacks.onEarnMoney(reward);
                        callbacks.onTagBot();
                        callbacks.playSound('tag');
                        updateHUD();
                        showInGameToast("Осален игрок! +$" + reward, false);
                    }
                });
            }
        }
    });

    window.addEventListener('resize', () => {
        if (camera && renderer) {
            camera.aspect = window.innerWidth / window.innerHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(window.innerWidth, window.innerHeight);
        }
    });

    return {
        init,
        start,
        exit,
        updateHUD,
        isActive: () => active
    };
})();
