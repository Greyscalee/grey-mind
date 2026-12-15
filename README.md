# GreyMind

GreyMind v0.1 is the client-side foundation for a personal knowledge base for Markdown learning notes. Phase 1 contains a Tailwind-styled welcome screen and Angular routing; note features will be added in later phases.

## Requirements

- Node.js 22.23.1 (version used for this setup)
- pnpm 11.9.0 (pinned in `package.json`)

## Install and run

```bash
pnpm install --frozen-lockfile
pnpm dev
```

Open [http://localhost:4200](http://localhost:4200) in a browser.

## Checks

```bash
pnpm lint
pnpm build
pnpm format:check
```

`pnpm build` writes the production app to `dist/grey-mind/`. The project uses Angular 22, strict TypeScript and template checks, standalone components, CSS, Tailwind CSS v4, Angular ESLint, and Prettier.
