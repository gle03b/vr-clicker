/* ================================================================
   🔊 Звуки и музыка — всё синтезируется Web Audio (без файлов, работает офлайн)
   window.VRSound.play("click"|"buy"|"tag"|"boss"|"tagged"|"jump"|"correct"|"wrong"|"tick"|"ach"|"open"|"error")
   window.VRSound.music("menu"|"ny"|"forest"|"forest2"|null)
   Настройки: GameSettings.music (0..1), GameSettings.sfx (0..1)
   ================================================================ */
(function (g) {
  "use strict";
  let ctx = null, master = null, sfxGain = null, musGain = null, started = false;
  let cur = null, musTimer = null, musStep = 0, musNextT = 0;
  const S = () => { try { return g.GameSettings ? g.GameSettings.get() : {}; } catch (e) { return {}; } };
  const vol = (k, d) => { const v = S()[k]; return v === undefined || v === null ? d : Math.max(0, Math.min(1, Number(v))); };

  function ensure() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume().catch(() => {}); return true; }
    try {
      const AC = g.AudioContext || g.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.connect(master); musGain = ctx.createGain(); musGain.connect(master);
      applyVolumes(); started = true; return true;
    } catch (e) { return false; }
  }
  function applyVolumes() { if (!ctx) return; sfxGain.gain.value = vol("sfx", .8); musGain.gain.value = vol("music", .35); }

  /* --- примитивы --- */
  function tone(f, t0, dur, type, gain, dest, slideTo) {
    const o = ctx.createOscillator(), gn = ctx.createGain(); o.type = type || "square"; o.frequency.setValueAtTime(f, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t0 + dur);
    gn.gain.setValueAtTime(0, t0); gn.gain.linearRampToValueAtTime(gain, t0 + .008); gn.gain.exponentialRampToValueAtTime(.0001, t0 + dur);
    o.connect(gn); gn.connect(dest || sfxGain); o.start(t0); o.stop(t0 + dur + .02);
  }
  function noise(t0, dur, gain, hp) {
    const n = Math.floor(ctx.sampleRate * dur), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(); s.buffer = b; const f = ctx.createBiquadFilter(); f.type = hp ? "highpass" : "lowpass"; f.frequency.value = hp || 1200;
    const gn = ctx.createGain(); gn.gain.value = gain; s.connect(f); f.connect(gn); gn.connect(sfxGain); s.start(t0);
  }
  const N = (n) => 440 * Math.pow(2, (n - 69) / 12); // midi -> Hz

  const SFX = {
    click(t) { tone(N(84 + Math.floor(Math.random() * 3)), t, .07, "square", .12, null, N(76)); },
    buy(t) { [72, 76, 79, 84].forEach((n, i) => tone(N(n), t + i * .06, .14, "triangle", .18)); },
    tag(t) { noise(t, .08, .35, 2500); tone(N(79), t, .12, "square", .2, null, N(91)); tone(N(86), t + .09, .18, "triangle", .18); },
    boss(t) { [60, 67, 72, 79, 84, 91].forEach((n, i) => tone(N(n), t + i * .07, .4, "sawtooth", .16)); noise(t, .5, .3, 500); },
    tagged(t) { tone(N(55), t, .35, "sawtooth", .25, null, N(43)); noise(t, .25, .3, 800); },
    jump(t) { tone(N(60), t, .18, "square", .1, null, N(72)); },
    wall(t) { tone(N(67), t, .12, "triangle", .12, null, N(79)); noise(t, .06, .15, 3000); },
    correct(t) { [76, 80, 83, 88].forEach((n, i) => tone(N(n), t + i * .08, .25, "triangle", .2)); },
    wrong(t) { tone(N(52), t, .28, "sawtooth", .2, null, N(45)); tone(N(45), t + .25, .4, "sawtooth", .18, null, N(38)); },
    tick(t) { tone(N(96), t, .04, "square", .08); },
    ach(t) { [72, 76, 79, 84, 88, 91, 96].forEach((n, i) => tone(N(n), t + i * .07, .5, "triangle", .2)); [60, 64, 67].forEach((n) => tone(N(n), t + .5, .9, "sine", .15)); },
    open(t) { tone(N(72), t, .09, "triangle", .12, null, N(84)); },
    error(t) { tone(N(50), t, .15, "square", .12); tone(N(50), t + .17, .15, "square", .12); },
    coin(t) { tone(N(88), t, .08, "square", .12); tone(N(93), t + .07, .18, "square", .12); }
  };
  function play(name) {
    if (!ensure() || !SFX[name] || vol("sfx", .8) <= 0) return;
    try { SFX[name](ctx.currentTime + .005); } catch (e) {}
  }

  /* --- музыка: короткие зацикленные паттерны [нота, длительность в долях] --- */
  const BPM = { menu: 100, ny: 150, forest: 110, forest2: 95 };
  const TRACKS = {
    // спокойный ламповый арпеджио для кликера
    menu: { lead: [[72, 1], [76, 1], [79, 1], [84, 1], [79, 1], [76, 1], [72, 1], [67, 1], [69, 1], [72, 1], [76, 1], [81, 1], [76, 1], [72, 1], [69, 1], [64, 1], [65, 1], [69, 1], [72, 1], [77, 1], [72, 1], [69, 1], [65, 1], [60, 1], [67, 1], [71, 1], [74, 1], [79, 1], [74, 1], [71, 1], [67, 1], [62, 1]],
            bass: [[48, 8], [45, 8], [41, 8], [43, 8]], lw: "triangle", bw: "sine", lg: .22, bg: .25 },
    // Jingle Bells
    ny: { lead: [[64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, .5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, .5], [65, 1], [64, 1], [64, 1], [64, .5], [64, .5], [64, 1], [62, 1], [62, 1], [64, 1], [62, 2], [67, 2],
                 [64, 1], [64, 1], [64, 2], [64, 1], [64, 1], [64, 2], [64, 1], [67, 1], [60, 1.5], [62, .5], [64, 4], [65, 1], [65, 1], [65, 1.5], [65, .5], [65, 1], [64, 1], [64, 1], [64, .5], [64, .5], [67, 1], [67, 1], [65, 1], [62, 1], [60, 4]],
          bass: [[48, 2], [55, 2], [48, 2], [55, 2], [48, 2], [55, 2], [53, 2], [55, 2], [53, 2], [55, 2], [53, 2], [55, 2], [50, 2], [55, 2], [48, 2], [55, 2], [48, 2], [55, 2], [48, 2], [55, 2], [48, 2], [55, 2], [53, 2], [55, 2], [53, 2], [55, 2], [53, 2], [55, 2], [55, 2], [55, 2], [48, 4]],
          lw: "square", bw: "triangle", lg: .14, bg: .18, bells: true },
    // лесная арена: бодрый пульс
    forest: { lead: [[69, .5], [0, .5], [69, .5], [72, .5], [74, 1], [0, 1], [76, .5], [74, .5], [72, .5], [69, .5], [67, 1], [0, 1], [65, .5], [0, .5], [65, .5], [67, .5], [69, 1], [0, 1], [72, .5], [69, .5], [67, .5], [64, .5], [62, 1], [0, 1]],
              bass: [[45, 1], [45, 1], [45, 1], [45, 1], [41, 1], [41, 1], [41, 1], [41, 1], [43, 1], [43, 1], [43, 1], [43, 1], [38, 1], [38, 1], [38, 1], [38, 1]], lw: "square", bw: "sawtooth", lg: .1, bg: .14, drums: true },
    // Forest 2.0: мрачный
    forest2: { lead: [[57, 2], [60, 1], [58, 1], [57, 2], [55, 2], [53, 2], [55, 1], [57, 1], [60, 2], [58, 2]],
               bass: [[33, 4], [33, 4], [29, 4], [31, 4]], lw: "sawtooth", bw: "sine", lg: .09, bg: .22, drums: true }
  };
  function stopMusic() { if (musTimer) clearInterval(musTimer); musTimer = null; cur = null; }
  function music(name) {
    if (name === cur) return;
    stopMusic(); if (!name || !TRACKS[name]) return;
    if (!ensure()) { cur = name; return; }
    cur = name; const T = TRACKS[name], beat = 60 / BPM[name];
    let li = 0, bi = 0, lt = ctx.currentTime + .1, bt = lt, dr = 0;
    musTimer = setInterval(() => {
      if (!ctx || vol("music", .35) <= 0) return;
      const now = ctx.currentTime, horizon = now + .6;
      while (lt < horizon) { const [n, d] = T.lead[li % T.lead.length]; if (n) { tone(N(n), lt, d * beat * .9, T.lw, T.lg, musGain); if (T.bells) tone(N(n + 12), lt, d * beat * .5, "sine", .05, musGain); } lt += d * beat; li++; }
      while (bt < horizon) { const [n, d] = T.bass[bi % T.bass.length]; if (n) tone(N(n), bt, d * beat * .95, T.bw, T.bg, musGain); if (T.drums) { for (let k = 0; k < d; k++) { const tt = bt + k * beat; tone(55, tt, .12, "sine", .3, musGain, 30); if (k % 2 === 1) { const nn = ctx.createBufferSource(), nb = ctx.createBuffer(1, 2000, ctx.sampleRate), dd = nb.getChannelData(0); for (let i = 0; i < 2000; i++) dd[i] = (Math.random() * 2 - 1) * (1 - i / 2000); nn.buffer = nb; const gg = ctx.createGain(); gg.gain.value = .12; nn.connect(gg); gg.connect(musGain); nn.start(tt); } } } bt += d * beat; bi++; }
    }, 200);
  }

  /* --- автозапуск по первому жесту пользователя (требование браузеров) --- */
  function unlock() { if (ensure() && cur) { const c = cur; cur = null; music(c); } }
  ["pointerdown", "touchstart", "keydown", "mousedown"].forEach((ev) => document.addEventListener(ev, unlock, { once: true, capture: true, passive: true }));
  window.addEventListener("gamesettingschange", applyVolumes);
  document.addEventListener("visibilitychange", () => { if (!ctx) return; if (document.hidden) master.gain.value = 0; else master.gain.value = 1; });

  g.VRSound = { play, music, get current() { return cur; }, applyVolumes };
})(window);
