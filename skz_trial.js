/* ==== СКАЛОЛАЗ: испытания по пути к ёлке (8 станций, ворота откроются после всех) ==== */
(function (g) {
  "use strict";
  const KEY = "vr_skz_trials_v1";
  // станции расставлены по кругу вокруг ёлки: по пути туда придётся пройти все
  const STATIONS = [
    { id: 1, title: "Загадка-парадокс", kind: "riddle",
      q: "Чем больше из меня берёшь, тем больше я становлюсь. Кто я?", a: ["яма", "ямка", "дыра"] },
    { id: 2, title: "Цветная память", kind: "memory" },
    { id: 3, title: "Найди продолжение", kind: "riddle",
      q: "1, 1, 2, 6, 24, ?  Какое число должно быть на месте знака вопроса?", a: ["120"] },
    { id: 4, title: "Коварный вопрос", kind: "riddle",
      q: "Что можно сломать, даже не прикасаясь к этому?", a: ["обещание", "слово", "обещание данное", "слово данное"] },
    { id: 5, title: "Пятнашки 3×3", kind: "sliding" },
    { id: 6, title: "Ловкость: 12 попаданий", kind: "reaction" },
    { id: 7, title: "Арифметика с подвохом", kind: "riddle",
      q: "Возьми 30 и прибавь половину от 20. Потом отними треть от 60. Что получилось?", a: ["20"] },
    { id: 8, title: "Последняя загадка", kind: "riddle",
      q: "Я высокий в детстве и низкий в старости, но никогда не расту вверх. Кто я?", a: ["свеча", "свечка", "свечи"] }
  ];

  const C = () => g.ForestDbg && g.ForestDbg.C;
  const norm = s => String(s || "").toLowerCase().replace(/ё/g, "е").replace(/[^а-яa-z0-9 ]/g, "").replace(/\s+/g, " ").trim();

  function load() { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } }
  let solved = load();
  const isSolved = id => solved.indexOf(id) >= 0;
  const count = () => solved.length;
  const total = () => STATIONS.length;

  function toast(msg) {
    const t = document.createElement("div");
    t.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:9px 16px;border-radius:12px;font:700 14px system-ui,sans-serif;z-index:17000;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:90vw;text-align:center;";
    t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 3200);
  }

  let cur = null; // открытое испытание

  function open(id) {
    if (cur) return;
    const st = STATIONS.find(s => s.id === id); if (!st) return;
    if (isSolved(id)) return toast("Это испытание уже пройдено");
    const c = C(); if (c) c.skzLock = true;
    try { if (document.pointerLockElement) document.exitPointerLock(); } catch (e) {}
    const ov = document.createElement("div"); ov.id = "skz-trial";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.92);z-index:16000;display:flex;align-items:center;justify-content:center;padding:12px;font-family:system-ui,sans-serif;color:#fff;";
    ov.innerHTML = `<div style="width:100%;max-width:380px;background:#111827;border-radius:18px;padding:16px;text-align:center;">
      <div style="font-size:12px;opacity:.7;">Испытание ${st.id} из ${STATIONS.length}</div>
      <div style="font-size:20px;font-weight:900;margin:2px 0 10px;">${st.title}</div>
      <div id="t-body"></div>
      <div id="t-msg" style="min-height:20px;margin-top:8px;font-weight:700;"></div>
      <button id="t-x" style="margin-top:10px;border:none;border-radius:10px;padding:8px 14px;background:#334155;color:#fff;font-weight:700;cursor:pointer;">Позже</button>
    </div>`;
    document.body.appendChild(ov);
    ["keydown", "keyup", "keypress"].forEach(ev => ov.addEventListener(ev, e => e.stopPropagation()));
    const body = ov.querySelector("#t-body");
    const msg = m => { ov.querySelector("#t-msg").textContent = m || ""; };
    const timers = [];
    const later = (f, ms) => { timers.push(setTimeout(f, ms)); };
    const ctx = { body, msg, later, done: () => finish(), fail: () => {}, alive: () => !!cur };
    function close() {
      timers.forEach(t => clearTimeout(t));
      if (ctx._reactionStop) ctx._reactionStop();
      cur = null;
      ov.remove();
      const cc = C(); if (cc) cc.skzLock = false;
    }
    function finish() {
      if (!isSolved(id)) { solved.push(id); try { localStorage.setItem(KEY, JSON.stringify(solved)); } catch (e) {} }
      close();
      if (solved.length >= STATIONS.length) toast("Все испытания пройдены! Путь к ёлке открыт");
      else toast("Испытание пройдено: " + solved.length + " из " + STATIONS.length);
    }
    ctx.done = finish;
    ov.querySelector("#t-x").onclick = close;
    cur = { id, close };
    if (st.kind === "riddle") riddle(ctx, st);
    else if (st.kind === "memory") memory(ctx);
    else if (st.kind === "sliding") sliding(ctx);
    else if (st.kind === "reaction") reaction(ctx);
  }

  function riddle(ctx, st) {
    ctx.body.innerHTML = `<div style="font-size:16px;line-height:1.4;margin-bottom:12px;">${st.q}</div>
      <input id="t-in" autocomplete="off" placeholder="твой ответ" style="width:100%;box-sizing:border-box;border-radius:10px;border:none;padding:10px;font-size:16px;">
      <button id="t-ok" style="margin-top:10px;width:100%;border:none;border-radius:10px;padding:10px;background:#15803d;color:#fff;font-weight:800;font-size:16px;cursor:pointer;">Ответить</button>`;
    const inp = ctx.body.querySelector("#t-in");
    const check = () => {
      const v = norm(inp.value);
      if (!v) return;
      if (st.a.map(norm).indexOf(v) >= 0) { ctx.msg("✓ Верно!"); ctx.later(ctx.done, 500); }
      else { ctx.msg("Неверно. Подумай ещё."); inp.select(); }
    };
    ctx.body.querySelector("#t-ok").onclick = check;
    inp.addEventListener("keydown", e => { if (e.key === "Enter") check(); });
    setTimeout(() => inp.focus(), 50);
  }

  function memory(ctx) {
    const cols = ["#ef4444", "#22c55e", "#3b82f6", "#eab308"];
    const lens = [4, 5, 6, 7];
    let round = 0, seq = [], input = [], busy = true;
    ctx.body.innerHTML = `<div id="t-info" style="margin-bottom:8px;"></div>
      <div id="t-grid" style="display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:250px;margin:0 auto;">${cols.map((c, i) => `<button data-p="${i}" style="height:95px;border:none;border-radius:14px;background:${c};opacity:.45;cursor:pointer;"></button>`).join("")}</div>`;
    const info = t => { ctx.body.querySelector("#t-info").textContent = t; };
    const pad = i => ctx.body.querySelector(`[data-p="${i}"]`);
    const flash = (i, ms) => { const b = pad(i); if (!b) return; b.style.opacity = "1"; ctx.later(() => { if (pad(i)) pad(i).style.opacity = ".45"; }, ms); };
    function startRound() {
      seq = []; for (let k = 0; k < lens[round]; k++) seq.push(Math.floor(Math.random() * 4));
      input = []; busy = true;
      info(`Раунд ${round + 1} из ${lens.length}: запомни порядок`);
      seq.forEach((p, k) => { ctx.later(() => flash(p, 450), 800 + k * 700); });
      ctx.later(() => { busy = false; info(`Раунд ${round + 1}: повтори порядок`); }, 800 + seq.length * 700 + 200);
    }
    ctx.body.querySelectorAll("[data-p]").forEach(b => {
      b.addEventListener("click", () => {
        if (busy) return;
        const p = +b.getAttribute("data-p");
        input.push(p); flash(p, 250);
        const k = input.length - 1;
        if (input[k] !== seq[k]) {
          busy = true; ctx.msg("Ошибка! Начнём сначала");
          round = 0; ctx.later(() => { ctx.msg(""); startRound(); }, 1400);
          return;
        }
        if (input.length === seq.length) {
          busy = true;
          round++;
          if (round >= lens.length) { ctx.msg("✓ Все раунды пройдены!"); ctx.later(ctx.done, 700); return; }
          ctx.msg("Верно!"); ctx.later(() => { ctx.msg(""); startRound(); }, 900);
        }
      });
    });
    ctx.later(startRound, 300);
  }

  function sliding(ctx) {
    // собираем 1..8 и пустое место (0), перемешиваем ходами: решение всегда есть
    let tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0], blank = 8, moves = 0;
    const nb = i => { const r = Math.floor(i / 3), c = i % 3, o = []; if (r > 0) o.push(i - 3); if (r < 2) o.push(i + 3); if (c > 0) o.push(i - 1); if (c < 2) o.push(i + 1); return o; };
    for (let k = 0; k < 400; k++) {
      const n = nb(blank), m = n[Math.floor(Math.random() * n.length)];
      tiles[blank] = tiles[m]; tiles[m] = 0; blank = m;
    }
    const solvedNow = () => tiles.every((t, i) => t === (i + 1) % 9);
    ctx.body.innerHTML = `<div id="t-info" style="margin-bottom:8px;font-size:14px;opacity:.85;">Ходов: 0. Собери числа по порядку, пустое место — в правом нижнем углу.</div>
      <div id="t-grid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-width:250px;margin:0 auto;"></div>`;
    const grid = ctx.body.querySelector("#t-grid");
    function render() {
      grid.innerHTML = tiles.map((t, i) => t === 0
        ? `<div style="height:70px;"></div>`
        : `<button data-i="${i}" style="height:70px;border:none;border-radius:12px;background:#1e40af;color:#fff;font-size:24px;font-weight:900;cursor:pointer;">${t}</button>`).join("");
      ctx.body.querySelector("#t-info").textContent = `Ходов: ${moves}. Собери числа по порядку, пустое место — в правом нижнем углу.`;
    }
    grid.addEventListener("click", e => {
      const b = e.target.closest("[data-i]"); if (!b) return;
      const i = +b.getAttribute("data-i");
      if (nb(blank).indexOf(i) < 0) return;
      tiles[blank] = tiles[i]; tiles[i] = 0; blank = i; moves++;
      render();
      if (solvedNow()) { ctx.msg("✓ Собрано!"); ctx.later(ctx.done, 600); }
    });
    render();
  }

  function reaction(ctx) {
    const need = 12, limit = 25;
    let hits = 0, left = limit, target = -1, timer = null, over = false;
    ctx.body.innerHTML = `<div id="t-info" style="margin-bottom:8px;font-size:14px;"></div>
      <div id="t-grid" style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px;max-width:260px;margin:0 auto;">${Array.from({ length: 16 }, (_, i) => `<button data-c="${i}" style="height:54px;border:none;border-radius:10px;background:#334155;cursor:pointer;"></button>`).join("")}</div>`;
    const info = () => { ctx.body.querySelector("#t-info").textContent = `Попаданий: ${hits} из ${need}. Осталось ${left} с`; };
    const paint = () => ctx.body.querySelectorAll("[data-c]").forEach(b => { b.style.background = (+b.getAttribute("data-c") === target) ? "#22c55e" : "#334155"; });
    const pick = () => { let t; do { t = Math.floor(Math.random() * 16); } while (t === target); target = t; paint(); };
    function stop() { over = true; if (timer) clearInterval(timer); timer = null; }
    timer = setInterval(() => {
      left--; info();
      if (left <= 0) {
        stop(); ctx.msg("Время вышло. Попробуй ещё раз");
        ctx.later(() => { ctx.msg(""); reaction(ctx); }, 1200);
      }
    }, 1000);
    ctx.body.querySelector("#t-grid").addEventListener("click", e => {
      const b = e.target.closest("[data-c]"); if (!b || over) return;
      if (+b.getAttribute("data-c") !== target) return;
      hits++; info();
      if (hits >= need) { stop(); ctx.msg("✓ Отлично!"); ctx.later(ctx.done, 600); return; }
      pick();
    });
    info(); pick();
    ctx._reactionStop = stop;
  }

  g.VRTrials = { STATIONS, open, isSolved, count, total, toast };
  // индикатор прогресса в лесу
  setInterval(() => {
    let h = document.getElementById("skz-count");
    const c = C();
    const show = !!(c && c.run && c.mode === "ny" && c.skz);
    if (!show) { if (h) h.style.display = "none"; return; }
    if (!h) {
      h = document.createElement("div"); h.id = "skz-count";
      h.style.cssText = "position:fixed;top:52px;right:12px;background:rgba(15,23,42,.8);color:#fff;padding:6px 10px;border-radius:10px;font:700 13px system-ui,sans-serif;z-index:9000;pointer-events:none;";
      document.body.appendChild(h);
    }
    h.style.display = "block";
    h.textContent = "🎄 Испытания: " + count() + " из " + STATIONS.length;
  }, 800);
})(window);
