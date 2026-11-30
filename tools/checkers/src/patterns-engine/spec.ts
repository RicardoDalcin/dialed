// GENERATED from packages/patterns/src. Do not edit here.
// Run `pnpm --filter @dialed/patterns sync:tools` after changing the source.
import type { FractalMode, NoiseAlgorithm } from './noise';

export const PATTERN_SPEC_VERSION = 1;

/** Grid coordinates are in cells; positions are fractions of the artboard (0–1). */
export type Vec2 = [number, number];

export interface NoiseDistortion {
  type: 'noise';
  algorithm: NoiseAlgorithm;
  seed: number;
  /** Peak displacement, measured in cells. */
  amplitude: number;
  /** Noise features across the artboard's shorter side. */
  frequency: number;
  octaves: number;
  lacunarity: number;
  gain: number;
  fractal: FractalMode;
  /** `vector`: two independent noise fields push x/y. `curl`: swirling, fold-free flow. */
  flow: 'vector' | 'curl';
  /** Domain warp: feeds the noise its own output before sampling. 0 disables. */
  warp: number;
}

export interface WaveDistortion {
  type: 'wave';
  /** Which axis gets pushed. `x` bends vertical lines, `y` bends horizontal lines. */
  axis: 'x' | 'y' | 'both';
  /** Peak displacement, measured in cells. */
  amplitude: number;
  /** Full waves across the artboard's shorter side. */
  frequency: number;
  /** Degrees. */
  phase: number;
}

export interface SwirlDistortion {
  type: 'swirl';
  center: Vec2;
  /** Fraction of the artboard's shorter side. */
  radius: number;
  /** Degrees of rotation at the centre, easing to 0 at the radius. Negative = counter-clockwise. */
  strength: number;
}

export interface BulgeDistortion {
  type: 'bulge';
  center: Vec2;
  /** Fraction of the artboard's shorter side. */
  radius: number;
  /** Positive bulges outward (fisheye), negative pinches inward. Range -2…2. */
  strength: number;
}

export interface RippleDistortion {
  type: 'ripple';
  center: Vec2;
  /** Peak radial displacement, measured in cells. */
  amplitude: number;
  /** Distance between crests, as a fraction of the artboard's shorter side. */
  wavelength: number;
  /** How fast the ripple fades with distance. 0 = no falloff. */
  decay: number;
  /** Degrees. */
  phase: number;
}

export type Distortion =
  | NoiseDistortion
  | WaveDistortion
  | SwirlDistortion
  | BulgeDistortion
  | RippleDistortion;

export type DistortionType = Distortion['type'];

export interface CheckerPattern {
  id: string;
  name: string;
  type: 'checker';
  /** Design size in px. Renderers scale uniformly to any output size. */
  size: { width: number; height: number };
  grid: {
    columns: number;
    rows: number;
    /** Degrees, around the artboard centre. */
    rotation: number;
    /** Shift in cells. Animate this to scroll the pattern. */
    offset: Vec2;
  };
  /** `a` fills the artboard and the even cells, `b` fills the odd cells. CSS hex colours. */
  colors: { a: string; b: string };
  /** Edge subdivisions per cell. Higher = smoother curves, heavier paths. */
  detail: number;
  /** Applied in order: each map displaces the output of the previous one. */
  distortions: Distortion[];
}

export interface PatternDocument {
  $schema?: string;
  version: typeof PATTERN_SPEC_VERSION;
  patterns: CheckerPattern[];
}

// ---------------------------------------------------------------------------
// Defaults

export const DISTORTION_DEFAULTS: { [K in DistortionType]: Extract<Distortion, { type: K }> } = {
  noise: {
    type: 'noise',
    algorithm: 'simplex',
    seed: 1,
    amplitude: 0.6,
    frequency: 2,
    octaves: 3,
    lacunarity: 2,
    gain: 0.5,
    fractal: 'fbm',
    flow: 'vector',
    warp: 0,
  },
  wave: { type: 'wave', axis: 'x', amplitude: 0.5, frequency: 1.5, phase: 0 },
  swirl: { type: 'swirl', center: [0.5, 0.5], radius: 0.45, strength: 120 },
  bulge: { type: 'bulge', center: [0.5, 0.5], radius: 0.45, strength: 0.8 },
  ripple: { type: 'ripple', center: [0.5, 0.5], amplitude: 0.35, wavelength: 0.18, decay: 1.5, phase: 0 },
};

export const DEFAULT_PATTERN: CheckerPattern = {
  id: 'checker',
  name: 'Checker',
  type: 'checker',
  size: { width: 1080, height: 1080 },
  grid: { columns: 8, rows: 8, rotation: 0, offset: [0, 0] },
  colors: { a: '#F2EDE4', b: '#2B1D14' },
  detail: 16,
  distortions: [],
};

export const LIMITS = {
  columns: [1, 128],
  rows: [1, 128],
  detail: [1, 64],
  octaves: [1, 8],
  size: [1, 16384],
} as const;

// ---------------------------------------------------------------------------
// Parsing: accepts partial input (agents may omit anything with a default),
// returns a fully populated spec or a list of human-readable errors.

export type ParseResult<T> = { ok: true; value: T } | { ok: false; errors: string[] };

const isObj = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const HEX = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;

class Reader {
  errors: string[] = [];

  num(src: Record<string, unknown>, key: string, path: string, fallback: number, range?: readonly [number, number]) {
    const v = src[key];
    if (v === undefined) return fallback;
    if (typeof v !== 'number' || !Number.isFinite(v)) {
      this.errors.push(`${path}.${key} must be a finite number`);
      return fallback;
    }
    if (range && (v < range[0] || v > range[1])) {
      this.errors.push(`${path}.${key} must be between ${range[0]} and ${range[1]} (got ${v})`);
      return fallback;
    }
    return v;
  }

  int(src: Record<string, unknown>, key: string, path: string, fallback: number, range?: readonly [number, number]) {
    const v = this.num(src, key, path, fallback, range);
    if (!Number.isInteger(v)) {
      this.errors.push(`${path}.${key} must be an integer`);
      return fallback;
    }
    return v;
  }

  oneOf<T extends string>(src: Record<string, unknown>, key: string, path: string, fallback: T, options: readonly T[]): T {
    const v = src[key];
    if (v === undefined) return fallback;
    if (typeof v !== 'string' || !options.includes(v as T)) {
      this.errors.push(`${path}.${key} must be one of ${options.map((o) => `"${o}"`).join(', ')}`);
      return fallback;
    }
    return v as T;
  }

  str(src: Record<string, unknown>, key: string, path: string, fallback: string) {
    const v = src[key];
    if (v === undefined) return fallback;
    if (typeof v !== 'string' || v.length === 0) {
      this.errors.push(`${path}.${key} must be a non-empty string`);
      return fallback;
    }
    return v;
  }

  color(src: Record<string, unknown>, key: string, path: string, fallback: string) {
    const v = this.str(src, key, path, fallback);
    if (!HEX.test(v)) {
      this.errors.push(`${path}.${key} must be a hex colour like "#2B1D14"`);
      return fallback;
    }
    return v.toUpperCase();
  }

  vec2(src: Record<string, unknown>, key: string, path: string, fallback: Vec2): Vec2 {
    const v = src[key];
    if (v === undefined) return [...fallback];
    if (!Array.isArray(v) || v.length !== 2 || !v.every((n) => typeof n === 'number' && Number.isFinite(n))) {
      this.errors.push(`${path}.${key} must be a [x, y] pair of numbers`);
      return [...fallback];
    }
    return [v[0], v[1]];
  }

  obj(src: Record<string, unknown>, key: string, path: string): Record<string, unknown> {
    const v = src[key];
    if (v === undefined) return {};
    if (!isObj(v)) {
      this.errors.push(`${path}.${key} must be an object`);
      return {};
    }
    return v;
  }
}

const DISTORTION_TYPES = Object.keys(DISTORTION_DEFAULTS) as DistortionType[];

function readDistortion(r: Reader, raw: unknown, path: string): Distortion | null {
  if (!isObj(raw)) {
    r.errors.push(`${path} must be an object`);
    return null;
  }
  const type = raw.type;
  if (typeof type !== 'string' || !DISTORTION_TYPES.includes(type as DistortionType)) {
    r.errors.push(`${path}.type must be one of ${DISTORTION_TYPES.map((t) => `"${t}"`).join(', ')}`);
    return null;
  }
  switch (type as DistortionType) {
    case 'noise': {
      const d = DISTORTION_DEFAULTS.noise;
      return {
        type: 'noise',
        algorithm: r.oneOf(raw, 'algorithm', path, d.algorithm, ['perlin', 'simplex', 'value', 'worley']),
        seed: r.int(raw, 'seed', path, d.seed),
        amplitude: r.num(raw, 'amplitude', path, d.amplitude, [-16, 16]),
        frequency: r.num(raw, 'frequency', path, d.frequency, [0, 64]),
        octaves: r.int(raw, 'octaves', path, d.octaves, LIMITS.octaves),
        lacunarity: r.num(raw, 'lacunarity', path, d.lacunarity, [1, 4]),
        gain: r.num(raw, 'gain', path, d.gain, [0, 1]),
        fractal: r.oneOf(raw, 'fractal', path, d.fractal, ['fbm', 'ridged', 'billow']),
        flow: r.oneOf(raw, 'flow', path, d.flow, ['vector', 'curl']),
        warp: r.num(raw, 'warp', path, d.warp, [0, 8]),
      };
    }
    case 'wave': {
      const d = DISTORTION_DEFAULTS.wave;
      return {
        type: 'wave',
        axis: r.oneOf(raw, 'axis', path, d.axis, ['x', 'y', 'both']),
        amplitude: r.num(raw, 'amplitude', path, d.amplitude, [-16, 16]),
        frequency: r.num(raw, 'frequency', path, d.frequency, [0, 64]),
        phase: r.num(raw, 'phase', path, d.phase),
      };
    }
    case 'swirl': {
      const d = DISTORTION_DEFAULTS.swirl;
      return {
        type: 'swirl',
        center: r.vec2(raw, 'center', path, d.center),
        radius: r.num(raw, 'radius', path, d.radius, [0, 4]),
        strength: r.num(raw, 'strength', path, d.strength, [-1440, 1440]),
      };
    }
    case 'bulge': {
      const d = DISTORTION_DEFAULTS.bulge;
      return {
        type: 'bulge',
        center: r.vec2(raw, 'center', path, d.center),
        radius: r.num(raw, 'radius', path, d.radius, [0, 4]),
        strength: r.num(raw, 'strength', path, d.strength, [-2, 2]),
      };
    }
    case 'ripple': {
      const d = DISTORTION_DEFAULTS.ripple;
      return {
        type: 'ripple',
        center: r.vec2(raw, 'center', path, d.center),
        amplitude: r.num(raw, 'amplitude', path, d.amplitude, [-16, 16]),
        wavelength: r.num(raw, 'wavelength', path, d.wavelength, [0.005, 4]),
        decay: r.num(raw, 'decay', path, d.decay, [0, 32]),
        phase: r.num(raw, 'phase', path, d.phase),
      };
    }
  }
}

function readPattern(r: Reader, raw: unknown, path: string): CheckerPattern | null {
  if (!isObj(raw)) {
    r.errors.push(`${path} must be an object`);
    return null;
  }
  const d = DEFAULT_PATTERN;
  if (raw.type !== undefined && raw.type !== 'checker') {
    r.errors.push(`${path}.type must be "checker"`);
  }
  const size = r.obj(raw, 'size', path);
  const grid = r.obj(raw, 'grid', path);
  const colors = r.obj(raw, 'colors', path);
  const rawDistortions = raw.distortions;
  let distortions: Distortion[] = [];
  if (rawDistortions !== undefined) {
    if (!Array.isArray(rawDistortions)) {
      r.errors.push(`${path}.distortions must be an array`);
    } else {
      distortions = rawDistortions
        .map((item, i) => readDistortion(r, item, `${path}.distortions[${i}]`))
        .filter((x): x is Distortion => x !== null);
    }
  }
  return {
    id: r.str(raw, 'id', path, d.id),
    name: r.str(raw, 'name', path, typeof raw.id === 'string' ? raw.id : d.name),
    type: 'checker',
    size: {
      width: r.num(size, 'width', `${path}.size`, d.size.width, LIMITS.size),
      height: r.num(size, 'height', `${path}.size`, d.size.height, LIMITS.size),
    },
    grid: {
      columns: r.int(grid, 'columns', `${path}.grid`, d.grid.columns, LIMITS.columns),
      rows: r.int(grid, 'rows', `${path}.grid`, d.grid.rows, LIMITS.rows),
      rotation: r.num(grid, 'rotation', `${path}.grid`, d.grid.rotation),
      offset: r.vec2(grid, 'offset', `${path}.grid`, d.grid.offset),
    },
    colors: {
      a: r.color(colors, 'a', `${path}.colors`, d.colors.a),
      b: r.color(colors, 'b', `${path}.colors`, d.colors.b),
    },
    detail: r.int(raw, 'detail', path, d.detail, LIMITS.detail),
    distortions,
  };
}

/** Parse one pattern. Missing fields take defaults; invalid fields are errors. */
export function parsePattern(raw: unknown): ParseResult<CheckerPattern> {
  const r = new Reader();
  const value = readPattern(r, raw, 'pattern');
  return value && r.errors.length === 0 ? { ok: true, value } : { ok: false, errors: r.errors };
}

/** Parse a pattern document (`{ version, patterns: [...] }`). A bare pattern object is also accepted. */
export function parsePatternDocument(raw: unknown): ParseResult<PatternDocument> {
  const r = new Reader();
  if (!isObj(raw)) return { ok: false, errors: ['document must be a JSON object'] };
  const list = Array.isArray(raw.patterns) ? raw.patterns : 'grid' in raw || 'distortions' in raw ? [raw] : null;
  if (!list) return { ok: false, errors: ['document.patterns must be an array of patterns'] };
  if (raw.version !== undefined && raw.version !== PATTERN_SPEC_VERSION) {
    r.errors.push(`document.version must be ${PATTERN_SPEC_VERSION}`);
  }
  const patterns = list
    .map((p, i) => readPattern(r, p, `patterns[${i}]`))
    .filter((p): p is CheckerPattern => p !== null);
  const ids = new Set<string>();
  for (const p of patterns) {
    if (ids.has(p.id)) r.errors.push(`duplicate pattern id "${p.id}"`);
    ids.add(p.id);
  }
  if (r.errors.length) return { ok: false, errors: r.errors };
  return { ok: true, value: { $schema: PATTERN_SCHEMA_ID, version: PATTERN_SPEC_VERSION, patterns } };
}

export const PATTERN_SCHEMA_ID = 'urn:dialed:pattern:v1';

export function createPatternDocument(patterns: CheckerPattern[]): PatternDocument {
  return { $schema: PATTERN_SCHEMA_ID, version: PATTERN_SPEC_VERSION, patterns };
}
