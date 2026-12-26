#!/usr/bin/env node
// Nimmt echte Webseiten auf: node vorbild.mjs <zielordner> <url> [url …]   → <zielordner>/<name>/d0…d7.jpg h0,h1.jpg auftritt.jpg daten.json
import { platz, starte, warte } from './browser.mjs';
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const [ziel, ...urls] = process.argv.slice(2);
export const kurz = u => { const x = new URL(u); return (x.hostname.replace(/^www\./, '') + x.pathname).replace(/\/+$/, '').replace(/[^a-z0-9]+/gi, '-').toLowerCase().slice(0, 48); };
const frist = (p, ms, was) => Promise.race([p, new Promise((_, r) => setTimeout(() => r(new Error('Zeit: ' + was)), ms))]);
const BANNER = () => { const re = /^(alle(s)? (cookies )?(akzeptieren|annehmen|zulassen)|akzeptieren|accept( all)?( cookies)?|allow( all)?( cookies)?|agree|i agree|got it|ok(ay)?|verstanden|zustimmen|einverstanden|accepter|tout accepter|accetta|reject all|decline|ablehnen|nur notwendige|necessary only|close|continue|enter( site)?)$/i;
  for (const b of document.querySelectorAll('button,a,[role=button],input[type=button]')) { const t = (b.innerText || b.value || '').trim(); if (re.test(t) && b.getBoundingClientRect().width) { b.click(); break; } }
  for (const e of document.querySelectorAll('[id*=cookie i],[class*=cookie i],[id*=consent i],[class*=consent i],[id*=onetrust i],[id*=usercentrics i],[id*=CybotCookie i]')) { const s = getComputedStyle(e); if (['fixed', 'sticky', 'absolute'].includes(s.position)) e.style.setProperty('display', 'none', 'important'); } };
const DATEN = () => { const r = x => Math.round(x * 100) / 100, sicht = e => { const b = e.getBoundingClientRect(), s = getComputedStyle(e); return b.width > 2 && b.height > 2 && s.visibility !== 'hidden' && s.opacity !== '0'; };
  const satz = e => { const s = getComputedStyle(e), f = parseFloat(s.fontSize); return { text: e.innerText.trim().replace(/\s+/g, ' ').slice(0, 90), schrift: s.fontFamily.split(',')[0].replace(/"/g, ''), px: r(f), gewicht: s.fontWeight, zeile: r(parseFloat(s.lineHeight) / f) || s.lineHeight, laufweite_em: r(parseFloat(s.letterSpacing) / f) || 0, farbe: s.color, gross: s.textTransform }; };
  const texte = [...document.querySelectorAll('h1,h2,h3,h4,p,a,button,li,span,div')].filter(e => [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1) && sicht(e));
  const stufen = {}; for (const e of texte.slice(0, 2500)) { const t = satz(e), k = `${t.schrift}|${Math.round(t.px)}|${t.gewicht}|${t.zeile}|${t.laufweite_em}|${t.gross}`; (stufen[k] ??= { ...t, anzahl: 0, zeichen: 0 }).anzahl++; stufen[k].zeichen += t.text.length; }
  const fl = {}; for (const e of document.querySelectorAll('body,section,main,header,footer,div,article,a,button')) { const s = getComputedStyle(e), b = e.getBoundingClientRect(); if (s.backgroundColor !== 'rgba(0, 0, 0, 0)' && sicht(e)) fl[s.backgroundColor] = (fl[s.backgroundColor] || 0) + Math.min(b.width, 1440) * Math.min(b.height, 2000); }
  const bl = [...document.querySelectorAll('body > *, main > *, main > * > *, #__next > * > *')].filter(e => { const b = e.getBoundingClientRect(); return b.width > 1000 && b.height > 250; }).slice(0, 24).map(e => ({ tag: e.tagName.toLowerCase(), hoehe: Math.round(e.getBoundingClientRect().height), kopf: (e.querySelector('h1,h2,h3')?.innerText || '').replace(/\s+/g, ' ').slice(0, 70), bilder: e.querySelectorAll('img,picture,svg image').length, video: e.querySelectorAll('video').length, canvas: e.querySelectorAll('canvas').length }));
  const w = window, q = [...document.scripts].map(s => s.src).join(' ') + document.documentElement.outerHTML.slice(0, 4e5);
  return { titel: document.title, seitenhoehe: document.documentElement.scrollHeight, h1: [...document.querySelectorAll('h1')].slice(0, 2).map(satz), stufen: Object.values(stufen).sort((a, b) => b.px - a.px).slice(0, 14), flaechen: Object.entries(fl).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([f, n]) => [f, Math.round(n / 1e4)]), aufbau: bl,
    medien: { bilder: document.images.length, video: document.querySelectorAll('video').length, canvas: document.querySelectorAll('canvas').length, svg: document.querySelectorAll('svg').length },
    technik: { gsap: !!w.gsap || /gsap|ScrollTrigger/i.test(q), lenis: !!w.lenis || /lenis/i.test(q), three: !!w.__THREE__ || /three(\.module)?(\.min)?\.js/i.test(q), framer: /framer(usercontent|-motion)/i.test(q), webflow: /webflow/i.test(q), rive: /rive/i.test(q), lottie: /lottie/i.test(q), splittext: /splittext|split-type|splitting/i.test(q) } }; };
fs.mkdirSync(ziel, { recursive: true });
await platz(); const b = await starte();
async function eine(url) { const name = kurz(url), o = path.join(ziel, name); fs.mkdirSync(o, { recursive: true });
  const jpg = (p, n) => p.screenshot({ path: path.join(o, n), type: 'jpeg', quality: 74, timeout: 9000, animations: 'allow' });
  const c = await b.newContext({ viewport: { width: 1440, height: 900 }, locale: 'de-CH', userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/141.0.0.0 Safari/537.36' });
  try { const p = await c.newPage(); p.on('dialog', d => d.dismiss().catch(() => {}));
    await p.goto(url, { waitUntil: 'commit', timeout: 20000 }); const t0 = Date.now(), str = [];
    for (const t of [700, 1500, 2600]) { await warte(Math.max(0, t - (Date.now() - t0))); const f = path.join(o, `_a${t}.jpg`); try { await jpg(p, `_a${t}.jpg`); str.push(f); } catch {} }
    await p.waitForLoadState('load', { timeout: 9000 }).catch(() => {}); await warte(1200); await p.evaluate(BANNER).catch(() => {}); await warte(1400); await p.evaluate(BANNER).catch(() => {}); await warte(700);
    await jpg(p, 'd0.jpg');
    if (str.length > 1) try { execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...str.flatMap(f => ['-i', f]), '-filter_complex', str.map((_, i) => `[${i}]scale=640:-2[v${i}]`).join(';') + ';' + str.map((_, i) => `[v${i}]`).join('') + `hstack=inputs=${str.length}`, '-q:v', '5', path.join(o, 'auftritt.jpg')]); } catch {} str.forEach(f => fs.rmSync(f, { force: true }));
    const daten = await frist(p.evaluate(DATEN), 8000, 'Daten').catch(e => ({ fehler: String(e) }));
    await p.mouse.move(720, 450); let vorher = null;
    for (let i = 1; i <= 7; i++) { for (let k = 0; k < 4; k++) { await p.mouse.wheel(0, 215); await warte(110); } await warte(850); const buf = await p.screenshot({ type: 'jpeg', quality: 74, timeout: 9000 }); if (vorher && buf.equals(vorher)) break; vorher = buf; fs.writeFileSync(path.join(o, `d${i}.jpg`), buf); }
    fs.writeFileSync(path.join(o, 'daten.json'), JSON.stringify({ url, ...daten }, null, 1)); await p.close(); } catch (e) { console.log(`FEHLT ${name}: ${String(e).split('\n')[0].slice(0, 120)}`); await c.close().catch(() => {}); return; }
  await c.close();
  const m = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1' });
  try { const p = await m.newPage(); await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 }); await warte(3200); await p.evaluate(BANNER).catch(() => {}); await warte(900); await jpg(p, 'h0.jpg'); await p.evaluate(() => window.scrollBy(0, 1500)); await warte(1200); await jpg(p, 'h1.jpg'); } catch {} await m.close().catch(() => {});
  console.log(`OK ${name} ${fs.readdirSync(o).length} Dateien`); }
const schlange = [...urls]; await Promise.all([0, 1].map(async () => { while (schlange.length) { const u = schlange.shift(); await frist(eine(u), 75000, u).catch(e => console.log('ABBRUCH', String(e).slice(0, 140))); } }));
await frist(b.close(), 5000, 'Schliessen').catch(() => {}); process.exit(0);
