# GreyMind

GreyMind v0.1 is a client-side personal knowledge base for Markdown learning notes. The workspace has a sidebar, note list, and editor with Write and Preview modes. Notes are stored locally in IndexedDB through Dexie. The System, Light, or Dark theme preference is stored in this browser.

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

## Workspace

The app loads notes from IndexedDB on startup. An empty database shows **Create your first note**. A failed read shows **Retry**. **New note** creates a blank note and saves it immediately. Title, Markdown, tags, and favorite changes save automatically after a short pause; switching notes also flushes pending changes. The editor shows Saving…, Saved, or Couldn’t save, and failed notes have a Retry action. Write supports Markdown, and Preview renders headings, lists, links, and fenced code blocks. On narrow screens, use the menu button to open navigation and **Notes** to return from the editor to the list.

Save success and failure notifications name the affected note. Failed saves remain visible until that note saves successfully. Notes are local to this browser; backup remains a later phase.
