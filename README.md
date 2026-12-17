# GreyMind

GreyMind v0.1 is a client-side personal knowledge base for Markdown learning notes. The workspace has a sidebar, note list, and editor with Write and Preview modes. Phase 3 Step 1 adds a local IndexedDB notes table and loads notes through Dexie. Creating and editing notes still makes session drafts until autosave is added in the next step. The System, Light, or Dark theme preference is stored in this browser.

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

The app loads notes from IndexedDB on startup. An empty database shows **Create your first note**. A failed read shows **Retry**. **New note** creates a blank session draft. Write supports Markdown, and Preview renders headings, lists, links, and fenced code blocks. On narrow screens, use the menu button to open navigation and **Notes** to return from the editor to the list.

Until autosave is implemented, new notes and edits are not written to IndexedDB and disappear on refresh. The repository already exposes a write method for the next step. Backup remains a later phase.
