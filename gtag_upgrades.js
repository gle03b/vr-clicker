// gtag_upgrades.js - Прокачка характеристик и магазин 3D-шапок для Gorilla Tag
const GTagShop = (() => {
    const PERKS = [
        { id: 'speed', name: '⚡ Турбо-лапы (Скорость бега)', basePrice: 400, mult: 1.75, maxLvl: 10, desc: '+1.2 к скорости бега в 3D (база 17.0)' },
        { id: 'jump', name: '🦘 Пружинистые руки (Прыжок)', basePrice: 500, mult: 1.8, maxLvl: 10, desc: '+0.9 к высоте прыжка по веткам' },
        { id: 'climb', name: '🧗 Цепкие когти (Wall Climb)', basePrice: 650, mult: 1.8, maxLvl: 10, desc: '+1.1 к скорости лазания по стенам и скалам' },
        { id: 'reach', name: '🧲 Длинные руки (Дальность тага)', basePrice: 900, mult: 1.9, maxLvl: 8, desc: '+0.55м к дистанции осаливания ботов и игроков' },
        { id: 'reward', name: '💰 Золотой мех (Награда за таг)', basePrice: 1200, mult: 1.85, maxLvl: 15, desc: '+$120 к награде за каждый таг в Gorilla Tag' }
    ];

    const HATS = [
        { id: 'none', name: 'Без шапки', price: 0, icon: '🦍', desc: 'Классический вид гориллы' },
        { id: 'propeller', name: 'Кепка с пропеллером', price: 1500, icon: '🧢', desc: 'Яркая синяя кепка для новичков Forest' },
        { id: 'cowboy', name: 'Ковбойская шляпа', price: 6500, icon: '🤠', desc: 'Кожаная шляпа покорителя каньона' },
        { id: 'tophat', name: 'Чёрный цилиндр', price: 25000, icon: '🎩', desc: 'Элегантный цилиндр с красной лентой' },
        { id: 'vr', name: 'VR-шлем на гориллу', price: 120000, icon: '🥽', desc: 'Белый VR-шлем прямо на морду гориллы' },
        { id: 'crown', name: 'Золотая корона', price: 750000, icon: '👑', desc: 'Корона короля карты Forest' }
    ];

    let hooks = {};

    function ensureState(state) {
        if (!state.gtagPerks) {
            state.gtagPerks = { speed: 0, jump: 0, climb: 0, reach: 0, reward: 0 };
        }
        if (!Array.isArray(state.ownedGTagHats)) {
            state.ownedGTagHats = ['none'];
        }
        if (!state.currentGTagHat) {
            state.currentGTagHat = 'none';
        }
    }

    function init(cfg) {
        hooks = cfg || {};
        const state = hooks.getState ? hooks.getState() : null;
        if (state) ensureState(state);

        // Добавляем вкладку "🦍 ГТаг" в панель вкладок, если её ещё нет
        const tabsBar = document.querySelector('.tabs');
        const shopPanel = document.querySelector('.shop-panel');
        if (tabsBar && shopPanel && !document.getElementById('tab-gtagshop')) {
            const btn = document.createElement('button');
            btn.className = 'tab-btn';
            btn.textContent = '🦍 ГТаг';
            btn.onclick = function() {
                if (typeof switchTab === 'function') switchTab('gtagshop', btn);
            };
            tabsBar.appendChild(btn);

            const content = document.createElement('div');
            content.id = 'tab-gtagshop';
            content.className = 'tab-content';
            shopPanel.appendChild(content);
        }

        render();
    }

    function getStats(state) {
        ensureState(state);
        const p = state.gtagPerks;
        return {
            speed: +(17.0 + (p.speed || 0) * 1.2).toFixed(1),
            jump: +(14.5 + (p.jump || 0) * 0.9).toFixed(1),
            climb: +(12.0 + (p.climb || 0) * 1.1).toFixed(1),
            reach: +(4.8 + (p.reach || 0) * 0.55).toFixed(2),
            rewardBonus: (p.reward || 0) * 120,
            hat: state.currentGTagHat || 'none'
        };
    }

    function buyPerk(id) {
        const state = hooks.getState();
        ensureState(state);
        const perk = PERKS.find(x => x.id === id);
        if (!perk) return;
        const lvl = state.gtagPerks[id] || 0;
        if (lvl >= perk.maxLvl) return;
        const price = Math.floor(perk.basePrice * Math.pow(perk.mult, lvl));
        if (state.money >= price) {
            state.money -= price;
            state.gtagPerks[id] = lvl + 1;
            if (hooks.onChanged) hooks.onChanged('win');
            render();
        }
    }

    function buyOrEquipHat(id) {
        const state = hooks.getState();
        ensureState(state);
        const hat = HATS.find(x => x.id === id);
        if (!hat) return;
        if (state.ownedGTagHats.includes(id)) {
            state.currentGTagHat = id;
            if (hooks.onChanged) hooks.onChanged('click');
        } else if (state.money >= hat.price) {
            state.money -= hat.price;
            state.ownedGTagHats.push(id);
            state.currentGTagHat = id;
            if (hooks.onChanged) hooks.onChanged('win');
        }
        render();
    }

    function render() {
        const container = document.getElementById('tab-gtagshop');
        if (!container || !hooks.getState) return;
        const state = hooks.getState();
        ensureState(state);
        const fmt = hooks.formatMoney || (n => Math.floor(n).toLocaleString());
        const stats = getStats(state);

        let html = `<div style="background:#f0fdf4;border:1px solid #86efac;color:#166534;padding:9px 12px;border-radius:10px;font-size:12.5px;font-weight:700;">
            Текущие статы: Скорость ${stats.speed} • Прыжок ${stats.jump} • Лазание ${stats.climb} • Руки ${stats.reach}м
        </div>`;

        html += `<div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:4px;">⚡ Улучшения характеристик</div>`;
        html += PERKS.map(p => {
            const lvl = state.gtagPerks[p.id] || 0;
            const maxed = lvl >= p.maxLvl;
            const price = Math.floor(p.basePrice * Math.pow(p.mult, lvl));
            return `<div class="item-card">
                <div class="item-info">
                    <h3>${p.name} (${lvl}/${p.maxLvl})</h3>
                    <p>${p.desc}</p>
                </div>
                <button class="buy-btn ${maxed ? 'equipped' : ''}" 
                    ${(maxed || state.money < price) ? 'disabled' : ''} 
                    onclick="GTagShop.buyPerk('${p.id}')">
                    ${maxed ? 'Макс.' : '$' + fmt(price)}
                </button>
            </div>`;
        }).join('');

        html += `<div style="font-size:13px;font-weight:800;color:#0f172a;margin-top:6px;">🎩 Шапки для твоей гориллы</div>`;
        html += HATS.map(h => {
            const owned = state.ownedGTagHats.includes(h.id);
            const equipped = state.currentGTagHat === h.id;
            return `<div class="item-card">
                <div class="item-left">
                    <div class="item-icon-box" style="font-size:24px;">${h.icon}</div>
                    <div class="item-info">
                        <h3>${h.name}</h3>
                        <p>${h.desc}</p>
                    </div>
                </div>
                <button class="buy-btn ${equipped ? 'equipped' : ''}" 
                    ${(!owned && state.money < h.price) ? 'disabled' : ''} 
                    onclick="GTagShop.buyOrEquipHat('${h.id}')">
                    ${equipped ? 'Надето' : (owned ? 'Надеть' : '$' + fmt(h.price))}
                </button>
            </div>`;
        }).join('');

        container.innerHTML = html;
    }

    return {
        init,
        getStats,
        buyPerk,
        buyOrEquipHat,
        render
    };
})();
