import { fireEvent, render } from '@solidjs/testing-library';
import { expect, it, vi } from 'vitest';
import { SplitPane } from '../src/components/SplitPane/SplitPane';

it('bounds resizing and restores the rail and its contents after collapse', () => {
  const onWidthChange = vi.fn();
  const { getByRole } = render(() => (
    <SplitPane
      title="Files"
      rail={<input aria-label="Filter" />}
      defaultWidth={240}
      minWidth={200}
      maxWidth={280}
      onWidthChange={onWidthChange}
    >
      Source
    </SplitPane>
  ));
  const divider = getByRole('separator');
  fireEvent.keyDown(divider, { key: 'End' });
  expect(onWidthChange).toHaveBeenCalledWith(280);
  const field = getByRole('textbox');
  fireEvent.input(field, { target: { value: 'abc' } });
  fireEvent.click(getByRole('button', { name: 'Collapse panel' }));
  const expand = getByRole('button', { name: 'Expand Files' });
  expect(document.activeElement).toBe(expand);
  fireEvent.click(expand);
  expect(getByRole('textbox')).toBe(field);
  expect(divider.getAttribute('aria-valuenow')).toBe('280');
  fireEvent.keyDown(divider, { key: 'Home' });
  expect(divider.getAttribute('aria-valuenow')).toBe('200');
});

it('only follows the initiating pointer and stops on cancel', () => {
  const onWidthChange = vi.fn();
  const { getByRole } = render(() => (
    <SplitPane title="Assets" rail="Tools" width={200} onWidthChange={onWidthChange}>
      Stage
    </SplitPane>
  ));
  const handle = getByRole('separator', { name: 'Assets' });
  fireEvent.pointerDown(handle, { pointerId: 1, clientX: 200, button: 0 });
  fireEvent.pointerMove(handle, { pointerId: 2, clientX: 300 });
  expect(onWidthChange).not.toHaveBeenCalled();
  fireEvent.pointerMove(handle, { pointerId: 1, clientX: 600 });
  expect(onWidthChange).toHaveBeenCalledWith(480);
  expect(handle.getAttribute('aria-valuenow')).toBe('200');
  fireEvent.pointerCancel(handle, { pointerId: 1 });
  fireEvent.pointerMove(handle, { pointerId: 1, clientX: 240 });
  expect(onWidthChange).toHaveBeenCalledTimes(1);
});
