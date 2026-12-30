import { type JSX, onMount, Show } from 'solid-js';
import { AddTile, type AddTileVariant } from '../AddTile/AddTile';
import { Button, type ButtonSize, type ButtonVariant } from '../Button/Button';

export interface FilePickerApi {
  /** Call from a user gesture such as a menu command. */
  open: () => void;
}

export type FilePickerProps = {
  label: string;
  /** Native input accept list, e.g. "image/png,image/webp". */
  accept?: string;
  disabled?: boolean;
  class?: string;
  /** Use "tile" in a grid or "hidden" when external controls open the picker. */
  as?: 'button' | 'tile' | 'hidden';
  apiRef?: (api: FilePickerApi) => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: JSX.Element;
  tileVariant?: AddTileVariant;
} & (
  | { multiple?: false; onPick: (file: File) => void }
  | { multiple: true; onPick: (files: File[]) => void }
);

/** A picker for local files. The host decides which files to accept and how to process them. */
export function FilePicker(props: FilePickerProps) {
  let input!: HTMLInputElement;
  const pick = () => {
    if (!props.disabled && input.isConnected) input.click();
  };
  onMount(() => props.apiRef?.({ open: pick }));
  const change = () => {
    const files = Array.from(input.files ?? []);
    // Allow another pick of the same file, including after an import failed.
    input.value = '';
    if (!files.length || props.disabled) return;
    if (props.multiple) props.onPick(files);
    else {
      const file = files[0];
      if (file) props.onPick(file);
    }
  };
  return (
    <>
      <Show when={props.as !== 'hidden'}>
        <Show
          when={props.as === 'tile'}
          fallback={
            <Button
              variant={props.variant}
              size={props.size}
              icon={props.icon}
              class={props.class}
              onClick={pick}
              disabled={props.disabled}
            >
              {props.label}
            </Button>
          }
        >
          <AddTile
            variant={props.tileVariant ?? 'square'}
            label={props.label}
            class={props.class ?? ''}
            onClick={pick}
            disabled={!!props.disabled}
          />
        </Show>
      </Show>
      <input
        hidden
        aria-label={props.label}
        type="file"
        ref={input}
        accept={props.accept}
        multiple={props.multiple}
        disabled={props.disabled}
        onChange={change}
      />
    </>
  );
}
