import { Select as KSelect } from '@kobalte/core';
import ChevronDown from 'lucide-solid/icons/chevron-down';
import { Show } from 'solid-js';
import { createDismissGuard, useLayer } from '../../layers';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  options: SelectOption[];
  value?: string;
  onChange?: (value: string | null) => void;
  label?: string;
  error?: string | undefined;
  /** Accessible name when there is no visible `label`. */
  'aria-label'?: string;
  placeholder?: string;
  disabled?: boolean;
  name?: string;
  class?: string;
}

/**
 * HyperGlass select: inset glass trigger opening a floating glass sheet.
 */
export function Select(props: SelectProps) {
  const layer = useLayer('menu');
  const dismiss = createDismissGuard();
  const selected = () =>
    props.options.find((option) => option.value === props.value) ?? null;

  return (
    <KSelect.Root<SelectOption>
      class={props.class ? `zylem-field-root ${props.class}` : 'zylem-field-root'}
      options={props.options}
      optionValue="value"
      optionTextValue="label"
      optionDisabled="disabled"
      value={selected()}
      onChange={(option) => props.onChange?.(option?.value ?? null)}
      placeholder={props.placeholder}
      disabled={props.disabled}
      name={props.name}
      validationState={props.error ? 'invalid' : 'valid'}
      itemComponent={(itemProps) => (
        <KSelect.Item item={itemProps.item} class="zylem-select-item">
          <KSelect.ItemLabel>{itemProps.item.rawValue.label}</KSelect.ItemLabel>
          <KSelect.ItemIndicator class="zylem-select-item-indicator">
            ✓
          </KSelect.ItemIndicator>
        </KSelect.Item>
      )}
    >
      <Show when={props.label}>
        <KSelect.Label class="zylem-field-label">{props.label}</KSelect.Label>
      </Show>
      <KSelect.Trigger
        ref={layer.anchorRef}
        class="zylem-field zylem-select-trigger"
        aria-label={props['aria-label']}
        aria-invalid={props.error ? true : undefined}
      >
        <KSelect.Value<SelectOption> class="zylem-select-value">
          {(state) => state.selectedOption()?.label}
        </KSelect.Value>
        <KSelect.Icon class="zylem-select-icon">
          <ChevronDown aria-hidden="true" />
        </KSelect.Icon>
      </KSelect.Trigger>
      <Show when={props.error}>
        <KSelect.ErrorMessage class="zylem-field-error">{props.error}</KSelect.ErrorMessage>
      </Show>
      <Show when={layer.mount()} keyed>
        {(mount) => (
          <KSelect.Portal mount={mount}>
            <KSelect.Content
              ref={dismiss.ref}
              class="zylem-select-content"
              onInteractOutside={dismiss.onInteractOutside}
            >
              <KSelect.Listbox class="zylem-select-listbox zylem-scroll" />
            </KSelect.Content>
          </KSelect.Portal>
        )}
      </Show>
    </KSelect.Root>
  );
}
