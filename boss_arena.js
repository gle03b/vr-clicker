/* ================================================================
   Босс-ёлка VRCL1: зимняя арена, босс, красные зоны, толчки,
   галлюцинации, прокачка силы тага, панели HP и таблицы урона.
   Логика (урон, зоны, награды) — в boss_core.js. Здесь только показ
   и физика игрока. Сеть — в boss_net.js.
   window.VRBossArena = { build, create, fade, fmt }
   ================================================================ */
(function (g) {
  "use strict";
  const Core = g.VRBossCore;
  const ARENA_R = 60;                     // радиус ледяной арены (м)
  const SPAWN = { x: 0, y: 0, z: 24 };    // игроки появляются с юга, лицом к ёлке
  const ANIM_OF = { circle: "stomp", ring: "wave", cone: "swipe", lane: "charge" };
  const SHAPE_RU = { circle: "КРУГ", ring: "КОЛЬЦО", cone: "КОНУС", lane: "ПОЛОСА" };
  const HOUSES = [[-38, -6], [38, -10], [-30, 30], [30, 28], [-14, -40], [18, -42]];

  function fmt(n) { return Math.floor(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
  function clamp01(x) { return x < 0 ? 0 : x > 1 ? 1 : x; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  /* ---------- карта ---------- */
  function build(sc, col, opts) {
    opts = opts || {};
    const THREE = g.THREE, rng = Core.mulberry32(4242);
    const lowFx = !!opts.lowFx;
    sc.background = new THREE.Color(0xbcd7ee);
    sc.fog = new THREE.FogExp2(0xd6e6f5, 0.0085);
    sc.add(new THREE.HemisphereLight(0xeaf4ff, 0x7b8fa6, 1.05));
    const sun = new THREE.DirectionalLight(0xfff4e0, 0.9); sun.position.set(60, 120, 40); sc.add(sun);

    const ground = new THREE.Mesh(new THREE.CircleGeometry(ARENA_R + 4, 40), new THREE.MeshLambertMaterial({ color: 0xf2f7ff }));
    ground.rotation.x = -Math.PI / 2; sc.add(ground);
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(ARENA_R, ARENA_R, 5, 48, 1, true),
      new THREE.MeshLambertMaterial({ color: 0xbfe3ff, transparent: true, opacity: 0.45, side: THREE.DoubleSide }));
    rim.position.y = 2.5; sc.add(rim);

    /* --- ёлка-босс: модель из boss_model.js (ярусы, шапка, глаз, пасть, руки) --- */
    const boss = new THREE.Group(); boss.userData.dyn = true; sc.add(boss);
    const bm = g.VRBossModel.build(THREE, boss, { lowFx });
    if (!lowFx) { const lt = new THREE.PointLight(0xffd27a, 2.5, 40); lt.position.set(0, 20, 0); boss.add(lt); }
    const label = makeLabel(THREE, "🎄 БОСС-ЁЛКА", "#ff4d4d"); label.position.set(0, 57, 0); label.scale.set(14, 3.5, 1); boss.add(label);
    col.push({ t: "cyl", x: 0, z: 0, y0: 0, y1: 60, r: 2.2, cl: false });

    /* --- дома --- */
    const wallM = new THREE.MeshLambertMaterial({ color: 0xf3e9d2 }), roofM = new THREE.MeshLambertMaterial({ color: 0x9b1c1c });
    const winM = new THREE.MeshBasicMaterial({ color: 0xffd27a });
    for (const [x, z] of HOUSES) {
      const w = 7, h = 4.2, d = 6;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), wallM); wall.position.set(x, h / 2, z); sc.add(wall);
      col.push({ t: "box", x0: x - w / 2, x1: x + w / 2, y0: 0, y1: h, z0: z - d / 2, z1: z + d / 2, cl: false });
      const roof = new THREE.Mesh(new THREE.CylinderGeometry(0, w * 0.75, 2.8, 4), roofM);
      roof.rotation.y = Math.PI / 4; roof.position.set(x, h + 1.4, z); sc.add(roof);
      const win = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.2), winM); win.position.set(x - 2, 2, z + d / 2 + 0.02); sc.add(win);
    }

    /* --- ели --- */
    const pineM = new THREE.MeshLambertMaterial({ color: 0x2e5e3a }), snowM = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const trunkM = new THREE.MeshLambertMaterial({ color: 0x4a2f18 });
    let placed = 0, guard = 0;
    while (placed < 42 && guard < 800) {
      guard++;
      const a = rng() * Math.PI * 2, d = 17 + rng() * 40;
      const x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (Math.hypot(x, z - SPAWN.z) < 7) continue;
      if (HOUSES.some(([hx, hz]) => Math.hypot(x - hx, z - hz) < 8)) continue;
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 2.5, 6), trunkM); tr.position.set(x, 1.25, z); sc.add(tr);
      col.push({ t: "cyl", x, z, y0: 0, y1: 2.5, r: 0.45, cl: false });
      const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.6, 4.5, 7), pineM); c1.position.set(x, 3.8, z); sc.add(c1);
      const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.9, 3.5, 7), pineM); c2.position.set(x, 6.3, z); sc.add(c2);
      const c3 = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.2, 7), snowM); c3.position.set(x, 8.1, z); sc.add(c3);
      placed++;
    }

    const bound = function (p, v, r) {
      const d = Math.hypot(p.x, p.z), lim = ARENA_R - r;
      if (d <= lim) return false;
      const nx = p.x / d, nz = p.z / d;
      p.x = nx * lim; p.z = nz * lim;
      const vn = v.x * nx + v.z * nz; if (vn > 0) { v.x -= nx * vn; v.z -= nz * vn; }
      return true;
    };
    return { spawn: new THREE.Vector3(SPAWN.x, SPAWN.y, SPAWN.z), bound, boss, tiers: bm.tiers, star: bm.star, green: bm.green, model: bm };
  }

  function makeLabel(THREE, text, color) {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 128;
    const x = cv.getContext("2d");
    x.fillStyle = "rgba(40,0,0,.75)"; x.fillRect(8, 16, 496, 96);
    x.strokeStyle = color; x.lineWidth = 6; x.strokeRect(8, 16, 496, 96);
    x.fillStyle = color; x.font = "bold 58px monospace"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(text, 256, 66);
    const tex = new THREE.CanvasTexture(cv);
    return new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  }

  /* ---------- сохранение силы тага (на бой, по времени появления босса) ---------- */
  function powerKey(t) { return "vr_boss_power_" + t; }
  function loadPower(t) {
    try { const s = JSON.parse(localStorage.getItem(powerKey(t)) || "null"); if (s && typeof s === "object") return Object.assign(Core.newState(), s); } catch (e) {}
    return Core.newState();
  }
  function savePower(t, st) { try { localStorage.setItem(powerKey(t), JSON.stringify({ level: st.level, balance: st.balance, dmg: st.dmg, hits: st.hits })); } catch (e) {} }

  /* ---------- игровой экземпляр ---------- */
  function create(ctx) {
    const THREE = g.THREE, sc = ctx.sc, pl = ctx.pl, box = ctx.box;
    const CFG = Core.CFG;
    const lowFx = { on: !!ctx.lowFx };
    const boss = { t: Number(ctx.boss.t) || 0, maxHp: Number(ctx.boss.maxHp) || CFG.HP, deadAt: 0, top: "" };
    const st = loadPower(boss.t);
    const dmgMap = {};
    let dirty = false, lastSend = 0, lastUi = 0, lastBump = -1e9, hallUntil = 0, flash = 0;
    let stopped = false, dead = false, fpsLow = 0;
    let resultEl = null, resultT = null;
    const queue = [];
    let schedule = Core.makeSchedule(Math.floor(boss.t % 4294967296) >>> 0, boss.t);
    let cur = null, curMesh = null, curPushed = false, curShown = false;
    const seeds = { lastStrike: -1 };
    const anim = { amp: 0, dirA: 0, wig: 0 };
    if (!pl.imp) pl.imp = { x: 0, z: 0 };
    const B = ctx.bossObj || {};             // меши босса из build()
    // призрак: клон модели перед камерой — галлюцинация полностью закрывает обзор и выглядит как босс
    const ghostRoot = new THREE.Group(); ghostRoot.visible = false; ghostRoot.userData.dyn = true; sc.add(ghostRoot);
    const ghost = (!lowFx.on && B.model) ? B.model.root.clone(true) : null;
    if (ghost) {
      ghostRoot.add(ghost);
      ghost.traverse(o => { o.renderOrder = 1000; });   // призрак рисуется поверх всего
    }
    const GS = 0.18, GD = 2.6, camDir = new THREE.Vector3();
    // занавес за призраком: полностью закрывает обзор, рисуется поверх мира (не тень, а цвет тела босса)
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(10, 7), new THREE.MeshBasicMaterial({ color: 0x14502b, depthTest: false, depthWrite: false }));
    curtain.renderOrder = 999; curtain.visible = false; curtain.frustumCulled = false; sc.add(curtain);
    const enemyM = new THREE.MeshBasicMaterial({ color: 0xff2a2a, transparent: true, opacity: 0.38, depthWrite: false, side: THREE.DoubleSide });
    const activeM = new THREE.MeshBasicMaterial({ color: 0xff0000, transparent: true, opacity: 0.7, depthWrite: false, side: THREE.DoubleSide });

    /* --- снег вокруг игрока --- */
    const SN = lowFx.on ? 60 : 160;
    const snowPos = new Float32Array(SN * 3), snowV = new Float32Array(SN);
    for (let i = 0; i < SN; i++) { snowPos[i * 3] = (Math.random() - .5) * 30; snowPos[i * 3 + 1] = Math.random() * 14; snowPos[i * 3 + 2] = (Math.random() - .5) * 30; snowV[i] = 1.5 + Math.random() * 2; }
    const snowG = new THREE.BufferGeometry(); snowG.setAttribute("position", new THREE.BufferAttribute(snowPos, 3));
    const snow = new THREE.Points(snowG, new THREE.PointsMaterial({ color: 0xffffff, size: lowFx.on ? 0.22 : 0.16, transparent: true, opacity: 0.9, depthWrite: false }));
    sc.add(snow);

    /* --- панели --- */
    const hpEl = document.createElement("div");
    hpEl.style.cssText = "position:absolute;top:10px;left:50%;transform:translateX(-50%);width:min(560px,92vw);background:rgba(20,0,0,.82);border:2px solid #ef4444;border-radius:12px;padding:8px 12px;color:#fff;font-family:monospace;font-size:13px;z-index:10003;pointer-events:none;text-align:center;";
    hpEl.innerHTML = '<div id="bh-title" style="font-weight:bold;color:#fca5a5;">🎄 БОСС-ЁЛКА</div><div style="height:12px;background:#450a0a;border-radius:6px;margin:6px 0;overflow:hidden;"><div id="bh-bar" style="height:100%;width:100%;background:linear-gradient(90deg,#ef4444,#f97316);transition:width .3s;"></div></div><div id="bh-txt"></div>';
    box.appendChild(hpEl);
    const topEl = document.createElement("div");
    topEl.style.cssText = "position:absolute;top:110px;right:16px;background:rgba(15,23,42,.8);border:1px solid rgba(248,113,113,.5);border-radius:10px;padding:8px 12px;color:#fff;font-family:monospace;font-size:12px;z-index:10003;pointer-events:none;min-width:200px;";
    box.appendChild(topEl);
    const pwEl = document.createElement("div");
    pwEl.style.cssText = "position:absolute;bottom:14px;left:14px;background:rgba(15,23,42,.85);border:1px solid rgba(56,189,248,.6);border-radius:10px;padding:8px 12px;color:#fff;font-family:monospace;font-size:13px;z-index:10003;pointer-events:none;";
    pwEl.innerHTML = '<div id="pw-txt"></div><button id="pw-btn" style="margin-top:6px;pointer-events:auto;cursor:pointer;background:#0ea5e9;color:#fff;border:0;border-radius:8px;padding:8px 12px;font-weight:bold;font-size:13px;">Прокачать (E)</button>';
    box.appendChild(pwEl);
    const warnEl = document.createElement("div");
    warnEl.style.cssText = "position:absolute;top:44%;left:50%;transform:translate(-50%,-50%);font-family:monospace;font-size:20px;font-weight:bold;color:#fff;text-shadow:0 0 8px #000;z-index:10003;pointer-events:none;opacity:0;transition:opacity .25s;";
    box.appendChild(warnEl);
    const pwBtn = pwEl.querySelector("#pw-btn");
    pwBtn.onclick = (e) => { e.stopPropagation(); buyUpgrade(); };
    function onKey(e) { if (e.code === "KeyE" && !e.repeat && !stopped && !ctx.isPaused()) { e.preventDefault(); buyUpgrade(); } }
    window.addEventListener("keydown", onKey);

    /* ---------- состояние боя ---------- */
    function refreshPower() {
      const price = Core.upgradeCost(st.balance);
      const can = Core.canUpgrade(st);
      const next = Core.damageFor(st.level + 1);
      pwEl.querySelector("#pw-txt").innerHTML = `⚔ Сила тага: <b>ур. ${st.level}</b> • <b>${fmt(Core.damageFor(st.level))}</b> HP за удар<br>` +
        `Теги: <b>${fmt(st.balance)}</b> • Прокачка: ${st.level >= CFG.MAX_LEVEL ? "максимум" : "цена " + fmt(price) + " тагов → " + fmt(next) + " HP"}`;
      pwBtn.disabled = !can || dead;
      pwBtn.style.opacity = can && !dead ? "1" : "0.5";
    }
    function buyUpgrade() {
      if (dead || stopped) return;
      if (!Core.upgrade(st)) { ctx.toast(st.level >= CFG.MAX_LEVEL ? "Сила тага на максимуме" : "Нужен хотя бы 1 таг", false); return; }
      savePower(boss.t, st); refreshPower();
      ctx.toast(`Сила тага ур. ${st.level}: ${fmt(Core.damageFor(st.level))} HP за удар`, false);
      if (ctx.sound) ctx.sound("ach");
    }
    function flushDamage(force) {
      if (!dirty && !force) return;
      const now = ctx.now();
      if (!force && now - lastSend < 1500) return;
      dirty = false; lastSend = now;
      savePower(boss.t, st);
      try { ctx.sendDamage({ dmg: st.dmg, hits: st.hits }); } catch (e) {}
    }
    function renderHp(force) {
      const t = performance.now();
      if (!force && t - lastUi < 250) return;
      lastUi = t;
      const hp = Core.bossHp(boss.maxHp, dmgMap);
      const pct = boss.maxHp ? hp / boss.maxHp * 100 : 0;
      const bar = hpEl.querySelector("#bh-bar"); if (bar) bar.style.width = Math.max(0, pct).toFixed(2) + "%";
      const txt = hpEl.querySelector("#bh-txt");
      if (txt) txt.innerHTML = dead ? "<b style='color:#86efac'>БОСС ПОВЕРЖЕН</b>" : `HP <b>${fmt(hp)}</b> из ${fmt(boss.maxHp)} (${pct.toFixed(1)}%)`;
      const rk = Core.ranking(dmgMap).slice(0, 5);
      topEl.innerHTML = "<div style='color:#fca5a5;font-weight:bold;margin-bottom:4px;'>Урон по боссу</div>" +
        (rk.length ? rk.map((r, i) => `<div style="display:flex;justify-content:space-between;gap:8px;${r.uid === ctx.uid ? "color:#fde047;" : ""}"><span>${i + 1}. ${esc(r.name)}</span><span>${fmt(r.dmg)}</span></div>`).join("") : "<div style='opacity:.7'>пока никто не ударил</div>");
    }

    /* ---------- красные зоны ---------- */
    function fillQueue(now) {
      while (!queue.length || queue[queue.length - 1].telegraphAt < now + 20000) queue.push(schedule.next());
    }
    // Зона строится лежащей на полу (y = 0.06). Все формы — в одной группе, чтобы её можно было снять разом.
    function makeZoneMesh(z) {
      const m = new THREE.Group();
      let geo, mesh;
      if (z.kind === "circle") {
        geo = new THREE.CircleGeometry(z.r, lowFx.on ? 20 : 40); geo.rotateX(-Math.PI / 2);
        mesh = new THREE.Mesh(geo, enemyM); mesh.position.set(z.cx, 0.06, z.cz); m.add(mesh);
      } else if (z.kind === "ring") {
        geo = new THREE.RingGeometry(z.r0, z.r1, lowFx.on ? 24 : 48); geo.rotateX(-Math.PI / 2);
        mesh = new THREE.Mesh(geo, enemyM); mesh.position.y = 0.06; m.add(mesh);
      } else if (z.kind === "cone") {
        // сектор в плоскости XY после поворота даёт направление (cos a, sin a) при старте −a−half
        geo = new THREE.CircleGeometry(z.len, 24, -z.a - z.half, z.half * 2); geo.rotateX(-Math.PI / 2);
        mesh = new THREE.Mesh(geo, enemyM); mesh.position.y = 0.06; m.add(mesh);
      } else { // lane: полоса вдоль оси z, потом поворачиваем группу на угол π/2 − a
        geo = new THREE.PlaneGeometry(z.w * 2, z.len); geo.rotateX(-Math.PI / 2); geo.translate(0, 0.06, 3 + z.len / 2);
        mesh = new THREE.Mesh(geo, enemyM); const pivot = new THREE.Group(); pivot.add(mesh); pivot.rotation.y = Math.PI / 2 - z.a; m.add(pivot);
      }
      m.traverse(o => { if (o.isMesh) o.userData.dyn = true; });
      m.userData.dyn = true;
      sc.add(m);
      return m;
    }
    function setZoneActive() {
      if (!curMesh) return;
      curMesh.traverse(o => { if (o.isMesh) o.material = activeM; });
    }
    function disposeZone() {
      if (!curMesh) return;
      sc.remove(curMesh);
      curMesh.traverse(o => { if (o.geometry) o.geometry.dispose(); });
      curMesh = null;
    }
    function pushPlayer(dx, dz, strength, lift) {
      pl.imp.x += dx * strength; pl.imp.z += dz * strength;
      if (pl.gnd && lift) { pl.vel.y = Math.max(pl.vel.y, lift); pl.gnd = false; }
    }
    function warn(text) {
      warnEl.textContent = text; warnEl.style.opacity = "1";
      clearTimeout(warn.t); warn.t = setTimeout(() => { warnEl.style.opacity = "0"; }, 1600);
    }
    function zoneStep(now) {
      fillQueue(now);
      // зона, которая сейчас на поле
      while (queue.length && queue[0].endAt < now) { queue.shift(); }
      const z = queue[0];
      if (!z || dead) { if (curMesh) disposeZone(); cur = null; return; }
      if (z !== cur) {
        disposeZone();
        cur = z; curShown = false; curPushed = false;
      }
      if (now >= z.telegraphAt && !curShown) {
        curShown = true;
        curMesh = makeZoneMesh(z);
        warn("⚠ " + (SHAPE_RU[z.kind] || "ЗОНА") + ": уйди из красной зоны!");
        if (ctx.sound) ctx.sound("boss");
      }
      if (now >= z.strikeAt && !curPushed) {
        curPushed = true;
        setZoneActive();
        if (Core.inZone(z, pl.pos.x, pl.pos.z)) {
          const dir = Core.pushDir(z, pl.pos.x, pl.pos.z);
          pushPlayer(dir.x, dir.z, 16, 7.5);
          hallUntil = now + CFG.HALLU_MS;
          ctx.toast("Удар! Тебя отбросило, в глазах плывёт", true);
        }
      }
    }
    function bossPose(now) {
      const z = cur, tele = z && now >= z.telegraphAt && now < z.strikeAt, strike = z && now >= z.strikeAt && now < z.endAt;
      let target = 0;
      if (tele) target = clamp01((now - z.telegraphAt) / CFG.TELEGRAPH_MS);
      else if (strike) target = 1 - clamp01((now - z.strikeAt) / CFG.ACTIVE_MS) * 0.5;
      anim.amp += (target - anim.amp) * 0.25;
      if (z) anim.dirA = z.kind === "circle" ? Math.atan2(z.cz, z.cx) : z.kind === "lane" || z.kind === "cone" ? z.a : 0;
      const osc = strike ? Math.sin((now - z.strikeAt) / 90) : 0;
      const env = anim.amp, kind = z ? z.kind : null;
      const t = now * 0.001;
      // покой: наклон возвращается к нулю; после смерти ёлка остаётся упавшей
      if (!dead) {
        B.boss.rotation.x += (0 - B.boss.rotation.x) * 0.2;
        B.boss.rotation.z += (0 - B.boss.rotation.z) * 0.2;
      }
      B.boss.scale.set(1, 1, 1);
      B.tiers.forEach((tr, i) => {
        tr.scale.set(1, 1, 1);
        tr.position.y = tr.userData.baseY;
        tr.rotation.y = Math.sin(t * 1.3 + i) * 0.03;
      });
      if (kind === "circle") { // «топ»: ёлка приседает и бьёт вниз
        B.boss.scale.set(1 + 0.04 * env, 1 - 0.08 * env + (strike ? 0.04 * Math.abs(osc) : 0), 1 + 0.04 * env);
      } else if (kind === "ring") { // «волна»: ветки расходятся
        B.tiers.forEach((tr, i) => { const k = 1 + 0.12 * env * (1 - i / 8); tr.scale.set(k, 1, k); tr.position.y = tr.userData.baseY + 0.6 * env; });
      } else if (kind === "cone") { // «взмах»: ёлка качается в сторону конуса
        B.boss.rotation.x = Math.sin(anim.dirA) * 0.12 * env;
        B.boss.rotation.z = -Math.cos(anim.dirA) * 0.12 * env;
        B.tiers.forEach((tr, i) => { tr.rotation.y = Math.sin(t * 9 + i) * 0.35 * env; });
      } else if (kind === "lane") { // «рывок»: наклон вперёд по полосе
        B.boss.rotation.x = Math.sin(anim.dirA) * 0.2 * env;
        B.boss.rotation.z = -Math.cos(anim.dirA) * 0.2 * env;
      }
      // вспышка при ударе игрока
      flash = Math.max(0, flash - 0.05);
      B.green.emissiveIntensity = 0.6 + flash * 3;
      B.star.rotation.y = t * 1.5;
      if (dead) { // смерть: ёлка падает набок
        B.boss.rotation.z += (-Math.PI / 2 - B.boss.rotation.z) * 0.02;
      }
      if (B.model) B.model.update(now, { amp: env, kind, osc, dirA: anim.dirA, strike: !!strike, dead, px: pl.pos.x, pz: pl.pos.z });
    }
    function bumpStep(now) {
      if (dead) return;
      if (now - lastBump < CFG.BUMP_GAP_MS) return;
      const b = Core.bumpPush(pl.pos.x, pl.pos.z);
      if (!b) return;
      lastBump = now;
      pushPlayer(b.x, b.z, b.strength, 4);
    }
    // копирует позы частей модели в призрак (клон сохраняет порядок детей)
    function syncGhost(src, dst) {
      for (let i = 0; i < src.children.length && i < dst.children.length; i++) {
        const sc2 = src.children[i], dc = dst.children[i];
        dc.position.copy(sc2.position); dc.quaternion.copy(sc2.quaternion); dc.scale.copy(sc2.scale); dc.visible = sc2.visible;
        if (sc2.children.length) syncGhost(sc2, dc);
      }
    }
    function drawHallu(level, el) {
      const show = !!ghost && level > 0 && !lowFx.on && (level > 0.35 || Math.sin(el * 37) > -0.3); // мерцание у края
      ghostRoot.visible = show; curtain.visible = show;
      // во время призрака прячем прозрачные контуры зоны и снег: они рисуются поверх занавеса
      if (curMesh) curMesh.visible = !show;
      snow.visible = !show && !lowFx.on;
      if (!show) return;
      syncGhost(B.model.root, ghost);
      const cam = ctx.cam;
      cam.getWorldDirection(camDir);
      // призрак стоит перед камерой, лицом к ней; центр лица (высота 20 в модели) — в центре экрана
      ghostRoot.position.copy(cam.position).addScaledVector(camDir, GD);
      ghostRoot.position.y -= 20 * GS;
      // поворот только по горизонтали: лицо к камере, призрак стоит прямо (иначе он ложится набок)
      ghostRoot.lookAt(cam.position.x, ghostRoot.position.y, cam.position.z);
      ghostRoot.scale.setScalar(GS * (1 + 0.05 * level * Math.sin(el * 9)));
      ghostRoot.rotateZ(0.03 * level * Math.sin(el * 5));
      // занавес за призраком: тело босса, мерцающий тёмно-зелёный
      curtain.position.copy(cam.position).addScaledVector(camDir, GD + 1.0);
      curtain.lookAt(cam.position);
      curtain.material.color.setHSL(0.36, 0.55, 0.14 + 0.03 * Math.sin(el * 4));
    }
    function snowStep(dt) {
      const p = snowPos, cxp = pl.pos.x, czp = pl.pos.z;
      for (let i = 0; i < SN; i++) {
        p[i * 3 + 1] -= snowV[i] * dt;
        p[i * 3] += Math.sin(i + p[i * 3 + 1]) * 0.3 * dt;
        if (p[i * 3 + 1] < pl.pos.y - 1 || Math.abs(p[i * 3] - cxp) > 16 || Math.abs(p[i * 3 + 2] - czp) > 16) {
          p[i * 3] = cxp + (Math.random() - .5) * 30; p[i * 3 + 1] = pl.pos.y + 8 + Math.random() * 8; p[i * 3 + 2] = czp + (Math.random() - .5) * 30;
        }
      }
      snowG.attributes.position.needsUpdate = true;
    }

    /* ---------- публичное ---------- */
    const api = {
      get boss() { return boss; },
      get state() { return st; },
      get dead() { return dead; },
      get zone() { return cur; },          // для проверок: текущая красная зона
      get hallu() { return hallUntil; },
      _ghostObj() { return ghostRoot; },
      _forceHallu(ms) { hallUntil = Date.now() + ms; },   // для проверок: включить галлюцинацию без зоны
      get ghostInfo() { const wp = new THREE.Vector3(); ghostRoot.getWorldPosition(wp); const cp = ctx.cam.position; return { has: !!ghost, lowFx: lowFx.on, visible: ghostRoot.visible, worldPos: wp.toArray().map(v => +v.toFixed(2)), camPos: cp.toArray().map(v => +v.toFixed(2)), dist: +wp.distanceTo(cp).toFixed(2), scale: +ghostRoot.scale.x.toFixed(3), kids: ghostRoot.children.length }; },
      update(dt, el, fps) {
        if (stopped) return;
        const now = ctx.now();
        if (fps && fps < 30 && !lowFx.on) { fpsLow += dt; if (fpsLow > 4) { lowFx.on = true; fpsLow = 0; ghostRoot.visible = false; curtain.visible = false; snow.visible = false; } }
        else if (fps >= 30) fpsLow = 0;   // считаем подряд идущие секунды низкого FPS, а не сумму за бой
        if (!dead) zoneStep(now);
        bumpStep(now);
        bossPose(now);
        snowStep(dt);
        drawHallu(Core.hallucinationLevel(hallUntil, now), el);
        flushDamage(false);
        renderHp(false);
      },
      tryHit(eye, fwd) {
        if (stopped || dead) return false;
        const dxz = Math.hypot(eye.x, eye.z);
        const surf = dxz - CFG.BODY_R;
        if (surf > CFG.HIT_REACH || eye.y < 0 || eye.y > 46) return false;
        const to = { x: -eye.x, z: -eye.z }, l = Math.hypot(to.x, to.z) || 1;
        const dot = (fwd.x * to.x + fwd.z * to.z) / l / (Math.hypot(fwd.x, fwd.z) || 1);
        if (dot < 0.35 && surf > 1) return false;
        const d = Core.registerHit(st);
        dirty = true; flash = 1;
        if (ctx.sound) ctx.sound("tag");
        if (dmgMap && ctx.uid) { dmgMap[ctx.uid] = { name: ctx.name, dmg: st.dmg, hits: st.hits }; }
        refreshPower();
        flushDamage(false);
        if (ctx.onHit) try { ctx.onHit(d); } catch (e) {}
        return true;
      },
      setBoss(b) {
        if (!b) return;
        boss.maxHp = Number(b.maxHp) || boss.maxHp;
        boss.top = b.top || "";
        const wasDead = dead;
        dead = !!b.deadAt;
        if (dead && !wasDead) { if (curMesh) disposeZone(); cur = null; warn("👑 БОСС ПОВЕРЖЕН!"); }
        renderHp(true);
      },
      setDamage(map) {
        for (const k in dmgMap) delete dmgMap[k];
        if (map) for (const k in map) dmgMap[k] = map[k];
        // свой урон всегда берём из локального состояния (он свежее, чем запись в базе)
        if (ctx.uid && st.dmg > 0) dmgMap[ctx.uid] = { name: ctx.name, dmg: Math.max(st.dmg, (map && map[ctx.uid] && map[ctx.uid].dmg) || 0), hits: st.hits };
        renderHp(true);
      },
      refresh() { refreshPower(); renderHp(true); },
      // итоги боя: таблица урона, своя награда, возврат в прежнюю локацию (через 15 с или кнопкой)
      showResult(prize) {
        if (stopped || resultEl) return;
        const rows = Core.ranking(dmgMap).slice(0, 10);
        const mine = rows.findIndex(r => r.uid === ctx.uid);
        resultEl = document.createElement("div");
        resultEl.style.cssText = "position:absolute;inset:0;background:rgba(10,20,40,.7);display:flex;align-items:center;justify-content:center;z-index:10060;pointer-events:auto;font-family:sans-serif;color:#fff;";
        const pz = prize || {};
        resultEl.innerHTML = `<div style="background:#0f172a;border:2px solid #f87171;border-radius:14px;padding:18px 22px;min-width:300px;max-width:92vw;">
          <div style="font-size:22px;font-weight:bold;color:#fde047;text-align:center;">👑 Босс-ёлка повержена!</div>
          <div style="margin:10px 0;text-align:center;font-size:15px;">${mine >= 0 ? "Твоё место по урону: <b>" + (mine + 1) + "</b>" : "Ты не наносил урона — награды нет"}
          ${pz.griss ? "<br>Награда: <b style='color:#86efac;'>+" + pz.griss + " гриссов</b>" : ""}</div>
          <table style="width:100%;font-size:13px;border-collapse:collapse;">${rows.map((r, i) => `<tr style="${r.uid === ctx.uid ? "color:#fde047;" : ""}"><td>${i + 1}. ${esc(r.name)}</td><td style="text-align:right;">${fmt(r.dmg)}</td></tr>`).join("") || "<tr><td>никто не ударил</td></tr>"}</table>
          <div id="res-left" style="margin-top:12px;text-align:center;font-size:13px;opacity:.85;"></div>
          <div style="text-align:center;margin-top:8px;"><button id="res-go" style="background:#0ea5e9;color:#fff;border:0;border-radius:8px;padding:8px 14px;font-weight:bold;cursor:pointer;">Вернуться сейчас</button></div>
        </div>`;
        box.appendChild(resultEl);
        let left = 15;
        const tick = () => {
          const l = resultEl && resultEl.querySelector("#res-left"); if (l) l.textContent = "Возврат через " + left + " с";
          left -= 1;
          if (left < 0) { clearInterval(resultT); resultT = null; if (ctx.onReturn) try { ctx.onReturn(); } catch (e) {} }
        };
        tick();
        resultT = setInterval(tick, 1000);
        const go = resultEl.querySelector("#res-go");
        go.onclick = () => { clearInterval(resultT); resultT = null; if (ctx.onReturn) try { ctx.onReturn(); } catch (e) {} };
      },
      myDamage() { return st.dmg; },
      flush() { flushDamage(true); },
      dispose() {
        if (stopped) return;
        flushDamage(true);
        stopped = true;
        window.removeEventListener("keydown", onKey);
        if (resultT) { clearInterval(resultT); resultT = null; }
        if (resultEl && resultEl.parentNode) resultEl.parentNode.removeChild(resultEl);
        disposeZone();
        sc.remove(snow); snowG.dispose();
        [hpEl, topEl, pwEl, warnEl].forEach(el => { if (el.parentNode) el.parentNode.removeChild(el); });
        sc.remove(ghostRoot); sc.remove(curtain);
        
        pl.imp.x = 0; pl.imp.z = 0;
      }
    };
    refreshPower(); renderHp(true);
    return api;
  }

  /* ---------- переход: плавное затухание в белый и обратно ---------- */
  function fade(toWhite, ms, done) {
    let el = document.getElementById("boss-fade");
    if (!el) {
      el = document.createElement("div"); el.id = "boss-fade";
      el.style.cssText = "position:fixed;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:10050;transition:opacity " + ms + "ms ease;";
      document.body.appendChild(el);
    }
    el.style.transition = "opacity " + ms + "ms ease";
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.opacity = toWhite ? "1" : "0"; }));
    setTimeout(() => {
      if (!toWhite && el.parentNode) el.parentNode.removeChild(el);
      if (done) try { done(); } catch (e) {}
    }, ms + 60);
  }

  g.VRBossArena = { build, create, fade, fmt };
})(window);
