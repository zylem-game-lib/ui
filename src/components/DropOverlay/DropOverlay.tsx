import { createSignal, type JSX, Show } from 'solid-js';

export interface DropOverlayProps {
  /** Set from the drag source so the overlay mounts before the pointer reaches the iframe. */
  active: boolean;
  children?: JSX.Element;
  dropEffect?: 'copy' | 'move' | 'link';
  onDragEnter?: (event: DragEvent) => void;
  onDragLeave?: (event: DragEvent) => void;
  onDragOver?: (event: DragEvent) => void;
  onDrop: (event: DragEvent) => void;
  class?: string;
}

/** Place after the canvas or iframe in a positioned parent. */
export function DropOverlay(props: DropOverlayProps) {
  return (
    <Show when={props.active}>
      {(_active) => {
        const [over, setOver] = createSignal(false);
        return (
          <div
            class={props.class ? `zylem-drop-overlay ${props.class}` : 'zylem-drop-overlay'}
            role="status"
            data-over={over() ? '' : undefined}
            onDragEnter={(event) => {
              event.preventDefault();
              setOver(true);
              props.onDragEnter?.(event);
            }}
            onDragOver={(event) => {
              event.preventDefault();
              if (event.dataTransfer) event.dataTransfer.dropEffect = props.dropEffect ?? 'copy';
              props.onDragOver?.(event);
            }}
            onDragLeave={(event) => {
              setOver(false);
              props.onDragLeave?.(event);
            }}
            onDrop={(event) => {
              event.preventDefault();
              setOver(false);
              props.onDrop(event);
            }}
          >
            <span>{props.children ?? 'Drop here'}</span>
          </div>
        );
      }}
    </Show>
  );
}
