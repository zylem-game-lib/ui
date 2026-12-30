import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { expect, it, vi } from 'vitest';
import { Minimap } from '../src/components/Minimap/Minimap';

it('centers the viewport on the pointer and clamps keyboard scrolling to the document', () => {
  const [top, scroll] = createSignal(0);
  const { getByRole } = render(() => (
    <Minimap scrollHeight={1000} clientHeight={200} scrollTop={top()} onScrollTo={scroll}>
      <canvas />
    </Minimap>
  ));
  const map = getByRole('slider');
  vi.spyOn(map, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 50, 60, 100));
  fireEvent.pointerDown(map, { button: 0, clientY: 100, pointerId: 9 });
  expect(top()).toBe(400);
  fireEvent.pointerMove(map, { clientY: 145, pointerId: 9 });
  expect(top()).toBe(800);
  fireEvent.pointerUp(map, { pointerId: 9 });
  fireEvent.keyDown(map, { key: 'PageUp' });
  expect(top()).toBe(600);
  fireEvent.keyDown(map, { key: 'Home' });
  expect(map.getAttribute('aria-valuenow')).toBe('0');
});

it('distinguishes activation from dragging and supports short documents', () => {
  const activate = vi.fn();
  const scroll = vi.fn();
  const [size, setSize] = createSignal(200);
  const { getByRole } = render(() => (
    <Minimap scrollHeight={size()} clientHeight={200} scrollTop={0}
      onActivate={activate} onScrollTo={scroll}>
      <canvas />
    </Minimap>
  ));
  const map = getByRole('slider');
  vi.spyOn(map, 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 50, 60, 100));
  expect(map.tabIndex).toBe(0);
  fireEvent.pointerDown(map, { button: 0, clientY: 100, pointerId: 9 });
  fireEvent.pointerMove(map, { clientY: 101, pointerId: 9 });
  fireEvent.pointerUp(map, { pointerId: 9 });
  expect(activate).toHaveBeenCalledWith(100);
  expect(scroll).not.toHaveBeenCalled();
  setSize(1000);
  fireEvent.pointerDown(map, { button: 0, clientY: 100, pointerId: 10 });
  fireEvent.pointerMove(map, { clientY: 103, pointerId: 10 });
  fireEvent.pointerUp(map, { pointerId: 10 });
  expect(scroll).toHaveBeenCalledWith(430);
  expect(activate).toHaveBeenCalledOnce();
});
