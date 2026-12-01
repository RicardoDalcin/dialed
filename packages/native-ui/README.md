# @dialed/native-ui

Dialed's React Native design system: tokens, icons and primitives shared
across apps. Source-only package, consumed directly by Metro and Vite. The only
generated file is the baked textures, which live in the repo.

- How to use it: [DESIGN.md](DESIGN.md) and the topic files in [docs/](docs/).
- Docs site with live components: `pnpm --filter @dialed/design dev`.
- Fonts: the app loads `Literata_300Light`, `Literata_400Regular`,
  `Figtree_400Regular` and `Figtree_600SemiBold` from `@expo-google-fonts` in
  `apps/mobile/src/app/_layout.tsx`. The names must match `fonts` in
  `src/tokens/type.ts`.
- Checker textures are baked from `textures/patterns.json` into
  `src/textures/baked.ts` by `pnpm --filter @dialed/native-ui bake:textures`.
  See [docs/texture.md](docs/texture.md).
- Peer dependencies: `react`, `react-native` (or `react-native-web`),
  `react-native-svg`.
