import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { describe, expect, it, vi } from 'vitest';
import { ColorField } from '../src/components/ColorField/ColorField';

describe('ColorField', () => {
  it('commits hex drafts, expands shorthand and rejects invalid edits', () => {
    const [color, setColor] = createSignal('#123456');
    const change = vi.fn((value: string) => setColor(value));
    const { getByRole, container } = render(() => (
      <ColorField label="Brush" value={color()} onChange={change} />
    ));
    const input = getByRole('textbox', { name: 'Brush hex' }) as HTMLInputElement;
    const well = container.querySelector<HTMLInputElement>('input[type="color"]')!;
    fireEvent.input(input, { target: { value: 'aBc' } });
    expect(well.value).toBe('#123456');
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(change).toHaveBeenCalledWith('#aabbcc');
    expect(well.value).toBe('#aabbcc');
    fireEvent.input(input, { target: { value: 'hello' } });
    fireEvent.blur(input);
    expect(change).toHaveBeenCalledOnce();
    expect(input.value).toBe('#aabbcc');
    fireEvent.input(input, { target: { value: '#11223388' } });
    fireEvent.blur(input);
    expect(change).toHaveBeenLastCalledWith('#11223388');
    expect(well.value).toBe('#112233');
  });

  it('preserves alpha from the well, follows external changes and disables both inputs', () => {
    const [color, setColor] = createSignal('#1118');
    const [disabled, setDisabled] = createSignal(false);
    const { getByRole, container } = render(() => (
      <ColorField aria-label="Ink" value={color()} onChange={setColor} disabled={disabled()} />
    ));
    const input = getByRole('textbox') as HTMLInputElement;
    const well = container.querySelector<HTMLInputElement>('input[type="color"]')!;
    fireEvent.input(well, { target: { value: '#abcdef' } });
    expect(color()).toBe('#abcdef88');
    expect(input.value).toBe('#abcdef88');
    setColor('#fafafa');
    expect(well.value).toBe('#fafafa');
    expect(input.value).toBe('#fafafa');
    setDisabled(true);
    expect(input.disabled).toBe(true);
    expect(well.disabled).toBe(true);
  });
});
