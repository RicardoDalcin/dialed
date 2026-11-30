# Dialed

Your home coffee lab: grinders, brew methods, beans & roasters, guided recipe timers, and a brew log with scores.

## Structure

```
apps/mobile          @dialed/mobile     Expo (Router) app
packages/native-ui   @dialed/native-ui  React Native design system
packages/patterns    @dialed/patterns   Checker pattern spec, engine and CLI
tools/checkers       (standalone)       Toolcraft checker pattern generator
```

## Getting started

```sh
pnpm install
pnpm mobile        # expo start
pnpm typecheck     # turbo across all packages
pnpm test
pnpm tools:checkers   # checker generator (run `npm --prefix tools/checkers install` once)
```

Checkered patterns are the app's visual signature. They are JSON specs; see
[packages/patterns](packages/patterns/README.md) and [tools](tools/README.md).
