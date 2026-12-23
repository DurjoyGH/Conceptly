export interface ContentsEntry {
  id: string;
  title: string;
}

function Entries({ entries }: { entries: ContentsEntry[] }) {
  return (
    <ol className="space-y-1">
      {entries.map(({ id, title }) => (
        <li key={id}>
          <a href={`#${id}`} className="block rounded-md py-1.5 text-[0.9375rem] leading-snug text-muted hover:text-ink">
            {title}
          </a>
        </li>
      ))}
    </ol>
  );
}

/** A list beside the answer on wide screens, a collapsed menu above it on small ones. */
export function TableOfContents({ title, entries }: { title: string; entries: ContentsEntry[] }) {
  return (
    <nav aria-label={title}>
      <div className="hidden lg:block">
        <p className="mb-2 font-semibold">{title}</p>
        <Entries entries={entries} />
      </div>
      <details className="rounded-lg border border-line-strong bg-surface px-4 lg:hidden">
        <summary className="min-h-12 py-3 font-medium">{title}</summary>
        <div className="pb-3">
          <Entries entries={entries} />
        </div>
      </details>
    </nav>
  );
}
