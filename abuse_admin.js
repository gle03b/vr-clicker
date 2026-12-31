/* ==== ОКНО «АДМИН АБЬЮЗ» (только владелец базы) ====
   Кнопка появляется только у разработчика. Всё пишется в базу, а игроки получают это через abuse.js.
   Разделы: текст всем, эффекты, буст дохода, временные лимитки онлайн-игрокам, закрытие сезона. */
(function (g) {
  "use strict";

  let built = false, win = null, log = [];
  const O = () => g.VROnline;
  const TS = () => g.firebase.database.ServerValue.TIMESTAMP;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const MONTHS = ["январь", "февраль", "март", "апрель", "май", "июнь", "июль", "август", "сентябрь", "октябрь", "ноябрь", "декабрь"];

  function toast(msg) {
    const t = document.createElement("div");
    t.style.cssText = "position:fixed;left:50%;bottom:30px;transform:translateX(-50%);z-index:14000;background:#111827;color:#fff;padding:10px 16px;border-radius:12px;font-weight:700;font-size:14px;box-shadow:0 10px 30px rgba(0,0,0,.4);";
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }
  function note(line) {
    log.unshift(new Date().toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" }) + " · " + line);
    log = log.slice(0, 12);
    const el = win && win.querySelector("#abz-log");
    if (el) el.innerHTML = log.map(x => `<div style="font-size:12px;opacity:.85;margin-bottom:3px;">${esc(x)}</div>`).join("") || "<div style=\"font-size:12px;opacity:.6;\">Пока пусто.</div>";
  }
  function ready() { return O() && O().db && O().user; }
  function myName() { return (O() && O().myName && O().myName()) || "Администратор"; }
  function seasonId(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0"); }
  function eventRunning() { return !!(g.VREcon && g.VREcon.eventActive && g.VREcon.eventActive()); }

  /* ---------- действия ---------- */
  function sendText() {
    const text = win.querySelector("#abz-text").value.trim().slice(0, 300);
    const from = win.querySelector("#abz-from").value.trim().slice(0, 60) || myName();
    if (!text) return toast("Напиши текст");
    O().db.ref("abuse/msgs").push({ from, text, by: O().user.uid, t: TS() })
      .then(() => { note("Текст всем: «" + text.slice(0, 60) + "»"); win.querySelector("#abz-text").value = ""; toast("Отправлено всем"); })
      .catch(() => toast("Не получилось. Проверь правила базы"));
  }
  function sendFx() {
    const type = win.querySelector("#abz-fx").value;
    const minutes = Math.min(60, Math.max(1, Math.floor(Number(win.querySelector("#abz-fx-min").value)) || 10));
    const text = win.querySelector("#abz-fx-text").value.trim().slice(0, 200);
    const from = myName();
    const row = { type, text, from, by: O().user.uid, t: TS() };
    if (type === "timer") row.minutes = minutes;
    O().db.ref("abuse/fx").push(row)
      .then(() => { note("Эффект «" + type + (type === "timer" ? " " + minutes + " мин" : "") + "»"); toast("Эффект запущен"); })
      .catch(() => toast("Не получилось. Проверь правила базы"));
  }
  function startBoost() {
    const mult = Number(win.querySelector("#abz-boost-mult").value) || 1.5;
    const minutes = Math.min(240, Math.max(1, Math.floor(Number(win.querySelector("#abz-boost-min").value)) || 5));
    O().db.ref("abuse/boost").set({ mult, minutes, by: O().user.uid, t: TS() })
      .then(() => { note("Буст ×" + mult + " на " + minutes + " мин"); toast("Буст запущен"); })
      .catch(() => toast("Не получилось. Проверь правила базы"));
  }
  function stopBoost() {
    O().db.ref("abuse/boost").remove()
      .then(() => { note("Буст остановлен"); toast("Буст остановлен"); })
      .catch(() => toast("Не получилось"));
  }
  async function giveTimedHs() {
    const idx = Number(win.querySelector("#abz-hs").value);
    const hours = Math.min(72, Math.max(1, Math.floor(Number(win.querySelector("#abz-hs-h").value)) || 24));
    const H = g.VRShop && g.VRShop.HEADSETS || [];
    const name = H[idx] ? H[idx].name : "";
    if (!H[idx]) return toast("Выбери шлем");
    if (!confirm("Выдать «" + name + "» на " + hours + " ч всем, кто сейчас онлайн?")) return;
    try {
      const snap = await O().db.ref("online").once("value");
      const uids = []; snap.forEach(c => { uids.push(c.key); });
      for (const uid of uids) {
        await O().db.ref("admin_cmd/" + uid).push({ act: "timedHs", amt: idx, hours, name, by: O().user.uid, t: TS() });
      }
      note("Лимитка «" + name + "» на " + hours + " ч → онлайн: " + uids.length);
      toast("Выдано онлайн-игрокам: " + uids.length);
    } catch (e) { toast("Не получилось. Проверь правила базы"); }
  }
  async function closeSeason() {
    if (eventRunning()) return toast("Ивент ещё идёт. Сезон закрывай после 8 января");
    const id = win.querySelector("#abz-season").value.trim();
    if (!/^\d{4}-\d{2}$/.test(id)) return toast("Формат сезона: 2027-01");
    if (!confirm("Закрыть сезон " + id + "? Таблица обнулится, призы топ-10 выдадутся, прошлые неполученные призы сгорят.")) return;
    try {
      const db = O().db, me = O().user.uid;
      const ex = await db.ref("seasons/" + id).once("value");
      if (ex.exists()) return toast("Сезон " + id + " уже закрыт");
      const snap = await db.ref("leaderboard").orderByChild("money").limitToLast(60).once("value");
      let rows = []; snap.forEach(c => { const v = c.val() || {}; rows.push({ uid: c.key, name: String(v.name || "Игрок"), money: Number(v.money) || 0 }); });
      rows = rows.filter(r => r.uid !== me).sort((a, b) => b.money - a.money).slice(0, 10);
      await db.ref("seasons/" + id).set({ closedAt: TS(), by: me, top: rows });
      // старые призы сгорают: удаляем всё, что лежало в prizes
      const oldP = await db.ref("prizes").once("value");
      const oldKeys = []; oldP.forEach(c => { oldKeys.push(c.key); });
      for (const k of oldKeys) await db.ref("prizes/" + k).remove();
      for (let i = 0; i < rows.length; i++) {
        await db.ref("prizes/" + rows[i].uid).set(i === 0 ? { kind: "griss", season: id } : { kind: "champion", season: id });
      }
      const all = await db.ref("leaderboard").once("value");
      const keys = []; all.forEach(c => { keys.push(c.key); });
      for (const k of keys) await db.ref("leaderboard/" + k).remove();
      note("Сезон " + id + " закрыт: призы " + rows.length + ", таблица очищена");
      toast("Сезон " + id + " закрыт");
    } catch (e) { toast("Ошибка сезона: " + (e && e.message || "см. правила")); }
  }

  /* ---------- окно ---------- */
  function sect(title, body) {
    return `<div style="background:#0f172a;border-radius:12px;padding:10px;margin-bottom:10px;">
      <div style="font-weight:900;font-size:15px;margin-bottom:6px;">${title}</div>${body}</div>`;
  }
  const inp = (id, ph, extra) => `<input id="${id}" placeholder="${ph}" ${extra || ""} style="width:100%;box-sizing:border-box;border-radius:8px;border:none;padding:8px;margin-top:6px;">`;
  const btn = (id, label, col) => `<button id="${id}" style="width:100%;border:none;border-radius:10px;padding:9px;margin-top:6px;font-weight:800;background:${col || "#7c3aed"};color:#fff;cursor:pointer;">${label}</button>`;
  const sel = (id, opts) => `<select id="${id}" style="width:100%;box-sizing:border-box;border-radius:8px;border:none;padding:8px;margin-top:6px;">${opts}</select>`;

  function build() {
    if (win) return;
    const H = g.VRShop && g.VRShop.HEADSETS || [];
    const hsOpts = H.map((h, i) => `<option value="${i}">${esc(h.name)}</option>`).join("");
    win = document.createElement("div");
    win.id = "abz-win";
    win.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.8);z-index:13600;display:none;align-items:center;justify-content:center;padding:12px;font-family:system-ui,sans-serif;";
    win.innerHTML = `<div style="background:#111827;color:#fff;border-radius:18px;max-width:460px;width:100%;max-height:92vh;overflow:auto;padding:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><b style="font-size:19px;">🎛 Админ абьюз</b><button id="abz-close" style="border:none;background:#e2e8f0;border-radius:10px;padding:6px 12px;font-weight:800;cursor:pointer;">✕</button></div>
      ${sect("📢 Текст всем", `<div style="font-size:12px;opacity:.7;">Показывается сверху у всех игроков, на любом экране.</div>
        ${inp("abz-from", "от кого (по умолчанию твой ник)")}
        <textarea id="abz-text" maxlength="300" placeholder="Текст (до 300 знаков)" style="width:100%;box-sizing:border-box;border-radius:8px;border:none;padding:8px;margin-top:6px;min-height:60px;"></textarea>
        ${btn("abz-send", "Отправить всем", "#0284c7")}`)}
      ${sect("✨ Эффект", `<div style="font-size:12px;opacity:.7;">Молнии, салют, босс появился или таймер. Видят все на любом экране.</div>
        ${sel("abz-fx", `<option value="lightning">⚡ Молнии</option><option value="fireworks">🎆 Салют</option><option value="boss">🔥 Босс появился</option><option value="timer">⏱ Таймер с отсчётом до нуля</option>`)}
        ${inp("abz-fx-min", "минуты для таймера (1–60)", 'type="number" value="10" min="1" max="60"')}
        ${inp("abz-fx-text", "подпись (необязательно)")}
        ${btn("abz-fx-go", "Запустить эффект", "#c2410c")}`)}
      ${sect("⚡ Буст дохода", `<div style="font-size:12px;opacity:.7;">Усиливает клики и доход в секунду у всех. В баланс не переносится: после конца срока пропадает.</div>
        ${sel("abz-boost-mult", `<option value="1.5">×1.5</option><option value="2">×2</option><option value="3">×3</option><option value="5">×5</option>`)}
        ${inp("abz-boost-min", "минуты (1–240)", 'type="number" value="5" min="1" max="240"')}
        ${btn("abz-boost-go", "Запустить буст", "#7c3aed")}
        ${btn("abz-boost-stop", "Остановить буст", "#475569")}`)}
      ${sect("🎁 Временная лимитка онлайн", `<div style="font-size:12px;opacity:.7;">Выдаётся только тем, кто онлайн сейчас. Через срок шлем пропадает.</div>
        ${sel("abz-hs", hsOpts)}
        ${inp("abz-hs-h", "часов (1–72)", 'type="number" value="24" min="1" max="72"')}
        ${btn("abz-hs-go", "Выдать онлайн-игрокам", "#15803d")}`)}
      ${sect("🏁 Сезон", `<div style="font-size:12px;opacity:.7;">Таблица обнулится, призы: 1 место — GRISS VR, 2–10 — Champion Snow VR. Прошлые неполученные призы сгорят. <b style=\"color:#fcd34d;\">Не закрывай до 8 января: ивент идёт по таблице грисси.</b></div>
        ${inp("abz-season", "сезон (например 2027-01)", `value="${seasonId(new Date())}"`)}
        ${btn("abz-season-go", "Закрыть сезон и выдать призы", "#b91c1c")}`)}
      <div style="font-weight:900;font-size:14px;margin:6px 0;">Журнал (этой сессии)</div>
      <div id="abz-log" style="background:#0f172a;border-radius:10px;padding:8px;min-height:30px;"><div style="font-size:12px;opacity:.6;">Пока пусто.</div></div>
    </div>`;
    document.body.appendChild(win);
    win.querySelector("#abz-from").value = myName();
    win.addEventListener("click", e => { if (e.target === win) hide(); });
    win.querySelector("#abz-close").onclick = hide;
    win.querySelector("#abz-send").onclick = () => ready() && sendText();
    win.querySelector("#abz-fx-go").onclick = () => ready() && sendFx();
    win.querySelector("#abz-boost-go").onclick = () => ready() && startBoost();
    win.querySelector("#abz-boost-stop").onclick = () => ready() && stopBoost();
    win.querySelector("#abz-hs-go").onclick = () => ready() && giveTimedHs();
    win.querySelector("#abz-season-go").onclick = () => ready() && closeSeason();

    const btnEl = document.createElement("button");
    btnEl.id = "abz-open";
    btnEl.textContent = "🎛 Абьюз";
    btnEl.style.cssText = "position:fixed;right:10px;bottom:120px;z-index:13400;border:none;border-radius:12px;padding:9px 12px;font-weight:900;background:#7c3aed;color:#fff;cursor:pointer;box-shadow:0 6px 18px rgba(0,0,0,.35);";
    btnEl.onclick = show;
    document.body.appendChild(btnEl);
    built = true;
  }
  function show() { win.style.display = "flex"; }
  function hide() { win.style.display = "none"; }

  // кнопку показываем только владельцу базы
  function poll() {
    if (built) return;
    if (g.VRAdmin && g.VRAdmin.isDev && g.VRAdmin.isDev()) { build(); return; }
    setTimeout(poll, 2000);
  }
  setTimeout(poll, 2000);
  g.VRAbuseAdmin = { open: () => { if (built) show(); } };
})(window);
