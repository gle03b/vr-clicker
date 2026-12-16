const { app, BrowserWindow, session, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const GAME_URL = 'https://gle03b.github.io/vr-clicker/';
const SAVE_FILE_PATH = path.join(app.getPath('userData'), 'vrclicker_save.json');

ipcMain.on('vr-save-sync', (event, jsonStr) => {
  try {
    if (typeof jsonStr === 'string' && jsonStr.length > 2) {
      fs.writeFileSync(SAVE_FILE_PATH, jsonStr, 'utf8');
    }
    event.returnValue = true;
  } catch (e) {
    event.returnValue = false;
  }
});

ipcMain.on('vr-load-sync', (event) => {
  try {
    if (fs.existsSync(SAVE_FILE_PATH)) {
      event.returnValue = fs.readFileSync(SAVE_FILE_PATH, 'utf8');
      return;
    }
  } catch (e) {}
  event.returnValue = '';
});

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 760,
    minWidth: 1024,
    minHeight: 650,
    title: 'VR Clicker & ГТаг',
    icon: path.join(__dirname, 'vr_icon.ico'),
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    }
  });

  session.defaultSession.clearCache().finally(() => {
    win.loadURL(GAME_URL + '?t=' + Date.now());
  });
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
