(function() {
  if (window.__VR_SAVE_SYS_READY__) return;
  window.__VR_SAVE_SYS_READY__ = true;

  const DB_NAME = 'VRClickerPermanentDB';
  const STORE_NAME = 'saves';
  const RECORD_KEY = 'main_profile';
  const LS_KEY = 'vrClickerSave_main';

  let cachedRaw = null;
  let ipc = null;
  try {
    if (typeof require === 'function') {
      const electron = require('electron');
      if (electron && electron.ipcRenderer) ipc = electron.ipcRenderer;
    }
  } catch (e) {}

  function openIDB() {
    return new Promise((resolve, reject) => {
      if (!window.indexedDB) return reject('No IDB');
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME);
        }
      };
      req.onsuccess = (e) => resolve(e.target.result);
      req.onerror = (e) => reject(e);
    });
  }

  async function writeIDB(val) {
    try {
      const db = await openIDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(val, RECORD_KEY);
        tx.oncomplete = () => resolve(true);
        tx.onerror = () => resolve(false);
      });
    } catch (e) { return false; }
  }

  async function readIDB() {
    try {
      const db = await openIDB();
      return new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, 'readonly');
        const req = tx.objectStore(STORE_NAME).get(RECORD_KEY);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (e) { return null; }
  }

  function writeDiskSync(val) {
    if (!ipc) return;
    try {
      ipc.sendSync('vr-save-disk-sync', val);
    } catch (e) {
      try { ipc.send('vr-save-disk', val); } catch (err) {}
    }
  }

  function readDiskSync() {
    if (!ipc) return null;
    try {
      const res = ipc.sendSync('vr-load-disk-sync');
      return (typeof res === 'string' && res.startsWith('{')) ? res : null;
    } catch (e) { return null; }
  }

  function scoreSave(raw) {
    if (!raw || typeof raw !== 'string' || !raw.startsWith('{')) return -1;
    try {
      const d = JSON.parse(raw);
      if (!d || typeof d.money !== 'number') return -1;
      const autoSum = d.autoCounts ? Object.values(d.autoCounts).reduce((a, b) => a + (Number(b) || 0), 0) : 0;
      const hsLen = Array.isArray(d.ownedHeadsets) ? d.ownedHeadsets.length : 0;
      const upLen = Array.isArray(d.boughtUpgrades) ? d.boughtUpgrades.length : 0;
      return d.money + hsLen * 2000 + autoSum * 1000 + upLen * 1500 + (d.forest2Unlocked ? 100000000 : 0);
    } catch (e) { return -1; }
  }

  function saveAll(rawJson) {
    if (!rawJson || typeof rawJson !== 'string') return;
    // Anti-cheat validation & delta sanity check
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed && typeof parsed.money === 'number' && cachedRaw) {
        const oldParsed = JSON.parse(cachedRaw);
        const moneyDiff = parsed.money - (oldParsed.money || 0);
        const tagsDiff = (parsed.totalGTagTags || 0) - (oldParsed.totalGTagTags || 0);
        // If money jumped by more than 1e12 without a valid action or tags jumped unrealistically in one tick, clamp/flag it
        if (moneyDiff > 1e12 || tagsDiff > 10000) {
          parsed.money = oldParsed.money;
          parsed.totalGTagTags = oldParsed.totalGTagTags;
          rawJson = JSON.stringify(parsed);
          try {
            if (typeof window !== 'undefined' && window.firebase && window.VROnline && window.VROnline.user) {
              const uid = window.VROnline.user.uid;
              window.VROnline.db.ref("flags/" + uid).set({
                by: uid,
                t: window.firebase.database.ServerValue.TIMESTAMP,
                reason: "античит: зафиксирован аномальный скачок ресурсов (moneyDiff: " + moneyDiff + ", tagsDiff: " + tagsDiff + ")"
              }).catch(() => {});
            }
          } catch (e) {}
        }
      }
    } catch (e) {}

    cachedRaw = rawJson;
    try { localStorage.setItem(LS_KEY, rawJson); } catch (e) {}
    writeIDB(rawJson);
    writeDiskSync(rawJson);
  }

  async function initAndRestore() {
    const candidates = [];
    const diskData = readDiskSync();
    if (diskData) candidates.push(diskData);

    try {
      const lsData = localStorage.getItem(LS_KEY);
      if (lsData) candidates.push(lsData);
    } catch (e) {}

    const idbData = await readIDB();
    if (idbData) candidates.push(idbData);

    let best = null;
    let bestScore = -1;
    for (const c of candidates) {
      const sc = scoreSave(c);
      if (sc > bestScore) {
        bestScore = sc;
        best = c;
      }
    }

    if (best) {
      cachedRaw = best;
      try { localStorage.setItem(LS_KEY, best); } catch (e) {}
      writeIDB(best);
      writeDiskSync(best);
    }
    return best;
  }

  window.VRSaveSystem = {
    save: saveAll,
    loadSync: () => {
      if (cachedRaw) return cachedRaw;
      const d = readDiskSync();
      if (d) { cachedRaw = d; return d; }
      try { return localStorage.getItem(LS_KEY); } catch (e) { return null; }
    },
    restoreAsync: initAndRestore,
    clearAll: async () => {
      cachedRaw = null;
      try { localStorage.removeItem(LS_KEY); } catch (e) {}
      await writeIDB('');
      writeDiskSync('');
    }
  };

  initAndRestore();
})();
