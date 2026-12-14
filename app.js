// app.js - Основная логика VR Clicker со стильным игровым уведомлением об офлайн-доходе
(function() {
    const HEADSETS = (typeof GameData !== 'undefined' && Array.isArray(GameData.HEADSETS)) ? GameData.HEADSETS : [
        { id: 0, name: "Google Cardboard", price: 0, cpc: 1, svg: '<svg viewBox="0 0 120 75"><rect x="10" y="15" width="100" height="50" rx="8" fill="#c68b59"/></svg>' }
    ];
    const AUTOCLICKERS = (typeof GameData !== 'undefined' && Array.isArray(GameData.AUTOCLICKERS)) ? GameData.AUTOCLICKERS : [];
    const UPGRADES = (typeof GameData !== 'undefined' && Array.isArray(GameData.UPGRADES)) ? GameData.UPGRADES : [];

    function safeFormat(num) {
        if (typeof GameData !== 'undefined' && typeof GameData.formatMoney === 'function') {
            return GameData.formatMoney(num);
        }
        return Math.floor(num || 0).toLocaleString();
    }

    let state = {
        money: 0,
        totalClicks: 0,
        totalTags: 0,
        currentHeadset: 0,
        ownedHeadsets: [0],
        autoCounts: new Array(Math.max(10, AUTOCLICKERS.length)).fill(0),
        upgradeLevels: new Array(Math.max(10, UPGRADES.length)).fill(0),
        gtagPerks: { speed: 0, jump: 0, climb: 0, reach: 0, reward: 0 },
        ownedGTagHats: ['none'],
        currentGTagHat: 'none',
        autoEnabled: true,
        questTimer: 900,
        lastSavedAt: Date.now(),
        settings: {
            nick: "Gorilla" + Math.floor(100 + Math.random() * 899),
            color: "#3a86ff",
            sound: true,
            graphicsHigh: true,
            sens: 4,
            fov: 75
        },
        quests: []
    };

    let audioCtx = null;
    function playSound(type) {
        if (!state.settings.sound) return;
        try {
            if (!audioCtx) {
                const Ctx = window.AudioContext || window.webkitAudioContext;
                if (Ctx) audioCtx = new Ctx();
            }
            if (!audioCtx) return;
            if (audioCtx.state === 'suspended') audioCtx.resume();
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            const now = audioCtx.currentTime;
            if (type === 'click') {
                osc.frequency.setValueAtTime(520, now);
                osc.frequency.exponentialRampToValueAtTime(760, now + 0.05);
                gain.gain.setValueAtTime(0.06, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
                osc.start(now); osc.stop(now + 0.05);
            } else if (type === 'tag' || type === 'win') {
                osc.frequency.setValueAtTime(440, now);
                osc.frequency.setValueAtTime(660, now + 0.08);
                gain.gain.setValueAtTime(0.09, now);
                gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
                osc.start(now); osc.stop(now + 0.2);
            }
        } catch (e) {}
    }

    function showGameModal(title, message, amountText, btnText, onConfirm) {
        const old = document.getElementById('game-custom-modal');
        if (old) old.remove();

        const overlay = document.createElement('div');
        overlay.id = 'game-custom-modal';
        overlay.style.cssText = 'position:fixed;inset:0;background:rgba(15,23,42,0.58);backdrop-filter:blur(5px);display:flex;align-items:center;justify-content:center;z-index:200;animation:fadeInModal 0.18s ease-out;';

        const card = document.createElement('div');
        card.style.cssText = 'background:#ffffff;border:2px solid #0082fb;border-radius:16px;padding:22px 24px;width:390px;max-width:90vw;box-shadow:0 20px 50px rgba(0,100,224,0.28);text-align:center;font-family:"Segoe UI",system-ui,sans-serif;color:#0f172a;';

        const badge = document.createElement('div');
        badge.style.cssText = 'width:48px;height:48px;margin:0 auto 12px;border-radius:14px;background:linear-gradient(135deg,#0064e0,#38bdf8);display:flex;align-items:center;justify-content:center;color:#fff;font-size:24px;box-shadow:0 6px 16px rgba(0,130,251,0.3);';
        badge.textContent = amountText ? '💰' : '🦍';

        const h2 = document.createElement('h2');
        h2.style.cssText = 'font-size:19px;font-weight:800;margin-bottom:8px;color:#0f172a;';
        h2.textContent = title;

        const p = document.createElement('p');
        p.style.cssText = 'font-size:13.5px;color:#475569;line-height:1.45;margin-bottom:14px;';
        p.textContent = message;

        card.appendChild(badge);
        card.appendChild(h2);
        card.appendChild(p);

        if (amountText) {
            const amtBox = document.createElement('div');
            amtBox.style.cssText = 'background:#f0fdf4;border:1.5px solid #86efac;color:#16a34a;font-size:22px;font-weight:900;padding:10px 14px;border-radius:12px;margin-bottom:16px;';
            amtBox.textContent = amountText;
            card.appendChild(amtBox);
        }

        const btn = document.createElement('button');
        btn.style.cssText = 'width:100%;background:linear-gradient(135deg,#0064e0,#0082fb);color:#fff;border:none;padding:11px 18px;border-radius:10px;font-size:14.5px;font-weight:700;cursor:pointer;box-shadow:0 4px 12px rgba(0,100,224,0.3);';
        btn.textContent = btnText || 'Отлично!';
        btn.onclick = () => {
            overlay.remove();
            if (typeof onConfirm === 'function') onConfirm();
        };

        card.appendChild(btn);
        overlay.appendChild(card);
        document.body.appendChild(overlay);
    }

    function getCPC() {
        const h = HEADSETS[state.currentHeadset] || HEADSETS[0];
        const mult = Math.pow(1.4, state.upgradeLevels[0] || 0) * Math.pow(1.6, state.upgradeLevels[2] || 0) * Math.pow(2.0, state.upgradeLevels[5] || 0) * Math.pow(2.0, state.upgradeLevels[9] || 0);
        return Math.max(1, Math.floor((h ? h.cpc : 1) * mult));
    }

    function getCPS() {
        let sum = 0;
        AUTOCLICKERS.forEach((a, i) => { sum += a.cps * (state.autoCounts[i] || 0); });
        const mult = Math.pow(1.5, state.upgradeLevels[1] || 0) * Math.pow(1.75, state.upgradeLevels[3] || 0) * Math.pow(2.0, state.upgradeLevels[7] || 0) * Math.pow(2.0, state.upgradeLevels[9] || 0);
        return Math.floor(sum * mult);
    }

    function getTagBonus() {
        const upgBonus = ((state.upgradeLevels[4] || 0) * 150) + ((state.upgradeLevels[6] || 0) * 1000) + ((state.upgradeLevels[8] || 0) * 15000);
        const perkBonus = (typeof GTagShop !== 'undefined' && GTagShop.getStats) ? GTagShop.getStats(state).rewardBonus : 0;
        return upgBonus + perkBonus;
    }

    function generateQuests() {
        const mult = Math.max(1, Math.floor(getCPC() * 0.5));
        state.quests = [
            { id: 1, text: "Сделать 100 кликов по VR-шлему", target: 100, progress: 0, reward: 250 * mult, claimed: false, type: 'click' },
            { id: 2, text: "Поймать 5 горилл в Gorilla Tag", target: 5, progress: 0, reward: 800 * mult, claimed: false, type: 'tag' },
            { id: 3, text: "Накопить $" + safeFormat(2500 * mult), target: 2500 * mult, progress: state.money, reward: 1500 * mult, claimed: false, type: 'money' }
        ];
    }

    const SAVE_KEYS = ['vrClickerSave_v9', 'vrClickerSave_v8', 'vrClickerSave_v7', 'vrClickerSave_v6', 'vrClickerSave_v5', 'vrClickerSave_v4'];

    function loadGame() {
        let rawSaved = null;
        for (let i = 0; i < SAVE_KEYS.length; i++) {
            try {
                const data = localStorage.getItem(SAVE_KEYS[i]);
                if (data) { rawSaved = data; break; }
            } catch (e) {}
        }

        if (rawSaved) {
            try {
                const parsed = JSON.parse(rawSaved);
                state = {
                    ...state,
                    ...parsed,
                    settings: { ...state.settings, ...(parsed.settings || {}) },
                    gtagPerks: { ...state.gtagPerks, ...(parsed.gtagPerks || {}) }
                };
                if (!Array.isArray(state.ownedHeadsets) || state.ownedHeadsets.length === 0) state.ownedHeadsets = [0];
                if (!Array.isArray(state.autoCounts)) state.autoCounts = [];
                if (!Array.isArray(state.upgradeLevels)) state.upgradeLevels = [];
                if (!Array.isArray(state.ownedGTagHats)) state.ownedGTagHats = ['none'];
                if (!state.currentGTagHat) state.currentGTagHat = 'none';
                while (state.autoCounts.length < Math.max(10, AUTOCLICKERS.length)) state.autoCounts.push(0);
                while (state.upgradeLevels.length < Math.max(10, UPGRADES.length)) state.upgradeLevels.push(0);
            } catch (e) {}
        }
        if (!state.quests || state.quests.length === 0) generateQuests();

        const now = Date.now();
        if (state.lastSavedAt && now > state.lastSavedAt + 10000) {
            const elapsedSec = Math.min((now - state.lastSavedAt) / 1000, 172800);
            const cps = getCPS();
            if (cps > 0 && state.autoEnabled) {
                const offlineEarned = Math.floor((cps / 4) * elapsedSec);
                if (offlineEarned > 0) {
                    state.money += offlineEarned;
                    setTimeout(() => {
                        showGameModal(
                            "С возвращением в Meta Store!",
                            "Пока игра была закрыта, ваши автокликеры продолжали работать (в 4 раза медленнее обычного темпа):",
                            "+$" + safeFormat(offlineEarned),
                            "Забрать награду",
                            () => { playSound('win'); updateUI(); saveGame(); }
                        );
                    }, 250);
                }
            }
        }
        state.lastSavedAt = now;

        const setVal = (id, val, prop = 'value') => {
            const el = document.getElementById(id);
            if (el) el[prop] = val;
        };
        setVal('set-nick', state.settings.nick);
        setVal('set-color', state.settings.color);
        setVal('set-sound', state.settings.sound, 'checked');
        setVal('set-graphics', state.settings.graphicsHigh, 'checked');
        setVal('set-sens', state.settings.sens);
        setVal('set-fov', state.settings.fov);
    }

    function saveGame() {
        try {
            state.lastSavedAt = Date.now();
            localStorage.setItem('vrClickerSave_v9', JSON.stringify(state));
        } catch (e) {}
    }

    function updateQuestProgress(type, val, absolute = false) {
        state.quests.forEach(q => {
            if (q.claimed) return;
            if (q.type === type) {
                q.progress = absolute ? Math.max(q.progress, val) : q.progress + val;
            }
        });
    }

    function updateUI() {
        const setText = (id, txt) => {
            const el = document.getElementById(id);
            if (el) el.textContent = txt;
        };
        setText('ui-money', safeFormat(state.money));
        setText('ui-cpc', safeFormat(getCPC()));
        setText('ui-cps', safeFormat(state.autoEnabled ? getCPS() : 0));
        setText('ui-tags', state.totalTags);
        setText('ui-hint-cpc', safeFormat(getCPC()));

        const curH = HEADSETS[state.currentHeadset] || HEADSETS[0];
        setText('ui-headset-name', curH ? curH.name : "Google Cardboard");
        const targetBtn = document.getElementById('vr-click-btn');
        if (targetBtn && curH) targetBtn.innerHTML = curH.svg;

        const autoBtn = document.getElementById('btn-auto-toggle');
        if (autoBtn) {
            autoBtn.textContent = state.autoEnabled ? "🤖 Автокликер: ВКЛ" : "🤖 Автокликер: ВЫКЛ";
            autoBtn.className = state.autoEnabled ? "btn-auto" : "btn-auto off";
        }

        const hTab = document.getElementById('tab-headsets');
        if (hTab) {
            hTab.innerHTML = HEADSETS.map(h => {
                const owned = state.ownedHeadsets.includes(h.id);
                const equipped = state.currentHeadset === h.id;
                return '<div class="item-card">' +
                    '<div class="item-left">' +
                        '<div class="item-icon-box">' + h.svg + '</div>' +
                        '<div class="item-info">' +
                            '<h3>' + h.name + '</h3>' +
                            '<p>Базовый клик: $' + safeFormat(h.cpc) + '</p>' +
                        '</div>' +
                    '</div>' +
                    '<button class="buy-btn ' + (equipped ? 'equipped' : '') + '" ' +
                        ((!owned && state.money < h.price) ? 'disabled' : '') +
                        ' onclick="buyHeadset(' + h.id + ')">' +
                        (equipped ? 'Надето' : (owned ? 'Надеть' : '$' + safeFormat(h.price))) +
                    '</button>' +
                '</div>';
            }).join('');
        }

        const aTab = document.getElementById('tab-autoclickers');
        if (aTab) {
            aTab.innerHTML = AUTOCLICKERS.map(a => {
                const count = state.autoCounts[a.id] || 0;
                const price = Math.floor(a.basePrice * Math.pow(1.38, count));
                return '<div class="item-card">' +
                    '<div class="item-info">' +
                        '<h3>' + a.name + ' (' + count + ')</h3>' +
                        '<p>+$' + safeFormat(a.cps) + ' / сек</p>' +
                    '</div>' +
                    '<button class="buy-btn" ' + (state.money < price ? 'disabled' : '') + ' onclick="buyAuto(' + a.id + ')">' +
                        '$' + safeFormat(price) +
                    '</button>' +
                '</div>';
            }).join('');
        }

        const uTab = document.getElementById('tab-upgrades');
        if (uTab) {
            uTab.innerHTML = UPGRADES.map(u => {
                const lvl = state.upgradeLevels[u.id] || 0;
                const price = Math.floor(u.basePrice * Math.pow(2.4, lvl));
                return '<div class="item-card">' +
                    '<div class="item-info">' +
                        '<h3>' + u.name + ' (Ур. ' + lvl + ')</h3>' +
                        '<p>' + u.desc + '</p>' +
                    '</div>' +
                    '<button class="buy-btn" ' + (state.money < price ? 'disabled' : '') + ' onclick="buyUpgrade(' + u.id + ')">' +
                        '$' + safeFormat(price) +
                    '</button>' +
                '</div>';
            }).join('');
        }

        const qTab = document.getElementById('tab-quests');
        if (qTab) {
            const mins = Math.floor(state.questTimer / 60);
            const secs = state.questTimer % 60;
            qTab.innerHTML = '<div style="color:#0064e0;font-size:12px;font-weight:700;">Обновление через: ' + mins + ':' + (secs < 10 ? '0' : '') + secs + '</div>' +
                state.quests.map(q => {
                    const done = q.progress >= q.target;
                    return '<div class="item-card">' +
                        '<div class="item-info">' +
                            '<h3>' + q.text + '</h3>' +
                            '<p>' + safeFormat(Math.min(q.progress, q.target)) + ' / ' + safeFormat(q.target) + ' • Награда: $' + safeFormat(q.reward) + '</p>' +
                        '</div>' +
                        '<button class="buy-btn ' + (q.claimed ? 'equipped' : '') + '" ' +
                            ((!done || q.claimed) ? 'disabled' : '') +
                            ' onclick="claimQuest(' + q.id + ')">' +
                            (q.claimed ? 'Получено' : (done ? 'Забрать' : 'В процессе')) +
                        '</button>' +
                    '</div>';
                }).join('');
        }

        if (typeof GTagShop !== 'undefined' && GTagShop.render) {
            try { GTagShop.render(); } catch (e) {}
        }
    }

    window.openSettings = function() {
        const m = document.getElementById('settings-modal');
        if (m) m.style.display = 'flex';
    };
    window.closeSettings = function() {
        const m = document.getElementById('settings-modal');
        if (m) m.style.display = 'none';
    };
    window.updateSettings = function() {
        const rawNick = document.getElementById('set-nick').value.trim();
        state.settings.nick = rawNick ? rawNick.slice(0, 16) : "Gorilla";
        state.settings.color = document.getElementById('set-color').value;
        state.settings.sound = document.getElementById('set-sound').checked;
        state.settings.graphicsHigh = document.getElementById('set-graphics').checked;
        state.settings.sens = Number(document.getElementById('set-sens').value);
        state.settings.fov = Number(document.getElementById('set-fov').value);
        if (typeof GTagMultiplayer !== 'undefined' && GTagMultiplayer.setProfile) {
            try { GTagMultiplayer.setProfile(state.settings.nick, state.settings.color); } catch (e) {}
        }
        saveGame();
    };
    window.resetProgress = function() {
        if (confirm("Сбросить весь прогресс и начать заново?")) {
            SAVE_KEYS.forEach(k => localStorage.removeItem(k));
            location.reload();
        }
    };
    window.handleManualClick = function(e) {
        const gain = getCPC();
        state.money += gain;
        state.totalClicks++;
        playSound('click');
        updateQuestProgress('click', 1);
        updateQuestProgress('money', state.money, true);

        const el = document.createElement('div');
        el.className = 'float-num';
        el.textContent = '+$' + safeFormat(gain);
        el.style.left = ((e && e.clientX ? e.clientX : 300) - 24) + 'px';
        el.style.top = ((e && e.clientY ? e.clientY : 300) - 24) + 'px';
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 800);

        updateUI();
    };
    window.toggleAutoClicker = function() {
        state.autoEnabled = !state.autoEnabled;
        updateUI();
    };
    window.claimQuest = function(id) {
        const q = state.quests.find(x => x.id === id);
        if (q && !q.claimed && q.progress >= q.target) {
            q.claimed = true;
            state.money += q.reward;
            playSound('win');
            updateUI();
            saveGame();
        }
    };
    window.switchTab = function(tabName, btn) {
        document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
        if (btn) btn.classList.add('active');
        const target = document.getElementById('tab-' + tabName);
        if (target) target.classList.add('active');
        if (tabName === 'gtagshop' && typeof GTagShop !== 'undefined' && GTagShop.render) {
            try { GTagShop.render(); } catch (e) {}
        }
    };
    window.buyHeadset = function(id) {
        const h = HEADSETS[id];
        if (!h) return;
        if (state.ownedHeadsets.includes(id)) {
            state.currentHeadset = id;
        } else if (state.money >= h.price) {
            state.money -= h.price;
            state.ownedHeadsets.push(id);
            state.currentHeadset = id;
            playSound('win');
        }
        updateUI();
        saveGame();
    };
    window.buyAuto = function(id) {
        const a = AUTOCLICKERS[id];
        if (!a) return;
        const count = state.autoCounts[id] || 0;
        const price = Math.floor(a.basePrice * Math.pow(1.38, count));
        if (state.money >= price) {
            state.money -= price;
            state.autoCounts[id] = count + 1;
            playSound('click');
            updateUI();
            saveGame();
        }
    };
    window.buyUpgrade = function(id) {
        const u = UPGRADES[id];
        if (!u) return;
        const lvl = state.upgradeLevels[id] || 0;
        const price = Math.floor(u.basePrice * Math.pow(2.4, lvl));
        if (state.money >= price) {
            state.money -= price;
            state.upgradeLevels[id] = lvl + 1;
            playSound('win');
            updateUI();
            saveGame();
        }
    };
    window.createOnlineRoom = function() {
        if (typeof GTagMultiplayer !== 'undefined' && GTagMultiplayer.createRoom) {
            GTagMultiplayer.createRoom(state.settings.nick, state.settings.color);
        }
    };
    window.joinOnlineRoom = function() {
        if (typeof GTagMultiplayer !== 'undefined' && GTagMultiplayer.joinRoom) {
            const code = document.getElementById('mp-join-input').value.trim();
            if (code) GTagMultiplayer.joinRoom(code, state.settings.nick, state.settings.color);
        }
    };
    window.leaveOnlineRoom = function() {
        if (typeof GTagMultiplayer !== 'undefined' && GTagMultiplayer.cleanup) {
            GTagMultiplayer.cleanup();
        }
        document.getElementById('top-room-banner').style.display = 'none';
        document.getElementById('btn-mp-leave').style.display = 'none';
        document.getElementById('mp-status-box').textContent = "Статус: Офлайн (игра с ботами)";
        document.getElementById('mp-players-list').innerHTML = '<div style="font-size:12px;color:#64748b;">Вы вышли из комнаты.</div>';
    };
    window.copyRoomCode = function() {
        const code = document.getElementById('banner-room-code').textContent;
        if (navigator.clipboard) navigator.clipboard.writeText(code);
        const btn = document.querySelector('.btn-copy-code');
        if (btn) {
            btn.textContent = "✓ Скопировано!";
            setTimeout(() => { btn.textContent = "📋 Скопировать"; }, 1500);
        }
    };
    window.startGorillaTag = function(btnEl) {
        if (btnEl && btnEl.blur) btnEl.blur();
        if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
        if (typeof GorillaTag3D !== 'undefined' && GorillaTag3D.start) GorillaTag3D.start();
    };

    loadGame();

    if (typeof GTagShop !== 'undefined' && GTagShop.init) {
        try {
            GTagShop.init({
                getState: () => state,
                formatMoney: safeFormat,
                onChanged: (snd) => {
                    if (snd) playSound(snd);
                    updateUI();
                    saveGame();
                }
            });
        } catch (e) {}
    }

    if (typeof GTagMultiplayer !== 'undefined' && GTagMultiplayer.init) {
        try {
            GTagMultiplayer.init({
                onStatusChange: (statusText, code) => {
                    document.getElementById('mp-status-box').textContent = "Статус: " + statusText;
                    const banner = document.getElementById('top-room-banner');
                    const leaveBtn = document.getElementById('btn-mp-leave');
                    if (code) {
                        banner.style.display = 'flex';
                        document.getElementById('banner-room-code').textContent = code;
                        document.getElementById('banner-room-status').textContent = statusText;
                        leaveBtn.style.display = 'inline-block';
                    } else {
                        banner.style.display = 'none';
                        leaveBtn.style.display = 'none';
                    }
                },
                onPlayersUpdated: (playersMap) => {
                    const listEl = document.getElementById('mp-players-list');
                    const arr = Object.values(playersMap || {});
                    if (arr.length === 0) {
                        listEl.innerHTML = '<div style="font-size:12px;color:#64748b;">Комната пуста.</div>';
                        return;
                    }
                    listEl.innerHTML = arr.map(p =>
                        '<div class="player-pill">' +
                            '<span><span class="color-dot" style="background:' + (p.color || '#3a86ff') + ';"></span>' + (p.nick || 'Gorilla') + '</span>' +
                            '<span style="font-size:11px;color:' + (p.isLava ? '#dc2626' : '#16a34a') + ';">' + (p.isLava ? '🔥 ЛАВА' : '🦍 Игрок') + '</span>' +
                        '</div>'
                    ).join('');
                },
                onTaggedByPlayer: () => {
                    state.money = Math.max(0, state.money - 250);
                    playSound('tag');
                    updateUI();
                }
            });
        } catch (e) {}
    }

    if (typeof GorillaTag3D !== 'undefined' && GorillaTag3D.init) {
        try {
            GorillaTag3D.init({
                getTagBonus: () => getTagBonus(),
                getGTagStats: () => (typeof GTagShop !== 'undefined' && GTagShop.getStats) ? GTagShop.getStats(state) : { speed: 17.0, jump: 14.5, climb: 12.0, reach: 4.8, hat: 'none' },
                getSensitivity: () => state.settings.sens * 0.00055,
                getFov: () => state.settings.fov,
                getGraphicsHigh: () => state.settings.graphicsHigh,
                getNickname: () => state.settings.nick,
                getColor: () => state.settings.color,
                getMoneyFormatted: () => safeFormat(state.money),
                playSound: (t) => playSound(t),
                onEarnMoney: (amt) => {
                    state.money = Math.max(0, state.money + amt);
                    updateQuestProgress('money', state.money, true);
                },
                onTagBot: () => {
                    state.totalTags++;
                    updateQuestProgress('tag', 1);
                },
                onExit: () => {
                    updateUI();
                    saveGame();
                }
            });
        } catch (e) {}
    }

    updateUI();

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
        if (typeof GorillaTag3D !== 'undefined' && GorillaTag3D.isActive && GorillaTag3D.isActive()) {
            GorillaTag3D.updateHUD();
        }
    }, 1000);

    setInterval(saveGame, 10000);
})();
