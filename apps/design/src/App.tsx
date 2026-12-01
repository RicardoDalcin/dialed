import { useEffect, useState, useSyncExternalStore } from 'react';

import { Demo } from './demos';
import { blocks, pages } from './pages';

const subscribe = (cb: () => void) => {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
};
// Plain `#name` hashes (no `#/path`): the only kind a shared artifact link keeps.
// An empty hash or `#overview` both land on the overview.
const getSlug = () => window.location.hash.replace(/^#\/?/, '');

export function App() {
  const slug = useSyncExternalStore(subscribe, getSlug);
  const page = pages.find((p) => p.slug === slug) ?? pages[0]!;
  const [content] = useState(() => new Map(pages.map((p) => [p.slug, blocks(p.source)])));

  useEffect(() => {
    document.title = page.slug ? `${page.title} · Dialed Design System` : 'Dialed Design System';
    window.scrollTo(0, 0);
  }, [page]);

  return (
    <div className="shell">
      <header className="side">
        <a className="brand" href="#overview">
          Dialed
          <span>Design system</span>
        </a>
        <nav aria-label="Pages">
          {pages.map((p) => (
            <a key={p.slug} href={`#${p.slug || 'overview'}`} aria-current={p === page ? 'page' : undefined}>
              {p.title}
            </a>
          ))}
        </nav>
      </header>
      <main className="doc">
        {content.get(page.slug)!.map((b, i) =>
          b.kind === 'html' ? (
            <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: b.html }} />
          ) : (
            <Demo key={i} name={b.name} />
          ),
        )}
        <footer className="foot">
          Rendered from <code>packages/native-ui/{page.slug ? `docs/${page.slug}.md` : 'DESIGN.md'}</code>. The
          examples are the real components, through react-native-web.
        </footer>
      </main>
    </div>
  );
}
