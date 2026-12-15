(function() {
  if (window.__VR_AUTOSAVE_GUARD__) return;
  window.__VR_AUTOSAVE_GUARD__ = true;

  const GUARD_KEY = 'vrClicker_fullGuard_v1';

  function getAutoCountsFromDOM() {
    const counts = {};
    document.querySelectorAll('[data-buy-auto]').forEach(btn => {
      const id = btn.getAttribute('data-buy-auto');
      const card = btn.parentElement;
      if (id && card) {
        const m = card.textContent.match(/\((\d+)\)/);
        if (m) counts[id] = parseInt(m[1], 10) || 0;
      }
    });
    return counts;
  }

  function saveSnapshot() {
    try {
      const rawMain = localStorage.getItem('vrClickerSave_v10') || localStorage.getItem('vrClickerSave_main');
      let data = rawMain ? JSON.parse(rawMain) : {};
      const domAuto = getAutoCountsFromDOM();
      if (Object.keys(domAuto).length > 0) {
        data.autoCounts = Object.assign({}, data.autoCounts || {}, domAuto);
      }
      data.guardSavedAt = Date.now();
      localStorage.setItem(GUARD_KEY, JSON.stringify(data));
      if (rawMain) {
        localStorage.setItem('vrClickerSave_v10', JSON.stringify(data));
      }
    } catch (e) {}
  }

  function restoreBeforeStart() {
    try {
      const guardRaw = localStorage.getItem(GUARD_KEY);
      if (!guardRaw) return;
      const g = JSON.parse(guardRaw);
      const mainRaw = localStorage.getItem('vrClickerSave_v10');
      let m = mainRaw ? JSON.parse(mainRaw) : {};
      if (g.autoCounts && Object.keys(g.autoCounts).length > 0) {
        m.autoCounts = Object.assign({}, m.autoCounts || {}, g.autoCounts);
      }
      if (typeof g.money === 'number' && (typeof m.money !== 'number' || g.money > m.money)) {
        m.money = g.money;
      }
      if (Array.isArray(g.ownedHeadsets) && (!Array.isArray(m.ownedHeadsets) || g.ownedHeadsets.length > m.ownedHeadsets.length)) {
        m.ownedHeadsets = g.ownedHeadsets;
        m.equippedHeadset = g.equippedHeadset || 0;
      }
      if (Array.isArray(g.boughtUpgrades) && (!Array.isArray(m.boughtUpgrades) || g.boughtUpgrades.length > m.boughtUpgrades.length)) {
        m.boughtUpgrades = g.boughtUpgrades;
      }
      if (g.gtagLevels) {
        m.gtagLevels = Object.assign({}, m.gtagLevels || {}, g.gtagLevels);
      }
      if (Array.isArray(g.ownedHats) && (!Array.isArray(m.ownedHats) || g.ownedHats.length > m.ownedHats.length)) {
        m.ownedHats = g.ownedHats;
        m.equippedHat = g.equippedHat || 'none';
      }
      localStorage.setItem('vrClickerSave_v10', JSON.stringify(m));
    } catch (e) {}
  }

  restoreBeforeStart();

  document.addEventListener('pointerdown', saveSnapshot, true);
  document.addEventListener('click', () => {
    saveSnapshot();
    setTimeout(saveSnapshot, 60);
  }, true);
  window.addEventListener('beforeunload', saveSnapshot);
  window.addEventListener('pagehide', saveSnapshot);
  setInterval(saveSnapshot, 2000);
})();
