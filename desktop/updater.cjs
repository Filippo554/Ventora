// Ventora — aggiornamento automatico dei file del gioco.
//
// L'app porta con sé i file del gioco e il loro elenco (update-manifest.json, con l'impronta sha256 di ogni file).
// All'avvio legge lo stesso elenco dal repository del gioco su GitHub (se è privato serve una chiave di sola lettura,
// salvata cifrata solo su questo computer): se è cambiato scarica solo i file
// nuovi, ne verifica l'impronta e li conserva nella cartella dati dell'utente (archivio per impronta).
// Da quel momento il protocollo app:// serve i file aggiornati; quelli invariati restano quelli installati.
// Si aggiornano solo i file del gioco (pagina, codice, voci, texture): il programma Electron resta quello installato.
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DEFAULT_BASE = 'https://raw.githubusercontent.com/Filippo554/Ventora/main/';
const SAFE = /^[A-Za-z0-9._\-/]+$/;

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function readJson(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; } }
function validManifest(m) {
  if (!m || typeof m !== 'object' || typeof m.version !== 'string' || !m.files || typeof m.files !== 'object') return false;
  for (const [rel, f] of Object.entries(m.files)) {
    if (!SAFE.test(rel) || rel.split('/').some((p) => p === '..' || p === '' || p === '.')) return false;
    if (!f || typeof f.sha256 !== 'string' || !/^[0-9a-f]{64}$/.test(f.sha256) || typeof f.size !== 'number') return false;
  }
  return true;
}

class Updater {
  constructor({ root, userData, base, log, token }) {
    this.token = token || ''; this.status = 'Non ancora controllato';
    this.root = root; this.base = base || process.env.VENTORA_UPDATE_URL || DEFAULT_BASE;
    this.dir = path.join(userData, 'aggiornamenti'); this.store = path.join(this.dir, 'file');
    this.log = log || (() => {});
    this.bundled = readJson(path.join(root, 'update-manifest.json'));
    if (!validManifest(this.bundled)) this.bundled = null;
    // the active manifest is the newest complete download, unless the installed app is newer
    let active = readJson(path.join(this.dir, 'attivo.json'));
    if (!validManifest(active) || !this.bundled || active.build <= this.bundled.build) active = null;
    // a version that failed to start here is never used again (a newer one is)
    this.bad = (readJson(path.join(this.dir, 'scartata.json')) || {}).build || 0;
    if (active && active.build <= this.bad) active = null;
    this.active = active;
  }
  get version() { return (this.active || this.bundled || { version: 'sviluppo' }).version; }
  // path on disk for a served file: a downloaded copy when the active manifest changed it, else the installed one
  resolve(rel) {
    if (!this.active) return null;
    const f = this.active.files[rel]; if (!f) return null;
    const b = this.bundled && this.bundled.files[rel];
    if (b && b.sha256 === f.sha256) return null;
    const p = path.join(this.store, f.sha256);
    return fs.existsSync(p) ? p : null;
  }
  async fetchBuf(url, timeout = 30000) {
    const ac = new AbortController(); const t = setTimeout(() => ac.abort(), timeout);
    try {
      const headers = { 'Cache-Control': 'no-cache' }; if (this.token) headers.Authorization = 'token ' + this.token;
      const r = await fetch(url, { signal: ac.signal, cache: 'no-store', headers });
      if (!r.ok) throw new Error(r.status === 404 || r.status === 401 || r.status === 403 ? 'repository non raggiungibile (privato? serve la chiave)' : 'HTTP ' + r.status);
      return Buffer.from(await r.arrayBuffer());
    } finally { clearTimeout(t); }
  }
  // checks the update repository; resolves to the new version when files were downloaded, else null
  async check(onProgress) {
    const say = (m) => { this.status = m; this.log(m); };
    if (!this.bundled) { say('Versione di sviluppo: aggiornamenti disattivati'); return null; }
    let remote;
    try { remote = JSON.parse((await this.fetchBuf(this.base + 'update-manifest.json?t=' + Date.now(), 15000)).toString('utf8')); }
    catch (e) { say('Controllo non riuscito: ' + e.message); return null; }
    if (!validManifest(remote)) { say('Elenco remoto non valido'); return null; }
    const current = this.active || this.bundled;
    if (this.pending && remote.build <= this.pending.build) { say('Versione ' + this.pending.version + ' pronta: riavvia per usarla'); return null; }
    if (remote.build <= this.bad) { say('La versione ' + remote.version + ' non partiva su questo computer: aspetto la prossima'); return null; }
    if (!(remote.build > current.build)) { say('Il gioco è aggiornato (versione ' + current.version + ')'); return null; }
    if (remote.minApp && remote.minApp > (this.bundled.app || 0)) { say('La versione ' + remote.version + ' richiede di reinstallare l\'app'); return null; }
    fs.mkdirSync(this.store, { recursive: true });
    const todo = Object.entries(remote.files).filter(([rel, f]) => {
      const b = this.bundled.files[rel]; if (b && b.sha256 === f.sha256) return false;
      return !fs.existsSync(path.join(this.store, f.sha256));
    });
    const total = todo.reduce((a, [, f]) => a + f.size, 0); let done = 0;
    say(`Scarico la versione ${remote.version}: ${todo.length} file, ${(total / 1048576).toFixed(1)} MB`);
    const prefix = typeof remote.prefix === 'string' && /^([A-Za-z0-9._-]+\/)*$/.test(remote.prefix) ? remote.prefix : '';
    for (const [rel, f] of todo) {
      let buf;
      for (let tries = 0; ; tries++) {
        try { buf = await this.fetchBuf(this.base + prefix + rel.split('/').map(encodeURIComponent).join('/') + '?v=' + f.sha256.slice(0, 12), 120000); if (sha256(buf) !== f.sha256) throw new Error('impronta diversa'); break; }
        catch (e) { if (tries >= 2) { say(`Scaricamento di ${rel} non riuscito: ${e.message}`); return null; } await new Promise((r) => setTimeout(r, 1500 * (tries + 1))); }
      }
      const tmp = path.join(this.store, f.sha256 + '.part');
      fs.writeFileSync(tmp, buf); fs.renameSync(tmp, path.join(this.store, f.sha256));
      done += f.size; if (onProgress) onProgress(total ? done / total : 1, rel);
    }
    const tmp = path.join(this.dir, 'attivo.json.part');
    fs.writeFileSync(tmp, JSON.stringify(remote)); fs.renameSync(tmp, path.join(this.dir, 'attivo.json'));
    this.pending = remote;
    this.cleanup(remote);
    say('Versione ' + remote.version + ' scaricata: riavvia per usarla');
    return remote.version;
  }
  // the downloaded version did not start: forget it and serve the installed files again
  discardActive() {
    if (!this.active) return;
    this.bad = this.active.build; this.active = null; this.pending = null;
    try { fs.writeFileSync(path.join(this.dir, 'scartata.json'), JSON.stringify({ build: this.bad })); fs.rmSync(path.join(this.dir, 'attivo.json'), { force: true }); } catch (e) { /* read-only */ }
  }
  // removes downloaded files no longer referenced by the active or the pending manifest
  cleanup(next) {
    const keep = new Set(); for (const m of [this.active, next]) if (m) for (const f of Object.values(m.files)) keep.add(f.sha256);
    try { for (const n of fs.readdirSync(this.store)) if (!keep.has(n.replace(/\.part$/, '')) || n.endsWith('.part')) fs.rmSync(path.join(this.store, n), { force: true }); } catch (e) { /* nothing to clean */ }
  }
}

module.exports = { Updater, validManifest, sha256 };
