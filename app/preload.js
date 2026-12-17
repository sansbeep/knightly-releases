'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('knightlyNative', {
  platform: process.platform,
  notify: (title, body) => ipcRenderer.send('notify', String(title), String(body)),
  sync: (state) => ipcRenderer.send('sync', state),
  netGet: (url) => ipcRenderer.invoke('netGet', String(url)),
  getPrefs: () => ipcRenderer.invoke('getPrefs'),
  setPrefs: (p) => ipcRenderer.send('setPrefs', p),
  getUpdate: () => ipcRenderer.invoke('getUpdate'),
  checkUpdate: () => ipcRenderer.send('checkUpdate'),
  installUpdate: () => ipcRenderer.send('installUpdate'),
  onUpdate: (cb) => ipcRenderer.on('update', (e, u) => cb(u)),
  onOpen: (cb) => ipcRenderer.on('open', (e, route) => cb(route))
});
