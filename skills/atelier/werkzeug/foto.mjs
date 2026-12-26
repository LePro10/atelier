#!/usr/bin/env node
// Echte, hochaufgelöste Fotos und Archivbilder finden und holen. Keine Schlüssel, keine npm-Pakete, braucht ffmpeg.
// node foto.mjs suche "<englische Begriffe>" [--anzahl 12] [--form quer|hoch|quadrat] [--art foto|archiv] [--farbe warm|kalt|dunkel|hell] [--lizenz frei] [--bogen <datei.jpg>]
// node foto.mjs hole <kennung> --aus <datei.jpg|webp|png> [--breite 2400]
import { spawn } from 'node:child_process'; import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { createHash } from 'node:crypto'; import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import zlib from 'node:zlib';

const UA = { 'user-agent': 'atelier-tool', 'aic-user-agent': 'atelier-tool' };
const LAGER = path.join(os.homedir(), '.cache/atelier/foto'); fs.mkdirSync(LAGER, { recursive: true });
const INDEX = path.resolve(import.meta.dirname, '../daten/unsplash-lite.jsonl.gz');
// Die offene Bildersuche im Web ist aus, bis man sie einschaltet (ATELIER_WEBSUCHE=1 oder leere Datei daten/websuche-an): Lizenz dort ungeklärt, nur für private Entwürfe
const WEBSUCHE = process.env.ATELIER_WEBSUCHE === '1' || fs.existsSync(path.resolve(import.meta.dirname, '../daten/websuche-an'));
const a = process.argv.slice(2), befehl = a.shift(), o = {}, frei = [];
for (let i = 0; i < a.length; i++) a[i].startsWith('--') ? o[a[i].slice(2)] = a[++i] : frei.push(a[i]);
const hilfe = () => { console.error('Aufruf:\n  node foto.mjs suche "<englische Begriffe>" [--anzahl 12] [--form quer|hoch|quadrat] [--art foto|archiv] [--farbe warm|kalt|dunkel|hell] [--lizenz frei]\n  node foto.mjs hole <kennung> --aus <datei.jpg|webp|png> [--breite 2400]'); process.exit(2); };

// ---------- Hilfen ----------
function schranke(n) { let frei = n; const warte = []; return async f => { if (!frei) await new Promise(r => warte.push(r)); else frei--; try { return await f(); } finally { warte.length ? warte.shift()() : frei++; } }; }
const laden = schranke(4), rechnen = schranke(2);
const hol = (url, zeit = 12000, opt = {}) => laden(async () => {
  const r = await fetch(url, { ...opt, headers: { ...UA, ...opt.headers }, signal: AbortSignal.any([AbortSignal.timeout(zeit), ...(opt.signal ? [opt.signal] : [])]) });
  if (!r.ok) { const e = new Error(`HTTP ${r.status}`); e.status = r.status; e.warte = +r.headers.get('retry-after') || +((await r.text().catch(() => '')).match(/available in (\d+) seconds/)?.[1]) || 0; throw e; }
  return r;
});
const json = async (url, signal, opt = {}) => (await hol(url, 12000, { ...opt, signal })).json();
const ffmpeg = (args, ein) => rechnen(() => new Promise((ja, nein) => {
  const p = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-threads', '2', ...args]), aus = []; let err = '';
  p.stdout.on('data', d => aus.push(d)); p.stderr.on('data', d => err += d); p.stdin.on('error', () => {}); p.on('error', nein);
  p.on('close', c => c ? nein(new Error(err.slice(-300))) : ja(Buffer.concat(aus))); p.stdin.end(ein);
}));
const ohneTags = s => String(s ?? '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&#0?39;|&#8217;|&rsquo;/g, '’').replace(/&quot;|&#822[01];/g, '"').replace(/&\w+;|&#\d+;/g, ' ').replace(/\s+/g, ' ').trim();
const kurz = (s, n) => { s = ohneTags(s); return s.length > n ? s.slice(0, n - 1) + '…' : s; };

// ---------- Sprache: Wortstamm und verwandte Wörter ----------
const FAMILIEN = `carpenter woodworker joiner carpentry woodworking joinery woodwork|planing woodworking carpentry shaving|workshop workbench garage craftsman atelier|studio atelier workspace|ramen noodle udon pho soba soup|bowl dish plate|oak timber plank lumber wood|wood wooden timber plank lumber|grain texture surface|nettle urtica weed herb|meadow grassland pasture field wildflower|alpine alps mountain|mountain peak summit alps|valley gorge canyon|morning sunrise dawn|evening sunset dusk twilight|lamp light lantern pendant chandelier lampshade|ceramic pottery clay porcelain stoneware|potter pottery ceramic|night dark midnight|dark black shadow moody|city urban downtown street skyline|rain rainy wet puddle raindrop umbrella|hand finger palm|craft handmade artisan craftsman handicraft|interior room indoor home decor|kitchen cooking stove|restaurant diner cafe bistro|cafe coffeehouse coffee|coffee espresso barista cappuccino|bakery bread baker pastry loaf|bread loaf sourdough baguette|wine vineyard winery grape|vineyard grape winery wine|beer brewery pub hops|tea teapot matcha|forest woodland tree wood|tree branch trunk|flower blossom bloom floral petal|leaf leaves foliage|garden gardening greenhouse|farm farmland agriculture barn|farmer agriculture farm harvest|sea ocean wave coast|beach shore coast sand|lake pond water|river stream creek|snow winter ice frost|fog mist haze foggy misty|cloud sky|star starry galaxy astronomy|building architecture facade|architecture building facade architectural|house home cottage cabin|cabin hut cottage chalet|stone rock granite|marble stone|concrete cement brutalist|metal steel iron|blacksmith forge anvil iron welding|leather tannery saddle|fabric textile cloth linen cotton|textile fabric weaving loom|sewing tailor seamstress stitching|tailor sewing suit|wool yarn knitting sheep|jewelry ring necklace gold jeweller|watch clock watchmaker|book library reading|office desk workspace|computer laptop|music instrument musician concert|guitar musician|bicycle bike cycling cyclist|car automobile vehicle|train railway railroad|ship boat sailing|boat sailboat canoe ship|horse equestrian pony|dog puppy|cat kitten|bird feather|bee honey beehive honeycomb|honey bee honeycomb beekeeper|beekeeper bee beehive honey|butterfly insect moth|fish fishing seafood|cheese dairy|vegetable produce market|fruit berry|apple orchard fruit|barber barbershop haircut|hairdresser hair salon haircut|yoga meditation stretching|climbing climber mountaineering bouldering|hiking hiker trail trekking|running runner jogging|dance dancer ballet|portrait face person|old vintage antique aged|vintage retro antique|minimal minimalist simple minimalism|chair furniture seat|furniture chair table sofa|table desk tabletop|knife blade cutting|tool hammer chisel|paper parchment|ink pen calligraphy|paint painting brush|fire flame campfire|smoke steam|candle candlelight|glass glassware|spice seasoning herb|chocolate cocoa|doctor medical hospital|child kid`
  .split('|').map(z => z.split(' '));
const STOPP = new Set('a an the of in on at with and or for to from by near over under while is are his her their some very photo picture image background'.split(' '));
const speicher = new Map();
function stamm(w) {
  let s = speicher.get(w); if (s) return s; s = w;
  if (s === 'planing' || s === 'ceiling' || s === 'evening') { speicher.set(w, s); return s; } if (s === 'leaves') s = 'leaf'; else if (s === 'knives') s = 'knife';
  if (s.length > 4 && s.endsWith('ies')) s = s.slice(0, -3) + 'y'; else if (/(ss|x|ch|sh)es$/.test(s)) s = s.slice(0, -2); else if (s.length > 3 && /[^su]s$/.test(s)) s = s.slice(0, -1);
  if (s.length > 5 && s.endsWith('ing')) s = s.slice(0, -3); else if (s.length > 4 && s.endsWith('ed') && !s.endsWith('eed')) s = s.slice(0, -2);
  if (s.length > 4 && /([bdgmnprt])\1$/.test(s)) s = s.slice(0, -1);
  if (s.length > 3 && s.endsWith('e')) s = s.slice(0, -1);
  speicher.set(w, s); return s;
}
const worte = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter(w => w.length > 1);
const stamme = s => worte(s).map(stamm);
function anfrage(text) {
  const begriffe = [...new Set(worte(text).filter(w => !STOPP.has(w)))];
  return { text: text.trim(), phrase: begriffe.map(stamm).join(' '), begriffe: begriffe.map(w => {
    const s = stamm(w), fam = new Set(); for (const f of FAMILIEN) if (stamm(f[0]) === s) f.slice(1).forEach(x => fam.add(stamm(x)));
    fam.delete(s); return { wort: w, s, fam, idf: 1 };
  }) };
}
// Wie gut passt ein Bild? felder: [[Text, Gewicht 0..1], …]; Ergebnis 0..1, seltene Suchwörter zählen mehr
function treffer(q, felder) {
  const summe = q.begriffe.reduce((n, b) => n + b.idf, 0) || 1, kern = Math.max(...q.begriffe.map(b => b.idf)); let punkte = 0, exakt = 0, kernFehlt = false;
  for (const b of q.begriffe) {
    let fehlt = 1, echt = false;
    for (const [menge, g] of felder) { if (menge.has(b.s)) { fehlt *= 1 - g; echt = true; } else for (const v of b.fam) if (menge.has(v)) { fehlt *= 1 - g * .5; break; } }
    if (b.idf === kern && fehlt === 1 && q.begriffe.length > 1) { if (q.begriffe.length === 2) return 0; kernFehlt = true; } // das seltenste Wort ist meist der Gegenstand
    if (echt) exakt += b.idf; punkte += b.idf * (1 - fehlt);
  }
  return (punkte / summe) * (.55 + .45 * exakt / summe) * (kernFehlt ? .6 : 1);
}

// ---------- Quellen ----------
// Jeder Fund: { k, titel, wer, quelle, lizenz, link, w, h, klein, gross, punkte, max }
const passtForm = (w, h) => { const r = w / h; return !o.form || !w || (o.form === 'quer' ? r > 1.15 : o.form === 'hoch' ? r < .87 : r > .8 && r < 1.25); };
const passtFarbe = ({ hell, warm }) => !o.farbe || (o.farbe === 'warm' ? warm > .07 : o.farbe === 'kalt' ? warm < -.015 : o.farbe === 'dunkel' ? hell < .3 : hell > .6);
const BURST = path.join(LAGER, 'burst.jsonl.gz');
async function burstIndex() { // öffentliche Sitemap von Shopify Burst (rund 24'000 Profi-Fotos mit Stichwörtern), 60 Tage gemerkt
  try { if (Date.now() - fs.statSync(BURST).mtimeMs < 5184e6) return; } catch { /* noch nicht da */ }
  const x = await (await hol('https://www.shopify.com/stock-photos/sitemap/photos.xml', 60000)).text(), gesehen = new Set(), z = [];
  for (const m of x.matchAll(/<image:loc>https:\/\/burst\.shopifycdn\.com\/photos\/([^.?<]+)\.jpg[^<]*<\/image:loc>\s*<image:title>([^<]*)<\/image:title>\s*<image:caption>([^<]*)/g)) if (!gesehen.has(m[1])) { gesehen.add(m[1]);
    z.push(JSON.stringify([m[1], m[1].replace(/-\d*$/, '').replace(/-/g, ' '), ohneTags((m[3].match(/also about: (.*)$/) || [])[1] || '').replace(/,? and /g, ', ').replace(/\.$/, '')])); }
  if (z.length > 1000) fs.writeFileSync(BURST, zlib.gzipSync(z.join('\n')));
}
let bestandGross = 0;
const zeilen = (datei, muster) => { if (!fs.existsSync(datei)) return []; const l = zlib.gunzipSync(fs.readFileSync(datei)).toString().split('\n'); bestandGross += l.length; return l.filter(z => muster.test(z)).map(z => JSON.parse(z)); };
function bestand(q) {
  // Rechner ist oft ausgelastet: erst grob filtern, nur Treffer in Wortstämme zerlegen
  const muster = new RegExp('[^a-z](' + [...new Set(q.begriffe.flatMap(b => [b.s, ...b.fam]))].map(w => w.slice(0, w.length > 4 ? -1 : undefined)).join('|') + ')', 'i');
  const docs = zeilen(INDEX, muster).map(d => {
    const w = d[6] ? d[6].split('|') : [], oft = new Set(), mal = new Set(); let ganz = 0;
    if (d[7]) for (const e of d[7].split('|')) { const [t, n = 1] = e.split(':'), st = stamme(t); for (const s of st) (+n > 2 ? oft : mal).add(s); if (st.length > 1 && st.join(' ') === q.phrase) ganz += +n; }
    return { d, ganz, felder: [[new Set(stamme(d[5])), .7], [new Set(w.slice(0, 8).flatMap(stamme)), .55], [new Set(w.slice(8).flatMap(stamme)), .3], [oft, .75], [mal, .35]] };
  });
  for (const b of zeilen(BURST, muster)) docs.push({ b, ganz: 0, felder: [[new Set(stamme(b[1])), .75], [new Set(stamme(b[2])), .55]] });
  for (const b of q.begriffe) { let n = 0; for (const x of docs) if (x.felder.some(f => f[0].has(b.s))) n++; b.idf = Math.log(1 + (bestandGross || 1) / (n + 4)); b.zahl = n; }
  const funde = [];
  for (const x of docs) {
    const t = treffer(q, x.felder); if (t < mindest(q)) continue;
    if (x.b) { const [id, titel] = x.b, u = `https://burst.shopifycdn.com/photos/${id}.jpg?format=pjpg&exif=0&iptc=0&width=`;
      funde.push({ k: 'b:' + id, titel, wer: 'Shopify Burst', quelle: 'Burst', lizenz: 'Burst-Lizenz (frei, auch kommerziell)', link: 'https://www.shopify.com/stock-photos/photos/' + id, w: 0, h: 0, klein: u + 640, gross: u + '{b}', treffer: t, punkte: t * .78 }); continue; }
    const d = x.d; if (Math.max(d[2], d[3]) < 2000 || !passtForm(d[2], d[3])) continue;
    if (o.farbe) { let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < d[8].length; i += 8) { const c = parseInt(d[8].slice(i, i + 6), 16), z = +d[8].slice(i + 6, i + 8) + 1; r += (c >> 16) * z; g += (c >> 8 & 255) * z; b += (c & 255) * z; n += z * 255; }
      if (n && !passtFarbe({ hell: (.3 * r + .59 * g + .11 * b) / n, warm: (r - b) / n })) continue; }
    // Güte: wie oft wirklich heruntergeladen, wie gut die Quote Download/Aufruf, von der Redaktion empfohlen
    const guete = Math.min(1, Math.log10(d[9] + 10) / 5) * .6 + Math.min(1, d[9] / (d[10] + 1) / .012) * .25 + d[11] * .15;
    funde.push({ k: 'u:' + d[0], titel: d[5].split(' / ')[0], wer: d[4], quelle: 'Unsplash', lizenz: 'Unsplash-Lizenz', link: 'https://unsplash.com/photos/' + d[0], w: d[2], h: d[3],
      klein: `https://images.unsplash.com/${d[1]}?w=640&q=70&fm=jpg`, gross: `https://images.unsplash.com/${d[1]}?w={b}&q=85&fm=jpg&fit=max`, treffer: t, punkte: Math.min(1, t + Math.min(.25, x.ganz * .05)) * (.55 + .45 * guete) });
  }
  return funde.sort((a, b) => b.punkte - a.punkte).slice(0, 90);
}
const eintrag = (q, x, titel, extra, vorrang) => ({ ...x, titel: ohneTags(titel), extra: String(extra || '').slice(0, 400), vorrang });
// Bewertet wird erst, wenn die Seltenheit der Wörter aus dem lokalen Bestand bekannt ist
function werten(q, f) {
  const t = treffer(q, [[new Set(stamme(f.titel)), .8], [new Set(stamme(f.extra)), .5]]); delete f.extra;
  return Object.assign(f, { treffer: t, punkte: f.web ? f.vorrang * (.72 + .28 * t) : f.bing ? f.vorrang * (t ? .55 + .45 * t : .3) : t * f.vorrang });
}
const bestandNebenher = q => new Promise(ja => { const w = new Worker(new URL(import.meta.url), { workerData: { q, o } }); w.once('message', ([idf, funde]) => { q.begriffe.forEach((b, i) => b.idf = idf[i]); ja(funde); }); w.once('error', e => { console.error('Index: ' + e.message); ja([]); }); });
const mindest = q => [.3, .3, .3, .25, .18][Math.min(4, q.begriffe.length)];
const engste = q => [...q.begriffe].sort((a, b) => b.idf - a.idf).slice(0, 2).map(b => b.wort).join(' ');
async function mitErsatz(q, f) { const r = await f(q.begriffe.map(b => b.wort).join(' ')); return r.length < 4 && q.begriffe.length > 2 ? [...r, ...await f(engste(q))] : r; }

// Websuche (Bing-Bilder): grösste Auswahl, Lizenz aber ungeklärt, darum nur für Demos und klar gekennzeichnet
const WASSERZEICHEN = /shutterstock|istockphoto|gettyimages|alamy|dreamstime|depositphotos|vecteezy|123rf|adobe|ftcdn|freepik|bigstock|canstock|fotolia|stocksy|pond5|envato|agefotostock|masterfile|picfair|pngtree|lovepik|pikbest|crushpixel|storyblocks|plus\.unsplash|walmartimages|superstock|sciencephoto|bridgeman|colourbox|photocase|westend61|offset\.com|eyeem|stockfresh|featurepics|imago|mauritius-images|plainpicture|age-fotostock|yayimages|rawpixel|stockcake|magnific|stock-photo|stockphoto|premium-photo|dissolve\.com|wirestock|pixtastock|motionarray|artlist|canva\.|tiktok|fbsbx|cdninstagram|lookaside|ytimg|pinimg|ebay|etsystatic|amazon|alicdn|aliexpress|alibaba|made-in-china|temu/i;
const KUENSTLICH = /\bai[- ](generat|image|art)|generative|midjourney|stable-?diffusion|openart|lexica|nightcafe|prompthunt|dreamina|\b(wallpaper|template|mockup|clipart|vector|psd)s?\b/i;
const EDEL = /images\.unsplash\.com|images\.pexels\.com|dezeen|archdaily|yatzer|kinfolk|openhouse-magazine|cerealmag|ignant|thisiscolossal|designboom|wallpaper\.com|monocle|nytimes|nyt\.com|newyorker|bonappetit|seriouseats|saveur|eater\.com|guim|guardian|natgeo|nationalgeographic|leibal|minimalissimo|sightunseen|remodelista|gardenista|dwell|estliving|architecturaldigest|vogue|cntraveler|condenast|wired|smithsonianmag|magnumphotos|aperture\.org|lensculture|behance|squarespace-cdn|cargo\.site|format\.com|cdn\.shopify|ctfassets|sanity\.io|prismic|wixstatic|webflow|the-?spruce|houseandgarden|livingetc|galeriemagazine|apartamento|frama|muuto/i;
const BILLIG = /alphacoders|wallpapercave|wallpaperflare|wallhere|wallpaperaccess|peakpx|pxfuel|pxhere|hdqwalls|getwallpapers|wallup|blogspot|quora|reddit|slideshare|scribd|wikihow|flickr|staticflickr|storage\.googleapis|pixabay|publicdomainpictures/i;
async function web(q, s, archiv) {
  const stimmung = { warm: ' warm light', kalt: ' blue', dunkel: ' dark', hell: ' bright' }[o.farbe] || '', form = { quer: '+filterui:aspect-wide', hoch: '+filterui:aspect-tall', quadrat: '+filterui:aspect-square' }[o.form] || '';
  const seite = t => hol(`https://www.bing.com/images/async?q=${encodeURIComponent(t)}&first=0&count=35&adlt=strict&qft=+filterui:imagesize-${archiv ? 'large' : 'wallpaper+filterui:photo-photo'}${form}`, 9000, { signal: s }).then(r => r.text());
  // Zweite Anfrage mit «pexels» bringt frei nutzbare Profi-Fotos nach vorn
  const seiten = await Promise.allSettled(archiv ? [seite(q.text + ' antique engraving illustration')] : [seite(q.text + stimmung), seite(q.text + stimmung + ' pexels')]), aus = [];
  if (seiten.every(x => x.status === 'rejected')) throw seiten[0].reason;
  const lesen = text => text.split(/class="iusc"/).slice(1).forEach((t, rang) => { let m; try { m = JSON.parse(t.match(/ m="(\{[^"]+\})"/)[1].replace(/&quot;/g, '"').replace(/&amp;/g, '&')); } catch { return; }
    const [, w = 0, h = 0] = (t.match(/(\d{3,5})\s*(?:&#215;|×|x)\s*(\d{3,5})/) || []).map(Number), alles = `${m.murl} ${m.purl} ${m.t}`, cdn = /^https:\/\/images\.(pexels|unsplash)\.com\//.exec(m.murl)?.[1];
    if (!/^https?:/.test(m.murl) || (cdn ? /premium|plus\./ : WASSERZEICHEN).test(cdn ? m.murl : alles) || (!archiv && !cdn && KUENSTLICH.test(alles)) || Math.max(w, h) < 1200) return;
    let host = '', datei = ''; try { host = new URL(m.purl).hostname.replace(/^www\./, ''); datei = decodeURIComponent(new URL(m.murl).pathname.split('/').pop()); } catch { /* egal */ }
    const k = 'x:' + createHash('sha1').update(m.murl.split('?')[0]).digest('hex').slice(0, 8), titel = ohneTags(m.t).replace(/ · Free Stock Photo.*| Photo · .*|^Free stock photo of |( Stock)? Photos,? Download The BEST.*|^[\d.,]+\+ |( Stock)?[ -](Photos?|Images|Bilder)\b.*(Download|Pexels).*| · 100% Free.*| Photos$|^[\d,]+\+ Best |^Photo of (an? )?/gi, '');
    if (cdn) aus.push(eintrag(q, { k, bing: true, wer: cdn === 'pexels' ? 'Pexels' : (m.t.match(/ by (.+?)(?: on Unsplash|$)/)?.[1] || 'Unsplash'), quelle: cdn === 'pexels' ? 'Pexels' : 'Unsplash', lizenz: cdn === 'pexels' ? 'Pexels-Lizenz (frei, auch kommerziell)' : 'Unsplash-Lizenz', link: m.purl, w, h, klein: m.turl, gross: m.murl.split('?')[0] + (cdn === 'pexels' ? '?auto=compress&cs=tinysrgb&w={b}' : '?w={b}&q=85&fm=jpg&fit=max') }, titel, datei, .98 - rang * .006));
    else aus.push(eintrag(q, { k, wer: host, quelle: 'Web', web: true, lizenz: 'Lizenz ungeklärt, nur Demo', link: m.purl, w, h, klein: m.turl, gross: m.murl }, titel, datei,
      (archiv ? .55 : .8 - rang * .006) * (EDEL.test(alles) ? 1.18 : BILLIG.test(alles) ? .7 : 1) * (Math.max(w, h) < 1800 ? .72 : 1))); });
  seiten.forEach(x => lesen(x.value || ''));
  if (aus.length < 14 && q.begriffe.length > 2 && !archiv) for (const x of await Promise.allSettled([seite(engste(q) + stimmung + ' pexels'), seite(q.begriffe.slice(0, 3).map(b => b.wort).join(' ') + stimmung + ' magazine')])) lesen(x.value || ''); // lange Anfragen liefern fast nur Bildagenturen
  return aus;
}
async function commons(q, s, archiv) {
  const zusatz = archiv ? ' (engraving OR lithograph OR woodcut OR illustration OR etching OR drawing) filew:>1800 filemime:image/jpeg' : ' incategory:"Quality images|Featured pictures on Wikimedia Commons" filew:>2399 filemime:image/jpeg';
  return mitErsatz(q, async t => {
    const u = 'https://commons.wikimedia.org/w/api.php?' + new URLSearchParams({ action: 'query', format: 'json', generator: 'search', gsrnamespace: 6, gsrlimit: 20, gsrsearch: t + zusatz, prop: 'imageinfo|categories', cllimit: 500, clcategories: 'Category:Featured pictures on Wikimedia Commons', iiprop: 'url|size|extmetadata', iiurlwidth: 960, iiextmetadatafilter: 'Artist|LicenseShortName|ImageDescription|Categories' });
    let j = {}; for (let i = 0; i < 3; i++) { j = await json(u, s); if (!/busy/.test(j.error?.code || '')) break; await new Promise(r => setTimeout(r, 1200)); }
    if (j.error) throw new Error('überlastet');
    return Object.values(j.query?.pages || {}).filter(p => p.imageinfo).map(p => { const i = p.imageinfo[0], m = i.extmetadata || {}, spitze = !!p.categories;
      return eintrag(q, { k: 'c:' + p.pageid, wer: kurz(m.Artist?.value || 'unbekannt', 60), quelle: spitze ? 'Commons (exzellent)' : 'Commons', lizenz: ohneTags(m.LicenseShortName?.value), link: i.descriptionurl, w: i.width, h: i.height, klein: i.thumburl, gross: i.url },
        p.title.replace(/^File:|\.\w+$/g, ''), kurz(m.ImageDescription?.value || '', 300) + ' ' + (m.Categories?.value || ''), archiv ? .8 : spitze ? .92 : .72); });
  });
}
const seite = (kuerzel, name, lizenz, basis, muster, vorrang) => (q, s) => mitErsatz(q, async t => { const html = await (await hol(basis + '/?s=' + encodeURIComponent(t), 12000, { signal: s })).text();
  return [...html.matchAll(muster)].slice(0, 15).map(m => { const { link, titel, bild, w, h } = m.groups;
    return eintrag(q, { k: kuerzel + ':' + link.split('/').filter(Boolean).pop(), wer: name, quelle: name, lizenz, link, w: +w * 10, h: +h * 10, ca: true, klein: `${bild}-${w}x${h}.jpg`, gross: bild + '.jpg' }, titel, bild.split('/').pop().replace(/-/g, ' '), vorrang); }); });
const isorepublic = seite('i', 'ISO Republic', 'ISO-Republic-Lizenz (frei, auch kommerziell)', 'https://isorepublic.com', /<a href="(?<link>https:\/\/isorepublic\.com\/photo\/[^"]+)" title="(?<titel>[^"]+)"[\s\S]*?(?<bild>https:\/\/isorepublic\.com\/wp-content\/uploads\/[^"]+?)-(?<w>\d+)x(?<h>\d+)\.jpg/g, .72);
async function wordpress(q, s) {
  return mitErsatz(q, async t => (await json('https://wordpress.org/photos/wp-json/wp/v2/photos?per_page=12&orderby=relevance&search=' + encodeURIComponent(t), s)).filter(p => p['photo-thumbnail-url']).map(p => { const m = p['photo-thumbnail-url'].match(/^(.*)-(\d+)x(\d+)(\.\w+)$/); if (!m) return null;
    return eintrag(q, { k: 'p:' + p.id, wer: 'WordPress-Fotoverzeichnis', quelle: 'WordPress Photos', lizenz: 'CC0', link: p.link, w: +m[2] * 12, h: +m[3] * 12, ca: true, klein: `${m[1]}-${+m[2] > +m[3] ? '1024x' + Math.round(1024 * m[3] / m[2]) : Math.round(1024 * m[2] / m[3]) + 'x1024'}${m[4]}`, klein2: m[0], gross: m[1] + m[4] },
      ohneTags(p.content?.rendered || p.title?.rendered), (p.class_list || []).filter(c => /tag-/.test(c)).join(' ').replace(/photo_tag-/g, ''), .45); }).filter(Boolean));
}
// Pexels: offizielle Schnittstelle, sobald ein kostenloser Schlüssel in PEXELS_API_KEY steht (pexels.com/api); dann entfällt die Websuche
async function pexels(q, s) {
  const j = await json('https://api.pexels.com/v1/search?' + new URLSearchParams({ query: q.begriffe.map(b => b.wort).join(' '), per_page: 40, ...(o.form ? { orientation: { quer: 'landscape', hoch: 'portrait', quadrat: 'square' }[o.form] } : {}) }), s, { headers: { Authorization: process.env.PEXELS_API_KEY } });
  return j.photos.map((f, i) => eintrag(q, { k: 'p:' + f.id, wer: f.photographer, quelle: 'Pexels', lizenz: 'Pexels-Lizenz (frei, auch kommerziell)', link: f.url, w: f.width, h: f.height, klein: `${f.src.original}?auto=compress&cs=tinysrgb&w=640`, gross: `${f.src.original}?auto=compress&cs=tinysrgb&w={b}`, bing: true }, f.alt || '', '', .95 - i * .006));
}
async function openverse(q, s, archiv) {
  // Ohne Anmeldung gibt es nur ein kleines Tageskontingent: genau EIN Aufruf je Suche
  const quellen = archiv ? 'smithsonian_national_museum_of_natural_history,smithsonian_libraries,smithsonian_cooper_hewitt_museum,brooklynmuseum,smk,rawpixel' : 'nappy,stocksnap,rawpixel,smithsonian_gardens';
  const j = await json('https://api.openverse.org/v1/images/?' + new URLSearchParams({ q: q.begriffe.map(b => b.wort).join(' '), page_size: 20, source: quellen, license: 'cc0,pdm,by,by-sa' }), s);
  return (j.results || []).map(r => { const klein = /stocksnap|rawpixel/.test(r.source) ? 960 : 0;
    return eintrag(q, { k: 'o:' + r.id, wer: r.creator || 'unbekannt', quelle: 'Openverse/' + r.source, lizenz: /cc0|pdm/.test(r.license) ? 'CC0/gemeinfrei' : 'CC ' + r.license.toUpperCase() + ' ' + (r.license_version || ''), link: r.foreign_landing_url, w: r.width, h: r.height, max: klein, klein: klein ? r.url : r.thumbnail, gross: r.url }, r.title || '', (r.tags || []).map(t => t.name).join(' '), klein ? .42 : .65); });
}
async function nasa(q, s) {
  const j = await json('https://images-api.nasa.gov/search?media_type=image&page_size=20&q=' + encodeURIComponent(q.text), s);
  return j.collection.items.filter(i => i.links?.[0]).map(i => { const d = i.data[0], gr = i.links.find(l => l.rel === 'canonical') || i.links[0];
    return eintrag(q, { k: 'n:' + d.nasa_id, wer: d.photographer || d.center || 'NASA', quelle: 'NASA', lizenz: 'gemeinfrei (NASA nennen, kein Logo)', link: 'https://images.nasa.gov/details/' + encodeURIComponent(d.nasa_id), w: gr.width || 0, h: gr.height || 0, klein: (i.links.find(l => /~(small|medium)\./.test(l.href)) || i.links[0]).href.replace('http:', 'https:'), gross: (i.links.find(l => /~orig\.jpe?g$/i.test(l.href)) || i.links.find(l => /~(large|medium)\./.test(l.href)) || gr).href.replace('http:', 'https:') }, d.title, (d.keywords || []).join(' '), .8); });
}
async function met(q, s) {
  const j = await json('https://collectionapi.metmuseum.org/public/collection/v1.1/search?hasImages=true&limit=14&offset=0&q=' + encodeURIComponent(q.text), s);
  const d = await Promise.all((j.objectIDs || []).slice(0, 14).map(id => json('https://collectionapi.metmuseum.org/public/collection/v1/objects/' + id, s).catch(() => null)));
  return d.filter(x => x?.isPublicDomain && x.primaryImage).map(x => eintrag(q, { k: 'm:' + x.objectID, wer: x.artistDisplayName || x.culture || 'unbekannt', quelle: 'Met Museum', lizenz: 'CC0', link: x.objectURL, w: 0, h: 0, klein: x.primaryImageSmall || x.primaryImage, gross: x.primaryImage }, `${x.title}${x.objectDate ? ', ' + x.objectDate : ''}`, [x.objectName, x.classification, x.medium, ...(x.tags || []).map(t => t.term)].join(' '), 1));
}
async function artic(q, s) {
  const j = await json('https://api.artic.edu/api/v1/artworks/search', s, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ q: q.text, query: { term: { is_public_domain: true } }, fields: ['id', 'title', 'image_id', 'artist_title', 'date_display', 'thumbnail', 'term_titles', 'subject_titles', 'medium_display'], limit: 20 }) });
  return j.data.filter(x => x.image_id).map(x => eintrag(q, { k: 'a:' + x.id, wer: x.artist_title || 'unbekannt', quelle: 'Art Institute Chicago', lizenz: 'CC0', link: 'https://www.artic.edu/artworks/' + x.id, w: x.thumbnail?.width, h: x.thumbnail?.height, max: 1686, klein: `https://www.artic.edu/iiif/2/${x.image_id}/full/600,/0/default.jpg`, gross: `https://www.artic.edu/iiif/2/${x.image_id}/full/{b}, /0/default.jpg`.replace(' ', '') }, `${x.title}${x.date_display ? ', ' + x.date_display : ''}`, [...(x.term_titles || []), ...(x.subject_titles || []), x.thumbnail?.alt_text, x.medium_display].join(' '), 1));
}
async function cleveland(q, s) {
  const j = await json('https://openaccess-api.clevelandart.org/api/artworks/?cc0=1&has_image=1&limit=15&q=' + encodeURIComponent(q.text), s);
  return j.data.filter(x => x.images?.web).map(x => eintrag(q, { k: 'k:' + x.id, wer: x.creators?.[0]?.description || x.culture?.[0] || 'unbekannt', quelle: 'Cleveland Museum', lizenz: 'CC0', link: x.url, w: +(x.images.print || x.images.web).width, h: +(x.images.print || x.images.web).height, klein: x.images.web.url, gross: (x.images.print || x.images.web).url }, `${x.title}, ${x.creation_date}`, [x.type, x.technique, kurz(x.description || '', 200)].join(' '), 1));
}
async function wellcome(q, s) {
  const j = await json('https://api.wellcomecollection.org/catalogue/v2/images?pageSize=20&include=source.contributors&query=' + encodeURIComponent(q.text), s);
  return j.results.filter(x => /^(pdm|cc-0|cc-by)$/.test(x.locations[0]?.license?.id)).map(x => { const l = x.locations[0], b = l.url.replace('/info.json', ''), r = x.aspectRatio || 1;
    return eintrag(q, { k: 'w:' + x.id, wer: x.source.contributors?.[0]?.agent.label || l.credit || 'unbekannt', quelle: 'Wellcome Collection', lizenz: l.license.id === 'cc-by' ? 'CC BY 4.0' : 'gemeinfrei', link: 'https://wellcomecollection.org/works/' + x.source.id, w: Math.round(3000 * Math.min(1, r)), h: Math.round(3000 / Math.max(1, r)), ca: true, klein: b + '/full/640,/0/default.jpg', gross: b + '/full/{b},/0/default.jpg' }, x.source.title, '', 1); });
}
async function rijks(q, s) {
  const ld = u => json(u, s, { headers: { accept: 'application/ld+json' } }), such = f => ld(`https://data.rijksmuseum.nl/search/collection?imageAvailable=true&${f}=${encodeURIComponent(engste(q))}`);
  let l = (await such('title')).orderedItems || []; if (l.length < 4) l = [...l, ...((await such('description')).orderedItems || [])];
  return (await Promise.all(l.slice(0, 6).map(async ({ id }) => { try {
    const x = await ld(id), v = await ld(x.shows[0].id); if (!/creativecommons\.org\/publicdomain/.test(JSON.stringify(v))) return null;
    const d = await ld(v.digitally_shown_by[0].id), b = d.access_point[0].id.replace('/full/max/0/default.jpg', '');
    const namen = (x.identified_by || []).filter(n => n.type === 'Name').map(n => [n.content].flat()[0]), wer = JSON.stringify(x.produced_by || {}).match(/"notation":\[\{"@language":"en","@value":"([^"]+)"/)?.[1];
    return eintrag(q, { k: 'r:' + id.split('/').pop(), wer: wer || 'unbekannt', quelle: 'Rijksmuseum', lizenz: 'gemeinfrei', link: id, w: 0, h: 0, klein: b + '/full/640,/0/default.jpg', gross: b + '/full/{b},/0/default.jpg' }, namen[1] || namen[0] || 'ohne Titel', namen.join(' ') + ' ' + engste(q), .9);
  } catch { return null; } }))).filter(Boolean);
}

// ---------- Vorschau: laden, beurteilen, Bogen bauen ----------
const TB = 440, HB = 684; // Vorschaubreite, grösste Höhe
function jpegMasse(b) { if (b[0] !== 0xff || b[1] !== 0xd8) return null; for (let i = 2; i < b.length - 9;) { if (b[i] !== 0xff) { i++; continue; } const m = b[i + 1]; if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; if (m === 0xff || (m >= 0xd0 && m <= 0xd8)) { i += m === 0xff ? 1 : 2; continue; } i += 2 + b.readUInt16BE(i + 2); } return null; }
const FILTER = `crop=iw:'min(ih,floor(iw*1.55))',scale=${TB}:-2:flags=bicubic,pad=${TB}:${HB}:0:0:black,setsar=1,format=rgb24`, RAHMEN = TB * HB * 3;
async function vorschauen(liste) { // Bilder laden (4 gleichzeitig), dann alle in EINEM ffmpeg-Lauf entpacken
  const da = (await Promise.all(liste.map(async f => { for (const u of [f.klein, f.klein2].filter(Boolean)) try { const roh = Buffer.from(await (await hol(u, 5000)).arrayBuffer()), m = jpegMasse(roh); if (m || roh.length > 3000) return { f, roh, m }; } catch { /* nächste Adresse */ } return null; }))).filter(Boolean);
  const jpg = da.filter(x => x.m), rest = da.filter(x => !x.m); let roh = Buffer.alloc(0);
  if (jpg.length) roh = await ffmpeg(['-f', 'image2pipe', '-c:v', 'mjpeg', '-i', 'pipe:0', '-vf', FILTER, '-fps_mode', 'passthrough', '-f', 'rawvideo', 'pipe:1'], Buffer.concat(jpg.map(x => x.roh))).catch(() => roh);
  if (roh.length === jpg.length * RAHMEN) jpg.forEach((x, i) => x.px = roh.subarray(i * RAHMEN, (i + 1) * RAHMEN)); else rest.push(...jpg); // Zählung stimmt nicht: einzeln
  await Promise.all(rest.map(async x => { try { x.px = await ffmpeg(['-i', 'pipe:0', '-vf', FILTER, '-frames:v', '1', '-f', 'rawvideo', 'pipe:1'], x.roh); if (x.px.length !== RAHMEN) x.px = null; } catch { /* unlesbar */ } }));
  return da.filter(x => x.px).map(({ f, m, px }) => { let h = HB; if (m) h = Math.min(HB, Math.round(TB * Math.min(m[1], Math.floor(m[0] * 1.55)) / m[0]) - 2); else while (h > 40 && px.subarray((h - 1) * TB * 3, h * TB * 3).every(v => v < 3)) h--; return beurteile(f, px, h, m ? m[0] / m[1] : TB / h); });
}
function beurteile(f, px, h, r) {
  let s = 0, s2 = 0, warm = 0, kante = 0, n = 0; const klein = new Float64Array(72), zahl = new Float64Array(72);
  for (let y = 0; y < h - 1; y += 3) for (let x = 0; x < TB - 1; x += 3) { const i = (y * TB + x) * 3, l = (.3 * px[i] + .59 * px[i + 1] + .11 * px[i + 2]) / 255, re = (.3 * px[i + 3] + .59 * px[i + 4] + .11 * px[i + 5]) / 255;
    s += l; s2 += l * l; warm += (px[i] - px[i + 2]) / 255; kante += Math.abs(l - re); n++; const z = Math.floor(y / h * 8) * 9 + Math.floor(x / TB * 9); klein[z] += l; zahl[z]++; }
  const hell = s / n; let hash = 0n;
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) hash = hash << 1n | (klein[y * 9 + x] / zahl[y * 9 + x] > klein[y * 9 + x + 1] / zahl[y * 9 + x + 1] ? 1n : 0n);
  let rand = 0, weiss = 0; for (let y = 4; y < h - 4; y += 6) for (const x of [6, TB - 7]) { const i = (y * TB + x) * 3; rand++; if (Math.min(px[i], px[i + 1], px[i + 2]) > 243) weiss++; }
  return Object.assign(f, { px, bh: h, packshot: weiss / rand > .8, seite: r, hell, kontrast: Math.sqrt(s2 / n - hell * hell), warm: warm / n, kante: kante / n, hash });
}
const abstand = (x, y) => { let d = x ^ y, n = 0; while (d) { n += Number(d & 1n); d >>= 1n; } return n; };
const ZIFFER = ['0E11131519110E', '040C040404040E', '0E11010204081F', '1F02040201110E', '02060A121F0202', '1F101E0101110E', '0608101E11110E', '1F010204080808', '0E11110E11110E', '0E11110F01020C'].map(s => s.match(/../g).map(b => parseInt(b, 16)));
async function bogen(liste, ab, datei) {
  const L = 12; let bestes; // Spaltenzahl so wählen, dass der Bogen möglichst quadratisch wird
  for (const sp of [2, 3, 4]) { const hoch = Array(sp).fill(L), ort = liste.map(f => { const c = hoch.indexOf(Math.min(...hoch)), bh = f.bh, y = hoch[c]; hoch[c] += bh + L; return [L + c * (TB + L), y, bh]; });
    const W = L + sp * (TB + L), H = Math.max(...hoch), mass = Math.abs(Math.log(W / H)); if (!bestes || mass < bestes.mass) bestes = { W, H: H + H % 2, ort, mass }; }
  const { W, H, ort } = bestes, B = Buffer.alloc(W * H * 3, 236);
  liste.forEach((f, n) => { const [X, Y, bh] = ort[n];
    for (let y = 0; y < bh; y++) f.px.copy(B, ((Y + y) * W + X) * 3, y * TB * 3, (y + 1) * TB * 3);
    const zahl = String(ab + n), G = 6, kb = zahl.length * 6 * G + G * 2 - G, kh = 9 * G;
    for (let y = 0; y < kh; y++) for (let x = 0; x < kb; x++) { const gx = Math.floor(x / G) - 1, gy = Math.floor(y / G) - 1, z = Math.floor(gx / 6), an = gx >= 0 && gy >= 0 && gy < 7 && z < zahl.length && gx % 6 < 5 && (ZIFFER[+zahl[z]][gy] >> (4 - gx % 6) & 1); B.fill(an ? 255 : 14, ((Y + y) * W + X + x) * 3, ((Y + y) * W + X + x) * 3 + 3); } });
  await ffmpeg(['-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', `${W}x${H}`, '-i', 'pipe:0', '-frames:v', '1', '-q:v', '3', '-update', '1', datei], B);
}

async function suche(text) {
  const anzahl = Math.max(1, Math.min(48, +o.anzahl || 12)), archiv = o.art === 'archiv', q = anfrage(text), start = Date.now(); if (!q.begriffe.length) hilfe();
  const meldung = []; if (!archiv) await burstIndex().catch(e => meldung.push('Burst: ' + e.message));
  const weltall = /\b(space|earth|planet|moon|sun|solar|satellite|galaxy|nebula|rocket|astronaut|aurora|mars|saturn|jupiter|star|stars|cosmos|orbit|hurricane)\b/i.test(text);
  const quellen = process.env.PEXELS_API_KEY && !archiv ? { Pexels: pexels } : o.lizenz === 'frei' || !WEBSUCHE ? {} : { Web: web }; if (!process.env.PEXELS_API_KEY && !WEBSUCHE && !archiv) console.log('Tipp: Mit einem kostenlosen Schlüssel in PEXELS_API_KEY (pexels.com/api) wird die Auswahl viel grösser.'); Object.assign(quellen, archiv ? { 'Met': met, 'Art Institute': artic, 'Cleveland': cleveland, 'Wellcome': wellcome, 'Rijksmuseum': rijks, 'Commons': commons, 'Openverse': openverse } : { 'Commons': commons, 'ISO Republic': isorepublic, 'WordPress': wordpress, 'Openverse': openverse });
  if (weltall) quellen.NASA = nasa;
  let webFertig; const webDa = new Promise(r => webFertig = r); const schluss = new AbortController(); // sobald Web und Bestand da sind, warten wir auf die übrigen höchstens noch 1,2 s
  const nebenher = bestandNebenher(q), laufend = Promise.all(Object.entries(quellen).map(async ([name, f]) => { // Ergebnisse 7 Tage merken, schont die Kontingente
    const merk = path.join(LAGER, 's-' + Buffer.from(`${name}|${archiv}|${q.phrase}${name === 'Web' ? `|${o.form || ''}|${o.farbe || ''}` : ''}`).toString('base64url').slice(0, 120) + '.json');
    try { if (Date.now() - fs.statSync(merk).mtimeMs < 6048e5) { const r = JSON.parse(fs.readFileSync(merk)); if (name === 'Web') webFertig(); meldung.push(`${name} ${r.length}`); return r; } } catch { /* nichts gemerkt */ }
    const sperre = path.join(LAGER, `sperre-${name.replace(/\W/g, '')}`); try { if (+fs.readFileSync(sperre) > Date.now()) { meldung.push(`${name}: Limit, pausiert`); return []; } } catch { /* keine Sperre */ }
    const stopp = new AbortController(); let uhr;
    try { const r = await Promise.race([f(q, stopp.signal, archiv), new Promise((_, n) => {
      const ende = () => { stopp.abort(); n(new Error('zu langsam')); }; uhr = setTimeout(ende, name === 'Web' ? 8000 : archiv ? 7000 : 5000); if (name !== 'Web') schluss.signal.addEventListener('abort', ende); })]);
      fs.writeFileSync(merk, JSON.stringify(r)); meldung.push(`${name} ${r.length}`); return r; } catch (e) { if (e.status === 429) fs.writeFileSync(sperre, String(Date.now() + Math.min(e.warte || (name === 'Openverse' ? 3600 : 60), 21600) * 1000)); meldung.push(`${name}: ${e.status === 429 ? 'Limit erreicht' : e.message}`); return []; } finally { clearTimeout(uhr); if (name === 'Web') webFertig(); } }));
  const eigene = await nebenher; if (!archiv && quellen.Web) webDa.then(() => setTimeout(() => schluss.abort(), 1200));
  if (!archiv) meldung.push(`Burst ${eigene.filter(f => f.k[0] === 'b').length}`);
  const netz = await laufend; const t2 = Date.now();
  const gesehen = new Set(), alle = [...(archiv ? [] : eigene), ...netz.flat().map(f => werten(q, f))].filter(f => f.treffer >= (f.web || f.bing ? 0 : archiv ? Math.min(.18, mindest(q)) : mindest(q)) && f.klein && passtForm(f.w, f.h) && !gesehen.has(f.k) && gesehen.add(f.k) && !/\bN[CD]\b/.test(f.lizenz)).sort((a, b) => b.punkte - a.punkte);
  const spitze = Math.max(0, ...alle.filter(f => !f.web && !f.bing).slice(0, 5).map(f => f.treffer)) * .58; // deutlich schwächere Zufallstreffer weglassen
  for (let n = alle.length; n--;) if (!alle[n].web && !alle[n].bing && !archiv && alle[n].treffer < spitze) alle.splice(n, 1);
  const gleich = (x, y) => { const p = new Set(stamme(x.titel).filter(w => w.length > 2)), r = new Set(stamme(y.titel).filter(w => w.length > 2)); let n = 0; for (const w of p) if (r.has(w)) n++; return x.quelle === y.quelle && n > 1 && n / Math.min(p.size, r.size) > .84 && Math.abs(p.size - r.size) < 3; };
  const gut = []; let i = 0;
  while (gut.length < anzahl + 3 && i < alle.length && (i === 0 || Date.now() - start < 9000 || gut.length < anzahl / 2 && i < anzahl * 3)) { // portionsweise Vorschauen holen und aussortieren
    const teil = await vorschauen(alle.slice(i, i += anzahl + 12));
    for (const f of teil) {
      if (!passtForm(f.seite, 1) || !passtFarbe(f) || (!archiv && f.kontrast < .035)) continue;
      if (gut.some(g => abstand(g.hash, f.hash) < 9 || gleich(g, f)) || gut.filter(g => g.wer === f.wer && !/Republic|Burst|Pexels|WordPress|unbekannt/.test(f.wer)).length >= 3) continue;
      // Tonwertumfang und ruhige Flächen wirken gestaltet, flaues Gewusel wirkt wie ein Schnappschuss
      if (f.packshot && !archiv && f.web) f.punkte *= .7;
      if (!archiv) f.punkte *= .82 + Math.min(.12, f.kontrast * .5) + Math.max(-.1, .08 - f.kante * 1.6);
      gut.push(f);
    }
  }
  gut.sort((a, b) => b.punkte - a.punkte);
  const platzWeb = Math.max(Math.ceil(anzahl * .6), anzahl - gut.filter(f => !f.web).length), web12 = gut.filter(f => f.web).slice(0, platzWeb), wahl = gut.filter(f => !f.web || web12.includes(f)).slice(0, anzahl);
  if (process.env.ZEIT) console.log(`Netz bis ${t2 - start} ms`);
  console.log(`«${q.text}»${archiv ? ' (Archiv)' : ''} – ${wahl.length} von ${alle.length} Funden, ${((Date.now() - start) / 1000).toFixed(1)} s. Quellen: ${meldung.join(', ')}`);
  if (!wahl.length) { console.log('Nichts Passendes. Gegenstand konkreter oder allgemeiner benennen (ein bis drei englische Wörter), oder --art archiv.'); return; }
  const basis = o.bogen ? path.resolve(o.bogen).replace(/\.jpe?g$/i, '') : path.join(os.tmpdir(), 'atelier-foto', q.phrase.replace(/ /g, '-') + (archiv ? '-archiv' : '') + (o.form ? '-' + o.form : '') + (o.farbe ? '-' + o.farbe : ''));
  fs.mkdirSync(path.dirname(basis), { recursive: true });
  for (let n = 0; n < wahl.length; n += 12) { const d = `${basis}${wahl.length > 12 ? '-' + (n / 12 + 1) : ''}.jpg`; await bogen(wahl.slice(n, n + 12), n + 1, d); console.log('BOGEN ' + d + '  <- mit Read ansehen'); }
  wahl.forEach((f, n) => { const { px, hash, ...rest } = f; rest.nr = n + 1; rest.weiter = [...wahl.slice(n + 1), ...wahl.slice(0, n)].slice(0, 3).map(x => [wahl.indexOf(x) + 1, x.k]); fs.writeFileSync(path.join(LAGER, f.k.replace(/[^\w-]/g, '_') + '.json'), JSON.stringify(rest));
    const mass = f.max && f.max < Math.max(f.w || 0, f.h || 0) ? `max. ${f.max}px` : f.w && !f.ca ? `${f.w}x${f.h}` : 'gross';
    console.log(`${String(n + 1).padStart(2)}  ${f.k}  ${mass}  ${f.quelle}  ${kurz(f.wer, 40)}  [${f.lizenz}]  ${kurz(f.titel, 70)}`); });
}

const tot = (f, grund) => { console.error(`NICHT LADBAR: ${f.k} (${grund}). ${f.weiter?.length ? 'Nächste Kandidaten vom selben Bogen: ' + f.weiter.map(([n, k]) => `Nr. ${n} ${k}`).join(', ') : 'Anderes Bild wählen.'}`); process.exit(1); };
async function hole(k) {
  if (!k || !o.aus) hilfe(); const aus = path.resolve(o.aus), breite = +o.breite || 2400, merk = path.join(LAGER, k.replace(/[^\w-]/g, '_') + '.json');
  let f = fs.existsSync(merk) ? JSON.parse(fs.readFileSync(merk)) : null;
  if (!f && k.startsWith('u:') && fs.existsSync(INDEX)) { const d = zlib.gunzipSync(fs.readFileSync(INDEX)).toString().split('\n').find(z => z.startsWith(`["${k.slice(2)}"`)); if (d) { const x = JSON.parse(d); f = { k, titel: x[5].split(' / ')[0], wer: x[4], quelle: 'Unsplash', lizenz: 'Unsplash-Lizenz', link: 'https://unsplash.com/photos/' + x[0], gross: `https://images.unsplash.com/${x[1]}?w={b}&q=85&fm=jpg&fit=max` }; } }
  if (!f) { console.error(`Kennung ${k} unbekannt: zuerst suchen, dann holen.`); process.exit(1); }
  let roh; for (const b of [Math.min(breite, f.max || breite), 1600, 1000]) try { roh = Buffer.from(await (await hol(f.gross.replace('{b}', b), 90000)).arrayBuffer()); break; } catch (e) { if (!f.gross.includes('{b}') || b === 1000) { tot(f, e.message); } }
  fs.mkdirSync(path.dirname(aus), { recursive: true }); const tmp = path.join(LAGER, 'lade-' + process.pid); fs.writeFileSync(tmp, roh);
  const ext = path.extname(aus).toLowerCase();
  try { const filter = ['-i', tmp, '-vf', `scale='min(${breite},iw)':-2:flags=lanczos`, '-map_metadata', '-1', '-frames:v', '1'];
    if (ext === '.webp') { const ppm = await ffmpeg([...filter, '-c:v', 'ppm', '-f', 'image2pipe', 'pipe:1']); // Homebrew-ffmpeg schreibt kein WebP, cwebp schon
      await new Promise((ja, nein) => { const p = spawn('cwebp', ['-quiet', '-q', '84', '-o', aus, '--', '-']); p.stdin.on('error', () => {}); p.on('error', () => { console.error('WebP braucht cwebp (brew install webp). Sonst --aus datei.jpg'); process.exit(1); }); p.on('close', c => c ? nein(new Error('cwebp')) : ja()); p.stdin.end(ppm); }); }
    else await ffmpeg([...filter, ...(ext === '.png' ? [] : ['-q:v', '2']), '-update', '1', aus]); } catch { fs.rmSync(aus, { force: true }); tot(f, 'keine Bilddatei erhalten'); } finally { fs.rmSync(tmp, { force: true }); }
  const px = await ffmpeg(['-i', aus, '-vf', 'scale=48:48:flags=area,format=rgb24', '-frames:v', '1', '-f', 'rawvideo', 'pipe:1']);
  const masse = await new Promise(r => { let t = ''; const p = spawn('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0:s=x', aus]); p.stdout.on('data', d => t += d); p.on('close', () => r(t.trim())); });
  const nennen = /BY/.test(f.lizenz), md = path.join(path.dirname(aus), 'BILDER.md'), name = path.basename(aus), z = s => ohneTags(s).replace(/\|/g, '/');
  const riegel = md + '.riegel'; for (let i = 0; i < 100; i++) try { fs.mkdirSync(riegel); break; } catch { await new Promise(r => setTimeout(r, 50)); } // mehrere hole-Aufrufe gleichzeitig
  let alt = fs.existsSync(md) ? fs.readFileSync(md, 'utf8') : '# Bilder: Herkunft und Lizenz\n\n| Datei | Motiv | Urheber | Quelle | Lizenz | Nennung | Kennung |\n|---|---|---|---|---|---|---|\n';
  alt = alt.split('\n').filter(l => !l.startsWith(`| ${name} |`)).join('\n').trimEnd();
  fs.writeFileSync(md, `${alt}\n| ${name} | ${kurz(z(f.titel), 90)} | ${z(f.wer)} | [${z(f.quelle)}](${String(f.link).replace(/ /g, '%20')}) | ${z(f.lizenz)} | ${f.web ? '**Lizenz ungeklärt, nur für die Demo, vor Veröffentlichung ersetzen**' : nennen ? 'PFLICHT, sichtbar auf der Seite' : 'freiwillig'} | ${k} |\n`);
  fs.rmSync(riegel, { recursive: true, force: true });
  console.log(`OK ${aus} (${masse}, ${Math.round(fs.statSync(aus).size / 1024)} KB) – ${f.quelle}, ${f.wer}, ${f.lizenz}${nennen ? ' – NAMENSNENNUNG PFLICHT' : ''}${Math.max(...masse.split('x').map(Number)) < 1600 ? ' – ACHTUNG klein, nicht vollflächig einsetzen' : ''}\nFarben im Bild: ${palette(px).join(' ')}`);
}
function palette(px) { // fünf Leitfarben, damit die Seite zum Bild passen kann
  const p = []; for (let i = 0; i < px.length; i += 3) p.push([px[i], px[i + 1], px[i + 2]]);
  const d = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2; let m = [p[0]];
  while (m.length < 5) m.push(p.reduce((x, y) => Math.min(...m.map(c => d(c, y))) > Math.min(...m.map(c => d(c, x))) ? y : x));
  for (let r = 0; r < 12; r++) { const g = m.map(() => [0, 0, 0, 0]); for (const y of p) { let b = 0; m.forEach((c, i) => { if (d(c, y) < d(m[b], y)) b = i; }); g[b][0] += y[0]; g[b][1] += y[1]; g[b][2] += y[2]; g[b][3]++; } m = g.map((x, i) => x[3] ? [x[0] / x[3], x[1] / x[3], x[2] / x[3], x[3]] : m[i]); }
  return m.sort((a, b) => (b[3] || 0) - (a[3] || 0)).map(c => '#' + c.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''));
}
if (!isMainThread) { Object.assign(o, workerData.o); const q = workerData.q; const funde = bestand(q); parentPort.postMessage([q.begriffe.map(b => b.idf), funde]); }
else if (befehl === 'suche' && frei.length) await suche(frei.join(' ')); else if (befehl === 'hole') await hole(frei[0]); else hilfe();
