#!/usr/bin/env node
// Bringt Fotos auf eine gemeinsame Welt, stellt Motive frei, schneidet zu. Node + ffmpeg, Freistellen zusätzlich macOS 14+ (swiftc).
//
// 1) SERIE: mehrere Fotos auf eine Farb- und Helligkeitswelt bringen
//    node veredeln.mjs serie <ordner|dateien…> --aus <ordner> [--look film|warm|kalt|neutral|matt|nacht] [--ton "#hex"] [--staerke 0-1] [--korn 0-1] [--breite 2000]
//    film = leichte Filmkurve, Grün Richtung Oliv (Vorgabe) · neutral = nur angleichen · matt = angehobene Schatten, blass · nacht = Tag wird Nacht, warme Lichter bleiben
//    Dazu gestaltete Drucklooks: --look sw | duoton | raster | riso | stich, Farben mit --farbe "#dunkel,#hell" (riso: zwei Druckfarben; stich: Strichfarbe, Papier wird durchsichtig, Passepartout vorher mit schnitt wegschneiden)
//    Schreibt je Bild <name>.webp, nennt Randfarben (für nahtlose Übergänge zur Seite) und legt _bogen.jpg vorher/nachher ab: mit Read ansehen.
// 2) FREI: Motiv ohne Hintergrund, auf das Motiv zugeschnitten; <name>-kontrolle.jpg zeigt es auf Hell und Dunkel: mit Read ansehen
//    node veredeln.mjs frei <bild> --aus <datei.webp|png> [--schatten] [--breite 2400]
// 3) SCHNITT: Ausschnitt für Desktop oder Handy, webp unter 400 KB. Ohne --fokus wird die detailreichste Stelle gesucht.
//    node veredeln.mjs schnitt <bild> --aus <datei.webp|jpg> --form 16:10|4:5|9:16 [--fokus x,y] [--breite 2000]      (x,y von 0 bis 1, 0,0 = oben links)
import { spawn, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';

const LOOKS = ['film', 'warm', 'kalt', 'neutral', 'matt', 'nacht', 'sw', 'duoton', 'raster', 'riso', 'stich'];
const a = process.argv.slice(2), o = {}, frei = [];
for (let i = 0; i < a.length; i++) a[i] === '--schatten' ? o.schatten = true : a[i].startsWith('--') ? o[a[i].slice(2)] = a[++i] : frei.push(a[i]);
const ende = t => { console.error(t); process.exit(2); };
const hilfe = () => ende('Aufruf:\n' + fs.readFileSync(import.meta.filename, 'utf8').split('\n').filter(z => /^\/\/ {4}node/.test(z)).map(z => z.slice(3)).join('\n'));

// ---------- Lesen, Schreiben ----------
const lauf = (prog, args, ein) => new Promise((ja, nein) => { const p = spawn(prog, args), aus = []; let err = ''; p.stdout.on('data', d => aus.push(d)); p.stderr.on('data', d => err += d); p.stdin.on('error', () => {}); p.on('error', nein); p.on('close', c => c ? nein(new Error(err.trim().slice(-300))) : ja(Buffer.concat(aus))); p.stdin.end(ein); });
async function masse(d) { if (!fs.existsSync(d)) ende('Datei fehlt: ' + d); const [w, h] = (await lauf('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', d])).toString().trim().split('\n')[0].split('x').map(Number); return { w, h }; }
async function lies(d, { breite, form, fokus } = {}) {
  let { w, h } = await masse(d), x = 0, y = 0, cw = w, ch = h;
  if (form) { const [fa, fb] = form.split(/[:/x]/).map(Number), r = fa / fb; if (!r) ende('--form z. B. 16:9'); if (w / h > r) cw = Math.round(h * r); else ch = Math.round(w / r);
    const [fx, fy] = fokus ? fokus.split(',').map(Number) : await blickpunkt(d, cw / w, ch / h);
    x = Math.round(Math.max(0, Math.min(w - cw, fx * w - cw / 2))); y = Math.round(Math.max(0, Math.min(h - ch, fy * h - ch / 2))); }
  const W = Math.min(breite || 2400, cw), H = Math.round(ch * W / cw);
  const px = await lauf('ffmpeg', ['-loglevel', 'error', '-threads', '2', '-i', d, '-vf', `crop=${cw}:${ch}:${x}:${y},scale=${W}:${H}:flags=lanczos,format=rgb24`, '-frames:v', '1', '-f', 'rawvideo', 'pipe:1']);
  return { px, W, H, form: [x / w, y / h, cw / w, ch / h].map(v => +v.toFixed(3)) };
}
async function schreib(datei, px, W, H, alpha, guete = 84) {
  fs.mkdirSync(path.dirname(path.resolve(datei)), { recursive: true }); const ext = path.extname(datei).toLowerCase();
  if (alpha && !['.png', '.webp'].includes(ext)) ende('Transparenter Grund braucht .png oder .webp');
  if (ext === '.webp') try { // das Homebrew-ffmpeg kann kein WebP schreiben, cwebp schon (nimmt PAM über stdin)
    return await lauf('cwebp', ['-quiet', '-q', String(guete), '-m', '5', '-sharp_yuv', '-alpha_q', '95', '-o', datei, '--', '-'], Buffer.concat([Buffer.from(`P7\nWIDTH ${W}\nHEIGHT ${H}\nDEPTH ${alpha ? 4 : 3}\nMAXVAL 255\nTUPLTYPE ${alpha ? 'RGB_ALPHA' : 'RGB'}\nENDHDR\n`), px])); } catch (e) { if (e.code !== 'ENOENT') throw e; } // ohne cwebp: ffmpeg mit libwebp versuchen
  await lauf('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', alpha ? 'rgba' : 'rgb24', '-s', `${W}x${H}`, '-i', 'pipe:0', '-frames:v', '1', ...(ext === '.webp' ? ['-quality', String(guete), '-preset', 'photo'] : ext === '.png' ? ['-compression_level', '9', '-pred', 'mixed'] : ['-q:v', '2', '-pix_fmt', 'yuvj444p']), '-update', '1', datei], px).catch(e => ende(ext === '.webp' ? 'WebP nicht möglich: brew install webp' : e.message));
}
// Ohne --fokus: Ausschnitt mit den meisten scharfen, farbigen Einzelheiten, leichte Vorliebe für die Mitte
async function blickpunkt(d, bw, bh) {
  const N = 96, px = await lauf('ffmpeg', ['-loglevel', 'error', '-i', d, '-vf', `scale=${N}:${N}:flags=area,format=rgb24`, '-frames:v', '1', '-f', 'rawvideo', 'pipe:1']), e = new Float64Array(N * N);
  const l = i => .3 * px[i * 3] + .59 * px[i * 3 + 1] + .11 * px[i * 3 + 2];
  for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) { const i = y * N + x, s = Math.max(px[i * 3], px[i * 3 + 1], px[i * 3 + 2]) - Math.min(px[i * 3], px[i * 3 + 1], px[i * 3 + 2]); e[i] = Math.min(60, Math.abs(l(i + 1) - l(i - 1)) + Math.abs(l(i + N) - l(i - N))) * (1 + s / 160); }
  const w = Math.max(1, Math.round(bw * N)), h = Math.max(1, Math.round(bh * N)); let best = [-1, .5, .5];
  for (let y0 = 0; y0 <= N - h; y0 += 2) for (let x0 = 0; x0 <= N - w; x0 += 2) { let s = 0; for (let y = y0; y < y0 + h; y += 2) for (let x = x0; x < x0 + w; x += 2) s += e[y * N + x]; const cx = (x0 + w / 2) / N, cy = (y0 + h / 2) / N; s *= 1 - .35 * (Math.abs(cx - .5) + Math.abs(cy - .5)); if (s > best[0]) best = [s, cx, cy]; }
  return best.slice(1);
}

// ---------- Rechenhilfen ----------
const klemm = v => v < 0 ? 0 : v > 1 ? 1 : v, misch = (x, y, t) => x + (y - x) * t, glatt = (u, v, x) => { x = klemm((x - u) / (v - u)); return x * x * (3 - 2 * x); };
const hexzahl = h => { h = h.trim().replace('#', ''); if (h.length === 3) h = h.replace(/./g, '$&$&'); if (!/^[0-9a-f]{6}$/i.test(h)) ende('Farbe als #rrggbb angeben'); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255); };
const farben = vorgabe => (o.farbe ? o.farbe.split(',') : vorgabe).map(hexzahl);
const lin = c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4, gam = c => c <= .0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - .055;
const oklab = ([r, g, b]) => { r = lin(r); g = lin(g); b = lin(b); const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b); return [.2104542553 * l + .793617785 * m - .0040720468 * s, 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, .0259040371 * l + .7827717662 * m - .808675766 * s]; };
const ausLab = ([L, A, B]) => { const l = (L + .3963377774 * A + .2158037573 * B) ** 3, m = (L - .1055613458 * A - .0638541728 * B) ** 3, s = (L - .0894841775 * A - 1.291485548 * B) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s].map(v => gam(klemm(v))); };
// Kurve durch Stützpunkte (monoton, weich), als Tabelle mit 1024 Stufen
function kurve(p) { const t = new Float32Array(1025), n = p.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0])); m.push(d[0]); for (let i = 1; i < n - 1; i++) m.push(d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); m.push(d[n - 2]);
  for (let k = 0; k <= 1024; k++) { const x = k / 1024; let i = 0; while (i < n - 2 && x > p[i + 1][0]) i++; const b = p[i + 1][0] - p[i][0], u = (x - p[i][0]) / b, u2 = u * u, u3 = u2 * u; t[k] = klemm((2 * u3 - 3 * u2 + 1) * p[i][1] + (u3 - 2 * u2 + u) * b * m[i] + (-2 * u3 + 3 * u2) * p[i + 1][1] + (u3 - u2) * b * m[i + 1]); } return x => t[klemm(x) * 1024 | 0]; }
function zufall(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
// Filmkorn: weiches Rauschen (nicht pixelhart), Kachel 1024
let kachel; const KN = 1024;
function korn() { if (kachel) return kachel; const z = zufall(7), r = new Float32Array(KN * KN), g = new Float32Array(KN * KN); for (let i = 0; i < r.length; i++) r[i] = z() + z() + z() - 1.5; const at = (x, y) => r[(y & 1023) * KN + (x & 1023)];
  for (let y = 0; y < KN; y++) for (let x = 0; x < KN; x++) g[y * KN + x] = (at(x, y) * 2 + at(x + 1, y) + at(x - 1, y) + at(x, y + 1) + at(x, y - 1) + .5 * (at(x + 1, y + 1) + at(x - 1, y - 1))) / 3.1; return kachel = g; }
const kornwert = (g, x, y, f) => { const u = x * f, v = y * f, i = u | 0, j = v | 0, s = u - i, t = v - j, w = (p, q) => g[(q & 1023) * KN + (p & 1023)]; return (w(i, j) * (1 - s) + w(i + 1, j) * s) * (1 - t) + (w(i, j + 1) * (1 - s) + w(i + 1, j + 1) * s) * t; };
// Grosse Unschärfe über ein kleines Bild: f(i) liefert den Wert je Pixel; Rückgabe liest weich aus
function weich(W, H, f, raster, runden = 2) { const w = Math.max(2, Math.ceil(W / raster)), h = Math.max(2, Math.ceil(H / raster)); let k = new Float32Array(w * h), n = new Float32Array(w * h); const s = Math.max(1, raster >> 2);
  for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) { const j = (y / raster | 0) * w + (x / raster | 0); k[j] += f(y * W + x); n[j]++; } for (let i = 0; i < k.length; i++) k[i] /= n[i] || 1;
  for (let r = 0; r < runden; r++) { const q = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let u = 0, c = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; const g = (dx ? 1 : 2) * (dy ? 1 : 2); u += k[Y * w + X] * g; c += g; } q[y * w + x] = u / c; } k = q; }
  return (x, y) => { const u = Math.max(0, Math.min(w - 1.001, x / raster - .5)), v = Math.max(0, Math.min(h - 1.001, y / raster - .5)), i = u | 0, j = v | 0, s = u - i, t = v - j; return (k[j * w + i] * (1 - s) + k[j * w + i + 1] * s) * (1 - t) + (k[(j + 1) * w + i] * (1 - s) + k[(j + 1) * w + i + 1] * s) * t; }; }
function verteilung(px) { const z = new Float64Array(256); let n = 0; for (let i = 0; i < px.length; i += 21) { z[(.3 * px[i] + .59 * px[i + 1] + .11 * px[i + 2]) | 0]++; n++; } return p => { let s = 0; for (let v = 0; v < 256; v++) { s += z[v]; if (s >= p * n) return v / 255; } return 1; }; }

// ---------- Looks ----------
// Farbfilm: Kurve auf die Helligkeit, Farbe getrennt; Tönung für Schatten/Lichter als kleine Verschiebung [r,g,b]
const FILM = {
  neutral: { k: [[0, .008], [.25, .245], [.6, .612], [1, .99]], satt: .95, schatten: [0, 0, 0], licht: [0, 0, 0], gruen: .15, korn: 0, schein: 0 },
  film: { k: [[0, .025], [.1, .085], [.28, .255], [.55, .575], [.8, .815], [1, .965]], satt: .88, schatten: [-.006, .002, .010], licht: [.012, .004, -.014], gruen: .5, korn: .22, schein: .05 },
  warm: { k: [[0, .035], [.12, .11], [.35, .36], [.62, .67], [.85, .875], [1, .97]], satt: .84, schatten: [.020, .002, -.016], licht: [.030, .010, -.048], gruen: .8, korn: .22, schein: .1 },
  kalt: { k: [[0, .03], [.12, .095], [.35, .335], [.62, .65], [.85, .875], [1, .975]], satt: .7, schatten: [-.026, .000, .028], licht: [-.014, .004, .012], gruen: .3, korn: .2, schein: .04 },
  matt: { k: [[0, .13], [.15, .215], [.4, .45], [.7, .73], [1, .945]], satt: .56, schatten: [.004, .002, .010], licht: [.010, .004, -.012], gruen: .6, korn: .18, schein: .06 },
};
const PAPIER = [.957, .937, .898];
function film(b, f) {
  const { px, W, H } = b, aus = Buffer.allocUnsafe(W * H * 3), K = kurve(f.k), kn = (o.korn === undefined ? f.korn : +o.korn) * .15 * Math.min(1, .4 + W / 3000), g = korn(), kf = Math.max(.45, Math.min(1, 1500 / W));
  const licht = f.schein ? weich(W, H, i => { const l = (.3 * px[i * 3] + .59 * px[i * 3 + 1] + .11 * px[i * 3 + 2]) / 255; return l > .72 ? (l - .72) * 3.5 : 0; }, Math.max(8, W / 90 | 0)) : null;
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 3) {
    let R = px[i] / 255, G = px[i + 1] / 255, B = px[i + 2] / 255; const r0 = R, g0 = G, b0 = B, l = .3 * R + .59 * G + .11 * B, max = Math.max(R, G, B), min = Math.min(R, G, B), c = max - min;
    let l2 = K(l), satt = f.satt * (1 - .22 * glatt(.45, .9, c)); // Knallfarben stärker zähmen als blasse
    const skal = l > .001 ? misch(l2 / l, 1, .35) * satt : satt; R = l2 + (R - l) * skal; G = l2 + (G - l) * skal; B = l2 + (B - l) * skal;
    if (G > R && G > B && f.gruen) { const m = Math.min(1, (g0 - Math.max(r0, b0)) * 4) * f.gruen; R += .045 * m; G -= .028 * m; B -= .012 * m; } // Digitalgrün Richtung Oliv
    const ts = 1 - glatt(.05, .55, l2), tl = glatt(.42, .95, l2); R += f.schatten[0] * ts * 1.6 + f.licht[0] * tl; G += f.schatten[1] * ts * 1.6 + f.licht[1] * tl; B += f.schatten[2] * ts * 1.6 + f.licht[2] * tl;
    if (licht) { const h = licht(x, y) * f.schein; R += h * (1 - R) * 1.3; G += h * (1 - G) * .8; B += h * (1 - B) * .5; }
    const n = kn ? kornwert(g, x, y, kf) * kn * (.35 + 1.5 * l2 * (1 - l2) * 1.6) : 0;
    aus[i] = klemm(R + n) * 255 + .5; aus[i + 1] = klemm(G + n) * 255 + .5; aus[i + 2] = klemm(B + n) * 255 + .5;
  } return { px: aus, W, H };
}
function nacht(b) { // Tag wird Nacht: Belichtung runter, Schatten blau, warme Lichter bleiben und strahlen aus
  const { px, W, H } = b, aus = Buffer.allocUnsafe(W * H * 3), q = verteilung(px), mitte = q(.5), hoch = q(.985), dunkel = klemm((mitte - .1) / .4), kn = (o.korn === undefined ? .4 : +o.korn) * .13, g = korn(), kf = Math.max(.45, Math.min(1, 1500 / W)), gamma = 1 + .95 * dunkel, zug = misch(1, .62, dunkel);
  const warmlicht = i => { const R = px[i * 3] / 255, G = px[i * 3 + 1] / 255, B = px[i * 3 + 2] / 255; return glatt(hoch * .72, hoch, .4 * R + .5 * G + .1 * B) * klemm(.12 + (R - B) * 2.4); };
  const schein = weich(W, H, warmlicht, Math.max(8, W / 60 | 0), 3);
  for (let y = 0, i = 0, j = 0; y < H; y++) for (let x = 0; x < W; x++, i += 3, j++) {
    const R = px[i] / 255, G = px[i + 1] / 255, B = px[i + 2] / 255, l = .3 * R + .59 * G + .11 * B, w = warmlicht(j), l2 = (l ** gamma) * misch(zug, 1, w), f = l > .002 ? l2 / l : 0, kalt = (1 - w) * .62;
    let r = misch(R * f, l2 * .66, kalt), gr = misch(G * f, l2 * .92, kalt), bl = misch(B * f, l2 * 1.34, kalt); const s = schein(x, y);
    r += .012 + s * .30 * (1 - r); gr += .02 + s * .16 * (1 - gr); bl += .04 + s * .05 * (1 - bl); const n = kornwert(g, x, y, kf) * kn * (.3 + l2);
    aus[i] = klemm(r + n) * 255 + .5; aus[i + 1] = klemm(gr + n) * 255 + .5; aus[i + 2] = klemm(bl + n) * 255 + .5;
  } return { px: aus, W, H };
}
// Schwarzweiss-Auszug mit angeglichenem Tonwertumfang und etwas Tiefenzeichnung, 0..1
function grau(b, kontrast, tiefe = .35, mix = [.42, .46, .12]) {
  const { px, W, H } = b, l = new Float32Array(W * H), q = verteilung(px), u = q(.006), v = Math.max(u + .15, q(.994)), m = klemm((q(.5) - u) / (v - u)), gam = Math.max(.75, Math.min(1.35, Math.log(.46) / Math.log(Math.max(.08, Math.min(.92, m)))));
  for (let i = 0; i < l.length; i++) l[i] = klemm(((mix[0] * px[i * 3] + mix[1] * px[i * 3 + 1] + mix[2] * px[i * 3 + 2]) / 255 - u) / (v - u)) ** gam;
  const gr = weich(W, H, i => l[i], Math.max(6, W / 70 | 0)), K = kurve(kontrast); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) l[i] = K(l[i] + (l[i] - gr(x, y)) * tiefe); return l;
}
const S_KURVE = [[0, .015], [.18, .085], [.5, .51], [.8, .87], [1, .985]], S_SANFT = [[0, 0], [.2, .15], [.5, .5], [.8, .85], [1, 1]];
function einfarbig(b, dunkel, hell, k, kv, tiefe) { // Verlauf von dunkel nach hell, im Lab-Farbraum gemischt, damit die Mitte nicht matschig wird
  const { W, H } = b, l = grau(b, k, tiefe), A = oklab(dunkel), B = oklab(hell), t = []; for (let i = 0; i <= 512; i++) t.push(ausLab(A.map((v, j) => misch(v, B[j], i / 512))));
  const aus = Buffer.allocUnsafe(W * H * 3), g = korn(), kn = (o.korn === undefined ? kv : +o.korn) * .16, kf = Math.max(.45, Math.min(1, 1500 / W));
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const v = l[i], c = t[klemm(v + kornwert(g, x, y, kf) * kn * (.3 + 2.4 * v * (1 - v))) * 512 | 0]; aus[i * 3] = c[0] * 255 + .5; aus[i * 3 + 1] = c[1] * 255 + .5; aus[i * 3 + 2] = c[2] * 255 + .5; } return { px: aus, W, H };
}
// Druckraster: runde Punkte, zwei versetzte Gitter ergeben 45°, dazu wahlweise Drehung, Kanten geglättet. ton(x,y) = Deckung 0..1, Rückgabe Farbauftrag 0..1
function punkte(ton, zelle, winkel) { const c = Math.cos(winkel), s = Math.sin(winkel); return (x, y) => { const u = (x * c + y * s) / zelle, v = (-x * s + y * c) / zelle; let auf = 0;
  for (let k = 0; k < 2; k++) { const e = k ? .5 : 0, gu = Math.floor(u - e) + .5 + e, gv = Math.floor(v - e) + .5 + e, X = (gu * c - gv * s) * zelle, Y = (gu * s + gv * c) * zelle, t = klemm(ton(X, Y)); if (t < .012) continue; const r = Math.sqrt(t * .5 / Math.PI) * zelle * (1 + .22 * t * t), d = Math.hypot(x - X, y - Y); const z = klemm(r - d + .5); if (z > auf) auf = z; } return auf; }; }
function raster(b) {
  const { W, H } = b, [dk, pap] = farben(['#16130f', '#f4efe6']), l = grau(b, S_SANFT, .5), z = +o.punkt || Math.max(5, W / 210), ton = (x, y) => { const X = Math.max(0, Math.min(W - 1, x | 0)), Y = Math.max(0, Math.min(H - 1, y | 0)), r = z * .3 | 0; let s = 0, n = 0; for (let dy = -r; dy <= r; dy += Math.max(1, r)) for (let dx = -r; dx <= r; dx += Math.max(1, r)) { const p = Math.max(0, Math.min(H - 1, Y + dy)) * W + Math.max(0, Math.min(W - 1, X + dx)); s += l[p]; n++; } return 1 - s / n; }, P = punkte(ton, z * 1.414, 0), aus = Buffer.allocUnsafe(W * H * 3);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 3) { const t = P(x, y); for (let k = 0; k < 3; k++) aus[i + k] = misch(pap[k], dk[k], t) * 255 + .5; } return { px: aus, W, H };
}
function riso(b) { // zwei Druckfarben auf Papier, je eigenes Raster, leicht versetzt, Farbauftrag ungleichmässig
  const { px, W, H } = b, [f1, f2] = farben(['#1f4e8c', '#ff5f45']), l = grau(b, S_SANFT, .45), z = +o.punkt || Math.max(4, W / 340), versatz = W / 700, g = korn(), aus = Buffer.allocUnsafe(W * H * 3);
  const idx = (x, y) => Math.max(0, Math.min(H - 1, y | 0)) * W + Math.max(0, Math.min(W - 1, x | 0));
  const waerme = i => klemm(.5 + (px[i * 3] - px[i * 3 + 2]) / 255 * 1.5);
  const t1 = (x, y) => { const i = idx(x, y); return klemm((1 - l[i]) * 1.12 - .1 - .34 * waerme(i) * l[i]) ** 1.15; }, t2 = (x, y) => { const i = idx(x, y); return klemm((1 - l[i]) * .55 + (waerme(i) - .42) * .95) * klemm((1.02 - l[i]) * 2.6); };
  const P1 = punkte(t1, z * 1.414, 0), P2 = punkte(t2, z * 1.414, Math.PI / 12);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 3) { const k = kornwert(g, x, y, .6), a1 = P1(x, y) * klemm(.93 + k * .22), a2 = P2(x + versatz, y - versatz * .6) * klemm(.9 + kornwert(g, x + 300, y + 90, .6) * .25);
    for (let c = 0; c < 3; c++) aus[i + c] = klemm(PAPIER[c] * misch(1, f2[c], a2) * misch(1, f1[c], a1) + k * .008) * 255 + .5; } return { px: aus, W, H };
}
function stich(b) { // Archivblatt: Papier örtlich schätzen und abziehen, übrig bleibt der Strich in Wunschfarbe
  const { px, W, H } = b, [f] = farben(['#1a1714']), l = new Float32Array(W * H); for (let i = 0; i < l.length; i++) l[i] = (.3 * px[i * 3] + .59 * px[i * 3 + 1] + .11 * px[i * 3 + 2]) / 255;
  const R = Math.max(12, W / 40 | 0), w = Math.ceil(W / R), h = Math.ceil(H / R), p = new Float32Array(w * h); // hellste 15 % je Feld = Papier
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = []; for (let y = j * R; y < Math.min(H, (j + 1) * R); y += 2) for (let x = i * R; x < Math.min(W, (i + 1) * R); x += 2) v.push(l[y * W + x]); v.sort((x, y) => x - y); p[j * w + i] = v[v.length * .88 | 0] || 1; }
  const alle = Float32Array.from(p).sort(), norm = alle[alle.length * .7 | 0]; for (let i = 0; i < p.length; i++) p[i] = Math.max(p[i], norm * .8); // grosse dunkle Flächen nicht für Papier halten
  const pap = weich(W, H, i => p[((i / W | 0) / R | 0) * w + ((i % W) / R | 0)], R, 2), al = new Float32Array(W * H), hist = [];
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { al[i] = klemm(1 - l[i] / pap(x, y)); if (i % 37 === 0) hist.push(al[i]); } hist.sort((x, y) => x - y);
  const oben = Math.max(.3, hist[hist.length * .985 | 0] * .92), unten = Math.max(.07, Math.min(.16, oben * .18)), aus = Buffer.allocUnsafe(W * H * 4); let x0 = W, y0 = H, x1 = 0, y1 = 0; const zeile = new Uint32Array(H), spalte = new Uint32Array(W);
  for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const t = glatt(unten, oben, al[i]) ** .85; aus[i * 4] = f[0] * 255; aus[i * 4 + 1] = f[1] * 255; aus[i * 4 + 2] = f[2] * 255; aus[i * 4 + 3] = t * 255 + .5; if (t > .5) { zeile[y]++; spalte[x]++; } }
  for (let y = 0; y < H; y++) if (zeile[y] > W * .002) { y0 = Math.min(y0, y); y1 = y; } for (let x = 0; x < W; x++) if (spalte[x] > H * .002) { x0 = Math.min(x0, x); x1 = x; }
  if (o.form || x1 <= x0 || y1 <= y0) return { px: aus, W, H, alpha: true }; const r = W / 100 | 0; x0 = Math.max(0, x0 - r); y0 = Math.max(0, y0 - r); x1 = Math.min(W, x1 + r); y1 = Math.min(H, y1 + r); const N = x1 - x0, M = y1 - y0, z = Buffer.allocUnsafe(N * M * 4);
  for (let y = 0; y < M; y++) aus.copy(z, y * N * 4, ((y + y0) * W + x0) * 4, ((y + y0) * W + x1) * 4); return { px: z, W: N, H: M, alpha: true };
}
function anwenden(b, look) {
  let r; if (FILM[look]) r = film(b, FILM[look]); else if (look === 'nacht') r = nacht(b); else if (look === 'raster') r = raster(b); else if (look === 'riso') r = riso(b); else if (look === 'stich') r = stich(b);
  else if (look === 'sw') r = einfarbig(b, [.035, .034, .036], [.975, .97, .96], S_KURVE, .45, .45);
  else if (look === 'duoton') { const [d, h] = farben(['#1d2b4f', '#f3e4cf']); r = einfarbig(b, d, h || PAPIER, S_SANFT, .25, .35); }
  else ende(`Look «${look}» gibt es nicht. Möglich: ${LOOKS.join(', ')}`);
  if (r.alpha) return r;
  if (o.ton) { // Schatten und Mitten in Richtung der Seitenfarbe färben, Helligkeit bleibt
    const [, A, B] = oklab(hexzahl(o.ton)), T = []; for (let i = 0; i <= 255; i++) { const L = oklab([i / 255, i / 255, i / 255])[0], g = 1.1 * Math.min(1, L * 2.2) * (1 - .6 * glatt(.6, 1, L)); T.push(ausLab([L, A * g, B * g])); }
    for (let i = 0; i < r.px.length; i += 3) { const l = (.3 * r.px[i] + .59 * r.px[i + 1] + .11 * r.px[i + 2]) | 0, t = .34 * (1 - .55 * glatt(120, 245, l)); for (let c = 0; c < 3; c++) r.px[i + c] = misch(r.px[i + c], T[l][c] * 255, t) + .5; } }
  if (o.staerke !== undefined) { const s = klemm(+o.staerke); for (let i = 0; i < r.px.length; i++) r.px[i] = misch(b.px[i], r.px[i], s) + .5; }
  return r;
}

// ---------- Serie ----------
const hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
function raender({ px, W, H, alpha }) { if (alpha) return 'durchsichtig'; const d = Math.max(2, W / 40 | 0), m = (x0, y0, x1, y1) => { const s = [0, 0, 0]; let n = 0; for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) { const i = (y * W + x) * 3; for (let c = 0; c < 3; c++) s[c] += px[i + c]; n++; } return hex(s.map(v => v / n)); }; return `oben ${m(0, 0, W, d)} rechts ${m(W - d, 0, W, H)} unten ${m(0, H - d, W, H)} links ${m(0, 0, d, H)}`; }
function klein(b, tb, grund = [236, 236, 236]) { // für Bögen: Flächenmittel statt Pixelauswahl
  const th = Math.round(b.H * tb / b.W), aus = Buffer.alloc(tb * th * 3), k = b.alpha ? 4 : 3; for (let y = 0; y < th; y++) for (let x = 0; x < tb; x++) { const x0 = x * b.W / tb | 0, x1 = Math.max(x0 + 1, (x + 1) * b.W / tb | 0), y0 = y * b.H / th | 0, y1 = Math.max(y0 + 1, (y + 1) * b.H / th | 0); let s = [0, 0, 0], n = 0;
    for (let Y = y0; Y < y1; Y++) for (let X = x0; X < x1; X++) { const i = (Y * b.W + X) * k, t = b.alpha ? b.px[i + 3] / 255 : 1; for (let c = 0; c < 3; c++) s[c] += b.px[i + c] * t + grund[c] * (1 - t); n++; } for (let c = 0; c < 3; c++) aus[(y * tb + x) * 3 + c] = s[c] / n + .5; } return { px: aus, W: tb, H: th }; }
async function blatt(kacheln, spalten, datei, grund = 236) { const L = 10, tb = kacheln[0].W, zeilen = []; for (let i = 0; i < kacheln.length; i += spalten) zeilen.push(Math.max(...kacheln.slice(i, i + spalten).map(k => k.H))); const W = L + spalten * (tb + L), H = L + zeilen.reduce((s, z) => s + z + L, 0), B = Buffer.alloc(W * H * 3, grund);
  kacheln.forEach((k, n) => { const X = L + n % spalten * (tb + L), z = n / spalten | 0, Y = L + zeilen.slice(0, z).reduce((s, v) => s + v + L, 0); for (let y = 0; y < k.H; y++) k.px.copy(B, ((Y + y) * W + X) * 3, y * tb * 3, (y + 1) * tb * 3); }); await schreib(datei, B, W, H); }
async function serie(ein) { // gemeinsame Mitte finden, jedes Bild ein gutes Stück dorthin ziehen, dann derselbe Look
  if (!o.aus) hilfe(); const ziel = path.resolve(o.aus), look = o.look || 'film';
  const bilder = ein.flatMap(e => { if (!fs.existsSync(e)) ende('Fehlt: ' + e); return fs.statSync(e).isDirectory() ? fs.readdirSync(e).sort().filter(f => /\.(jpe?g|png|webp|avif)$/i.test(f) && !/^_|-kontrolle/.test(f)).map(f => path.join(e, f)) : [e]; }); if (!bilder.length) ende('Keine Bilder gefunden.');
  const alle = []; for (const d of bilder) { const b = await lies(d, { breite: 200 }), q = verteilung(b.px), s = [0, 0, 0]; let n = 0; // Farbstich nur aus blassen Flächen lesen, sonst zieht ein buntes Motiv alles mit
    for (let i = 0; i < b.px.length; i += 3) { const p = [b.px[i], b.px[i + 1], b.px[i + 2]], g = 1 / (12 + Math.max(...p) - Math.min(...p)); for (let c = 0; c < 3; c++) s[c] += p[c] * g; n += g; } const m = (s[0] + s[1] + s[2]) / 3; alle.push({ d, mitte: Math.max(.04, Math.min(.95, q(.5))), stich: s.map(v => v / m) }); }
  const med = f => { const v = alle.map(f).sort((x, y) => x - y); return v.length % 2 ? v[v.length >> 1] : (v[v.length / 2 - 1] + v[v.length / 2]) / 2; }, M = med(x => x.mitte), S = [0, 1, 2].map(k => med(x => x.stich[k])), tafel = [], einzeln = alle.length === 1;
  for (const x of alle) { const b = await lies(x.d, { breite: +o.breite || 2000 }); tafel.push(klein(b, 440)); const gam = Math.max(.7, Math.min(1.45, (Math.log(M) / Math.log(x.mitte)) ** .6)), zug = [0, 1, 2].map(k => Math.max(.86, Math.min(1.16, (S[k] / x.stich[k]) ** .6))), hz = Math.max(...zug);
    if (!einzeln) { const t = zug.map(z => Uint8Array.from({ length: 256 }, (_, i) => klemm((i / 255) ** gam * misch(z, z / hz, (i / 255) ** 3)) * 255 + .5)); for (let i = 0; i < b.px.length; i += 3) { b.px[i] = t[0][b.px[i]]; b.px[i + 1] = t[1][b.px[i + 1]]; b.px[i + 2] = t[2][b.px[i + 2]]; } }
    const r = anwenden(b, look), aus = path.join(ziel, path.basename(x.d).replace(/\.\w+$/, '.webp')); if (aus === path.resolve(x.d)) ende('--aus muss ein anderer Ordner sein.'); await schreib(aus, r.px, r.W, r.H, r.alpha); tafel.push(klein(r, 440)); console.log(`OK ${aus} (${r.W}x${r.H}, ${Math.round(fs.statSync(aus).size / 1024)} KB)  Rand: ${raender(r)}`); }
  const bg = path.join(ziel, '_bogen.jpg'); await blatt(tafel, alle.length > 2 ? 4 : 2, bg); console.log(`BOGEN ${bg}  <- mit Read ansehen (je Paar links vorher, rechts nachher)`);
}

// ---------- Freistellen ----------
function kasten(q, W, H, r) { // schneller Mittelwert im Quadrat, erst waagrecht, dann senkrecht
  const t = new Float32Array(W * H), z = new Float32Array(W * H); for (let y = 0; y < H; y++) { let s = 0, n = 0; const o = y * W; for (let x = 0; x < Math.min(W, r); x++) { s += q[o + x]; n++; } for (let x = 0; x < W; x++) { if (x + r < W) { s += q[o + x + r]; n++; } if (x - r - 1 >= 0) { s -= q[o + x - r - 1]; n--; } t[o + x] = s / n; } }
  const s = new Float64Array(W); let n = 0; for (let y = 0; y < Math.min(H, r); y++) { for (let x = 0; x < W; x++) s[x] += t[y * W + x]; n++; } for (let y = 0; y < H; y++) { if (y + r < H) { const o = (y + r) * W; for (let x = 0; x < W; x++) s[x] += t[o + x]; n++; } if (y - r - 1 >= 0) { const o = (y - r - 1) * W; for (let x = 0; x < W; x++) s[x] -= t[o + x]; n--; } const o = y * W; for (let x = 0; x < W; x++) z[o + x] = s[x] / n; } return z; }
async function freistellen(ein) {
  if (!o.aus) hilfe(); if (process.platform !== 'darwin') ende('Freistellen braucht macOS 14 oder neuer.'); const aus = path.resolve(o.aus); if (!/\.(webp|png)$/i.test(aus)) ende('--aus braucht .webp oder .png (Transparenz)');
  const { w, h } = await masse(ein), quelle = path.join(import.meta.dirname, 'freistellen.swift'), lager = path.join(os.homedir(), '.cache/atelier'), prog = path.join(lager, 'freistellen-' + createHash('sha1').update(fs.readFileSync(quelle)).digest('hex').slice(0, 8)); fs.mkdirSync(lager, { recursive: true });
  if (!fs.existsSync(prog)) try { execFileSync('swiftc', ['-O', quelle, '-o', prog], { stdio: 'pipe' }); } catch (e) { ende('swiftc fehlt oder schlägt fehl (xcode-select --install): ' + String(e.stderr || e.message).slice(0, 200)); }
  const box = fs.mkdtempSync(path.join(os.tmpdir(), 'atelier-frei-')); try {
    const W = Math.min(+o.breite || 2400, w), H = Math.round(h * W / w), zw = path.join(box, 'ein.png'), m = path.join(box, 'maske.png'); await lauf('ffmpeg', ['-loglevel', 'error', '-i', ein, '-vf', `scale=${W}:${H}:flags=lanczos`, '-frames:v', '1', '-compression_level', '1', zw]);
    let zahl; try { zahl = (await lauf(prog, [zw, m])).toString().trim(); } catch (e) { ende('Nicht freigestellt: ' + e.message + '. Bild mit klar getrenntem Motiv nehmen.'); }
    const px = (await lies(zw, { breite: W })).px, roh = await lauf('ffmpeg', ['-loglevel', 'error', '-i', m, '-vf', `scale=${W}:${H},format=gray`, '-frames:v', '1', '-f', 'rawvideo', 'pipe:1']), al = new Float32Array(W * H); let voll = 0, x0 = W, y0 = H, x1 = 0, y1 = 0;
    // Vision liefert eine grobe Maske mit Treppen: glätten, an die echten Bildkanten schmiegen (Guided Filter), dann auf rund 1 px Kante schärfen, leicht nach innen
    const I = new Float32Array(W * H), p = new Float32Array(W * H); for (let i = 0; i < p.length; i++) { p[i] = roh[i] / 255; I[i] = (.3 * px[i * 3] + .59 * px[i * 3 + 1] + .11 * px[i * 3 + 2]) / 255; }
    const r1 = Math.max(1, Math.round(W / 700)), g = kasten(kasten(kasten(p, W, H, r1), W, H, r1), W, H, r1), r2 = Math.max(2, Math.round(W / 260)), mal = (x, y) => x.map((v, i) => v * y[i]);
    const mI = kasten(I, W, H, r2), mp = kasten(g, W, H, r2), cII = kasten(mal(I, I), W, H, r2), cIp = kasten(mal(I, g), W, H, r2), A = new Float32Array(W * H), B0 = new Float32Array(W * H); for (let i = 0; i < A.length; i++) { A[i] = (cIp[i] - mI[i] * mp[i]) / (cII[i] - mI[i] * mI[i] + .0012); B0[i] = mp[i] - A[i] * mI[i]; }
    const mA = kasten(A, W, H, r2), mB = kasten(B0, W, H, r2); for (let i = 0; i < al.length; i++) { const f = mA[i] * I[i] + mB[i]; al[i] = glatt(.42, .74, misch(g[i], f, .7)); }
    const ra = Math.max(2, W / 700 | 0), v = Buffer.allocUnsafe(W * H * 4);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) { const t = al[i]; let r = px[i * 3], g = px[i * 3 + 1], b = px[i * 3 + 2];
      if (t > .003 && t < .985) { let R = 0, G = 0, B = 0, n = 0; for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const X = x + dx * ra, Y = y + dy * ra; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const j = Y * W + X; if (al[j] < .97) continue; const g0 = 1 / (1 + dx * dx + dy * dy); R += px[j * 3] * g0; G += px[j * 3 + 1] * g0; B += px[j * 3 + 2] * g0; n += g0; } if (n) { const s = (1 - t) * .9 + .1; r = misch(r, R / n, s); g = misch(g, G / n, s); b = misch(b, B / n, s); } }
      v[i * 4] = r; v[i * 4 + 1] = g; v[i * 4 + 2] = b; v[i * 4 + 3] = t * 255 + .5; if (t > .5) { voll++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
    if (voll < W * H * .004) ende('Motiv zu klein oder nicht erkannt. Anderes Bild wählen.');
    const r = 3; x0 = Math.max(0, x0 - r); y0 = Math.max(0, y0 - r); x1 = Math.min(W, x1 + 1 + r); y1 = Math.min(H, y1 + 1 + r); const N = x1 - x0, Mh = y1 - y0, kante = [x0 < 8 && 'links', x1 > W - 8 && 'rechts', y0 < 8 && 'oben', y1 > H - 8 && 'unten'].filter(Boolean);
    const pad = o.schatten ? Math.round(N * .09) : 0, WW = N + 2 * pad, HH = Mh + 2 * pad, z = Buffer.alloc(WW * HH * 4); for (let y = 0; y < Mh; y++) v.copy(z, ((y + pad) * WW + pad) * 4, ((y + y0) * W + x0) * 4, ((y + y0) * W + x1) * 4);
    if (o.schatten) { // weicher Schlagschatten nach unten, im Alphakanal, passt auf jede Farbe
      const f = Float32Array.from({ length: WW * HH }, (_, i) => z[i * 4 + 3] / 255), s = weich(WW, HH, i => f[i], Math.max(4, WW / 70 | 0), 3), dy = pad * .32; for (let y = 0, i = 0; y < HH; y++) for (let x = 0; x < WW; x++, i++) { const rand = Math.min(1, Math.min(x, y, WW - 1 - x, HH - 1 - y) / (pad * .5)), sh = klemm(s(x, Math.max(0, y - dy))) * .38 * rand, t = f[i], ges = t + sh * (1 - t); if (ges <= 0) continue; for (let c = 0; c < 3; c++) z[i * 4 + c] = (z[i * 4 + c] * t + 14 * sh * (1 - t)) / ges; z[i * 4 + 3] = ges * 255 + .5; } }
    await schreib(aus, z, WW, HH, true, 88); const bild = { px: z, W: WW, H: HH, alpha: true }, tb = Math.min(700, WW), kontrolle = aus.replace(/\.\w+$/, '-kontrolle.jpg'); await blatt([klein(bild, tb, [242, 236, 224]), klein(bild, tb, [24, 34, 32])], 2, kontrolle);
    // Hintergrund der Kacheln ist die Prüffarbe selbst: Säume fallen sofort auf
    console.log(`OK ${aus} (${WW}x${HH}, ${Math.round(fs.statSync(aus).size / 1024)} KB, ${zahl} Motiv${zahl === '1' ? '' : 'e'})${kante.length ? '\nAngeschnitten: ' + kante.join(', ') + ' – dort an den Seiten- oder Kastenrand setzen' : ''}\nKONTROLLE ${kontrolle}  <- mit Read ansehen`);
  } finally { fs.rmSync(box, { recursive: true, force: true }); }
}

// ---------- Schnitt ----------
async function schnitt(ein) {
  if (!o.aus || !o.form) hilfe(); const aus = path.resolve(o.aus); let b = await lies(ein, { breite: +o.breite || 2000, form: o.form, fokus: o.fokus }), q = 86;
  await schreib(aus, b.px, b.W, b.H, false, q); if (/\.webp$/i.test(aus)) while (fs.statSync(aus).size > 4e5 && q > 46) await schreib(aus, b.px, b.W, b.H, false, q -= 8);
  if (/\.webp$/i.test(aus) && fs.statSync(aus).size > 4e5) { b = await lies(ein, { breite: Math.round(b.W * .8), form: o.form, fokus: o.fokus }); await schreib(aus, b.px, b.W, b.H, false, 54); }
  console.log(`OK ${aus} (${b.W}x${b.H}, ${Math.round(fs.statSync(aus).size / 1024)} KB)  Ausschnitt ab ${b.form[0] * 100 | 0}% links, ${b.form[1] * 100 | 0}% oben, ${b.form[2] * 100 | 0}% breit, ${b.form[3] * 100 | 0}% hoch  Rand: ${raender(b)}${b.W < (+o.breite || 2000) * .6 ? '\nACHTUNG: Vorlage zu klein für diese Breite' : ''}`);
}
const [was, ...rest] = frei;
if (was === 'serie' && rest.length) await serie(rest); else if (was === 'frei' && rest[0]) await freistellen(rest[0]); else if (was === 'schnitt' && rest[0]) await schnitt(rest[0]); else hilfe();
