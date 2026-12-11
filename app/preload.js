'use strict';
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('knightlyNative', {
  platform: process.platform,
  notify: (title, body) => ipcRenderer.send('notify', String(title), String(body)),
  sync: (state) => ipcRenderer.send('sync', state),
  getPrefs: () => ipcRenderer.invoke('getPrefs'),
  setPrefs: (p) => ipcRenderer.send('setPrefs', p),
  onOpen: (cb) => ipcRenderer.on('open', (e, route) => cb(route))
});
