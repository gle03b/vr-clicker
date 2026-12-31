/* ==== АДМИН-ПАНЕЛЬ (только для разработчиков из базы dev), БАНЫ ==== */
(function (g) {
  "use strict";
  const O = () => g.VROnline;
  const S = () => g.gameState;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => (typeof g.formatNumber === "function" ? g.formatNumber(n) : String(Math.round(n)));
  const TS = () => g.firebase.database.ServerValue.TIMESTAMP;
  const HEADS = () => (g.VRShop && g.VRShop.HEADSETS) || [];
  const UPS = () => (g.VRShop && g.VRShop.UPGRADES) || [];
  // множители: как суффиксы в самой игре (K, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc) + русские слова
  const MULT = { "": 1, k: 1e3, тыс: 1e3, m: 1e6, млн: 1e6, b: 1e9, млрд: 1e9, t: 1e12, трлн: 1e12,
    qa: 1e15, квадрлн: 1e15, квадриллион: 1e15, qi: 1e18, квинтлн: 1e18, квинтиллион: 1e18,
    sx: 1e21, секстлн: 1e21, sp: 1e24, септлн: 1e24, oc: 1e27, октлн: 1e27, no: 1e30, нонлн: 1e30, dc: 1e33, дец: 1e33 };
  const PRESETS = [["— выбрать готовую сумму —", ""], ["1 млн (1M)", "1M"], ["1 млрд (1B)", "1B"], ["1 трлн (1T)", "1T"],
    ["1 квадриллион (1Qa)", "1Qa"], ["1 квинтиллион (1Qi)", "1Qi"], ["1 секстиллион (1Sx)", "1Sx"]];
  function parseAmt(str) {
    const m = String(str || "").trim().toLowerCase().replace(",", ".").replace(/\s+/g, "").match(/^(\d+(?:\.\d+)?)([a-zа-яё]*)$/);
    if (!m || !Object.prototype.hasOwnProperty.call(MULT, m[2])) return 0;
    const v = Math.floor(Number(m[1]) * MULT[m[2]]);
    return Number.isFinite(v) && v > 0 ? v : 0;
  }
  let me = null, isDevMe = false, cmdRef = null, selected = null, players = [], lastLoad = 0;
  let flags = {}, flagsRef = null, view = "players";

  function toast(msg) {
    const t = document.createElement("div");
    t.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:9px 16px;border-radius:12px;font:700 14px system-ui,sans-serif;z-index:14000;box-shadow:0 8px 24px rgba(0,0,0,.35);";
    t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }

  /* ---------- 1. применить команду от разработчика (у любого игрока) ---------- */
  function showWarn(text) {
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.8);z-index:15000;display:flex;align-items:center;justify-content:center;padding:18px;font-family:system-ui,sans-serif;";
    ov.innerHTML = `<div style="background:#fff7ed;color:#7c2d12;border:3px solid #ea580c;border-radius:18px;max-width:380px;width:100%;padding:18px;text-align:center;">
      <div style="font-size:26px;">⚠</div>
      <div style="font-weight:900;font-size:17px;margin:4px 0 8px;">Предупреждение от разработчика</div>
      <div style="font-size:15px;line-height:1.4;white-space:pre-wrap;word-break:break-word;">${esc(text)}</div>
      <button style="margin-top:14px;border:none;border-radius:12px;padding:10px 22px;font-weight:800;background:#ea580c;color:#fff;cursor:pointer;">Понятно</button></div>`;
    ov.querySelector("button").onclick = () => ov.remove();
    document.body.appendChild(ov);
  }
  function applyCmd(c) {
    if (c && c.act === "warn") { showWarn(String(c.text || "").slice(0, 200)); return; }
    const s = S(); if (!s || !c) return;
    const a = c.act;
    const n = Math.floor(Number(c.amt));
    const okNum = Number.isFinite(n) && n > 0;
    const idx = n; // для шлемов: номер в списке игры
    if (a === "timedHs") {
      // временная лимитка: выдаётся на N часов и потом пропадает. Если шлем уже есть навсегда — не трогаем.
      const hi = Math.floor(Number(c.amt));
      // длительность в минутах (новое поле minutes) или в часах (старое поле hours); до 72 ч
      const mins = Number(c.minutes) > 0 ? Math.floor(Number(c.minutes)) : (Number(c.hours) > 0 ? Math.floor(Number(c.hours) * 60) : 1440);
      const lim = Math.min(72 * 60, Math.max(1, mins));
      const hrs = lim / 60;
      if (!(Number.isInteger(hi) && hi >= 0 && hi < HEADS().length)) return;
      s.ownedHeadsets = s.ownedHeadsets || [];
      s.timedHs = s.timedHs || {};
      if (s.ownedHeadsets.includes(hi)) return;
      s.ownedHeadsets.push(hi);
      s.timedHs[hi] = { until: Date.now() + lim * 60000, name: String(c.name || "").slice(0, 60) };
      try { g.saveGame && g.saveGame(); } catch (e) {}
      try { g.updateUI && g.updateUI(); } catch (e) {}
      toast("🎁 Временный шлем на " + (lim >= 60 ? (Math.floor(lim / 60) + " ч" + (lim % 60 ? " " + lim % 60 + " мин" : "")) : lim + " мин") + ": " + (HEADS()[hi] && HEADS()[hi].name || ""));
      return;
    }
    const validHead = Number.isInteger(idx) && idx >= 0 && idx < HEADS().length;
    if (a === "moneyAdd" && okNum) { s.money = (Number(s.money) || 0) + n; (window.VRExplain && window.VRExplain(n)); }
    else if (a === "moneyTake" && okNum) s.money = Math.max(0, (Number(s.money) || 0) - n);
    else if (a === "grissAdd" && okNum) s.griss = (Number(s.griss) || 0) + n;
    else if (a === "grissTake" && okNum) s.griss = Math.max(0, (Number(s.griss) || 0) - n);
    else if (a === "hsAdd" && validHead) { if (!s.ownedHeadsets.includes(idx)) s.ownedHeadsets.push(idx); }
    else if (a === "hsTake" && validHead && idx !== 0) {
      s.ownedHeadsets = s.ownedHeadsets.filter(i => i !== idx);
      if (s.equippedHeadset === idx) s.equippedHeadset = 0;
    }
    else if (a === "upTake" && okNum && typeof c.id === "string" && UPS().some(u => u.id === c.id)) {
      const cur = (s.upgradeLevels && s.upgradeLevels[c.id]) || 0;
      s.upgradeLevels = s.upgradeLevels || {};
      s.upgradeLevels[c.id] = Math.max(0, cur - n);
    }
    else return;
    try { g.saveGame && g.saveGame(); } catch (e) {}
    try { g.updateUI && g.updateUI(); } catch (e) {}
    toast("⚙ Разработчик изменил твой аккаунт");
  }
  function listen(uid) {
    unlisten();
    const ref = O().db.ref("admin_cmd/" + uid); cmdRef = ref;
    // child_added срабатывает и на команды, которые пришли, пока игрок был оффлайн
    ref.on("child_added", snap => { const c = snap.val(); snap.ref.remove().catch(() => {}); applyCmd(c); });
  }
  function unlisten() { if (cmdRef) { try { cmdRef.off(); } catch (e) {} cmdRef = null; } }

  /* ---------- 2. бан: полный (вход закрыт, облако не сохраняется) ---------- */
  function showBanned() {
    const ov = document.createElement("div");
    ov.style.cssText = "position:fixed;inset:0;background:#020617;color:#fff;z-index:20000;display:flex;align-items:center;justify-content:center;padding:20px;font:700 18px system-ui,sans-serif;text-align:center;";
    ov.innerHTML = `<div>🚫 Аккаунт заблокирован<div style="font-size:14px;font-weight:500;margin-top:10px;opacity:.8;">Вход в этот аккаунт закрыт. Напишите разработчику.</div></div>`;
    document.body.appendChild(ov);
    try { g.firebase.auth().signOut(); } catch (e) {}
  }
  async function checkBan(uid) {
    const s = await O().db.ref("bans/" + uid).once("value");
    return s.exists();
  }

  /* ---------- 3. панель ---------- */
  async function loadPlayers(force) {
    if (!force && players.length && Date.now() - lastLoad < 15000) return players;
    const rows = await g.VRBoard.load("money", true).catch(() => []);
    players = rows || []; lastLoad = Date.now(); return players;
  }
  function send(act, amt, extra) {
    if (!selected) return toast("Сначала выбери игрока");
    const body = Object.assign({ act, amt: amt || 0, by: me, t: TS() }, extra || {});
    O().db.ref("admin_cmd/" + selected.uid).push(body)
      .then(() => toast("Отправлено: " + selected.name))
      .catch(() => toast("Не отправилось. Проверь правила базы"));
  }
  function getNum(ov, sel) { return parseAmt((ov.querySelector(sel) || {}).value); }
  async function setBan(on) {
    if (!selected) return toast("Сначала выбери игрока");
    if (on && !confirm("Забанить " + selected.name + "?")) return;
    const ref = O().db.ref("bans/" + selected.uid);
    try {
      on ? await ref.set({ by: me, t: TS() }) : await ref.remove();
      // при бане сразу убираем онлайн-запись: сама она у забаненного не удалится
      if (on) await O().db.ref("online/" + selected.uid).remove().catch(() => {});
      selected.banned = on; toast(on ? "Забанен" : "Разбанен"); render();
    }
    catch (e) { toast("Не получилось. Проверь правила базы"); }
  }
  async function setFlag(on, reason) {
    if (!selected) return toast("Сначала выбери игрока");
    const ref = O().db.ref("flags/" + selected.uid);
    try {
      if (on) await ref.set({ by: me, t: TS(), name: selected.name, reason: reason || "" }); else await ref.remove();
      toast(on ? "Помечен как подозрительный" : "Метка снята");
    } catch (e) { toast("Не получилось. Проверь правила базы"); }
  }
  function selectPlayer(p) {
    selected = { uid: p.uid, name: p.name || "Игрок", hs: p.hs || 0, money: p.money || 0, griss: p.griss || 0, banned: false, flagged: !!flags[p.uid] };
    checkBan(p.uid).then(b => { if (selected && selected.uid === p.uid) { selected.banned = b; render(); } }).catch(() => {});
    render();
  }
  function rowHtml(p, extra) {
    return `<div data-pick="${esc(p.uid)}" style="display:flex;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:9px;background:#1e293b;margin-bottom:4px;cursor:pointer;font-size:13px;">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(p.name) || "Игрок"} ${p.hs != null ? `<small style="opacity:.6;">🥽${p.hs}</small>` : ""}</span>
      <span style="white-space:nowrap;">${extra || ""}</span></div>`;
  }
  const row = (inner) => `<div style="display:flex;gap:6px;margin-top:6px;align-items:center;">${inner}</div>`;
  const inp = (id, ph) => `<input id="${id}" type="text" inputmode="decimal" autocomplete="off" placeholder="${ph}" style="flex:1;min-width:0;border-radius:8px;border:none;padding:7px;">`;
  const presetSel = (target) => `<select data-preset="${target}" style="width:100%;box-sizing:border-box;border-radius:8px;border:none;padding:7px;margin-top:6px;">${PRESETS.map(p => `<option value="${p[1]}">${p[0]}</option>`).join("")}</select>`;
  const bt = (act, label, color) => `<button data-adm="${act}" style="border:none;border-radius:8px;padding:7px 9px;font-weight:800;font-size:13px;cursor:pointer;background:${color};color:#fff;white-space:nowrap;">${label}</button>`;
  const RED = "#b91c1c", GREEN = "#15803d";

  function headOptions() {
    return HEADS().map((h, i) => `<option value="${i}">${esc(h.name)}${h.griss ? " (лимитка)" : ""}</option>`).join("");
  }
  function upOptions() {
    return UPS().map(u => `<option value="${esc(u.id)}">${esc(u.name)}</option>`).join("");
  }

  function render() {
    const ov = document.getElementById("adm-ov"); if (!ov) return;
    const q = (ov.querySelector("#adm-q") || {}).value || "";
    const list = players.filter(p => !q || String(p.name || "").toLowerCase().includes(q.toLowerCase()));
    const sus = players.filter(p => (p.hs || 0) > HEADS().length);
    ov.querySelector("#adm-sel").innerHTML = selected ? `
      <div style="background:#0f172a;border-radius:12px;padding:10px;margin-bottom:10px;">
        <div style="font-weight:900;font-size:15px;">${esc(selected.name)} ${selected.banned ? "<span style='color:#f87171;'>(ЗАБАНЕН)</span>" : ""}</div>
        <div style="font-size:11px;opacity:.6;word-break:break-all;margin-bottom:6px;">${esc(selected.uid)}</div>
        <div style="font-size:12px;opacity:.8;">Деньги</div>
        ${presetSel("adm-m")}
        ${row(inp("adm-m", "например 1.5Qa или 300M"))}
        ${row(bt("moneyTake", "Забрать", RED) + bt("moneyAdd", "Выдать", GREEN))}
        <div style="font-size:12px;opacity:.8;margin-top:8px;">Грисси</div>
        ${row(inp("adm-g", "например 50 или 2K"))}
        ${row(bt("grissTake", "Забрать", RED) + bt("grissAdd", "Выдать", GREEN))}
        <div style="font-size:12px;opacity:.8;margin-top:8px;">Шлемы (по названию)</div>
        <select id="adm-hs" style="width:100%;box-sizing:border-box;border-radius:8px;border:none;padding:7px;margin-top:6px;">${headOptions()}</select>
        ${row(bt("hsTake", "Забрать шлем", RED) + bt("hsAdd", "Выдать шлем", GREEN))}
        <div style="font-size:12px;opacity:.8;margin-top:8px;">Улучшения (сколько уровней убрать)</div>
        <select id="adm-up" style="width:100%;box-sizing:border-box;border-radius:8px;border:none;padding:7px;margin-top:6px;">${upOptions()}</select>
        ${row(inp("adm-un", "сколько уровней") + bt("upTake", "Забрать", RED))}
        <div style="font-size:12px;opacity:.8;margin-top:8px;">Подозрение (без бана)</div>
        ${selected.flagged ? row(bt("unflag", "Снять метку", "#475569")) : `${row(inp("adm-reason", "причина, например полёт"))}${row(bt("flag", "⚠ Пометить", "#a16207"))}`}
        <div style="font-size:12px;opacity:.8;margin-top:8px;">Предупреждение (текст до 200 знаков)</div>
        <textarea id="adm-warn" maxlength="200" placeholder="Текст, который увидит игрок" style="width:100%;box-sizing:border-box;border-radius:8px;border:none;padding:7px;margin-top:6px;min-height:50px;"></textarea>
        ${row(bt("warn", "Отправить предупреждение", "#7c3aed"))}
        <div style="margin-top:10px;">${selected.banned ? bt("unban", "Разбанить", "#0f766e") : bt("ban", "Забанить", "#7f1d1d")}</div>
      </div>` : `<div style="font-size:13px;opacity:.7;margin-bottom:10px;">Выбери игрока из списка ниже или себя.</div>`;
    const fl = Object.keys(flags).map(uid => Object.assign({ uid }, flags[uid] || {}));
    ov.querySelector("#adm-sus-n").textContent = fl.length ? "(" + fl.length + ")" : "";
    ov.querySelector("#adm-flags").innerHTML = fl.length ? fl.map(f => rowHtml({ uid: f.uid, name: f.name || "Игрок" }, `<b style="color:#fcd34d;">${esc(f.reason) || "без причины"}</b>`)).join("") : `<div style="font-size:12px;opacity:.7;">Меток нет.</div>`;
    ov.querySelector("#adm-players-box").style.display = view === "players" ? "" : "none";
    ov.querySelector("#adm-sus-box").style.display = view === "sus" ? "" : "none";
    ov.querySelectorAll("[data-view]").forEach(b => { const on = b.getAttribute("data-view") === view; b.style.background = on ? "#f1f5f9" : "#1e293b"; b.style.color = on ? "#111827" : "#fff"; });
    ov.querySelector("#adm-sus").innerHTML = sus.length ? sus.map(p => rowHtml(p, `<b style="color:#fca5a5;">шлемов ${p.hs} (макс ${HEADS().length})</b>`)).join("") : `<div style="font-size:12px;opacity:.7;">Подозрительных нет.</div>`;
    ov.querySelector("#adm-list").innerHTML = list.length ? list.map(p => rowHtml(p, "$" + esc(p.moneyStr || fmt(p.money || 0)))).join("") : `<div style="font-size:12px;opacity:.7;">Никого не найдено.</div>`;
  }
  function openPanel() {
    if (!isDevMe) return;
    if (document.getElementById("adm-ov")) return;
    const ov = document.createElement("div"); ov.id = "adm-ov";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.75);z-index:13500;display:flex;align-items:center;justify-content:center;padding:14px;font-family:system-ui,sans-serif;";
    ov.innerHTML = `<div style="background:#111827;color:#fff;border-radius:18px;max-width:440px;width:100%;max-height:90vh;overflow:auto;padding:14px;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><b style="font-size:18px;">🛠 Админ-панель</b><button data-x style="border:none;background:#e2e8f0;border-radius:10px;padding:4px 10px;cursor:pointer;">✕</button></div>
      <div id="adm-sel"></div>
      <button id="adm-self" style="width:100%;border:none;border-radius:10px;padding:8px;font-weight:800;background:#0284c7;color:#fff;cursor:pointer;margin-bottom:10px;">Выбрать себя</button>
      <div style="display:flex;gap:6px;margin-bottom:10px;">
        <button data-view="players" style="flex:1;border:none;border-radius:10px;padding:8px;font-weight:800;cursor:pointer;">Игроки</button>
        <button data-view="sus" style="flex:1;border:none;border-radius:10px;padding:8px;font-weight:800;cursor:pointer;">⚠ Подозрительные <span id="adm-sus-n"></span></button>
      </div>
      <div id="adm-sus-box" style="margin-bottom:10px;">
        <div style="font-weight:800;font-size:14px;margin-bottom:4px;">Помеченные вручную</div>
        <div id="adm-flags" style="margin-bottom:10px;"></div>
        <div style="font-weight:800;font-size:14px;margin-bottom:4px;">Автопроверка: шлемов больше, чем в игре</div>
        <div id="adm-sus"></div>
      </div>
      <div id="adm-players-box">
        <div style="font-weight:800;font-size:14px;margin-bottom:4px;">Игроки (топ-50 по деньгам)</div>
        <input id="adm-q" placeholder="поиск по нику" style="width:100%;box-sizing:border-box;border-radius:8px;border:none;padding:8px;margin-bottom:6px;">
        <div id="adm-list">Загрузка…</div>
      </div>
    </div>`;
    ov.onclick = e => {
      if (e.target === ov || e.target.hasAttribute("data-x")) { closePanel(); return; }
      const vw = e.target.closest("[data-view]"); if (vw) { view = vw.getAttribute("data-view"); render(); return; }
      const pk = e.target.closest("[data-pick]");
      if (pk) { const id = pk.getAttribute("data-pick"); const p = players.find(x => x.uid === id) || (flags[id] ? { uid: id, name: flags[id].name } : null); if (p) selectPlayer(p); return; }
      if (e.target.id === "adm-self") { selectPlayer({ uid: me, name: O().myName(), hs: (S().ownedHeadsets || []).length, money: S().money }); return; }
      const b = e.target.closest("[data-adm]"); if (!b) return;
      const a = b.getAttribute("data-adm");
      if (a === "flag") return setFlag(true, ((ov.querySelector("#adm-reason") || {}).value || "").trim().slice(0, 60));
      if (a === "unflag") return setFlag(false);
      if (a === "warn") {
        const t = ((ov.querySelector("#adm-warn") || {}).value || "").trim();
        if (!selected) return toast("Сначала выбери игрока");
        if (!t) return toast("Напиши текст предупреждения");
        if (!confirm("Отправить предупреждение игроку " + selected.name + "?")) return;
        return send("warn", 0, { text: t.slice(0, 200) });
      }
      if (a === "ban") return setBan(true);
      if (a === "unban") return setBan(false);
      if (a === "moneyTake" || a === "moneyAdd") { const v = getNum(ov, "#adm-m"); if (!v) return toast("Введи сумму"); if (a === "moneyTake" && !confirm("Забрать $" + fmt(v) + " у " + selected.name + "?")) return; return send(a, v); }
      if (a === "grissTake" || a === "grissAdd") { const v = getNum(ov, "#adm-g"); if (!v) return toast("Введи число"); if (a === "grissTake" && !confirm("Забрать " + v + " грисси у " + selected.name + "?")) return; return send(a, v); }
      if (a === "hsTake" || a === "hsAdd") {
        const idx = Number(ov.querySelector("#adm-hs").value); const name = HEADS()[idx] ? HEADS()[idx].name : "";
        if (a === "hsTake" && idx === 0) return toast("Этот шлем нельзя забрать");
        if (a === "hsTake" && !confirm("Забрать шлем «" + name + "» у " + selected.name + "?")) return;
        return send(a, idx);
      }
      if (a === "upTake") {
        const id = ov.querySelector("#adm-up").value; const v = getNum(ov, "#adm-un");
        if (!v) return toast("Сколько уровней убрать?");
        if (!confirm("Убрать " + v + " ур. улучшения у " + selected.name + "?")) return;
        return send(a, v, { id });
      }
    };
    ov.querySelector("#adm-q").oninput = render;
    // пока открыта панель, клавиши не уходят в игру (иначе ввод цифр не работает)
    ["keydown", "keyup", "keypress"].forEach(ev => ov.addEventListener(ev, e => e.stopPropagation()));
    ov.addEventListener("change", e => {
      const sel = e.target.closest && e.target.closest("[data-preset]");
      if (!sel) return;
      const box = ov.querySelector("#" + sel.getAttribute("data-preset"));
      if (box && sel.value) box.value = sel.value;
      sel.value = "";
    });
    document.body.appendChild(ov);
    function closePanel() {
      ov.remove();
      if (flagsRef) { try { flagsRef.off(); } catch (e) {} flagsRef = null; }
    }
    flagsRef = O().db.ref("flags");
    flagsRef.on("value", snap => { flags = snap.val() || {}; if (selected) selected.flagged = !!flags[selected.uid]; render(); });
    render();
    loadPlayers(true).then(render);
  }
  function addTab() {
    if (document.getElementById("adm-tab")) return;
    const lb = document.querySelector('.tab-btn[data-tab="leaderboard"]'); if (!lb) return;
    const b = document.createElement("button"); b.id = "adm-tab"; b.className = "tab-btn";
    b.setAttribute("data-tab", "admin"); b.textContent = "🛠 Админ";
    b.style.cssText = "background:#111827;color:#fff;";
    lb.parentNode.insertBefore(b, lb.nextSibling);
    // перехватываем клик раньше основного обработчика вкладок
    document.addEventListener("click", e => {
      const t = e.target.closest && e.target.closest('[data-tab="admin"]');
      if (!t) return;
      e.stopImmediatePropagation(); e.preventDefault(); openPanel();
    }, true);
  }

  /* ---------- вход / выход ---------- */
  g.addEventListener("vrauthchange", async () => {
    const u = O() && O().user;
    if (!u) { unlisten(); me = null; isDevMe = false; return; }
    me = u.uid;
    try { if (await checkBan(me)) { showBanned(); return; } } catch (e) {}
    listen(me);
    try { isDevMe = await g.VRBoard.isDev(me); } catch (e) { isDevMe = false; }
    if (isDevMe) addTab();
  });
  g.VRAdmin = { applyCmd, checkBan, isDev: () => isDevMe };
})(window);
