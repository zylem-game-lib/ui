import { createEffect, createMemo, createSignal, For } from 'solid-js';
import {
  Kbd,
  Minimap,
  Panel,
  SearchInput,
  SearchResults,
  Snippet,
  type SearchHit,
} from '../../../src/components';
import minimap from '../../../src/components/Minimap/Minimap.tsx?raw';
import snippet from '../../../src/components/Snippet/Snippet.tsx?raw';

const sources = [
  { label: 'Minimap.tsx', lines: minimap.split('\n') },
  { label: 'Snippet.tsx', lines: snippet.split('\n') },
];
const lineHeight = 20;
const height = 280;

export function CodeTools() {
  const [query, setQuery] = createSignal('props.');
  const [file, setFile] = createSignal(sources[0]);
  const [top, setTop] = createSignal(0);
  const [selected, setSelected] = createSignal<SearchHit>();
  let editor!: HTMLDivElement;
  let input!: HTMLInputElement;
  let results!: HTMLDivElement;

  const groups = createMemo(() => {
    const term = query().toLowerCase();
    if (!term) return [];
    return sources.map((source) => {
      const matches: SearchHit[] = [];
      source.lines.forEach((text, index) => {
        const lower = text.toLowerCase();
        const ranges: [number, number][] = [];
        for (
          let start = lower.indexOf(term);
          start !== -1;
          start = lower.indexOf(term, start + term.length)
        ) {
          ranges.push([start, start + term.length]);
        }
        if (ranges.length) matches.push({ line: index + 1, text, ranges });
      });
      return { label: source.label, source, matches };
    });
  });

  createEffect(() => {
    const hit = selected();
    if (hit) editor.scrollTop = (hit.line - 1) * lineHeight - height / 2;
  });

  return (
    <div class="section" id="code-tools">
      <h2>Code tools</h2>
      <h3>SearchResults and Minimap</h3>
      <p class="code-label">
        Search two component files. Use the arrow keys to browse hits and <Kbd>Enter</Kbd> to jump
        to a line. Click the overview to select a line or drag to scroll.
      </p>
      <div class="demo-row">
        <Panel style={{ flex: '1 1 300px' }}>
          <SearchInput
            ref={(element) => { input = element; }}
            placeholder="Search the source"
            value={query()}
            onInput={setQuery}
            onKeyDown={(event) => {
              if (event.isComposing) return;
              const first = results.querySelector('button');
              if (event.key === 'ArrowDown') first?.focus();
              if (event.key === 'Enter') first?.click();
            }}
          />
          <div style={{ display: 'flex', height: '284px', 'padding-top': '6px' }}>
            <SearchResults
              ref={(element) => {
                results = element;
              }}
              groups={groups()}
              onBoundary={() => input.focus()}
              fallback={<p>{query() ? 'No matches' : 'Enter a search term'}</p>}
              onSelect={(group, hit) => {
                setFile(group.source);
                setSelected({ ...hit });
              }}
            />
          </div>
        </Panel>
        <Panel title={file().label} inset style={{ flex: '2 1 380px', 'min-width': 0 }}>
          <div style={{ display: 'flex', height: height + 'px' }}>
            <div
              ref={editor}
              class="zylem-scroll"
              onScroll={() => setTop(editor.scrollTop)}
              style={{
                flex: 1,
                overflow: 'auto',
                'white-space': 'pre',
                'font-size': '12px',
                'font-family': 'var(--zylem-font-family-mono)',
                'line-height': lineHeight + 'px',
              }}
            >
              <For each={file().lines}>
                {(line, index) => (
                  <div
                    style={{ background: selected()?.line === index() + 1 ? '#164575' : undefined }}
                  >
                    <span style={{ color: '#8ba8bf' }}>{String(index() + 1).padStart(3)} </span>
                    {line}
                  </div>
                )}
              </For>
            </div>
            <Minimap
              scrollHeight={file().lines.length * lineHeight}
              clientHeight={height}
              scrollTop={top()}
              onActivate={(offset) => {
                const index = Math.min(file().lines.length - 1, Math.floor(offset / lineHeight));
                setSelected({ line: index + 1, text: file().lines[index] });
              }}
              onScrollTo={(offset) => {
                editor.scrollTop = offset;
              }}
            >
              <svg
                viewBox={`0 0 100 ${file().lines.length * 3}`}
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <For each={file().lines}>
                  {(line, i) => (
                    <rect
                      x={line.length - line.trimStart().length}
                      y={i() * 3}
                      width={line.trimStart().length}
                      height="1.8"
                      fill={selected()?.line === i() + 1 ? '#2ee7ff' : '#647e99'}
                    />
                  )}
                </For>
              </svg>
            </Minimap>
          </div>
        </Panel>
      </div>
      <h3>Snippet</h3>
      <Snippet
        summary="Inspect selected line"
        defaultOpen
        copyable
        value={JSON.stringify(
          {
            file: file().label,
            line: selected()?.line ?? 1,
            text: selected()?.text ?? file().lines[0],
          },
          null,
          2
        )}
      />
    </div>
  );
}
