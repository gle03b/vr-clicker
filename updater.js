// updater.js — Автоматическая проверка обновлений с GitHub Pages
(function () {
    const VERSION_URL = 'https://gle03b.github.io/vr-clicker/version.json';
    const STORAGE_KEY = 'vrClickerInstalledVersion';

    function injectStyles() {
        if (document.getElementById('vr-updater-styles')) return;
        const style = document.createElement('style');
        style.id = 'vr-updater-styles';
        style.textContent = `
            #vr-update-backdrop {
                position: fixed;
                inset: 0;
                background: rgba(10, 15, 28, 0.72);
                backdrop-filter: blur(8px);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 99999;
                animation: vrFadeIn 0.25s ease;
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            }
            @keyframes vrFadeIn {
                from { opacity: 0; }
                to { opacity: 1; }
            }
            .vr-update-card {
                background: #ffffff;
                border: 2px solid #0082fb;
                border-radius: 20px;
                width: 440px;
                max-width: 92vw;
                padding: 26px 28px;
                box-shadow: 0 20px 60px rgba(0, 130, 251, 0.35);
                text-align: center;
                color: #1c2b33;
            }
            .vr-update-badge {
                display: inline-block;
                background: linear-gradient(135deg, #0082fb, #00c6ff);
                color: #fff;
                font-size: 12px;
                font-weight: 800;
                padding: 4px 12px;
                border-radius: 999px;
                letter-spacing: 0.6px;
                text-transform: uppercase;
                margin-bottom: 10px;
            }
            .vr-update-title {
                font-size: 22px;
                font-weight: 800;
                margin-bottom: 10px;
                color: #0f172a;
            }
            .vr-update-notes {
                background: #f1f5f9;
                border: 1px solid #cbd5e1;
                border-radius: 12px;
                padding: 12px 14px;
                font-size: 13.5px;
                line-height: 1.5;
                text-align: left;
                white-space: pre-line;
                color: #334155;
                margin-bottom: 18px;
                max-height: 160px;
                overflow-y: auto;
            }
            .vr-update-progress-wrap {
                display: none;
                margin-bottom: 16px;
            }
            .vr-update-bar-bg {
                width: 100%;
                height: 12px;
                background: #e2e8f0;
                border-radius: 999px;
                overflow: hidden;
                margin-bottom: 6px;
            }
            .vr-update-bar-fill {
                width: 0%;
                height: 100%;
                background: linear-gradient(90deg, #0082fb, #10b981);
                transition: width 0.2s ease;
            }
            .vr-update-status {
                font-size: 12.5px;
                font-weight: 600;
                color: #0082fb;
            }
            .vr-update-actions {
                display: flex;
                gap: 10px;
                justify-content: center;
            }
            .vr-btn-primary {
                flex: 1;
                background: linear-gradient(135deg, #0082fb, #0064e0);
                color: #fff;
                border: none;
                padding: 12px 18px;
                border-radius: 12px;
                font-size: 15px;
                font-weight: 700;
                cursor: pointer;
                box-shadow: 0 6px 18px rgba(0, 130, 251, 0.35);
                transition: transform 0.12s;
            }
            .vr-btn-primary:hover { transform: scale(1.02); }
            .vr-btn-primary:disabled { opacity: 0.6; cursor: wait; }
            .vr-btn-secondary {
                background: #e2e8f0;
                color: #475569;
                border: none;
                padding: 12px 14px;
                border-radius: 12px;
                font-size: 14px;
                font-weight: 600;
                cursor: pointer;
            }
            .vr-btn-secondary:hover { background: #cbd5e1; }
        `;
        document.head.appendChild(style);
    }

    function showUpdateModal(remoteData) {
        injectStyles();
        if (document.getElementById('vr-update-backdrop')) return;

        const backdrop = document.createElement('div');
        backdrop.id = 'vr-update-backdrop';
        backdrop.innerHTML = `
            <div class="vr-update-card">
                <div class="vr-update-badge">🚀 Новая версия ${remoteData.version}</div>
                <div class="vr-update-title">${remoteData.title || 'Доступно обновление игры!'}</div>
                <div class="vr-update-notes">${remoteData.notes || 'Улучшена стабильность и добавлен новый контент.'}</div>
                <div class="vr-update-progress-wrap" id="vr-upd-prog">
                    <div class="vr-update-bar-bg"><div class="vr-update-bar-fill" id="vr-upd-fill"></div></div>
                    <div class="vr-update-status" id="vr-upd-status">Подготовка загрузки...</div>
                </div>
                <div class="vr-update-actions" id="vr-upd-btns">
                    <button class="vr-btn-primary" id="vr-upd-now">⬇ Обновить игру</button>
                    <button class="vr-btn-secondary" id="vr-upd-later">Позже</button>
                </div>
            </div>
        `;
        document.body.appendChild(backdrop);

        document.getElementById('vr-upd-later').onclick = () => backdrop.remove();
        document.getElementById('vr-upd-now').onclick = () => {
            const btnNow = document.getElementById('vr-upd-now');
            const btnLater = document.getElementById('vr-upd-later');
            const progWrap = document.getElementById('vr-upd-prog');
            const fill = document.getElementById('vr-upd-fill');
            const status = document.getElementById('vr-upd-status');

            btnNow.disabled = true;
            btnLater.style.display = 'none';
            progWrap.style.display = 'block';

            let pct = 0;
            const steps = [
                { p: 30, text: 'Скачивание новых текстур и моделей...' },
                { p: 65, text: 'Обновление карты Forest и VR-магазина...' },
                { p: 90, text: 'Сохранение вашего прогресса...' },
                { p: 100, text: 'Готово! Перезапуск игры...' }
            ];

            let stepIdx = 0;
            const timer = setInterval(() => {
                if (stepIdx < steps.length) {
                    pct = steps[stepIdx].p;
                    fill.style.width = pct + '%';
                    status.textContent = steps[stepIdx].text;
                    stepIdx++;
                } else {
                    clearInterval(timer);
                    localStorage.setItem(STORAGE_KEY, String(remoteData.version));
                    // Перезагрузка с очисткой кэша через параметр времени
                    const cleanUrl = window.location.href.split('?')[0];
                    window.location.href = cleanUrl + '?v=' + encodeURIComponent(remoteData.version) + '&t=' + Date.now();
                }
            }, 420);
        };
    }

    async function checkForUpdates(manual = false) {
        try {
            const resp = await fetch(VERSION_URL + '?nocache=' + Date.now(), { cache: 'no-store' });
            if (!resp.ok) return;
            const data = await resp.json();
            if (!data || !data.version) return;

            const currentVer = localStorage.getItem(STORAGE_KEY);
            if (!currentVer) {
                // Первый запуск: запоминаем текущую версию
                localStorage.setItem(STORAGE_KEY, String(data.version));
                if (manual) showUpdateModal(data);
                return;
            }

            if (String(data.version) !== String(currentVer)) {
                showUpdateModal(data);
            } else if (manual) {
                alert('У вас уже установлена последняя версия игры (' + currentVer + ')!');
            }
        } catch (e) {
            // Нет интернета или GitHub временно недоступен — играем офлайн без ошибок
        }
    }

    window.VRUpdater = {
        check: checkForUpdates,
        getVersion: () => localStorage.getItem(STORAGE_KEY) || '1.0'
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => setTimeout(() => checkForUpdates(false), 1500));
    } else {
        setTimeout(() => checkForUpdates(false), 1500);
    }
})();
