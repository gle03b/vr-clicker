/* ==== СКАЛАЗ (новогодняя лимитка): захват в базе, улучшение в мини-игре «гора» ==== */
(function (g) {
  "use strict";
  const S = () => g.gameState;
  const HS = () => (g.VRShop && g.VRShop.HEADSETS) || [];
  const IDX = () => HS().findIndex(h => h.limited === "skalaz");
  const CAP = 1e27, START = 1e16, LIMIT = 10;
  const fmt = n => (typeof g.formatNumber === "function" ? g.formatNumber(n) : String(Math.round(n)));

  function toast(msg) {
    const t = document.createElement("div");
    t.style.cssText = "position:fixed;left:50%;top:14px;transform:translateX(-50%);background:#0f172a;color:#fff;padding:9px 16px;border-radius:12px;font:700 14px system-ui,sans-serif;z-index:17000;box-shadow:0 8px 24px rgba(0,0,0,.35);";
    t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 2600);
  }
  function save() {
    try { g.saveGame && g.saveGame(); } catch (e) {}
    try { g.updateUI && g.updateUI(); } catch (e) {}
    refreshBtn();
  }
  function owned() { const s = S(), i = IDX(); return !!(s && i >= 0 && (s.ownedHeadsets || []).includes(i)); }
  function equipped() { const s = S(), i = IDX(); return !!(s && i >= 0 && s.equippedHeadset === i); }

  /* ---------- захват шлема: общий счётчик на весь сервер ---------- */
  function claim() {
    const s = S(), idx = IDX();
    if (!s || idx < 0) return;
    if ((s.ownedHeadsets || []).includes(idx)) return toast("Шлем уже у тебя");
    const O = g.VROnline;
    if (!O || !O.user || !O.db) return toast("Войди в аккаунт, чтобы забрать");
    O.db.ref("limited/skalaz").transaction(v => {
      const n = Number(v) || 0;
      return n < LIMIT ? n + 1 : undefined;
    }, (err, committed) => {
      if (err) return toast("Не получилось. Попробуй ещё раз");
      if (!committed) return toast("Шлем уже разобрали");
      const st = S(); if (!st) return;
      st.ownedHeadsets = st.ownedHeadsets || [];
      if (!st.ownedHeadsets.includes(idx)) st.ownedHeadsets.push(idx);
      st.equippedHeadset = idx;
      if (!st.skalazCpc) st.skalazCpc = START;
      toast("🥽 СКАЛОЛАЗ твой!");
      save();
    }, false);
  }

  /* ---------- кнопка улучшения в меню: только когда шлем в руках ---------- */
  function ensureBtn() {
    if (document.getElementById("skz-up-btn")) return;
    const tb = document.querySelector('.tab-btn[data-tab="headsets"]'); if (!tb) return;
    const b = document.createElement("button");
    b.id = "skz-up-btn"; b.className = "tab-btn"; b.textContent = "🧗 Улучшить СКАЛОЛАЗ";
    b.style.cssText = "background:linear-gradient(135deg,#0f766e,#0369a1);color:#fff;display:none;";
    b.addEventListener("click", e => { e.stopImmediatePropagation(); e.preventDefault(); openMini(); }, true);
    tb.parentNode.insertBefore(b, tb.nextSibling);
  }
  function refreshBtn() { const b = document.getElementById("skz-up-btn"); if (b) b.style.display = equipped() ? "" : "none"; }

  /* ---------- награда за прохождение: +5% от текущего дохода за клик, потолок 1Oc ---------- */
  function reward() {
    const s = S(); if (!s) return "";
    const cur = Number(s.skalazCpc) || START;
    if (cur >= CAP) return "Максимум: 1Oc за клик";
    s.skalazCpc = Math.min(CAP, cur * 1.05);
    save();
    return "+5%! Теперь " + fmt(s.skalazCpc) + " за клик";
  }

  /* ---------- мини-игра: лезь на гору по выступам ---------- */
  function openMini() {
    if (!owned()) return;
    if (document.getElementById("skz-mini")) return;
    const ov = document.createElement("div"); ov.id = "skz-mini";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.92);z-index:16000;display:flex;align-items:center;justify-content:center;padding:10px;font-family:system-ui,sans-serif;color:#fff;";
    const btn = "border:none;border-radius:12px;padding:10px 14px;font-weight:800;font-size:15px;cursor:pointer;background:#1e293b;color:#fff;touch-action:none;user-select:none;";
    ov.innerHTML = `<div style="width:100%;max-width:340px;text-align:center;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><b style="font-size:17px;">🧗 СКАЛОЛАЗ: взберись на гору</b><button data-x style="border:none;background:#e2e8f0;border-radius:10px;padding:4px 10px;cursor:pointer;">✕</button></div>
      <div id="skz-info" style="font-size:13px;opacity:.9;margin-bottom:6px;"></div>
      <canvas id="skz-cv" width="320" height="480" style="width:100%;max-width:320px;border-radius:14px;"></canvas>
      <div style="display:flex;gap:8px;margin-top:8px;justify-content:center;">
        <button data-k="l" style="${btn}">◀</button><button data-k="j" style="${btn}">⤒ Прыжок</button><button data-k="r" style="${btn}">▶</button>
      </div>
      <div style="font-size:12px;opacity:.7;margin-top:6px;">Прыжок: Пробел или W. Влево и вправо: A и D или стрелки.</div>
      <button id="skz-go" style="margin-top:8px;${btn}background:#15803d;">Старт</button>
    </div>`;
    document.body.appendChild(ov);

    const cv = ov.querySelector("#skz-cv"), c = cv.getContext("2d");
    const W = 320, H = 480, GOAL = 1500, GRAV = 1500, JUMP = 660, SPD = 200;
    const keys = { l: false, r: false, j: false };
    let ledges = [], pl = null, state = "ready", raf = 0, last = 0, msg = "";

    function reset() {
      ledges = [{ x: 40, y: 0, w: 240 }];
      let y = 0;
      while (y < GOAL + 200) {
        y += 70 + Math.random() * 40;
        const w = 70 + Math.random() * 30;
        ledges.push({ x: 10 + Math.random() * (W - 20 - w), y, w });
      }
      pl = { x: W / 2, y: 0, vy: 0, on: true };
      state = "play"; msg = "";
      ov.querySelector("#skz-go").textContent = "Старт";
    }
    const under = (x, y) => ledges.find(L => x >= L.x - 6 && x <= L.x + L.w + 6 && Math.abs(L.y - y) < 1.5);

    function physics(dt) {
      const sub = 4, h = dt / sub;
      for (let i = 0; i < sub; i++) {
        if (pl.on && !under(pl.x, pl.y)) pl.on = false;
        if (keys.j && pl.on) { pl.vy = JUMP; pl.on = false; }
        const dir = (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
        pl.x = Math.max(4, Math.min(W - 4, pl.x + dir * SPD * h));
        const prevY = pl.y;
        pl.vy -= GRAV * h; pl.y += pl.vy * h;
        if (pl.vy <= 0) {
          for (const L of ledges) {
            if (pl.x >= L.x - 6 && pl.x <= L.x + L.w + 6 && prevY >= L.y - .5 && pl.y <= L.y) {
              pl.y = L.y; pl.vy = 0; pl.on = true; break;
            }
          }
        }
        if (pl.y >= GOAL) { state = "win"; msg = "🏆 Вершина! " + reward(); break; }
        if (pl.y < -80) { state = "fail"; msg = "Сорвался. Попробуй ещё раз"; break; }
      }
    }

    function draw() {
      const cam = Math.max(0, pl ? pl.y - 220 : 0);
      const sy = wy => H - 30 - (wy - cam);
      const sky = c.createLinearGradient(0, 0, 0, H);
      sky.addColorStop(0, "#7dd3fc"); sky.addColorStop(1, "#e0f2fe");
      c.fillStyle = sky; c.fillRect(0, 0, W, H);
      c.fillStyle = "#cbd5e1"; c.beginPath(); c.moveTo(0, H);
      for (let x = 0; x <= W; x += 40) c.lineTo(x, H - 120 - 40 * Math.abs(Math.sin(x / 60)));
      c.lineTo(W, H); c.fill();
      for (const L of ledges) {
        const y = sy(L.y);
        if (y > H + 20 || y < -20) continue;
        c.fillStyle = "#6b7280"; c.fillRect(L.x, y, L.w, 14);
        c.fillStyle = "#ffffff"; c.fillRect(L.x, y - 4, L.w, 5);
      }
      const gy = sy(GOAL);
      c.fillStyle = "#14532d"; c.beginPath(); c.moveTo(W / 2, gy - 90); c.lineTo(W / 2 - 34, gy); c.lineTo(W / 2 + 34, gy); c.fill();
      c.fillStyle = "#fde047"; c.beginPath(); c.arc(W / 2, gy - 96, 6, 0, 6.3); c.fill();
      if (pl) {
        const x = pl.x, y = sy(pl.y);
        c.fillStyle = "#f97316"; c.fillRect(x - 7, y - 22, 14, 18);
        c.fillStyle = "#fde68a"; c.beginPath(); c.arc(x, y - 27, 6, 0, 6.3); c.fill();
      }
      if (state !== "play") {
        c.fillStyle = "rgba(2,6,23,.55)"; c.fillRect(0, H / 2 - 40, W, 80);
        c.fillStyle = "#fff"; c.font = "bold 15px system-ui"; c.textAlign = "center";
        c.fillText(state === "ready" ? "Нажми Старт" : msg, W / 2, H / 2 + 5);
      }
    }

    function tick(t) {
      if (!document.getElementById("skz-mini")) return;
      const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
      if (state === "play") physics(dt);
      draw();
      if (state === "win" || state === "fail") {
        ov.querySelector("#skz-go").textContent = "Ещё раз";
        ov.querySelector("#skz-info").textContent = msg;
      }
      raf = requestAnimationFrame(tick);
    }

    const info = () => { const s = S(); const cur = s ? Number(s.skalazCpc) || START : START; ov.querySelector("#skz-info").textContent = "Сейчас: " + fmt(cur) + " за клик. Прохождение: +5%. Максимум: 1Oc за клик."; };
    const kmap = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", Space: "j", KeyW: "j", ArrowUp: "j" };
    const down = e => {
      const k = kmap[e.code]; if (!k) return;
      e.preventDefault(); e.stopPropagation(); keys[k] = true;
    };
    const up = e => { const k = kmap[e.code]; if (k) { e.stopPropagation(); keys[k] = false; } };
    document.addEventListener("keydown", down, true);
    document.addEventListener("keyup", up, true);

    ov.querySelectorAll("[data-k]").forEach(b => {
      const k = b.getAttribute("data-k");
      const on = () => { keys[k] = true; }, off = () => { keys[k] = false; };
      b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off);
      b.addEventListener("pointerleave", off); b.addEventListener("pointercancel", off);
    });
    ov.querySelector("#skz-go").onclick = () => { reset(); };
    ov.onclick = e => {
      if (e.target === ov || e.target.hasAttribute("data-x")) close();
    };
    function close() {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", down, true);
      document.removeEventListener("keyup", up, true);
      ov.remove();
      refreshBtn();
    }

    info(); reset(); state = "ready"; last = performance.now();
    draw();
    raf = requestAnimationFrame(tick);
    // Старт нажат: запускаем забег
    ov.querySelector("#skz-go").onclick = () => { reset(); };
  }

  setInterval(() => { ensureBtn(); refreshBtn(); }, 1000);
  g.VRSkalaz = { claim, openMini, owned, equipped, reward };
})(window);
