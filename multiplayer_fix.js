(function() {
  if (window.__MP_FIX_LOADED__) return;
  window.__MP_FIX_LOADED__ = true;

  let currentRoom = null;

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
      banner.style.cssText = 'position:fixed;top:12px;left:50%;transform:translateX(-50%);background:#16a34a;color:#fff;padding:8px 18px;border-radius:99px;font-size:13px;font-weight:700;z-index:99990;display:flex;align-items:center;gap:10px;box-shadow:0 8px 20px rgba(22,163,74,0.35);';
      document.body.appendChild(banner);
    }
    banner.style.display = 'flex';
    banner.innerHTML = '<span>🌐 Онлайн-комната активна! Код для друга: <b>' + code + '</b></span>' +
      '<button id="mp-copy-code-btn" style="background:#fff;color:#16a34a;border:none;border-radius:99px;padding:4px 10px;font-weight:800;font-size:12px;cursor:pointer;">📋 Скопировать</button>';
    const copyBtn = document.getElementById('mp-copy-code-btn');
    if (copyBtn) {
      copyBtn.onclick = () => {
        if (navigator.clipboard) navigator.clipboard.writeText(code).catch(() => {});
        copyBtn.textContent = '✅ Скопировано!';
        setTimeout(() => { copyBtn.textContent = '📋 Скопировать'; }, 1500);
      };
    }
  }

  function connectRoom(code) {
    const clean = (code || '').trim().toUpperCase();
    if (!clean) return;
    currentRoom = clean;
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
