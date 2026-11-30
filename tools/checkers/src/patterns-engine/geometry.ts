// GENERATED from packages/patterns/src. Do not edit here.
// Run `pnpm --filter @dialed/patterns sync:tools` after changing the source.
import { composeWarps, maxDisplacementCells, type WarpContext } from './distort';
import type { CheckerPattern } from './spec';

export interface CheckerGeometry {
  width: number;
  height: number;
  /** Fills the whole artboard (and therefore the even cells). */
  background: string;
  /** Fill for every polygon in `cells`. */
  foreground: string;
  /** Odd cells as flat [x0, y0, x1, y1, …] rings in artboard px, closed implicitly. */
  cells: number[][];
}

/** Hard ceiling on generated cells so a hostile spec can't hang a renderer. */
const MAX_CELLS = 40_000;

/**
 * Build the warped checker. Lattice lines are sampled once and shared between
 * neighbouring cells, so adjacent edges match exactly and never show seams.
 */
export function buildCheckerGeometry(pattern: CheckerPattern): CheckerGeometry {
  const { width, height } = pattern.size;
  const { columns, rows, rotation, offset } = pattern.grid;
  const cellW = width / columns;
  const cellH = height / rows;
  const ctx: WarpContext = {
    width,
    height,
    unit: Math.min(width, height),
    cell: Math.sqrt(cellW * cellH),
  };
  const warp = composeWarps(pattern.distortions, ctx);
  const n = Math.max(1, Math.round(pattern.detail));

  // Grid space: cell (i, j) spans [i, i+1] × [j, j+1]; the artboard centre sits
  // at grid (columns/2 - offset.x, rows/2 - offset.y) before rotation.
  const cx = width / 2;
  const cy = height / 2;
  const theta = (rotation * Math.PI) / 180;
  const cos = Math.cos(theta);
  const sin = Math.sin(theta);
  const toArtboard = (gx: number, gy: number, out: { x: number; y: number }) => {
    const lx = (gx + offset[0]) * cellW - cx;
    const ly = (gy + offset[1]) * cellH - cy;
    warp(cx + lx * cos - ly * sin, cy + lx * sin + ly * cos, out);
  };

  // Cover the rotated artboard plus however far the distortions can drag cells in.
  const margin = Math.ceil(maxDisplacementCells(pattern.distortions, ctx)) + 1;
  let minI = Infinity, maxI = -Infinity, minJ = Infinity, maxJ = -Infinity;
  for (const [px, py] of [[0, 0], [width, 0], [0, height], [width, height]] as const) {
    // Inverse of the rotation + offset mapping above.
    const dx = px - cx;
    const dy = py - cy;
    const gx = (dx * cos + dy * sin + cx) / cellW - offset[0];
    const gy = (-dx * sin + dy * cos + cy) / cellH - offset[1];
    minI = Math.min(minI, gx); maxI = Math.max(maxI, gx);
    minJ = Math.min(minJ, gy); maxJ = Math.max(maxJ, gy);
  }
  let i0 = Math.floor(minI) - margin;
  let i1 = Math.ceil(maxI) + margin;
  let j0 = Math.floor(minJ) - margin;
  let j1 = Math.ceil(maxJ) + margin;
  // Clamp around the centre if the requested coverage is absurd.
  while ((i1 - i0) * (j1 - j0) > MAX_CELLS) {
    i0++; i1--; j0++; j1--;
  }
  const nx = i1 - i0;
  const ny = j1 - j0;

  // Horizontal lattice lines: ny+1 lines, each nx*n+1 points.
  // Vertical lattice lines:   nx+1 lines, each ny*n+1 points.
  const hStride = nx * n + 1;
  const vStride = ny * n + 1;
  const hLines = new Float64Array((ny + 1) * hStride * 2);
  const vLines = new Float64Array((nx + 1) * vStride * 2);
  const p = { x: 0, y: 0 };
  for (let j = 0; j <= ny; j++) {
    for (let k = 0; k < hStride; k++) {
      toArtboard(i0 + k / n, j0 + j, p);
      const o = (j * hStride + k) * 2;
      hLines[o] = p.x;
      hLines[o + 1] = p.y;
    }
  }
  for (let i = 0; i <= nx; i++) {
    for (let k = 0; k < vStride; k++) {
      toArtboard(i0 + i, j0 + k / n, p);
      const o = (i * vStride + k) * 2;
      vLines[o] = p.x;
      vLines[o + 1] = p.y;
    }
  }

  const cells: number[][] = [];
  for (let j = 0; j < ny; j++) {
    for (let i = 0; i < nx; i++) {
      // Parity in absolute grid coords so the colouring doesn't flip when the window moves.
      if ((((i0 + i + j0 + j) % 2) + 2) % 2 === 0) continue;
      const ring: number[] = new Array<number>(n * 4 * 2);
      let w = 0;
      // top edge, left → right
      for (let k = 0; k < n; k++) {
        const o = (j * hStride + i * n + k) * 2;
        ring[w++] = hLines[o]!; ring[w++] = hLines[o + 1]!;
      }
      // right edge, top → bottom
      for (let k = 0; k < n; k++) {
        const o = ((i + 1) * vStride + j * n + k) * 2;
        ring[w++] = vLines[o]!; ring[w++] = vLines[o + 1]!;
      }
      // bottom edge, right → left
      for (let k = n; k > 0; k--) {
        const o = ((j + 1) * hStride + i * n + k) * 2;
        ring[w++] = hLines[o]!; ring[w++] = hLines[o + 1]!;
      }
      // left edge, bottom → top
      for (let k = n; k > 0; k--) {
        const o = (i * vStride + j * n + k) * 2;
        ring[w++] = vLines[o]!; ring[w++] = vLines[o + 1]!;
      }
      cells.push(ring);
    }
  }

  return { width, height, background: pattern.colors.a, foreground: pattern.colors.b, cells };
}
