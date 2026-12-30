import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { InspectorControls } from '../showcase/src/sections/InspectorControls';
import { Accordion } from '../src/components/Accordion/Accordion';
import { AnchorGrid, type ScreenAnchor } from '../src/components/AnchorGrid/AnchorGrid';
import { Button } from '../src/components/Button/Button';
import { Checkbox } from '../src/components/Checkbox/Checkbox';
import { DropdownMenu } from '../src/components/DropdownMenu/DropdownMenu';
import { Field } from '../src/components/Field/Field';
import { SegmentedControl } from '../src/components/SegmentedControl/SegmentedControl';
import { Select } from '../src/components/Select/Select';
import { SidebarItem } from '../src/components/Sidebar/Sidebar';
import { ToolboxGrid } from '../src/components/ToolboxButton/ToolboxButton';
import { LayerProvider } from '../src/layers';

afterEach(() => {
  document.body.innerHTML = '';
});

describe('Button and DropdownMenu', () => {
  it('preserves native button types and toggle semantics', () => {
    const { getByRole } = render(() => (
      <>
        <Button on={false}>Pin</Button>
        <Button as="button" type="submit" disabled>
          Save
        </Button>
      </>
    ));
    const pin = getByRole('button', { name: 'Pin', pressed: false });
    expect(pin.getAttribute('type')).toBe('button');
    expect(pin.hasAttribute('download')).toBe(false);
    const save = getByRole('button', { name: 'Save' });
    expect(save.getAttribute('type')).toBe('submit');
    expect(save.hasAttribute('disabled')).toBe(true);
  });

  it('renders a router-compatible link and updates the download attribute', () => {
    const [filename, setFilename] = createSignal<string | boolean>('game.zip');
    const navigate = vi.fn();
    const { getByRole } = render(() => (
      <Button
        as="a"
        href="/build/game"
        download={filename()}
        variant="ghost"
        size="sm"
        class="export"
        icon={<span>Icon</span>}
        onClick={(event) => {
          event.preventDefault();
          navigate(event.currentTarget.pathname);
        }}
      >
        Download
      </Button>
    ));
    const link = getByRole('link', { name: 'Download' });
    expect(link.hasAttribute('type')).toBe(false);
    expect(link.getAttribute('download')).toBe('game.zip');
    expect(link.className).toBe('zylem-button export');
    expect(link.dataset.variant).toBe('ghost');
    expect(link.dataset.size).toBe('sm');
    fireEvent.click(link);
    expect(navigate).toHaveBeenCalledWith('/build/game');
    setFilename(true);
    expect(link.getAttribute('download')).toBe('');
    setFilename(false);
    expect(link.hasAttribute('download')).toBe(false);
  });

  it('uses button chrome by default, with size, variant and class overrides', () => {
    const { getByRole } = render(() => (
      <LayerProvider>
        <DropdownMenu trigger="Scene" items={[]} />
        <DropdownMenu trigger="Tools" items={[]} triggerSize="sm" triggerVariant="ghost" />
        <DropdownMenu trigger="Dock" items={[]} triggerClass="custom" />
      </LayerProvider>
    ));
    const scene = getByRole('button', { name: 'Scene' });
    expect(scene.className).toBe('zylem-button');
    expect(scene.dataset.variant).toBe('default');
    expect(scene.dataset.size).toBe('md');
    const tools = getByRole('button', { name: 'Tools' });
    expect(tools.className).toBe('zylem-button');
    expect(tools.dataset.variant).toBe('ghost');
    expect(tools.dataset.size).toBe('sm');
    expect(getByRole('button', { name: 'Dock' }).className).toBe('custom');
  });

  it('removes a disabled link destination and restores the original handler when enabled', () => {
    const [disabled, setDisabled] = createSignal(true);
    const navigate = vi.fn((event: MouseEvent) => event.preventDefault());
    const { getByRole } = render(() => (
      <Button as="a" href="/projects" disabled={disabled()} onClick={navigate}>
        Load
      </Button>
    ));
    const link = getByRole('link', { name: 'Load' });
    expect(link.hasAttribute('href')).toBe(false);
    expect(link.getAttribute('aria-disabled')).toBe('true');
    expect(link.tabIndex).toBe(-1);
    fireEvent.click(link);
    expect(navigate).not.toHaveBeenCalled();
    setDisabled(false);
    expect(link.getAttribute('href')).toBe('/projects');
    expect(link.hasAttribute('aria-disabled')).toBe(false);
    fireEvent.click(link);
    expect(navigate).toHaveBeenCalledOnce();
  });
});

describe('Independent row actions', () => {
  it('keeps accordion actions outside the heading and independent of disclosure', () => {
    const settings = vi.fn();
    const { getByRole } = render(() => (
      <Accordion
        items={[
          {
            id: 'layers',
            title: 'Layers',
            actions: <Button onClick={settings}>Settings</Button>,
            content: () => 'Layer list',
          },
        ]}
      />
    ));
    const trigger = getByRole('button', { name: 'Layers' });
    const gear = getByRole('button', { name: 'Settings' });
    expect(getByRole('heading', { name: 'Layers' }).contains(gear)).toBe(false);
    fireEvent.click(gear);
    expect(settings).toHaveBeenCalledOnce();
    expect(trigger.getAttribute('aria-expanded')).toBe('false');
    fireEvent.click(trigger);
    expect(trigger.getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps toolbox actions available while collapsed', () => {
    const [collapsed, setCollapsed] = createSignal(true);
    const settings = vi.fn();
    const { getByRole, queryByText } = render(() => (
      <ToolboxGrid
        label="Tools"
        collapsible
        collapsed={collapsed()}
        onCollapsedChange={setCollapsed}
        headerActions={<Button onClick={settings}>Settings</Button>}
      >
        Paint
      </ToolboxGrid>
    ));
    fireEvent.click(getByRole('button', { name: 'Settings' }));
    expect(settings).toHaveBeenCalledOnce();
    expect(queryByText('Paint')).toBeNull();
    fireEvent.click(getByRole('button', { name: 'Tools' }));
    expect(queryByText('Paint')).not.toBeNull();
  });

  it('indents sidebar items without including actions in the row button', () => {
    const [depth, setDepth] = createSignal(2);
    const open = vi.fn();
    const copy = vi.fn();
    const { getByRole } = render(() => (
      <SidebarItem
        active
        depth={depth()}
        onClick={open}
        actions={<Button onClick={copy}>Copy</Button>}
      >
        stage.ts
      </SidebarItem>
    ));
    const item = getByRole('button', { name: 'stage.ts' });
    expect(item.getAttribute('aria-current')).toBe('true');
    expect(item.querySelector<HTMLElement>('.sidebar-item-guides')?.style.width).toBe('2rem');
    fireEvent.click(getByRole('button', { name: 'Copy' }));
    expect(copy).toHaveBeenCalledOnce();
    expect(open).not.toHaveBeenCalled();
    setDepth(0);
    expect(item.querySelector('.sidebar-item-guides')).toBeNull();
    fireEvent.click(item);
    expect(open).toHaveBeenCalledOnce();
  });
});

describe('Inspector fields', () => {
  it('associates group labels and errors and removes stale descriptions', () => {
    const [error, setError] = createSignal('Choose a layer');
    const { getByRole, getByText } = render(() => (
      <Field label="Layers" error={error()}>
        <Checkbox label="Backdrop" />
        <Checkbox label="Sprites" />
      </Field>
    ));
    const group = getByRole('group', { name: 'Layers' });
    expect(group.getAttribute('aria-describedby')).toBe(getByText('Choose a layer').id);
    expect(group.getAttribute('aria-invalid')).toBe('true');
    setError('');
    expect(group.hasAttribute('aria-describedby')).toBe(false);
    expect(group.hasAttribute('aria-invalid')).toBe(false);
  });

  it('exposes a Select validation message like the other single fields', () => {
    const [error, setError] = createSignal('Choose a scene');
    const { getByText, queryByText, container } = render(() => (
      <LayerProvider>
        <Select label="Scene" error={error()} options={[{ value: 'i', label: 'Intro' }]} />
      </LayerProvider>
    ));
    const trigger = container.querySelector('.zylem-select-trigger')!;
    expect(trigger.getAttribute('aria-invalid')).toBe('true');
    expect(trigger.getAttribute('aria-describedby')).toContain(getByText('Choose a scene').id);
    setError('');
    expect(queryByText('Choose a scene')).toBeNull();
  });

  it('moves a single tab stop across enabled segments and wraps at the ends', () => {
    const [value, setValue] = createSignal('all');
    const { getByRole } = render(() => (
      <SegmentedControl
        aria-label="Assets"
        value={value()}
        onChange={setValue}
        options={[
          { value: 'all', label: 'All' },
          { value: '2d', label: '2D', disabled: true },
          { value: '3d', label: '3D' },
        ]}
      />
    ));
    const first = getByRole('radio', { name: 'All', checked: true });
    const last = getByRole('radio', { name: '3D' });
    expect(first.tabIndex).toBe(0);
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(document.activeElement).toBe(last);
    expect(value()).toBe('3d');
    expect(first.tabIndex).toBe(-1);
    expect(last.getAttribute('aria-checked')).toBe('true');
    fireEvent.keyDown(last, { key: 'ArrowRight' });
    expect(value()).toBe('all');
    setValue('2d');
    expect(first.tabIndex).toBe(0);
    fireEvent.click(last);
    expect(value()).toBe('3d');
  });

  it('uses two-dimensional arrow movement for all nine screen anchors', () => {
    const [value, setValue] = createSignal<ScreenAnchor | null>(null);
    const { getByRole, getAllByRole } = render(() => (
      <AnchorGrid value={value()} onChange={setValue} />
    ));
    expect(getAllByRole('radio')).toHaveLength(9);
    const center = getByRole('radio', { name: 'Center', checked: false });
    expect(center.tabIndex).toBe(0);
    fireEvent.keyDown(center, { key: 'ArrowUp' });
    expect(value()).toBe('top-center');
    fireEvent.keyDown(getByRole('radio', { checked: true }), { key: 'ArrowRight' });
    expect(value()).toBe('top-right');
    fireEvent.keyDown(getByRole('radio', { checked: true }), { key: 'ArrowUp' });
    expect(document.activeElement).toBe(
      getByRole('radio', { name: 'Bottom right', checked: true })
    );
    fireEvent.click(center);
    expect(value()).toBe('center');
  });
});

it('shares placement and validity between the showcase preview and download', () => {
  const { container, getByRole, getByText } = render(() => (
    <LayerProvider>
      <InspectorControls />
    </LayerProvider>
  ));
  expect(container.querySelector('button button')).toBeNull();
  const link = getByRole('link', { name: 'Download HUD' });
  fireEvent.click(getByRole('radio', { name: 'Bottom left' }));
  expect(decodeURIComponent(link.getAttribute('href')!)).toContain('"anchor": "bottom-left"');
  fireEvent.click(getByRole('checkbox', { name: 'Score' }));
  fireEvent.click(getByRole('checkbox', { name: 'Lives' }));
  expect(getByText('Choose a counter.')).toBeTruthy();
  expect(link.hasAttribute('href')).toBe(false);
  fireEvent.click(getByRole('checkbox', { name: 'Score' }));
  expect(link.getAttribute('download')).toBe('hud.json');
});
