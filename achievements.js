/* ==== ДОСТИЖЕНИЯ: значки + награды ($ и гриссы) ==== */
(function (g) {
  "use strict";
  const LIST = [
    // id, icon, title, desc, check(s, st) → progress 0..1 (или true), reward {money|griss|mult}
    { id: "click1", icon: "👆", t: "Первый клик", d: "Нажми на шлем 1 раз", need: 1, get: (s, st) => st.clicks, rw: { money: 50 } },
    { id: "click100", icon: "🖱", t: "Кликер", d: "100 кликов по шлему", need: 100, get: (s, st) => st.clicks, rw: { money: 2000 } },
    { id: "click1k", icon: "⚡", t: "Пальцы горят", d: "1 000 кликов", need: 1000, get: (s, st) => st.clicks, rw: { money: 50000 } },
    { id: "click10k", icon: "🔥", t: "Безумный кликер", d: "10 000 кликов", need: 10000, get: (s, st) => st.clicks, rw: { griss: 25 } },
    { id: "money1k", icon: "💵", t: "Первая тысяча", d: "Накопи $1 000", need: 1e3, get: (s, st) => st.maxMoney, rw: { money: 500 } },
    { id: "money1m", icon: "💰", t: "Миллионер", d: "Накопи $1 000 000", need: 1e6, get: (s, st) => st.maxMoney, rw: { money: 2e5 } },
    { id: "money1b", icon: "🏦", t: "Миллиардер", d: "Накопи $1 млрд", need: 1e9, get: (s, st) => st.maxMoney, rw: { griss: 10 } },
    { id: "money1t", icon: "👑", t: "Триллионер", d: "Накопи $1 трлн", need: 1e12, get: (s, st) => st.maxMoney, rw: { griss: 40 } },
    { id: "money1qa", icon: "🪐", t: "Космический капитал", d: "Накопи $1 Qa", need: 1e15, get: (s, st) => st.maxMoney, rw: { griss: 120 } },
    { id: "hs3", icon: "🥽", t: "Коллекционер", d: "Купи 3 VR-шлема", need: 3, get: s => s.ownedHeadsets.length, rw: { money: 1500 } },
    { id: "hs10", icon: "🎒", t: "Витрина Meta", d: "Купи 10 шлемов", need: 10, get: s => s.ownedHeadsets.length, rw: { money: 5e5 } },
    { id: "hs20", icon: "🏬", t: "Магазин у себя дома", d: "Купи 20 шлемов", need: 20, get: s => s.ownedHeadsets.length, rw: { griss: 15 } },
    { id: "hsall", icon: "💎", t: "Полная коллекция", d: "Купи все обычные шлемы", need: 1, get: s => (s.ownedHeadsets.filter(i => i < 26).length >= 26 ? 1 : 0), rw: { griss: 100 } },
    { id: "limited", icon: "🎅", t: "Лимитка!", d: "Купи лимитку за грисси", need: 1, get: s => s.ownedHeadsets.filter(i => i >= 26 && i < 30).length, rw: { money: 1e6 } },
    { id: "up10", icon: "🔧", t: "Прокачка", d: "10 уровней улучшений суммарно", need: 10, get: s => Object.values(s.upgradeLevels || {}).reduce((a, b) => a + b, 0), rw: { money: 3000 } },
    { id: "up100", icon: "🛠", t: "Инженер", d: "100 уровней улучшений", need: 100, get: s => Object.values(s.upgradeLevels || {}).reduce((a, b) => a + b, 0), rw: { griss: 20 } },
    { id: "tag1", icon: "🦍", t: "Первый тег", d: "Затегай кого-нибудь в ГТаг", need: 1, get: s => s.totalGTagTags || 0, rw: { money: 1000 } },
    { id: "tag50", icon: "🏃", t: "Ловкач", d: "50 тегов", need: 50, get: s => s.totalGTagTags || 0, rw: { money: 1e5 } },
    { id: "tag500", icon: "🏆", t: "Король джунглей", d: "500 тегов", need: 500, get: s => s.totalGTagTags || 0, rw: { griss: 30 } },
    { id: "boss1", icon: "👹", t: "Охотник на боссов", d: "Затегай босса", need: 1, get: (s, st) => st.boss, rw: { money: 5e5 } },
    { id: "boss10", icon: "💀", t: "Гроза боссов", d: "10 боссов", need: 10, get: (s, st) => st.boss, rw: { griss: 25 } },
    { id: "ptag1", icon: "🤝", t: "Поймал друга", d: "Затегай реального игрока онлайн", need: 1, get: (s, st) => st.ptags, rw: { money: 2e5 } },
    { id: "ptag25", icon: "🎯", t: "Снайпер лобби", d: "25 тегов игроков онлайн", need: 25, get: (s, st) => st.ptags, rw: { griss: 30 } },
    { id: "wall10", icon: "🧗", t: "Паркур", d: "10 прыжков от стены", need: 10, get: (s, st) => st.wall, rw: { money: 20000 } },
    { id: "wall200", icon: "🕷", t: "Человек-паук", d: "200 прыжков от стены", need: 200, get: (s, st) => st.wall, rw: { griss: 15 } },
    { id: "maps2", icon: "🗺", t: "Исследователь", d: "Открой 2-ю арену", need: 2, get: s => (s.unlockedMaps || []).length, rw: { money: 10000 } },
    { id: "mapsall", icon: "🌍", t: "Все арены", d: "Открой все арены", need: 4, get: s => (s.unlockedMaps || []).length, rw: { griss: 50 } },
    { id: "ny1", icon: "🎄", t: "С Новым годом!", d: "Ответь на 1 загадку", need: 1, get: s => (s.ny && s.ny.correct) || 0, rw: { griss: 3 } },
    { id: "ny25", icon: "🎁", t: "Знаток праздника", d: "25 правильных ответов", need: 25, get: s => (s.ny && s.ny.correct) || 0, rw: { griss: 20 } },
    { id: "nystreak5", icon: "⛄", t: "Серия 5", d: "5 верных подряд в ивенте", need: 5, get: s => (s.ny && s.ny.best) || 0, rw: { griss: 10 } },
    { id: "nystreak15", icon: "🎆", t: "Серия 15", d: "15 верных подряд в ивенте", need: 15, get: s => (s.ny && s.ny.best) || 0, rw: { griss: 60 } },
    { id: "griss100", icon: "🎩", t: "Мешок гриссов", d: "Накопи 100 гриссов", need: 100, get: (s, st) => st.maxGriss, rw: { money: 1e7 } },
    { id: "skin3", icon: "🎨", t: "Модник", d: "Купи 3 скина", need: 3, get: s => (s.ownedCosmetics || []).length, rw: { money: 50000 } },
    { id: "online1", icon: "🌐", t: "Онлайн!", d: "Сыграй матч с друзьями", need: 1, get: (s, st) => st.matches, rw: { money: 1e5 } },
    { id: "voice1", icon: "🎙", t: "Алло, джунгли", d: "Включи голосовой чат в комнате", need: 1, get: (s, st) => st.voice, rw: { money: 50000 } },
  ];
  const DEF_ST = { clicks: 0, maxMoney: 0, maxGriss: 0, boss: 0, ptags: 0, wall: 0, matches: 0, voice: 0 };
  const S = () => g.gameState;
  function st() { const s = S(); if (!s) return DEF_ST; if (!s.stats || typeof s.stats !== "object") s.stats = Object.assign({}, DEF_ST); if (!s.ach || typeof s.ach !== "object") s.ach = {}; return s.stats; }
  const fmt = n => (typeof g.formatNumber === "function" ? g.formatNumber(n) : Math.round(n).toLocaleString("ru-RU"));

  let toastBox = null, queue = [], showing = false;
  function toast(a) {
    queue.push(a); if (showing) return; showing = true;
    const next = () => {
      const x = queue.shift(); if (!x) { showing = false; return; }
      if (!toastBox) { toastBox = document.createElement("div"); toastBox.style.cssText = "position:fixed;left:50%;top:calc(14px + var(--sat,0px));transform:translateX(-50%);z-index:12000;pointer-events:none;display:flex;flex-direction:column;gap:6px;align-items:center;"; document.body.appendChild(toastBox); }
      const el = document.createElement("div");
      el.style.cssText = "background:linear-gradient(135deg,#1e293b,#0f172a);color:#fff;border:2px solid #fbbf24;border-radius:16px;padding:10px 16px;font:800 14px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.4);display:flex;gap:10px;align-items:center;max-width:92vw;animation:achIn .35s ease;";
      el.innerHTML = `<span style="font-size:28px;">${x.icon}</span><div><div style="color:#fbbf24;font-size:11px;letter-spacing:1px;">ДОСТИЖЕНИЕ ОТКРЫТО</div><div>${x.t}</div><div style="font-size:12px;color:#86efac;">Награда: ${rwText(x.rw, x.id)}</div></div>`;
      toastBox.appendChild(el);
      try { if (g.VRSound) g.VRSound.play("ach"); } catch (e) {}
      setTimeout(() => { el.style.transition = "opacity .4s"; el.style.opacity = "0"; setTimeout(() => { el.remove(); next(); }, 420); }, 3200);
    };
    next();
  }
  if (!document.getElementById("ach-style")) { const s = document.createElement("style"); s.id = "ach-style"; s.textContent = "@keyframes achIn{from{transform:translateY(-30px);opacity:0}to{transform:none;opacity:1}}"; document.head.appendChild(s); }
  // денежная награда: не меньше базы, но и не меньше 50% дохода за час (чтобы не обесценивалась)
  function moneyFor(rw) { let m = rw.money || 0; try { const v = g.VRShop && g.VRShop.getStats ? g.VRShop.getStats() : null; if (v && rw.money) m = Math.max(rw.money, Math.round((v.cps || 0) * 3600 * 0.5)); } catch (e) {} return m; }
  // новогодний лес во время ивента: награды за теги — только грисси, без денег
  function nyTagNoMoney(id) { try { return /^p?tag/.test(id || "") && g.VREcon && g.VREcon.eventActive() && g.ForestOverhaul && g.ForestOverhaul.active && g.ForestOverhaul.mode === "ny"; } catch (e) { return false; } }
  function rwText(rw, id) { if (rw.money && nyTagNoMoney(id)) return "без денег (ивент)"; return rw.money ? "+$" + fmt(moneyFor(rw)) : "+" + rw.griss + " 🎩 гриссов"; }

  function give(rw, id) { const s = S(); if (!s) return; if (rw.money && !nyTagNoMoney(id)) { s.money = (s.money || 0) + moneyFor(rw); (window.VRExplain && window.VRExplain(moneyFor(rw))); } if (rw.griss) s.griss = (s.griss || 0) + rw.griss; }

  function progress(a) { const s = S(); if (!s) return 0; let v = 0; try { v = Number(a.get(s, st())) || 0; } catch (e) {} return Math.max(0, Math.min(1, v / a.need)); }

  function check() {
    const s = S(); if (!s) return; const t = st();
    if ((s.money || 0) > t.maxMoney) t.maxMoney = s.money;
    if ((s.griss || 0) > t.maxGriss) t.maxGriss = s.griss;
    let any = false;
    for (const a of LIST) {
      if (s.ach[a.id]) continue;
      if (progress(a) >= 1) { s.ach[a.id] = Date.now(); give(a.rw, a.id); toast(a); any = true; }
    }
    if (any) { try { g.updateUI && g.updateUI(); } catch (e) {} try { g.saveGame && g.saveGame(); } catch (e) {} if (document.querySelector(".tab-btn.active[data-tab=achievements]")) render(); }
  }

  function inc(key, n) { const t = st(); t[key] = (t[key] || 0) + (n == null ? 1 : n); check(); }

  function render(box) {
    box = box || document.getElementById("tab-content"); if (!box) return;
    const s = S(); const done = LIST.filter(a => s.ach && s.ach[a.id]).length;
    const sorted = LIST.slice().sort((a, b) => { const da = s.ach[a.id] ? 1 : 0, db = s.ach[b.id] ? 1 : 0; if (da !== db) return da - db; return progress(b) - progress(a); });
    box.innerHTML = `<div style="text-align:center;padding:8px 6px 12px;">
        <div style="font-size:22px;font-weight:900;">🏆 Достижения</div>
        <div style="font-size:13px;color:#64748b;">Открыто ${done} из ${LIST.length}</div>
        <div style="height:10px;border-radius:6px;background:#e2e8f0;margin:8px 0 0;overflow:hidden;"><div style="height:100%;width:${(done / LIST.length * 100).toFixed(1)}%;background:linear-gradient(90deg,#f59e0b,#fbbf24);"></div></div>
      </div>` + sorted.map(a => {
        const ok = !!s.ach[a.id], p = progress(a);
        return `<div class="item-card" style="${ok ? "background:linear-gradient(135deg,#fffbeb,#fef3c7);border-color:#fbbf24;" : ""}">
          <div style="font-size:30px;width:42px;text-align:center;filter:${ok ? "none" : "grayscale(1);opacity:.45"};">${a.icon}</div>
          <div style="flex:1;min-width:0;">
            <div style="font-weight:900;font-size:14px;">${a.t} ${ok ? "✅" : ""}</div>
            <div style="font-size:12px;color:#64748b;">${a.d}</div>
            ${ok ? `<div style="font-size:11px;color:#b45309;font-weight:800;">Получено: ${rwText(a.rw, a.id)}</div>` : `<div style="display:flex;align-items:center;gap:6px;margin-top:4px;"><div style="flex:1;height:6px;border-radius:4px;background:#e2e8f0;overflow:hidden;"><div style="height:100%;width:${(p * 100).toFixed(0)}%;background:#0284c7;"></div></div><span style="font-size:11px;color:#475569;font-weight:800;">${Math.floor(p * 100)}%</span></div><div style="font-size:11px;color:#16a34a;font-weight:800;">Награда: ${rwText(a.rw, a.id)}</div>`}
          </div></div>`;
      }).join("");
  }

  // Клики по стенду
  document.addEventListener("DOMContentLoaded", () => {
    const cs = document.getElementById("click-stand");
    if (cs) cs.addEventListener("click", () => { const t = st(); t.clicks = (t.clicks || 0) + 1; if (t.clicks <= 1 || t.clicks % 10 === 0) check(); });
    setTimeout(check, 1500);
    setInterval(check, 4000);
  });

  g.VRAch = { LIST, inc, check, render, get unlocked() { const s = S(); return s && s.ach ? Object.keys(s.ach).length : 0; }, get total() { return LIST.length; } };
})(window);
