import { Marked } from 'marked';

// Angular sanitizes the result again when it is bound to [innerHTML].
const parser = new Marked({
  async: false,
  renderer: { html: () => '' },
});

export function renderMarkdown(markdown: string): string {
  return parser.parse(markdown) as string;
}
