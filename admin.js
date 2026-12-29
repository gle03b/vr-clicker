/* ==== АДМИН-ПАНЕЛЬ (только для разработчиков из базы devs/<uid>), БАНЫ, ПРОВЕРКА ==== */
(function (g) {
  "use strict";
  const O = () => g.VROnline;
  const S = () => g.gameState;
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => (typeof g.formatNumber === "function" ? g.formatNumber(n) : String(Math.round(n)));
  const TS = () => g.firebase.database.ServerValue.TIMESTAMP;
  // число шлемов в игре (app.js, HEADSETS). Если добавите шлемы, поправьте здесь и в database.rules.json (leaderboard/hs)
  const HS_TOTAL = 32;
  let me = null, isDevMe = false, cmdRef = null, selected = null, players = [], lastLoad = 0;

  function toast(msg) {
    const t = document.createElement("div");
    t.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:9px 16px;border-radius:12px;font:700 14px system-ui,sans-serif;z-index:14000;box-shadow:0 8px 24px rgba(0,0,0,.35);";
    t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }

  /* ---------- 1. применить команду от разработчика (работает у любого игрока) ---------- */
  function applyCmd(c) {
    const s = S(); if (!s || !c) return;
    const a = c.act, n = Number(c.amt) || 0;
    const okIdx = Number.isInteger(n) && n >= 0 && n < HS_TOTAL;
    if (a === "money0") s.money = 0;
    else if (a === "moneyAdd") s.money = (Number(s.money) || 0) + Math.max(0, n);
    else if (a === "griss0") s.griss = 0;
    else if (a === "grissAdd") s.griss = (Number(s.griss) || 0) + Math.max(0, n);
    else if (a === "hs0") { s.ownedHeadsets = [0]; s.equippedHeadset = 0; }
    else if (a === "hsAdd") { if (!okIdx) return; if (!s.ownedHeadsets.includes(n)) s.ownedHeadsets.push(n); }
    else if (a === "up0") s.upgradeLevels = {};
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
  function send(act, amt) {
    if (!selected) return toast("Сначала выбери игрока");
    O().db.ref("admin_cmd/" + selected.uid).push({ act, amt: amt || 0, by: me, t: TS() })
      .then(() => toast("Отправлено: " + selected.name))
      .catch(() => toast("Не отправилось. Проверь правила базы"));
  }
  async function setBan(on) {
    if (!selected) return toast("Сначала выбери игрока");
    if (on && !confirm("Забанить " + selected.name + "?")) return;
    const ref = O().db.ref("bans/" + selected.uid);
    try { on ? await ref.set({ by: me, t: TS() }) : await ref.remove(); selected.banned = on; toast(on ? "Забанен" : "Разбанен"); render(); }
    catch (e) { toast("Не получилось. Проверь правила базы"); }
  }
  function selectPlayer(p) {
    selected = { uid: p.uid, name: p.name || "Игрок", hs: p.hs || 0, money: p.money || 0, griss: p.griss || 0, banned: false };
    checkBan(p.uid).then(b => { if (selected && selected.uid === p.uid) { selected.banned = b; render(); } }).catch(() => {});
    render();
  }
  function rowHtml(p, extra) {
    return `<div data-pick="${esc(p.uid)}" style="display:flex;justify-content:space-between;gap:8px;padding:7px 9px;border-radius:9px;background:#1e293b;margin-bottom:4px;cursor:pointer;font-size:13px;">
      <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(p.name) || "Игрок"} <small style="opacity:.6;">🥽${p.hs || 0}</small></span>
      <span style="white-space:nowrap;">${extra || ""}</span></div>`;
  }
  function btn(act, label, color) {
    return `<button data-adm="${act}" style="border:none;border-radius:10px;padding:9px 6px;font-weight:800;font-size:13px;cursor:pointer;background:${color || "#334155"};color:#fff;">${label}</button>`;
  }
  function render() {
    const ov = document.getElementById("adm-ov"); if (!ov) return;
    const q = (ov.querySelector("#adm-q") || {}).value || "";
    const list = players.filter(p => !q || String(p.name || "").toLowerCase().includes(q.toLowerCase()));
    const sus = players.filter(p => (p.hs || 0) > HS_TOTAL);
    ov.querySelector("#adm-sel").innerHTML = selected ? `
      <div style="background:#0f172a;border-radius:12px;padding:10px;margin-bottom:10px;">
        <div style="font-weight:900;font-size:15px;">${esc(selected.name)} ${selected.banned ? "<span style='color:#f87171;'>(ЗАБАНЕН)</span>" : ""}</div>
        <div style="font-size:11px;opacity:.6;word-break:break-all;">${esc(selected.uid)}</div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">
          ${btn("money0", "Забрать деньги", "#b91c1c")}
          ${btn("hs0", "Забрать шлемы", "#b91c1c")}
          ${btn("up0", "Забрать улучшения", "#b91c1c")}
          ${btn("griss0", "Забрать грисси", "#b91c1c")}
        </div>
        <div style="display:flex;gap:6px;margin-top:8px;"><input id="adm-m" type="number" placeholder="сумма $" style="flex:1;min-width:0;border-radius:8px;border:none;padding:7px;"><button data-adm="moneyAdd" style="${"border:none;border-radius:8px;padding:7px 10px;font-weight:800;background:#15803d;color:#fff;cursor:pointer;"}">Выдать $</button></div>
        <div style="display:flex;gap:6px;margin-top:6px;"><input id="adm-g" type="number" placeholder="грисси" style="flex:1;min-width:0;border-radius:8px;border:none;padding:7px;"><button data-adm="grissAdd" style="border:none;border-radius:8px;padding:7px 10px;font-weight:800;background:#15803d;color:#fff;cursor:pointer;">Выдать грисси</button></div>
        <div style="display:flex;gap:6px;margin-top:6px;"><input id="adm-h" type="number" min="0" max="${HS_TOTAL - 1}" placeholder="номер шлема 0–${HS_TOTAL - 1}" style="flex:1;min-width:0;border-radius:8px;border:none;padding:7px;"><button data-adm="hsAdd" style="border:none;border-radius:8px;padding:7px 10px;font-weight:800;background:#15803d;color:#fff;cursor:pointer;">Выдать шлем</button></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px;">
          ${selected.banned ? btn("unban", "Разбанить", "#0f766e") : btn("ban", "Забанить", "#7f1d1d")}
        </div>
      </div>` : `<div style="font-size:13px;opacity:.7;margin-bottom:10px;">Выбери игрока из списка ниже или себя.</div>`;
    ov.querySelector("#adm-sus").innerHTML = sus.length ? sus.map(p => rowHtml(p, `<b style="color:#fca5a5;">шлемов ${p.hs} (макс ${HS_TOTAL})</b>`)).join("") : `<div style="font-size:12px;opacity:.7;">Подозрительных нет.</div>`;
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
      <div style="font-weight:800;font-size:14px;margin-bottom:4px;">⚠ Подозрительные</div>
      <div id="adm-sus" style="margin-bottom:10px;"></div>
      <div style="font-weight:800;font-size:14px;margin-bottom:4px;">Игроки (топ-50 по деньгам)</div>
      <input id="adm-q" placeholder="поиск по нику" style="width:100%;box-sizing:border-box;border-radius:8px;border:none;padding:8px;margin-bottom:6px;">
      <div id="adm-list">Загрузка…</div>
    </div>`;
    ov.onclick = e => {
      if (e.target === ov || e.target.hasAttribute("data-x")) { ov.remove(); return; }
      const pk = e.target.closest("[data-pick]");
      if (pk) { const p = players.find(x => x.uid === pk.getAttribute("data-pick")); if (p) selectPlayer(p); return; }
      if (e.target.id === "adm-self") { selectPlayer({ uid: me, name: O().myName(), hs: (S().ownedHeadsets || []).length, money: S().money }); return; }
      const b = e.target.closest("[data-adm]"); if (!b) return;
      const a = b.getAttribute("data-adm");
      if (a === "ban") return setBan(true);
      if (a === "unban") return setBan(false);
      if (a === "money0" || a === "hs0" || a === "up0" || a === "griss0") {
        if (!selected) return toast("Сначала выбери игрока");
        if (!confirm("Точно? Это уберёт у " + selected.name)) return;
        return send(a);
      }
      if (a === "moneyAdd") { const v = Number(ov.querySelector("#adm-m").value); if (!(v > 0)) return toast("Введи сумму"); return send(a, v); }
      if (a === "grissAdd") { const v = Number(ov.querySelector("#adm-g").value); if (!(v > 0)) return toast("Введи число"); return send(a, v); }
      if (a === "hsAdd") { const v = Number(ov.querySelector("#adm-h").value); if (!(Number.isInteger(v) && v >= 0 && v < HS_TOTAL)) return toast("Номер от 0 до " + (HS_TOTAL - 1)); return send(a, v); }
    };
    ov.querySelector("#adm-q").oninput = render;
    document.body.appendChild(ov);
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
    // перехватываем клик раньше основного обработчика вкладок, чтобы вкладка не «переключалась» в пустое место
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
