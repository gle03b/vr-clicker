(function() {
  if (window.__VR_APP_PATCH_V3__) return;
  window.__VR_APP_PATCH_V3__ = true;

  let selectedMap = 'forest';
  let selectedDiff = 'medium';
  let f2Unlocked = localStorage.getItem('vr_forest2_unlocked') === '1';

  const EXTRA_HEADSETS = [
    { id: 12, name: 'Meta Quest Pro Max', cost: 6500000000000, cpc: 1400000000, desc: 'Нейро-трекинг мимики и глаз', color: '#0082fb' },
    { id: 13, name: 'StarVR One Titan', cost: 85000000000000, cpc: 12000000000, desc: 'Сверхширокий угол обзора 210°', color: '#38bdf8' },
    { id: 14, name: 'HoloLens 4 Neural', cost: 1200000000000000, cpc: 110000000000, desc: 'Полная голография окружения', color: '#a855f7' },
    { id: 15, name: 'Quantum Reality Helmet', cost: 18000000000000000, cpc: 950000000000, desc: 'Квантовая симуляция атомов', color: '#f43f5e' },
    { id: 16, name: 'Omniverse Pod VR', cost: 280000000000000000, cpc: 8500000000000, desc: 'Бесконечная мультивселенная', color: '#f59e0b' },
    { id: 17, name: 'Singularity Core ∞', cost: 4500000000000000000, cpc: 75000000000000, desc: 'Абсолютная виртуальная реальность', color: '#00f5d4' }
  ];

  function makeExtraSvg(col) {
    return `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><rect x="20" y="62" width="160" height="84" rx="28" fill="#090d16" stroke="${col}" stroke-width="5"/><circle cx="68" cy="104" r="16" fill="#0f172a" stroke="${col}" stroke-width="3"/><circle cx="132" cy="104" r="16" fill="#0f172a" stroke="${col}" stroke-width="3"/><path d="M86 104 L114 104" stroke="${col}" stroke-width="4"/></svg>`;
  }

  function injectSixDayEconomyAndHeadsets() {
    const patchInterval = setInterval(() => {
      const shopBox = document.getElementById('shop-list');
      if (!shopBox) return;

      const activeTab = document.querySelector('.tab-btn.active');
      const tabName = activeTab ? activeTab.getAttribute('data-tab') : '';

      if (tabName === 'gtag') {
        shopBox.querySelectorAll('div').forEach(card => {
          const t = card.textContent || '';
          if (t.includes('Скорость бега') || t.includes('Сила прыжка')) {
            card.style.display = 'none';
          }
        });
      }

      if (tabName === 'headsets' && !shopBox.dataset.extraAdded) {
        shopBox.dataset.extraAdded = '1';
        let ownedExtra = [];
        try { ownedExtra = JSON.parse(localStorage.getItem('vr_extra_hs') || '[]'); } catch (e) {}

        EXTRA_HEADSETS.forEach(hs => {
          const isOwned = ownedExtra.includes(hs.id);
          const row = document.createElement('div');
          row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #cbd5e1;border-radius:14px;padding:10px 14px;margin-bottom:10px;gap:12px;';
          row.innerHTML = `<div style="width:50px;height:50px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:12px;border:1px solid #e2e8f0;">${makeExtraSvg(hs.color).replace(/width="195" height="195" style="[^"]*"/, 'width="44" height="44"')}</div><div style="flex:1;min-width:0;"><div style="font-weight:700;font-size:14px;color:#0f172a;">${hs.name}</div><div style="font-size:12px;color:#64748b;">${hs.desc} • <b>+$${formatNum(hs.cpc)}/клик</b></div></div><button data-extra-hs="${hs.id}" style="background:${isOwned ? '#16a34a' : '#0082fb'};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap;">${isOwned ? 'Надеть' : '$' + formatNum(hs.cost)}</button>`;
          shopBox.appendChild(row);

          const btn = row.querySelector('button');
          btn.onclick = () => {
            const cur = getPlayerMoney();
            if (ownedExtra.includes(hs.id)) {
              equipExtraHeadset(hs);
              btn.textContent = 'Надето';
              btn.style.background = '#16a34a';
            } else if (cur >= hs.cost) {
              setPlayerMoney(cur - hs.cost);
              ownedExtra.push(hs.id);
              localStorage.setItem('vr_extra_hs', JSON.stringify(ownedExtra));
              equipExtraHeadset(hs);
              btn.textContent = 'Надето';
              btn.style.background = '#16a34a';
            }
          };
        });
      }
      if (tabName !== 'headsets') {
        delete shopBox.dataset.extraAdded;
      }
    }, 300);

    if (window.GTagUpgrades && typeof window.GTagUpgrades.getStats === 'function') {
      const origGetStats = window.GTagUpgrades.getStats;
      window.GTagUpgrades.getStats = function() {
        const s = origGetStats.apply(this, arguments) || {};
        s.speed = 20.0;
        s.jump = 14.5;
        return s;
      };
    }
  }

  function equipExtraHeadset(hs) {
    const nameEl = document.getElementById('current-headset-name');
    if (nameEl) nameEl.textContent = hs.name;
    const visEl = document.getElementById('headset-visual');
    if (visEl) {
      visEl.dataset.renderedId = String(hs.id);
      visEl.innerHTML = makeExtraSvg(hs.color);
    }
    const hintEl = document.getElementById('click-hint');
    if (hintEl) hintEl.textContent = 'Нажми по VR-гарнитуре: +$' + formatNum(hs.cpc);
    localStorage.setItem('vr_equipped_extra', JSON.stringify(hs));
  }

  function formatNum(n) {
    if (!isFinite(n) || n < 0) return '0';
    if (n < 1000) return Math.floor(n).toString();
    const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
    let u = -1, val = n;
    while (val >= 1000 && u < units.length - 1) { val /= 1000; u++; }
    return val.toFixed(val >= 100 ? 1 : 2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1') + units[u];
  }

  function getPlayerMoney() {
    try {
      const raw = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10');
      if (raw) {
        const d = JSON.parse(raw);
        if (typeof d.money === 'number') return d.money;
      }
    } catch (e) {}
    return 0;
  }

  function setPlayerMoney(newVal) {
    const val = Math.max(0, newVal);
    try {
      ['vrClickerSave_main', 'vrClickerSave_v10'].forEach(k => {
        const raw = localStorage.getItem(k);
        if (raw) {
          const d = JSON.parse(raw);
          d.money = val;
          localStorage.setItem(k, JSON.stringify(d));
        }
      });
    } catch (e) {}
    const moneyEl = document.getElementById('money');
    if (moneyEl) moneyEl.textContent = '$' + formatNum(val);
    if (window.SaveSystem && typeof window.SaveSystem.saveAll === 'function') {
      window.SaveSystem.saveAll();
    }
  }

  function launchBuiltIn3D(mapId, diffId) {
    selectedMap = mapId;
    selectedDiff = diffId;
    const overlay = document.getElementById('gtag-overlay');
    const canvas = document.getElementById('gtag-canvas');
    if (!overlay || !canvas) return;

    overlay.style.display = 'block';
    if (canvas.requestPointerLock) {
      try { canvas.requestPointerLock(); } catch (e) {}
    }

    if (typeof window.GTagEngine !== 'undefined' && typeof window.GTagEngine.start === 'function') {
      window.GTagEngine.start(mapId, diffId);
      return;
    }

    if (typeof THREE === 'undefined') {
      const s = document.createElement('script');
      s.src = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
      s.onload = () => startFallbackThreeScene(overlay, canvas, mapId, diffId);
      document.head.appendChild(s);
    } else {
      startFallbackThreeScene(overlay, canvas, mapId, diffId);
    }
  }

  function startFallbackThreeScene(overlay, canvas, mapId, diffId) {
    const isF2 = mapId === 'forest2';
    const worldHalf = isF2 ? 480 : 114;
    const rewardMult = isF2 ? 2.5 : 1.0;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(isF2 ? 0x1e1b4b : 0x7dd3fc);
    scene.fog = new THREE.Fog(isF2 ? 0x1e1b4b : 0x7dd3fc, 60, isF2 ? 420 : 220);

    const camera = new THREE.PerspectiveCamera(80, window.innerWidth / window.innerHeight, 0.1, 600);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.0));
    const dir = new THREE.DirectionalLight(0xffffff, 0.8);
    dir.position.set(80, 150, 60);
    scene.add(dir);

    const colliders = [];
    function addBox(x, y, z, w, h, d, col, isWall = true) {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: col }));
      m.position.set(x, y, z);
      scene.add(m);
      colliders.push({ minX: x - w / 2, maxX: x + w / 2, minY: y - h / 2, maxY: y + h / 2, minZ: z - d / 2, maxZ: z + d / 2, isWall });
    }

    addBox(0, -5, 0, worldHalf * 2 + 40, 10, worldHalf * 2 + 40, isF2 ? 0x15803d : 0x22c55e, false);

    // Гладкие деревья без выступов
    const treeCount = isF2 ? 36 : 14;
    for (let i = 0; i < treeCount; i++) {
      const angle = (i / treeCount) * Math.PI * 2;
      const dist = isF2 ? (70 + (i % 5) * 75) : (32 + (i % 3) * 26);
      const tx = Math.cos(angle) * dist;
      const tz = Math.sin(angle) * dist;
      const h = isF2 ? 36 : 24;
      addBox(tx, h / 2, tz, 4.4, h, 4.4, 0x78350f, true);
      addBox(tx, h + 3, tz, 18, 6, 18, isF2 ? 0xc084fc : 0xf472b6, false);
    }

    // Плавная рампа без прыжков
    for (let s = 0; s < 30; s++) {
      const t = s / 30;
      addBox(35, t * 12, 25 - t * 28, 12, 1.2, 2.0, 0xb45309, false);
    }

    const armMat = new THREE.MeshLambertMaterial({ color: 0x3a86ff });
    const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.85), armMat);
    const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.85), armMat);
    lArm.position.set(-0.42, -0.35, -0.55);
    rArm.position.set(0.42, -0.35, -0.55);
    camera.add(lArm, rArm);
    scene.add(camera);

    const bots = [];
    const baseBotSpeed = diffId === 'easy' ? 12.5 : (diffId === 'hard' ? 17.8 : 15.2);
    const names = ['Jman_Bot', 'VMT_Bot', 'K9_Bot', 'Echo_Bot', 'Monke_Bot', 'Forest_Bot'];

    names.forEach((nm, idx) => {
      const bMesh = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.6, 1.2), new THREE.MeshLambertMaterial({ color: 0x3b82f6 }));
      bMesh.position.set((idx - 3) * 14, 1, 28);
      scene.add(bMesh);
      bots.push({ mesh: bMesh, speed: baseBotSpeed, isBoss: false, velY: 0, cd: 0 });
    });

    if (isF2) {
      ['tapo4ek', 'sane4ek'].forEach((bossName, i) => {
        const bossMesh = new THREE.Mesh(new THREE.BoxGeometry(1.8, 3.0, 1.4), new THREE.MeshLambertMaterial({ color: 0xdc2626, emissive: 0x991b1b }));
        bossMesh.position.set(i === 0 ? -45 : 45, 2, -45);
        scene.add(bossMesh);
        bots.push({ mesh: bossMesh, speed: 21.8, isBoss: true, name: bossName, velY: 0, cd: 0 });
      });
    }

    let pos = new THREE.Vector3(0, 2, 0);
    let vel = new THREE.Vector3();
    let yaw = 0, pitch = 0, onGround = false, active = true;
    const keys = {};

    const onKeyDown = e => {
      if (e.code === 'Escape') cleanup();
      keys[e.code] = true;
    };
    const onKeyUp = e => { keys[e.code] = false; };
    const onMouseMove = e => {
      if (document.pointerLockElement === canvas) {
        yaw -= e.movementX * 0.0022;
        pitch = Math.max(-1.45, Math.min(1.45, pitch - e.movementY * 0.0022));
      }
    };
    const onMouseDown = e => {
      if (document.pointerLockElement !== canvas) {
        try { canvas.requestPointerLock(); } catch (err) {}
        return;
      }
      if (e.button === 0) {
        rArm.position.z = -0.95;
        setTimeout(() => { rArm.position.z = -0.55; }, 140);
        bots.forEach(b => {
          if (b.cd <= 0 && pos.distanceTo(b.mesh.position) < 5.5) {
            b.cd = 2.5;
            if (b.isBoss) {
              const cur = getPlayerMoney();
              setPlayerMoney(Math.floor(cur * 1.5));
              alert('🔥 ТЫ ОСАЛИЛ БОССА ' + b.name + '! Баланс умножен на ×1.5!');
            } else {
              const rew = Math.floor(250 * rewardMult);
              setPlayerMoney(getPlayerMoney() + rew);
            }
            b.mesh.position.set((Math.random() - 0.5) * worldHalf, 5, (Math.random() - 0.5) * worldHalf);
          }
        });
      }
    };

    function cleanup() {
      active = false;
      overlay.style.display = 'none';
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      if (document.pointerLockElement) try { document.exitPointerLock(); } catch (e) {}
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);

    const hudRound = document.getElementById('hud-round');
    if (hudRound) hudRound.textContent = `Карта: ${isF2 ? 'Forest 2.0 (1000×1000) [×2.5]' : 'Forest'} | Сложность: ${diffId.toUpperCase()}`;

    let last = performance.now();
    function loop(now) {
      if (!active) return;
      requestAnimationFrame(loop);
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      let fwd = 0, rgt = 0;
      if (keys['KeyW']) fwd -= 1;
      if (keys['KeyS']) fwd += 1;
      if (keys['KeyA']) rgt -= 1;
      if (keys['KeyD']) rgt += 1;

      const sinY = Math.sin(yaw), cosY = Math.cos(yaw);
      let mx = rgt * cosY + fwd * sinY;
      let mz = -rgt * sinY + fwd * cosY;
      const len = Math.hypot(mx, mz);
      if (len > 0) { mx = (mx / len) * 20.0; mz = (mz / len) * 20.0; }

      if (keys['Space'] && onGround) {
        vel.y = 14.5;
        onGround = false;
      }
      vel.y -= 32 * dt;

      pos.x = Math.max(-worldHalf, Math.min(worldHalf, pos.x + mx * dt));
      pos.z = Math.max(-worldHalf, Math.min(worldHalf, pos.z + mz * dt));
      pos.y += vel.y * dt;

      onGround = false;
      if (pos.y <= 0) { pos.y = 0; vel.y = 0; onGround = true; }

      for (const c of colliders) {
        if (pos.x + 0.8 > c.minX && pos.x - 0.8 < c.maxX && pos.z + 0.8 > c.minZ && pos.z - 0.8 < c.maxZ) {
          if (pos.y >= c.maxY - 0.85 && pos.y <= c.maxY + 0.2 && vel.y <= 0) {
            pos.y = c.maxY; vel.y = 0; onGround = true;
          } else if (c.isWall && pos.y + 2.0 > c.minY && pos.y < c.maxY - 0.85) {
            if (keys['Space']) vel.y = 13.0;
          }
        }
      }

      camera.position.set(pos.x, pos.y + 1.8, pos.z);
      camera.rotation.order = 'YXZ';
      camera.rotation.y = yaw;
      camera.rotation.x = pitch;

      bots.forEach(b => {
        if (b.cd > 0) b.cd -= dt;
        const toP = new THREE.Vector3().subVectors(pos, b.mesh.position);
        const d = toP.length();
        toP.y = 0;
        if (d > 0.1) {
          toP.normalize();
          if (!b.isBoss && d < 25) toP.negate();
          b.mesh.position.x += toP.x * b.speed * dt;
          b.mesh.position.z += toP.z * b.speed * dt;
        }
        if (pos.y > b.mesh.position.y + 1.5) b.mesh.position.y += 10 * dt;
        else if (b.mesh.position.y > 0) b.mesh.position.y = Math.max(0, b.mesh.position.y - 18 * dt);
      });

      const hudMoney = document.getElementById('hud-money');
      if (hudMoney) hudMoney.textContent = formatNum(getPlayerMoney());
      renderer.render(scene, camera);
    }
    requestAnimationFrame(loop);
  }

  function openMapSelectorModal() {
    const old = document.getElementById('gtag-map-selector');
    if (old) old.remove();

    const curMoney = getPlayerMoney();
    if (curMoney >= 100000000) {
      f2Unlocked = true;
      localStorage.setItem('vr_forest2_unlocked', '1');
    }
    const canUnlock = curMoney >= 100000000;

    const modal = document.createElement('div');
    modal.id = 'gtag-map-selector';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.68);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99998;';

    const f2BtnHtml = f2Unlocked
      ? `<button id="btn-start-f2" style="width:100%;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;border:none;border-radius:12px;padding:12px;font-weight:800;font-size:14px;cursor:pointer;">🔥 Играть в Forest 2.0 (×2.5)</button>`
      : `<button id="btn-unlock-f2" style="width:100%;background:${canUnlock ? '#16a34a' : '#94a3b8'};color:#fff;border:none;border-radius:12px;padding:12px;font-weight:800;font-size:14px;cursor:pointer;">🔓 Разблокировать за $100M (100 млн)</button>`;

    modal.innerHTML = `
      <div style="background:#fff;border-radius:22px;padding:24px;max-width:480px;width:92%;box-shadow:0 24px 60px rgba(0,0,0,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h2 style="font-size:19px;font-weight:800;color:#0f172a;">🦍 Выбор карты и сложности (ГТаг)</h2>
          <button id="close-map-sel" style="background:none;border:none;font-size:20px;cursor:pointer;color:#64748b;">✕</button>
        </div>
        <div style="background:#f8fafc;border:2px solid #22c55e;border-radius:16px;padding:14px;margin-bottom:14px;">
          <div style="font-weight:800;font-size:16px;color:#15803d;margin-bottom:4px;">🌲 1. Forest (Классика)</div>
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Стандартная арена леса. Выбери интеллект и скорость ботов:</div>
          <div style="display:flex;gap:8px;">
            <button data-diff="easy" style="flex:1;background:#22c55e;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">Лёгкая</button>
            <button data-diff="medium" style="flex:1;background:#0082fb;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">Средняя</button>
            <button data-diff="hard" style="flex:1;background:#f97316;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">Сложная</button>
          </div>
        </div>
        <div style="background:#fef2f2;border:2px solid #ef4444;border-radius:16px;padding:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:800;font-size:16px;color:#b91c1c;">🌋 2. Forest 2.0 (1000×1000)</span>
            <span style="background:#dc2626;color:#fff;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;">×2.5 деньги</span>
          </div>
          <div style="font-size:12px;color:#7f1d1d;margin-bottom:10px;line-height:1.4;">
            Огромная карта 1000×1000! Обитают 2 сверхбыстрых босса <b>tapo4ek</b> и <b>sane4ek</b>. За таг любого из них твой баланс умножается на <b>×1.5</b>!
          </div>
          ${f2BtnHtml}
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('close-map-sel').onclick = () => modal.remove();

    modal.querySelectorAll('[data-diff]').forEach(btn => {
      btn.onclick = () => {
        const d = btn.getAttribute('data-diff');
        modal.remove();
        launchBuiltIn3D('forest', d);
      };
    });

    const startF2 = document.getElementById('btn-start-f2');
    if (startF2) {
      startF2.onclick = () => {
        modal.remove();
        launchBuiltIn3D('forest2', 'boss');
      };
    }

    const unlockF2 = document.getElementById('btn-unlock-f2');
    if (unlockF2) {
      unlockF2.onclick = () => {
        const m = getPlayerMoney();
        if (m >= 100000000) {
          setPlayerMoney(m - 100000000);
          f2Unlocked = true;
          localStorage.setItem('vr_forest2_unlocked', '1');
          modal.remove();
          launchBuiltIn3D('forest2', 'boss');
        }
      };
    }
  }

  function bindPlayButton() {
    const playBtn = document.getElementById('play-gtag-btn');
    if (playBtn) {
      playBtn.textContent = '🦍 Играть в ГТаг (3D)';
      playBtn.onclick = (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openMapSelectorModal();
      };
    }
  }

  function init() {
    injectSixDayEconomyAndHeadsets();
    bindPlayButton();
    setInterval(bindPlayButton, 800);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
