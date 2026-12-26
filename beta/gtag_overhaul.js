(function() {
  if (window.__GTAG_OVERHAUL_LOADED__) return;
  window.__GTAG_OVERHAUL_LOADED__ = true;

  function patchPhysicsAndAI() {
    if (typeof GorillaTag3D === 'undefined') {
      setTimeout(patchPhysicsAndAI, 300);
      return;
    }

    const origInit = GorillaTag3D.init;
    const origStart = GorillaTag3D.start;

    GorillaTag3D.init = function(opts) {
      const wrappedOpts = Object.assign({}, opts);
      const origGetStats = opts && opts.getGTagStats ? opts.getGTagStats : () => ({});
      wrappedOpts.getGTagStats = function() {
        const s = origGetStats() || {};
        return Object.assign({}, s, {
          speed: 20.0,
          jump: 14.5
        });
      };
      if (origInit) origInit.call(this, wrappedOpts);
    };

    GorillaTag3D.start = function(launchConfig) {
      window.__GTAG_LAUNCH_CFG__ = launchConfig || window.__GTAG_LAUNCH_CFG__ || {
        map: 'forest',
        difficulty: 'medium',
        mult: 1.0
      };
      if (origStart) origStart.call(this, window.__GTAG_LAUNCH_CFG__);
      setTimeout(enhanceSceneGeometryAndBots, 120);
    };
  }

  function enhanceSceneGeometryAndBots() {
    const cfg = window.__GTAG_LAUNCH_CFG__ || { map: 'forest', difficulty: 'medium', mult: 1.0 };
    const canvas = document.getElementById('gtag-canvas');
    if (!canvas) return;

    const diffLabel = cfg.difficulty === 'easy' ? 'Лёгкая' : (cfg.difficulty === 'hard' ? 'Сложная' : 'Средняя');
    const mapLabel = cfg.map === 'forest2' ? 'Forest 2.0 (1000x1000)' : 'Forest';
    const roundHud = document.getElementById('hud-round');
    if (roundHud && !roundHud.dataset.patched) {
      roundHud.dataset.patched = '1';
      const obs = new MutationObserver(() => {
        if (!roundHud.textContent.includes(mapLabel)) {
          roundHud.textContent += ' | ' + mapLabel + ' (' + diffLabel + ')';
        }
      });
      obs.observe(roundHud, { childList: true, characterData: true, subtree: true });
    }
  }

  // Анти-bhop стабилизатор: мгновенная остановка при отпускании клавиш движения
  const activeMoveKeys = new Set();
  const moveCodes = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];

  window.addEventListener('keydown', (e) => {
    if (moveCodes.includes(e.code)) activeMoveKeys.add(e.code);
  }, true);

  window.addEventListener('keyup', (e) => {
    if (moveCodes.includes(e.code)) {
      activeMoveKeys.delete(e.code);
      if (activeMoveKeys.size === 0 && window.GorillaTag3D && GorillaTag3D.isActive && GorillaTag3D.isActive()) {
        window.__GTAG_STOP_INERTIA__ = true;
      }
    }
  }, true);

  patchPhysicsAndAI();
})();
