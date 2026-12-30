import { createMemo } from 'solid-js';
import { Swatch } from '../ColorPalette/ColorPalette';
import { Field } from '../Field/Field';
import { TextField } from '../TextField/TextField';

export interface ColorFieldProps {
  /** Hex color, optionally including alpha. */
  value: string;
  /** Reports full-length hex on well input and on a valid Enter or blur. */
  onChange?: (value: string) => void;
  label?: string;
  'aria-label'?: string;
  error?: string;
  disabled?: boolean;
  name?: string;
  class?: string;
}

function parseHex(text: string): string | undefined {
  const hex = text.trim().replace(/^#/, '').toLowerCase();
  if (!/^[0-9a-f]+$/.test(hex)) return;
  if (hex.length === 3 || hex.length === 4) {
    return '#' + Array.from(hex, (digit) => digit + digit).join('');
  }
  if (hex.length === 6 || hex.length === 8) return '#' + hex;
}

/**
 * A controlled hex field with a themed chip over a native color picker.
 * Editing RGB in the picker preserves the alpha byte, if present. Invalid
 * text reverts to the current value when committed.
 */
export function ColorField(props: ColorFieldProps) {
  const label = () => props.label ?? props['aria-label'] ?? 'Color';
  const color = createMemo(() => parseHex(props.value) ?? '#000000');
  const commit = (text: string) => {
    const next = parseHex(text);
    if (next && next !== color() && !props.disabled) props.onChange?.(next);
  };
  return (
    <Field label={props.label} aria-label={label()} error={props.error} class={props.class}>
      <div class="zylem-color-field">
        <span class="zylem-color-well" data-disabled={props.disabled ? '' : undefined}>
          <Swatch color={color()} readOnly />
          <input
            type="color"
            aria-label={`Choose ${label()}`}
            value={color().slice(0, 7)}
            disabled={!!props.disabled}
            onInput={(event) => commit(event.currentTarget.value + color().slice(7))}
          />
        </span>
        <TextField
          aria-label={`${label()} hex`}
          {...(props.name !== undefined && { name: props.name })}
          value={color()}
          onCommit={commit}
          disabled={!!props.disabled}
        />
      </div>
    </Field>
  );
}
