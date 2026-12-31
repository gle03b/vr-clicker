/* ==== АКТИВНОСТЬ ИГРОКОВ: вкладка только для владельца базы (dev) ====
   Показывает всех игроков из таблицы лидеров: онлайн/офлайн, деньги, гриссы, теги,
   ачивки, шлемы, улучшения, перерождения, клики, версию игры, когда последний раз писали в таблицу.
   Только просмотр. Действия (выдать, забрать, бан) — в «🛠 Админ». */
(function (g) {
  "use strict";
  const O = () => g.VROnline;
  // онлайн, но строка старше этого срока: запись в таблицу не доходит (правила или старая версия)
  const STALE_MS = 10 * 60 * 1000;
  const N = v => { v = Number(v); return isFinite(v) ? v : 0; };
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const fmt = n => (typeof g.formatNumber === "function" ? g.formatNumber(n) : String(Math.round(N(n))));

  function ago(t, now) {
    if (!t) return "никогда";
    const s = Math.max(0, Math.round((now - t) / 1000));
    if (s < 60) return s + " с назад";
    const m = Math.round(s / 60);
    if (m < 60) return m + " мин назад";
    const h = Math.round(m / 60);
    if (h < 48) return h + " ч назад";
    return Math.round(h / 24) + " дн. назад";
  }

  /* Чистая функция статуса игрока (проверяется тестом):
     state: online | offline; warn: онлайн, но таблица не обновляется; flags: ban / flag */
  function status(p, now) {
    const age = p.t ? now - p.t : Infinity;
    return {
      state: p.online ? "online" : "offline",
      warn: !!p.online && age > STALE_MS,
      noRecord: !p.t,
      flags: [p.banned ? "ban" : null, p.flagged ? "flag" : null].filter(Boolean)
    };
  }

  const SORTS = [
    ["money", "Деньги"], ["griss", "Гриссы"], ["tags", "Теги"], ["best", "Серия ивента"],
    ["ach", "Ачивки"], ["hs", "Шлемы"], ["ups", "Улучшения"], ["reb", "Перерождения"],
    ["clk", "Клики"], ["t", "Последняя запись"]
  ];
  const FILTERS = [
    ["all", "Все"], ["online", "Онлайн"], ["offline", "Не в сети"], ["warn", "⚠ Не пишут в таблицу"],
    ["banned", "Забаненные"], ["flagged", "С метками"]
  ];

  let data = null, loading = false, timer = null, ov = null, filt = "all", sortBy = "money", q = "";

  async function load() {
    const db = O() && O().db;
    if (!db) throw new Error("нет связи с базой");
    const val = p => p.then(s => s.val() || {});
    const [lb, on, bans, fl] = await Promise.all([
      val(db.ref("leaderboard").once("value")),
      val(db.ref("online").once("value")),
      val(db.ref("bans").once("value")).catch(() => null),
      val(db.ref("flags").once("value")).catch(() => null)
    ]);
    // забаненные не могут быть онлайн: убираем записи, которые остались от сессий до бана
    const stale = Object.keys(on).filter(uid => bans && bans[uid]);
    await Promise.all(stale.map(uid => db.ref("online/" + uid).remove().catch(() => {})));
    stale.forEach(uid => { delete on[uid]; });
    const now = Date.now();
    const uids = new Set([...Object.keys(lb), ...Object.keys(on), ...Object.keys(bans || {}), ...Object.keys(fl || {})]);
    const rows = [];
    uids.forEach(uid => {
      const v = lb[uid] || {}, o = on[uid] || {}, f = (fl || {})[uid] || null;
      const p = {
        uid,
        name: v.name || o.name || "Игрок",
        moneyStr: v.moneyStr || "",
        money: N(v.money), griss: N(v.griss), tags: N(v.tags), best: N(v.best), ach: N(v.ach), hs: N(v.hs),
        ups: v.ups, clk: v.clk, reb: v.reb, cos: v.cos,
        ver: v.v || "", t: N(v.t),
        online: !!on[uid] && !(bans && bans[uid]), banned: !!(bans && bans[uid]), flagged: !!f, flagReason: f ? String(f.reason || "") : ""
      };
      p.st = status(p, now);
      rows.push(p);
    });
    return { rows, at: now, banDenied: !bans, cleaned: stale.length };
  }

  function visible() {
    if (!data) return [];
    const list = data.rows.filter(p => {
      if (filt === "online") return p.st.state === "online";
      if (filt === "offline") return p.st.state === "offline";
      if (filt === "warn") return p.st.warn;
      if (filt === "banned") return p.banned;
      if (filt === "flagged") return p.flagged;
      return true;
    });
    const qq = q.trim().toLowerCase();
    const sel = qq ? list.filter(p => String(p.name).toLowerCase().includes(qq) || p.uid.toLowerCase().includes(qq)) : list;
    return sel.sort((a, b) => N(b[sortBy]) - N(a[sortBy]) || (a.name > b.name ? 1 : -1));
  }

  function cell(v, has) { return has === false || v == null ? "—" : fmt(N(v)); }

  function render() {
    if (!ov || !data) return;
    const now = Date.now();
    const all = data.rows;
    const cnt = {
      on: all.filter(p => p.st.state === "online").length,
      warn: all.filter(p => p.st.warn).length,
      ban: all.filter(p => p.banned).length,
      flag: all.filter(p => p.flagged).length,
      money: all.reduce((a, p) => a + p.money, 0),
      griss: all.reduce((a, p) => a + p.griss, 0)
    };
    ov.querySelector("#act-at").textContent = "данные на " + new Date(data.at).toLocaleTimeString("ru-RU");
    ov.querySelector("#act-sum").innerHTML = `
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px;">
        <span class="act-chip">Всего игроков: <b>${all.length}</b></span>
        <span class="act-chip" style="background:#14532d;">🟢 онлайн: <b>${cnt.on}</b></span>
        <span class="act-chip" style="background:${cnt.warn ? "#7f1d1d" : "#1e293b"};">⚠ не пишут в таблицу: <b>${cnt.warn}</b></span>
        <span class="act-chip">🚫 забанено: <b>${cnt.ban}</b></span>
        <span class="act-chip">⚠ с метками: <b>${cnt.flag}</b></span>
        <span class="act-chip">$ всего: <b>${fmt(cnt.money)}</b></span>
        <span class="act-chip">🎩 гриссов всего: <b>${fmt(cnt.griss)}</b></span>
      </div>
      ${data.cleaned ? `<div style="font-size:12px;color:#86efac;margin-bottom:6px;">Убрано из онлайна забаненных: ${data.cleaned}</div>` : ""}
      ${data.banDenied ? `<div style="font-size:12px;color:#fca5a5;margin-bottom:6px;">Список банов не читается: проверь правила базы (bans → .read для владельца).</div>` : ""}
      <div style="font-size:11px;color:#94a3b8;margin-bottom:8px;">Строка «⚠ не пишет» = игрок онлайн, а его запись в таблице старше 10 мин: значит запись не проходит (правила или старая версия игры). «—» = поле ещё не записывалось новой версией.</div>`;
    const sel = (id, opts, cur) => `<select id="${id}" style="border-radius:8px;border:none;padding:7px;">${opts.map(o => `<option value="${o[0]}" ${o[0] === cur ? "selected" : ""}>${o[1]}</option>`).join("")}</select>`;
    ov.querySelector("#act-ctl").innerHTML = `
      <input id="act-q" placeholder="поиск по нику или id" value="${esc(q)}" style="flex:1;min-width:120px;border-radius:8px;border:none;padding:7px;">
      ${sel("act-f", FILTERS, filt)} ${sel("act-s", SORTS, sortBy)}
      <button id="act-r" style="border:none;border-radius:8px;padding:7px 10px;font-weight:800;background:#0284c7;color:#fff;cursor:pointer;">↻</button>`;

    const list = visible();
    const head = `<tr>${["Игрок", "Статус", "Деньги", "Гриссы", "Теги", "Серия", "Ачивки", "Шлемы", "Улучш.", "Перерожд.", "Клики", "Одежда", "Версия", "Запись в таблице"].map(h => `<th>${h}</th>`).join("")}</tr>`;
    const body = list.map(p => {
      const s = p.st;
      const badges = [
        s.state === "online" ? `<span style="color:#4ade80;">🟢 онлайн</span>` : `<span style="color:#94a3b8;">⚫ не в сети</span>`,
        s.warn ? `<span style="color:#fca5a5;">⚠ не пишет</span>` : "",
        s.noRecord ? `<span style="color:#fcd34d;">нет записи</span>` : "",
        p.banned ? `<span style="color:#f87171;">🚫 бан</span>` : "",
        p.flagged ? `<span style="color:#fcd34d;" title="${esc(p.flagReason)}">⚠ метка</span>` : ""
      ].filter(Boolean).join("<br>");
      const bg = s.warn ? "background:#451a1a;" : (p.banned ? "background:#2a1020;" : "");
      return `<tr style="${bg}">
        <td><div style="font-weight:800;">${esc(p.name)}</div><div style="font-size:10px;opacity:.55;word-break:break-all;">${esc(p.uid)}</div></td>
        <td>${badges || "—"}</td>
        <td>$${esc(p.moneyStr || fmt(p.money))}</td>
        <td>${fmt(p.griss)}</td><td>${fmt(p.tags)}</td><td>${fmt(p.best)}</td><td>${fmt(p.ach)}</td><td>${fmt(p.hs)}</td>
        <td>${cell(p.ups, p.ups != null)}</td><td>${cell(p.reb, p.reb != null)}</td><td>${cell(p.clk, p.clk != null)}</td><td>${cell(p.cos, p.cos != null)}</td>
        <td>${esc(p.ver) || "—"}</td>
        <td style="white-space:nowrap;">${ago(p.t, now)}</td>
      </tr>`;
    }).join("");
    ov.querySelector("#act-body").innerHTML = list.length
      ? `<table style="width:100%;border-collapse:collapse;font-size:12px;">${head}${body}</table>`
      : `<div style="padding:20px;text-align:center;opacity:.7;">Никого не найдено.</div>`;
  }

  async function refresh() {
    if (!ov || loading) return;
    loading = true;
    const st = ov.querySelector("#act-at"); if (st) st.textContent = "обновляю…";
    try { data = await load(); render(); }
    catch (e) { const b = ov && ov.querySelector("#act-body"); if (b) b.innerHTML = `<div style="padding:20px;color:#fca5a5;">Не загрузилось: ${esc(e.message || e)}<br><small>Проверь правила базы (database.rules.json)</small></div>`; }
    finally { loading = false; }
  }

  function close() {
    if (timer) { clearInterval(timer); timer = null; }
    if (ov) { ov.remove(); ov = null; }
  }

  function open() {
    if (ov) return;
    ov = document.createElement("div"); ov.id = "act-ov";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.8);z-index:13600;display:flex;align-items:center;justify-content:center;padding:10px;font-family:system-ui,sans-serif;";
    ov.innerHTML = `<style>
        #act-ov .act-chip{background:#1e293b;border-radius:8px;padding:4px 8px;font-size:12px;}
        #act-ov th{position:sticky;top:0;background:#1e293b;text-align:left;padding:6px 8px;font-size:11px;white-space:nowrap;color:#cbd5e1;}
        #act-ov td{padding:6px 8px;border-bottom:1px solid #1e293b;vertical-align:top;white-space:nowrap;}
      </style>
      <div style="background:#0f172a;color:#fff;border-radius:16px;width:100%;max-width:1200px;height:92vh;display:flex;flex-direction:column;padding:12px;box-sizing:border-box;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;">
          <div><b style="font-size:18px;">👥 Активность игроков</b> <span id="act-at" style="font-size:11px;opacity:.6;margin-left:6px;"></span></div>
          <button data-x style="border:none;background:#e2e8f0;border-radius:10px;padding:4px 10px;cursor:pointer;">✕</button>
        </div>
        <div id="act-sum"></div>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;" id="act-ctl"></div>
        <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:8px;">${FILTERS.map(f => `<button data-filt="${f[0]}" style="border:none;border-radius:8px;padding:5px 8px;font-size:12px;font-weight:700;cursor:pointer;background:#1e293b;color:#fff;">${f[1]}</button>`).join("")}</div>
        <div id="act-body" style="overflow:auto;flex:1;background:#111827;border-radius:10px;"><div style="padding:20px;text-align:center;opacity:.7;">Загрузка…</div></div>
      </div>`;
    ov.addEventListener("click", e => {
      if (e.target === ov || e.target.hasAttribute("data-x")) return close();
      const fb = e.target.closest("[data-filt]"); if (fb) { filt = fb.getAttribute("data-filt"); return render(); }
      if (e.target.id === "act-r" || e.target.closest("#act-r")) return refresh();
    });
    ov.addEventListener("input", e => { if (e.target.id === "act-q") { q = e.target.value; render(); } });
    ov.addEventListener("change", e => { if (e.target.id === "act-f") { filt = e.target.value; render(); } if (e.target.id === "act-s") { sortBy = e.target.value; render(); } });
    // пока открыта вкладка, клавиши не уходят в игру (иначе ввод в поиск не работает)
    ["keydown", "keyup", "keypress"].forEach(ev => ov.addEventListener(ev, e => e.stopPropagation()));
    document.body.appendChild(ov);
    refresh();
    timer = setInterval(refresh, 15000);
  }

  function addTab() {
    if (document.getElementById("act-tab")) return;
    const lb = document.querySelector('.tab-btn[data-tab="leaderboard"]'); if (!lb) return;
    const b = document.createElement("button"); b.id = "act-tab"; b.className = "tab-btn";
    b.setAttribute("data-tab", "activity"); b.textContent = "👥 Активность";
    b.style.cssText = "background:#0f766e;color:#fff;";
    lb.parentNode.insertBefore(b, lb.nextSibling);
    // перехватываем клик раньше основного обработчика вкладок (как у «🛠 Админ»)
    document.addEventListener("click", e => {
      const t = e.target.closest && e.target.closest('[data-tab="activity"]');
      if (!t) return;
      e.stopImmediatePropagation(); e.preventDefault(); open();
    }, true);
  }
  function removeTab() { const b = document.getElementById("act-tab"); if (b) b.remove(); close(); }

  g.addEventListener("vrauthchange", async () => {
    const u = O() && O().user;
    if (!u) { removeTab(); return; }
    try { if (await g.VRBoard.isDev(u.uid)) addTab(); else removeTab(); } catch (e) { removeTab(); }
  });

  // _set нужен только тестам: подставить данные и фильтры без похода в базу
  g.VRActivity = { open, close, status, STALE_MS, _load: load, _visible: visible, _ago: ago,
    _set(d, f, s, qq) { data = d; filt = f; sortBy = s; q = qq; } };
})(window);
