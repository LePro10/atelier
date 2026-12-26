#!/usr/bin/env node
// Fotostudio: node studio.mjs <skript.py> [--entwurf] [--minuten 6] [eigene Argumente]   |   node studio.mjs druck <seite.html> <aus.png> <BxH>
// Höchstens ein Blender gleichzeitig (auf Rechnern über 30 GB dazu eine zweite Spur für Entwürfe); zeigt nur Studio-Meldungen, Fehler und Zeiten; bricht nach 6 Minuten ab.
// Auch gewöhnliche bpy-Skripte laufen hier; eigene Argumente stehen in sys.argv hinter '--'.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { spawn, execSync } from 'node:child_process'; import { fileURLToPath, pathToFileURL } from 'node:url';
const HIER = path.dirname(fileURLToPath(import.meta.url)), BLENDER = process.env.BLENDER || '/Applications/Blender.app/Contents/MacOS/Blender', GPU = '/tmp/atelier-kernel.pid';
let SPERRE = '/tmp/atelier-blender.pid';
if (process.argv[2] === 'hilfe') { const { execFileSync } = await import('node:child_process'); console.log(execFileSync('python3', ['-I', path.join(HIER, 'studio-hilfe.py'), path.join(HIER, 'studio.py'), ...process.argv.slice(3)], { encoding: 'utf8' })); process.exit(0); }
if (process.argv[2] === 'warte') { const log = process.argv[3], bis = Date.now() + 100e3; for (;;) { const t = fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : ''; if (/^(Fertig|FEHLER|Abgebrochen|Seit 40)/m.test(t)) { console.log(t.trim()); process.exit(0); } if (Date.now() > bis) { console.log('Rechnet noch. ' + (t.trim().split('\n').at(-1) || '') + '\nMit dem Entwurfsbild weiterarbeiten und später wieder fragen.'); process.exit(0); } await new Promise(r => setTimeout(r, 1000)); } }
if (process.argv.includes('--los')) { const rest = process.argv.slice(2).filter(x => x !== '--los'), py = rest.find(x => x.endsWith('.py')), log = path.resolve(py.replace(/\.py$/, '') + (rest.filter(x => !x.startsWith('--') && x !== py && !/^\d+$/.test(x)).map(x => '-' + x.replace(/\W+/g, '_')).join('')) + '.log'); fs.writeFileSync(log, ''); const fd = fs.openSync(log, 'a'), k = spawn(process.execPath, [fileURLToPath(import.meta.url), ...rest], { detached: true, stdio: ['ignore', fd, fd] }); k.unref(); console.log(`Läuft im Hintergrund. Nachsehen: node ${fileURLToPath(import.meta.url)} warte ${log}`); process.exit(0); }
const warte = ms => new Promise(r => setTimeout(r, ms)), arg = process.argv.slice(2), ende = t => { console.error(t); process.exit(1); };

if (arg[0] === 'druck') {
  const [, quelle, aus, mass] = arg, [width, height] = (mass || '1600x1000').split('x').map(Number), { starte, platz } = await import('./browser.mjs');
  const frei = await platz(), b = await starte();
  try { const s = await b.newPage({ viewport: { width, height } }); await s.goto(pathToFileURL(path.resolve(quelle)).href, { waitUntil: 'networkidle' }); await s.evaluate(() => document.fonts.ready); await s.screenshot({ path: aus, omitBackground: true }); }
  finally { await b.close(); frei(); }
  process.exit(0);
}

// Metal-Kernel einmalig übersetzen (eigene Sperre, kein Abbruch); bis dahin rendert studio.py auf der CPU.
const bereite = arg[0] === 'vorbereiten'; if (bereite) { SPERRE = GPU; process.env.ATELIER_GERAET = 'gpu'; arg[0] = path.join(HIER, 'studio-kernel.py'); }
if (arg.includes('--cpu')) process.env.ATELIER_GERAET = 'cpu'; if (arg.includes('--gpu')) process.env.ATELIER_GERAET = 'gpu';
const skript = arg.find(a => a.endsWith('.py')), entwurf = arg.includes('--entwurf'), m = arg.indexOf('--minuten'), MINUTEN = m >= 0 ? Number(arg[m + 1]) : 6;
const rest0 = arg.filter((a, i) => a !== skript && !['--', '--cpu', '--gpu'].includes(a) && !(m >= 0 && (i === m || i === m + 1)));
if (!skript || !fs.existsSync(skript)) ende('Aufruf: node studio.mjs <skript.py> [--entwurf]');
if (!fs.existsSync(BLENDER)) ende('Blender fehlt: ' + BLENDER);

const lebt = pid => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } };
const fremd = () => { try { return execSync('ps -axo pid=,command=', { encoding: 'utf8', maxBuffer: 2 ** 24 }).split('\n').filter(z => /^\s*\d+\s+\S*Blender\.app\/Contents\/MacOS\/Blender\s.*(-b|--background)\b/.test(z) && !z.includes('studio.py')).length; } catch { return 0; } };
const befehl = pid => { try { return execSync(`ps -o command= -p ${pid}`, { encoding: 'utf8' }); } catch { return ''; } };
const t0 = Date.now(); let gemeldet = false;
const lesen = () => { try { return fs.readFileSync(SPERRE, 'utf8'); } catch { return null; } }, weg = () => { try { fs.unlinkSync(SPERRE); } catch {} };
// Warteschlange: Entwürfe, dann Standbilder, dann lange Bildfolgen (--minuten über 8); sonst der Reihe nach.
// Ist die Grafikkarte belegt, rechnen Entwürfe auf einer zweiten Spur mit dem Prozessor (gleich schnell, 6 Kerne).
const voll = () => { const c = Number((lesen() || '').split(' ')[0]); return (c && lebt(c)) || (fs.existsSync('/tmp/atelier-schlange') && fs.readdirSync('/tmp/atelier-schlange').some(n => n[0] !== 'k' && lebt(Number(n.split('-')[2])))); };
const speicherFrei = () => { try { return Number(execSync('memory_pressure -Q', { encoding: 'utf8' }).match(/percentage: (\d+)/)?.[1] ?? 100); } catch { return 100; } };
const spur2 = entwurf && !process.env.ATELIER_GERAET && os.totalmem() > 30e9 && speicherFrei() > 60 && voll(); if (spur2) { process.env.ATELIER_GERAET = 'cpu'; SPERRE = '/tmp/atelier-blender-cpu.pid'; }
const SCHLANGE = spur2 ? '/tmp/atelier-schlange-cpu' : '/tmp/atelier-schlange', zettel = `${bereite ? 'k' : entwurf ? 0 : MINUTEN > 8 ? 2 : 1}-${t0}-${process.pid}`; fs.mkdirSync(SCHLANGE, { recursive: true }); fs.writeFileSync(path.join(SCHLANGE, zettel), '');
const zettelWeg = () => { try { fs.unlinkSync(path.join(SCHLANGE, zettel)); } catch {} };
process.on('exit', zettelWeg); for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(s, () => process.exit(1));
const dran = () => { if (bereite) return true; const z = fs.readdirSync(SCHLANGE).filter(n => { if (n[0] === 'k') return false; if (lebt(Number(n.split('-')[2]))) return true; try { fs.unlinkSync(path.join(SCHLANGE, n)); } catch {} return false; }).sort(); return !z.length || z[0] === zettel; };
for (;;) {
  if (dran()) try { fs.writeFileSync(SPERRE, String(process.pid), { flag: 'wx' }); await warte(120); if (lesen() === String(process.pid)) break; continue; } catch {}
  const s = lesen(); if (s === null) { await warte(300); continue; }
  const [chef, kind] = s.split(' ').map(Number);
  if (!chef) { await warte(3000); if (lesen() === s) weg(); continue; }                       // leere Sperre
  if (!lebt(chef)) { if (kind && lebt(kind) && befehl(kind).includes('studio.py')) { try { process.kill(kind, 'SIGKILL'); } catch {} } if (lesen() === s) weg(); continue; }  // Aufrufer tot: verwaistes Blender beenden
  if (!gemeldet) { { let platzNr = 1; try { platzNr = fs.readdirSync(SCHLANGE).sort().indexOf(zettel) + 1; } catch {} console.log(`Warte auf Platz ${platzNr} der Schlange, ein anderer Lauf rendert gerade. Solange mit dem Entwurfsbild weiterarbeiten.`); } gemeldet = true; }
  if (Date.now() - t0 > 40 * 60e3) ende('Seit 40 Minuten belegt: ' + SPERRE);
  await warte(200 + Math.random() * 100);
}
const frei = () => { if ((lesen() || '').split(' ')[0] === String(process.pid)) weg(); };
process.on('exit', frei); zettelWeg();
// Blender ohne Fenster, die nicht über dieses Skript laufen: kurz Rücksicht nehmen, dann trotzdem starten.
for (let i = 0; !bereite && fremd() && i < 90; i++) { if (!i) console.log('Warte: fremder Blender-Lauf ohne Fenster ist aktiv (höchstens 3 min).'); await warte(2000); }
{ const d = fs.statfsSync(os.homedir()), gb = d.bavail * d.bsize / 1e9; if (gb < 5) ende(`Nur noch ${gb.toFixed(1)} GB frei auf der Festplatte. Blender startet erst ab 5 GB; solange echte Fotos nehmen.`); }
const gewartet = (Date.now() - t0) / 1000, t1 = Date.now();
const p = spawn(BLENDER, ['-b', ...(spur2 ? ['-t', '6'] : []), '--factory-startup', '--python-exit-code', '1', '-P', path.join(HIER, 'studio.py'), '--', path.resolve(skript), ...rest0], { env: { CYCLES_METAL_WORKING_SET_PERCENT: '30', CYCLES_METAL_GROW_PERCENT: '1', ...process.env, ATELIER_AUS: process.env.ATELIER_AUS || path.dirname(path.resolve(skript)) } });
fs.writeFileSync(SPERRE, `${process.pid} ${p.pid}`);
for (const s of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.prependListener(s, () => p.kill('SIGKILL'));
let rest = '', gehoert = false; const letzte = [];
const lies = d => { rest += d; const z = rest.split(/\r?\n/); rest = z.pop(); for (const l of z) { letzte.push(l); if (letzte.length > 25) letzte.shift();
    if (l.startsWith('STUDIO')) { gehoert = true; console.log(l.slice(7)); } else if (/^(Error|Traceback|\w*Error:)|EXCEPTION|out of memory|Unable to/i.test(l)) console.log(l.slice(0, 300)); } };
p.stdout.on('data', lies); p.stderr.on('data', lies);
// Cycles nimmt sich auf Apple-GPUs sonst bis 90 % des Grafikspeichers, auch für eine einfache Szene (queue.mm, num_concurrent_states). Darum oben CYCLES_METAL_WORKING_SET_PERCENT.
// Speicherwächter: Blender darf höchstens gut ein Viertel des Arbeitsspeichers belegen, sonst friert der ganze Mac ein. Eigener Prozess, siehe speicherwache.py.
const GRENZE = Number(process.env.ATELIER_BLENDER_GB) || Math.min(12, Math.max(3.5, os.totalmem() / 3.8e9)); let spitze = 0, zuSchwer = '';
const pyOrdner = path.join(path.dirname(BLENDER), '..', 'Resources'), py = (() => { try { const v = fs.readdirSync(pyOrdner).find(n => /^\d+\.\d+$/.test(n)), b = path.join(pyOrdner, v, 'python', 'bin'); return path.join(b, fs.readdirSync(b).find(n => /^python3/.test(n))); } catch { return 'python3'; } })();
if (process.platform !== 'win32') { const w = spawn(py, ['-I', path.join(HIER, 'speicherwache.py'), String(p.pid), String(GRENZE), String(process.pid)], { stdio: ['ignore', 'pipe', 'inherit'] });
  w.stdout.on('data', d => { for (const l of String(d).split('\n')) { if (l.startsWith('SPITZE')) spitze = Number(l.slice(7)); else if (l === 'ZUVIEL' || l === 'PLATTE') zuSchwer = l; } });
  w.on('error', () => { console.log('Speicherwächter startet nicht, Blender wird sicherheitshalber beendet.'); p.kill('SIGKILL'); }); w.unref(); }
const uhr = setTimeout(() => !gehoert && console.log('Läuft noch. Nach einem Blender-Update übersetzt Metal die Kernel neu; das dauert einmalig mehrere Minuten.'), 150e3); uhr.unref();
let zuLang = false; const schluss = bereite ? 0 : setTimeout(() => { zuLang = true; p.kill('SIGKILL'); }, MINUTEN * 60e3);
p.on('close', async code => { if (code === null) await warte(300); if (zuSchwer === 'PLATTE') console.log('Abgebrochen: weniger als 2 GB Platz auf der Festplatte. Ohne Render weiterarbeiten und das im Bericht nennen.'); else if (zuSchwer) console.log(`Abgebrochen: Szene braucht über ${GRENZE.toFixed(1)} GB Arbeitsspeicher. Weniger Kopien und Unterteilungen (gleiche Netze teilen: o.data = vorlage.data), kleinere Texturen, kleineres Bild, oder in zwei Bilder aufteilen.`); clearTimeout(uhr); clearTimeout(schluss); if (zuLang) console.log(`Nach ${MINUTEN} Minuten abgebrochen. Szene vereinfachen oder --minuten 12 angeben (lange Bildfolgen).`); code = code ?? 1; if (code && !zuLang && !zuSchwer) console.log(letzte.filter(l => !l.startsWith('STUDIO')).slice(-8).join('\n')); console.log(`${code ? 'FEHLER' : 'Fertig'} nach ${((Date.now() - t1) / 1000).toFixed(1)} s${entwurf ? ' (Entwurf)' : ''}${spitze ? `, Speicher ${spitze.toFixed(1)} GB` : ''}${gewartet > 2 ? `, davor ${gewartet.toFixed(0)} s gewartet` : ''}`); process.exit(code ? 1 : 0); });
