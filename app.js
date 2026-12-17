(function () {
  "use strict";

  const SUFFIXES = ["", "K", "M", "B", "T", "Qa", "Qi", "Sx", "Sp"];
  window.formatNumber = function (n) {
    if (!isFinite(n) || n < 1000) return Math.floor(n || 0).toString();
    const tier = Math.min(SUFFIXES.length - 1, Math.floor(Math.log10(Math.abs(n)) / 3));
    const scaled = n / Math.pow(10, tier * 3);
    return scaled.toFixed(2) + SUFFIXES[tier];
  };

  window.gameState = window.gameState || {
    money: 0,
    equippedHeadset: 0,
    ownedHeadsets: [0],
    upgradeLevels: {},
    gtagTagLevel: 1,       // 1..100 уровней бонуса за тег (до квадриллионов Qa)
    equippedCosmetic: 0,
    ownedCosmetics: [0],
    unlockedMaps: ["forest_easy"],
    totalGTagTags: 0,
    autoClicker: false
  };

  // 20 моделей VR-гарнитур (вдохновлены реальными гарнитурами)
  const HEADSETS = [
    { name: "Google Cardboard", desc: "Картонный старт", price: 0, cpc: 1, cps: 0, icon: "📦" },
    { name: "Samsung Gear VR", desc: "Мобильный VR-шлем", price: 150, cpc: 5, cps: 2, icon: "📱" },
    { name: "Oculus Go", desc: "Автономный первый VR", price: 1200, cpc: 25, cps: 12, icon: "🥽" },
    { name: "PlayStation VR2", desc: "OLED 4K + трекинг глаз", price: 15000, cpc: 180, cps: 90, icon: "🎮" },
    { name: "Meta Quest 2", desc: "Народный хит VR", price: 120000, cpc: 1200, cps: 600, icon: "⚪" },
    { name: "Pico 4 Ultra", desc: "Смешанная реальность MR", price: 950000, cpc: 8500, cps: 4200, icon: "💠" },
    { name: "Meta Quest 3", desc: "Цветной passthrough 4K+", price: 8e6, cpc: 65000, cps: 32000, icon: "🔵" },
    { name: "HTC Vive XR Elite", desc: "Модульные VR-очки", price: 75e6, cpc: 520000, cps: 250000, icon: "🕶️" },
    { name: "Valve Index", desc: "144 Гц и точный трекинг", price: 650e6, cpc: 4.5e6, cps: 2.1e6, icon: "🎧" },
    { name: "HTC Vive Pro 2", desc: "5K разрешение для профи", price: 5.5e9, cpc: 38e6, cps: 18e6, icon: "🔷" },
    { name: "Bigscreen Beyond", desc: "Ультралёгкий Micro-OLED", price: 48e9, cpc: 320e6, cps: 150e6, icon: "🪶" },
    { name: "Varjo XR-4", desc: "Чёткость уровня глаза", price: 420e9, cpc: 2.8e9, cps: 1.3e9, icon: "👁️" },
    { name: "Apple Vision Pro", desc: "Пространственный компьютер", price: 3.8e12, cpc: 24e9, cps: 11e9, icon: "🍎" },
    { name: "Pimax Crystal Super", desc: "QLED 8K сверхширокий угол", price: 35e12, cpc: 210e9, cps: 95e9, icon: "💎" },
    { name: "Meta Quest Pro 2", desc: "Флагман нейро-трекинга", price: 320e12, cpc: 1.9e12, cps: 850e9, icon: "♾️" },
    { name: "Somnium VR1 Titan", desc: "Открытая архитектура 8K", price: 3e15, cpc: 18e12, cps: 8e12, icon: "⚙️" },
    { name: "StarVR One Pro", desc: "Панорама 210° без рамок", price: 28e15, cpc: 165e12, cps: 75e12, icon: "🌟" },
    { name: "Quantum Reality X", desc: "Голографическая оптика", price: 260e15, cpc: 1.5e15, cps: 700e12, icon: "🔮" },
    { name: "Neural Link VR-9000", desc: "Прямой нейроинтерфейс", price: 2.5e18, cpc: 14e15, cps: 6.5e15, icon: "🧠" },
    { name: "Singularity Core VR", desc: "Абсолютная реальность", price: 25e18, cpc: 140e15, cps: 65e15, icon: "🌌" }
  ];

  const UPGRADES = [
    { id: "grip", name: "Силиконовые накладки", desc: "Усиливает клик по шлему", basePrice: 100, mult: 1.45, cpcAdd: 4, cpsAdd: 0 },
    { id: "link", name: "Кабель Link 5 Гбит/с", desc: "Стабильный автодоход", basePrice: 500, mult: 1.48, cpcAdd: 0, cpsAdd: 12 },
    { id: "strap", name: "Батарея Elite Strap", desc: "Продлевает сессию VR", basePrice: 4000, mult: 1.52, cpcAdd: 45, cpsAdd: 35 },
    { id: "tracker", name: "Трекинг всего тела", desc: "Мощный бонус за активность", basePrice: 50000, mult: 1.55, cpcAdd: 420, cpsAdd: 380 },
    { id: "haptic", name: "Тактильный VR-костюм", desc: "Огромный прирост за клик", basePrice: 1.5e6, mult: 1.6, cpcAdd: 14000, cpsAdd: 9000 },
    { id: "quantum", name: "Квантовый VR-чип", desc: "Умножает поток данных", basePrice: 150e6, mult: 1.65, cpcAdd: 1.2e6, cpsAdd: 950000 },
    { id: "holo", name: "Голографический проектор", desc: "Сверхдоход уровня Qa", basePrice: 25e9, mult: 1.72, cpcAdd: 180e6, cpsAdd: 140e6 }
  ];

  // Новая дорогая 3D-косметика и шапки для ГТаг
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

  // Карты и сложности для меню «Играть в ГТаг (3D)»
  const MAPS = [
    { id: "forest_easy", mapId: "forest_1", diff: "easy", name: "🌲 Forest — Лёгкая", desc: "Бесплатно • Награды ×1", price: 0, mult: 1 },
    { id: "forest_med", mapId: "forest_1", diff: "medium", name: "🌲 Forest — Средняя", desc: "Быстрые боты • Награды ×3", price: 100e6, mult: 3 },
    { id: "forest_2", mapId: "forest_2", diff: "forest2", name: "🔥 Forest 2.0 (1000×1000)", desc: "Награды ×2.5 + Боссы tapo4ek и sane4ek (баланс ×1.5!)", price: 1e9, mult: 2.5 },
    { id: "forest_hard", mapId: "forest_1", diff: "hard", name: "💀 Forest — Сложная", desc: "Хардкор паркур-боты • Награды ×15", price: 10e9, mult: 15 }
  ];

  let activeTab = "headsets";

  function getStats() {
    const s = window.gameState;
    const h = HEADSETS[s.equippedHeadset] || HEADSETS[0];
    let cpc = h.cpc, cps = h.cps;
    UPGRADES.forEach((u) => {
      const lvl = s.upgradeLevels[u.id] || 0;
      cpc += u.cpcAdd * lvl;
      cps += u.cpsAdd * lvl;
    });
    return { cpc, cps, headset: h };
  }

  // Награда за 1 тег (100 уровней до квадриллионов Qa)
  window.getGTagBaseReward = function () {
    const s = window.gameState;
    const lvl = Math.min(100, Math.max(1, s.gtagTagLevel || 1));
    const cos = COSMETICS[s.equippedCosmetic] || COSMETICS[0];
    // Экспоненциальный рост: от $250 на 1 ур. до ~2.5 Qa на 100 ур.
    const base = 250 * Math.pow(1.425, lvl - 1);
    return base * cos.mult;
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
    document.getElementById("stand-icon").textContent = headset.icon;
    document.getElementById("stand-sub").textContent = `Нажми по VR-гарнитуре: +$${formatNumber(cpc)}`;

    const autoBtn = document.getElementById("btn-autoclicker");
    autoBtn.textContent = s.autoClicker ? "🤖 Автокликер: ВКЛ" : "🤖 Автокликер: ВЫКЛ";
    autoBtn.style.background = s.autoClicker ? "#dcfce7" : "#ffffff";

    // Обновляем состояние кнопок без перестройки DOM (чтобы список не скакал!)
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
        const eq = s.equippedHeadset === i;
        let btnHtml = "";
        if (eq) btnHtml = `<button class="buy-btn owned">Надето</button>`;
        else if (owned) btnHtml = `<button class="buy-btn can" data-act="eq-hs" data-idx="${i}">Надеть</button>`;
        else btnHtml = `<button class="buy-btn ${s.money >= h.price ? "can" : "cant"}" data-act="buy-hs" data-idx="${i}" data-price="${h.price}">$${formatNumber(h.price)}</button>`;

        return `<div class="item-card">
          <div class="item-info"><h4>${h.icon} ${h.name}</h4><p>${h.desc} • +$${formatNumber(h.cpc)}/клик</p></div>
          ${btnHtml}
        </div>`;
      }).join("");
    } else if (activeTab === "upgrades") {
      box.innerHTML = UPGRADES.map((u) => {
        const lvl = s.upgradeLevels[u.id] || 0;
        const price = u.basePrice * Math.pow(u.mult, lvl);
        return `<div class="item-card">
          <div class="item-info"><h4>${u.name} (Ур. ${lvl})</h4><p>${u.desc}</p></div>
          <button class="buy-btn ${s.money >= price ? "can" : "cant"}" data-act="buy-up" data-id="${u.id}" data-price="${price}">$${formatNumber(price)}</button>
        </div>`;
      }).join("");
    } else if (activeTab === "gtag") {
      // Только 100 уровней бонуса за тег (без скорости и прыжка!)
      const lvl = s.gtagTagLevel || 1;
      const isMax = lvl >= 100;
      const price = getTagUpgradePrice(lvl);
      const curReward = window.getGTagBaseReward();

      box.innerHTML = `
        <div class="item-card">
          <div class="item-info">
            <h4>🦍 Бонус за тег (Ур. ${lvl}/100)</h4>
            <p>Текущий доход за тег: <b>$${formatNumber(curReward)}</b> (до Qa!)</p>
          </div>
          ${isMax
            ? `<button class="buy-btn owned">МАКС</button>`
            : `<button class="buy-btn ${s.money >= price ? "can" : "cant"}" data-act="up-tag" data-price="${price}">$${formatNumber(price)}</button>`
          }
        </div>
        <div class="item-card">
          <div class="item-info">
            <h4>🌲 Арены ГТаг 3D</h4>
            <p>Выбирай Forest или Forest 2.0 (1000×1000) с боссами tapo4ek и sane4ek</p>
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
    } else if (activeTab === "network") {
      // Поднято в самый верх без пустого пробела
      box.innerHTML = `
        <div class="lobby-box">
          <div class="lobby-card">
            <h4>🌐 Онлайн лобби ГТаг</h4>
            <p style="font-size:12px;color:#64748b;margin-top:4px;">Создай комнату или подключись к игрокам в 3D-лесу</p>
            <input id="lobby-name-inp" class="lobby-input" placeholder="Название комнаты (напр. Лес_1)" />
            <button class="buy-btn can" style="width:100%;margin-top:8px;" data-act="create-lobby">Создать лобби</button>
          </div>
          <div class="lobby-card">
            <h4>🔍 Активные комнаты</h4>
            <p style="font-size:12px;color:#64748b;margin-top:4px;">Forest_Public_01 (12/16) • Forest2_Bosses (8/16)</p>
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
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      tabBtn.classList.add("active");
      activeTab = tabBtn.getAttribute("data-tab");
      renderTab();
      return;
    }

    const actEl = e.target.closest("[data-act]");
    if (actEl) {
      const act = actEl.getAttribute("data-act");
      if (act === "buy-hs") {
        const idx = Number(actEl.getAttribute("data-idx"));
        if (s.money >= HEADSETS[idx].price) {
          s.money -= HEADSETS[idx].price;
          s.ownedHeadsets.push(idx);
          s.equippedHeadset = idx;
          renderTab(); updateUI();
        }
      } else if (act === "eq-hs") {
        s.equippedHeadset = Number(actEl.getAttribute("data-idx"));
        renderTab(); updateUI();
      } else if (act === "buy-up") {
        const id = actEl.getAttribute("data-id");
        const u = UPGRADES.find((x) => x.id === id);
        const lvl = s.upgradeLevels[id] || 0;
        const pr = u.basePrice * Math.pow(u.mult, lvl);
        if (s.money >= pr) {
          s.money -= pr;
          s.upgradeLevels[id] = lvl + 1;
          renderTab(); updateUI();
        }
      } else if (act === "up-tag") {
        const lvl = s.gtagTagLevel || 1;
        const pr = getTagUpgradePrice(lvl);
        if (lvl < 100 && s.money >= pr) {
          s.money -= pr;
          s.gtagTagLevel = lvl + 1;
          renderTab(); updateUI();
        }
      } else if (act === "buy-cos") {
        const idx = Number(actEl.getAttribute("data-idx"));
        if (s.money >= COSMETICS[idx].price) {
          s.money -= COSMETICS[idx].price;
          s.ownedCosmetics.push(idx);
          s.equippedCosmetic = idx;
          renderTab(); updateUI();
        }
      } else if (act === "eq-cos") {
        s.equippedCosmetic = Number(actEl.getAttribute("data-idx"));
        renderTab(); updateUI();
      } else if (act === "open-maps") {
        openMapModal();
      } else if (act === "create-lobby") {
        openMapModal();
      }
      if (typeof window.saveGame === "function") window.saveGame();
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
        updateUI();
        if (typeof window.saveGame === "function") window.saveGame();
      }
      document.getElementById("map-modal").style.display = "none";
      if (typeof window.startGTag3D === "function") {
        window.startGTag3D({ mapId: m.mapId, difficulty: m.diff, rewardMult: m.mult });
      }
    }
  });

  window.addEventListener("DOMContentLoaded", () => {
    // Плавный экран загрузки 0% -> 100%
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

    document.getElementById("click-stand").addEventListener("click", () => {
      const { cpc } = getStats();
      window.gameState.money += cpc;
      updateUI();
    });

    document.getElementById("btn-autoclicker").addEventListener("click", () => {
      window.gameState.autoClicker = !window.gameState.autoClicker;
      updateUI();
    });

    document.getElementById("btn-open-gtag").addEventListener("click", openMapModal);
    document.getElementById("btn-close-modal").addEventListener("click", () => {
      document.getElementById("map-modal").style.display = "none";
    });

    setInterval(() => {
      const { cpc, cps } = getStats();
      let gain = cps;
      if (window.gameState.autoClicker) gain += cpc * 4;
      if (gain > 0) {
        window.gameState.money += gain;
        updateUI();
      }
    }, 1000);

    renderTab();
    updateUI();
  });
})();
