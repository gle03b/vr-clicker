// app_patch.js - Надёжный запуск GTag без зависания "3D-движок еще загружается"
(function() {
  if (window.__APP_PATCH_V2__) return;
  window.__APP_PATCH_V2__ = true;

  let forest2Unlocked = false;
  try {
    forest2Unlocked = localStorage.getItem('vr_forest2_unlocked') === '1';
  } catch (e) {}

  function fmt(n) {
    if (!isFinite(n) || n < 0) return '0';
    if (n < 1000) return Math.floor(n).toString();
    const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
    let u = -1, val = n;
    while (val >= 1000 && u < units.length - 1) { val /= 1000; u++; }
    return val.toFixed(val >= 100 ? 1 : 2).replace(/\.00$/, '').replace(/(\.\d)0$/, '$1') + units[u];
  }

  function getMoney() {
    if (window.SaveSystem && window.SaveSystem.state && typeof window.SaveSystem.state.money === 'number') {
      return window.SaveSystem.state.money;
    }
    try {
      const raw = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10');
      if (raw) {
        const d = JSON.parse(raw);
        if (d && typeof d.money === 'number') return d.money;
      }
    } catch (e) {}
    return 0;
  }

  function setMoney(val) {
    const clean = Math.max(0, Math.floor(val));
    if (window.SaveSystem && window.SaveSystem.state) {
      window.SaveSystem.state.money = clean;
      if (typeof window.SaveSystem.save === 'function') window.SaveSystem.save();
    }
    try {
      ['vrClickerSave_main', 'vrClickerSave_v10'].forEach(k => {
        const raw = localStorage.getItem(k);
        if (raw && raw[0] === '{') {
          const d = JSON.parse(raw);
          d.money = clean;
          localStorage.setItem(k, JSON.stringify(d));
        }
      });
    } catch (e) {}
    const mEl = document.getElementById('money');
    if (mEl) mEl.textContent = '$' + fmt(clean);
  }

  function hideSpeedAndJumpPerks() {
    document.querySelectorAll('[data-buy-perk="speed"], [data-buy-perk="jump"]').forEach(btn => {
      const card = btn.closest('div');
      if (card) card.style.display = 'none';
    });
  }

  function loadScriptAsync(src) {
    return new Promise((resolve) => {
      if (document.querySelector('script[src^="' + src + '"]')) {
        resolve(true);
        return;
      }
      const s = document.createElement('script');
      s.src = src + '?v=' + Date.now();
      s.onload = () => resolve(true);
      s.onerror = () => resolve(false);
      document.body.appendChild(s);
    });
  }

  async function ensureGTagReady() {
    if (typeof THREE === 'undefined') {
      await loadScriptAsync('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
    }
    if (typeof GTagMaps === 'undefined') {
      await loadScriptAsync('gtag_maps.js');
    }
    if (typeof GTagEngine === 'undefined' && typeof GorillaTag3D === 'undefined') {
      await loadScriptAsync('gtag_core.js');
    }
    if (typeof GorillaTag3D === 'undefined') {
      await loadScriptAsync('gtag.js');
    }
  }

  function getEngineCallbacks(mapId, difficulty) {
    const mult = mapId === 'forest2' ? 2.5 : 1.0;
    let nick = 'Gorilla', color = '#3a86ff', sens = 1.0, fov = 80;
    try {
      const raw = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10');
      if (raw) {
        const d = JSON.parse(raw);
        if (d.nickname) nick = d.nickname;
        if (d.furColor) color = d.furColor;
        if (d.sensitivity) sens = d.sensitivity;
        if (d.fov) fov = d.fov;
      }
    } catch (e) {}

    return {
      getTagBonus: () => 0,
      getGTagStats: () => ({ speed: 20.0, jump: 14.5, climb: 14.0, reach: 5.2, hat: 'none' }),
      getSensitivity: () => sens * 0.0022,
      getFov: () => fov,
      getGraphicsHigh: () => true,
      getNickname: () => nick,
      getColor: () => color,
      getMoneyFormatted: () => fmt(getMoney()),
      playSound: () => {},
      onEarnMoney: (amt) => {
        if (window.GTagMultiplayer && typeof window.GTagMultiplayer.isInLobby === 'function' && window.GTagMultiplayer.isInLobby()) {
          return;
        }
        setMoney(getMoney() + Math.round(amt * mult));
      },
      onBossTagged: () => {
        if (window.GTagMultiplayer && typeof window.GTagMultiplayer.isInLobby === 'function' && window.GTagMultiplayer.isInLobby()) {
          return;
        }
        setMoney(Math.floor(getMoney() * 1.5));
      },
      onTagBot: () => {
        const tEl = document.getElementById('tags-count');
        if (tEl) {
          const cur = parseInt((tEl.textContent || '0').replace(/\D/g, ''), 10) || 0;
          tEl.textContent = 'Тагов: ' + (cur + 1);
        }
      },
      onExit: () => {}
    };
  }

  async function launchSelectedMode(mapId, difficulty) {
    const modal = document.getElementById('gtag-mode-modal');
    if (modal) modal.remove();

    await ensureGTagReady();

    const cbs = getEngineCallbacks(mapId, difficulty);

    if (window.GTagEngine && typeof window.GTagEngine.start === 'function') {
      if (typeof window.GTagEngine.init === 'function') window.GTagEngine.init(cbs);
      window.GTagEngine.start(mapId, difficulty);
      return;
    }

    if (typeof GorillaTag3D !== 'undefined' && typeof GorillaTag3D.start === 'function') {
      if (typeof GorillaTag3D.init === 'function') GorillaTag3D.init(cbs);
      GorillaTag3D.start();
      return;
    }

    const overlay = document.getElementById('gtag-overlay');
    if (overlay) overlay.style.display = 'block';
  }

  function openMapSelectorModal() {
    const old = document.getElementById('gtag-mode-modal');
    if (old) old.remove();

    const money = getMoney();
    const canUnlock = money >= 100000000;
    if (canUnlock && !forest2Unlocked) {
      // оставляем выбор разблокировать кнопкой
    }

    const f2BtnHtml = forest2Unlocked
      ? `<button id="btn-play-forest2" style="width:100%;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;border:none;border-radius:12px;padding:12px;font-size:15px;font-weight:800;cursor:pointer;">🔥 Играть в Forest 2.0 (×2.5)</button>`
      : `<button id="btn-unlock-forest2" style="width:100%;background:${canUnlock ? '#16a34a' : '#94a3b8'};color:#fff;border:none;border-radius:12px;padding:12px;font-size:14px;font-weight:800;cursor:pointer;">🔓 Разблокировать Forest 2.0 за $100M (Баланс: $${fmt(money)})</button>`;

    const wrap = document.createElement('div');
    wrap.id = 'gtag-mode-modal';
    wrap.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.65);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99998;';
    wrap.innerHTML = `
      <div style="background:#fff;border-radius:24px;padding:24px 28px;max-width:480px;width:92%;box-shadow:0 24px 60px rgba(0,0,0,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h2 style="font-size:20px;font-weight:800;color:#0f172a;">🦍 Выбор карты и сложности (ГТаг)</h2>
          <button id="close-mode-modal" style="background:none;border:none;font-size:20px;cursor:pointer;color:#64748b;">✕</button>
        </div>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:16px;padding:14px;margin-bottom:14px;">
          <div style="font-weight:800;font-size:16px;color:#16a34a;margin-bottom:4px;">🌲 1. Forest (Классика)</div>
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Стандартная арена леса. Выбери интеллект и скорость ботов:</div>
          <div style="display:flex;gap:8px;">
            <button data-f1-diff="easy" style="flex:1;background:#22c55e;color:#fff;border:none;border-radius:10px;padding:10px 6px;font-weight:800;font-size:13px;cursor:pointer;">Лёгкая</button>
            <button data-f1-diff="medium" style="flex:1;background:#0082fb;color:#fff;border:none;border-radius:10px;padding:10px 6px;font-weight:800;font-size:13px;cursor:pointer;">Средняя</button>
            <button data-f1-diff="hard" style="flex:1;background:#f97316;color:#fff;border:none;border-radius:10px;padding:10px 6px;font-weight:800;font-size:13px;cursor:pointer;">Сложная</button>
          </div>
        </div>

        <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:16px;padding:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:800;font-size:16px;color:#dc2626;">🌋 2. Forest 2.0 (1000×1000)</span>
            <span style="background:#dc2626;color:#fff;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;">×2.5 деньги</span>
          </div>
          <div style="font-size:12px;color:#7f1d1d;margin-bottom:10px;line-height:1.4;">
            Огромная карта 1000×1000! Обитают 2 сверхбыстрых босса <b>tapo4ek</b> и <b>sane4ek</b>. За таг любого из них твой баланс умножается на <b>×1.5</b>!
          </div>
          ${f2BtnHtml}
        </div>
      </div>
    `;
    document.body.appendChild(wrap);

    document.getElementById('close-mode-modal').onclick = () => wrap.remove();

    wrap.querySelectorAll('[data-f1-diff]').forEach(btn => {
      btn.onclick = () => launchSelectedMode('forest', btn.getAttribute('data-f1-diff'));
    });

    const playF2 = document.getElementById('btn-play-forest2');
    if (playF2) {
      playF2.onclick = () => launchSelectedMode('forest2', 'hard');
    }

    const unlockF2 = document.getElementById('btn-unlock-forest2');
    if (unlockF2) {
      unlockF2.onclick = () => {
        const cur = getMoney();
        if (cur >= 100000000) {
          setMoney(cur - 100000000);
          forest2Unlocked = true;
          try { localStorage.setItem('vr_forest2_unlocked', '1'); } catch (e) {}
          launchSelectedMode('forest2', 'hard');
        }
      };
    }
  }

  function patchPlayButton() {
    const btn = document.getElementById('play-gtag-btn');
    if (btn) {
      btn.textContent = '🦍 Играть в ГТаг (3D)';
      btn.onclick = (e) => {
        if (e) {
          e.preventDefault();
          e.stopPropagation();
        }
        openMapSelectorModal();
      };
    }
  }

  setInterval(() => {
    hideSpeedAndJumpPerks();
    patchPlayButton();
  }, 300);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      hideSpeedAndJumpPerks();
      patchPlayButton();
    });
  } else {
    hideSpeedAndJumpPerks();
    patchPlayButton();
  }
})();
