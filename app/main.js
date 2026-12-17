'use strict';
const { app, BrowserWindow, Tray, Menu, Notification, ipcMain, nativeImage, shell, net, session } = require('electron');
const { spawn, execFile } = require('child_process');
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
  if (process.platform === 'darwin') return macInstall();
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

/* ---- Mac: the app is unsigned, so Squirrel cannot update it. Do the same job by hand: fetch the zip from the latest GitHub release
   (a download made by the app itself carries no quarantine flag), unpack it, then swap the bundle after Knightly quits and reopen it. ---- */
let macNew = null;
const cmpV = (a, b) => { a = String(a).split('.').map(Number); b = String(b).split('.').map(Number); for (let i = 0; i < 3; i++) { const d = (a[i] || 0) - (b[i] || 0); if (d) return d; } return 0; };
const appBundle = () => path.resolve(app.getPath('exe'), '..', '..', '..');
function macWritable() { try { fs.accessSync(path.dirname(appBundle()), fs.constants.W_OK); return !/AppTranslocation|^\/Volumes\//.test(appBundle()); } catch (e) { return false; } }
async function macCheck(silent) {
  if (upd.state === 'downloading' || upd.state === 'ready') return;
  try {
    if (!silent) pushUpdate({ state: 'checking', msg: '' });
    const r = await net.fetch('https://api.github.com/repos/sansbeep/knightly-releases/releases/latest', { headers: { Accept: 'application/vnd.github+json' } });
    if (!r.ok) throw new Error('github ' + r.status);
    const j = await r.json(), ver = String(j.tag_name || '').replace(/^v/, '');
    if (!/^\d+\.\d+\.\d+$/.test(ver)) throw new Error('bad tag ' + j.tag_name);
    if (cmpV(ver, app.getVersion()) <= 0) { if (!silent) pushUpdate({ state: 'current', msg: 'You are on the latest version.' }); return; }
    const arm = process.arch === 'arm64', assets = j.assets || [];
    const a = assets.find((x) => arm ? /arm64-mac\.zip$/.test(x.name) : /-mac\.zip$/.test(x.name) && !/arm64/.test(x.name));
    if (!a) throw new Error('no zip for ' + process.arch);
    logUpdate('mac update ' + ver + ' ' + a.name);
    await macDownload(ver, a);
  } catch (e) { logUpdate('mac check failed: ' + (e && e.message)); if (!silent || upd.state === 'downloading') pushUpdate({ state: 'error', msg: 'Could not update just now. Press Check for updates to retry, or get the installer from the releases page.' }); }
}
async function macDownload(ver, asset) {
  const dir = path.join(app.getPath('userData'), 'mac-update'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
  const zip = path.join(dir, 'k.zip');
  pushUpdate({ state: 'downloading', version: ver, pct: 0, msg: '' }); armWatch();
  const r = await net.fetch(asset.browser_download_url);
  if (!r.ok || !r.body) throw new Error('download ' + r.status);
  const total = Number(asset.size) || Number(r.headers.get('content-length')) || 0;
  let got = 0; const out = fs.createWriteStream(zip), reader = r.body.getReader();
  for (;;) {
    const { done, value } = await reader.read(); if (done) break;
    got += value.length; if (!out.write(Buffer.from(value))) await new Promise((ok) => out.once('drain', ok));
    if (total) pushUpdate({ state: 'downloading', pct: Math.min(99, Math.round(got / total * 100)), msg: '' }); armWatch();
  }
  await new Promise((ok, no) => { out.end(); out.on('finish', ok); out.on('error', no); });
  logUpdate('mac downloaded ' + got + ' bytes');
  await new Promise((ok, no) => execFile('/usr/bin/ditto', ['-x', '-k', zip, path.join(dir, 'x')], (e) => e ? no(e) : ok()));
  const found = fs.readdirSync(path.join(dir, 'x')).find((n) => /\.app$/.test(n)); if (!found) throw new Error('no app in zip');
  macNew = path.join(dir, 'x', found); updateVersion = ver; clearTimeout(dlTimer);
  pushUpdate({ state: 'ready', version: ver, pct: 0, msg: '' });
  notify('Knightly ' + ver + ' is ready', 'Open Knightly and press Restart now to finish updating. Your progress is kept.', 'update');
}
function macInstall() {
  if (!macNew || !fs.existsSync(macNew)) { pushUpdate({ state: 'error', msg: 'The update file is missing. Press Check for updates to fetch it again.' }); return; }
  const dest = appBundle();
  if (!macWritable()) { logUpdate('mac install: not writable, showing in Finder'); shell.showItemInFolder(macNew); pushUpdate({ state: 'error', msg: 'Knightly cannot replace itself from here. Drag the new Knightly onto Applications.' }); return; }
  const sh = path.join(path.dirname(macNew), 'swap.sh');
  fs.writeFileSync(sh, ['#!/bin/bash', 'APP="$1"; NEW="$2"; PID="$3"',
    'for i in $(seq 1 100); do kill -0 "$PID" 2>/dev/null || break; sleep 0.2; done',
    'rm -rf "$APP.old"', 'if mv "$APP" "$APP.old"; then',
    '  if mv "$NEW" "$APP"; then rm -rf "$APP.old"; else mv "$APP.old" "$APP"; fi',
    'fi', 'xattr -cr "$APP" 2>/dev/null', 'codesign --force --deep --sign - "$APP" >/dev/null 2>&1', 'open "$APP"', ''].join('\n'), { mode: 0o755 });
  logUpdate('mac install: swapping ' + dest);
  quitting = true;
  try { spawn('/bin/bash', [sh, dest, macNew, String(process.pid)], { detached: true, stdio: 'ignore' }).unref(); } catch (e) { logUpdate('spawn failed ' + e.message); quitting = false; return; }
  try { if (tray) { tray.destroy(); tray = null; } } catch (e) { }
  app.quit();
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
function checkNow() { if (process.platform === 'darwin') { if (app.isPackaged) macCheck(false); else pushUpdate({ state: 'none', msg: 'Updates are managed by your system.' }); return; } if (!updater) { pushUpdate({ state: 'none', msg: 'Updates are managed by your system.' }); return; } try { pushUpdate({ state: 'checking', msg: '' }); runCheck().catch((e) => { logUpdate('check failed: ' + (e && e.message)); pushUpdate({ state: 'error', msg: 'Could not check for updates.' }); }); } catch (e) { } }
function setupUpdates() {
  if (process.platform === 'darwin') { if (app.isPackaged) { setTimeout(() => macCheck(true), 4000); setInterval(() => macCheck(true), 6 * 60 * 60 * 1000); } return; }
  if (!app.isPackaged) return;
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
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, nodeIntegration: false, webviewTag: true }
  }));
  win.loadFile(path.join(__dirname, 'index.html'));
  win.once('ready-to-show', () => { if (!startHidden) win.show(); });
  win.webContents.on('did-finish-load', () => { if (pendingRoute) { win.webContents.send('open', pendingRoute); pendingRoute = null; } });
  win.on('close', (e) => {
    try { S.bounds = win.getBounds(); save(); } catch (er) { }
    if (!quitting && S.prefs.tray && tray) { e.preventDefault(); win.hide(); }
  });
  /* the in-app video player is a webview that may only show YouTube: no preload, no Node, no other site */
  win.webContents.on('will-attach-webview', (e, wp, params) => {
    delete wp.preload; delete wp.preloadURL; wp.nodeIntegration = false; wp.contextIsolation = true; wp.sandbox = true; wp.webSecurity = true;
    if (!/^https:\/\/(www\.)?youtube\.com\//.test(String(params.src || ''))) e.preventDefault();
  });
  win.webContents.on('did-attach-webview', (e, wc) => {
    wc.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
    wc.on('will-navigate', (ev, url) => { if (!/^https:\/\/([\w-]+\.)?(youtube\.com|google\.com|gstatic\.com|youtube-nocookie\.com|accounts\.youtube\.com)\//.test(url)) ev.preventDefault(); });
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
ipcMain.handle('netGet', async (e, url) => {
  try {
    url = String(url);
    if (!/^https:\/\/(lichess\.org\/(api\/(broadcast|tv)\/|api\/users\/status\?ids=[\w,-]+&withGameIds=true(&_=\d+)?$|game\/export\/[\w]{8,12}\?)|www\.youtube\.com\/feeds\/videos\.xml\?channel_id=[\w-]+$)/.test(url)) return { ok: false, status: 0, text: 'blocked' };
    const r = await net.fetch(url, { cache: 'no-store', headers: { Accept: /\/game\/export\/|\/api\/tv\/(?!channels)[a-zA-Z0-9]+\?/.test(url) ? 'application/x-chess-pgn' : 'application/json, application/x-chess-pgn, text/plain', 'User-Agent': 'Knightly' } });
    const text = await r.text();
    return { ok: r.ok, status: r.status, text: text.slice(0, 8000000) };
  } catch (err) { return { ok: false, status: 0, text: String(err && err.message || err) }; }
});
/* pictures from the event organizers: fetched here, by the app itself, so a site's hotlink or cross-origin rules can never leave a card without its thumbnail */
ipcMain.handle('netImage', async (e, url) => {
  try {
    url = String(url);
    if (!/^https:\/\/([\w-]+\.)?(lichess1?\.org|ytimg\.com)\//.test(url)) return { ok: false };
    const r = await net.fetch(url, { headers: { 'User-Agent': 'Knightly' } });
    const type = String(r.headers.get('content-type') || '').split(';')[0];
    if (!r.ok || !/^image\//.test(type)) return { ok: false };
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.length > 4000000) return { ok: false };
    return { ok: true, url: 'data:' + type + ';base64,' + buf.toString('base64') };
  } catch (err) { return { ok: false }; }
});
/* live broadcast streams: Lichess pushes each move as it happens. Only the round-PGN stream may be opened, and only one per window at a time. */
const { startStream } = require('./netstream');
const streams = new Map();
ipcMain.handle('netStreamStart', (e, id, url) => {
  url = String(url); id = Number(id);
  if (!/^https:\/\/lichess\.org\/api\/stream\/broadcast\/round\/[\w-]+\.pgn$/.test(url) || !isFinite(id)) return { ok: false };
  const wc = e.sender;
  for (const [k, v] of streams) { if (v.wc === wc) { v.stop(); streams.delete(k); } }
  const send = (ch, ...a) => { try { if (!wc.isDestroyed()) wc.send(ch, id, ...a); } catch (x) { } };
  const stop = startStream(net.fetch.bind(net), url, { Accept: 'application/x-chess-pgn', 'User-Agent': 'Knightly' }, (t) => send('netStreamData', t), (err) => { streams.delete(id); send('netStreamEnd', err); });
  streams.set(id, { wc, stop });
  return { ok: true };
});
ipcMain.on('netStreamStop', (e, id) => { const v = streams.get(Number(id)); if (v) { v.stop(); streams.delete(Number(id)); } });
ipcMain.handle('getPrefs', () => S.prefs);
ipcMain.on('setPrefs', (e, p) => { S.prefs = { tray: !!(p && p.tray), launch: !!(p && p.launch) }; save(); applyPrefs(); });

app.on('second-instance', () => openWindow());
app.on('before-quit', () => { quitting = true; });
app.on('window-all-closed', () => { if (process.platform !== 'darwin' && !S.prefs.tray) app.quit(); });
app.on('activate', () => openWindow());

app.whenReady().then(() => {
  load();
  /* YouTube refuses to play inside a page that has no web address (error 153). Give its player requests a referrer so Watch can play videos inside Knightly. */
  try {
    session.defaultSession.webRequest.onBeforeSendHeaders({ urls: ['https://www.youtube.com/*', 'https://www.youtube-nocookie.com/*'] }, (details, cb) => {
      const h = details.requestHeaders; if (details.resourceType === 'subFrame' || details.resourceType === 'mainFrame') h['Referer'] = 'https://knightly.app/'; cb({ requestHeaders: h });
    });
  } catch (e) { }
  if (process.platform !== 'darwin') Menu.setApplicationMenu(null);
  applyPrefs();
  createWindow();
  setupUpdates();
  setInterval(tick, 30000); setTimeout(tick, 6000);
});
