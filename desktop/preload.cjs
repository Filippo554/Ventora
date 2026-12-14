// Ponte minimo tra la pagina del gioco e l'app desktop: uscire e schermo intero.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ventoraDesktop', {
  quit: () => ipcRenderer.send('ventora:quit'),
  setFullscreen: (on) => ipcRenderer.send('ventora:fullscreen', !!on),
  isFullscreen: () => ipcRenderer.sendSync('ventora:is-fullscreen'),
});
