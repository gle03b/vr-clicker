/* ================================================================
   Босс-ёлка VRCL1: сеть (Firebase Realtime Database).
   Пути:
     boss/VRCL1            = {active, hp, maxHp, by, t}   — создаёт и убирает владелец базы
     boss/VRCL1/dmg/<uid>  = {name, dmg, tags, t}          — пишет только сам игрок (пачками раз в 1,5 с)
     boss/VRCL1/deadAt     = время смерти (первый, кто увидел HP 0, ставит его)
     boss/VRCL1/top        = uid лучшего по урону (ставится один раз после смерти)
     boss/VRCL1/claims/<uid> = {griss, place, t}        — игрок сам забирает свою награду один раз
   Награды автоматические: клиент забирает свою награду сразу после смерти.
   window.VRBossNet = { start, subscribe, sendDamage, now, state }
   ================================================================ */
(function (g) {
  "use strict";
  const Core = g.VRBossCore;
  const ROOM = "VRCL1";
  const PENDING_KEY = "vr_boss_pending_griss";
  let db = null, uid = null, myName = "Игрок", offset = 0, started = false;
  let boss = null, dmg = {}, subs = new Set(), claiming = false, topTried = false, deadTried = false;

  function now() { return Date.now() + offset; }
  function ref(p) { return db.ref("boss/" + ROOM + (p ? "/" + p : "")); }
  function state() {
    return { boss, dmg, dead: !!(boss && boss.deadAt), alive: !!(boss && boss.active && !boss.deadAt) };
  }
  function emit() { const s = state(); subs.forEach(fn => { try { fn(s); } catch (e) { console.warn("boss sub", e); } }); }

  /* ---------- награды ---------- */
  function grantLocal(n) {
    const gs = g.gameState;
    if (gs && typeof gs === "object") {
      gs.griss = (Number(gs.griss) || 0) + n;
      if (typeof g.saveGame === "function") try { g.saveGame(); } catch (e) {}
      return true;
    }
    return false;
  }
  function savePending(n) {
    try { const p = Number(localStorage.getItem(PENDING_KEY)) || 0; localStorage.setItem(PENDING_KEY, String(p + n)); } catch (e) {}
  }
  function flushPending() {
    try {
      const p = Number(localStorage.getItem(PENDING_KEY)) || 0;
      if (p > 0 && grantLocal(p)) localStorage.removeItem(PENDING_KEY);
    } catch (e) {}
  }
  function toast(msg) {
    try {
      const d = document.createElement("div");
      d.style.cssText = "position:fixed;top:18%;left:50%;transform:translateX(-50%);background:rgba(22,101,52,.95);color:#fff;padding:12px 18px;border-radius:12px;font:bold 15px sans-serif;z-index:10060;max-width:90vw;text-align:center;box-shadow:0 6px 20px rgba(0,0,0,.4);";
      d.textContent = msg; document.body.appendChild(d);
      setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 5000);
    } catch (e) {}
  }
  function maybeClaim() {
    if (claiming || !boss || !boss.deadAt || !boss.top || !uid) return;
    const mine = dmg && dmg[uid];
    if (!mine || !(Number(mine.dmg) > 0)) return;
    const pr = Core.prizeFor(uid, dmg);
    if (!pr.griss) return;
    claiming = true;
    ref("claims/" + uid).transaction(cur => cur ? undefined : { griss: pr.griss, place: pr.place, t: g.firebase.database.ServerValue.TIMESTAMP }, (err, committed) => {
      claiming = false;
      if (err || !committed) return;
      if (!grantLocal(pr.griss)) savePending(pr.griss);
      toast(pr.place === 1
        ? "🏆 Босс повержен! Ты 1 место по урону: +" + pr.griss + " гриссов"
        : "🎄 Босс повержен! Ты в числе участников: +" + pr.griss + " гриссов");
      emit();
    });
  }
  function maybeDead() {
    if (!boss || !boss.active || boss.deadAt || deadTried) return;
    if (!Core.isDead(boss.maxHp, dmg)) return;
    deadTried = true;
    ref("deadAt").transaction(cur => cur ? undefined : now(), (err, committed) => {
      deadTried = false;
      if (err) return;
    });
  }
  function maybeTop() {
    if (!boss || !boss.deadAt || boss.top || topTried) return;
    const rk = Core.ranking(dmg);
    if (!rk.length) return;
    topTried = true;
    ref("top").transaction(cur => cur ? undefined : rk[0].uid, () => { topTried = false; });
  }
  function onChange() {
    maybeDead(); maybeTop(); maybeClaim(); emit();
  }

  /* ---------- публичное ---------- */
  function start(database, user, name) {
    if (started || !database || !user) return;
    started = true; db = database; uid = user.uid; myName = String(name || "Игрок").slice(0, 40);
    db.ref(".info/serverTimeOffset").on("value", s => { offset = Number(s.val()) || 0; });
    ref().on("value", s => { boss = s.val(); onChange(); });
    ref("dmg").on("value", s => { dmg = s.val() || {}; onChange(); });
    flushPending();
  }
  function subscribe(fn) { subs.add(fn); try { fn(state()); } catch (e) {} return () => subs.delete(fn); }
  // Урон уходит ОДНИМ запросом: своя запись dmg/<uid> и общий счётчик total на ту же величину.
  // Правила сервера проверяют, что total выросло ровно на прирост урона игрока.
  let sentDmg = -1, inFlight = false, pending = null;
  function sendDamage(d) {
    if (!db || !uid || !boss || !boss.active || boss.deadAt) return Promise.resolve(false);
    pending = { dmg: Math.floor(Number(d.dmg) || 0), hits: Math.floor(Number(d.hits) || 0) };
    if (inFlight) return Promise.resolve(false);
    return flushPending2();
  }
  function flushPending2() {
    if (!pending) return Promise.resolve(false);
    if (sentDmg < 0) sentDmg = (dmg && dmg[uid] && Number(dmg[uid].dmg)) || 0;
    const cur = pending; pending = null;
    if (cur.dmg < sentDmg) return Promise.resolve(false);      // локально меньше, чем в базе — не пишем
    const delta = cur.dmg - sentDmg;
    if (delta <= 0 && !(dmg && dmg[uid] && dmg[uid].tags !== cur.hits)) return Promise.resolve(true);
    const SV = g.firebase.database.ServerValue;
    const body = {};
    body["boss/" + ROOM + "/dmg/" + uid] = { name: myName, dmg: cur.dmg, tags: cur.hits, t: SV.TIMESTAMP };
    body["boss/" + ROOM + "/total"] = SV.increment(delta);
    inFlight = true;
    return db.ref().update(body).then(() => {
      inFlight = false; sentDmg = cur.dmg;
      if (pending) flushPending2();
      return true;
    }).catch(() => {
      // Запрос атомарный: либо применились и dmg, и total, либо ничего. Берём базу с сервера,
      // чтобы повтор считал дельту от реального значения (иначе правила отклонят его навсегда).
      inFlight = false;
      if (!pending || pending.dmg < cur.dmg) pending = cur;   // повторим на следующем тике sendDamage
      return db.ref("boss/" + ROOM + "/dmg/" + uid + "/dmg").once("value").then(s => {
        sentDmg = Number(s.val()) || 0;
        return false;
      }).catch(() => false);
    });
  }
  g.VRBossNet = { start, subscribe, sendDamage, now, state, ROOM, _prizeFor: Core.prizeFor };
})(window);
