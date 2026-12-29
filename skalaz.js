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

  /* ---------- мини-игра: 3D-гора, лезь по выступам через камни и порывы ветра ---------- */
  function openMini() {
    if (!owned()) return;
    if (document.getElementById("skz-mini")) return;
    if (!window.THREE) { toast("3D-гора не загрузилась. Обнови игру"); return; }
    const ov = document.createElement("div"); ov.id = "skz-mini";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.92);z-index:16000;display:flex;align-items:center;justify-content:center;padding:10px;font-family:system-ui,sans-serif;color:#fff;";
    const btn = "border:none;border-radius:12px;padding:10px 14px;font-weight:800;font-size:15px;cursor:pointer;background:#1e293b;color:#fff;touch-action:none;user-select:none;";
    ov.innerHTML = `<div style="width:100%;max-width:380px;text-align:center;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><b style="font-size:17px;">🧗 СКАЛОЛАЗ: взберись на гору</b><button data-x style="border:none;border-radius:8px;padding:4px 10px;background:#334155;color:#fff;font-weight:800;cursor:pointer;">✕</button></div>
      <div id="skz-info" style="font-size:13px;opacity:.9;margin-bottom:6px;min-height:34px;"></div>
      <canvas id="skz-cv" width="360" height="440" style="width:100%;max-width:360px;border-radius:14px;"></canvas>
      <div style="display:flex;gap:8px;margin-top:8px;justify-content:center;">
        <button data-k="l" style="${btn}">◀</button><button data-k="j" style="${btn}">⤒ Прыжок</button><button data-k="r" style="${btn}">▶</button>
      </div>
      <div style="font-size:12px;opacity:.7;margin-top:6px;">Прыжок: Пробел или W. Влево и вправо: A и D или стрелки. Камни сбивают вниз, ветер сносит.</div>
      <button id="skz-go" style="margin-top:8px;${btn}background:#15803d;">Старт</button>
    </div>`;
    document.body.appendChild(ov);

    const cv = ov.querySelector("#skz-cv");
    let renderer = null;
    try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true }); }
    catch (e) { ov.remove(); toast("На этом устройстве нет 3D"); return; }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    renderer.setSize(360, 440, false);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9ccbf2);
    scene.fog = new THREE.Fog(0xbfe3fb, 26, 70);
    const cam = new THREE.PerspectiveCamera(55, 360 / 440, .1, 200);
    scene.add(new THREE.HemisphereLight(0xffffff, 0x3b5b3a, 1.0));
    const sun = new THREE.DirectionalLight(0xffffff, .8); sun.position.set(5, 20, 10); scene.add(sun);

    // фон: горы со снегом
    for (let i = 0; i < 9; i++) {
      const h = 34 + Math.random() * 26, r = 12 + Math.random() * 8;
      const m = new THREE.Mesh(new THREE.ConeGeometry(r, h, 7), new THREE.MeshStandardMaterial({ color: 0x475569, flatShading: true }));
      m.position.set(-36 + i * 9 + Math.random() * 3, h / 2 - 8, -24 - Math.random() * 6); scene.add(m);
      const cap = new THREE.Mesh(new THREE.ConeGeometry(r * .32, h * .22, 7), new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true }));
      cap.position.set(m.position.x, h - 8 - h * .11, m.position.z); scene.add(cap);
    }
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), new THREE.MeshStandardMaterial({ color: 0x4d7c2a }));
    ground.rotation.x = -Math.PI * .5; ground.position.y = -2.2; scene.add(ground);

    const GRAV = 22, JV = 10.6, SPD = 4.2, WALL = 4.6;
    const keys = { l: false, r: false, j: false };
    let ledges = [], boulders = [], pl = null, state = "ready", raf = 0, last = 0, msg = "", t = 0, GOAL = 0;
    let meshes = [], playerMesh = null, bouMeshes = [], flagMesh = null;

    function clearScene() {
      for (const m of meshes) { scene.remove(m); m.geometry.dispose(); }
      for (const m of bouMeshes) { scene.remove(m); m.geometry.dispose(); }
      if (playerMesh) scene.remove(playerMesh);
      if (flagMesh) scene.remove(flagMesh);
      meshes = []; bouMeshes = []; playerMesh = null; flagMesh = null;
    }

    function build() {
      clearScene();
      ledges = [{ i: 0, x: -3, y: 0, w: 6 }];
      boulders = [];
      let px = -3 + 3, y = 0, w0 = 6;
      for (let i = 1; i <= 26; i++) {
        y += 1.8 + Math.random() * .4;
        const w = 1.3 + Math.random() * .6;
        const cx = Math.max(-WALL, Math.min(WALL - w, px + (Math.random() * 2 - 1) * 2.0));
        const L = { i, x: cx, y, w };
        ledges.push(L);
        if (i >= 3 && Math.random() < .45) {
          boulders.push({ L, amp: Math.max(0, Math.min(1.1, (w - .9) / 2)), sp: 1.1 + Math.random() * 1.2, ph: Math.random() * 6.28, x: 0, y: y + .45 });
        }
        px = cx + w / 2;
      }
      GOAL = y;
      for (const L of ledges) {
        const rock = new THREE.Mesh(new THREE.BoxGeometry(L.w, .5, 1.6), new THREE.MeshStandardMaterial({ color: L.i === 0 ? 0x78716c : (0x5f6b7a + (L.i % 3) * 0x080808) }));
        rock.position.set(L.x + L.w / 2, L.y - .25, 0); scene.add(rock); meshes.push(rock);
        const snow = new THREE.Mesh(new THREE.BoxGeometry(L.w * .9, .12, 1.4), new THREE.MeshStandardMaterial({ color: 0xffffff }));
        snow.position.set(L.x + L.w / 2, L.y + .04, 0); scene.add(snow); meshes.push(snow);
      }
      for (const b of boulders) {
        const m = new THREE.Mesh(new THREE.SphereGeometry(.45, 12, 10), new THREE.MeshStandardMaterial({ color: 0x92400e, flatShading: true }));
        scene.add(m); bouMeshes.push(m);
      }
      const top = ledges[ledges.length - 1];
      flagMesh = new THREE.Group();
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0xe5e7eb }));
      pole.position.set(0, .8, 0); flagMesh.add(pole);
      const flag = new THREE.Mesh(new THREE.BoxGeometry(.6, .35, .03), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xfacc15, emissiveIntensity: .6 }));
      flag.position.set(.3, 1.45, 0); flagMesh.add(flag);
      flagMesh.position.set(top.x + top.w / 2, top.y, 0); scene.add(flagMesh);
      playerMesh = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(.5, .7, .4), new THREE.MeshStandardMaterial({ color: 0xf97316 }));
      body.position.y = .35; playerMesh.add(body);
      const head = new THREE.Mesh(new THREE.SphereGeometry(.22, 10, 8), new THREE.MeshStandardMaterial({ color: 0xfde68a }));
      head.position.y = .92; playerMesh.add(head);
      scene.add(playerMesh);
    }

    function reset() {
      build();
      pl = { x: 0, y: 0, vy: 0, on: true, cur: 0, stun: 0 };
      t = 0; state = "play"; msg = "";
      ov.querySelector("#skz-go").textContent = "Старт";
    }
    const under = (x, y) => ledges.find(L => x >= L.x - .25 && x <= L.x + L.w + .25 && Math.abs(L.y - y) < .08);
    const bx = b => b.L.x + b.L.w / 2 + Math.sin(t * b.sp + b.ph) * b.amp;
    const hitBoulder = () => boulders.find(b => Math.abs(bx(b) - pl.x) < .55 && pl.y > b.L.y - .2 && pl.y < b.L.y + 1.2);

    function knock() {
      const k = Math.max(0, pl.cur - 2);
      pl.y = ledges[k].y + .02; pl.vy = 0; pl.on = false; pl.cur = k; pl.stun = .9;
      msg = "Камень! Ты скатился вниз";
    }

    function physics(dt) {
      const sub = 6, h = dt / sub;
      for (let i = 0; i < sub && state === "play"; i++) {
        if (pl.stun > 0) pl.stun -= h;
        const dir = pl.stun > 0 ? 0 : (keys.r ? 1 : 0) - (keys.l ? 1 : 0);
        if (pl.on && !under(pl.x, pl.y)) pl.on = false;
        if (keys.j && pl.on && pl.stun <= 0) { pl.vy = JV; pl.on = false; keys.j = false; }
        // порывы ветра на высоте
        const wind = pl.y > 8 ? .55 * Math.sin(t * .8) + .25 * Math.sin(t * 2.3) : 0;
        pl.x = Math.max(-WALL, Math.min(WALL, pl.x + (dir * SPD + wind) * h));
        if (pl.on) pl.x = Math.max(-WALL, Math.min(WALL, pl.x));
        const prevY = pl.y;
        pl.vy -= GRAV * h; pl.y += pl.vy * h;
        if (pl.vy <= 0) {
          for (const L of ledges) {
            if (pl.x >= L.x - .25 && pl.x <= L.x + L.w + .25 && prevY >= L.y - .05 && pl.y <= L.y) {
              pl.y = L.y; pl.vy = 0; pl.on = true; pl.cur = L.i;
              if (L.i === ledges.length - 1) { state = "win"; msg = "🏆 Вершина! " + reward(); }
              break;
            }
          }
        }
        if (state === "play" && hitBoulder()) knock();
        if (state === "play" && pl.y < -6) { state = "fail"; msg = "Сорвался вниз. Попробуй ещё раз"; }
        t += h;
      }
    }

    function render(dt) {
      for (let i = 0; i < boulders.length; i++) {
        const b = boulders[i];
        b.x = b.L.x + b.L.w / 2 + Math.sin(t * b.sp + b.ph) * b.amp;
        bouMeshes[i].position.set(b.x, b.y, 0);
        bouMeshes[i].rotation.z -= dt * 2.5 * Math.sign(Math.cos(t * b.sp + b.ph) || 1);
      }
      if (pl) {
        playerMesh.position.set(pl.x, pl.y, 0);
        playerMesh.rotation.y = pl.stun > 0 ? Math.sin(t * 30) * .3 : 0;
        const cy = Math.max(1.5, pl.y + 3.2);
        cam.position.set(Math.max(-1.5, Math.min(1.5, pl.x * .35)), cy, 11);
        cam.lookAt(0, cy - 2.2, 0);
      }
      renderer.render(scene, cam);
    }

    function tick(now) {
      if (!document.getElementById("skz-mini")) return;
      const dt = Math.min(.04, (now - last) / 1000 || 0); last = now;
      if (state === "play") physics(dt);
      render(dt);
      const info = ov.querySelector("#skz-info");
      if (state === "play" && pl) info.textContent = "Высота: " + Math.max(0, Math.floor(pl.y)) + " из " + Math.floor(GOAL) + " м" + (pl.stun > 0 ? " — " + msg : "");
      if (state === "win" || state === "fail") { ov.querySelector("#skz-go").textContent = "Ещё раз"; info.textContent = msg; }
      raf = requestAnimationFrame(tick);
    }

    const kmap = { ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r", Space: "j", KeyW: "j", ArrowUp: "j" };
    const down = e => { const k = kmap[e.code]; if (!k) return; e.preventDefault(); e.stopPropagation(); keys[k] = true; };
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
    ov.onclick = e => { if (e.target === ov || e.target.hasAttribute("data-x")) close(); };
    function close() {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", down, true);
      document.removeEventListener("keyup", up, true);
      clearScene();
      try { renderer.dispose(); } catch (e) {}
      if (window.SkzMiniDbg && window.SkzMiniDbg.owner === ov) window.SkzMiniDbg = null;
      ov.remove();
      refreshBtn();
    }

    const info = () => { const s = S(); const cur = s ? Number(s.skalazCpc) || START : START; ov.querySelector("#skz-info").textContent = "Сейчас: " + fmt(cur) + " за клик. Прохождение: +5%. Максимум 1Oc за клик."; };
    // служебный доступ для проверки
    window.SkzMiniDbg = {
      owner: ov,
      st: () => ({ state, cur: pl && pl.cur, x: pl && pl.x, y: pl && pl.y, on: pl && pl.on, stun: pl && pl.stun, GOAL, ledges: ledges.length, boulders: boulders.length, msg }),
      key: (k, v) => { keys[k] = v; },
      noBoulders: () => { boulders.length = 0; },
      place: (cur, fx) => { const L = ledges[cur]; pl.cur = cur; pl.x = L.x + L.w * fx; pl.y = L.y; pl.vy = 0; pl.on = true; pl.stun = 0; keys.l = keys.r = keys.j = false; },
      ledgeAt: i => ledges[i] ? { cy: ledges[i].y, cx: ledges[i].x + ledges[i].w / 2, w: ledges[i].w, y: ledges[i].y } : null,
      sim: (sec) => { const n = Math.round(sec / .02); for (let i = 0; i < n && state === "play"; i++) physics(.02); },
      reset
    };
    info(); build(); pl = { x: 0, y: 0, vy: 0, on: true, cur: 0, stun: 0 }; state = "ready"; last = performance.now();
    render(0);
    raf = requestAnimationFrame(tick);
  }

  setInterval(() => { ensureBtn(); refreshBtn(); }, 1000);
  g.VRSkalaz = { claim, openMini, owned, equipped, reward };
})(window);
