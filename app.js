// VR Clicker & Gorilla Tag - Единый модуль ядра игры (app.js)
(function() {
  if (window.__VR_CLICKER_APP_LOADED__) return;
  window.__VR_CLICKER_APP_LOADED__ = true;

  const SAVE_KEYS = [
    'vrClickerSave_v9', 'vrClickerSave_v8', 'vrClickerSave_v7',
    'vrClickerSave_v6', 'vrClickerSave_v5', 'vrClickerSave_v4'
  ];

  // Полный каталог всех 12 VR-шлемов с детализированными SVG (масштабируются до 195x195)
  const FULL_HEADSETS = [
    {
      id: 'cardboard',
      name: 'Google Cardboard',
      cost: 0,
      cpc: 1,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <defs>
          <linearGradient id="cbGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#d7a876"/>
            <stop offset="100%" stop-color="#b07d4b"/>
          </linearGradient>
        </defs>
        <path d="M25,40 L195,40 L205,115 L125,115 L110,98 L95,115 L15,115 Z" fill="url(#cbGrad)" stroke="#7a5229" stroke-width="4" stroke-linejoin="round"/>
        <path d="M25,40 L195,40 L185,22 L35,22 Z" fill="#e6bc8e" stroke="#7a5229" stroke-width="3"/>
        <circle cx="68" cy="78" r="24" fill="#2b2d42" stroke="#5c3d1e" stroke-width="4"/>
        <circle cx="68" cy="78" r="18" fill="#1a1b26"/>
        <ellipse cx="62" cy="72" rx="7" ry="4" transform="rotate(-25 62 72)" fill="rgba(255,255,255,0.35)"/>
        <circle cx="152" cy="78" r="24" fill="#2b2d42" stroke="#5c3d1e" stroke-width="4"/>
        <circle cx="152" cy="78" r="18" fill="#1a1b26"/>
        <ellipse cx="146" cy="72" rx="7" ry="4" transform="rotate(-25 146 72)" fill="rgba(255,255,255,0.35)"/>
        <rect x="172" y="26" width="14" height="14" rx="3" fill="#8d99ae" stroke="#4a4e69" stroke-width="2"/>
      </svg>`
    },
    {
      id: 'gearvr',
      name: 'Samsung Gear VR',
      cost: 150,
      cpc: 5,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <path d="M18,65 Q110,15 202,65" fill="none" stroke="#1e293b" stroke-width="10" stroke-linecap="round"/>
        <rect x="26" y="45" width="168" height="72" rx="26" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
        <rect x="34" y="52" width="152" height="58" rx="20" fill="#334155"/>
        <path d="M92,117 Q110,98 128,117" fill="#0f172a"/>
        <rect x="164" y="68" width="14" height="24" rx="4" fill="#475569" stroke="#94a3b8" stroke-width="1.5"/>
        <text x="110" y="85" text-anchor="middle" fill="#cbd5e1" font-family="sans-serif" font-size="13" font-weight="bold" letter-spacing="2">GEAR VR</text>
      </svg>`
    },
    {
      id: 'oculusgo',
      name: 'Oculus Go',
      cost: 850,
      cpc: 18,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <path d="M20,72 Q110,18 200,72" fill="none" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round"/>
        <rect x="28" y="46" width="164" height="72" rx="28" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/>
        <rect x="36" y="54" width="148" height="56" rx="22" fill="#f8fafc"/>
        <path d="M92,118 Q110,100 128,118" fill="#64748b"/>
        <rect x="92" y="74" width="36" height="16" rx="8" fill="none" stroke="#64748b" stroke-width="3.5"/>
      </svg>`
    },
    {
      id: 'psvr2',
      name: 'PlayStation VR2',
      cost: 4200,
      cpc: 65,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <path d="M16,66 Q110,10 204,66" fill="none" stroke="#f8fafc" stroke-width="14" stroke-linecap="round"/>
        <path d="M22,66 Q110,16 198,66" fill="none" stroke="#0082fb" stroke-width="3"/>
        <rect x="24" y="46" width="172" height="72" rx="32" fill="#f8fafc" stroke="#cbd5e1" stroke-width="4"/>
        <rect x="34" y="54" width="152" height="56" rx="24" fill="#1e293b"/>
        <circle cx="48" cy="64" r="4" fill="#0082fb"/>
        <circle cx="172" cy="64" r="4" fill="#0082fb"/>
        <circle cx="48" cy="100" r="4" fill="#0082fb"/>
        <circle cx="172" cy="100" r="4" fill="#0082fb"/>
        <path d="M92,118 Q110,98 128,118" fill="#0f172a"/>
      </svg>`
    },
    {
      id: 'quest2',
      name: 'Meta Quest 2',
      cost: 18500,
      cpc: 220,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <path d="M18,70 Q110,16 202,70" fill="none" stroke="#e2e8f0" stroke-width="11" stroke-linecap="round"/>
        <rect x="26" y="44" width="168" height="76" rx="30" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
        <circle cx="44" cy="60" r="5" fill="#1e293b"/>
        <circle cx="176" cy="60" r="5" fill="#1e293b"/>
        <circle cx="44" cy="104" r="5" fill="#1e293b"/>
        <circle cx="176" cy="104" r="5" fill="#1e293b"/>
        <path d="M92,120 Q110,100 128,120" fill="#334155"/>
        <path d="M96,82 C96,75 106,75 110,82 C114,89 124,89 124,82 C124,75 114,75 110,82 C106,89 96,89 96,82 Z" fill="none" stroke="#0082fb" stroke-width="3"/>
      </svg>`
    },
    {
      id: 'quest3',
      name: 'Meta Quest 3',
      cost: 75000,
      cpc: 750,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <path d="M18,72 Q110,18 202,72" fill="none" stroke="#cbd5e1" stroke-width="11" stroke-linecap="round"/>
        <rect x="26" y="46" width="168" height="72" rx="30" fill="#ffffff" stroke="#94a3b8" stroke-width="4"/>
        <!-- 3 фирменных датчика Quest 3 -->
        <rect x="54" y="64" width="18" height="36" rx="9" fill="#0f172a"/>
        <circle cx="63" cy="74" r="4" fill="#38bdf8"/>
        <circle cx="63" cy="90" r="4" fill="#1e293b" stroke="#64748b" stroke-width="1"/>
        <rect x="101" y="64" width="18" height="36" rx="9" fill="#0f172a"/>
        <circle cx="110" cy="75" r="3.5" fill="#94a3b8"/>
        <circle cx="110" cy="89" r="3.5" fill="#94a3b8"/>
        <rect x="148" y="64" width="18" height="36" rx="9" fill="#0f172a"/>
        <circle cx="157" cy="74" r="4" fill="#38bdf8"/>
        <circle cx="157" cy="90" r="4" fill="#1e293b" stroke="#64748b" stroke-width="1"/>
        <path d="M92,118 Q110,100 128,118" fill="#1e293b"/>
      </svg>`
    },
    {
      id: 'index',
      name: 'Valve Index',
      cost: 320000,
      cpc: 2600,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <path d="M18,70 Q110,14 202,70" fill="none" stroke="#1e293b" stroke-width="12" stroke-linecap="round"/>
        <rect x="24" y="44" width="172" height="76" rx="28" fill="#18181b" stroke="#3f3f46" stroke-width="4"/>
        <rect x="34" y="52" width="152" height="60" rx="22" fill="#09090b"/>
        <circle cx="68" cy="82" r="10" fill="#27272a" stroke="#52525b" stroke-width="2"/>
        <circle cx="152" cy="82" r="10" fill="#27272a" stroke="#52525b" stroke-width="2"/>
        <rect x="102" y="62" width="4" height="40" rx="2" fill="#00d2ff"/>
        <rect x="114" y="62" width="4" height="40" rx="2" fill="#00d2ff"/>
      </svg>`
    },
    {
      id: 'vivepro2',
      name: 'HTC Vive Pro 2',
      cost: 1400000,
      cpc: 9500,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <path d="M18,68 Q110,14 202,68" fill="none" stroke="#1d4ed8" stroke-width="12" stroke-linecap="round"/>
        <rect x="24" y="44" width="172" height="76" rx="28" fill="#1e3a8a" stroke="#172554" stroke-width="4"/>
        <circle cx="52" cy="64" r="5" fill="#0f172a"/>
        <circle cx="168" cy="64" r="5" fill="#0f172a"/>
        <circle cx="52" cy="100" r="5" fill="#0f172a"/>
        <circle cx="168" cy="100" r="5" fill="#0f172a"/>
        <polygon points="110,64 130,98 90,98" fill="none" stroke="#38bdf8" stroke-width="3.5"/>
      </svg>`
    },
    {
      id: 'bigscreen',
      name: 'Bigscreen Beyond',
      cost: 6500000,
      cpc: 35000,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <path d="M22,76 Q110,28 198,76" fill="none" stroke="#27272a" stroke-width="8" stroke-linecap="round"/>
        <rect x="34" y="56" width="152" height="52" rx="20" fill="#18181b" stroke="#52525b" stroke-width="3"/>
        <rect x="40" y="61" width="140" height="42" rx="16" fill="#09090b"/>
        <path d="M44,65 L176,65" stroke="#a855f7" stroke-width="2.5" opacity="0.8"/>
        <path d="M94,108 Q110,94 126,108" fill="#000000"/>
      </svg>`
    },
    {
      id: 'varjo',
      name: 'Varjo XR-4',
      cost: 28000000,
      cpc: 130000,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <path d="M16,66 Q110,10 204,66" fill="none" stroke="#334155" stroke-width="14" stroke-linecap="round"/>
        <rect x="22" y="42" width="176" height="80" rx="24" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
        <rect x="36" y="54" width="148" height="56" rx="16" fill="#0f172a"/>
        <circle cx="76" cy="82" r="14" fill="#020617" stroke="#f59e0b" stroke-width="2.5"/>
        <circle cx="144" cy="82" r="14" fill="#020617" stroke="#f59e0b" stroke-width="2.5"/>
        <circle cx="110" cy="82" r="6" fill="#ef4444"/>
      </svg>`
    },
    {
      id: 'visionpro',
      name: 'Apple Vision Pro',
      cost: 120000000,
      cpc: 500000,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <defs>
          <linearGradient id="avpGlass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#0f172a"/>
            <stop offset="50%" stop-color="#1e293b"/>
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0.45"/>
          </linearGradient>
        </defs>
        <path d="M18,74 Q110,22 202,74" fill="none" stroke="#cbd5e1" stroke-width="13" stroke-linecap="round"/>
        <path d="M26,76 C26,44 194,44 194,76 C194,114 148,120 110,104 C72,120 26,114 26,76 Z" fill="url(#avpGlass)" stroke="#e2e8f0" stroke-width="5"/>
        <path d="M44,58 Q110,48 176,58" fill="none" stroke="rgba(255,255,255,0.5)" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    {
      id: 'neuralvr',
      name: 'Neural VR X-9000',
      cost: 650000000,
      cpc: 2200000,
      svg: `<svg viewBox="0 0 220 150" width="195" height="195">
        <defs>
          <linearGradient id="neuroGrad" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#00f2fe"/>
            <stop offset="50%" stop-color="#a855f7"/>
            <stop offset="100%" stop-color="#ec4899"/>
          </linearGradient>
        </defs>
        <path d="M16,70 Q110,12 204,70" fill="none" stroke="url(#neuroGrad)" stroke-width="12" stroke-linecap="round"/>
        <rect x="24" y="44" width="172" height="76" rx="32" fill="#09090b" stroke="url(#neuroGrad)" stroke-width="5"/>
        <path d="M45,82 L80,82 L92,64 L106,100 L120,64 L132,82 L175,82" fill="none" stroke="#00f2fe" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`
    }
  ];

  // 10 уровней автокликеров
  const FULL_BOTS = [
    { id: 'bot1', name: 'Авто-тап скрипт', baseCost: 50, cps: 2, desc: 'Базовый макрос кликов' },
    { id: 'bot2', name: 'VR-тестировщик', baseCost: 300, cps: 10, desc: 'Проверяет трекинг 24/7' },
    { id: 'bot3', name: 'Стример Beat Saber', baseCost: 1800, cps: 45, desc: 'Донаты со стримов' },
    { id: 'bot4', name: 'Инди-студия VR', baseCost: 11000, cps: 210, desc: 'Выпускает мини-игры' },
    { id: 'bot5', name: 'Клуб виртуальной реальности', baseCost: 65000, cps: 950, desc: 'Аренда шлемов по часам' },
    { id: 'bot6', name: 'Киберспорт-арена VR', baseCost: 380000, cps: 4200, desc: 'Турниры по Gorilla Tag' },
    { id: 'bot7', name: 'Завод OLED-линз', baseCost: 2200000, cps: 19000, desc: 'Массовое производство' },
    { id: 'bot8', name: 'Нейросеть трекинга', baseCost: 14000000, cps: 85000, desc: 'Идеальное отслеживание рук' },
    { id: 'bot9', name: 'Орбитальный VR-сервер', baseCost: 90000000, cps: 380000, desc: 'Нулевой пинг по всему миру' },
    { id: 'bot10', name: 'Квантовая Метавселенная', baseCost: 550000000, cps: 1800000, desc: 'Бесконечный поток игроков' }
  ];

  // 10 улучшений
  const FULL_UPGRADES = [
    { id: 'upg1', name: 'Контроллеры Touch Pro', cost: 250, type: 'clickMult', mult: 1.5, desc: 'Доход за клик x1.5' },
    { id: 'upg2', name: 'Кабель Link 5 Гбит/с', cost: 1200, type: 'botMult', mult: 1.5, desc: 'Доход автокликеров x1.5' },
    { id: 'upg3', name: 'Базовые станции SteamVR', cost: 6000, type: 'clickMult', mult: 2.0, desc: 'Доход за клик x2' },
    { id: 'upg4', name: 'Оптимизация рендера', cost: 28000, type: 'botMult', mult: 2.0, desc: 'Доход автокликеров x2' },
    { id: 'upg5', name: 'Трекинг глаз и мимики', cost: 140000, type: 'clickMult', mult: 2.0, desc: 'Доход за клик x2' },
    { id: 'upg6', name: 'Облачный стриминг VR', cost: 650000, type: 'botMult', mult: 2.0, desc: 'Доход автокликеров x2' },
    { id: 'upg7', name: 'Тактильный костюм', cost: 3200000, type: 'clickMult', mult: 2.5, desc: 'Доход за клик x2.5' },
    { id: 'upg8', name: 'ИИ-генератор миров', cost: 16000000, type: 'botMult', mult: 2.5, desc: 'Доход автокликеров x2.5' },
    { id: 'upg9', name: 'Прямой нейроинтерфейс', cost: 85000000, type: 'clickMult', mult: 3.0, desc: 'Доход за клик x3' },
    { id: 'upg10', name: 'Квантовый чип Reality+', cost: 450000000, type: 'allMult', mult: 2.5, desc: 'Весь доход (клики и боты) x2.5' }
  ];

  // Экспортируем глобально, чтобы другие модули тоже их видели
  window.HEADSETS = FULL_HEADSETS;
  window.BOTS = FULL_BOTS;
  window.UPGRADES = FULL_UPGRADES;

  const QUESTS = [
    { id: 'q_clicks_100', title: 'Сделать 100 кликов', target: 100, type: 'clicks', reward: 200 },
    { id: 'q_clicks_1000', title: 'Сделать 1 000 кликов', target: 1000, type: 'clicks', reward: 2500 },
    { id: 'q_tags_5', title: 'Осалить 5 горилл в Gorilla Tag', target: 5, type: 'tags', reward: 1500 },
    { id: 'q_tags_25', title: 'Осалить 25 горилл в Gorilla Tag', target: 25, type: 'tags', reward: 12000 },
    { id: 'q_headsets_5', title: 'Открыть 5 VR-шлемов', target: 5, type: 'headsets', reward: 10000 }
  ];

  let state = {
    money: 0,
    totalClicks: 0,
    tags: 0,
    currentHeadset: 'cardboard',
    ownedHeadsets: ['cardboard'],
    bots: {},
    upgrades: [],
    claimedQuests: [],
    autoClickOn: true,
    lastSaveTime: Date.now(),
    settings: {
      nick: 'GorillaPlayer',
      color: '#3a86ff',
      sound: true,
      sens: 1.0,
      fov: 80
    }
  };

  function formatMoney(n) {
    if (n === undefined || n === null || isNaN(n)) return '0';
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
  window.formatMoney = formatMoney;

  function playClickSound() {
    if (!state.settings.sound) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!window.__vrAudioCtx) window.__vrAudioCtx = new AudioCtx();
      const ctx = window.__vrAudioCtx;
      if (ctx.state === 'suspended') ctx.resume();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(840, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.08, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } catch (e) {}
  }

  function showGameModal(title, htmlContent, onClose) {
    let modal = document.getElementById('custom-game-modal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'custom-game-modal';
      modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.72);backdrop-filter:blur(8px);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;';
      document.body.appendChild(modal);
    }
    modal.innerHTML = `
      <div style="background:#ffffff;border:3px solid #0082fb;border-radius:24px;max-width:420px;width:100%;padding:26px;text-align:center;box-shadow:0 20px 50px rgba(0,130,251,0.3);font-family:'Segoe UI',sans-serif;color:#0f172a;">
        <div style="width:60px;height:60px;margin:0 auto 12px;border-radius:18px;background:linear-gradient(135deg,#0082fb,#00c6ff);display:flex;align-items:center;justify-content:center;font-size:30px;color:#fff;">💰</div>
        <h2 style="margin:0 0 10px;font-size:21px;font-weight:800;">${title}</h2>
        <div style="font-size:15px;color:#475569;line-height:1.5;margin-bottom:20px;">${htmlContent}</div>
        <button id="modal-close-btn" style="background:linear-gradient(135deg,#0082fb,#0066cc);color:#fff;border:none;border-radius:14px;padding:12px 28px;font-size:16px;font-weight:700;cursor:pointer;width:100%;">Забрать награду</button>
      </div>
    `;
    modal.style.display = 'flex';
    document.getElementById('modal-close-btn').onclick = () => {
      modal.style.display = 'none';
      playClickSound();
      if (typeof onClose === 'function') onClose();
    };
  }
  window.showGameModal = showGameModal;

  function loadGame() {
    for (const key of SAVE_KEYS) {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            state = Object.assign({}, state, parsed);
            state.settings = Object.assign({}, state.settings, parsed.settings || {});
            if (!Array.isArray(state.ownedHeadsets) || state.ownedHeadsets.length === 0) {
              state.ownedHeadsets = ['cardboard'];
            }
            if (!state.bots || typeof state.bots !== 'object') state.bots = {};
            if (!Array.isArray(state.upgrades)) state.upgrades = [];
            if (!Array.isArray(state.claimedQuests)) state.claimedQuests = [];
            break;
          }
        }
      } catch (e) {}
    }

    // Офлайн доход (замедлен в 4 раза от стандартного)
    const now = Date.now();
    const diffSec = Math.min(43200, Math.floor((now - (state.lastSaveTime || now)) / 1000));
    const cps = getIncomePerSec();
    if (diffSec >= 15 && cps > 0) {
      const earned = Math.floor(cps * diffSec * 0.25);
      if (earned > 0) {
        state.money += earned;
        const triggerOfflineModal = () => {
          showGameModal(
            'С возвращением в Meta Store!',
            `Пока вас не было, ваши автокликеры заработали:<br><div style="margin-top:12px;padding:10px;background:#ecfdf5;border:2px solid #10b981;border-radius:12px;font-size:22px;font-weight:800;color:#059669;">+$${formatMoney(earned)}</div>`
          );
        };
        if (window.GTagUpdater && typeof window.GTagUpdater.onReady === 'function') {
          window.GTagUpdater.onReady(triggerOfflineModal);
        } else {
          setTimeout(triggerOfflineModal, 900);
        }
      }
    }
    state.lastSaveTime = now;
    saveGame();
  }

  function saveGame() {
    state.lastSaveTime = Date.now();
    try {
      localStorage.setItem('vrClickerSave_v9', JSON.stringify(state));
    } catch (e) {}
  }

  function getClickPower() {
    const hs = FULL_HEADSETS.find(h => h.id === state.currentHeadset) || FULL_HEADSETS[0];
    let power = hs.cpc;
    for (const upgId of state.upgrades) {
      const u = FULL_UPGRADES.find(x => x.id === upgId);
      if (u && (u.type === 'clickMult' || u.type === 'allMult')) {
        power *= u.mult;
      }
    }
    return Math.max(1, Math.floor(power));
  }

  function getIncomePerSec() {
    if (!state.autoClickOn) return 0;
    let total = 0;
    for (const b of FULL_BOTS) {
      const count = state.bots[b.id] || 0;
      total += count * b.cps;
    }
    for (const upgId of state.upgrades) {
      const u = FULL_UPGRADES.find(x => x.id === upgId);
      if (u && (u.type === 'botMult' || u.type === 'allMult')) {
        total *= u.mult;
      }
    }
    return Math.floor(total);
  }

  let currentTab = 'headsets';

  function updateHeader() {
    const moneyEl = document.getElementById('money-display') || document.getElementById('money');
    const cpcEl = document.getElementById('cpc-display') || document.getElementById('cpc');
    const cpsEl = document.getElementById('cps-display') || document.getElementById('cps');
    const tagsEl = document.getElementById('tags-display') || document.getElementById('tags-count');

    if (moneyEl) moneyEl.textContent = formatMoney(state.money);
    if (cpcEl) cpcEl.textContent = formatMoney(getClickPower());
    if (cpsEl) cpsEl.textContent = formatMoney(getIncomePerSec());
    if (tagsEl) tagsEl.textContent = state.tags || 0;

    const hs = FULL_HEADSETS.find(h => h.id === state.currentHeadset) || FULL_HEADSETS[0];
    const nameEl = document.getElementById('current-headset-name');
    const visEl = document.getElementById('headset-visual') || document.getElementById('click-target');
    const hintEl = document.getElementById('click-hint');

    if (nameEl) nameEl.textContent = hs.name;
    if (visEl) {
      visEl.innerHTML = hs.svg;
      const svg = visEl.querySelector('svg');
      if (svg) {
        svg.style.width = '195px';
        svg.style.height = '195px';
        svg.style.display = 'block';
      }
    }
    if (hintEl) hintEl.textContent = `Нажми по VR-гарнитуре: +$${formatMoney(getClickPower())}`;
  }

  function renderShop() {
    const container = document.getElementById('shop-content');
    if (!container) return;

    if (currentTab === 'headsets') {
      container.innerHTML = FULL_HEADSETS.map(h => {
        const owned = state.ownedHeadsets.includes(h.id);
        const equipped = state.currentHeadset === h.id;
        const canBuy = state.money >= h.cost;
        let btnHtml = '';
        if (equipped) {
          btnHtml = `<button class="buy-btn equipped" disabled style="background:#10b981;color:#fff;">Надето</button>`;
        } else if (owned) {
          btnHtml = `<button class="buy-btn" data-equip="${h.id}" style="background:#0082fb;color:#fff;">Надеть</button>`;
        } else {
          btnHtml = `<button class="buy-btn" data-buy-hs="${h.id}" ${canBuy ? '' : 'disabled'} style="background:${canBuy ? '#0082fb' : '#cbd5e1'};color:#fff;">$${formatMoney(h.cost)}</button>`;
        }
        return `
          <div class="shop-item" style="display:flex;align-items:center;justify-content:space-between;padding:12px;margin-bottom:10px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;">
            <div style="display:flex;align-items:center;gap:12px;">
              <div style="width:52px;height:42px;display:flex;align-items:center;justify-content:center;background:#f8fafc;border-radius:10px;padding:4px;">
                ${h.svg.replace('width="195" height="195"', 'width="44" height="36"')}
              </div>
              <div>
                <div style="font-weight:700;font-size:15px;color:#0f172a;">${h.name}</div>
                <div style="font-size:12px;color:#64748b;">Доход за клик: $${formatMoney(h.cpc)}</div>
              </div>
            </div>
            ${btnHtml}
          </div>
        `;
      }).join('');

      container.querySelectorAll('[data-buy-hs]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-buy-hs');
          const h = FULL_HEADSETS.find(x => x.id === id);
          if (h && state.money >= h.cost && !state.ownedHeadsets.includes(id)) {
            state.money -= h.cost;
            state.ownedHeadsets.push(id);
            state.currentHeadset = id;
            playClickSound();
            saveGame();
            updateHeader();
            renderShop();
          }
        };
      });

      container.querySelectorAll('[data-equip]').forEach(btn => {
        btn.onclick = () => {
          state.currentHeadset = btn.getAttribute('data-equip');
          playClickSound();
          saveGame();
          updateHeader();
          renderShop();
        };
      });
    } else if (currentTab === 'bots') {
      container.innerHTML = FULL_BOTS.map(b => {
        const count = state.bots[b.id] || 0;
        const cost = Math.floor(b.baseCost * Math.pow(1.18, count));
        const canBuy = state.money >= cost;
        return `
          <div class="shop-item" style="display:flex;align-items:center;justify-content:space-between;padding:12px;margin-bottom:10px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;">
            <div>
              <div style="font-weight:700;font-size:15px;color:#0f172a;">${b.name} <span style="color:#0082fb;">(x${count})</span></div>
              <div style="font-size:12px;color:#64748b;">+${formatMoney(b.cps)}/с • ${b.desc}</div>
            </div>
            <button class="buy-btn" data-buy-bot="${b.id}" ${canBuy ? '' : 'disabled'} style="background:${canBuy ? '#0082fb' : '#cbd5e1'};color:#fff;">$${formatMoney(cost)}</button>
          </div>
        `;
      }).join('');

      container.querySelectorAll('[data-buy-bot]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-buy-bot');
          const b = FULL_BOTS.find(x => x.id === id);
          if (!b) return;
          const count = state.bots[b.id] || 0;
          const cost = Math.floor(b.baseCost * Math.pow(1.18, count));
          if (state.money >= cost) {
            state.money -= cost;
            state.bots[b.id] = count + 1;
            playClickSound();
            saveGame();
            updateHeader();
            renderShop();
          }
        };
      });
    } else if (currentTab === 'upgrades') {
      container.innerHTML = FULL_UPGRADES.map(u => {
        const bought = state.upgrades.includes(u.id);
        const canBuy = state.money >= u.cost;
        return `
          <div class="shop-item" style="display:flex;align-items:center;justify-content:space-between;padding:12px;margin-bottom:10px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;">
            <div>
              <div style="font-weight:700;font-size:15px;color:#0f172a;">${u.name}</div>
              <div style="font-size:12px;color:#64748b;">${u.desc}</div>
            </div>
            ${bought
              ? `<button class="buy-btn" disabled style="background:#10b981;color:#fff;">Куплено</button>`
              : `<button class="buy-btn" data-buy-upg="${u.id}" ${canBuy ? '' : 'disabled'} style="background:${canBuy ? '#0082fb' : '#cbd5e1'};color:#fff;">$${formatMoney(u.cost)}</button>`
            }
          </div>
        `;
      }).join('');

      container.querySelectorAll('[data-buy-upg]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-buy-upg');
          const u = FULL_UPGRADES.find(x => x.id === id);
          if (u && state.money >= u.cost && !state.upgrades.includes(id)) {
            state.money -= u.cost;
            state.upgrades.push(id);
            playClickSound();
            saveGame();
            updateHeader();
            renderShop();
          }
        };
      });
    } else if (currentTab === 'quests') {
      container.innerHTML = QUESTS.map(q => {
        const claimed = state.claimedQuests.includes(q.id);
        let prog = 0;
        if (q.type === 'clicks') prog = state.totalClicks;
        else if (q.type === 'tags') prog = state.tags;
        else if (q.type === 'headsets') prog = state.ownedHeadsets.length;
        const done = prog >= q.target;
        return `
          <div class="shop-item" style="display:flex;align-items:center;justify-content:space-between;padding:12px;margin-bottom:10px;background:#fff;border:1px solid #e2e8f0;border-radius:14px;">
            <div>
              <div style="font-weight:700;font-size:15px;color:#0f172a;">${q.title}</div>
              <div style="font-size:12px;color:#64748b;">Прогресс: ${Math.min(prog, q.target)} / ${q.target} • Награда: $${formatMoney(q.reward)}</div>
            </div>
            ${claimed
              ? `<button class="buy-btn" disabled style="background:#94a3b8;color:#fff;">Получено</button>`
              : `<button class="buy-btn" data-claim="${q.id}" ${done ? '' : 'disabled'} style="background:${done ? '#10b981' : '#cbd5e1'};color:#fff;">Забрать</button>`
            }
          </div>
        `;
      }).join('');

      container.querySelectorAll('[data-claim]').forEach(btn => {
        btn.onclick = () => {
          const id = btn.getAttribute('data-claim');
          const q = QUESTS.find(x => x.id === id);
          if (q && !state.claimedQuests.includes(id)) {
            state.claimedQuests.push(id);
            state.money += q.reward;
            playClickSound();
            saveGame();
            updateHeader();
            renderShop();
          }
        };
      });
    } else if (currentTab === 'multiplayer') {
      const code = (window.GTagMultiplayer && window.GTagMultiplayer.roomCode) ? window.GTagMultiplayer.roomCode : 'Не создана';
      container.innerHTML = `
        <div style="padding:14px;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;">
          <h3 style="margin:0 0 8px;font-size:16px;color:#0f172a;">🌐 Игра с другом по коду комнаты</h3>
          <p style="margin:0 0 12px;font-size:13px;color:#475569;">Создай комнату — наверху появится твой код. Отправь его другу или введи код друга ниже.</p>
          <button id="mp-create-btn" style="width:100%;padding:11px;background:#0082fb;color:#fff;border:none;border-radius:12px;font-weight:700;cursor:pointer;margin-bottom:10px;">+ Создать комнату</button>
          <div style="display:flex;gap:8px;margin-bottom:10px;">
            <input id="mp-join-input" placeholder="Код друга (GT-1234)" style="flex:1;padding:10px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;">
            <button id="mp-join-btn" style="padding:10px 16px;background:#10b981;color:#fff;border:none;border-radius:10px;font-weight:700;cursor:pointer;">Войти</button>
          </div>
          <div id="mp-status-text" style="font-size:13px;color:#64748b;">Текущий код: <b>${code}</b></div>
        </div>
      `;
      const createBtn = document.getElementById('mp-create-btn');
      const joinBtn = document.getElementById('mp-join-btn');
      if (createBtn) {
        createBtn.onclick = () => {
          if (window.GTagMultiplayer && typeof window.GTagMultiplayer.createRoom === 'function') {
            window.GTagMultiplayer.createRoom();
          }
        };
      }
      if (joinBtn) {
        joinBtn.onclick = () => {
          const val = (document.getElementById('mp-join-input').value || '').trim().toUpperCase();
          if (val && window.GTagMultiplayer && typeof window.GTagMultiplayer.joinRoom === 'function') {
            window.GTagMultiplayer.joinRoom(val);
          }
        };
      }
    } else if (currentTab === 'gtag' && window.GTagUpgrades && typeof window.GTagUpgrades.renderTab === 'function') {
      window.GTagUpgrades.renderTab(container, state, () => {
        saveGame();
        updateHeader();
      });
    }
  }

  function launchGorillaTag() {
    playClickSound();
    if (window.GTagGame && typeof window.GTagGame.open === 'function') {
      window.GTagGame.open(state, {
        onAddMoney: (amount) => {
          state.money = Math.max(0, state.money + amount);
          saveGame();
          updateHeader();
        },
        onTag: (reward) => {
          state.tags = (state.tags || 0) + 1;
          state.money += reward;
          saveGame();
          updateHeader();
        },
        onExit: () => {
          saveGame();
          updateHeader();
          renderShop();
        }
      });
    } else {
      showGameModal('Загрузка 3D-мира...', 'Модуль Gorilla Tag ещё загружается. Подождите 2 секунды и нажмите кнопку снова.');
    }
  }

  function initUI() {
    loadGame();

    // Подключаем вкладку ГТаг от gtag_upgrades.js, если он загружен
    if (window.GTagUpgrades && typeof window.GTagUpgrades.init === 'function') {
      try {
        window.GTagUpgrades.init(state, () => { saveGame(); updateHeader(); });
      } catch (e) {}
    }

    // Клик по центральному VR-шлему
    const clickCircle = document.getElementById('click-circle') || document.getElementById('headset-visual');
    if (clickCircle) {
      clickCircle.onclick = () => {
        const gain = getClickPower();
        state.money += gain;
        state.totalClicks += 1;
        playClickSound();
        clickCircle.style.transform = 'scale(0.94)';
        setTimeout(() => { clickCircle.style.transform = 'scale(1)'; }, 90);
        updateHeader();
        if (currentTab === 'headsets' || currentTab === 'bots' || currentTab === 'upgrades') {
          renderShop();
        }
      };
    }

    // Кнопка запуска Gorilla Tag (3D)
    const gtagBtn = document.getElementById('play-gtag-btn') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Gorilla Tag'));
    if (gtagBtn) {
      gtagBtn.onclick = launchGorillaTag;
    }

    // Кнопка автокликера ВКЛ/ВЫКЛ
    const autoBtn = document.getElementById('toggle-autoclick-btn') || Array.from(document.querySelectorAll('button')).find(b => b.textContent.includes('Автокликер'));
    if (autoBtn) {
      autoBtn.textContent = `🤖 Автокликер: ${state.autoClickOn ? 'ВКЛ' : 'ВЫКЛ'}`;
      autoBtn.onclick = () => {
        state.autoClickOn = !state.autoClickOn;
        autoBtn.textContent = `🤖 Автокликер: ${state.autoClickOn ? 'ВКЛ' : 'ВЫКЛ'}`;
        playClickSound();
        saveGame();
        updateHeader();
      };
    }

    // Вкладки магазина
    document.querySelectorAll('.tab-btn').forEach(btn => {
      if (btn.textContent.trim().includes('Боты')) {
        btn.innerHTML = '⚡ Авто кликер';
      }
      btn.onclick = () => {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        const tabAttr = btn.getAttribute('data-tab');
        if (tabAttr) {
          currentTab = tabAttr;
        } else {
          const txt = btn.textContent;
          if (txt.includes('Шлемы')) currentTab = 'headsets';
          else if (txt.includes('Авто') || txt.includes('Боты')) currentTab = 'bots';
          else if (txt.includes('Улучш')) currentTab = 'upgrades';
          else if (txt.includes('Задан')) currentTab = 'quests';
          else if (txt.includes('Multipleer') || txt.includes('Мульти')) currentTab = 'multiplayer';
          else if (txt.includes('ГТаг')) currentTab = 'gtag';
        }
        playClickSound();
        renderShop();
      };
    });

    // Настройки
    const settingsBtn = document.getElementById('settings-btn');
    const settingsModal = document.getElementById('settings-modal');
    const closeSettingsBtn = document.getElementById('close-settings-btn');
    const saveSettingsBtn = document.getElementById('save-settings-btn');
    const resetProgressBtn = document.getElementById('reset-progress-btn');

    if (settingsBtn && settingsModal) {
      settingsBtn.onclick = () => {
        const nickIn = document.getElementById('setting-nick');
        const colIn = document.getElementById('setting-color');
        const sndIn = document.getElementById('setting-sound');
        const sensIn = document.getElementById('setting-sens');
        const fovIn = document.getElementById('setting-fov');
        if (nickIn) nickIn.value = state.settings.nick || 'GorillaPlayer';
        if (colIn) colIn.value = state.settings.color || '#3a86ff';
        if (sndIn) sndIn.checked = !!state.settings.sound;
        if (sensIn) sensIn.value = state.settings.sens || 1.0;
        if (fovIn) fovIn.value = state.settings.fov || 80;
        settingsModal.style.display = 'flex';
      };
    }
    if (closeSettingsBtn && settingsModal) {
      closeSettingsBtn.onclick = () => { settingsModal.style.display = 'none'; };
    }
    if (saveSettingsBtn && settingsModal) {
      saveSettingsBtn.onclick = () => {
        const nickIn = document.getElementById('setting-nick');
        const colIn = document.getElementById('setting-color');
        const sndIn = document.getElementById('setting-sound');
        const sensIn = document.getElementById('setting-sens');
        const fovIn = document.getElementById('setting-fov');
        if (nickIn) state.settings.nick = nickIn.value.trim() || 'GorillaPlayer';
        if (colIn) state.settings.color = colIn.value;
        if (sndIn) state.settings.sound = sndIn.checked;
        if (sensIn) state.settings.sens = parseFloat(sensIn.value) || 1.0;
        if (fovIn) state.settings.fov = parseInt(fovIn.value, 10) || 80;
        saveGame();
        settingsModal.style.display = 'none';
      };
    }
    if (resetProgressBtn) {
      resetProgressBtn.onclick = () => {
        SAVE_KEYS.forEach(k => localStorage.removeItem(k));
        location.reload();
      };
    }

    updateHeader();
    renderShop();

    // Пассивный доход каждую секунду
    setInterval(() => {
      const cps = getIncomePerSec();
      if (cps > 0) {
        state.money += cps;
        updateHeader();
        if (currentTab === 'headsets' || currentTab === 'bots' || currentTab === 'upgrades') {
          renderShop();
        }
      }
    }, 1000);

    // Автосохранение каждые 5 секунд
    setInterval(saveGame, 5000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initUI);
  } else {
    initUI();
  }
})();
