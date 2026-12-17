(function() {
  if (window.__APP_PATCH_V2__) return;
  window.__APP_PATCH_V2__ = true;

  let forest2Unlocked = false;
  try {
    forest2Unlocked = localStorage.getItem('vr_forest2_unlocked') === '1';
  } catch (e) {}

  function setForest2Unlocked(val) {
    forest2Unlocked = !!val;
    try {
      localStorage.setItem('vr_forest2_unlocked', forest2Unlocked ? '1' : '0');
    } catch (e) {}
  }

  function getBalance() {
    try {
      const s = window.SaveSystem && typeof window.SaveSystem.load === 'function' ? window.SaveSystem.load() : null;
      if (s && typeof s.money === 'number') return s.money;
    } catch (e) {}
    try {
      const raw = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10');
      if (raw) {
        const d = JSON.parse(raw);
        if (d && typeof d.money === 'number') return d.money;
      }
    } catch (e) {}
    const el = document.getElementById('money');
    if (el) {
      const txt = el.textContent.replace(/[^0-9.KMBTQaQi]/g, '');
      const num = parseFloat(txt);
      if (!isNaN(num)) {
        if (txt.includes('Qi')) return num * 1e18;
        if (txt.includes('Qa')) return num * 1e15;
        if (txt.includes('T')) return num * 1e12;
        if (txt.includes('B')) return num * 1e9;
        if (txt.includes('M')) return num * 1e6;
        if (txt.includes('K')) return num * 1e3;
        return num;
      }
    }
    return 0;
  }

  function spendBalance(amount) {
    let ok = false;
    try {
      const raw = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10');
      if (raw) {
        const d = JSON.parse(raw);
        if (d && typeof d.money === 'number' && d.money >= amount) {
          d.money -= amount;
          const str = JSON.stringify(d);
          localStorage.setItem('vrClickerSave_main', str);
          localStorage.setItem('vrClickerSave_v10', str);
          if (window.SaveSystem && typeof window.SaveSystem.save === 'function') {
            window.SaveSystem.save(d);
          }
          ok = true;
        }
      }
    } catch (e) {}
    return ok;
  }

  function patchGTagUpgradesAndStats() {
    if (window.GTagUpgrades && typeof window.GTagUpgrades.getStats === 'function' && !window.GTagUpgrades.__patched) {
      const origGetStats = window.GTagUpgrades.getStats;
      window.GTagUpgrades.getStats = function() {
        const st = origGetStats.apply(this, arguments) || {};
        st.speed = 20.0;
        st.jump = 14.5;
        return st;
      };
      window.GTagUpgrades.__patched = true;
    }

    document.querySelectorAll('[data-buy-perk]').forEach(btn => {
      const pid = btn.getAttribute('data-buy-perk');
      if (pid === 'speed' || pid === 'jump') {
        const card = btn.parentElement;
        if (card) card.style.display = 'none';
      }
    });
  }

  function loadScriptOnce(src) {
    return new Promise((resolve) => {
      const existing = Array.from(document.querySelectorAll('script')).find(s => s.src && s.src.includes(src));
      if (existing && existing.dataset.loaded === '1') {
        resolve(true);
        return;
      }
      const sc = document.createElement('script');
      sc.src = src + (src.includes('?') ? '&' : '?') + 'v=' + Date.now();
      sc.onload = () => { sc.dataset.loaded = '1'; resolve(true); };
      sc.onerror = () => resolve(false);
      document.body.appendChild(sc);
    });
  }

  async function ensureEngineAndLaunch(mapId, difficulty) {
    window.__GTAG_SELECTED_MAP__ = mapId;
    window.__GTAG_SELECTED_DIFF__ = difficulty;

    if (typeof THREE === 'undefined') {
      await loadScriptOnce('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js');
    }
    if (typeof GTagMaps === 'undefined') {
      await loadScriptOnce('gtag_maps.js');
    }
    if (typeof GTagEngine === 'undefined') {
      await loadScriptOnce('gtag_core.js');
    }

    const stats = (window.GTagUpgrades && window.GTagUpgrades.getStats)
      ? window.GTagUpgrades.getStats()
      : { speed: 20.0, jump: 14.5, climb: 12.0, reach: 4.8, tagBonus: 0, hat: 'none' };

    const getNick = () => {
      try {
        const d = JSON.parse(localStorage.getItem('vrClickerSave_main') || '{}');
        return d.nickname || 'Gorilla';
      } catch (e) { return 'Gorilla'; }
    };
    const getCol = () => {
      try {
        const d = JSON.parse(localStorage.getItem('vrClickerSave_main') || '{}');
        return d.furColor || '#3a86ff';
      } catch (e) { return '#3a86ff'; }
    };
    const onEarn = (amt) => {
      try {
        const raw = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10') || '{}';
        const d = JSON.parse(raw);
        if (typeof d.money !== 'number') d.money = getBalance();
        if (amt === 'MULT_1_5') {
          d.money = Math.floor(d.money * 1.5);
        } else {
          d.money = Math.max(0, d.money + Number(amt || 0));
        }
        const str = JSON.stringify(d);
        localStorage.setItem('vrClickerSave_main', str);
        localStorage.setItem('vrClickerSave_v10', str);
        if (window.SaveSystem && typeof window.SaveSystem.save === 'function') window.SaveSystem.save(d);
        const mEl = document.getElementById('money');
        if (mEl) mEl.textContent = '$' + Math.floor(d.money).toLocaleString('en-US');
      } catch (e) {}
    };

    if (typeof GTagEngine !== 'undefined' && typeof GTagEngine.start === 'function') {
      if (typeof GTagEngine.init === 'function') {
        GTagEngine.init({
          getTagBonus: () => stats.tagBonus || 0,
          getGTagStats: () => ({ ...stats, speed: 20.0, jump: 14.5 }),
          getNickname: getNick,
          getColor: getCol,
          getMoneyFormatted: () => Math.floor(getBalance()).toLocaleString('en-US'),
          onEarnMoney: onEarn,
          onTagBot: () => {},
          onExit: () => { location.reload(); }
        });
      }
      GTagEngine.start(mapId, difficulty);
      return;
    }

    if (typeof GorillaTag3D !== 'undefined' && typeof GorillaTag3D.start === 'function') {
      GorillaTag3D.start();
    }
  }

  function openMapSelectionModal() {
    const old = document.getElementById('gtag-map-select-modal');
    if (old) old.remove();

    const bal = getBalance();
    const canUnlock = bal >= 100000000;

    const modal = document.createElement('div');
    modal.id = 'gtag-map-select-modal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.68);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99998;padding:16px;';

    const f2BtnHtml = forest2Unlocked
      ? `<button id="btn-play-f2" style="width:100%;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;border:none;border-radius:12px;padding:12px;font-size:14px;font-weight:800;cursor:pointer;">🔥 Играть в Forest 2.0 (×2.5)</button>`
      : `<button id="btn-unlock-f2" style="width:100%;background:${canUnlock ? 'linear-gradient(135deg,#f59e0b,#d97706)' : '#94a3b8'};color:#fff;border:none;border-radius:12px;padding:12px;font-size:14px;font-weight:800;cursor:${canUnlock ? 'pointer' : 'not-allowed'};">${canUnlock ? '🔓 Разблокировать Forest 2.0 за $100M' : '🔒 Нужно $100M для разблокировки'}</button>`;

    modal.innerHTML = `
      <div style="background:#ffffff;border-radius:24px;padding:24px;max-width:460px;width:100%;box-shadow:0 24px 60px rgba(0,0,0,0.35);border:2px solid #e2e8f0;position:relative;">
        <button id="close-map-modal" style="position:absolute;top:16px;right:18px;background:none;border:none;font-size:20px;color:#64748b;cursor:pointer;">✕</button>
        <h2 style="font-size:20px;font-weight:800;color:#0f172a;text-align:center;margin-bottom:16px;">🦍 Выбор карты и сложности (ГТаг)</h2>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:16px;padding:16px;margin-bottom:14px;">
          <div style="font-weight:800;font-size:16px;color:#16a34a;margin-bottom:4px;">🌲 1. Forest (Классика)</div>
          <div style="font-size:12px;color:#475569;margin-bottom:12px;">Стандартная арена леса. Выбери интеллект и скорость ботов:</div>
          <div style="display:flex;gap:8px;">
            <button data-f1-diff="easy" style="flex:1;background:#22c55e;color:#fff;border:none;border-radius:10px;padding:10px 6px;font-weight:800;font-size:13px;cursor:pointer;">Лёгкая</button>
            <button data-f1-diff="medium" style="flex:1;background:#0082fb;color:#fff;border:none;border-radius:10px;padding:10px 6px;font-weight:800;font-size:13px;cursor:pointer;">Средняя</button>
            <button data-f1-diff="hard" style="flex:1;background:#f97316;color:#fff;border:none;border-radius:10px;padding:10px 6px;font-weight:800;font-size:13px;cursor:pointer;">Сложная</button>
          </div>
        </div>

        <div style="background:#fff1f2;border:2px solid #fda4af;border-radius:16px;padding:16px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:800;font-size:16px;color:#be123c;">🌋 2. Forest 2.0 (1000×1000)</span>
            <span style="background:#be123c;color:#fff;font-size:11px;font-weight:800;padding:3px 8px;border-radius:99px;">×2.5 деньги</span>
          </div>
          <div style="font-size:12px;color:#475569;line-height:1.45;margin-bottom:12px;">
            Огромная карта 1000×1000! Обитают 2 сверхбыстрых босса <b style="color:#dc2626;">tapo4ek</b> и <b style="color:#dc2626;">sane4ek</b>. За таг любого из них твой баланс умножается на <b>×1.5</b>!
          </div>
          ${f2BtnHtml}
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('close-map-modal').onclick = () => modal.remove();

    modal.querySelectorAll('[data-f1-diff]').forEach(btn => {
      btn.onclick = () => {
        const diff = btn.getAttribute('data-f1-diff');
        modal.remove();
        ensureEngineAndLaunch('forest', diff);
      };
    });

    const playF2 = document.getElementById('btn-play-f2');
    if (playF2) {
      playF2.onclick = () => {
        modal.remove();
        ensureEngineAndLaunch('forest2', 'boss');
      };
    }

    const unlockF2 = document.getElementById('btn-unlock-f2');
    if (unlockF2 && canUnlock) {
      unlockF2.onclick = () => {
        if (spendBalance(100000000)) {
          setForest2Unlocked(true);
          modal.remove();
          ensureEngineAndLaunch('forest2', 'boss');
        }
      };
    }
  }

  function hookPlayButton() {
    const btn = document.getElementById('play-gtag-btn');
    if (btn && !btn.dataset.patchV2Hooked) {
      btn.dataset.patchV2Hooked = '1';
      btn.textContent = '🦍 Играть в ГТаг (3D)';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openMapSelectionModal();
      }, true);
    }
  }

  setInterval(() => {
    hookPlayButton();
    patchGTagUpgradesAndStats();
  }, 300);
})();
