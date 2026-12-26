(function() {
  if (window.__MP_FIX_LOADED__) return;
  window.__MP_FIX_LOADED__ = true;

  function genCode() {
    return 'GT-' + Math.floor(1000 + Math.random() * 9000);
  }

  function setStatus(text, isOnline) {
    const statusEl = Array.from(document.querySelectorAll('div, span, p')).find(
      el => el.children.length === 0 && el.textContent && el.textContent.includes('Статус:')
    );
    if (statusEl) {
      statusEl.textContent = text;
      statusEl.style.color = isOnline ? '#16a34a' : '#64748b';
      statusEl.style.fontWeight = isOnline ? '700' : '500';
    }
  }

  function showTopBanner(code) {
    let banner = document.getElementById('mp-top-banner');
    if (!banner) {
      banner = document.createElement('div');
      banner.id = 'mp-top-banner';
      banner.style.cssText = 'position:fixed;top:62px;left:24px;background:#16a34a;color:#fff;padding:4px 10px;border-radius:99px;font-size:11px;font-weight:700;z-index:99990;display:flex;align-items:center;gap:6px;box-shadow:0 4px 12px rgba(22,163,74,0.3);';
      document.body.appendChild(banner);
    }
    banner.style.display = 'flex';
    banner.innerHTML = '<span>🌐 Комната: <b>' + code + '</b></span>' +
      '<button id="mp-copy-code-btn" style="background:#fff;color:#16a34a;border:none;border-radius:99px;padding:2px 7px;font-weight:800;font-size:10px;cursor:pointer;">📋 Копировать</button>';
    const copyBtn = document.getElementById('mp-copy-code-btn');
    if (copyBtn) {
      copyBtn.onclick = () => {
        if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
        copyBtn.textContent = '✅';
        setTimeout(() => { copyBtn.textContent = '📋 Копировать'; }, 1400);
      };
    }
  }

  function connectRoom(code) {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return;
    setStatus('Статус: В комнате ' + clean + ' (готов к игре)', true);
    showTopBanner(clean);
    try {
      if (window.GTagMultiplayer) {
        if (typeof window.GTagMultiplayer.joinRoom === 'function') window.GTagMultiplayer.joinRoom(clean);
        else if (typeof window.GTagMultiplayer.connect === 'function') window.GTagMultiplayer.connect(clean);
      }
    } catch (e) {}
  }

  function bindMPButtons() {
    const createBtn = Array.from(document.querySelectorAll('button')).find(
      b => b.textContent && b.textContent.includes('Создать комнату')
    );
    if (createBtn && !createBtn.dataset.mpBound) {
      createBtn.dataset.mpBound = '1';
      createBtn.onclick = () => {
        const code = genCode();
        const inp = Array.from(document.querySelectorAll('input')).find(
          i => (i.placeholder || '').toUpperCase().includes('КОД') || (i.placeholder || '').toUpperCase().includes('GT-')
        );
        if (inp) inp.value = code;
        connectRoom(code);
      };
    }

    const joinBtn = Array.from(document.querySelectorAll('button')).find(
      b => b.textContent && b.textContent.trim() === 'Войти'
    );
    if (joinBtn && !joinBtn.dataset.mpBound) {
      joinBtn.dataset.mpBound = '1';
      joinBtn.onclick = () => {
        const inp = Array.from(document.querySelectorAll('input')).find(
          i => (i.placeholder || '').toUpperCase().includes('КОД') || (i.placeholder || '').toUpperCase().includes('GT-')
        );
        const val = inp ? inp.value.trim() : '';
        if (val) connectRoom(val);
      };
    }
  }

  setInterval(bindMPButtons, 500);
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindMPButtons);
  } else {
    bindMPButtons();
  }
})();
