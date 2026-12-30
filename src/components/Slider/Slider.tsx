import { Slider as KSlider } from '@kobalte/core';
import { Show } from 'solid-js';

export interface SliderProps {
  label?: string;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  value?: number;
  onChange?: (value: number) => void;
  /**
   * Fires once when a drag or key press finishes, with the final value. Lets
   * an editor record one undo step per gesture while `onChange` previews.
   */
  onCommit?: (value: number) => void;
  minValue?: number;
  maxValue?: number;
  step?: number;
  disabled?: boolean;
  showValue?: boolean;
  class?: string;
}

/**
 * HyperGlass slider: inset glass track, blue glass fill, and a glowing
 * glossy thumb.
 */
export function Slider(props: SliderProps) {
  return (
    <KSlider.Root
      class={props.class ? `zylem-slider-root ${props.class}` : 'zylem-slider-root'}
      value={props.value !== undefined ? [props.value] : undefined}
      onChange={(values) => {
        const next = values[0];
        if (next !== undefined) props.onChange?.(next);
      }}
      onChangeEnd={(values) => {
        const next = values[0];
        if (next !== undefined) props.onCommit?.(next);
      }}
      minValue={props.minValue}
      maxValue={props.maxValue}
      step={props.step}
      disabled={props.disabled}
    >
      <Show when={props.label || props.showValue}>
        <div class="zylem-slider-header">
          <Show when={props.label}>
            <KSlider.Label class="zylem-slider-label">
              {props.label}
            </KSlider.Label>
          </Show>
          <Show when={props.showValue}>
            <KSlider.ValueLabel class="zylem-slider-value" />
          </Show>
        </div>
      </Show>
      <KSlider.Track class="zylem-slider-track">
        <KSlider.Fill class="zylem-slider-fill" />
        <KSlider.Thumb class="zylem-slider-thumb" aria-label={props['aria-label']}>
          <KSlider.Input class="zylem-slider-thumb-input" aria-label={props['aria-label']} />
        </KSlider.Thumb>
      </KSlider.Track>
    </KSlider.Root>
  );
}
