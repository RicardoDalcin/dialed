# Design tools

Browser tools for designing Dialed's visual assets. Each tool is a standalone
[Toolcraft](https://github.com/pixel-point/toolcraft) app: Vite + React with a
canvas, a schema-driven controls panel, undo/redo, persistence and PNG export.

| Tool | What it makes | Output |
| --- | --- | --- |
| [`checkers`](checkers) | Regular and distorted checker patterns | JSON pattern spec (Copy JSON spec), PNG |

```powershell
npm --prefix tools/checkers install   # first time only
pnpm tools:checkers                    # http://localhost:3002
```

## How these differ from the rest of the monorepo

- **Not pnpm workspace members.** Toolcraft forbids workspace dependencies and
  ships its own verification scripts that expect an npm-managed app, so each tool
  has its own `package-lock.json` and `node_modules`.
- **Shared code is copied in.** The pattern engine lives in `packages/patterns`
  and is synced into `src/patterns-engine/` (`pnpm --filter @dialed/patterns sync:tools`).
- **Most of the folder is framework code.** `src/toolcraft/`, `docs/toolcraft/`,
  `AGENTS.md`, `index.html`, `src/main.tsx`, `src/routes/`, `vite.config.ts` and
  the test harness are a signed copy of Toolcraft and must not be edited. Product
  code is `src/app/app-schema.ts`, `src/app/app-composition.tsx` and the `src/app/checker-*` modules.
  Read the tool's `AGENTS.md` before changing it.

## Adding a tool

```powershell
cd tools
npx @pixel-point/toolcraft create <name> --name @dialed/tool-<name> --yes --no-skills
```

The generator drops the `@` from `--name`; restore it in the new `package.json`.
Then add a row above and a `tools:<name>` script to the root `package.json`.
