(function() {
  if (window.__APP_PATCH_V2__) return;
  window.__APP_PATCH_V2__ = true;

  const UNLOCK_KEY = 'vrClicker_forest2_unlocked';

  function isForest2Unlocked() {
    return localStorage.getItem(UNLOCK_KEY) === '1';
  }

  function unlockForest2() {
    localStorage.setItem(UNLOCK_KEY, '1');
  }

  // Переопределяем статы ГТаг: убираем бонус скорости и прыжка, ставим скорость 20 и прыжок 14.5
  const patchStatsInterval = setInterval(() => {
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
  }, 300);

  // Скрываем карточки прокачки скорости и прыжка во вкладке ГТаг
  function hideSpeedJumpPerks() {
    const shopList = document.getElementById('shop-list');
    if (!shopList) return;
    Array.from(shopList.children).forEach(card => {
      const txt = card.textContent || '';
      if (txt.includes('Скорость бега') || txt.includes('Сила прыжка')) {
        card.style.display = 'none';
      }
    });
  }

  // Переименовываем кнопку входа в игру (без упоминания чужих брендов)
  function fixPlayButtonText() {
    const btn = document.getElementById('play-gtag-btn');
    if (btn && btn.textContent.includes('Gorilla')) {
      btn.textContent = '🦍 Играть в ГТаг (3D)';
    }
  }

  function getCurrentMoney() {
    try {
      const raw = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10');
      if (raw) {
        const d = JSON.parse(raw);
        if (d && typeof d.money === 'number') return d.money;
      }
    } catch (e) {}
    return 0;
  }

  function spendMoney(amount) {
    try {
      const keys = ['vrClickerSave_main', 'vrClickerSave_v10'];
      keys.forEach(k => {
        const raw = localStorage.getItem(k);
        if (raw) {
          const d = JSON.parse(raw);
          if (d && typeof d.money === 'number' && d.money >= amount) {
            d.money -= amount;
            localStorage.setItem(k, JSON.stringify(d));
          }
        }
      });
    } catch (e) {}
  }

  function launchWithConfig(mapId, difficulty) {
    window.__GTAG_LAUNCH_CFG__ = {
      map: mapId,
      difficulty: difficulty,
      rewardMult: mapId === 'forest2' ? 2.5 : 1.0
    };
    const modal = document.getElementById('gtag-map-select-modal');
    if (modal) modal.remove();
    if (typeof GorillaTag3D !== 'undefined' && typeof GorillaTag3D.start === 'function') {
      GorillaTag3D.start(window.__GTAG_LAUNCH_CFG__);
    }
  }

  function openMapSelectModal() {
    const old = document.getElementById('gtag-map-select-modal');
    if (old) old.remove();

    const unlocked = isForest2Unlocked();
    const money = getCurrentMoney();
    const canUnlock = money >= 100000000;

    const modal = document.createElement('div');
    modal.id = 'gtag-map-select-modal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.68);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99998;';

    const forest2Action = unlocked
      ? `<button id="btn-play-f2" style="width:100%;background:linear-gradient(135deg,#ef4444,#b91c1c);color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;font-size:14px;cursor:pointer;">🔥 Играть на Forest 2.0 (×2.5 награды)</button>`
      : `<button id="btn-unlock-f2" style="width:100%;background:${canUnlock ? '#16a34a' : '#64748b'};color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;font-size:13px;cursor:pointer;">🔒 Открыть за $100M ${canUnlock ? '(Хватает денег!)' : '(Недостаточно средств)'}</button>`;

    modal.innerHTML = `
      <div style="background:#ffffff;border:2px solid #0082fb;border-radius:22px;padding:24px;width:460px;max-width:92%;box-shadow:0 24px 60px rgba(0,0,0,0.35);">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">
          <h2 style="font-size:20px;font-weight:800;color:#0f172a;">🦍 Выбор карты и сложности ГТаг</h2>
          <button id="btn-close-map-modal" style="background:none;border:none;font-size:20px;cursor:pointer;color:#64748b;">✕</button>
        </div>

        <div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:16px;padding:14px;margin-bottom:14px;">
          <div style="font-weight:800;font-size:16px;color:#0f172a;margin-bottom:4px;">🌲 Карта 1: Forest (Классика)</div>
          <div style="font-size:12px;color:#475569;margin-bottom:10px;">Базовая лесная арена. Выбери уровень интеллекта и скорости ботов:</div>
          <div style="display:flex;gap:8px;">
            <button data-f1-diff="easy" style="flex:1;background:#22c55e;color:#fff;border:none;border-radius:10px;padding:9px 6px;font-weight:800;font-size:12px;cursor:pointer;">Лёгкая</button>
            <button data-f1-diff="medium" style="flex:1;background:#0082fb;color:#fff;border:none;border-radius:10px;padding:9px 6px;font-weight:800;font-size:12px;cursor:pointer;">Средняя</button>
            <button data-f1-diff="hard" style="flex:1;background:#f59e0b;color:#fff;border:none;border-radius:10px;padding:9px 6px;font-weight:800;font-size:12px;cursor:pointer;">Сложная</button>
          </div>
        </div>

        <div style="background:#fef2f2;border:2px solid #fca5a5;border-radius:16px;padding:14px;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px;">
            <span style="font-weight:800;font-size:16px;color:#991b1b;">🌋 Карта 2: Forest 2.0 (1000×1000)</span>
            <span style="background:#dc2626;color:#fff;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;">×2.5 ДЕНЬГИ</span>
          </div>
          <div style="font-size:12px;color:#7f1d1d;line-height:1.45;margin-bottom:10px;">
            Огромный лес 1000×1000! На карте обитают два сверхопасных босса <b style="color:#dc2626;">tapo4ek</b> и <b style="color:#dc2626;">sane4ek</b> с красными никами. За таг любого из них твой баланс умножается на <b>×1.5</b>!
          </div>
          ${forest2Action}
        </div>
      </div>
    `;

    document.body.appendChild(modal);

    document.getElementById('btn-close-map-modal').onclick = () => modal.remove();
    modal.querySelectorAll('[data-f1-diff]').forEach(btn => {
      btn.onclick = () => launchWithConfig('forest', btn.getAttribute('data-f1-diff'));
    });

    const playF2 = document.getElementById('btn-play-f2');
    if (playF2) {
      playF2.onclick = () => launchWithConfig('forest2', 'boss');
    }

    const unlockBtn = document.getElementById('btn-unlock-f2');
    if (unlockBtn) {
      unlockBtn.onclick = () => {
        if (getCurrentMoney() >= 100000000) {
          spendMoney(100000000);
          unlockForest2();
          openMapSelectModal();
        }
      };
    }
  }

  function hookPlayButton() {
    const playBtn = document.getElementById('play-gtag-btn');
    if (playBtn && !playBtn.dataset.mapMenuHooked) {
      playBtn.dataset.mapMenuHooked = '1';
      playBtn.onclick = (e) => {
        e.preventDefault();
        e.stopPropagation();
        openMapSelectModal();
      };
    }
  }

  setInterval(() => {
    hideSpeedJumpPerks();
    fixPlayButtonText();
    hookPlayButton();
  }, 350);
})();
