import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { describe, expect, it, vi } from 'vitest';
import { FilePicker } from '../src/components/FilePicker/FilePicker';

describe('FilePicker', () => {
  it('opens the hidden picker, ignores cancellation and can pick the same file twice', () => {
    const onPick = vi.fn();
    const { container, getByRole } = render(() => (
      <FilePicker label="Import" accept="image/png" onPick={onPick} />
    ));
    const button = getByRole('button', { name: 'Import' });
    const input = container.querySelector('input')!;
    const click = vi.spyOn(input, 'click');
    expect(button.classList.contains('zylem-button')).toBe(true);
    expect(input.hidden).toBe(true);
    expect(input.accept).toBe('image/png');
    expect(input.multiple).toBe(false);
    button.click();
    expect(click).toHaveBeenCalledOnce();
    fireEvent.change(input);
    expect(onPick).not.toHaveBeenCalled();
    const file = new File(['data'], 'sprite.png');
    for (let i = 0; i < 2; i++) {
      fireEvent.change(input, { target: { files: [file] } });
      expect(input.value).toBe('');
    }
    expect(onPick).toHaveBeenCalledTimes(2);
    expect(onPick).toHaveBeenCalledWith(file);
  });

  it('reports arrays from an add tile and keeps the trigger and input disabled together', () => {
    const onPick = vi.fn();
    const [disabled, setDisabled] = createSignal(false);
    const { container, getByRole } = render(() => (
      <FilePicker
        label="Add sounds"
        as="tile"
        tileVariant="fill"
        multiple
        onPick={onPick}
        disabled={disabled()}
      />
    ));
    const button = getByRole('button', { name: 'Add sounds' }) as HTMLButtonElement;
    const input = container.querySelector('input')!;
    expect(button.dataset.variant).toBe('fill');
    expect(input.multiple).toBe(true);
    const files = [new File(['a'], 'a.wav'), new File(['b'], 'b.wav')];
    fireEvent.change(input, { target: { files } });
    expect(onPick).toHaveBeenCalledWith(files);
    setDisabled(true);
    expect(button.disabled).toBe(true);
    expect(input.disabled).toBe(true);
  });
});

it('can share a triggerless picker between menu commands and disables stale APIs', () => {
  let picker!: { open: () => void };
  const [disabled, setDisabled] = createSignal(false);
  const { container, queryByRole, unmount } = render(() => (
    <FilePicker
      label="Images"
      as="hidden"
      disabled={disabled()}
      apiRef={(api) => { picker = api; }}
      onPick={vi.fn()}
    />
  ));
  const click = vi.spyOn(container.querySelector('input')!, 'click');
  expect(queryByRole('button')).toBeNull();
  picker.open();
  picker.open();
  setDisabled(true);
  picker.open();
  setDisabled(false);
  unmount();
  picker.open();
  expect(click).toHaveBeenCalledTimes(2);
});
