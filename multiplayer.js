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
      return d.money + hs * 2000 + cs * 3000 + mp * 1e6 + up * 1500 + (d.totalGTagTags || 0) * 50 + (d.gtagTagLevel || 1) * 5000;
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
  function pushSave() {
    if (!user || !db) return; const raw = localRaw(); if (!raw || raw === lastPushed) return;
    lastPushed = raw;
    saveRef().set({ raw, score: scoreSave(raw), t: g.firebase.database.ServerValue.TIMESTAMP, dev: deviceId }).then(() => setPill(), () => {});
  }
  async function pullSave(reason) {
    if (!user || !db) return;
    try {
      const snap = await saveRef().once("value"); const c = snap.val();
      const lr = localRaw(), ls = scoreSave(lr || "");
      if (c && c.raw && (c.dev !== deviceId || reason === "login")) {
        const cs = typeof c.score === "number" ? c.score : scoreSave(c.raw);
        if (cs >= ls && c.raw !== lr) {
          applyingCloud = true;
          try { localStorage.setItem(SAVE_KEY, c.raw); } catch (e) {}
          try { if (typeof g.loadGame === "function") g.loadGame(); if (typeof g.updateUI === "function") g.updateUI(); } catch (e) {}
          applyingCloud = false; lastPushed = c.raw;
          toast("☁ Прогресс загружен из аккаунта " + myName(), "#16a34a");
          return;
        }
      }
      if (lr && (!c || !c.raw || scoreSave(c.raw) < ls)) { lastPushed = null; pushSave(); }
    } catch (e) { console.warn("[online] pull", e); }
  }
  function hookSave() {
    const orig = g.saveGame;
    g.saveGame = function () { const r = typeof orig === "function" ? orig.apply(this, arguments) : undefined; schedulePush(); return r; };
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
    if (user) { lastPushed = null; pullSave("login"); if (authEl) { authEl.remove(); authEl = null; } }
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

  async function createRoom(mapIdx, bots) {
    if (!user) return toast("Сначала войди в аккаунт", "#dc2626");
    const m = MAPS[mapIdx] || MAPS[0];
    const code = genCode();
    const info = { host: user.uid, hostName: myName(), map: m.id, bots: !!bots, state: "lobby", created: g.firebase.database.ServerValue.TIMESTAMP };
    await roomRef(code).child("info").set(info);
    await enterRoom(code, true);
  }
  async function joinRoom(code) {
    if (!user) return toast("Сначала войди в аккаунт", "#dc2626");
    code = String(code || "").trim().toUpperCase();
    if (code.length !== 5) return toast("Код комнаты — 5 символов", "#dc2626");
    const snap = await roomRef(code).child("info").once("value");
    if (!snap.val()) return toast("Комната " + code + " не найдена", "#dc2626");
    const pl = (await roomRef(code).child("players").once("value")).val() || {};
    if (Object.keys(pl).length >= 8 && !pl[user.uid]) return toast("Комната заполнена (8/8)", "#dc2626");
    await enterRoom(code, snap.val().host === user.uid);
  }
  async function enterRoom(code, isHost) {
    if (room) await leaveRoom(true);
    const R = roomRef(code);
    const pl = (await R.child("players").once("value")).val() || {};
    const used = Object.values(pl).map(p => p.idx); let idx = 0; while (used.includes(idx)) idx++;
    room = { code, isHost, info: null, players: {}, refs: [], idx, joinedAt: Date.now(), inGame: false };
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
      if (info.state === "playing" && !room.inGame) launchMatch();
      if (info.state !== "playing" && room.inGame && !room.isHost) { room.inGame = false; try { FO().stop(); } catch (e) {} toast("Хост завершил матч"); }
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
    toast(isHost ? "Комната " + code + " создана. Скажи код друзьям!" : "Вы в комнате " + code, "#16a34a");
    renderNetTab();
    emit("vrroomchange", { code, isHost });
  }
  function emit(n, d) { try { g.dispatchEvent(new CustomEvent(n, { detail: d })); } catch (e) {} }
  async function leaveRoom(silent, closed) {
    if (!room) return; const r = room; room = null;
    r.refs.forEach(([ref, ev, fn]) => { try { ref.off(ev, fn); } catch (e) {} });
    try { if (r.inGame && FO()) { r.inGame = false; FO().mpBind(null); FO().stop(); } } catch (e) {}
    try {
      if (!closed) { if (r.isHost) await roomRef(r.code).remove(); else { await roomRef(r.code).child("players/" + user.uid).remove(); await roomRef(r.code).child("pos/" + user.uid).remove(); } }
    } catch (e) {}
    if (!silent) toast("Вы покинули комнату");
    renderNetTab();
    emit("vrroomchange", null);
  }
  async function startMatch() { if (!room || !room.isHost) return; await roomRef(room.code).child("info").update({ state: "playing", startedAt: g.firebase.database.ServerValue.TIMESTAMP }); }
  async function endMatchForAll() { if (!room || !room.isHost) return; try { await roomRef(room.code).child("info").update({ state: "lobby" }); await roomRef(room.code).child("pos").remove(); await roomRef(room.code).child("bots").remove(); } catch (e) {} }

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

  /* ---------------- Вкладка «Сеть» ---------------- */
  function netActive() { const b = $(".tab-btn.active"); return b && b.getAttribute("data-tab") === "network"; }
  function renderNetTab() {
    const box = $("#tab-content"); if (!box || !netActive()) return;
    const unlocked = (g.gameState && Array.isArray(g.gameState.unlockedMaps)) ? g.gameState.unlockedMaps : ["forest_easy"];
    let html = `<div class="lobby-box" id="mp-root">`;
    if (!configured || !sdkOk) {
      html += `<div class="lobby-card"><h4>🌐 Игра с друзьями</h4><p style="font-size:13px;color:#64748b;margin-top:6px;">Онлайн-сервис не настроен (нет файла firebase_config.js).</p></div>`;
    } else if (!user) {
      html += `<div class="lobby-card"><h4>🌐 Игра с друзьями</h4><p style="font-size:13px;color:#64748b;margin:6px 0 10px;">Чтобы играть с друзьями, войди в аккаунт.</p><button id="mp-login" class="buy-btn can" style="width:100%;">👤 Войти / Регистрация</button></div>`;
    } else if (!room) {
      html += `<div class="lobby-card"><h4>➕ Создать комнату</h4>
        <div class="lobby-row"><select id="mp-map" class="lobby-select">${MAPS.map((m, i) => `<option value="${i}" ${unlocked.includes(m.id) ? "" : "disabled"}>${esc(m.name)}${unlocked.includes(m.id) ? "" : " — не куплена"}</option>`).join("")}</select></div>
        <div class="lobby-row"><select id="mp-bots" class="lobby-select"><option value="1">С ботами (вместе ловим ботов и друг друга)</option><option value="0">Без ботов (только игроки)</option></select></div>
        <div class="lobby-row"><button id="mp-create" class="buy-btn can" style="width:100%;">Создать комнату</button></div></div>
        <div class="lobby-card"><h4>🔑 Войти по коду</h4><div class="lobby-row"><input id="mp-code" class="lobby-input" placeholder="Код комнаты (5 символов)" maxlength="5" style="text-transform:uppercase;letter-spacing:2px;font-weight:800;"><button id="mp-join" class="buy-btn can" style="min-width:90px;">Войти</button></div>
        <p style="font-size:12px;color:#64748b;margin-top:8px;">Друг создаёт комнату и говорит тебе код. До 8 игроков. Все видят друг друга в 3D и могут тегать.</p></div>`;
    } else {
      const pl = Object.entries(room.players).sort((a, b) => (a[1].idx || 0) - (b[1].idx || 0));
      const m = MAPS.find(x => x.id === (room.info && room.info.map)) || MAPS[0];
      html += `<div class="lobby-card" style="border-color:#0284c7;"><h4>🏠 Комната <span style="font-size:22px;letter-spacing:3px;color:#0284c7;font-family:monospace;">${esc(room.code)}</span></h4>
        <div style="font-size:12px;color:#64748b;margin-top:4px;">${esc(m.name)} • ${room.info && room.info.bots ? "с ботами" : "без ботов"} • хост: ${esc(room.info ? room.info.hostName : "")}</div>
        <div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">${pl.map(([uid, p]) => `<div class="server-item"><div style="font-weight:800;font-size:13px;">${room.info && room.info.host === uid ? "👑 " : "🦍 "}${esc(p.name)}${uid === user.uid ? " (ты)" : ""}</div><div style="font-size:11px;color:#64748b;">${room.inGame ? "" : ""}</div></div>`).join("")}</div>
        <div style="font-size:12px;color:#64748b;margin-top:8px;">Игроков: ${pl.length}/8 ${room.info && room.info.state === "playing" ? "• 🟢 матч идёт" : "• ожидание"}</div>
        <div class="lobby-row">${room.isHost ? `<button id="mp-start" class="buy-btn can" style="flex:1;background:#16a34a;">▶ ${room.info && room.info.state === "playing" ? "Вернуться в матч" : "Старт"}</button>` : `<button id="mp-start" class="buy-btn ${room.info && room.info.state === "playing" ? "can" : "cant"}" style="flex:1;">${room.info && room.info.state === "playing" ? "▶ Войти в матч" : "Ждём старта хоста…"}</button>`}<button id="mp-leave" class="buy-btn cant" style="background:#fee2e2;color:#dc2626;cursor:pointer;">Выйти</button></div></div>`;
    }
    html += `</div>`;
    box.innerHTML = html;
    const q = s => $(s, box);
    if (q("#mp-login")) q("#mp-login").onclick = () => showAuth("login");
    if (q("#mp-create")) q("#mp-create").onclick = () => { q("#mp-create").disabled = true; createRoom(parseInt(q("#mp-map").value, 10), q("#mp-bots").value === "1").catch(e => { toast("Ошибка: " + (e.message || e), "#dc2626"); renderNetTab(); }); };
    if (q("#mp-join")) { q("#mp-join").onclick = () => joinRoom(q("#mp-code").value).catch(e => toast("Ошибка: " + (e.message || e), "#dc2626")); q("#mp-code").onkeydown = e => { if (e.key === "Enter") q("#mp-join").click(); }; }
    if (q("#mp-leave")) q("#mp-leave").onclick = () => leaveRoom();
    if (q("#mp-start")) q("#mp-start").onclick = () => { if (!room) return; if (room.isHost) { if (room.info && room.info.state === "playing") launchMatch(); else startMatch(); } else if (room.info && room.info.state === "playing") launchMatch(); };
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
    initFirebase().then(() => { setPill(); renderNetTab(); setTimeout(firstLaunchFlow, 1400); });
  }
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", () => setTimeout(boot, 0)); else setTimeout(boot, 0);

  g.VRToast = toast;
  g.VROnline = { get user() { return user; }, get room() { return room; }, get db() { return db; }, myName, roomRef, showAuth, createRoom, joinRoom, leaveRoom, sync() { clearTimeout(pushT); pushSave(); return pullSave("focus"); }, get configured() { return configured; } };
})(window);
