import { createMemo, Index, type JSX, Show } from 'solid-js';
import type { ButtonSize } from '../Button/Button';
import { radioKey } from '../shared/radio-key';

export interface SegmentedOption<T extends string = string> {
  value: T;
  label: string;
  icon?: JSX.Element;
  disabled?: boolean;
}

export interface SegmentedControlProps<T extends string = string> {
  'aria-label': string;
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  disabled?: boolean;
  size?: Exclude<ButtonSize, 'icon'>;
  class?: string;
}

/** One choice from a row of joined buttons. Arrows move and select in one step. */
export function SegmentedControl<T extends string>(props: SegmentedControlProps<T>) {
  const tabStop = createMemo(() => {
    const selected = props.options.findIndex(
      (item) => item.value === props.value && !item.disabled
    );
    return selected < 0 ? props.options.findIndex((item) => !item.disabled) : selected;
  });
  return (
    <div
      class={props.class ? `zylem-segmented-control ${props.class}` : 'zylem-segmented-control'}
      role="radiogroup"
      aria-label={props['aria-label']}
      aria-disabled={props.disabled}
    >
      <Index each={props.options}>
        {(option, index) => {
          const checked = () => props.value === option().value;
          return (
            <button
              type="button"
              role="radio"
              class="zylem-button"
              data-size={props.size ?? 'md'}
              data-on={checked() ? '' : undefined}
              aria-checked={checked()}
              disabled={props.disabled || option().disabled}
              tabIndex={index === tabStop() && !props.disabled ? 0 : -1}
              onKeyDown={(event) => radioKey(event)}
              onClick={() => {
                if (!checked()) props.onChange(option().value);
              }}
            >
              <Show when={option().icon}>
                {(icon) => (
                  <span class="zylem-button-icon" aria-hidden="true">
                    {icon()}
                  </span>
                )}
              </Show>
              {option().label}
            </button>
          );
        }}
      </Index>
    </div>
  );
}
