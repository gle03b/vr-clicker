/* ==== ГОЛОСОВОЙ ЧАТ (WebRTC P2P, сигналинг через Firebase rooms/<code>/rtc) ==== */
(function (g) {
  "use strict";
  const ICE = { iceServers: [{ urls: ["stun:stun.l.google.com:19302", "stun:stun1.l.google.com:19302"] }] };
  const O = () => g.VROnline;
  let code = null, stream = null, micOn = false, peers = {}, refs = [], ui = null, panel = null, ptt = false, pttDown = false, lvlTimer = null;
  const uid = () => O() && O().user ? O().user.uid : null;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const vol = () => { try { const v = g.GameSettings && g.GameSettings.get ? g.GameSettings.get().voiceVol : 1; return v == null ? 1 : Number(v); } catch (e) { return 1; } };
  const toast = (m, c) => { try { if (g.ForestOverhaul && g.ForestOverhaul.active) g.ForestOverhaul.mpToast(m); else if (g.VRToast) g.VRToast(m, c); else console.log(m); } catch (e) {} };
  const supported = () => !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && g.RTCPeerConnection);

  /* ---------- UI ---------- */
  function ensureUI() {
    if (ui) return;
    ui = document.createElement("div");
    ui.id = "vc-ui";
    ui.style.cssText = "position:fixed;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:11000;display:none;flex-direction:column;align-items:flex-end;gap:6px;font-family:system-ui,sans-serif;";
    ui.innerHTML = `<div id="vc-panel" style="display:none;background:rgba(15,23,42,.9);color:#fff;border-radius:14px;padding:8px 10px;font-size:12px;min-width:150px;box-shadow:0 8px 24px rgba(0,0,0,.35);"></div>
      <button id="vc-btn" style="border:none;border-radius:999px;padding:12px 16px;font:900 14px system-ui;cursor:pointer;background:#334155;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.35);display:flex;align-items:center;gap:8px;touch-action:none;">🎙 Микрофон: ВЫКЛ</button>`;
    document.body.appendChild(ui);
    panel = ui.querySelector("#vc-panel");
    const btn = ui.querySelector("#vc-btn");
    btn.addEventListener("click", () => toggleMic());
    btn.addEventListener("contextmenu", e => { e.preventDefault(); panel.style.display = panel.style.display === "none" ? "block" : "none"; });
    // PTT: удерживай V на ПК
    g.addEventListener("keydown", e => { if (e.code === "KeyV" && !e.repeat && code && !isTyping(e)) { pttDown = true; if (!micOn) { ptt = true; toggleMic(true); } } });
    g.addEventListener("keyup", e => { if (e.code === "KeyV" && pttDown) { pttDown = false; if (ptt) { ptt = false; toggleMic(false); } } });
    g.addEventListener("gamesettingschange", applyVolume);
  }
  const isTyping = e => e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  function refreshUI() {
    ensureUI();
    // плавающую кнопку убрали: микрофон теперь в меню «Чат и голос» (chatpanel.js)
    ui.style.display = "none";
    const btn = ui.querySelector("#vc-btn");
    const inArena = !!(g.ForestOverhaul && g.ForestOverhaul.active);
    // в 3D-арене кнопка справа сверху (под паузой), чтобы не мешать кнопкам прыжка/тега; в меню — справа снизу
    if (inArena) { ui.style.bottom = "auto"; ui.style.top = "116px"; ui.style.alignItems = "flex-end"; btn.style.padding = "9px 12px"; btn.style.fontSize = "13px"; }
    else { ui.style.top = "auto"; ui.style.bottom = "max(12px,env(safe-area-inset-bottom))"; btn.style.padding = "12px 16px"; btn.style.fontSize = "14px"; }
    btn.textContent = inArena ? (micOn ? "🎙 ВКЛ" : "🎙 ВЫКЛ") : (micOn ? "🎙 Микрофон: ВКЛ" : "🎙 Микрофон: ВЫКЛ");
    btn.style.background = micOn ? "linear-gradient(135deg,#16a34a,#15803d)" : "#334155";
    const ids = Object.keys(peers);
    const pl = O() && O().room ? O().room.players : {};
    panel.innerHTML = `<div style="font-weight:900;margin-bottom:4px;">🎧 Голосовой чат</div>` +
      (ids.length ? ids.map(id => `<div style="display:flex;gap:6px;align-items:center;"><span id="vc-sp-${id}" style="width:8px;height:8px;border-radius:50%;background:${peers[id].state === "connected" ? "#22c55e" : "#f59e0b"};display:inline-block;"></span>${esc((pl[id] && pl[id].name) || "игрок")}${peers[id].talking ? " 🔊" : ""}</div>`).join("") : `<div style="color:#94a3b8;">Пока никого в комнате</div>`) +
      `<div style="color:#94a3b8;margin-top:6px;font-size:11px;">ПК: удерживай <b>V</b> (push-to-talk)<br>ПКМ по кнопке — список</div>`;
    panel.style.display = ids.length || panel.style.display === "block" ? "block" : "none";
    g.dispatchEvent(new Event("vrvoicechange"));
  }

  /* ---------- микрофон ---------- */
  async function getMic() {
    if (stream) return stream;
    stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true }, video: false });
    stream.getAudioTracks().forEach(t => t.enabled = false);
    // добавить дорожку во все существующие соединения
    for (const id in peers) { const pc = peers[id].pc; if (!pc.getSenders().some(s => s.track && s.track.kind === "audio")) { stream.getTracks().forEach(t => pc.addTrack(t, stream)); } }
    try { if (g.VRAch) g.VRAch.inc("voice"); } catch (e) {}
    return stream;
  }
  async function toggleMic(force) {
    if (!code) return;
    if (!supported()) { toast("Голосовой чат не поддерживается этим устройством/браузером", "#dc2626"); return; }
    const want = force == null ? !micOn : !!force;
    if (want) {
      try { await getMic(); } catch (e) { toast("Нет доступа к микрофону: " + (e.name === "NotAllowedError" ? "разреши доступ в настройках" : (e.message || e)), "#dc2626"); return; }
      stream.getAudioTracks().forEach(t => t.enabled = true); micOn = true;
      try { if (g.VRSound) g.VRSound.play("open"); } catch (e) {}
    } else { if (stream) stream.getAudioTracks().forEach(t => t.enabled = false); micOn = false; }
    try { if (code && uid()) O().roomRef(code).child("voice/" + uid()).set(micOn); } catch (e) {}
    refreshUI();
  }

  /* ---------- сигналинг ---------- */
  const sigRef = (to, from) => O().roomRef(code).child("rtc/" + to + "/" + from);
  function send(to, msg) { try { sigRef(to, uid()).push(Object.assign({ t: Date.now() }, msg)); } catch (e) {} }

  function peerFor(id, create) {
    if (peers[id]) return peers[id];
    if (!create) return null;
    const pc = new RTCPeerConnection(ICE);
    const P = peers[id] = { pc, state: "new", audio: null, talking: false, queue: [], makingOffer: false, polite: uid() > id, sigAt: Date.now(), created: Date.now(), connAt: Date.now() };
    pc.onsignalingstatechange = () => { P.sigAt = Date.now(); };
    pc.onicecandidate = e => { if (e.candidate) send(id, { type: "ice", cand: JSON.stringify(e.candidate) }); };
    pc.ontrack = e => {
      let a = P.audio; if (!a) { a = P.audio = document.createElement("audio"); a.autoplay = true; a.playsInline = true; a.style.display = "none"; document.body.appendChild(a); }
      a.srcObject = e.streams[0] || new MediaStream([e.track]); a.volume = vol(); a.play().catch(() => {});
      watchLevel(P, a.srcObject);
    };
    pc.onconnectionstatechange = () => {
      P.state = pc.connectionState; P.connAt = Date.now();
      // временный обрыв: даём 4 сек на самовосстановление, потом перезапускаем ICE
      if (pc.connectionState === "disconnected") {
        clearTimeout(P.dt); P.dt = setTimeout(() => { if (peers[id] === P && pc.connectionState === "disconnected") { try { pc.restartIce(); } catch (e) {} } }, 4000);
      }
      // соединение умерло: пересоздаём его (если игрок всё ещё в комнате)
      if (pc.connectionState === "failed") { try { pc.restartIce(); } catch (e) {} setTimeout(() => { if (peers[id] === P && (pc.connectionState === "failed" || pc.connectionState === "closed")) rebuildPeer(id); }, 2000); }
      refreshUI();
    };
    pc.onnegotiationneeded = async () => {
      try { P.makingOffer = true; await pc.setLocalDescription(); send(id, { type: "offer", sdp: JSON.stringify(pc.localDescription) }); }
      catch (e) { console.warn("vc offer", e); } finally { P.makingOffer = false; }
    };
    // всегда готовы принимать звук, даже без микрофона
    try { pc.addTransceiver("audio", { direction: stream ? "sendrecv" : "recvonly" }); } catch (e) {}
    if (stream) stream.getTracks().forEach(t => pc.addTrack(t, stream));
    return P;
  }

  async function onSignal(from, m) {
    if (!m || !m.type) return;
    const P = peerFor(from, true), pc = P.pc;
    try {
      if (m.type === "offer" || m.type === "answer") {
        const desc = JSON.parse(m.sdp);
        const collision = desc.type === "offer" && (P.makingOffer || pc.signalingState !== "stable");
        if (collision && !P.polite) return; // невежливый игнорирует встречный оффер
        await pc.setRemoteDescription(desc);
        if (desc.type === "offer") { await pc.setLocalDescription(); send(from, { type: "answer", sdp: JSON.stringify(pc.localDescription) }); }
        while (P.queue.length) { const c = P.queue.shift(); try { await pc.addIceCandidate(c); } catch (e) {} }
      } else if (m.type === "ice") {
        const c = JSON.parse(m.cand);
        if (pc.remoteDescription) { try { await pc.addIceCandidate(c); } catch (e) {} } else P.queue.push(c);
      }
    } catch (e) { console.warn("vc signal", e); }
  }

  function connectTo(id) {
    if (!uid() || id === uid() || peers[id]) return;
    // инициатор — тот, у кого uid меньше (чтобы оба не слали офферы одновременно)
    if (uid() < id) { peerFor(id, true); } else { peerFor(id, true); /* ждём оффер, транссивер уже готов */ }
    refreshUI();
  }
  function rebuildPeer(id) {
    dropPeer(id);
    const r = O().room;
    if (code && r && r.players && r.players[id]) connectTo(id);
  }
  function dropPeer(id) { const P = peers[id]; if (!P) return; try { P.pc.close(); } catch (e) {} if (P.audio) { try { P.audio.srcObject = null; P.audio.remove(); } catch (e) {} } delete peers[id]; refreshUI(); }

  function watchLevel(P, ms) {
    try {
      const AC = g.AudioContext || g.webkitAudioContext; if (!AC) return;
      if (!g.__vcAC) g.__vcAC = new AC();
      const ac = g.__vcAC, src = ac.createMediaStreamSource(ms), an = ac.createAnalyser(); an.fftSize = 256; src.connect(an);
      P.an = an; P.buf = new Uint8Array(an.frequencyBinCount);
      if (!lvlTimer) lvlTimer = setInterval(() => {
        let ch = false;
        for (const id in peers) { const Q = peers[id]; if (!Q.an) continue; Q.an.getByteFrequencyData(Q.buf); let s = 0; for (let i = 0; i < Q.buf.length; i++) s += Q.buf[i]; const talking = s / Q.buf.length > 12; if (talking !== Q.talking) { Q.talking = talking; ch = true; } }
        if (ch) refreshUI();
      }, 250);
    } catch (e) {}
  }
  function applyVolume() { const v = vol(); for (const id in peers) if (peers[id].audio) peers[id].audio.volume = v; }

  /* ---------- вход/выход из комнаты ---------- */
  function join(c) {
    leave();
    code = c; if (!uid()) return;
    const R = O().roomRef(code);
    const inbox = R.child("rtc/" + uid());
    // НЕ чистим inbox при входе: иначе стираем предложения, которые пришли раньше нас (гонка → зависание)
    const fn = s => { const from = s.key; const msgs = s.val() || {}; Object.keys(msgs).sort((a, b) => (msgs[a].t || 0) - (msgs[b].t || 0)).forEach(k => { onSignal(from, msgs[k]); s.ref.child(k).remove().catch(() => {}); }); };
    inbox.on("child_added", fn); inbox.on("child_changed", fn); refs.push([inbox, "child_added", fn], [inbox, "child_changed", fn]);
    // после любого переподключения заново регистрируем свой голосовой узел
    const vpresence = () => { try { inbox.onDisconnect().remove(); R.child("voice/" + uid()).onDisconnect().remove(); R.child("voice/" + uid()).set(micOn).catch(() => {}); } catch (e) {} };
    const connRef = O().db.ref(".info/connected"); const connFn = s => { if (s.val() === true && code) vpresence(); };
    connRef.on("value", connFn); refs.push([connRef, "value", connFn]);
    syncPlayers(O().room ? O().room.players : {});
    refreshUI();
    setTimeout(() => toast("🎙 Голосовой чат доступен: кнопка микрофона справа внизу" + (matchMedia("(pointer:coarse)").matches ? "" : " или держи V"), "#0284c7"), 800);
  }
  function syncPlayers(players) {
    if (!code) return;
    const ids = Object.keys(players || {}).filter(id => id !== uid());
    ids.forEach(connectTo);
    Object.keys(peers).forEach(id => { if (!ids.includes(id)) dropPeer(id); });
    refreshUI();
  }
  function leave() {
    refs.forEach(([r, ev, fn]) => { try { r.off(ev, fn); } catch (e) {} }); refs = [];
    Object.keys(peers).forEach(dropPeer);
    if (code && uid()) { try { O().roomRef(code).child("rtc/" + uid()).remove(); O().roomRef(code).child("voice/" + uid()).remove(); } catch (e) {} }
    code = null; micOn = false; ptt = false;
    if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; }
    refreshUI();
  }

  // страховка: раз в 10 сек пересоздаём зависшие соединения
  setInterval(() => {
    if (!code) return;
    for (const id of Object.keys(peers)) {
      const P = peers[id]; if (!P) continue;
      const st = P.pc.connectionState;
      // переговоры зависли (ждём ответа дольше 8 сек) или соединение умерло — пересоздаём
      const stuck = (P.pc.signalingState !== "stable" && Date.now() - (P.sigAt || 0) > 8000) ||
                    ((st === "new" || st === "connecting") && Date.now() - (P.connAt || P.created || 0) > 15000);
      if (st === "failed" || st === "closed" || stuck) rebuildPeer(id);
    }
  }, 10000);

  let lastArena = null;
  setInterval(() => { if (!code) return; const a = !!(g.ForestOverhaul && g.ForestOverhaul.active); if (a !== lastArena) { lastArena = a; refreshUI(); } }, 700);
  g.addEventListener("vrroomchange", e => { const d = e.detail; if (d && d.code) join(d.code); else leave(); });
  g.addEventListener("vrroomplayers", e => { if (e.detail && e.detail.code === code) syncPlayers(e.detail.players); });
  g.VRVoice = { toggleMic, get on() { return micOn; }, get peers() { return Object.keys(peers); }, supported };
})(window);
