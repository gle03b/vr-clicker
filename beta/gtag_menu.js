(function() {
  if (window.__GTAG_MENU_LOADED__) return;
  window.__GTAG_MENU_LOADED__ = true;

  const UNLOCK_KEY = 'vrClicker_forest2_unlocked';
  window.GTagLaunchConfig = {
    map: 'forest',
    difficulty: 'medium',
    mult: 1.0
  };

  function isForest2Unlocked() {
    try {
      return localStorage.getItem(UNLOCK_KEY) === '1';
    } catch (e) {
      return false;
    }
  }

  function setForest2Unlocked() {
    try {
      localStorage.setItem(UNLOCK_KEY, '1');
      if (window.SaveSystem && typeof window.SaveSystem.forceSave === 'function') {
        window.SaveSystem.forceSave();
      }
    } catch (e) {}
  }

  function getSavedState() {
    try {
      const raw = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10');
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return { money: 0 };
  }

  function saveState(st) {
    try {
      const str = JSON.stringify(st);
      localStorage.setItem('vrClickerSave_main', str);
      localStorage.setItem('vrClickerSave_v10', str);
      if (window.SaveSystem && typeof window.SaveSystem.save === 'function') {
        window.SaveSystem.save(st);
      }
    } catch (e) {}
  }

  function fmt(n) {
    if (!isFinite(n) || n < 0) return '0';
    if (n < 1000) return Math.floor(n).toString();
    const u = ['K', 'M', 'B', 'T'];
    let i = -1, v = n;
    while (v >= 1000 && i < u.length - 1) { v /= 1000; i++; }
    return v.toFixed(v >= 100 ? 1 : 2).replace(/\.00$/, '') + u[i];
  }

  function cleanNamesAndPerks() {
    const playBtn = document.getElementById('play-gtag-btn');
    if (playBtn && playBtn.textContent.includes('Gorilla')) {
      playBtn.textContent = '🦍 Играть в ГТаг (3D)';
    }
    const shopList = document.getElementById('shop-list');
    if (shopList) {
      shopList.querySelectorAll('[data-buy-perk="speed"], [data-buy-perk="jump"]').forEach(btn => {
        const card = btn.closest('div');
        if (card) card.style.display = 'none';
      });
    }
  }

  function startSelectedGame(map, diff) {
    window.GTagLaunchConfig = {
      map: map,
      difficulty: diff,
      mult: map === 'forest2' ? 2.5 : 1.0
    };
    const modal = document.getElementById('gtag-select-modal');
    if (modal) modal.remove();

    if (typeof GorillaTag3D !== 'undefined' && typeof GorillaTag3D.start === 'function') {
      GorillaTag3D.start();
    }
  }

  function openMapSelectModal() {
    const old = document.getElementById('gtag-select-modal');
    if (old) old.remove();

    const st = getSavedState();
    const money = st.money || 0;
    const unlocked = isForest2Unlocked();
    const unlockCost = 100000000;
    const canUnlock = money >= unlockCost;

    const wrap = document.createElement('div');
    wrap.id = 'gtag-select-modal';
    wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.65);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99998;padding:16px;';

    const f2Action = unlocked
      ? `<button id="btn-play-f2" style="width:100%;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;border:none;border-radius:12px;padding:11px;font-weight:800;font-size:14px;cursor:pointer;">🔥 Играть на Forest 2.0 (×2.5)</button>`
      : `<button id="btn-unlock-f2" style="width:100%;background:${canUnlock ? '#16a34a' : '#64748b'};color:#fff;border:none;border-radius:12px;padding:11px;font-weight:800;font-size:14px;cursor:pointer;">🔒 Разблокировать за $100M (Баланс: $${fmt(money)})</button>`;

    wrap.innerHTML = `
      <div style="background:#fff;border-radius:22px;padding:24px;max-width:520px;width:100%;box-shadow:0 24px 60px rgba(0,0,0,0.3);border:2px solid #0082fb;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;">
          <h2 style="font-size:20px;font-weight:800;color:#0f172a;">🦍 Выбор карты и сложности ГТаг</h2>
          <button id="close-gtag-sel" style="background:#f1f5f9;border:none;width:32px;height:32px;border-radius:50%;font-weight:800;cursor:pointer;">✕</button>
        </div>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:16px;padding:16px;margin-bottom:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:16px;font-weight:800;color:#16a34a;">🌲 1. Карта Forest (Классика)</span>
            <span style="background:#dcfce7;color:#15803d;font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;">Доступно</span>
          </div>
          <div style="font-size:12px;color:#475569;margin-bottom:12px;">Стандартный лес с умными ботами. Выбери сложность ИИ:</div>
          <div style="display:flex;gap:8px;">
            <button data-f1-diff="easy" style="flex:1;background:#22c55e;color:#fff;border:none;border-radius:10px;padding:9px;font-weight:700;font-size:13px;cursor:pointer;">Лёгкая</button>
            <button data-f1-diff="medium" style="flex:1;background:#0082fb;color:#fff;border:none;border-radius:10px;padding:9px;font-weight:700;font-size:13px;cursor:pointer;">Средняя</button>
            <button data-f1-diff="hard" style="flex:1;background:#f97316;color:#fff;border:none;border-radius:10px;padding:9px;font-weight:700;font-size:13px;cursor:pointer;">Сложная</button>
          </div>
        </div>

        <div style="background:#fef2f2;border:1px solid #fca5a5;border-radius:16px;padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <span style="font-size:16px;font-weight:800;color:#dc2626;">🌋 2. Карта Forest 2.0 (1000×1000)</span>
            <span style="background:#fee2e2;color:#b91c1c;font-size:11px;font-weight:800;padding:3px 9px;border-radius:99px;">Деньги ×2.5</span>
          </div>
          <div style="font-size:12px;color:#7f1d1d;line-height:1.45;margin-bottom:12px;">
            Гигантская карта 1000×1000! Награды за таг в <b>×2.5</b> больше. Обитают 2 босса: <b style="color:#ef4444;">tapo4ek</b> и <b style="color:#ef4444;">sane4ek</b> (очень быстрые и умные — за их таг твой баланс умножается на <b>×1.5</b>!).
          </div>
          ${f2Action}
        </div>
      </div>
    `;

    document.body.appendChild(wrap);

    document.getElementById('close-gtag-sel').onclick = () => wrap.remove();

    wrap.querySelectorAll('[data-f1-diff]').forEach(btn => {
      btn.onclick = () => startSelectedGame('forest', btn.getAttribute('data-f1-diff'));
    });

    const playF2 = document.getElementById('btn-play-f2');
    if (playF2) {
      playF2.onclick = () => startSelectedGame('forest2', 'boss');
    }

    const unlockF2 = document.getElementById('btn-unlock-f2');
    if (unlockF2) {
      unlockF2.onclick = () => {
        const cur = getSavedState();
        if ((cur.money || 0) >= unlockCost) {
          cur.money -= unlockCost;
          saveState(cur);
          setForest2Unlocked();
          const moneyEl = document.getElementById('money');
          if (moneyEl) moneyEl.textContent = '$' + fmt(cur.money);
          openMapSelectModal();
        }
      };
    }
  }

  function hijackPlayButton() {
    const btn = document.getElementById('play-gtag-btn');
    if (btn && !btn.dataset.menuBound) {
      btn.dataset.menuBound = '1';
      btn.onclick = (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openMapSelectModal();
      };
    }
    cleanNamesAndPerks();
  }

  setInterval(hijackPlayButton, 300);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hijackPlayButton);
  } else {
    hijackPlayButton();
  }
})();
