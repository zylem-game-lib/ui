import Copy from 'lucide-solid/icons/copy';
import Move from 'lucide-solid/icons/move';
import Paintbrush from 'lucide-solid/icons/paintbrush';
import Trash2 from 'lucide-solid/icons/trash-2';
import { createSignal, For, Show } from 'solid-js';
import {
  Accordion,
  AnchorGrid,
  Badge,
  Button,
  Checkbox,
  DropdownMenu,
  Field,
  Panel,
  type ScreenAnchor,
  SegmentedControl,
  Select,
  Sidebar,
  ToolboxButton,
  ToolboxGrid,
  WindowControls,
} from '../../../src/components';

export function InspectorControls() {
  const [anchor, setAnchor] = createSignal<ScreenAnchor>('top-left');
  const [score, setScore] = createSignal(true);
  const [lives, setLives] = createSignal(true);
  const [stage, setStage] = createSignal('harbor');
  const [density, setDensity] = createSignal('full');
  const valid = () => stage() && (score() || lives());
  const download = () => {
    const data = {
      stage: stage(),
      anchor: anchor(),
      score: score(),
      lives: lives(),
      density: density(),
    };
    return `data:application/json,${encodeURIComponent(JSON.stringify(data, null, 2))}`;
  };
  const [collapsed, setCollapsed] = createSignal(false);
  const [labels, setLabels] = createSignal(true);
  const [tool, setTool] = createSignal('Move');
  const [files, setFiles] = createSignal(['hud.ts', 'score.ts']);
  const [active, setActive] = createSignal('hud.ts');
  let copies = 0;

  return (
    <div class="section" id="inspector-controls">
      <h2>Inspector controls</h2>
      <h3>Button links and DropdownMenu triggers</h3>
      <div class="demo-row">
        <DropdownMenu
          trigger="Placement presets"
          items={[
            { id: 'left', label: 'Top left', onSelect: () => setAnchor('top-left') },
            { id: 'center', label: 'Center', onSelect: () => setAnchor('center') },
            { id: 'right', label: 'Bottom right', onSelect: () => setAnchor('bottom-right') },
          ]}
        />
        <Button as="a" variant="primary" href={download()} download="hud.json" disabled={!valid()}>
          Download HUD
        </Button>
        <Button as="a" href="#buttons" variant="ghost">
          More buttons
        </Button>
      </div>

      <h3>Accordion actions, AnchorGrid, SegmentedControl and field validation</h3>
      <div class="demo-row">
        <Panel flush style={{ flex: '1 1 280px' }}>
          <Accordion
            stack
            defaultValue={['placement']}
            items={[
              {
                id: 'placement',
                title: 'HUD placement',
                actions: (
                  <Button size="sm" variant="ghost" onClick={() => setAnchor('top-left')}>
                    Reset anchor
                  </Button>
                ),
                content: () => (
                  <div class="panel-content">
                    <div class="demo-row" style={{ 'margin-bottom': 0 }}>
                      <AnchorGrid value={anchor()} onChange={setAnchor} />
                      <Field
                        label="Counters"
                        error={!score() && !lives() ? 'Choose a counter.' : undefined}
                      >
                        <Checkbox label="Score" checked={score()} onChange={setScore} />
                        <Checkbox label="Lives" checked={lives()} onChange={setLives} />
                      </Field>
                    </div>
                    <SegmentedControl
                      aria-label="Counter detail"
                      value={density()}
                      onChange={setDensity}
                      options={[
                        { value: 'full', label: 'Full labels' },
                        { value: 'compact', label: 'Compact' },
                      ]}
                    />
                    <Select
                      label="Stage"
                      options={[
                        { value: 'harbor', label: 'Harbor' },
                        { value: 'summit', label: 'Summit' },
                        { value: 'none', label: 'Unassigned' },
                      ]}
                      value={stage() || 'none'}
                      onChange={(value) => setStage(value && value !== 'none' ? value : '')}
                      error={stage() ? undefined : 'Choose a stage before downloading.'}
                    />
                  </div>
                ),
              },
            ]}
          />
        </Panel>
        <Panel
          title={stage() ? `${stage()} preview` : 'HUD preview'}
          style={{ flex: '2 1 320px' }}
          headerActions={
            <DropdownMenu
              trigger="Counters"
              triggerVariant="ghost"
              triggerSize="sm"
              items={[
                {
                  id: 'show',
                  label: 'Show both',
                  onSelect: () => {
                    setScore(true);
                    setLives(true);
                  },
                },
                {
                  id: 'hide',
                  label: 'Hide both',
                  onSelect: () => {
                    setScore(false);
                    setLives(false);
                  },
                },
              ]}
            />
          }
        >
          <div
            style={{
              display: 'flex',
              gap: '8px',
              height: '200px',
              'justify-content': anchor().endsWith('left')
                ? 'start'
                : anchor().endsWith('right')
                  ? 'end'
                  : 'center',
              'align-items': anchor().startsWith('top')
                ? 'start'
                : anchor().startsWith('bottom')
                  ? 'end'
                  : 'center',
            }}
          >
            <Show when={score()}>
              <Badge>{density() === 'full' ? 'Score 2,400' : '2,400'}</Badge>
            </Show>
            <Show when={lives()}>
              <Badge tone="success">{density() === 'full' ? 'Lives 3' : '×3'}</Badge>
            </Show>
          </div>
        </Panel>
      </div>

      <h3>ToolboxGrid header actions and SidebarItem tree guides</h3>
      <div class="demo-row">
        <Panel style={{ flex: '1 1 280px' }}>
          <ToolboxGrid
            label="Tools"
            collapsible
            collapsed={collapsed()}
            onCollapsedChange={setCollapsed}
            headerActions={
              <WindowControls
                settingsLabel="Toggle tool labels"
                onSettings={() => setLabels(!labels())}
              />
            }
          >
            <ToolboxButton
              label="Move"
              iconOnly={!labels()}
              selected={tool() === 'Move'}
              onClick={() => setTool('Move')}
            >
              <Move />
            </ToolboxButton>
            <ToolboxButton
              label="Paint"
              iconOnly={!labels()}
              selected={tool() === 'Paint'}
              onClick={() => setTool('Paint')}
            >
              <Paintbrush />
            </ToolboxButton>
          </ToolboxGrid>
        </Panel>
        <Panel style={{ flex: '2 1 320px' }}>
          <Sidebar borderless aria-label="Files">
            <Sidebar.Section title="src">
              <For each={files()}>
                {(file) => (
                  <Sidebar.Item
                    active={active() === file}
                    onClick={() => setActive(file)}
                    depth={file === 'hud.ts' ? 1 : 2}
                    actions={
                      <>
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Duplicate ${file}`}
                          icon={<Copy />}
                          onClick={() => setFiles([...files(), `copy-${++copies}.ts`])}
                        />
                        <Button
                          size="icon"
                          variant="ghost"
                          aria-label={`Delete ${file}`}
                          icon={<Trash2 />}
                          disabled={file === 'hud.ts'}
                          onClick={() => {
                            setFiles(files().filter((name) => name !== file));
                            if (active() === file) setActive('hud.ts');
                          }}
                        />
                      </>
                    }
                  >
                    {file}
                  </Sidebar.Item>
                )}
              </For>
            </Sidebar.Section>
          </Sidebar>
        </Panel>
      </div>
    </div>
  );
}
