import { For } from 'solid-js';
import { radioKey } from '../shared/radio-key';

/** Screen positions in row-major order. */
export const SCREEN_ANCHORS = [
  'top-left',
  'top-center',
  'top-right',
  'center-left',
  'center',
  'center-right',
  'bottom-left',
  'bottom-center',
  'bottom-right',
] as const;

export type ScreenAnchor = (typeof SCREEN_ANCHORS)[number];

export interface AnchorGridProps {
  /** Null for an element without a screen anchor. */
  value: ScreenAnchor | null;
  onChange: (anchor: ScreenAnchor) => void;
  'aria-label'?: string;
  disabled?: boolean;
  class?: string;
}

/** A nine-position radio group. Arrow keys stay within the current row or column. */
export function AnchorGrid(props: AnchorGridProps) {
  return (
    <div
      class={props.class ? `zylem-anchor-grid ${props.class}` : 'zylem-anchor-grid'}
      role="radiogroup"
      aria-label={props['aria-label'] ?? 'Screen anchor'}
      aria-disabled={props.disabled}
    >
      <For each={SCREEN_ANCHORS}>
        {(anchor) => {
          const label = anchor.charAt(0).toUpperCase() + anchor.slice(1).replace('-', ' ');
          return (
            <button
              type="button"
              class="zylem-anchor-cell"
              role="radio"
              title={label}
              aria-label={label}
              aria-checked={props.value === anchor}
              disabled={props.disabled}
              tabIndex={!props.disabled && (props.value ?? 'center') === anchor ? 0 : -1}
              onKeyDown={(event) => radioKey(event, 3)}
              onClick={() => {
                if (props.value !== anchor) props.onChange(anchor);
              }}
            />
          );
        }}
      </For>
    </div>
  );
}
