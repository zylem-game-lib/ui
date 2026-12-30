import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ColorPalette, TRANSPARENT } from '../src/components/ColorPalette/ColorPalette';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** Give the headless grid a two-row viewport, initially three swatches wide. */
function gridSize() {
  let resize!: (width: number) => void;
  const disconnect = vi.fn();
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: ResizeObserverCallback) {
        resize = (width) =>
          callback(
            [{ contentRect: { width, height: 64 } } as ResizeObserverEntry],
            this as ResizeObserver
          );
      }
      observe() {
        resize(96);
      }
      unobserve() {}
      disconnect = disconnect;
    }
  );
  return { resize: (width: number) => resize(width), disconnect };
}

describe('ColorPalette', () => {
  it('keeps the original row order and click behavior', () => {
    const select = vi.fn();
    const add = vi.fn();
    const { container } = render(() => (
      <ColorPalette colors={['red', 'blue']} value="blue" onSelect={select} onAdd={add} />
    ));
    const buttons = Array.from(container.querySelectorAll('button'));
    expect(buttons.map((button) => button.getAttribute('aria-label'))).toEqual([
      'Transparent',
      'red',
      'blue',
      'Add color',
    ]);
    expect(buttons[2].getAttribute('aria-pressed')).toBe('true');
    buttons[0].click();
    buttons[3].click();
    expect(select).toHaveBeenCalledWith(TRANSPARENT);
    expect(add).toHaveBeenCalledOnce();
  });

  it('exposes one keyboard stop and follows responsive column counts', () => {
    const { resize, disconnect } = gridSize();
    const select = vi.fn();
    const add = vi.fn();
    const { container, unmount } = render(() => (
      <ColorPalette layout="grid" colors={['red', 'blue', 'teal']} onSelect={select} onAdd={add} />
    ));
    const buttons = Array.from(container.querySelectorAll('button'));
    expect(buttons.map((button) => button.tabIndex)).toEqual([0, -1, -1, -1, -1]);
    buttons[0].focus();
    buttons[0].click();
    expect(add).toHaveBeenCalledOnce();
    fireEvent.keyDown(buttons[0], { key: 'ArrowRight' });
    expect(document.activeElement).toBe(buttons[1]);
    buttons[1].click();
    expect(select).toHaveBeenCalledWith(TRANSPARENT);
    fireEvent.keyDown(buttons[1], { key: 'ArrowDown' });
    expect(document.activeElement).toBe(buttons[4]);
    resize(64);
    fireEvent.keyDown(buttons[4], { key: 'ArrowUp' });
    expect(document.activeElement).toBe(buttons[2]);
    expect(select).toHaveBeenCalledOnce();
    expect(buttons.map((button) => button.tabIndex)).toEqual([-1, -1, 0, -1, -1]);
    unmount();
    expect(disconnect).toHaveBeenCalledOnce();
  });

  it('focuses off-screen rows, follows scroll and handles resets and shorter palettes', () => {
    gridSize();
    const [colors, setColors] = createSignal(Array.from({ length: 4_000 }, (_, i) => `#${i}`));
    const [key, setKey] = createSignal(0);
    const { container, getByRole } = render(() => (
      <ColorPalette
        colors={colors()}
        onSelect={() => {}}
        layout="grid"
        virtualized
        height={64}
        includeTransparent={false}
        resetKey={key()}
      />
    ));
    const grid = getByRole('group');
    const stop = () => container.querySelector<HTMLButtonElement>('button[tabindex="0"]')!;
    expect(grid.querySelectorAll('button')).toHaveLength(9);
    stop().focus();
    fireEvent.keyDown(stop(), { key: 'End' });
    expect(grid.scrollTop).toBeGreaterThan(40_000);
    expect(document.activeElement).toBe(stop());
    expect(stop().title).toBe('#3999');
    fireEvent.keyDown(stop(), { key: 'Home' });
    expect(stop().title).toBe('#0');
    expect(document.activeElement).toBe(stop());
    grid.scrollTop = 320;
    fireEvent.scroll(grid);
    expect(stop().title).toBe('#30');
    expect(document.activeElement).toBe(stop());
    expect(grid.querySelectorAll('button')).toHaveLength(12);
    setKey(1);
    expect(grid.scrollTop).toBe(0);
    expect(stop().title).toBe('#0');
    fireEvent.keyDown(stop(), { key: 'End' });
    setColors(['#fff']);
    expect(grid.scrollTop).toBe(0);
    expect(stop().title).toBe('#fff');
    setColors([]);
    expect(grid.querySelector('button')).toBeNull();
  });

  it('renders static samples for inspection grids without a selection handler', () => {
    gridSize();
    const { getByRole, queryByRole } = render(() => (
      <ColorPalette
        layout="grid"
        colors={['#1119']}
        includeTransparent={false}
        aria-label="Samples"
      />
    ));
    expect(getByRole('group', { name: 'Samples' })).toBeTruthy();
    expect(getByRole('img', { name: '#1119' })).toBeTruthy();
    expect(queryByRole('button')).toBeNull();
  });
});
