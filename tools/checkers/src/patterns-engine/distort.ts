// GENERATED from packages/patterns/src. Do not edit here.
// Run `pnpm --filter @dialed/patterns sync:tools` after changing the source.
import { createNoise, fractal, type Noise2D } from './noise';
import type { Distortion } from './spec';

/** Maps a point in artboard px to its displaced position. */
export type Warp = (x: number, y: number, out: { x: number; y: number }) => void;

export interface WarpContext {
  width: number;
  height: number;
  /** Shorter artboard side; the unit for frequencies, radii and wavelengths. */
  unit: number;
  /** Cell size in px (geometric mean of cell w/h); the unit for amplitudes. */
  cell: number;
}

const DEG = Math.PI / 180;
const TAU = Math.PI * 2;
// Large offsets decorrelate the x/y displacement fields drawn from one noise.
const OFFSET_A = 131.7;
const OFFSET_B = 271.3;

function noiseWarp(d: Extract<Distortion, { type: 'noise' }>, ctx: WarpContext): Warp {
  const field: Noise2D = fractal(createNoise(d.algorithm, d.seed), {
    octaves: d.octaves,
    lacunarity: d.lacunarity,
    gain: d.gain,
    mode: d.fractal,
  });
  const scale = d.frequency / ctx.unit;
  const amp = d.amplitude * ctx.cell;
  const warp = d.warp;

  // Domain warp: the field distorts its own lookup position.
  const lookup = (x: number, y: number, out: { x: number; y: number }) => {
    let px = x * scale;
    let py = y * scale;
    if (warp > 0) {
      const qx = field(px + OFFSET_B, py + OFFSET_A);
      const qy = field(px - OFFSET_A, py - OFFSET_B);
      px += warp * qx;
      py += warp * qy;
    }
    out.x = px;
    out.y = py;
  };

  if (d.flow === 'curl') {
    // Advect each point along the curl of the field (perpendicular to its
    // gradient). The flow is divergence-free and integrated in small steps, so
    // neighbouring points travel together: cells swirl and stretch instead of
    // folding over each other.
    const eps = 0.01;
    const steps = CURL_STEPS;
    // Each octave contributes gradient ∝ (lacunarity·gain)^o; normalise so the
    // typical curl magnitude is ~1 and amplitude keeps meaning "cells".
    let num = 0;
    let den = 0;
    for (let o = 0, g = 1, f = 1; o < Math.max(1, Math.round(d.octaves)); o++, g *= d.gain, f *= d.lacunarity) {
      num += g * f;
      den += g;
    }
    const norm = CURL_BASE_GRADIENT * (den > 0 ? num / den : 1);
    const stepLen = amp / steps / norm;
    const p = { x: 0, y: 0 };
    return (x, y, out) => {
      let cx = x;
      let cy = y;
      for (let s = 0; s < steps; s++) {
        lookup(cx, cy, p);
        const gx = (field(p.x + eps, p.y) - field(p.x - eps, p.y)) / (2 * eps);
        const gy = (field(p.x, p.y + eps) - field(p.x, p.y - eps)) / (2 * eps);
        cx += gy * stepLen;
        cy -= gx * stepLen;
      }
      out.x = cx;
      out.y = cy;
    };
  }

  const p = { x: 0, y: 0 };
  return (x, y, out) => {
    lookup(x, y, p);
    out.x = x + field(p.x + OFFSET_A, p.y) * amp;
    out.y = y + field(p.x, p.y + OFFSET_B) * amp;
  };
}

/** Integration steps for curl flow; more = smoother paths, linear cost. */
const CURL_STEPS = 6;
/** Typical gradient magnitude of single-octave unit-frequency noise. */
const CURL_BASE_GRADIENT = 4;

function waveWarp(d: Extract<Distortion, { type: 'wave' }>, ctx: WarpContext): Warp {
  const k = (TAU * d.frequency) / ctx.unit;
  const amp = d.amplitude * ctx.cell;
  const phase = d.phase * DEG;
  const pushX = d.axis === 'x' || d.axis === 'both';
  const pushY = d.axis === 'y' || d.axis === 'both';
  return (x, y, out) => {
    out.x = pushX ? x + Math.sin(y * k + phase) * amp : x;
    out.y = pushY ? y + Math.sin(x * k + phase) * amp : y;
  };
}

function swirlWarp(d: Extract<Distortion, { type: 'swirl' }>, ctx: WarpContext): Warp {
  const cx = d.center[0] * ctx.width;
  const cy = d.center[1] * ctx.height;
  const radius = d.radius * ctx.unit;
  const strength = d.strength * DEG;
  return (x, y, out) => {
    const dx = x - cx;
    const dy = y - cy;
    const r = Math.sqrt(dx * dx + dy * dy);
    if (radius <= 0 || r >= radius) {
      out.x = x;
      out.y = y;
      return;
    }
    const t = 1 - r / radius;
    const a = strength * t * t;
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    out.x = cx + dx * cos - dy * sin;
    out.y = cy + dx * sin + dy * cos;
  };
}

function bulgeWarp(d: Extract<Distortion, { type: 'bulge' }>, ctx: WarpContext): Warp {
  const cx = d.center[0] * ctx.width;
  const cy = d.center[1] * ctx.height;
  const radius = d.radius * ctx.unit;
  // exponent < 1 pushes points outward (bulge), > 1 pulls them in (pinch).
  const exponent = Math.pow(2, -d.strength);
  return (x, y, out) => {
    const dx = x - cx;
    const dy = y - cy;
    const r = Math.sqrt(dx * dx + dy * dy);
    if (radius <= 0 || r >= radius || r === 0) {
      out.x = x;
      out.y = y;
      return;
    }
    const s = Math.pow(r / radius, exponent) * (radius / r);
    out.x = cx + dx * s;
    out.y = cy + dy * s;
  };
}

function rippleWarp(d: Extract<Distortion, { type: 'ripple' }>, ctx: WarpContext): Warp {
  const cx = d.center[0] * ctx.width;
  const cy = d.center[1] * ctx.height;
  const k = TAU / (d.wavelength * ctx.unit);
  const amp = d.amplitude * ctx.cell;
  const decay = d.decay / ctx.unit;
  const phase = d.phase * DEG;
  return (x, y, out) => {
    const dx = x - cx;
    const dy = y - cy;
    const r = Math.sqrt(dx * dx + dy * dy);
    if (r === 0) {
      out.x = x;
      out.y = y;
      return;
    }
    const push = Math.sin(r * k - phase) * amp * Math.exp(-decay * r);
    out.x = x + (dx / r) * push;
    out.y = y + (dy / r) * push;
  };
}

export function createWarp(d: Distortion, ctx: WarpContext): Warp {
  switch (d.type) {
    case 'noise':
      return noiseWarp(d, ctx);
    case 'wave':
      return waveWarp(d, ctx);
    case 'swirl':
      return swirlWarp(d, ctx);
    case 'bulge':
      return bulgeWarp(d, ctx);
    case 'ripple':
      return rippleWarp(d, ctx);
  }
}

/** Compose a stack of distortions, applied in order. */
export function composeWarps(list: Distortion[], ctx: WarpContext): Warp {
  const warps = list.map((d) => createWarp(d, ctx));
  if (warps.length === 0) {
    return (x, y, out) => {
      out.x = x;
      out.y = y;
    };
  }
  const tmp = { x: 0, y: 0 };
  return (x, y, out) => {
    tmp.x = x;
    tmp.y = y;
    for (const w of warps) w(tmp.x, tmp.y, tmp);
    out.x = tmp.x;
    out.y = tmp.y;
  };
}

/** Upper bound (in cells) for how far a stack can move a point; sizes the overscan. */
export function maxDisplacementCells(list: Distortion[], ctx: WarpContext): number {
  let total = 0;
  for (const d of list) {
    switch (d.type) {
      case 'noise':
        // Domain warp doesn't add displacement, but curl can overshoot a little.
        total += Math.abs(d.amplitude) * (d.flow === 'curl' ? 1.5 : 1);
        break;
      case 'wave':
      case 'ripple':
        total += Math.abs(d.amplitude);
        break;
      case 'swirl':
      case 'bulge':
        total += (d.radius * ctx.unit) / ctx.cell;
        break;
    }
  }
  return total;
}
