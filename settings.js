/* settings.js — меню настроек VR Clicker & ГТаг
   Кнопка «⚙ Настройки» на главном экране, окно почти на весь экран.
   Настройки: чувствительность мыши, угол обзора (FOV), качество графики, показ FPS, сброс прогресса. */
(function (g) {
  "use strict";
  if (g.GameSettings) return;

  const KEY = "vr_clicker_settings_v1";
  const SAVE_KEY = "vr_clicker_gtag_save_v27";
  const DEF = { sens: 1, fov: 75, quality: "high", showFps: false, music: 0.35, sfx: 0.8, voiceVol: 1, modSize: 1 };
  let cur = Object.assign({}, DEF);
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) cur = Object.assign({}, DEF, JSON.parse(raw));
    // Телефон/планшет: один раз принудительно ставим «Низкое» (дальше игрок может выбрать сам)
    const touch = (navigator.maxTouchPoints > 0 || "ontouchstart" in window) && window.matchMedia("(pointer:coarse)").matches;
    if (touch && !cur.touchLowApplied) { cur.quality = "low"; cur.touchLowApplied = true; try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) {} }
  } catch (e) {}

  function persist() {
    try { localStorage.setItem(KEY, JSON.stringify(cur)); } catch (e) {}
    try { window.dispatchEvent(new CustomEvent("gamesettingschange", { detail: Object.assign({}, cur) })); } catch (e) {}
  }
  function set(k, v) { cur[k] = v; persist(); }

  let overlay = null;

  function build() {
    if (overlay) return overlay;
    overlay = document.createElement("div");
    overlay.id = "settings-overlay";
    overlay.style.cssText = "position:fixed;inset:0;padding-top:var(--sat,0px);z-index:10500;background:rgba(15,23,42,.55);display:none;align-items:center;justify-content:center;font-family:system-ui,-apple-system,sans-serif;color:#0f172a;";
    overlay.innerHTML = `
      <div style="width:95vw;height:calc(94vh - var(--sat,0px));background:#ffffff;border-radius:26px;border:1px solid #e2e8f0;box-shadow:0 30px 80px rgba(0,0,0,.35);display:flex;flex-direction:column;overflow:hidden;">
        <div style="display:flex;align-items:center;justify-content:space-between;padding:clamp(10px,3vw,22px) clamp(12px,3vw,32px);border-bottom:1px solid #e2e8f0;background:#f8fafc;">
          <div style="font-size:28px;font-weight:900;color:#0284c7;">⚙ Настройки</div>
          <button id="st-close" style="border:1px solid #cbd5e1;background:#fff;border-radius:12px;padding:10px 18px;font-weight:800;font-size:15px;cursor:pointer;">✕ Закрыть</button>
        </div>
        <div style="flex:1;overflow-y:auto;padding:clamp(10px,3vw,26px) clamp(10px,3vw,32px);display:grid;grid-template-columns:repeat(auto-fit,minmax(min(380px,100%),1fr));gap:18px;align-content:start;">
          <div style="border:1px solid #e2e8f0;border-radius:18px;padding:20px;">
            <div style="font-size:17px;font-weight:900;">🖱 Чувствительность мыши</div>
            <div style="font-size:13px;color:#64748b;margin:4px 0 12px;">Скорость поворота камеры в ГТаг 3D</div>
            <input id="st-sens" type="range" min="0.3" max="3" step="0.05" style="width:100%;">
            <div style="font-weight:800;margin-top:6px;">Значение: <span id="st-sens-v"></span></div>
          </div>
          <div style="border:1px solid #e2e8f0;border-radius:18px;padding:20px;">
            <div style="font-size:17px;font-weight:900;">👁 Угол обзора (FOV)</div>
            <div style="font-size:13px;color:#64748b;margin:4px 0 12px;">Шире — видно больше, но дальние объекты меньше</div>
            <input id="st-fov" type="range" min="60" max="110" step="1" style="width:100%;">
            <div style="font-weight:800;margin-top:6px;">Значение: <span id="st-fov-v"></span>°</div>
          </div>
          <div style="border:1px solid #e2e8f0;border-radius:18px;padding:20px;">
            <div style="font-size:17px;font-weight:900;">🎨 Качество графики</div>
            <div style="font-size:13px;color:#64748b;margin:4px 0 12px;">Если в 3D низкий FPS — поставь «Низкое». Применяется при следующем входе на арену. Низкое/Среднее: простое освещение, меньше разрешение; при просадках FPS разрешение снижается автоматически.</div>
            <select id="st-quality" style="width:100%;padding:10px 12px;border:1px solid #cbd5e1;border-radius:10px;font-size:14px;font-weight:700;background:#fff;">
              <option value="low">Низкое (телефон, максимальный FPS)</option>
              <option value="medium">Среднее</option>
              <option value="high">Высокое</option>
            </select>
          </div>
          <div style="border:1px solid #e2e8f0;border-radius:18px;padding:20px;">
            <div style="font-size:17px;font-weight:900;">🎵 Музыка</div>
            <div style="font-size:13px;color:#64748b;margin:4px 0 12px;">Фоновая музыка в меню, на аренах и в ивенте</div>
            <input id="st-music" type="range" min="0" max="1" step="0.05" style="width:100%;">
            <div style="font-weight:800;margin-top:6px;">Громкость: <span id="st-music-v"></span>%</div>
          </div>
          <div style="border:1px solid #e2e8f0;border-radius:18px;padding:20px;">
            <div style="font-size:17px;font-weight:900;">🔊 Звуки</div>
            <div style="font-size:13px;color:#64748b;margin:4px 0 12px;">Клики, покупки, теги, прыжки, загадки</div>
            <input id="st-sfx" type="range" min="0" max="1" step="0.05" style="width:100%;">
            <div style="font-weight:800;margin-top:6px;">Громкость: <span id="st-sfx-v"></span>%</div>
          </div>
          <div style="border:1px solid #e2e8f0;border-radius:18px;padding:20px;">
            <div style="font-size:17px;font-weight:900;">🎙 Голосовой чат</div>
            <div style="font-size:13px;color:#64748b;margin:4px 0 12px;">Громкость голосов других игроков в комнате</div>
            <input id="st-voice" type="range" min="0" max="1" step="0.05" style="width:100%;">
            <div style="font-weight:800;margin-top:6px;">Громкость: <span id="st-voice-v"></span>%</div>
          </div>
          <div style="border:1px solid #e2e8f0;border-radius:18px;padding:20px;">
            <div style="font-size:17px;font-weight:900;">📷 Размер камеры мод</div>
            <div style="font-size:13px;color:#64748b;margin:4px 0 12px;">Камера-гаджет перед лицом в ГТаг 3D (клавиша Q)</div>
            <input id="st-mod" type="range" min="0.5" max="2" step="0.1" style="width:100%;">
            <div style="font-weight:800;margin-top:6px;">Размер: <span id="st-mod-v"></span>×</div>
          </div>
          <div style="border:1px solid #e2e8f0;border-radius:18px;padding:20px;">
            <div style="font-size:17px;font-weight:900;">📈 Счётчик FPS</div>
            <div style="font-size:13px;color:#64748b;margin:4px 0 12px;">Показывать FPS в углу экрана в ГТаг 3D</div>
            <label style="display:flex;align-items:center;gap:10px;font-weight:800;cursor:pointer;"><input id="st-fps" type="checkbox" style="width:20px;height:20px;"> Показывать FPS</label>
          </div>
          <div style="border:1px solid #fecaca;background:#fef2f2;border-radius:18px;padding:20px;grid-column:1/-1;">
            <div style="font-size:17px;font-weight:900;color:#b91c1c;">🗑 Сброс прогресса</div>
            <div style="font-size:13px;color:#7f1d1d;margin:4px 0 12px;">Удалит деньги, шлемы, улучшения, скины и открытые арены. Отменить нельзя!</div>
            <button id="st-reset" style="border:none;background:#dc2626;color:#fff;border-radius:12px;padding:12px 20px;font-weight:900;font-size:15px;cursor:pointer;">Сбросить весь прогресс</button>
          </div>
        </div>
        <div style="padding:14px 32px;border-top:1px solid #e2e8f0;font-size:12px;color:#94a3b8;background:#f8fafc;">Настройки сохраняются автоматически. ESC — закрыть.</div>
      </div>`;
    document.body.appendChild(overlay);

    const q = (s) => overlay.querySelector(s);
    const sens = q("#st-sens"), fov = q("#st-fov"), qual = q("#st-quality"), fps = q("#st-fps");
    sens.oninput = () => { set("sens", Number(sens.value)); q("#st-sens-v").textContent = Number(sens.value).toFixed(2); };
    fov.oninput = () => { set("fov", Number(fov.value)); q("#st-fov-v").textContent = fov.value; };
    qual.onchange = () => set("quality", qual.value);
    fps.onchange = () => set("showFps", !!fps.checked);
    const pc = (v) => Math.round(Number(v) * 100);
    const mus = q("#st-music"), sfx = q("#st-sfx"), vc = q("#st-voice");
    mus.oninput = () => { set("music", Number(mus.value)); q("#st-music-v").textContent = pc(mus.value); };
    sfx.oninput = () => { set("sfx", Number(sfx.value)); q("#st-sfx-v").textContent = pc(sfx.value); };
    sfx.onchange = () => { if (g.VRSound) g.VRSound.play("coin"); };
    vc.oninput = () => { set("voiceVol", Number(vc.value)); q("#st-voice-v").textContent = pc(vc.value); };
    const mdz = q("#st-mod");
    mdz.oninput = () => { set("modSize", Number(mdz.value)); q("#st-mod-v").textContent = Number(mdz.value).toFixed(1); };
    q("#st-close").onclick = close;
    q("#st-reset").onclick = () => {
      if (!confirm("Точно сбросить ВЕСЬ прогресс? Это нельзя отменить.")) return;
      if (!confirm("Последнее предупреждение: деньги, шлемы, улучшения и арены будут удалены. Продолжить?")) return;
      try { g.saveGame = function () {}; } catch (e) {}
      try { localStorage.removeItem(SAVE_KEY); } catch (e) {}
      try { if (g.VRSaveSystem && g.VRSaveSystem.clearAll) g.VRSaveSystem.clearAll(); } catch (e) {}
      setTimeout(() => location.reload(), 150);
    };
    overlay.addEventListener("mousedown", (e) => e.stopPropagation());
    overlay.addEventListener("click", (e) => { if (e.target === overlay) close(); });
    return overlay;
  }

  function sync() {
    const q = (s) => overlay.querySelector(s);
    q("#st-sens").value = cur.sens; q("#st-sens-v").textContent = Number(cur.sens).toFixed(2);
    q("#st-fov").value = cur.fov; q("#st-fov-v").textContent = cur.fov;
    q("#st-quality").value = cur.quality;
    q("#st-music").value = cur.music; q("#st-music-v").textContent = Math.round(cur.music * 100);
    q("#st-sfx").value = cur.sfx; q("#st-sfx-v").textContent = Math.round(cur.sfx * 100);
    q("#st-voice").value = cur.voiceVol; q("#st-voice-v").textContent = Math.round(cur.voiceVol * 100);
    q("#st-fps").checked = !!cur.showFps;
    q("#st-mod").value = cur.modSize; q("#st-mod-v").textContent = Number(cur.modSize).toFixed(1);
  }

  function open() { build(); sync(); overlay.style.display = "flex"; }
  function close() { if (overlay) overlay.style.display = "none"; }
  function isOpen() { return !!(overlay && overlay.style.display === "flex"); }

  // ESC закрывает окно настроек (перехватываем раньше игры)
  window.addEventListener("keydown", (e) => {
    if ((e.code === "Escape" || e.key === "Escape") && isOpen()) { e.preventDefault(); e.stopImmediatePropagation(); close(); }
  }, true);

  // Кнопка на главном экране — рядом с «Играть в ГТаг» и «Автокликер»
  function addButton() {
    if (document.getElementById("btn-settings")) return;
    const row = document.querySelector(".top-actions");
    if (!row) return;
    const b = document.createElement("button");
    b.id = "btn-settings";
    b.className = "btn-auto";
    b.textContent = "⚙ Настройки";
    b.onclick = open;
    row.appendChild(b);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addButton);
  else addButton();

  g.GameSettings = { get: () => Object.assign({}, cur), set, open, close, isOpen };
})(window);
