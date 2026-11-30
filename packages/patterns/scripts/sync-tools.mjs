// Copies the pattern engine into Toolcraft apps under tools/*.
//
// Toolcraft apps must stay standalone (no workspace-package imports), so they
// get a generated, read-only copy of src/ instead of a dependency. Run after
// editing anything in packages/patterns/src:
//
//   pnpm --filter @dialed/patterns sync:tools          # write copies
//   pnpm --filter @dialed/patterns sync:tools --check  # fail if stale

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const srcDir = resolve(here, '../src');
const repoRoot = resolve(here, '../../..');
const TARGETS = ['tools/checkers/src/patterns-engine'];
const check = process.argv.includes('--check');

const HEADER = `// GENERATED from packages/patterns/src. Do not edit here.
// Run \`pnpm --filter @dialed/patterns sync:tools\` after changing the source.
`;

const files = readdirSync(srcDir).filter((f) => f.endsWith('.ts') && !f.endsWith('.test.ts'));

// Toolcraft's tsconfig doesn't allow `.ts` import specifiers; strip them.
const transform = (code) => HEADER + code.replace(/(from\s+['"]\.\/[^'"]+)\.ts(['"])/g, '$1$2');

let stale = false;
for (const target of TARGETS) {
  const outDir = join(repoRoot, target);
  if (!existsSync(dirname(outDir))) continue;
  const expected = new Map(files.map((f) => [f, transform(readFileSync(join(srcDir, f), 'utf8'))]));
  if (check) {
    const present = existsSync(outDir) ? readdirSync(outDir) : [];
    for (const [f, code] of expected) {
      const path = join(outDir, f);
      if (!existsSync(path) || readFileSync(path, 'utf8') !== code) {
        console.error(`stale: ${target}/${f}`);
        stale = true;
      }
    }
    for (const f of present) {
      if (!expected.has(f)) {
        console.error(`unexpected: ${target}/${f}`);
        stale = true;
      }
    }
    continue;
  }
  rmSync(outDir, { recursive: true, force: true });
  mkdirSync(outDir, { recursive: true });
  for (const [f, code] of expected) writeFileSync(join(outDir, f), code);
  console.log(`synced ${files.length} files -> ${target}`);
}

if (stale) {
  console.error('Pattern engine copies are out of date. Run: pnpm --filter @dialed/patterns sync:tools');
  process.exit(1);
}
