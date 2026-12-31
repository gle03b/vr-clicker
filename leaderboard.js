/* ==== ТАБЛИЦА ЛИДЕРОВ (Firebase RTDB: leaderboard/<uid>) ==== */
(function (g) {
  "use strict";
  const CATS = [
    { id: "money", icon: "💰", t: "Деньги", val: r => "$" + (r.moneyStr || fmt(r.money || 0)) },
    { id: "tags", icon: "🦍", t: "Теги", val: r => (r.tags || 0) + " тегов" },
    { id: "best", icon: "🎄", t: "Серия ивента", val: r => (r.best || 0) + " подряд" },
    { id: "ach", icon: "🏆", t: "Ачивки", val: r => (r.ach || 0) + " шт." }
  ];
  let cat = "money", lastSent = "", timer = null, cache = {}, cacheT = {};
  const fmt = n => (typeof g.formatNumber === "function" ? g.formatNumber(n) : String(Math.round(n)));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const O = () => g.VROnline;
  const ready = () => O() && O().db && O().user;

  // версия игры для вкладки «Активность игроков» (обновлять вместе с version.json)
  const CLIENT_VER = "1.2";
  const N = v => { v = Number(v); return isFinite(v) && v > 0 ? Math.floor(v) : 0; };
  function snapshot() {
    const s = g.gameState || {};
    const money = Math.max(0, Number(s.money) || 0);
    const ups = Object.values(s.upgradeLevels || {}).reduce((a, b) => a + N(b), 0);
    return {
      name: O().myName(),
      money, moneyStr: fmt(money),
      tags: s.totalGTagTags || 0,
      best: (s.ny && s.ny.best) || 0,
      ach: s.ach ? Object.keys(s.ach).length : 0,
      griss: s.griss || 0,
      hs: (s.ownedHeadsets || []).length,
      v: CLIENT_VER,
      ups: ups,
      clk: N(s.stats && s.stats.clicks),
      reb: N(s.rebirth),
      cos: (s.ownedCosmetics || []).length
    };
  }
  // последняя успешная запись. Строку пишем при изменении и раз в 2 мин даже без изменений,
  // чтобы по полю t было видно, что игрок в сети и запись доходит.
  let lastOkAt = 0;
  function push(force) {
    if (!ready()) return;
    const d = snapshot(); const key = JSON.stringify(d);
    const idle = Date.now() - lastOkAt > 120000;
    if (!force && !idle && key === lastSent) return;
    lastSent = key; d.t = g.firebase.database.ServerValue.TIMESTAMP;
    O().db.ref("leaderboard/" + O().user.uid).set(d).then(
      () => { lastOkAt = Date.now(); },
      err => { lastSent = ""; console.warn("Таблица лидеров: запись не прошла", err && err.message); }   // повторим при следующей отправке
    );
  }
  /* ---- Учёт законных доходов и жалобы ----
     VRExplain(n) вызывают игровые источники: клики, пассивный доход, теги, боссы, квесты, ачивки, бонус, админские выдачи.
     Детектор сравнивает баланс с этим учётом. Жалоба — только если НЕОБЪЯСНЁННЫЙ прирост за 1–5 с
     составляет 50% и больше от баланса в начале окна. Обычная игра и бой с боссами жалоб не дают. */
  g.VRExplainedSum = g.VRExplainedSum || 0;
  g.VRExplain = function (n) { n = Number(n); if (isFinite(n) && n > 0) g.VRExplainedSum += n; };
  let hist = [], lastFlagT = 0;
  // после облачной загрузки и подобных событий баланс может скачком измениться: сбрасываем историю
  g.VRMoneyReset = function () { hist = []; };
  function fmtN(n) { return typeof g.formatNumber === "function" ? g.formatNumber(n) : String(Math.round(n)); }
  function flagMoney(base, gained, sec) {
    if (!ready()) return;
    const now = Date.now();
    if (now - lastFlagT < 60000) return;
    lastFlagT = now;
    const uid = O().user.uid;
    const pct = base > 0 ? Math.round(gained / base * 100) : 100;
    const reason = "баланс вырос на " + fmtN(gained) + " (" + pct + "%) за " + sec + " с без игровых источников; было " + fmtN(base);
    try {
      O().db.ref("flags/" + uid).set({ by: uid, t: g.firebase.database.ServerValue.TIMESTAMP, name: String(O().myName()).slice(0, 60), reason: reason.slice(0, 400) }).catch(() => {});
    } catch (e) {}
  }
  function checkMoney() {
    const s = g.gameState; if (!s || typeof s.money !== "number" || !isFinite(s.money)) return;
    const now = Date.now(), m = s.money, e = g.VRExplainedSum;
    hist.push({ t: now, m: m, e: e });
    while (hist.length && now - hist[0].t > 5500) hist.shift();
    for (const h of hist) {
      const age = now - h.t;
      if (age < 1000 || age > 5000) continue;
      const gained = (m - h.m) - (e - h.e);     // прирост, которого игра не объясняет
      if (h.m > 0 && gained >= 1 && gained >= h.m * 0.5) { flagMoney(h.m, gained, Math.round(age / 100) / 10); hist = []; return; }
    }
  }
  setTimeout(() => setInterval(checkMoney, 500), 10000);  // начинаем через 10 с, чтобы не поймать оффлайн-доход при входе

  function schedule() { if (timer) return; timer = setTimeout(() => { timer = null; push(); }, 20000); }
  setInterval(() => push(), 30000);
  document.addEventListener("visibilitychange", () => { if (document.hidden) push(); });
  g.addEventListener("beforeunload", () => { try { push(); } catch (e) {} });
  setTimeout(() => push(), 6000);

  // разработчики: список в базе devs/<uid> = true (пишет только владелец в консоли). Не участвуют в местах и призах, показываются закреплённо сверху.
  let devCache = null;
  async function devs() {
    if (devCache) return devCache;
    try {
      const s = await O().db.ref("dev").once("value"); const v = s.val();
      devCache = new Set(typeof v === "string" && v ? [v] : []);
      return devCache;
    } catch (e) { return new Set(); }
  }
  let cachePin = {};
  async function load(c, force) {
    if (!ready()) return null;
    if (!force && cache[c] && Date.now() - cacheT[c] < 15000) return cache[c];
    const dv = await devs();
    const snap = await O().db.ref("leaderboard").orderByChild(c).limitToLast(50).once("value");
    const rows = []; snap.forEach(ch => { const v = ch.val() || {}; v.uid = ch.key; if (!dv.has(v.uid)) rows.push(v); });
    rows.sort((a, b) => (Number(b[c]) || 0) - (Number(a[c]) || 0));
    const pinned = [];
    for (const uid of dv) {
      try { const s = await O().db.ref("leaderboard/" + uid).once("value"); const v = s.val(); if (v) { v.uid = uid; v.dev = true; pinned.push(v); } } catch (e) {}
    }
    cache[c] = rows; cacheT[c] = Date.now(); cachePin[c] = pinned; return rows;
  }

  // название текущего сезона (месяц): таблица обнуляется при закрытии сезона
  function seasonName() { const m = ["январь","февраль","март","апрель","май","июнь","июль","август","сентябрь","октябрь","ноябрь","декабрь"]; const d = new Date(); return m[d.getMonth()] + " " + d.getFullYear(); }
  function render(box) {
    box = box || document.getElementById("tab-content"); if (!box) return;
    const me = ready() ? O().user.uid : null;
    const head = `<div style="text-align:center;padding:8px 6px 10px;">
        <div style="font-size:22px;font-weight:900;">📊 Таблица лидеров</div>
        <div style="font-size:12px;color:#64748b;">Топ-50 игроков • обновляется каждые ~30 сек • сезон: ${seasonName()}</div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;margin-bottom:10px;">${CATS.map(c => `<button data-lb="${c.id}" style="border:1px solid ${c.id === cat ? "#0284c7" : "#e2e8f0"};background:${c.id === cat ? "#0284c7" : "#fff"};color:${c.id === cat ? "#fff" : "#475569"};border-radius:10px;padding:7px 2px;font-weight:800;font-size:11px;cursor:pointer;">${c.icon} ${c.t}</button>`).join("")}</div>`;
    if (!O() || !O().configured) { box.innerHTML = head + `<div style="text-align:center;padding:20px;color:#64748b;font-size:13px;">Онлайн не настроен.</div>`; return; }
    if (!ready()) { box.innerHTML = head + `<div style="text-align:center;padding:20px;color:#64748b;font-size:13px;">Войди в аккаунт (кнопка 👤 вверху), чтобы попасть в таблицу лидеров и увидеть других игроков.<br><br><button data-lb-auth style="border:none;background:#0284c7;color:#fff;border-radius:12px;padding:10px 18px;font-weight:900;cursor:pointer;">👤 Войти</button></div>`; bind(box); return; }
    box.innerHTML = head + `<div id="lb-list" style="text-align:center;padding:20px;color:#64748b;font-size:13px;">Загрузка…</div>`;
    bind(box);
    const c = CATS.find(x => x.id === cat);
    load(cat).then(rows => {
      const list = box.querySelector("#lb-list"); if (!list) return;
      if (!rows || !rows.length) { list.innerHTML = "Пока пусто — стань первым!"; return; }
      const myIdx = rows.findIndex(r => r.uid === me);
      const pin = cachePin[cat] || [];
      const pinHtml = pin.map(r => `<div class="item-card" style="min-height:0;padding:8px 10px;background:#fef9c3;border-color:#eab308;">
          <div style="width:34px;text-align:center;font-size:20px;">⭐</div>
          <div style="flex:1;min-width:0;"><div style="font-weight:900;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(r.name) || "Разработчик"} ${r.uid === me ? "<span style='color:#0284c7;font-size:11px;'>(ты)</span>" : ""}</div>
          <div style="font-size:11px;color:#854d0e;">Разработчик • не участвует в призах</div></div>
          <div style="font-weight:900;font-size:13px;color:#0f172a;white-space:nowrap;">${c.val(r)}</div></div>`).join("");
      list.style.cssText = ""; list.innerHTML = pinHtml + rows.map((r, i) => {
        const medal = i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `<span style="color:#94a3b8;">#${i + 1}</span>`;
        const mine = r.uid === me;
        return `<div class="item-card" style="min-height:0;padding:8px 10px;${mine ? "background:#eff6ff;border-color:#0284c7;" : ""}">
          <div style="width:34px;text-align:center;font-weight:900;font-size:${i < 3 ? 22 : 13}px;">${medal}</div>
          <div style="flex:1;min-width:0;"><div style="font-weight:900;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(r.name) || "Игрок"} ${mine ? "<span style='color:#0284c7;font-size:11px;'>(ты)</span>" : ""}</div>
          <div style="font-size:11px;color:#64748b;">🥽 ${r.hs || 1} • 🦍 ${r.tags || 0} • 🏆 ${r.ach || 0} • 🎩 ${r.griss || 0}</div></div>
          <div style="font-weight:900;font-size:13px;color:#0f172a;white-space:nowrap;">${c.val(r)}</div></div>`;
      }).join("") + (myIdx < 0 && !pin.some(r => r.uid === me) ? `<div style="text-align:center;padding:10px;color:#64748b;font-size:12px;">Ты пока не в топ-50 по этой категории. Твой результат: <b>${c.val(snapshot())}</b></div>` : "");
    }).catch(e => { const list = box.querySelector("#lb-list"); if (list) list.innerHTML = "Ошибка загрузки: " + esc(e.message || e) + "<br><small>Проверь правила базы (database.rules.json)</small>"; });
  }
  function bind(box) {
    box.querySelectorAll("[data-lb]").forEach(b => b.onclick = () => { cat = b.getAttribute("data-lb"); render(box); });
    const a = box.querySelector("[data-lb-auth]"); if (a) a.onclick = () => O().showAuth && O().showAuth();
  }
  g.addEventListener("vrauthchange", () => { lastSent = ""; push(true); if (document.querySelector(".tab-btn.active[data-tab=leaderboard]")) render(); });
  // топ по грисси для вкладки ивента (первые n игроков)
  async function loadTop(n) {
    if (!ready()) return null;
    const rows = await load("griss");
    return rows.slice(0, n || 10);
  }
  async function loadPinned(c) { await load(c); return cachePin[c] || []; }
  g.VRBoard = { render, push, load, loadTop, loadPinned, isDev: async uid => (await devs()).has(uid) };
})(window);
