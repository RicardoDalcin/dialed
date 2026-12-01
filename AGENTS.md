# Dialed

Home coffee lab app: grinders, brew methods, beans and roasters, guided recipe
timers, and a scored brew log.

## Layout

| Path | What |
| --- | --- |
| `apps/mobile` | Expo app (`@dialed/mobile`). Read `apps/mobile/AGENTS.md` before touching it. |
| `packages/native-ui` | React Native design system (`@dialed/native-ui`). **Read `packages/native-ui/DESIGN.md` before building any UI.** |
| `apps/design` | Design system docs site (Vite + react-native-web). Renders the markdown in `packages/native-ui` with live components. |
| `packages/patterns` | Checker pattern spec + engine (`@dialed/patterns`). |
| `tools/*` | Standalone Toolcraft design tools. Not workspace members. Read each tool's `AGENTS.md` first. |

pnpm workspace + Turbo: `pnpm typecheck`, `pnpm test`, `pnpm build`.

## Checker patterns

Checkered patterns, regular and distorted, are the app's main visual motif.
Every pattern is a JSON spec. **To create one, write the JSON directly** and
preview it with the CLI. You don't need the design tool. See
`packages/patterns/README.md` for the format, units and every distortion map.

```sh
pnpm --filter @dialed/patterns patterns render <file.json> --out .scratch
```

After editing `packages/patterns/src`, run `pnpm --filter @dialed/patterns sync:tools`.

The textures the app ships are in `packages/native-ui/textures/patterns.json`.
After changing them, run `pnpm --filter @dialed/native-ui bake:textures`
(see `packages/native-ui/docs/texture.md`).
