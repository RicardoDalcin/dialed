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
