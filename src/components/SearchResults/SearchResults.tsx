import { createMemo, For, type JSX } from 'solid-js';

export interface SearchHit {
  line: number;
  column?: number;
  text: string;
  /** Ordered, non-overlapping [start, end) offsets in the preview text. */
  ranges?: readonly (readonly [number, number])[];
}

export interface SearchResultGroup {
  label: string;
  matches: readonly SearchHit[];
}

export interface SearchResultsProps<G extends SearchResultGroup = SearchResultGroup> {
  groups: readonly G[];
  onSelect: (group: G, match: G['matches'][number]) => void;
  /** For moving focus from an external search field to the first or last hit. */
  ref?: (element: HTMLDivElement) => void;
  /** Move focus back to the search field when arrowing past either end. */
  onBoundary?: (edge: 'start' | 'end') => void;
  fallback?: JSX.Element;
  class?: string;
  'aria-label'?: string;
}

function Highlight(props: { hit: SearchHit }) {
  const parts = createMemo(() => {
    const { text, ranges } = props.hit;
    const content: JSX.Element[] = [];
    let cursor = 0;
    for (const [start, end] of ranges ?? []) {
      if (start < cursor || start >= end || start >= text.length) continue;
      content.push(text.slice(cursor, start), <mark>{text.slice(start, end)}</mark>);
      cursor = end;
    }
    content.push(text.slice(cursor));
    return content;
  });
  return <code>{parts()}</code>;
}

/** Grouped line matches. The caller owns the query, file contents and search algorithm. */
export function SearchResults<G extends SearchResultGroup>(props: SearchResultsProps<G>) {
  const visible = createMemo(() => props.groups.filter((group) => group.matches.length));

  function navigate(event: KeyboardEvent & { currentTarget: HTMLDivElement }) {
    if (event.isComposing || !['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
    const rows = Array.from(event.currentTarget.querySelectorAll('button'));
    const index = rows.indexOf(event.target as HTMLButtonElement);
    if (index === -1) return;
    event.preventDefault();
    event.stopPropagation();
    switch (event.key) {
      case 'Home':
        rows[0]?.focus();
        break;
      case 'End':
        rows[rows.length - 1]?.focus();
        break;
      case 'ArrowDown':
        if (index + 1 === rows.length) props.onBoundary?.('end');
        else rows[index + 1]?.focus();
        break;
      case 'ArrowUp':
        if (index === 0) props.onBoundary?.('start');
        else rows[index - 1]?.focus();
        break;
    }
  }

  return (
    <div
      ref={props.ref}
      class={`zylem-search-results zylem-scroll ${props.class ?? ''}`.trim()}
      role="group"
      aria-label={props['aria-label'] ?? 'Search results'}
      onKeyDown={navigate}
    >
      <For each={visible()} fallback={props.fallback}>
        {(group) => (
          <section aria-label={group.label}>
            <h3>{group.label}</h3>
            <For each={group.matches}>
              {(hit) => (
                <button
                  type="button"
                  title={`${group.label}:${hit.line}${hit.column === undefined ? '' : ':' + hit.column}`}
                  onClick={() => props.onSelect(group, hit)}
                >
                  <span>{hit.line}</span>
                  <Highlight hit={hit} />
                </button>
              )}
            </For>
          </section>
        )}
      </For>
    </div>
  );
}
