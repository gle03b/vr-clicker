(function() {
  if (window.__VR_CLICKER_STARTED__) return;
  window.__VR_CLICKER_STARTED__ = true;

  const SAVE_KEYS = [
    'vrClickerSave_v10',
    'vrClickerSave_v9',
    'vrClickerSave_v8',
    'vrClickerSave_v7',
    'vrClickerSave_v6',
    'vrClickerSave_v5',
    'vrClickerSave_v4',
    'vrClickerSave_v3',
    'vrClickerSave_v2',
    'vrClickerSave_v1',
    'vrClickerSave'
  ];

  const DEFAULT_HEADSETS = [
    {
      id: 0,
      name: 'Google Cardboard',
      cost: 0,
      cpc: 1,
      desc: 'Картонный стартовый VR',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <defs>
          <linearGradient id="cbGrad" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#d8a878"/>
            <stop offset="100%" stop-color="#a87648"/>
          </linearGradient>
        </defs>
        <rect x="24" y="62" width="152" height="84" rx="12" fill="url(#cbGrad)" stroke="#7a502c" stroke-width="4"/>
        <path d="M84 146 L100 124 L116 146 Z" fill="#6b4222"/>
        <circle cx="66" cy="102" r="22" fill="#1b263b" stroke="#5c3a1d" stroke-width="4"/>
        <circle cx="134" cy="102" r="22" fill="#1b263b" stroke="#5c3a1d" stroke-width="4"/>
        <circle cx="60" cy="96" r="6" fill="#4cc9f0" opacity="0.6"/>
        <circle cx="128" cy="96" r="6" fill="#4cc9f0" opacity="0.6"/>
        <rect x="88" y="62" width="24" height="16" rx="4" fill="#8b5e34"/>
      </svg>`
    },
    {
      id: 1,
      name: 'Samsung Gear VR',
      cost: 120,
      cpc: 3,
      desc: 'Мобильный VR-шлем',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <path d="M26 78 Q100 54 174 78" fill="none" stroke="#222" stroke-width="12" stroke-linecap="round"/>
        <rect x="24" y="66" width="152" height="78" rx="22" fill="#f8f9fa" stroke="#ced4da" stroke-width="4"/>
        <rect x="34" y="74" width="132" height="62" rx="16" fill="#161a1d"/>
        <circle cx="152" cy="105" r="9" fill="#343a40" stroke="#6c757d" stroke-width="2"/>
        <rect x="85" y="136" width="30" height="10" rx="5" fill="#adb5bd"/>
      </svg>`
    },
    {
      id: 2,
      name: 'Oculus Go',
      cost: 650,
      cpc: 8,
      desc: 'Первый автономный VR',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <path d="M24 85 Q100 45 176 85" fill="none" stroke="#adb5bd" stroke-width="10"/>
        <rect x="26" y="68" width="148" height="76" rx="24" fill="#e9ecef" stroke="#adb5bd" stroke-width="4"/>
        <rect x="34" y="75" width="132" height="62" rx="18" fill="#ced4da"/>
        <circle cx="100" cy="106" r="4" fill="#0082fb"/>
      </svg>`
    },
    {
      id: 3,
      name: 'PlayStation VR2',
      cost: 2800,
      cpc: 22,
      desc: 'OLED 4K HDR и трекинг глаз',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <ellipse cx="100" cy="70" rx="76" ry="20" fill="#f8f9fa" stroke="#dee2e6" stroke-width="4"/>
        <rect x="24" y="72" width="152" height="72" rx="30" fill="#ffffff" stroke="#ced4da" stroke-width="4"/>
        <rect x="34" y="82" width="132" height="52" rx="22" fill="#111418"/>
        <path d="M36 90 Q100 82 164 90" fill="none" stroke="#00a8ff" stroke-width="3"/>
        <circle cx="48" cy="96" r="5" fill="#2b303a"/>
        <circle cx="152" cy="96" r="5" fill="#2b303a"/>
      </svg>`
    },
    {
      id: 4,
      name: 'Meta Quest 2',
      cost: 11000,
      cpc: 60,
      desc: 'Легендарный белый шлем',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <path d="M22 86 Q100 42 178 86" fill="none" stroke="#dee2e6" stroke-width="11"/>
        <rect x="24" y="66" width="152" height="78" rx="26" fill="#ffffff" stroke="#d0d7de" stroke-width="4"/>
        <circle cx="44" cy="84" r="6" fill="#1f2328"/>
        <circle cx="156" cy="84" r="6" fill="#1f2328"/>
        <circle cx="44" cy="128" r="6" fill="#1f2328"/>
        <circle cx="156" cy="128" r="6" fill="#1f2328"/>
        <path d="M94 94 C90 94 88 97 88 100 C88 103 90 106 94 106 C97 106 99 103 100 100 C101 103 103 106 106 106 C110 106 112 103 112 100 C112 97 110 94 106 94 C103 94 101 97 100 100 C99 97 97 94 94 94 Z" fill="none" stroke="#0082fb" stroke-width="3"/>
      </svg>`
    },
    {
      id: 5,
      name: 'Meta Quest 3',
      cost: 42000,
      cpc: 165,
      desc: 'Цветная смешанная реальность',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <path d="M22 88 Q100 42 178 88" fill="none" stroke="#ced4da" stroke-width="11"/>
        <rect x="24" y="68" width="152" height="72" rx="24" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
        <rect x="52" y="84" width="18" height="40" rx="9" fill="#111827"/>
        <rect x="91" y="84" width="18" height="40" rx="9" fill="#111827"/>
        <rect x="130" y="84" width="18" height="40" rx="9" fill="#111827"/>
        <circle cx="61" cy="95" r="4" fill="#38bdf8"/>
        <circle cx="139" cy="95" r="4" fill="#38bdf8"/>
        <circle cx="100" cy="104" r="4" fill="#94a3b8"/>
      </svg>`
    },
    {
      id: 6,
      name: 'Valve Index',
      cost: 160000,
      cpc: 450,
      desc: '144 Гц и точный трекинг',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <path d="M22 86 Q100 38 178 86" fill="none" stroke="#1e293b" stroke-width="12"/>
        <rect x="24" y="66" width="152" height="78" rx="22" fill="#0f172a" stroke="#334155" stroke-width="4"/>
        <rect x="34" y="76" width="132" height="58" rx="16" fill="#1e293b"/>
        <circle cx="66" cy="105" r="14" fill="#020617" stroke="#475569" stroke-width="3"/>
        <circle cx="134" cy="105" r="14" fill="#020617" stroke="#475569" stroke-width="3"/>
        <line x1="42" y1="84" x2="42" y2="126" stroke="#38bdf8" stroke-width="3"/>
        <line x1="158" y1="84" x2="158" y2="126" stroke="#38bdf8" stroke-width="3"/>
      </svg>`
    },
    {
      id: 7,
      name: 'HTC Vive Pro 2',
      cost: 600000,
      cpc: 1200,
      desc: '5K разрешение для профи',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <rect x="24" y="66" width="152" height="78" rx="24" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="4"/>
        <rect x="34" y="76" width="132" height="58" rx="18" fill="#172554"/>
        <circle cx="66" cy="105" r="12" fill="#0f172a" stroke="#60a5fa" stroke-width="3"/>
        <circle cx="134" cy="105" r="12" fill="#0f172a" stroke="#60a5fa" stroke-width="3"/>
        <polygon points="100,84 114,116 86,116" fill="none" stroke="#93c5fd" stroke-width="3"/>
      </svg>`
    },
    {
      id: 8,
      name: 'Bigscreen Beyond',
      cost: 2200000,
      cpc: 3400,
      desc: 'Ультралёгкий Micro-OLED VR',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <path d="M20 98 L180 98" stroke="#334155" stroke-width="8"/>
        <rect x="34" y="78" width="132" height="52" rx="20" fill="#090d16" stroke="#475569" stroke-width="4"/>
        <rect x="44" y="86" width="112" height="36" rx="14" fill="#1e1b4b"/>
        <path d="M48 92 L152 92" stroke="#818cf8" stroke-width="2" opacity="0.7"/>
      </svg>`
    },
    {
      id: 9,
      name: 'Varjo XR-4',
      cost: 8500000,
      cpc: 9500,
      desc: 'Ретина-четкость уровня глаза',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <rect x="22" y="64" width="156" height="80" rx="20" fill="#18181b" stroke="#52525b" stroke-width="4"/>
        <circle cx="64" cy="104" r="18" fill="#09090b" stroke="#eab308" stroke-width="3"/>
        <circle cx="136" cy="104" r="18" fill="#09090b" stroke="#eab308" stroke-width="3"/>
        <circle cx="100" cy="88" r="6" fill="#ef4444"/>
        <circle cx="100" cy="118" r="6" fill="#38bdf8"/>
      </svg>`
    },
    {
      id: 10,
      name: 'Apple Vision Pro',
      cost: 32000000,
      cpc: 26000,
      desc: 'Пространственный компьютер',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <defs>
          <linearGradient id="avpGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/>
            <stop offset="50%" stop-color="#0f172a" stop-opacity="0.95"/>
            <stop offset="100%" stop-color="#a855f7" stop-opacity="0.55"/>
          </linearGradient>
        </defs>
        <path d="M22 92 Q100 44 178 92" fill="none" stroke="#e2e8f0" stroke-width="14" stroke-linecap="round"/>
        <rect x="24" y="68" width="152" height="74" rx="34" fill="url(#avpGlass)" stroke="#cbd5e1" stroke-width="5"/>
        <path d="M42 82 Q100 72 158 82" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.5"/>
        <path d="M84 142 Q100 130 116 142" fill="none" stroke="#cbd5e1" stroke-width="4"/>
      </svg>`
    },
    {
      id: 11,
      name: 'Neural VR X-9000',
      cost: 120000000,
      cpc: 75000,
      desc: 'Полное нейропогружение',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;">
        <rect x="20" y="62" width="160" height="84" rx="30" fill="#090d16" stroke="#00f5d4" stroke-width="5"/>
        <path d="M36 104 L74 104 L88 86 L112 122 L126 104 L164 104" fill="none" stroke="#00f5d4" stroke-width="4" stroke-linecap="round"/>
        <circle cx="100" cy="62" r="7" fill="#f72585"/>
      </svg>`
    }
  ];

  const DEFAULT_AUTO = [
    { id: 'a0', name: 'VR-блогер', baseCost: 50, cps: 1, desc: 'Снимает обзоры и приносит доход' },
    { id: 'a1', name: 'Игровой VR-клуб', baseCost: 300, cps: 5, desc: 'Сдаёт шлемы в аренду по часам' },
    { id: 'a2', name: 'Инди VR-студия', baseCost: 1600, cps: 20, desc: 'Выпускает хиты для Meta Store' },
    { id: 'a3', name: 'Киберспорт арена', baseCost: 8500, cps: 85, desc: 'Проводит турниры по Gorilla Tag' },
    { id: 'a4', name: 'Завод линз Pancake', baseCost: 42000, cps: 340, desc: 'Производит оптику нового поколения' },
    { id: 'a5', name: 'Серверы метавселенной', baseCost: 210000, cps: 1400, desc: 'Тысячи онлайн-комнат 24/7' },
    { id: 'a6', name: 'Лаборатория трекинга', baseCost: 1000000, cps: 5500, desc: 'ИИ-отслеживание движений без камер' },
    { id: 'a7', name: 'Сеть VR-парков', baseCost: 4800000, cps: 22000, desc: 'Арены свободного перемещения' },
    { id: 'a8', name: 'Корпорация Reality Labs', baseCost: 24000000, cps: 90000, desc: 'Мировой лидер VR-индустрии' },
    { id: 'a9', name: 'Орбитальная VR-станция', baseCost: 120000000, cps: 380000, desc: 'Виртуальная реальность в невесомости' }
  ];

  const DEFAULT_UPGRADES = [
    { id: 'u0', name: 'Мягкая накладка на лицо', cost: 150, mult: 1.5, desc: 'Увеличивает доход за клик в 1.5 раза' },
    { id: 'u1', name: 'Кабель Link 5 Гбит/с', cost: 900, mult: 1.6, desc: 'Увеличивает доход за клик в 1.6 раза' },
    { id: 'u2', name: 'Контроллеры Touch Pro', cost: 4500, mult: 1.7, desc: 'Увеличивает доход за клик в 1.7 раза' },
    { id: 'u3', name: 'Батарея Elite Strap', cost: 22000, mult: 1.8, desc: 'Увеличивает доход за клик в 1.8 раза' },
    { id: 'u4', name: 'Трекинг всего тела', cost: 110000, mult: 2.0, desc: 'Удваивает доход за каждый клик' },
    { id: 'u5', name: 'Тактильный VR-костюм', cost: 550000, mult: 2.0, desc: 'Удваивает доход за каждый клик' },
    { id: 'u6', name: 'Беговая VR-дорожка', cost: 2600000, mult: 2.2, desc: 'Увеличивает доход за клик в 2.2 раза' },
    { id: 'u7', name: 'Квантовый VR-чип', cost: 13000000, mult: 2.5, desc: 'Увеличивает доход за клик в 2.5 раза' },
    { id: 'u8', name: 'Голографический проектор', cost: 65000000, mult: 2.5, desc: 'Увеличивает доход за клик в 2.5 раза' },
    { id: 'u9', name: 'Симуляция реальности', cost: 300000000, mult: 3.0, desc: 'Утраивает доход за каждый клик' }
  ];

  const HEADSETS = (Array.isArray(window.HEADSETS) && window.HEADSETS.length >= 12) ? window.HEADSETS : DEFAULT_HEADSETS;
  const AUTO_ITEMS = (Array.isArray(window.AUTO_CLICKERS) && window.AUTO_CLICKERS.length >= 10) ? window.AUTO_CLICKERS : DEFAULT_AUTO;
  const UPGRADE_ITEMS = (Array.isArray(window.UPGRADES) && window.UPGRADES.length >= 10) ? window.UPGRADES : DEFAULT_UPGRADES;

  const state = {
    money: 0,
    totalClicks: 0,
    tags: 0,
    equippedHeadset: 0,
    ownedHeadsets: [0],
    autoCounts: {},
    boughtUpgrades: [],
    sound: true,
    nickname: 'Gorilla',
    furColor: '#3a86ff',
    sensitivity: 1.0,
    fov: 80,
    activeTab: 'headsets',
    lastSaved: Date.now()
  };

  function fmt(n) {
    if (!isFinite(n)) return '0';
    if (n < 1000) return Math.floor(n).toString();
    const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
    let u = -1;
    let val = n;
    while (val >= 1000 && u < units.length - 1) {
      val /= 1000;
      u++;
    }
    return val.toFixed(val >= 100 ? 1 : 2).replace(/\.00$/, '') + units[u];
  }

  function getClickPower() {
    const hs = HEADSETS[state.equippedHeadset] || HEADSETS[0];
    let power = hs.cpc || 1;
    for (const uId of state.boughtUpgrades) {
      const up = UPGRADE_ITEMS.find(x => x.id === uId);
      if (up) power *= (up.mult || 1.5);
    }
    return Math.max(1, Math.floor(power));
  }

  function getAutoIncome() {
    let total = 0;
    for (const item of AUTO_ITEMS) {
      const cnt = state.autoCounts[item.id] || 0;
      total += cnt * item.cps;
    }
    return total;
  }

  function playClickSound(typeOrFreq = 520) {
    if (!state.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!window.__vrAudioCtx) window.__vrAudioCtx = new Ctx();
      const ctx = window.__vrAudioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const freq = typeof typeOrFreq === 'number' ? typeOrFreq : (typeOrFreq === 'tag' ? 740 : (typeOrFreq === 'win' ? 880 : 520));
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.075);
    } catch (e) {}
  }

  function showGameModal(title, htmlBody, btnText = 'Понятно', onClose = null) {
    const old = document.getElementById('vr-custom-modal');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = 'vr-custom-modal';
    wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99999;font-family:inherit;';
    wrap.innerHTML = `
      <div style="background:#ffffff;border:2px solid #0082fb;border-radius:22px;padding:24px 28px;max-width:410px;width:90%;text-align:center;box-shadow:0 20px 50px rgba(0,130,251,0.25);">
        <div style="font-size:20px;font-weight:800;color:#0f172a;margin-bottom:10px;">${title}</div>
        <div style="font-size:14px;color:#475569;line-height:1.5;margin-bottom:20px;">${htmlBody}</div>
        <button id="vr-modal-ok" style="background:linear-gradient(135deg,#0082fb,#0064e0);color:#fff;border:none;border-radius:12px;padding:11px 28px;font-size:15px;font-weight:700;cursor:pointer;width:100%;">${btnText}</button>
      </div>
    `;
    document.body.appendChild(wrap);
    document.getElementById('vr-modal-ok').onclick = () => {
      wrap.remove();
      if (typeof onClose === 'function') onClose();
    };
  }

  window.showGameModal = showGameModal;

  function saveGame() {
    state.lastSaved = Date.now();
    try {
      localStorage.setItem(SAVE_KEYS[0], JSON.stringify(state));
    } catch (e) {}
  }

  function loadGame() {
    let bestData = null;
    let bestScore = -1;
    const allKeys = new Set(SAVE_KEYS);
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (k && (k.toLowerCase().includes('vrclicker') || k.toLowerCase().includes('vr_clicker') || k.toLowerCase().includes('save'))) {
          allKeys.add(k);
        }
      }
    } catch (e) {}

    for (const key of allKeys) {
      try {
        const raw = localStorage.getItem(key);
        if (!raw || raw[0] !== '{') continue;
        const data = JSON.parse(raw);
        if (data && typeof data === 'object' && typeof data.money === 'number') {
          const score = data.money + (Array.isArray(data.ownedHeadsets) ? data.ownedHeadsets.length * 1000 : 0);
          if (score > bestScore) {
            bestScore = score;
            bestData = data;
          }
        }
      } catch (e) {}
    }

    if (bestData) {
      if (typeof bestData.money === 'number') state.money = bestData.money;
      if (typeof bestData.totalClicks === 'number') state.totalClicks = bestData.totalClicks;
      if (typeof bestData.tags === 'number') state.tags = bestData.tags;
      if (typeof bestData.equippedHeadset === 'number') state.equippedHeadset = bestData.equippedHeadset;
      if (Array.isArray(bestData.ownedHeadsets)) state.ownedHeadsets = bestData.ownedHeadsets;
      if (bestData.autoCounts && typeof bestData.autoCounts === 'object') state.autoCounts = bestData.autoCounts;
      if (Array.isArray(bestData.boughtUpgrades)) state.boughtUpgrades = bestData.boughtUpgrades;
      if (typeof bestData.sound === 'boolean') state.sound = bestData.sound;
      if (typeof bestData.nickname === 'string') state.nickname = bestData.nickname;
      if (typeof bestData.furColor === 'string') state.furColor = bestData.furColor;
      if (typeof bestData.sensitivity === 'number') state.sensitivity = bestData.sensitivity;
      if (typeof bestData.fov === 'number') state.fov = bestData.fov;
      if (typeof bestData.lastSaved === 'number') state.lastSaved = bestData.lastSaved;
    }
  }

  function syncGlobalBridge() {
    window.gameState = state;
    window.saveGame = saveGame;
    window.formatMoney = fmt;
    window.addMoney = function(amount) {
      state.money += amount;
      updateHUD();
      saveGame();
    };
    window.addTagPoint = function(reward = 100) {
      state.tags = (state.tags || 0) + 1;
      state.money += reward;
      updateHUD();
      saveGame();
    };
  }

  function spawnFloatingText(x, y, text) {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;transform:translate(-50%,-50%);color:#16a34a;font-weight:800;font-size:20px;pointer-events:none;z-index:9999;text-shadow:0 2px 8px rgba(255,255,255,0.9);transition:all 0.75s ease-out;`;
    document.body.appendChild(el);
    requestAnimationFrame(() => {
      el.style.top = (y - 65) + 'px';
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 780);
  }

  function forceMainLayoutVisible() {
    const playBtn = Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Играть в Gorilla Tag'));
    if (playBtn) {
      let cur = playBtn.parentElement;
      while (cur && cur !== document.body) {
        if (getComputedStyle(cur).display === 'none') {
          cur.style.display = 'flex';
        }
        cur = cur.parentElement;
      }
    }
    const gtagOverlay = document.getElementById('gtag-overlay');
    if (gtagOverlay && (!window.GorillaTag3D || !window.GorillaTag3D.isActive())) {
      gtagOverlay.style.display = 'none';
    }
  }

  function findCenterCircleElement() {
    const byId = document.getElementById('headset-visual') ||
                 document.getElementById('click-target') ||
                 document.getElementById('vr-circle') ||
                 document.getElementById('vr-headset-display');
    if (byId) return byId;
    const all = document.querySelectorAll('div, button');
    for (const el of all) {
      const rect = el.getBoundingClientRect();
      if (rect.width >= 180 && rect.width <= 340 && Math.abs(rect.width - rect.height) < 15 && rect.left < window.innerWidth * 0.5) {
        const br = getComputedStyle(el).borderRadius;
        if (br && (br.includes('50%') || parseFloat(br) >= 90)) {
          return el;
        }
      }
    }
    return null;
  }

  function getOrCreateShopListContainer() {
    let existing = document.getElementById('vr-dynamic-shop-list');
    if (existing) return existing;

    const tabs = Array.from(document.querySelectorAll('[data-tab], .tab-btn, button')).filter(b => {
      const t = (b.textContent || '').trim();
      return t.includes('Шлемы') || t.includes('Авто кликер') || t.includes('Улучшения');
    });

    if (tabs.length > 0) {
      const tabBar = tabs[0].parentElement;
      const rightPanel = tabBar ? tabBar.parentElement : null;
      if (rightPanel) {
        Array.from(rightPanel.children).forEach(ch => {
          if (ch !== tabBar && !ch.textContent.includes('Игра с другом по коду')) {
            ch.style.display = 'none';
          }
        });
        const box = document.createElement('div');
        box.id = 'vr-dynamic-shop-list';
        box.style.cssText = 'flex:1;overflow-y:auto;padding:12px 14px;display:block;max-height:calc(100vh - 145px);';
        rightPanel.appendChild(box);
        return box;
      }
    }
    return null;
  }

  function setStatByText(prefix, newText) {
    const els = document.querySelectorAll('span, div, b, strong');
    for (const el of els) {
      if (el.children.length === 0 && el.textContent && el.textContent.trim().startsWith(prefix)) {
        el.textContent = newText;
        return true;
      }
    }
    return false;
  }

  function updateHUD() {
    const hs = HEADSETS[state.equippedHeadset] || HEADSETS[0];
    const cpc = getClickPower();
    const cps = getAutoIncome();

    const moneyEl = document.getElementById('money') || document.getElementById('money-display') || document.querySelector('[data-stat="money"]');
    if (moneyEl) {
      moneyEl.textContent = '$' + fmt(state.money);
    } else {
      const spans = document.querySelectorAll('span, div, b');
      for (const s of spans) {
        if (s.children.length === 0 && /^\$\s*[0-9.,KMBTQaQi]+$/.test(s.textContent.trim()) && s.getBoundingClientRect().top < 80) {
          s.textContent = '$' + fmt(state.money);
          break;
        }
      }
    }

    const cpcEl = document.getElementById('cpc') || document.getElementById('click-power') || document.querySelector('[data-stat="cpc"]');
    if (cpcEl) cpcEl.textContent = 'За клик: $' + fmt(cpc);
    else setStatByText('За клик:', 'За клик: $' + fmt(cpc));

    const cpsEl = document.getElementById('cps') || document.getElementById('auto-income') || document.querySelector('[data-stat="cps"]');
    if (cpsEl) cpsEl.textContent = 'Доход/с: $' + fmt(cps);
    else setStatByText('Доход/с:', 'Доход/с: $' + fmt(cps));

    const tagsEl = document.getElementById('tags-count') || document.querySelector('[data-stat="tags"]');
    if (tagsEl) tagsEl.textContent = 'Тагов: ' + (state.tags || 0);
    else setStatByText('Тагов:', 'Тагов: ' + (state.tags || 0));

    const nameEl = document.getElementById('current-headset-name') || document.getElementById('headset-name');
    if (nameEl) {
      nameEl.textContent = hs.name;
    } else {
      const hEls = document.querySelectorAll('h1, h2, h3, div');
      for (const h of hEls) {
        if (h.children.length === 0 && HEADSETS.some(x => x.name === h.textContent.trim())) {
          h.textContent = hs.name;
          break;
        }
      }
    }

    const hintEl = document.getElementById('click-hint');
    if (hintEl) hintEl.textContent = 'Нажми по VR-гарнитуре: +$' + fmt(cpc);
    else setStatByText('Нажми по VR-гарнитуре:', 'Нажми по VR-гарнитуре: +$' + fmt(cpc));

    const visEl = findCenterCircleElement();
    if (visEl) {
      visEl.style.display = 'flex';
      visEl.style.alignItems = 'center';
      visEl.style.justifyContent = 'center';
      if (visEl.dataset.renderedId !== String(hs.id)) {
        visEl.dataset.renderedId = String(hs.id);
        visEl.innerHTML = hs.svg;
      }
    }
  }

  function renderShop() {
    const box = getOrCreateShopListContainer();
    if (!box) return;

    const mpBox = Array.from(document.querySelectorAll('div')).find(d => d.textContent && d.textContent.includes('Игра с другом по коду комнаты') && !d.contains(box));
    if (mpBox) {
      mpBox.style.display = state.activeTab === 'multiplayer' ? 'block' : 'none';
    }

    if (state.activeTab === 'multiplayer' && mpBox) {
      box.style.display = 'none';
      return;
    }
    box.style.display = 'block';

    if (state.activeTab === 'headsets') {
      box.innerHTML = HEADSETS.map(hs => {
        const owned = state.ownedHeadsets.includes(hs.id);
        const equipped = state.equippedHeadset === hs.id;
        const canBuy = state.money >= hs.cost;
        let btnText = equipped ? 'Надето' : (owned ? 'Надеть' : '$' + fmt(hs.cost));
        let btnBg = equipped ? '#16a34a' : (owned ? '#0284c7' : (canBuy ? '#0082fb' : '#94a3b8'));
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:10px 14px;margin-bottom:10px;gap:12px;">
            <div style="width:52px;height:52px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:12px;border:1px solid #e2e8f0;overflow:hidden;">
              ${hs.svg.replace(/width="195" height="195" style="[^"]*"/, 'width="46" height="46"')}
            </div>
            <div style="flex:1;min-width:0;">
              <div style="font-weight:700;font-size:14px;color:#0f172a;">${hs.name}</div>
              <div style="font-size:12px;color:#64748b;">${hs.desc} • <b>+$${fmt(hs.cpc)}/клик</b></div>
            </div>
            <button data-buy-hs="${hs.id}" style="background:${btnBg};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap;">${btnText}</button>
          </div>
        `;
      }).join('');

      box.querySelectorAll('[data-buy-hs]').forEach(btn => {
        btn.onclick = () => {
          const id = Number(btn.getAttribute('data-buy-hs'));
          const hs = HEADSETS.find(x => x.id === id);
          if (!hs) return;
          if (state.ownedHeadsets.includes(id)) {
            state.equippedHeadset = id;
            playClickSound(640);
          } else if (state.money >= hs.cost) {
            state.money -= hs.cost;
            state.ownedHeadsets.push(id);
            state.equippedHeadset = id;
            playClickSound(760);
          }
          updateHUD();
          renderShop();
          saveGame();
        };
      });
      return;
    }

    if (state.activeTab === 'auto') {
      box.innerHTML = AUTO_ITEMS.map(item => {
        const cnt = state.autoCounts[item.id] || 0;
        const cost = Math.floor(item.baseCost * Math.pow(1.18, cnt));
        const canBuy = state.money >= cost;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;margin-bottom:10px;gap:10px;">
            <div style="flex:1;">
              <div style="font-weight:700;font-size:14px;color:#0f172a;">${item.name} <span style="color:#0082fb;">(${cnt})</span></div>
              <div style="font-size:12px;color:#64748b;">${item.desc} • <b>+$${fmt(item.cps)}/с</b></div>
            </div>
            <button data-buy-auto="${item.id}" style="background:${canBuy ? '#0082fb' : '#94a3b8'};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer;">$${fmt(cost)}</button>
          </div>
        `;
      }).join('');

      box.querySelectorAll('[data-buy-auto]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-buy-auto');
          const item = AUTO_ITEMS.find(x => x.id === id);
          if (!item) return;
          const cnt = state.autoCounts[id] || 0;
          const cost = Math.floor(item.baseCost * Math.pow(1.18, cnt));
          if (state.money >= cost) {
            state.money -= cost;
            state.autoCounts[id] = cnt + 1;
            playClickSound(680);
            updateHUD();
            renderShop();
            saveGame();
          }
        };
      });
      return;
    }

    if (state.activeTab === 'upgrades') {
      box.innerHTML = UPGRADE_ITEMS.map(up => {
        const bought = state.boughtUpgrades.includes(up.id);
        const canBuy = state.money >= up.cost;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;margin-bottom:10px;gap:10px;">
            <div style="flex:1;">
              <div style="font-weight:700;font-size:14px;color:#0f172a;">${up.name}</div>
              <div style="font-size:12px;color:#64748b;">${up.desc}</div>
            </div>
            <button data-buy-up="${up.id}" style="background:${bought ? '#16a34a' : (canBuy ? '#0082fb' : '#94a3b8')};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer;">${bought ? 'Куплено' : '$' + fmt(up.cost)}</button>
          </div>
        `;
      }).join('');

      box.querySelectorAll('[data-buy-up]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-buy-up');
          if (state.boughtUpgrades.includes(id)) return;
          const up = UPGRADE_ITEMS.find(x => x.id === id);
          if (!up || state.money < up.cost) return;
          state.money -= up.cost;
          state.boughtUpgrades.push(id);
          playClickSound(800);
          updateHUD();
          renderShop();
          saveGame();
        };
      });
      return;
    }

    if (state.activeTab === 'quests') {
      const quests = [
        { title: 'Первые шаги в VR', desc: 'Сделай 50 кликов по гарнитуре', prog: Math.min(50, state.totalClicks), max: 50, reward: 200 },
        { title: 'Коллекционер гарнитур', desc: 'Открой 4 разных VR-шлема', prog: Math.min(4, state.ownedHeadsets.length), max: 4, reward: 2500 },
        { title: 'Охотник в лесу', desc: 'Сделай 5 тагов в Gorilla Tag', prog: Math.min(5, state.tags || 0), max: 5, reward: 5000 }
      ];
      box.innerHTML = quests.map(q => `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;margin-bottom:10px;">
          <div style="display:flex;justify-content:space-between;font-weight:700;font-size:14px;color:#0f172a;margin-bottom:4px;">
            <span>${q.title}</span>
            <span style="color:#16a34a;">+$${fmt(q.reward)}</span>
          </div>
          <div style="font-size:12px;color:#64748b;margin-bottom:8px;">${q.desc} (${q.prog}/${q.max})</div>
          <div style="height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden;">
            <div style="height:100%;width:${Math.round((q.prog / q.max) * 100)}%;background:#0082fb;"></div>
          </div>
        </div>
      `).join('');
      return;
    }

    if (state.activeTab === 'multiplayer') {
      box.innerHTML = `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:16px;text-align:center;">
          <div style="font-weight:800;font-size:16px;color:#0f172a;margin-bottom:6px;">🌐 Онлайн-комнаты Gorilla Tag</div>
          <div style="font-size:13px;color:#64748b;margin-bottom:14px;">Введи код комнаты, чтобы бегать по лесу вместе с друзьями!</div>
          <input id="mp-room-input" placeholder="Например: FOREST1" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;margin-bottom:10px;text-transform:uppercase;text-align:center;font-weight:700;"/>
          <button id="mp-join-btn" style="background:#0082fb;color:#fff;border:none;border-radius:10px;padding:10px 18px;font-weight:700;font-size:14px;cursor:pointer;width:100%;">Войти в комнату и запустить 3D</button>
        </div>
      `;
      const joinBtn = document.getElementById('mp-join-btn');
      if (joinBtn) {
        joinBtn.onclick = () => {
          const code = (document.getElementById('mp-room-input')?.value || 'PUBLIC').trim().toUpperCase();
          if (window.GTagMultiplayer && typeof window.GTagMultiplayer.joinRoom === 'function') {
            window.GTagMultiplayer.joinRoom(code);
          }
          launchGorillaTag();
        };
      }
      return;
    }

    if (state.activeTab === 'gtag') {
      if (window.GTagUpgrades && typeof window.GTagUpgrades.renderTab === 'function') {
        window.GTagUpgrades.renderTab(box);
      } else {
        box.innerHTML = `
          <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:16px;padding:16px;text-align:center;">
            <div style="font-weight:800;font-size:15px;color:#0f172a;margin-bottom:6px;">🦍 Улучшения Gorilla Tag</div>
            <div style="font-size:13px;color:#64748b;margin-bottom:12px;">Запусти 3D-режим, чтобы бегать, прыгать и лазать по стенам в лесу!</div>
            <button id="gtag-tab-play" style="background:#16a34a;color:#fff;border:none;border-radius:10px;padding:10px 18px;font-weight:700;cursor:pointer;">Запустить Gorilla Tag (3D)</button>
          </div>
        `;
        const b = document.getElementById('gtag-tab-play');
        if (b) b.onclick = launchGorillaTag;
      }
    }
  }

  function initGorillaTagBridge() {
    if (typeof GorillaTag3D !== 'undefined' && typeof GorillaTag3D.init === 'function') {
      GorillaTag3D.init({
        getTagBonus: () => {
          if (window.GTagUpgrades && typeof window.GTagUpgrades.getStats === 'function') {
            return window.GTagUpgrades.getStats().tagBonus || 0;
          }
          return 0;
        },
        getGTagStats: () => {
          if (window.GTagUpgrades && typeof window.GTagUpgrades.getStats === 'function') {
            return window.GTagUpgrades.getStats();
          }
          return { speed: 17.0, jump: 14.5, climb: 12.0, reach: 4.8, hat: 'none' };
        },
        getSensitivity: () => (state.sensitivity || 1.0) * 0.0022,
        getFov: () => state.fov || 80,
        getGraphicsHigh: () => true,
        getNickname: () => state.nickname || 'Gorilla',
        getColor: () => state.furColor || '#3a86ff',
        getMoneyFormatted: () => fmt(state.money),
        playSound: (type) => playClickSound(type),
        onEarnMoney: (amt) => {
          state.money = Math.max(0, state.money + amt);
          updateHUD();
          saveGame();
        },
        onTagBot: () => {
          state.tags = (state.tags || 0) + 1;
          updateHUD();
          saveGame();
        },
        onExit: () => {
          forceMainLayoutVisible();
          updateHUD();
          renderShop();
          saveGame();
        }
      });
    }
  }

  function launchGorillaTag() {
    initGorillaTagBridge();
    if (typeof GorillaTag3D !== 'undefined' && typeof GorillaTag3D.start === 'function') {
      GorillaTag3D.start();
      return;
    }
    showGameModal('🦍 Gorilla Tag (3D)', '3D-модуль леса ещё загружается. Подожди 2 секунды и нажми кнопку снова!');
  }

  window.launchGorillaTag = launchGorillaTag;

  function handleCircleClick(e) {
    const gain = getClickPower();
    state.money += gain;
    state.totalClicks += 1;
    playClickSound(540);
    const clickZone = findCenterCircleElement();
    if (clickZone) {
      clickZone.style.transform = 'scale(0.94)';
      setTimeout(() => { clickZone.style.transform = 'scale(1)'; }, 90);
    }
    spawnFloatingText(e.clientX || window.innerWidth * 0.3, e.clientY || window.innerHeight * 0.55, '+$' + fmt(gain));
    updateHUD();
    renderShop();
  }

  function bindUI() {
    const tabButtons = document.querySelectorAll('[data-tab], .tab-btn, button');
    tabButtons.forEach(btn => {
      const txt = (btn.textContent || '').trim().toLowerCase();
      if (btn.hasAttribute('data-tab') || btn.classList.contains('tab-btn') ||
          txt.includes('шлемы') || txt.includes('авто кликер') || txt.includes('улучшения') ||
          txt.includes('задания') || txt.includes('multipleer') || txt.includes('multiplayer') || txt.includes('гтаг')) {
        if (txt.includes('автокликер: вкл') || txt.includes('автокликер: выкл')) return;
        btn.onclick = () => {
          document.querySelectorAll('[data-tab], .tab-btn').forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          const t = btn.getAttribute('data-tab');
          if (t) {
            state.activeTab = t;
          } else if (txt.includes('шлем')) state.activeTab = 'headsets';
          else if (txt.includes('авто')) state.activeTab = 'auto';
          else if (txt.includes('улучш')) state.activeTab = 'upgrades';
          else if (txt.includes('задан')) state.activeTab = 'quests';
          else if (txt.includes('mult')) state.activeTab = 'multiplayer';
          else if (txt.includes('гтаг') || txt.includes('gtag')) state.activeTab = 'gtag';
          renderShop();
        };
      }
    });

    const playBtn = document.getElementById('play-gtag-btn') ||
                    document.getElementById('open-gtag-btn') ||
                    Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.includes('Играть в Gorilla Tag'));
    if (playBtn) {
      playBtn.onclick = launchGorillaTag;
    }

    const clickZone = findCenterCircleElement();
    if (clickZone) {
      clickZone.style.cursor = 'pointer';
      clickZone.style.userSelect = 'none';
      clickZone.onclick = handleCircleClick;
    }

    const nativeSettingsModal = Array.from(document.querySelectorAll('div')).find(d => d.textContent && d.textContent.includes('Настройки игры') && d.textContent.includes('Цвет меха гориллы'));
    const settingsBtn = document.getElementById('settings-btn') ||
                        Array.from(document.querySelectorAll('button')).find(b => b.textContent && b.textContent.trim().includes('Настройки'));
    if (settingsBtn && nativeSettingsModal) {
      settingsBtn.onclick = () => {
        nativeSettingsModal.style.display = 'flex';
        const nickIn = nativeSettingsModal.querySelector('input[type="text"]');
        if (nickIn) nickIn.value = state.nickname || 'Gorilla';
        const colIn = nativeSettingsModal.querySelector('input[type="color"]');
        if (colIn) colIn.value = state.furColor || '#3a86ff';
        const chkIn = nativeSettingsModal.querySelector('input[type="checkbox"]');
        if (chkIn) chkIn.checked = !!state.sound;
      };

      const closeX = Array.from(nativeSettingsModal.querySelectorAll('button, span')).find(el => el.textContent.trim() === '✕');
      if (closeX) closeX.onclick = () => { nativeSettingsModal.style.display = 'none'; };

      const saveSetBtn = Array.from(nativeSettingsModal.querySelectorAll('button')).find(b => b.textContent.includes('Сохранить'));
      if (saveSetBtn) {
        saveSetBtn.onclick = () => {
          const nickIn = nativeSettingsModal.querySelector('input[type="text"]');
          if (nickIn && nickIn.value.trim()) state.nickname = nickIn.value.trim();
          const colIn = nativeSettingsModal.querySelector('input[type="color"]');
          if (colIn) state.furColor = colIn.value;
          const chkIn = nativeSettingsModal.querySelector('input[type="checkbox"]');
          if (chkIn) state.sound = chkIn.checked;
          const ranges = nativeSettingsModal.querySelectorAll('input[type="range"], input[type="number"]');
          if (ranges[0]) state.sensitivity = parseFloat(ranges[0].value) || 1.0;
          if (ranges[1]) state.fov = parseFloat(ranges[1].value) || 80;
          saveGame();
          nativeSettingsModal.style.display = 'none';
        };
      }

      const updSetBtn = Array.from(nativeSettingsModal.querySelectorAll('button')).find(b => b.textContent.includes('Обновления'));
      if (updSetBtn) {
        updSetBtn.onclick = () => {
          if (window.VRUpdater && typeof window.VRUpdater.check === 'function') {
            window.VRUpdater.check(true);
          } else {
            showGameModal('🔄 Обновления', 'У тебя установлена актуальная версия игры!');
          }
        };
      }

      const resetBtn = Array.from(nativeSettingsModal.querySelectorAll('button')).find(b => b.textContent.includes('Сбросить весь прогресс'));
      if (resetBtn) {
        resetBtn.onclick = () => {
          SAVE_KEYS.forEach(k => { try { localStorage.removeItem(k); } catch (e) {} });
          location.reload();
        };
      }
    }
  }

  function startLoop() {
    loadGame();
    syncGlobalBridge();
    forceMainLayoutVisible();
    initGorillaTagBridge();
    bindUI();
    updateHUD();
    renderShop();

    setTimeout(() => {
      forceMainLayoutVisible();
      updateHUD();
      renderShop();
    }, 300);

    const now = Date.now();
    const offlineSec = Math.min(3600 * 4, Math.max(0, Math.floor((now - (state.lastSaved || now)) / 1000)));
    const cps = getAutoIncome();
    if (offlineSec >= 15 && cps > 0) {
      const earned = Math.floor(offlineSec * cps * 0.5);
      if (earned > 0) {
        state.money += earned;
        updateHUD();
        saveGame();
        setTimeout(() => {
          if (!document.getElementById('vr-update-modal')) {
            showGameModal(
              '💰 Офлайн-заработок',
              `Пока тебя не было (${Math.floor(offlineSec / 60)} мин.), твои VR-студии заработали:<br><div style="font-size:24px;font-weight:800;color:#16a34a;margin-top:8px;">+$${fmt(earned)}</div>`,
              'Забрать награду'
            );
          }
        }, 700);
      }
    }

    setInterval(() => {
      const income = getAutoIncome();
      if (income > 0) {
        state.money += income / 4;
        updateHUD();
      }
    }, 250);

    setInterval(saveGame, 5000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startLoop);
  } else {
    startLoop();
  }
})();
