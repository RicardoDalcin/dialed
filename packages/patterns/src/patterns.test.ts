import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import {
  buildCheckerGeometry,
  DEFAULT_PATTERN,
  DISTORTION_DEFAULTS,
  parsePattern,
  parsePatternDocument,
  toCompactSvgPathData,
  toSvg,
  toSvgPathData,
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

/** Reads `toCompactSvgPathData` output back into absolute rings. */
function readCompact(d: string): number[][][] {
  return d
    .split('z')
    .filter(Boolean)
    .map((seg) => {
      const n = seg.match(/-?\d+(?:\.\d+)?/g)!.map(Number);
      const pts = [[n[0]!, n[1]!]];
      for (let i = 2; i < n.length; i += 2) {
        const [x, y] = pts.at(-1)!;
        pts.push([x! + n[i]!, y! + n[i + 1]!]);
      }
      return pts;
    });
}

function distToRing(x: number, y: number, pts: number[][]): number {
  let best = Infinity;
  for (let i = 0; i < pts.length; i++) {
    const [ax, ay] = pts[i]!;
    const [bx, by] = pts[(i + 1) % pts.length]!;
    const vx = bx! - ax!;
    const vy = by! - ay!;
    const len2 = vx * vx + vy * vy;
    const t = len2 ? Math.max(0, Math.min(1, ((x - ax!) * vx + (y - ay!) * vy) / len2)) : 0;
    best = Math.min(best, Math.hypot(x - (ax! + t * vx), y - (ay! + t * vy)));
  }
  return best;
}

test('compact path data stays within a pixel of the full outline, and is smaller', () => {
  const result = parsePatternDocument(showcase);
  assert.ok(result.ok);
  for (const p of result.value.patterns) {
    const g = buildCheckerGeometry(p);
    const d = toCompactSvgPathData(g);
    const rings = readCompact(d);
    assert.equal(rings.length, g.cells.length, p.id);
    rings.forEach((pts, r) => {
      const ring = g.cells[r]!;
      for (let i = 0; i < ring.length; i += 2) {
        // 0.5 px simplification tolerance + up to 0.71 px of rounding.
        assert.ok(distToRing(ring[i]!, ring[i + 1]!, pts) <= 1.21, `${p.id} ring ${r} point ${i / 2}`);
      }
    });
    assert.ok(d.length < toSvgPathData(g).length / 2, `${p.id}: ${d.length} vs ${toSvgPathData(g).length}`);
  }
});
