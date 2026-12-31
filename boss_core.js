/* ================================================================
   Босс-ёлка VRCL1: чистая логика (без DOM, без Firebase, без three.js).
   Здесь: урон, прокачка силы тага, HP, таблица урона, награды,
   расписание красных зон (одинаковое у всех игроков по времени сервера).
   Работает в браузере (window.VRBossCore) и в node (module.exports).
   ================================================================ */
(function (g) {
  "use strict";

  const CFG = {
    HP: 1000000000,          // полное HP босса
    BASE_DMG: 100,           // урон одного тага на старте боя
    MULT: 2,                 // прокачка силы тага умножает урон ×2
    MAX_LEVEL: 11,           // максимум прокачек за бой (макс. урон 204 800)
    COST_RATE: 0.25,         // цена прокачки = 25% от текущего баланса тагов
    MIN_COST: 1,             // минимум 1 таг
    PRIZE_FIRST: 1000,       // 1 место по урону, гриссы
    PRIZE_OTHER: 100,        // остальные участники, гриссы
    RATE_CAP: 800000,        // правило сервера: не больше столько урона в секунду с одного игрока
    RATE_SLACK_S: 2,         // запас времени для правила (сек)
    FIRST_ATTACK_MS: 8000,   // первая красная зона через 8 с после появления босса
    GAP_MIN_MS: 6000,        // промежуток между атаками: 6–9 с
    GAP_RANGE_MS: 3000,
    TELEGRAPH_MS: 2500,      // предупреждение (зона видна, босс замахивается)
    ACTIVE_MS: 1200,         // удар: зона опасна, толчок
    HALLU_MS: 6000,          // галлюцинации у тех, кто был в зоне в момент удара
    BUMP_R: 5.2,             // радиус толчка босса (без зоны)
    BUMP_GAP_MS: 1500,       // толчок не чаще раза в 1.5 с
    BODY_R: 9,               // радиус ствола-тела босса (для ударов)
    HIT_REACH: 5.0           // дальность удара от поверхности ствола (м)
  };

  /* ---------- детерминированный генератор (один и тот же у всех при одном seed) ---------- */
  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- урон и прокачка ---------- */
  function damageFor(level) {
    const L = Math.max(0, Math.min(CFG.MAX_LEVEL, Math.floor(level || 0)));
    return CFG.BASE_DMG * Math.pow(CFG.MULT, L);
  }
  function upgradeCost(balance) {
    return Math.max(CFG.MIN_COST, Math.ceil((balance || 0) * CFG.COST_RATE));
  }
  function newState() { return { level: 0, balance: 0, dmg: 0, hits: 0 }; }
  // удар по боссу: +1 таг в баланс, урон по текущей силе тага
  function registerHit(st) {
    const d = damageFor(st.level);
    st.hits += 1; st.balance += 1; st.dmg += d;
    return d;
  }
  // прокачка: цена = 25% баланса (не меньше 1), после покупки уровень +1
  function canUpgrade(st) {
    return !!st && st.level < CFG.MAX_LEVEL && st.balance >= 1 && st.balance >= upgradeCost(st.balance);
  }
  function upgrade(st) {
    if (!canUpgrade(st)) return false;
    st.balance -= upgradeCost(st.balance);
    st.level += 1;
    return true;
  }

  /* ---------- HP и таблица ---------- */
  // dmgMap: { uid: { name, dmg, hits } } — запись каждого игрока
  function sumDamage(dmgMap) {
    let s = 0;
    if (dmgMap) for (const k in dmgMap) { const v = Number(dmgMap[k] && dmgMap[k].dmg); if (v > 0) s += v; }
    return s;
  }
  function bossHp(maxHp, dmgMap) { return Math.max(0, (Number(maxHp) || CFG.HP) - sumDamage(dmgMap)); }
  function isDead(maxHp, dmgMap) { return bossHp(maxHp, dmgMap) <= 0; }
  function ranking(dmgMap) {
    const rows = [];
    if (dmgMap) for (const uid in dmgMap) {
      const r = dmgMap[uid] || {};
      const d = Number(r.dmg) || 0;
      if (d > 0) rows.push({ uid, name: String(r.name || "Игрок").slice(0, 40), dmg: d, hits: Number(r.hits) || 0 });
    }
    rows.sort((a, b) => (b.dmg - a.dmg) || (a.uid < b.uid ? -1 : a.uid > b.uid ? 1 : 0));
    return rows;
  }
  // награда: 1 место — PRIZE_FIRST, остальные участники — PRIZE_OTHER; не участвовал — 0
  function prizeFor(uid, dmgMap) {
    const rk = ranking(dmgMap);
    const i = rk.findIndex(r => r.uid === uid);
    if (i < 0) return { place: 0, griss: 0 };
    return { place: i + 1, griss: i === 0 ? CFG.PRIZE_FIRST : CFG.PRIZE_OTHER };
  }

  /* ---------- правило темпа урона (то же, что на сервере) ---------- */
  function rateOk(oldDmg, oldT, newDmg, newT) {
    const dt = Math.max(0, (newT - oldT) / 1000);
    return newDmg - oldDmg <= CFG.RATE_CAP * (dt + CFG.RATE_SLACK_S);
  }

  /* ---------- красные зоны ---------- */
  // Расписание: одинаковое у всех (seed = время появления босса, время = время сервера).
  function makeSchedule(seed, startMs) {
    const rng = mulberry32(seed);
    const kinds = ["circle", "ring", "cone", "lane"];
    let t = startMs + CFG.FIRST_ATTACK_MS;
    let k = 0;
    return {
      next() {
        const kind = kinds[Math.floor(rng() * kinds.length)];
        const a = rng() * Math.PI * 2;
        const zone = { k, kind, anim: kind, strikeAt: t, telegraphAt: t - CFG.TELEGRAPH_MS, endAt: t + CFG.ACTIVE_MS };
        if (kind === "circle") {
          const off = 4 + rng() * 8;
          Object.assign(zone, { cx: Math.cos(a) * off, cz: Math.sin(a) * off, r: 4 + rng() * 4 });
        } else if (kind === "ring") {
          const r0 = 4 + rng() * 2;
          Object.assign(zone, { r0, r1: r0 + 3 + rng() * 2 });
        } else if (kind === "cone") {
          Object.assign(zone, { a, half: (30 + rng() * 25) * Math.PI / 180, len: 9 + rng() * 5 });
        } else {
          Object.assign(zone, { a, w: 1.6 + rng() * 0.65, len: 12 + rng() * 6 });
        }
        k += 1;
        t += CFG.GAP_MIN_MS + rng() * CFG.GAP_RANGE_MS;
        return zone;
      }
    };
  }
  // точка (x,z) внутри зоны? Босс стоит в (0,0)
  function inZone(zone, x, z) {
    if (!zone) return false;
    const d = Math.hypot(x, z);
    if (zone.kind === "circle") return Math.hypot(x - zone.cx, z - zone.cz) <= zone.r;
    if (zone.kind === "ring") return d >= zone.r0 && d <= zone.r1;
    if (zone.kind === "cone") {
      if (d > zone.len || d < 1e-6) return false;
      let diff = Math.atan2(z, x) - zone.a;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      return Math.abs(diff) <= zone.half;
    }
    // lane: полоса от края ствола вдоль направления a
    const ca = Math.cos(zone.a), sa = Math.sin(zone.a);
    const along = x * ca + z * sa, perp = -x * sa + z * ca;
    return along >= 3 && along <= 3 + zone.len && Math.abs(perp) <= zone.w;
  }
  // направление толчка от зоны (единичный вектор)
  function pushDir(zone, x, z) {
    if (!zone) return { x: 0, z: 0 };
    if (zone.kind === "circle") {
      const dx = x - zone.cx, dz = z - zone.cz, l = Math.hypot(dx, dz) || 1;
      return { x: dx / l, z: dz / l };
    }
    if (zone.kind === "ring") {
      const l = Math.hypot(x, z) || 1;
      return { x: x / l, z: z / l };
    }
    return { x: Math.cos(zone.a), z: Math.sin(zone.a) };
  }
  // толчок боссом без зоны: от центра, если игрок близко
  function bumpPush(x, z) {
    const d = Math.hypot(x, z);
    if (d > CFG.BUMP_R || d < 1e-6) return null;
    return { x: x / d, z: z / d, strength: 9 };
  }
  // галлюцинации: 0..1, плавно спадают к концу
  function hallucinationLevel(untilMs, nowMs) {
    const left = untilMs - nowMs;
    if (left <= 0) return 0;
    return Math.min(1, left / 1500, 1);
  }

  g.VRBossCore = {
    CFG, mulberry32, damageFor, upgradeCost, newState, registerHit, canUpgrade, upgrade,
    sumDamage, bossHp, isDead, ranking, prizeFor, rateOk,
    makeSchedule, inZone, pushDir, bumpPush, hallucinationLevel
  };
  if (typeof module !== "undefined" && module.exports) module.exports = g.VRBossCore;
})(typeof window !== "undefined" ? window : globalThis);
