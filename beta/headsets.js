// VR Clicker & Gorilla Tag - VR Headsets, Autoclickers & Upgrades Catalog
window.VR_HEADSETS = [
  {
    id: 'cardboard',
    name: 'Google Cardboard',
    price: 0,
    cps: 1,
    desc: 'Базовые картонные VR-очки для смартфона',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="25" y="25" width="150" height="80" rx="10" fill="#c89d6c" stroke="#8c6239" stroke-width="4"/>
      <path d="M25 55 L15 45 L15 85 L25 75 Z" fill="#b08454" stroke="#8c6239" stroke-width="3"/>
      <path d="M175 55 L185 45 L185 85 L175 75 Z" fill="#b08454" stroke="#8c6239" stroke-width="3"/>
      <path d="M85 105 L100 85 L115 105 Z" fill="#2b2d42"/>
      <circle cx="65" cy="65" r="22" fill="#1d3557" stroke="#5c4033" stroke-width="4"/>
      <circle cx="60" cy="59" r="6" fill="#a8dadc" opacity="0.6"/>
      <circle cx="135" cy="65" r="22" fill="#1d3557" stroke="#5c4033" stroke-width="4"/>
      <circle cx="130" cy="59" r="6" fill="#a8dadc" opacity="0.6"/>
      <rect x="97" y="25" width="6" height="60" fill="#8c6239"/>
    </svg>`
  },
  {
    id: 'gearvr',
    name: 'Samsung Gear VR',
    price: 150,
    cps: 4,
    desc: 'Мобильная гарнитура с сенсорной панелью сбоку',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M30 40 C30 25, 170 25, 170 40 L175 90 C175 105, 25 105, 25 90 Z" fill="#2b2d42" stroke="#111" stroke-width="4"/>
      <rect x="38" y="38" width="124" height="54" rx="12" fill="#1a1b26"/>
      <rect x="45" y="45" width="110" height="40" rx="8" fill="#0082fb" opacity="0.25"/>
      <path d="M85 102 L100 86 L115 102 Z" fill="#0d0e12"/>
      <rect x="172" y="50" width="10" height="30" rx="4" fill="#4a4e69"/>
    </svg>`
  },
  {
    id: 'oculusgo',
    name: 'Oculus Go',
    price: 600,
    cps: 12,
    desc: 'Первый автономный VR-шлем от Oculus',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="28" y="28" width="144" height="74" rx="22" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/>
      <rect x="36" y="35" width="128" height="60" rx="16" fill="#cbd5e1"/>
      <path d="M85 102 L100 86 L115 102 Z" fill="#334155"/>
      <rect x="15" y="54" width="13" height="22" rx="4" fill="#64748b"/>
      <rect x="172" y="54" width="13" height="22" rx="4" fill="#64748b"/>
      <circle cx="100" cy="65" r="7" fill="none" stroke="#64748b" stroke-width="2.5"/>
    </svg>`
  },
  {
    id: 'psvr2',
    name: 'PlayStation VR2',
    price: 2500,
    cps: 35,
    desc: 'OLED-дисплеи 4K HDR и отслеживание глаз',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 45 C20 15, 180 15, 180 45" fill="none" stroke="#f8fafc" stroke-width="10" stroke-linecap="round"/>
      <rect x="26" y="36" width="148" height="66" rx="26" fill="#f8fafc" stroke="#cbd5e1" stroke-width="4"/>
      <rect x="34" y="44" width="132" height="50" rx="20" fill="#0f172a"/>
      <circle cx="46" cy="52" r="4" fill="#38bdf8"/>
      <circle cx="154" cy="52" r="4" fill="#38bdf8"/>
      <circle cx="46" cy="86" r="4" fill="#38bdf8"/>
      <circle cx="154" cy="86" r="4" fill="#38bdf8"/>
      <path d="M85 102 L100 86 L115 102 Z" fill="#020617"/>
    </svg>`
  },
  {
    id: 'quest2',
    name: 'Meta Quest 2',
    price: 9000,
    cps: 95,
    desc: 'Народный бестселлер автономного VR',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="26" y="28" width="148" height="74" rx="24" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
      <circle cx="40" cy="42" r="5" fill="#1e293b"/>
      <circle cx="160" cy="42" r="5" fill="#1e293b"/>
      <circle cx="40" cy="88" r="5" fill="#1e293b"/>
      <circle cx="160" cy="88" r="5" fill="#1e293b"/>
      <path d="M84 102 L100 84 L116 102 Z" fill="#1e293b"/>
      <rect x="12" y="54" width="14" height="22" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
      <rect x="174" y="54" width="14" height="22" rx="4" fill="#e2e8f0" stroke="#94a3b8" stroke-width="2"/>
    </svg>`
  },
  {
    id: 'quest3',
    name: 'Meta Quest 3',
    price: 32000,
    cps: 260,
    desc: 'Тонкий корпус, линзы Pancake и цветной Passthrough',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="24" y="30" width="152" height="68" rx="24" fill="#ffffff" stroke="#94a3b8" stroke-width="4"/>
      <rect x="52" y="46" width="18" height="36" rx="9" fill="#0f172a"/>
      <circle cx="61" cy="56" r="4" fill="#38bdf8"/>
      <circle cx="61" cy="72" r="4" fill="#64748b"/>
      <rect x="91" y="46" width="18" height="36" rx="9" fill="#0f172a"/>
      <circle cx="100" cy="64" r="5" fill="#38bdf8"/>
      <rect x="130" y="46" width="18" height="36" rx="9" fill="#0f172a"/>
      <circle cx="139" cy="56" r="4" fill="#38bdf8"/>
      <circle cx="139" cy="72" r="4" fill="#64748b"/>
      <path d="M84 98 L100 82 L116 98 Z" fill="#1e293b"/>
      <rect x="10" y="53" width="14" height="22" rx="4" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
      <rect x="176" y="53" width="14" height="22" rx="4" fill="#f1f5f9" stroke="#94a3b8" stroke-width="2"/>
    </svg>`
  },
  {
    id: 'valveindex',
    name: 'Valve Index',
    price: 115000,
    cps: 720,
    desc: 'Эталонный трекинг SteamVR и частота 144 Гц',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="24" y="28" width="152" height="74" rx="20" fill="#1e293b" stroke="#0f172a" stroke-width="4"/>
      <rect x="34" y="36" width="132" height="58" rx="14" fill="#090d16"/>
      <circle cx="68" cy="65" r="14" fill="#020617" stroke="#38bdf8" stroke-width="3"/>
      <circle cx="132" cy="65" r="14" fill="#020617" stroke="#38bdf8" stroke-width="3"/>
      <path d="M84 102 L100 84 L116 102 Z" fill="#020617"/>
      <rect x="10" y="50" width="14" height="28" rx="4" fill="#334155"/>
      <rect x="176" y="50" width="14" height="28" rx="4" fill="#334155"/>
    </svg>`
  },
  {
    id: 'vivepro2',
    name: 'HTC Vive Pro 2',
    price: 420000,
    cps: 1950,
    desc: 'Разрешение 5K и широкий угол обзора 120°',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="24" y="28" width="152" height="74" rx="22" fill="#1d4ed8" stroke="#1e3a8a" stroke-width="4"/>
      <polygon points="100,40 126,84 74,84" fill="#0f172a" stroke="#60a5fa" stroke-width="3"/>
      <circle cx="52" cy="54" r="6" fill="#0f172a"/>
      <circle cx="148" cy="54" r="6" fill="#0f172a"/>
      <path d="M84 102 L100 86 L116 102 Z" fill="#0f172a"/>
    </svg>`
  },
  {
    id: 'bigscreen',
    name: 'Bigscreen Beyond',
    price: 1500000,
    cps: 5400,
    desc: 'Сверхлёгкий микро-OLED шлем весом всего 127 грамм',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="34" y="42" width="132" height="46" rx="18" fill="#0f172a" stroke="#334155" stroke-width="4"/>
      <rect x="42" y="48" width="116" height="34" rx="12" fill="#1e1b4b"/>
      <path d="M46 52 L154 52" stroke="#818cf8" stroke-width="3" opacity="0.6"/>
      <path d="M88 88 L100 76 L112 88 Z" fill="#020617"/>
      <rect x="18" y="56" width="16" height="18" rx="4" fill="#334155"/>
      <rect x="166" y="56" width="16" height="18" rx="4" fill="#334155"/>
    </svg>`
  },
  {
    id: 'varjoxr4',
    name: 'Varjo XR-4',
    price: 5500000,
    cps: 15000,
    desc: 'Профессиональная гарнитура смешанной реальности',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="22" y="26" width="156" height="78" rx="18" fill="#334155" stroke="#0f172a" stroke-width="4"/>
      <rect x="34" y="36" width="132" height="58" rx="12" fill="#0f172a"/>
      <circle cx="72" cy="65" r="16" fill="#1e293b" stroke="#94a3b8" stroke-width="3"/>
      <circle cx="72" cy="65" r="7" fill="#38bdf8"/>
      <circle cx="128" cy="65" r="16" fill="#1e293b" stroke="#94a3b8" stroke-width="3"/>
      <circle cx="128" cy="65" r="7" fill="#38bdf8"/>
    </svg>`
  },
  {
    id: 'visionpro',
    name: 'Apple Vision Pro',
    price: 20000000,
    cps: 45000,
    desc: 'Пространственный компьютер с изогнутым стеклом EyeSight',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="22" y="30" width="156" height="70" rx="32" fill="#e2e8f0" stroke="#94a3b8" stroke-width="4"/>
      <rect x="28" y="35" width="144" height="60" rx="28" fill="#090d16"/>
      <path d="M40 44 C75 38, 125 38, 160 44" fill="none" stroke="#38bdf8" stroke-width="4" opacity="0.55" stroke-linecap="round"/>
      <ellipse cx="72" cy="65" rx="18" ry="12" fill="#1d4ed8" opacity="0.35"/>
      <ellipse cx="128" cy="65" rx="18" ry="12" fill="#1d4ed8" opacity="0.35"/>
      <path d="M84 100 L100 84 L116 100 Z" fill="#020617"/>
      <rect x="8" y="52" width="14" height="26" rx="6" fill="#cbd5e1"/>
      <rect x="178" y="52" width="14" height="26" rx="6" fill="#cbd5e1"/>
    </svg>`
  },
  {
    id: 'neuralvr',
    name: 'Neural VR X-9000',
    price: 85000000,
    cps: 150000,
    desc: 'Нейроинтерфейс полного погружения нового поколения',
    svg: `<svg viewBox="0 0 200 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="26" width="160" height="78" rx="28" fill="#1e1b4b" stroke="#8b5cf6" stroke-width="4"/>
      <rect x="32" y="38" width="136" height="54" rx="20" fill="#090d16"/>
      <path d="M42 65 L75 65 L88 48 L112 82 L125 65 L158 65" fill="none" stroke="#a855f7" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="100" cy="65" r="24" fill="none" stroke="#38bdf8" stroke-width="2" stroke-dasharray="6 4"/>
    </svg>`
  }
];

window.VR_AUTOCLICKERS = [
  { id: 'ac1', name: 'Скрипт авто-тапа', baseCost: 50, cps: 1, icon: '🖱️' },
  { id: 'ac2', name: 'Мини-бот Gorilla', baseCost: 250, cps: 5, icon: '🤖' },
  { id: 'ac3', name: 'Базовая станция SteamVR', baseCost: 1200, cps: 22, icon: '📡' },
  { id: 'ac4', name: 'VR-стенд в торговом центре', baseCost: 5500, cps: 90, icon: '🏬' },
  { id: 'ac5', name: 'Киберспортивный VR-клуб', baseCost: 24000, cps: 340, icon: '🏟️' },
  { id: 'ac6', name: 'Студия VR-разработки', baseCost: 110000, cps: 1250, icon: '💻' },
  { id: 'ac7', name: 'Фабрика линз Pancake', baseCost: 480000, cps: 4600, icon: '🏭' },
  { id: 'ac8', name: 'Облачный VR-кластер', baseCost: 2200000, cps: 18000, icon: '☁️' },
  { id: 'ac9', name: 'Глобальная Метавселенная', baseCost: 9500000, cps: 68000, icon: '🌐' },
  { id: 'ac10', name: 'Квантовый симулятор реальности', baseCost: 45000000, cps: 260000, icon: '⚛️' }
];

window.VR_UPGRADES = [
  { id: 'up1', name: 'Контроллеры Touch Plus', price: 100, type: 'clickMult', mult: 1.5, desc: 'Увеличивает доход за каждый клик в 1.5 раза', icon: '🎮' },
  { id: 'up2', name: 'Ремешок Elite Strap', price: 450, type: 'autoMult', mult: 1.5, desc: 'Ускоряет все автокликеры в 1.5 раза', icon: '🔋' },
  { id: 'up3', name: 'Кабель Oculus Link', price: 1800, type: 'clickMult', mult: 2.0, desc: 'Удваивает доход за ручные тапы по шлему', icon: '🔌' },
  { id: 'up4', name: 'Трекинг пальцев Hand Tracking', price: 7500, type: 'autoMult', mult: 2.0, desc: 'Удваивает прибыль всех автокликеров', icon: '🖐️' },
  { id: 'up5', name: 'Беспроводной Wi-Fi 6E роутер', price: 30000, type: 'clickMult', mult: 2.0, desc: 'Ещё раз удваивает доход за каждый клик', icon: '📶' },
  { id: 'up6', name: 'Тактильный жилет bHaptics', price: 120000, type: 'autoMult', mult: 2.0, desc: 'Удваивает скорость работы всех автокликеров', icon: '🦺' },
  { id: 'up7', name: 'Беговая VR-дорожка Omni', price: 500000, type: 'clickMult', mult: 2.5, desc: 'Увеличивает доход за клик в 2.5 раза', icon: '🏃' },
  { id: 'up8', name: 'VR-перчатки с обратной отдачей', price: 2000000, type: 'autoMult', mult: 2.5, desc: 'Увеличивает пассивный доход в 2.5 раза', icon: '🧤' },
  { id: 'up9', name: 'ИИ-генератор VR-миров', price: 8500000, type: 'clickMult', mult: 3.0, desc: 'Утраивает доход за каждый клик', icon: '🧠' },
  { id: 'up10', name: 'Квантовый чип Meta Reality', price: 35000000, type: 'autoMult', mult: 3.0, desc: 'Утраивает доход всех автокликеров', icon: '💎' }
];

window.formatMoney = function(n) {
  if (n === undefined || n === null || isNaN(n)) return '0';
  if (n < 1000) return Math.floor(n).toString();
  const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
  const order = Math.min(Math.floor(Math.log10(n) / 3) - 1, units.length - 1);
  const num = n / Math.pow(1000, order + 1);
  return num.toFixed(num >= 100 ? 0 : num >= 10 ? 1 : 2).replace(/\.0+$/, '') + units[order];
};
