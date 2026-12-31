(function () {
  "use strict";

  const SAVE_KEY = "vr_clicker_gtag_save_v27";
  const LOBBY_KEY = "vr_clicker_gtag_real_lobbies_v1";
  const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc", "No", "Dc"];

  window.formatNumber = function (n) {
    if (!isFinite(n) || n < 1000) return Math.floor(n || 0).toString();
    const tier = Math.min(SUFFIXES.length - 1, Math.floor(Math.log10(Math.abs(n)) / 3));
    return (n / Math.pow(10, tier * 3)).toFixed(2) + SUFFIXES[tier];
  };

  function makeVRModelSVG(style, c1 = "#0284c7", c2 = "#1e293b") {
    if (style === "cardboard") {
      return `<svg viewBox="0 0 120 72"><rect x="18" y="14" width="84" height="44" rx="6" fill="#d97706" stroke="#92400e" stroke-width="3"/><circle cx="42" cy="36" r="11" fill="#1e293b"/><circle cx="78" cy="36" r="11" fill="#1e293b"/><path d="M54 58 L60 46 L66 58 Z" fill="#92400e"/></svg>`;
    }
    if (style === "visor") {
      return `<svg viewBox="0 0 120 72"><path d="M16 22 Q60 10 104 22 L100 50 Q60 62 20 50 Z" fill="${c2}" stroke="${c1}" stroke-width="3"/><path d="M22 26 Q60 17 98 26 L95 45 Q60 54 25 45 Z" fill="${c1}" opacity="0.85"/><path d="M28 29 Q60 22 92 29" stroke="#fff" stroke-width="2.5" fill="none" opacity="0.6"/></svg>`;
    }
    if (style === "cameras") {
      return `<svg viewBox="0 0 120 72"><rect x="18" y="16" width="84" height="40" rx="16" fill="${c1}" stroke="${c2}" stroke-width="3"/><rect x="24" y="21" width="72" height="30" rx="12" fill="${c2}"/><circle cx="36" cy="36" r="5" fill="#38bdf8"/><circle cx="60" cy="36" r="4" fill="#38bdf8"/><circle cx="84" cy="36" r="5" fill="#38bdf8"/><path d="M18 32 L8 28 M102 32 L112 28" stroke="#64748b" stroke-width="4" stroke-linecap="round"/></svg>`;
    }
    if (style === "controllers") {
      return `<svg viewBox="0 0 120 72"><circle cx="38" cy="28" r="14" fill="none" stroke="${c1}" stroke-width="4"/><rect x="33" y="36" width="10" height="24" rx="4" fill="${c2}"/><circle cx="82" cy="28" r="14" fill="none" stroke="${c1}" stroke-width="4"/><rect x="77" y="36" width="10" height="24" rx="4" fill="${c2}"/></svg>`;
    }
    if (style === "longarms") {
      return `<svg viewBox="0 0 120 72"><rect x="24" y="10" width="12" height="52" rx="6" fill="#2563eb" transform="rotate(-14 30 36)"/><rect x="84" y="10" width="12" height="52" rx="6" fill="#2563eb" transform="rotate(14 90 36)"/><circle cx="24" cy="14" r="6" fill="#fde68a"/><circle cx="96" cy="14" r="6" fill="#fde68a"/></svg>`;
    }
    return `<svg viewBox="0 0 120 72"><rect x="16" y="16" width="88" height="40" rx="14" fill="${c2}" stroke="${c1}" stroke-width="3"/><path d="M24 26 L96 26 L90 46 L30 46 Z" fill="${c1}"/><circle cx="24" cy="22" r="3" fill="#fff"/></svg>`;
  }

  const DEFAULT_STATE = {
    money: 0,
    equippedHeadset: 0,
    ownedHeadsets: [0],
    upgradeLevels: {},
    gtagTagLevel: 1,
    equippedCosmetic: 0,
    ownedCosmetics: [0],
    unlockedMaps: ["forest_easy"],
    totalGTagTags: 0,
    autoClicker: false,
    griss: 0,
    ny: { asked: 0, correct: 0, best: 0 }
  };

  window.gameState = Object.assign({}, DEFAULT_STATE);

  window.saveGame = function () {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(window.gameState));
      const st = document.getElementById("save-status");
      if (st) st.textContent = "💾 Сохранено";
    } catch (e) {}
  };

  window.loadGame = function () {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") {
        window.gameState = Object.assign({}, DEFAULT_STATE, parsed);
        if (!Array.isArray(window.gameState.ownedHeadsets)) window.gameState.ownedHeadsets = [0];
        if (!Array.isArray(window.gameState.ownedCosmetics)) window.gameState.ownedCosmetics = [0];
        if (!Array.isArray(window.gameState.unlockedMaps)) window.gameState.unlockedMaps = ["forest_easy"];
      }
    } catch (e) {}
  };

  // Реальные лобби, созданные игроками (никаких фейковых ботов-серверов по умолчанию!)
  function getRealLobbies() {
    try {
      // Если подключён внешний multiplayer.js с реальным списком комнат — берём оттуда
      if (window.Multiplayer && Array.isArray(window.Multiplayer.rooms)) {
        return window.Multiplayer.rooms;
      }
      if (Array.isArray(window.activeRooms)) {
        return window.activeRooms;
      }
      const raw = localStorage.getItem(LOBBY_KEY);
      const list = raw ? JSON.parse(raw) : [];
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function saveRealLobby(room) {
    try {
      const list = getRealLobbies();
      const idx = list.findIndex((r) => r.id === room.id || r.name === room.name);
      if (idx >= 0) list[idx] = room;
      else list.unshift(room);
      localStorage.setItem(LOBBY_KEY, JSON.stringify(list.slice(0, 30)));
    } catch (e) {}
  }

  // Безопасный запуск 3D-леса без вылетов и конфликтов со старым multiplayer.js
  function safeLaunchGTag3D(options) {
    try {
      // Сбрасываем любые залипшие состояния старых скриптов перед входом
      if (window.ForestOverhaul && window.ForestOverhaul.active) {
        window.ForestOverhaul.stop();
      }
      // Задержка 40 мс после клика защищает requestPointerLock от сбоя в браузере
      setTimeout(() => {
        try {
          if (window.ForestOverhaul && typeof window.ForestOverhaul.start === "function") {
            window.ForestOverhaul.start(options);
          } else if (typeof window.startGTag3D === "function") {
            window.startGTag3D(options);
          }
        } catch (err) {
          console.error("GTag 3D launch error:", err);
        }
      }, 40);
    } catch (e) {
      console.error("Lobby enter error:", e);
    }
  }

  const HEADSETS = [
    { name: "Google Cardboard", desc: "Картонный старт", price: 0, cpc: 1, cps: 0, svg: makeVRModelSVG("cardboard") },
    { name: "Samsung Gear VR", desc: "Мобильный VR-шлем", price: 150, cpc: 5, cps: 2, svg: makeVRModelSVG("box", "#334155", "#f8fafc") },
    { name: "Oculus Go", desc: "Автономный первый VR", price: 1200, cpc: 25, cps: 12, svg: makeVRModelSVG("box", "#64748b", "#e2e8f0") },
    { name: "PlayStation VR2", desc: "OLED 4K + трекинг глаз", price: 15000, cpc: 180, cps: 90, svg: makeVRModelSVG("visor", "#38bdf8", "#f8fafc") },
    { name: "Meta Quest 2", desc: "Народный хит VR", price: 120000, cpc: 1200, cps: 600, svg: makeVRModelSVG("box", "#e2e8f0", "#ffffff") },
    { name: "Pico 4 Ultra", desc: "Смешанная реальность MR", price: 950000, cpc: 8500, cps: 4200, svg: makeVRModelSVG("visor", "#0f172a", "#e2e8f0") },
    { name: "Meta Quest 3", desc: "Цветной passthrough 4K+", price: 8e6, cpc: 65000, cps: 32000, svg: makeVRModelSVG("cameras", "#f8fafc", "#1e293b") },
    { name: "HTC Vive XR Elite", desc: "Модульные VR-очки", price: 75e6, cpc: 520000, cps: 250000, svg: makeVRModelSVG("visor", "#3b82f6", "#0f172a") },
    { name: "Valve Index", desc: "144 Гц и точный трекинг", price: 650e6, cpc: 4.5e6, cps: 2.1e6, svg: makeVRModelSVG("cameras", "#1e293b", "#090d16") },
    { name: "HTC Vive Pro 2", desc: "5K разрешение для профи", price: 5.5e9, cpc: 38e6, cps: 18e6, svg: makeVRModelSVG("visor", "#2563eb", "#1e293b") },
    { name: "Bigscreen Beyond", desc: "Ультралёгкий Micro-OLED", price: 48e9, cpc: 320e6, cps: 150e6, svg: makeVRModelSVG("visor", "#0284c7", "#0f172a") },
    { name: "Varjo XR-4", desc: "Чёткость уровня глаза", price: 420e9, cpc: 2.8e9, cps: 1.3e9, svg: makeVRModelSVG("cameras", "#334155", "#020617") },
    { name: "Apple Vision Pro", desc: "Пространственный компьютер", price: 3.8e12, cpc: 24e9, cps: 11e9, svg: makeVRModelSVG("visor", "#0ea5e9", "#cbd5e1") },
    { name: "Pimax Crystal Super", desc: "QLED 8K сверхширокий угол", price: 35e12, cpc: 210e9, cps: 95e9, svg: makeVRModelSVG("visor", "#6366f1", "#0f172a") },
    { name: "Meta Quest Pro 2", desc: "Флагман нейро-трекинга", price: 320e12, cpc: 1.9e12, cps: 850e9, svg: makeVRModelSVG("visor", "#1d4ed8", "#090d16") },
    { name: "Somnium VR1 Titan", desc: "Открытая архитектура 8K", price: 3e15, cpc: 18e12, cps: 8e12, svg: makeVRModelSVG("cameras", "#475569", "#0f172a") },
    { name: "StarVR One Pro", desc: "Панорама 210° без рамок", price: 28e15, cpc: 165e12, cps: 75e12, svg: makeVRModelSVG("visor", "#f59e0b", "#1e293b") },
    { name: "Quantum Reality X", desc: "Голографическая оптика", price: 260e15, cpc: 1.5e15, cps: 700e12, svg: makeVRModelSVG("visor", "#a855f7", "#0f172a") },
    { name: "Neural Link VR-9000", desc: "Прямой нейроинтерфейс", price: 2.5e18, cpc: 14e15, cps: 6.5e15, svg: makeVRModelSVG("visor", "#ec4899", "#090d16") },
    { name: "Singularity Core VR", desc: "Абсолютная реальность", price: 25e18, cpc: 140e15, cps: 65e15, svg: makeVRModelSVG("visor", "#10b981", "#020617") },
    { name: "Photon Mesh Z1", desc: "Фотонная сетка 16K на глаз", price: 240e18, cpc: 1.3e18, cps: 600e15, svg: makeVRModelSVG("cameras", "#f97316", "#1c1917") },
    { name: "Hyperion Lens 12", desc: "Объективы из метастекла", price: 2.3e21, cpc: 12e18, cps: 5.5e18, svg: makeVRModelSVG("visor", "#eab308", "#1e1b4b") },
    { name: "Chrono Vision Omega", desc: "Видит будущее на 0.2 сек", price: 22e21, cpc: 110e18, cps: 50e18, svg: makeVRModelSVG("cameras", "#22d3ee", "#082f49") },
    { name: "Nebula Dream Ω", desc: "Сны в разрешении галактики", price: 210e21, cpc: 1.0e21, cps: 460e18, svg: makeVRModelSVG("visor", "#c084fc", "#2e1065") },
    { name: "Void Walker Infinity", desc: "Шлем из тёмной материи", price: 2.0e24, cpc: 9.5e21, cps: 4.4e21, svg: makeVRModelSVG("visor", "#f43f5e", "#000000") },
    { name: "Omniverse Crown", desc: "Все реальности сразу", price: 19e24, cpc: 90e21, cps: 42e21, svg: makeVRModelSVG("cameras", "#fde047", "#111827") },
    // ---- Лимитированные новогодние (только за grissi в ивенте). gmult = множитель к твоему лучшему обычному шлему ----
    { name: "Frost Quest Snow Edition", desc: "Лимитка: ×1.5 к лучшему шлему", price: 0, griss: 150, gmult: 1.5, cpc: 0, cps: 0, svg: makeVRModelSVG("visor", "#7dd3fc", "#0c4a6e") },
    { name: "Aurora Vision Polar", desc: "Лимитка: ×2.5 к лучшему шлему", price: 0, griss: 600, gmult: 2.5, cpc: 0, cps: 0, svg: makeVRModelSVG("cameras", "#a7f3d0", "#064e3b") },
    { name: "Ded Moroz Ultra VR", desc: "Лимитка: ×5 к лучшему шлему", price: 0, griss: 2000, gmult: 5, cpc: 0, cps: 0, svg: makeVRModelSVG("visor", "#ef4444", "#f8fafc") },
    { name: "Midnight Chimes XR", desc: "Лимитка: ×12 к лучшему шлему", price: 0, griss: 7500, gmult: 12, cpc: 0, cps: 0, svg: makeVRModelSVG("visor", "#fbbf24", "#1e1b4b") },
    { name: "Champion Snow VR", desc: "🏆 Приз топ-10: ×3 к лучшему шлему", price: 0, prize: true, gmult: 3, cpc: 0, cps: 0, svg: makeVRModelSVG("visor", "#fbbf24", "#7f1d1d") },
    { name: "GRISS VR", desc: "🎁 Приз розыгрыша: ×20 к лучшему шлему", price: 0, prize: true, prizeId: "griss", gmult: 20, cpc: 0, cps: 0, svg: makeVRModelSVG("visor", "#facc15", "#1f2937") }
  ];

  const UPGRADES = [
    { id: "grip", name: "Силиконовые накладки", desc: "Усиливает клик по шлему", basePrice: 100, mult: 1.45, cpcAdd: 4, cpsAdd: 0 },
    { id: "link", name: "Кабель Link 5 Гбит/с", desc: "Стабильный автодоход", basePrice: 500, mult: 1.48, cpcAdd: 0, cpsAdd: 12 },
    { id: "fan", name: "Охлаждение шлема", desc: "Шлем не греется: +клик", basePrice: 250, mult: 1.45, cpcAdd: 9, cpsAdd: 0 },
    { id: "strap", name: "Батарея Elite Strap", desc: "Продлевает сессию VR", basePrice: 4000, mult: 1.52, cpcAdd: 45, cpsAdd: 35 },
    { id: "gloves", name: "Перчатки с датчиками", desc: "Точнее тег: +клик", basePrice: 2500, mult: 1.5, cpcAdd: 90, cpsAdd: 0 },
    { id: "speaker", name: "Пространственный звук", desc: "Больше дохода в секунду", basePrice: 12000, mult: 1.5, cpcAdd: 0, cpsAdd: 70 },
    { id: "tracker", name: "Трекинг всего тела", desc: "Мощный бонус за активность", basePrice: 50000, mult: 1.55, cpcAdd: 420, cpsAdd: 380 },
    { id: "treadmill", name: "Беговая дорожка VR", desc: "Доход от движения", basePrice: 250000, mult: 1.56, cpcAdd: 600, cpsAdd: 700 },
    { id: "haptic", name: "Тактильный VR-костюм", desc: "Огромный прирост за клик", basePrice: 1.5e6, mult: 1.6, cpcAdd: 14000, cpsAdd: 9000 },
    { id: "wifi", name: "Wi-Fi 6E роутер", desc: "Стабильный поток: +доход в секунду", basePrice: 8e6, mult: 1.6, cpcAdd: 0, cpsAdd: 40000 },
    { id: "quantum", name: "Квантовый VR-чип", desc: "Умножает поток данных", basePrice: 150e6, mult: 1.65, cpcAdd: 1.2e6, cpsAdd: 950000 },
    { id: "coach", name: "ИИ-тренер", desc: "Подсказки и бонус к клику", basePrice: 3e8, mult: 1.66, cpcAdd: 4e5, cpsAdd: 3e5 },
    { id: "holo", name: "Голографический проектор", desc: "Сверхдоход уровня Qa", basePrice: 25e9, mult: 1.72, cpcAdd: 180e6, cpsAdd: 140e6 },
    { id: "neuro", name: "Нейро-перчатки", desc: "Клик силой мысли", basePrice: 4e12, mult: 1.75, cpcAdd: 25e9, cpsAdd: 16e9 },
    { id: "server", name: "Серверная ферма VR", desc: "Доход капает с 1000 серверов", basePrice: 600e12, mult: 1.78, cpcAdd: 2.2e12, cpsAdd: 3.5e12 },
    { id: "orbit", name: "Орбитальный ретранслятор", desc: "VR со спутника без задержки", basePrice: 90e15, mult: 1.8, cpcAdd: 300e12, cpsAdd: 260e12 },
    { id: "fusion", name: "Термоядерный аккумулятор", desc: "Шлем никогда не разряжается", basePrice: 12e18, mult: 1.84, cpcAdd: 38e15, cpsAdd: 30e15 },
    { id: "multiverse", name: "Портал в мультивселенную", desc: "Кликают все твои копии", basePrice: 1.5e21, mult: 1.9, cpcAdd: 4.5e18, cpsAdd: 3.6e18 }
  ];

  const COSMETICS = [
    { name: "Без шапки", desc: "Классический образ", price: 0, mult: 1.0, icon: "🦍" },
    { name: "Банан на голову", desc: "+20% к награде за тег", price: 25000, mult: 1.2, icon: "🍌" },
    { name: "Кепка с пропеллером", desc: "+50% к награде за тег", price: 750000, mult: 1.5, icon: "🧢" },
    { name: "Чёрный цилиндр", desc: "Награда за тег ×2", price: 25e6, mult: 2.0, icon: "🎩" },
    { name: "Ковбойская шляпа", desc: "Награда за тег ×3", price: 1.2e9, mult: 3.0, icon: "🤠" },
    { name: "Золотая корона", desc: "Награда за тег ×5", price: 85e9, mult: 5.0, icon: "👑" },
    { name: "Неоновый кибер-шлем", desc: "Награда за тег ×10", price: 6.5e12, mult: 10.0, icon: "🤖" },
    { name: "Пламенная аура Босса", desc: "Награда за тег ×25", price: 500e12, mult: 25.0, icon: "🔥" },
    { name: "Корона Квадриллионера", desc: "Награда за тег ×60", price: 45e15, mult: 60.0, icon: "💠" }
  ];

  const MAPS = [
    { id: "forest_easy", mapId: "forest_1", diff: "easy", name: "🌲 Forest — Лёгкая", desc: "Бесплатно • Медленные боты • Награды ×1", price: 0, mult: 1 },
    { id: "forest_med", mapId: "forest_1", diff: "medium", name: "🌲 Forest — Средняя", desc: "Быстрые боты • Награды ×3", price: 100e6, mult: 3 },
    { id: "forest_2", mapId: "forest_2", diff: "forest2", name: "🔥 Forest 2.0 (1000×1000)", desc: "Награды ×2.5 + Боссы tapo4ek и sane4ek (тег босса = +весь баланс ×2!)", price: 1e9, mult: 2.5 },
    { id: "forest_hard", mapId: "forest_1", diff: "hard", name: "💀 Forest — Сложная", desc: "Хардкор паркур-боты • Награды ×15", price: 10e9, mult: 15 }
  ];

  let activeTab = "headsets";

  function renderShowcaseGrid() {
    const grid = document.getElementById("showcase-grid");
    if (!grid) return;
    const items = [
      { label: "Quest Pro 2", svg: makeVRModelSVG("visor", "#1d4ed8", "#0f172a") },
      { label: "Touch Pro Controllers", svg: makeVRModelSVG("controllers", "#0284c7", "#1e293b") },
      { label: "GTag Long Arms", svg: makeVRModelSVG("longarms") },
      { label: "Vision Pro 8K", svg: makeVRModelSVG("visor", "#0ea5e9", "#cbd5e1") },
      { label: "Valve Index", svg: makeVRModelSVG("cameras", "#1e293b", "#090d16") },
      null, null,
      { label: "Pimax Crystal Super", svg: makeVRModelSVG("visor", "#6366f1", "#0f172a") },
      { label: "Meta Quest 3", svg: makeVRModelSVG("cameras", "#f8fafc", "#1e293b") },
      { label: "PlayStation VR2", svg: makeVRModelSVG("visor", "#38bdf8", "#f8fafc") },
      { label: "Bigscreen Beyond", svg: makeVRModelSVG("visor", "#0284c7", "#0f172a") },
      { label: "Varjo XR-4", svg: makeVRModelSVG("cameras", "#334155", "#020617") }
    ];
    grid.innerHTML = items.map((it) => {
      if (!it) return `<div class="showcase-spacer"></div>`;
      return `<div class="showcase-item">${it.svg}<small>${it.label}</small></div>`;
    }).join("");
  }

  window.VRShop = { HEADSETS, UPGRADES, COSMETICS, getStats: () => getStats(), renderTab: () => renderTab() };

  // Убывающий доход: после DR_START уровня каждый следующий уровень улучшения даёт половину эффекта
  const DR_START = 12, DR_RATE = 0.5;
  const effLevel = (l) => (l <= DR_START ? l : DR_START + (l - DR_START) * DR_RATE);
  // Цена растёт быстрее после UP_START уровня: +10% к цене за каждый уровень сверх порога
  const UP_START = 10, UP_EXTRA = 0.1;
  const upPrice = (u, lvl) => u.basePrice * Math.pow(u.mult, lvl) * (1 + UP_EXTRA * Math.max(0, lvl - UP_START));
  window.VRUpgradeRules = { effLevel, upPrice, DR_START, UP_START };
  // Буст дохода от админ-абьюза (1 если буста нет)
  const boostMul = () => (typeof window.VRBoost === "function" ? window.VRBoost() : 1);

  function getStats() {
    const s = window.gameState;
    const h = HEADSETS[s.equippedHeadset] || HEADSETS[0];
    let cpc = h.cpc, cps = h.cps;
    if (h.gmult) { // лимитка: множитель к лучшему обычному шлему игрока
      let bc = 1, bs = 0;
      (s.ownedHeadsets || []).forEach((i) => { const x = HEADSETS[i]; if (x && !x.gmult && !x.limited) { if (x.cpc > bc) bc = x.cpc; if (x.cps > bs) bs = x.cps; } });
      cpc = bc * h.gmult; cps = bs * h.gmult;
    }
    UPGRADES.forEach((u) => {
      const lvl = effLevel(s.upgradeLevels[u.id] || 0);
      cpc += u.cpcAdd * lvl;
      cps += u.cpsAdd * lvl;
    });
    const pm = 1 + 0.25 * (s.rebirth || 0); // перерождение: +25% за уровень
    return { cpc: cpc * pm, cps: cps * pm, headset: h };
  }

  window.getGTagBaseReward = function () {
    const s = window.gameState;
    const lvl = Math.min(100, Math.max(1, s.gtagTagLevel || 1));
    const cos = COSMETICS[s.equippedCosmetic] || COSMETICS[0];
    return 250 * Math.pow(1.425, lvl - 1) * cos.mult;
  };

  // Полный доход за один тег в ГТаг 3D: бонус за тег (уровень + скин) + 5× доход за клик (шлем и все улучшения)
  window.getGTagTagReward = function () {
    const { cpc } = getStats();
    return window.getGTagBaseReward() + cpc * 5;
  };

  function getTagUpgradePrice(lvl) {
    return 1000 * Math.pow(1.48, lvl - 1);
  }

  window.updateUI = function () {
    const s = window.gameState;
    const { cpc, cps, headset } = getStats();
    document.getElementById("ui-money").textContent = "$" + formatNumber(s.money);
    document.getElementById("ui-cpc").textContent = "$" + formatNumber(cpc);
    document.getElementById("ui-cps").textContent = "$" + formatNumber(cps);
    document.getElementById("ui-tags").textContent = s.totalGTagTags || 0;

    document.getElementById("stand-name").textContent = headset.name;
    document.getElementById("stand-visual").innerHTML = headset.svg;
    document.getElementById("stand-sub").textContent = `Нажми по VR-гарнитуре: +$${formatNumber(cpc)}`;

    const autoBtn = document.getElementById("btn-autoclicker");
    autoBtn.textContent = s.autoClicker ? "🤖 Автокликер: ВКЛ" : "🤖 Автокликер: ВЫКЛ";
    autoBtn.style.background = s.autoClicker ? "#dcfce7" : "#ffffff";

    document.querySelectorAll("[data-price]").forEach((btn) => {
      if (btn.classList.contains("owned")) return;
      const pr = Number(btn.getAttribute("data-price"));
      if (s.money >= pr) {
        btn.classList.remove("cant");
        btn.classList.add("can");
      } else {
        btn.classList.remove("can");
        btn.classList.add("cant");
      }
    });
  };

  function renderTab() {
    const s = window.gameState;
    const box = document.getElementById("tab-content");
    box.scrollTop = 0;

    if (activeTab === "headsets") {
      box.innerHTML = HEADSETS.map((h, i) => {
        const owned = s.ownedHeadsets.includes(i);
        if (h.limited) return ""; // секретная лимитка не показывается в магазине
        if (h.prize && !owned) return ""; // приз виден только тем, кто его получил
        const eq = s.equippedHeadset === i;
        let btnHtml = "";
        if (eq) btnHtml = `<button class="buy-btn owned">Надето</button>`;
        else if (owned) btnHtml = `<button class="buy-btn can" data-act="eq-hs" data-idx="${i}">Надеть</button>`;
        else if (h.griss) btnHtml = `<button class="buy-btn can" style="background:#7c3aed;color:#fff;" data-act="open-ny">🎄 ${h.griss} грисси</button>`;
        else btnHtml = `<button class="buy-btn ${s.money >= h.price ? "can" : "cant"}" data-act="buy-hs" data-idx="${i}" data-price="${h.price}">$${formatNumber(h.price)}</button>`;

        return `<div class="item-card" ${h.griss ? 'style="border-color:#c4b5fd;background:linear-gradient(90deg,#f5f3ff,#fff)"' : ""}>
          <div style="width:52px;height:34px;flex-shrink:0;">${h.svg}</div>
          <div class="item-info" style="flex:1;"><h4>${h.griss ? "🎁 " : ""}${h.name}</h4><p>${h.desc}${h.gmult ? "" : " • +$" + formatNumber(h.cpc) + "/клик"}</p></div>
          ${btnHtml}
        </div>`;
      }).join("");
    } else if (activeTab === "upgrades") {
      box.innerHTML = UPGRADES.map((u) => {
        const lvl = s.upgradeLevels[u.id] || 0;
        const price = upPrice(u, lvl);
        return `<div class="item-card">
          <div class="item-info"><h4>${u.name} (Ур. ${lvl})</h4><p>${u.desc}</p></div>
          <button class="buy-btn ${s.money >= price ? "can" : "cant"}" data-act="buy-up" data-id="${u.id}" data-price="${price}">$${formatNumber(price)}</button>
        </div>`;
      }).join("");
    } else if (activeTab === "gtag") {
      const lvl = s.gtagTagLevel || 1;
      const isMax = lvl >= 100;
      const price = getTagUpgradePrice(lvl);
      const curReward = window.getGTagTagReward();

      box.innerHTML = `
        <div class="item-card">
          <div class="item-info">
            <h4>🦍 Бонус за тег (Ур. ${lvl}/100)</h4>
            <p>Доход за тег по ЛКМ: <b>$${formatNumber(curReward)}</b> (бонус за тег + 5× доход за клик; на аренах умножается ×1 / ×3 / ×15)</p>
          </div>
          ${isMax
            ? `<button class="buy-btn owned">МАКС</button>`
            : `<button class="buy-btn ${s.money >= price ? "can" : "cant"}" data-act="up-tag" data-price="${price}">$${formatNumber(price)}</button>`
          }
        </div>
        <div class="item-card">
          <div class="item-info">
            <h4>🌲 Арены ГТаг 3D</h4>
            <p>Forest (лёгкая бесплатно, средняя и сложная — за деньги) или Forest 2.0 с боссами tapo4ek и sane4ek (тег босса = +весь баланс ×2)</p>
          </div>
          <button class="buy-btn can" data-act="open-maps">Выбрать</button>
        </div>
      `;
    } else if (activeTab === "cosmetics") {
      box.innerHTML = COSMETICS.map((c, i) => {
        const owned = s.ownedCosmetics.includes(i);
        const eq = s.equippedCosmetic === i;
        let btnHtml = "";
        if (eq) btnHtml = `<button class="buy-btn owned">Надето</button>`;
        else if (owned) btnHtml = `<button class="buy-btn can" data-act="eq-cos" data-idx="${i}">Надеть</button>`;
        else btnHtml = `<button class="buy-btn ${s.money >= c.price ? "can" : "cant"}" data-act="buy-cos" data-idx="${i}" data-price="${c.price}">$${formatNumber(c.price)}</button>`;

        return `<div class="item-card">
          <div class="item-info"><h4>${c.icon} ${c.name}</h4><p>${c.desc}</p></div>
          ${btnHtml}
        </div>`;
      }).join("");
    } else if (activeTab === "achievements") {
      if (window.VRAch) window.VRAch.render(box); else box.innerHTML = "";
    } else if (activeTab === "leaderboard") {
      if (window.VRBoard) window.VRBoard.render(box); else box.innerHTML = "";
    } else if (activeTab === "network") {
      // Только реальные лобби, созданные игроками (никаких выдуманных серверов)
      const lobbies = getRealLobbies();
      const serversHtml = lobbies.length === 0
        ? `<div style="text-align:center;padding:18px 10px;color:#64748b;font-size:13px;">Активных комнат от игроков пока нет.<br>Создай своё лобби выше!</div>`
        : lobbies.map((srv, idx) => `
          <div class="server-item">
            <div>
              <div style="font-weight:800;font-size:13px;">${srv.name}</div>
              <div style="font-size:11px;color:#64748b;">Мест: 1/${srv.maxPlayers || 8} • ${srv.bots ? "С ботами" : "Без ботов"}</div>
            </div>
            <button class="buy-btn can" style="min-width:78px;padding:7px 10px;font-size:12px;" data-act="join-srv" data-idx="${idx}">Войти</button>
          </div>
        `).join("");

      box.innerHTML = `
        <div class="lobby-box">
          <div class="lobby-card">
            <h4>🌐 Создать онлайн лобби ГТаг</h4>
            <input id="lobby-name-inp" class="lobby-input" placeholder="Название комнаты (напр. Лес_Pro)" />
            <div class="lobby-row">
              <select id="lobby-bots-sel" class="lobby-select">
                <option value="1">Режим: С ботами (12)</option>
                <option value="0">Режим: Без ботов (тренировка)</option>
              </select>
              <select id="lobby-max-sel" class="lobby-select">
                <option value="1">1 игрок</option>
                <option value="2">2 игрока</option>
                <option value="3">3 игрока</option>
                <option value="8" selected>8 игроков</option>
                <option value="16">16 игроков</option>
              </select>
            </div>
            <button class="buy-btn can" style="width:100%;margin-top:8px;" data-act="create-lobby">Создать и войти в лобби</button>
          </div>
          <div class="lobby-card">
            <h4>👥 Комнаты реальных игроков (${lobbies.length})</h4>
            <div class="server-list">${serversHtml}</div>
          </div>
        </div>
      `;
    }
  }

  function openMapModal() {
    const s = window.gameState;
    const modal = document.getElementById("map-modal");
    const list = document.getElementById("map-options-list");
    list.innerHTML = MAPS.map((m) => {
      const unlocked = s.unlockedMaps.includes(m.id);
      const badge = unlocked
        ? `<span style="background:#16a34a;color:#fff;padding:6px 12px;border-radius:10px;font-weight:800;font-size:13px;">Играть</span>`
        : `<span style="background:#0284c7;color:#fff;padding:6px 12px;border-radius:10px;font-weight:800;font-size:13px;">Открыть $${formatNumber(m.price)}</span>`;
      return `<div class="map-option" data-map="${m.id}">
        <div><div style="font-weight:800;font-size:15px;">${m.name}</div><div style="font-size:12px;color:#64748b;">${m.desc}</div></div>
        ${badge}
      </div>`;
    }).join("");
    modal.style.display = "flex";
  }

  document.addEventListener("click", (e) => {
    const s = window.gameState;
    const tabBtn = e.target.closest(".tab-btn");
    if (tabBtn) {
      if (tabBtn.getAttribute("data-tab") === "newyear") { if (window.NYEvent) window.NYEvent.open(); return; }
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      tabBtn.classList.add("active");
      activeTab = tabBtn.getAttribute("data-tab");
      renderTab();
      return;
    }

    const actEl = e.target.closest("[data-act]");
    if (actEl) {
      const act = actEl.getAttribute("data-act");
      if (act === "open-ny") {
        if (window.NYEvent) window.NYEvent.open();
      } else if (act === "buy-hs") {
        const idx = Number(actEl.getAttribute("data-idx"));
        if (!HEADSETS[idx].griss && s.money >= HEADSETS[idx].price) {
          if (window.VRSound) window.VRSound.play("buy");
          s.money -= HEADSETS[idx].price;
          s.ownedHeadsets.push(idx);
          s.equippedHeadset = idx;
          renderTab(); updateUI(); saveGame();
        }
      } else if (act === "eq-hs") {
        s.equippedHeadset = Number(actEl.getAttribute("data-idx"));
        renderTab(); updateUI(); saveGame();
      } else if (act === "buy-up") {
        const id = actEl.getAttribute("data-id");
        const u = UPGRADES.find((x) => x.id === id);
        const lvl = s.upgradeLevels[id] || 0;
        const pr = upPrice(u, lvl);
        if (s.money >= pr) {
          if (window.VRSound) window.VRSound.play("buy");
          s.money -= pr;
          s.upgradeLevels[id] = lvl + 1;
          renderTab(); updateUI(); saveGame();
        }
      } else if (act === "up-tag") {
        const lvl = s.gtagTagLevel || 1;
        const pr = getTagUpgradePrice(lvl);
        if (lvl < 100 && s.money >= pr) {
          if (window.VRSound) window.VRSound.play("buy");
          s.money -= pr;
          s.gtagTagLevel = lvl + 1;
          renderTab(); updateUI(); saveGame();
        }
      } else if (act === "buy-cos") {
        const idx = Number(actEl.getAttribute("data-idx"));
        if (s.money >= COSMETICS[idx].price) {
          if (window.VRSound) window.VRSound.play("buy");
          s.money -= COSMETICS[idx].price;
          s.ownedCosmetics.push(idx);
          s.equippedCosmetic = idx;
          renderTab(); updateUI(); saveGame();
        }
      } else if (act === "eq-cos") {
        s.equippedCosmetic = Number(actEl.getAttribute("data-idx"));
        renderTab(); updateUI(); saveGame();
      } else if (act === "open-maps") {
        openMapModal();
      } else if (act === "create-lobby") {
        const rawName = (document.getElementById("lobby-name-inp")?.value || "").trim();
        const roomName = rawName || ("Лобби #" + Math.floor(100 + Math.random() * 900));
        const withBots = document.getElementById("lobby-bots-sel")?.value !== "0";
        const maxPlayers = Number(document.getElementById("lobby-max-sel")?.value || 8);

        const newRoom = {
          id: "room_" + Date.now(),
          name: roomName,
          mapId: "forest_1",
          diff: "easy",
          mult: 1,
          bots: withBots,
          maxPlayers: maxPlayers
        };
        saveRealLobby(newRoom);
        renderTab();
        safeLaunchGTag3D({ mapId: "forest_1", difficulty: "easy", rewardMult: 1, withBots });
      } else if (act === "join-srv") {
        const lobbies = getRealLobbies();
        const srv = lobbies[Number(actEl.getAttribute("data-idx"))];
        if (srv) {
          safeLaunchGTag3D({
            mapId: srv.mapId || "forest_1",
            difficulty: srv.diff || "easy",
            rewardMult: srv.mult || 1,
            withBots: srv.bots !== false
          });
        }
      }
      return;
    }

    const mapOpt = e.target.closest("[data-map]");
    if (mapOpt) {
      const m = MAPS.find((x) => x.id === mapOpt.getAttribute("data-map"));
      if (!m) return;
      if (!s.unlockedMaps.includes(m.id)) {
        if (s.money < m.price) return;
        s.money -= m.price;
        s.unlockedMaps.push(m.id);
        updateUI(); saveGame();
      }
      document.getElementById("map-modal").style.display = "none";
      safeLaunchGTag3D({ mapId: m.mapId, difficulty: m.diff, rewardMult: m.mult, withBots: true });
    }
  });

  // Синхронизация списка реальных лобби между вкладками браузера в реальном времени
  window.addEventListener("storage", (e) => {
    if (e.key === LOBBY_KEY && activeTab === "network") renderTab();
  });

  window.addEventListener("beforeunload", () => saveGame());

  window.addEventListener("DOMContentLoaded", () => {
    loadGame();
    renderShowcaseGrid();

    let pct = 0;
    const bar = document.getElementById("loader-bar");
    const txt = document.getElementById("loader-pct");
    const scr = document.getElementById("loader-screen");
    const iv = setInterval(() => {
      pct += 10;
      if (bar) bar.style.width = pct + "%";
      if (txt) txt.textContent = pct + "%";
      if (pct >= 100) {
        clearInterval(iv);
        setTimeout(() => { if (scr) scr.style.opacity = "0"; setTimeout(() => scr?.remove(), 400); }, 150);
      }
    }, 90);

    const clickTimes = [];
    document.getElementById("click-stand").addEventListener("click", () => {
      // не больше 10 кликов в секунду (против автокликеров)
      const now = Date.now();
      while (clickTimes.length && now - clickTimes[0] > 1000) clickTimes.shift();
      if (clickTimes.length >= 10) return;
      clickTimes.push(now);
      if (window.VRSound) window.VRSound.play("click");
      const { cpc } = getStats();
      const gc = cpc * boostMul();
      window.gameState.money += gc;
      (window.VRExplain && window.VRExplain(gc));
      updateUI();
      saveGame();
    });

    document.getElementById("btn-autoclicker").addEventListener("click", () => {
      window.gameState.autoClicker = !window.gameState.autoClicker;
      updateUI();
      saveGame();
    });

    document.getElementById("btn-open-gtag").addEventListener("click", openMapModal);
    document.getElementById("btn-close-modal").addEventListener("click", () => {
      document.getElementById("map-modal").style.display = "none";
    });

    setInterval(() => {
      const { cpc, cps } = getStats();
      let gain = cps;
      if (window.gameState.autoClicker) gain += cpc * 4;
      gain *= boostMul();
      if (gain > 0) {
        window.gameState.money += gain;
        (window.VRExplain && window.VRExplain(gain));
        updateUI();
      }
    }, 1000);

    setInterval(() => saveGame(), 5000);

    renderTab();
    updateUI();
    if (window.VRSound) window.VRSound.music("menu");
  });
})();
