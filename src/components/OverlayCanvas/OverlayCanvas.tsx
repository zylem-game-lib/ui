import { createMemo, For, type JSX, useContext } from 'solid-js';
import { captureDrag } from '../shared/capture-drag';
import { arrowDelta } from '../Viewport/interaction';
import { ViewportContext, type ViewportPoint, type ViewportTransform } from '../Viewport/Viewport';

export interface OverlayHandle extends ViewportPoint {
  id: string;
  label: string;
  disabled?: boolean;
  /** A transparent rectangular hit area centered on this point, in source units. */
  bounds?: { width: number; height: number };
}

export interface OverlayCanvasProps {
  /** Defaults to the surrounding Viewport's transform, or identity on a standalone host. */
  view?: ViewportTransform;
  /** SVG elements in source coordinates. Empty space passes input through to the preview. */
  children?: JSX.Element;
  /** Each handle needs a stable, unique ID. */
  handles?: readonly OverlayHandle[];
  selectedId?: string | undefined;
  onSelect?: (id: string) => void;
  /** Capture the original document state before the first pointer move. */
  onStart?: (id: string, origin: ViewportPoint, event: PointerEvent) => void;
  /** Restore the captured state on cancellation or a grab without movement.
   * Without this handler a cancelled move is reverted through onMove. */
  onCancel?: (id: string, origin: ViewportPoint, event: PointerEvent) => void;
  /** Live updates in source units. A cancelled drag returns to the original position. */
  onMove?: (id: string, point: ViewportPoint, event: PointerEvent | KeyboardEvent) => void;
  /** One commit per completed drag or arrow key nudge. */
  onCommit?: (id: string, point: ViewportPoint, event: PointerEvent | KeyboardEvent) => void;
  'aria-label'?: string;
  class?: string;
}

const identity = { x: 0, y: 0, zoom: 1 };

/**
 * Fill a positioned host or a Viewport's overlay slot. SVG geometry follows the
 * view while selectable handles keep their hit areas in screen pixels.
 */
export function OverlayCanvas(props: OverlayCanvasProps) {
  const viewport = useContext(ViewportContext);
  const view = () => props.view ?? viewport?.view() ?? identity;
  const handles = createMemo(() => new Map(props.handles?.map((handle) => [handle.id, handle])));
  const movable = () => !!(props.onMove || props.onCommit);

  function start(handle: OverlayHandle, event: PointerEvent) {
    if (event.button !== 0 || handle.disabled) return;
    event.stopPropagation();
    const { id, x, y } = handle;
    props.onSelect?.(id);
    if (!movable()) return;
    props.onStart?.(id, { x, y }, event);
    const grabX = event.clientX - view().x - x * view().zoom;
    const grabY = event.clientY - view().y - y * view().zoom;
    let last: ViewportPoint | undefined;
    captureDrag(
      event,
      (next) => {
        last = {
          x: (next.clientX - view().x - grabX) / view().zoom,
          y: (next.clientY - view().y - grabY) / view().zoom,
        };
        props.onMove?.(id, last, next);
      },
      (cancelled, end) => {
        if (cancelled || !last) {
          if (props.onCancel) props.onCancel(id, { x, y }, end);
          else if (last) props.onMove?.(id, { x, y }, end);
        } else props.onCommit?.(id, last, end);
      }
    );
  }

  function nudge(handle: OverlayHandle, event: KeyboardEvent) {
    if (handle.disabled || !movable() || event.ctrlKey || event.altKey || event.metaKey) return;
    const delta = arrowDelta(event);
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    const next = { x: handle.x + delta.x, y: handle.y + delta.y };
    props.onSelect?.(handle.id);
    props.onMove?.(handle.id, next, event);
    props.onCommit?.(handle.id, next, event);
  }

  return (
    <div
      class={props.class ? `zylem-overlay-canvas ${props.class}` : 'zylem-overlay-canvas'}
      role="group"
      aria-label={props['aria-label'] ?? 'Overlay'}
    >
      <svg width="100%" height="100%" aria-hidden="true">
        <g transform={`translate(${view().x} ${view().y}) scale(${view().zoom})`}>
          {props.children}
        </g>
      </svg>
      <For each={Array.from(handles().keys())}>
        {(id) => {
          // Keep the captured element when an immutable update replaces a handle.
          const handle = () => handles().get(id)!;
          const bounds = () => handle().bounds;
          return (
            <button
              type="button"
              class="zylem-overlay-handle"
              data-region={bounds() ? '' : undefined}
              style={{
                width: bounds() ? `${bounds()!.width * view().zoom}px` : undefined,
                height: bounds() ? `${bounds()!.height * view().zoom}px` : undefined,
                left: `${view().x + handle().x * view().zoom}px`,
                top: `${view().y + handle().y * view().zoom}px`,
              }}
              data-movable={movable() ? '' : undefined}
              disabled={handle().disabled}
              aria-label={handle().label}
              aria-pressed={props.selectedId === id}
              onPointerDown={(event) => start(handle(), event)}
              onKeyDown={(event) => nudge(handle(), event)}
              onClick={(event) => {
                if (event.detail === 0) props.onSelect?.(id);
              }}
            />
          );
        }}
      </For>
    </div>
  );
}
