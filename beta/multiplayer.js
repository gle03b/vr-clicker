(function() {
  if (window.__MP_LOBBY_LOADED__) return;
  window.__MP_LOBBY_LOADED__ = true;

  const BROKER_URLS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://test.mosquitto.org:8081/mqtt'
  ];
  const TOPIC_PREFIX = 'vrclicker_gtag_v2/';
  const LOBBIES_TOPIC = TOPIC_PREFIX + 'lobbies/#';

  let client = null;
  let connected = false;
  let currentLobby = null;
  let isHost = false;
  let myPeerId = 'p_' + Math.random().toString(36).slice(2, 9);
  let remotePlayers = {};
  let discoveredLobbies = {};
  let announceTimer = null;
  let cleanupTimer = null;

  function loadMqttLib(cb) {
    if (window.mqtt) { cb(); return; }
    const s = document.createElement('script');
    s.src = 'https://unpkg.com/mqtt/dist/mqtt.min.js';
    s.onload = () => cb();
    s.onerror = () => {
      const s2 = document.createElement('script');
      s2.src = 'https://cdn.jsdelivr.net/npm/mqtt/dist/mqtt.min.js';
      s2.onload = () => cb();
      document.head.appendChild(s2);
    };
    document.head.appendChild(s);
  }

  function connectBroker(onReady) {
    if (connected && client) { if (onReady) onReady(); return; }
    loadMqttLib(() => {
      if (!window.mqtt) return;
      try {
        client = window.mqtt.connect(BROKER_URLS[0], {
          clientId: 'vrc_' + myPeerId + '_' + Date.now(),
          clean: true,
          connectTimeout: 5000,
          reconnectPeriod: 3000
        });

        client.on('connect', () => {
          connected = true;
          client.subscribe(LOBBIES_TOPIC);
          updateLobbyStatusUI();
          if (onReady) onReady();
        });

        client.on('message', (topic, payload) => {
          try {
            const data = JSON.parse(payload.toString());
            if (topic.startsWith(TOPIC_PREFIX + 'lobbies/')) {
              const lid = topic.split('/').pop();
              if (!data || data.closed) {
                delete discoveredLobbies[lid];
              } else {
                data.lastSeen = Date.now();
                discoveredLobbies[lid] = data;
              }
              renderServerList();
            } else if (currentLobby && topic === TOPIC_PREFIX + 'room/' + currentLobby.id + '/state') {
              if (data && data.id && data.id !== myPeerId) {
                if (data.leave) {
                  delete remotePlayers[data.id];
                } else {
                  data.lastSeen = Date.now();
                  remotePlayers[data.id] = data;
                }
                updateLobbyStatusUI();
              }
            }
          } catch (e) {}
        });

        client.on('close', () => { connected = false; });
      } catch (e) {}
    });
  }

  function startAnnouncing() {
    clearInterval(announceTimer);
    if (!currentLobby || !isHost) return;
    const publishInfo = () => {
      if (!client || !connected || !currentLobby) return;
      const count = 1 + Object.keys(remotePlayers).length;
      const info = {
        id: currentLobby.id,
        name: currentLobby.name,
        maxPlayers: currentLobby.maxPlayers,
        withBots: currentLobby.withBots,
        botDiff: currentLobby.botDiff,
        playersCount: count,
        ts: Date.now()
      };
      client.publish(TOPIC_PREFIX + 'lobbies/' + currentLobby.id, JSON.stringify(info), { retain: false });
    };
    publishInfo();
    announceTimer = setInterval(publishInfo, 2500);
  }

  function joinOrCreateLobby(lobbyObj, hostFlag) {
    connectBroker(() => {
      leaveLobby(true);
      currentLobby = lobbyObj;
      isHost = !!hostFlag;
      remotePlayers = {};
      if (client && connected) {
        client.subscribe(TOPIC_PREFIX + 'room/' + currentLobby.id + '/state');
      }
      if (isHost) startAnnouncing();
      updateLobbyStatusUI();
      showTopLobbyBadge();
    });
  }

  function leaveLobby(silent) {
    clearInterval(announceTimer);
    if (client && connected && currentLobby) {
      client.publish(TOPIC_PREFIX + 'room/' + currentLobby.id + '/state', JSON.stringify({ id: myPeerId, leave: true }));
      if (isHost) {
        client.publish(TOPIC_PREFIX + 'lobbies/' + currentLobby.id, JSON.stringify({ closed: true }));
      }
      client.unsubscribe(TOPIC_PREFIX + 'room/' + currentLobby.id + '/state');
    }
    currentLobby = null;
    isHost = false;
    remotePlayers = {};
    const badge = document.getElementById('mp-top-banner');
    if (badge) badge.style.display = 'none';
    if (!silent) updateLobbyStatusUI();
  }

  function showTopLobbyBadge() {
    if (!currentLobby) return;
    let badge = document.getElementById('mp-top-banner');
    if (!badge) {
      badge = document.createElement('div');
      badge.id = 'mp-top-banner';
      badge.style.cssText = 'position:fixed;top:62px;left:24px;background:#16a34a;color:#fff;padding:5px 12px;border-radius:99px;font-size:11px;font-weight:700;z-index:99980;display:flex;align-items:center;gap:8px;box-shadow:0 4px 12px rgba(22,163,74,0.28);';
      document.body.appendChild(badge);
    }
    const cnt = 1 + Object.keys(remotePlayers).length;
    badge.style.display = 'flex';
    badge.innerHTML = '<span>🌐 Лобби: <b>' + currentLobby.name + '</b> (' + cnt + '/' + currentLobby.maxPlayers + ')</span>' +
      '<button id="mp-leave-top" style="background:#fff;color:#dc2626;border:none;border-radius:99px;padding:2px 8px;font-weight:800;font-size:10px;cursor:pointer;">Выйти</button>';
    const btn = document.getElementById('mp-leave-top');
    if (btn) btn.onclick = () => leaveLobby(false);
  }

  function updateLobbyStatusUI() {
    const st = document.getElementById('mp-lobby-status');
    if (!st) return;
    if (!currentLobby) {
      st.innerHTML = connected
        ? '<span style="color:#0284c7;font-weight:700;">● Сеть активна — выбери сервер или создай лобби</span>'
        : '<span style="color:#64748b;">● Подключение к сети лобби...</span>';
      return;
    }
    const cnt = 1 + Object.keys(remotePlayers).length;
    const botsTxt = currentLobby.withBots ? ('Боты: ' + currentLobby.botDiff) : 'Без ботов';
    st.innerHTML = '<div style="background:#ecfdf5;border:1px solid #6ee7b7;border-radius:10px;padding:8px 10px;color:#065f46;font-size:12px;">' +
      '<b>✅ В лобби: ' + currentLobby.name + '</b><br>' +
      'Игроков: ' + cnt + '/' + currentLobby.maxPlayers + ' • ' + botsTxt + ' • <b>Деньги отключены</b><br>' +
      '<button id="mp-launch-3d-btn" style="margin-top:6px;background:#16a34a;color:#fff;border:none;border-radius:8px;padding:6px 12px;font-weight:700;font-size:12px;cursor:pointer;width:100%;">🦍 Зайти в 3D-лес лобби</button>' +
      '</div>';
    const goBtn = document.getElementById('mp-launch-3d-btn');
    if (goBtn) {
      goBtn.onclick = () => {
        if (typeof GorillaTag3D !== 'undefined' && typeof GorillaTag3D.start === 'function') {
          GorillaTag3D.start({
            map: 'forest',
            difficulty: currentLobby.botDiff || 'medium',
            withBots: currentLobby.withBots,
            isLobby: true
          });
        }
      };
    }
    showTopLobbyBadge();
  }

  function renderServerList() {
    const listEl = document.getElementById('mp-server-list');
    if (!listEl) return;
    const searchInp = document.getElementById('mp-search-input');
    const q = (searchInp ? searchInp.value : '').trim().toLowerCase();
    const now = Date.now();
    const items = Object.values(discoveredLobbies).filter(l => (now - l.lastSeen) < 9000 && (!q || l.name.toLowerCase().includes(q)));

    if (items.length === 0) {
      listEl.innerHTML = '<div style="text-align:center;color:#94a3b8;font-size:12px;padding:12px;">Активных серверов пока нет. Создай своё лобби выше!</div>';
      return;
    }

    listEl.innerHTML = items.map(l => {
      const full = l.playersCount >= l.maxPlayers;
      const botsStr = l.withBots ? ('🤖 ' + l.botDiff) : '🚫 Без ботов';
      return '<div style="display:flex;align-items:center;justify-content:space-between;background:#fff;border:1px solid #e2e8f0;border-radius:10px;padding:8px 10px;margin-bottom:6px;gap:8px;">' +
        '<div style="min-width:0;flex:1;">' +
        '<div style="font-weight:700;font-size:13px;color:#0f172a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + l.name + '</div>' +
        '<div style="font-size:11px;color:#64748b;">👥 ' + l.playersCount + '/' + l.maxPlayers + ' • ' + botsStr + '</div>' +
        '</div>' +
        '<button data-join-lid="' + l.id + '" ' + (full ? 'disabled' : '') + ' style="background:' + (full ? '#94a3b8' : '#0082fb') + ';color:#fff;border:none;border-radius:8px;padding:6px 10px;font-weight:700;font-size:12px;cursor:pointer;">' + (full ? 'Полно' : 'Войти') + '</button>' +
        '</div>';
    }).join('');

    listEl.querySelectorAll('[data-join-lid]').forEach(btn => {
      btn.onclick = () => {
        const lid = btn.getAttribute('data-join-lid');
        const target = discoveredLobbies[lid];
        if (target) joinOrCreateLobby(target, false);
      };
    });
  }

  function buildMultiplayerUI() {
    const panel = document.getElementById('mp-panel');
    if (!panel || panel.dataset.lobbyBuilt === '1') return;
    panel.dataset.lobbyBuilt = '1';

    panel.innerHTML = `
      <h3 style="font-size:15px;color:#0082fb;margin-bottom:8px;">🌐 Онлайн-лобби (ГТаг)</h3>
      <div id="mp-lobby-status" style="margin-bottom:10px;"></div>

      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px;margin-bottom:10px;">
        <div style="font-weight:800;font-size:12px;color:#334155;margin-bottom:6px;">➕ СОЗДАТЬ ЛОББИ</div>
        <input id="mp-new-name" type="text" placeholder="Название сервера (напр. Лес Глеба)" style="width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;margin-bottom:6px;" />
        <div style="display:flex;gap:6px;margin-bottom:6px;">
          <select id="mp-max-players" style="flex:1;padding:6px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
            <option value="2">2 игрока</option>
            <option value="4" selected>4 игрока</option>
            <option value="8">8 игроков</option>
            <option value="12">12 игроков</option>
          </select>
          <select id="mp-with-bots" style="flex:1;padding:6px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
            <option value="1" selected>С ботами</option>
            <option value="0">Без ботов</option>
          </select>
        </div>
        <div style="display:flex;align-items:center;gap:6px;margin-bottom:8px;">
          <span style="font-size:11px;color:#64748b;font-weight:700;">Сложность ботов:</span>
          <select id="mp-bot-diff" style="flex:1;padding:6px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;">
            <option value="easy">Легко</option>
            <option value="medium" selected>Средне</option>
            <option value="max">Максимум</option>
          </select>
        </div>
        <button id="mp-create-lobby-btn" style="width:100%;background:#16a34a;color:#fff;border:none;border-radius:9px;padding:8px;font-weight:800;font-size:13px;cursor:pointer;">Создать лобби</button>
      </div>

      <div style="background:#fff;border:1px solid #cbd5e1;border-radius:12px;padding:10px;">
        <div style="font-weight:800;font-size:12px;color:#334155;margin-bottom:6px;">🔍 ПОИСК СЕРВЕРОВ ПО НАЗВАНИЮ</div>
        <input id="mp-search-input" type="text" placeholder="Введи название лобби..." style="width:100%;padding:7px 9px;border:1px solid #cbd5e1;border-radius:8px;font-size:12px;margin-bottom:8px;" />
        <div id="mp-server-list" style="max-height:170px;overflow-y:auto;"></div>
      </div>
    `;

    const createBtn = document.getElementById('mp-create-lobby-btn');
    if (createBtn) {
      createBtn.onclick = () => {
        const nameInp = document.getElementById('mp-new-name');
        const srvName = (nameInp && nameInp.value.trim()) ? nameInp.value.trim() : ('Сервер #' + Math.floor(100 + Math.random() * 900));
        const maxP = parseInt(document.getElementById('mp-max-players').value, 10) || 4;
        const withB = document.getElementById('mp-with-bots').value === '1';
        const diff = document.getElementById('mp-bot-diff').value || 'medium';
        const lid = 'lob_' + Date.now() + '_' + Math.floor(Math.random() * 999);
        joinOrCreateLobby({ id: lid, name: srvName, maxPlayers: maxP, withBots: withB, botDiff: diff }, true);
      };
    }

    const searchInp = document.getElementById('mp-search-input');
    if (searchInp) searchInp.oninput = renderServerList;

    connectBroker();
    updateLobbyStatusUI();
    renderServerList();
  }

  cleanupTimer = setInterval(() => {
    const now = Date.now();
    Object.keys(remotePlayers).forEach(id => {
      if (now - (remotePlayers[id].lastSeen || 0) > 6000) delete remotePlayers[id];
    });
    renderServerList();
  }, 2000);

  window.GTagMultiplayer = {
    isConnected: () => !!currentLobby,
    getCurrentLobby: () => currentLobby,
    getRemotePlayers: () => remotePlayers,
    getPlayers: () => remotePlayers,
    sendState: (st) => {
      if (!client || !connected || !currentLobby) return;
      const payload = Object.assign({}, st, { id: myPeerId, ts: Date.now() });
      client.publish(TOPIC_PREFIX + 'room/' + currentLobby.id + '/state', JSON.stringify(payload));
    },
    sendTag: (targetId) => {
      if (!client || !connected || !currentLobby) return;
      client.publish(TOPIC_PREFIX + 'room/' + currentLobby.id + '/state', JSON.stringify({ id: myPeerId, tagTarget: targetId }));
    }
  };

  setInterval(buildMultiplayerUI, 400);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', buildMultiplayerUI);
  else buildMultiplayerUI();
})();
