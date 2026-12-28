/* ==== ОБУЧЕНИЕ: горилла проводит по игре. Показывается один раз на аккаунт (флаг tutDone в сохранении) ==== */
(function (g) {
  "use strict";

  const STEPS = [
    { t: "Привет! Я Горилла. Покажу, как играть. Это займёт минуту.", sel: null },
    { t: "Жми на шлем. Так копятся деньги.", sel: "#click-stand" },
    { t: "Шлемы. Покупай новые: каждый даёт больше денег за клик.", sel: '.tab-btn[data-tab="headsets"]' },
    { t: "Апы. Улучшения: больше денег за клик и в секунду.", sel: '.tab-btn[data-tab="upgrades"]' },
    { t: "ГТаг 3D. Коснулся игрока — это тег, за него дают деньги.", sel: "#btn-open-gtag" },
    { t: "Ивент. Викторины и новогодний лес. За ответы и теги дают грисси.", sel: '.tab-btn[data-tab="newyear"]' },
    { t: "Таблица. Топ по деньгам, тегам и ачивкам.", sel: '.tab-btn[data-tab="leaderboard"]' },
    { t: "Сеть. Создай комнату с паролем и позови друга. Друга добавляют по нику.", sel: '.tab-btn[data-tab="network"]' },
    { t: "Ачивки. Награды за достижения.", sel: '.tab-btn[data-tab="achievements"]' },
    { t: "Бонус и задания. Заходи каждый день и забирай награду.", sel: "#econ-btn" },
    { t: "Чат и голос. На ПК чат открывается клавишей C. Говорить — зажать V.", sel: "#vc-menu-btn" },
    { t: "Аккаунт. Прогресс сохраняется в облаке и одинаков на ПК и телефоне.", sel: "#acct-pill" },
    { t: "Готово! Удачи в ивенте.", sel: null }
  ];

  let root = null, box = null, hl = null, gorBox = null, gor = null, step = 0, shown = false;
  const $ = id => document.getElementById(id);
  const S = () => g.gameState;

  function isDone() { return !S() || !!S().tutDone; }

  function markDone() {
    if (S()) S().tutDone = true;
    try { if (typeof g.saveGame === "function") g.saveGame(); } catch (e) {}
  }

  function findTarget(sel) {
    if (!sel) return null;
    const el = document.querySelector(sel);
    if (!el) return null;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 ? el : null;
  }

  function place() {
    if (!root) return;
    const st = STEPS[step];
    const el = findTarget(st.sel);
    if (el) {
      const r = el.getBoundingClientRect(), pad = 6;
      hl.style.left = (r.left - pad) + "px"; hl.style.top = (r.top - pad) + "px";
      hl.style.width = (r.width + pad * 2) + "px"; hl.style.height = (r.height + pad * 2) + "px";
      hl.style.outline = "3px solid #facc15";
    } else {
      // без подсветки: весь экран затемнён, маленькая точка в центре
      hl.style.left = (innerWidth / 2) + "px"; hl.style.top = (innerHeight / 2) + "px";
      hl.style.width = "1px"; hl.style.height = "1px"; hl.style.outline = "none";
    }
  }

  function render() {
    const st = STEPS[step];
    $("tut-n").textContent = (step + 1) + " из " + STEPS.length;
    $("tut-t").textContent = st.t;
    $("tut-back").style.visibility = step === 0 ? "hidden" : "visible";
    $("tut-next").textContent = step === STEPS.length - 1 ? "Готово" : "Далее";
    if (gor && gor.react) gor.react(true);
    place();
  }

  function close() {
    markDone();
    try { if (gor && gor.destroy) gor.destroy(); } catch (e) {}
    gor = null;
    if (root) root.remove();
    root = box = hl = gorBox = null;
    window.removeEventListener("resize", place);
  }

  function open() {
    if (root) return;
    root = document.createElement("div"); root.id = "tut-root";
    root.style.cssText = "position:fixed;inset:0;z-index:14000;pointer-events:auto;font-family:system-ui,sans-serif;";
    hl = document.createElement("div");
    hl.style.cssText = "position:fixed;border-radius:14px;box-shadow:0 0 0 9999px rgba(2,6,23,.62);pointer-events:none;transition:all .25s;";
    box = document.createElement("div");
    box.style.cssText = "position:fixed;left:50%;bottom:14px;transform:translateX(-50%);width:min(440px,94vw);background:#fff;color:#0f172a;border-radius:18px;box-shadow:0 20px 50px rgba(0,0,0,.45);padding:12px;display:flex;gap:12px;align-items:center;";
    box.innerHTML = `
      <div id="tut-gor" style="width:110px;height:124px;flex:none;display:flex;align-items:center;justify-content:center;font-size:64px;">🦍</div>
      <div style="flex:1;min-width:0;">
        <div id="tut-n" style="font-size:12px;color:#64748b;"></div>
        <div id="tut-t" style="font-size:15px;font-weight:700;line-height:1.35;margin:4px 0 10px;"></div>
        <div style="display:flex;gap:6px;justify-content:space-between;align-items:center;">
          <button id="tut-skip" style="border:none;background:#e2e8f0;border-radius:10px;padding:8px 10px;font-weight:700;cursor:pointer;">Пропустить</button>
          <span style="display:flex;gap:6px;">
            <button id="tut-back" style="border:none;background:#e2e8f0;border-radius:10px;padding:8px 12px;font-weight:700;cursor:pointer;">Назад</button>
            <button id="tut-next" style="border:none;background:#0284c7;color:#fff;border-radius:10px;padding:8px 14px;font-weight:800;cursor:pointer;">Далее</button>
          </span>
        </div>
      </div>`;
    root.appendChild(hl); root.appendChild(box);
    document.body.appendChild(root);

    // горилла: та же 3D-модель, что в ивенте
    gorBox = $("tut-gor");
    try {
      if (g.NYEvent && g.NYEvent.buildGorilla) {
        gorBox.textContent = "";
        gorBox.style.cssText = "width:110px;height:124px;flex:none;";
        gor = g.NYEvent.buildGorilla(gorBox);
      }
    } catch (e) { gor = null; }

    $("tut-skip").onclick = close;
    $("tut-back").onclick = () => { if (step > 0) { step--; render(); } };
    $("tut-next").onclick = () => { if (step >= STEPS.length - 1) close(); else { step++; render(); } };
    window.addEventListener("resize", place);
    render();
  }

  function hasProgress(s) {
    return (s.money || 0) > 1000 || (s.totalGTagTags || 0) > 0;
  }

  function startIfReady() {
    if (shown || isDone()) return;
    if (!S() || !g.VRShop) return;
    // у старых игроков (уже есть прогресс) обучение не показываем
    if (hasProgress(S())) { markDone(); return; }
    // не показываем поверх входа и других окон
    if (performance.now() < 6000) return; // даём окну входа появиться
    if (document.querySelector(".au-tab") || $("ny-root")) return;
    shown = true;
    open();
  }

  function boot() {
    const timer = setInterval(() => { startIfReady(); if (shown || isDone()) clearInterval(timer); }, 1500);
  }

  g.VRTutorial = { open, close, get isOpen() { return !!root; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})(window);
