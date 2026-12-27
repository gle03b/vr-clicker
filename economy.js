/* ==== ЭКОНОМИКА 1.3: ежедневный бонус, оффлайн-доход, ежедневные задания, грисси за теги ивента ==== */
(function (g) {
  "use strict";
  const EVENT_END = new Date(2027, 0, 8, 0, 0, 0).getTime(); // ивент до 8 января 2027 (локальное время)
  const OFF_MAX_SEC = 4 * 3600, OFF_RATE = 0.5;               // оффлайн: до 4 часов, 50% дохода
  const S = () => g.gameState;
  const VS = () => (g.VRShop && g.VRShop.getStats ? g.VRShop.getStats() : { cps: 0, cpc: 1 });
  const perSec = () => { const v = VS(); return (v.cps || 0) + (S().autoClicker ? (v.cpc || 0) * 4 : 0); };
  const hourIncome = () => perSec() * 3600;
  const fmt = n => (g.formatNumber ? g.formatNumber(n) : String(Math.round(n)));
  const pad = n => String(n).padStart(2, "0");
  const dayStr = d => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
  const today = () => dayStr(new Date());
  const yesterday = () => { const d = new Date(); d.setDate(d.getDate() - 1); return dayStr(d); };
  const eventActive = () => Date.now() < EVENT_END;
  const toast = (m, c) => { try { if (g.VRToast) g.VRToast(m, c); } catch (e) {} };
  const sound = n => { try { if (g.VRSound) g.VRSound.play(n); } catch (e) {} };
  const save = () => { try { if (typeof g.saveGame === "function") g.saveGame(); } catch (e) {} };
  const refresh = () => { try { if (typeof g.updateUI === "function") g.updateUI(); } catch (e) {} };

  /* ---------- генератор «случайности» по дате (одинаково на всех устройствах) ---------- */
  function rng(seed) {
    let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
    if (!h) h = 1;
    return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; };
  }

  /* ---------- ежедневный бонус ---------- */
  function daily() {
    const s = S(); if (!s.daily || typeof s.daily !== "object") s.daily = { day: null, quests: [], voiceMin: 0, last: null, streak: 0 };
    return s.daily;
  }
  function bonusMult(streak) { return Math.min(1 + 0.5 * (streak - 1), 3); } // день 1 ×1, день 2 ×1.5, … максимум ×3
  function bonusState() {
    const d = daily(); const claimed = d.last === today();
    const nextStreak = d.last === yesterday() ? (d.streak || 0) + 1 : 1;
    return { claimed, nextStreak, amount: Math.round(Math.max(1000, hourIncome()) * bonusMult(nextStreak)) };
  }
  function claimBonus() {
    const b = bonusState(); if (b.claimed) return;
    const d = daily(); d.last = today(); d.streak = b.nextStreak;
    S().money = (S().money || 0) + b.amount;
    sound("coin"); toast("🎁 Ежедневный бонус: +$" + fmt(b.amount) + " (день " + b.nextStreak + ")", "#16a34a");
    save(); refresh(); render();
  }

  /* ---------- ежедневные задания ---------- */
  const POOL = [
    { id: "tags", t: "Сделай {n} тегов в ГТаг", ns: [3, 5, 10], key: "tags" },
    { id: "clicks", t: "Нажми на шлем {n} раз", ns: [100, 300], key: "clicks" },
    { id: "helmet", t: "Купи {n} VR-шлем", ns: [1], key: "helmets" },
    { id: "upg", t: "Прокачай улучшения {n} раз", ns: [3, 5], key: "upgrades" },
    { id: "wall", t: "Сделай {n} прыжков от стены", ns: [5, 20], key: "wall" },
    { id: "voice", t: "Побудь в голосовом чате {n} мин", ns: [5, 10], key: "voice" }
  ];
  function counters() {
    const s = S(), st = s.stats || {};
    return {
      tags: s.totalGTagTags || 0, clicks: st.clicks || 0, helmets: (s.ownedHeadsets || []).length,
      upgrades: Object.values(s.upgradeLevels || {}).reduce((a, b) => a + (b || 0), 0), wall: st.wall || 0,
      voice: daily().voiceMin || 0
    };
  }
  function ensureQuests() {
    const d = daily(); const t = today();
    if (d.day === t && Array.isArray(d.quests) && d.quests.length) return;
    const r = rng("vrq-" + t), pool = POOL.slice(), picked = [];
    while (picked.length < 3 && pool.length) { const i = Math.floor(r() * pool.length); picked.push(pool.splice(i, 1)[0]); }
    const c = counters();
    d.day = t; d.voiceMin = 0;
    d.quests = picked.map(p => {
      const n = p.ns[Math.floor(r() * p.ns.length)];
      return { id: p.id, t: p.t.replace("{n}", n), need: n, key: p.key, base: p.key === "voice" ? 0 : c[p.key], claimed: false };
    });
    save();
  }
  function progress(q) {
    const cur = counters()[q.key] || 0;
    return Math.min(q.need, Math.max(0, q.key === "voice" ? cur : cur - (q.base || 0)));
  }
  function questReward() {
    return { money: Math.round(Math.max(1000, hourIncome() * 0.25)), griss: eventActive() ? 2 : 0 };
  }
  function claimQuest(i) {
    ensureQuests(); const q = daily().quests[i];
    if (!q || q.claimed || progress(q) < q.need) return;
    const rw = questReward();
    q.claimed = true;
    S().money = (S().money || 0) + rw.money;
    if (rw.griss) S().griss = (S().griss || 0) + rw.griss;
    sound("ach"); toast("✅ Задание выполнено: +$" + fmt(rw.money) + (rw.griss ? " +" + rw.griss + " грисси" : ""), "#16a34a");
    save(); refresh(); render();
  }
  function claimable() {
    const b = bonusState(); if (!b.claimed) return true;
    ensureQuests(); return daily().quests.some(q => !q.claimed && progress(q) >= q.need);
  }

  /* ---------- оффлайн-доход ---------- */
  function offlineOnLoad() {
    const s = S(); const last = s.lastSeen;
    if (!last) { s.lastSeen = Date.now(); return; }
    const away = Math.min((Date.now() - last) / 1000, OFF_MAX_SEC);
    s.lastSeen = Date.now();
    if (away < 60) return;
    const gain = Math.floor(perSec() * away * OFF_RATE);
    if (gain <= 0) return;
    s.money = (s.money || 0) + gain;
    save(); refresh();
    const h = Math.floor(away / 3600), m = Math.floor((away % 3600) / 60);
    showModal("💤 Пока тебя не было", `<div style="font-size:15px;">Ты отсутствовал ${h ? h + " ч " : ""}${m} мин.</div>
      <div style="font-size:28px;font-weight:900;color:#16a34a;margin:10px 0;">+$${fmt(gain)}</div>
      <div style="font-size:12px;color:#64748b;">Доход копится, пока игра закрыта: до 4 часов и с 50% эффективности.</div>`);
  }

  /* ---------- грисси за теги во время ивента: 1 за каждые 10 тегов ---------- */
  function tagWatch() {
    const s = S(); if (!s.ny || typeof s.ny !== "object") s.ny = { asked: 0, correct: 0, best: 0 };
    const cur = s.totalGTagTags || 0;
    if (s.ny.tagMark == null || cur < s.ny.tagMark) { s.ny.tagMark = cur; return; }
    if (cur === s.ny.tagMark) return;
    const before = Math.floor(s.ny.tagMark / 10), after = Math.floor(cur / 10);
    s.ny.tagMark = cur;
    if (!eventActive()) return;
    const gain = after - before;
    if (gain > 0) {
      s.griss = (s.griss || 0) + gain; save(); refresh();
      toast("🎅 +" + gain + " грисси за теги в лесу", "#7c3aed");
    }
  }

  /* ---------- UI: кнопка и окно ---------- */
  let btn = null, modal = null, panelOpen = false;
  function showModal(title, html, isPanel) {
    closeModal(); panelOpen = !!isPanel;
    modal = document.createElement("div");
    modal.id = "econ-modal";
    modal.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.6);z-index:12000;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;";
    modal.innerHTML = `<div style="background:#fff;color:#0f172a;border-radius:18px;max-width:420px;width:100%;max-height:86vh;overflow:auto;padding:18px;box-shadow:0 20px 50px rgba(0,0,0,.4);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;"><b style="font-size:18px;">${title}</b><button data-x style="border:none;background:#e2e8f0;border-radius:10px;padding:4px 10px;cursor:pointer;font-weight:800;">✕</button></div>
      <div id="econ-body">${html}</div></div>`;
    modal.addEventListener("click", e => { if (e.target === modal || e.target.hasAttribute("data-x")) closeModal(); });
    document.body.appendChild(modal);
  }
  function closeModal() { if (modal) { modal.remove(); modal = null; } panelOpen = false; }
  function render() {
    if (!panelOpen || !modal || !modal.querySelector("#econ-body")) return;
    const b = bonusState(); ensureQuests(); const d = daily();
    const bonusHtml = `<div style="border:2px solid ${b.claimed ? "#e2e8f0" : "#f59e0b"};border-radius:14px;padding:12px;margin-bottom:12px;">
      <div style="font-weight:900;">🎁 Ежедневный бонус</div>
      <div style="font-size:12px;color:#64748b;margin:4px 0 8px;">Серия: ${d.last === today() || d.last === yesterday() ? d.streak : 0} дн. • следующая награда ×${bonusMult(b.nextStreak).toFixed(1)}</div>
      ${b.claimed ? `<div style="color:#16a34a;font-weight:800;">✅ Уже получен сегодня. Заходи завтра!</div>`
        : `<button data-bonus style="width:100%;border:none;border-radius:12px;padding:10px;font-weight:900;background:#f59e0b;color:#fff;cursor:pointer;">Получить +$${fmt(b.amount)}</button>`}</div>`;
    const qHtml = d.quests.map((q, i) => {
      const p = progress(q), done = p >= q.need, rw = questReward();
      const btnHtml = q.claimed ? `<span style="color:#16a34a;font-weight:800;">✅ получено</span>`
        : done ? `<button data-q="${i}" style="border:none;border-radius:10px;padding:7px 10px;font-weight:900;background:#16a34a;color:#fff;cursor:pointer;">Забрать</button>`
        : `<span style="color:#64748b;font-size:12px;">${p}/${q.need}</span>`;
      return `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;padding:10px 0;border-bottom:1px solid #e2e8f0;">
        <div><div style="font-weight:800;font-size:14px;">${q.t}</div>
        <div style="font-size:11px;color:#64748b;">Награда: $${fmt(rw.money)}${rw.griss ? " + " + rw.griss + " грисси" : ""}</div></div>${btnHtml}</div>`;
    }).join("");
    const body = modal.querySelector("#econ-body");
    body.innerHTML = bonusHtml + `<div style="font-weight:900;margin:6px 0;">📋 Задания на сегодня</div>${qHtml}
      <div style="font-size:11px;color:#94a3b8;margin-top:10px;">Задания обновляются каждые сутки в полночь по твоему времени.</div>${prestigeHtml()}`;
    const bb = body.querySelector("[data-bonus]"); if (bb) bb.onclick = claimBonus;
    const pb = body.querySelector("[data-prestige]"); if (pb) pb.onclick = doPrestige;
    body.querySelectorAll("[data-q]").forEach(x => x.onclick = () => claimQuest(+x.getAttribute("data-q")));
  }
  function ensureButton() {
    if (btn) return btn;
    btn = document.createElement("button");
    btn.id = "econ-btn";
    btn.style.cssText = "position:fixed;left:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:10500;border:none;border-radius:999px;padding:11px 15px;font:900 14px system-ui,sans-serif;cursor:pointer;background:linear-gradient(135deg,#f59e0b,#d97706);color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.35);display:none;";
    btn.textContent = "🎁 Бонус и задания";
    btn.onclick = () => { ensureQuests(); showModal("🎁 Бонус и задания", "", true); render(); };
    document.body.appendChild(btn);
    let lastSig = "";
    const sigNow = () => { const d = daily(); return JSON.stringify([bonusState().claimed, d.quests.map(q => [progress(q), q.claimed])]); };
    setInterval(() => {
      const inArena = !!(g.ForestOverhaul && g.ForestOverhaul.active);
      btn.style.display = inArena || !g.gameState ? "none" : "block";
      btn.textContent = claimable() ? "🎁 Бонус и задания •" : "🎁 Бонус и задания";
      // окно открыто — обновляем только при изменении прогресса (чтобы не сбивать клики)
      if (panelOpen && modal && g.gameState) { const sg = sigNow(); if (sg !== lastSig) { lastSig = sg; render(); } }
    }, 700);
    return btn;
  }

  /* ---------- престиж ---------- */
  const PRESTIGE_BASE = 1e9; // первый престиж: максимум $1 млрд, дальше ×1000 за уровень
  function prestigeNeed() { return PRESTIGE_BASE * Math.pow(1000, S().prestige || 0); }
  function prestigeCanDo() { return ((S().stats && S().stats.maxMoney) || 0) >= prestigeNeed(); }
  function doPrestige() {
    if (!prestigeCanDo()) return;
    if (!confirm("Престиж: сбросить деньги, обычные шлемы, улучшения и уровень тега ради +25% дохода навсегда? Ачивки, грисси и лимитки сохранятся.")) return;
    const s = S();
    s.prestige = (s.prestige || 0) + 1;
    s.money = 0;
    s.ownedHeadsets = (s.ownedHeadsets || []).filter(i => i >= 26); // лимитки и призы остаются
    if (!s.ownedHeadsets.includes(0)) s.ownedHeadsets.unshift(0);
    s.equippedHeadset = 0; s.upgradeLevels = {}; s.gtagTagLevel = 1;
    sound("ach"); toast("⭐ Престиж " + s.prestige + "! Доход +" + (25 * s.prestige) + "%", "#7c3aed");
    save(); refresh(); render();
  }
  function prestigeHtml() {
    const s = S(), p = s.prestige || 0, need = prestigeNeed(), cur = (s.stats && s.stats.maxMoney) || 0, ok = cur >= need;
    return `<div style="border:2px solid #7c3aed;border-radius:14px;padding:12px;margin-top:12px;">
      <div style="font-weight:900;">⭐ Престиж${p ? " · уровень " + p : ""}</div>
      <div style="font-size:12px;color:#64748b;margin:4px 0 8px;">Сброс денег, обычных шлемов, улучшений и уровня тега → доход +${25 * (p + 1)}% (сейчас +${25 * p}%). Ачивки, грисси и лимитки сохраняются.</div>
      <div style="font-size:12px;margin-bottom:8px;">Нужно накопить за одну жизнь: <b>$${fmt(need)}</b>. Твой максимум: $${fmt(cur)}</div>
      ${ok ? `<button data-prestige style="width:100%;border:none;border-radius:12px;padding:10px;font-weight:900;background:#7c3aed;color:#fff;cursor:pointer;">Сделать престиж</button>`
           : `<div style="font-size:12px;color:#94a3b8;">Пока недоступно</div>`}</div>`;
  }

  /* ---------- призы ивента: список победителей в базе (prizes/<uid>), выдаёт владелец базы вручную ---------- */
  let prizeDone = false;
  function checkPrize() {
    if (prizeDone) return;
    const u = g.VROnline && g.VROnline.user, db = g.VROnline && g.VROnline.db;
    if (!u || !db || !g.VRShop) return;
    prizeDone = true;
    db.ref("prizes/" + u.uid).once("value").then(snap => {
      const p = snap.val(); const s = S();
      if (!p || s.prizeGot) return;
      const idx = g.VRShop.HEADSETS.findIndex(h => h.prize);
      if (idx < 0) return;
      if (!s.ownedHeadsets.includes(idx)) s.ownedHeadsets.push(idx);
      s.prizeGot = true; save(); refresh();
      sound("ach");
      showModal("🏆 Призовой шлем ивента!", `<div style="font-size:15px;">Ты в топ-${p.place || 10} по грисси за новогодний ивент!</div>
        <div style="font-size:18px;font-weight:900;color:#7c3aed;margin:10px 0;">Champion Snow VR</div>
        <div style="font-size:12px;color:#64748b;">Шлем уже в твоём магазине (вкладка «Шлемы»). ×3 к доходу лучшего обычного шлема.</div>`);
    }).catch(() => { prizeDone = false; });
  }

  /* ---------- таймеры ---------- */
  function boot() {
    ensureButton(); ensureQuests();
    setTimeout(offlineOnLoad, 1200);
    setInterval(tagWatch, 2000);
    setTimeout(checkPrize, 2500);
    setInterval(checkPrize, 5000);
    setInterval(() => { // голосовой чат: минуты в войсе
      if (g.VRVoice && g.VRVoice.peers && g.VRVoice.peers.length) { daily().voiceMin = (daily().voiceMin || 0) + 1; }
    }, 60000);
    setInterval(() => { if (g.gameState) { S().lastSeen = Date.now(); } }, 5000);
    g.addEventListener("beforeunload", () => { if (g.gameState) { S().lastSeen = Date.now(); save(); } });
    document.addEventListener("visibilitychange", () => { if (document.hidden && g.gameState) { S().lastSeen = Date.now(); save(); } });
  }
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", () => setTimeout(boot, 1500));
  else setTimeout(boot, 1500);

  g.VREcon = { bonusState, claimBonus, claimQuest, progress, questReward, eventActive, EVENT_END, perSec, hourIncome, POOL, doPrestige, prestigeNeed, checkPrize, openPanel() { ensureQuests(); showModal("🎁 Бонус и задания", "", true); render(); } };
})(window);
