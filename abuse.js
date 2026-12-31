/* ==== АДМИН АБЬЮЗ (для всех игроков) ====
   Слушает три места в базе (читать может любой, писать только владелец):
   abuse/msgs   — текстовые объявления (показываются сверху поверх любого экрана)
   abuse/fx     — эффекты: молнии, салют, босс появился, таймер с отсчётом до нуля
   abuse/boost  — временный буст дохода (×1.5 и т.д.), после окончания срока пропадает
   Плюс: временные лимитки (timedHs) пропадают, когда истёк срок. */
(function (g) {
  "use strict";

  const LOADED_AT = Date.now();
  const MAX_MULT = 5, MAX_BOOST_MIN = 1440, MAX_TIMER_MIN = 240;
  let boost = { mult: 1, endAt: 0 };
  const seen = new Set();
  let rootEl = null, msgsEl = null, timerEl = null, boostEl = null, fxStarted = false;

  /* ---------- чистая логика (проверяется тестами) ---------- */
  // значение из abuse/boost -> {mult, endAt}; устаревший или пустой буст -> mult 1
  function applyBoostValue(v, now) {
    if (!v || typeof v !== "object") return { mult: 1, endAt: 0 };
    const t = Number(v.t) || now, mins = Math.min(MAX_BOOST_MIN, Math.max(1, Number(v.minutes) || 0));
    const mult = Math.min(MAX_MULT, Math.max(1, Number(v.mult) || 1));
    const endAt = t + mins * 60000;
    if (now >= endAt) return { mult: 1, endAt: 0 };
    return { mult: mult, endAt: endAt };
  }
  // временные шлемы: истёкшие убираем из владения (и снимаем, если надет). Возвращает true, если что-то изменилось.
  function expireTimedHs(s, now) {
    if (!s || !s.timedHs || typeof s.timedHs !== "object") return false;
    let changed = false;
    for (const k of Object.keys(s.timedHs)) {
      const row = s.timedHs[k] || {};
      if (now < (Number(row.until) || 0)) continue;
      const idx = Number(k);
      s.ownedHeadsets = (s.ownedHeadsets || []).filter(i => i !== idx);
      if (s.equippedHeadset === idx) s.equippedHeadset = 0;
      delete s.timedHs[k];
      changed = true;
    }
    return changed;
  }
  // показываем событие только если оно пришло недавно (не старые объявления при входе)
  function isFresh(v, loadedAt) { return !(v && v.t && Number(v.t) < loadedAt - 60000); }
  function fmtTime(ms) {
    const s = Math.max(0, Math.ceil(ms / 1000));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  g.VRBoost = function () { return Date.now() < boost.endAt ? boost.mult : 1; };
  g.VRAbuse = { applyBoostValue, expireTimedHs, isFresh, fmtTime, MAX_MULT, MAX_BOOST_MIN, MAX_TIMER_MIN };

  /* ---------- слой поверх всех экранов ---------- */
  function ensureLayer() {
    if (rootEl) return rootEl;
    const st = document.createElement("style");
    st.textContent = `
      @keyframes abz-in{from{opacity:0;transform:translate(-50%,-12px)}to{opacity:1;transform:translate(-50%,0)}}
      @keyframes abz-flash{0%{opacity:0}10%{opacity:.9}20%{opacity:.1}30%{opacity:.7}100%{opacity:0}}
      @keyframes abz-bolt{0%{opacity:0}5%{opacity:1}30%{opacity:.6}100%{opacity:0}}
      @keyframes abz-shake{0%,100%{transform:translate(-50%,0)}10%{transform:translate(-52%,2px)}20%{transform:translate(-48%,-2px)}30%{transform:translate(-53%,1px)}40%{transform:translate(-47%,-1px)}50%{transform:translate(-50%,2px)}}
      @keyframes abz-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}`;
    document.head.appendChild(st);
    rootEl = document.createElement("div");
    rootEl.id = "abuse-root";
    rootEl.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:20000;overflow:hidden;font-family:system-ui,sans-serif;";
    document.body.appendChild(rootEl);
    msgsEl = document.createElement("div");
    msgsEl.style.cssText = "position:absolute;top:10px;left:0;right:0;display:flex;flex-direction:column;align-items:center;gap:6px;padding:0 8px;";
    rootEl.appendChild(msgsEl);
    return rootEl;
  }

  function showMessage(from, text) {
    ensureLayer();
    const box = document.createElement("div");
    box.style.cssText = "max-width:92vw;background:rgba(15,23,42,.95);color:#fff;border:2px solid #f59e0b;border-radius:14px;padding:10px 16px;font-weight:700;font-size:15px;pointer-events:auto;cursor:pointer;box-shadow:0 10px 30px rgba(0,0,0,.4);animation:abz-in .3s ease;text-align:center;";
    box.innerHTML = `<div style="font-size:12px;color:#fbbf24;">📢 ${esc(from || "Администратор")}</div><div style="white-space:pre-wrap;">${esc(text)}</div>`;
    box.onclick = () => box.remove();
    msgsEl.appendChild(box);
    setTimeout(() => box.remove(), 12000);
  }

  function flash(color) {
    ensureLayer();
    const f = document.createElement("div");
    f.style.cssText = `position:absolute;inset:0;background:${color};animation:abz-flash 1.2s ease-out forwards;`;
    rootEl.appendChild(f);
    setTimeout(() => f.remove(), 1400);
  }

  function lightning(text) {
    ensureLayer(); flash("#e0f2fe");
    const W = window.innerWidth, H = window.innerHeight;
    for (let b = 0; b < 3; b++) {
      let x = W * (0.2 + Math.random() * 0.6), y = 0;
      let d = "M" + x + " " + y;
      while (y < H * 0.9) { y += H / 12; x += (Math.random() - 0.5) * 80; d += " L" + x + " " + y; }
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.setAttribute("width", W); svg.setAttribute("height", H);
      svg.style.cssText = `position:absolute;left:0;top:0;animation:abz-bolt ${1 + b * 0.2}s ease-out forwards;`;
      svg.innerHTML = `<path d="${d}" fill="none" stroke="#fde047" stroke-width="5" stroke-linejoin="round" style="filter:drop-shadow(0 0 8px #facc15)"/>`;
      rootEl.appendChild(svg);
      setTimeout(() => svg.remove(), 2200);
    }
    if (text) showMessage("⚡", text);
    if (g.VRSound && g.VRSound.play) { try { g.VRSound.play("boss"); } catch (e) {} }
  }

  function fireworks(seconds) {
    ensureLayer();
    const cv = document.createElement("canvas");
    cv.width = window.innerWidth; cv.height = window.innerHeight;
    cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%;";
    rootEl.appendChild(cv);
    const ctx = cv.getContext("2d");
    const parts = [];
    const colors = ["#f87171", "#fbbf24", "#34d399", "#60a5fa", "#f472b6", "#a78bfa"];
    const burst = () => {
      const x = cv.width * (0.15 + Math.random() * 0.7), y = cv.height * (0.15 + Math.random() * 0.4), c = colors[(Math.random() * colors.length) | 0];
      for (let i = 0; i < 40; i++) {
        const a = (Math.PI * 2 * i) / 40, sp = 2 + Math.random() * 3;
        parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 60 + Math.random() * 30, c });
      }
    };
    const end = Date.now() + seconds * 1000;
    let last = 0;
    const step = () => {
      if (!cv.isConnected) return;
      if (Date.now() < end && Date.now() - last > 450) { burst(); last = Date.now(); }
      ctx.clearRect(0, 0, cv.width, cv.height);
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.05; p.life--;
        ctx.globalAlpha = Math.max(0, p.life / 90); ctx.fillStyle = p.c;
        ctx.fillRect(p.x, p.y, 3, 3);
        if (p.life <= 0) parts.splice(i, 1);
      }
      ctx.globalAlpha = 1;
      if (Date.now() < end || parts.length) requestAnimationFrame(step); else cv.remove();
    };
    requestAnimationFrame(step);
  }

  function bossAppeared(text) {
    ensureLayer(); flash("rgba(220,38,38,.8)");
    const b = document.createElement("div");
    b.style.cssText = "position:absolute;top:38%;left:50%;transform:translateX(-50%);background:rgba(45,0,0,.9);color:#fff;border:3px solid #ef4444;border-radius:18px;padding:16px 24px;font-size:26px;font-weight:900;text-align:center;box-shadow:0 0 40px #ef4444;animation:abz-shake .4s linear 7;";
    b.innerHTML = `🔥 БОСС ПОЯВИЛСЯ!${text ? `<div style="font-size:15px;font-weight:700;margin-top:6px;">${esc(text)}</div>` : ""}`;
    rootEl.appendChild(b);
    setTimeout(() => b.remove(), 3000);
    if (g.VRSound && g.VRSound.play) { try { g.VRSound.play("boss"); } catch (e) {} }
  }

  // таймер: отсчёт до нуля; при нуле салют
  function timer(endAt, text) {
    ensureLayer();
    if (timerEl) timerEl.remove();
    timerEl = document.createElement("div");
    timerEl.style.cssText = "position:absolute;top:10px;right:10px;background:rgba(15,23,42,.95);color:#fff;border:2px solid #a78bfa;border-radius:14px;padding:10px 14px;text-align:center;font-weight:800;min-width:150px;animation:abz-pulse 1s ease-in-out infinite;";
    rootEl.appendChild(timerEl);
    const tick = () => {
      if (!timerEl) return;
      const left = endAt - Date.now();
      if (left <= 0) {
        timerEl.innerHTML = `<div style="font-size:12px;color:#c4b5fd;">${esc(text || "Админ абьюз")}</div><div style="font-size:22px;">🎉 Время вышло!</div>`;
        fireworks(4);
        const old = timerEl; timerEl = null;
        setTimeout(() => old.remove(), 6000);
        return;
      }
      timerEl.innerHTML = `<div style="font-size:12px;color:#c4b5fd;">${esc(text || "Админ абьюз")}</div><div style="font-size:26px;letter-spacing:1px;">${fmtTime(left)}</div>`;
      setTimeout(tick, 250);
    };
    tick();
  }

  function renderBoost() {
    const now = Date.now();
    if (now >= boost.endAt) {
      if (boostEl) { boostEl.remove(); boostEl = null; }
      return;
    }
    ensureLayer();
    if (!boostEl) {
      boostEl = document.createElement("div");
      boostEl.style.cssText = "position:absolute;bottom:12px;left:12px;background:rgba(124,58,237,.95);color:#fff;border-radius:12px;padding:6px 12px;font-weight:800;font-size:14px;box-shadow:0 6px 18px rgba(0,0,0,.35);";
      rootEl.appendChild(boostEl);
    }
    boostEl.textContent = "⚡ Буст дохода ×" + boost.mult + " · " + fmtTime(boost.endAt - now);
  }

  /* ---------- приём событий из базы ---------- */
  function onMsg(key, v) {
    if (!v || seen.has(key) || !isFresh(v, LOADED_AT)) return;
    seen.add(key);
    showMessage(v.from, String(v.text || "").slice(0, 300));
  }
  function onFx(key, v) {
    if (!v || seen.has(key) || !isFresh(v, LOADED_AT)) return;
    seen.add(key);
    const text = String(v.text || "").slice(0, 200);
    const now = Date.now(), t = Number(v.t) || now;
    if (v.type === "lightning") lightning(text);
    else if (v.type === "fireworks") { fireworks(5); if (text) showMessage(v.from, text); }
    else if (v.type === "boss") bossAppeared(text);
    else if (v.type === "timer") {
      const mins = Math.min(MAX_TIMER_MIN, Math.max(1, Number(v.minutes) || 10));
      const endAt = t + mins * 60000;
      if (endAt > now) timer(endAt, text);
    }
  }
  function onBoost(v) {
    boost = applyBoostValue(v, Date.now());
    renderBoost();
  }

  function attach(db) {
    db.ref("abuse/msgs").limitToLast(1).on("child_added", s => onMsg(s.key, s.val()));
    db.ref("abuse/fx").limitToLast(1).on("child_added", s => onFx(s.key, s.val()));
    db.ref("abuse/boost").on("value", s => onBoost(s.val()));
  }
  function waitForDb() {
    const db = g.VROnline && g.VROnline.db;
    if (db) { try { attach(db); } catch (e) {} return; }
    setTimeout(waitForDb, 1500);
  }

  // истечение временных лимиток и обновление буста на экране
  setInterval(() => {
    renderBoost();
    const s = g.gameState;
    if (s && expireTimedHs(s, Date.now())) {
      try { if (typeof g.saveGame === "function") g.saveGame(); } catch (e) {}
      try { if (typeof g.updateUI === "function") g.updateUI(); } catch (e) {}
      try { if (typeof g.toast === "function") g.toast("⏳ Временный шлем закончился"); } catch (e) {}
    }
  }, 1000);

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => setTimeout(waitForDb, 500));
  else setTimeout(waitForDb, 500);
})(window);
