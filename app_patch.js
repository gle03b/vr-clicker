(function() {
  if (window.__APP_PATCH_V2__) return;
  window.__APP_PATCH_V2__ = true;

  const UNLOCK_KEY = 'vrClicker_forest2_unlocked';
  const DIFF_KEY = 'vrClicker_gtag_difficulty';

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
    } catch (e) {}
  }

  function getSavedDifficulty() {
    try {
      return localStorage.getItem(DIFF_KEY) || 'medium';
    } catch (e) {
      return 'medium';
    }
  }

  function setSavedDifficulty(diff) {
    try {
      localStorage.setItem(DIFF_KEY, diff);
    } catch (e) {}
  }

  function getCurrentBalance() {
    const el = document.getElementById('money');
    if (!el) return 0;
    const raw = el.textContent.replace(/[^0-9.KMBTQaQi]/gi, '');
    const num = parseFloat(raw) || 0;
    if (/Qi/i.test(raw)) return num * 1e18;
    if (/Qa/i.test(raw)) return num * 1e15;
    if (/T/i.test(raw)) return num * 1e12;
    if (/B/i.test(raw)) return num * 1e9;
    if (/M/i.test(raw)) return num * 1e6;
    if (/K/i.test(raw)) return num * 1e3;
    return num;
  }

  function deductBalance(amount) {
    try {
      const keys = ['vrClickerSave_main', 'vrClickerSave_v10'];
      for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (raw && raw[0] === '{') {
          const data = JSON.parse(raw);
          if (typeof data.money === 'number' && data.money >= amount) {
            data.money -= amount;
            localStorage.setItem(k, JSON.stringify(data));
          }
        }
      }
      if (window.VRSaveSystem && typeof window.VRSaveSystem.save === 'function') {
        const cur = window.VRSaveSystem.load ? window.VRSaveSystem.load() : null;
        if (cur && typeof cur.money === 'number' && cur.money >= amount) {
          cur.money -= amount;
          window.VRSaveSystem.save(cur);
        }
      }
    } catch (e) {}
  }

  function patchGTagUpgrades() {
    if (window.GTagUpgrades && typeof window.GTagUpgrades.getStats === 'function') {
      const origGetStats = window.GTagUpgrades.getStats;
      window.GTagUpgrades.getStats = function() {
        const s = origGetStats.apply(this, arguments) || {};
        s.speed = 20.0;
        s.jump = 14.5;
        return s;
      };
    }
  }

  function hideSpeedJumpCards() {
    const shopList = document.getElementById('shop-list');
    if (!shopList) return;
    const btns = shopList.querySelectorAll('[data-buy-perk]');
    btns.forEach(btn => {
      const pid = btn.getAttribute('data-buy-perk');
      if (pid === 'speed' || pid === 'jump') {
        const card = btn.closest('div');
        if (card) card.style.display = 'none';
      }
    });
  }

  function start3DGame(mapId, difficulty) {
    setSavedDifficulty(difficulty);
    window.__GTAG_SELECTED_MAP__ = mapId;
    window.__GTAG_SELECTED_DIFFICULTY__ = difficulty;

    const modal = document.getElementById('gtag-map-select-modal');
    if (modal) modal.remove();

    const engine = window.GTagEngine || window.GorillaTag3D;
    if (!engine) {
      alert('3D-движок ГТаг ещё загружается. Подожди 2 секунды и попробуй снова.');
      return;
    }

    if (typeof engine.setMapAndDifficulty === 'function') {
      engine.setMapAndDifficulty(mapId, difficulty);
    }

    if (typeof engine.start === 'function') {
      engine.start(mapId, difficulty);
    }
  }

  function openMapSelectionModal() {
    const old = document.getElementById('gtag-map-select-modal');
    if (old) old.remove();

    const unlocked = isForest2Unlocked();
    const bal = getCurrentBalance();
    const cost100M = 100000000;
    const canUnlock = bal >= cost100M;

    const overlay = document.createElement('div');
    overlay.id = 'gtag-map-select-modal';
    overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.65);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99998;';

    const forest2Action = unlocked
      ? `<button id="btn-play-forest2" style="width:100%;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;border:none;border-radius:12px;padding:12px;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 6px 16px rgba(239,68,68,0.35);">🔥 Играть в Forest 2.0 (×2.5)</button>`
      : `<button id="btn-unlock-forest2" style="width:100%;background:${canUnlock ? 'linear-gradient(135deg,#f59e0b,#d97706)' : '#dc2626'};color:#fff;border:none;border-radius:12px;padding:12px;font-size:14px;font-weight:800;cursor:pointer;opacity:${canUnlock ? '1' : '0.85'};">${canUnlock ? '🔓 Разблокировать Forest 2.0 за $100M' : '🔒 Нужно $100M (у тебя мало средств)'}</button>`;

    overlay.innerHTML = `
      <div style="background:#ffffff;border-radius:24px;padding:24px 28px;max-width:460px;width:92%;box-shadow:0 24px 60px rgba(0,0,0,0.35);position:relative;font-family:'Segoe UI',sans-serif;">
        <button id="close-map-modal" style="position:absolute;top:16px;right:18px;background:none;border:none;font-size:20px;color:#64748b;cursor:pointer;font-weight:800;">✕</button>
        <div style="font-size:20px;font-weight:800;color:#0f172a;margin-bottom:16px;text-align:center;">🦍 Выбор карты и сложности (ГТаг)</div>

        <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:16px;padding:14px 16px;margin-bottom:14px;">
          <div style="font-size:16px;font-weight:800;color:#15803d;margin-bottom:4px;">🌲 1. Forest (Классика)</div>
          <div style="font-size:12px;color:#475569;margin-bottom:12px;">Стандартная арена леса. Выбери интеллект и скорость ботов:</div>
          <div style="display:flex;gap:8px;">
            <button data-diff="easy" style="flex:1;background:#22c55e;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;font-size:13px;cursor:pointer;">Лёгкая</button>
            <button data-diff="medium" style="flex:1;background:#0284c7;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;font-size:13px;cursor:pointer;">Средняя</button>
            <button data-diff="hard" style="flex:1;background:#f97316;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;font-size:13px;cursor:pointer;">Сложная</button>
          </div>
        </div>

        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:16px;padding:14px 16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-size:16px;font-weight:800;color:#b91c1c;">🌋 2. Forest 2.0 (1000×1000)</span>
            <span style="background:#dc2626;color:#fff;font-size:11px;font-weight:800;padding:3px 8px;border-radius:99px;">×2.5 деньги</span>
          </div>
          <div style="font-size:12px;color:#475569;line-height:1.45;margin-bottom:12px;">
            Огромная карта 1000×1000! Обитают 2 сверхбыстрых босса <b>tapo4ek</b> и <b>sane4ek</b>. За таг любого из них твой баланс умножается на <b>×1.5</b>!
          </div>
          ${forest2Action}
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    document.getElementById('close-map-modal').onclick = () => overlay.remove();

    overlay.querySelectorAll('[data-diff]').forEach(btn => {
      btn.onclick = () => {
        const diff = btn.getAttribute('data-diff') || 'medium';
        start3DGame('forest', diff);
      };
    });

    const playF2 = document.getElementById('btn-play-forest2');
    if (playF2) {
      playF2.onclick = () => start3DGame('forest2', 'boss');
    }

    const unlockF2 = document.getElementById('btn-unlock-forest2');
    if (unlockF2) {
      unlockF2.onclick = () => {
        if (getCurrentBalance() >= cost100M) {
          deductBalance(cost100M);
          setForest2Unlocked();
          setTimeout(() => location.reload(), 150);
        } else {
          unlockF2.textContent = '❌ Не хватает денег! Нужно $100M';
          setTimeout(() => {
            unlockF2.textContent = '🔒 Нужно $100M (у тебя мало средств)';
          }, 1500);
        }
      };
    }
  }

  function bindPlayButton() {
    const playBtn = document.getElementById('play-gtag-btn');
    if (playBtn) {
      playBtn.textContent = '🦍 Играть в ГТаг (3D)';
      playBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openMapSelectionModal();
      };
    }
  }

  function initPatch() {
    patchGTagUpgrades();
    hideSpeedJumpCards();
    bindPlayButton();
  }

  setInterval(initPatch, 350);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPatch);
  } else {
    initPatch();
  }
})();
