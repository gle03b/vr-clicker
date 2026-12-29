/* ================================================================
   🎄 НОВОГОДНИЙ ИВЕНТ — загадки от гориллы, валюта grissi, лимитированные VR-очки
   Открывается кнопкой «🎄 Ивент» рядом с ГТаг. На весь экран, слева вверху — «В главное меню».
   ================================================================ */
(function (g) {
  "use strict";
  const EVENT_END = new Date("2027-02-01T00:00:00"); // после этой даты вкладка прячется (купленные очки остаются)

  /* ---------- Загадки: q — вопрос, a — верный ответ, w — два неверных ---------- */
  const RIDDLES = {
    easy: [
      { q: "Он приходит зимой с мешком подарков, с белой бородой и в красной шубе. Кто это?", a: "Дед Мороз", w: ["Снеговик", "Почтальон"] },
      { q: "Как зовут внучку Деда Мороза в голубой шубке?", a: "Снегурочка", w: ["Золушка", "Мальвина"] },
      { q: "Зелёная красавица, которую наряжают раз в год.", a: "Ёлка", w: ["Берёза", "Пальма"] },
      { q: "Падают с неба зимой, белые, холодные и тают на ладони.", a: "Снежинки", w: ["Листья", "Капли дождя"] },
      { q: "Его лепят из трёх снежных шаров, а вместо носа — морковка.", a: "Снеговик", w: ["Пряник", "Пугало"] },
      { q: "Круглые, блестящие, стеклянные — висят на ёлке.", a: "Ёлочные шары", w: ["Яблоки", "Мячи"] },
      { q: "Их все дети ждут под ёлкой в новогоднюю ночь.", a: "Подарки", w: ["Уроки", "Тапочки"] },
      { q: "Что бьёт 12 раз в полночь на Новый год?", a: "Куранты", w: ["Барабан", "Будильник"] },
      { q: "Оранжевый фрукт, запах которого у многих — это запах Нового года.", a: "Мандарин", w: ["Арбуз", "Банан"] },
      { q: "Что запускают в небо в новогоднюю ночь — громко и очень ярко?", a: "Салют", w: ["Воздушных змеев", "Самолёты"] },
      { q: "В этой обуви катаются по льду.", a: "Коньки", w: ["Ласты", "Сандалии"] },
      { q: "На них весело съезжают с горки зимой.", a: "Санки", w: ["Лодка", "Ролики"] },
      { q: "Откуда Дед Мороз достаёт подарки?", a: "Из мешка", w: ["Из ведра", "Из холодильника"] },
      { q: "Какие животные везут сани Санта-Клауса?", a: "Олени", w: ["Лошади", "Собаки"] },
      { q: "Какого числа наступает Новый год?", a: "1 января", w: ["25 декабря", "8 марта"] },
      { q: "Что надевают на макушку ёлки?", a: "Звезду", w: ["Шапку", "Тарелку"] },
      { q: "Белый, холодный, лежит зимой на земле. Из него лепят снежки.", a: "Снег", w: ["Песок", "Сахар"] },
      { q: "Как называется длинная цепочка из лампочек, которой украшают ёлку?", a: "Гирлянда", w: ["Удочка", "Верёвка"] }
    ],
    medium: [
      { q: "Как зовут оленя Санта-Клауса с красным светящимся носом?", a: "Рудольф", w: ["Бэмби", "Свен"] },
      { q: "В каком городе России находится резиденция Деда Мороза?", a: "Великий Устюг", w: ["Великий Новгород", "Мурманск"] },
      { q: "Традиционный новогодний салат с колбасой, горошком и майонезом?", a: "Оливье", w: ["Цезарь", "Греческий"] },
      { q: "Что по традиции кладут в носок непослушному ребёнку на Рождество?", a: "Уголёк", w: ["Конфету", "Монету"] },
      { q: "Какой фильм в России по традиции показывают каждый Новый год — про баню и Ленинград?", a: "«Ирония судьбы»", w: ["«Один дома»", "«Ёлки»"] },
      { q: "Сколько ударов делают куранты в новогоднюю ночь?", a: "12", w: ["10", "24"] },
      { q: "В каком фильме мальчик Кевин остался один дома на Рождество?", a: "«Один дома»", w: ["«Гринч»", "«Полярный экспресс»"] },
      { q: "В какой стране под бой часов съедают 12 виноградин?", a: "Испания", w: ["Италия", "Германия"] },
      { q: "Как называется блестящая пушистая лента для украшения ёлки?", a: "Мишура", w: ["Серпантин", "Конфетти"] },
      { q: "Какой зелёный ворчливый персонаж украл Рождество?", a: "Гринч", w: ["Шрек", "Халк"] },
      { q: "Кто написал музыку балета «Щелкунчик»?", a: "Чайковский", w: ["Моцарт", "Бетховен"] },
      { q: "Как зовут снеговика из мультфильма «Холодное сердце»?", a: "Олаф", w: ["Свен", "Кристофф"] },
      { q: "Где проходит главная ёлка страны в России?", a: "В Кремле", w: ["В Эрмитаже", "В Большом театре"] },
      { q: "Что Дед Мороз держит в руке, кроме мешка?", a: "Посох", w: ["Зонт", "Удочку"] },
      { q: "Как называется праздник в ночь с 13 на 14 января?", a: "Старый Новый год", w: ["Масленица", "Крещение"] },
      { q: "Какой напиток чаще всего открывают под бой курантов?", a: "Шампанское", w: ["Кефир", "Какао"] },
      { q: "Как зовут мальчика из мультфильма «Снежная королева», которого увезла королева?", a: "Кай", w: ["Герда", "Карлсон"] },
      { q: "Какое время года наступает после Нового года?", a: "Зима продолжается", w: ["Весна", "Лето"] }
    ],
    hard: [
      { q: "Как называют Деда Мороза в Финляндии?", a: "Йоулупукки", w: ["Пер-Ноэль", "Бабо Натале"] },
      { q: "Как называют Деда Мороза во Франции?", a: "Пер-Ноэль", w: ["Йоулупукки", "Синтерклаас"] },
      { q: "В каком году по указу Петра I Новый год в России стали отмечать 1 января?", a: "1700", w: ["1812", "1917"] },
      { q: "Какая страна первой на планете встречает Новый год?", a: "Кирибати", w: ["Япония", "Австралия"] },
      { q: "Сколько оленей в упряжке Санта-Клауса, не считая Рудольфа?", a: "8", w: ["6", "12"] },
      { q: "Как зовут добрую итальянскую ведьму, которая приносит детям подарки в январе?", a: "Бефана", w: ["Урсула", "Малефисента"] },
      { q: "В какой стране Синтерклаас приплывает к детям на пароходе?", a: "Нидерланды", w: ["Португалия", "Дания"] },
      { q: "Кто написал сказку «Щелкунчик и Мышиный король»?", a: "Гофман", w: ["Андерсен", "Братья Гримм"] },
      { q: "В каком городе на площади в полночь спускают хрустальный шар?", a: "Нью-Йорк", w: ["Лондон", "Париж"] },
      { q: "Из какой страны пришла традиция наряжать рождественскую ёлку?", a: "Германия", w: ["Франция", "Россия"] },
      { q: "В какой стране на Новый год выбрасывали из окон старые вещи и мебель?", a: "Италия", w: ["Греция", "Бразилия"] },
      { q: "Кто написал слова песни «В лесу родилась ёлочка»?", a: "Раиса Кудашева", w: ["Агния Барто", "Корней Чуковский"] },
      { q: "Традиционный британский рождественский десерт с сухофруктами, который поджигают?", a: "Пудинг", w: ["Панеттоне", "Штоллен"] },
      { q: "Из какой страны родом рождественский кекс панеттоне?", a: "Италия", w: ["Франция", "Австрия"] },
      { q: "Сколько лет длится полный цикл восточного (китайского) календаря?", a: "12", w: ["10", "100"] },
      { q: "Какой композитор написал «Вальс цветов» из «Щелкунчика»?", a: "Чайковский", w: ["Штраус", "Рахманинов"] },
      { q: "В какой стране Деда Мороза зовут Бабо Натале?", a: "Италия", w: ["Испания", "Греция"] },
      { q: "Как называется традиционный немецкий рождественский кекс с сухофруктами и марципаном?", a: "Штоллен", w: ["Панеттоне", "Брауни"] }
    ]
  };
  const DIFF = {
    easy: { label: "Лёгкая", time: 20, reward: 1, color: "#22c55e" },
    medium: { label: "Средняя", time: 12, reward: 3, color: "#f59e0b" },
    hard: { label: "Сложная", time: 7, reward: 8, color: "#ef4444" }
  };
  const PENALTY = 0.1; // -10% от баланса grissi за ошибку/просрочку (если баланс >= 50)

  const S = () => g.gameState || {};
  const save = () => { try { g.saveGame && g.saveGame(); } catch (e) {} try { g.updateUI && g.updateUI(); } catch (e) {} };
  const griss = () => Math.max(0, Math.floor(Number(S().griss) || 0));
  const setGriss = (v) => { S().griss = Math.max(0, Math.floor(v)); save(); refreshBalance(); };
  const plural = (n) => "грисси";
  const isTouch = () => { try { return (navigator.maxTouchPoints > 0 || "ontouchstart" in window) && matchMedia("(pointer:coarse)").matches; } catch (e) { return false; } };

  let root = null, three = null, quiz = null, usedIdx = {};

  /* ================================================================
     3D горилла: фиолетовая, в новогодней шапке. Раз в 10–15 сек — случайное действие
     ================================================================ */
  function buildGorilla(canvasBox) {
    if (!g.THREE) return null;
    const THREE = g.THREE;
    const W = canvasBox.clientWidth || 360, H = canvasBox.clientHeight || 300;
    const ren = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    ren.setPixelRatio(Math.min(window.devicePixelRatio || 1, isTouch() ? 1.5 : 2)); ren.setSize(W, H);
    canvasBox.appendChild(ren.domElement);
    const sc = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, W / H, .1, 100); cam.position.set(0, 1.5, 6.2); cam.lookAt(0, 1.05, 0);
    sc.add(new THREE.HemisphereLight(0xffffff, 0x3b2a5a, .9));
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.0); sun.position.set(3, 6, 4); sc.add(sun);
    const rim = new THREE.PointLight(0xa78bfa, 1.2, 12); rim.position.set(-3, 3, -2); sc.add(rim);

    const fur = new THREE.MeshStandardMaterial({ color: 0x7c3aed, roughness: .85, flatShading: true });
    const furDark = new THREE.MeshStandardMaterial({ color: 0x5b21b6, roughness: .9, flatShading: true });
    const skin = new THREE.MeshStandardMaterial({ color: 0x3b2456, roughness: .7 });
    const red = new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: .6 });
    const white = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
    const eyeW = new THREE.MeshBasicMaterial({ color: 0xffffff }), eyeB = new THREE.MeshBasicMaterial({ color: 0x111111 });

    const rootG = new THREE.Group(); sc.add(rootG);
    const body = new THREE.Group(); rootG.add(body);
    // туловище
    const torso = new THREE.Mesh(new THREE.SphereGeometry(.62, 10, 8), fur); torso.scale.set(1, 1.15, .85); torso.position.y = 1.0; body.add(torso);
    const belly = new THREE.Mesh(new THREE.SphereGeometry(.42, 8, 6), furDark); belly.scale.set(1, 1.1, .6); belly.position.set(0, .92, .32); body.add(belly);
    // голова
    const head = new THREE.Group(); head.position.y = 1.78; body.add(head);
    const skull = new THREE.Mesh(new THREE.SphereGeometry(.42, 10, 8), fur); head.add(skull);
    const face = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), skin); face.scale.set(1, .85, .55); face.position.set(0, -.05, .3); head.add(face);
    const mkEye = (x) => { const e = new THREE.Mesh(new THREE.SphereGeometry(.075, 8, 6), eyeW); e.position.set(x, .04, .5); head.add(e); const p = new THREE.Mesh(new THREE.SphereGeometry(.04, 6, 4), eyeB); p.position.set(x, .04, .565); head.add(p); return e; };
    mkEye(-.13); mkEye(.13);
    const mouth = new THREE.Mesh(new THREE.TorusGeometry(.09, .022, 6, 10, Math.PI), eyeB); mouth.position.set(0, -.14, .54); mouth.rotation.z = Math.PI; head.add(mouth);
    const nose = new THREE.Mesh(new THREE.SphereGeometry(.05, 6, 4), eyeB); nose.scale.set(1.4, .7, 1); nose.position.set(0, -.05, .58); head.add(nose);
    const earL = new THREE.Mesh(new THREE.SphereGeometry(.1, 6, 5), fur); earL.position.set(-.4, .05, 0); head.add(earL);
    const earR = earL.clone(); earR.position.x = .4; head.add(earR);
    // новогодняя шапка
    const hat = new THREE.Group(); hat.position.y = .3; head.add(hat);
    const brim = new THREE.Mesh(new THREE.TorusGeometry(.36, .09, 8, 16), white); brim.rotation.x = Math.PI / 2; hat.add(brim);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(.36, .75, 12), red); cone.position.y = .36; hat.add(cone);
    const tip = new THREE.Group(); tip.position.y = .72; hat.add(tip);
    const tipCone = new THREE.Mesh(new THREE.ConeGeometry(.12, .4, 8), red); tipCone.position.set(.12, .1, 0); tipCone.rotation.z = -.9; tip.add(tipCone);
    const pom = new THREE.Mesh(new THREE.SphereGeometry(.11, 8, 6), white); pom.position.set(.3, .18, 0); tip.add(pom);
    // руки
    const mkArm = (side) => {
      const sh = new THREE.Group(); sh.position.set(side * .62, 1.42, 0); body.add(sh);
      const up = new THREE.Mesh(new THREE.CylinderGeometry(.16, .14, .7, 8), fur); up.position.y = -.33; sh.add(up);
      const el = new THREE.Group(); el.position.y = -.68; sh.add(el);
      const lo = new THREE.Mesh(new THREE.CylinderGeometry(.14, .13, .66, 8), fur); lo.position.y = -.3; el.add(lo);
      const hand = new THREE.Mesh(new THREE.SphereGeometry(.16, 7, 6), skin); hand.position.y = -.64; el.add(hand);
      sh.rotation.z = side * .25; return { sh, el };
    };
    const armL = mkArm(-1), armR = mkArm(1);
    // ноги
    const mkLeg = (side) => { const l = new THREE.Mesh(new THREE.CylinderGeometry(.17, .15, .6, 8), fur); l.position.set(side * .28, .3, 0); body.add(l); const f = new THREE.Mesh(new THREE.SphereGeometry(.17, 7, 5), skin); f.scale.set(1, .6, 1.4); f.position.set(side * .28, .04, .08); body.add(f); return l; };
    mkLeg(-1); mkLeg(1);
    // снежная площадка + подарки
    const ground = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.7, .18, 24), new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 1 })); ground.position.y = -.09; sc.add(ground);
    const gift = (x, z, c, s) => { const b = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), new THREE.MeshStandardMaterial({ color: c, roughness: .6 })); b.position.set(x, s / 2, z); b.rotation.y = x; sc.add(b); const r = new THREE.Mesh(new THREE.BoxGeometry(s * 1.04, s * 1.04, s * .22), new THREE.MeshStandardMaterial({ color: 0xfde047 })); b.add(r); const r2 = r.clone(); r2.rotation.y = Math.PI / 2; b.add(r2); };
    gift(-1.1, .5, 0x22c55e, .42); gift(1.15, .3, 0xef4444, .36); gift(1.0, -.5, 0x3b82f6, .3);
    // снег
    const N = isTouch() ? 60 : 120, pts = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pts[i * 3] = (Math.random() - .5) * 7; pts[i * 3 + 1] = Math.random() * 5; pts[i * 3 + 2] = (Math.random() - .5) * 6; }
    const snowG = new THREE.BufferGeometry(); snowG.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const snow = new THREE.Points(snowG, new THREE.PointsMaterial({ color: 0xffffff, size: .07, transparent: true, opacity: .9 })); sc.add(snow);

    const ACTIONS = ["jump", "spin", "wave", "dance", "nod", "clap"];
    const st = { act: null, t: 0, dur: 0, next: 10 + Math.random() * 5, mood: 0, moodT: 0, clock: new THREE.Clock(), raf: 0, alive: true };
    function startAction(a) { st.act = a; st.t = 0; st.dur = a === "wave" ? 2.2 : a === "spin" ? 1.6 : a === "jump" ? 1.1 : a === "dance" ? 2.6 : a === "clap" ? 1.8 : 1.4; }
    function tick() {
      if (!st.alive) return; st.raf = requestAnimationFrame(tick);
      const dt = Math.min(.05, st.clock.getDelta()), el = st.clock.elapsedTime;
      // снег падает
      const p = snow.geometry.attributes.position; for (let i = 0; i < N; i++) { let y = p.getY(i) - dt * (.5 + (i % 3) * .25); if (y < 0) y = 5; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(el + i) * dt * .15); } p.needsUpdate = true;
      // расписание действий
      if (!st.act) { st.next -= dt; if (st.next <= 0) { startAction(ACTIONS[Math.floor(Math.random() * ACTIONS.length)]); st.next = 10 + Math.random() * 5; } }
      // базовая поза
      rootG.position.y = 0; rootG.rotation.y = Math.sin(el * .4) * .12; body.rotation.z = 0; body.rotation.x = 0;
      head.rotation.set(Math.sin(el * .9) * .05, Math.sin(el * .6) * .18, 0);
      torso.scale.y = 1.15 + Math.sin(el * 2.2) * .02;
      armL.sh.rotation.set(0, 0, -.25 + Math.sin(el * 1.3) * .05); armR.sh.rotation.set(0, 0, .25 - Math.sin(el * 1.3) * .05);
      armL.el.rotation.x = -.3; armR.el.rotation.x = -.3;
      tip.rotation.z = Math.sin(el * 2.5) * .15;
      if (st.moodT > 0) { st.moodT -= dt; if (st.mood > 0) { rootG.position.y = Math.abs(Math.sin(st.moodT * 14)) * .25; armL.sh.rotation.z = -2.6; armR.sh.rotation.z = 2.6; } else { head.rotation.y = Math.sin(st.moodT * 18) * .35; body.rotation.x = .12; } }
      if (st.act) {
        st.t += dt; const k = st.t / st.dur;
        if (st.act === "jump") { rootG.position.y = Math.max(0, Math.sin(k * Math.PI)) * 1.1; armL.sh.rotation.z = -2.2 * Math.sin(k * Math.PI); armR.sh.rotation.z = 2.2 * Math.sin(k * Math.PI); }
        else if (st.act === "spin") { rootG.rotation.y = k * Math.PI * 2; rootG.position.y = Math.sin(k * Math.PI) * .25; armL.sh.rotation.z = -1.2; armR.sh.rotation.z = 1.2; }
        else if (st.act === "wave") { armR.sh.rotation.z = 2.9; armR.el.rotation.z = Math.sin(st.t * 10) * .6; head.rotation.z = .15; }
        else if (st.act === "dance") { body.rotation.z = Math.sin(st.t * 8) * .18; rootG.position.y = Math.abs(Math.sin(st.t * 8)) * .12; armL.sh.rotation.z = -1.4 + Math.sin(st.t * 8) * .7; armR.sh.rotation.z = 1.4 + Math.sin(st.t * 8) * .7; rootG.rotation.y = Math.sin(st.t * 4) * .5; }
        else if (st.act === "nod") { head.rotation.x = Math.sin(st.t * 9) * .3; }
        else if (st.act === "clap") { armL.sh.rotation.z = -1.5; armR.sh.rotation.z = 1.5; const c = Math.abs(Math.sin(st.t * 9)); armL.el.rotation.y = c * 1.1; armR.el.rotation.y = -c * 1.1; armL.el.rotation.x = -1.3; armR.el.rotation.x = -1.3; }
        if (k >= 1) st.act = null;
      }
      ren.render(sc, cam);
    }
    tick();
    return {
      react(good) { st.mood = good ? 1 : -1; st.moodT = 1.2; st.act = null; },
      resize() { const w = canvasBox.clientWidth, h = canvasBox.clientHeight; if (!w || !h) return; ren.setSize(w, h); cam.aspect = w / h; cam.updateProjectionMatrix(); },
      destroy() { st.alive = false; cancelAnimationFrame(st.raf); try { ren.dispose(); } catch (e) {} try { ren.domElement.remove(); } catch (e) {} }
    };
  }

  /* ================================================================
     Интерфейс ивента
     ================================================================ */
  const CSS = `
  #ny-root{position:fixed;inset:0;padding-top:var(--sat,0px);z-index:9500;background:radial-gradient(1200px 600px at 20% -10%,#4c1d95 0%,#1e1b4b 45%,#0f172a 100%);color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;display:flex;flex-direction:column;overflow:hidden;}
  #ny-root *{box-sizing:border-box;}
  .ny-top{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:10px 14px;background:rgba(15,23,42,.55);border-bottom:1px solid rgba(255,255,255,.12);flex-shrink:0;}
  .ny-back{border:none;border-radius:12px;padding:10px 14px;font-weight:900;font-size:14px;background:#f8fafc;color:#1e1b4b;cursor:pointer;white-space:nowrap;}
  .ny-title{font-weight:900;font-size:18px;text-align:center;flex:1;}
  .ny-bal{background:linear-gradient(135deg,#f59e0b,#ef4444);padding:8px 14px;border-radius:999px;font-weight:900;font-size:15px;white-space:nowrap;box-shadow:0 6px 20px rgba(239,68,68,.35);}
  .ny-main{flex:1;display:grid;grid-template-columns:minmax(280px,40%) 1fr;grid-template-rows:auto 1fr auto;grid-template-areas:"canvas quiz" "canvas shop" "stats shop";gap:12px;padding:14px;overflow:auto;min-height:0;align-content:start;}
  .ny-canvas{grid-area:canvas;} .ny-statcard{grid-area:stats;} .ny-quizcard{grid-area:quiz;} .ny-shopcard{grid-area:shop;}
  .ny-canvas{min-height:320px;border-radius:22px;background:linear-gradient(180deg,rgba(255,255,255,.08),rgba(255,255,255,.02));border:1px solid rgba(255,255,255,.12);overflow:hidden;position:relative;}
  .ny-bubble{position:absolute;left:12px;right:12px;top:12px;background:#fff;color:#1e1b4b;border-radius:16px;padding:10px 12px;font-weight:800;font-size:13px;box-shadow:0 10px 30px rgba(0,0,0,.25);}
  .ny-bubble:after{content:"";position:absolute;left:50%;bottom:-9px;border:9px solid transparent;border-top-color:#fff;border-bottom:0;transform:translateX(-50%);}
  .ny-card{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:20px;padding:14px;}
  .ny-card h3{margin:0 0 8px;font-size:16px;}
  .ny-muted{color:#c7d2fe;font-size:12px;}
  .ny-diffs{display:flex;gap:8px;flex-wrap:wrap;}
  .ny-diff{flex:1;min-width:120px;border:none;border-radius:14px;padding:12px 10px;font-weight:900;color:#fff;cursor:pointer;text-align:left;font-size:13px;line-height:1.3;}
  .ny-diff small{display:block;font-weight:600;opacity:.9;font-size:11px;}
  .ny-q{font-size:18px;font-weight:900;line-height:1.3;margin:6px 0 10px;}
  .ny-timer{height:10px;border-radius:99px;background:rgba(255,255,255,.15);overflow:hidden;margin-bottom:12px;}
  .ny-timer div{height:100%;width:100%;background:linear-gradient(90deg,#22c55e,#f59e0b,#ef4444);transition:width .1s linear;}
  .ny-ans{display:flex;flex-direction:column;gap:8px;}
  .ny-a{border:none;border-radius:14px;padding:13px 14px;font-weight:800;font-size:15px;background:#f8fafc;color:#1e1b4b;cursor:pointer;text-align:left;}
  .ny-a.ok{background:#22c55e;color:#fff;} .ny-a.bad{background:#ef4444;color:#fff;} .ny-a:disabled{cursor:default;opacity:.9;}
  .ny-res{margin-top:10px;font-weight:900;font-size:15px;min-height:20px;}
  .ny-btn{border:none;border-radius:12px;padding:11px 16px;font-weight:900;font-size:14px;cursor:pointer;background:#7c3aed;color:#fff;}
  .ny-btn.sec{background:rgba(255,255,255,.14);color:#fff;}
  .ny-shop{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px;}
  .ny-item{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.14);border-radius:16px;padding:12px;display:flex;flex-direction:column;gap:6px;}
  .ny-item .sv{height:54px;} .ny-item .sv svg{height:100%;width:auto;}
  .ny-item b{font-size:14px;} .ny-item .buy{margin-top:auto;border:none;border-radius:10px;padding:10px;font-weight:900;cursor:pointer;background:#f59e0b;color:#1e1b4b;}
  .ny-item .buy.cant{background:rgba(255,255,255,.18);color:#cbd5e1;cursor:not-allowed;} .ny-item .buy.owned{background:#22c55e;color:#fff;}
  .ny-stats{display:flex;gap:10px;flex-wrap:wrap;} .ny-stat{background:rgba(255,255,255,.08);border-radius:12px;padding:8px 12px;font-size:12px;} .ny-stat b{display:block;font-size:16px;}
  .ny-flake{position:absolute;top:-20px;color:#fff;opacity:.7;pointer-events:none;animation:nyfall linear infinite;font-size:14px;}
  @keyframes nyfall{to{transform:translateY(110vh) rotate(360deg);}}
  @media (max-width:820px){.ny-main{display:flex;flex-direction:column;padding:10px;gap:10px;}.ny-quizcard{order:1;}.ny-canvas{order:2;min-height:240px;height:240px;flex:none;}.ny-statcard{order:3;}.ny-shopcard{order:4;}.ny-bubble{top:auto;bottom:10px;font-size:12px;padding:8px 10px;}.ny-bubble:after{display:none;}.ny-title .long{display:none;}.ny-title{font-size:14px;}.ny-q{font-size:16px;}.ny-back{padding:9px 10px;font-size:13px;}.ny-bal{font-size:12px;padding:6px 8px;}.ny-top{padding:8px 8px;gap:6px;}.ny-title{font-size:12px;line-height:1.15;}}
  `;

  function refreshBalance() { const el = root && root.querySelector("#ny-bal"); if (el) el.textContent = "🎅 " + griss() + " " + plural(griss()); renderShop(); }

  function open() {
    if (root) return;
    if (!document.getElementById("ny-style")) { const st = document.createElement("style"); st.id = "ny-style"; st.textContent = CSS; document.head.appendChild(st); }
    root = document.createElement("div"); root.id = "ny-root";
    root.innerHTML = `
      <div class="ny-top">
        <button class="ny-back" id="ny-back">← В главное меню</button>
        <div class="ny-title">🎄 Новогодний ивент</div>
        <button class="ny-back" id="ny-toplb">🏆 Таблица</button>
        <div class="ny-bal" id="ny-bal">🎅 0 грисси</div>
      </div>
      <div class="ny-main">
          <div class="ny-canvas" id="ny-canvas"><div class="ny-bubble" id="ny-bubble">Отвечай быстро, пока не кончилось время! 🎁</div></div>
          <div class="ny-card ny-statcard">
            <div class="ny-stats">
              <div class="ny-stat">Отвечено<b id="ny-st-asked">0</b></div>
              <div class="ny-stat">Верно<b id="ny-st-correct">0</b></div>
              <div class="ny-stat">Лучшая серия<b id="ny-st-best">0</b></div>
              <div class="ny-stat">Серия сейчас<b id="ny-st-streak">0</b></div>
            </div>
          </div>
          <div class="ny-card ny-quizcard" id="ny-quiz"></div>
          <div class="ny-card ny-shopcard">
            <div id="ny-tagshop" style="margin-bottom:14px;"></div>
            <h3>🎁 Лимитки <span class="ny-muted">— только за грисси</span></h3>
            <div class="ny-muted" style="margin-bottom:10px;">Умножает доход лучшего шлема. Надеть: здесь или в «Шлемах».</div>
            <div class="ny-shop" id="ny-shop"></div>
          </div>
      </div>`;
    document.body.appendChild(root);
    for (let i = 0; i < (isTouch() ? 14 : 28); i++) { const f = document.createElement("div"); f.className = "ny-flake"; f.textContent = ["❄", "❅", "❆", "✦"][i % 4]; f.style.left = Math.random() * 100 + "%"; f.style.animationDuration = 7 + Math.random() * 9 + "s"; f.style.animationDelay = -Math.random() * 12 + "s"; f.style.fontSize = 10 + Math.random() * 14 + "px"; root.appendChild(f); }
    root.querySelector("#ny-back").onclick = close;
    try { three = buildGorilla(root.querySelector("#ny-canvas")); } catch (e) { console.warn("NY 3D", e); three = null; }
    window.addEventListener("resize", onResize);
    renderMenu(); refreshBalance(); refreshStats();
    root.querySelector("#ny-toplb").onclick = openTop;
    if (g.VRSound) { g.VRSound.play("open"); g.VRSound.music("ny"); }
  }
  function fillTop(box) {
    const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const B = g.VRBoard;
    if (!B || !B.loadTop) { box.textContent = "Онлайн не настроен."; return; }
    B.loadTop(10).then(async rows => {
      if (!box.isConnected) return;
      if (!rows) { box.textContent = "Войди в аккаунт, чтобы увидеть таблицу."; return; }
      const pin = await B.loadPinned("griss").catch(() => []);
      const me = g.VROnline && g.VROnline.user ? g.VROnline.user.uid : null;
      const pinHtml = pin.map(r => `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 8px;border-radius:8px;font-size:14px;background:#713f12;margin-bottom:4px;">
        <span>⭐ ${esc(r.name) || "Разработчик"}${r.uid === me ? " (ты)" : ""} <small style="opacity:.8;">— разработчик, не участвует</small></span><b>🎩 ${r.griss || 0}</b></div>`).join("");
      if (!rows.length) { box.innerHTML = pinHtml || "Пока пусто — стань первым!"; return; }
      box.innerHTML = pinHtml + rows.map((r, i) => `<div style="display:flex;justify-content:space-between;align-items:center;padding:7px 8px;border-radius:8px;font-size:14px;${r.uid === me ? "background:#312e81;" : ""}">
        <span>${i < 3 ? ["🥇", "🥈", "🥉"][i] : "#" + (i + 1)} ${esc(r.name) || "Игрок"}${r.uid === me ? " (ты)" : ""}</span><b>🎩 ${r.griss || 0}</b></div>`).join("");
    }).catch(() => { box.textContent = "Ошибка загрузки таблицы."; });
  }
  function openTop() {
    const ov = document.createElement("div"); ov.id = "ny-top-ov";
    ov.style.cssText = "position:fixed;inset:0;background:rgba(2,6,23,.7);z-index:13000;display:flex;align-items:center;justify-content:center;padding:16px;font-family:system-ui,sans-serif;";
    ov.innerHTML = `<div style="background:#1e1b4b;color:#fff;border-radius:18px;max-width:420px;width:100%;max-height:86vh;overflow:auto;padding:16px;box-shadow:0 20px 50px rgba(0,0,0,.5);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;"><b style="font-size:18px;">🏆 Топ грисси</b><button data-x style="border:none;background:#e2e8f0;border-radius:10px;padding:4px 10px;cursor:pointer;">✕</button></div>
      <div style="font-size:12px;opacity:.85;margin-bottom:10px;">1 место — GRISS VR (×20). 2–10 места — Дед Мороз Ultra VR.</div>
      <div id="ny-top-list">Загрузка…</div></div>`;
    ov.onclick = e => { if (e.target === ov || e.target.hasAttribute("data-x")) ov.remove(); };
    document.body.appendChild(ov);
    fillTop(ov.querySelector("#ny-top-list"));
  }
  function close() {
    if (!root) return;
    stopTimer(); quiz = null;
    if (three) { three.destroy(); three = null; }
    window.removeEventListener("resize", onResize);
    root.remove(); root = null; save();
    if (g.VRSound) g.VRSound.music("menu");
    try { g.VRShop && g.VRShop.renderTab(); } catch (e) {}
  }
  function onResize() { if (three) three.resize(); }
  function say(t) { const b = root && root.querySelector("#ny-bubble"); if (b) b.textContent = t; }
  function refreshStats() {
    const s = S(); if (!s.ny) s.ny = { asked: 0, correct: 0, best: 0 };
    const q = (id, v) => { const el = root && root.querySelector(id); if (el) el.textContent = v; };
    q("#ny-st-asked", s.ny.asked || 0); q("#ny-st-correct", s.ny.correct || 0); q("#ny-st-best", s.ny.best || 0); q("#ny-st-streak", (quiz && quiz.streak) || 0);
  }

  /* ---------- Меню выбора сложности ---------- */
  function renderMenu() {
    const box = root.querySelector("#ny-quiz"); if (!box) return;
    if (g.VREcon && !g.VREcon.eventActive()) { box.innerHTML = `<h3>🎄 Ивент завершён</h3><div class="ny-muted">Закончился 8 января 2027. Спасибо!</div>`; say("Ивент закончился. До встречи! 🎄"); return; }
    box.innerHTML = `<h3>🧩 Выбери сложность</h3>
      <div class="ny-muted" style="margin-bottom:10px;">Верно: +грисси. Ошибка или время вышло: <b>−${Math.round(PENALTY * 100)}%</b> от баланса (если ≥ 50). 3 верных подряд ×2, 6 ×3.</div>
      <div class="ny-diffs">${Object.keys(DIFF).map((k) => `<button class="ny-diff" data-d="${k}" style="background:${DIFF[k].color}">${DIFF[k].label}<small>${DIFF[k].time} сек • +${DIFF[k].reward} ${plural(DIFF[k].reward)}</small></button>`).join("")}</div>`;
    box.querySelectorAll(".ny-diff").forEach((b) => (b.onclick = () => startQuiz(b.getAttribute("data-d"))));
    const fw = document.createElement("div"); fw.style.cssText = "margin-top:12px;";
    fw.innerHTML = `<button class="ny-btn" id="ny-forest" style="background:linear-gradient(135deg,#dc2626,#16a34a);color:#fff;width:100%;">🌲 Новогодний лес 3D</button>`;
    box.appendChild(fw);
    fw.querySelector("#ny-forest").onclick = () => { close(); if (g.ForestOverhaul) g.ForestOverhaul.start({ mode: "forest_ny", difficulty: "easy", rewardMult: 1 }); };
    say("Выбери сложность. 🎄");
  }

  /* ---------- Викторина ---------- */
  function pick(d) {
    const pool = RIDDLES[d]; if (!usedIdx[d] || usedIdx[d].length >= pool.length) usedIdx[d] = [];
    let i; do { i = Math.floor(Math.random() * pool.length); } while (usedIdx[d].includes(i));
    usedIdx[d].push(i); return pool[i];
  }
  function startQuiz(d) { quiz = { d, streak: 0, timer: null }; nextQuestion(); }
  function nextQuestion() {
    if (!quiz || !root) return;
    const d = DIFF[quiz.d], r = pick(quiz.d);
    const opts = [r.a].concat(r.w).map((t, i) => ({ t, ok: i === 0 })).sort(() => Math.random() - .5);
    quiz.cur = r; quiz.left = d.time; quiz.done = false;
    const box = root.querySelector("#ny-quiz");
    box.innerHTML = `<div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <h3 style="margin:0;">${d.label} • <span id="ny-left">${d.time}</span> сек</h3>
        <button class="ny-btn sec" id="ny-quit">Сменить сложность</button></div>
      <div class="ny-q">${r.q}</div>
      <div class="ny-timer"><div id="ny-bar"></div></div>
      <div class="ny-ans">${opts.map((o, i) => `<button class="ny-a" data-i="${i}" data-ok="${o.ok ? 1 : 0}">${["🅰", "🅱", "🅲"][i]} ${o.t}</button>`).join("")}</div>
      <div class="ny-res" id="ny-res"></div>`;
    box.querySelector("#ny-quit").onclick = () => { stopTimer(); quiz = null; renderMenu(); refreshStats(); };
    box.querySelectorAll(".ny-a").forEach((b) => (b.onclick = () => answer(b)));
    say(r.q);
    stopTimer(); const t0 = performance.now();
    quiz.timer = setInterval(() => {
      if (!quiz || quiz.done) return;
      const el = (performance.now() - t0) / 1000, left = Math.max(0, d.time - el);
      const bar = root.querySelector("#ny-bar"), lt = root.querySelector("#ny-left");
      if (bar) bar.style.width = (left / d.time * 100) + "%"; if (lt) lt.textContent = Math.ceil(left);
      const sec = Math.ceil(left); if (sec <= 3 && sec > 0 && quiz.lastTick !== sec) { quiz.lastTick = sec; if (g.VRSound) g.VRSound.play("tick"); }
      if (left <= 0) timeout();
    }, 100);
  }
  function stopTimer() { if (quiz && quiz.timer) { clearInterval(quiz.timer); quiz.timer = null; } if (quiz && quiz.autoNext) { clearTimeout(quiz.autoNext); quiz.autoNext = null; } }
  function finish(ok, msg) {
    if (!quiz || quiz.done) return; quiz.done = true; stopTimer();
    const s = S(); if (!s.ny) s.ny = { asked: 0, correct: 0, best: 0 };
    s.ny.asked = (s.ny.asked || 0) + 1;
    root.querySelectorAll(".ny-a").forEach((b) => { b.disabled = true; if (b.getAttribute("data-ok") === "1") b.classList.add("ok"); });
    const res = root.querySelector("#ny-res");
    if (ok) {
      quiz.streak++; s.ny.correct = (s.ny.correct || 0) + 1; if (quiz.streak > (s.ny.best || 0)) s.ny.best = quiz.streak;
      const mult = quiz.streak >= 6 ? 3 : quiz.streak >= 3 ? 2 : 1, gain = DIFF[quiz.d].reward * mult;
      setGriss(griss() + gain);
      if (g.VRSound) g.VRSound.play("correct");
      res.innerHTML = `<span style="color:#86efac">✅ Верно! +${gain} ${plural(gain)}${mult > 1 ? " (серия ×" + mult + "!)" : ""}</span>`;
      say(["Молодец! 🎉", "Точно! 🎁", "Ты гений! ⭐", "Правильно! Держи грисси! 🎅"][Math.floor(Math.random() * 4)]);
      if (three) three.react(true);
    } else {
      quiz.streak = 0; if (g.VRSound) g.VRSound.play("wrong");
      const before = griss(), loss = before < 50 ? 0 : Math.ceil(before * PENALTY);
      setGriss(before - loss);
      res.innerHTML = `<span style="color:#fca5a5">${msg} Правильный ответ: <b>${quiz.cur.a}</b>. ${loss ? "−" + loss + " " + plural(loss) + " (" + before + " → " + griss() + ")" : "штрафа нет (меньше 50 грисси)"}</span>`;
      say(msg.indexOf("Время") >= 0 ? "Время вышло! ⏰ Надо быстрее!" : ["Эх, мимо… 🙈", "Не угадал! ❄️", "В следующий раз получится!"][Math.floor(Math.random() * 3)]);
      if (three) three.react(false);
    }
    save(); refreshStats();
    const nb = document.createElement("button"); nb.className = "ny-btn"; nb.style.marginTop = "10px"; nb.textContent = "Следующая загадка →"; nb.onclick = nextQuestion; res.appendChild(document.createElement("br")); res.appendChild(nb);
    quiz.autoNext = setTimeout(() => { if (quiz && quiz.done && root) nextQuestion(); }, 4000);
  }
  function answer(btn) { if (!quiz || quiz.done) return; const ok = btn.getAttribute("data-ok") === "1"; if (!ok) btn.classList.add("bad"); finish(ok, "❌ Неверно."); }
  function timeout() { finish(false, "⏰ Время вышло."); }

  /* ---------- Улучшение «грисси за тег» (за грисси) ---------- */
  const TAG_MAX = 9; // максимум улучшений: до +10 грисси за тег
  const tagLvl = () => Math.max(0, Math.floor(Number(S().ny && S().ny.tagLvl) || 0));
  const tagCost = (l) => Math.round(20 * Math.pow(1.6, l));
  function renderTagShop() {
    const box = root && root.querySelector("#ny-tagshop"); if (!box) return;
    const l = tagLvl(), ended = !!(g.VREcon && !g.VREcon.eventActive());
    let btn;
    if (l >= TAG_MAX) btn = `<button class="buy owned" disabled>Максимум</button>`;
    else { const c = tagCost(l), can = griss() >= c && !ended; btn = `<button class="buy ${can ? "" : "cant"}" id="ny-tag-buy" ${can ? "" : "disabled"}>🎅 ${c} грисси</button>`; }
    box.innerHTML = `<div class="ny-item"><b>🎅 Грисси за тег</b><div class="ny-muted">Сейчас: +${1 + l} за каждый тег. Улучшение: +1 за тег.</div>${btn}</div>`;
    const b = box.querySelector("#ny-tag-buy"); if (b) b.onclick = buyTagLvl;
  }
  function buyTagLvl() {
    const l = tagLvl(); if (l >= TAG_MAX) return;
    if (g.VREcon && !g.VREcon.eventActive()) { say("Ивент закончился. Улучшения не продаются."); return; }
    const c = tagCost(l); if (griss() < c) return;
    if (!confirm(`Улучшить: +${l + 2} грисси за тег за ${c} грисси?`)) return;
    const s = S(); if (!s.ny || typeof s.ny !== "object") s.ny = { asked: 0, correct: 0, best: 0 };
    s.ny.tagLvl = l + 1; setGriss(griss() - c);
    if (g.VRSound) g.VRSound.play("buy"); say(`Теперь +${l + 2} грисси за тег! 🎅`);
  }

  /* ---------- Магазин лимиток ---------- */
  function renderShop() {
    renderTagShop();
    const box = root && root.querySelector("#ny-shop"); if (!box || !g.VRShop) return;
    const H = g.VRShop.HEADSETS, s = S(), bal = griss();
    box.innerHTML = H.map((h, i) => ({ h, i })).filter((x) => x.h.griss).map(({ h, i }) => {
      const owned = (s.ownedHeadsets || []).includes(i), eq = s.equippedHeadset === i;
      let btn;
      if (eq) btn = `<button class="buy owned" disabled>Надето</button>`;
      else if (owned) btn = `<button class="buy" data-eq="${i}">Надеть</button>`;
      else btn = `<button class="buy ${bal >= h.griss ? "" : "cant"}" data-buy="${i}" ${bal >= h.griss ? "" : "disabled"}>🎅 ${h.griss} грисси</button>`;
      return `<div class="ny-item"><div class="sv">${h.svg}</div><b>🎁 ${h.name}</b><div class="ny-muted">×${h.gmult} к доходу лучшего шлема • ЛИМИТ</div>${btn}</div>`;
    }).join("");
    box.querySelectorAll("[data-buy]").forEach((b) => (b.onclick = () => {
      const i = Number(b.getAttribute("data-buy")), h = H[i]; if (!h || griss() < h.griss) return;
      if (g.VREcon && !g.VREcon.eventActive()) { say("Ивент закончился. Лимитки не продаются."); return; }
      if (!confirm(`Купить «${h.name}» за ${h.griss} грисси?`)) return;
      s.ownedHeadsets.push(i); s.equippedHeadset = i; setGriss(griss() - h.griss); if (g.VRSound) g.VRSound.play("buy"); say("Куплено! 🎁"); if (three) three.react(true);
      try { g.VRShop.renderTab(); } catch (e) {}
    }));
    box.querySelectorAll("[data-eq]").forEach((b) => (b.onclick = () => { s.equippedHeadset = Number(b.getAttribute("data-eq")); save(); renderShop(); try { g.VRShop.renderTab(); } catch (e) {} }));
  }

  /* ---------- Кнопка вкладки: прячем после окончания ивента ---------- */
  function initTab() {
    const btn = document.querySelector('.tab-btn[data-tab="newyear"]'); if (!btn) return;
    if (Date.now() > EVENT_END.getTime()) btn.style.display = "none";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initTab); else initTab();

  g.NYEvent = { open, close, get isOpen() { return !!root; }, RIDDLES, DIFF, buildGorilla };
})(window);
