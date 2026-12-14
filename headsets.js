const GameData = (() => {
    const HEADSETS = [
        {
            id: 0,
            name: "Google Cardboard",
            price: 0,
            cpc: 1,
            svg: '<svg viewBox="0 0 180 110"><path d="M22 30 L158 30 L164 85 L106 85 L90 70 L74 85 L16 85 Z" fill="#c68b59" stroke="#7c4d25" stroke-width="3"/><path d="M22 30 L34 18 L146 18 L158 30 Z" fill="#d9a06c" stroke="#7c4d25" stroke-width="2.5"/><circle cx="58" cy="56" r="15" fill="#1e293b" stroke="#5c3616" stroke-width="3"/><circle cx="122" cy="56" r="15" fill="#1e293b" stroke="#5c3616" stroke-width="3"/><circle cx="54" cy="52" r="4" fill="#38bdf8" opacity="0.7"/><circle cx="118" cy="52" r="4" fill="#38bdf8" opacity="0.7"/><rect x="132" y="18" width="12" height="10" rx="2" fill="#475569"/></svg>'
        },
        {
            id: 1,
            name: "Samsung Gear VR",
            price: 250,
            cpc: 4,
            svg: '<svg viewBox="0 0 180 110"><path d="M12 42 Q90 12 168 42" fill="none" stroke="#1e293b" stroke-width="8" stroke-linecap="round"/><rect x="24" y="34" width="132" height="54" rx="22" fill="#f8fafc" stroke="#64748b" stroke-width="3"/><rect x="36" y="42" width="108" height="38" rx="14" fill="#0f172a"/><text x="90" y="65" text-anchor="middle" fill="#94a3b8" font-family="sans-serif" font-size="11" font-weight="bold" letter-spacing="2">SAMSUNG</text><circle cx="144" cy="61" r="4" fill="#38bdf8"/></svg>'
        },
        {
            id: 2,
            name: "Oculus Go",
            price: 1500,
            cpc: 15,
            svg: '<svg viewBox="0 0 180 110"><path d="M14 45 Q90 14 166 45" fill="none" stroke="#94a3b8" stroke-width="9" stroke-linecap="round"/><rect x="26" y="34" width="128" height="54" rx="24" fill="#cbd5e1" stroke="#475569" stroke-width="3"/><rect x="34" y="40" width="112" height="42" rx="18" fill="#e2e8f0"/><ellipse cx="90" cy="61" rx="20" ry="9" fill="none" stroke="#64748b" stroke-width="3"/></svg>'
        },
        {
            id: 3,
            name: "PlayStation VR2",
            price: 9500,
            cpc: 60,
            svg: '<svg viewBox="0 0 180 110"><path d="M14 38 Q90 4 166 38" fill="none" stroke="#f8fafc" stroke-width="11" stroke-linecap="round"/><path d="M14 38 Q90 4 166 38" fill="none" stroke="#0f172a" stroke-width="4" stroke-linecap="round"/><rect x="24" y="34" width="132" height="54" rx="24" fill="#ffffff" stroke="#334155" stroke-width="3"/><rect x="34" y="44" width="112" height="34" rx="14" fill="#1e293b"/><circle cx="42" cy="44" r="4" fill="#38bdf8"/><circle cx="138" cy="44" r="4" fill="#38bdf8"/><circle cx="42" cy="78" r="4" fill="#38bdf8"/><circle cx="138" cy="78" r="4" fill="#38bdf8"/></svg>'
        },
        {
            id: 4,
            name: "Meta Quest 2",
            price: 65000,
            cpc: 260,
            svg: '<svg viewBox="0 0 180 110"><path d="M14 44 Q90 12 166 44" fill="none" stroke="#e2e8f0" stroke-width="10" stroke-linecap="round"/><rect x="24" y="32" width="132" height="58" rx="26" fill="#f8fafc" stroke="#64748b" stroke-width="3"/><circle cx="38" cy="44" r="4.5" fill="#0f172a"/><circle cx="142" cy="44" r="4.5" fill="#0f172a"/><circle cx="38" cy="78" r="4.5" fill="#0f172a"/><circle cx="142" cy="78" r="4.5" fill="#0f172a"/><path d="M74 61 C74 53 84 53 90 61 C96 69 106 69 106 61 C106 53 96 53 90 61 C84 69 74 69 74 61 Z" fill="none" stroke="#0064e0" stroke-width="3"/></svg>'
        },
        {
            id: 5,
            name: "Meta Quest 3",
            price: 450000,
            cpc: 1200,
            svg: '<svg viewBox="0 0 180 110"><path d="M14 44 Q90 12 166 44" fill="none" stroke="#cbd5e1" stroke-width="10" stroke-linecap="round"/><rect x="24" y="32" width="132" height="56" rx="25" fill="#ffffff" stroke="#475569" stroke-width="3"/><rect x="46" y="45" width="18" height="30" rx="9" fill="#0f172a"/><circle cx="55" cy="53" r="3.5" fill="#38bdf8"/><circle cx="55" cy="67" r="3.5" fill="#64748b"/><rect x="81" y="47" width="18" height="26" rx="9" fill="#0f172a"/><circle cx="90" cy="60" r="4" fill="#22c55e"/><rect x="116" y="45" width="18" height="30" rx="9" fill="#0f172a"/><circle cx="125" cy="53" r="3.5" fill="#38bdf8"/><circle cx="125" cy="67" r="3.5" fill="#64748b"/></svg>'
        },
        {
            id: 6,
            name: "Valve Index",
            price: 3200000,
            cpc: 6000,
            svg: '<svg viewBox="0 0 180 110"><path d="M12 42 Q90 8 168 42" fill="none" stroke="#1e293b" stroke-width="11" stroke-linecap="round"/><rect x="22" y="32" width="136" height="58" rx="22" fill="#0f172a" stroke="#334155" stroke-width="3"/><rect x="34" y="40" width="112" height="42" rx="14" fill="#1e293b"/><circle cx="56" cy="61" r="10" fill="#020617" stroke="#38bdf8" stroke-width="2.5"/><circle cx="124" cy="61" r="10" fill="#020617" stroke="#38bdf8" stroke-width="2.5"/><rect x="85" y="42" width="10" height="38" rx="4" fill="#38bdf8" opacity="0.6"/></svg>'
        },
        {
            id: 7,
            name: "HTC Vive Pro 2",
            price: 24000000,
            cpc: 32000,
            svg: '<svg viewBox="0 0 180 110"><path d="M14 42 Q90 10 166 42" fill="none" stroke="#1e3a8a" stroke-width="10" stroke-linecap="round"/><rect x="24" y="32" width="132" height="58" rx="20" fill="#1e40af" stroke="#0f172a" stroke-width="3"/><circle cx="58" cy="61" r="12" fill="#0f172a" stroke="#60a5fa" stroke-width="2"/><circle cx="122" cy="61" r="12" fill="#0f172a" stroke="#60a5fa" stroke-width="2"/><polygon points="90,46 102,72 78,72" fill="#0f172a" stroke="#38bdf8" stroke-width="2"/></svg>'
        },
        {
            id: 8,
            name: "Bigscreen Beyond",
            price: 180000000,
            cpc: 175000,
            svg: '<svg viewBox="0 0 180 110"><path d="M16 54 Q90 36 164 54" fill="none" stroke="#0f172a" stroke-width="7" stroke-linecap="round"/><rect x="30" y="42" width="120" height="38" rx="16" fill="#020617" stroke="#475569" stroke-width="3"/><rect x="38" y="48" width="46" height="26" rx="10" fill="#1e293b"/><rect x="96" y="48" width="46" height="26" rx="10" fill="#1e293b"/><circle cx="140" cy="52" r="2.5" fill="#22c55e"/></svg>'
        },
        {
            id: 9,
            name: "Varjo XR-4",
            price: 1400000000,
            cpc: 950000,
            svg: '<svg viewBox="0 0 180 110"><path d="M14 40 Q90 8 166 40" fill="none" stroke="#334155" stroke-width="10" stroke-linecap="round"/><rect x="22" y="30" width="136" height="60" rx="18" fill="#1e293b" stroke="#0f172a" stroke-width="3"/><circle cx="56" cy="58" r="13" fill="#020617" stroke="#f59e0b" stroke-width="3"/><circle cx="124" cy="58" r="13" fill="#020617" stroke="#f59e0b" stroke-width="3"/><rect x="82" y="42" width="16" height="34" rx="6" fill="#0f172a" stroke="#94a3b8" stroke-width="1.5"/></svg>'
        },
        {
            id: 10,
            name: "Apple Vision Pro",
            price: 12000000000,
            cpc: 5500000,
            svg: '<svg viewBox="0 0 180 110"><defs><linearGradient id="avpGlass" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a"/><stop offset="50%" stop-color="#1e293b"/><stop offset="100%" stop-color="#38bdf8"/></linearGradient></defs><path d="M14 48 Q90 16 166 48" fill="none" stroke="#e2e8f0" stroke-width="12" stroke-linecap="round"/><rect x="22" y="34" width="136" height="54" rx="27" fill="#cbd5e1" stroke="#64748b" stroke-width="3"/><rect x="26" y="38" width="128" height="46" rx="23" fill="url(#avpGlass)"/><path d="M44 46 Q90 38 136 46" fill="none" stroke="#ffffff" stroke-width="3" opacity="0.45" stroke-linecap="round"/><circle cx="136" cy="34" r="5" fill="#94a3b8" stroke="#334155" stroke-width="1.5"/></svg>'
        },
        {
            id: 11,
            name: "Neural VR X-9000",
            price: 150000000000,
            cpc: 35000000,
            svg: '<svg viewBox="0 0 180 110"><path d="M12 42 Q90 4 168 42" fill="none" stroke="#7c3aed" stroke-width="10" stroke-linecap="round"/><rect x="20" y="30" width="140" height="60" rx="26" fill="#090d16" stroke="#a855f7" stroke-width="3.5"/><path d="M36 60 Q63 40 90 60 Q117 80 144 60" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round"/><circle cx="56" cy="58" r="7" fill="#f43f5e"/><circle cx="124" cy="58" r="7" fill="#f43f5e"/></svg>'
        }
    ];

    const AUTOCLICKERS = [
        { id: 0, name: "Скрипт авто-тапа", basePrice: 80, cps: 1 },
        { id: 1, name: "Механический палец", basePrice: 650, cps: 6 },
        { id: 2, name: "Мини-ферма Quest 2", basePrice: 4800, cps: 32 },
        { id: 3, name: "VR-клуб в подвале", basePrice: 36000, cps: 180 },
        { id: 4, name: "ИИ-симулятор рук", basePrice: 280000, cps: 980 },
        { id: 5, name: "Дата-центр Meta", basePrice: 2200000, cps: 5400 },
        { id: 6, name: "Спутниковая сеть VR", basePrice: 18000000, cps: 30000 },
        { id: 7, name: "Фабрика нейрочипов", basePrice: 150000000, cps: 170000 },
        { id: 8, name: "Орбитальный VR-реактор", basePrice: 1300000000, cps: 950000 },
        { id: 9, name: "Квантовая метавселенная", basePrice: 12000000000, cps: 5500000 }
    ];

    const UPGRADES = [
        { id: 0, name: "Контроллеры Touch Pro", basePrice: 350, desc: "Доход за клик x1.4" },
        { id: 1, name: "Разгон экрана 120Hz", basePrice: 1200, desc: "Доход автокликеров x1.5" },
        { id: 2, name: "Магнитная зарядка", basePrice: 6000, desc: "Доход за клик x1.6" },
        { id: 3, name: "Оптоволокно Link Cable", basePrice: 32000, desc: "Доход автокликеров x1.75" },
        { id: 4, name: "Трекинг всего тела", basePrice: 160000, desc: "+$150 к награде за таг в ГТаге" },
        { id: 5, name: "Блинные линзы Pancake", basePrice: 850000, desc: "Доход за клик x2.0" },
        { id: 6, name: "Базовые станции 2.0", basePrice: 4500000, desc: "+$1,000 к награде за таг в ГТаге" },
        { id: 7, name: "Тактильный костюм", basePrice: 25000000, desc: "Доход автокликеров x2.0" },
        { id: 8, name: "Нейроинтерфейс Beta", basePrice: 140000000, desc: "+$15,000 к награде за таг в ГТаге" },
        { id: 9, name: "Квантовый чип реальности", basePrice: 900000000, desc: "Весь доход x2.0" }
    ];

    function formatMoney(num) {
        if (!isFinite(num) || num < 0) return "0";
        if (num < 1000) return Math.floor(num).toString();
        const suffixes = ["", "K", "M", "B", "T", "Qa", "Qi"];
        const tier = Math.min(Math.floor(Math.log10(num) / 3), suffixes.length - 1);
        const scaled = num / Math.pow(1000, tier);
        return scaled.toFixed(scaled < 10 ? 2 : 1) + suffixes[tier];
    }

    return { HEADSETS, AUTOCLICKERS, UPGRADES, formatMoney };
})();
