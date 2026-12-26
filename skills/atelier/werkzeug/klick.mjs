#!/usr/bin/env node
// Klickprobe: bedient die Seite am Laptop und am Handy (per file://), fotografiert Zustände, prüft Querscrollen in weiteren Breiten.
// node klick.mjs <ordner> <proben.mjs> [--aus <ordner>] [--breiten 360,820,1024,1920]
// proben.mjs: export default { 'index.html': async ({ p, handy, ok, text, foto, pause }) => { await p.click('#log'); ok('Protokoll offen', await p.locator('dialog[open]').count() === 1); await foto('protokoll'); } };
import path from 'node:path'; import fs from 'node:fs'; import { pathToFileURL } from 'node:url';
const { starte, platz, warte } = await import(process.env.W || './browser.mjs');
const [ziel, datei] = process.argv.slice(2); if (!ziel || !datei || !fs.existsSync(ziel) || !fs.existsSync(datei)) { console.error('Aufruf: node klick.mjs <ordner> <proben.mjs> [--aus <ordner>] [--breiten 360,820,1024,1920]   Aufbau von proben.mjs steht im Kopf dieser Datei.'); process.exit(2); } const opt = n => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : 0; };
const aus = path.resolve(opt('aus') || path.join(path.dirname(path.resolve(ziel)), 'blicke/zustand')); fs.mkdirSync(aus, { recursive: true });
const proben = (await import(pathToFileURL(path.resolve(datei)))).default, frei = await platz(), b = await starte(), z = []; let fehl = 0;
setTimeout(() => { console.log([...z, 'ABBRUCH nach 180 s'].join('\n')); process.exit(3); }, 180e3).unref();
const auf = async (s, w, h) => { const c = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 500, hasTouch: w < 500, deviceScaleFactor: w < 500 ? 2 : 1 }), p = await c.newPage(); p.setDefaultTimeout(5000);
  p.js = []; p.on('pageerror', e => p.js.push(e.message.slice(0, 160))); await p.goto(pathToFileURL(path.resolve(ziel, s)).href); await p.evaluate(() => document.fonts.ready); await warte(900); return p; };
const melde = (g, t, x) => { z.push(`${x ? 'ok   ' : 'FEHLT'} ${g}: ${t}`); if (!x) fehl++; };
await Promise.all(Object.entries(proben).flatMap(([s, f]) => [...[['laptop', 1440, 900], ['handy', 390, 844]].map(async ([g, w, h]) => { const p = await auf(s, w, h), k = `${s} ${g}`;
  try { await f({ p, handy: w < 500, ok: (t, x) => melde(k, t, x), text: q => p.locator(q).first().innerText(), foto: n => p.screenshot({ path: `${aus}/${s.replace('.html', '')}-${n}-${g}.jpg`, type: 'jpeg', quality: 85 }), pause: warte }); } catch (e) { melde(k, 'abgebrochen: ' + e.message.split('\n')[0].slice(0, 160), false); }
  p.js.forEach(e => melde(k, 'JS-Fehler ' + e, false)); }),
  ...(opt('breiten') || '360,820,1024,1920').split(',').map(async w => { const p = await auf(s, +w, 900); melde(`${s} ${w}px`, 'kein Querscrollen', await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); await p.screenshot({ path: `${aus}/${s.replace('.html', '')}-${w}.jpg`, type: 'jpeg', quality: 80 }); })]));
frei(); console.log(z.filter(x => x[0] === 'F').join('\n') || 'Alle Wege gehen.', `\n${z.length - fehl} ok, ${fehl} Fehler. Bilder: ${aus}`); process.exit(fehl ? 1 : 0);
