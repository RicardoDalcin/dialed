#!/usr/bin/env node
// Agent-facing CLI. Runs on Node ≥ 23.6 (native TypeScript type stripping).
//
//   patterns validate <file.json>
//   patterns render   <file.json> [--out <dir>] [--width <px>] [--id <patternId>]
//   patterns defaults

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import {
  DEFAULT_PATTERN,
  DISTORTION_DEFAULTS,
  createPatternDocument,
  parsePatternDocument,
  toSvg,
} from '../src/index.ts';

function fail(message: string): never {
  process.stderr.write(`${message}\n`);
  process.exit(1);
}

function flag(args: string[], name: string): string | undefined {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : undefined;
}

function load(file: string | undefined) {
  if (!file) fail('Missing <file.json>.');
  let raw: unknown;
  try {
    raw = JSON.parse(readFileSync(resolve(file), 'utf8'));
  } catch (err) {
    fail(`Could not read ${file}: ${(err as Error).message}`);
  }
  const result = parsePatternDocument(raw);
  if (!result.ok) fail(`Invalid pattern document ${file}:\n${result.errors.map((e) => `  - ${e}`).join('\n')}`);
  return result.value;
}

const [command, ...args] = process.argv.slice(2);

switch (command) {
  case 'validate': {
    const doc = load(args[0]);
    process.stdout.write(`OK: ${doc.patterns.length} pattern(s): ${doc.patterns.map((p) => p.id).join(', ')}\n`);
    break;
  }
  case 'render': {
    const doc = load(args[0]);
    const out = resolve(flag(args, '--out') ?? '.');
    const width = flag(args, '--width');
    const only = flag(args, '--id');
    const list = only ? doc.patterns.filter((p) => p.id === only) : doc.patterns;
    if (only && list.length === 0) fail(`No pattern with id "${only}".`);
    mkdirSync(out, { recursive: true });
    for (const p of list) {
      const file = join(out, `${p.id}.svg`);
      writeFileSync(file, toSvg(p, width ? { width: Number(width) } : {}));
      process.stdout.write(`${file}\n`);
    }
    break;
  }
  case 'defaults': {
    // A fully populated starting document, plus every distortion's defaults.
    process.stdout.write(
      `${JSON.stringify(
        {
          ...createPatternDocument([DEFAULT_PATTERN]),
          distortionDefaults: DISTORTION_DEFAULTS,
        },
        null,
        2,
      )}\n`,
    );
    break;
  }
  default:
    process.stdout.write(
      [
        'Usage:',
        '  patterns validate <file.json>',
        '  patterns render   <file.json> [--out <dir>] [--width <px>] [--id <patternId>]',
        '  patterns defaults',
        '',
      ].join('\n'),
    );
    if (command && command !== 'help' && command !== '--help') process.exit(1);
}
