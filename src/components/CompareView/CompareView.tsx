import { createSignal, type JSX, Show, splitProps } from 'solid-js';
import { captureDrag } from '../shared/capture-drag';
import { sliderKeyValue } from '../TimelineLanes/lanes-math';
import { useViewport, Viewport, type ViewportProps } from '../Viewport/Viewport';

export interface CompareViewProps extends Omit<ViewportProps, 'children' | 'overlay'> {
  before: JSX.Element;
  after: JSX.Element;
  /** Optional difference mask in source coordinates across both images. */
  diff?: JSX.Element;
  beforeLabel?: string;
  afterLabel?: string;
  /** Percentage of the viewport showing the original, from 0 to 100. */
  split?: number;
  defaultSplit?: number;
  onSplitChange?: (percent: number) => void;
}

const limit = (value: number) => Math.max(0, Math.min(100, value));

/** One transform, two complementary clips so transparent pixels stay transparent. */
function ComparisonLayers(
  props: Pick<CompareViewProps, 'before' | 'after' | 'diff' | 'width'> & { split: number }
) {
  const { view, size } = useViewport();
  const edge = () => ((size().width * props.split) / 100 - view().x) / view().zoom;
  return (
    <>
      <div
        class="zylem-compare-layer"
        style={{ 'clip-path': `inset(0 ${props.width - edge()}px 0 0)` }}
      >
        {props.before}
      </div>
      <div class="zylem-compare-layer" style={{ 'clip-path': `inset(0 0 0 ${edge()}px)` }}>
        {props.after}
      </div>
      <Show when={props.diff}>{(diff) => <div class="zylem-compare-layer">{diff()}</div>}</Show>
    </>
  );
}

/** The divider stays in screen space while both layers zoom and pan together. */
export function CompareView(props: CompareViewProps) {
  const [local, viewport] = splitProps(props, [
    'before',
    'after',
    'diff',
    'beforeLabel',
    'afterLabel',
    'split',
    'defaultSplit',
    'onSplitChange',
  ]);
  const [internal, setInternal] = createSignal(local.defaultSplit ?? 50);
  const split = () => limit(local.split ?? internal());
  const change = (percent: number) => {
    const next = limit(percent);
    if (local.split === undefined) setInternal(next);
    local.onSplitChange?.(next);
  };
  const start = (event: PointerEvent) => {
    if (event.button !== 0) return;
    event.stopPropagation();
    const width = (event.currentTarget as HTMLElement).parentElement?.clientWidth;
    if (!width) return;
    const initial = split();
    captureDrag(event, (next) => change(initial + ((next.clientX - event.clientX) * 100) / width));
  };
  const keyDown = (event: KeyboardEvent) => {
    if (event.ctrlKey || event.altKey || event.metaKey) return;
    const next = sliderKeyValue(event, { value: split(), min: 0, max: 100, step: 1 });
    if (next === null) return;
    event.preventDefault();
    event.stopPropagation();
    change(next);
  };
  return (
    <Viewport
      {...viewport}
      aria-label={props['aria-label'] ?? 'Comparison'}
      overlay={
        <>
          <span class="zylem-compare-label">{local.beforeLabel ?? 'Before'}</span>
          <span class="zylem-compare-label" data-after="">
            {local.afterLabel ?? 'After'}
          </span>
          <div
            class="zylem-compare-divider"
            style={{ left: `${split()}%` }}
            role="slider"
            tabIndex={0}
            aria-label="Comparison divider"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(split())}
            aria-valuetext={`${Math.round(split())}% ${local.beforeLabel ?? 'Before'}`}
            onPointerDown={start}
            onKeyDown={keyDown}
          >
            <span aria-hidden="true">‹ ›</span>
          </div>
        </>
      }
    >
      <ComparisonLayers
        width={props.width}
        split={split()}
        before={local.before}
        after={local.after}
        diff={local.diff}
      />
    </Viewport>
  );
}
