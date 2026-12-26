#!/usr/bin/env node
// Repository check without dependencies: node .github/check.mjs
// Syntax of every script, valid JSON and JSONL, every local link and image in the docs, index entries, no private paths, no foreign screenshots.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path';
const ROOT = path.resolve(import.meta.dirname, '..'), S = path.join(ROOT, 'skills/atelier'), errors = [], fail = (f, m) => errors.push(`${path.relative(ROOT, f)}: ${m}`);
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => ['.git', 'node_modules', 'runs'].includes(e.name) ? [] : e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]), files = walk(ROOT);
for (const f of files) { const ext = path.extname(f);
  if (ext === '.mjs') try { execFileSync(process.execPath, ['--check', f], { stdio: 'pipe' }); } catch (e) { fail(f, String(e.stderr).split('\n').find(l => /Error/.test(l)) || 'syntax error'); }
  if (ext === '.json') try { JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { fail(f, e.message); }
  if (ext === '.jsonl') fs.readFileSync(f, 'utf8').split('\n').forEach((l, i) => { if (l.trim()) try { JSON.parse(l); } catch (e) { fail(f, `line ${i + 1}: ${e.message}`); } });
  if (['.md', '.mjs', '.py', '.html', '.json', '.jsonl', '.sh', '.txt'].includes(ext) && !f.endsWith('check.mjs')) { const m = /\/Users\/[a-z]\w+|\/home\/[a-z]\w+\/|ghp_\w{20}|sk-ant-\w+|-----BEGIN [A-Z ]*PRIVATE KEY/.exec(fs.readFileSync(f, 'utf8')); if (m) fail(f, `private path or key: ${m[0].slice(0, 24)}`); }
  if (/skills\/atelier\/vorbilder\/.*\.(jpe?g|png|webp|avif)$/.test(f)) fail(f, 'no screenshots of other sites in this repository'); }
for (const f of files.filter(f => f.endsWith('.md') && !f.startsWith(S) && !f.includes('/bench/tasks/'))) for (const u of [...fs.readFileSync(f, 'utf8').matchAll(/\]\(([^)\s]+)\)|<img[^>]*? src="([^"]+)"/g)].map(m => m[1] || m[2])) if (!/^(https?:|mailto:|#)/.test(u) && !fs.existsSync(path.join(path.dirname(f), decodeURI(u.split('#')[0])))) fail(f, `broken link: ${u}`);
for (const f of files.filter(f => /vorbilder\/index.*\.jsonl$/.test(f))) for (const l of fs.readFileSync(f, 'utf8').split('\n').filter(Boolean)) { const v = JSON.parse(l); if (!fs.existsSync(path.join(S, 'vorbilder', v.name, 'bauplan.md'))) fail(f, `${v.name}: bauplan.md is missing`); if (!/^https:\/\//.test(v.url || '')) fail(f, `${v.name}: url is missing`); }
for (const f of files.filter(f => /technik\/[^/]+\.html$/.test(f))) for (const [, u] of fs.readFileSync(f, 'utf8').matchAll(/(?:src|href)="(medien\/[^"$]+)"/g)) if (!fs.existsSync(path.join(path.dirname(f), u))) fail(f, `missing file: ${u}`);
console.log(errors.length ? errors.join('\n') : `OK, ${files.length} files checked`); process.exit(errors.length ? 1 : 0);
