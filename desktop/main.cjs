// Ventora — applicazione desktop (Electron).
// Serve i file del gioco tramite il protocollo app:// (così fetch e salvataggi
// funzionano come sul web) e apre una finestra a schermo intero.
const { app, BrowserWindow, protocol, net, Menu, shell, ipcMain, safeStorage, session } = require('electron');
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');
const { Updater } = require('./updater.cjs');

const ROOT = path.join(__dirname, '..');
const SMOKE = process.argv.includes('--smoke-test');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true } },
]);

app.commandLine.appendSwitch('ignore-gpu-blocklist');
app.commandLine.appendSwitch('force_high_performance_gpu');
app.setName('Ventora');
let updater = null, mainWin = null;
const NO_UPDATE = process.argv.includes('--no-update');
// one copy at a time: a second one could not open the saves (they are locked by the first) and would lose what it saved
const FIRST = SMOKE || app.requestSingleInstanceLock();
if (!FIRST) app.quit();
app.on('second-instance', () => { if (mainWin && !mainWin.isDestroyed()) { if (mainWin.isMinimized()) mainWin.restore(); mainWin.show(); mainWin.focus(); } });

// localStorage is written to disk lazily: push the latest save out before the app goes away
function flushSaves() {
  return new Promise((resolve) => {
    setTimeout(() => { try { session.defaultSession.flushStorageData(); } catch (e) { /* older Electron */ } setTimeout(resolve, 150); }, 80);
  });
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1600, height: 900, minWidth: 960, minHeight: 540,
    backgroundColor: '#060505',
    title: 'Ventora',
    icon: path.join(ROOT, 'desktop', 'icon.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), autoplayPolicy: 'no-user-gesture-required', contextIsolation: true, nodeIntegration: false, sandbox: true, backgroundThrottling: false, spellcheck: false },
  });
  Menu.setApplicationMenu(null);
  ipcMain.removeAllListeners('ventora:quit'); ipcMain.removeAllListeners('ventora:fullscreen'); ipcMain.removeAllListeners('ventora:is-fullscreen');
  ipcMain.on('ventora:quit', () => app.quit());
  ipcMain.on('ventora:fullscreen', (_e, on) => win.setFullScreen(!!on));
  ipcMain.on('ventora:is-fullscreen', (e) => { e.returnValue = win.isFullScreen(); });
  ipcMain.removeAllListeners('ventora:version'); ipcMain.removeAllListeners('ventora:restart'); ipcMain.removeHandler('ventora:update-check'); ipcMain.removeAllListeners('ventora:update-status'); ipcMain.removeAllListeners('ventora:update-key');
  ipcMain.on('ventora:update-status', (e) => { e.returnValue = updater ? { version: updater.version, status: updater.status, key: !!updater.token } : null; });
  ipcMain.on('ventora:update-key', (e, k) => { e.returnValue = saveKey(String(k || '').trim()); });
  ipcMain.handle('ventora:update-check', () => runCheck());
  ipcMain.on('ventora:version', (e) => { e.returnValue = updater ? updater.version : ''; });
  // app.exit skips the normal shutdown, so the game's last save is written to disk first
  ipcMain.on('ventora:restart', () => { log('Riavvio per aggiornare'); flushSaves().then(() => { app.relaunch(); app.exit(0); }); });
  mainWin = win;
  // closing the window (X, Alt+F4, Esci): the game saves where Arin stands, then the save is flushed to disk
  let closing = false;
  win.on('close', (e) => {
    if (closing || SMOKE) return;
    e.preventDefault(); closing = true;
    const go = () => { if (!win.isDestroyed()) win.close(); };
    const save = win.webContents.executeJavaScript("window.__game && window.__game.autoSave ? window.__game.autoSave('chiusura') : false").catch(() => false);
    Promise.race([save, new Promise((r) => setTimeout(r, 1500))]).then(() => flushSaves()).then(go, go);
  });
  win.once('ready-to-show', () => { win.show(); if (!SMOKE) win.setFullScreen(true); });
  // F11 / Alt+Invio: schermo intero · F12: strumenti di sviluppo
  win.webContents.on('before-input-event', (e, input) => {
    if (input.type !== 'keyDown') return;
    if (input.key === 'F11' || (input.key === 'Enter' && input.alt)) { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (input.key === 'F12') win.webContents.toggleDevTools();
  });
  // i link esterni si aprono nel browser
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https?:/.test(url)) shell.openExternal(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('app://')) e.preventDefault(); });
  if (SMOKE) {
    win.webContents.on('console-message', (_e, level, msg) => { if (level >= 2) console.log('[page]', msg); });
    const t0 = Date.now(); let done = false;
    const shotArg = process.argv.find((a) => a.startsWith('--smoke-shot='));
    const poll = setInterval(async () => {
      if (done) return;
      const mode = await win.webContents.executeJavaScript('window.__game && window.__game.mode').catch(() => null);
      if (done || !(mode === 'title' || Date.now() - t0 > 120000)) return;
      done = true; clearInterval(poll);
      if (shotArg && mode === 'title') { await new Promise((r) => setTimeout(r, 5000)); const img = await win.webContents.capturePage(); require('fs').writeFileSync(shotArg.slice(13), img.toPNG()); }
      const diag = await win.webContents.executeJavaScript("JSON.stringify({doc:document.title,ver:window.ventoraDesktop&&window.ventoraDesktop.version(),title:document.getElementById('title').className,len:document.querySelector('.t-logo text').getComputedTextLength(),anims:document.getAnimations().map(a=>a.animationName+':'+a.playState).join(','),bridge:typeof window.ventoraDesktop,exit:getComputedStyle(document.getElementById('b-exit')).display,fs:window.ventoraDesktop&&window.ventoraDesktop.isFullscreen()})").catch((e) => String(e));
      console.log('SMOKE mode=' + mode + ' ' + diag);
      if (process.argv.includes('--smoke-quit') && mode === 'title') { console.log('SMOKE clicking Esci'); win.webContents.executeJavaScript("document.getElementById('b-exit').click()"); setTimeout(() => { console.log('SMOKE quit did not happen'); app.exit(2); }, 5000); return; }
      app.exit(mode === 'title' ? 0 : 1);
    }, 1000);
  }
  watchStart(win);
  win.loadURL('app://ventora/index.html');
}

// Rete di sicurezza: se una versione scaricata non riesce a partire (pagina che non carica, processo che si
// chiude, gioco che non si avvia entro un minuto) l'app la mette da parte e riparte con i file installati.
function watchStart(win) {
  if (SMOKE) return;
  let ok = false, fell = false, reloads = 0, poll = null;
  const fallback = (why) => {
    if (ok || fell || !updater || !updater.active) return false;
    fell = true; log('Versione ' + updater.version + ' non partita (' + why + '): torno a quella installata');
    updater.discardActive();
    if (!win.isDestroyed()) { win.loadURL('app://ventora/index.html'); watch(); }
    return true;
  };
  // started = the title (or a game) is on screen, not merely 'loading'; an error while loading drops the version at once
  let gen = 0;
  const watch = () => {
    clearInterval(poll); const t0 = Date.now(), my = ++gen; let busy = false;
    poll = setInterval(async () => {
      if (win.isDestroyed()) return clearInterval(poll);
      if (busy) return; // the page is busy loading: one question at a time
      busy = true;
      const st = await win.webContents.executeJavaScript("window.__bootError ? 'errore' : (window.__game && window.__game.mode && window.__game.mode !== 'loading') ? 'ok' : ''").catch(() => '');
      busy = false;
      if (my !== gen || ok) return;
      if (st === 'ok') { ok = true; clearInterval(poll); log('Avvio riuscito, versione ' + (updater ? updater.version : '?')); return; }
      if (st === 'errore') { clearInterval(poll); log('Errore durante il caricamento'); fallback('errore di caricamento'); return; }
      if (Date.now() - t0 > 120000) { clearInterval(poll); fallback('troppo lento'); }
    }, 1500);
  };
  watch();
  win.webContents.on('render-process-gone', (_e, d) => {
    log('Pagina chiusa: ' + d.reason);
    if (win.isDestroyed() || d.reason === 'clean-exit') return;
    if (!ok) { clearInterval(poll); if (fallback(d.reason)) return; }
    // a crash reloads the game, but never in an endless loop
    if (++reloads <= 3) { win.reload(); if (!ok) watch(); } else log('Troppi riavvii: mi fermo');
  });
  win.webContents.on('did-fail-load', (_e, code, desc, url, main) => { if (main) { log('Caricamento non riuscito: ' + desc); fallback(desc); } });
  win.webContents.on('unresponsive', () => log('La pagina non risponde'));
}
// registro leggibile in caso di problemi: %APPDATA%\Ventora\ventora.log
let logFile = null;
function log(m) {
  console.log('[ventora]', m);
  try {
    if (!logFile) { logFile = path.join(app.getPath('userData'), 'ventora.log'); try { if (fs.statSync(logFile).size > 500000) fs.rmSync(logFile); } catch (e) { /* new */ } }
    fs.appendFileSync(logFile, new Date().toISOString() + ' ' + m + '\n');
  } catch (e) { /* no log */ }
}

app.whenReady().then(() => {
  if (!FIRST) return;
  // photos go straight to Pictures\Ventora: no system dialog over a fullscreen game played with a controller
  session.defaultSession.on('will-download', (_e, item) => {
    try { const dir = path.join(app.getPath('pictures'), 'Ventora'); fs.mkdirSync(dir, { recursive: true }); item.setSavePath(path.join(dir, item.getFilename())); } catch (e) { log('Foto: ' + e.message); }
  });
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    const rel = decodeURIComponent(u.pathname).replace(/^\/+/, '') || 'index.html';
    const file = path.normalize(path.join(ROOT, rel));
    if (!file.startsWith(ROOT)) return new Response('no', { status: 403 });
    const upd = updater && updater.resolve(rel.split(path.sep).join('/'));
    if (upd) return net.fetch(pathToFileURL(upd).toString()).then((r) => new Response(r.body, { status: 200, headers: { 'Content-Type': mime(rel) } }));
    return net.fetch(pathToFileURL(file).toString());
  });
  updater = new Updater({ root: ROOT, userData: app.getPath('userData'), token: loadKey(), log: (m) => log('[aggiornamenti] ' + m) });
  log('Avvio app, versione ' + updater.version + (updater.active ? ' (scaricata)' : ' (installata)'));
  createWindow();
  // look for a new version in the background; the page is told when it is ready to use
  if (!SMOKE && !NO_UPDATE) setTimeout(runCheck, 4000);
  app.on('activate', () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on('window-all-closed', () => app.quit());
process.on('uncaughtException', (e) => log('Errore: ' + (e && e.stack || e)));
// read-only GitHub key for a private game repository: kept encrypted on this computer only, never inside the app
const keyFile = () => path.join(app.getPath('userData'), 'aggiornamenti', 'chiave.bin');
function loadKey() {
  try { const b = fs.readFileSync(keyFile()); return safeStorage.isEncryptionAvailable() ? safeStorage.decryptString(b) : ''; } catch (e) { return ''; }
}
function saveKey(k) {
  try {
    if (!k) { fs.rmSync(keyFile(), { force: true }); if (updater) updater.token = ''; return 'Chiave rimossa.'; }
    if (!/^(gh[pousr]_|github_pat_)[A-Za-z0-9_]{20,255}$/.test(k)) return 'Questa non sembra una chiave GitHub.';
    if (!safeStorage.isEncryptionAvailable()) return 'Questo sistema non permette di salvare la chiave in modo sicuro.';
    fs.mkdirSync(path.dirname(keyFile()), { recursive: true }); fs.writeFileSync(keyFile(), safeStorage.encryptString(k));
    if (updater) updater.token = k; return 'Chiave salvata.';
  } catch (e) { return 'Non sono riuscito a salvare la chiave.'; }
}
let checking = null;
function runCheck() {
  if (!updater || NO_UPDATE) return Promise.resolve(null);
  if (checking) return checking;
  checking = updater.check((k) => { if (mainWin && !mainWin.isDestroyed()) mainWin.setProgressBar(k < 1 ? k : -1); })
    .then((v) => { if (mainWin && !mainWin.isDestroyed()) { mainWin.setProgressBar(-1); if (v) mainWin.webContents.send('ventora:update-ready', v); } return { version: updater.version, status: updater.status, ready: v || null }; })
    .catch((e) => { updater.status = 'Errore: ' + (e && e.message); return { status: updater.status }; })
    .finally(() => { checking = null; });
  return checking;
}
function mime(rel) {
  const ext = path.extname(rel).toLowerCase();
  return { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json', '.mp3': 'audio/mpeg', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ktx2': 'image/ktx2', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.css': 'text/css' }[ext] || 'application/octet-stream';
}
