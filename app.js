/* ============================================================================
   APP.JS — VR Clicker & ГТаг (GTag)
   Полная версия:
   - 20 моделей VR-гарнитур (включая Pico 4 Ultra, HTC Vive XR Elite, Pimax Crystal Super,
     Valve Index, Varjo XR-4, Apple Vision Pro и топовые VR-шлемы до квадриллионов Qa)
   - Автоматическое обновление текущего VR-шлема на центральном стенде META STORE
   - Вкладка «🦍 ГТаг»:
     * Убрана прокачка скорости и прыжка
     * 100 уровней прокачки бонуса за тег (до квадриллионов Qa с соответствующими ценами)
     * Новая дорогая 3D-косметика и шапки для персонажа ГТаг
     * Меню выбора арены по кнопке «🦍 Играть в ГТаг (3D)»:
       - Forest: Лёгкая (бесплатно, ×1), Средняя ($100M, ×3), Сложная ($10B, ×15)
       - Forest 2.0 (1000×1000): ($1B, ×2.5 + боссы tapo4ek и sane4ek ×1.5 к балансу)
   - Полностью убрана синяя обводка (outline) кнопок и устранены скачки списка при прокрутке
   - Строго без упоминания чужих брендов (только GTag / ГТаг)
   ============================================================================ */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. ФОРМАТИРОВАНИЕ ЧИСЕЛ (K, M, B, T, Qa, Qi, Sx, Sp)
  // --------------------------------------------------------------------------
  const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc"];

  function formatNumber(num) {
    if (!isFinite(num)) return "∞";
    if (num < 0) return "-" + formatNumber(-num);
    if (num < 1000) return Math.floor(num).toString();

    const tier = Math.min(Math.floor(Math.log10(num) / 3), SUFFIXES.length - 1);
    const scale = Math.pow(10, tier * 3);
    const scaled = num / scale;
    const formatted = scaled >= 100 ? scaled.toFixed(1) : scaled.toFixed(2);
    return formatted.replace(/\.00$/, "") + SUFFIXES[tier];
  }

  window.formatNumber = formatNumber;

  // --------------------------------------------------------------------------
  // 2. ЛИНЕЙКА VR-ГАРНИТУР И ОБОРУДОВАНИЯ META STORE (20 МОДЕЛЕЙ ДО Qa)
  // --------------------------------------------------------------------------
  const STORE_ITEMS = [
    { id: "cardboard", name: "Google Cardboard", desc: "+$1 за клик • Картонный старт в VR", baseCost: 15, clickAdd: 1, cpsAdd: 0, icon: "📦", isHeadset: true },
    { id: "gear_vr", name: "Samsung Gear VR", desc: "+$4/сек • Мобильный VR-шлем", baseCost: 85, clickAdd: 0, cpsAdd: 4, icon: "📱", isHeadset: true },
    { id: "oculus_go", name: "Oculus Go", desc: "+$12 за клик • Первый автономный VR", baseCost: 350, clickAdd: 12, cpsAdd: 0, icon: "🥽", isHeadset: true },
    { id: "touch_pro", name: "Контроллеры Touch Pro", desc: "+$28/сек • Точный трекинг без колец", baseCost: 1200, clickAdd: 0, cpsAdd: 28, icon: "🎮", isHeadset: false },
    { id: "psvr2", name: "PlayStation VR2", desc: "+$65 за клик • 4K HDR и трекинг глаз", baseCost: 4200, clickAdd: 65, cpsAdd: 0, icon: "🕶️", isHeadset: true },
    { id: "quest2", name: "Meta Quest 2", desc: "+$180 за клик • Легендарный белый шлем", baseCost: 15000, clickAdd: 180, cpsAdd: 0, icon: "🥽", isHeadset: true },
    { id: "pico4_ultra", name: "Pico 4 Ultra", desc: "+$450/сек • Сверхлёгкий баланс и 90 Гц", baseCost: 55000, clickAdd: 0, cpsAdd: 450, icon: "👓", isHeadset: true },
    { id: "quest3", name: "Meta Quest 3", desc: "+$1.4K за клик • Цветная смешанная реальность", baseCost: 190000, clickAdd: 1400, cpsAdd: 0, icon: "🥽", isHeadset: true },
    { id: "vive_xr_elite", name: "HTC Vive XR Elite", desc: "+$3.8K/сек • Модульные VR-очки", baseCost: 680000, clickAdd: 0, cpsAdd: 3800, icon: "🕶️", isHeadset: true },
    { id: "valve_index", name: "Valve Index", desc: "+$12K за клик • 144 Гц и точный трекинг пальцев", baseCost: 2400000, clickAdd: 12000, cpsAdd: 0, icon: "🎧", isHeadset: true },
    { id: "vive_pro2", name: "HTC Vive Pro 2", desc: "+$45K за клик • 5K разрешение для профи", baseCost: 8500000, clickAdd: 45000, cpsAdd: 0, icon: "🥽", isHeadset: true },
    { id: "bigscreen_beyond", name: "Bigscreen Beyond", desc: "+$150K/сек • Ультралёгкий Micro-OLED VR", baseCost: 32000000, clickAdd: 0, cpsAdd: 150000, icon: "👓", isHeadset: true },
    { id: "pimax_crystal", name: "Pimax Crystal Super", desc: "+$520K за клик • Сверхширокий угол обзора 140°", baseCost: 120000000, clickAdd: 520000, cpsAdd: 0, icon: "🔮", isHeadset: true },
    { id: "varjo_xr4", name: "Varjo XR-4", desc: "+$1.8M за клик • Уровень чёткости глаза", baseCost: 480000000, clickAdd: 1800000, cpsAdd: 0, icon: "👁️", isHeadset: true },
    { id: "vision_pro", name: "Apple Vision Pro", desc: "+$6.5M за клик • Пространственный компьютер", baseCost: 2200000000, clickAdd: 6500000, cpsAdd: 0, icon: "🥽", isHeadset: true },
    { id: "neural_vr9000", name: "Neural VR X-9000", desc: "+$25M/сек • Прямой нейроинтерфейс", baseCost: 11000000000, clickAdd: 0, cpsAdd: 25000000, icon: "🧠", isHeadset: true },
    { id: "quest_pro_max", name: "Meta Quest Pro Max", desc: "+$95M за клик • Фотореалистичный рендер", baseCost: 60000000000, clickAdd: 95000000, cpsAdd: 0, icon: "👑", isHeadset: true },
    { id: "starvr_titan", name: "StarVR One Titan", desc: "+$380M/сек • Панорама 210° без границ", baseCost: 350000000000, clickAdd: 0, cpsAdd: 380000000, icon: "🌟", isHeadset: true },
    { id: "hololens_neural", name: "HoloLens X Neural", desc: "+$1.6B за клик • Голографическая матрица", baseCost: 2200000000000, clickAdd: 1600000000, cpsAdd: 0, icon: "💠", isHeadset: true },
    { id: "singularity_core", name: "Singularity Core VR", desc: "+$8.5B/сек • Абсолютная реальность Qa", baseCost: 15000000000000, clickAdd: 0, cpsAdd: 8500000000, icon: "🌌", isHeadset: true }
  ];

  // Новая дорогая 3D-косметика и шапки для персонажа ГТаг (GTag)
  const GTAG_COSMETICS = [
    { id: "no_hat", name: "Без шапки", desc: "Стандартный облик игрока в 3D-лесу (×1.0)", cost: 0, mult: 1.0, icon: "🐵" },
    { id: "propeller_cap", name: "Кепка с пропеллером", desc: "Крутится на ветру при беге по каньону (+15% к бонусу тега)", cost: 25000, mult: 1.15, icon: "🧢" },
    { id: "black_tophat", name: "Чёрный цилиндр", desc: "Элегантная классика для паркура (+35% к бонусу тега)", cost: 1500000, mult: 1.35, icon: "🎩" },
    { id: "cowboy_hat", name: "Ковбойская шляпа", desc: "Для охотников за боссами каньона (+75% к бонусу тега)", cost: 85000000, mult: 1.75, icon: "🤠" },
    { id: "vr_headset_hat", name: "VR-шлем на голову", desc: "Светящийся визор прямо в 3D-мире (×2.5 к бонусу тега)", cost: 4500000000, mult: 2.5, icon: "🥽" },
    { id: "gold_crown", name: "Золотая корона", desc: "Корона чемпиона арены Forest (×4 к бонусу тега)", cost: 220000000000, mult: 4.0, icon: "👑" },
    { id: "lava_horns", name: "Пылающие рога Лава-Обезьяны", desc: "Огненная аура и след при прыжках (×7 к бонусу тега)", cost: 12000000000000, mult: 7.0, icon: "🔥" },
    { id: "cosmic_wings", name: "Крылья Дага и Доглины + Нимб", desc: "Легендарный набор для Forest 2.0 (×15 к бонусу тега)", cost: 850000000000000, mult: 15.0, icon: "🦋" }
  ];

  // --------------------------------------------------------------------------
  // 3. СОСТОЯНИЕ ИГРЫ
  // --------------------------------------------------------------------------
  const DEFAULT_STATE = {
    money: 0,
    totalEarned: 0,
    totalClicks: 0,
    clickPower: 1,
    cps: 0,
    items: {},
    gtagTagLevel: 1, // 1..100 уровней (бонус до квадриллионов Qa)
    ownedCosmetics: ["no_hat"],
    equippedCosmetic: "no_hat",
    totalGTagTags: 0,
    unlockedMaps: {
      forest_easy: true,
      forest_medium: false,
      forest_hard: false,
      forest_2: false
    },
    lastSaveTime: Date.now()
  };

  window.gameState = Object.assign({}, DEFAULT_STATE);

  // --------------------------------------------------------------------------
  // 4. РАСЧЁТ 100 УРОВНЕЙ ПРОКАЧКИ БОНУСА ЗА ТЕГ (ДО КВАДРИЛЛИОНОВ Qa)
  // --------------------------------------------------------------------------
  function getGTagLevelStats(level) {
    const lvl = Math.max(1, Math.min(100, level));
    // Уровень 1 -> $250, Уровень 100 -> ~2.6 Qa (2.6 * 10^15)
    const baseReward = 250 * Math.pow(1.352, lvl - 1);
    const upgradeCost = 500 * Math.pow(1.377, lvl - 1);
    return {
      level: lvl,
      baseReward: Math.round(baseReward),
      upgradeCost: Math.round(upgradeCost)
    };
  }

  function getActiveCosmeticMult() {
    const eq = window.gameState.equippedCosmetic || "no_hat";
    const found = GTAG_COSMETICS.find((c) => c.id === eq);
    return found ? found.mult : 1.0;
  }

  window.getGTagBaseReward = function () {
    const lvl = window.gameState.gtagTagLevel || 1;
    const { baseReward } = getGTagLevelStats(lvl);
    return Math.round(baseReward * getActiveCosmeticMult());
  };

  // --------------------------------------------------------------------------
  // 5. ПЕРЕСЧЁТ ХАРАКТЕРИСТИК И ЗАГРУЗКА / СОХРАНЕНИЕ
  // --------------------------------------------------------------------------
  function recalculateStats() {
    let click = 1;
    let cps = 0;
    const items = window.gameState.items || {};
    for (let i = 0; i < STORE_ITEMS.length; i++) {
      const it = STORE_ITEMS[i];
      const count = items[it.id] || 0;
      click += it.clickAdd * count;
      cps += it.cpsAdd * count;
    }
    window.gameState.clickPower = click;
    window.gameState.cps = cps;
  }

  function getBestOwnedHeadset() {
    const items = window.gameState.items || {};
    let best = STORE_ITEMS[0];
    for (let i = 0; i < STORE_ITEMS.length; i++) {
      if (STORE_ITEMS[i].isHeadset && (items[STORE_ITEMS[i].id] || 0) > 0) {
        best = STORE_ITEMS[i];
      }
    }
    return best;
  }

  window.saveGame = function () {
    window.gameState.lastSaveTime = Date.now();
    try {
      localStorage.setItem("vr_clicker_gtag_save_v4", JSON.stringify(window.gameState));
    } catch (e) {}
    if (window.SaveSystem && typeof window.SaveSystem.save === "function") {
      window.SaveSystem.save(window.gameState);
    }
  };

  function loadGame() {
    let loaded = null;
    try {
      const raw =
        localStorage.getItem("vr_clicker_gtag_save_v4") ||
        localStorage.getItem("vr_clicker_gtag_save_v3") ||
        localStorage.getItem("vr_clicker_save");
      if (raw) loaded = JSON.parse(raw);
    } catch (e) {}

    if (loaded && typeof loaded === "object") {
      window.gameState = Object.assign({}, DEFAULT_STATE, loaded);
      window.gameState.items = Object.assign({}, loaded.items || {});
      window.gameState.ownedCosmetics = Array.isArray(loaded.ownedCosmetics)
        ? Array.from(new Set(["no_hat", ...loaded.ownedCosmetics]))
        : ["no_hat"];
      window.gameState.unlockedMaps = Object.assign({}, DEFAULT_STATE.unlockedMaps, loaded.unlockedMaps || {});
      if (!window.gameState.gtagTagLevel || window.gameState.gtagTagLevel < 1) window.gameState.gtagTagLevel = 1;
      if (window.gameState.gtagTagLevel > 100) window.gameState.gtagTagLevel = 100;
    }

    recalculateStats();

    // Офлайн-прогресс (до 4 часов)
    if (window.gameState.lastSaveTime && window.gameState.cps > 0) {
      const elapsedSec = Math.min(14400, Math.max(0, (Date.now() - window.gameState.lastSaveTime) / 1000));
      if (elapsedSec > 10) {
        const offlineEarned = Math.floor(elapsedSec * window.gameState.cps * 0.5);
        if (offlineEarned > 0) {
          window.gameState.money += offlineEarned;
          window.gameState.totalEarned += offlineEarned;
        }
      }
    }
  }

  // --------------------------------------------------------------------------
  // 6. ПОДАВЛЕНИЕ СИНЕЙ ОБВОДКИ (OUTLINE) И ПРЫЖКОВ ПРОКРУТКИ
  // --------------------------------------------------------------------------
  function injectNoOutlineStyles() {
    if (document.getElementById("no-outline-stability-css")) return;
    const style = document.createElement("style");
    style.id = "no-outline-stability-css";
    style.textContent = `
      *, *::before, *::after {
        outline: none !important;
        -webkit-tap-highlight-color: transparent !important;
      }
      button:focus, button:focus-visible, button:active,
      .buy-btn:focus, .buy-btn:active, .tab-btn:focus, .shop-card:focus {
        outline: none !important;
        box-shadow: none !important;
      }
      #shop-list, #gtag-cosmetics-list, #gtag-upgrades-list {
        overflow-anchor: none !important;
        scroll-behavior: auto !important;
      }
      .map-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.55);
        backdrop-filter: blur(6px);
        z-index: 9500;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 7. ПОСТРОЕНИЕ МАГАЗИНА VR (ОДИН РАЗ, БЕЗ СБРОСА СКРОЛЛА)
  // --------------------------------------------------------------------------
  let storeBuilt = false;
  let gtagBuilt = false;

  function buildStoreDOM() {
    const list = document.getElementById("shop-list");
    if (!list) return;
    list.innerHTML = "";

    STORE_ITEMS.forEach((item) => {
      const card = document.createElement("div");
      card.className = "shop-card";
      card.innerHTML = `
        <div class="shop-card-left">
          <div class="shop-icon">${item.icon}</div>
          <div class="shop-info">
            <div class="shop-title">${item.name} <span class="shop-count" id="count-${item.id}">×0</span></div>
            <div class="shop-desc">${item.desc}</div>
          </div>
        </div>
        <button type="button" class="buy-btn" id="buy-btn-${item.id}">$0</button>
      `;

      const btn = card.querySelector("button");
      btn.addEventListener("mousedown", (e) => {
        e.preventDefault(); // Не даём браузеру ставить фокус и сдвигать скролл
      });
      btn.addEventListener("click", (e) => {
        e.preventDefault();
        btn.blur();
        buyStoreItem(item.id);
      });

      list.appendChild(card);
    });

    storeBuilt = true;
  }

  function buyStoreItem(id) {
    const item = STORE_ITEMS.find((x) => x.id === id);
    if (!item) return;
    const count = window.gameState.items[id] || 0;
    const price = Math.floor(item.baseCost * Math.pow(1.16, count));

    if (window.gameState.money >= price) {
      window.gameState.money -= price;
      window.gameState.items[id] = count + 1;
      recalculateStats();
      window.updateUI();
      window.saveGame();
    }
  }

  // --------------------------------------------------------------------------
  // 8. ВКЛАДКА «🦍 ГТАГ» (100 УРОВНЕЙ БОНУСА ЗА ТЕГ ДО Qa + 3D-КОСМЕТИКА)
  // --------------------------------------------------------------------------
  function buildGTagTabDOM() {
    const container = document.getElementById("gtag-tab-content");
    if (!container) return;

    container.innerHTML = `
      <div class="gtag-hero-card">
        <div class="gtag-hero-top">
          <div>
            <h3 style="margin:0 0 5px 0;font-size:19px;color:#0f172a;">🦍 Режим ГТаг (GTag 3D)</h3>
            <p style="margin:0;color:#475569;font-size:13px;">
              Бегай по каньону, лазай по Double Walls и лови ботов! Выход из 3D-леса по 1 нажатию <b>ESC</b>.
            </p>
          </div>
          <button type="button" id="btn-play-gtag-3d" class="gtag-play-3d-btn">
            🦍 Играть в ГТаг (3D)
          </button>
        </div>
        <div class="gtag-stats-bar">
          <div>Бонус за тег: <b id="gtag-current-reward" style="color:#0284c7;">$250</b></div>
          <div>Поймано: <b id="gtag-total-tags">0</b></div>
          <div>Множитель шапки: <b id="gtag-cosmetic-mult" style="color:#16a34a;">×1</b></div>
        </div>
      </div>

      <h4 class="section-subtitle">⚡ Прокачка бонуса за тег (100 уровней — до Qa)</h4>
      <div id="gtag-upgrades-list">
        <div class="shop-card" style="border:1.5px solid #bae6fd;background:#f0f9ff;">
          <div class="shop-card-left">
            <div class="shop-icon">🏷️</div>
            <div class="shop-info">
              <div class="shop-title">Бонус за тег <span class="shop-count" id="gtag-tag-lvl-badge">Ур. 1/100</span></div>
              <div class="shop-desc" id="gtag-tag-lvl-desc">Доходит до квадриллионов (Qa) на 100 уровне</div>
            </div>
          </div>
          <button type="button" class="buy-btn" id="btn-upgrade-gtag-tag">$500</button>
        </div>
      </div>

      <h4 class="section-subtitle">🎩 3D-косметика и шапки</h4>
      <div id="gtag-cosmetics-list"></div>
    `;

    const playBtn = document.getElementById("btn-play-gtag-3d");
    playBtn.addEventListener("mousedown", (e) => e.preventDefault());
    playBtn.addEventListener("click", () => {
      playBtn.blur();
      openGTagMapSelectModal();
    });

    const upgBtn = document.getElementById("btn-upgrade-gtag-tag");
    upgBtn.addEventListener("mousedown", (e) => e.preventDefault());
    upgBtn.addEventListener("click", () => {
      upgBtn.blur();
      upgradeGTagTagLevel();
    });

    const cosmList = document.getElementById("gtag-cosmetics-list");
    GTAG_COSMETICS.forEach((c) => {
      const card = document.createElement("div");
      card.className = "shop-card";
      card.innerHTML = `
        <div class="shop-card-left">
          <div class="shop-icon">${c.icon}</div>
          <div class="shop-info">
            <div class="shop-title">${c.name}</div>
            <div class="shop-desc">${c.desc}</div>
          </div>
        </div>
        <button type="button" class="buy-btn" id="cosm-btn-${c.id}">$${formatNumber(c.cost)}</button>
      `;
      const btn = card.querySelector("button");
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        btn.blur();
        buyOrEquipCosmetic(c.id);
      });
      cosmList.appendChild(card);
    });

    gtagBuilt = true;
  }

  function upgradeGTagTagLevel() {
    const lvl = window.gameState.gtagTagLevel || 1;
    if (lvl >= 100) return;
    const { upgradeCost } = getGTagLevelStats(lvl);
    if (window.gameState.money >= upgradeCost) {
      window.gameState.money -= upgradeCost;
      window.gameState.gtagTagLevel = lvl + 1;
      window.updateUI();
      window.saveGame();
    }
  }

  function buyOrEquipCosmetic(id) {
    const item = GTAG_COSMETICS.find((x) => x.id === id);
    if (!item) return;
    const owned = window.gameState.ownedCosmetics || [];

    if (owned.includes(id)) {
      window.gameState.equippedCosmetic = id;
      window.updateUI();
      window.saveGame();
      return;
    }

    if (window.gameState.money >= item.cost) {
      window.gameState.money -= item.cost;
      owned.push(id);
      window.gameState.ownedCosmetics = owned;
      window.gameState.equippedCosmetic = id;
      window.updateUI();
      window.saveGame();
    }
  }

  // --------------------------------------------------------------------------
  // 9. МЕНЮ ВЫБОРА КАРТЫ И СЛОЖНОСТИ ПО КНОПКЕ «🦍 ИГРАТЬ В ГТАГ (3D)»
  // --------------------------------------------------------------------------
  function openGTagMapSelectModal() {
    const old = document.getElementById("gtag-map-modal");
    if (old) old.remove();

    const maps = [
      {
        key: "forest_easy",
        mapId: "forest_1",
        difficulty: "easy",
        title: "🌲 Forest — Лёгкая сложность",
        subtitle: "Классический лесной каньон с Беседкой, Double Walls и жуками Дагом и Доглиной",
        multText: "Бесплатно • Награды ×1",
        rewardMult: 1,
        unlockCost: 0,
        badgeColor: "#16a34a"
      },
      {
        key: "forest_medium",
        mapId: "forest_1",
        difficulty: "medium",
        title: "🌲 Forest — Средняя сложность",
        subtitle: "Боты быстрее уворачиваются и чаще используют wall-run • Повышенный доход",
        multText: "Награды ×3",
        rewardMult: 3,
        unlockCost: 100000000, // $100M
        badgeColor: "#0284c7"
      },
      {
        key: "forest_hard",
        mapId: "forest_1",
        difficulty: "hard",
        title: "🌲 Forest — Сложная сложность",
        subtitle: "Максимальный уровень паркура ботов в каньоне и огромный множитель наград",
        multText: "Награды ×15",
        rewardMult: 15,
        unlockCost: 10000000000, // $10B
        badgeColor: "#d97706"
      },
      {
        key: "forest_2",
        mapId: "forest_2",
        difficulty: "forest2",
        title: "🔥 Forest 2.0 (1000×1000)",
        subtitle: "Гигантская арена + 2 быстрых босса tapo4ek и sane4ek (тег любого умножает баланс на ×1.5!)",
        multText: "Награды ×2.5 + Боссы ×1.5",
        rewardMult: 2.5,
        unlockCost: 1000000000, // $1B
        badgeColor: "#dc2626"
      }
    ];

    const backdrop = document.createElement("div");
    backdrop.id = "gtag-map-modal";
    backdrop.className = "map-modal-backdrop";

    const cardsHtml = maps.map((m) => {
      const unlocked = !!window.gameState.unlockedMaps[m.key] || m.unlockCost === 0;
      const canAfford = window.gameState.money >= m.unlockCost;
      const btnText = unlocked ? "▶ Играть" : `🔓 Купить за $${formatNumber(m.unlockCost)}`;
      const btnBg = unlocked ? "#16a34a" : (canAfford ? "#0284c7" : "#94a3b8");

      return `
        <div style="background:#f8fafc;border:1.5px solid #e2e8f0;border-radius:14px;padding:14px 16px;display:flex;justify-content:space-between;align-items:center;gap:12px;margin-bottom:10px;">
          <div style="text-align:left;">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap;">
              <strong style="font-size:15.5px;color:#0f172a;">${m.title}</strong>
              <span style="background:${m.badgeColor};color:#fff;font-size:11.5px;font-weight:700;padding:2px 8px;border-radius:999px;">${m.multText}</span>
            </div>
            <div style="font-size:12.5px;color:#475569;margin-top:4px;">${m.subtitle}</div>
          </div>
          <button type="button" data-map-key="${m.key}" style="background:${btnBg};color:#fff;border:none;border-radius:10px;padding:10px 16px;font-weight:700;font-size:13.5px;cursor:pointer;white-space:nowrap;">
            ${btnText}
          </button>
        </div>
      `;
    }).join("");

    backdrop.innerHTML = `
      <div style="background:#ffffff;border-radius:20px;max-width:630px;width:100%;padding:22px;box-shadow:0 20px 45px rgba(15,23,42,0.25);border:1px solid #e2e8f0;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h3 style="margin:0;font-size:19px;color:#0f172a;">🗺️ Выбор арены ГТаг (3D)</h3>
          <button type="button" id="close-gtag-map-modal" style="background:#f1f5f9;border:none;border-radius:10px;padding:6px 12px;font-weight:700;color:#475569;cursor:pointer;">✕ Закрыть</button>
        </div>
        <div>${cardsHtml}</div>
      </div>
    `;

    document.body.appendChild(backdrop);

    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.remove();
    });
    document.getElementById("close-gtag-map-modal").addEventListener("click", () => backdrop.remove());

    backdrop.querySelectorAll("button[data-map-key]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const key = btn.getAttribute("data-map-key");
        const cfg = maps.find((x) => x.key === key);
        if (!cfg) return;

        const unlocked = !!window.gameState.unlockedMaps[cfg.key] || cfg.unlockCost === 0;
        if (!unlocked) {
          if (window.gameState.money >= cfg.unlockCost) {
            window.gameState.money -= cfg.unlockCost;
            window.gameState.unlockedMaps[cfg.key] = true;
            window.updateUI();
            window.saveGame();
            openGTagMapSelectModal();
          }
          return;
        }

        backdrop.remove();
        if (window.ForestOverhaul && typeof window.ForestOverhaul.start === "function") {
          window.ForestOverhaul.start({
            mapId: cfg.mapId,
            difficulty: cfg.difficulty,
            rewardMult: cfg.rewardMult
          });
        } else if (typeof window.startGTag3D === "function") {
          window.startGTag3D({
            mapId: cfg.mapId,
            difficulty: cfg.difficulty,
            rewardMult: cfg.rewardMult
          });
        } else {
          alert("Модуль forest_map_overhaul.js ещё не загружен в репозиторий!");
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 10. ОБНОВЛЕНИЕ ИНТЕРФЕЙСА (ТОЧЕЧНОЕ, БЕЗ ПЕРЕСОЗДАНИЯ ЭЛЕМЕНТОВ)
  // --------------------------------------------------------------------------
  window.updateUI = function () {
    const moneyEl = document.getElementById("money-display");
    const cpsEl = document.getElementById("cps-display");
    const clickPowerEl = document.getElementById("click-power-display");

    if (moneyEl) moneyEl.textContent = "$" + formatNumber(window.gameState.money);
    if (cpsEl) cpsEl.textContent = "$" + formatNumber(window.gameState.cps) + " / сек";
    if (clickPowerEl) clickPowerEl.textContent = "+$" + formatNumber(window.gameState.clickPower) + " за клик";

    // Обновление текущего лучшего VR-шлема на центральном стенде
    const bestHeadset = getBestOwnedHeadset();
    const standTitle = document.getElementById("vr-stand-title");
    const standIcon = document.getElementById("vr-stand-icon");
    const standSub = document.getElementById("vr-stand-sub");
    if (standTitle) standTitle.textContent = bestHeadset.name;
    if (standIcon) standIcon.textContent = bestHeadset.icon;
    if (standSub) standSub.textContent = "Нажми по VR-гарнитуре: +$" + formatNumber(window.gameState.clickPower);

    if (!storeBuilt) buildStoreDOM();
    if (!gtagBuilt) buildGTagTabDOM();

    for (let i = 0; i < STORE_ITEMS.length; i++) {
      const it = STORE_ITEMS[i];
      const count = window.gameState.items[it.id] || 0;
      const price = Math.floor(it.baseCost * Math.pow(1.16, count));

      const countSpan = document.getElementById(`count-${it.id}`);
      const buyBtn = document.getElementById(`buy-btn-${it.id}`);
      if (countSpan) countSpan.textContent = `×${count}`;
      if (buyBtn) {
        buyBtn.textContent = "$" + formatNumber(price);
        buyBtn.disabled = window.gameState.money < price;
      }
    }

    const lvl = window.gameState.gtagTagLevel || 1;
    const { upgradeCost } = getGTagLevelStats(lvl);
    const curReward = window.getGTagBaseReward();

    const rewEl = document.getElementById("gtag-current-reward");
    const tagsEl = document.getElementById("gtag-total-tags");
    const multEl = document.getElementById("gtag-cosmetic-mult");
    const lvlBadge = document.getElementById("gtag-tag-lvl-badge");
    const lvlDesc = document.getElementById("gtag-tag-lvl-desc");
    const upgBtn = document.getElementById("btn-upgrade-gtag-tag");

    if (rewEl) rewEl.textContent = "$" + formatNumber(curReward);
    if (tagsEl) tagsEl.textContent = formatNumber(window.gameState.totalGTagTags || 0);
    if (multEl) multEl.textContent = "×" + getActiveCosmeticMult().toFixed(2).replace(/\.00$/, "");
    if (lvlBadge) lvlBadge.textContent = `Ур. ${lvl}/100`;

    if (lvl >= 100) {
      if (lvlDesc) lvlDesc.textContent = "Максимальный 100 уровень! Бонус за тег в квадриллионах (Qa)!";
      if (upgBtn) {
        upgBtn.textContent = "MAX";
        upgBtn.disabled = true;
      }
    } else {
      const nextStats = getGTagLevelStats(lvl + 1);
      const nextReward = Math.round(nextStats.baseReward * getActiveCosmeticMult());
      if (lvlDesc) lvlDesc.textContent = `След. уровень: +$${formatNumber(nextReward)} за каждый тег`;
      if (upgBtn) {
        upgBtn.textContent = "$" + formatNumber(upgradeCost);
        upgBtn.disabled = window.gameState.money < upgradeCost;
      }
    }

    const owned = window.gameState.ownedCosmetics || ["no_hat"];
    const equipped = window.gameState.equippedCosmetic || "no_hat";
    for (let i = 0; i < GTAG_COSMETICS.length; i++) {
      const c = GTAG_COSMETICS[i];
      const btn = document.getElementById(`cosm-btn-${c.id}`);
      if (!btn) continue;
      if (owned.includes(c.id)) {
        btn.disabled = false;
        btn.textContent = equipped === c.id ? "✅ Надето" : "Надеть";
        btn.style.background = equipped === c.id ? "#16a34a" : "#0284c7";
      } else {
        btn.textContent = "$" + formatNumber(c.cost);
        btn.disabled = window.gameState.money < c.cost;
        btn.style.background = "";
      }
    }
  };

  // --------------------------------------------------------------------------
  // 11. КЛИК ПО СТЕНДУ И ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
  // --------------------------------------------------------------------------
  function handleMainClick(e) {
    const gain = window.gameState.clickPower || 1;
    window.gameState.money += gain;
    window.gameState.totalEarned += gain;
    window.gameState.totalClicks += 1;

    if (e && typeof e.clientX === "number") {
      const floatEl = document.createElement("div");
      floatEl.textContent = "+$" + formatNumber(gain);
      Object.assign(floatEl.style, {
        position: "fixed",
        left: e.clientX + "px",
        top: e.clientY + "px",
        color: "#0284c7",
        fontWeight: "800",
        fontSize: "18px",
        pointerEvents: "none",
        zIndex: "9000",
        transform: "translate(-50%, -50%)",
        transition: "all 0.6s ease-out"
      });
      document.body.appendChild(floatEl);
      requestAnimationFrame(() => {
        floatEl.style.top = (e.clientY - 50) + "px";
        floatEl.style.opacity = "0";
      });
      setTimeout(() => floatEl.remove(), 620);
    }

    window.updateUI();
  }

  function setupTabsAndControls() {
    const clickZone = document.getElementById("vr-stand-clicker");
    if (clickZone) {
      clickZone.addEventListener("mousedown", (e) => e.preventDefault());
      clickZone.addEventListener("click", handleMainClick);
    }

    // Карточки аксессуаров и Long Arms вокруг стенда в META STORE
    document.querySelectorAll("[data-store-shortcut]").forEach((card) => {
      card.addEventListener("mousedown", (e) => e.preventDefault());
      card.addEventListener("click", () => {
        const itemId = card.getAttribute("data-store-shortcut");
        if (itemId === "long_arms_promo") {
          // Переключаем на вкладку ГТаг
          const gtagTab = document.querySelector('.tab-btn[data-tab="tab-gtag"]');
          if (gtagTab) gtagTab.click();
        } else {
          buyStoreItem(itemId);
        }
      });
    });

    const tabBtns = document.querySelectorAll(".tab-btn[data-tab]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        btn.blur();
        const target = btn.getAttribute("data-tab");
        tabBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        document.querySelectorAll(".tab-pane").forEach((pane) => {
          pane.style.display = pane.id === target ? "block" : "none";
        });
      });
    });
  }

  function initApp() {
    injectNoOutlineStyles();
    loadGame();
    setupTabsAndControls();
    window.updateUI();

    setInterval(() => {
      if (window.gameState.cps > 0) {
        const delta = window.gameState.cps / 10;
        window.gameState.money += delta;
        window.gameState.totalEarned += delta;
        window.updateUI();
      }
    }, 100);

    setInterval(() => {
      window.saveGame();
    }, 15000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initApp);
  } else {
    initApp();
  }
})();
