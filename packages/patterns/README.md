# @dialed/patterns

The pattern engine behind Dialed's checkered visuals: a JSON spec format, seeded
noise and distortion maps, and renderers that turn a spec into vector geometry.

The JSON spec is the contract. The checkers tool (`tools/checkers`) produces it,
agents can write it by hand, and the app renders it. All three go through the
same `parsePatternDocument` → `buildCheckerGeometry` path, so output is identical
everywhere.

## For agents: making a pattern without the tool

1. Write a JSON file. Only `patterns[].id` is required; everything else has a default.
   Point `$schema` at `packages/patterns/schema/pattern.schema.json` for editor validation.

   ```json
   {
     "$schema": "../../packages/patterns/schema/pattern.schema.json",
     "version": 1,
     "patterns": [
       {
         "id": "hero-melt",
         "grid": { "columns": 10, "rows": 10, "rotation": 0 },
         "colors": { "a": "#F2EDE4", "b": "#2B1D14" },
         "detail": 24,
         "distortions": [
           { "type": "noise", "algorithm": "simplex", "amplitude": 0.9, "frequency": 1.5, "warp": 1.2 }
         ]
       }
     ]
   }
   ```

2. Validate it and render SVG previews to look at:

   ```sh
   pnpm --filter @dialed/patterns patterns validate path/to/file.json
   pnpm --filter @dialed/patterns patterns render path/to/file.json --out .scratch --width 600
   pnpm --filter @dialed/patterns patterns defaults   # every field with its default value
   ```

   Validation errors name the exact field (`patterns[0].grid.columns must be between 1 and 128`).

[`examples/showcase.json`](examples/showcase.json) has one pattern per distortion style.

## Spec reference

Units are chosen so a pattern looks the same at any output size:

| Field | Meaning |
| --- | --- |
| `size.width/height` | Design size in px. Renderers scale uniformly to any output size. |
| `grid.columns/rows` | Cell counts across the artboard. |
| `grid.rotation` | Degrees around the artboard centre. |
| `grid.offset` | `[x, y]` shift in cells; animate it to scroll. |
| `colors.a` | Fills the artboard and the even cells. `#RRGGBB00` = transparent. |
| `colors.b` | Fills the odd cells. |
| `detail` | Edge subdivisions per cell. Raise it (24–48) for strong distortions. |
| `distortions` | Applied in order; each displaces the previous result. |

Distortion maps. Amplitudes are in **cells**; frequencies, radii and wavelengths
are relative to the artboard's **shorter side**; centres are `[0–1, 0–1]` fractions.

| `type` | Look | Key fields |
| --- | --- | --- |
| `noise` | Organic melt (`simplex`/`perlin`), soft blobs (`value`), crinkled cells (`worley`) | `algorithm`, `amplitude`, `frequency`, `octaves`, `fractal` (`fbm`/`ridged`/`billow`), `flow` (`vector`, or `curl` for fold-free swirling), `warp` (domain warp), `seed` |
| `wave` | Sine bends along one or both axes | `axis`, `amplitude`, `frequency`, `phase` |
| `swirl` | Twist around a point | `center`, `radius`, `strength` (degrees) |
| `bulge` | Fisheye (positive) or pinch (negative) | `center`, `radius`, `strength` (-2…2) |
| `ripple` | Concentric radial waves | `center`, `amplitude`, `wavelength`, `decay`, `phase` |

The full schema with ranges is [`schema/pattern.schema.json`](schema/pattern.schema.json).

## Rendering

```ts
import { parsePatternDocument, buildCheckerGeometry, toSvg, toSvgPathData, drawToCanvas } from "@dialed/patterns";

const doc = parsePatternDocument(json);          // { ok, value } | { ok: false, errors }
const svg = toSvg(doc.value.patterns[0]);         // standalone SVG string
const g = buildCheckerGeometry(pattern);          // { background, foreground, cells: number[][] }
```

`cells` are flat `[x0, y0, x1, y1, …]` rings for the odd cells. Paint `background`
over the artboard, then fill all rings with `foreground`. The data maps directly
onto Canvas 2D, SVG `<path>`, `react-native-svg` or a Skia `Path`.

The engine is plain TypeScript with no DOM or Node dependencies. Noise uses
integer hashing, so a spec renders the same in browsers, Node and Hermes.

## Tool copies

Toolcraft apps can't depend on workspace packages, so `tools/*` get a generated
copy of `src/` in `src/patterns-engine/`. After changing anything in `src/`:

```sh
pnpm --filter @dialed/patterns sync:tools     # rewrite the copies
pnpm --filter @dialed/patterns check:tools    # CI: fail if a copy is stale
```
