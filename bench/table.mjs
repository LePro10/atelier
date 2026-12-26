#!/usr/bin/env node
// All blind verdicts as a table: node bench/table.mjs   (studio 0-10, higher is better; AI look 0-10, lower is better)
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const D = path.join(path.dirname(fileURLToPath(import.meta.url)), 'verdicts'), m = (a, k) => (a.reduce((s, x) => s + +x[k], 0) / a.length).toFixed(1), summe = {};
console.log('| Task | Atelier run | Opponent | Wins | Studio | AI look |\n|---|---|---|---|---|---|');
for (const f of fs.readdirSync(D).filter(f => f.includes('__')).sort()) { const [aufgabe, a, b] = f.replace('.json', '').split('__'), A = /^(v\d|with-)/.test(a) ? a : b, B = A === a ? b : a; if (!/^(v\d|with-)/.test(A)) continue;
  const u = JSON.parse(fs.readFileSync(path.join(D, f))).filter(x => x && x[A] && x[B]); if (!u.length) continue; const s = u.filter(x => x.sieger === A).length;
  console.log(`| ${aufgabe} | ${A} | ${B} | ${s} of ${u.length} | ${m(u.map(x => x[A]), 'studio')} vs ${m(u.map(x => x[B]), 'studio')} | ${m(u.map(x => x[A]), 'ki_look')} vs ${m(u.map(x => x[B]), 'ki_look')} |`);
  const t = summe[B.split('-')[0]] ||= { s: 0, n: 0, a: [], b: [], d: 0 }; t.s += s; t.n += u.length; t.d++; t.a.push(...u.map(x => x[A])); t.b.push(...u.map(x => x[B])); }
for (const [g, t] of Object.entries(summe)) console.log(`\nAgainst ${g}: ${t.d} tasks, ${t.s} of ${t.n} verdicts won, studio ${m(t.a, 'studio')} vs ${m(t.b, 'studio')}, AI look ${m(t.a, 'ki_look')} vs ${m(t.b, 'ki_look')}`);
