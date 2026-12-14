// VR Clicker & Meta Store - Complete Self-Contained Core (app.js)
(function() {
  const DEFAULT_HEADSETS = [
    {
      id: 0,
      name: "Google Cardboard",
      price: 0,
      clickBonus: 1,
      desc: "Картонный VR-шлем для смартфона",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="cbFront" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#e2b887"/>
            <stop offset="100%" stop-color="#c69663"/>
          </linearGradient>
          <linearGradient id="cbSide" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#b58350"/>
            <stop offset="100%" stop-color="#8c5f32"/>
          </linearGradient>
        </defs>
        <path d="M35 72 L52 55 L148 55 L165 72 Z" fill="#d9ad7c" stroke="#6e4722" stroke-width="2.5"/>
        <rect x="30" y="72" width="140" height="68" rx="8" fill="url(#cbFront)" stroke="#6e4722" stroke-width="3"/>
        <path d="M84 140 Q100 120 116 140" fill="#f0f4f8" stroke="#6e4722" stroke-width="2.5"/>
        <circle cx="68" cy="105" r="19" fill="#1e293b" stroke="#475569" stroke-width="3"/>
        <circle cx="64" cy="100" r="5" fill="#94a3b8" opacity="0.6"/>
        <circle cx="132" cy="105" r="19" fill="#1e293b" stroke="#475569" stroke-width="3"/>
        <circle cx="128" cy="100" r="5" fill="#94a3b8" opacity="0.6"/>
        <rect x="155" y="64" width="16" height="22" rx="4" fill="#475569" stroke="#1e293b" stroke-width="2"/>
        <path d="M30 92 Q15 92 15 105 Q15 118 30 118" fill="none" stroke="#334155" stroke-width="5"/>
        <path d="M170 92 Q185 92 185 105 Q185 118 170 118" fill="none" stroke="#334155" stroke-width="5"/>
      </svg>`
    },
    {
      id: 1,
      name: "Samsung Gear VR",
      price: 150,
      clickBonus: 3,
      desc: "Мобильная гарнитура с сенсорной панелью",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path d="M25 90 Q12 90 12 105 Q12 120 25 120" fill="none" stroke="#1e293b" stroke-width="7"/>
        <path d="M175 90 Q188 90 188 105 Q188 120 175 120" fill="none" stroke="#1e293b" stroke-width="7"/>
        <rect x="26" y="68" width="148" height="72" rx="22" fill="#f8fafc" stroke="#94a3b8" stroke-width="3"/>
        <rect x="36" y="76" width="128" height="56" rx="16" fill="#0f172a"/>
        <text x="100" y="108" fill="#38bdf8" font-family="sans-serif" font-size="13" font-weight="bold" text-anchor="middle">GEAR VR</text>
        <path d="M84 140 Q100 125 116 140" fill="#cbd5e1"/>
      </svg>`
    },
    {
      id: 2,
      name: "Oculus Go",
      price: 600,
      clickBonus: 8,
      desc: "Первый автономный VR-шлем без проводов",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path d="M28 88 Q10 88 10 104 Q10 120 28 120" fill="none" stroke="#cbd5e1" stroke-width="8"/>
        <path d="M172 88 Q190 88 190 104 Q190 120 172 120" fill="none" stroke="#cbd5e1" stroke-width="8"/>
        <rect x="28" y="66" width="144" height="74" rx="24" fill="#e2e8f0" stroke="#64748b" stroke-width="3"/>
        <rect x="35" y="73" width="130" height="60" rx="20" fill="#cbd5e1"/>
        <circle cx="100" cy="103" r="14" fill="none" stroke="#0082fb" stroke-width="2.5" opacity="0.7"/>
        <path d="M84 140 Q100 124 116 140" fill="#475569"/>
      </svg>`
    },
    {
      id: 3,
      name: "PlayStation VR2",
      price: 2200,
      clickBonus: 20,
      desc: "OLED 4K HDR с отслеживанием глаз",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 72 Q100 42 178 72" fill="none" stroke="#f8fafc" stroke-width="11" stroke-linecap="round"/>
        <path d="M22 72 Q100 42 178 72" fill="none" stroke="#0082fb" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="26" y="72" width="148" height="68" rx="28" fill="#ffffff" stroke="#cbd5e1" stroke-width="3"/>
        <rect x="34" y="80" width="132" height="52" rx="22" fill="#0f172a"/>
        <circle cx="48" cy="92" r="4" fill="#38bdf8"/>
        <circle cx="152" cy="92" r="4" fill="#38bdf8"/>
        <circle cx="48" cy="120" r="4" fill="#38bdf8"/>
        <circle cx="152" cy="120" r="4" fill="#38bdf8"/>
        <path d="M84 140 Q100 124 116 140" fill="#1e293b"/>
      </svg>`
    },
    {
      id: 4,
      name: "Meta Quest 2",
      price: 7500,
      clickBonus: 55,
      desc: "Легендарный автономный шлем с 4 камерами",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path d="M26 88 Q10 88 10 104 Q10 120 26 120" fill="none" stroke="#e2e8f0" stroke-width="9"/>
        <path d="M174 88 Q190 88 190 104 Q190 120 174 120" fill="none" stroke="#e2e8f0" stroke-width="9"/>
        <rect x="26" y="66" width="148" height="74" rx="24" fill="#ffffff" stroke="#94a3b8" stroke-width="3"/>
        <circle cx="42" cy="80" r="5" fill="#0f172a"/>
        <circle cx="158" cy="80" r="5" fill="#0f172a"/>
        <circle cx="42" cy="126" r="5" fill="#0f172a"/>
        <circle cx="158" cy="126" r="5" fill="#0f172a"/>
        <path d="M84 140 Q100 123 116 140" fill="#334155"/>
      </svg>`
    },
    {
      id: 5,
      name: "Meta Quest 3",
      price: 25000,
      clickBonus: 140,
      desc: "Тонкие линзы Pancake и цветная смешанная реальность",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 90 Q10 90 10 105 Q10 120 24 120" fill="none" stroke="#cbd5e1" stroke-width="9"/>
        <path d="M176 90 Q190 90 190 105 Q190 120 176 120" fill="none" stroke="#cbd5e1" stroke-width="9"/>
        <rect x="24" y="68" width="152" height="70" rx="25" fill="#ffffff" stroke="#64748b" stroke-width="3"/>
        <rect x="52" y="84" width="16" height="36" rx="8" fill="#0f172a"/>
        <circle cx="60" cy="94" r="4" fill="#38bdf8"/>
        <circle cx="60" cy="110" r="3" fill="#94a3b8"/>
        <rect x="93" y="86" width="14" height="32" rx="7" fill="#0f172a"/>
        <circle cx="100" cy="102" r="4" fill="#38bdf8"/>
        <rect x="132" y="84" width="16" height="36" rx="8" fill="#0f172a"/>
        <circle cx="140" cy="94" r="4" fill="#38bdf8"/>
        <circle cx="140" cy="110" r="3" fill="#94a3b8"/>
        <path d="M84 138 Q100 122 116 138" fill="#334155"/>
      </svg>`
    },
    {
      id: 6,
      name: "Valve Index",
      price: 85000,
      clickBonus: 360,
      desc: "144 Гц дисплей и максимальный угол обзора",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 88 Q10 88 10 104 Q10 120 24 120" fill="none" stroke="#1e293b" stroke-width="9"/>
        <path d="M176 88 Q190 88 190 104 Q190 120 176 120" fill="none" stroke="#1e293b" stroke-width="9"/>
        <rect x="24" y="66" width="152" height="74" rx="22" fill="#1e293b" stroke="#0f172a" stroke-width="3"/>
        <rect x="34" y="74" width="132" height="58" rx="16" fill="#0f172a"/>
        <circle cx="54" cy="103" r="10" fill="#0284c7" opacity="0.8"/>
        <circle cx="146" cy="103" r="10" fill="#0284c7" opacity="0.8"/>
        <line x1="68" y1="98" x2="132" y2="98" stroke="#38bdf8" stroke-width="2"/>
        <line x1="68" y1="108" x2="132" y2="108" stroke="#38bdf8" stroke-width="2"/>
        <path d="M84 140 Q100 124 116 140" fill="#020617"/>
      </svg>`
    },
    {
      id: 7,
      name: "HTC Vive Pro 2",
      price: 260000,
      clickBonus: 950,
      desc: "5K разрешение для полного погружения",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <rect x="24" y="66" width="152" height="74" rx="20" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="3"/>
        <polygon points="45,82 85,82 75,124 45,124" fill="#0f172a"/>
        <polygon points="155,82 115,82 125,124 155,124" fill="#0f172a"/>
        <circle cx="100" cy="103" r="9" fill="#38bdf8"/>
        <path d="M84 140 Q100 124 116 140" fill="#0f172a"/>
      </svg>`
    },
    {
      id: 8,
      name: "Bigscreen Beyond",
      price: 750000,
      clickBonus: 2400,
      desc: "Ультралёгкий OLED-шлем весом всего 127 грамм",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <path d="M22 95 Q10 95 10 105 Q10 115 22 115" fill="none" stroke="#334155" stroke-width="6"/>
        <path d="M178 95 Q190 95 190 105 Q190 115 178 115" fill="none" stroke="#334155" stroke-width="6"/>
        <rect x="26" y="78" width="148" height="52" rx="18" fill="#090d16" stroke="#38bdf8" stroke-width="2.5"/>
        <rect x="34" y="84" width="132" height="40" rx="14" fill="#1e293b"/>
        <path d="M86 130 Q100 118 114 130" fill="#020617"/>
      </svg>`
    },
    {
      id: 9,
      name: "Varjo XR-4",
      price: 2200000,
      clickBonus: 6200,
      desc: "Профессиональная гарнитура с лидаром и автофокусом",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <rect x="22" y="64" width="156" height="78" rx="22" fill="#334155" stroke="#0f172a" stroke-width="3"/>
        <rect x="34" y="74" width="132" height="58" rx="16" fill="#0f172a"/>
        <circle cx="66" cy="103" r="14" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5"/>
        <circle cx="134" cy="103" r="14" fill="#1e293b" stroke="#f59e0b" stroke-width="2.5"/>
        <rect x="94" y="88" width="12" height="30" rx="4" fill="#f59e0b"/>
        <path d="M84 142 Q100 124 116 142" fill="#020617"/>
      </svg>`
    },
    {
      id: 10,
      name: "Apple Vision Pro",
      price: 6500000,
      clickBonus: 16500,
      desc: "Пространственный компьютер со стеклом 3D и EyeSight",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="avpGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1e293b"/>
            <stop offset="50%" stop-color="#0f172a"/>
            <stop offset="100%" stop-color="#0284c7"/>
          </linearGradient>
        </defs>
        <path d="M24 88 Q8 88 8 105 Q8 122 24 122" fill="none" stroke="#f97316" stroke-width="10"/>
        <path d="M176 88 Q192 88 192 105 Q192 122 176 122" fill="none" stroke="#f97316" stroke-width="10"/>
        <rect x="22" y="66" width="156" height="74" rx="34" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/>
        <rect x="28" y="71" width="144" height="64" rx="30" fill="url(#avpGlass)"/>
        <path d="M44 82 Q100 74 156 82" fill="none" stroke="#7dd3fc" stroke-width="2.5" opacity="0.6"/>
        <path d="M84 138 Q100 122 116 138" fill="#e2e8f0"/>
      </svg>`
    },
    {
      id: 11,
      name: "Neural VR X-9000",
      price: 20000000,
      clickBonus: 48000,
      desc: "Нейроинтерфейс полного погружения будущего",
      svg: `<svg width="195" height="195" viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
        <rect x="20" y="64" width="160" height="76" rx="30" fill="#090d16" stroke="#a855f7" stroke-width="3.5"/>
        <path d="M36 102 Q100 78 164 102 Q100 126 36 102 Z" fill="#3b0764" stroke="#e879f9" stroke-width="2"/>
        <circle cx="100" cy="102" r="11" fill="#f0abfc"/>
        <path d="M84 140 Q100 122 116 140" fill="#1e1b4b"/>
      </svg>`
    }
  ];

  const DEFAULT_AUTOCLICKERS = [
    { id: 0, name: "Картонный палец", basePrice: 25, cps: 1, icon: "👆" },
    { id: 1, name: "Скрипт авто-тапа", basePrice: 120, cps: 5, icon: "🖱️" },
    { id: 2, name: "Контроллер Touch", basePrice: 550, cps: 18, icon: "🎮" },
    { id: 3, name: "Трекер движения", basePrice: 2400, cps: 65, icon: "📡" },
    { id: 4, name: "Базовая станция", basePrice: 9500, cps: 220, icon: "🗼" },
    { id: 5, name: "VR-перчатки", basePrice: 38000, cps: 780, icon: "🧤" },
    { id: 6, name: "Беговая платформа", basePrice: 150000, cps: 2600, icon: "🏃" },
    { id: 7, name: "Костюм тактильной отдачи", basePrice: 620000, cps: 8800, icon: "🦺" },
    { id: 8, name: "ИИ-аватар фармер", basePrice: 2500000, cps: 29000, icon: "🤖" },
    { id: 9, name: "Квантовый VR-сервер", basePrice: 10000000, cps: 98000, icon: "🌐" }
  ];

  const DEFAULT_UPGRADES = [
    { id: 0, name: "Усиленные линзы", basePrice: 50, mult: 1.5, desc: "Клик сильнее в 1.5 раза", icon: "🔍" },
    { id: 1, name: "Антибликовое покрытие", basePrice: 250, mult: 1.5, desc: "Клик сильнее в 1.5 раза", icon: "✨" },
    { id: 2, name: "120 Гц герцовка", basePrice: 1100, mult: 1.6, desc: "Клик сильнее в 1.6 раза", icon: "⚡" },
    { id: 3, name: "Кабель Link 5 Гбит/с", basePrice: 4800, mult: 1.6, desc: "Клик сильнее в 1.6 раза", icon: "🔌" },
    { id: 4, name: "Wi-Fi 6E роутер", basePrice: 19000, mult: 1.7, desc: "Клик сильнее в 1.7 раза", icon: "📶" },
    { id: 5, name: "Оптика Pancake Pro", basePrice: 75000, mult: 1.8, desc: "Клик сильнее в 1.8 раза", icon: "👓" },
    { id: 6, name: "Трекинг пальцев", basePrice: 300000, mult: 1.9, desc: "Клик сильнее в 1.9 раза", icon: "🖐️" },
    { id: 7, name: "Микро-OLED матрицы", basePrice: 1200000, mult: 2.0, desc: "Клик сильнее в 2 раза", icon: "💎" },
    { id: 8, name: "Чип M2 + R1", basePrice: 5000000, mult: 2.2, desc: "Клик сильнее в 2.2 раза", icon: "🧠" },
    { id: 9, name: "Прямой нейро-канал", basePrice: 20000000, mult: 2.5, desc: "Клик сильнее в 2.5 раза", icon: "🚀" }
  ];

  const HEADSETS = (Array.isArray(window.HEADSETS) && window.HEADSETS.length >= 12) ? window.HEADSETS : DEFAULT_HEADSETS;
  const AUTOCLICKERS = (Array.isArray(window.AUTOCLICKERS) && window.AUTOCLICKERS.length >= 10) ? window.AUTOCLICKERS : DEFAULT_AUTOCLICKERS;
  const UPGRADES = (Array.isArray(window.UPGRADES) && window.UPGRADES.length >= 10) ? window.UPGRADES : DEFAULT_UPGRADES;

  window.HEADSETS = HEADSETS;
  window.AUTOCLICKERS = AUTOCLICKERS;
  window.UPGRADES = UPGRADES;

  let state = {
    money: 0,
    totalClicks: 0,
    totalTags: 0,
    equippedHeadset: 0,
    ownedHeadsets: [0],
    autoclickers: new Array(AUTOCLICKERS.length).fill(0),
    upgrades: new Array(UPGRADES.length).fill(0),
    autoEnabled: true,
    soundEnabled: true,
    lastSaveTime: Date.now()
  };

  window.gameState = state;
  let currentTab = 'headsets';

  function formatNum(n) {
    if (!isFinite(n) || n < 0) n = 0;
    if (n < 1000) return Math.floor(n).toString();
    const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
    let u = -1;
    let val = n;
    while (val >= 1000 && u < units.length - 1) {
      val /= 1000;
      u++;
    }
    return val.toFixed(val >= 100 ? 0 : val >= 10 ? 1 : 2) + units[u];
  }
  window.formatNum = formatNum;

  function playClickSound(freq = 520, type = 'sine', dur = 0.06) {
    if (!state.soundEnabled) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!window._audioCtx) window._audioCtx = new Ctx();
      const ctx = window._audioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.4, ctx.currentTime + dur);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + dur);
    } catch (e) {}
  }

  function showGameModal(title, message, amountText = '', btnText = 'Понятно', onClose = null) {
    const old = document.getElementById('vr-custom-modal');
    if (old) old.remove();

    const overlay = document.createElement('div');
    overlay.id = 'vr-custom-modal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99999;font-family:Inter,system-ui,sans-serif;';

    const card = document.createElement('div');
    card.style.cssText = 'background:#ffffff;border:3px solid #0082fb;border-radius:24px;padding:26px 28px;max-width:410px;width:90%;text-align:center;box-shadow:0 20px 50px rgba(0,130,251,0.28);animation:modalPop 0.2s ease-out;';

    card.innerHTML = `
      <div style="font-size:22px;font-weight:800;color:#0f172a;margin-bottom:10px;">${title}</div>
      <div style="font-size:15px;color:#475569;line-height:1.45;margin-bottom:${amountText ? '14px' : '20px'};">${message}</div>
      ${amountText ? `<div style="background:#ecfdf5;border:2px solid #10b981;color:#059669;font-size:24px;font-weight:800;padding:10px 16px;border-radius:14px;margin-bottom:18px;">${amountText}</div>` : ''}
      <button id="vr-modal-btn" style="background:linear-gradient(135deg,#0082fb,#0066cc);color:#fff;border:none;border-radius:14px;padding:12px 28px;font-size:16px;font-weight:700;cursor:pointer;width:100%;box-shadow:0 6px 16px rgba(0,130,251,0.3);">${btnText}</button>
    `;

    overlay.appendChild(card);
    document.body.appendChild(overlay);

    const close = () => {
      playClickSound(640, 'triangle', 0.08);
      overlay.remove();
      if (typeof onClose === 'function') onClose();
    };
    document.getElementById('vr-modal-btn').onclick = close;
    overlay.onclick = (e) => { if (e.target === overlay) close(); };
  }
  window.showGameModal = showGameModal;

  function getClickPower() {
    const hs = HEADSETS[state.equippedHeadset] || HEADSETS[0];
    let power = hs.clickBonus || 1;
    for (let i = 0; i < UPGRADES.length; i++) {
      const lvl = state.upgrades[i] || 0;
      if (lvl > 0) {
        power *= Math.pow(UPGRADES[i].mult, lvl);
      }
    }
    return Math.max(1, Math.floor(power));
  }
  window.getClickPower = getClickPower;

  function getCPS() {
    if (!state.autoEnabled) return 0;
    let total = 0;
    for (let i = 0; i < AUTOCLICKERS.length; i++) {
      total += (state.autoclickers[i] || 0) * AUTOCLICKERS[i].cps;
    }
    return total;
  }
  window.getCPS = getCPS;

  function saveGame() {
    state.lastSaveTime = Date.now();
    try {
      localStorage.setItem('vrClickerSave_v9', JSON.stringify(state));
    } catch (e) {}
  }
  window.saveGame = saveGame;

  function loadGame() {
    const keys = ['vrClickerSave_v9', 'vrClickerSave_v8', 'vrClickerSave_v7', 'vrClickerSave_v6', 'vrClickerSave_v5', 'vrClickerSave_v4'];
    let loaded = null;
    for (const k of keys) {
      try {
        const raw = localStorage.getItem(k);
        if (raw) {
          loaded = JSON.parse(raw);
          break;
        }
      } catch (e) {}
    }

    if (loaded && typeof loaded === 'object') {
      state.money = Number(loaded.money) || 0;
      state.totalClicks = Number(loaded.totalClicks) || 0;
      state.totalTags = Number(loaded.totalTags) || Number(localStorage.getItem('gtag_total_tags')) || 0;
      state.equippedHeadset = Number(loaded.equippedHeadset) || 0;
      if (Array.isArray(loaded.ownedHeadsets) && loaded.ownedHeadsets.length > 0) {
        state.ownedHeadsets = loaded.ownedHeadsets;
      }
      if (Array.isArray(loaded.autoclickers)) {
        for (let i = 0; i < AUTOCLICKERS.length; i++) {
          state.autoclickers[i] = Number(loaded.autoclickers[i]) || 0;
        }
      }
      if (Array.isArray(loaded.upgrades)) {
        for (let i = 0; i < UPGRADES.length; i++) {
          state.upgrades[i] = Number(loaded.upgrades[i]) || 0;
        }
      }
      if (typeof loaded.autoEnabled === 'boolean') state.autoEnabled = loaded.autoEnabled;
      if (typeof loaded.soundEnabled === 'boolean') state.soundEnabled = loaded.soundEnabled;

      const lastTime = Number(loaded.lastSaveTime) || Date.now();
      const diffSec = Math.floor((Date.now() - lastTime) / 1000);
      const cps = getCPS();
      if (diffSec >= 10 && cps > 0) {
        const cappedSec = Math.min(diffSec, 8 * 3600);
        const offlineEarned = Math.floor(cappedSec * cps * 0.5);
        if (offlineEarned > 0) {
          state.money += offlineEarned;
          const showOffline = () => {
            showGameModal(
              '💰 Офлайн-заработок Meta Store',
              'Пока тебя не было в игре, твои VR-станции продолжали приносить доход:',
              `+$${formatNum(offlineEarned)}`,
              'Забрать награду'
            );
          };
          if (window._updatePopupOpen) {
            window._pendingOfflineModal = showOffline;
          } else {
            setTimeout(showOffline, 450);
          }
        }
      }
    }
  }

  function updateHUD() {
    const moneyEl = document.getElementById('money-display') || document.getElementById('money');
    if (moneyEl) moneyEl.textContent = '$' + formatNum(state.money);

    const clickEl = document.getElementById('click-power-display') || document.getElementById('click-power');
    if (clickEl) clickEl.textContent = '$' + formatNum(getClickPower());

    const cpsEl = document.getElementById('cps-display') || document.getElementById('cps');
    if (cpsEl) cpsEl.textContent = '$' + formatNum(getCPS());

    const tagsEl = document.getElementById('tags-display') || document.getElementById('tags-count');
    if (tagsEl) tagsEl.textContent = state.totalTags;

    const hs = HEADSETS[state.equippedHeadset] || HEADSETS[0];
    const nameEl = document.getElementById('current-headset-name') || document.getElementById('headset-name');
    if (nameEl) nameEl.textContent = hs.name;

    const hintEl = document.getElementById('click-hint') || document.getElementById('tap-hint');
    if (hintEl) hintEl.textContent = `Нажми по VR-гарнитуре: +$${formatNum(getClickPower())}`;

    const autoBtn = document.getElementById('toggle-auto-btn');
    if (autoBtn) {
      autoBtn.textContent = state.autoEnabled ? '⚡ Автокликер: ВКЛ' : '⏸ Автокликер: ВЫКЛ';
    }
  }
  window.updateHUD = updateHUD;

  function renderCenterHeadset() {
    const hs = HEADSETS[state.equippedHeadset] || HEADSETS[0];
    const visual = document.getElementById('headset-visual') || document.getElementById('click-target');
    if (!visual) return;
    visual.innerHTML = hs.svg;
    const svg = visual.querySelector('svg');
    if (svg) {
      svg.setAttribute('width', '195');
      svg.setAttribute('height', '195');
      svg.style.width = '195px';
      svg.style.height = '195px';
      svg.style.display = 'block';
      svg.style.pointerEvents = 'none';
    }
  }

  function spawnFloatingText(x, y, text) {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;transform:translate(-50%,-50%);color:#0082fb;font-weight:800;font-size:20px;pointer-events:none;z-index:9999;text-shadow:0 2px 6px rgba(255,255,255,0.9);transition:all 0.65s ease-out;`;
    document.body.appendChild(el);
    requestAnimationFrame(() => {
      el.style.top = (y - 65) + 'px';
      el.style.opacity = '0';
    });
    setTimeout(() => el.remove(), 680);
  }

  function renderShop() {
    const container = document.getElementById('shop-list') || document.getElementById('shop-items') || document.getElementById('tab-content');
    if (!container) return;

    if (currentTab === 'headsets') {
      container.innerHTML = HEADSETS.map((hs, idx) => {
        const owned = state.ownedHeadsets.includes(idx);
        const equipped = state.equippedHeadset === idx;
        const canBuy = state.money >= hs.price;
        let btnHtml = '';
        if (equipped) {
          btnHtml = `<button disabled style="background:#10b981;color:#fff;border:none;border-radius:12px;padding:9px 16px;font-weight:700;cursor:default;">Надето</button>`;
        } else if (owned) {
          btnHtml = `<button data-action="equip" data-idx="${idx}" style="background:#0082fb;color:#fff;border:none;border-radius:12px;padding:9px 16px;font-weight:700;cursor:pointer;">Надеть</button>`;
        } else {
          btnHtml = `<button data-action="buy-hs" data-idx="${idx}" style="background:${canBuy ? '#0082fb' : '#cbd5e1'};color:${canBuy ? '#fff' : '#64748b'};border:none;border-radius:12px;padding:9px 16px;font-weight:700;cursor:${canBuy ? 'pointer' : 'not-allowed'};">$${formatNum(hs.price)}</button>`;
        }

        return `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#fff;border:1.5px solid ${equipped ? '#10b981' : '#e2e8f0'};border-radius:16px;padding:12px 14px;margin-bottom:10px;box-shadow:0 2px 8px rgba(15,23,42,0.04);">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:46px;height:46px;display:flex;align-items:center;justify-content:center;background:#f1f5f9;border-radius:12px;flex-shrink:0;">
                ${hs.svg.replace('width="195" height="195"', 'width="38" height="38"')}
              </div>
              <div>
                <div style="font-weight:700;color:#0f172a;font-size:15px;">${hs.name}</div>
                <div style="font-size:12.5px;color:#64748b;">Доход за клик: +$${formatNum(hs.clickBonus)}</div>
              </div>
            </div>
            ${btnHtml}
          </div>
        `;
      }).join('');
    } else if (currentTab === 'autoclickers') {
      container.innerHTML = AUTOCLICKERS.map((ac, idx) => {
        const count = state.autoclickers[idx] || 0;
        const price = Math.floor(ac.basePrice * Math.pow(1.15, count));
        const canBuy = state.money >= price;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;padding:12px 14px;margin-bottom:10px;box-shadow:0 2px 8px rgba(15,23,42,0.04);">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;background:#eff6ff;border-radius:12px;font-size:22px;">${ac.icon}</div>
              <div>
                <div style="font-weight:700;color:#0f172a;font-size:15px;">${ac.name} <span style="color:#0082fb;">(ур. ${count})</span></div>
                <div style="font-size:12.5px;color:#64748b;">+$${formatNum(ac.cps)} в секунду</div>
              </div>
            </div>
            <button data-action="buy-ac" data-idx="${idx}" style="background:${canBuy ? '#0082fb' : '#cbd5e1'};color:${canBuy ? '#fff' : '#64748b'};border:none;border-radius:12px;padding:9px 16px;font-weight:700;cursor:${canBuy ? 'pointer' : 'not-allowed'};">$${formatNum(price)}</button>
          </div>
        `;
      }).join('');
    } else if (currentTab === 'upgrades') {
      container.innerHTML = UPGRADES.map((up, idx) => {
        const lvl = state.upgrades[idx] || 0;
        const price = Math.floor(up.basePrice * Math.pow(2.2, lvl));
        const canBuy = state.money >= price;
        return `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;padding:12px 14px;margin-bottom:10px;box-shadow:0 2px 8px rgba(15,23,42,0.04);">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;background:#fef3c7;border-radius:12px;font-size:22px;">${up.icon}</div>
              <div>
                <div style="font-weight:700;color:#0f172a;font-size:15px;">${up.name} <span style="color:#d97706;">(ур. ${lvl})</span></div>
                <div style="font-size:12.5px;color:#64748b;">${up.desc}</div>
              </div>
            </div>
            <button data-action="buy-up" data-idx="${idx}" style="background:${canBuy ? '#0082fb' : '#cbd5e1'};color:${canBuy ? '#fff' : '#64748b'};border:none;border-radius:12px;padding:9px 16px;font-weight:700;cursor:${canBuy ? 'pointer' : 'not-allowed'};">$${formatNum(price)}</button>
          </div>
        `;
      }).join('');
    } else if (currentTab === 'quests') {
      const quests = [
        { title: 'Первые шаги в VR', desc: 'Сделай 50 кликов по гарнитуре', prog: Math.min(state.totalClicks, 50), goal: 50, reward: 150 },
        { title: 'Коллекционер Meta', desc: 'Собери 4 разных VR-шлема', prog: Math.min(state.ownedHeadsets.length, 4), goal: 4, reward: 2500 },
        { title: 'Охотник Gorilla Tag', desc: 'Сделай 15 тагов в 3D-режиме', prog: Math.min(state.totalTags, 15), goal: 15, reward: 5000 }
      ];
      container.innerHTML = quests.map(q => {
        const done = q.prog >= q.goal;
        return `
          <div style="background:#fff;border:1.5px solid ${done ? '#10b981' : '#e2e8f0'};border-radius:16px;padding:14px;margin-bottom:10px;">
            <div style="display:flex;justify-content:space-between;font-weight:700;color:#0f172a;margin-bottom:4px;">
              <span>${q.title}</span>
              <span style="color:${done ? '#10b981' : '#0082fb'};">${q.prog}/${q.goal}</span>
            </div>
            <div style="font-size:13px;color:#64748b;margin-bottom:8px;">${q.desc} (Награда: $${formatNum(q.reward)})</div>
            <div style="height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden;">
              <div style="height:100%;width:${Math.min(100, (q.prog / q.goal) * 100)}%;background:${done ? '#10b981' : '#0082fb'};"></div>
            </div>
          </div>
        `;
      }).join('');
    } else if (currentTab === 'multiplayer') {
      if (window.GTagMultiplayer && typeof window.GTagMultiplayer.renderTab === 'function') {
        window.GTagMultiplayer.renderTab(container);
      } else {
        container.innerHTML = `
          <div style="background:#fff;border:1.5px solid #e2e8f0;border-radius:16px;padding:18px;text-align:center;">
            <div style="font-size:28px;margin-bottom:8px;">🌐</div>
            <div style="font-weight:800;font-size:16px;color:#0f172a;margin-bottom:6px;">Онлайн-лобби Gorilla Tag</div>
            <div style="font-size:13px;color:#64748b;margin-bottom:14px;">Введи код комнаты, чтобы играть с друзьями на одной 3D-карте Forest!</div>
            <input id="mp-room-code-input" type="text" placeholder="Код комнаты (например: FOREST1)" style="width:100%;padding:10px 12px;border:2px solid #cbd5e1;border-radius:12px;margin-bottom:10px;font-weight:700;text-align:center;text-transform:uppercase;"/>
            <button id="mp-join-room-btn" style="background:#0082fb;color:#fff;border:none;border-radius:12px;padding:11px 20px;font-weight:700;width:100%;cursor:pointer;">Подключиться к комнате</button>
          </div>
        `;
        const joinBtn = document.getElementById('mp-join-room-btn');
        if (joinBtn) {
          joinBtn.onclick = () => {
            const code = (document.getElementById('mp-room-code-input')?.value || 'PUBLIC').trim().toUpperCase();
            if (window.GTagMultiplayer && typeof window.GTagMultiplayer.joinRoom === 'function') {
              window.GTagMultiplayer.joinRoom(code);
            }
            showGameModal('🌐 Комната выбрана', `Код комнаты <b>${code}</b> активирован! Нажми «Играть в Gorilla Tag (3D)», чтобы войти на карту.`, '', 'Отлично');
          };
        }
      }
    } else if (currentTab === 'gtag' && window.GTagUpgrades && typeof window.GTagUpgrades.renderTab === 'function') {
      window.GTagUpgrades.renderTab(container);
    }
  }
  window.renderShop = renderShop;

  function switchTab(tabName) {
    currentTab = tabName;
    document.querySelectorAll('[data-tab]').forEach(btn => {
      const active = btn.getAttribute('data-tab') === tabName;
      btn.classList.toggle('active', active);
      btn.style.borderBottom = active ? '3px solid #0082fb' : '3px solid transparent';
      btn.style.color = active ? '#0082fb' : '#64748b';
      btn.style.fontWeight = active ? '700' : '600';
    });
    renderShop();
  }
  window.switchTab = switchTab;

  function launchGorillaTag() {
    playClickSound(680, 'triangle', 0.1);
    if (window.GorillaTagGame && typeof window.GorillaTagGame.open === 'function') {
      window.GorillaTagGame.open();
      return;
    }
    if (window.GTag && typeof window.GTag.open === 'function') {
      window.GTag.open();
      return;
    }
    if (typeof window.openGorillaTag === 'function') {
      window.openGorillaTag();
      return;
    }

    const overlay = document.getElementById('gtag-overlay') || document.getElementById('gorilla-tag-modal');
    if (overlay) {
      overlay.style.display = 'flex';
    }

    // Если скрипт gtag.js ещё догружается — ждём до 3 секунд и запускаем автоматически
    let attempts = 0;
    const waitTimer = setInterval(() => {
      attempts++;
      if (window.GorillaTagGame && typeof window.GorillaTagGame.open === 'function') {
        clearInterval(waitTimer);
        window.GorillaTagGame.open();
      } else if (window.GTag && typeof window.GTag.open === 'function') {
        clearInterval(waitTimer);
        window.GTag.open();
      } else if (attempts >= 15) {
        clearInterval(waitTimer);
        showGameModal('🦍 Gorilla Tag (3D)', 'Не удалось запустить 3D-сцену. Проверь, что файл gtag.js загружен без ошибок.', '', 'Понятно');
      }
    }, 200);
  }
  window.launchGorillaTag = launchGorillaTag;

  function bindEvents() {
    const clickCircle = document.getElementById('click-area') || document.getElementById('vr-circle') || document.getElementById('click-target');
    if (clickCircle && !clickCircle._bound) {
      clickCircle._bound = true;
      clickCircle.style.cursor = 'pointer';
      clickCircle.addEventListener('click', (e) => {
        const gain = getClickPower();
        state.money += gain;
        state.totalClicks += 1;
        playClickSound(540 + (state.equippedHeadset * 25));
        clickCircle.style.transform = 'scale(0.94)';
        setTimeout(() => { clickCircle.style.transform = 'scale(1)'; }, 90);
        spawnFloatingText(e.clientX || window.innerWidth * 0.3, e.clientY || window.innerHeight * 0.5, `+$${formatNum(gain)}`);
        updateHUD();
        renderShop();
      });
    }

    const autoBtn = document.getElementById('toggle-auto-btn');
    if (autoBtn && !autoBtn._bound) {
      autoBtn._bound = true;
      autoBtn.addEventListener('click', () => {
        state.autoEnabled = !state.autoEnabled;
        playClickSound(440);
        updateHUD();
        saveGame();
      });
    }

    const gtagBtn = document.getElementById('play-gtag-btn') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Gorilla Tag'));
    if (gtagBtn && !gtagBtn._bound) {
      gtagBtn._bound = true;
      gtagBtn.addEventListener('click', launchGorillaTag);
    }

    document.querySelectorAll('[data-tab]').forEach(btn => {
      if (!btn._bound) {
        btn._bound = true;
        btn.addEventListener('click', () => {
          playClickSound(600, 'sine', 0.04);
          switchTab(btn.getAttribute('data-tab'));
        });
      }
    });

    const shopContainer = document.getElementById('shop-list') || document.getElementById('shop-items') || document.getElementById('tab-content');
    if (shopContainer && !shopContainer._bound) {
      shopContainer._bound = true;
      shopContainer.addEventListener('click', (e) => {
        const btn = e.target.closest('button[data-action]');
        if (!btn) return;
        const action = btn.getAttribute('data-action');
        const idx = Number(btn.getAttribute('data-idx'));

        if (action === 'buy-hs') {
          const hs = HEADSETS[idx];
          if (hs && state.money >= hs.price && !state.ownedHeadsets.includes(idx)) {
            state.money -= hs.price;
            state.ownedHeadsets.push(idx);
            state.equippedHeadset = idx;
            playClickSound(760, 'triangle', 0.12);
            renderCenterHeadset();
            updateHUD();
            renderShop();
            saveGame();
          }
        } else if (action === 'equip') {
          if (state.ownedHeadsets.includes(idx)) {
            state.equippedHeadset = idx;
            playClickSound(620, 'sine', 0.08);
            renderCenterHeadset();
            updateHUD();
            renderShop();
            saveGame();
          }
        } else if (action === 'buy-ac') {
          const ac = AUTOCLICKERS[idx];
          const count = state.autoclickers[idx] || 0;
          const price = Math.floor(ac.basePrice * Math.pow(1.15, count));
          if (ac && state.money >= price) {
            state.money -= price;
            state.autoclickers[idx] = count + 1;
            playClickSound(680, 'triangle', 0.09);
            updateHUD();
            renderShop();
            saveGame();
          }
        } else if (action === 'buy-up') {
          const up = UPGRADES[idx];
          const lvl = state.upgrades[idx] || 0;
          const price = Math.floor(up.basePrice * Math.pow(2.2, lvl));
          if (up && state.money >= price) {
            state.money -= price;
            state.upgrades[idx] = lvl + 1;
            playClickSound(820, 'triangle', 0.11);
            updateHUD();
            renderShop();
            saveGame();
          }
        }
      });
    }
  }

  function startApp() {
    loadGame();
    renderCenterHeadset();
    updateHUD();
    switchTab('headsets');
    bindEvents();

    if (window.GTagUpgrades && typeof window.GTagUpgrades.init === 'function') {
      try { window.GTagUpgrades.init(); } catch (e) {}
    }

    setInterval(() => {
      const cps = getCPS();
      if (cps > 0) {
        state.money += cps / 4;
        updateHUD();
      }
    }, 250);

    setInterval(() => {
      renderShop();
    }, 1000);

    setInterval(saveGame, 5000);
    window.addEventListener('beforeunload', saveGame);
  }

  window.init = startApp;
  window.startApp = startApp;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
  } else {
    startApp();
  }
})();
