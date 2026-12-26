// Gemeinsamer Unterbau: Browser finden, Zahl gleichzeitiger Browser begrenzen, kleiner Webserver.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import http from 'node:http'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const HIER = path.dirname(fileURLToPath(import.meta.url)), MAC = process.platform === 'darwin', WIN = process.platform === 'win32';
// playwright-core liegt nicht bei: beim ersten Aufruf genau die Fassung aus package-lock.json holen (ohne Browser)
if (!fs.existsSync(path.join(HIER, 'node_modules/playwright-core'))) { console.error('Einmalig: hole playwright-core …'); execFileSync(WIN ? 'npm.cmd' : 'npm', ['ci', '--ignore-scripts', '--no-audit', '--no-fund', '--silent'], { cwd: HIER, stdio: ['ignore', 'ignore', 'inherit'], shell: WIN }); }
const { chromium } = await import('playwright-core');
const MAX = Number(process.env.ATELIER_BROWSER || 3), SPERRE = WIN ? path.join(os.tmpdir(), 'atelier-browser') : '/tmp/atelier-browser';
export const warte = ms => new Promise(r => setTimeout(r, ms));
export async function platz() { fs.mkdirSync(SPERRE, { recursive: true });
  for (let n = 0; n < 1800; n++) { if (n === 12) console.log(`Warte auf einen Browserplatz (${MAX} belegt).`); for (let i = 0; i < MAX; i++) { const f = path.join(SPERRE, 'p' + i);
      try { fs.writeFileSync(f, String(process.pid), { flag: 'wx' }); const frei = () => { try { if (fs.readFileSync(f, 'utf8') === String(process.pid)) fs.unlinkSync(f); } catch {} };
        process.on('exit', frei); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(1)); return frei; }
      catch { try { const pid = Number(fs.readFileSync(f, 'utf8')); if (pid) process.kill(pid, 0); } catch (e) { if (e.code === 'ESRCH') try { fs.unlinkSync(f); } catch {} } } }
    await warte(400 + Math.random() * 300); }
  throw new Error('Kein Browserplatz frei'); }
// Eigener Ordner: der gemeinsame Playwright-Speicher wird bei jedem fremden «playwright install» aufgeräumt.
const EIGEN = path.join(os.homedir(), 'Library/Caches/atelier-browser'), NR = 1194;
export function programm() {
  if (process.env.ATELIER_CHROME) return process.env.ATELIER_CHROME;
  for (const c of [EIGEN, path.join(os.homedir(), 'Library/Caches/ms-playwright')]) { const o = fs.existsSync(c) ? fs.readdirSync(c).filter(d => /^chromium-\d+$/.test(d)).sort((a, b) => b.split('-')[1] - a.split('-')[1]) : [];
    for (const d of o) for (const m of ['chrome-mac-arm64', 'chrome-mac']) for (const n of ['Google Chrome for Testing', 'Chromium']) { const f = path.join(c, d, m, `${n}.app/Contents/MacOS/${n}`); if (fs.existsSync(f) && fs.existsSync(path.join(c, d, 'INSTALLATION_COMPLETE'))) return f; } }
  for (const f of ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome-stable', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', 'C:/Program Files/Google/Chrome/Application/chrome.exe']) if (fs.existsSync(f)) return f;
  if (!MAC) throw new Error('Kein Chrome gefunden. Google Chrome installieren oder ATELIER_CHROME auf das Programm setzen.');
  throw new Error(`Kein Test-Browser gefunden. Einmal ausführen: node ${fileURLToPath(import.meta.url)} holen   (nie «playwright install», das löscht fremde Browser)`); }
export function holen() { const ziel = path.join(EIGEN, 'chromium-' + NR), zip = path.join(os.tmpdir(), `atelier-chromium-${process.pid}.zip`), arm = os.arch() === 'arm64' ? '-arm64' : '';
  console.log('Lade Chromium (130 MB) …'); execFileSync('curl', ['-fL', '--retry', '2', '-sS', '-o', zip, `https://cdn.playwright.dev/dbazure/download/playwright/builds/chromium/${NR}/chromium-mac${arm}.zip`], { stdio: 'inherit' });
  fs.rmSync(ziel, { recursive: true, force: true }); fs.mkdirSync(ziel, { recursive: true }); execFileSync('ditto', ['-x', '-k', zip, ziel]); fs.writeFileSync(path.join(ziel, 'INSTALLATION_COMPLETE'), ''); fs.rmSync(zip); console.log('Bereit: ' + programm()); }
export const starte = () => chromium.launch({ executablePath: programm(), headless: false, args: ['--headless=new', ...(MAC ? ['--use-angle=metal'] : []), '--enable-gpu', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required'] });
const ART = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.mp4': 'video/mp4', '.webm': 'video/webm', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary', '.hdr': 'application/octet-stream' };
export function server(wurzel) { return new Promise(res => { const s = http.createServer((q, a) => {
    let p = decodeURIComponent(new URL(q.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html'; if (p === '/favicon.ico') { a.writeHead(204); return a.end(); } const f = path.join(wurzel, path.normalize(p));
    if (!f.startsWith(path.resolve(wurzel)) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { a.writeHead(404); return a.end(); }
    const g = fs.statSync(f).size, art = ART[path.extname(f).toLowerCase()] || 'application/octet-stream', r = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
    if (r) { const von = +r[1], bis = r[2] ? +r[2] : g - 1; a.writeHead(206, { 'content-type': art, 'content-range': `bytes ${von}-${bis}/${g}`, 'accept-ranges': 'bytes', 'content-length': bis - von + 1 }); fs.createReadStream(f, { start: von, end: bis }).pipe(a); }
    else { a.writeHead(200, { 'content-type': art, 'content-length': g, 'accept-ranges': 'bytes' }); fs.createReadStream(f).pipe(a); } });
  s.listen(0, '127.0.0.1', () => res({ url: `http://127.0.0.1:${s.address().port}`, zu: () => s.close() })); }); }
if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]) && process.argv[2] === 'holen') { try { console.log('Schon da: ' + programm()); } catch { holen(); } }
