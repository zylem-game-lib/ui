import type { JSX } from 'solid-js';

export interface LoadingOverlayProps {
  children?: JSX.Element;
  class?: string;
}

/** The same status veil is available to plain HTML via .zylem-loading-overlay. */
export function LoadingOverlay(props: LoadingOverlayProps) {
  return (
    <div
      class={props.class ? `zylem-loading-overlay ${props.class}` : 'zylem-loading-overlay'}
      role="status"
    >
      {props.children ?? 'Loading…'}
    </div>
  );
}
