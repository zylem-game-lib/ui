import type { JSX } from 'solid-js';
import { captureDrag } from '../shared/capture-drag';
import { clamp } from '../TimelineLanes/lanes-math';

export interface MinimapProps {
  /** All measurements use the scroll host's units, typically CSS pixels. */
  scrollHeight: number;
  clientHeight: number;
  scrollTop: number;
  onScrollTo: (top: number) => void;
  /** Select a document offset on a click and reserve scrolling for drags. */
  onActivate?: (offset: number) => void;
  /** The host paints its own overview, e.g. a canvas of token colors. */
  children: JSX.Element;
  class?: string;
  'aria-label'?: string;
}

/** A vertical overview strip with a proportional, draggable viewport indicator. */
export function Minimap(props: MinimapProps) {
  const height = () => Math.max(0, props.clientHeight);
  const total = () => Math.max(1, props.scrollHeight, height());
  const max = () => Math.max(0, props.scrollHeight - height());
  const top = () => clamp(props.scrollTop, 0, max());
  const scroll = (offset: number) => props.onScrollTo(clamp(offset, 0, max()));

  function point(event: PointerEvent & { currentTarget: HTMLDivElement }) {
    if (event.button !== 0 || (!max() && !props.onActivate)) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (!rect.height) return;
    const offset = (y: number) => ((y - rect.top) / rect.height) * total();
    const start = offset(event.clientY);
    // Preserve the grab position inside the rectangle. Click outside to jump.
    const grab = start >= top() && start <= top() + height() ? start - top() : height() / 2;
    let dragging = !props.onActivate;
    if (dragging) scroll(start - grab);
    captureDrag(
      event,
      (move) => {
        if (!dragging) {
          const distance = Math.max(
            Math.abs(move.clientX - event.clientX),
            Math.abs(move.clientY - event.clientY)
          );
          if (distance < 3) return;
          dragging = true;
        }
        if (max()) scroll(offset(move.clientY) - grab);
      },
      (cancelled) => {
        if (!cancelled && !dragging) props.onActivate?.(clamp(start, 0, props.scrollHeight));
      }
    );
  }

  function navigate(event: KeyboardEvent) {
    const step = Math.max(1, height() / 10);
    switch (event.key) {
      case 'ArrowUp':
        scroll(top() - step);
        break;
      case 'ArrowDown':
        scroll(top() + step);
        break;
      case 'PageUp':
        scroll(top() - height());
        break;
      case 'PageDown':
        scroll(top() + height());
        break;
      case 'Home':
        scroll(0);
        break;
      case 'End':
        scroll(max());
        break;
      default:
        return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      class={props.class ? `zylem-minimap ${props.class}` : 'zylem-minimap'}
      role="slider"
      aria-label={props['aria-label'] ?? 'Minimap'}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={max()}
      aria-valuenow={top()}
      tabIndex={max() || props.onActivate ? 0 : -1}
      aria-disabled={!max() && !props.onActivate}
      onPointerDown={point}
      onKeyDown={navigate}
    >
      {props.children}
      <div
        class="zylem-minimap-viewport"
        style={{
          top: `${(100 * top()) / total()}%`,
          height: `${max() ? (100 * height()) / total() : 100}%`,
        }}
      />
    </div>
  );
}
