'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('knightlyNative', {
  platform: process.platform,
  webview: true,
  notify: (title, body) => ipcRenderer.send('notify', String(title), String(body)),
  sync: (state) => ipcRenderer.send('sync', state),
  netImage: (url) => ipcRenderer.invoke('netImage', String(url)),
  netGet: (url) => ipcRenderer.invoke('netGet', String(url)),
  netStream: (url, onData, onEnd) => {
    const id = Date.now() * 1000 + Math.floor(Math.random() * 1000);
    const d = (e, i, t) => { if (i === id) onData(t); };
    const en = (e, i, err) => { if (i === id) { clean(); onEnd(err); } };
    const clean = () => { ipcRenderer.removeListener('netStreamData', d); ipcRenderer.removeListener('netStreamEnd', en); };
    ipcRenderer.on('netStreamData', d); ipcRenderer.on('netStreamEnd', en);
    ipcRenderer.invoke('netStreamStart', id, String(url)).then((r) => { if (!r || !r.ok) { clean(); onEnd('blocked'); } }, () => { clean(); onEnd('failed'); });
    return () => { clean(); ipcRenderer.send('netStreamStop', id); };
  },
  getPrefs: () => ipcRenderer.invoke('getPrefs'),
  setPrefs: (p) => ipcRenderer.send('setPrefs', p),
  getUpdate: () => ipcRenderer.invoke('getUpdate'),
  checkUpdate: () => ipcRenderer.send('checkUpdate'),
  installUpdate: () => ipcRenderer.send('installUpdate'),
  onUpdate: (cb) => ipcRenderer.on('update', (e, u) => cb(u)),
  onOpen: (cb) => ipcRenderer.on('open', (e, route) => cb(route))
});
