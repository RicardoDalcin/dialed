// GENERATED from packages/patterns/src. Do not edit here.
// Run `pnpm --filter @dialed/patterns sync:tools` after changing the source.
import { buildCheckerGeometry, type CheckerGeometry } from './geometry';
import type { CheckerPattern } from './spec';

const fmt = (v: number) => {
  const r = Math.round(v * 100) / 100;
  return Object.is(r, -0) ? '0' : String(r);
};

/** SVG path `d` for every odd cell, in artboard px. */
export function toSvgPathData(geometry: CheckerGeometry): string {
  const parts: string[] = [];
  for (const ring of geometry.cells) {
    let d = `M${fmt(ring[0]!)} ${fmt(ring[1]!)}`;
    for (let i = 2; i < ring.length; i += 2) d += `L${fmt(ring[i]!)} ${fmt(ring[i + 1]!)}`;
    parts.push(`${d}Z`);
  }
  return parts.join('');
}

export interface SvgOptions {
  /** Output width in px. Height follows the pattern's aspect ratio. Defaults to the design width. */
  width?: number;
}

/** Self-contained SVG document for a pattern. */
export function toSvg(pattern: CheckerPattern, options: SvgOptions = {}): string {
  const g = buildCheckerGeometry(pattern);
  const outW = options.width ?? g.width;
  const outH = (outW / g.width) * g.height;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${fmt(outW)}" height="${fmt(outH)}" viewBox="0 0 ${g.width} ${g.height}">`,
    `<rect width="${g.width}" height="${g.height}" fill="${g.background}"/>`,
    `<path fill="${g.foreground}" d="${toSvgPathData(g)}"/>`,
    `</svg>`,
  ].join('');
}

/** The subset of CanvasRenderingContext2D we need; works with DOM, OffscreenCanvas and node-canvas. */
export interface Canvas2DLike {
  save(): void;
  restore(): void;
  beginPath(): void;
  moveTo(x: number, y: number): void;
  lineTo(x: number, y: number): void;
  closePath(): void;
  fill(): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  rect(x: number, y: number, w: number, h: number): void;
  clip(): void;
  scale(x: number, y: number): void;
  translate(x: number, y: number): void;
  fillStyle: unknown;
}

export interface DrawOptions {
  /** Target rect in the context's coordinate space. Defaults to the design size at the origin. */
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  /** Skip the `a` fill (e.g. when the host draws its own background). */
  skipBackground?: boolean;
}

/** Draw a pattern (or prebuilt geometry) into a 2D canvas context. */
export function drawToCanvas(
  ctx: Canvas2DLike,
  source: CheckerPattern | CheckerGeometry,
  options: DrawOptions = {},
): void {
  const g = 'cells' in source ? source : buildCheckerGeometry(source);
  const x = options.x ?? 0;
  const y = options.y ?? 0;
  const w = options.width ?? g.width;
  const h = options.height ?? g.height;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(w / g.width, h / g.height);
  ctx.beginPath();
  ctx.rect(0, 0, g.width, g.height);
  ctx.clip();
  if (!options.skipBackground) {
    ctx.fillStyle = g.background;
    ctx.fillRect(0, 0, g.width, g.height);
  }
  ctx.fillStyle = g.foreground;
  ctx.beginPath();
  for (const ring of g.cells) {
    ctx.moveTo(ring[0]!, ring[1]!);
    for (let i = 2; i < ring.length; i += 2) ctx.lineTo(ring[i]!, ring[i + 1]!);
    ctx.closePath();
  }
  ctx.fill();
  ctx.restore();
}

export interface CompactPathOptions {
  /** Drop points closer than this to the simplified outline, in artboard px. Default 0.5. */
  tolerance?: number;
  /** Decimal places kept. Default 0 (whole artboard px). */
  precision?: number;
}

/**
 * A much smaller path `d` for shipping prebuilt checkers in an app bundle.
 * Each cell is simplified (Douglas–Peucker), rounded, and written with
 * relative line commands. Rounding happens before the deltas, so errors
 * never accumulate along a ring.
 */
export function toCompactSvgPathData(geometry: CheckerGeometry, options: CompactPathOptions = {}): string {
  const tolerance = options.tolerance ?? 0.5;
  const k = 10 ** (options.precision ?? 0);
  const q = (v: number) => Math.round(v * k);
  const num = (n: number) => {
    const s = String(n / k);
    return n < 0 ? s : ` ${s}`;
  };
  let out = '';
  for (const ring of geometry.cells) {
    const keep = simplifyRing(ring, tolerance);
    let px = q(ring[keep[0]!]!);
    let py = q(ring[keep[0]! + 1]!);
    let d = `M${px / k}${num(py)}l`;
    let first = true;
    for (let j = 1; j < keep.length; j++) {
      const x = q(ring[keep[j]!]!);
      const y = q(ring[keep[j]! + 1]!);
      if (x === px && y === py) continue;
      d += (first ? String((x - px) / k) : num(x - px)) + num(y - py);
      first = false;
      px = x;
      py = y;
    }
    out += `${d}z`;
  }
  return out;
}

/** Indices (into the flat ring) of the points Douglas–Peucker keeps. */
function simplifyRing(ring: number[], tolerance: number): number[] {
  const n = ring.length / 2;
  if (n <= 3) return Array.from({ length: n }, (_, i) => i * 2);
  // Anchor the closed ring at point 0 and the point farthest from it.
  let far = 0;
  let best = -1;
  for (let i = 1; i < n; i++) {
    const dx = ring[i * 2]! - ring[0]!;
    const dy = ring[i * 2 + 1]! - ring[1]!;
    const dd = dx * dx + dy * dy;
    if (dd > best) {
      best = dd;
      far = i;
    }
  }
  const mark = new Uint8Array(n + 1);
  mark[0] = mark[far] = mark[n] = 1;
  const t2 = tolerance * tolerance;
  const pt = (i: number) => i % n;
  const stack: [number, number][] = [
    [0, far],
    [far, n],
  ];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    if (b - a < 2) continue;
    const ax = ring[pt(a) * 2]!;
    const ay = ring[pt(a) * 2 + 1]!;
    const bx = ring[pt(b) * 2]!;
    const by = ring[pt(b) * 2 + 1]!;
    const vx = bx - ax;
    const vy = by - ay;
    const len2 = vx * vx + vy * vy;
    let worst = -1;
    let at = -1;
    for (let i = a + 1; i < b; i++) {
      const x = ring[pt(i) * 2]! - ax;
      const y = ring[pt(i) * 2 + 1]! - ay;
      // Distance to the segment, not the line: warped outlines can fold back
      // past an endpoint, and a line test would drop those points.
      const t = len2 ? Math.max(0, Math.min(1, (x * vx + y * vy) / len2)) : 0;
      const dx = x - t * vx;
      const dy = y - t * vy;
      const d2 = dx * dx + dy * dy;
      if (d2 > worst) {
        worst = d2;
        at = i;
      }
    }
    if (worst > t2) {
      mark[at] = 1;
      stack.push([a, at], [at, b]);
    }
  }
  const keep: number[] = [];
  for (let i = 0; i < n; i++) if (mark[i]) keep.push(i * 2);
  return keep;
}
