import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { expect, it, vi } from 'vitest';
import { DragGrid } from '../src/components/DragGrid/DragGrid';

it('moves a tile by an entire row with Alt+Down and keeps focus on it', () => {
  const [items, setItems] = createSignal(['Mist', 'Sun', 'Rain', 'Snow']);
  const { getByRole } = render(() => (
    <DragGrid
      items={items()}
      columns={2}
      label="Effects"
      itemLabel={(item) => item}
      onReorder={(from, to) => {
        const next = items().slice();
        next.splice(to, 0, ...next.splice(from, 1));
        setItems(next);
      }}
    >
      {(item) => item}
    </DragGrid>
  ));
  const mist = getByRole('group', { name: 'Mist' });
  mist.focus();
  fireEvent.keyDown(mist, { key: 'ArrowDown' });
  expect(items()[0]).toBe('Mist');
  fireEvent.keyDown(mist, { key: 'ArrowDown', altKey: true });
  expect(items()).toEqual(['Sun', 'Rain', 'Mist', 'Snow']);
  expect(document.activeElement).toBe(mist);
});

it('sets a custom payload and adjusts a forward insertion for the removed tile', () => {
  const reorder = vi.fn();
  const end = vi.fn();
  const { getByRole } = render(() => (
    <DragGrid
      items={['Mist', 'Sun', 'Rain']}
      label="Effects"
      itemLabel={String}
      onReorder={reorder}
      onDragEnd={end}
      onDragStart={(item, event) => event.dataTransfer?.setData('text/effect', item)}
    >
      {String}
    </DragGrid>
  ));
  const dataTransfer = new DataTransfer();
  const first = getByRole('group', { name: 'Mist' });
  const last = getByRole('group', { name: 'Rain' });
  vi.spyOn(last, 'getBoundingClientRect').mockReturnValue(new DOMRect(120, 0, 60, 60));
  fireEvent.dragStart(first, { dataTransfer });
  expect(dataTransfer.getData('text/effect')).toBe('Mist');
  // happy-dom falls back to a plain Event for dragover, losing mouse coordinates.
  fireEvent(
    last,
    Object.assign(
      new MouseEvent('dragover', {
        bubbles: true,
        cancelable: true,
        clientX: 130,
        clientY: 30,
      }),
      { dataTransfer }
    )
  );
  fireEvent.drop(last, { dataTransfer, clientX: 130, clientY: 30 });
  fireEvent.dragEnd(first, { dataTransfer });
  expect(reorder).toHaveBeenCalledWith(0, 1);
  expect(end).toHaveBeenCalledTimes(1);
  fireEvent.drop(last, { dataTransfer });
  expect(reorder).toHaveBeenCalledTimes(1);
});
