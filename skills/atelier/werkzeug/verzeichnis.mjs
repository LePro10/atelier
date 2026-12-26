#!/usr/bin/env node
// Baut technik/INDEX.md aus den Kopfkommentaren der Vorführungen (nur für die Pflege des Skills).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const T = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'technik'), idx = {};
for (const f of fs.readdirSync(T).filter(f => /^index-.*\.jsonl$/.test(f))) for (const l of fs.readFileSync(path.join(T, f), 'utf8').split('\n').filter(Boolean)) try { const d = JSON.parse(l); idx[path.basename(d.datei)] = d; } catch {}
const feld = (k, n) => (k.match(new RegExp(`\\**${n}\\**\\s*[:·–-]*\\s*([\\s\\S]*?)(?=\\n\\s*(?:\\*\\*|·|-)?\\s*(?:Wofür|Wirkt|Nicht nehmen|Stellschrauben|Stolperfallen|Handy)|$)`, 'i'))?.[1] || '').replace(/\s+/g, ' ').replace(/^\*+|\*+$/g, '').trim();
let o = '# Geprüfte Techniken\n\nJede Datei ist eine fertige, bewegte Szene mit Kopfkommentar (Stellschrauben, Stolperfallen, Handy). Lies nur die, die du brauchst, und übernimm die **Technik**: Aussehen, Farben, Texte und Aufbau der Szene gehören dem Beispiel und tauchen auf deiner Seite nicht auf. Schriften und CDN-Verweise nie mitkopieren, Bibliotheken als Datei nach `ausgabe/js/`. Ansehen: `node <S>/werkzeug/sehen.mjs <S>/technik/<datei> --aus /tmp/technik`.\n\n';
for (const f of fs.readdirSync(T).filter(f => f.endsWith('.html')).sort()) { const h = fs.readFileSync(path.join(T, f), 'utf8'), k = h.match(/<!--([\s\S]*?)-->/)?.[1] || '', d = idx[f] || {}, w = d['wofür'] || d.wofuer || feld(k, 'Wofür'); o += `- **${f}** – ${w.slice(0, 260)}${d.wirkung ? ` *Man sieht:* ${d.wirkung.slice(0, 340)}` : ''}${d.aufwand ? ` (Aufwand ${d.aufwand})` : ''}\n`; }
for (const m of fs.readdirSync(T).filter(f => f.endsWith('.md') && f !== 'INDEX.md')) o += `- **${m}** – ${fs.readFileSync(path.join(T, m), 'utf8').split('\n')[0].replace(/^#+\s*/, '')}\n`;
fs.writeFileSync(path.join(T, 'INDEX.md'), o); console.log(o.split('\n').length + ' Zeilen');
