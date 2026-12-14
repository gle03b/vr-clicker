(function() {
  if (window.__VR_CLICKER_STARTED__) return;
  window.__VR_CLICKER_STARTED__ = true;

  const MAIN_SAVE_KEY = 'vrClickerSave_main';
  const OLD_KEYS = [
    'vrClickerSave_v10', 'vrClickerSave_v9', 'vrClickerSave_v8',
    'vrClickerSave_v7', 'vrClickerSave_v6', 'vrClickerSave_v5',
    'vrClickerSave_v4', 'vrClickerSave_v3', 'vrClickerSave_v2',
    'vrClickerSave_v1', 'vrClickerSave'
  ];

  const DEFAULT_HEADSETS = [
    {
      id: 0, name: 'Google Cardboard', cost: 0, cpc: 1, desc: 'Картонный стартовый VR',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><defs><linearGradient id="cbGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#d8a878"/><stop offset="100%" stop-color="#a87648"/></linearGradient></defs><rect x="24" y="62" width="152" height="84" rx="12" fill="url(#cbGrad)" stroke="#7a502c" stroke-width="4"/><path d="M84 146 L100 124 L116 146 Z" fill="#6b4222"/><circle cx="66" cy="102" r="22" fill="#1b263b" stroke="#5c3a1d" stroke-width="4"/><circle cx="134" cy="102" r="22" fill="#1b263b" stroke="#5c3a1d" stroke-width="4"/><circle cx="60" cy="96" r="6" fill="#4cc9f0" opacity="0.6"/><circle cx="128" cy="96" r="6" fill="#4cc9f0" opacity="0.6"/><rect x="88" y="62" width="24" height="16" rx="4" fill="#8b5e34"/></svg>`
    },
    {
      id: 1, name: 'Samsung Gear VR', cost: 180, cpc: 4, desc: 'Мобильный VR-шлем',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><path d="M26 78 Q100 54 174 78" fill="none" stroke="#222" stroke-width="12" stroke-linecap="round"/><rect x="24" y="66" width="152" height="78" rx="22" fill="#f8f9fa" stroke="#ced4da" stroke-width="4"/><rect x="34" y="74" width="132" height="62" rx="16" fill="#161a1d"/><circle cx="152" cy="105" r="9" fill="#343a40" stroke="#6c757d" stroke-width="2"/><rect x="85" y="136" width="30" height="10" rx="5" fill="#adb5bd"/></svg>`
    },
    {
      id: 2, name: 'Oculus Go', cost: 1200, cpc: 15, desc: 'Первый автономный VR',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><path d="M24 85 Q100 45 176 85" fill="none" stroke="#adb5bd" stroke-width="10"/><rect x="26" y="68" width="148" height="76" rx="24" fill="#e9ecef" stroke="#adb5bd" stroke-width="4"/><rect x="34" y="75" width="132" height="62" rx="18" fill="#ced4da"/><circle cx="100" cy="106" r="4" fill="#0082fb"/></svg>`
    },
    {
      id: 3, name: 'PlayStation VR2', cost: 9500, cpc: 65, desc: 'OLED 4K HDR и трекинг глаз',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><ellipse cx="100" cy="70" rx="76" ry="20" fill="#f8f9fa" stroke="#dee2e6" stroke-width="4"/><rect x="24" y="72" width="152" height="72" rx="30" fill="#ffffff" stroke="#ced4da" stroke-width="4"/><rect x="34" y="82" width="132" height="52" rx="22" fill="#111418"/><path d="M36 90 Q100 82 164 90" fill="none" stroke="#00a8ff" stroke-width="3"/><circle cx="48" cy="96" r="5" fill="#2b303a"/><circle cx="152" cy="96" r="5" fill="#2b303a"/></svg>`
    },
    {
      id: 4, name: 'Meta Quest 2', cost: 75000, cpc: 320, desc: 'Легендарный белый шлем',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><path d="M22 86 Q100 42 178 86" fill="none" stroke="#dee2e6" stroke-width="11"/><rect x="24" y="66" width="152" height="78" rx="26" fill="#ffffff" stroke="#d0d7de" stroke-width="4"/><circle cx="44" cy="84" r="6" fill="#1f2328"/><circle cx="156" cy="84" r="6" fill="#1f2328"/><circle cx="44" cy="128" r="6" fill="#1f2328"/><circle cx="156" cy="128" r="6" fill="#1f2328"/><path d="M94 94 C90 94 88 97 88 100 C88 103 90 106 94 106 C97 106 99 103 100 100 C101 103 103 106 106 106 C110 106 112 103 112 100 C112 97 110 94 106 94 C103 94 101 97 100 100 C99 97 97 94 94 94 Z" fill="none" stroke="#0082fb" stroke-width="3"/></svg>`
    },
    {
      id: 5, name: 'Meta Quest 3', cost: 650000, cpc: 1800, desc: 'Цветная смешанная реальность',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><path d="M22 88 Q100 42 178 88" fill="none" stroke="#ced4da" stroke-width="11"/><rect x="24" y="68" width="152" height="72" rx="24" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/><rect x="52" y="84" width="18" height="40" rx="9" fill="#111827"/><rect x="91" y="84" width="18" height="40" rx="9" fill="#111827"/><rect x="130" y="84" width="18" height="40" rx="9" fill="#111827"/><circle cx="61" cy="95" r="4" fill="#38bdf8"/><circle cx="139" cy="95" r="4" fill="#38bdf8"/><circle cx="100" cy="104" r="4" fill="#94a3b8"/></svg>`
    },
    {
      id: 6, name: 'Valve Index', cost: 6000000, cpc: 11000, desc: '144 Гц и точный трекинг',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><path d="M22 86 Q100 38 178 86" fill="none" stroke="#1e293b" stroke-width="12"/><rect x="24" y="66" width="152" height="78" rx="22" fill="#0f172a" stroke="#334155" stroke-width="4"/><rect x="34" y="76" width="132" height="58" rx="16" fill="#1e293b"/><circle cx="66" cy="105" r="14" fill="#020617" stroke="#475569" stroke-width="3"/><circle cx="134" cy="105" r="14" fill="#020617" stroke="#475569" stroke-width="3"/><line x1="42" y1="84" x2="42" y2="126" stroke="#38bdf8" stroke-width="3"/><line x1="158" y1="84" x2="158" y2="126" stroke="#38bdf8" stroke-width="3"/></svg>`
    },
    {
      id: 7, name: 'HTC Vive Pro 2', cost: 55000000, cpc: 75000, desc: '5K разрешение для профи',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><rect x="24" y="66" width="152" height="78" rx="24" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="4"/><rect x="34" y="76" width="132" height="58" rx="18" fill="#172554"/><circle cx="66" cy="105" r="12" fill="#0f172a" stroke="#60a5fa" stroke-width="3"/><circle cx="134" cy="105" r="12" fill="#0f172a" stroke="#60a5fa" stroke-width="3"/><polygon points="100,84 114,116 86,116" fill="none" stroke="#93c5fd" stroke-width="3"/></svg>`
    },
    {
      id: 8, name: 'Bigscreen Beyond', cost: 500000000, cpc: 520000, desc: 'Ультралёгкий Micro-OLED VR',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><path d="M20 98 L180 98" stroke="#334155" stroke-width="8"/><rect x="34" y="78" width="132" height="52" rx="20" fill="#090d16" stroke="#475569" stroke-width="4"/><rect x="44" y="86" width="112" height="36" rx="14" fill="#1e1b4b"/><path d="M48 92 L152 92" stroke="#818cf8" stroke-width="2" opacity="0.7"/></svg>`
    },
    {
      id: 9, name: 'Varjo XR-4', cost: 4500000000, cpc: 3600000, desc: 'Ретина-четкость уровня глаза',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><rect x="22" y="64" width="156" height="80" rx="20" fill="#18181b" stroke="#52525b" stroke-width="4"/><circle cx="64" cy="104" r="18" fill="#09090b" stroke="#eab308" stroke-width="3"/><circle cx="136" cy="104" r="18" fill="#09090b" stroke="#eab308" stroke-width="3"/><circle cx="100" cy="88" r="6" fill="#ef4444"/><circle cx="100" cy="118" r="6" fill="#38bdf8"/></svg>`
    },
    {
      id: 10, name: 'Apple Vision Pro', cost: 45000000000, cpc: 25000000, desc: 'Пространственный компьютер',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><defs><linearGradient id="avpGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#38bdf8" stop-opacity="0.55"/><stop offset="50%" stop-color="#0f172a" stop-opacity="0.95"/><stop offset="100%" stop-color="#a855f7" stop-opacity="0.55"/></linearGradient></defs><path d="M22 92 Q100 44 178 92" fill="none" stroke="#e2e8f0" stroke-width="14" stroke-linecap="round"/><rect x="24" y="68" width="152" height="74" rx="34" fill="url(#avpGlass)" stroke="#cbd5e1" stroke-width="5"/><path d="M42 82 Q100 72 158 82" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.5"/><path d="M84 142 Q100 130 116 142" fill="none" stroke="#cbd5e1" stroke-width="4"/></svg>`
    },
    {
      id: 11, name: 'Neural VR X-9000', cost: 450000000000, cpc: 180000000, desc: 'Полное нейропогружение',
      svg: `<svg viewBox="0 0 200 200" width="195" height="195" style="width:195px;height:195px;display:block;margin:0 auto;pointer-events:none;"><rect x="20" y="62" width="160" height="84" rx="30" fill="#090d16" stroke="#00f5d4" stroke-width="5"/><path d="M36 104 L74 104 L88 86 L112 122 L126 104 L164 104" fill="none" stroke="#00f5d4" stroke-width="4" stroke-linecap="round"/><circle cx="100" cy="62" r="7" fill="#f72585"/></svg>`
    }
  ];

  const AUTO_ITEMS = [
    { id: 'a0', name: 'VR-блогер', baseCost: 150, cps: 2, desc: 'Снимает обзоры и приносит доход' },
    { id: 'a1', name: 'Игровой VR-клуб', baseCost: 1800, cps: 14, desc: 'Сдаёт шлемы в аренду по часам' },
    { id: 'a2', name: 'Инди VR-студия', baseCost: 22000, cps: 95, desc: 'Выпускает хиты для Meta Store' },
    { id: 'a3', name: 'Киберспорт арена', baseCost: 260000, cps: 680, desc: 'Проводит турниры по Gorilla Tag' },
    { id: 'a4', name: 'Завод линз Pancake', baseCost: 3200000, cps: 4800, desc: 'Производит оптику нового поколения' },
    { id: 'a5', name: 'Серверы метавселенной', baseCost: 40000000, cps: 34000, desc: 'Тысячи онлайн-комнат 24/7' },
    { id: 'a6', name: 'Лаборатория трекинга', baseCost: 500000000, cps: 240000, desc: 'ИИ-отслеживание движений без камер' },
    { id: 'a7', name: 'Сеть VR-парков', baseCost: 6500000000, cps: 1750000, desc: 'Арены свободного перемещения' },
    { id: 'a8', name: 'Корпорация Reality Labs', baseCost: 85000000000, cps: 13000000, desc: 'Мировой лидер VR-индустрии' },
    { id: 'a9', name: 'Орбитальная VR-станция', baseCost: 380000000000, cps: 95000000, desc: 'Виртуальная реальность в невесомости' }
  ];

  const UPGRADE_ITEMS = [
    { id: 'u0', name: 'Мягкая накладка на лицо', cost: 400, mult: 1.4, desc: 'Увеличивает доход за клик в 1.4 раза' },
    { id: 'u1', name: 'Кабель Link 5 Гбит/с', cost: 4500, mult: 1.5, desc: 'Увеличивает доход за клик в 1.5 раза' },
    { id: 'u2', name: 'Контроллеры Touch Pro', cost: 50000, mult: 1.6, desc: 'Увеличивает доход за клик в 1.6 раза' },
    { id: 'u3', name: 'Батарея Elite Strap', cost: 600000, mult: 1.7, desc: 'Увеличивает доход за клик в 1.7 раза' },
    { id: 'u4', name: 'Трекинг всего тела', cost: 7500000, mult: 1.8, desc: 'Увеличивает доход за клик в 1.8 раза' },
    { id: 'u5', name: 'Тактильный VR-костюм', cost: 90000000, mult: 2.0, desc: 'Удваивает доход за каждый клик' },
    { id: 'u6', name: 'Беговая VR-дорожка', cost: 1100000000, mult: 2.0, desc: 'Удваивает доход за каждый клик' },
    { id: 'u7', name: 'Квантовый VR-чип', cost: 14000000000, mult: 2.2, desc: 'Увеличивает доход за клик в 2.2 раза' },
    { id: 'u8', name: 'Голографический проектор', cost: 160000000000, mult: 2.5, desc: 'Увеличивает доход за клик в 2.5 раза' },
    { id: 'u9', name: 'Симуляция реальности', cost: 900000000000, mult: 3.0, desc: 'Утраивает доход за каждый клик' }
  ];

  const GTAG_PERKS = [
    { id: 'speed', name: '👟 Скорость бега', baseCost: 1500, max: 10, desc: 'Быстрее бег по лесу (+1.2 к скорости)' },
    { id: 'jump', name: '🦘 Сила прыжка', baseCost: 2200, max: 10, desc: 'Выше прыжки на ветки (+1.0 к прыжку)' },
    { id: 'climb', name: '🧗 Мастер скалолазания', baseCost: 3000, max: 10, desc: 'Быстрее подъём по стенам и деревьям' },
    { id: 'reach', name: '🦍 Длинные руки', baseCost: 4500, max: 8, desc: 'Дальше дистанция тага игроков и ботов' },
    { id: 'tagBonus', name: '💰 Бонус за таг', baseCost: 5000, max: 15, desc: '+$150 за каждый таг в 3D-режиме' }
  ];

  const GTAG_HATS = [
    { id: 'none', name: 'Без шапки', cost: 0, icon: '🐵' },
    { id: 'propeller', name: 'Кепка с пропеллером', cost: 3500, icon: '🧢' },
    { id: 'tophat', name: 'Чёрный цилиндр', cost: 12000, icon: '🎩' },
    { id: 'cowboy', name: 'Ковбойская шляпа', cost: 45000, icon: '🤠' },
    { id: 'vr_headset', name: 'VR-шлем на гориллу', cost: 180000, icon: '🥽' },
    { id: 'crown', name: 'Золотая корона', cost: 750000, icon: '👑' }
  ];

  const QUEST_POOL = [
    { type: 'clicks', title: 'Разминка пальцев', target: 40, baseReward: 350, desc: 'Сделай 40 кликов по VR-гарнитуре' },
    { type: 'clicks', title: 'Марафон кликов', target: 150, baseReward: 1400, desc: 'Сделай 150 кликов по VR-гарнитуре' },
    { type: 'clicks', title: 'Турбо-режим', target: 350, baseReward: 3800, desc: 'Сделай 350 кликов по VR-гарнитуре' },
    { type: 'auto', title: 'Расширение бизнеса', target: 2, baseReward: 1200, desc: 'Купи 2 любых автокликера' },
    { type: 'auto', title: 'Владелец сети', target: 5, baseReward: 4200, desc: 'Купи 5 любых автокликеров' },
    { type: 'tags', title: 'Охотник в лесу', target: 3, baseReward: 2500, desc: 'Сделай 3 тага в Gorilla Tag (3D)' },
    { type: 'tags', title: 'Король поляны', target: 8, baseReward: 7500, desc: 'Сделай 8 тагов в Gorilla Tag (3D)' }
  ];

  const state = {
    money: 0,
    totalClicks: 0,
    tags: 0,
    equippedHeadset: 0,
    ownedHeadsets: [0],
    autoCounts: {},
    boughtUpgrades: [],
    gtagLevels: { speed: 0, jump: 0, climb: 0, reach: 0, tagBonus: 0 },
    ownedHats: ['none'],
    equippedHat: 'none',
    sound: true,
    autoEnabled: true,
    nickname: 'Gorilla',
    furColor: '#3a86ff',
    sensitivity: 1.0,
    fov: 80,
    activeTab: 'headsets',
    lastSaved: Date.now(),
    questsResetAt: 0,
    quests: []
  };

  function fmt(n) {
    if (!isFinite(n) || n < 0) return '0';
    if (n < 1000) return Math.floor(n).toString();
    const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
    let u = -1, val = n;
    while (val >= 1000 && u < units.length - 1) { val /= 1000; u++; }
    return val.toFixed(val >= 100 ? 1 : 2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1') + units[u];
  }

  function getClickPower() {
    const hs = DEFAULT_HEADSETS[state.equippedHeadset] || DEFAULT_HEADSETS[0];
    let power = hs.cpc || 1;
    for (const uId of state.boughtUpgrades) {
      const up = UPGRADE_ITEMS.find(x => x.id === uId);
      if (up) power *= (up.mult || 1.5);
    }
    return Math.max(1, Math.floor(power));
  }

  function getRawAutoIncome() {
    let total = 0;
    for (const item of AUTO_ITEMS) {
      total += (state.autoCounts[item.id] || 0) * item.cps;
    }
    return total;
  }

  function getAutoIncome() {
    if (!state.autoEnabled) return 0;
    return getRawAutoIncome();
  }

  function getGTagComputedStats() {
    const lv = state.gtagLevels || {};
    return {
      speed: 17.0 + (lv.speed || 0) * 1.2,
      jump: 14.5 + (lv.jump || 0) * 1.0,
      climb: 12.0 + (lv.climb || 0) * 1.1,
      reach: 4.8 + (lv.reach || 0) * 0.55,
      tagBonus: (lv.tagBonus || 0) * 150,
      hat: state.equippedHat || 'none'
    };
  }

  window.GTagUpgrades = { getStats: getGTagComputedStats };

  function saveGame() {
    state.lastSaved = Date.now();
    try {
      const payload = JSON.stringify(state);
      localStorage.setItem(MAIN_SAVE_KEY, payload);
      localStorage.setItem('vrClickerSave_v10', payload);
    } catch (e) {}
  }

  function loadGame() {
    let loaded = null;
    try {
      const rawMain = localStorage.getItem(MAIN_SAVE_KEY);
      if (rawMain && rawMain[0] === '{') {
        loaded = JSON.parse(rawMain);
      }
    } catch (e) {}

    if (!loaded) {
      let bestScore = -1;
      for (const k of OLD_KEYS) {
        try {
          const raw = localStorage.getItem(k);
          if (!raw || raw[0] !== '{') continue;
          const d = JSON.parse(raw);
          if (d && typeof d.money === 'number') {
            const autoSum = d.autoCounts ? Object.values(d.autoCounts).reduce((a, b) => a + (Number(b) || 0), 0) : 0;
            const score = d.money + (Array.isArray(d.ownedHeadsets) ? d.ownedHeadsets.length * 1000 : 0) + autoSum * 500;
            if (score > bestScore) {
              bestScore = score;
              loaded = d;
            }
          }
        } catch (e) {}
      }
    }

    if (loaded && typeof loaded === 'object') {
      if (typeof loaded.money === 'number') state.money = loaded.money;
      if (typeof loaded.totalClicks === 'number') state.totalClicks = loaded.totalClicks;
      if (typeof loaded.tags === 'number') state.tags = loaded.tags;
      if (typeof loaded.equippedHeadset === 'number') state.equippedHeadset = loaded.equippedHeadset;
      if (Array.isArray(loaded.ownedHeadsets) && loaded.ownedHeadsets.length > 0) state.ownedHeadsets = loaded.ownedHeadsets;
      if (loaded.autoCounts && typeof loaded.autoCounts === 'object') {
        state.autoCounts = { ...loaded.autoCounts };
      }
      if (Array.isArray(loaded.boughtUpgrades)) state.boughtUpgrades = [...loaded.boughtUpgrades];
      if (loaded.gtagLevels && typeof loaded.gtagLevels === 'object') {
        state.gtagLevels = { speed: 0, jump: 0, climb: 0, reach: 0, tagBonus: 0, ...loaded.gtagLevels };
      }
      if (Array.isArray(loaded.ownedHats) && loaded.ownedHats.length > 0) state.ownedHats = [...loaded.ownedHats];
      if (typeof loaded.equippedHat === 'string') state.equippedHat = loaded.equippedHat;
      if (typeof loaded.sound === 'boolean') state.sound = loaded.sound;
      if (typeof loaded.autoEnabled === 'boolean') state.autoEnabled = loaded.autoEnabled;
      if (typeof loaded.nickname === 'string') state.nickname = loaded.nickname;
      if (typeof loaded.furColor === 'string') state.furColor = loaded.furColor;
      if (typeof loaded.sensitivity === 'number') state.sensitivity = loaded.sensitivity;
      if (typeof loaded.fov === 'number') state.fov = loaded.fov;
      if (typeof loaded.lastSaved === 'number') state.lastSaved = loaded.lastSaved;
      if (typeof loaded.questsResetAt === 'number') state.questsResetAt = loaded.questsResetAt;
      if (Array.isArray(loaded.quests)) state.quests = loaded.quests;
    }
  }

  function generateNewQuests() {
    const shuffled = [...QUEST_POOL].sort(() => Math.random() - 0.5);
    const scale = Math.max(1, Math.floor(getClickPower() * 0.8 + getRawAutoIncome() * 0.5));
    state.quests = shuffled.slice(0, 3).map((q, idx) => ({
      id: 'q_' + Date.now() + '_' + idx,
      type: q.type, title: q.title, desc: q.desc,
      target: q.target, progress: 0,
      reward: Math.floor(q.baseReward * Math.max(1, Math.sqrt(scale))),
      claimed: false
    }));
    state.questsResetAt = Date.now() + 15 * 60 * 1000;
    saveGame();
  }

  function checkQuestsTimer() {
    if (!state.questsResetAt || Date.now() >= state.questsResetAt || !Array.isArray(state.quests) || state.quests.length === 0) {
      generateNewQuests();
      if (state.activeTab === 'quests') renderShop();
    }
    const timerEl = document.getElementById('quests-timer-text');
    if (timerEl && state.questsResetAt) {
      const rem = Math.max(0, Math.floor((state.questsResetAt - Date.now()) / 1000));
      const mm = String(Math.floor(rem / 60)).padStart(2, '0');
      const ss = String(rem % 60).padStart(2, '0');
      timerEl.textContent = mm + ':' + ss;
    }
  }

  function advanceQuest(type, amount = 1) {
    if (!Array.isArray(state.quests)) return;
    let changed = false;
    for (const q of state.quests) {
      if (q.type === type && !q.claimed && q.progress < q.target) {
        q.progress = Math.min(q.target, q.progress + amount);
        changed = true;
      }
    }
    if (changed && state.activeTab === 'quests') renderShop();
  }

  function playClickSound(typeOrFreq = 520) {
    if (!state.sound) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      if (!window.__vrAudioCtx) window.__vrAudioCtx = new Ctx();
      const ctx = window.__vrAudioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const freq = typeof typeOrFreq === 'number' ? typeOrFreq : (typeOrFreq === 'tag' ? 740 : 520);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.35, ctx.currentTime + 0.06);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(); osc.stop(ctx.currentTime + 0.075);
    } catch (e) {}
  }

  function showGameModal(title, htmlBody, btnText = 'Понятно', onClose = null) {
    const old = document.getElementById('vr-custom-modal');
    if (old) old.remove();
    const wrap = document.createElement('div');
    wrap.id = 'vr-custom-modal';
    wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.55);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99999;';
    wrap.innerHTML = `<div style="background:#fff;border:2px solid #0082fb;border-radius:22px;padding:24px 28px;max-width:410px;width:90%;text-align:center;box-shadow:0 20px 50px rgba(0,130,251,0.25);"><div style="font-size:20px;font-weight:800;color:#0f172a;margin-bottom:10px;">${title}</div><div style="font-size:14px;color:#475569;line-height:1.5;margin-bottom:20px;">${htmlBody}</div><button id="vr-modal-ok" style="background:#0082fb;color:#fff;border:none;border-radius:12px;padding:11px 28px;font-size:15px;font-weight:700;cursor:pointer;width:100%;">${btnText}</button></div>`;
    document.body.appendChild(wrap);
    document.getElementById('vr-modal-ok').onclick = () => { wrap.remove(); if (onClose) onClose(); };
  }

  function spawnFloatingText(x, y, text) {
    const el = document.createElement('div');
    el.textContent = text;
    el.style.cssText = `position:fixed;left:${x}px;top:${y}px;transform:translate(-50%,-50%);color:#16a34a;font-weight:800;font-size:20px;pointer-events:none;z-index:9999;text-shadow:0 2px 8px rgba(255,255,255,0.9);transition:all 0.75s ease-out;`;
    document.body.appendChild(el);
    requestAnimationFrame(() => { el.style.top = (y - 65) + 'px'; el.style.opacity = '0'; });
    setTimeout(() => el.remove(), 780);
  }

  function refreshShopButtonsAffordability() {
    document.querySelectorAll('[data-cost]').forEach(btn => {
      if (btn.dataset.locked === '1') return;
      const cost = Number(btn.getAttribute('data-cost'));
      if (!isNaN(cost)) {
        btn.style.background = state.money >= cost ? '#0082fb' : '#94a3b8';
      }
    });
  }

  function updateHUD() {
    const hs = DEFAULT_HEADSETS[state.equippedHeadset] || DEFAULT_HEADSETS[0];
    const cpc = getClickPower();
    const cps = getAutoIncome();

    const moneyEl = document.getElementById('money');
    if (moneyEl) moneyEl.textContent = '$' + fmt(state.money);
    const cpcEl = document.getElementById('cpc');
    if (cpcEl) cpcEl.textContent = 'За клик: $' + fmt(cpc);
    const cpsEl = document.getElementById('cps');
    if (cpsEl) cpsEl.textContent = 'Доход/с: $' + fmt(cps);
    const tagsEl = document.getElementById('tags-count');
    if (tagsEl) tagsEl.textContent = 'Тагов: ' + (state.tags || 0);
    const nameEl = document.getElementById('current-headset-name');
    if (nameEl) nameEl.textContent = hs.name;
    const hintEl = document.getElementById('click-hint');
    if (hintEl) hintEl.textContent = 'Нажми по VR-гарнитуре: +$' + fmt(cpc);

    const visEl = document.getElementById('headset-visual');
    if (visEl && visEl.dataset.renderedId !== String(hs.id)) {
      visEl.dataset.renderedId = String(hs.id);
      visEl.innerHTML = hs.svg;
    }
    refreshShopButtonsAffordability();
  }

  function ensureGTagTabExists() {
    const tabsRow = document.querySelector('.tabs');
    if (!tabsRow) return;
    if (!tabsRow.querySelector('[data-tab="gtag"]')) {
      const btn = document.createElement('button');
      btn.className = 'tab-btn';
      btn.setAttribute('data-tab', 'gtag');
      btn.textContent = '🦍 ГТаг';
      tabsRow.appendChild(btn);
    }
  }

  function renderShop() {
    const box = document.getElementById('shop-list');
    if (!box) return;
    const mpPanel = document.getElementById('mp-panel');
    if (mpPanel) mpPanel.style.display = state.activeTab === 'multiplayer' ? 'block' : 'none';

    if (state.activeTab === 'multiplayer') {
      box.innerHTML = '';
      return;
    }

    if (state.activeTab === 'headsets') {
      box.innerHTML = DEFAULT_HEADSETS.map(hs => {
        const owned = state.ownedHeadsets.includes(hs.id);
        const equipped = state.equippedHeadset === hs.id;
        const canBuy = state.money >= hs.cost;
        const btnText = equipped ? 'Надето' : (owned ? 'Надеть' : '$' + fmt(hs.cost));
        const btnBg = equipped ? '#16a34a' : (owned ? '#0284c7' : (canBuy ? '#0082fb' : '#94a3b8'));
        const locked = (equipped || owned) ? '1' : '0';
        return `<div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:10px 14px;margin-bottom:10px;gap:12px;"><div style="width:50px;height:50px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:#fff;border-radius:12px;border:1px solid #e2e8f0;">${hs.svg.replace(/width="195" height="195" style="[^"]*"/, 'width="44" height="44"')}</div><div style="flex:1;min-width:0;"><div style="font-weight:700;font-size:14px;color:#0f172a;">${hs.name}</div><div style="font-size:12px;color:#64748b;">${hs.desc} • <b>+$${fmt(hs.cpc)}/клик</b></div></div><button data-buy-hs="${hs.id}" data-cost="${hs.cost}" data-locked="${locked}" style="background:${btnBg};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer;white-space:nowrap;">${btnText}</button></div>`;
      }).join('');
      box.querySelectorAll('[data-buy-hs]').forEach(btn => {
        btn.onclick = () => {
          const id = Number(btn.getAttribute('data-buy-hs'));
          const hs = DEFAULT_HEADSETS.find(x => x.id === id);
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
          saveGame(); updateHUD(); renderShop();
        };
      });
      return;
    }

    if (state.activeTab === 'auto') {
      box.innerHTML = AUTO_ITEMS.map(item => {
        const cnt = state.autoCounts[item.id] || 0;
        const cost = Math.floor(item.baseCost * Math.pow(1.22, cnt));
        const canBuy = state.money >= cost;
        return `<div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;margin-bottom:10px;gap:10px;"><div style="flex:1;"><div style="font-weight:700;font-size:14px;color:#0f172a;">${item.name} <span style="color:#0082fb;">(${cnt})</span></div><div style="font-size:12px;color:#64748b;">${item.desc} • <b>+$${fmt(item.cps)}/с</b></div></div><button data-buy-auto="${item.id}" data-cost="${cost}" style="background:${canBuy ? '#0082fb' : '#94a3b8'};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer;">$${fmt(cost)}</button></div>`;
      }).join('');
      box.querySelectorAll('[data-buy-auto]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-buy-auto');
          const item = AUTO_ITEMS.find(x => x.id === id);
          if (!item) return;
          const cnt = state.autoCounts[id] || 0;
          const cost = Math.floor(item.baseCost * Math.pow(1.22, cnt));
          if (state.money >= cost) {
            state.money -= cost;
            state.autoCounts[id] = cnt + 1;
            advanceQuest('auto', 1);
            playClickSound(680);
            saveGame(); updateHUD(); renderShop();
          }
        };
      });
      return;
    }

    if (state.activeTab === 'upgrades') {
      box.innerHTML = UPGRADE_ITEMS.map(up => {
        const bought = state.boughtUpgrades.includes(up.id);
        const canBuy = state.money >= up.cost;
        return `<div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;margin-bottom:10px;gap:10px;"><div style="flex:1;"><div style="font-weight:700;font-size:14px;color:#0f172a;">${up.name}</div><div style="font-size:12px;color:#64748b;">${up.desc}</div></div><button data-buy-up="${up.id}" data-cost="${up.cost}" data-locked="${bought ? '1' : '0'}" style="background:${bought ? '#16a34a' : (canBuy ? '#0082fb' : '#94a3b8')};color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer;">${bought ? 'Куплено' : '$' + fmt(up.cost)}</button></div>`;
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
          saveGame(); updateHUD(); renderShop();
        };
      });
      return;
    }

    if (state.activeTab === 'quests') {
      checkQuestsTimer();
      const headerHtml = `<div style="background:#e0f2fe;border:1px solid #7dd3fc;border-radius:12px;padding:9px 12px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:700;color:#0369a1;"><span>⏳ Новые задания через:</span><span id="quests-timer-text" style="font-size:14px;font-weight:800;">15:00</span></div>`;
      const cardsHtml = state.quests.map(q => {
        const done = q.progress >= q.target;
        const pct = Math.min(100, Math.round((q.progress / q.target) * 100));
        let actionHtml = `<div style="height:8px;background:#e2e8f0;border-radius:99px;overflow:hidden;"><div style="height:100%;width:${pct}%;background:#0082fb;"></div></div>`;
        if (q.claimed) {
          actionHtml = `<div style="font-size:12px;font-weight:700;color:#16a34a;">✅ Награда получена</div>`;
        } else if (done) {
          actionHtml = `<button data-claim-q="${q.id}" style="width:100%;background:#16a34a;color:#fff;border:none;border-radius:10px;padding:8px;font-weight:800;font-size:13px;cursor:pointer;">🎁 Забрать +$${fmt(q.reward)}</button>`;
        }
        return `<div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px 14px;margin-bottom:10px;"><div style="display:flex;justify-content:space-between;font-weight:700;font-size:14px;color:#0f172a;margin-bottom:4px;"><span>${q.title}</span><span style="color:#16a34a;">+$${fmt(q.reward)}</span></div><div style="font-size:12px;color:#64748b;margin-bottom:8px;">${q.desc} (${q.progress}/${q.target})</div>${actionHtml}</div>`;
      }).join('');
      box.innerHTML = headerHtml + cardsHtml;
      box.querySelectorAll('[data-claim-q]').forEach(btn => {
        btn.onclick = () => {
          const qid = btn.getAttribute('data-claim-q');
          const q = state.quests.find(x => x.id === qid);
          if (q && !q.claimed && q.progress >= q.target) {
            q.claimed = true;
            state.money += q.reward;
            playClickSound(840);
            saveGame(); updateHUD(); renderShop();
          }
        };
      });
      return;
    }

    if (state.activeTab === 'gtag') {
      const perksHtml = `<div style="font-weight:800;font-size:13px;color:#0082fb;text-transform:uppercase;margin-bottom:8px;">⚡ Прокачка способностей гориллы</div>` + GTAG_PERKS.map(p => {
        const lv = state.gtagLevels[p.id] || 0;
        const isMax = lv >= p.max;
        const cost = Math.floor(p.baseCost * Math.pow(1.75, lv));
        const canBuy = state.money >= cost;
        return `<div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:10px 12px;margin-bottom:8px;gap:10px;"><div style="flex:1;"><div style="font-weight:700;font-size:13px;color:#0f172a;">${p.name} <span style="color:#0082fb;">(Ур. ${lv}/${p.max})</span></div><div style="font-size:11px;color:#64748b;">${p.desc}</div></div><button data-buy-perk="${p.id}" data-cost="${cost}" data-locked="${isMax ? '1' : '0'}" style="background:${isMax ? '#16a34a' : (canBuy ? '#0082fb' : '#94a3b8')};color:#fff;border:none;border-radius:10px;padding:7px 12px;font-weight:700;font-size:12px;cursor:pointer;">${isMax ? 'МАКС' : '$' + fmt(cost)}</button></div>`;
      }).join('');

      const hatsHtml = `<div style="font-weight:800;font-size:13px;color:#0082fb;text-transform:uppercase;margin:14px 0 8px;">🎩 3D-косметика и шапки</div>` + GTAG_HATS.map(h => {
        const owned = state.ownedHats.includes(h.id);
        const eq = state.equippedHat === h.id;
        const canBuy = state.money >= h.cost;
        const txt = eq ? 'Надето' : (owned ? 'Надеть' : '$' + fmt(h.cost));
        const bg = eq ? '#16a34a' : (owned ? '#0284c7' : (canBuy ? '#0082fb' : '#94a3b8'));
        return `<div style="display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:10px 12px;margin-bottom:8px;gap:10px;"><div style="font-size:22px;">${h.icon}</div><div style="flex:1;font-weight:700;font-size:13px;color:#0f172a;">${h.name}</div><button data-buy-hat="${h.id}" data-cost="${h.cost}" data-locked="${(eq || owned) ? '1' : '0'}" style="background:${bg};color:#fff;border:none;border-radius:10px;padding:7px 12px;font-weight:700;font-size:12px;cursor:pointer;">${txt}</button></div>`;
      }).join('');

      box.innerHTML = perksHtml + hatsHtml;

      box.querySelectorAll('[data-buy-perk]').forEach(btn => {
        btn.onclick = () => {
          const pid = btn.getAttribute('data-buy-perk');
          const p = GTAG_PERKS.find(x => x.id === pid);
          if (!p) return;
          const lv = state.gtagLevels[pid] || 0;
          if (lv >= p.max) return;
          const cost = Math.floor(p.baseCost * Math.pow(1.75, lv));
          if (state.money >= cost) {
            state.money -= cost;
            state.gtagLevels[pid] = lv + 1;
            playClickSound(720);
            saveGame(); updateHUD(); renderShop();
          }
        };
      });

      box.querySelectorAll('[data-buy-hat]').forEach(btn => {
        btn.onclick = () => {
          const hid = btn.getAttribute('data-buy-hat');
          const h = GTAG_HATS.find(x => x.id === hid);
          if (!h) return;
          if (state.ownedHats.includes(hid)) {
            state.equippedHat = hid;
            playClickSound(640);
          } else if (state.money >= h.cost) {
            state.money -= h.cost;
            state.ownedHats.push(hid);
            state.equippedHat = hid;
            playClickSound(780);
          }
          saveGame(); updateHUD(); renderShop();
        };
      });
    }
  }

  function initGorillaTagBridge() {
    if (typeof GorillaTag3D !== 'undefined' && typeof GorillaTag3D.init === 'function') {
      GorillaTag3D.init({
        getTagBonus: () => getGTagComputedStats().tagBonus,
        getGTagStats: getGTagComputedStats,
        getSensitivity: () => (state.sensitivity || 1.0) * 0.0022,
        getFov: () => state.fov || 80,
        getGraphicsHigh: () => true,
        getNickname: () => state.nickname || 'Gorilla',
        getColor: () => state.furColor || '#3a86ff',
        getMoneyFormatted: () => fmt(state.money),
        playSound: playClickSound,
        onEarnMoney: (amt) => { state.money = Math.max(0, state.money + amt); saveGame(); updateHUD(); },
        onTagBot: () => { state.tags = (state.tags || 0) + 1; advanceQuest('tags', 1); saveGame(); updateHUD(); },
        onExit: () => { saveGame(); updateHUD(); renderShop(); }
      });
    }
  }

  function launchGorillaTag() {
    initGorillaTagBridge();
    if (typeof GorillaTag3D !== 'undefined' && typeof GorillaTag3D.start === 'function') {
      GorillaTag3D.start();
      return;
    }
    showGameModal('🦍 Gorilla Tag (3D)', '3D-модуль леса ещё загружается. Попробуй нажать через 2 секунды!');
  }

  function bindUI() {
    ensureGTagTabExists();
    document.querySelectorAll('.tab-btn').forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.activeTab = btn.getAttribute('data-tab') || 'headsets';
        renderShop();
      };
    });

    const playBtn = document.getElementById('play-gtag-btn');
    if (playBtn) playBtn.onclick = launchGorillaTag;

    const autoBtn = document.getElementById('auto-toggle-btn');
    if (autoBtn) {
      autoBtn.textContent = '🤖 Автокликер: ' + (state.autoEnabled ? 'ВКЛ' : 'ВЫКЛ');
      autoBtn.onclick = () => {
        state.autoEnabled = !state.autoEnabled;
        autoBtn.textContent = '🤖 Автокликер: ' + (state.autoEnabled ? 'ВКЛ' : 'ВЫКЛ');
        saveGame(); updateHUD();
      };
    }

    const clickZone = document.getElementById('headset-visual');
    if (clickZone) {
      clickZone.onclick = (e) => {
        const gain = getClickPower();
        state.money += gain;
        state.totalClicks += 1;
        advanceQuest('clicks', 1);
        playClickSound(540);
        clickZone.style.transform = 'scale(0.94)';
        setTimeout(() => { clickZone.style.transform = 'scale(1)'; }, 90);
        spawnFloatingText(e.clientX || window.innerWidth * 0.3, e.clientY || window.innerHeight * 0.55, '+$' + fmt(gain));
        updateHUD();
      };
    }

    const setModal = document.getElementById('native-settings');
    const setBtn = document.getElementById('settings-btn');
    if (setBtn && setModal) {
      setBtn.onclick = () => {
        setModal.style.display = 'flex';
        const nick = setModal.querySelector('input[type="text"]');
        if (nick) nick.value = state.nickname || 'Gorilla';
        const col = setModal.querySelector('input[type="color"]');
        if (col) col.value = state.furColor || '#3a86ff';
        const chk = setModal.querySelector('input[type="checkbox"]');
        if (chk) chk.checked = !!state.sound;
      };
      setModal.querySelectorAll('button').forEach(b => {
        const t = b.textContent.trim();
        if (t === '✕') b.onclick = () => { setModal.style.display = 'none'; };
        if (t.includes('Сохранить')) {
          b.onclick = () => {
            const nick = setModal.querySelector('input[type="text"]');
            if (nick && nick.value.trim()) state.nickname = nick.value.trim();
            const col = setModal.querySelector('input[type="color"]');
            if (col) state.furColor = col.value;
            const chk = setModal.querySelector('input[type="checkbox"]');
            if (chk) state.sound = chk.checked;
            const nums = setModal.querySelectorAll('input[type="number"]');
            if (nums[0]) state.sensitivity = parseFloat(nums[0].value) || 1.0;
            if (nums[1]) state.fov = parseFloat(nums[1].value) || 80;
            saveGame(); setModal.style.display = 'none';
          };
        }
        if (t.includes('Обновления')) {
          b.onclick = () => {
            if (window.VRUpdater && typeof window.VRUpdater.check === 'function') window.VRUpdater.check(true);
            else showGameModal('🔄 Обновления', 'У тебя установлена актуальная версия игры!');
          };
        }
        if (t.includes('Сбросить')) {
          b.onclick = () => {
            localStorage.removeItem(MAIN_SAVE_KEY);
            OLD_KEYS.forEach(k => localStorage.removeItem(k));
            location.reload();
          };
        }
      });
    }
  }

  function showOfflineEarningsIfAny(prevSavedTime) {
    const now = Date.now();
    const offlineSec = Math.min(3600 * 6, Math.max(0, Math.floor((now - prevSavedTime) / 1000)));
    const cps = getRawAutoIncome();
    if (offlineSec >= 15 && cps > 0) {
      const earned = Math.max(1, Math.floor(offlineSec * cps * 0.125));
      state.money += earned;
      saveGame();
      updateHUD();
      const tryShow = () => {
        if (document.getElementById('vr-update-modal')) {
          setTimeout(tryShow, 800);
          return;
        }
        const mins = Math.max(1, Math.floor(offlineSec / 60));
        showGameModal(
          '💰 Офлайн-заработок',
          `Пока тебя не было (${mins} мин.), твои VR-студии принесли доход:<br><div style="font-size:24px;font-weight:800;color:#16a34a;margin-top:8px;">+$${fmt(earned)}</div>`,
          'Забрать награду'
        );
      };
      setTimeout(tryShow, 900);
    }
  }

  function startLoop() {
    loadGame();
    const prevSaved = state.lastSaved || Date.now();
    checkQuestsTimer();
    initGorillaTagBridge();
    bindUI();
    updateHUD();
    renderShop();
    showOfflineEarningsIfAny(prevSaved);

    window.addEventListener('beforeunload', saveGame);

    setInterval(() => {
      const inc = getAutoIncome();
      if (inc > 0) {
        state.money += inc / 4;
        updateHUD();
      } else {
        refreshShopButtonsAffordability();
      }
      checkQuestsTimer();
    }, 250);

    setInterval(saveGame, 3000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', startLoop);
  else startLoop();
})();
