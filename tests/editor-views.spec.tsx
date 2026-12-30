import { cleanup, fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CompareView } from '../src/components/CompareView/CompareView';
import { GraphCanvas, GraphNode } from '../src/components/GraphCanvas/GraphCanvas';
import { OverlayCanvas } from '../src/components/OverlayCanvas/OverlayCanvas';
import { useViewport, Viewport, type ViewportApi } from '../src/components/Viewport/Viewport';

let resize: () => void;
let width: number;
const disconnect = vi.fn();

beforeEach(() => {
  width = 400;
  vi.stubGlobal(
    'ResizeObserver',
    class {
      constructor(callback: () => void) {
        resize = callback;
      }
      observe(host: HTMLElement) {
        Object.defineProperties(host, {
          clientWidth: { get: () => width },
          clientHeight: { value: 200 },
        });
        resize();
      }
      disconnect = disconnect;
    }
  );
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe('Viewport', () => {
  it('fits at whole scales and steps both ways around the same anchor in integer mode', () => {
    let api!: ViewportApi;
    render(() => (
      <Viewport
        width={144}
        height={80}
        maxZoom={4}
        integerZoom
        apiRef={(value) => {
          api = value;
        }}
      />
    ));
    expect(api.view()).toEqual({ x: 56, y: 20, zoom: 2 });
    const anchor = { x: 96, y: 40 };
    const point = api.toContent(anchor);
    api.zoomAt(2.01, anchor);
    expect(api.view().zoom).toBe(3);
    expect(api.toContent(anchor)).toEqual(point);
    api.zoomAt(2.99, anchor);
    expect(api.view().zoom).toBe(2);
    expect(api.toContent(anchor)).toEqual(point);
    api.zoomAt(0.4);
    expect(api.view().zoom).toBe(1);
    api.zoomAt(20);
    expect(api.view().zoom).toBe(4);
  });

  it('fits until a manual change, preserves the cursor anchor when zooming and refits on Home', () => {
    let api!: ViewportApi;
    function Observer() {
      api = useViewport();
      return null;
    }
    const { getByRole, unmount } = render(() => (
      <Viewport width={180} height={90} maxZoom={3} padding={10}>
        <Observer />
      </Viewport>
    ));
    const host = getByRole('group');
    expect(api.view()).toEqual({ x: 20, y: 10, zoom: 2 });
    vi.spyOn(host, 'getBoundingClientRect').mockReturnValue(new DOMRect(10, 30, width, 200));
    const point = { clientX: 80, clientY: 120 };
    expect(api.fromClient(point)).toEqual({ x: 25, y: 40 });
    // happy-dom's WheelEvent omits inherited mouse coordinates.
    const wheel = Object.assign(
      new WheelEvent('wheel', { deltaY: -1000, cancelable: true }),
      point
    );
    fireEvent(host, wheel);
    expect(wheel.defaultPrevented).toBe(true);
    expect(api.view().zoom).toBe(3);
    expect(api.fromClient(point)).toEqual({ x: 25, y: 40 });
    expect(api.toViewport(api.fromClient(point))).toEqual({ x: 70, y: 90 });
    width = 200;
    resize();
    expect(api.view().zoom).toBe(3);
    fireEvent.keyDown(host, { key: 'Home' });
    expect(api.view()).toEqual({ x: 10, y: 55, zoom: 1 });
    width = 400;
    resize();
    expect(api.view().zoom).toBe(2);
    unmount();
    expect(disconnect).toHaveBeenCalledTimes(1);
  });

  it('reserves primary input for tools and follows only the captured pointer', () => {
    let api!: ViewportApi;
    const { getByRole } = render(() => (
      <Viewport
        width={400}
        height={200}
        apiRef={(value) => {
          api = value;
        }}
        pan="middle"
      >
        <canvas />
      </Viewport>
    ));
    const host = getByRole('group');
    const tool = host.querySelector('canvas')!;
    fireEvent.pointerDown(tool, { pointerId: 1, button: 0 });
    fireEvent.pointerMove(host, { pointerId: 1, clientX: 9 });
    expect(api.view().x).toBe(0);
    fireEvent.pointerDown(tool, { pointerId: 2, button: 1, clientX: 2 });
    fireEvent.pointerMove(host, { pointerId: 3, clientX: 6 });
    expect(api.view().x).toBe(0);
    fireEvent.pointerMove(host, { pointerId: 2, clientX: 9 });
    expect(api.view().x).toBe(7);
    fireEvent.pointerCancel(host, { pointerId: 2 });
    fireEvent.pointerMove(host, { pointerId: 2, clientX: 13 });
    expect(api.view().x).toBe(7);
    fireEvent.keyDown(host, { key: 'ArrowRight' });
    expect(api.view().x).toBe(-5);
  });

  it('requests a controlled transform without moving its content independently', () => {
    const change = vi.fn();
    let api!: ViewportApi;
    const { getByRole } = render(() => (
      <Viewport
        width={40}
        height={20}
        view={{ zoom: 1, x: 0, y: 0 }}
        apiRef={(value) => {
          api = value;
        }}
        onViewChange={change}
      />
    ));
    fireEvent.keyDown(getByRole('group'), { key: '+' });
    expect(change).toHaveBeenCalledWith({ zoom: 2, x: -200, y: -100 });
    expect(api.view().zoom).toBe(1);
  });
});

describe('CompareView', () => {
  it('moves the divider without panning, clamps keyboard changes and keeps both clips aligned', () => {
    const change = vi.fn();
    const { getByRole, container } = render(() => (
      <CompareView
        width={100}
        height={50}
        before={<canvas />}
        after={<canvas />}
        diff={<span>Mask</span>}
        onSplitChange={change}
      />
    ));
    const host = getByRole('group');
    const slider = getByRole('slider');
    const layers = container.querySelectorAll<HTMLElement>('.zylem-compare-layer');
    expect(layers).toHaveLength(3);
    expect(layers[0]!.style.getPropertyValue('clip-path')).toBe('inset(0 50px 0 0)');
    fireEvent.pointerDown(slider, { pointerId: 1, clientX: 202, button: 0 });
    fireEvent.pointerMove(slider, { pointerId: 1, clientX: 302 });
    fireEvent.pointerUp(slider, { pointerId: 1 });
    expect(change).toHaveBeenLastCalledWith(75);
    expect(host.dataset.pan).toBe('drag');
    expect(layers[0]!.style.getPropertyValue('clip-path')).toBe('inset(0 25px 0 0)');
    expect(layers[1]!.style.getPropertyValue('clip-path')).toBe('inset(0 0 0 75px)');
    fireEvent.keyDown(host, { key: '+' });
    expect(layers[1]!.style.getPropertyValue('clip-path')).toBe('inset(0 0 0 62.5px)');
    fireEvent.keyDown(slider, { key: 'Home' });
    fireEvent.keyDown(slider, { key: 'ArrowLeft' });
    expect(slider.getAttribute('aria-valuenow')).toBe('0');
    fireEvent.keyDown(slider, { key: 'ArrowRight', shiftKey: true });
    expect(slider.getAttribute('aria-valuenow')).toBe('10');
  });
});

describe('OverlayCanvas', () => {
  it('keeps handles keyed by ID as a changing projection hides and restores them', () => {
    const [visible, setVisible] = createSignal(true);
    const { queryByRole } = render(() => (
      <OverlayCanvas handles={visible() ? [{ id: 'a', label: 'A', x: 42, y: 42 }] : []} />
    ));
    expect(queryByRole('button')).not.toBeNull();
    setVisible(false);
    expect(queryByRole('button')).toBeNull();
    setVisible(true);
    expect(queryByRole('button')?.style.left).toBe('42px');
  });

  it('maps drawn geometry and draggable handles, retaining capture during immutable updates', () => {
    const [point, setPoint] = createSignal({ x: 10, y: 12 });
    const [selected, select] = createSignal<string>();
    const commit = vi.fn();
    const { getByRole, container } = render(() => (
      <Viewport
        width={200}
        height={100}
        overlay={
          <OverlayCanvas
            handles={[{ id: 'p', label: 'Control', ...point() }]}
            selectedId={selected()}
            onSelect={select}
            onMove={(_, next) => setPoint(next)}
            onCommit={commit}
          >
            <path d="M 0 0 L 10 12" />
          </OverlayCanvas>
        }
      />
    ));
    expect(container.querySelector('g')?.getAttribute('transform')).toBe('translate(0 0) scale(2)');
    const handle = getByRole('button', { name: 'Control' });
    expect(handle.style.left).toBe('20px');
    fireEvent.pointerDown(handle, { pointerId: 1, button: 0, clientX: 22, clientY: 20 });
    expect(handle.getAttribute('aria-pressed')).toBe('true');
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 26, clientY: 18 });
    expect(handle.style.left).toBe('24px');
    expect(point()).toEqual({ x: 12, y: 11 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 30, clientY: 18 });
    fireEvent.pointerUp(handle, { pointerId: 1 });
    expect(commit).toHaveBeenCalledTimes(1);
    expect(commit).toHaveBeenCalledWith('p', { x: 14, y: 11 }, expect.any(PointerEvent));
    fireEvent.keyDown(handle, { key: 'ArrowUp' });
    expect(point()).toEqual({ x: 14, y: 10 });
    expect(commit).toHaveBeenCalledTimes(2);
  });

  it('works on a standalone preview and reverts cancelled drags', () => {
    const move = vi.fn();
    const commit = vi.fn();
    const { getByRole } = render(() => (
      <OverlayCanvas
        view={{ zoom: 2, x: 6, y: 8 }}
        handles={[{ id: 'p', label: 'Handle', x: 3, y: 4 }]}
        onMove={move}
        onCommit={commit}
      />
    ));
    const handle = getByRole('button');
    expect(handle.style.left).toBe('12px');
    fireEvent.pointerDown(handle, { pointerId: 1, button: 0 });
    fireEvent.pointerMove(handle, { pointerId: 1, clientX: 4, clientY: 4 });
    expect(move).toHaveBeenLastCalledWith('p', { x: 5, y: 6 }, expect.any(PointerEvent));
    fireEvent.pointerCancel(handle, { pointerId: 1 });
    expect(move).toHaveBeenLastCalledWith('p', { x: 3, y: 4 }, expect.any(PointerEvent));
    expect(commit).not.toHaveBeenCalled();
  });
});

describe('GraphCanvas', () => {
  it('transforms links and node slots together and leaves node controls interactive', () => {
    const click = vi.fn();
    const { getByRole, container } = render(() => (
      <GraphCanvas width={400} height={200} links={<path d="M0 0L55 50" />}>
        <GraphNode x={55} y={50}>
          <button type="button" onClick={click}>
            Level 2
          </button>
        </GraphNode>
      </GraphCanvas>
    ));
    const board = getByRole('group', { name: 'Graph' });
    const node = getByRole('button');
    const content = container.querySelector<HTMLElement>('.zylem-viewport-content')!;
    expect(content.querySelector('svg path')).toBeTruthy();
    expect(content.contains(node)).toBe(true);
    expect(node.parentElement?.style.left).toBe('55px');
    fireEvent.pointerDown(node, { button: 0, pointerId: 1 });
    fireEvent.click(node);
    expect(click).toHaveBeenCalledOnce();
    expect(board.dataset.pan).toBe('drag');
    fireEvent.keyDown(board, { key: '+' });
    expect(content.style.transform).toContain('scale(2)');
  });
});

it('scales rectangular hit targets and lets the host roll back its own document', () => {
  const start = vi.fn();
  const cancel = vi.fn();
  const move = vi.fn();
  const commit = vi.fn();
  const { getByRole } = render(() => (
    <OverlayCanvas
      view={{ x: 0, y: 2, zoom: 2 }}
      handles={[{ id: 'box', x: 30, y: 20, label: 'Box', bounds: { width: 30, height: 10 } }]}
      onStart={start}
      onCancel={cancel}
      onMove={move}
      onCommit={commit}
    />
  ));
  const box = getByRole('button');
  expect(box.style.width).toBe('60px');
  expect(box.style.height).toBe('20px');
  expect(box.style.top).toBe('42px');
  fireEvent.pointerDown(box, { pointerId: 1, button: 0 });
  fireEvent.pointerMove(box, { pointerId: 1, clientX: 8 });
  fireEvent.pointerCancel(box, { pointerId: 1 });
  expect(start).toHaveBeenCalledWith('box', { x: 30, y: 20 }, expect.any(PointerEvent));
  expect(cancel).toHaveBeenCalledWith('box', { x: 30, y: 20 }, expect.any(PointerEvent));
  expect(move).toHaveBeenCalledOnce();
  expect(commit).not.toHaveBeenCalled();
});
