import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { describe, expect, it, vi } from 'vitest';
import { SliderField } from '../src/components/Slider/SliderField';

describe('SliderField', () => {
  it('keeps the number, slider, and preview in sync in both directions', () => {
    const [size, setSize] = createSignal(2);
    const { getByRole, getAllByRole, getByText } = render(() => (
      <SliderField
        label="Size"
        value={size()}
        onChange={setSize}
        minValue={2}
        maxValue={8}
        step={2}
        unit="px"
        preview={<output>{size()}</output>}
      />
    ));
    const input = getByRole('spinbutton', { name: 'Size' }) as HTMLInputElement;
    const thumb = getAllByRole('slider', { name: 'Size' }).find((el) => el.hasAttribute('role'))!;
    const preview = getByRole('status');
    expect(getByText('px')).toBeTruthy();
    expect(thumb.getAttribute('aria-valuemin')).toBe('2');
    expect(thumb.getAttribute('aria-valuemax')).toBe('8');

    fireEvent.input(input, { target: { value: '4' } });
    expect(thumb.getAttribute('aria-valuenow')).toBe('4');
    expect(preview.textContent).toBe('4');

    fireEvent.keyDown(thumb, { key: 'ArrowRight' });
    expect(input.value).toBe('6');
    expect(preview.textContent).toBe('6');

    setSize(8);
    expect(input.value).toBe('8');
    expect(thumb.getAttribute('aria-valuenow')).toBe('8');
    expect(preview.textContent).toBe('8');
  });

  it('allows clearing the number while typing and restores the slider value on blur', () => {
    const [size, setSize] = createSignal(4);
    const { getByRole } = render(() => <SliderField label="Size" value={size()} onChange={setSize} />);
    const input = getByRole('spinbutton', { name: 'Size' }) as HTMLInputElement;
    input.focus();
    fireEvent.input(input, { target: { value: '' } });
    expect(input.value).toBe('');
    expect(size()).toBe(4);
    input.blur();
    expect(input.value).toBe('4');

    input.focus();
    fireEvent.input(input, { target: { value: '' } });
    fireEvent.input(input, { target: { value: '7' } });
    input.blur();
    expect(input.value).toBe('7');
    expect(size()).toBe(7);
  });

  it('disables both controls without a preview or unit', () => {
    const onChange = vi.fn();
    const { getByRole, getAllByRole } = render(() => (
      <SliderField label="Opacity" value={40} onChange={onChange} disabled />
    ));
    const input = getByRole('spinbutton', { name: 'Opacity' }) as HTMLInputElement;
    const sliders = getAllByRole('slider', { name: 'Opacity' });
    expect(input.disabled).toBe(true);
    for (const slider of sliders) fireEvent.keyDown(slider, { key: 'ArrowRight' });
    expect(onChange).not.toHaveBeenCalled();
  });
});
