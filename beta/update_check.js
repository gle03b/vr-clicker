/* ================================================================
   Проверка обновлений клиента (ПК / Android).
   Сравнивает версию приложения-оболочки с version.json на сайте игры.
   Сама игра (карты, магазин и т.д.) обновляется автоматически с GitHub —
   скачивать с сайта нужно только новый клиент.
   ================================================================ */
(function (g) {
  "use strict";
  if (g.__VR_UPDATE_CHECK__) return; g.__VR_UPDATE_CHECK__ = true;
  const VERSION_URL = "https://gle03b.github.io/vr-clicker/version.json";
  const SITE_URL = "https://gle03b.github.io/vr-clicker/site/";

  const ua = navigator.userAgent || "";
  let platform = null, current = null, m;
  if ((m = ua.match(/VRClickerPC\/([\d.]+)/))) { platform = "pc"; current = m[1]; }
  else if ((m = ua.match(/VRClickerApp\/([\d.]+)/))) { platform = "android"; current = m[1]; }
  else if (typeof require === "function") { try { if (require("electron")) { platform = "pc"; current = "1.0"; } } catch (e) {} } // старый ПК-клиент без версии
  if (!platform) return; // обычный браузер — обновлять нечего

  function cmp(a, b) { const x = String(a).split(".").map(n => parseInt(n, 10) || 0), y = String(b).split(".").map(n => parseInt(n, 10) || 0); for (let i = 0; i < Math.max(x.length, y.length); i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return d > 0 ? 1 : -1; } return 0; }
  function openSite(url) {
    url = url || SITE_URL;
    try { if (platform === "android" && g.AndroidApp && typeof g.AndroidApp.openUrl === "function") { g.AndroidApp.openUrl(url); return; } } catch (e) {}
    try { if (typeof require === "function") { const el = require("electron"); if (el && el.shell) { el.shell.openExternal(url); return; } } } catch (e) {}
    try { const w = window.open(url, "_blank"); if (w) return; } catch (e) {}
    location.href = url;
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  function showBanner(info, latest) {
    if (document.getElementById("vr-update-banner")) return;
    const key = "vr_update_later_" + latest;
    try { if (sessionStorage.getItem(key)) return; } catch (e) {}
    const el = document.createElement("div"); el.id = "vr-update-banner";
    el.style.cssText = "position:fixed;left:50%;top:70px;transform:translateX(-50%);z-index:9500;width:min(560px,94vw);background:linear-gradient(135deg,#0ea5e9,#2563eb);color:#fff;border-radius:18px;padding:14px 16px;box-shadow:0 18px 50px rgba(2,132,199,.45);font-family:system-ui,-apple-system,sans-serif;display:flex;gap:14px;align-items:center;";
    el.innerHTML = `<div style="font-size:34px;line-height:1;">🆕</div>
      <div style="flex:1;min-width:0;">
        <div style="font-weight:900;font-size:16px;">Доступно обновление ${esc(latest)} (у тебя ${esc(current)})</div>
        <div style="font-size:12px;opacity:.95;margin-top:3px;">${esc(info.notes || "Новая версия игры")}</div>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
          <button id="vr-upd-go" style="border:none;border-radius:10px;padding:9px 16px;background:#fff;color:#1d4ed8;font-weight:900;font-size:14px;cursor:pointer;">⬇ Скачать на сайте</button>
          <button id="vr-upd-later" style="border:1px solid rgba(255,255,255,.6);border-radius:10px;padding:9px 14px;background:transparent;color:#fff;font-weight:700;font-size:13px;cursor:pointer;">Позже</button>
        </div></div>`;
    document.body.appendChild(el);
    el.querySelector("#vr-upd-go").onclick = () => openSite(info.url || SITE_URL);
    el.querySelector("#vr-upd-later").onclick = () => { try { sessionStorage.setItem(key, "1"); } catch (e) {} el.remove(); };
  }
  function check() {
    fetch(VERSION_URL + "?t=" + Date.now(), { cache: "no-store" }).then(r => r.json()).then(info => {
      const latest = info && info[platform]; if (!latest) return;
      if (cmp(latest, current) > 0) showBanner(info, latest);
    }).catch(() => {});
  }
  const start = () => setTimeout(check, 2500);
  if (document.readyState === "loading") window.addEventListener("DOMContentLoaded", start); else start();
  setInterval(check, 30 * 60 * 1000); // раз в 30 минут
  g.VRUpdate = { platform, current, check, openSite };
})(window);
