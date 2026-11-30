import {
  type CheckerPattern,
  createPatternDocument,
  type Distortion,
  type PatternDocument,
} from "../patterns-engine";
import { type DistortionMap, TARGETS } from "./checker-controls";

// Single mapping from Toolcraft control values to the portable pattern spec.
// Preview, PNG export and the JSON actions all go through here, so what you
// see is exactly what an agent gets.

type Values = Readonly<Record<string, unknown>>;

const num = (values: Values, target: string, fallback: number): number => {
  const v = values[target];
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "" && Number.isFinite(Number(v))) return Number(v);
  return fallback;
};

const str = <T extends string>(values: Values, target: string, fallback: T): T => {
  const v = values[target];
  return typeof v === "string" && v.length > 0 ? (v as T) : fallback;
};

const round = (v: number, digits = 4) => {
  const f = 10 ** digits;
  return Math.round(v * f) / f;
};

/** Vector pad value (-1…1 per axis, y down) → artboard fraction (0…1). */
function readCenter(values: Values): [number, number] {
  const v = values[TARGETS.center];
  const pad = typeof v === "object" && v !== null ? (v as { x?: unknown; y?: unknown }) : {};
  const axis = (a: unknown) => {
    const n = typeof a === "number" ? a : Number(a);
    return Number.isFinite(n) ? n : 0;
  };
  return [round(0.5 + axis(pad.x) / 2), round(0.5 + axis(pad.y) / 2)];
}

function readDistortion(values: Values): Distortion | null {
  const map = str<DistortionMap>(values, TARGETS.map, "none");
  switch (map) {
    case "none":
      return null;
    case "noise":
      return {
        type: "noise",
        algorithm: str(values, TARGETS.algorithm, "simplex"),
        seed: Math.round(num(values, TARGETS.seed, 1)),
        amplitude: num(values, TARGETS.amplitude, 0.6),
        frequency: num(values, TARGETS.frequency, 2),
        octaves: Math.round(num(values, TARGETS.octaves, 3)),
        lacunarity: num(values, TARGETS.lacunarity, 2),
        gain: num(values, TARGETS.gain, 0.5),
        fractal: str(values, TARGETS.fractal, "fbm"),
        flow: str(values, TARGETS.flow, "vector"),
        warp: num(values, TARGETS.warp, 0),
      };
    case "wave":
      return {
        type: "wave",
        axis: str(values, TARGETS.axis, "x"),
        amplitude: num(values, TARGETS.amplitude, 0.6),
        frequency: num(values, TARGETS.frequency, 2),
        phase: num(values, TARGETS.phase, 0),
      };
    case "swirl":
      return {
        type: "swirl",
        center: readCenter(values),
        radius: num(values, TARGETS.radius, 0.45),
        strength: num(values, TARGETS.twist, 120),
      };
    case "bulge":
      return {
        type: "bulge",
        center: readCenter(values),
        radius: num(values, TARGETS.radius, 0.45),
        strength: num(values, TARGETS.bulge, 0.8),
      };
    case "ripple":
      return {
        type: "ripple",
        center: readCenter(values),
        amplitude: num(values, TARGETS.amplitude, 0.6),
        wavelength: num(values, TARGETS.wavelength, 0.18),
        decay: num(values, TARGETS.decay, 1.5),
        phase: num(values, TARGETS.phase, 0),
      };
  }
}

/** "#RRGGBB" → "#RRGGBB00" when the background is switched off. */
const transparent = (hex: string) => (hex.length === 7 ? `${hex}00` : hex);

export function readCheckerPattern(
  values: Values,
  size: Readonly<{ width: number; height: number }>,
): CheckerPattern {
  const id = str(values, TARGETS.name, "checker").trim().replace(/\s+/g, "-") || "checker";
  const background = str(values, TARGETS.background, "#F2EDE4").toUpperCase();
  const includeBackground = values[TARGETS.includeBackground] !== false;
  const distortion = readDistortion(values);
  return {
    id,
    name: id,
    type: "checker",
    size: { width: Math.round(size.width), height: Math.round(size.height) },
    grid: {
      columns: Math.round(num(values, TARGETS.columns, 8)),
      rows: Math.round(num(values, TARGETS.rows, 8)),
      rotation: num(values, TARGETS.rotation, 0),
      offset: [0, 0],
    },
    colors: {
      a: includeBackground ? background : transparent(background),
      b: str(values, TARGETS.color, "#2B1D14").toUpperCase(),
    },
    detail: Math.round(num(values, TARGETS.detail, 16)),
    distortions: distortion ? [distortion] : [],
  };
}

export function readCheckerDocument(
  values: Values,
  size: Readonly<{ width: number; height: number }>,
): PatternDocument {
  return createPatternDocument([readCheckerPattern(values, size)]);
}

/** Centered world-space artboard rect, matching Toolcraft's finite artboard. */
export function artboardRect(size: Readonly<{ width: number; height: number }>) {
  return { height: size.height, width: size.width, x: -size.width / 2, y: -size.height / 2 };
}
