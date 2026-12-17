(function() {
  function fmtNum(n) {
    if (n >= 1e18) return '$' + (n / 1e18).toFixed(2) + 'Qi';
    if (n >= 1e15) return '$' + (n / 1e15).toFixed(2) + 'Qa';
    if (n >= 1e12) return '$' + (n / 1e12).toFixed(2) + 'T';
    if (n >= 1e9) return '$' + (n / 1e9).toFixed(2) + 'B';
    if (n >= 1e6) return '$' + (n / 1e6).toFixed(2) + 'M';
    if (n >= 1e3) return '$' + (n / 1e3).toFixed(2) + 'K';
    return '$' + Math.floor(n);
  }

  function parseScreenMoney() {
    const el = document.getElementById('money');
    if (!el) return 0;
    const txt = el.textContent.replace(/[^0-9.KMBTQaQi]/g, '');
    const m = txt.match(/^([0-9.]+)(Qi|Qa|T|B|M|K)?$/);
    if (!m) return 0;
    let val = parseFloat(m[1]) || 0;
    const mult = { K: 1e3, M: 1e6, B: 1e9, T: 1e12, Qa: 1e15, Qi: 1e18 };
    if (m[2] && mult[m[2]]) val *= mult[m[2]];
    return val;
  }

  window.getRealPlayerMoney = function() {
    let m = parseScreenMoney();
    if (window.SaveSystem && typeof window.SaveSystem.load === 'function') {
      const s = window.SaveSystem.load();
      if (s && typeof s.money === 'number' && s.money > m) m = s.money;
    }
    if (typeof window.money === 'number' && window.money > m) m = window.money;
    return m;
  };

  window.setRealPlayerMoney = function(newVal) {
    if (typeof window.money === 'number') window.money = newVal;
    const el = document.getElementById('money');
    if (el) el.textContent = fmtNum(newVal);
    if (window.SaveSystem && typeof window.SaveSystem.save === 'function') {
      const s = window.SaveSystem.load() || {};
      s.money = newVal;
      window.SaveSystem.save(s);
    }
  };

  const EXTRA_HEADSETS = [
    { id: 'hs_pro_max', name: 'Meta Quest Pro Max', desc: 'Нейро-трекинг глаз • +$25M / клик', price: 2.5e9, cpc: 2.5e7 },
    { id: 'hs_star_titan', name: 'StarVR One Titan', desc: 'Панорама 210° • +$180M / клик', price: 3.5e10, cpc: 1.8e8 },
    { id: 'hs_holo4', name: 'HoloLens 4 Neural', desc: 'Квантовая проекция • +$1.5B / клик', price: 4.5e11, cpc: 1.5e9 },
    { id: 'hs_quantum', name: 'Quantum Reality Helmet', desc: 'Полное погружение • +$14B / клик', price: 6.0e12, cpc: 1.4e10 },
    { id: 'hs_omniverse', name: 'Omniverse Pod VR', desc: 'Симуляция миров • +$120B / клик', price: 8.5e13, cpc: 1.2e11 },
    { id: 'hs_singularity', name: 'Singularity Core ∞', desc: 'Абсолютная реальность • +$1.2T / клик', price: 1.5e15, cpc: 1.2e12 }
  ];

  function patchShopAndPerks() {
    // 1. Удаляем скорость бега и силу прыжка во вкладке ГТаг
    const shopList = document.getElementById('shop-list');
    if (!shopList) return;

    const cards = shopList.querySelectorAll('div');
    cards.forEach(card => {
      const txt = card.textContent || '';
      if ((txt.includes('Скорость бега') || txt.includes('Сила прыжка')) && card.parentElement === shopList) {
        card.remove();
      }
    });

    // 2. Добавляем 6 новых шлемов в конец вкладки Шлемы
    const activeTab = document.querySelector('.tab-btn.active');
    if (activeTab && activeTab.dataset.tab === 'headsets' && !document.getElementById('extra-headsets-injected')) {
      const marker = document.createElement('div');
      marker.id = 'extra-headsets-injected';
      shopList.appendChild(marker);

      const ownedExtra = JSON.parse(localStorage.getItem('vr_extra_headsets') || '[]');
      const equippedExtra = localStorage.getItem('vr_equipped_extra') || '';

      EXTRA_HEADSETS.forEach(hs => {
        const isOwned = ownedExtra.includes(hs.id);
        const isEq = equippedExtra === hs.id;
        const row = document.createElement('div');
        row.style.cssText = 'display:flex;align-items:center;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;border-radius:14px;padding:12px;margin-top:8px;';
        row.innerHTML = `
          <div>
            <div style="font-weight:800;font-size:13px;color:#0f172a;">🥽 ${hs.name}</div>
            <div style="font-size:11px;color:#64748b;margin-top:2px;">${hs.desc}</div>
          </div>
          <button data-hsid="${hs.id}" style="background:${isOwned ? (isEq ? '#16a34a' : '#0082fb') : '#0082fb'};color:#fff;border:none;border-radius:10px;padding:7px 14px;font-weight:800;font-size:12px;cursor:pointer;">
            ${isOwned ? (isEq ? 'Надето' : 'Надеть') : fmtNum(hs.price)}
          </button>
        `;
        const btn = row.querySelector('button');
        btn.onclick = () => {
          const curOwned = JSON.parse(localStorage.getItem('vr_extra_headsets') || '[]');
          if (!curOwned.includes(hs.id)) {
            const bal = window.getRealPlayerMoney();
            if (bal < hs.price) {
              alert('Недостаточно денег! Нужно ' + fmtNum(hs.price));
              return;
            }
            window.setRealPlayerMoney(bal - hs.price);
            curOwned.push(hs.id);
            localStorage.setItem('vr_extra_headsets', JSON.stringify(curOwned));
          }
          localStorage.setItem('vr_equipped_extra', hs.id);
          const titleEl = document.getElementById('current-headset-name');
          if (titleEl) titleEl.textContent = hs.name;
          const cpcEl = document.getElementById('cpc');
          if (cpcEl) cpcEl.textContent = 'За клик: ' + fmtNum(hs.cpc);
          window.extraHeadsetCpc = hs.cpc;
          document.getElementById('extra-headsets-injected')?.remove();
          patchShopAndPerks();
        };
        shopList.appendChild(row);
      });
    }
  }

  // 3. Обновляем цену Forest 2.0 до $1B (1 миллиард) и чиним покупку
  function patchMapModal() {
    const modal = document.getElementById('gtag-map-modal');
    if (!modal || modal.style.display === 'none') return;

    const f2Btn = modal.querySelector('#btn-forest2');
    if (f2Btn) {
      const unlocked = localStorage.getItem('vr_forest2_unlocked_1b') === '1';
      const bal = window.getRealPlayerMoney();
      if (unlocked) {
        f2Btn.textContent = '🔥 Играть в Forest 2.0 (×2.5)';
        f2Btn.style.background = 'linear-gradient(135deg,#ef4444,#b91c1c)';
      } else if (bal >= 1e9) {
        f2Btn.textContent = '🔓 Разблокировать Forest 2.0 за $1.00B';
        f2Btn.style.background = 'linear-gradient(135deg,#16a34a,#15803d)';
      } else {
        f2Btn.textContent = '🔒 Нужно $1.00B для открытия';
        f2Btn.style.background = '#64748b';
      }

      f2Btn.onclick = (e) => {
        e.stopPropagation();
        const isUnl = localStorage.getItem('vr_forest2_unlocked_1b') === '1';
        if (!isUnl) {
          const curBal = window.getRealPlayerMoney();
          if (curBal < 1e9) {
            alert('Для открытия карты Forest 2.0 нужно $1.00B (1 миллиард)!');
            return;
          }
          window.setRealPlayerMoney(curBal - 1e9);
          localStorage.setItem('vr_forest2_unlocked_1b', '1');
        }
        modal.style.display = 'none';
        if (typeof window.startCustomGTag === 'function') {
          window.startCustomGTag('forest2', 'boss');
        }
      };
    }

    ['easy', 'medium', 'hard'].forEach(diff => {
      const btn = modal.querySelector('#btn-forest1-' + diff);
      if (btn) {
        btn.onclick = (e) => {
          e.stopPropagation();
          modal.style.display = 'none';
          if (typeof window.startCustomGTag === 'function') {
            window.startCustomGTag('forest1', diff);
          }
        };
      }
    });
  }

  setInterval(() => {
    patchShopAndPerks();
    patchMapModal();
  }, 300);
})();
