// gtag_fix.js - Исправление управления (1 ESC, курсор, анти-дрейф), награды за таг и умного ИИ ботов
(function() {
  if (window.__GTAG_FIX_LOADED__) return;
  window.__GTAG_FIX_LOADED__ = true;

  // 1. Выход по ОДНОМУ нажатию ESC + сброс залипших клавиш при входе
  window.addEventListener('keydown', function(e) {
    if (e.code === 'Escape' || e.key === 'Escape') {
      const overlay = document.getElementById('gtag-overlay') || document.getElementById('gtag-3d-container') || document.querySelector('[id*="gtag"][style*="fixed"]');
      if (overlay && overlay.style.display !== 'none') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (document.pointerLockElement) {
          try { document.exitPointerLock(); } catch (err) {}
        }
        if (window.GTagEngine && typeof window.GTagEngine.stop === 'function') {
          window.GTagEngine.stop();
        }
        overlay.style.display = 'none';
      }
    }
  }, true);

  // 2. Автоматический захват курсора без лишнего клика и обнуление дрейфа при старте
  function patchControls() {
    const canvas = document.querySelector('#gtag-overlay canvas, #gtag-3d-container canvas, canvas');
    if (canvas && !canvas.__patchedLock) {
      canvas.__patchedLock = true;
      setTimeout(() => {
        try {
          if (canvas.requestPointerLock && !document.pointerLockElement) {
            canvas.requestPointerLock();
          }
        } catch (e) {}
      }, 100);
    }

    // Гасим самопроизвольное движение при старте
    if (window.GTagEngine) {
      if (window.GTagEngine.velocity) {
        window.GTagEngine.velocity.set(0, 0, 0);
      }
      if (window.GTagEngine.keys) {
        for (let k in window.GTagEngine.keys) window.GTagEngine.keys[k] = false;
      }
    }
  }

  // 3. Фикс NaN ("не число") при таге ботов и начисление x1.5 за боссов tapo4ek и sane4ek
  window.awardGTagSafe = function(botName, isBoss, mapMultiplier) {
    const mult = Number(mapMultiplier) || 1;
    let currentBal = 0;

    if (window.SaveSystem && typeof window.SaveSystem.load === 'function') {
      const data = window.SaveSystem.load() || {};
      currentBal = Number(data.money || data.balance || 0) || 0;
    }
    if (!currentBal && typeof window.money === 'number' && !isNaN(window.money)) {
      currentBal = window.money;
    }

    let reward = Math.max(500, Math.floor((currentBal * 0.02 + 2500) * mult));
    if (isBoss || botName === 'tapo4ek' || botName === 'sane4ek') {
      reward = Math.floor(currentBal * 0.5); // Баланс * 1.5
    }

    const newBal = currentBal + reward;
    if (typeof window.money === 'number') window.money = newBal;
    if (window.SaveSystem && typeof window.SaveSystem.save === 'function') {
      const st = window.SaveSystem.load() || {};
      st.money = newBal;
      st.balance = newBal;
      window.SaveSystem.save(st);
    }
    return reward;
  };

  // 4. Улучшение ИИ ботов: запрет кружения на месте, побег от игрока и лазание по веткам/стенам
  setInterval(() => {
    const overlay = document.getElementById('gtag-overlay') || document.getElementById('gtag-3d-container');
    if (!overlay || overlay.style.display === 'none') return;

    patchControls();

    const engine = window.GTagEngine;
    if (!engine || !Array.isArray(engine.bots)) return;

    // Увеличиваем число ботов до 12 на классической карте, если их меньше
    if (engine.bots.length < 12 && typeof engine.spawnBot === 'function' && !engine.__botsExpanded) {
      engine.__botsExpanded = true;
      const names = ['Echo_Bot', 'Monke_Bot', 'Elliot_Bot', 'K9_Bot', 'VMT_Bot', 'Lava_Runner', 'Tree_Jumper', 'Branch_Pro', 'Sky_Monke', 'Dash_Bot', 'Apex_Tag', 'Shadow_GT'];
      while (engine.bots.length < 12) {
        const name = names[engine.bots.length % names.length];
        try { engine.spawnBot(name, false); } catch (e) { break; }
      }
    }

    const playerPos = engine.camera ? engine.camera.position : (engine.playerPos || { x: 0, y: 2, z: 0 });

    engine.bots.forEach((bot) => {
      if (!bot || !bot.mesh) return;
      const pos = bot.mesh.position;
      const dx = pos.x - playerPos.x;
      const dz = pos.z - playerPos.z;
      const dist = Math.hypot(dx, dz) || 1;

      // Анти-кружение: плавный поворот строго по вектору убегания
      if (dist < 45) {
        const escapeX = dx / dist;
        const escapeZ = dz / dist;
        const targetAngle = Math.atan2(escapeX, escapeZ);
        bot.mesh.rotation.y = targetAngle;

        // Если бот уперся или игрок близко — прыжок + wall-climb вверх к веткам
        if (!bot.__lastPos) bot.__lastPos = { x: pos.x, z: pos.z, stuck: 0 };
        const moved = Math.hypot(pos.x - bot.__lastPos.x, pos.z - bot.__lastPos.z);
        if (moved < 0.08) {
          bot.__lastPos.stuck++;
          if (bot.__lastPos.stuck > 3) {
            pos.y += 1.6; // Wall-climb по дереву/стене
            pos.x += (Math.random() - 0.5) * 2.5;
            pos.z += (Math.random() - 0.5) * 2.5;
            bot.__lastPos.stuck = 0;
          }
        } else {
          bot.__lastPos.stuck = 0;
        }
        bot.__lastPos.x = pos.x;
        bot.__lastPos.z = pos.z;
      }
    });
  }, 250);
})();
