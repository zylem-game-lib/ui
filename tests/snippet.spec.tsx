import { fireEvent, render, waitFor } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, expect, it, vi } from 'vitest';
import { Snippet } from '../src/components/Snippet/Snippet';

afterEach(() => vi.restoreAllMocks());

it('discloses literal text and copies the latest value without presentation markup', async () => {
  const write = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue(undefined);
  const [value, setValue] = createSignal('initial');
  const { getByRole, getByText, container } = render(() => (
    <Snippet value={value()} summary="Inspect" copyable />
  ));
  expect(container.querySelector('details')?.open).toBe(false);
  fireEvent.click(getByText('Inspect'));
  const updated = '<script>\n  & more';
  setValue(updated);
  expect(container.querySelector('code')?.textContent).toBe(updated);
  fireEvent.click(getByRole('button', { name: 'Copy' }));
  await waitFor(() => expect(getByRole('status').textContent).toBe('Copied'));
  expect(write).toHaveBeenCalledWith(updated);
});
