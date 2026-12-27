/* ==== ЧАТ И ГОЛОС: кнопка слева, меню с микрофоном и чатом комнаты ==== */
(function (g) {
  "use strict";
  const O = () => g.VROnline;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = id => document.getElementById(id);
  const inArena = () => !!(g.ForestOverhaul && g.ForestOverhaul.active);
  const inRoom = () => !!(O() && O().room && O().room.code);
  const isTyping = e => e.target && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName);
  let btn = null, menu = null, open = false;

  function build() {
    if (btn) return;
    btn = document.createElement("button");
    btn.id = "vc-menu-btn";
    btn.textContent = "💬 Чат и голос";
    btn.style.cssText = "position:fixed;left:12px;z-index:11000;display:none;border:none;border-radius:999px;padding:9px 14px;font:900 13px system-ui,sans-serif;cursor:pointer;background:#0ea5e9;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.35);touch-action:manipulation;";
    menu = document.createElement("div");
    menu.id = "vc-menu";
    menu.style.cssText = "position:fixed;left:12px;z-index:11001;display:none;width:300px;max-width:calc(100vw - 24px);flex-direction:column;gap:8px;background:rgba(15,23,42,.95);color:#fff;border-radius:14px;padding:10px;font:13px system-ui,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45);overflow:auto;";
    menu.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <b id="vcm-title" style="font-size:14px;"></b>
        <button id="vcm-close" style="border:none;border-radius:8px;padding:4px 9px;background:#334155;color:#fff;cursor:pointer;font:900 13px system-ui;">✕</button>
      </div>
      <button id="vcm-mic" style="border:none;border-radius:10px;padding:10px;background:#334155;color:#fff;cursor:pointer;font:900 14px system-ui;"></button>
      <div id="vcm-voice" style="font-size:12px;color:#cbd5e1;"></div>
      <div id="vcm-chat" style="height:220px;overflow:auto;background:rgba(2,6,23,.6);border-radius:10px;padding:6px;font-size:13px;line-height:1.35;"></div>
      <div style="display:flex;gap:6px;">
        <input id="vcm-in" maxlength="200" placeholder="Написать..." style="flex:1;min-width:0;border-radius:10px;border:none;padding:8px;font:13px system-ui,sans-serif;">
        <button id="vcm-send" style="border:none;border-radius:10px;padding:8px 12px;background:#0ea5e9;color:#fff;cursor:pointer;font:900 13px system-ui;">➤</button>
      </div>
      <div style="font-size:11px;color:#94a3b8;">ПК: держи V, чтобы говорить. Клавиша C — открыть или закрыть.</div>`;
    document.body.appendChild(btn);
    document.body.appendChild(menu);

    btn.addEventListener("click", () => setOpen(!open));
    $("vcm-close").addEventListener("click", () => setOpen(false));
    $("vcm-mic").addEventListener("click", () => { try { g.VRVoice && g.VRVoice.toggleMic(); } catch (e) {} });
    $("vcm-send").addEventListener("click", send);
    const inp = $("vcm-in");
    inp.addEventListener("keydown", e => {
      if (e.key === "Enter") { e.preventDefault(); send(); }
      else if (e.key === "Escape") { e.preventDefault(); setOpen(false); }
    });
    g.addEventListener("keydown", e => {
      if (e.code === "KeyC" && !e.repeat && !isTyping(e)) { e.preventDefault(); setOpen(!open); }
    });
    g.addEventListener("vrchatupdate", () => { if (open) render(); });
    g.addEventListener("vrvoicechange", () => { if (open) render(); });
    g.addEventListener("vrroomchange", () => setTimeout(refresh, 0));
  }

  function placeFor() {
    const a = inArena();
    btn.style.top = a ? "116px" : "auto";
    btn.style.bottom = a ? "auto" : "64px";
    menu.style.top = a ? "160px" : "auto";
    menu.style.bottom = a ? "auto" : "110px";
    menu.style.maxHeight = a ? "calc(100vh - 180px)" : "calc(100vh - 130px)";
  }

  function setOpen(v) {
    build();
    if (!inRoom()) v = false;
    open = !!v;
    menu.style.display = open ? "flex" : "none";
    if (open) {
      // в арене отпускаем мышь, чтобы нажималась панель; меню паузы не открываем
      try { if (inArena() && g.ForestOverhaul && g.ForestOverhaul.releaseMouse) g.ForestOverhaul.releaseMouse(); } catch (e) {}
      render();
    }
  }

  function send() {
    const i = $("vcm-in"); if (!i) return;
    const t = String(i.value || "").trim();
    if (!t) return;
    try { O().sendChat(t); } catch (e) {}
    i.value = "";
  }

  function render() {
    if (!menu || !inRoom()) return;
    const r = O().room;
    $("vcm-title").textContent = "Чат и голос · " + r.code;
    const on = !!(g.VRVoice && g.VRVoice.on);
    const mic = $("vcm-mic");
    mic.textContent = on ? "🎙 Микрофон: ВКЛ" : "🎙 Микрофон: ВЫКЛ";
    mic.style.background = on ? "linear-gradient(135deg,#16a34a,#15803d)" : "#334155";
    const ids = (g.VRVoice && g.VRVoice.peers) || [];
    const pl = r.players || {};
    const names = ids.map(id => esc((pl[id] && pl[id].name) || "игрок"));
    if (on) names.unshift("<b>ты</b>");
    $("vcm-voice").innerHTML = names.length ? "В голосе: " + names.join(", ") : "В голосе пока никого";
    const msgs = Object.entries(r.chat || {}).sort((a, b) => (a[0] < b[0] ? -1 : 1)).slice(-40);
    const box = $("vcm-chat");
    const atBottom = box.scrollHeight - box.scrollTop - box.clientHeight < 40;
    box.innerHTML = msgs.map(([k, m]) => `<div><b style="color:#7dd3fc;">${esc(m.n)}:</b> ${esc(m.t)}</div>`).join("") ||
      '<div style="color:#94a3b8;">Пока тихо. Напиши первым!</div>';
    if (atBottom || msgs.length <= 3) box.scrollTop = box.scrollHeight;
  }

  function refresh() {
    build();
    const r = inRoom();
    btn.style.display = r ? "block" : "none";
    placeFor();
    if (!r && open) setOpen(false);
  }

  setInterval(refresh, 700);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh);
  else refresh();
  g.VRChatPanel = { open: () => setOpen(true), close: () => setOpen(false), toggle: () => setOpen(!open) };
})(window);
