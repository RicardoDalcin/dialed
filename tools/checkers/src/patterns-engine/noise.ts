// GENERATED from packages/patterns/src. Do not edit here.
// Run `pnpm --filter @dialed/patterns sync:tools` after changing the source.
// Seeded 2D noise. Pure integer hashing + basic float math so the same spec
// produces the same geometry in every JS runtime (browser, Node, Hermes).

export type NoiseAlgorithm = 'perlin' | 'simplex' | 'value' | 'worley';
export type FractalMode = 'fbm' | 'ridged' | 'billow';

export type Noise2D = (x: number, y: number) => number;

function hash2(ix: number, iy: number, seed: number): number {
  let h = Math.imul(ix, 0x27d4eb2d) ^ Math.imul(iy, 0x165667b1) ^ Math.imul(seed, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Uniform float in [0, 1) from a lattice coordinate. */
function hashUnit(ix: number, iy: number, seed: number): number {
  return hash2(ix, iy, seed) / 4294967296;
}

const quintic = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Eight evenly spread unit gradient directions (axes + diagonals).
const D = Math.SQRT1_2;
const GRAD_X = [1, -1, 0, 0, D, -D, D, -D];
const GRAD_Y = [0, 0, 1, -1, D, D, -D, -D];

function perlin(seed: number): Noise2D {
  const dot = (ix: number, iy: number, dx: number, dy: number) => {
    const g = hash2(ix, iy, seed) & 7;
    return GRAD_X[g]! * dx + GRAD_Y[g]! * dy;
  };
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const fx = x - ix;
    const fy = y - iy;
    const u = quintic(fx);
    const v = quintic(fy);
    const n00 = dot(ix, iy, fx, fy);
    const n10 = dot(ix + 1, iy, fx - 1, fy);
    const n01 = dot(ix, iy + 1, fx, fy - 1);
    const n11 = dot(ix + 1, iy + 1, fx - 1, fy - 1);
    // Theoretical range is about ±0.707; scale to roughly ±1.
    return lerp(lerp(n00, n10, u), lerp(n01, n11, u), v) * 1.414;
  };
}

function value(seed: number): Noise2D {
  const at = (ix: number, iy: number) => hashUnit(ix, iy, seed) * 2 - 1;
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    const u = quintic(x - ix);
    const v = quintic(y - iy);
    return lerp(lerp(at(ix, iy), at(ix + 1, iy), u), lerp(at(ix, iy + 1), at(ix + 1, iy + 1), u), v);
  };
}

const F2 = 0.5 * (Math.sqrt(3) - 1);
const G2 = (3 - Math.sqrt(3)) / 6;

function simplex(seed: number): Noise2D {
  const corner = (ix: number, iy: number, x: number, y: number) => {
    const t = 0.5 - x * x - y * y;
    if (t < 0) return 0;
    const g = hash2(ix, iy, seed) & 7;
    const t2 = t * t;
    return t2 * t2 * (GRAD_X[g]! * x + GRAD_Y[g]! * y);
  };
  return (x, y) => {
    const s = (x + y) * F2;
    const i = Math.floor(x + s);
    const j = Math.floor(y + s);
    const t = (i + j) * G2;
    const x0 = x - (i - t);
    const y0 = y - (j - t);
    const i1 = x0 > y0 ? 1 : 0;
    const j1 = x0 > y0 ? 0 : 1;
    const x1 = x0 - i1 + G2;
    const y1 = y0 - j1 + G2;
    const x2 = x0 - 1 + 2 * G2;
    const y2 = y0 - 1 + 2 * G2;
    return 70 * (corner(i, j, x0, y0) + corner(i + i1, j + j1, x1, y1) + corner(i + 1, j + 1, x2, y2));
  };
}

function worley(seed: number): Noise2D {
  return (x, y) => {
    const ix = Math.floor(x);
    const iy = Math.floor(y);
    let best = Infinity;
    for (let oy = -1; oy <= 1; oy++) {
      for (let ox = -1; ox <= 1; ox++) {
        const cx = ix + ox;
        const cy = iy + oy;
        const px = cx + hashUnit(cx, cy, seed);
        const py = cy + hashUnit(cx, cy, seed ^ 0x5bd1e995);
        const dx = px - x;
        const dy = py - y;
        const d = dx * dx + dy * dy;
        if (d < best) best = d;
      }
    }
    // F1 distance is mostly within [0, ~0.9]; centre it on zero.
    return Math.min(1, Math.sqrt(best) * 2.2) * 2 - 1;
  };
}

export function createNoise(algorithm: NoiseAlgorithm, seed: number): Noise2D {
  const s = seed | 0;
  switch (algorithm) {
    case 'perlin':
      return perlin(s);
    case 'simplex':
      return simplex(s);
    case 'value':
      return value(s);
    case 'worley':
      return worley(s);
  }
}

export interface FractalOptions {
  octaves: number;
  lacunarity: number;
  gain: number;
  mode: FractalMode;
}

/** Sum octaves of a base noise. Output is normalised to roughly [-1, 1]. */
export function fractal(base: Noise2D, opts: FractalOptions): Noise2D {
  const octaves = Math.max(1, Math.min(8, Math.round(opts.octaves)));
  return (x, y) => {
    let sum = 0;
    let amp = 1;
    let freq = 1;
    let norm = 0;
    for (let o = 0; o < octaves; o++) {
      // Per-octave offset avoids every octave sharing the lattice origin.
      let v = base(x * freq + o * 17.31, y * freq + o * 9.73);
      if (opts.mode === 'ridged') {
        const r = 1 - Math.abs(v);
        v = r * r * 2 - 1;
      } else if (opts.mode === 'billow') {
        v = Math.abs(v) * 2 - 1;
      }
      sum += v * amp;
      norm += amp;
      amp *= opts.gain;
      freq *= opts.lacunarity;
    }
    return sum / norm;
  };
}
