/* ============================================================================
   APP.JS — VR Clicker & ГТаг (GTag)
   Полная логика игры:
   - Кликер, автокликеры, VR-витрина (META STORE) и прогрессия до квадриллионов (Qa+)
   - Вкладка «🦍 ГТаг» без прокачки скорости и прыжка:
     * 100 уровней прокачки бонуса за тег (доходит до квадриллионов Qa с соответствующими ценами)
     * Новая дорогая 3D-косметика для персонажа ГТаг
     * Кнопка «🦍 Играть в ГТаг (3D)» открывает модальное меню выбора карт:
       - Forest: Лёгкая (бесплатно, ×1), Средняя ($100M, ×3), Сложная ($10B, ×15)
       - Forest 2.0 (1000×1000): ($1B, ×2.5 + боссы tapo4ek и sane4ek ×1.5 к балансу)
   - Защита интерфейса: убрана синяя обводка (outline) при клике на кнопки магазина и устранены скачки списка при прокрутке
   - Полная совместимость с save_system.js, forest_map_overhaul.js и multiplayer.js
   ============================================================================ */

(function () {
  "use strict";

  // --------------------------------------------------------------------------
  // 1. ФОРМАТИРОВАНИЕ БОЛЬШИХ ЧИСЕЛ (K, M, B, T, Qa, Qi, Sx)
  // --------------------------------------------------------------------------
  const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp", "Oc"];

  function formatNumber(num) {
    if (!isFinite(num)) return "∞";
    if (num < 0) return "-" + formatNumber(-num);
    if (num < 1000) return Math.floor(num).toString();

    const tier = Math.min(Math.floor(Math.log10(num) / 3), SUFFIXES.length - 1);
    const scale = Math.pow(10, tier * 3);
    const scaled = num / scale;
    const formatted = scaled >= 100 ? scaled.toFixed(1) : scaled >= 10 ? scaled.toFixed(2) : scaled.toFixed(2);
    return formatted.replace(/\.00$/, "") + SUFFIXES[tier];
  }

  window.formatNumber = formatNumber;

  // --------------------------------------------------------------------------
  // 2. БАЗА ДАННЫХ МАГАЗИНА (META STORE + АВТОКЛИКЕРЫ + 3D-КОСМЕТИКА ГТАГ)
  // --------------------------------------------------------------------------
  const STORE_ITEMS = [
    { id: "quest2", name: "Quest 2 (Базовый)", desc: "+$1 за клик • Лёгкий старт в VR", baseCost: 15, clickAdd: 1, cpsAdd: 0, icon: "🥽" },
    { id: "touch_pro", name: "Контроллеры Touch Pro", desc: "+$8 за клик • Точный трекинг без колец", baseCost: 140, clickAdd: 8, cpsAdd: 0, icon: "🎮" },
    { id: "link_cable", name: "Оптический Link-кабель", desc: "+$12/сек • Стабильный поток данных ПК", baseCost: 450, clickAdd: 0, cpsAdd: 12, icon: "🔌" },
    { id: "quest3", name: "Quest 3 (Смешанная реальность)", desc: "+$75 за клик • Цветной сквозной режим", baseCost: 2800, clickAdd: 75, cpsAdd: 0, icon: "👓" },
    { id: "elite_strap", name: "Elite Strap с батареей", desc: "+$140/сек • Долгие игровые сессии", baseCost: 9500, clickAdd: 0, cpsAdd: 140, icon: "🔋" },
    { id: "charging_dock", name: "Магнитная док-станция", desc: "+$650/сек • Автозарядка шлема и контроллеров", baseCost: 48000, clickAdd: 0, cpsAdd: 650, icon: "⚡" },
    { id: "full_body", name: "Трекеры всего тела (FBT)", desc: "+$3.2K за клик • Полное погружение в танец", baseCost: 220000, clickAdd: 3200, cpsAdd: 0, icon: "🦿" },
    { id: "haptic_vest", name: "Тактильный VR-жилет", desc: "+$18K/сек • Отдача от каждого тега", baseCost: 1250000, clickAdd: 0, cpsAdd: 18000, icon: "🦺" },
    { id: "vr_treadmill", name: "Всенаправленная VR-дорожка", desc: "+$95K за клик • Бесконечный бег в каньоне", baseCost: 7500000, clickAdd: 95000, cpsAdd: 0, icon: "🏃" },
    { id: "neural_band", name: "Нейробраслет sEMG", desc: "+$600K/сек • Управление силой мысли", baseCost: 45000000, clickAdd: 0, cpsAdd: 600000, icon: "⌚" },
    { id: "quantum_pod", name: "Квантовая VR-капсула", desc: "+$4.5M за клик • Полная нейросимуляция", baseCost: 320000000, clickAdd: 4500000, cpsAdd: 0, icon: "🛸" },
    { id: "meta_datacenter", name: "Облачный Мета-кластер", desc: "+$35M/сек • Миллионы игроков в лобби", baseCost: 2400000000, clickAdd: 0, cpsAdd: 35000000, icon: "🏢" }
  ];

  // Новая дорогая 3D-косметика для персонажа ГТаг (GTag)
  const GTAG_COSMETICS = [
    { id: "party_hat", name: "Праздничный колпак", desc: "Классический полосатый колпак для 3D-леса (+10% к бонусу тега)", cost: 50000, mult: 1.10, icon: "🥳" },
    { id: "ushanka_gold", name: "Золотая ушанка", desc: "Тёплая меховая шапка с золотым отливом (+25% к бонусу тега)", cost: 2500000, mult: 1.25, icon: "🧢" },
    { id: "cyber_visor", name: "Неоновый визор GTag", desc: "Светящиеся кибер-очки охотника (+50% к бонусу тега)", cost: 150000000, mult: 1.50, icon: "🕶️" },
    { id: "lava_crown", name: "Корона Лава-Обезьяны", desc: "Пылающая корона чемпиона каньона (×2 к бонусу тега)", cost: 5000000000, mult: 2.0, icon: "👑" },
    { id: "diamond_hands", name: "Алмазные перчатки паркура", desc: "Сверкающие перчатки для бега по стенам (×3 к бонусу тега)", cost: 250000000000, mult: 3.0, icon: "💎" },
    { id: "galaxy_aura", name: "Галактическая аура и крылья", desc: "Космический шлейф и крылья жука Доглины (×5 к бонусу тега)", cost: 15000000000000, mult: 5.0, icon: "🌌" },
    { id: "quadrillion_suit", name: "Квантовый экзокостюм Qa-1", desc: "Легендарная броня повелителя Forest 2.0 (×12 к бонусу тега)", cost: 1000000000000000, mult: 12.0, icon: "🦾" }
  ];

  // --------------------------------------------------------------------------
  // 3. СОСТОЯНИЕ ИГРЫ (GAMESTATE)
  // --------------------------------------------------------------------------
  const DEFAULT_STATE = {
    money: 0,
    totalEarned: 0,
    totalClicks: 0,
    clickPower: 1,
    cps: 0,
    items: {},               // { id: count }
    gtagTagLevel: 1,         // От 1 до 100 уровня (бонус до квадриллионов Qa)
    ownedCosmetics: [],      // Купленная 3D-косметика
    equippedCosmetic: null,  // Надетая 3D-косметика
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
  // Уровень 1: бонус $250, цена улучшения $500
  // Уровень 100: бонус ~2.5 Qa (2.5 * 10^15), цена ~15 Qa (1.5 * 10^16)
  function getGTagLevelStats(level) {
    const lvl = Math.max(1, Math.min(100, level));
    // Плавная экспонента от 250 до ~2.5e15 на 100-м уровне
    const baseReward = 250 * Math.pow(1.3515, lvl - 1);
    const upgradeCost = 500 * Math.pow(1.376, lvl - 1);
    return {
      level: lvl,
      baseReward: Math.round(baseReward),
      upgradeCost: Math.round(upgradeCost)
    };
  }

  function getEquippedCosmeticMult() {
    let mult = 1;
    const owned = window.gameState.ownedCosmetics || [];
    for (let i = 0; i < GTAG_COSMETICS.length; i++) {
      const c = GTAG_COSMETICS[i];
      if (owned.includes(c.id)) {
        mult = Math.max(mult, c.mult);
      }
    }
    return mult;
  }

  window.getGTagBaseReward = function () {
    const lvl = window.gameState.gtagTagLevel || 1;
    const { baseReward } = getGTagLevelStats(lvl);
    return Math.round(baseReward * getEquippedCosmeticMult());
  };

  // --------------------------------------------------------------------------
  // 5. ПЕРЕСЧЁТ ДОХОДА И ЗАГРУЗКА / СОХРАНЕНИЕ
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

  window.saveGame = function () {
    window.gameState.lastSaveTime = Date.now();
    try {
      localStorage.setItem("vr_clicker_gtag_save_v3", JSON.stringify(window.gameState));
    } catch (e) {}
    if (window.SaveSystem && typeof window.SaveSystem.save === "function") {
      window.SaveSystem.save(window.gameState);
    }
  };

  function loadGame() {
    let loaded = null;
    try {
      const raw = localStorage.getItem("vr_clicker_gtag_save_v3") || localStorage.getItem("vr_clicker_save");
      if (raw) loaded = JSON.parse(raw);
    } catch (e) {}

    if (loaded && typeof loaded === "object") {
      window.gameState = Object.assign({}, DEFAULT_STATE, loaded);
      window.gameState.items = Object.assign({}, loaded.items || {});
      window.gameState.ownedCosmetics = Array.isArray(loaded.ownedCosmetics) ? loaded.ownedCosmetics : [];
      window.gameState.unlockedMaps = Object.assign({}, DEFAULT_STATE.unlockedMaps, loaded.unlockedMaps || {});
      if (!window.gameState.gtagTagLevel || window.gameState.gtagTagLevel < 1) window.gameState.gtagTagLevel = 1;
      if (window.gameState.gtagTagLevel > 100) window.gameState.gtagTagLevel = 100;
    }

    recalculateStats();

    // Офлайн-доход (до 4 часов)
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
  // 6. ГЛОБАЛЬНЫЕ СТИЛИ ПРОТИВ СИНЕЙ ОБВОДКИ (OUTLINE) И СКАЧКОВ ПРОКРУТКИ
  // --------------------------------------------------------------------------
  function injectStabilityStyles() {
    if (document.getElementById("app-stability-styles")) return;
    const style = document.createElement("style");
    style.id = "app-stability-styles";
    style.textContent = `
      button, [role="button"], .shop-card, .upgrade-btn, .tab-btn, input, select {
        outline: none !important;
        -webkit-tap-highlight-color: transparent !important;
      }
      button:focus, button:focus-visible, button:active,
      .shop-card:focus, .upgrade-btn:focus, .tab-btn:focus {
        outline: none !important;
        box-shadow: none !important;
      }
      #shop-list, #gtag-upgrades-list, #gtag-cosmetics-list, .scroll-container {
        overflow-anchor: none !important;
        scroll-behavior: auto !important;
      }
      .map-modal-backdrop {
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.58);
        backdrop-filter: blur(6px);
        z-index: 9500;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 16px;
        animation: fadeInModal 0.18s ease-out;
      }
      @keyframes fadeInModal {
        from { opacity: 0; transform: scale(0.97); }
        to { opacity: 1; transform: scale(1); }
      }
    `;
    document.head.appendChild(style);
  }

  // --------------------------------------------------------------------------
  // 7. ОТРИСОВКА ИНТЕРФЕЙСА (МАГАЗИН БЕЗ ПЕРЕСОЗДАНИЯ DOM-УЗЛОВ ПРИ КАЖДОМ КЛИКЕ)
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
      card.dataset.itemId = item.id;
      card.innerHTML = `
        <div class="shop-card-left">
          <div class="shop-icon">${item.icon}</div>
          <div class="shop-info">
            <div class="shop-title">${item.name} <span class="shop-count" id="count-${item.id}">0</span></div>
            <div class="shop-desc">${item.desc}</div>
          </div>
        </div>
        <button type="button" class="buy-btn" id="buy-btn-${item.id}">$0</button>
      `;

      const btn = card.querySelector("button");
      btn.addEventListener("mousedown", (e) => e.preventDefault()); // Убираем фокус и прыжки скролла
      btn.addEventListener("click", (e) => {
        e.preventDefault();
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

  function buildGTagTabDOM() {
    const container = document.getElementById("gtag-tab-content");
    if (!container) return;

    // Вкладка «🦍 ГТаг»: убрана прокачка скорости и прыжка!
    // Оставлены: кнопка запуска 3D-меню выбора карт, 100 уровней бонуса за тег (до Qa) и новая 3D-косметика
    container.innerHTML = `
      <div class="gtag-hero-card">
        <div class="gtag-hero-top">
          <div>
            <h3 style="margin:0 0 6px 0;font-size:20px;color:#0f172a;">🦍 Режим ГТаг (GTag 3D)</h3>
            <p style="margin:0;color:#475569;font-size:13.5px;">
              Бегай по каньону, лазай по двойным стенам и лови ботов! Выход из 3D-мира по 1 нажатию <b>ESC</b>.
            </p>
          </div>
          <button type="button" id="btn-play-gtag-3d" class="gtag-play-3d-btn">
            🦍 Играть в ГТаг (3D)
          </button>
        </div>
        <div class="gtag-stats-bar">
          <div>Текущий бонус за тег: <b id="gtag-current-reward" style="color:#0284c7;">$250</b></div>
          <div>Всего поймано: <b id="gtag-total-tags">0</b></div>
          <div>Бонус от 3D-косметики: <b id="gtag-cosmetic-mult" style="color:#16a34a;">×1.0</b></div>
        </div>
      </div>

      <h4 class="section-subtitle">⚡ Прокачка бонуса за тег (100 уровней — до Qa)</h4>
      <div id="gtag-upgrades-list">
        <div class="shop-card" style="border:1.5px solid #bae6fd;background:#f0f9ff;">
          <div class="shop-card-left">
            <div class="shop-icon">🏷️</div>
            <div class="shop-info">
              <div class="shop-title">Мастерство Тега <span class="shop-count" id="gtag-tag-lvl-badge">Ур. 1 / 100</span></div>
              <div class="shop-desc" id="gtag-tag-lvl-desc">Увеличивает базовую награду за каждый тег в 3D-лесу</div>
            </div>
          </div>
          <button type="button" class="buy-btn" id="btn-upgrade-gtag-tag">$500</button>
        </div>
      </div>

      <h4 class="section-subtitle">🎩 Новая 3D-косметика ГТаг</h4>
      <div id="gtag-cosmetics-list"></div>
    `;

    // Кнопка открытия меню выбора карт Forest / Forest 2.0
    const playBtn = document.getElementById("btn-play-gtag-3d");
    playBtn.addEventListener("mousedown", (e) => e.preventDefault());
    playBtn.addEventListener("click", () => openGTagMapSelectModal());

    // Кнопка прокачки 100 уровней бонуса за тег
    const upgBtn = document.getElementById("btn-upgrade-gtag-tag");
    upgBtn.addEventListener("mousedown", (e) => e.preventDefault());
    upgBtn.addEventListener("click", () => upgradeGTagTagLevel());

    // Карточки новой дорогой 3D-косметики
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
      btn.addEventListener("click", () => buyOrEquipCosmetic(c.id));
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
  // 8. МЕНЮ ВЫБОРА КАРТЫ ПО КНОПКЕ «🦍 ИГРАТЬ В ГТАГ (3D)»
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
        multText: "Награды ×1",
        rewardMult: 1,
        unlockCost: 0,
        badgeColor: "#16a34a"
      },
      {
        key: "forest_medium",
        mapId: "forest_1",
        difficulty: "medium",
        title: "🌲 Forest — Средняя сложность",
        subtitle: "Повышенные награды за поимку ботов в лесном каньоне",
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
        subtitle: "Максимальный множитель классического каньона для опытных паркурщиков",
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
        subtitle: "Огромный лес + 2 быстрых босса tapo4ek и sane4ek (тег любого умножает баланс на ×1.5!)",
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
      const btnText = unlocked
        ? "▶ Играть"
        : `🔓 Открыть за $${formatNumber(m.unlockCost)}`;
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
      <div style="background:#ffffff;border-radius:20px;max-width:620px;width:100%;padding:22px;box-shadow:0 20px 45px rgba(15,23,42,0.25);border:1px solid #e2e8f0;">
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
            openGTagMapSelectModal(); // Обновляем кнопку на «▶ Играть»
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
          alert("Модуль forest_map_overhaul.js ещё не загружен!");
        }
      });
    });
  }

  // --------------------------------------------------------------------------
  // 9. ОБНОВЛЕНИЕ ЗНАЧЕНИЙ В DOM (БЕЗ СБРОСА ПОЗИЦИИ СКРОЛЛА)
  // --------------------------------------------------------------------------
  window.updateUI = function () {
    const moneyEl = document.getElementById("money-display");
    const cpsEl = document.getElementById("cps-display");
    const clickPowerEl = document.getElementById("click-power-display");

    if (moneyEl) moneyEl.textContent = "$" + formatNumber(window.gameState.money);
    if (cpsEl) cpsEl.textContent = "$" + formatNumber(window.gameState.cps) + " / сек";
    if (clickPowerEl) clickPowerEl.textContent = "+$" + formatNumber(window.gameState.clickPower) + " за клик";

    if (!storeBuilt) buildStoreDOM();
    if (!gtagBuilt) buildGTagTabDOM();

    // Точечное обновление кнопок магазина (не трогаем скролл)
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

    // Точечное обновление вкладки ГТаг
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
    if (multEl) multEl.textContent = "×" + getEquippedCosmeticMult().toFixed(2).replace(/\.00$/, "");
    if (lvlBadge) lvlBadge.textContent = `Ур. ${lvl} / 100`;

    if (lvl >= 100) {
      if (lvlDesc) lvlDesc.textContent = "Максимальный 100-й уровень достигнут! Бонус за тег в квадриллионах!";
      if (upgBtn) {
        upgBtn.textContent = "MAX (100)";
        upgBtn.disabled = true;
      }
    } else {
      const nextStats = getGTagLevelStats(lvl + 1);
      const nextReward = Math.round(nextStats.baseReward * getEquippedCosmeticMult());
      if (lvlDesc) lvlDesc.textContent = `Следующий уровень: $${formatNumber(nextReward)} за тег`;
      if (upgBtn) {
        upgBtn.textContent = "$" + formatNumber(upgradeCost);
        upgBtn.disabled = window.gameState.money < upgradeCost;
      }
    }

    // Обновление кнопок 3D-косметики
    const owned = window.gameState.ownedCosmetics || [];
    const equipped = window.gameState.equippedCosmetic;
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
  // 10. ОБРАБОТЧИК КЛИКА ПО СТЕНДУ VR И ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
  // --------------------------------------------------------------------------
  function handleMainClick(e) {
    const gain = window.gameState.clickPower || 1;
    window.gameState.money += gain;
    window.gameState.totalEarned += gain;
    window.gameState.totalClicks += 1;

    // Всплывающий текст +$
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
        transition: "all 0.65s ease-out"
      });
      document.body.appendChild(floatEl);
      requestAnimationFrame(() => {
        floatEl.style.top = (e.clientY - 55) + "px";
        floatEl.style.opacity = "0";
      });
      setTimeout(() => floatEl.remove(), 680);
    }

    window.updateUI();
  }

  function setupTabsAndControls() {
    const clickZone = document.getElementById("vr-stand-clicker");
    if (clickZone) {
      clickZone.addEventListener("mousedown", (e) => e.preventDefault());
      clickZone.addEventListener("click", handleMainClick);
    }

    // Карточки вокруг стенда в витрине META STORE (быстрый переход или покупка)
    document.querySelectorAll("[data-store-shortcut]").forEach((card) => {
      card.addEventListener("click", () => {
        const itemId = card.getAttribute("data-store-shortcut");
        buyStoreItem(itemId);
      });
    });

    // Переключение вкладок: Магазин / ГТаг / Сеть (Лобби)
    const tabBtns = document.querySelectorAll(".tab-btn[data-tab]");
    tabBtns.forEach((btn) => {
      btn.addEventListener("mousedown", (e) => e.preventDefault());
      btn.addEventListener("click", () => {
        const target = btn.getAttribute("data-tab");
        tabBtns.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        document.querySelectorAll(".tab-pane").forEach((pane) => {
          pane.style.display = pane.id === target ? "block" : "none";
        });
      });
    });
  }

  // --------------------------------------------------------------------------
  // 11. ИНИЦИАЛИЗАЦИЯ ПРИ ЗАГРУЗКЕ СТРАНИЦЫ
  // --------------------------------------------------------------------------
  function initApp() {
    injectStabilityStyles();
    loadGame();
    setupTabsAndControls();
    window.updateUI();

    // Пассивный доход 10 раз в секунду для плавного роста баланса
    setInterval(() => {
      if (window.gameState.cps > 0) {
        const delta = window.gameState.cps / 10;
        window.gameState.money += delta;
        window.gameState.totalEarned += delta;
        window.updateUI();
      }
    }, 100);

    // Автосохранение каждые 15 секунд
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
