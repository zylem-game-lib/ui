import { createSignal, onCleanup, Show } from 'solid-js';
import {
  AudioPreview,
  Badge,
  Button,
  DragGrid,
  DropOverlay,
  DropdownMenu,
  FilePicker,
  Kbd,
  LoadingOverlay,
  Panel,
  peaksFromAudioBuffer,
  SplitPane,
} from '../../../src/components';
import highlands from '../demos/templates/platformer.svg';

const filters = [
  { name: 'Day', css: 'none' },
  { name: 'Dusk', css: 'hue-rotate(90deg) saturate(1.2)' },
  { name: 'Night', css: 'hue-rotate(48deg) brightness(.55)' },
  { name: 'Dawn', css: 'sepia(.6) saturate(1.6)' },
  { name: 'Neon', css: 'saturate(2.4) contrast(1.3)' },
  { name: 'Mono', css: 'grayscale(1)' },
];

function SoundPicker() {
  const [sound, setSound] = createSignal<{ name: string; url: string }>();
  const [peaks, setPeaks] = createSignal<Float32Array>();
  const release = () => {
    const current = sound();
    if (current) URL.revokeObjectURL(current.url);
  };
  onCleanup(release);

  async function pick(file: File) {
    release();
    const url = URL.createObjectURL(file);
    setPeaks(undefined);
    setSound({ name: file.name, url });
    // The audio element can still play formats the offline decoder can't read.
    try {
      const context = new OfflineAudioContext(1, 1, 44100);
      const buffer = await context.decodeAudioData(await file.arrayBuffer());
      if (sound()?.url === url) setPeaks(peaksFromAudioBuffer(buffer, 800));
    } catch {
      // Keep the seek slider.
    }
  }

  return (
    <Panel>
      <div class="demo-row" style={{ 'align-items': 'center', margin: 0 }}>
        <FilePicker accept="audio/*" label="Choose audio" onPick={pick} />
        <span class="code-label">{sound()?.name ?? 'Preview a local sound with a waveform.'}</span>
      </div>
      <Show when={sound()}>
        {(clip) => (
          <div style={{ 'margin-top': '12px' }}>
            <AudioPreview src={clip().url} label={clip().name} peaks={peaks()} />
          </div>
        )}
      </Show>
    </Panel>
  );
}

export function Workspace() {
  const [items, setItems] = createSignal(filters);
  const [dragged, setDragged] = createSignal<(typeof filters)[number]>();
  const [applied, setApplied] = createSignal(filters[0]);
  const [loading, setLoading] = createSignal(false);

  function reorder(from: number, to: number) {
    const ordered = items().slice();
    ordered.splice(to, 0, ...ordered.splice(from, 1));
    setItems(ordered);
  }

  return (
    <div class="section" id="workspace">
      <h2>Workspace</h2>
      <h3>SplitPane, DragGrid and preview overlays</h3>
      <p class="code-label">
        Drag a filter onto the scene to apply it. Reorder filters by dragging or with <Kbd>Alt</Kbd>{' '}
        + arrow keys. Drag the divider to resize the rail.
      </p>
      <div style={{ height: '340px' }}>
        <SplitPane
          title="Filters"
          minWidth={180}
          maxWidth={360}
          defaultWidth={228}
          rail={
            <DragGrid
              label="Scene filters"
              items={items()}
              columns={2}
              itemLabel={(item) => item.name}
              onReorder={reorder}
              onDragStart={(item) => setDragged(item)}
              onDragEnd={() => setDragged(undefined)}
            >
              {(item) => (
                <>
                  <img
                    src={highlands}
                    draggable={false}
                    alt=""
                    width="100%"
                    style={{ filter: item.css, 'image-rendering': 'pixelated' }}
                  />
                  {item.name}
                </>
              )}
            </DragGrid>
          }
        >
          <Panel
            title="Highlands"
            style={{ height: '100%' }}
            flush
            inset
            headerActions={
              <div style={{ display: 'flex', gap: '6px' }}>
                <DropdownMenu
                  trigger={applied().name}
                  triggerSize="sm"
                  items={items().map((item) => ({
                    id: item.name,
                    label: item.name,
                    checked: item === applied(),
                    closeOnSelect: true,
                    onSelect: () => setApplied(item),
                  }))}
                />
                <Button size="sm" on={loading()} onClick={() => setLoading(!loading())}>
                  Loading
                </Button>
              </div>
            }
          >
            <img
              src={highlands}
              alt="Highlands preview"
              style={{
                width: '100%',
                height: '100%',
                'object-fit': 'contain',
                'image-rendering': 'pixelated',
                filter: applied().css,
              }}
            />
            <Show when={loading()}>
              <LoadingOverlay>Loading Highlands…</LoadingOverlay>
            </Show>
            <DropOverlay
              active={!!dragged()}
              onDrop={() => {
                const item = dragged();
                if (item) setApplied(item);
              }}
            >
              Apply {dragged()?.name}
            </DropOverlay>
          </Panel>
        </SplitPane>
      </div>

      <h3>AudioPreview</h3>
      <SoundPicker />

      <h3>Badge recency</h3>
      <div class="demo-row">
        <Badge recency="day">Today</Badge>
        <Badge recency="week">4 days ago</Badge>
        <Badge recency="month">2 weeks ago</Badge>
        <Badge recency="year">3 months ago</Badge>
      </div>
    </div>
  );
}
