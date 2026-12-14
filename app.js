(function() {
  if (window.__VR_CLICKER_STARTED__) return;
  window.__VR_CLICKER_STARTED__ = true;

  const HEADSETS = [
    { id: 'cardboard', name: 'Google Cardboard', price: 0, cpc: 1, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><rect x="30" y="65" width="140" height="75" rx="8" fill="#d4a373" stroke="#8d5b4c" stroke-width="4"/><path d="M85 140 L100 122 L115 140 Z" fill="#fefae0" stroke="#8d5b4c" stroke-width="3"/><circle cx="68" cy="100" r="18" fill="#2b2d42" stroke="#5c4033" stroke-width="3"/><circle cx="132" cy="100" r="18" fill="#2b2d42" stroke="#5c4033" stroke-width="3"/><circle cx="63" cy="95" r="5" fill="#fff" opacity="0.5"/><circle cx="127" cy="95" r="5" fill="#fff" opacity="0.5"/></svg>' },
    { id: 'gearvr', name: 'Samsung Gear VR', price: 150, cpc: 4, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><path d="M25 85 Q100 50 175 85" fill="none" stroke="#1e293b" stroke-width="10"/><rect x="28" y="65" width="144" height="72" rx="22" fill="#f8fafc" stroke="#334155" stroke-width="4"/><rect x="38" y="74" width="124" height="54" rx="16" fill="#0f172a"/><circle cx="150" cy="101" r="7" fill="#38bdf8"/></svg>' },
    { id: 'oculusgo', name: 'Oculus Go', price: 650, cpc: 12, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><path d="M25 85 Q100 52 175 85" fill="none" stroke="#94a3b8" stroke-width="9"/><rect x="30" y="66" width="140" height="70" rx="24" fill="#cbd5e1" stroke="#64748b" stroke-width="4"/><rect x="38" y="74" width="124" height="54" rx="18" fill="#e2e8f0"/><text x="100" y="106" font-size="14" font-family="sans-serif" font-weight="bold" fill="#475569" text-anchor="middle">OCULUS</text></svg>' },
    { id: 'psvr2', name: 'PlayStation VR2', price: 2400, cpc: 35, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><path d="M20 75 Q100 40 180 75" fill="none" stroke="#0f172a" stroke-width="12"/><rect x="26" y="64" width="148" height="72" rx="28" fill="#ffffff" stroke="#1e293b" stroke-width="4"/><rect x="36" y="74" width="128" height="52" rx="22" fill="#0f172a"/><circle cx="48" cy="84" r="5" fill="#38bdf8"/><circle cx="152" cy="84" r="5" fill="#38bdf8"/><circle cx="48" cy="116" r="5" fill="#38bdf8"/><circle cx="152" cy="116" r="5" fill="#38bdf8"/></svg>' },
    { id: 'quest2', name: 'Meta Quest 2', price: 8500, cpc: 95, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><path d="M22 85 Q100 50 178 85" fill="none" stroke="#cbd5e1" stroke-width="10"/><rect x="28" y="64" width="144" height="74" rx="26" fill="#ffffff" stroke="#94a3b8" stroke-width="4"/><circle cx="44" cy="78" r="5" fill="#0f172a"/><circle cx="156" cy="78" r="5" fill="#0f172a"/><circle cx="44" cy="122" r="5" fill="#0f172a"/><circle cx="156" cy="122" r="5" fill="#0f172a"/><path d="M88 100 C88 92 98 92 100 100 C102 108 112 108 112 100 C112 92 102 92 100 100 C98 108 88 108 88 100 Z" fill="none" stroke="#0082fb" stroke-width="3"/></svg>' },
    { id: 'quest3', name: 'Meta Quest 3', price: 28000, cpc: 260, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><path d="M22 85 Q100 48 178 85" fill="none" stroke="#cbd5e1" stroke-width="10"/><rect x="26" y="66" width="148" height="68" rx="24" fill="#f8fafc" stroke="#64748b" stroke-width="4"/><rect x="52" y="82" width="18" height="36" rx="9" fill="#0f172a"/><rect x="91" y="82" width="18" height="36" rx="9" fill="#0f172a"/><rect x="130" y="82" width="18" height="36" rx="9" fill="#0f172a"/><circle cx="61" cy="92" r="4" fill="#38bdf8"/><circle cx="139" cy="92" r="4" fill="#38bdf8"/></svg>' },
    { id: 'index', name: 'Valve Index', price: 95000, cpc: 720, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><path d="M22 85 Q100 45 178 85" fill="none" stroke="#0f172a" stroke-width="11"/><rect x="26" y="64" width="148" height="74" rx="22" fill="#1e293b" stroke="#0f172a" stroke-width="4"/><rect x="36" y="74" width="128" height="54" rx="16" fill="#090d16"/><circle cx="65" cy="101" r="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><circle cx="135" cy="101" r="10" fill="#1e293b" stroke="#38bdf8" stroke-width="2"/><path d="M92 74 L92 128 M108 74 L108 128" stroke="#38bdf8" stroke-width="2.5"/></svg>' },
    { id: 'vivepro2', name: 'HTC Vive Pro 2', price: 320000, cpc: 1950, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><path d="M22 82 Q100 45 178 82" fill="none" stroke="#1e1b4b" stroke-width="11"/><rect x="26" y="64" width="148" height="74" rx="22" fill="#1e3a8a" stroke="#172554" stroke-width="4"/><circle cx="66" cy="101" r="12" fill="#0f172a" stroke="#60a5fa" stroke-width="2.5"/><circle cx="134" cy="101" r="12" fill="#0f172a" stroke="#60a5fa" stroke-width="2.5"/><polygon points="100,76 112,96 88,96" fill="none" stroke="#93c5fd" stroke-width="2.5"/></svg>' },
    { id: 'bigscreen', name: 'Bigscreen Beyond', price: 1100000, cpc: 5400, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><path d="M26 95 Q100 72 174 95" fill="none" stroke="#18181b" stroke-width="8"/><rect x="36" y="76" width="128" height="48" rx="20" fill="#09090b" stroke="#3f3f46" stroke-width="3"/><rect x="44" y="82" width="112" height="36" rx="15" fill="#18181b"/><path d="M50 88 L150 88" stroke="#a855f7" stroke-width="2.5" opacity="0.8"/></svg>' },
    { id: 'varjo', name: 'Varjo XR-4', price: 3800000, cpc: 14500, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><path d="M20 80 Q100 42 180 80" fill="none" stroke="#09090b" stroke-width="12"/><rect x="24" y="62" width="152" height="78" rx="18" fill="#18181b" stroke="#52525b" stroke-width="4"/><circle cx="68" cy="101" r="15" fill="#09090b" stroke="#f59e0b" stroke-width="3"/><circle cx="132" cy="101" r="15" fill="#09090b" stroke="#f59e0b" stroke-width="3"/><circle cx="68" cy="101" r="6" fill="#fbbf24"/><circle cx="132" cy="101" r="6" fill="#fbbf24"/></svg>' },
    { id: 'visionpro', name: 'Apple Vision Pro', price: 12500000, cpc: 42000, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><defs><linearGradient id="vpGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#020617"/><stop offset="50%" stop-color="#1e293b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><path d="M20 92 Q100 58 180 92" fill="none" stroke="#f97316" stroke-width="11"/><rect x="26" y="66" width="148" height="68" rx="32" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/><rect x="31" y="70" width="138" height="60" rx="28" fill="url(#vpGlass)"/><path d="M45 80 Q100 72 155 80" fill="none" stroke="#38bdf8" stroke-width="3" opacity="0.75"/></svg>' },
    { id: 'neural', name: 'Neural VR X-9000', price: 45000000, cpc: 125000, svg: '<svg viewBox="0 0 200 200" width="195" height="195"><circle cx="100" cy="100" r="72" fill="none" stroke="#06b6d4" stroke-width="3" stroke-dasharray="10 6"/><rect x="28" y="66" width="144" height="68" rx="30" fill="#090d16" stroke="#22d3ee" stroke-width="4"/><path d="M44 100 L78 100 L90 82 L110 118 L122 100 L156 100" fill="none" stroke="#38bdf8" stroke-width="4"/></svg>' }
  ];

  const AUTOCLICKERS = [
    { id: 'ac1', name: 'Мини-скрипт кликов', baseCost: 50, cps: 1 },
    { id: 'ac2', name: 'VR-контроллер на резинках', baseCost: 250, cps: 5 },
    { id: 'ac3', name: 'Базовая станция SteamVR', baseCost: 1200, cps: 22 },
    { id: 'ac4', name: 'Авто-ферма Quest 2', baseCost: 5500, cps: 90 },
    { id: 'ac5', name: 'Бот-фармер в Gorilla Tag', baseCost: 24000, cps: 360 },
    { id: 'ac6', name: 'ИИ-тестировщик Meta Lab', baseCost: 110000, cps: 1400 },
    { id: 'ac7', name: 'Облачный VR-сервер', baseCost: 480000, cps: 5500 },
    { id: 'ac8', name: 'Квантовый рендер-кластер', baseCost: 2100000, cps: 21000 },
    { id: 'ac9', name: 'Нейросеть Метавселенной', baseCost: 9500000, cps: 82000 },
    { id: 'ac10', name: 'Симуляция реальности', baseCost: 42000000, cps: 320000 }
  ];

  const UPGRADES = [
    { id: 'u1', name: 'Улучшенные линзы', desc: '+100% к доходу за клик', cost: 200, mult: 2 },
    { id: 'u2', name: 'Кабель Oculus Link', desc: 'Автокликеры работают в 2 раза быстрее', cost: 1000, cpsMult: 2 },
    { id: 'u3', name: 'Трекинг пальцев Hand Tracking', desc: '+100% к доходу за клик', cost: 4500, mult: 2 },
    { id: 'u4', name: 'Аккумулятор Elite Strap', desc: 'Офлайн-доход увеличивается в 2 раза', cost: 18000, offlineMult: 2 },
    { id: 'u5', name: '120 Гц дисплей', desc: '+100% к доходу за клик', cost: 75000, mult: 2 },
    { id: 'u6', name: 'Беспроводной Wi-Fi 6E роутер', desc: 'Автокликеры работают в 2 раза быстрее', cost: 300000, cpsMult: 2 },
    { id: 'u7', name: 'Отслеживание глаз Eye Tracking', desc: '+150% к доходу за клик', cost: 1200000, mult: 2.5 },
    { id: 'u8', name: 'Тактильный костюм bHaptics', desc: 'Автокликеры работают в 2.5 раза быстрее', cost: 5000000, cpsMult: 2.5 },
    { id: 'u9', name: 'Микро-OLED матрицы 8K', desc: 'Доход за клик x3', cost: 20000000, mult: 3 },
    { id: 'u10', name: 'Прямой нейроинтерфейс', desc: 'Весь доход (клики и авто) x3', cost: 85000000, mult: 3, cpsMult: 3 }
  ];

  const QUESTS = [
    { id: 'q1', name: 'Первые шаги в VR', desc: 'Сделай 50 кликов по гарнитуре', target: 50, type: 'clicks', reward: 100 },
    { id: 'q2', name: 'Коллекционер', desc: 'Купи 3 разных VR-шлема', target: 3, type: 'headsets', reward: 1500 },
    { id: 'q3', name: 'Охотник в лесу', desc: 'Осаль 5 ботов или игроков в Gorilla Tag', target: 5, type: 'tags', reward: 5000 },
    { id: 'q4', name: 'Магнат VR', desc: 'Накопи $50,000 на балансе', target: 50000, type: 'money', reward: 25000 }
  ];

  let state = {
    money: 0,
    totalClicks: 0,
    tags: 0,
    ownedHeadsets: ['cardboard'],
    equippedHeadset: 'cardboard',
    autoclickers: {},
    purchasedUpgrades: [],
    claimedQuests: [],
    autoEnabled: true,
    soundEnabled: true,
    lastSave: Date.now()
  };

  function fmt(n) {
    n = Math.floor(n || 0);
    if (n >= 1e12) return (n / 1e12).toFixed(2) + 'T';
    if (n >= 1e9) return (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return n.toLocaleString('en-US');
    return String(n);
  }

  function loadGame() {
    const keys = ['vrClickerSave_v10', 'vrClickerSave_v9', 'vrClickerSave_v8', 'vrClickerSave_v7', 'vrClickerSave_v6', 'vrClickerSave_v5', 'vrClickerSave_v4'];
    for (const k of keys) {
      try {
        const raw = localStorage.getItem(k);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            state = Object.assign(state, parsed);
            if (!Array.isArray(state.ownedHeadsets) || !state.ownedHeadsets.length) state.ownedHeadsets = ['cardboard'];
            if (!state.equippedHeadset) state.equippedHeadset = state.ownedHeadsets[state.ownedHeadsets.length - 1];
            if (!state.autoclickers) state.autoclickers = {};
            if (!Array.isArray(state.purchasedUpgrades)) state.purchasedUpgrades = [];
            if (!Array.isArray(state.claimedQuests)) state.claimedQuests = [];
            break;
          }
        }
      } catch (e) {}
    }
  }

  function saveGame() {
    state.lastSave = Date.now();
    try {
      localStorage.setItem('vrClickerSave_v10', JSON.stringify(state));
    } catch (e) {}
  }

  function getClickPower() {
    const hs = HEADSETS.find(h => h.id === state.equippedHeadset) || HEADSETS[0];
    let power = hs.cpc || 1;
    for (const uid of state.purchasedUpgrades) {
      const up = UPGRADES.find(u => u.id === uid);
      if (up && up.mult) power *= up.mult;
    }
    return Math.max(1, Math.floor(power));
  }

  function getCPS() {
    let cps = 0;
    for (const ac of AUTOCLICKERS) {
      const count = state.autoclickers[ac.id] || 0;
      cps += count * ac.cps;
    }
    for (const uid of state.purchasedUpgrades) {
      const up = UPGRADES.find(u => u.id === uid);
      if (up && up.cpsMult) cps *= up.cpsMult;
    }
    return Math.floor(cps);
  }

  function showGameModal(title, text, rewardText, btnText, onClose) {
    const old = document.getElementById('vr-custom-modal');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = 'vr-custom-modal';
    wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99999;font-family:system-ui,-apple-system,sans-serif;';
    wrap.innerHTML = `
      <div style="background:#fff;border:2px solid #0082fb;border-radius:20px;padding:24px 28px;max-width:380px;width:90%;text-align:center;box-shadow:0 20px 50px rgba(0,130,251,0.25);">
        <div style="font-size:20px;font-weight:800;color:#0f172a;margin-bottom:8px;">${title}</div>
        <div style="font-size:14px;color:#475569;margin-bottom:14px;line-height:1.45;">${text}</div>
        ${rewardText ? `<div style="background:#ecfdf5;border:1px solid #10b981;color:#047857;font-size:22px;font-weight:800;padding:10px;border-radius:12px;margin-bottom:16px;">${rewardText}</div>` : ''}
        <button id="vr-modal-ok" style="background:#0082fb;color:#fff;border:none;border-radius:12px;padding:11px 24px;font-size:15px;font-weight:700;cursor:pointer;width:100%;">${btnText || 'Отлично!'}</button>
      </div>
    `;
    document.body.appendChild(wrap);
    document.getElementById('vr-modal-ok').onclick = () => {
      wrap.remove();
      if (typeof onClose === 'function') onClose();
    };
  }

  function updateHeader() {
    const moneyEl = document.getElementById('money-display') || document.getElementById('money');
    const cpcEl = document.getElementById('cpc-display') || document.getElementById('cpc');
    const cpsEl = document.getElementById('cps-display') || document.getElementById('cps');
    const tagsEl = document.getElementById('tags-display') || document.getElementById('tags');
    const clickHint = document.getElementById('click-hint') || document.querySelector('.click-hint');

    const cpc = getClickPower();
    const cps = state.autoEnabled ? getCPS() : 0;

    if (moneyEl) moneyEl.textContent = '$' + fmt(state.money);
    if (cpcEl) cpcEl.textContent = '$' + fmt(cpc);
    if (cpsEl) cpsEl.textContent = '$' + fmt(cps);
    if (tagsEl) tagsEl.textContent = fmt(state.tags);
    if (clickHint) clickHint.textContent = 'Нажми по VR-гарнитуре: +$' + fmt(cpc);
  }

  function renderEquippedHeadset() {
    const hs = HEADSETS.find(h => h.id === state.equippedHeadset) || HEADSETS[0];
    const nameEl = document.getElementById('current-headset-name') || document.getElementById('headset-name') || document.querySelector('.headset-title');
    const visualEl = document.getElementById('headset-visual') || document.getElementById('click-target') || document.querySelector('.click-circle');
    if (nameEl) nameEl.textContent = hs.name;
    if (visualEl) {
      visualEl.style.display = 'flex';
      visualEl.style.alignItems = 'center';
      visualEl.style.justifyContent = 'center';
      visualEl.innerHTML = hs.svg;
    }
  }

  let currentTab = 'headsets';

  function renderShop() {
    const list = document.getElementById('shop-list') || document.getElementById('tab-content') || document.querySelector('.shop-items');
    if (!list) return;

    if (currentTab === 'gtag' && window.GTagUpgrades && typeof window.GTagUpgrades.renderTab === 'function') {
      window.GTagUpgrades.renderTab(list, state, saveGame, updateHeader);
      return;
    }

    if (currentTab === 'multiplayer') {
      const code = (window.GTagMultiplayer && window.GTagMultiplayer.roomCode) ? window.GTagMultiplayer.roomCode : 'FOREST-1';
      list.innerHTML = `
        <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:16px;margin-bottom:12px;">
          <div style="font-weight:800;font-size:15px;color:#0f172a;margin-bottom:6px;">🌐 Онлайн-комната Gorilla Tag</div>
          <div style="font-size:13px;color:#475569;margin-bottom:10px;">Передай этот код другу, чтобы бегать вместе на одной карте:</div>
          <input id="mp-room-input" value="${code}" style="width:100%;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-weight:700;text-align:center;margin-bottom:10px;box-sizing:border-box;" />
          <button id="mp-join-btn" style="width:100%;background:#0082fb;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:700;cursor:pointer;">Подключиться и войти в 3D</button>
        </div>
      `;
      const btn = document.getElementById('mp-join-btn');
      if (btn) {
        btn.onclick = () => {
          const val = (document.getElementById('mp-room-input').value || 'FOREST-1').trim();
          if (window.GTagMultiplayer && typeof window.GTagMultiplayer.joinRoom === 'function') {
            window.GTagMultiplayer.joinRoom(val);
          }
          launchGorillaTag();
        };
      }
      return;
    }

    let html = '';
    if (currentTab === 'headsets') {
      for (const hs of HEADSETS) {
        const owned = state.ownedHeadsets.includes(hs.id);
        const equipped = state.equippedHeadset === hs.id;
        const canBuy = state.money >= hs.price;
        let btnHtml = '';
        if (equipped) {
          btnHtml = `<button disabled style="background:#10b981;color:#fff;border:none;border-radius:10px;padding:8px 16px;font-weight:700;min-width:96px;">Надето</button>`;
        } else if (owned) {
          btnHtml = `<button data-equip="${hs.id}" style="background:#0082fb;color:#fff;border:none;border-radius:10px;padding:8px 16px;font-weight:700;cursor:pointer;min-width:96px;">Надеть</button>`;
        } else {
          btnHtml = `<button data-buy-hs="${hs.id}" style="background:${canBuy ? '#0082fb' : '#cbd5e1'};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;cursor:${canBuy ? 'pointer' : 'not-allowed'};min-width:96px;">$${fmt(hs.price)}</button>`;
        }
        html += `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid ${equipped ? '#10b981' : '#e2e8f0'};border-radius:14px;padding:10px 14px;margin-bottom:10px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:44px;height:44px;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:10px;border:1px solid #e2e8f0;">${hs.svg.replace('width="195" height="195"', 'width="36" height="36"')}</div>
              <div>
                <div style="font-weight:700;font-size:14px;color:#0f172a;">${hs.name}</div>
                <div style="font-size:12px;color:#64748b;">Доход за клик: $${fmt(hs.cpc)}</div>
              </div>
            </div>
            ${btnHtml}
          </div>
        `;
      }
    } else if (currentTab === 'autoclicker') {
      for (const ac of AUTOCLICKERS) {
        const count = state.autoclickers[ac.id] || 0;
        const cost = Math.floor(ac.baseCost * Math.pow(1.18, count));
        const canBuy = state.money >= cost;
        html += `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:10px 14px;margin-bottom:10px;">
            <div>
              <div style="font-weight:700;font-size:14px;color:#0f172a;">${ac.name} <span style="color:#0082fb;">(ур. ${count})</span></div>
              <div style="font-size:12px;color:#64748b;">+$${fmt(ac.cps)} / сек</div>
            </div>
            <button data-buy-ac="${ac.id}" style="background:${canBuy ? '#0082fb' : '#cbd5e1'};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;cursor:${canBuy ? 'pointer' : 'not-allowed'};min-width:96px;">$${fmt(cost)}</button>
          </div>
        `;
      }
    } else if (currentTab === 'upgrades') {
      for (const up of UPGRADES) {
        const bought = state.purchasedUpgrades.includes(up.id);
        const canBuy = !bought && state.money >= up.cost;
        html += `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid ${bought ? '#10b981' : '#e2e8f0'};border-radius:14px;padding:10px 14px;margin-bottom:10px;">
            <div style="padding-right:10px;">
              <div style="font-weight:700;font-size:14px;color:#0f172a;">${up.name}</div>
              <div style="font-size:12px;color:#64748b;">${up.desc}</div>
            </div>
            ${bought
              ? `<button disabled style="background:#10b981;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;min-width:96px;">Куплено</button>`
              : `<button data-buy-up="${up.id}" style="background:${canBuy ? '#0082fb' : '#cbd5e1'};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;cursor:${canBuy ? 'pointer' : 'not-allowed'};min-width:96px;">$${fmt(up.cost)}</button>`
            }
          </div>
        `;
      }
    } else if (currentTab === 'quests') {
      for (const q of QUESTS) {
        const claimed = state.claimedQuests.includes(q.id);
        let cur = 0;
        if (q.type === 'clicks') cur = state.totalClicks;
        if (q.type === 'headsets') cur = state.ownedHeadsets.length;
        if (q.type === 'tags') cur = state.tags;
        if (q.type === 'money') cur = state.money;
        const done = cur >= q.target;
        html += `
          <div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid ${claimed ? '#10b981' : '#e2e8f0'};border-radius:14px;padding:10px 14px;margin-bottom:10px;">
            <div style="padding-right:10px;">
              <div style="font-weight:700;font-size:14px;color:#0f172a;">${q.name}</div>
              <div style="font-size:12px;color:#64748b;">${q.desc} (${fmt(Math.min(cur, q.target))}/${fmt(q.target)})</div>
            </div>
            ${claimed
              ? `<button disabled style="background:#10b981;color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;min-width:96px;">Получено</button>`
              : `<button data-claim-q="${q.id}" style="background:${done ? '#f59e0b' : '#cbd5e1'};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;cursor:${done ? 'pointer' : 'not-allowed'};min-width:96px;">+$${fmt(q.reward)}</button>`
            }
          </div>
        `;
      }
    }

    list.innerHTML = html;

    list.querySelectorAll('[data-buy-hs]').forEach(btn => {
      btn.onclick = () => {
        const hs = HEADSETS.find(h => h.id === btn.getAttribute('data-buy-hs'));
        if (hs && state.money >= hs.price && !state.ownedHeadsets.includes(hs.id)) {
          state.money -= hs.price;
          state.ownedHeadsets.push(hs.id);
          state.equippedHeadset = hs.id;
          saveGame();
          updateHeader();
          renderEquippedHeadset();
          renderShop();
        }
      };
    });

    list.querySelectorAll('[data-equip]').forEach(btn => {
      btn.onclick = () => {
        state.equippedHeadset = btn.getAttribute('data-equip');
        saveGame();
        updateHeader();
        renderEquippedHeadset();
        renderShop();
      };
    });

    list.querySelectorAll('[data-buy-ac]').forEach(btn => {
      btn.onclick = () => {
        const ac = AUTOCLICKERS.find(a => a.id === btn.getAttribute('data-buy-ac'));
        if (!ac) return;
        const count = state.autoclickers[ac.id] || 0;
        const cost = Math.floor(ac.baseCost * Math.pow(1.18, count));
        if (state.money >= cost) {
          state.money -= cost;
          state.autoclickers[ac.id] = count + 1;
          saveGame();
          updateHeader();
          renderShop();
        }
      };
    });

    list.querySelectorAll('[data-buy-up]').forEach(btn => {
      btn.onclick = () => {
        const up = UPGRADES.find(u => u.id === btn.getAttribute('data-buy-up'));
        if (up && !state.purchasedUpgrades.includes(up.id) && state.money >= up.cost) {
          state.money -= up.cost;
          state.purchasedUpgrades.push(up.id);
          saveGame();
          updateHeader();
          renderShop();
        }
      };
    });

    list.querySelectorAll('[data-claim-q]').forEach(btn => {
      btn.onclick = () => {
        const q = QUESTS.find(item => item.id === btn.getAttribute('data-claim-q'));
        if (!q || state.claimedQuests.includes(q.id)) return;
        state.money += q.reward;
        state.claimedQuests.push(q.id);
        saveGame();
        updateHeader();
        renderShop();
      };
    });
  }

  function launchGorillaTag() {
    const overlay = document.getElementById('gtag-overlay') || document.getElementById('gorilla-overlay') || document.getElementById('three-overlay');
    if (overlay) {
      overlay.style.display = 'block';
    }
    const stats = (window.GTagUpgrades && typeof window.GTagUpgrades.getStats === 'function')
      ? window.GTagUpgrades.getStats()
      : { speed: 17, jump: 14, climb: 11, reach: 4.8, tagBonus: 100, hat: 'none' };

    if (window.GTagGame && typeof window.GTagGame.start === 'function') {
      window.GTagGame.start({
        stats: stats,
        onTag: (reward) => {
          const totalReward = (reward || 100) + (stats.tagBonus || 0);
          state.money += totalReward;
          state.tags += 1;
          saveGame();
          updateHeader();
        },
        onExit: () => {
          if (overlay) overlay.style.display = 'none';
          updateHeader();
          renderShop();
        }
      });
    } else if (typeof window.startGorillaTag === 'function') {
      window.startGorillaTag();
    } else {
      showGameModal('🦍 Gorilla Tag (3D)', '3D-модуль загружается. Подожди 2 секунды и нажми кнопку снова!', '', 'Понятно');
    }
  }

  function setupUI() {
    const clickCircle = document.getElementById('click-target') || document.getElementById('headset-visual') || document.querySelector('.click-circle');
    if (clickCircle) {
      clickCircle.style.cursor = 'pointer';
      clickCircle.onclick = (e) => {
        const gain = getClickPower();
        state.money += gain;
        state.totalClicks += 1;
        updateHeader();
        const floater = document.createElement('div');
        floater.textContent = '+$' + fmt(gain);
        floater.style.cssText = `position:fixed;left:${(e.clientX || 400)}px;top:${(e.clientY || 350) - 10}px;color:#0082fb;font-weight:800;font-size:18px;pointer-events:none;z-index:9999;transition:all 0.65s ease-out;`;
        document.body.appendChild(floater);
        requestAnimationFrame(() => {
          floater.style.transform = 'translateY(-48px)';
          floater.style.opacity = '0';
        });
        setTimeout(() => floater.remove(), 660);
      };
    }

    const playBtn = document.getElementById('play-gtag-btn') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Gorilla Tag'));
    if (playBtn) {
      playBtn.onclick = launchGorillaTag;
    }

    const autoBtn = document.getElementById('toggle-auto-btn') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Автокликер'));
    if (autoBtn) {
      autoBtn.textContent = '⚡ Автокликер: ' + (state.autoEnabled ? 'ВКЛ' : 'ВЫКЛ');
      autoBtn.onclick = () => {
        state.autoEnabled = !state.autoEnabled;
        autoBtn.textContent = '⚡ Автокликер: ' + (state.autoEnabled ? 'ВКЛ' : 'ВЫКЛ');
        updateHeader();
        saveGame();
      };
    }

    const tabBar = document.querySelector('.shop-tabs') || document.getElementById('shop-tabs');
    if (tabBar && !document.getElementById('tab-btn-gtag')) {
      const gtagTabBtn = document.createElement('button');
      gtagTabBtn.id = 'tab-btn-gtag';
      gtagTabBtn.className = 'tab-btn';
      gtagTabBtn.setAttribute('data-tab', 'gtag');
      gtagTabBtn.textContent = '🦍 ГТаг';
      tabBar.appendChild(gtagTabBtn);
    }

    document.querySelectorAll('[data-tab], .tab-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('[data-tab], .tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const t = btn.getAttribute('data-tab') || '';
        const txt = btn.textContent.toLowerCase();
        if (t) currentTab = t;
        else if (txt.includes('шлем')) currentTab = 'headsets';
        else if (txt.includes('авто')) currentTab = 'autoclicker';
        else if (txt.includes('улучш')) currentTab = 'upgrades';
        else if (txt.includes('задан')) currentTab = 'quests';
        else if (txt.includes('гтаг')) currentTab = 'gtag';
        else if (txt.includes('multi')) currentTab = 'multiplayer';
        renderShop();
      };
    });

    const settingsBtn = document.getElementById('settings-btn') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Настройки'));
    if (settingsBtn) {
      settingsBtn.onclick = () => {
        showGameModal(
          '⚙️ Настройки VR Clicker',
          'Версия игры: 1.0 • Автосохранение активно.<br>Нажми ниже, чтобы проверить обновления с сервера.',
          '',
          '🔄 Проверить обновления',
          () => {
            if (window.VRUpdater && typeof window.VRUpdater.check === 'function') {
              window.VRUpdater.check(true);
            } else {
              showGameModal('✅ Актуальная версия', 'У тебя установлена новейшая версия игры!', '', 'Закрыть');
            }
          }
        );
      };
    }
  }

  function startApp() {
    loadGame();
    setupUI();
    renderEquippedHeadset();
    updateHeader();
    renderShop();

    const now = Date.now();
    const offlineSec = Math.min(86400, Math.floor((now - (state.lastSave || now)) / 1000));
    const cps = getCPS();
    let offlineEarn = 0;
    if (offlineSec > 10 && cps > 0) {
      let mult = 0.5;
      if (state.purchasedUpgrades.includes('u4')) mult = 1.0;
      offlineEarn = Math.floor(offlineSec * cps * mult);
      if (offlineEarn > 0) {
        state.money += offlineEarn;
        saveGame();
        updateHeader();
      }
    }

    const showOfflinePopup = () => {
      if (offlineEarn > 0) {
        showGameModal(
          '👋 С возвращением в Meta Store!',
          `Пока тебя не было (${Math.floor(offlineSec / 60)} мин.), твои автокликеры принесли доход:`,
          '+$' + fmt(offlineEarn),
          'Забрать награду'
        );
      }
    };

    if (window.VRUpdater && typeof window.VRUpdater.check === 'function') {
      window.VRUpdater.check(false, showOfflinePopup);
    } else {
      showOfflinePopup();
    }

    setInterval(() => {
      if (state.autoEnabled) {
        const gain = getCPS();
        if (gain > 0) {
          state.money += gain;
          updateHeader();
        }
      }
    }, 1000);

    setInterval(saveGame, 10000);
    window.addEventListener('beforeunload', saveGame);
  }

  window.init = startApp;
  window.VRClickerApp = { start: startApp, state, saveGame, launchGorillaTag };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', startApp);
  } else {
    startApp();
  }
})();
