// app.js — Основная логика VR Clicker, сохранений, настроек и очереди стартовых окон
(function () {
    const SAVE_KEYS = [
        'vrClickerSave_v9', 'vrClickerSave_v8', 'vrClickerSave_v7',
        'vrClickerSave_v6', 'vrClickerSave_v5', 'vrClickerSave_v4'
    ];
    const CURRENT_SAVE_KEY = 'vrClickerSave_v9';

    const DEFAULT_STATE = {
        money: 0,
        totalClicks: 0,
        totalTags: 0,
        currentHeadset: 0,
        ownedHeadsets: [0],
        autoCounts: new Array(10).fill(0),
        upgradeLevels: new Array(10).fill(0),
        autoEnabled: true,
        questTimer: 900,
        quests: [],
        lastSavedTime: Date.now(),
        settings: {
            nickname: 'GorillaPlayer',
            color: '#3a86ff',
            sound: true,
            sens: 1.0,
            fov: 80
        }
    };

    let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    let audioCtx = null;

    function playClickSound() {
        if (!state.settings.sound) return;
        try {
            if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(520, audioCtx.currentTime);
            osc.frequency.exponentialRampToValueAtTime(180, audioCtx.currentTime + 0.06);
            gain.gain.setValueAtTime(0.08, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.06);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.06);
        } catch (e) {}
    }

    function fmt(n) {
        if (typeof window.formatMoney === 'function') return window.formatMoney(n);
        if (n < 1000) return Math.floor(n).toLocaleString();
        const units = ['K', 'M', 'B', 'T', 'Qa', 'Qi'];
        let u = -1;
        let val = n;
        while (val >= 1000 && u < units.length - 1) {
            val /= 1000;
            u++;
        }
        return val.toFixed(2) + units[u];
    }

    window.showGameModal = function (title, text, amountStr = null, btnText = 'Продолжить', onConfirm = null) {
        const modal = document.getElementById('custom-game-modal');
        if (!modal) return;
        document.getElementById('gm-title').textContent = title;
        document.getElementById('gm-text').textContent = text;
        const amtEl = document.getElementById('gm-amount');
        if (amountStr) {
            amtEl.style.display = 'block';
            amtEl.textContent = amountStr;
        } else {
            amtEl.style.display = 'none';
        }
        const btn = document.getElementById('gm-btn');
        btn.textContent = btnText;
        modal.style.display = 'flex';
        btn.onclick = () => {
            modal.style.display = 'none';
            if (typeof onConfirm === 'function') onConfirm();
        };
    };

    function getHeadsetsList() {
        return (typeof HEADSETS !== 'undefined' && Array.isArray(HEADSETS)) ? HEADSETS : [
            { id: 0, name: "Google Cardboard", price: 0, cpc: 1, svg: "🥽" }
        ];
    }

    function getAutosList() {
        return (typeof AUTOCLICKERS !== 'undefined' && Array.isArray(AUTOCLICKERS)) ? AUTOCLICKERS : [];
    }

    function getUpgradesList() {
        return (typeof UPGRADES !== 'undefined' && Array.isArray(UPGRADES)) ? UPGRADES : [];
    }

    function generateQuests() {
        const cpc = getCPC();
        const scale = Math.max(1, Math.floor(cpc * 25));
        state.quests = [
            { id: 1, text: "Сделать 75 кликов по VR-гарнитуре", target: 75, progress: 0, reward: 150 * scale, claimed: false, type: 'click' },
            { id: 2, text: "Осалить 4 игроков/ботов в Gorilla Tag", target: 4, progress: 0, reward: 450 * scale, claimed: false, type: 'tag' },
            { id: 3, text: "Накопить $" + fmt(1200 * scale), target: 1200 * scale, progress: state.money, reward: 800 * scale, claimed: false, type: 'money' }
        ];
    }

    function getCPC() {
        const list = getHeadsetsList();
        const cur = list[state.currentHeadset] || list[0];
        let mult = 1;
        const ups = getUpgradesList();
        ups.forEach((u, idx) => {
            const lvl = state.upgradeLevels[idx] || 0;
            if (lvl > 0 && u.type === 'cpc') mult *= Math.pow(u.mult || 1.5, lvl);
        });
        if (ups.length === 0) mult = Math.pow(1.5, state.upgradeLevels[0] || 0);
        return Math.max(1, Math.floor(cur.cpc * mult));
    }

    function getCPS() {
        const autos = getAutosList();
        let baseSum = 0;
        autos.forEach((a, i) => {
            baseSum += a.cps * (state.autoCounts[i] || 0);
        });
        let mult = 1;
        const ups = getUpgradesList();
        ups.forEach((u, idx) => {
            const lvl = state.upgradeLevels[idx] || 0;
            if (lvl > 0 && u.type === 'cps') mult *= Math.pow(u.mult || 1.5, lvl);
        });
        if (ups.length === 0) mult = Math.pow(2, state.upgradeLevels[1] || 0);
        return Math.floor(baseSum * mult);
    }

    function loadGameData() {
        let raw = null;
        for (const k of SAVE_KEYS) {
            const item = localStorage.getItem(k);
            if (item) {
                raw = item;
                break;
            }
        }
        let offlineSeconds = 0;
        if (raw) {
            try {
                const parsed = JSON.parse(raw);
                state = {
                    ...state,
                    ...parsed,
                    settings: { ...state.settings, ...(parsed.settings || {}) }
                };
                while (state.autoCounts.length < 10) state.autoCounts.push(0);
                while (state.upgradeLevels.length < 10) state.upgradeLevels.push(0);

                if (parsed.lastSavedTime) {
                    offlineSeconds = Math.floor((Date.now() - parsed.lastSavedTime) / 1000);
                }
            } catch (e) {}
        }
        if (!state.quests || state.quests.length === 0) generateQuests();
        return offlineSeconds;
    }

    function saveGame() {
        state.lastSavedTime = Date.now();
        localStorage.setItem(CURRENT_SAVE_KEY, JSON.stringify(state));
    }

    function checkAndShowOfflineEarnings(offlineSeconds) {
        const cappedSec = Math.min(offlineSeconds, 12 * 3600);
        const cps = getCPS();
        if (cappedSec > 15 && cps > 0 && state.autoEnabled) {
            // Офлайн-доход в 4 раза медленнее обычного онлайн-дохода
            const earned = Math.floor((cps / 4) * cappedSec);
            if (earned > 0) {
                const mins = Math.max(1, Math.floor(cappedSec / 60));
                window.showGameModal(
                    '💰 Доход пока вас не было',
                    `Автокликеры работали в фоновом режиме (в 4 раза медленнее) в течение ${mins} мин.`,
                    '+$' + fmt(earned),
                    'Забрать награду',
                    () => {
                        state.money += earned;
                        updateQuestProgress('money', state.money, true);
                        updateUI();
                        saveGame();
                    }
                );
            }
        }
    }

    function updateQuestProgress(type, val, absolute = false) {
        state.quests.forEach(q => {
            if (q.claimed) return;
            if (q.type === type) {
                q.progress = absolute ? Math.max(q.progress, val) : q.progress + val;
            }
        });
    }

    window.handleManualClick = function (e) {
        const gain = getCPC();
        state.money += gain;
        state.totalClicks++;
        playClickSound();
        updateQuestProgress('click', 1);
        updateQuestProgress('money', state.money, true);

        const el = document.createElement('div');
        el.className = 'float-num';
        el.textContent = '+$' + fmt(gain);
        el.style.left = (e.clientX - 20) + 'px';
        el.style.top = (e.clientY - 20) + 'px';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 750);

        updateUI();
    };

    window.toggleAutoClicker = function () {
        state.autoEnabled = !state.autoEnabled;
        updateUI();
        saveGame();
    };

    window.switchTab = function (tabName, btn) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        if (btn) btn.classList.add('active');
        const target = document.getElementById('tab-' + tabName);
        if (target) target.classList.add('active');
    };

    window.buyHeadset = function (id) {
        const list = getHeadsetsList();
        const h = list[id];
        if (!h) return;
        if (state.ownedHeadsets.includes(id)) {
            state.currentHeadset = id;
        } else if (state.money >= h.price) {
            state.money -= h.price;
            state.ownedHeadsets.push(id);
            state.currentHeadset = id;
        }
        updateUI();
        saveGame();
    };

    window.buyAuto = function (id) {
        const list = getAutosList();
        const a = list[id];
        if (!a) return;
        const count = state.autoCounts[id] || 0;
        const price = Math.floor(a.basePrice * Math.pow(1.42, count));
        if (state.money >= price) {
            state.money -= price;
            state.autoCounts[id] = count + 1;
            updateUI();
            saveGame();
        }
    };

    window.buyUpgrade = function (id) {
        const list = getUpgradesList();
        const u = list[id];
        if (!u) return;
        const lvl = state.upgradeLevels[id] || 0;
        const price = Math.floor(u.basePrice * Math.pow(2.6, lvl));
        if (state.money >= price) {
            state.money -= price;
            state.upgradeLevels[id] = lvl + 1;
            updateUI();
            saveGame();
        }
    };

    window.claimQuest = function (id) {
        const q = state.quests.find(x => x.id === id);
        if (q && !q.claimed && q.progress >= q.target) {
            q.claimed = true;
            state.money += q.reward;
            updateUI();
            saveGame();
        }
    };

    window.openSettings = function () {
        document.getElementById('set-nickname').value = state.settings.nickname || 'GorillaPlayer';
        document.getElementById('set-color').value = state.settings.color || '#3a86ff';
        document.getElementById('set-sound').checked = state.settings.sound !== false;
        document.getElementById('set-sens').value = state.settings.sens || 1.0;
        document.getElementById('set-fov').value = state.settings.fov || 80;
        document.getElementById('settings-modal').style.display = 'flex';
    };

    window.closeSettings = function () {
        document.getElementById('settings-modal').style.display = 'none';
    };

    window.saveSettings = function () {
        state.settings.nickname = (document.getElementById('set-nickname').value.trim() || 'GorillaPlayer').slice(0, 16);
        state.settings.color = document.getElementById('set-color').value;
        state.settings.sound = document.getElementById('set-sound').checked;
        state.settings.sens = parseFloat(document.getElementById('set-sens').value) || 1.0;
        state.settings.fov = parseInt(document.getElementById('set-fov').value) || 80;
        saveGame();
        closeSettings();
    };

    window.resetProgress = function () {
        SAVE_KEYS.forEach(k => localStorage.removeItem(k));
        location.reload();
    };

    // Мультиплеер кнопки
    window.mpCreateRoom = function () {
        if (!window.GTagMultiplayer) return;
        window.GTagMultiplayer.createRoom(state.settings, (code) => {
            document.getElementById('top-room-banner').style.display = 'flex';
            document.getElementById('top-room-code').textContent = code;
            document.getElementById('mp-status-text').textContent = 'Статус: Хост комнаты ' + code;
        }, (err) => {
            document.getElementById('mp-status-text').textContent = 'Ошибка сети: ' + err;
        });
    };

    window.mpJoinRoom = function () {
        if (!window.GTagMultiplayer) return;
        const code = document.getElementById('mp-join-input').value.trim().toUpperCase();
        if (!code) return;
        window.GTagMultiplayer.joinRoom(code, state.settings, () => {
            document.getElementById('top-room-banner').style.display = 'flex';
            document.getElementById('top-room-code').textContent = code;
            document.getElementById('mp-status-text').textContent = 'Статус: Подключено к комнате ' + code;
        }, (err) => {
            document.getElementById('mp-status-text').textContent = 'Ошибка подключения: ' + err;
        });
    };

    window.copyRoomCode = function () {
        const code = document.getElementById('top-room-code').textContent;
        if (navigator.clipboard) navigator.clipboard.writeText(code);
    };

    window.startGorillaTag = function () {
        if (!window.GorillaTag3D) return;
        window.GorillaTag3D.start({
            getMoney: () => state.money,
            addMoney: (amt) => {
                state.money = Math.max(0, state.money + amt);
                updateQuestProgress('money', state.money, true);
                updateUI();
            },
            addTag: () => {
                state.totalTags++;
                updateQuestProgress('tag', 1);
                updateUI();
            },
            getSettings: () => state.settings,
            onExit: () => {
                updateUI();
                saveGame();
            }
        });
    };

    function updateUI() {
        document.getElementById('ui-money').textContent = fmt(state.money);
        document.getElementById('ui-cpc').textContent = fmt(getCPC());
        document.getElementById('ui-cps').textContent = fmt(state.autoEnabled ? getCPS() : 0);
        document.getElementById('ui-tags').textContent = state.totalTags;
        document.getElementById('ui-hint-cpc').textContent = fmt(getCPC());

        if (window.VRUpdater) {
            const verEl = document.getElementById('ui-ver-tag');
            if (verEl) verEl.textContent = 'v' + window.VRUpdater.getVersion();
        }

        const headsets = getHeadsetsList();
        const curH = headsets[state.currentHeadset] || headsets[0];
        document.getElementById('ui-headset-name').textContent = curH.name;
        document.getElementById('vr-click-btn').innerHTML = curH.svg || '🥽';

        const autoBtn = document.getElementById('btn-auto-toggle');
        autoBtn.textContent = state.autoEnabled ? '🤖 Автокликер: ВКЛ' : '🤖 Автокликер: ВЫКЛ';
        autoBtn.className = state.autoEnabled ? 'btn-auto' : 'btn-auto off';

        // Вкладка Шлемы
        const hBox = document.getElementById('tab-headsets');
        if (hBox) {
            hBox.innerHTML = headsets.map(h => {
                const owned = state.ownedHeadsets.includes(h.id);
                const equipped = state.currentHeadset === h.id;
                return `<div class="item-card">
                    <div class="item-left">
                        <div class="item-icon-box">${h.svg || '🥽'}</div>
                        <div class="item-info">
                            <h3>${h.name}</h3>
                            <p>Доход за клик: $${fmt(h.cpc)}</p>
                        </div>
                    </div>
                    <button class="buy-btn ${equipped ? 'equipped' : ''}"
                        ${(!owned && state.money < h.price) ? 'disabled' : ''}
                        onclick="buyHeadset(${h.id})">
                        ${equipped ? 'Надето' : (owned ? 'Надеть' : '$' + fmt(h.price))}
                    </button>
                </div>`;
            }).join('');
        }

        // Вкладка Авто кликер
        const autos = getAutosList();
        const aBox = document.getElementById('tab-autoclickers');
        if (aBox) {
            aBox.innerHTML = autos.map(a => {
                const count = state.autoCounts[a.id] || 0;
                const price = Math.floor(a.basePrice * Math.pow(1.42, count));
                return `<div class="item-card">
                    <div class="item-left">
                        <div class="item-icon-box" style="font-size:24px;">${a.icon || '🤖'}</div>
                        <div class="item-info">
                            <h3>${a.name} (${count})</h3>
                            <p>+$${fmt(a.cps)} / сек</p>
                        </div>
                    </div>
                    <button class="buy-btn" ${state.money < price ? 'disabled' : ''} onclick="buyAuto(${a.id})">
                        $${fmt(price)}
                    </button>
                </div>`;
            }).join('');
        }

        // Вкладка Улучшения
        const ups = getUpgradesList();
        const uBox = document.getElementById('tab-upgrades');
        if (uBox) {
            uBox.innerHTML = ups.map(u => {
                const lvl = state.upgradeLevels[u.id] || 0;
                const price = Math.floor(u.basePrice * Math.pow(2.6, lvl));
                return `<div class="item-card">
                    <div class="item-left">
                        <div class="item-icon-box" style="font-size:24px;">${u.icon || '🚀'}</div>
                        <div class="item-info">
                            <h3>${u.name} (Ур. ${lvl})</h3>
                            <p>${u.desc}</p>
                        </div>
                    </div>
                    <button class="buy-btn" ${state.money < price ? 'disabled' : ''} onclick="buyUpgrade(${u.id})">
                        $${fmt(price)}
                    </button>
                </div>`;
            }).join('');
        }

        // Вкладка Задания
        const qBox = document.getElementById('tab-quests');
        if (qBox) {
            const mins = Math.floor(state.questTimer / 60);
            const secs = state.questTimer % 60;
            qBox.innerHTML = `<div style="font-size:12.5px;font-weight:700;color:#0064e0;">Обновление через: ${mins}:${secs < 10 ? '0' : ''}${secs}</div>` +
                state.quests.map(q => {
                    const done = q.progress >= q.target;
                    return `<div class="item-card">
                        <div class="item-info">
                            <h3>${q.text}</h3>
                            <p>${fmt(Math.min(q.progress, q.target))} / ${fmt(q.target)} • Награда: $${fmt(q.reward)}</p>
                        </div>
                        <button class="buy-btn ${q.claimed ? 'equipped' : ''}"
                            ${(!done || q.claimed) ? 'disabled' : ''}
                            onclick="claimQuest(${q.id})">
                            ${q.claimed ? 'Получено' : (done ? 'Забрать' : 'В процессе')}
                        </button>
                    </div>`;
                }).join('');
        }
    }

    window.VRClickerApp = {
        getMoney: () => state.money,
        spendMoney: (amt) => {
            if (state.money >= amt) {
                state.money -= amt;
                updateUI();
                saveGame();
                return true;
            }
            return false;
        },
        refreshUI: updateUI
    };

    // Инициализация
    const offlineSec = loadGameData();
    updateUI();

    // Сначала проверяем наличие обновления, и только после него показываем окно офлайн-дохода!
    if (window.VRUpdater && typeof window.VRUpdater.checkBeforeOfflineEarnings === 'function') {
        window.VRUpdater.checkBeforeOfflineEarnings(() => {
            checkAndShowOfflineEarnings(offlineSec);
        });
    } else {
        checkAndShowOfflineEarnings(offlineSec);
    }

    setInterval(() => {
        if (state.autoEnabled) {
            const cps = getCPS();
            if (cps > 0) {
                state.money += cps;
                updateQuestProgress('money', state.money, true);
            }
        }
        state.questTimer--;
        if (state.questTimer <= 0) {
            state.questTimer = 900;
            generateQuests();
        }
        updateUI();
    }, 1000);

    setInterval(saveGame, 10000);
})();
