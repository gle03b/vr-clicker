// gtag.js - 3D ГТаг (Forest + Forest 2.0 1000x1000, умный ИИ ботов, плавная физика без bhop)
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

    let currentMap = 'forest';
    let currentDiff = 'medium';
    let mapHalfBound = 114.15;
    let roundNumber = 1;
    let roundTime = 60;
    let roundInterval = null;
    let isHuntedRound = false;
    let lastTime = 0;
    let hudBannerTimeout = null;

    let callbacks = {
        getTagBonus: () => 0,
        getGTagStats: () => ({ speed: 16.5, jump: 14.0, climb: 12.5, reach: 4.8, hat: 'none' }),
        getSensitivity: () => 0.0022,
        getFov: () => 80,
        getGraphicsHigh: () => true,
        getNickname: () => "Gorilla",
        getColor: () => "#3a86ff",
        getMoney: () => 0,
        getMoneyFormatted: () => "0",
        playSound: () => {},
        onEarnMoney: () => {},
        onMultiplyMoney: () => {},
        onTagBot: () => {},
        onExit: () => {}
    };

    function getSafeRemotePlayers() {
        try {
            if (typeof GTagMultiplayer !== 'undefined') {
                if (typeof GTagMultiplayer.getRemotePlayers === 'function') return GTagMultiplayer.getRemotePlayers() || {};
                if (GTagMultiplayer.remotePlayers && typeof GTagMultiplayer.remotePlayers === 'object') return GTagMultiplayer.remotePlayers;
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

    function isMoneyDisabledInLobby() {
        try {
            if (typeof GTagMultiplayer !== 'undefined' && typeof GTagMultiplayer.isInLobby === 'function') {
                return !!GTagMultiplayer.isInLobby();
            }
        } catch (e) {}
        return isSafeMPConnected();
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
        hudBannerTimeout = setTimeout(() => { if (toast) toast.style.opacity = '0'; }, 3200);
    }

    function clearSceneWorld() {
        if (!scene) return;
        const toRemove = [];
        scene.children.forEach(obj => {
            if (obj !== camera && !(obj instanceof THREE.Light)) toRemove.push(obj);
        });
        toRemove.forEach(obj => scene.remove(obj));
        colliders = [];
        bots = [];
        remotePlayerMeshes = {};
        skyMesh = null;
    }

    function addColliderBox(x, y, z, w, h, d, material, isWall = true, invisible = false, isSlope = false) {
        if (!invisible && material) {
            const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
            mesh.position.set(x, y, z);
            scene.add(mesh);
        }
        colliders.push({
            minX: x - w / 2, maxX: x + w / 2,
            minY: y - h / 2, maxY: y + h / 2,
            minZ: z - d / 2, maxZ: z + d / 2,
            isWall: isWall,
            isSlope: isSlope
        });
    }

    // Плавная наклонная рампа без ступенек и без застреваний (ни на 2 фото, ни для ботов)
    function addSmoothRamp(x, yStart, yEnd, zStart, zEnd, width, thickness, material) {
        const dy = yEnd - yStart;
        const dz = zEnd - zStart;
        const length = Math.hypot(dy, dz);
        const angle = Math.atan2(dy, dz);

        const mesh = new THREE.Mesh(new THREE.BoxGeometry(width, thickness, length), material);
        mesh.position.set(x, (yStart + yEnd) / 2 - thickness / 2, (zStart + zEnd) / 2);
        mesh.rotation.x = -angle;
        scene.add(mesh);

        const steps = 64;
        const stepLen = Math.abs(dz) / steps + 0.65;
        for (let i = 0; i <= steps; i++) {
            const t = i / steps;
            const sy = yStart + dy * t;
            const sz = zStart + dz * t;
            colliders.push({
                minX: x - width / 2, maxX: x + width / 2,
                minY: sy - 2.2, maxY: sy,
                minZ: sz - stepLen / 2, maxZ: sz + stepLen / 2,
                isWall: false,
                isSlope: true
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
            const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.50, 0.32, 12), gold);
            ring.position.y = 0.16;
            hatGroup.add(ring);
            for (let i = 0; i < 6; i++) {
                const a = (i / 6) * Math.PI * 2;
                const spike = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.25, 4), gold);
                spike.position.set(Math.cos(a) * 0.46, 0.42, Math.sin(a) * 0.46);
                hatGroup.add(spike);
            }
        } else if (hatId === 'propeller') {
            const capMat = new THREE.MeshLambertMaterial({ color: 0x3b82f6 });
            const bladeMat = new THREE.MeshLambertMaterial({ color: 0xfef08a });
            const dome = new THREE.Mesh(new THREE.SphereGeometry(0.54, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2), capMat);
            const blade = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.04, 0.14), bladeMat);
            blade.position.y = 0.64;
            hatGroup.add(dome, blade);
        } else if (hatId === 'vr_headset') {
            const white = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
            const dark = new THREE.MeshLambertMaterial({ color: 0x0f172a });
            const visor = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 0.34), white);
            visor.position.set(0, -0.35, 0.44);
            const screen = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.32, 0.06), dark);
            screen.position.set(0, -0.35, 0.60);
            hatGroup.add(visor, screen);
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

    function buildTreeClean(tx, tz, h, barkMat, leavesMat) {
        // Гладкий ствол без торчащих выступов-коллайдеров снизу (исправляет 1-е фото!)
        addColliderBox(tx, h / 2, tz, 4.8, h, 4.8, barkMat, true);
        // Ветки высоко наверху, чтобы не мешать бегу и лазанию у основания
        addColliderBox(tx + 5, h * 0.72, tz, 7, 1.3, 3.2, barkMat, false);
        addColliderBox(tx - 5, h * 0.82, tz + 2, 7, 1.3, 3.2, barkMat, false);
        addColliderBox(tx, h + 2, tz, 22, 7, 22, leavesMat, false);
    }

    function buildForestMap(isBig2) {
        clearSceneWorld();

        const grassMat = safeMat('grass', isBig2 ? 0x2d6a4f : 0x3b7a37);
        const barkMat = safeMat('bark', 0x5c3a21);
        const leavesMat = safeMat('leaves', isBig2 ? 0xff758f : 0xf472b6);
        const rockMat = safeMat('rock', 0x6b7280);
        const woodMat = safeMat('wood', 0x92400e);
        const roofMat = safeMat('roof', 0x78350f);

        const arena = isBig2 ? 500 : 122; // Forest 2.0 = 1000x1000 (-500..+500)
        mapHalfBound = isBig2 ? 491.5 : 114.15;

        try {
            if (typeof GameTextures !== 'undefined' && typeof GameTextures.sky === 'function') {
                const skyTex = GameTextures.sky();
                if (skyTex) {
                    const skyGeo = new THREE.SphereGeometry(isBig2 ? 850 : 280, 28, 20);
                    const skyMat = new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false });
                    skyMesh = new THREE.Mesh(skyGeo, skyMat);
                    scene.add(skyMesh);
                }
            }
        } catch (e) {}

        // Земля
        addColliderBox(0, -5, 0, arena * 2 + 60, 10, arena * 2 + 60, grassMat, false);

        // Внешние скалы каньона
        const wallH = isBig2 ? 56 : 38;
        addColliderBox(0, wallH / 2, -arena, arena * 2 + 20, wallH, 14, rockMat, true);
        addColliderBox(0, wallH / 2, arena, arena * 2 + 20, wallH, 14, rockMat, true);
        addColliderBox(-arena, wallH / 2, 0, 14, wallH, arena * 2 + 20, rockMat, true);
        addColliderBox(arena, wallH / 2, 0, 14, wallH, arena * 2 + 20, rockMat, true);
        addColliderBox(0, wallH + 1.5, 0, arena * 2 + 20, 4, arena * 2 + 20, null, false, true);

        // Центральный пень (The Stump)
        addColliderBox(0, 5.5, 0, 24, 11, 24, barkMat, true);
        addColliderBox(0, 17, -11, 24, 12, 2.5, barkMat, true);
        addColliderBox(-11, 17, 0, 2.5, 12, 22, barkMat, true);
        addColliderBox(11, 17, 0, 2.5, 12, 22, barkMat, true);
        addColliderBox(0, 24, 0, 28, 3, 28, barkMat, true);
        addColliderBox(0, 27, 0, 36, 4, 36, leavesMat, false);

        // Плавный выход-рампа из Пня (без ступенек)
        addSmoothRamp(0, 11.0, 0.0, 11.5, 36.0, 10.5, 1.8, barkMat);

        // Деревянная рампа (Slide)
        addSmoothRamp(38, 0.0, 12.0, 28.0, 2.0, 12.0, 1.5, woodMat);
        addColliderBox(38, 11.2, -3, 12, 1.6, 10, woodMat, false);

        // Домик на дереве №1 и плавный мост
        addColliderBox(-45, 15, -35, 7, 30, 7, barkMat, true);
        addColliderBox(-45, 32, -35, 28, 8, 28, leavesMat, false);
        addColliderBox(-45, 15, -35, 18, 1.5, 18, woodMat, false);
        addColliderBox(-45, 23, -35, 20, 1.5, 20, roofMat, false);

        for (let i = 0; i < 14; i++) {
            const t = i / 13;
            const bx = -13 * (1 - t) + (-36) * t;
            const bz = -8 * (1 - t) + (-27) * t;
            const by = 18 - Math.sin(t * Math.PI) * 1.4;
            addColliderBox(bx, by, bz, 5.2, 1.0, 5.2, woodMat, false, false, true);
        }

        // Домик на дереве №2
        addColliderBox(55, 16, -45, 7, 32, 7, barkMat, true);
        addColliderBox(55, 34, -45, 30, 8, 30, leavesMat, false);
        addColliderBox(55, 17, -45, 18, 1.5, 18, woodMat, false);
        addColliderBox(55, 24.5, -45, 20, 1.5, 20, roofMat, false);

        // Беседка
        addColliderBox(-55, 0.6, 55, 18, 1.2, 18, woodMat, false);
        addColliderBox(-55, 9.5, 55, 20, 1.5, 20, roofMat, false);

        // Деревья классического Forest
        const baseTrees = [
            [-26, 26], [26, 46], [-72, 0], [76, 15],
            [-16, -64], [20, -72], [-80, -70], [80, -75],
            [-80, 80], [80, 80], [0, 78], [-32, -5]
        ];
        baseTrees.forEach(([tx, tz]) => {
            const h = 22 + (Math.abs(tx + tz) % 8);
            buildTreeClean(tx, tz, h, barkMat, leavesMat);
        });

        // Дополнительные огромные зоны для Forest 2.0 (1000x1000)
        if (isBig2) {
            const rings = [140, 220, 310, 400];
            rings.forEach((r, rIdx) => {
                const count = 14 + rIdx * 4;
                for (let i = 0; i < count; i++) {
                    const ang = (i / count) * Math.PI * 2 + rIdx * 0.4;
                    const tx = Math.round(Math.cos(ang) * r);
                    const tz = Math.round(Math.sin(ang) * r);
                    const h = 28 + ((i + rIdx) % 4) * 5;
                    buildTreeClean(tx, tz, h, barkMat, leavesMat);
                }
            });

            // Высокие паркур-башни и рампы в 4 секторах Forest 2.0
            const sectors = [[-180, -180], [180, -180], [-180, 180], [180, 180]];
            sectors.forEach(([sx, sz]) => {
                addColliderBox(sx, 14, sz, 24, 2, 24, woodMat, false);
                addColliderBox(sx - 10, 7, sz - 10, 2.5, 14, 2.5, barkMat, true);
                addColliderBox(sx + 10, 7, sz - 10, 2.5, 14, 2.5, barkMat, true);
                addColliderBox(sx - 10, 7, sz + 10, 2.5, 14, 2.5, barkMat, true);
                addColliderBox(sx + 10, 7, sz + 10, 2.5, 14, 2.5, barkMat, true);
                addSmoothRamp(sx, 0.0, 14.0, sz + 38.0, sz + 11.0, 12.0, 1.6, woodMat);
            });
        }
    }

    function createNicknameSprite(text, styleType = 'normal') {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        if (styleType === 'boss') {
            ctx.shadowColor = '#ff0033';
            ctx.shadowBlur = 22;
            ctx.fillStyle = 'rgba(127, 0, 20, 0.92)';
            ctx.fillRect(36, 20, 440, 88);
            ctx.lineWidth = 6;
            ctx.strokeStyle = '#ff1e56';
            ctx.strokeRect(36, 20, 440, 88);
            ctx.fillStyle = '#ffccd5';
            ctx.font = '900 46px "Segoe UI", sans-serif';
        } else if (styleType === 'lava') {
            ctx.fillStyle = 'rgba(153, 27, 27, 0.85)';
            ctx.fillRect(46, 24, 420, 80);
            ctx.lineWidth = 5;
            ctx.strokeStyle = '#f87171';
            ctx.strokeRect(46, 24, 420, 80);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 42px "Segoe UI", sans-serif';
        } else {
            ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
            ctx.fillRect(46, 24, 420, 80);
            ctx.lineWidth = 5;
            ctx.strokeStyle = '#38bdf8';
            ctx.strokeRect(46, 24, 420, 80);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 42px "Segoe UI", sans-serif';
        }

        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text || 'Gorilla', 256, 65);

        const tex = new THREE.CanvasTexture(canvas);
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(styleType === 'boss' ? 5.0 : 4.2, styleType === 'boss' ? 1.25 : 1.05, 1);
        sprite.position.set(0, 3.9, 0);
        return sprite;
    }

    function createGorillaMesh(colorHex, styleType = 'normal', nickText = "Gorilla", hatId = 'none') {
        const group = new THREE.Group();
        let furTex = null;
        try {
            if (typeof GameTextures !== 'undefined' && typeof GameTextures.fur === 'function') furTex = GameTextures.fur();
        } catch (e) {}

        const isRed = (styleType === 'lava' || styleType === 'boss');
        const mat = new THREE.MeshLambertMaterial({
            map: furTex,
            color: styleType === 'boss' ? 0xd90429 : (isRed ? 0xff3b00 : colorHex),
            emissive: styleType === 'boss' ? 0x800018 : (isRed ? 0x661100 : 0x000000)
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

        const nickSprite = createNicknameSprite(nickText, styleType);
        group.add(nickSprite);

        group.userData = { lArm, rArm, mat, nickSprite, hatContainer, currentHat: hatId, nickText, styleType };
        return group;
    }

    function getDiffMultiplier() {
        if (currentDiff === 'easy') return 0.85;
        if (currentDiff === 'hard') return 1.22;
        return 1.02;
    }

    function spawnBots(customCount = null) {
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
            [-18, 0.5, 42], [20, 0.5, 45], [-30, 0.5, 32], [30, 0.5, 34],
            [-45, 16, -35], [55, 18, -45], [-55, 2, 55], [0, 0.5, 62],
            [-35, 0.5, 15], [35, 0.5, 48]
        ];

        const diffMult = getDiffMultiplier();
        const count = customCount !== null ? customCount : 10;

        for (let i = 0; i < count; i++) {
            const cfg = botConfigs[i % botConfigs.length];
            const styleType = isHuntedRound ? 'lava' : 'normal';
            const mesh = createGorillaMesh(cfg.color, styleType, cfg.nick, cfg.hat);
            const [sx, sy, sz] = spawnSpots[i % spawnSpots.length];
            mesh.position.set(sx, sy, sz);
            scene.add(mesh);
            bots.push({
                mesh,
                isBoss: false,
                velY: 0,
                speed: (isHuntedRound ? 14.5 : 13.6) * diffMult + (i % 3) * 0.4,
                dir: new THREE.Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize(),
                steerBias: (i % 2 === 0 ? 1 : -1),
                stuckTimer: 0,
                lastCheckPos: new THREE.Vector3(sx, sy, sz),
                changeDirTimer: 1 + Math.random() * 1.5,
                jumpTimer: 0.8 + Math.random() * 1.5,
                taggedCooldown: 0
            });
        }

        // Особые элитные боты tapo4ek и sane4ek на карте Forest 2.0!
        if (currentMap === 'forest2') {
            const bosses = [
                { nick: 'tapo4ek', pos: [-90, 2, 95], hat: 'crown', bias: 1 },
                { nick: 'sane4ek', pos: [95, 2, -90], hat: 'vr_headset', bias: -1 }
            ];
            bosses.forEach((bInfo, idx) => {
                const mesh = createGorillaMesh(0xd90429, 'boss', bInfo.nick, bInfo.hat);
                mesh.position.set(bInfo.pos[0], bInfo.pos[1], bInfo.pos[2]);
                scene.add(mesh);
                bots.push({
                    mesh,
                    isBoss: true,
                    velY: 0,
                    speed: 21.5 + idx * 0.8, // Очень быстрые
                    dir: new THREE.Vector3(1, 0, 0),
                    steerBias: bInfo.bias,
                    stuckTimer: 0,
                    lastCheckPos: new THREE.Vector3(...bInfo.pos),
                    changeDirTimer: 0.5,
                    jumpTimer: 0.5,
                    taggedCooldown: 0
                });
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
                mesh = createGorillaMesh(p.color || "#3a86ff", p.isLava ? 'lava' : 'normal', p.nick || "Player", p.hat || 'none');
                scene.add(mesh);
                remotePlayerMeshes[id] = mesh;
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

    function start(launchOpts = {}) {
        currentMap = launchOpts.map || 'forest';
        currentDiff = launchOpts.difficulty || 'medium';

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

                const w = window.innerWidth || 1280;
                const h = window.innerHeight || 720;
                camera = new THREE.PerspectiveCamera(callbacks.getFov(), w / h, 0.1, 950);
                renderer = new THREE.WebGLRenderer({ canvas, antialias: callbacks.getGraphicsHigh() });
                renderer.setSize(w, h);
                renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

                const hemi = new THREE.HemisphereLight(0xffd6ec, 0x3b2a3e, 0.95);
                scene.add(hemi);
                const dirLight = new THREE.DirectionalLight(0xffcce6, 0.85);
                dirLight.position.set(80, 160, 60);
                scene.add(dirLight);

                let furTex = null;
                try {
                    if (typeof GameTextures !== 'undefined' && typeof GameTextures.fur === 'function') furTex = GameTextures.fur();
                } catch (e) {}

                armMaterial = new THREE.MeshLambertMaterial({ map: furTex, color: callbacks.getColor() });
                leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.85), armMaterial);
                rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.85), armMaterial);
                leftArm.position.set(-0.42, -0.35, -0.55);
                rightArm.position.set(0.42, -0.35, -0.55);
                camera.add(leftArm);
                camera.add(rightArm);
                scene.add(camera);
            }

            const isBig2 = (currentMap === 'forest2');
            scene.fog = new THREE.Fog(0xb8739e, isBig2 ? 120 : 65, isBig2 ? 520 : 250);
            buildForestMap(isBig2);

            if (armMaterial) armMaterial.color.set(isHuntedRound ? "#ff3b00" : callbacks.getColor());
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

        if (armMaterial) armMaterial.color.set(isHuntedRound ? "#ff3b00" : callbacks.getColor());

        const warnEl = document.getElementById('hud-warning');
        const roleEl = document.getElementById('hud-role');
        const mapMult = currentMap === 'forest2' ? 2.5 : 1.0;
        const tagReward = Math.round((100 + callbacks.getTagBonus()) * mapMult);

        if (isMoneyDisabledInLobby()) {
            warnEl.style.display = 'none';
            roleEl.textContent = "Лобби-режим (деньги в лобби отключены)";
            roleEl.style.color = "#38bdf8";
        } else if (isHuntedRound) {
            warnEl.style.display = 'block';
            roleEl.textContent = "Режим: УБЕГАЙ ОТ ЛАВА-ГОРИЛЛ!";
            roleEl.style.color = "#ff4d6d";
        } else {
            warnEl.style.display = 'none';
            const bossHint = currentMap === 'forest2' ? " | Боссы tapo4ek и sane4ek: x1.5 к балансу!" : "";
            roleEl.textContent = `Режим: Водящий (+$${tagReward} за таг${bossHint})`;
            roleEl.style.color = "#4ade80";
        }

        let botCount = 10;
        if (typeof GTagMultiplayer !== 'undefined' && typeof GTagMultiplayer.getLobbyConfig === 'function') {
            const lCfg = GTagMultiplayer.getLobbyConfig();
            if (lCfg && lCfg.active) {
                botCount = lCfg.withBots ? 6 : 0;
                if (lCfg.botDiff) currentDiff = lCfg.botDiff;
            }
        }
        spawnBots(botCount);
        updateHUD();

        clearInterval(roundInterval);
        roundInterval = setInterval(() => {
            if (!active) return;
            roundTime--;
            updateHUD();

            if (roundTime <= 0) {
                if (isHuntedRound && !isMoneyDisabledInLobby()) {
                    const survReward = Math.round((1500 + callbacks.getTagBonus() * 2) * mapMult);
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
        const mapName = currentMap === 'forest2' ? 'Forest 2.0 (x2.5)' : 'Forest';
        document.getElementById('hud-round').textContent = `⏳ Раунд ${roundNumber}: ${roundTime} с | ${mapName} | ${callbacks.getNickname()}`;
        document.getElementById('hud-money').textContent = callbacks.getMoneyFormatted();
    }

    function moveAndCollideAxis(pos, radius, height, dx, dy, dz) {
        let grounded = false;
        let touchingWall = false;
        const stepUpHeight = 0.72; // Плавный подъём на любые рампы и ступеньки без застревания

        if (dx !== 0) {
            pos.x += dx;
            for (let i = 0; i < colliders.length; i++) {
                const c = colliders[i];
                if (pos.x + radius > c.minX && pos.x - radius < c.maxX &&
                    pos.z + radius > c.minZ && pos.z - radius < c.maxZ &&
                    pos.y + height > c.minY + 0.05 && pos.y < c.maxY - 0.05) {
                    const diffY = c.maxY - pos.y;
                    if (diffY > 0 && diffY <= stepUpHeight) {
                        pos.y = c.maxY;
                        grounded = true;
                    } else {
                        if (dx > 0) pos.x = c.minX - radius;
                        else pos.x = c.maxX + radius;
                        if (c.isWall) touchingWall = true;
                    }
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
                    const diffY = c.maxY - pos.y;
                    if (diffY > 0 && diffY <= stepUpHeight) {
                        pos.y = c.maxY;
                        grounded = true;
                    } else {
                        if (dz > 0) pos.z = c.minZ - radius;
                        else pos.z = c.maxZ + radius;
                        if (c.isWall) touchingWall = true;
                    }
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

        const maxYLimit = currentMap === 'forest2' ? 53.0 : 35.3;
        if (pos.x < -mapHalfBound) { pos.x = -mapHalfBound; touchingWall = true; }
        if (pos.x > mapHalfBound) { pos.x = mapHalfBound; touchingWall = true; }
        if (pos.z < -mapHalfBound) { pos.z = -mapHalfBound; touchingWall = true; }
        if (pos.z > mapHalfBound) { pos.z = mapHalfBound; touchingWall = true; }
        if (pos.y > maxYLimit) pos.y = maxYLimit;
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
        const maxSpeed = stats.speed || 16.5;

        // Новая честная физика без распрыжки (bhop): плавный разгон и мгновенное гашение инерции
        let forward = 0, right = 0;
        if (keys['KeyW']) forward -= 1;
        if (keys['KeyS']) forward += 1;
        if (keys['KeyA']) right -= 1;
        if (keys['KeyD']) right += 1;

        const sinY = Math.sin(yaw);
        const cosY = Math.cos(yaw);
        let wishX = (right * cosY + forward * sinY);
        let wishZ = (-right * sinY + forward * cosY);
        const wishLen = Math.hypot(wishX, wishZ);

        if (wishLen > 0) {
            wishX = (wishX / wishLen) * maxSpeed;
            wishZ = (wishZ / wishLen) * maxSpeed;
            const accel = onGround ? 18.0 : 8.5;
            playerVel.x += (wishX - playerVel.x) * Math.min(1, accel * dt);
            playerVel.z += (wishZ - playerVel.z) * Math.min(1, accel * dt);
            swingTime += dt * 11;
        } else {
            const friction = onGround ? 16.0 : 4.0;
            playerVel.x -= playerVel.x * Math.min(1, friction * dt);
            playerVel.z -= playerVel.z * Math.min(1, friction * dt);
            swingTime = 0;
        }

        // Жёсткий ограничитель горизонтальной скорости (полностью убирает bhop-разгон!)
        const horizSpeed = Math.hypot(playerVel.x, playerVel.z);
        if (horizSpeed > maxSpeed) {
            playerVel.x = (playerVel.x / horizSpeed) * maxSpeed;
            playerVel.z = (playerVel.z / horizSpeed) * maxSpeed;
        }

        if (leftArm && rightArm) {
            leftArm.position.y = -0.35 + Math.sin(swingTime) * 0.08;
            rightArm.position.y = -0.35 - Math.sin(swingTime) * 0.08;
        }

        const nearWall = checkWallProximity(playerPos, 0.85, 2.2);

        if (keys['Space']) {
            if (onGround) {
                playerVel.y = stats.jump || 14.0;
                onGround = false;
            } else if (nearWall && playerPos.y < (currentMap === 'forest2' ? 52.0 : 34.5)) {
                playerVel.y = stats.climb || 12.5;
            }
        }

        playerVel.y -= 34 * dt;
        if (playerVel.y < -45) playerVel.y = -45;

        const res = moveAndCollideAxis(playerPos, 0.85, 2.2, playerVel.x * dt, playerVel.y * dt, playerVel.z * dt);
        if (res.grounded && playerVel.y <= 0) {
            playerVel.y = 0;
            onGround = true;
        } else if (playerVel.y < 0) {
            onGround = false;
        }

        if (skyMesh) skyMesh.position.copy(playerPos);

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
                        x: playerPos.x, y: playerPos.y, z: playerPos.z,
                        yaw: yaw + Math.PI, swing: swingTime, isLava: isHuntedRound
                    });
                }
            } catch (e) {}
            syncRemotePlayers();
        }

        // Умный ИИ ботов: обход препятствий, подъём по рампам и карабканье на высоту к игроку
        for (let idx = 0; idx < bots.length; idx++) {
            const b = bots[idx];
            if (b.taggedCooldown > 0) b.taggedCooldown -= dt;

            const toPlayer = new THREE.Vector3().subVectors(playerPos, b.mesh.position);
            const horizDist = Math.hypot(toPlayer.x, toPlayer.z);
            const heightDiff = playerPos.y - b.mesh.position.y;
            const flatToPlayer = new THREE.Vector3(toPlayer.x, 0, toPlayer.z);
            if (flatToPlayer.lengthSq() > 0.001) flatToPlayer.normalize();

            // Проверка застревания каждые 0.5 сек: если бот не сдвинулся, он меняет угол обхода!
            b.stuckTimer += dt;
            if (b.stuckTimer >= 0.45) {
                const moved = b.mesh.position.distanceTo(b.lastCheckPos);
                if (moved < 0.65) {
                    b.steerBias = -b.steerBias;
                    b.velY = 14.5; // Прыжок при обходе препятствия
                }
                b.lastCheckPos.copy(b.mesh.position);
                b.stuckTimer = 0;
            }

            if (isHuntedRound || b.isBoss) {
                // Преследование игрока (включая умных боссов tapo4ek и sane4ek)
                if (horizDist > 0.2) {
                    b.dir.lerp(flatToPlayer, Math.min(1, (b.isBoss ? 9.0 : 5.5) * dt)).normalize();
                }
                if (isHuntedRound && horizDist < 2.2 && Math.abs(heightDiff) < 2.5) {
                    if (!isMoneyDisabledInLobby()) {
                        callbacks.onEarnMoney(-1000);
                        showInGameToast("Тебя поймала лава-горилла! Штраф -$1,000", true);
                    }
                    callbacks.playSound('tag');
                    roundNumber++;
                    startRound();
                    return;
                }
            } else {
                // Умное убегание от игрока с уклонением от стен и выбором свободного пространства
                if (horizDist < 34 && horizDist > 0.1) {
                    const away = flatToPlayer.clone().negate();
                    // Слегка подворачиваем, чтобы не бежать тупо в угол карты
                    const sideAngle = b.steerBias * 0.35;
                    const cosA = Math.cos(sideAngle), sinA = Math.sin(sideAngle);
                    const smartAway = new THREE.Vector3(away.x * cosA - away.z * sinA, 0, away.x * sinA + away.z * cosA);
                    b.dir.lerp(smartAway, Math.min(1, 5.0 * dt)).normalize();
                } else {
                    b.changeDirTimer -= dt;
                    if (b.changeDirTimer <= 0) {
                        b.changeDirTimer = 1.4 + Math.random() * 2.0;
                        const angle = Math.random() * Math.PI * 2;
                        b.dir.set(Math.cos(angle), 0, Math.sin(angle));
                    }
                }
            }

            b.mesh.rotation.y = Math.atan2(b.dir.x, b.dir.z);
            b.jumpTimer -= dt;
            b.velY -= 34 * dt;

            const bCol = moveAndCollideAxis(b.mesh.position, 0.9, 3.0, b.dir.x * b.speed * dt, b.velY * dt, b.dir.z * b.speed * dt);

            if (bCol.touchingWall) {
                // Если игрок выше — бот активно карабкается по стене/дереву вверх к игроку!
                if ((isHuntedRound || b.isBoss) && heightDiff > 1.2) {
                    b.velY = b.isBoss ? 15.5 : 13.5;
                } else {
                    // Иначе плавно огибает препятствие в сторону steerBias, а не стоит лицом в стену!
                    const perp = new THREE.Vector3(-b.dir.z * b.steerBias, 0, b.dir.x * b.steerBias);
                    b.dir.lerp(perp, 0.65).normalize();
                    if (bCol.grounded) b.velY = 13.0;
                }
            } else if (bCol.grounded && b.velY <= 0) {
                b.velY = 0;
                if (b.jumpTimer <= 0 || (heightDiff > 2.5 && horizDist < 18)) {
                    b.velY = b.isBoss ? 15.0 : 13.5;
                    b.jumpTimer = (b.isBoss ? 0.7 : 1.3) + Math.random() * 1.5;
                }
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

    window.addEventListener('keyup', (e) => { keys[e.code] = false; }, true);

    document.addEventListener('pointerlockchange', () => {
        if (active && document.pointerLockElement !== document.getElementById('gtag-canvas')) exit();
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
            const mapMult = currentMap === 'forest2' ? 2.5 : 1.0;
            const baseReward = Math.round((100 + callbacks.getTagBonus()) * mapMult);
            const noMoney = isMoneyDisabledInLobby();

            bots.forEach((b) => {
                if (b.taggedCooldown <= 0 && playerPos.distanceTo(b.mesh.position) < reach) {
                    b.taggedCooldown = 3.0;
                    callbacks.onTagBot();
                    callbacks.playSound('tag');
                    if (noMoney) {
                        showInGameToast("Таг! (В лобби деньги не начисляются)", false);
                    } else if (b.isBoss) {
                        callbacks.onMultiplyMoney(1.5);
                        showInGameToast(`🔥 БОСС ${b.mesh.userData.nickText} ОСАЛЕН! Баланс x1.5!`, false);
                    } else {
                        callbacks.onEarnMoney(baseReward);
                        showInGameToast("Таг! +$" + baseReward, false);
                    }
                    updateHUD();
                    const spread = currentMap === 'forest2' ? 360 : 140;
                    b.mesh.position.set((Math.random() - 0.5) * spread, 12, (Math.random() - 0.5) * spread);
                }
            });

            if (isSafeMPConnected()) {
                const remoteMap = getSafeRemotePlayers();
                Object.keys(remoteMap).forEach(id => {
                    const mesh = remotePlayerMeshes[id];
                    if (mesh && playerPos.distanceTo(mesh.position) < reach && typeof GTagMultiplayer.sendTag === 'function') {
                        GTagMultiplayer.sendTag(id);
                        callbacks.onTagBot();
                        callbacks.playSound('tag');
                        if (noMoney) {
                            showInGameToast("Осален игрок! (В лобби деньги отключены)", false);
                        } else {
                            callbacks.onEarnMoney(baseReward);
                            showInGameToast("Осален игрок! +$" + baseReward, false);
                        }
                        updateHUD();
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

    return { init, start, exit, updateHUD, isActive: () => active };
})();
