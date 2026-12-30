import {
  type Accessor,
  createContext,
  createMemo,
  createSignal,
  type JSX,
  onCleanup,
  onMount,
  useContext,
} from 'solid-js';
import { captureDrag } from '../shared/capture-drag';
import { arrowDelta } from './interaction';

export interface ViewportPoint {
  x: number;
  y: number;
}

/** Position of the content origin in viewport pixels and scale in pixels per unit. */
export interface ViewportTransform extends ViewportPoint {
  zoom: number;
}

export interface ViewportApi {
  view: Accessor<ViewportTransform>;
  size: Accessor<{ width: number; height: number }>;
  fit: () => void;
  /** Change scale, keeping the anchor in viewport pixels fixed. Defaults to the center. */
  zoomAt: (zoom: number, anchor?: ViewportPoint) => void;
  panBy: (dx: number, dy: number) => void;
  toViewport: (point: ViewportPoint) => ViewportPoint;
  toContent: (point: ViewportPoint) => ViewportPoint;
  fromClient: (event: Pick<MouseEvent, 'clientX' | 'clientY'>) => ViewportPoint;
}

export const ViewportContext = createContext<ViewportApi>();

/** Coordinate mapping and zoom controls for children of a Viewport. */
export function useViewport(): ViewportApi {
  const context = useContext(ViewportContext);
  if (!context) throw new Error('useViewport must be used inside <Viewport>');
  return context;
}

export interface ViewportProps {
  /** Content dimensions in source units. Size the enclosing well with CSS. */
  width: number;
  height: number;
  /** Controlled transform. Uncontrolled views stay fitted until the first gesture. */
  view?: ViewportTransform;
  /** User and API requests, including Fit. */
  onViewChange?: (view: ViewportTransform) => void;
  minZoom?: number;
  maxZoom?: number;
  /** Snap zoom to whole screen pixels per source unit, with a minimum of 1. */
  integerZoom?: boolean;
  /** Space around the fitted content, in viewport pixels. */
  padding?: number;
  checker?: boolean;
  /** Drag with the primary or middle button by default. Use middle for drawing tools. */
  pan?: 'drag' | 'middle' | false;
  wheelZoom?: boolean;
  /** Content in source units, transformed with the view. */
  children?: JSX.Element;
  /** Unscaled controls or an OverlayCanvas covering the host. */
  overlay?: JSX.Element;
  apiRef?: (api: ViewportApi) => void;
  'aria-label'?: string;
  class?: string;
  style?: JSX.CSSProperties;
}

/**
 * Zoom with the wheel or +/- and pan by dragging or using the arrow keys.
 * Home restores fit. Interactive children keep their own primary gestures.
 */
export function Viewport(props: ViewportProps) {
  let host!: HTMLDivElement;
  const [size, setSize] = createSignal({ width: 0, height: 0 });
  const [manual, setManual] = createSignal<ViewportTransform>();
  const [panning, setPanning] = createSignal(false);
  const clamp = (zoom: number) => {
    const min = Math.max(0.0001, props.minZoom ?? 0.001);
    const max = props.maxZoom ?? 64;
    if (props.integerZoom) return Math.max(Math.ceil(min), Math.floor(Math.min(max, zoom)));
    return Math.max(min, Math.min(max, zoom));
  };
  const fitted = createMemo(() => {
    const { width, height } = size();
    if (!width || !height) return { zoom: 1, x: 0, y: 0 };
    const inset = 2 * Math.max(0, props.padding ?? 0);
    const zoom = clamp(
      Math.min(
        Math.max(1, width - inset) / Math.max(1, props.width),
        Math.max(1, height - inset) / Math.max(1, props.height)
      )
    );
    return { zoom, x: (width - props.width * zoom) / 2, y: (height - props.height * zoom) / 2 };
  });
  const view = createMemo(() => {
    const value = props.view ?? manual() ?? fitted();
    return { ...value, zoom: clamp(value.zoom) };
  });
  const change = (next?: ViewportTransform) => {
    if (!props.view) setManual(next);
    props.onViewChange?.(next ?? fitted());
  };
  const toContent = ({ x, y }: ViewportPoint) => ({
    x: (x - view().x) / view().zoom,
    y: (y - view().y) / view().zoom,
  });
  const localPoint = (event: Pick<MouseEvent, 'clientX' | 'clientY'>) => {
    const rect = host.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };
  const api: ViewportApi = {
    view,
    size,
    fit: () => change(),
    zoomAt: (scale, anchor = { x: size().width / 2, y: size().height / 2 }) => {
      const point = toContent(anchor);
      // Small wheel deltas must still advance by a whole step in either direction.
      const zoom = clamp(props.integerZoom && scale > view().zoom ? Math.ceil(scale) : scale);
      change({ zoom, x: anchor.x - point.x * zoom, y: anchor.y - point.y * zoom });
    },
    panBy: (dx, dy) => change({ ...view(), x: view().x + dx, y: view().y + dy }),
    toViewport: ({ x, y }) => ({ x: x * view().zoom + view().x, y: y * view().zoom + view().y }),
    toContent,
    fromClient: (event) => toContent(localPoint(event)),
  };

  onMount(() => {
    const measure = () => setSize({ width: host.clientWidth, height: host.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(host);
    onCleanup(() => observer.disconnect());
    props.apiRef?.(api);
  });

  const wheel = (event: WheelEvent) => {
    if (props.wheelZoom === false || event.defaultPrevented || !event.deltaY) return;
    event.preventDefault();
    if (panning()) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? size().height : 1;
    api.zoomAt(view().zoom * Math.exp(-event.deltaY * unit * 0.002), localPoint(event));
  };

  const startPan = (event: PointerEvent) => {
    if (event.defaultPrevented || panning() || props.pan === false) return;
    if (event.button !== 1) {
      if (event.button !== 0 || props.pan === 'middle') return;
      const target = event.target as Element;
      if (
        target.closest(
          'button, a, input, textarea, select, [contenteditable], [data-viewport-interactive]'
        )
      )
        return;
    }
    const origin = view();
    setPanning(true);
    captureDrag(
      event,
      (next) =>
        change({
          x: origin.x + next.clientX - event.clientX,
          y: origin.y + next.clientY - event.clientY,
          zoom: origin.zoom,
        }),
      () => setPanning(false)
    );
  };

  const keyDown = (event: KeyboardEvent) => {
    if (event.target !== host || event.ctrlKey || event.altKey || event.metaKey || panning())
      return;
    const delta = arrowDelta(event);
    if (delta && props.pan !== false) api.panBy(-delta.x * 12, -delta.y * 12);
    else if (event.key === 'Home') api.fit();
    else if (event.key === '+' || event.key === '=') api.zoomAt(view().zoom * 2);
    else if (event.key === '-') api.zoomAt(view().zoom / 2);
    else return;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <ViewportContext.Provider value={api}>
      <div
        ref={host}
        class={props.class ? `zylem-viewport ${props.class}` : 'zylem-viewport'}
        style={props.style}
        role="group"
        aria-label={props['aria-label'] ?? 'Viewport'}
        tabIndex={0}
        data-pan={panning() ? 'panning' : props.pan === false ? undefined : (props.pan ?? 'drag')}
        on:wheel={wheel}
        onPointerDown={startPan}
        onKeyDown={keyDown}
      >
        <div
          class="zylem-viewport-content"
          data-checker={props.checker ? '' : undefined}
          style={{
            width: `${props.width}px`,
            height: `${props.height}px`,
            transform: `translate(${view().x}px, ${view().y}px) scale(${view().zoom})`,
            '--zylem-pixel-grid-cell': `${8 / view().zoom}px`,
          }}
        >
          {props.children}
        </div>
        {props.overlay}
      </div>
    </ViewportContext.Provider>
  );
}
