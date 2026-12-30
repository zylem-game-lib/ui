import { createSignal, For } from 'solid-js';
import { Menubar, MenuTab, Separator, type MenubarMenuConfig } from '../../../src/components';

const STAGES = ['Title', 'Overworld', 'Boss arena'];

/** Desktop menu bar as Creator's shell uses it: mode menus with a checked stage. */
export function MenubarSection() {
  const [mode, setMode] = createSignal('Game');
  const [stage, setStage] = createSignal(1);
  const [gridOn, setGridOn] = createSignal(true);
  const [last, setLast] = createSignal('none');

  const menus: MenubarMenuConfig[] = [
    {
      id: 'file',
      label: 'File',
      items: [
        { id: 'new', label: 'New sprite…', shortcut: '⌘N', onSelect: () => setLast('New sprite') },
        { id: 'save', label: 'Save', shortcut: '⌘S', onSelect: () => setLast('Save') },
        { id: 'export', label: 'Export spritesheet', disabled: true },
        {
          id: 'close',
          label: 'Close document',
          separatorAbove: true,
          onSelect: () => setLast('Close'),
        },
      ],
    },
    {
      id: 'stage',
      label: 'Stage',
      // Read on every render, so the check follows the signal without the bar
      // being rebuilt (which would close the open menu).
      items: () =>
        STAGES.map((name, index) => ({
          id: name,
          label: name,
          checked: stage() === index,
          onSelect: () => {
            setStage(index);
            setLast(`Stage: ${name}`);
          },
        })),
    },
    {
      id: 'view',
      label: 'View',
      items: () => [
        { id: 'grid', label: 'Show grid', checked: gridOn(), onSelect: () => setGridOn(!gridOn()) },
        { id: 'zoom-in', label: 'Zoom in', shortcut: '⌘+', onSelect: () => setLast('Zoom in') },
        { id: 'zoom-out', label: 'Zoom out', shortcut: '⌘-', onSelect: () => setLast('Zoom out') },
      ],
    },
    { id: 'help', label: 'Help', disabled: true, items: [] },
  ];

  return (
    <div class="section" id="menubar">
      <h2>Menubar</h2>
      <p class="code-label">
        Choose a mode to see how <code>MenuTab</code> marks the current page. Open File
        and move across the other menus to switch dropdowns. Last action was {last()}.
      </p>
      <div class="demo-container demo-row" style={{ 'align-self': 'flex-start', 'align-items': 'center' }}>
        <div role="group" aria-label="Project modes">
          <For each={['Game', 'Code', 'Art']}>
            {(name) => (
              <MenuTab
                href="#menubar"
                current={mode() === name}
                onClick={(event) => {
                  event.preventDefault();
                  setMode(name);
                }}
              >
                {name}
              </MenuTab>
            )}
          </For>
        </div>
        <Separator orientation="vertical" />
        <Menubar menus={menus} aria-label="Showcase menus" />
      </div>
    </div>
  );
}
