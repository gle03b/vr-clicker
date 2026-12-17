(function() {
  if (window.__UI_PATCH_V5__) return;
  window.__UI_PATCH_V5__ = true;

  const style = document.createElement('style');
  style.textContent = `
    button, input, select { outline: none !important; box-shadow: none !important; }
    #shop-list { overflow-anchor: none !important; }
    #mp-panel { margin-top: 0 !important; padding-top: 4px !important; }
  `;
  document.head.appendChild(style);

  const EXTRA_HEADSETS = [
    { id: 12, name: 'Meta Quest Pro Max', cost: 2.5e12, cpc: 1.8e9, desc: 'Флагманский шлем нового поколения' },
    { id: 13, name: 'StarVR One Titan', cost: 8.5e13, cpc: 4.5e10, desc: 'Панорамный обзор 210°' },
    { id: 14, name: 'HoloLens 4 Neural', cost: 3.2e15, cpc: 1.4e12, desc: 'Прямой нейроинтерфейс' },
    { id: 15, name: 'Quantum Reality Helmet', cost: 1.5e17, cpc: 5.5e13, desc: 'Квантовая симуляция' },
    { id: 16, name: 'Omniverse Pod VR', cost: 9.0e18, cpc: 2.8e15, desc: 'Полное погружение' },
    { id: 17, name: 'Singularity Core ∞', cost: 7.5e20, cpc: 1.9e17, desc: 'Абсолютный предел' }
  ];

  const EXTRA_HATS = [
    { id: 'matrix', name: '🕶 Очки Матрица', cost: 2.5e7 },
    { id: 'samurai', name: '⛩ Шлем Самурая', cost: 4.5e8 },
    { id: 'halo', name: '😇 Нимб Ангела', cost: 8.0e9 },
    { id: 'horns', name: '😈 Рога Демона', cost: 1.5e11 },
    { id: 'cat', name: '🐱 Ушки Котика', cost: 3.0e12 },
    { id: 'abs_crown', name: '👑 Корона Абсолюта', cost: 5.0e14 }
  ];

  function fmt(n) {
    if (!isFinite(n) || n < 0) return '0';
    if (n < 1000) return Math.floor(n).toString();
    const u = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
    let i = -1, v = n;
    while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
    return v.toFixed(v >= 100 ? 1 : 2).replace(/\.00$/, '') + u[i];
  }

  function getState() {
    try {
      const r = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10');
      if (r) return JSON.parse(r);
    } catch (e) {}
    return { money: 0 };
  }

  function saveState(st) {
    try {
      const s = JSON.stringify(st);
      localStorage.setItem('vrClickerSave_main', s);
      localStorage.setItem('vrClickerSave_v10', s);
      if (window.SaveSystem && window.SaveSystem.save) window.SaveSystem.save(st);
    } catch (e) {}
  }

  function decorateMetaStore() {
    const vis = document.getElementById('headset-visual');
    if (!vis || !vis.parentElement) return;
    const card = vis.parentElement;
    if (card.dataset.metaDecorated) return;
    card.dataset.metaDecorated = '1';

    const topBadge = document.createElement('div');
    topBadge.style.cssText = 'font-size:13px;font-weight:800;color:#0082fb;letter-spacing:1.5px;margin-bottom:8px;text-transform:uppercase;';
    topBadge.textContent = '♾ META STORE';
    card.insertBefore(topBadge, card.firstChild);

    const shelf = document.createElement('div');
    shelf.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px;width:100%;max-width:340px;';
    shelf.innerHTML = `
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:7px 10px;font-size:11px;color:#334155;font-weight:700;">🎮 Touch Pro</div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:7px 10px;font-size:11px;color:#334155;font-weight:700;">🦾 Long Arms</div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:7px 10px;font-size:11px;color:#334155;font-weight:700;">🔌 Док-станция</div>
      <div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:10px;padding:7px 10px;font-size:11px;color:#334155;font-weight:700;">🔋 Зарядка VR</div>
    `;
    card.appendChild(shelf);
  }

  function cleanGTagTab() {
    const shop = document.getElementById('shop-list');
    if (!shop) return;
    shop.querySelectorAll('[data-buy-perk="speed"], [data-buy-perk="jump"]').forEach(b => {
      if (b.parentElement) b.parentElement.style.display = 'none';
    });
    const st = getState();
    const lv = (st.gtagLevels && st.gtagLevels.tagBonus) || 0;
    const tagBtn = shop.querySelector('[data-buy-perk="tagBonus"]');
    if (tagBtn && tagBtn.parentElement && !tagBtn.dataset.v5) {
      tagBtn.dataset.v5 = '1';
      const maxLv = 100;
      const cost = Math.floor(5000 * Math.pow(1.45, lv));
      const bonus = Math.floor(150 * Math.pow(1.42, lv));
      const titleDiv = tagBtn.parentElement.querySelector('div > div:first-child');
      const descDiv = tagBtn.parentElement.querySelector('div > div:last-child');
      if (titleDiv) titleDiv.innerHTML = '💰 Бонус за таг <span style="color:#0082fb;">(Ур. ' + lv + '/' + maxLv + ')</span>';
      if (descDiv) descDiv.textContent = '+$' + fmt(bonus) + ' за каждый таг (до Qa)';
      tagBtn.textContent = lv >= maxLv ? 'МАКС' : '$' + fmt(cost);
      tagBtn.dataset.locked = '0';
      tagBtn.onclick = (e) => {
        e.stopImmediatePropagation();
        const cur = getState();
        const cLv = (cur.gtagLevels && cur.gtagLevels.tagBonus) || 0;
        const cCost = Math.floor(5000 * Math.pow(1.45, cLv));
        if (cLv < maxLv && (cur.money || 0) >= cCost) {
          cur.money -= cCost;
          cur.gtagLevels = cur.gtagLevels || {};
          cur.gtagLevels.tagBonus = cLv + 1;
          saveState(cur);
          location.reload();
        }
      };
    }

    const activeTab = document.querySelector('.tab-btn.active');
    if (activeTab && activeTab.getAttribute('data-tab') === 'gtag' && !shop.querySelector('.extra-hat-v5')) {
      EXTRA_HATS.forEach(h => {
        const owned = (st.ownedHats || []).includes(h.id);
        const eq = st.equippedHat === h.id;
        const row = document.createElement('div');
        row.className = 'extra-hat-v5';
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:10px 12px;margin-bottom:8px;gap:10px;';
        row.innerHTML = '<div style="flex:1;font-weight:700;font-size:13px;color:#0f172a;">' + h.name + '</div><button style="background:' + (eq ? '#16a34a' : (owned ? '#0284c7' : '#0082fb')) + ';color:#fff;border:none;border-radius:10px;padding:7px 12px;font-weight:700;font-size:12px;cursor:pointer;">' + (eq ? 'Надето' : (owned ? 'Надеть' : '$' + fmt(h.cost))) + '</button>';
        row.querySelector('button').onclick = () => {
          const cur = getState();
          cur.ownedHats = cur.ownedHats || ['none'];
          if (cur.ownedHats.includes(h.id)) {
            cur.equippedHat = h.id;
          } else if ((cur.money || 0) >= h.cost) {
            cur.money -= h.cost;
            cur.ownedHats.push(h.id);
            cur.equippedHat = h.id;
          }
          saveState(cur);
          location.reload();
        };
        shop.appendChild(row);
      });
    }

    if (activeTab && activeTab.getAttribute('data-tab') === 'headsets' && !shop.querySelector('.extra-hs-v5')) {
      EXTRA_HEADSETS.forEach(hs => {
        const owned = (st.ownedHeadsets || []).includes(hs.id);
        const eq = st.equippedHeadset === hs.id;
        const row = document.createElement('div');
        row.className = 'extra-hs-v5';
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:10px 14px;margin-bottom:10px;gap:12px;';
        row.innerHTML = '<div style="flex:1;"><div style="font-weight:700;font-size:14px;color:#0f172a;">' + hs.name + '</div><div style="font-size:12px;color:#64748b;">' + hs.desc + ' • <b>+$' + fmt(hs.cpc) + '/клик</b></div></div><button style="background:' + (eq ? '#16a34a' : (owned ? '#0284c7' : '#0082fb')) + ';color:#fff;border:none;border-radius:10px;padding:8px 14px;font-weight:700;font-size:13px;cursor:pointer;">' + (eq ? 'Надето' : (owned ? 'Надеть' : '$' + fmt(hs.cost))) + '</button>';
        row.querySelector('button').onclick = () => {
          const cur = getState();
          cur.ownedHeadsets = cur.ownedHeadsets || [0];
          if (cur.ownedHeadsets.includes(hs.id)) {
            cur.equippedHeadset = hs.id;
          } else if ((cur.money || 0) >= hs.cost) {
            cur.money -= hs.cost;
            cur.ownedHeadsets.push(hs.id);
            cur.equippedHeadset = hs.id;
          }
          saveState(cur);
          location.reload();
        };
        shop.appendChild(row);
      });
    }
  }

  function openSelectMenu() {
    const old = document.getElementById('gtag-v5-modal');
    if (old) old.remove();
    const st = getState();
    const money = st.money || 0;
    const medUnl = localStorage.getItem('gtag_diff_med') === '1';
    const hardUnl = localStorage.getItem('gtag_diff_hard') === '1';
    const f2Unl = localStorage.getItem('gtag_f2_unl') === '1';

    const m = document.createElement('div');
    m.id = 'gtag-v5-modal';
    m.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.7);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;z-index:99999;padding:16px;';
    m.innerHTML = `
      <div style="background:#fff;border-radius:22px;padding:22px 24px;max-width:520px;width:100%;border:2px solid #0082fb;box-shadow:0 20px 50px rgba(0,0,0,0.3);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h2 style="font-size:19px;font-weight:800;color:#0f172a;">🦍 Выбор карты и сложности ГТаг</h2>
          <button id="v5-close" style="background:#f1f5f9;border:none;width:30px;height:30px;border-radius:50%;font-weight:800;cursor:pointer;">✕</button>
        </div>
        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:16px;padding:14px;margin-bottom:12px;">
          <div style="font-weight:800;font-size:15px;color:#16a34a;margin-bottom:8px;">🌲 1. Forest (Классика)</div>
          <div style="display:flex;flex-direction:column;gap:8px;">
            <button id="v5-easy" style="background:#22c55e;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;cursor:pointer;">Лёгкая — Бесплатно (×1.0 денег)</button>
            <button id="v5-med" style="background:${medUnl || money >= 1e8 ? '#0082fb' : '#94a3b8'};color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;cursor:pointer;">${medUnl ? 'Средняя — Играть (×3.0 денег)' : '🔒 Средняя — Купить за $100M (×3.0 денег)'}</button>
            <button id="v5-hard" style="background:${hardUnl || money >= 1e10 ? '#f97316' : '#94a3b8'};color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;cursor:pointer;">${hardUnl ? 'Сложная — Играть (×15.0 денег)' : '🔒 Сложная — Купить за $10B (×15.0 денег)'}</button>
          </div>
        </div>
        <div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:16px;padding:14px;">
          <div style="font-weight:800;font-size:15px;color:#dc2626;margin-bottom:4px;">🌋 2. Forest 2.0 (1000×1000) — ×2.5 денег</div>
          <div style="font-size:12px;color:#7f1d1d;margin-bottom:10px;">Боссы <b>tapo4ek</b> и <b>sane4ek</b> (красные ники) — за их таг баланс умножается на <b>×1.5</b>!</div>
          <button id="v5-f2" style="width:100%;background:${f2Unl || money >= 1e9 ? '#dc2626' : '#94a3b8'};color:#fff;border:none;border-radius:10px;padding:11px;font-weight:800;cursor:pointer;">${f2Unl ? '🔥 Играть на Forest 2.0 (×2.5)' : '🔒 Открыть за $1B (1 миллиард)'}</button>
        </div>
      </div>
    `;
    document.body.appendChild(m);
    document.getElementById('v5-close').onclick = () => m.remove();

    function runGame(map, diff, mult) {
      window.GTagLaunchConfig = { map, difficulty: diff, mult };
      m.remove();
      if (typeof GorillaTag3D !== 'undefined' && GorillaTag3D.start) GorillaTag3D.start();
    }

    document.getElementById('v5-easy').onclick = () => runGame('forest', 'easy', 1.0);
    document.getElementById('v5-med').onclick = () => {
      if (medUnl) return runGame('forest', 'medium', 3.0);
      const cur = getState();
      if ((cur.money || 0) >= 1e8) {
        cur.money -= 1e8; saveState(cur);
        localStorage.setItem('gtag_diff_med', '1');
        runGame('forest', 'medium', 3.0);
      }
    };
    document.getElementById('v5-hard').onclick = () => {
      if (hardUnl) return runGame('forest', 'hard', 15.0);
      const cur = getState();
      if ((cur.money || 0) >= 1e10) {
        cur.money -= 1e10; saveState(cur);
        localStorage.setItem('gtag_diff_hard', '1');
        runGame('forest', 'hard', 15.0);
      }
    };
    document.getElementById('v5-f2').onclick = () => {
      if (f2Unl) return runGame('forest2', 'boss', 2.5);
      const cur = getState();
      if ((cur.money || 0) >= 1e9) {
        cur.money -= 1e9; saveState(cur);
        localStorage.setItem('gtag_f2_unl', '1');
        runGame('forest2', 'boss', 2.5);
      }
    };
  }

  setInterval(() => {
    decorateMetaStore();
    cleanGTagTab();
    const btn = document.getElementById('play-gtag-btn');
    if (btn && !btn.dataset.v5Bound) {
      btn.dataset.v5Bound = '1';
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openSelectMenu();
      };
    }
  }, 350);
})();
