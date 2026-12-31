/* ================================================================
   Модель босса-ёлки (по мотивам референса): шапка Санты с помпоном, большой глаз,
   пасть с зубами и фиолетовым языком, две руки-ветки с кистями и шипами, гирлянды-шары,
   черепа, окованный ствол. Символы-пентаграмма и перевёрнутый крест не используются.
   window.VRBossModel.build(THREE, parent, { lowFx }) -> api
     api.root    — группа модели (её клонируют для галлюцинаций)
     api.tiers   — ярусы (их качает арена)
     api.star    — звезда над шапкой
     api.green   — материал хвои (арена подсвечивает при ударе)
     api.update(now, d) — анимация рук, пасти, языка, глаза, шапки, гирлянд
       d = { amp 0..1, kind, osc -1..1, dirA, strike, dead, px, pz }
   ================================================================ */
(function (g) {
  "use strict";

  function rng(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      let t = s;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // сглаживание углов: o = {x, y, z}, цель — tx, ty, tz
  function approach(o, tx, ty, tz, k) {
    o.x += (tx - o.x) * k; o.y += (ty - o.y) * k; o.z += (tz - o.z) * k;
  }

  function build(THREE, parent, opts) {
    opts = opts || {};
    const lowFx = !!opts.lowFx;
    const R = rng(4242);
    const UP = new THREE.Vector3(0, 1, 0);
    const root = new THREE.Group(); root.userData.dyn = true; parent.add(root);

    const M = {
      bark: new THREE.MeshLambertMaterial({ color: 0x5b3a1e }),
      barkDark: new THREE.MeshLambertMaterial({ color: 0x33200f }),
      green: new THREE.MeshLambertMaterial({ color: 0x1f6b3a, emissive: 0x0a2a12, emissiveIntensity: 0.6 }),
      fur: new THREE.MeshLambertMaterial({ color: 0x14502b, emissive: 0x06200e, emissiveIntensity: 0.5 }),
      hat: new THREE.MeshLambertMaterial({ color: 0xb3173c }),
      white: new THREE.MeshLambertMaterial({ color: 0xf4f4f4 }),
      silver: new THREE.MeshLambertMaterial({ color: 0xc3ccd6 }),
      bone: new THREE.MeshLambertMaterial({ color: 0xeae3cc }),
      teeth: new THREE.MeshLambertMaterial({ color: 0xf3e7c4 }),
      tongue: new THREE.MeshLambertMaterial({ color: 0xa8327f, emissive: 0x2a0a20, emissiveIntensity: 0.4 }),
      orange: new THREE.MeshBasicMaterial({ color: 0xffa43b }),
      purple: new THREE.MeshBasicMaterial({ color: 0xa855f7 }),
      eye: new THREE.MeshBasicMaterial({ color: 0xffb13b }),
      pupil: new THREE.MeshBasicMaterial({ color: 0x140800 }),
      glint: new THREE.MeshBasicMaterial({ color: 0xffffff }),
      mouth: new THREE.MeshBasicMaterial({ color: 0x3a0610 }),
      black: new THREE.MeshBasicMaterial({ color: 0x0a0a0a }),
      gold: new THREE.MeshBasicMaterial({ color: 0xffe066 })
    };

    /* --- ствол с окованным основанием --- */
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 2.1, 10, 8), M.bark);
    trunk.position.y = 5; root.add(trunk);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(2.25, 2.35, 1.6, 10), M.barkDark);
    band.position.y = 1.1; root.add(band);
    const studG = new THREE.SphereGeometry(0.22, 6, 5);
    for (let k = 0; k < 10; k++) {
      const a = k / 10 * Math.PI * 2;
      const s = new THREE.Mesh(studG, M.silver);
      s.position.set(Math.cos(a) * 2.42, 1.1, Math.sin(a) * 2.42); root.add(s);
    }

    /* --- ярусы хвои: шерсть-колючки (InstancedMesh), гирлянды, черепа --- */
    const tiers = [], orbs = [];
    const furGeo = new THREE.ConeGeometry(0.42, 1.5, 4);
    const orbGeo = new THREE.SphereGeometry(0.5, 8, 6);
    const skullGeo = new THREE.SphereGeometry(0.62, 8, 6);
    const dotGeo = new THREE.SphereGeometry(0.16, 5, 4);
    const m4 = new THREE.Matrix4(), qv = new THREE.Quaternion(), sv = new THREE.Vector3(1, 1, 1);
    const pv = new THREE.Vector3(), dv = new THREE.Vector3();
    for (let i = 0; i < 6; i++) {
      const grp = new THREE.Group();
      grp.position.y = 9 + i * 5.2; grp.userData.baseY = grp.position.y; root.add(grp);
      const r = 12 - i * 1.7, h = 10 - i * 0.9;
      const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 12), M.green);
      cone.position.y = h / 2; grp.add(cone);

      const nF = lowFx ? 16 : 34;
      const fur = new THREE.InstancedMesh(furGeo, M.fur, nF);
      for (let k = 0; k < nF; k++) {
        const a = R() * Math.PI * 2, f = 0.04 + R() * 0.9, rr = r * (1 - f) * 0.96;
        pv.set(Math.cos(a) * rr, f * h, Math.sin(a) * rr);
        dv.set(Math.cos(a), 0.7, Math.sin(a)).normalize();
        qv.setFromUnitVectors(UP, dv);
        m4.compose(pv, qv, sv);
        fur.setMatrixAt(k, m4);
      }
      fur.instanceMatrix.needsUpdate = true;
      grp.add(fur);

      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + i * 0.7 + 0.3, f = 0.3 + R() * 0.45, rr = r * (1 - f) * 1.02;
        const o = new THREE.Mesh(orbGeo, (k + i) % 2 ? M.orange : M.purple);
        o.position.set(Math.cos(a) * rr, f * h, Math.sin(a) * rr);
        o.userData.phase = k + i * 1.3;
        grp.add(o); orbs.push(o);
      }

      if (i % 2 === 1) { // череп на ярусе
        const a = Math.PI * (0.2 + 0.45 * ((i - 1) / 2)), f = 0.5, rr = r * (1 - f) * 1.0;
        const cx = Math.cos(a), cz = Math.sin(a);
        const sk = new THREE.Mesh(skullGeo, M.bone);
        sk.position.set(cx * rr, f * h, cz * rr); sk.scale.set(1, 1.05, 0.9); grp.add(sk);
        for (const side of [-1, 1]) {
          const d = new THREE.Mesh(dotGeo, M.black);
          d.position.set(cx * (rr + 0.5) - cz * 0.22 * side, f * h + 0.12, cz * (rr + 0.5) + cx * 0.22 * side);
          grp.add(d);
        }
      }
      tiers.push(grp);
    }

    /* --- шапка Санты с помпоном --- */
    const hat = new THREE.Group(); hat.position.set(0, 38.8, 0); hat.rotation.z = -0.45; root.add(hat);
    const hatCone = new THREE.Mesh(new THREE.ConeGeometry(3.4, 7.5, 14, 1, true), M.hat);
    hatCone.position.y = 3.75; hat.add(hatCone);
    const brim = new THREE.Mesh(new THREE.TorusGeometry(3.45, 0.75, 8, 16), M.white);
    brim.rotation.x = Math.PI / 2; brim.position.y = 0.5; hat.add(brim);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(1.0, 10, 8), M.white);
    pom.position.y = 7.6; hat.add(pom);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(1.0), M.gold);
    star.position.set(0, 50, 0); root.add(star);

    /* --- большой глаз (слегка выступает из ствола) --- */
    const eyeG = new THREE.Group(); eyeG.position.set(0, 26.5, 4.6); root.add(eyeG);
    const eyeBall = new THREE.Mesh(new THREE.SphereGeometry(1.9, 14, 10), M.eye);
    eyeG.add(eyeBall);
    const lash = new THREE.Mesh(new THREE.TorusGeometry(1.95, 0.28, 6, 16), M.barkDark);
    eyeG.add(lash);
    const pupilG = new THREE.Group(); pupilG.position.set(0, 0, 1.65); eyeG.add(pupilG);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.8, 10, 8), M.pupil);
    pupilG.add(pupil);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.22, 6, 5), M.glint);
    glint.position.set(0.3, 0.35, 0.7); pupilG.add(glint);

    /* --- пасть: тёмное нутро, верхние зубы на месте, нижняя челюсть опускается --- */
    const MX = 0, MY = 19.5, MZ = 6.4;
    const mouth = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), M.mouth);
    mouth.position.set(MX, MY, MZ); mouth.scale.set(4.2, 3.2, 1.2); root.add(mouth);
    const lowerJaw = new THREE.Group(); lowerJaw.position.set(MX, MY - 3.2, MZ); root.add(lowerJaw);
    const coneT = new THREE.ConeGeometry(0.3, 1.2, 6);
    for (let k = 0; k < 9; k++) {
      const x = -3.6 + k * 0.9, sc = (k === 0 || k === 8) ? 1.35 : (k === 2 || k === 6) ? 1.15 : 1;
      const s = Math.sqrt(Math.max(0, 1 - (x / 4.2) * (x / 4.2)));
      // верхний ряд: острые концы вниз, от верхнего края пасти
      const up = new THREE.Mesh(coneT, M.teeth);
      up.rotation.x = Math.PI; up.scale.set(sc, sc, sc);
      up.position.set(x, MY + 3.2 * s - 0.6 * sc, MZ + 0.9); root.add(up);
      // нижний ряд: острые концы вверх, от нижнего края (локально от челюсти)
      const lo = new THREE.Mesh(coneT, M.teeth);
      lo.scale.set(sc, sc, sc);
      lo.position.set(x, 3.2 * (1 - s) + 0.6 * sc, 0.9); lowerJaw.add(lo);
    }
    // язык: вытягивается из нижней челюсти наружу и вниз, по передней стороне ствола
    const tongueG = new THREE.Group(); tongueG.position.set(0, 0, 0); lowerJaw.add(tongueG);
    const tCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.4, 1.6, 1.4), new THREE.Vector3(-1.2, -1.0, 3.8),
      new THREE.Vector3(-3.0, -3.0, 6.0), new THREE.Vector3(-3.8, -5.0, 5.6), new THREE.Vector3(-3.0, -6.0, 4.6)
    ]);
    const tongue = new THREE.Mesh(new THREE.TubeGeometry(tCurve, lowFx ? 10 : 20, 0.48, 8, false), M.tongue);
    tongueG.add(tongue);

    /* --- руки-ветки: изгиб, шипы, кисть с пальцами --- */
    const fingerG = new THREE.ConeGeometry(0.2, 1.2, 5);
    const spikeG = new THREE.ConeGeometry(0.2, 0.9, 5);
    function makeHand(parent2, pos, dir) {
      const palm = new THREE.Mesh(new THREE.SphereGeometry(0.85, 10, 8), M.barkDark);
      palm.position.copy(pos); parent2.add(palm);
      const d = dir.clone().normalize();
      const u = Math.abs(d.y) < 0.9 ? new THREE.Vector3(0, 1, 0).cross(d).normalize() : new THREE.Vector3(1, 0, 0).cross(d).normalize();
      const v = d.clone().cross(u).normalize();
      for (let k = 0; k < 4; k++) {
        const a = k / 4 * Math.PI * 2;
        const fd = d.clone().addScaledVector(u, Math.cos(a) * 0.5).addScaledVector(v, Math.sin(a) * 0.5).normalize();
        const f = new THREE.Mesh(fingerG, M.barkDark);
        f.quaternion.setFromUnitVectors(UP, fd);
        f.position.copy(pos).addScaledVector(fd, 1.35);
        parent2.add(f);
      }
    }
    function makeArm(shoulder, pts, skull) {
      const arm = new THREE.Group(); arm.position.set(shoulder[0], shoulder[1], shoulder[2]); root.add(arm);
      const curve = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2])));
      const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, lowFx ? 10 : 16, 0.62, 8, false), M.bark);
      arm.add(tube);
      const side = shoulder[0] < 0 ? -1 : 1;
      for (let k = 0; k < 3; k++) { // шипы вдоль руки
        const p = curve.getPointAt(0.25 + k * 0.22);
        const sp = new THREE.Mesh(spikeG, M.silver);
        sp.position.copy(p).add(new THREE.Vector3(side * 0.7, 0.4, 0));
        sp.quaternion.setFromUnitVectors(UP, new THREE.Vector3(side, 0.6, 0).normalize());
        arm.add(sp);
      }
      const end = pts[pts.length - 1], prev = pts[pts.length - 2];
      const dir = new THREE.Vector3(end[0] - prev[0], end[1] - prev[1], end[2] - prev[2]);
      makeHand(arm, new THREE.Vector3(end[0], end[1], end[2]), dir);
      if (skull) { // череп на предплечье
        const p = pts[1];
        const sk = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), M.bone);
        sk.position.set(p[0] + side * 0.5, p[1] + 0.2, p[2] + 0.6); arm.add(sk);
      }
      return arm;
    }
    // левая рука: свисает вниз-наружу, на конце крюк
    const armL = makeArm([-5.0, 22.5, 0.5], [[0, 0, 0], [-2.2, -1.0, 1.4], [-4.4, -3.6, 2.2], [-5.4, -6.8, 1.8], [-5.8, -9.0, 1.0]], false);
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.14, 6, 10), M.silver);
    hook.position.set(-5.8, 22.5 - 10.6, 0.5 + 1.0); hook.rotation.x = Math.PI / 2; root.add(hook);
    // правая рука: поднята вверх, на запястье — шипастый браслет, на предплечье череп
    const armR = makeArm([5.0, 24.8, 0.5], [[0, 0, 0], [2.6, 2.4, 1.2], [4.6, 5.8, 1.8], [5.6, 8.6, 1.2]], true);
    const wrist = new THREE.Vector3(4.6, 24.8 + 5.8, 0.5 + 1.8);
    for (let k = 0; k < 8; k++) {
      const a = k / 8 * Math.PI * 2;
      const sp = new THREE.Mesh(spikeG, M.silver);
      sp.position.set(wrist.x + Math.cos(a) * 0.95, wrist.y, wrist.z + Math.sin(a) * 0.95);
      sp.quaternion.setFromUnitVectors(UP, new THREE.Vector3(Math.cos(a), 0, Math.sin(a)));
      root.add(sp);
    }

    /* --- состояние анимации (сглаживание) --- */
    const S = { jaw: 0, px: 0, amp: 0 };
    const armLBase = { x: 0, y: 0, z: 0 }, armRBase = { x: 0, y: 0, z: 0 };

    function update(now, d) {
      const t = now * 0.001;
      const amp = clamp(d.amp || 0, 0, 1), osc = clamp(d.osc || 0, -1, 1), kind = d.kind || null;
      const dead = !!d.dead;
      // --- руки: покой (качание), телеграф и удар по форме зоны ---
      let L = { x: 0.12 * Math.sin(t * 1.1), y: 0, z: -0.04 * Math.sin(t * 0.9) };
      let Rr = { x: 0.12 * Math.sin(t * 1.1 + 1.5), y: 0, z: 0.04 * Math.sin(t * 0.8) };
      if (kind === "circle") { L.x = Rr.x = -2.2 * amp + Math.max(0, osc) * 1.6; }          // «топ»: руки вверх и бьют вниз
      else if (kind === "ring") { L.z = -1.0 * amp; Rr.z = 1.0 * amp; L.x = Rr.x = -0.5 * amp; } // «волна»: руки в стороны
      else if (kind === "cone") { L.x = Rr.x = -1.2 * amp + osc * 0.8; L.y = Rr.y = Math.cos(d.dirA || 0) * 0.8 * amp; } // «взмах»
      else if (kind === "lane") { L.x = Rr.x = -1.4 * amp + osc * 0.6; }                   // «рывок»: удар вперёд
      else if (amp > 0) { L.x = Rr.x = -0.6 * amp; }
      if (dead) { L = { x: 1.3, y: 0, z: -0.3 }; Rr = { x: 1.1, y: 0, z: 0.4 }; }          // после смерти руки опущены
      approach(armLBase, L.x, L.y, L.z, 0.3); approach(armRBase, Rr.x, Rr.y, Rr.z, 0.3);
      armL.rotation.set(armLBase.x, armLBase.y, armLBase.z);
      armR.rotation.set(armRBase.x, armRBase.y, armRBase.z);

      // --- пасть: дыхание, раскрывается при телеграфе, щёлкает при ударе ---
      const openT = dead ? 0.75 : clamp(0.08 + 0.05 * Math.sin(t * 2.1) + 0.45 * amp + 0.3 * Math.max(0, osc), 0, 1);
      S.jaw += (openT - S.jaw) * 0.25;
      lowerJaw.position.y = MY - 3.2 - S.jaw * 1.8;
      mouth.scale.y = 3.2 * (1 + 0.4 * S.jaw);
      tongueG.rotation.z = Math.sin(t * 2.4) * 0.1;
      tongueG.rotation.x = -0.15 * S.jaw;

      // --- глаз: следит за игроком, моргает, при телеграфе раскрывается, после смерти закрыт ---
      const yaw = Math.atan2(d.px || 0, d.pz || 0);
      S.px += (clamp(yaw * 1.3, -0.9, 0.9) - S.px) * 0.15;
      pupilG.position.x = S.px * 0.9;
      const blink = (t % 4.3) < 0.13 ? 0.12 : 1;
      const grow = 1 + 0.1 * amp;
      eyeG.scale.set(grow, (dead ? 0.15 : blink) * grow, 1);

      // --- гирлянды мерцают, шапка покачивается ---
      for (let k = 0; k < orbs.length; k++) orbs[k].scale.setScalar(1 + 0.12 * Math.sin(t * 3 + orbs[k].userData.phase));
      hat.rotation.z = -0.45 + 0.05 * Math.sin(t * 1.3);
      pom.position.y = 7.6 + 0.08 * Math.sin(t * 2.2);
    }

    return {
      root, tiers, star, green: M.green, orbs, update,
      // для проверок
      _parts: { armL, armR, lowerJaw, eyeG, pupilG, hat, mouth, tongue }
    };
  }

  g.VRBossModel = { build };
})(window);
