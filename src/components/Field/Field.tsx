import { createUniqueId, type JSX, Show } from 'solid-js';

export interface FieldProps {
  label?: string | undefined;
  /** Accessible name when there is no visible label. */
  'aria-label'?: string | undefined;
  error?: string | undefined;
  class?: string | undefined;
  children: JSX.Element;
}

/** Groups related controls under one visible label and validation message. */
export function Field(props: FieldProps) {
  const labelId = createUniqueId();
  const errorId = createUniqueId();
  return (
    <div
      class={props.class ? `zylem-field-root ${props.class}` : 'zylem-field-root'}
      role="group"
      aria-label={props['aria-label']}
      aria-labelledby={props.label ? labelId : undefined}
      aria-invalid={props.error ? true : undefined}
      aria-describedby={props.error ? errorId : undefined}
    >
      <Show when={props.label}>
        <span class="zylem-field-label" id={labelId}>
          {props.label}
        </span>
      </Show>
      {props.children}
      <Show when={props.error}>
        <span class="zylem-field-error" id={errorId}>
          {props.error}
        </span>
      </Show>
    </div>
  );
}
