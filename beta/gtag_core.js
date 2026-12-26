// gtag_core.js - Физика без bhop, умный ИИ ботов (wall-climb, wall-run, предсказание) и боссы tapo4ek / sane4ek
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
    let lastPlayerPos = new THREE.Vector3(0, 14, -2);
    let playerMoveVec = new THREE.Vector3(0, 0, 0);
    let onGround = false;
    let leftArm = null, rightArm = null, swingTime = 0;
    let armMaterial = null;

    let currentMap = 'forest';
    let currentDiff = 'medium';
    let mapHalfSize = 115;

    let roundNumber = 1;
    let roundTime = 60;
    let roundInterval = null;
    let isHuntedRound = false;
    let lastTime = 0;
    let hudBannerTimeout = null;

    let callbacks = {
        getTagBonus: () => 0,
        getGTagStats: () => ({ speed: 20.0, jump: 14.5, climb: 13.5, reach: 4.8, hat: 'none' }),
        getSensitivity: () => 0.0022,
        getFov: () => 75,
        getGraphicsHigh: () => true,
        getNickname: () => "Player",
        getColor: () => "#3a86ff",
        getMoneyFormatted: () => "0",
        getMoneyRaw: () => 0,
        playSound: () => {},
        onEarnMoney: () => {},
        onMultiplyMoney: null,
        onTagBot: () => {},
        onExit: () => {}
    };

    function getMapMultiplier() {
        return currentMap === 'forest2' ? 2.5 : 1.0;
    }

    function getDiffConfig() {
        if (currentDiff === 'easy') return { speedMult: 0.85, climbSpeed: 11.0, predictTime: 0.25 };
        if (currentDiff === 'hard') return { speedMult: 1.22, climbSpeed: 16.5, predictTime: 0.85 };
        return { speedMult: 1.0, climbSpeed: 13.8, predictTime: 0.55 };
    }

    function isInMultiplayerLobby() {
        try {
            if (typeof GTagMultiplayer !== 'undefined' && typeof GTagMultiplayer.isConnected === 'function') {
                return !!GTagMultiplayer.isConnected();
            }
        } catch (e) {}
        return false;
    }

    function getSafeRemotePlayers() {
        try {
            if (typeof GTagMultiplayer !== 'undefined') {
                if (typeof GTagMultiplayer.getRemotePlayers === 'function') return GTagMultiplayer.getRemotePlayers() || {};
                if (typeof GTagMultiplayer.getPlayers === 'function') return GTagMultiplayer.getPlayers() || {};
                if (GTagMultiplayer.remotePlayers && typeof GTagMultiplayer.remotePlayers === 'object') return GTagMultiplayer.remotePlayers;
            }
        } catch (e) {}
        return {};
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
            blade.position.y = 0.65;
            hatGroup.add(dome, blade);
        } else if (hatId === 'vr_headset') {
            const white = new THREE.MeshLambertMaterial({ color: 0xf8fafc });
            const dark = new THREE.MeshLambertMaterial({ color: 0x0f172a });
            const visor = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.44, 0.34), white);
            visor.position.set(0, -0.35, 0.44);
            const strap = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.14, 1.06), dark);
            strap.position.set(0, -0.32, 0);
            hatGroup.add(visor, strap);
        } else if (hatId === 'cowboy') {
            const brown = new THREE.MeshLambertMaterial({ color: 0x78350f });
            const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.92, 0.92, 0.07, 16), brown);
            const top = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.52, 0.52, 14), brown);
            top.position.y = 0.26;
            hatGroup.add(brim, top);
        }
        return hatGroup;
    }

    function createNicknameSprite(text, isLava = false, isBoss = false) {
        const canvas = document.createElement('canvas');
        canvas.width = 512;
        canvas.height = 128;
        const ctx = canvas.getContext('2d');

        if (isBoss) {
            ctx.fillStyle = 'rgba(127, 29, 29, 0.94)';
            ctx.fillRect(30, 18, 452, 92);
            ctx.lineWidth = 8;
            ctx.strokeStyle = '#ff1e42';
            ctx.strokeRect(30, 18, 452, 92);
            ctx.shadowColor = '#ff0033';
            ctx.shadowBlur = 18;
            ctx.fillStyle = '#ff4d6d';
            ctx.font = '900 46px "Segoe UI", sans-serif';
        } else {
            ctx.fillStyle = isLava ? 'rgba(153, 27, 27, 0.85)' : 'rgba(15, 23, 42, 0.78)';
            ctx.fillRect(46, 24, 420, 80);
            ctx.lineWidth = 5;
            ctx.strokeStyle = isLava ? '#f87171' : '#38bdf8';
            ctx.strokeRect(46, 24, 420, 80);
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 42px "Segoe UI", sans-serif';
        }
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(text || 'Player', 256, 65);

        const tex = new THREE.CanvasTexture(canvas);
        const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
        const sprite = new THREE.Sprite(mat);
        sprite.scale.set(isBoss ? 5.2 : 4.2, isBoss ? 1.3 : 1.05, 1);
        sprite.position.set(0, 3.95, 0);
        return sprite;
    }

    function createGorillaMesh(colorHex, isLava = false, nickText = "Player", hatId = 'none', isBoss = false) {
        const group = new THREE.Group();
        let furTex = null;
        try {
            if (typeof GameTextures !== 'undefined' && typeof GameTextures.fur === 'function') furTex = GameTextures.fur();
        } catch (e) {}

        const mat = new THREE.MeshLambertMaterial({
            map: furTex,
            color: isBoss ? 0xd90429 : (isLava ? 0xff3b00 : colorHex),
            emissive: isBoss ? 0x7f1d1d : (isLava ? 0x661100 : 0x000000)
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

        const nickSprite = createNicknameSprite(nickText, isLava, isBoss);
        group.add(nickSprite);

        group.userData = { lArm, rArm, mat, nickSprite, hatContainer, currentHat: hatId, nickText, isLava, isBoss };
        return group;
    }

    function clearWorld() {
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

    function rebuildCurrentMap() {
        clearWorld();
        if (typeof window.GTagMapBuilder !== 'undefined' && typeof window.GTagMapBuilder.build === 'function') {
            const res = window.GTagMapBuilder.build(scene, currentMap);
            colliders = res.colliders || [];
            skyMesh = res.skyMesh || null;
            mapHalfSize = res.halfSize || 115;
        }
    }

    function spawnBots() {
        bots.forEach(b => scene.remove(b.mesh));
        bots = [];

        const dCfg = getDiffConfig();
        const botConfigs = [
            { color: 0x3a86ff, nick: "Jman_Bot", hat: "propeller" },
            { color: 0x8338ec, nick: "VMT_Bot", hat: "tophat" },
            { color: 0xff006e, nick: "Pursuit_Bot", hat: "crown" },
            { color: 0xfb5607, nick: "Elliot_Bot", hat: "cowboy" },
            { color: 0xffbe0b, nick: "K9_Bot", hat: "vr_headset" },
            { color: 0x06d6a0, nick: "PBBV_Bot", hat: "none" },
            { color: 0x118ab2, nick: "Daisy_Bot", hat: "propeller" },
            { color: 0xef476f, nick: "Echo_Bot", hat: "tophat" }
        ];

        const spread = currentMap === 'forest2' ? 220 : 75;
        for (let i = 0; i < botConfigs.length; i++) {
            const cfg = botConfigs[i];
            const mesh = createGorillaMesh(cfg.color, isHuntedRound, cfg.nick, cfg.hat, false);
            mesh.position.set((Math.random() - 0.5) * spread * 2, 1.5, (Math.random() - 0.5) * spread * 2);
            scene.add(mesh);
            bots.push({
                mesh,
                isBoss: false,
                velY: 0,
                speed: (15.5 + (i % 3) * 0.7) * dCfg.speedMult,
                climbSpeed: dCfg.climbSpeed,
                predictTime: dCfg.predictTime,
                dir: new THREE.Vector3(Math.random() - 0.5, 0, Math.random() - 0.5).normalize(),
                strafeSign: (i % 2 === 0 ? 1 : -1),
                stuckTimer: 0,
                lastCheckPos: mesh.position.clone(),
                taggedCooldown: 0
            });
        }

        if (currentMap === 'forest2') {
            const bosses = [
                { nick: "tapo4ek", hat: "crown", pos: [95, 2, 95] },
                { nick: "sane4ek", hat: "vr_headset", pos: [-95, 2, -95] }
            ];
            bosses.forEach((bInfo, idx) => {
                const mesh = createGorillaMesh(0xd90429, true, bInfo.nick, bInfo.hat, true);
                mesh.position.set(bInfo.pos[0], bInfo.pos[1], bInfo.pos[2]);
                scene.add(mesh);
                bots.push({
                    mesh,
                    isBoss: true,
                    velY: 0,
                    speed: 23.8,
                    climbSpeed: 19.5,
                    predictTime: 1.05,
                    dir: new THREE.Vector3(0, 0, 1),
                    strafeSign: idx === 0 ? 1 : -1,
                    stuckTimer: 0,
                    lastCheckPos: mesh.position.clone(),
                    taggedCooldown: 0
                });
            });
        }
    }

    function syncRemotePlayers() {
        const remoteMap = isInMultiplayerLobby() ? getSafeRemotePlayers() : {};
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
                mesh = createGorillaMesh(p.color || "#3a86ff", !!p.isLava, p.nick || "Player", p.hat || 'none', false);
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

    function start(options = {}) {
        if (options && options.map) currentMap = options.map;
        if (options && options.difficulty) currentDiff = options.difficulty;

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
            showInGameToast("Ошибка: Three.js не загрузился", true);
            return;
        }

        try {
            if (!renderer) {
                scene = new THREE.Scene();
                scene.background = new THREE.Color(0xb8739e);
                scene.fog = new THREE.Fog(0xb8739e, 75, 480);

                const w = window.innerWidth || 1280;
                const h = window.innerHeight || 720;
                camera = new THREE.PerspectiveCamera(callbacks.getFov(), w / h, 0.1, 650);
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

            scene.fog.far = currentMap === 'forest2' ? 580 : 260;
            rebuildCurrentMap();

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

        playerPos.set(0, 14.0, -2);
        lastPlayerPos.copy(playerPos);
        playerVel.set(0, 0, 0);
        yaw = Math.PI;
        pitch = 0;

        if (armMaterial) armMaterial.color.set(isHuntedRound ? "#ff3b00" : callbacks.getColor());

        const warnEl = document.getElementById('hud-warning');
        const roleEl = document.getElementById('hud-role');
        const mult = getMapMultiplier();
        const tagReward = Math.floor((100 + callbacks.getTagBonus()) * mult);
        const inLobby = isInMultiplayerLobby();

        if (inLobby) {
            warnEl.style.display = 'none';
            roleEl.textContent = "Режим: Лобби (награды отключены)";
            roleEl.style.color = "#38bdf8";
        } else if (isHuntedRound) {
            warnEl.style.display = 'block';
            roleEl.textContent = "Режим: УБЕГАЙ ОТ ЛАВА-ГОРИЛЛ!";
            roleEl.style.color = "#ff4d6d";
        } else {
            warnEl.style.display = 'none';
            roleEl.textContent = "Режим: Водящий (+$" + tagReward + " за таг)";
            roleEl.style.color = "#4ade80";
        }

        let allowBots = true;
        if (inLobby && typeof GTagMultiplayer !== 'undefined' && typeof GTagMultiplayer.getLobbySettings === 'function') {
            const lSet = GTagMultiplayer.getLobbySettings();
            if (lSet && lSet.withBots === false) allowBots = false;
            if (lSet && lSet.botDifficulty) currentDiff = lSet.botDifficulty;
        }

        if (allowBots) spawnBots();
        else { bots.forEach(b => scene.remove(b.mesh)); bots = []; }

        updateHUD();

        clearInterval(roundInterval);
        roundInterval = setInterval(() => {
            if (!active) return;
            roundTime--;
            updateHUD();

            if (roundTime <= 0) {
                if (isHuntedRound && !isInMultiplayerLobby()) {
                    const survReward = Math.floor((1500 + callbacks.getTagBonus() * 2) * getMapMultiplier());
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
        const modeLabel = isInMultiplayerLobby() ? 'Лобби (без наград)' : mapName;
        document.getElementById('hud-round').textContent = `⏳ Раунд ${roundNumber}: ${roundTime} с | ${modeLabel} | ${callbacks.getNickname()}`;
        document.getElementById('hud-money').textContent = callbacks.getMoneyFormatted();
    }

    function moveAndCollideAxis(pos, radius, height, dx, dy, dz) {
        let grounded = false;
        let touchingWall = false;
        const stepUp = 0.78;

        if (dx !== 0) {
            pos.x += dx;
            for (let i = 0; i < colliders.length; i++) {
                const c = colliders[i];
                if (pos.x + radius > c.minX && pos.x - radius < c.maxX &&
                    pos.z + radius > c.minZ && pos.z - radius < c.maxZ &&
                    pos.y + height > c.minY + 0.05 && pos.y < c.maxY - 0.02) {
                    const diffY = c.maxY - pos.y;
                    if (diffY > 0 && diffY <= stepUp) {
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
                    pos.y + height > c.minY + 0.05 && pos.y < c.maxY - 0.02) {
                    const diffY = c.maxY - pos.y;
                    if (diffY > 0 && diffY <= stepUp) {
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

        const bound = mapHalfSize - 0.85;
        const maxH = currentMap === 'forest2' ? 52.0 : 35.3;
        if (pos.x < -bound) { pos.x = -bound; touchingWall = true; }
        if (pos.x > bound) { pos.x = bound; touchingWall = true; }
        if (pos.z < -bound) { pos.z = -bound; touchingWall = true; }
        if (pos.z > bound) { pos.z = bound; touchingWall = true; }
        if (pos.y > maxH) { pos.y = maxH; }
        if (pos.y < 0) { pos.y = 0; grounded = true; }

        return { grounded, touchingWall };
    }

    function checkWallProximity(pos, radius, height) {
        const probe = radius + 0.42;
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
        const maxWalkSpeed = 20.0;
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
            wishX = (wishX / wishLen) * maxWalkSpeed;
            wishZ = (wishZ / wishLen) * maxWalkSpeed;
            swingTime += dt * 12;
        } else {
            wishX = 0;
            wishZ = 0;
            swingTime = 0;
        }

        // Физика без bhop: жёсткое гашение инерции и строгий потолок скорости
        const accel = onGround ? 28.0 : 14.0;
        const blend = Math.min(1, accel * dt);
        playerVel.x += (wishX - playerVel.x) * blend;
        playerVel.z += (wishZ - playerVel.z) * blend;
        const horizSpeed = Math.hypot(playerVel.x, playerVel.z);
        if (horizSpeed > maxWalkSpeed) {
            playerVel.x = (playerVel.x / horizSpeed) * maxWalkSpeed;
            playerVel.z = (playerVel.z / horizSpeed) * maxWalkSpeed;
        }

        if (leftArm && rightArm) {
            leftArm.position.y = -0.35 + Math.sin(swingTime) * 0.08;
            rightArm.position.y = -0.35 - Math.sin(swingTime) * 0.08;
        }

        const nearWall = checkWallProximity(playerPos, 0.85, 2.2);
        if (keys['Space']) {
            if (onGround) {
                playerVel.y = 14.5;
                onGround = false;
            } else if (nearWall && playerPos.y < (currentMap === 'forest2' ? 51.0 : 34.5)) {
                playerVel.y = stats.climb || 13.5;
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

        if (dt > 0.001) {
            playerMoveVec.subVectors(playerPos, lastPlayerPos).divideScalar(dt);
            lastPlayerPos.copy(playerPos);
        }

        if (skyMesh) skyMesh.position.copy(playerPos);

        camera.position.set(playerPos.x, playerPos.y + 1.8, playerPos.z);
        camera.rotation.order = 'YXZ';
        camera.rotation.y = yaw;
        camera.rotation.x = pitch;

        if (isInMultiplayerLobby()) {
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
        }

        // Умный ИИ ботов: предсказание траектории, обход препятствий, wall-climb и wall-run
        for (let idx = 0; idx < bots.length; idx++) {
            const b = bots[idx];
            if (b.taggedCooldown > 0) b.taggedCooldown -= dt;

            const predictedTarget = new THREE.Vector3(
                playerPos.x + playerMoveVec.x * b.predictTime,
                playerPos.y,
                playerPos.z + playerMoveVec.z * b.predictTime
            );

            const toTarget = new THREE.Vector3().subVectors(predictedTarget, b.mesh.position);
            const flatDist = Math.hypot(toTarget.x, toTarget.z);
            const heightDiff = playerPos.y - b.mesh.position.y;

            const shouldChase = isHuntedRound || b.isBoss;

            if (shouldChase) {
                if (flatDist > 0.2) {
                    b.dir.set(toTarget.x, 0, toTarget.z).normalize();
                }
                const fullDist = playerPos.distanceTo(b.mesh.position);
                if (fullDist < 2.35 && !isInMultiplayerLobby()) {
                    const penalty = b.isBoss ? -5000 : -1000;
                    callbacks.onEarnMoney(penalty);
                    callbacks.playSound('tag');
                    showInGameToast(b.isBoss ? `Босс ${b.mesh.userData.nickText} поймал тебя!` : "Тебя поймала лава-горилла! Штраф -$1,000", true);
                    roundNumber++;
                    startRound();
                    return;
                }
            } else {
                // Убегающий бот: если игрок близко, уходит в сторону и меняет угол при приближении к стене
                if (flatDist < 32 && flatDist > 0.1) {
                    const away = new THREE.Vector3(-toTarget.x, 0, -toTarget.z).normalize();
                    const perp = new THREE.Vector3(-away.z * b.strafeSign, 0, away.x * b.strafeSign);
                    b.dir.copy(away).multiplyScalar(0.82).addScaledVector(perp, 0.35).normalize();
                } else {
                    b.stuckTimer += dt;
                    if (b.stuckTimer > 2.2) {
                        b.stuckTimer = 0;
                        const ang = Math.random() * Math.PI * 2;
                        b.dir.set(Math.cos(ang), 0, Math.sin(ang));
                    }
                }
            }

            // Проверка на застревание: если бот почти не сдвинулся за 0.4с, он огибает стену (wall-run) и лезет вверх (wall-climb)
            b.stuckTimer += dt;
            if (b.stuckTimer >= 0.4) {
                const moved = b.mesh.position.distanceTo(b.lastCheckPos);
                if (moved < 1.1) {
                    b.strafeSign *= -1;
                    const side = new THREE.Vector3(-b.dir.z * b.strafeSign, 0, b.dir.x * b.strafeSign);
                    b.dir.addScaledVector(side, 0.95).normalize();
                    b.velY = b.climbSpeed;
                }
                b.lastCheckPos.copy(b.mesh.position);
                b.stuckTimer = 0;
            }

            b.mesh.rotation.y = Math.atan2(b.dir.x, b.dir.z);
            b.velY -= 32 * dt;

            const bCol = moveAndCollideAxis(b.mesh.position, 0.9, 3.0, b.dir.x * b.speed * dt, b.velY * dt, b.dir.z * b.speed * dt);
            const botNearWall = checkWallProximity(b.mesh.position, 0.95, 3.0);

            if (bCol.grounded && b.velY <= 0) {
                b.velY = 0;
                if (heightDiff > 2.2 || bCol.touchingWall || Math.random() < 0.03) {
                    b.velY = 14.5;
                }
            } else if ((bCol.touchingWall || botNearWall) && (heightDiff > 0.5 || !shouldChase)) {
                // Wall-climb + Wall-run вдоль поверхности вверх к игроку
                b.velY = b.climbSpeed;
                const wallSlide = new THREE.Vector3(-b.dir.z * b.strafeSign, 0, b.dir.x * b.strafeSign);
                moveAndCollideAxis(b.mesh.position, 0.9, 3.0, wallSlide.x * b.speed * 0.45 * dt, 0, wallSlide.z * b.speed * 0.45 * dt);
            }

            const t = now * 0.014 + idx;
            b.mesh.userData.lArm.rotation.x = -0.35 + Math.sin(t) * 0.6;
            b.mesh.userData.rArm.rotation.x = -0.35 - Math.sin(t) * 0.6;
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
            const inLobby = isInMultiplayerLobby();
            const baseReward = Math.floor((100 + callbacks.getTagBonus()) * getMapMultiplier());

            bots.forEach((b) => {
                if (b.taggedCooldown <= 0 && playerPos.distanceTo(b.mesh.position) < reach) {
                    b.taggedCooldown = 3.0;
                    callbacks.playSound('tag');
                    if (!inLobby) {
                        if (b.isBoss) {
                            const curMoney = typeof callbacks.getMoneyRaw === 'function' ? callbacks.getMoneyRaw() : 0;
                            const bonus = Math.max(1000000, Math.floor(curMoney * 0.5));
                            callbacks.onEarnMoney(bonus);
                            showInGameToast(`🔥 БОСС ${b.mesh.userData.nickText} ПОВЕРЖЕН! Баланс x1.5 (+$${bonus})!`, false);
                        } else {
                            callbacks.onEarnMoney(baseReward);
                            showInGameToast("Таг! +$" + baseReward, false);
                        }
                        callbacks.onTagBot();
                    } else {
                        showInGameToast("Таг в лобби!", false);
                    }
                    updateHUD();
                    const sp = currentMap === 'forest2' ? 350 : 140;
                    b.mesh.position.set((Math.random() - 0.5) * sp, 14, (Math.random() - 0.5) * sp);
                }
            });

            if (inLobby) {
                const remoteMap = getSafeRemotePlayers();
                Object.keys(remoteMap).forEach(id => {
                    const mesh = remotePlayerMeshes[id];
                    if (mesh && playerPos.distanceTo(mesh.position) < reach && typeof GTagMultiplayer.sendTag === 'function') {
                        GTagMultiplayer.sendTag(id);
                        callbacks.playSound('tag');
                        showInGameToast("Осален игрок!", false);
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
