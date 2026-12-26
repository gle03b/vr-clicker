const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const RELEASE_URL = 'https://gle03b.github.io/vr-clicker/';
const BETA_URL = 'https://gle03b.github.io/vr-clicker/beta/';

// Бета-режим: если рядом с main.js лежит файл beta.txt — грузим бета-версию игры.
// У обычных игроков этого файла нет, они всегда получают релиз.
function isBeta() {
  try { return fs.existsSync(path.join(__dirname, 'beta.txt')); } catch (e) { return false; }
}
const GAME_URL = isBeta() ? BETA_URL : RELEASE_URL;

function savePath() {
  return path.join(app.getPath('userData'), 'vrclicker_save.json');
}

function writeSave(jsonStr) {
  try {
    if (typeof jsonStr !== 'string') return false;
    if (jsonStr.length > 2) {
      fs.writeFileSync(savePath(), jsonStr, 'utf8');
    } else if (fs.existsSync(savePath())) {
      fs.unlinkSync(savePath()); // пустая строка = сброс сохранения
    }
    return true;
  } catch (e) {
    return false;
  }
}

function readSave() {
  try {
    if (fs.existsSync(savePath())) return fs.readFileSync(savePath(), 'utf8');
  } catch (e) {}
  return '';
}

// ВАЖНО: save_system.js использует каналы 'vr-save-disk-sync' / 'vr-load-disk-sync' / 'vr-save-disk'.
// Раньше в main.js их не было, и sendSync из игры зависал без ответа — из-за этого окно
// долго висело пустым при запуске. Теперь на каждый канал всегда приходит мгновенный ответ.
['vr-save-sync', 'vr-save-disk-sync'].forEach((ch) => {
  ipcMain.on(ch, (event, jsonStr) => {
    event.returnValue = writeSave(jsonStr);
  });
});
['vr-load-sync', 'vr-load-disk-sync'].forEach((ch) => {
  ipcMain.on(ch, (event) => {
    event.returnValue = readSave();
  });
});
ipcMain.on('vr-save-disk', (event, jsonStr) => {
  writeSave(jsonStr);
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 760,
    minWidth: 1024,
    minHeight: 650,
    title: isBeta() ? 'VR Clicker & ГТаг — БЕТА' : 'VR Clicker & ГТаг',
    icon: path.join(__dirname, 'vr_icon.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  // Кэш больше НЕ очищаем при каждом запуске (из-за этого three.js и все скрипты
  // скачивались заново каждый раз). Вместо этого файлы игры с GitHub просто
  // перепроверяются на обновления — если ничего не менялось, берутся из кэша мгновенно.
  try {
    win.webContents.session.webRequest.onBeforeSendHeaders(
      { urls: [GAME_URL + '*'] },
      (details, callback) => {
        details.requestHeaders['Cache-Control'] = 'max-age=0';
        callback({ requestHeaders: details.requestHeaders });
      }
    );
  } catch (e) {}

  // Если сеть временно недоступна — не оставляем пустое окно, а пробуем загрузить снова
  let retryDelay = 3000;
  win.webContents.on('did-fail-load', (event, errorCode, errorDesc, validatedURL, isMainFrame) => {
    if (!isMainFrame || errorCode === -3) return; // -3 = загрузка отменена, это не ошибка
    setTimeout(() => {
      if (!win.isDestroyed()) win.loadURL(GAME_URL + '?t=' + Date.now());
    }, retryDelay);
    retryDelay = Math.min(retryDelay * 2, 20000);
  });
  win.webContents.on('did-finish-load', () => { retryDelay = 3000; });

  win.loadURL(GAME_URL + '?t=' + Date.now());
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
