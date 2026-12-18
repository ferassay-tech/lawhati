// Before a deploy: every file in public/ must be in the offline list in sw.js (same rule as the test suite).
import { readFileSync, readdirSync } from 'node:fs';
const sw = readFileSync('public/sw.js', 'utf8');
const listed = [...sw.match(/FILES = \[([\s\S]*?)\];/)[1].matchAll(/^\s*'([^']+)'/gm)].map(m => m[1].replace('./', 'index.html')).sort();
const onDisk = readdirSync('public', { recursive: true, withFileTypes: true }).filter(f => f.isFile())
  .map(f => `${f.parentPath}/${f.name}`.replaceAll('\\', '/').replace('public/', '')).filter(f => !/^(sw\.js|_headers|.*\.txt)$/.test(f)).sort();
if (listed.join() !== onDisk.join()) {
  console.error('The offline list in public/sw.js does not match public/.', { missing: onDisk.filter(f => !listed.includes(f)), extra: listed.filter(f => !onDisk.includes(f)) });
  process.exit(1);
}
console.log(`offline list ok (${listed.length} files)`);
