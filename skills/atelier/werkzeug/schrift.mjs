// Schriften ansehen, prüfen, lokal holen. Daten: ../schriften.json; jede andere Fontshare-/Fontsource-Schrift geht per Namen auch.
//   node schrift.mjs liste [wörter …|alles]                          Auswahl von 14, Treffer zuerst, jedes Mal anders gemischt
//   node schrift.mjs zeig "A,B@700,C+D@400" --text "Titel" --aus bogen.png   Musterbogen mit dem echten Titel (@Gewicht, +Textschrift) [--breite 1600] [--gross] [--hell|--dunkel]
//   node schrift.mjs hole "A,B@500+C" --nach ordner [--kursiv] [--ext] [--gewichte 400,700] [--pfad fonts/]   woff2 lokal + @font-face-CSS
//   node schrift.mjs pruefe ["A,B"]                                  URL-Status und Zeichenvorrat (ä ö ü ß « » …) messen
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto'; import { fileURLToPath } from 'node:url';
const HIER = path.dirname(fileURLToPath(import.meta.url)), DATEN = path.join(HIER, '..', 'schriften.json'), LAGER = path.join(os.tmpdir(), 'atelier-schrift');
export const daten = () => fs.existsSync(DATEN) ? JSON.parse(fs.readFileSync(DATEN, 'utf8')).schriften : [];
const slug = s => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const holeWeb = async (u, art = 'text') => { for (let n = 0; ; n++) { try { const r = await fetch(u); if (!r.ok) { if (r.status >= 500 && n < 2) continue; return null; } return art === 'json' ? await r.json() : art === 'buf' ? Buffer.from(await r.arrayBuffer()) : await r.text(); } catch (e) { if (n > 2) throw e; } } };
export async function datei(url) { fs.mkdirSync(LAGER, { recursive: true }); const f = path.join(LAGER, crypto.createHash('sha1').update(url).digest('hex') + '.woff2');
  if (fs.existsSync(f)) return fs.readFileSync(f); const b = await holeWeb(url, 'buf'); if (!b || b.toString('latin1', 0, 4) !== 'wOF2') return null; fs.writeFileSync(f, b); return b; }

// --- woff2 lesen: Zeichenvorrat, Achsen, Masse (ohne Fremdpaket) ---
const TAGS = 'cmap head hhea hmtx maxp name OS/2 post cvt fpgm glyf loca prep CFF VORG EBDT EBLC gasp hdmx kern LTSH PCLT VDMX vhea vmtx BASE GDEF GPOS GSUB EBSC JSTF MATH CBDT CBLC COLR CPAL SVG sbix acnt avar bdat bloc bsln cvar fdsc feat fmtx fvar gvar hsty just lcar mort morx opbd prop trak Zapf Silf Glat Gloc Feat Sill'.split(' ');
export function lies(b) { let p = 48; const n = b.readUInt16BE(12), tab = {}; let o = 0;
  const v128 = () => { let r = 0; for (let i = 0; i < 5; i++) { const x = b[p++]; r = r * 128 + (x & 127); if (!(x & 128)) break; } return r; };
  for (let i = 0; i < n; i++) { const f = b[p++], t = (f & 63) === 63 ? b.toString('latin1', p, p += 4).trim() : TAGS[f & 63], v = f >> 6; let l = v128(); if (t === 'glyf' || t === 'loca' ? v !== 3 : v !== 0) l = v128(); tab[t] = [o, l]; o += l; }
  const d = zlib.brotliDecompressSync(b.subarray(p, p + b.readUInt32BE(20))), t = k => tab[k] && d.subarray(tab[k][0], tab[k][0] + tab[k][1]);
  const c = t('cmap'), z = new Set(); for (let i = 0; i < c.readUInt16BE(2); i++) { const s = c.readUInt32BE(8 + i * 8), a = c.readUInt16BE(s);
    if (a === 12) for (let g = 0; g < c.readUInt32BE(s + 12); g++) { const q = s + 16 + g * 12; for (let u = c.readUInt32BE(q); u <= c.readUInt32BE(q + 4) && z.size < 2e5; u++) z.add(u); }
    if (a === 4) { const m = c.readUInt16BE(s + 6) / 2; for (let g = 0; g < m; g++) { const e = c.readUInt16BE(s + 14 + g * 2), st = c.readUInt16BE(s + 16 + m * 2 + g * 2), dl = c.readUInt16BE(s + 16 + m * 4 + g * 2), rp = s + 16 + m * 6 + g * 2, ro = c.readUInt16BE(rp);
      for (let u = st; u <= e && u < 65535; u++) { const g2 = ro ? c.readUInt16BE(rp + ro + (u - st) * 2) : 1; if (ro ? g2 : (u + dl) & 65535) z.add(u); } } } }
  const ax = {}, f = t('fvar'); if (f) { const q = f.readUInt16BE(4); for (let i = 0; i < f.readUInt16BE(8); i++) { const a = q + i * f.readUInt16BE(10); ax[f.toString('latin1', a, a + 4)] = [f.readInt32BE(a + 4) / 65536, f.readInt32BE(a + 12) / 65536]; } }
  const gs = t('GSUB'), mm = new Set(); if (gs) { const q = gs.readUInt16BE(6); for (let i = 0; i < gs.readUInt16BE(q); i++) mm.add(gs.toString('latin1', q + 2 + i * 6, q + 6 + i * 6)); }
  const os2 = t('OS/2'), upm = t('head').readUInt16BE(18), hh = t('hhea'); return { zeichen: z, achsen: ax, merkmale: [...mm].sort(), gewicht: os2.readUInt16BE(4), hoch: hh.readInt16BE(4) / upm, tief: hh.readInt16BE(6) / upm, kb: Math.round(b.length / 1024) }; }
export const MUSS = 'ÄÖÜäöüß«»‹›„“”’–—…éèàçêôœ€0123456789&!?';
export const fehlt = z => [...MUSS].filter(c => !z.has(c.codePointAt(0))).join('');

// --- Name -> Dateien. Erst schriften.json (feste, geprüfte URLs), sonst live bei Fontshare/Fontsource ---
export async function finde(name, { ext, live } = {}) { const s = slug(name), e = !live && daten().find(x => slug(x.name) === s); if (e) return e;
  const j = await holeWeb(`https://api.fontsource.org/v1/fonts/${s}`, 'json'); if (j?.id) { const ver = await holeWeb(`https://api.fontsource.org/v1/version/${s}`, 'json'), B = 'https://cdn.jsdelivr.net/fontsource/fonts/';
  const stile = j.styles.includes('normal') ? j.styles.slice().sort().reverse() : j.styles, d = []; let achsen = null; if (j.variable) achsen = (await holeWeb(`https://api.fontsource.org/v1/variable/${s}`, 'json'))?.axes;
  if (achsen) for (const v of ver.latestVariable ? [ver.latestVariable, ...ver.variable] : []) { const art = Object.keys(achsen).some(a => ['wdth', 'opsz'].includes(a)) ? ['standard', 'full', 'wght'] : ['wght', 'full'];
    for (const st of stile) for (const a of art) { const u = `${B}${s}:vf@${v}/latin-${a}-${st}.woff2`; if (await datei(u)) { const x = { url: u, gewicht: achsen.wght ? `${achsen.wght.min} ${achsen.wght.max}` : String(j.weights[0]), stil: st }; if (achsen.wdth && a !== 'wght') x.breite = `${achsen.wdth.min}% ${achsen.wdth.max}%`; d.push(x); break; } } if (d.length) break; }
  if (!d.length) for (const v of [ver.latest, ...ver.static]) { for (const st of stile) for (const g of j.weights) { const u = `${B}${s}@${v}/latin-${g}-${st}.woff2`; if (await datei(u)) d.push({ url: u, gewicht: String(g), stil: st }); } if (d.length) break; }
  if (d.length) return { name: j.family, quelle: 'Fontsource' + (j.type === 'google' ? ' (Google Fonts)' : ''), lizenz: j.license, dateien: d }; }
  const css = await holeWeb(`https://api.fontshare.com/v2/css?f[]=${s}@1,2,200,300,400,500,600,700,800,900&display=swap`);
  if (css && css.includes('@font-face')) { let d = css.split('@font-face').slice(1).map(b => ({ url: 'https:' + /url\('([^']+\.woff2)'/.exec(b)[1], gewicht: /font-weight:\s*([^;]+)/.exec(b)[1].trim(), stil: /font-style:\s*([^;]+)/.exec(b)[1].trim() }));
    if (d.some(x => x.gewicht.includes(' '))) d = d.filter(x => x.gewicht.includes(' ')); return { name, quelle: 'Fontshare', lizenz: 'ITF FFL 2.0', dateien: d }; }
  return null; }
export const face = (fam, d, src) => `@font-face{font-family:"${fam}";src:url("${src}") format("woff2");font-weight:${d.gewicht};font-style:${d.stil};${d.breite ? `font-stretch:${d.breite};` : ''}font-display:swap${d.bereich ? `;unicode-range:${d.bereich}` : ''}}`;
export const satz = (g = {}) => `font-weight:${g.gewicht ?? 400};line-height:${g.zeile ?? 1};letter-spacing:${g.lauf ?? 0}em;${g.breite ? `font-stretch:${g.breite}%;` : ''}${g.kursiv ? 'font-style:italic;' : ''}${g.versal ? 'text-transform:uppercase;' : ''}`;

async function hole(roh, o) { const [name, gw] = roh.split('@'), e = await finde(name); if (!e) throw new Error(`«${name}» weder in schriften.json noch bei Fontshare/Fontsource`); const ziel = o.nach || 'fonts'; fs.mkdirSync(ziel, { recursive: true });
  let d = e.dateien; if (!o.kursiv && d.some(x => x.stil === 'normal')) d = d.filter(x => x.stil === 'normal');
  if (!d.some(x => x.gewicht.includes(' '))) { const w = o.gewichte ? o.gewichte.split(',') : [gw, e.gross?.gewicht, e.text?.schrift ? null : e.text?.gewicht, e.text?.schrift ? null : 700].filter(Boolean).map(String); const t = d.filter(x => w.includes(x.gewicht)); if (t.length) d = t; }
  if (o.ext) { const alle = []; for (const x of d) { const da0 = lies(await datei(x.url)).zeichen; alle.push(x); if (!x.url.includes('/latin-')) continue; let da = 0; // Bereich aus dem echten Zeichenvorrat der Zusatzdatei
      for (const teil of ['latin-ext', 'extra']) { const url = x.url.replace('/latin-', `/${teil}-`), b = await datei(url); if (!b) continue; const h = [...lies(b).zeichen].filter(c => c > 255 && c < 0x10000 && !da0.has(c)).sort((p, q) => p - q), r = []; for (const c of h) { const l = r[r.length - 1]; if (l && l[1] === c - 1) l[1] = c; else r.push([c, c]); }
        if (r.length) { const X = c => c.toString(16).toUpperCase().padStart(4, '0'); alle.push({ ...x, url, ext: teil, bereich: r.map(([p, q]) => 'U+' + X(p) + (q > p ? '-' + X(q) : '')).join(',') }); da = 1; } if (da) break; }
      if (!da) console.error(`! ${e.name} ${x.gewicht}: keine Zusatzdatei für erweiterte Zeichen`); } d = alle; }
  const css = [], pfad = o.pfad ?? path.basename(ziel) + '/'; for (const x of d) { const b = await datei(x.url); if (!b) { throw new Error('Nicht ladbar: ' + x.url); } const f = `${slug(e.name)}-${x.ext ? 'ext-' : ''}${x.gewicht.replace(' ', '-')}${x.stil === 'italic' ? '-kursiv' : ''}.woff2`; fs.writeFileSync(path.join(ziel, f), b); css.push(face(e.name, x, pfad + f)); const m = fehlt(lies(b).zeichen); if (m && !x.ext) console.error(`! ${f}: fehlende Zeichen ${m}`); }
  if (e.lizenz.startsWith('ITF')) console.error('! ITF FFL: Selbsthosten auf der Webseite erlaubt; Datei nicht umwandeln, nicht beschneiden, nicht in öffentliche Repos legen.');
  console.log(`/* ${e.name} · ${e.quelle} · ${e.lizenz} */\n` + css.join('\n') + (e.gross ? `\n/* gross: ${satz(e.gross)}${e.masse ? ` · steht Ä/Ö/Ü in Zeile 2+: line-height ab ${e.masse.zeile_umlautfrei}` : ''} */` : '') + (e.text ? `\n/* Text: ${e.text.schrift ? e.text.schrift + ' · ' : ''}${satz(e.text)} */` : '')); }

const HT = s => String(s).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]);
export async function zeig(namen, o) { const B = +(o.breite || 1600), karten = []; let css = '', i = 0;
  for (const roh of namen) { const n = roh.wer || roh, text = roh.text || o.text || 'Zürcher Käsküche «Süss & Größe»', [kopf, neben] = n.split('+').map(x => x.trim()), [nm, w] = kopf.split('@'), e = await finde(nm); if (!e) { console.error(`? ${nm}: nicht gefunden`); continue; }
    const g = { ...(e.gross || { gewicht: 600, zeile: 1.02, lauf: -.01 }) }; if (w) g.gewicht = +w; const eigen = 'K' + i++; for (const d of e.dateien) { const b = await datei(d.url); if (b) css += face(eigen, d, 'data:font/woff2;base64,' + b.toString('base64')); }
    let tf = eigen, tn = '', ts = e.text; if (neben || e.text?.schrift) { const [pn, pw] = (neben || e.text.schrift).split('@'), p = await finde(pn); if (!p) console.error(`? ${pn}: nicht gefunden`); else { if (neben) ts = { ...(p.text?.schrift ? {} : p.text), ...(pw && { gewicht: +pw }) }; tf = 'K' + i++; tn = ' + ' + p.name; for (const d of p.dateien.filter(d => d.stil === 'normal')) { const b = await datei(d.url); if (b) css += face(tf, d, 'data:font/woff2;base64,' + b.toString('base64')); } } }
    const vor = `font-family:${eigen};`; karten.push(`<section><header>${HT(e.name)}${HT(tn)}<i>${HT(e.lager || e.quelle)} · ${g.gewicht}${g.breite ? '/' + g.breite + '%' : ''} · Zeile ${g.zeile} · Lauf ${g.lauf}</i></header><h1 data-frei="${e.masse?.zeile_umlautfrei || 0}" style="${vor}${satz(g)}">${HT(text)}</h1><p style="font-family:${tf};${satz({ gewicht: 400, zeile: 1.5, ...ts })}">${HT(o.absatz || 'Übermässig schöne Größen, heisse Öfen und kühle Flächen: «Qualität» heisst, dass man sie auch bei 18 Pixeln noch gern liest.')} 0123456789 € &amp; ›‹</p></section>`); }
  if (!karten.length) throw new Error('Keine Schrift gefunden'); const dunkel = o.dunkel, sp = o.gross ? 1 : 2;
  const html = `<!doctype html><meta charset=utf-8><style>${css}*{margin:0;box-sizing:border-box}body{width:${B}px;background:${dunkel ? '#111' : '#fff'};color:${dunkel ? '#f4f4f2' : '#111'};display:grid;grid-template-columns:repeat(${sp},minmax(0,1fr));font-synthesis:none}section{padding:22px 28px 26px;border-bottom:1px solid #8884;border-right:1px solid #8884;overflow:hidden}header{font:600 13px/1.3 -apple-system,sans-serif;margin-bottom:16px;display:flex;justify-content:space-between;gap:12px}header i{font-weight:400;font-style:normal;opacity:.6}h1{font-size:40px;text-wrap:balance;padding:.12em 0 .06em}p{font-size:18px;margin-top:16px;max-width:62ch}</style>${karten.join('')}`;
  const { platz, starte } = await import('./browser.mjs'), frei = await platz(), br = await starte(); try { const s = await br.newPage({ viewport: { width: B, height: 900 }, deviceScaleFactor: +(o.schaerfe || 1) }); await s.setContent(html); await s.evaluate(async zl => { await Promise.all([...document.fonts].map(f => f.load().catch(() => 0))); await document.fonts.ready;
      for (const h of document.querySelectorAll('h1')) { let a = 20, b = 420; while (b - a > 1) { const m = (a + b) / 2; h.style.fontSize = m + 'px'; const r = document.createRange(); r.selectNodeContents(h); const zeilen = new Set([...r.getClientRects()].map(x => Math.round(x.top))).size; (h.scrollWidth > h.clientWidth + 1 || zeilen > zl) ? b = m : a = m; } h.style.fontSize = Math.floor(a) + 'px'; 
        const n = h.firstChild, r = document.createRange(), oben = i => { r.setStart(n, i); r.setEnd(n, i + 1); return r.getBoundingClientRect().top; }, kl = getComputedStyle(h).textTransform === 'uppercase' ? /[ÄÖÜäöü]/ : /[ÄÖÜ]/; let frei = '';
        if (+h.dataset.frei) for (let i = 0; i < n.length; i++) if (kl.test(n.data[i]) && oben(i) > oben(0) + 5) { h.style.lineHeight = h.dataset.frei; frei = ` · Umlaut in Folgezeile: Zeile ${h.dataset.frei}`; break; }
        h.previousElementSibling.lastChild.append(` · ${Math.floor(a)}px${frei}`); } }, +(o.zeilen || 2));
    const aus = o.aus || 'bogen.png'; await s.screenshot({ path: aus, fullPage: true }); console.log(`${karten.length} Schriften -> ${path.resolve(aus)}`); } finally { await br.close(); frei(); } }

async function pruefe(namen) { let schlecht = 0; for (const n of namen.length ? namen : daten().map(x => x.name)) { const e = await finde(n); if (!e) { console.log(`FEHLT ${n}`); schlecht++; continue; } const r = [];
    for (const d of e.dateien) { const a = await fetch(d.url, { method: 'HEAD' }), b = await datei(d.url); if (!a.ok || !b) { r.push(`${a.status} ${d.url}`); schlecht++; continue; } const l = lies(b), m = fehlt(l.zeichen); if (m) schlecht++; r.push(`${a.status} ${d.gewicht}${d.stil === 'italic' ? 'i' : ''} ${l.kb}kB${Object.keys(l.achsen).length ? ' ' + Object.entries(l.achsen).map(([k, v]) => k + v.join('–')).join(' ') : ''}${m ? ' FEHLT ' + m : ''}`); }
    console.log(`${e.name}: ${r.join(' | ')}`); } console.log(schlecht ? `${schlecht} Mängel` : 'alles in Ordnung'); process.exitCode = schlecht ? 1 : 0; }

// Auswahl statt Katalog: jedes Mal andere 14, Treffer zuerst, immer drei Grotesken, sonst höchstens zwei je Lager. Eine feste Reihenfolge führte dazu, dass fast jede Seite dieselbe Schrift bekam.
const STAMM = ['Familjen Grotesk', 'Pilcrow Rounded'];
function liste(w) { const alles = w.includes('alles'), q = w.join(' ').toLowerCase().split(/[\s,]+/).filter(x => x && x !== 'alles'); let letzte = '';
  try { letzte = fs.readFileSync(path.join(os.homedir(), '.cache', 'atelier', 'verlauf.jsonl'), 'utf8').trim().split('\n').slice(-6).join(' ').toLowerCase(); } catch {}
  const pkt = x => { const t = JSON.stringify([x.name, x.lager, x.wirkung, x.fuer]).toLowerCase(); return q.filter(y => t.includes(y)).length; }, benutzt = x => letzte.includes(x.name.toLowerCase());
  const l = daten().map(x => ({ x, p: pkt(x) - (benutzt(x) ? 5 : 0) - (STAMM.includes(x.name) && !q.some(y => x.name.toLowerCase().includes(y)) ? 3 : 0), z: Math.random() })).sort((a, b) => b.p - a.p || a.z - b.z), je = {}, aus = [];
  for (const e of l.filter(e => e.x.lager === 'Grotesk').slice(0, 3)) e.fest = 1; // ruhige Seiten brauchen immer eine schlichte Wahl
  l.sort((a, b) => (b.fest || 0) - (a.fest || 0) || b.p - a.p || a.z - b.z);
  for (const e of l) { if (!alles && (aus.length >= 14 || (je[e.x.lager] || 0) >= (e.fest ? 3 : 2))) continue; je[e.x.lager] = (je[e.x.lager] || 0) + 1; aus.push(e.x); }
  for (const x of aus) console.log(`${x.name} [${x.lager}] ${x.wirkung} Für: ${x.fuer}.${benutzt(x) ? ' ZULETZT BENUTZT' : ''}`);
  if (!alles) console.log(`(${aus.length} von ${l.length}, jedes Mal anders gemischt. Andere Wörter = andere Auswahl, «liste alles» = ganzer Bestand)`); }

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) { const [bef, ...r] = process.argv.slice(2), o = {}, w = []; for (let i = 0; i < r.length; i++) if (r[i].startsWith('--')) { const k = r[i].slice(2); o[k] = r[i + 1] && !r[i + 1].startsWith('--') ? r[++i] : true; } else w.push(r[i]); const namen = w.join(',').split(',').map(x => x.trim()).filter(Boolean);
  try { if (bef === 'hole' && namen.length) for (const n of new Set(namen.flatMap(x => x.split('+').map(y => y.trim())))) await hole(n, o); else if (bef === 'zeig' && namen.length) await zeig(namen, o); else if (bef === 'pruefe') await pruefe(namen);
    else if (bef === 'liste') liste(w);
    else console.log(fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').split('\n').slice(0, 5).join('\n')); } catch (e) { console.error('Fehler: ' + e.message); process.exitCode = 1; } }
