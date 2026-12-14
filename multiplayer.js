// multiplayer.js - Устойчивый PeerJS (WebRTC) мультиплеер для Gorilla Tag с обходом блокировок STUN и реконнектом
const GTagMultiplayer = (() => {
    let peer = null;
    let isHost = false;
    let roomCode = "";
    let myId = "";
    let myNick = "Gorilla";
    let myColor = "#3a86ff";
    let myIsLava = false;
    let connections = {};
    let remotePlayers = {};
    let callbacks = {};
    let syncTimer = null;

    // Несколько публичных STUN-серверов (включая Яндекс, Twilio, OpenRelay) для стабильной работы из РФ
    const ICE_CONFIG = {
        iceServers: [
            { urls: "stun:stun.yandex.ru:3478" },
            { urls: "stun:global.stun.twilio.com:3478" },
            { urls: "stun:openrelay.metered.ca:80" },
            { urls: "stun:stun.cloudflare.com:3478" }
        ]
    };

    // Резервные сигнальные серверы PeerJS
    const SIGNAL_SERVERS = [
        { host: "0.peerjs.com", port: 443, path: "/", secure: true },
        { host: "peerjs.92k.de", port: 443, path: "/", secure: true }
    ];

    function init(cbs) {
        callbacks = cbs || {};
    }

    function setProfile(nick, color) {
        myNick = (nick || "Gorilla").trim().slice(0, 16) || "Gorilla";
        myColor = color || "#3a86ff";
        if (myId && remotePlayers[myId]) {
            remotePlayers[myId].nick = myNick;
            remotePlayers[myId].color = myColor;
            notifyPlayers();
        }
    }

    function setMyLava(val) {
        myIsLava = !!val;
        if (myId && remotePlayers[myId]) {
            remotePlayers[myId].isLava = myIsLava;
            notifyPlayers();
        }
    }

    function notifyStatus(text, code = roomCode) {
        if (callbacks.onStatusChange) callbacks.onStatusChange(text, code);
    }

    function notifyPlayers() {
        if (callbacks.onPlayersUpdated) callbacks.onPlayersUpdated(remotePlayers);
    }

    function cleanup() {
        if (syncTimer) {
            clearInterval(syncTimer);
            syncTimer = null;
        }
        Object.values(connections).forEach(conn => {
            try { conn.close(); } catch (e) {}
        });
        connections = {};
        remotePlayers = {};
        if (peer) {
            try { peer.destroy(); } catch (e) {}
            peer = null;
        }
        isHost = false;
        roomCode = "";
        myId = "";
        notifyPlayers();
    }

    function createPeerInstance(peerId, serverIdx = 0) {
        const srv = SIGNAL_SERVERS[serverIdx] || SIGNAL_SERVERS[0];
        return new Peer(peerId, {
            host: srv.host,
            port: srv.port,
            path: srv.path,
            secure: srv.secure,
            debug: 1,
            config: ICE_CONFIG
        });
    }

    function createRoom(nick, color, serverIdx = 0) {
        cleanup();
        setProfile(nick, color);
        isHost = true;

        const rnd = Math.floor(1000 + Math.random() * 9000);
        roomCode = "GT-" + rnd;
        const hostPeerId = "vrclicker-" + roomCode.toLowerCase();

        notifyStatus("Подключение к сети...", roomCode);

        try {
            peer = createPeerInstance(hostPeerId, serverIdx);
        } catch (err) {
            notifyStatus("Ошибка инициализации WebRTC", "");
            return;
        }

        peer.on("open", (id) => {
            myId = id;
            remotePlayers[myId] = {
                id: myId,
                nick: myNick,
                color: myColor,
                isLava: myIsLava,
                x: 0, y: 13.5, z: -2,
                yaw: Math.PI,
                swing: 0
            };
            notifyStatus("Комната открыта! Ждём друзей...", roomCode);
            notifyPlayers();
            startSyncLoop();
        });

        peer.on("connection", (conn) => {
            setupConnection(conn);
        });

        peer.on("disconnected", () => {
            if (peer && !peer.destroyed) {
                try { peer.reconnect(); } catch (e) {}
            }
        });

        peer.on("error", (err) => {
            if (err.type === "unavailable-id") {
                createRoom(myNick, myColor, serverIdx);
            } else if ((err.type === "network" || err.type === "server-error") && serverIdx + 1 < SIGNAL_SERVERS.length) {
                notifyStatus("Пробуем резервный сервер...", roomCode);
                createRoom(myNick, myColor, serverIdx + 1);
            } else {
                notifyStatus("Нет доступа к облаку PeerJS (проверьте интернет или VPN)", "");
            }
        });
    }

    function joinRoom(codeInput, nick, color, serverIdx = 0) {
        cleanup();
        setProfile(nick, color);
        isHost = false;

        let clean = (codeInput || "").trim().toUpperCase();
        if (!clean) return;
        if (!clean.startsWith("GT-")) clean = "GT-" + clean;
        roomCode = clean;

        const targetHostId = "vrclicker-" + roomCode.toLowerCase();
        notifyStatus("Поиск комнаты " + roomCode + "...", roomCode);

        try {
            peer = createPeerInstance(undefined, serverIdx);
        } catch (err) {
            notifyStatus("Ошибка WebRTC", "");
            return;
        }

        peer.on("open", (id) => {
            myId = id;
            remotePlayers[myId] = {
                id: myId,
                nick: myNick,
                color: myColor,
                isLava: myIsLava,
                x: 0, y: 13.5, z: -2,
                yaw: Math.PI,
                swing: 0
            };

            const conn = peer.connect(targetHostId, { reliable: false });
            setupConnection(conn);
            startSyncLoop();
        });

        peer.on("disconnected", () => {
            if (peer && !peer.destroyed) {
                try { peer.reconnect(); } catch (e) {}
            }
        });

        peer.on("error", (err) => {
            if (err.type === "peer-unavailable") {
                notifyStatus("Комната " + roomCode + " не найдена!", "");
            } else if ((err.type === "network" || err.type === "server-error") && serverIdx + 1 < SIGNAL_SERVERS.length) {
                notifyStatus("Пробуем резервный сервер...", roomCode);
                joinRoom(roomCode, myNick, myColor, serverIdx + 1);
            } else {
                notifyStatus("Ошибка сети (" + (err.type || "network") + "). Проверьте интернет", "");
            }
        });
    }

    function setupConnection(conn) {
        conn.on("open", () => {
            connections[conn.peer] = conn;
            const count = Object.keys(connections).length + 1;
            notifyStatus("В комнате (" + count + " чел.)", roomCode);
            conn.send({
                type: "hello",
                player: remotePlayers[myId]
            });
        });

        conn.on("data", (data) => {
            if (!data || typeof data !== "object") return;

            if (data.type === "hello" && data.player) {
                remotePlayers[conn.peer] = { ...data.player, id: conn.peer };
                notifyPlayers();
            } else if (data.type === "state" && data.player) {
                remotePlayers[conn.peer] = { ...data.player, id: conn.peer };
                if (isHost) {
                    broadcast({
                        type: "world",
                        players: remotePlayers
                    }, conn.peer);
                }
                notifyPlayers();
            } else if (data.type === "world" && data.players) {
                Object.keys(data.players).forEach(pid => {
                    if (pid !== myId) {
                        remotePlayers[pid] = data.players[pid];
                    }
                });
                Object.keys(remotePlayers).forEach(pid => {
                    if (pid !== myId && !data.players[pid]) {
                        delete remotePlayers[pid];
                    }
                });
                notifyPlayers();
            } else if (data.type === "tag" && data.targetId === myId) {
                if (callbacks.onTaggedByPlayer) callbacks.onTaggedByPlayer(data.fromId);
            }
        });

        conn.on("close", () => {
            delete connections[conn.peer];
            delete remotePlayers[conn.peer];
            const count = Object.keys(connections).length + 1;
            notifyStatus(count > 1 ? "В комнате (" + count + " чел.)" : "Комната открыта! Ждём друзей...", roomCode);
            notifyPlayers();
        });
    }

    function broadcast(payload, excludePeerId = null) {
        Object.entries(connections).forEach(([pid, conn]) => {
            if (pid !== excludePeerId && conn && conn.open) {
                try { conn.send(payload); } catch (e) {}
            }
        });
    }

    function startSyncLoop() {
        if (syncTimer) clearInterval(syncTimer);
        syncTimer = setInterval(() => {
            if (!myId || !remotePlayers[myId]) return;
            remotePlayers[myId].nick = myNick;
            remotePlayers[myId].color = myColor;
            remotePlayers[myId].isLava = myIsLava;

            if (isHost) {
                broadcast({ type: "world", players: remotePlayers });
            } else {
                broadcast({ type: "state", player: remotePlayers[myId] });
            }
        }, 50);
    }

    function updateLocalTransform(pos, yaw, swing, isLava) {
        myIsLava = !!isLava;
        if (!myId) return;
        remotePlayers[myId] = {
            id: myId,
            nick: myNick,
            color: myColor,
            isLava: myIsLava,
            x: pos.x,
            y: pos.y,
            z: pos.z,
            yaw: yaw,
            swing: swing
        };
    }

    function sendTagEvent(targetId) {
        if (!myId) return;
        broadcast({
            type: "tag",
            fromId: myId,
            targetId: targetId
        });
    }

    function getOtherPlayers() {
        const list = [];
        Object.entries(remotePlayers).forEach(([pid, p]) => {
            if (pid !== myId) list.push(p);
        });
        return list;
    }

    function isConnected() {
        return !!peer && !peer.destroyed && !!myId;
    }

    function getRoomCode() {
        return roomCode;
    }

    return {
        init,
        setProfile,
        setMyLava,
        createRoom,
        joinRoom,
        cleanup,
        updateLocalTransform,
        sendTagEvent,
        getOtherPlayers,
        isConnected,
        getRoomCode
    };
})();
