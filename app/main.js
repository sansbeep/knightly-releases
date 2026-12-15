'use strict';
const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, nativeImage, shell } = require('electron');
const path = require('path');
const fs = require('fs');

const startHidden = process.argv.includes('--hidden');
if (!app.requestSingleInstanceLock()) { app.quit(); process.exit(0); }
app.setAppUserModelId('com.knightly.chess');

/* ---- automatic updates: checks GitHub Releases on start, downloads quietly, and asks to restart ---- */
let updater = null, updateVersion = null, upd = { state: 'idle', version: null, msg: '' };
function logUpdate(m) { try { fs.appendFileSync(path.join(app.getPath('userData'), 'update.log'), new Date().toISOString() + ' ' + m + '\n'); } catch (e) { } }
function pushUpdate(p) { upd = Object.assign(upd, p); refreshTray(); try { if (win && !win.isDestroyed()) win.webContents.send('update', upd); } catch (e) { } }
function installUpdate() {
  if (!updater || !updateVersion) return;
  logUpdate('install requested for ' + updateVersion);
  quitting = true;
  try { if (tray) { tray.destroy(); tray = null; } } catch (e) { }
  try { BrowserWindow.getAllWindows().forEach((w) => { try { w.destroy(); } catch (e) { } }); } catch (e) { }
  try { updater.quitAndInstall(true, true); } catch (e) { logUpdate('quitAndInstall threw: ' + e.message); }
  /* if the app is still alive a few seconds later, open the downloaded installer by hand instead */
  setTimeout(() => {
    try {
      const f = updater.downloadedUpdateHelper && updater.downloadedUpdateHelper.file;
      logUpdate('fallback, installer file: ' + f);
      if (f) shell.openPath(f).then(() => app.exit(0)); else app.exit(0);
    } catch (e) { app.exit(0); }
  }, 6000);
}
/* a download that goes quiet for two minutes is reported instead of sitting on "Downloading" forever */
let dlTimer = null;
function armWatch() { clearTimeout(dlTimer); dlTimer = setTimeout(() => { if (upd.state === 'downloading') { logUpdate('download stalled'); pushUpdate({ state: 'error', msg: 'The download stalled. Press Check for updates to retry, or get the installer from the releases page.' }); } }, 120000); }
function runCheck() {
  return updater.checkForUpdates().then((r) => {
    if (!r) { if (upd.state === 'checking') pushUpdate({ state: 'current', msg: 'You are on the latest version.' }); return; }
    const v = r.updateInfo && r.updateInfo.version;
    if (!v || v === app.getVersion()) { if (upd.state === 'checking') pushUpdate({ state: 'current', msg: 'You are on the latest version.' }); return; }
    if (r.downloadPromise) r.downloadPromise.then(() => { clearTimeout(dlTimer); if (upd.state !== 'ready') { logUpdate('download finished ' + v); updateVersion = v; pushUpdate({ state: 'ready', version: v, pct: 0, msg: '' }); } }).catch((e) => { clearTimeout(dlTimer); logUpdate('download failed: ' + (e && e.message)); pushUpdate({ state: 'error', msg: 'The download failed. Press Check for updates to retry, or get the installer from the releases page.' }); });
  });
}
function checkNow() { if (!updater) { pushUpdate({ state: 'none', msg: 'Updates are managed by your system.' }); return; } try { pushUpdate({ state: 'checking', msg: '' }); runCheck().catch((e) => { logUpdate('check failed: ' + (e && e.message)); pushUpdate({ state: 'error', msg: 'Could not check for updates.' }); }); } catch (e) { } }
function setupUpdates() {
  if (!app.isPackaged || process.platform === 'darwin') return; /* Mac auto-update needs a signed app */
  try { updater = require('electron-updater').autoUpdater; } catch (e) { return; }
  updater.autoDownload = true;
  updater.autoInstallOnAppQuit = true;
  updater.disableDifferentialDownload = true; /* one plain download is more reliable than ranged requests against GitHub */
  updater.logger = { info: (m) => logUpdate('i ' + m), warn: (m) => logUpdate('w ' + m), error: (m) => logUpdate('e ' + m), debug: () => { } };
  updater.on('error', (e) => { logUpdate('error: ' + (e && e.message)); pushUpdate({ state: 'error', msg: 'The update hit a problem. It will try again.' }); });
  updater.on('update-available', (info) => { logUpdate('available ' + info.version); pushUpdate({ state: 'downloading', version: info.version, pct: 0, msg: '' }); armWatch(); });
  updater.on('download-progress', (p) => { pushUpdate({ state: 'downloading', pct: Math.round(p.percent || 0), msg: '' }); armWatch(); });
  updater.on('update-not-available', () => { if (upd.state === 'checking') pushUpdate({ state: 'current', msg: 'You are on the latest version.' }); });
  updater.on('update-downloaded', (info) => {
    logUpdate('downloaded ' + info.version);
    clearTimeout(dlTimer); updateVersion = info.version; pushUpdate({ state: 'ready', version: info.version, pct: 0, msg: '' });
    notify('Knightly ' + info.version + ' is ready', 'Open Knightly and press Restart now to finish updating. Your progress is kept.', 'update');
  });
  const check = () => { if (upd.state === 'downloading' || upd.state === 'ready') return; try { runCheck().catch(() => { }); } catch (e) { } };
  setTimeout(check, 4000);
  setInterval(check, 6 * 60 * 60 * 1000);
}
ipcMain.handle('getUpdate', () => upd);
ipcMain.on('checkUpdate', () => checkNow());
ipcMain.on('installUpdate', () => installUpdate());


const ICON = path.join(__dirname, 'icon.png');
const stateFile = () => path.join(app.getPath('userData'), 'native.json');
let S = { prefs: { tray: true, launch: false }, fired: '', firedSaver: '', sync: null, bounds: null };
function load() { try { S = Object.assign(S, JSON.parse(fs.readFileSync(stateFile(), 'utf8'))); S.prefs = Object.assign({ tray: true, launch: false }, S.prefs); } catch (e) { } }
function save() { try { fs.writeFileSync(stateFile(), JSON.stringify(S)); } catch (e) { } }

let win = null, tray = null, quitting = false, pendingRoute = null;

function createWindow() {
  win = new BrowserWindow(Object.assign({ width: 1280, height: 860 }, S.bounds || {}, {
    minWidth: 420, minHeight: 600, backgroundColor: '#0b0c0f', show: false, autoHideMenuBar: true, icon: ICON, title: 'Knightly',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false }
  }));
  win.loadFile(path.join(__dirname, 'index.html'));
  win.once('ready-to-show', () => { if (!startHidden) win.show(); });
  win.webContents.on('did-finish-load', () => { if (pendingRoute) { win.webContents.send('open', pendingRoute); pendingRoute = null; } });
  win.on('close', (e) => {
    try { S.bounds = win.getBounds(); save(); } catch (er) { }
    if (!quitting && S.prefs.tray && tray) { e.preventDefault(); win.hide(); }
  });
  win.on('closed', () => { win = null; });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); } });
}

function openWindow(route) {
  if (!win) { pendingRoute = route || null; createWindow(); return; }
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
  if (route) win.webContents.send('open', route);
}

function notify(title, body, route) {
  try {
    if (!Notification.isSupported()) return false;
    const n = new Notification({ title, body, icon: ICON, silent: false });
    n.on('click', () => openWindow(route === 'update' ? 'today' : (route || 'today')));
    n.show(); return true;
  } catch (e) { return false; }
}

/* ---- reminder scheduler (runs here so reminders arrive even with the window closed) ---- */
function dayKey(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function yesterdayKey() { const d = new Date(); d.setDate(d.getDate() - 1); return dayKey(d); }
function tick() {
  const s = S.sync; if (!s || !s.rem || !s.rem.on) return;
  const now = new Date(), t = dayKey(now), hm = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
  const fresh = s.date === t;
  const goalDone = fresh ? s.goalDone : false, dailyDone = fresh ? s.dailyDone : false;
  const left = fresh ? s.left : (s.goal || 50);
  const streak = (s.date === t || s.date === yesterdayKey()) ? s.streak : 0;
  if (S.fired !== t && hm >= s.rem.time && !goalDone) {
    S.fired = t; save();
    if (!dailyDone) notify('Your daily puzzle is ready', streak ? 'Solve it to extend your ' + streak + ' day streak.' : 'A fresh tactic is waiting. It takes two minutes.', 'daily');
    else notify('Time for chess', 'You have ' + left + ' XP left to reach today\'s goal.', 'today');
  }
  if (s.rem.saver && S.firedSaver !== t && hm >= '21:30' && streak > 0 && !goalDone) {
    S.firedSaver = t; save();
    notify('Keep your ' + streak + ' day streak alive', 'Only ' + left + ' XP to go today. One quick puzzle will do it.', 'daily');
  }
}

function applyPrefs() {
  try { app.setLoginItemSettings({ openAtLogin: !!S.prefs.launch, args: ['--hidden'] }); } catch (e) { }
  if (S.prefs.tray) makeTray(); else if (tray) { tray.destroy(); tray = null; }
}
function makeTray() {
  if (tray) return;
  try {
    const img = nativeImage.createFromPath(path.join(__dirname, 'tray.png')).resize({ width: 18, height: 18 });
    tray = new Tray(img); tray.setToolTip('Knightly'); refreshTray();
    tray.on('click', () => openWindow());
  } catch (e) { tray = null; }
}
function refreshTray() {
  if (!tray) return;
  try {
    tray.setContextMenu(Menu.buildFromTemplate([
      ...(updateVersion ? [{ label: 'Restart to update to ' + updateVersion, click: installUpdate }, { type: 'separator' }] : [{ label: 'Check for updates', click: checkNow }, { type: 'separator' }]),
      { label: 'Open Knightly', click: () => openWindow() },
      { label: 'Daily puzzle', click: () => openWindow('daily') },
      { label: 'Play a game', click: () => openWindow('play') },
      { type: 'separator' },
      { label: 'Quit', click: () => { quitting = true; app.quit(); } }
    ]));
  } catch (e) { }
}

ipcMain.on('notify', (e, title, body) => { notify(String(title || 'Knightly'), String(body || ''), 'today'); });
ipcMain.on('sync', (e, s) => { if (s && typeof s === 'object') { S.sync = s; save(); } });
ipcMain.handle('getPrefs', () => S.prefs);
ipcMain.on('setPrefs', (e, p) => { S.prefs = { tray: !!(p && p.tray), launch: !!(p && p.launch) }; save(); applyPrefs(); });

app.on('second-instance', () => openWindow());
app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => { if (process.platform !== 'darwin' && !S.prefs.tray) app.quit(); });
app.on('activate', () => openWindow());

app.whenReady().then(() => {
  load();
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
  applyPrefs();
  createWindow();
  setupUpdates();
  setInterval(tick, 30000); setTimeout(tick, 6000);
});
