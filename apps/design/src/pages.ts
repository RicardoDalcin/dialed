import { Marked, type Tokens } from 'marked';

// The docs are the markdown files in packages/native-ui, the same ones agents read.
const overview = import.meta.glob('../../../packages/native-ui/DESIGN.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;
const topics = import.meta.glob('../../../packages/native-ui/docs/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

const order = ['color', 'typography', 'layout', 'surfaces', 'buttons', 'choices-and-tags', 'forms', 'tiles', 'navigation', 'timer', 'rating-and-notes', 'icons', 'texture'];

export interface Page {
  slug: string;
  title: string;
  source: string;
}

const titleOf = (md: string) => /^#\s+(.+)$/m.exec(md)?.[1] ?? '';

function load(): Page[] {
  const pages: Page[] = [];
  const design = Object.values(overview)[0] ?? '';
  pages.push({ slug: '', title: 'Overview', source: design });
  const bySlug = new Map(
    Object.entries(topics).map(([path, md]) => [path.split('/').pop()!.replace(/\.md$/, ''), md]),
  );
  for (const slug of [...order, ...[...bySlug.keys()].filter((s) => !order.includes(s)).sort()]) {
    const md = bySlug.get(slug);
    if (md) pages.push({ slug, title: titleOf(md).split(/[:,]/)[0]!, source: md });
  }
  return pages;
}

export const pages = load();
const slugs = new Set(pages.map((p) => p.slug));

const marked = new Marked({
  gfm: true,
  renderer: {
    // Links between doc files become in-site links; links out of the package
    // have no page here, so they render as plain text.
    link(this: { parser: { parseInline: (t: Tokens.Generic[]) => string } }, token: Tokens.Link) {
      const text = this.parser.parseInline(token.tokens);
      const md = /(?:^|\/)([\w-]+)\.md$/.exec(token.href);
      if (md) {
        const slug = md[1] === 'DESIGN' ? '' : md[1]!;
        if (slugs.has(slug)) return `<a href="#${slug || 'overview'}">${text}</a>`;
        return `<span class="xref">${text}</span>`;
      }
      return `<a href="${token.href}" target="_blank" rel="noreferrer">${text}</a>`;
    },
  },
});

export type Block = { kind: 'html'; html: string } | { kind: 'demo'; name: string };

/** Splits a page at `<!-- demo: name -->` markers so live demos can sit between the prose. */
export function blocks(source: string): Block[] {
  const parts = source.split(/<!--\s*demo:\s*([\w-]+)\s*-->/);
  return parts.flatMap((part, i): Block[] =>
    i % 2 ? [{ kind: 'demo', name: part }] : part.trim() ? [{ kind: 'html', html: marked.parse(part, { async: false }) }] : [],
  );
}
