/* ================================================================
   VR Clicker & ГТаг — ОНЛАЙН: аккаунты, облачные сохранения, мультиплеер
   Работает через Firebase (Auth + Realtime Database).
   Настройки подключения берутся из файла firebase_config.js (window.FIREBASE_CONFIG).
   ================================================================ */
(function (g) {
  "use strict";
  if (g.__VR_ONLINE__) return; g.__VR_ONLINE__ = true;
  g.__MP_LOBBY_LOADED__ = true; // старый multiplayer.js больше не нужен

  const SAVE_KEY = "vr_clicker_gtag_save_v27";
  const LS_LAUNCHES = "vr_online_guest_launches_v1";
  const LS_DEVICE = "vr_online_device_id";
  const EMAIL_DOMAIN = "@vrclicker.app";
  const SDK = "https://www.gstatic.com/firebasejs/10.14.1/";
  const REMIND_EVERY = 3; // каждые N запусков без аккаунта — напоминание
  const MAPS = [
    { id: "forest_easy", mapId: "forest_1", diff: "easy", mult: 1, name: "🌲 Forest — Лёгкая (×1)" },
    { id: "forest_med", mapId: "forest_1", diff: "medium", mult: 3, name: "🌲 Forest — Средняя (×3)" },
    { id: "forest_2", mapId: "forest_2", diff: "forest2", mult: 2.5, name: "🔥 Forest 2.0 (×2.5, боссы)" },
    { id: "forest_hard", mapId: "forest_1", diff: "hard", mult: 15, name: "💀 Forest — Сложная (×15)" }
  ];
  const FURS = [0x3b82f6, 0x10b981, 0xf59e0b, 0x8b5cf6, 0xec4899, 0x06b6d4, 0x84cc16, 0xf97316];

  const cfg = g.FIREBASE_CONFIG || null;
  const configured = !!(cfg && cfg.apiKey && cfg.databaseURL);
  let auth = null, db = null, user = null, authReadyResolve, sdkOk = false;
  const authReady = new Promise(r => { authReadyResolve = r; });
  const deviceId = (() => { try { let d = localStorage.getItem(LS_DEVICE); if (!d) { d = "d" + Math.random().toString(36).slice(2, 10); localStorage.setItem(LS_DEVICE, d); } return d; } catch (e) { return "d0"; } })();

  /* ---------------- утилиты ---------------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function toast(msg, color) {
    let el = $("#vr-online-toast");
    if (!el) { el = document.createElement("div"); el.id = "vr-online-toast"; el.style.cssText = "position:fixed;left:50%;bottom:26px;transform:translateX(-50%);z-index:12000;padding:10px 18px;border-radius:12px;color:#fff;font-weight:800;font-size:14px;font-family:system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.25);opacity:0;transition:opacity .25s;pointer-events:none;max-width:92vw;text-align:center;"; document.body.appendChild(el); }
    el.textContent = msg; el.style.background = color || "#0284c7"; el.style.opacity = "1";
    clearTimeout(el._t); el._t = setTimeout(() => { el.style.opacity = "0"; }, 2800);
  }
  function loadScript(src) { return new Promise((res, rej) => { const s = document.createElement("script"); s.src = src; s.onload = res; s.onerror = () => rej(new Error("load " + src)); document.head.appendChild(s); }); }
  function scoreSave(raw) {
    try { const d = JSON.parse(raw); if (!d || typeof d.money !== "number") return -1;
      const hs = Array.isArray(d.ownedHeadsets) ? d.ownedHeadsets.length : 0, cs = Array.isArray(d.ownedCosmetics) ? d.ownedCosmetics.length : 0, mp = Array.isArray(d.unlockedMaps) ? d.unlockedMaps.length : 0;
      const up = d.upgradeLevels ? Object.values(d.upgradeLevels).reduce((a, b) => a + (Number(b) || 0), 0) : 0;
      return d.money + hs * 2000 + cs * 3000 + mp * 1e6 + up * 1500 + (d.totalGTagTags || 0) * 50 + (d.gtagTagLevel || 1) * 5000 + (d.griss || 0) * 1000;
    } catch (e) { return -1; }
  }
  const localRaw = () => { try { return localStorage.getItem(SAVE_KEY); } catch (e) { return null; } };
  const myName = () => (user && (user.displayName || (user.email || "").split("@")[0])) || "Игрок";
  const validName = n => /^[A-Za-z0-9_]{3,16}$/.test(n);
  function errText(e) {
    const c = (e && e.code) || "";
    if (c.includes("email-already-in-use")) return "Этот ник уже занят";
    if (c.includes("weak-password")) return "Пароль слишком простой (минимум 6 символов)";
    if (c.includes("wrong-password") || c.includes("user-not-found") || c.includes("invalid-credential") || c.includes("invalid-login")) return "Неверный ник или пароль";
    if (c.includes("too-many-requests")) return "Слишком много попыток, подожди минуту";
    if (c.includes("network")) return "Нет связи с сервером. Проверь интернет";
    if (c.includes("operation-not-allowed")) return "Вход по паролю не включён в Firebase (Authentication → Sign-in method → Email/Password)";
    return "Ошибка: " + ((e && e.message) || "неизвестно");
  }

  /* ---------------- Firebase ---------------- */
  async function initFirebase() {
    if (!configured) { authReadyResolve(); return false; }
    try {
      await loadScript(SDK + "firebase-app-compat.js");
      await Promise.all([loadScript(SDK + "firebase-auth-compat.js"), loadScript(SDK + "firebase-database-compat.js")]);
      g.firebase.initializeApp(cfg);
      auth = g.firebase.auth(); db = g.firebase.database();
      if (cfg.emulator) { try { auth.useEmulator(cfg.emulator.auth); db.useEmulator(cfg.emulator.dbHost, cfg.emulator.dbPort); } catch (e) {} }
      sdkOk = true;
      let first = true;
      auth.onAuthStateChanged(u => { user = u || null; onAuthChanged(); if (first) { first = false; authReadyResolve(); } });
      return true;
    } catch (e) { console.warn("[online] Firebase не загрузился", e); authReadyResolve(); return false; }
  }

  /* ---------------- Облачные сохранения ---------------- */
  let pushT = null, lastPushed = null, applyingCloud = false;
  const saveRef = () => db.ref("users/" + user.uid + "/save");
  function schedulePush() { if (!user || !db || applyingCloud) return; clearTimeout(pushT); pushT = setTimeout(pushSave, 2000); }
  // pulled = true только после того, как мы сверились с облаком. До этого ничего не отправляем, чтобы старая копия не затёрла облако.
  let pulled = false;
  const savedAtOf = raw => { try { const d = JSON.parse(raw); return (d && Number(d.savedAt)) || 0; } catch (e) { return 0; } };
  function pushSave() {
    if (!user || !db || !pulled) return; const raw = localRaw(); if (!raw || raw === lastPushed) return;
    lastPushed = raw;
    saveRef().set({ raw, score: scoreSave(raw), savedAt: savedAtOf(raw), t: g.firebase.database.ServerValue.TIMESTAMP, dev: deviceId }).then(() => setPill(), () => {});
  }
  async function pullSave(reason) {
    if (!user || !db) return;
    try {
      const snap = await saveRef().once("value"); const c = snap.val();
      const lr = localRaw();
      if (!c || !c.raw) { pulled = true; if (lr) { lastPushed = null; pushSave(); } return; }
      // побеждает та копия, которую сохраняли позже. Счёт не используется.
      const ls = savedAtOf(lr || ""), cs = Number(c.savedAt) || Number(c.t) || 0;
      pulled = true;
      if (lr && ls > cs && lr !== c.raw) { lastPushed = null; pushSave(); return; }
      if (c.raw !== lr) {
        applyingCloud = true;
        try { localStorage.setItem(SAVE_KEY, c.raw); } catch (e) {}
        try { if (typeof g.loadGame === "function") g.loadGame(); if (typeof g.updateUI === "function") g.updateUI(); } catch (e) {}
        try { if (typeof g.VRMoneyReset === "function") g.VRMoneyReset(); } catch (e) {}
        applyingCloud = false;
        toast("☁ Прогресс загружен из аккаунта " + myName(), "#16a34a");
      }
      lastPushed = c.raw;
    } catch (e) { console.warn("[online] pull", e); }
  }
  function hookSave() {
    const orig = g.saveGame;
    g.saveGame = function () { if (pulled && g.gameState) g.gameState.savedAt = Date.now(); const r = typeof orig === "function" ? orig.apply(this, arguments) : undefined; schedulePush(); return r; };
    window.addEventListener("beforeunload", () => { if (user && db) { clearTimeout(pushT); pushSave(); } });
    document.addEventListener("visibilitychange", () => { if (document.hidden) { clearTimeout(pushT); pushSave(); } else pullSave("focus"); });
    window.addEventListener("focus", () => pullSave("focus"));
    // Сброс прогресса в настройках — чистим и облако
    const wrapClear = () => { const vs = g.VRSaveSystem; if (!vs || vs.__onlineWrapped) return; vs.__onlineWrapped = true; const oc = vs.clearAll; vs.clearAll = async function () { try { if (user && db) { lastPushed = null; await saveRef().remove(); } } catch (e) {} return oc ? oc.apply(this, arguments) : undefined; }; };
    wrapClear(); setTimeout(wrapClear, 1500);
  }

  /* ---------------- Шапка: значок аккаунта ---------------- */
  function setPill() {
    let pill = $("#acct-pill");
    if (!pill) { const st = $("#save-status"); if (!st) return; pill = document.createElement("span"); pill.id = "acct-pill"; pill.className = "save-pill"; pill.style.cssText = "cursor:pointer;color:#0284c7;background:#f0f9ff;border-color:#bae6fd;"; st.insertAdjacentElement("afterend", pill); pill.onclick = () => (user ? acctMenu(pill) : showAuth("login")); }
    pill.textContent = user ? "👤 " + myName() : "👤 Войти";
    pill.title = user ? "Аккаунт: сохранения синхронизируются" : "Войти или создать аккаунт";
  }
  function acctMenu(pill) {
    let m = $("#acct-menu"); if (m) { m.remove(); return; }
    m = document.createElement("div"); m.id = "acct-menu";
    const r = pill.getBoundingClientRect();
    m.style.cssText = `position:fixed;top:${r.bottom + 6}px;left:${Math.max(8, Math.min(r.left, innerWidth - 230))}px;z-index:11000;background:#fff;border:1px solid #e2e8f0;border-radius:14px;box-shadow:0 14px 40px rgba(0,0,0,.18);padding:10px;width:220px;font-family:system-ui,sans-serif;`;
    m.innerHTML = `<div style="font-weight:900;font-size:14px;padding:4px 6px;">👤 ${esc(myName())}</div><div style="font-size:12px;color:#64748b;padding:0 6px 8px;">Сохранения в облаке ☁</div>
      <button id="acct-sync" style="width:100%;text-align:left;border:none;background:#f8fafc;border-radius:10px;padding:9px 10px;font-weight:700;cursor:pointer;margin-bottom:6px;">🔄 Синхронизировать сейчас</button>
      <button id="acct-logout" style="width:100%;text-align:left;border:none;background:#fef2f2;color:#dc2626;border-radius:10px;padding:9px 10px;font-weight:700;cursor:pointer;">⏏ Выйти из аккаунта</button>`;
    document.body.appendChild(m);
    $("#acct-sync", m).onclick = () => { m.remove(); clearTimeout(pushT); pushSave(); pullSave("focus"); toast("Синхронизация…"); };
    $("#acct-logout", m).onclick = async () => { m.remove(); if (room) await leaveRoom(); clearTimeout(pushT); pushSave(); await auth.signOut(); toast("Вы вышли из аккаунта. Прогресс на этом устройстве сохранён."); };
    setTimeout(() => document.addEventListener("mousedown", function h(e) { if (!m.contains(e.target) && e.target !== pill) { m.remove(); document.removeEventListener("mousedown", h); } }), 0);
  }

  /* ---------------- Окно входа / регистрации ---------------- */
  let authEl = null;
  function showAuth(tab, remind) {
    if (authEl) authEl.remove();
    const el = document.createElement("div"); authEl = el;
    el.style.cssText = "position:fixed;inset:0;padding-top:var(--sat,0px);z-index:10800;background:rgba(15,23,42,.6);display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;padding:12px;";
    el.innerHTML = `<div style="width:min(420px,96vw);max-height:94vh;overflow:auto;background:#fff;border-radius:22px;border:1px solid #e2e8f0;padding:22px 22px 18px;color:#0f172a;box-shadow:0 30px 80px rgba(0,0,0,.35);">
      <div style="font-size:22px;font-weight:900;color:#0284c7;">${remind ? "🔔 Подключи свой аккаунт" : "👤 Аккаунт VR Clicker"}</div>
      <div style="font-size:13px;color:#64748b;margin-top:4px;">${remind ? "Без аккаунта прогресс хранится только на этом устройстве — удалишь игру и всё пропадёт. С аккаунтом можно играть с телефона и ПК." : "Один аккаунт — общий прогресс на телефоне и ПК, игра с друзьями."}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:16px;background:#f1f5f9;padding:4px;border-radius:12px;">
        <button data-t="login" class="au-tab" style="border:none;border-radius:9px;padding:10px;font-weight:800;cursor:pointer;background:transparent;">Войти</button>
        <button data-t="reg" class="au-tab" style="border:none;border-radius:9px;padding:10px;font-weight:800;cursor:pointer;background:transparent;">Регистрация</button>
      </div>
      <div style="margin-top:14px;display:flex;flex-direction:column;gap:10px;">
        <input id="au-name" class="lobby-input" placeholder="Ник (латиница, цифры, _ ; 3–16 символов)" autocomplete="username" maxlength="16" style="padding:12px;font-size:15px;">
        <input id="au-pass" class="lobby-input" type="password" placeholder="Пароль (минимум 6 символов)" autocomplete="current-password" style="padding:12px;font-size:15px;">
        <input id="au-pass2" class="lobby-input" type="password" placeholder="Повтори пароль" autocomplete="new-password" style="padding:12px;font-size:15px;display:none;">
        <div id="au-err" style="color:#dc2626;font-weight:700;font-size:13px;min-height:16px;"></div>
        <button id="au-go" style="border:none;border-radius:12px;padding:13px;background:#16a34a;color:#fff;font-weight:900;font-size:16px;cursor:pointer;">Войти</button>
        <button id="au-skip" style="border:1px solid #cbd5e1;border-radius:12px;padding:11px;background:#f8fafc;color:#334155;font-weight:700;font-size:14px;cursor:pointer;">${remind ? "Позже" : "Играть без аккаунта"}</button>
        <div style="font-size:11px;color:#94a3b8;text-align:center;">Без аккаунта: сохранения только на этом устройстве, игра с друзьями недоступна.</div>
      </div></div>`;
    document.body.appendChild(el);
    let mode = tab === "reg" ? "reg" : "login";
    const name = $("#au-name", el), pass = $("#au-pass", el), pass2 = $("#au-pass2", el), err = $("#au-err", el), go = $("#au-go", el);
    const setMode = m => { mode = m; el.querySelectorAll(".au-tab").forEach(b => { const on = b.dataset.t === m; b.style.background = on ? "#0284c7" : "transparent"; b.style.color = on ? "#fff" : "#334155"; }); pass2.style.display = m === "reg" ? "" : "none"; go.textContent = m === "reg" ? "Создать аккаунт" : "Войти"; err.textContent = ""; };
    el.querySelectorAll(".au-tab").forEach(b => b.onclick = () => setMode(b.dataset.t)); setMode(mode);
    const close = () => { el.remove(); authEl = null; };
    $("#au-skip", el).onclick = () => { try { if (!localStorage.getItem(LS_LAUNCHES)) localStorage.setItem(LS_LAUNCHES, "1"); } catch (e) {} close(); };
    const submit = async () => {
      err.textContent = "";
      const n = name.value.trim(), p = pass.value;
      if (!configured || !sdkOk) { err.textContent = "Онлайн-сервис не настроен (нет firebase_config.js)"; return; }
      if (!validName(n)) { err.textContent = "Ник: 3–16 символов, только латиница, цифры и _"; return; }
      if (p.length < 6) { err.textContent = "Пароль — минимум 6 символов"; return; }
      if (mode === "reg" && p !== pass2.value) { err.textContent = "Пароли не совпадают"; return; }
      go.disabled = true; go.textContent = "…";
      try {
        if (mode === "reg") {
          const cred = await auth.createUserWithEmailAndPassword(n + EMAIL_DOMAIN, p);
          await cred.user.updateProfile({ displayName: n });
          user = cred.user;
          await db.ref("users/" + cred.user.uid + "/profile").set({ name: n, created: g.firebase.database.ServerValue.TIMESTAMP });
          toast("Аккаунт " + n + " создан! Прогресс теперь в облаке ☁", "#16a34a");
        } else {
          await auth.signInWithEmailAndPassword(n + EMAIL_DOMAIN, p);
          toast("Добро пожаловать, " + n + "!", "#16a34a");
        }
        try { localStorage.setItem(LS_LAUNCHES, "1"); } catch (e) {}
        close();
      } catch (e) { go.disabled = false; go.textContent = mode === "reg" ? "Создать аккаунт" : "Войти"; err.textContent = errText(e); }
    };
    go.onclick = submit; pass.onkeydown = e => { if (e.key === "Enter") submit(); }; pass2.onkeydown = pass.onkeydown; name.onkeydown = e => { if (e.key === "Enter") pass.focus(); };
    setTimeout(() => name.focus(), 50);
  }
  function onAuthChanged() {
    setPill(); emit("vrauthchange", { user: !!user });
    if (!user) pulled = false;
    if (user) { lastPushed = null; pullSave("login"); if (authEl) { authEl.remove(); authEl = null; } if (g.VRBossNet && db) g.VRBossNet.start(db, user, myName()); }
    renderNetTab();
  }
  async function firstLaunchFlow() {
    await authReady;
    if (!configured || !sdkOk) return;
    if (user) return;
    let n = 0; try { n = parseInt(localStorage.getItem(LS_LAUNCHES) || "0", 10) || 0; } catch (e) {}
    if (n === 0) { showAuth("reg", false); return; }                   // первый запуск
    n++; try { localStorage.setItem(LS_LAUNCHES, String(n)); } catch (e) {}
    if (n % REMIND_EVERY === 0) showAuth("login", true);                // напоминание каждые 3 запуска
  }

  /* ---------------- Мультиплеер: комнаты ---------------- */
  let room = null; // {code, isHost, info, players, refs[], joinedAt}
  const roomRef = code => db.ref("rooms/" + code);
  const genCode = () => { const A = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; let s = ""; for (let i = 0; i < 5; i++) s += A[Math.floor(Math.random() * A.length)]; return s; };
  const FO = () => g.ForestOverhaul;

  async function createRoom(mapIdx, bots, opts) {
    if (!user) return toast("Сначала войди в аккаунт", "#dc2626");
    const m = MAPS[mapIdx] || MAPS[0];
    const code = genCode(); opts = opts || {};
    const info = { host: user.uid, hostName: myName(), map: m.id, bots: !!bots, state: "lobby", created: g.firebase.database.ServerValue.TIMESTAMP, name: (opts.name || ("Комната " + myName())).slice(0, 40), pw: opts.pw ? hashPw(code, opts.pw) : null, public: true };
    await roomRef(code).child("info").set(info);
    await enterRoom(code, true);
  }
  async function joinRoom(code, pw) {
    if (!user) return toast("Сначала войди в аккаунт", "#dc2626");
    code = String(code || "").trim().toUpperCase();
    if (code.length !== 5) return toast("Код комнаты — 5 символов", "#dc2626");
    const info = (await roomRef(code).child("info").once("value")).val();
    if (!info) return toast("Комната " + code + " не найдена", "#dc2626");
    if (info.pw) {
      if (pw == null) pw = prompt("Пароль комнаты " + code + ":");
      if (pw == null) return;
      if (hashPw(code, String(pw).trim()) !== info.pw) return toast("Неверный пароль", "#dc2626");
    }
    const pl = (await roomRef(code).child("players").once("value")).val() || {};
    if (Object.keys(pl).length >= 8 && !pl[user.uid]) return toast("Комната заполнена (8/8)", "#dc2626");
    await enterRoom(code, info.host === user.uid);
  }
  async function enterRoom(code, isHost) {
    if (room) await leaveRoom(true);
    const R = roomRef(code);
    const pl = (await R.child("players").once("value")).val() || {};
    const used = Object.values(pl).map(p => p.idx); let idx = 0; while (used.includes(idx)) idx++;
    room = { code, isHost, info: null, players: {}, refs: [], idx, joinedAt: Date.now(), inGame: false };
    const infoSnap = (await R.child("info").once("value")).val() || {};
    if (infoSnap.persistent) { // постоянный сервер: если хозяина нет в комнате — ведёт боты тот, кто зашёл
      const hh = infoSnap.host && pl[infoSnap.host];
      if (!hh) { await R.child("info").update({ host: user.uid, hostName: myName() }); room.isHost = true; }
      else room.isHost = infoSnap.host === user.uid;
    }
    const me = R.child("players/" + user.uid);
    await me.set({ name: myName(), idx, t: g.firebase.database.ServerValue.TIMESTAMP });
    const on = (ref, ev, fn) => { ref.on(ev, fn); room.refs.push([ref, ev, fn]); };
    // Присутствие: при обрыве связи Firebase удаляет нашу запись (players/pos).
    // Поэтому при каждом (пере)подключении записываем её заново.
    // Комнату хост больше не удаляет целиком при обрыве — только свою запись.
    const presence = () => {
      if (!room || room.code !== code) return;
      try {
        me.set({ name: myName(), idx, t: g.firebase.database.ServerValue.TIMESTAMP }).catch(() => {});
        me.onDisconnect().remove();
        R.child("pos/" + user.uid).onDisconnect().remove();
      } catch (e) {}
    };
    on(db.ref(".info/connected"), "value", s => { if (s.val() === true) presence(); });
    on(R.child("info"), "value", s => {
      const info = s.val();
      if (!info) { toast("Комната закрыта хостом", "#dc2626"); leaveRoom(true, true); return; }
      room.info = info;
      if (info.persistent) room.isHost = info.host === user.uid;
      if (info.state === "playing" && !room.inGame) launchMatch();
      if (info.state !== "playing" && room.inGame && !room.isHost && !room.inBoss) { room.inGame = false; try { FO().stop(); } catch (e) {} toast("Хост завершил матч"); }
      renderNetTab();
    });
    on(R.child("players"), "value", s => {
      room.players = s.val() || {};
      emit("vrroomplayers", { code, players: room.players });
      if (room.inGame && FO()) {
        const F = FO(); const cur = F.mpPlayers();
        for (const uid in room.players) if (uid !== user.uid && !cur.includes(uid)) F.mpAddPlayer(uid, room.players[uid].name, FURS[(room.players[uid].idx || 0) % FURS.length], (room.players[uid].idx || 0) % 5);
        cur.forEach(uid => { if (!room.players[uid]) F.mpRemovePlayer(uid); });
      }
      renderNetTab();
    });
    on(R.child("pos"), "child_changed", s => { if (room.inGame && s.key !== user.uid && FO()) FO().mpUpdatePlayer(s.key, s.val()); });
    on(R.child("pos"), "child_added", s => { if (room.inGame && s.key !== user.uid && FO()) { if (!FO().mpPlayers().includes(s.key) && room.players[s.key]) FO().mpAddPlayer(s.key, room.players[s.key].name, FURS[(room.players[s.key].idx || 0) % FURS.length], (room.players[s.key].idx || 0) % 5); FO().mpUpdatePlayer(s.key, s.val()); } });
    on(R.child("bots"), "value", s => { if (room.inGame && !room.isHost && FO()) { const v = s.val(); if (typeof v === "string") FO().mpSetBots(v.split(";").map(x => x.split(","))); } });
    on(R.child("events"), "child_added", s => {
      const e = s.val(); if (!e || !room.inGame || !FO()) return; if (e.t && e.t < room.joinedAt - 5000) return;
      if (e.type === "tagPlayer" && e.to === user.uid && e.by !== user.uid) FO().mpTagged(e.byName || "игрок");
      if (e.type === "tagBot" && e.by !== user.uid) FO().mpStunBot(e.bot | 0);
      if (e.type === "tagBot" && e.by !== user.uid && room.isHost) {/* хост уже оглушил */}
      if (e.by !== user.uid && e.type === "tagPlayer" && e.to !== user.uid) FO().mpToast(`${e.byName} затегал ${e.toName || "игрока"}`);
    });
    on(R.child("chat").limitToLast(40), "value", s => { if (room && room.code === code) { room.chat = s.val() || {}; renderChat(); } });
    bossWatchFor(code);
    toast(room.isHost ? "Комната " + code + " создана. Скажи код друзьям!" : "Вы в комнате " + code, "#16a34a");
    renderNetTab();
    emit("vrroomchange", { code, isHost });
  }
  function emit(n, d) { try { g.dispatchEvent(new CustomEvent(n, { detail: d })); } catch (e) {} }
  async function leaveRoom(silent, closed) {
    if (!room) return; const r = room; room = null; bossWatchFor(null);
    r.refs.forEach(([ref, ev, fn]) => { try { ref.off(ev, fn); } catch (e) {} });
    try { if (r.inGame && FO()) { r.inGame = false; FO().mpBind(null); FO().stop(); } } catch (e) {}
    try {
      if (!closed) await leaveCleanup(r);
    } catch (e) {}
    if (!silent) toast("Вы покинули комнату");
    renderNetTab();
    emit("vrroomchange", null);
  }
  async function startMatch() { if (!room || !room.isHost) return; await roomRef(room.code).child("info").update({ state: "playing", startedAt: g.firebase.database.ServerValue.TIMESTAMP }); }
  async function endMatchForAll() { if (!room || !room.isHost) return; try { await roomRef(room.code).child("info").update({ state: "lobby" }); await roomRef(room.code).child("pos").remove(); await roomRef(room.code).child("bots").remove(); } catch (e) {} }

  /* ---------------- Босс-ёлка VRCL1: вход, бой, возврат ---------------- */
  // Все, кто в комнате VRCL1 (и кто зашёл, пока босс жив), переходят на зимнюю арену.
  let bossSub = null;
  function bossWatchFor(code) {
    if (bossSub) { try { bossSub(); } catch (e) {} bossSub = null; }
    if (code !== "VRCL1" || !g.VRBossNet) return;
    bossSub = g.VRBossNet.subscribe(s => bossOnState(code, s));
  }
  function bossOnState(code, s) {
    if (!room || room.code !== code || !g.VRBossArena) return;
    const F = FO(); if (!F) return;
    if (s.alive && !room.inBoss) { launchBoss(s); return; }
    if (!room.inBoss) return;
    if (!s.alive && !s.dead) { endBoss(); return; }        // босса убрали
    try { F.bossUpdate(s); } catch (e) {}
    if (s.dead && !room.bossEnding) {
      room.bossEnding = true;
      const pz = g.VRBossCore.prizeFor(user.uid, s.dmg);
      try { F.bossResult({ griss: pz.griss, place: pz.place }); } catch (e) {}
    }
  }
  function launchBoss(s) {
    const F = FO(); if (!F || !room || !user) return;
    room.inBoss = true; room.bossEnding = false;
    const bossT = s.boss.t, maxHp = s.boss.maxHp, code = room.code, idx = room.idx;
    const R = roomRef(code), posRef = R.child("pos/" + user.uid);
    g.VRBossArena.fade(true, 700, () => {
      if (!room || !room.inBoss) return;
      // снимаем обработчик матча, чтобы его выход не завершил матч для всей комнаты
      try { F.mpBind(null); } catch (e) {}
      try { if (F.active) F.stop(); } catch (e) {}
      room.inGame = true;
      let accP = 0;
      F.start({ mode: "winter", withBots: false, mp: { client: true, spawnIndex: idx },
        boss: { t: bossT, maxHp, uid: user.uid, name: myName(), now: () => g.VRBossNet.now(),
          sendDamage: d => g.VRBossNet.sendDamage(d), onReturn: () => endBoss() } });
      // отдельный обработчик: при выходе из боя не завершаем матч для всех и не трогаем бота-хоста
      F.mpBind({
        tick(dt) { accP += dt; if (accP >= 0.1) { accP = 0; posRef.set(F.mpSelf()); } },
        onTagPlayer(uid, name) { R.child("events").push({ type: "tagPlayer", by: user.uid, byName: myName(), to: uid, toName: name, t: g.firebase.database.ServerValue.TIMESTAMP }); },
        onStop() { try { posRef.remove(); } catch (e) {} }
      });
      for (const uid in room.players) if (uid !== user.uid) F.mpAddPlayer(uid, room.players[uid].name, FURS[(room.players[uid].idx || 0) % FURS.length], (room.players[uid].idx || 0) % 5);
      F.bossUpdate(s);
      g.VRBossArena.fade(false, 900);
      setTimeout(() => { try { F.mpToast("Босс-ёлка! Бей тагом (ЛКМ). Сила тага — клавиша E"); } catch (e) {} }, 900);
    });
  }
  // Возврат: в прежний матч комнаты (если он идёт), иначе в обычную игру
  function endBoss() {
    if (!room || !room.inBoss) return;
    const F = FO();
    room.inBoss = false;
    g.VRBossArena.fade(true, 600, () => {
      try { if (F && F.active) F.stop(); } catch (e) {}
      if (!room) return;
      room.inGame = false; room.bossEnding = false;
      if (room.info && room.info.state === "playing") launchMatch();
      g.VRBossArena.fade(false, 800);
    });
  }

  function launchMatch() {
    const F = FO(); if (!F || !room || !room.info) return;
    const m = MAPS.find(x => x.id === room.info.map) || MAPS[0];
    room.inGame = true;
    try { if (g.VRAch) g.VRAch.inc("matches"); } catch (e) {}
    try { if (F.active) F.stop(); } catch (e) {}
    const R = roomRef(room.code), posRef = R.child("pos/" + user.uid), botsRef = R.child("bots");
    let accP = 0, accB = 0;
    F.start({ mapId: m.mapId, difficulty: m.diff, rewardMult: m.mult, withBots: !!room.info.bots, mp: { client: !room.isHost, spawnIndex: room.idx } });
    F.mpBind({
      tick(dt) {
        accP += dt; accB += dt;
        if (accP >= 0.1) { accP = 0; posRef.set(F.mpSelf()); }
        if (room.isHost && accB >= 0.125) { accB = 0; botsRef.set(F.mpGetBots().map(b => b.join(",")).join(";")); }
      },
      onTagPlayer(uid, name) { R.child("events").push({ type: "tagPlayer", by: user.uid, byName: myName(), to: uid, toName: name, t: g.firebase.database.ServerValue.TIMESTAMP }); },
      onTagBot(i) { R.child("events").push({ type: "tagBot", by: user.uid, bot: i, t: g.firebase.database.ServerValue.TIMESTAMP }); },
      onStop() {
        if (!room) return; room.inGame = false; posRef.remove();
        if (room.isHost) endMatchForAll();
      }
    });
    for (const uid in room.players) if (uid !== user.uid) F.mpAddPlayer(uid, room.players[uid].name, FURS[(room.players[uid].idx || 0) % FURS.length], (room.players[uid].idx || 0) % 5);
    R.child("pos").once("value").then(s => { const v = s.val() || {}; for (const uid in v) if (uid !== user.uid && room && room.inGame) F.mpUpdatePlayer(uid, v[uid]); });
    setTimeout(() => { try { F.mpToast(room.isHost ? "Матч начался! Код комнаты: " + room.code : "Вы в матче друзей. Тегай ботов и игроков!"); } catch (e) {} }, 800);
    // чистим старые события
    if (room.isHost) R.child("events").remove();
  }

  /* ---------------- Фильтр чата (мат → звёздочки) ---------------- */
  const BAD_RE = /^(хуй|хуе|хуя|хую|пизд|еб[аеиоуыюя]|бляд|блят|сук[аи]|сучк|мудак|мудил|залуп|гандон|долбоеб|хер[ао]|pidor|pidar|blyat)/;
  function filterChat(s) {
    return String(s || "").replace(/[\p{L}]+/gu, w => BAD_RE.test(w.toLowerCase().replace(/ё/g, "е")) ? "*".repeat([...w].length) : w);
  }

  /* ---------------- Пароль комнаты (хранится как хэш) ---------------- */
  function hashPw(code, pw) { let h = 2166136261; const s = code + "|" + pw; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(16); }
  const nickKey = n => String(n || "").trim().toLowerCase().replace(/[.#$\[\]\/]/g, "_");

  /* ---------------- Постоянные сервера vrclicker (всегда в списке, боты) ---------------- */
  const PERSIST = [{ code: "VRCL1", name: "vrclicker #1" }, { code: "VRCL2", name: "vrclicker #2" }];
  async function ensurePersistent() {
    if (!user || !db) return;
    for (const p of PERSIST) {
      try { await roomRef(p.code).child("info").transaction(cur => cur || { name: p.name, public: true, persistent: true, pw: null, host: null, hostName: "", map: "forest_easy", bots: true, state: "lobby", created: Date.now() }); } catch (e) {}
    }
  }

  /* ---------------- Онлайн, друзья, приглашения (живые данные) ---------------- */
  let liveOn = false, onlineCount = 0, onlineCache = {}, friendsCache = {}, roomsCache = {}, roomsAt = 0;
  function startLive() {
    if (liveOn || !user || !db) return; liveOn = true;
    const me = db.ref("online/" + user.uid);
    db.ref(".info/connected").on("value", s => { if (s.val() === true) { me.set({ name: myName(), t: g.firebase.database.ServerValue.TIMESTAMP }).catch(() => {}); me.onDisconnect().remove(); } });
    db.ref("online").on("value", s => { onlineCache = s.val() || {}; onlineCount = s.numChildren(); const el = $("#mp-online"); if (el) el.textContent = String(onlineCount); renderFriends(); });
    db.ref("users/" + user.uid + "/friends").on("value", s => { friendsCache = s.val() || {}; renderFriends(); });
    db.ref("invites/" + user.uid).on("child_added", s => {
      const v = s.val() || {}; s.ref.remove();
      if (v.code && confirm((v.fromName || "Друг") + " зовёт тебя в комнату " + v.code + ". Войти?")) joinRoom(v.code).catch(() => {});
    });
    const key = nickKey(myName()); if (key) db.ref("nicks/" + key).transaction(cur => cur || user.uid).catch(() => {});
    ensurePersistent();
  }

  async function loadRooms() {
    if (!db || !user) return; roomsAt = Date.now();
    try { roomsCache = (await db.ref("rooms").once("value")).val() || {}; } catch (e) { roomsCache = {}; }
    renderRoomList();
  }
  function roomRows() {
    const q = (($("#mp-search") && $("#mp-search").value) || "").trim().toLowerCase();
    const rows = [];
    for (const code in roomsCache) {
      const r = roomsCache[code], info = r && r.info; if (!info) continue;
      const n = Object.keys(r.players || {}).length;
      if (!info.persistent && n === 0) continue;
      const name = info.name || ("Комната " + code);
      if (q && !name.toLowerCase().includes(q) && !code.toLowerCase().includes(q)) continue;
      rows.push({ code, info, n, name });
    }
    rows.sort((a, b) => (b.info.persistent ? 1 : 0) - (a.info.persistent ? 1 : 0) || b.n - a.n);
    return rows;
  }
  function renderRoomList() {
    const box = $("#mp-rooms"); if (!box) return;
    const rows = roomRows();
    if (!rows.length) { box.innerHTML = '<div style="font-size:12px;color:#64748b;">Комнат нет. Создай свою!</div>'; box.onclick = null; return; }
    box.innerHTML = rows.map(x => {
      const m = MAPS.find(mm => mm.id === x.info.map) || MAPS[0], full = x.n >= 8;
      return `<div class="server-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div style="min-width:0;"><div style="font-weight:800;font-size:13px;">${x.info.persistent ? "🟢 " : ""}${x.info.pw ? "🔒 " : ""}${esc(x.name)}</div>
        <div style="font-size:11px;color:#64748b;">${esc(m.name)} • ${x.info.bots ? "боты • " : ""}${x.n}/8${x.info.state === "playing" ? " • матч" : ""}</div></div>
        <button class="buy-btn ${full ? "cant" : "can"}" data-join="${esc(x.code)}" ${full ? "disabled" : ""} style="padding:6px 10px;">Войти</button></div>`;
    }).join("");
    box.onclick = e => { const b = e.target.closest ? e.target.closest("[data-join]") : null; if (!b) return; joinRoom(b.getAttribute("data-join")).catch(err => toast("Ошибка: " + (err.message || err), "#dc2626")); };
  }
  function renderFriends() {
    const box = $("#mp-friends"); if (!box) return;
    const ids = Object.keys(friendsCache);
    if (!ids.length) { box.innerHTML = '<div style="font-size:12px;color:#64748b;">Друзей пока нет. Добавь по нику.</div>'; box.onclick = null; return; }
    box.innerHTML = ids.map(uid => {
      const f = friendsCache[uid] || {}, on = !!onlineCache[uid];
      return `<div class="server-item" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <div><span style="color:${on ? "#16a34a" : "#94a3b8"};">●</span> <b>${esc(f.name || "Игрок")}</b> <span style="font-size:11px;color:#64748b;">${on ? "в сети" : "не в сети"}</span></div>
        <div style="display:flex;gap:6px;">${(on && room) ? `<button class="buy-btn can" data-inv="${esc(uid)}" style="padding:4px 8px;">Пригласить</button>` : ""}<button class="buy-btn cant" data-unfriend="${esc(uid)}" style="padding:4px 8px;">✕</button></div></div>`;
    }).join("");
    box.onclick = e => {
      const t = e.target; if (!t.getAttribute) return;
      const inv = t.getAttribute("data-inv"); if (inv) return inviteFriend(inv);
      const un = t.getAttribute("data-unfriend"); if (un && user) db.ref("users/" + user.uid + "/friends/" + un).remove();
    };
  }
  async function addFriend(name) {
    if (!user || !db) return toast("Сначала войди в аккаунт", "#dc2626");
    const key = nickKey(name); if (!key) return toast("Введи ник друга", "#dc2626");
    let uid = (await db.ref("nicks/" + key).once("value")).val();
    if (!uid) { // запасной поиск: друг играл старой версией, ник в nicks ещё не записан — ищем по таблице лидеров
      const all = (await db.ref("leaderboard").once("value")).val() || {};
      uid = Object.keys(all).find(u => all[u] && nickKey(all[u].name) === key) || null;
    }
    if (!uid) return toast("Игрок «" + name + "» не найден. Пусть зайдёт в игру новой версией", "#dc2626");
    if (uid === user.uid) return toast("Это ты", "#dc2626");
    await db.ref("users/" + user.uid + "/friends/" + uid).set({ name: String(name).trim().slice(0, 30) });
    toast("Друг добавлен: " + name, "#16a34a");
  }
  function inviteFriend(uid) {
    if (!room || !user) return toast("Сначала войди в комнату", "#dc2626");
    db.ref("invites/" + uid).push({ from: user.uid, fromName: myName(), code: room.code, pw: !!(room.info && room.info.pw), t: g.firebase.database.ServerValue.TIMESTAMP });
    toast("Приглашение отправлено", "#16a34a");
  }

  /* ---------------- Чат комнаты ---------------- */
  function renderChat() {
    g.dispatchEvent(new Event("vrchatupdate"));
    const box = $("#mp-chat"); if (!box || !room) return;
    const msgs = Object.entries(room.chat || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-40);
    box.innerHTML = msgs.map(([k, m]) => `<div><b style="color:#0284c7;">${esc(m.n)}:</b> ${esc(m.t)}</div>`).join("") || '<div style="color:#94a3b8;">Пока тихо. Напиши первым!</div>';
    box.scrollTop = box.scrollHeight;
  }
  function sendChat(text) {
    if (!room || !user) return;
    const t = filterChat(String(text || "").trim().slice(0, 200)); if (!t) return;
    roomRef(room.code).child("chat").push({ n: myName(), t, at: g.firebase.database.ServerValue.TIMESTAMP });
  }

  /* ---------------- Выход: обычная комната удаляется, постоянный сервер передаёт управление ---------------- */
  async function leaveCleanup(r) {
    const R = roomRef(r.code);
    if (!r.isHost) { await R.child("players/" + user.uid).remove(); await R.child("pos/" + user.uid).remove(); return; }
    const info = (await R.child("info").once("value")).val() || {};
    if (!info.persistent) { await R.remove(); return; }
    const pl = (await R.child("players").once("value")).val() || {};
    delete pl[user.uid];
    const ids = Object.keys(pl).sort((a, b) => (pl[a].idx || 0) - (pl[b].idx || 0));
    const next = ids[0];
    await R.child("info").update(next ? { host: next, hostName: pl[next].name, state: "lobby" } : { host: null, hostName: "", state: "lobby" });
    await R.child("players/" + user.uid).remove(); await R.child("pos").remove(); await R.child("bots").remove();
  }

  /* ---------------- Вкладка «Сеть» ---------------- */
  function netActive() { const b = $(".tab-btn.active"); return b && b.getAttribute("data-tab") === "network"; }
  function renderNetTab() {
    const box = $("#tab-content"); if (!box || !netActive()) return;
    const KEEP = ["#mp-search", "#mp-name", "#mp-chat-in", "#mp-code", "#mp-friend-in", "#mp-newpw"];
    const keep = {}; KEEP.forEach(s => { const el = $(s, box); if (el) keep[s] = el.value; });
    const focusId = document.activeElement && document.activeElement.id;
    const unlocked = (g.gameState && Array.isArray(g.gameState.unlockedMaps)) ? g.gameState.unlockedMaps : ["forest_easy"];
    let html = `<div class="lobby-box" id="mp-root"><div class="lobby-card" style="padding:10px 12px;">🌐 Онлайн сейчас: <b id="mp-online" style="color:#16a34a;">${onlineCount}</b></div>`;
    if (!configured || !sdkOk) {
      html += `<div class="lobby-card"><h4>🌐 Игра с друзьями</h4><p style="font-size:13px;color:#64748b;margin-top:6px;">Онлайн-сервис не настроен (нет файла firebase_config.js).</p></div>`;
    } else if (!user) {
      html += `<div class="lobby-card"><h4>🌐 Игра с друзьями</h4><p style="font-size:13px;color:#64748b;margin:6px 0 10px;">Чтобы играть с друзьями, войди в аккаунт.</p><button id="mp-login" class="buy-btn can" style="width:100%;">👤 Войти / Регистрация</button></div>`;
    } else if (!room) {
      html += `<div class="lobby-card"><h4>➕ Создать комнату</h4>
        <div class="lobby-row"><input id="mp-name" class="lobby-input" maxlength="40" placeholder="Название комнаты" value="Комната ${esc(myName())}"></div>
        <div class="lobby-row"><select id="mp-map" class="lobby-select">${MAPS.map((m, i) => `<option value="${i}" ${unlocked.includes(m.id) ? "" : "disabled"}>${esc(m.name)}${unlocked.includes(m.id) ? "" : " — не куплена"}</option>`).join("")}</select></div>
        <div class="lobby-row"><select id="mp-bots" class="lobby-select"><option value="1">С ботами</option><option value="0">Без ботов</option></select></div>
        <div class="lobby-row"><select id="mp-access" class="lobby-select"><option value="open">Открытая: все могут войти</option><option value="pw">С паролем: войдут только с паролем</option></select></div>
        <div class="lobby-row"><input id="mp-newpw" class="lobby-input" maxlength="20" placeholder="Пароль (кинь другу)" style="display:none;"></div>
        <div class="lobby-row"><button id="mp-create" class="buy-btn can" style="width:100%;">Создать комнату</button></div></div>
      <div class="lobby-card"><h4>🔎 Комнаты <button id="mp-refresh" class="buy-btn can" style="float:right;padding:4px 10px;">Обновить</button></h4>
        <div class="lobby-row" style="margin-top:8px;"><input id="mp-search" class="lobby-input" maxlength="40" placeholder="Поиск по названию"></div>
        <div id="mp-rooms" style="margin-top:8px;display:flex;flex-direction:column;gap:6px;"></div>
        <p style="font-size:11px;color:#64748b;margin-top:6px;">🟢 — постоянный сервер с ботами • 🔒 — нужен пароль</p></div>
      <div class="lobby-card"><h4>🔑 Войти по коду</h4><div class="lobby-row"><input id="mp-code" class="lobby-input" placeholder="Код (5 символов)" maxlength="5" style="text-transform:uppercase;letter-spacing:2px;font-weight:800;"><button id="mp-join" class="buy-btn can" style="min-width:90px;">Войти</button></div></div>`;
    } else {
      const info = room.info || {};
      const pl = Object.entries(room.players || {}).sort((a, b) => (a[1].idx || 0) - (b[1].idx || 0));
      const m = MAPS.find(x => x.id === info.map) || MAPS[0];
      html += `<div class="lobby-card" style="border-color:#0284c7;"><h4>🏠 ${esc(info.name || "Комната")} · <span style="font-family:monospace;color:#0284c7;letter-spacing:3px;">${esc(room.code)}</span></h4>
        <div style="font-size:12px;color:#64748b;margin-top:4px;">${esc(m.name)} • ${info.bots ? "с ботами" : "без ботов"}${info.pw ? " • 🔒 с паролем" : ""}</div>
        <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">${pl.map(([uid, p]) => `<div class="server-item"><div style="font-weight:800;font-size:13px;">${(!info.persistent && info.host === uid) ? "👑 " : "🦍 "}${esc(p.name)}${uid === user.uid ? " (ты)" : ""}</div></div>`).join("")}</div>
        <div style="font-size:12px;color:#64748b;margin-top:8px;">Игроков: ${pl.length}/8 ${info.state === "playing" ? "• 🟢 матч идёт" : "• ожидание"}</div>
        <div class="lobby-row">${room.isHost ? `<button id="mp-start" class="buy-btn can" style="flex:1;background:#16a34a;">▶ ${info.state === "playing" ? "Вернуться в матч" : "Старт"}</button>` : `<button id="mp-start" class="buy-btn ${info.state === "playing" ? "can" : "cant"}" style="flex:1;">${info.state === "playing" ? "▶ Вернуться в матч" : "Ждём старта"}</button>`}
          <button id="mp-leave" class="buy-btn cant" style="flex:1;">Выйти</button></div></div>
      <div class="lobby-card"><h4>💬 Чат комнаты</h4><div id="mp-chat" style="height:150px;overflow:auto;font-size:13px;background:#f8fafc;border-radius:8px;padding:6px;margin:6px 0;"></div>
        <div style="display:flex;gap:4px;margin-bottom:6px;flex-wrap:wrap;">${["😀", "😂", "😎", "🔥", "👍", "😢", "🎮", "🦍"].map(e => `<button data-emo="${e}" class="buy-btn can" style="padding:3px 7px;">${e}</button>`).join("")}</div>
        <div class="lobby-row"><input id="mp-chat-in" class="lobby-input" maxlength="200" placeholder="Напиши сообщение"><button id="mp-chat-send" class="buy-btn can" style="min-width:90px;">Отправить</button></div></div>`;
    }
    if (user) html += `<div class="lobby-card"><h4>👥 Друзья</h4>
        <div class="lobby-row"><input id="mp-friend-in" class="lobby-input" maxlength="30" placeholder="Ник друга"><button id="mp-friend-add" class="buy-btn can" style="min-width:90px;">Добавить</button></div>
        <div id="mp-friends" style="margin-top:8px;display:flex;flex-direction:column;gap:6px;"></div>
        <p style="font-size:11px;color:#64748b;margin-top:6px;">Друг должен входить в игру хотя бы один раз, чтобы его нашли по нику.</p></div>`;
    html += `</div>`;
    box.innerHTML = html;
    Object.keys(keep).forEach(s => { const el = $(s, box); if (el && keep[s]) el.value = keep[s]; });
    if (focusId) { const el = document.getElementById(focusId); if (el && el.focus) el.focus(); }
    const q = s => $(s, box);
    if (q("#mp-login")) q("#mp-login").onclick = () => showAuth("login");
    if (q("#mp-create")) q("#mp-create").onclick = () => {
      const pw = q("#mp-access").value === "pw" ? (q("#mp-newpw").value || "").trim() : "";
      if (q("#mp-access").value === "pw" && pw.length < 2) return toast("Пароль минимум 2 символа", "#dc2626");
      q("#mp-create").disabled = true;
      createRoom(parseInt(q("#mp-map").value, 10), q("#mp-bots").value === "1", { name: (q("#mp-name").value || "").trim().slice(0, 40), pw })
        .catch(e => { toast("Ошибка: " + (e.message || e), "#dc2626"); renderNetTab(); });
    };
    if (q("#mp-access")) q("#mp-access").onchange = () => { q("#mp-newpw").style.display = q("#mp-access").value === "pw" ? "" : "none"; };
    if (q("#mp-join")) { q("#mp-join").onclick = () => joinRoom(q("#mp-code").value).catch(e => toast("Ошибка: " + (e.message || e), "#dc2626")); q("#mp-code").onkeydown = e => { if (e.key === "Enter") q("#mp-join").click(); }; }
    if (q("#mp-search")) q("#mp-search").oninput = renderRoomList;
    if (q("#mp-refresh")) q("#mp-refresh").onclick = loadRooms;
    if (q("#mp-friend-add")) q("#mp-friend-add").onclick = () => addFriend(q("#mp-friend-in").value).catch(e => toast("Ошибка: " + (e.message || e), "#dc2626"));
    if (q("#mp-friend-in")) q("#mp-friend-in").onkeydown = e => { if (e.key === "Enter") q("#mp-friend-add").click(); };
    if (q("#mp-leave")) q("#mp-leave").onclick = () => leaveRoom();
    if (q("#mp-start")) q("#mp-start").onclick = () => { if (!room) return; if (room.isHost) { if (room.info && room.info.state === "playing") launchMatch(); else startMatch(); } else if (room.info && room.info.state === "playing") launchMatch(); };
    if (q("#mp-chat-send")) {
      q("#mp-chat-send").onclick = () => { sendChat(q("#mp-chat-in").value); q("#mp-chat-in").value = ""; };
      q("#mp-chat-in").onkeydown = e => { if (e.key === "Enter") q("#mp-chat-send").click(); };
      box.querySelectorAll("[data-emo]").forEach(b => b.onclick = () => { const i = q("#mp-chat-in"); i.value += b.getAttribute("data-emo"); i.focus(); });
    }
    renderRoomList(); renderFriends(); renderChat();
    if (user && Date.now() - roomsAt > 4000 && !room) loadRooms();
  }
  function watchNetTab() {
    const box = $("#tab-content"); if (!box) return;
    new MutationObserver(() => { if (netActive() && !$("#mp-root", box)) renderNetTab(); }).observe(box, { childList: true });
    document.querySelectorAll(".tab-btn").forEach(b => b.addEventListener("click", () => setTimeout(() => { if (netActive() && !$("#mp-root")) renderNetTab(); }, 0)));
    if (netActive()) renderNetTab();
  }

  /* ---------------- старт ---------------- */
  function boot() {
    hookSave(); setPill(); watchNetTab();
    setInterval(() => { if (user && !liveOn) startLive(); }, 1000);
    setInterval(() => { if (user && netActive() && !room && Date.now() - roomsAt > 7000) loadRooms(); }, 8000);
    initFirebase().then(() => { setPill(); renderNetTab(); setTimeout(firstLaunchFlow, 1400); });
  }
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", () => setTimeout(boot, 0)); else setTimeout(boot, 0);

  g.VRToast = toast;
  g.VROnline = { get user() { return user; }, get room() { return room; }, get db() { return db; }, myName, roomRef, showAuth, createRoom, joinRoom, leaveRoom, sendChat, sync() { clearTimeout(pushT); pushSave(); return pullSave("focus"); }, get configured() { return configured; } };
})(window);
