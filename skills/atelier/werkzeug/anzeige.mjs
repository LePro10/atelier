#!/usr/bin/env node
// Werbemittel aus HTML: Standbilder, Druckdaten und Filme. Hilfe: node anzeige.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, spawnSync } from 'node:child_process';
import { platz, starte, server } from './browser.mjs';

const HILFE = `Werbemittel aus HTML

  node anzeige.mjs bild <datei.html> --mass 1080x1350 --aus motiv.png
  node anzeige.mjs bild <datei.html> --mass 1080x1350,1080x1080,1080x1920,1200x628 --aus ausgabe/motiv.png   (mehrere Masse → motiv-1080x1350.png …)
  node anzeige.mjs bild <datei.html> --mass a4 --beschnitt 3 --aus plakat.pdf                               (auch a3, a5, a2, f4, f12 oder 210x297mm; .pdf .png .jpg)
  node anzeige.mjs bild <datei.html> --mass 1080x1920 --zeit 0,0.5,2 --aus film.png                         (Einzelbilder aus einem Film ansehen)
  node anzeige.mjs film <datei.html> --mass 1080x1920 --sekunden 8 --fps 30 --aus spot.mp4

  Datei mit Zusatz geht: "serie.html?motiv=2". Die Seite reagiert über Media-/Container-Queries auf das Mass.
  --dpi 300        Druckauflösung für Papiermasse       --beschnitt 3   mm Zugabe ringsum (steht in CSS als var(--beschnitt))
  --verwischung 8  Bewegungsunschärfe: 8 Teilbilder je Bild, 8-mal so lange --ton musik.m4a  Tonspur       --mb 10  Obergrenze Dateigrösse
  --wurzel <ordner> falls Medien ausserhalb liegen      --ohne-pruefung sichere Zonen und Schriftgrössen nicht melden
  Film: Die Zeit gehört dem Werkzeug (requestAnimationFrame, performance.now, Date, setTimeout, CSS-/Web-Animationen, <video>, GSAP, three.js).
  Lädt die Seite selbst nach, window.bereit = Promise setzen; Zeit 0 beginnt erst danach.`;
const ende = t => { console.error('FEHLER: ' + t); process.exit(1); };
const [art, quelle, ...rest] = process.argv.slice(2);
if (!art || ['-h', '--help', 'hilfe'].includes(art)) { console.log(HILFE); process.exit(0); }
if (!['bild', 'film'].includes(art)) ende(`«${art}» kenne ich nicht. Es gibt «bild» und «film».\n\n${HILFE}`);
if (!quelle || quelle.startsWith('--')) ende(`Nach «${art}» fehlt die HTML-Datei.`);
const o = { mass: art === 'film' ? '1080x1920' : '1080x1350', sekunden: '8', fps: '30', dpi: '300', beschnitt: '0', verwischung: '1', mb: '10', guete: '94' }, KENNT = ['mass', 'aus', 'sekunden', 'fps', 'dpi', 'beschnitt', 'verwischung', 'mb', 'zeit', 'ton', 'wurzel', 'guete', 'ohne-pruefung'];
for (let i = 0; i < rest.length; i++) { const k = rest[i].replace(/^--/, ''); if (!rest[i].startsWith('--') || !KENNT.includes(k)) ende(`Angabe «${rest[i]}» verstehe ich nicht. Erlaubt: ${KENNT.map(x => '--' + x).join(' ')}`);
  if (k === 'ohne-pruefung') o[k] = true; else { const w = rest[++i]; if (w === undefined || w.startsWith('--')) ende(`--${k} braucht einen Wert.`); o[k] = w; } }
const zahl = (k, von, bis) => { const n = Number(o[k]); if (!Number.isFinite(n) || n < von || n > bis) ende(`--${k} ${o[k]} geht nicht, erlaubt sind ${von} bis ${bis}.`); return n; };
const [, pfad, zusatz] = quelle.match(/^([^?#]*)(.*)$/), datei = path.resolve(pfad);
if (!fs.existsSync(datei)) ende(`Datei nicht gefunden: ${datei}`); if (!/\.html?$/i.test(datei)) ende(`Keine HTML-Datei: ${path.basename(datei)}`);
if (!o.aus) ende(`--aus fehlt, z. B. --aus ${path.basename(datei, path.extname(datei))}.${art === 'film' ? 'mp4' : 'png'}`);
const aus = path.resolve(o.aus), end = path.extname(aus).toLowerCase(), innen = d => !path.relative(d, datei).startsWith('..');
if (art === 'film' ? end !== '.mp4' : !['.png', '.jpg', '.jpeg', '.pdf'].includes(end)) ende(`--aus muss auf ${art === 'film' ? '.mp4' : '.png, .jpg oder .pdf'} enden.`);
const wurzel = path.resolve(o.wurzel || (innen(process.cwd()) ? process.cwd() : path.dirname(datei))); if (!innen(wurzel)) ende(`Die HTML-Datei liegt nicht unter --wurzel ${wurzel}.`);
const PAPIER = { a2: [420, 594], a3: [297, 420], a4: [210, 297], a5: [148, 210], f4: [895, 1280], f12: [2685, 1280], f200: [1160, 1700] };   // Schweizer Plakatformate in mm
const PX = 96 / 25.4, dpi = zahl('dpi', 72, 600), rand = zahl('beschnitt', 0, 30);
const masse = o.mass.toLowerCase().split(',').map(m => { m = m.trim(); const p = PAPIER[m] || (m.match(/^(\d+)x(\d+)mm$/) || []).slice(1).map(Number);
  if (p.length) { const w = p[0] + 2 * rand, h = p[1] + 2 * rand; return { name: m, mm: [w, h], w: Math.round(w * PX), h: Math.round(h * PX), pw: Math.round(w / 25.4 * dpi), ph: Math.round(h / 25.4 * dpi), k: dpi / 96 }; }
  const q = m.match(/^(\d{2,5})x(\d{2,5})$/); if (!q) ende(`Mass «${m}» verstehe ich nicht. Beispiele: 1080x1350, 1080x1920, a4, f4, 210x297mm.`);
  return { name: m, w: +q[1], h: +q[2], pw: +q[1], ph: +q[2], k: 1 }; });
fs.mkdirSync(path.dirname(aus), { recursive: true });
const FF = [process.env.FFMPEG, '/opt/homebrew/bin/ffmpeg', '/usr/local/bin/ffmpeg', 'ffmpeg'].filter(Boolean).find(f => spawnSync(f, ['-version']).status === 0);
if (art === 'film' && !FF) ende('ffmpeg fehlt. Einmal ausführen: brew install ffmpeg');
const ff = a => { const r = spawnSync(FF, ['-y', '-v', 'error', ...a], { encoding: 'utf8', maxBuffer: 2 ** 28 }); if (r.status !== 0) throw new Error('ffmpeg: ' + (r.stderr || r.error?.message || '').trim().split('\n').slice(-3).join(' | ')); return r; };

// ───────── Uhr: läuft vor jedem Skript der Seite. Zeit vergeht nur, wenn das Werkzeug __uhr.auf(ms) ruft. ─────────
function uhr() {
  const echt = { raf: requestAnimationFrame.bind(window), D: Date, st: setTimeout.bind(window) }, beginn = 1767258000000; let jetzt = 0, nr = 1, bilder = new Map(); const wecker = new Map(), geboren = new WeakMap(), film = new WeakMap(), fremd = new WeakSet();
  performance.now = () => jetzt; Object.defineProperty(performance, 'timeOrigin', { get: () => beginn });
  window.Date = class extends echt.D { constructor(...a) { a.length ? super(...a) : super(beginn + jetzt); } static now() { return beginn + jetzt; } };
  let saat = 7; Math.random = () => { saat = saat + 0x6D2B79F5 | 0; let t = Math.imul(saat ^ saat >>> 15, 1 | saat); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };   // gleicher Film bei jedem Lauf
  window.requestAnimationFrame = f => { bilder.set(++nr, f); return nr; }; window.cancelAnimationFrame = n => bilder.delete(n);
  const stelle = (f, ms, a, w) => { wecker.set(++nr, { f, a, um: jetzt + Math.max(w ? 1 : 0, +ms || 0), alle: w ? Math.max(1, +ms || 0) : 0 }); return nr; };
  window.setTimeout = (f, ms, ...a) => stelle(f, ms, a); window.setInterval = (f, ms, ...a) => stelle(f, ms, a, true); window.clearTimeout = window.clearInterval = n => wecker.delete(n);
  window.requestIdleCallback = f => stelle(() => f({ didTimeout: false, timeRemaining: () => 40 }), 1, []); window.cancelIdleCallback = n => wecker.delete(n);
  try { Object.defineProperty(AnimationTimeline.prototype, 'currentTime', { get: () => jetzt }); } catch {}
  const ruf = (f, ...a) => { try { typeof f === 'function' ? f(...a) : (0, eval)(String(f)); } catch (e) { reportError(e); } };
  const stoppe = () => { for (const a of document.getAnimations()) if (!geboren.has(a) && !fremd.has(a)) { if (a.playState === 'paused') { fremd.add(a); continue; } geboren.set(a, jetzt); a.pause(); a.currentTime = 0; } };
  const alle = async () => { stoppe(); let mehr = false;
    for (const a of document.getAnimations()) if (geboren.has(a)) { const t = (jetzt - geboren.get(a)) * (a.playbackRate || 1), z = a.effect?.getComputedTiming().endTime ?? Infinity; if (t >= z) { a.finish(); mehr = true; } else a.currentTime = t; }
    for (const v of document.querySelectorAll('video')) { if (!film.has(v)) film.set(v, jetzt); v.pause(); if (!(v.duration > 0)) continue; let t = (jetzt - film.get(v)) / 1000 * (v.playbackRate || 1); t = v.loop ? t % v.duration : Math.min(t, v.duration - .001);
      if (Math.abs(v.currentTime - t) > .001) await new Promise(r => { v.addEventListener('seeked', r, { once: true }); echt.st(r, 3000); v.currentTime = t; }); }
    return mehr; };
  window.__uhr = { zurueck: () => { jetzt = 0; },
    async auf(ms) { for (;;) { let k = null; for (const [n, w] of wecker) if (w.um <= ms && (!k || w.um < k.w.um)) k = { n, w }; if (!k) break; jetzt = Math.max(jetzt, k.w.um); if (k.w.alle) k.w.um += k.w.alle; else wecker.delete(k.n); ruf(k.w.f, ...k.w.a); await null; stoppe(); }
      jetzt = ms; const b = bilder; bilder = new Map(); for (const f of b.values()) ruf(f, jetzt); await null; if (await alle()) { await null; await alle(); } },
    malen: () => Promise.all([...document.images].filter(i => !i.complete && i.loading !== 'lazy').map(i => i.decode().catch(() => {}))).then(() => new Promise(r => echt.raf(() => echt.raf(r)))) };
}
// ───────── Prüfung: Text im Bild? In der sicheren Zone? Gross genug? data-egal nimmt ein Element aus. ─────────
function pruefe(hoch) {
  const W = innerWidth, H = innerHeight, aus = [], g = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), r = document.createRange();
  for (let n; (n = g.nextNode());) { const t = n.data.trim(), e = n.parentElement; if (!t || e.closest('script,style,noscript,[data-egal],[aria-hidden=true]') || !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
    let d = 1; for (let x = e; x; x = x.parentElement) d *= +getComputedStyle(x).opacity; if (d < .5) continue;
    r.selectNodeContents(n); const roh = r.getBoundingClientRect(), fs = parseFloat(getComputedStyle(e).fontSize), luft = Math.max(0, (r.getClientRects()[0]?.height || 0) - fs * .8) / 2, b = { left: roh.left, right: roh.right, width: roh.width, height: roh.height, top: roh.top + luft, bottom: roh.bottom - luft }; if (!b.width || b.right < 0 || b.left > W || b.bottom < 0 || b.top > H) continue; const wort = '«' + t.replace(/\s+/g, ' ').slice(0, 34) + '»', gr = parseFloat(getComputedStyle(e).fontSize) * (b.height && e.offsetHeight ? Math.min(3, Math.max(.2, e.getBoundingClientRect().height / e.offsetHeight)) : 1);
    if (b.left < -1 || b.right > W + 1 || b.top < -gr * .3 || b.bottom > H + gr * .3) aus.push(`Text läuft aus dem Bild: ${wort}`);
    else if (hoch && (b.top < H * .14 - 2 || b.bottom > H * .8 + 2 || b.left < W * .055 || b.right > W * .945)) aus.push(`ausserhalb der sicheren Zone (oben 14 %, unten 20 %, seitlich 6 %): ${wort}`);
    else if (hoch && b.bottom > H * .65 + 2 && gr > W * .06) aus.push(`Titel im unteren Drittel, dort liegt bei Reels-Anzeigen Text (frei bis 65 %): ${wort}`);
    if (gr < Math.min(W, H) * .02) aus.push(`zu klein (${Math.round(gr / Math.min(W, H) * 1000) / 10} % der kurzen Seite, mindestens 2 %): ${wort}`); }
  return aus; }

const frei = await platz(), web = await server(wurzel), url = web.url + '/' + path.relative(wurzel, datei).split(path.sep).map(encodeURIComponent).join('/') + zusatz, tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'anzeige-'));
const kaputt = new Set(), hinweis = new Set(); let b, fehler = 0;
const oeffne = async (m, k, takt) => { const s = await b.newPage({ viewport: { width: m.w, height: m.h }, deviceScaleFactor: k });
  s.on('pageerror', e => kaputt.add('Skriptfehler: ' + String(e.message).split('\n')[0])); s.on('console', c => c.type() === 'error' && !/Failed to load resource/.test(c.text()) && kaputt.add('Konsole: ' + c.text().slice(0, 200)));
  s.on('response', r => r.status() >= 400 && kaputt.add(`Datei fehlt (${r.status()}): ${decodeURIComponent(r.url().replace(web.url + '/', ''))}  (gesucht ab ${wurzel}, sonst --wurzel angeben)`)); s.on('requestfailed', r => !/ERR_ABORTED/.test(r.failure()?.errorText) && kaputt.add(`Nicht geladen: ${r.url()} (${r.failure()?.errorText})`));
  if (takt) await s.addInitScript(uhr);
  await s.goto(url, { waitUntil: 'load', timeout: 60e3 }).catch(e => { throw new Error('Seite lädt nicht: ' + e.message.split('\n')[0]); });
  if (rand) await s.addStyleTag({ content: `:root{--beschnitt:${rand}mm}` });
  const ok = await Promise.race([s.evaluate(async () => { document.documentElement.classList.add('anzeige'); await window.bereit; await document.fonts.ready; await Promise.all([...document.images].map(i => (i.loading = 'eager', i.decode().catch(() => {})))); await Promise.all([...document.querySelectorAll('video')].map(v => v.readyState > 1 || new Promise(r => { v.onloadeddata = v.onerror = r; }))); return true; }), new Promise(r => setTimeout(r, 45e3, false))]);
  if (!ok) throw new Error('Seite ist nach 45 s nicht bereit. window.bereit wird nie erfüllt oder ein Medium lädt nicht. Achtung: setTimeout läuft vor Zeit 0 nicht.');
  return s; };
const melde = async (s, m, wann = '') => { if (o['ohne-pruefung']) return; for (const t of await s.evaluate(pruefe, m.h / m.w > 1.7 && !m.mm)) hinweis.add(`${m.name}${wann}: ${t}`); };
const kb = f => { const n = fs.statSync(f).size; return n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.round(n / 1000) + ' KB'; };

try {
  b = await starte();
  if (art === 'bild') {
    const zeiten = o.zeit ? o.zeit.split(',').map(Number) : [null]; if (zeiten.some(z => z !== null && !(z >= 0))) throw new Error(`--zeit ${o.zeit} geht nicht, z. B. --zeit 0,1.5,4`);
    for (const m of masse) { const gross = m.pw > 6000 || m.ph > 6000, s = await oeffne(m, end === '.pdf' || gross ? 1 : m.k, zeiten[0] !== null), c = await s.context().newCDPSession(s); let jetzt = 0;
      for (const z of zeiten) { const ziel = aus.slice(0, -end.length) + (masse.length > 1 ? '-' + m.name : '') + (zeiten.length > 1 ? `-${z}s` : '') + end;
        if (z !== null) { if (z * 1000 < jetzt) throw new Error('--zeit muss aufsteigend sein.'); await s.evaluate(async ([von, bis]) => { for (let t = von; t < bis; t += 1000 / 60) await __uhr.auf(t); await __uhr.auf(bis); await __uhr.malen(); }, [jetzt, z * 1000]); jetzt = z * 1000; }
        else await s.evaluate(async () => { for (const a of document.getAnimations()) if (Number.isFinite(a.effect?.getComputedTiming().endTime)) a.finish(); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); });
        if (end === '.pdf') { if (!m.mm) throw new Error(`PDF braucht ein Papiermass wie a4, f4 oder 210x297mm, nicht ${m.name}.`); await s.emulateMedia({ media: 'screen' }); await s.pdf({ path: ziel, width: m.mm[0] + 'mm', height: m.mm[1] + 'mm', printBackground: true, pageRanges: '1' }); }
        else if (gross) { const n = 3000 / m.k, teile = [], sp = Math.ceil(m.w / n), ze = Math.ceil(m.h / n); if (!FF) throw new Error('Für Bilder über 6000 px braucht es ffmpeg: brew install ffmpeg');   // in Kacheln, sonst sprengt es den Grafikspeicher
          for (let y = 0; y < ze; y++) for (let x = 0; x < sp; x++) { const f = path.join(tmp, `k${teile.length}.png`), r = await c.send('Page.captureScreenshot', { format: 'png', clip: { x: x * n, y: y * n, width: Math.min(n, m.w - x * n), height: Math.min(n, m.h - y * n), scale: m.k } }); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); teile.push(f); }
          const reihen = []; for (let y = 0; y < ze; y++) { const f = path.join(tmp, `r${y}.png`), t = teile.slice(y * sp, (y + 1) * sp); ff([...t.flatMap(x => ['-i', x]), ...(t.length > 1 ? ['-filter_complex', `hstack=${t.length}`] : []), f]); reihen.push(f); }
          ff([...reihen.flatMap(x => ['-i', x]), '-filter_complex', `${reihen.length > 1 ? `vstack=${reihen.length},` : ''}scale=${m.pw}:${m.ph}`, ...(end === '.png' ? [] : ['-q:v', '2']), ziel]); }
        else await s.screenshot({ path: ziel, type: end === '.png' ? 'png' : 'jpeg', ...(end === '.png' ? {} : { quality: zahl('guete', 30, 100) }) });
        await melde(s, m, z !== null ? ` bei ${z} s` : ''); console.log(`${path.relative(process.cwd(), ziel)}  ${end === '.pdf' ? m.mm.join('x') + ' mm' : m.pw + 'x' + m.ph}  ${kb(ziel)}`); }
      await s.close(); }
  } else {
    const fps = zahl('fps', 5, 60), sek = zahl('sekunden', .2, 180), teil = Math.round(zahl('verwischung', 1, 16)), mb = zahl('mb', .1, 500); if (teil > 1 && teil < 6) throw new Error('--verwischung 2 bis 5 gibt Doppelbilder statt Unschärfe. Weglassen oder ab 6.'); const n = Math.round(sek * fps); if (o.ton && !fs.existsSync(o.ton)) throw new Error('Tonspur nicht gefunden: ' + path.resolve(o.ton));
    for (const m of masse) { if (m.mm) throw new Error('Film braucht Pixelmasse, z. B. 1080x1920.'); if (m.w % 2 || m.h % 2) throw new Error(`H.264 braucht gerade Zahlen, nicht ${m.name}.`);
      const ziel = masse.length > 1 ? aus.slice(0, -4) + '-' + m.name + '.mp4' : aus, roh = path.join(tmp, m.name + '.mkv'), t0 = Date.now(), s = await oeffne(m, 1, true), c = await s.context().newCDPSession(s);
      const p = spawn(FF, ['-y', '-v', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(fps * teil), '-i', '-', '-vf', `${teil > 1 ? `tmix=frames=${teil},select='eq(mod(n\\,${teil})\\,${teil - 1})',setpts=N/(${fps}*TB),` : ''}format=gbrp`, '-r', String(fps), '-c:v', 'libx264rgb', '-preset', 'ultrafast', '-qp', '0', roh], { stdio: ['pipe', 'ignore', 'pipe'] });
      let klage = ''; p.stderr.on('data', d => klage += d); p.stdin.on('error', () => {}); const fertig = new Promise(r => p.on('close', r));
      const schuss = async (ms, vor) => { await s.evaluate(async ([a, z]) => { for (let t = a + 1000 / 60; t < z - .01; t += 1000 / 60) await __uhr.auf(t); await __uhr.auf(z); await __uhr.malen(); }, [vor, ms]); return Buffer.from((await c.send('Page.captureScreenshot', { format: 'png', optimizeForSpeed: true, clip: { x: 0, y: 0, width: m.w, height: m.h, scale: 1 } })).data, 'base64'); };
      let vor = 0, erstes, still = true, gemeldet = 0;
      for (let i = 0; i < n; i++) { for (let k = 0; k < teil; k++) { const ms = (i + k / teil * .5) * 1000 / fps, bild = await schuss(ms, vor); vor = ms; if (!erstes) { erstes = bild; const [w, h] = [bild.readUInt32BE(16), bild.readUInt32BE(20)]; if (w !== m.w || h !== m.h) throw new Error(`Der Browser lieferte ${w}x${h} statt ${m.name}.`); } if (still && i <= fps && !bild.equals(erstes)) still = false; if (!p.stdin.write(bild)) await Promise.race([new Promise(r => p.stdin.once('drain', r)), fertig]); if (p.exitCode !== null) throw new Error('ffmpeg brach ab: ' + klage.slice(-300)); }
        if (i % Math.ceil(fps / 2) === 0) await melde(s, m, ` bei ${(i / fps).toFixed(1)} s`); if (Date.now() - t0 > (gemeldet + 1) * 20e3) { gemeldet++; console.log(`  ${m.name}: Bild ${i + 1} von ${n}, ${Math.round((Date.now() - t0) / 1000)} s`); } }
      const letztes = await schuss(sek * 1000, vor); p.stdin.end(); if (await fertig) throw new Error('ffmpeg: ' + klage.slice(-300)); await s.close();
      const farbe = ['-vf', 'scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-profile:v', 'high', '-preset', 'slow', '-movflags', '+faststart', '-r', String(fps)], ton = o.ton ? ['-i', path.resolve(o.ton)] : [], tonAus = o.ton ? ['-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '160k', '-af', `afade=t=out:st=${Math.max(0, sek - .4)}:d=.4`, '-t', String(sek)] : ['-an'];
      ff(['-i', roh, ...ton, ...farbe, '-c:v', 'libx264', '-crf', '16', ...tonAus, ziel]); let knapp = '';
      if (fs.statSync(ziel).size > mb * 1e6) { const br = Math.floor(mb * 8e6 * .93 / sek - (o.ton ? 160e3 : 0)), log = path.join(tmp, 'zwei'); if (br < 2e5) throw new Error(`${sek} s passen nicht in ${mb} MB. --mb erhöhen.`); knapp = `, auf ${mb} MB gerechnet (${(br / 1e6).toFixed(1)} Mbit/s)`;
        for (const d of [1, 2]) ff(['-i', roh, ...(d > 1 ? ton : []), ...farbe, '-c:v', 'libx264', '-b:v', String(br), '-pass', String(d), '-passlogfile', log, ...(d > 1 ? [...tonAus, ziel] : ['-an', '-f', 'null', '-'])]); }
      const [x, y] = ['a.png', 'z.png'].map(f => path.join(tmp, f)); fs.writeFileSync(x, erstes); fs.writeFileSync(y, letztes); const db = spawnSync(FF, ['-i', x, '-i', y, '-lavfi', 'psnr', '-f', 'null', '-'], { encoding: 'utf8' }).stderr.match(/average:(\S+)/)?.[1];
      console.log(`${path.relative(process.cwd(), ziel)}  ${m.pw}x${m.ph}  ${n} Bilder, ${fps} fps, ${sek} s  ${kb(ziel)}${knapp}  gerechnet in ${Math.round((Date.now() - t0) / 1000)} s`);
      console.log(`  Schleife: ${db === 'inf' || +db > 38 ? 'schliesst nahtlos' : `Bild 0 und Bild bei ${sek} s sind verschieden (PSNR ${(+db).toFixed(0)} dB), beim Wiederholen springt es`}`); if (still) hinweis.add(`${m.name}: In der ersten Sekunde bewegt sich nichts.`); }
  }
} catch (e) { fehler = 1; console.error('FEHLER: ' + e.message); }
finally { await b?.close().catch(() => {}); web.zu(); frei(); if (!process.env.ANZEIGE_BEHALTEN) fs.rmSync(tmp, { recursive: true, force: true }); }
if (kaputt.size) { fehler = 1; console.error('KAPUTT, zuerst beheben:\n  ' + [...kaputt].slice(0, 12).join('\n  ')); }
if (hinweis.size) console.log('Ansehen (gewollt? data-egal am Element):\n  ' + [...new Map([...hinweis].map(h => [h.replace(/ bei [\d.]+ s/, ''), h])).values()].slice(0, 14).join('\n  '));
process.exit(fehler);
