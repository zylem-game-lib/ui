import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AddTile } from '../src/components/AddTile/AddTile';
import { Badge } from '../src/components/Badge/Badge';
import { ThumbGrid, ThumbTile } from '../src/components/ThumbGrid/ThumbGrid';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe('ThumbGrid', () => {
  it('composes square previews, split images, badges and add tiles', () => {
    const [selected, setSelected] = createSignal(false);
    const { getByRole } = render(() => (
      <ThumbGrid columns={3} aria-label="Sprites" style={{ top: '24px' }}>
        <ThumbTile
          label="Walk cycle"
          caption="Walk"
          selected={selected()}
          onClick={() => setSelected(true)}
          split
          dirty
          badge={<Badge>2</Badge>}
        >
          <canvas />
          <canvas />
        </ThumbTile>
        <ThumbTile label="Jump" disabled>
          <img alt="" />
        </ThumbTile>
        <AddTile label="New" variant="fill" />
      </ThumbGrid>
    ));
    const grid = getByRole('group', { name: 'Sprites' });
    const tile = getByRole('button', { name: 'Walk cycle' });
    expect(grid.style.gridTemplateColumns).toContain('repeat(3');
    expect(grid.style.top).toBe('24px');
    expect(tile.getAttribute('aria-description')).toBe('Unsaved changes');
    expect(tile.querySelector('.zylem-thumb-dirty')).toBeTruthy();
    expect(tile.querySelector('.zylem-thumb-caption')?.textContent).toBe('Walk');
    expect(tile.querySelectorAll('[data-split] canvas')).toHaveLength(2);
    expect(tile.querySelector('.zylem-badge')?.textContent).toBe('2');
    expect(tile.getAttribute('aria-pressed')).toBe('false');
    tile.click();
    expect(tile.getAttribute('aria-pressed')).toBe('true');
    expect(getByRole('button', { name: 'Jump' }).hasAttribute('disabled')).toBe(true);
    expect(getByRole('button', { name: 'New' })).toBeTruthy();
  });

  it('shows the provided tooltip and forwards keyboard and selection attributes', async () => {
    vi.useFakeTimers();
    const { getByRole } = render(() => (
      <ThumbTile label="Tile" tooltip="Shift-click for a range" tabIndex={-1} aria-current="true" />
    ));
    const tile = getByRole('button');
    expect(tile.tabIndex).toBe(-1);
    expect(tile.getAttribute('aria-current')).toBe('true');
    fireEvent.pointerEnter(tile.parentElement!);
    await vi.advanceTimersByTimeAsync(400);
    expect(document.querySelector('.zylem-tooltip')?.textContent).toBe('Shift-click for a range');
  });
});
