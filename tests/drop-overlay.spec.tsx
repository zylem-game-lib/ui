import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { expect, it, vi } from 'vitest';
import { DropOverlay } from '../src/components/DropOverlay/DropOverlay';

it('intercepts drops above a preview only while active and forwards the event', () => {
  const [active, setActive] = createSignal(false);
  const drop = vi.fn();
  const { getByText, queryByText } = render(() => (
    <DropOverlay active={active()} onDrop={drop}>
      Apply
    </DropOverlay>
  ));
  expect(queryByText('Apply')).toBeNull();
  setActive(true);
  const target = getByText('Apply');
  const dataTransfer = new DataTransfer();
  // Construct the event directly so Testing Library doesn't clone the DataTransfer.
  const send = (type: string) =>
    fireEvent(
      target,
      Object.assign(new Event(type, { bubbles: true, cancelable: true }), { dataTransfer })
    );
  expect(send('dragover')).toBe(false);
  expect(dataTransfer.dropEffect).toBe('copy');
  expect(send('drop')).toBe(false);
  expect(drop.mock.calls[0][0].dataTransfer).toBe(dataTransfer);
  setActive(false);
  expect(queryByText('Apply')).toBeNull();
});
