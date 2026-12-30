import { createSignal, createUniqueId, For, Show } from 'solid-js';
import {
  Button,
  Checkbox,
  CompareView,
  GraphCanvas,
  GraphNode,
  Kbd,
  OverlayCanvas,
  type OverlayHandle,
  Viewport,
  type ViewportApi,
} from '../../../src/components';

const points: OverlayHandle[] = [
  { id: 'port', x: 70, y: 150, label: 'Harbor' },
  { id: 'pass', x: 245, y: 55, label: 'Pass' },
  { id: 'peak', x: 414, y: 90, label: 'Summit' },
];

function Ridge(props: { dusk?: boolean }) {
  const sky = createUniqueId();
  return (
    <svg viewBox="0 0 480 200" width="480" height="200" role="img" aria-label="Mountain lake">
      <defs>
        <linearGradient id={sky} x2="0" y2="1">
          <stop stop-color={props.dusk ? '#3e387e' : '#115495'} />
          <stop offset="1" stop-color={props.dusk ? '#ff986d' : '#7de6e3'} />
        </linearGradient>
      </defs>
      <path fill={`url(#${sky})`} d="M0 0H480V150H0Z" />
      <circle cx={props.dusk ? 362 : 85} cy="64" r="29" fill={props.dusk ? '#ffda91' : '#fffcd8'} />
      <path
        fill={props.dusk ? '#a96883' : '#54adbe'}
        d="M0 131L64 85 99 110 157 51 227 116 277 83 352 119 445 51 480 88V150H0Z"
      />
      <path
        fill={props.dusk ? '#5d4d83' : '#296e9b'}
        d="M0 78L104 126 139 92 183 130 295 41 388 136 470 91 480 95V153H0Z"
      />
      <path
        fill={props.dusk ? '#eab2b4' : '#c1f3f5'}
        d="M245 81L295 41 331 78 301 64 276 79 280 65Z"
      />
      <path
        fill={props.dusk ? '#36335b' : '#1b546a'}
        d="M0 64L84 139 123 124 211 150H279L349 120 366 128 447 66 480 58V174H0Z"
      />
      <path fill={props.dusk ? '#514776' : '#3395a9'} d="M0 151H480V200H0Z" />
      <path
        fill="none"
        stroke={props.dusk ? '#ffb07e' : '#a4f2e5'}
        opacity="0.7"
        d="M77 157h39m3 7h51m-89 8h180m-95 9h55m-11-20h100m6 5h33m-70 9h82m-16-19h23"
      />
      <path fill="#0f2845" d="M0 134L174 197H317L480 152V200H0Z" />
      <For each={[4, 15, 46, 73, 380, 414, 441, 449, 480]}>
        {(x, i) => (
          <path
            transform={`translate(${x} ${x < 200 ? 143 + x * 0.36 : 161 + (480 - x) * 0.29}) scale(${((i() % 4) + 3) / 5})`}
            fill="#0f2845"
            d="M-4 0V-10H-24L-10-32H-19L-6-52H-12L0-79L12-52H6L19-32H10L24-10H4V0Z"
          />
        )}
      </For>
    </svg>
  );
}

export function EditorViews() {
  let viewport!: ViewportApi;
  const [dragging, setDragging] = createSignal(false);
  const [handles, setHandles] = createSignal(points);
  let original = handles();
  const [selected, setSelected] = createSignal('pass');
  const [diff, setDiff] = createSignal(false);
  const [stage, setStage] = createSignal('Harbor');

  return (
    <div class="section" id="editor-views">
      <h2>Editor views</h2>
      <h3>Viewport and OverlayCanvas</h3>
      <p class="code-label">
        Drag to pan. Scroll to zoom. Press <Kbd>Home</Kbd> to fit. Drag a point or nudge it with the
        arrow keys.
      </p>
      <div class="demo-row">
        <Button size="sm" onClick={() => viewport.fit()}>
          Fit
        </Button>
        <Button size="sm" onClick={() => viewport.zoomAt(viewport.view().zoom / 2)}>
          Zoom out
        </Button>
        <Button size="sm" onClick={() => viewport.zoomAt(viewport.view().zoom * 2)}>
          Zoom in
        </Button>
        <Button size="sm" variant="ghost" onClick={() => setHandles(points)}>
          Reset path
        </Button>
        <Show when={handles().find((point) => point.id === selected())}>
          {(point) => (
            <span class="zylem-mono" style={{ 'align-self': 'center' }}>
              {dragging() ? 'Moving ' : ''}{point().label} ({Math.round(point().x)}, {Math.round(point().y)})
            </span>
          )}
        </Show>
      </div>
      <Viewport
        width={480}
        height={200}
        padding={16}
        style={{ height: '300px' }}
        aria-label="Mountain path"
        apiRef={(api) => {
          viewport = api;
        }}
        overlay={
          <OverlayCanvas
            handles={handles()}
            selectedId={selected()}
            onSelect={setSelected}
            onStart={() => {
              original = handles();
              setDragging(true);
            }}
            onCancel={() => {
              setHandles(original);
              setDragging(false);
            }}
            onCommit={() => setDragging(false)}
            onMove={(id, next) =>
              setHandles((list) =>
                list.map((point) =>
                  point.id === id
                    ? {
                        ...point,
                        x: Math.max(0, Math.min(480, next.x)),
                        y: Math.max(0, Math.min(200, next.y)),
                      }
                    : point
                )
              )
            }
          >
            <polyline
              fill="none"
              points={handles()
                .map(({ x, y }) => `${x},${y}`)
                .join(' ')}
              stroke="#fff4c3"
              stroke-width="2"
              stroke-dasharray="5 4"
              vector-effect="non-scaling-stroke"
            />
          </OverlayCanvas>
        }
      >
        <Ridge />
      </Viewport>

      <h3>CompareView</h3>
      <div class="demo-row">
        <Checkbox checked={diff()} onChange={setDiff} label="Highlight the sun’s movement" />
      </div>
      <CompareView
        width={480}
        height={200}
        style={{ height: '280px' }}
        beforeLabel="Noon"
        afterLabel="Dusk"
        before={<Ridge />}
        after={<Ridge dusk />}
        diff={
          diff() && (
            <svg
              viewBox="0 0 480 200"
              aria-hidden="true"
              fill="none"
              stroke="#ffdb74"
              stroke-width="2"
            >
              <circle cx="85" cy="64" r="35" />
              <circle cx="362" cy="64" r="35" />
              <path d="M120 64Q225 4 327 64" stroke-dasharray="4 6" />
            </svg>
          )
        }
      />

      <h3>GraphCanvas</h3>
      <p class="code-label">Select a stage or zoom in to inspect its connections.</p>
      <GraphCanvas
        width={580}
        height={160}
        style={{ height: '220px' }}
        padding={12}
        aria-label="Stage connections"
        links={
          <path d="M109 80C170 80 190 32 263 32M317 32C390 32 410 80 464 80M109 80C170 80 190 128 263 128M317 128C390 128 410 80 464 80" />
        }
      >
        <For
          each={[
            { x: 80, y: 80, label: 'Harbor' },
            { x: 290, y: 32, label: 'Pass' },
            { x: 290, y: 128, label: 'Lake' },
            { x: 500, y: 80, label: 'Summit' },
          ]}
        >
          {(node) => (
            <GraphNode x={node.x} y={node.y}>
              <Button on={stage() === node.label} onClick={() => setStage(node.label)}>
                {node.label}
              </Button>
            </GraphNode>
          )}
        </For>
      </GraphCanvas>
    </div>
  );
}
