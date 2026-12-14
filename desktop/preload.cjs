// Ponte minimo tra la pagina del gioco e l'app desktop: uscire, schermo intero, versione e aggiornamenti.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ventoraDesktop', {
  quit: () => ipcRenderer.send('ventora:quit'),
  setFullscreen: (on) => ipcRenderer.send('ventora:fullscreen', !!on),
  isFullscreen: () => ipcRenderer.sendSync('ventora:is-fullscreen'),
  version: () => ipcRenderer.sendSync('ventora:version'),
  restart: () => ipcRenderer.send('ventora:restart'),
  updateStatus: () => ipcRenderer.sendSync('ventora:update-status'),
  setUpdateKey: (k) => ipcRenderer.sendSync('ventora:update-key', String(k || '')),
  checkUpdates: () => ipcRenderer.invoke('ventora:update-check'),
  onUpdateReady: (fn) => ipcRenderer.on('ventora:update-ready', (_e, v) => fn(String(v))),
});
