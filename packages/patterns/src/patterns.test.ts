import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  buildCheckerGeometry,
  DEFAULT_PATTERN,
  DISTORTION_DEFAULTS,
  parsePattern,
  parsePatternDocument,
  toSvg,
  type CheckerPattern,
} from './index.ts';

const showcase = JSON.parse(readFileSync(new URL('../examples/showcase.json', import.meta.url), 'utf8'));

test('a minimal pattern fills every default', () => {
  const result = parsePattern({ id: 'x' });
  assert.ok(result.ok);
  assert.deepEqual(result.value, { ...DEFAULT_PATTERN, id: 'x', name: 'x' });
});

test('invalid fields are reported with their path, not silently fixed', () => {
  const result = parsePatternDocument({
    patterns: [
      { id: 'a', grid: { columns: 0 }, colors: { b: 'brown' } },
      { id: 'a', distortions: [{ type: 'noise', algorithm: 'fractal' }, { type: 'spin' }] },
    ],
  });
  assert.equal(result.ok, false);
  if (result.ok) return;
  assert.deepEqual(result.errors.sort(), [
    'duplicate pattern id "a"',
    'patterns[0].colors.b must be a hex colour like "#2B1D14"',
    'patterns[0].grid.columns must be between 1 and 128 (got 0)',
    'patterns[1].distortions[0].algorithm must be one of "perlin", "simplex", "value", "worley"',
    'patterns[1].distortions[1].type must be one of "noise", "wave", "swirl", "bulge", "ripple"',
  ]);
});

test('a bare pattern object is accepted as a one-pattern document', () => {
  const result = parsePatternDocument({ id: 'solo', grid: { columns: 4 } });
  assert.ok(result.ok);
  assert.equal(result.value.patterns.length, 1);
  assert.equal(result.value.patterns[0]?.grid.columns, 4);
});

test('the showcase example validates', () => {
  const result = parsePatternDocument(showcase);
  assert.ok(result.ok, result.ok ? '' : result.errors.join('\n'));
});

test('geometry is deterministic for the same spec', () => {
  const result = parsePatternDocument(showcase);
  assert.ok(result.ok);
  for (const p of result.value.patterns) {
    assert.equal(toSvg(p), toSvg(structuredClone(p)), p.id);
  }
});

test('an undistorted grid covers exactly half the artboard', () => {
  const g = buildCheckerGeometry({ ...DEFAULT_PATTERN, grid: { ...DEFAULT_PATTERN.grid, columns: 4, rows: 4 } });
  let area = 0;
  for (const ring of g.cells) {
    const xs = ring.filter((_, i) => i % 2 === 0);
    const ys = ring.filter((_, i) => i % 2 === 1);
    // Clip each axis-aligned cell to the artboard and sum.
    const w = Math.max(0, Math.min(1080, Math.max(...xs)) - Math.max(0, Math.min(...xs)));
    const h = Math.max(0, Math.min(1080, Math.max(...ys)) - Math.max(0, Math.min(...ys)));
    area += w * h;
  }
  assert.ok(Math.abs(area - 1080 * 1080 * 0.5) < 1, `area ${area}`);
});

test('every distortion map changes the geometry', () => {
  const flat = toSvg(DEFAULT_PATTERN);
  for (const d of Object.values(DISTORTION_DEFAULTS)) {
    const p: CheckerPattern = { ...DEFAULT_PATTERN, distortions: [d] };
    assert.notEqual(toSvg(p), flat, d.type);
  }
});

test('noise seeds and algorithms are independent', () => {
  const base = { ...DISTORTION_DEFAULTS.noise };
  const svg = (o: Partial<typeof base>) =>
    toSvg({ ...DEFAULT_PATTERN, distortions: [{ ...base, ...o }] });
  const outputs = new Set([
    svg({}),
    svg({ seed: 2 }),
    svg({ algorithm: 'perlin' }),
    svg({ algorithm: 'value' }),
    svg({ algorithm: 'worley' }),
    svg({ flow: 'curl' }),
    svg({ warp: 1 }),
    svg({ fractal: 'ridged' }),
  ]);
  assert.equal(outputs.size, 8);
});
