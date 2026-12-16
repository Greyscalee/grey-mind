# GreyMind

GreyMind v0.1 is a client-side personal knowledge base for Markdown learning notes. The Phase 2 workspace has a sidebar, note list, and editor with Write and Preview modes. The example notes and edits stay in memory for the current session. Only the System, Light, or Dark theme preference is stored in this browser.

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

The default view opens the Rust folder with **Understanding Rust Ownership** selected. Select a note or folder to explore the sample content. **New note** creates a blank session draft. Write supports Markdown, and Preview renders headings, lists, links, and fenced code blocks. On narrow screens, use the menu button to open navigation and **Notes** to return from the editor to the list.

Refreshing the page resets notes and drafts. Persistent note storage, autosave, and backup are planned for a later phase.
