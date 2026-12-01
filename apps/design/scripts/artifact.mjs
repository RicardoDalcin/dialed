// Turns dist/index.html into dist/artifact.html: the page body the claude.ai
// artifact host expects (it adds its own doctype, <head> and <body>).
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';

const html = readFileSync('dist/index.html', 'utf8');
const head = /<head>([\s\S]*?)<\/head>/.exec(html)?.[1] ?? '';
const body = /<body>([\s\S]*?)<\/body>/.exec(html)?.[1] ?? '';
const keep = head
  .split('\n')
  .filter((l) => /<title>|<script|<link rel="stylesheet"/.test(l))
  .map((l) => l.trim());

writeFileSync('dist/artifact.html', [...keep, body.trim(), ''].join('\n'));

// The host refuses files containing a literal U+FFFD; marked uses one on
// purpose. `�` is the same character in every JS string context.
for (const f of readdirSync('dist/assets').filter((f) => f.endsWith('.js'))) {
  const path = `dist/assets/${f}`;
  writeFileSync(path, readFileSync(path, 'utf8').replaceAll('�', '\\uFFFD'));
}
console.log('wrote dist/artifact.html');
