import { createSignal, type JSX, mergeProps, Show, splitProps } from 'solid-js';
import { NumberField } from '../NumberField/NumberField';
import { Slider } from './Slider';

export interface SliderFieldProps {
  label: string;
  value: number;
  onChange: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  disabled?: boolean;
  unit?: string;
  /** A live sample displayed beside the numeric input. */
  preview?: JSX.Element;
  class?: string;
}

/** A number field and slider sharing one controlled value and range. */
export function SliderField(props: SliderFieldProps) {
  const [field, control] = splitProps(
    mergeProps({ minValue: 0, maxValue: 100, step: 1 }, props),
    ['label', 'unit', 'preview', 'class'],
  );
  // Clearing the input is a temporary draft. Keep the slider at its last
  // number and restore that number if the user leaves the input empty.
  const [blank, setBlank] = createSignal(false);
  const inputValue = () => blank() ? Number.NaN : control.value;

  return (
    <div class={field.class ? `zylem-slider-field ${field.class}` : 'zylem-slider-field'}>
      <div class="zylem-slider-field-header">
        <span class="zylem-slider-label">{field.label}</span>
        <div
          class="zylem-slider-field-input"
          onInput={(event) => {
            if (event.target instanceof HTMLInputElement) setBlank(event.target.value === '');
          }}
          onFocusOut={() => setBlank(false)}
        >
          <NumberField {...control} value={inputValue()} aria-label={field.label} />
        </div>
        <Show when={field.unit}>
          <span class="zylem-slider-field-unit">{field.unit}</span>
        </Show>
        <Show keyed when={field.preview}>
          {(preview) => <div class="zylem-slider-field-preview">{preview}</div>}
        </Show>
      </div>
      <Slider {...control} aria-label={field.label} />
    </div>
  );
}
