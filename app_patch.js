(function() {
  if (window.__VR_APP_PATCH_V3__) return;
  window.__VR_APP_PATCH_V3__ = true;

  var UNLOCK_KEY = 'vrClicker_forest2_unlocked';
  window.__GTAG_SELECTED_MAP__ = 'forest1';
  window.__GTAG_SELECTED_DIFF__ = 'medium';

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

  function getCurrentMoney() {
    var el = document.getElementById('money');
    if (!el) return 0;
    var txt = (el.textContent || '').replace(/[$,\s]/g, '').toUpperCase();
    var mult = 1;
    if (txt.endsWith('K')) { mult = 1e3; txt = txt.slice(0, -1); }
    else if (txt.endsWith('M')) { mult = 1e6; txt = txt.slice(0, -1); }
    else if (txt.endsWith('B')) { mult = 1e9; txt = txt.slice(0, -1); }
    else if (txt.endsWith('T')) { mult = 1e12; txt = txt.slice(0, -1); }
    else if (txt.endsWith('QA')) { mult = 1e15; txt = txt.slice(0, -2); }
    else if (txt.endsWith('QI')) { mult = 1e18; txt = txt.slice(0, -2); }
    var val = parseFloat(txt);
    return isNaN(val) ? 0 : val * mult;
  }

  function spendMoneyUI(amount) {
    try {
      var raw = localStorage.getItem('vrClickerSave_main') || localStorage.getItem('vrClickerSave_v10');
      if (raw && raw[0] === '{') {
        var d = JSON.parse(raw);
        if (typeof d.money === 'number' && d.money >= amount) {
          d.money -= amount;
          var s = JSON.stringify(d);
          localStorage.setItem('vrClickerSave_main', s);
          localStorage.setItem('vrClickerSave_v10', s);
          if (window.VRSaveSystem && typeof window.VRSaveSystem.save === 'function') {
            window.VRSaveSystem.save(d);
          }
          location.reload();
          return true;
        }
      }
    } catch (e) {}
    return false;
  }

  function hideSpeedAndJumpPerks() {
    var shop = document.getElementById('shop-list');
    if (!shop) return;
    var buttons = shop.querySelectorAll('[data-buy-perk]');
    buttons.forEach(function(btn) {
      var pid = btn.getAttribute('data-buy-perk');
      if (pid === 'speed' || pid === 'jump') {
        var card = btn.parentElement;
        if (card) card.style.display = 'none';
      }
    });
  }

  function patchGTagStats() {
    if (window.GTagUpgrades && typeof window.GTagUpgrades.getStats === 'function' && !window.GTagUpgrades.__patchedV3) {
      var orig = window.GTagUpgrades.getStats;
      window.GTagUpgrades.getStats = function() {
        var st = orig.apply(this, arguments) || {};
        st.speed = 20.0;
        st.jump = 14.5;
        return st;
      };
      window.GTagUpgrades.__patchedV3 = true;
    }
  }

  function openMapSelectModal() {
    var old = document.getElementById('gtag-map-modal');
    if (old) old.remove();

    var unlocked = isForest2Unlocked();
    var money = getCurrentMoney();
    var canBuyF2 = money >= 100000000;

    var modal = document.createElement('div');
    modal.id = 'gtag-map-modal';
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.68);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;z-index:99998;';

    var f2ActionHtml = unlocked
      ? '<div style="display:flex;gap:8px;margin-top:10px;">' +
          '<button data-start-map="forest2" data-diff="hard" style="flex:1;background:#dc2626;color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;font-size:13px;cursor:pointer;">🔥 Играть в Forest 2.0 (x2.5)</button>' +
        '</div>'
      : '<button id="btn-unlock-f2" style="width:100%;margin-top:10px;background:' + (canBuyF2 ? '#16a34a' : '#94a3b8') + ';color:#fff;border:none;border-radius:10px;padding:10px;font-weight:800;font-size:13px;cursor:pointer;">🔒 Разблокировать за $100M</button>';

    modal.innerHTML =
      '<div style="background:#fff;border:2px solid #0082fb;border-radius:22px;padding:22px 26px;max-width:480px;width:92%;box-shadow:0 24px 60px rgba(0,0,0,0.35);">' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:14px;">' +
          '<div style="font-size:19px;font-weight:800;color:#0f172a;">🦍 Выбор карты и сложности (ГТаг)</div>' +
          '<button id="close-map-modal" style="background:none;border:none;font-size:20px;font-weight:800;cursor:pointer;color:#64748b;">✕</button>' +
        '</div>' +

        '<div style="background:#f8fafc;border:1px solid #cbd5e1;border-radius:16px;padding:14px;margin-bottom:12px;">' +
          '<div style="font-weight:800;font-size:16px;color:#0f172a;">🌲 1. Forest (Классика)</div>' +
          '<div style="font-size:12px;color:#475569;margin:4px 0 10px;">Стандартная арена леса. Выбери интеллект и скорость ботов:</div>' +
          '<div style="display:flex;gap:8px;">' +
            '<button data-start-map="forest1" data-diff="easy" style="flex:1;background:#22c55e;color:#fff;border:none;border-radius:10px;padding:9px 6px;font-weight:700;font-size:12px;cursor:pointer;">Лёгкая</button>' +
            '<button data-start-map="forest1" data-diff="medium" style="flex:1;background:#0082fb;color:#fff;border:none;border-radius:10px;padding:9px 6px;font-weight:700;font-size:12px;cursor:pointer;">Средняя</button>' +
            '<button data-start-map="forest1" data-diff="hard" style="flex:1;background:#f97316;color:#fff;border:none;border-radius:10px;padding:9px 6px;font-weight:700;font-size:12px;cursor:pointer;">Сложная</button>' +
          '</div>' +
        '</div>' +

        '<div style="background:#fef2f2;border:2px solid #fca5a5;border-radius:16px;padding:14px;">' +
          '<div style="display:flex;justify-content:space-between;align-items:center;">' +
            '<div style="font-weight:800;font-size:16px;color:#991b1b;">🌋 2. Forest 2.0 (1000×1000)</div>' +
            '<span style="background:#dc2626;color:#fff;font-size:11px;font-weight:800;padding:2px 8px;border-radius:99px;">x2.5 ДЕНЬГИ</span>' +
          '</div>' +
          '<div style="font-size:12px;color:#7f1d1d;margin-top:5px;line-height:1.4;">' +
            'Огромная карта 1000×1000! Обитают 2 сверхбыстрых босса <b style="color:#dc2626;">tapo4ek</b> и <b style="color:#dc2626;">sane4ek</b>. За таг любого из них твой баланс умножается на <b>x1.5</b>!' +
          '</div>' +
          f2ActionHtml +
        '</div>' +
      '</div>';

    document.body.appendChild(modal);

    document.getElementById('close-map-modal').onclick = function() {
      modal.remove();
    };

    var unlockBtn = document.getElementById('btn-unlock-f2');
    if (unlockBtn) {
      unlockBtn.onclick = function() {
        if (getCurrentMoney() < 100000000) {
          unlockBtn.textContent = '❌ Нужно $100M (не хватает денег)';
          setTimeout(function() { unlockBtn.textContent = '🔒 Разблокировать за $100M'; }, 1500);
          return;
        }
        setForest2Unlocked();
        spendMoneyUI(100000000);
      };
    }

    modal.querySelectorAll('[data-start-map]').forEach(function(btn) {
      btn.onclick = function() {
        window.__GTAG_SELECTED_MAP__ = btn.getAttribute('data-start-map') || 'forest1';
        window.__GTAG_SELECTED_DIFF__ = btn.getAttribute('data-diff') || 'medium';
        modal.remove();
        if (window.GorillaTag3D && typeof window.GorillaTag3D.start === 'function') {
          window.GorillaTag3D.start({
            mapId: window.__GTAG_SELECTED_MAP__,
            difficulty: window.__GTAG_SELECTED_DIFF__
          });
        }
      };
    });
  }

  function hijackPlayButton() {
    var playBtn = document.getElementById('play-gtag-btn');
    if (playBtn) {
      playBtn.textContent = '🦍 Играть в ГТаг (3D)';
      if (!playBtn.dataset.patchedV3) {
        playBtn.dataset.patchedV3 = '1';
        var clone = playBtn.cloneNode(true);
        playBtn.parentNode.replaceChild(clone, playBtn);
        clone.onclick = function(e) {
          e.preventDefault();
          e.stopPropagation();
          openMapSelectModal();
        };
      }
    }
  }

  setInterval(function() {
    hideSpeedAndJumpPerks();
    patchGTagStats();
    hijackPlayButton();
  }, 250);
})();
