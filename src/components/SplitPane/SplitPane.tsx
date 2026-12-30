import ChevronRight from 'lucide-solid/icons/chevron-right';
import { createEffect, createSignal, createUniqueId, type JSX, on, Show } from 'solid-js';
import { Panel } from '../Panel/Panel';
import { captureDrag } from '../shared/capture-drag';
import { clamp, sliderKeyValue } from '../TimelineLanes/lanes-math';
import { TitleBar } from '../TitleBar/TitleBar';

export interface SplitPaneProps {
  title: string;
  rail: JSX.Element;
  children: JSX.Element;
  /** Controlled rail width in pixels. Omit for local state. */
  width?: number;
  defaultWidth?: number;
  minWidth?: number;
  maxWidth?: number;
  onWidthChange?: (width: number) => void;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  class?: string;
}

/** A resizable left rail. Its contents stay mounted across collapse. */
export function SplitPane(props: SplitPaneProps) {
  const id = createUniqueId();
  const [localWidth, setWidth] = createSignal(props.defaultWidth ?? 220);
  const [localCollapsed, setCollapsed] = createSignal(props.defaultCollapsed ?? false);
  const min = () => Math.max(0, props.minWidth ?? 160);
  const max = () => Math.max(min(), props.maxWidth ?? 480);
  const width = () => clamp(props.width ?? localWidth(), min(), max());
  const collapsed = () => props.collapsed ?? localCollapsed();
  let divider!: HTMLDivElement;
  let tab!: HTMLButtonElement;
  let resizing = false;
  let restoreFocus = false;

  function resize(value: number) {
    const next = clamp(value, min(), max());
    if (width() === next) return;
    if (props.width === undefined) setWidth(next);
    props.onWidthChange?.(next);
  }

  function toggle() {
    const next = !collapsed();
    restoreFocus = true;
    if (props.collapsed === undefined) setCollapsed(next);
    props.onCollapsedChange?.(next);
  }

  createEffect(
    on(
      collapsed,
      (hidden) => {
        resizing = false;
        if (restoreFocus) {
          (hidden ? tab : divider).focus();
          restoreFocus = false;
        }
      },
      { defer: true }
    )
  );

  return (
    <div class={props.class ? `zylem-split-pane ${props.class}` : 'zylem-split-pane'}>
      <div class="zylem-split-rail" hidden={collapsed()} style={{ width: `${width()}px` }}>
        <Panel
          id={id}
          flush
          role="complementary"
          aria-label={props.title}
          bodyClass="zylem-split-body"
        >
          <TitleBar compact title={props.title} collapseDirection="left" onCollapse={toggle} />
          <div class="zylem-split-content zylem-scroll">{props.rail}</div>
        </Panel>
        <div
          ref={divider}
          class="zylem-split-divider"
          role="separator"
          aria-orientation="vertical"
          aria-label={props.title}
          aria-controls={id}
          aria-valuemin={min()}
          aria-valuemax={max()}
          aria-valuenow={width()}
          tabIndex={0}
          onPointerDown={(event) => {
            if (event.button !== 0 || resizing) return;
            resizing = true;
            const startWidth = width();
            captureDrag(
              event,
              (move) => {
                if (resizing) resize(startWidth + move.clientX - event.clientX);
              },
              () => {
                resizing = false;
              }
            );
          }}
          onKeyDown={(event) => {
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown') return;
            const next = sliderKeyValue(event, { min: min(), max: max(), value: width(), step: 8 });
            if (next === null) return;
            event.preventDefault();
            event.stopPropagation();
            resize(next);
          }}
        />
      </div>
      <Show when={collapsed()}>
        <button
          ref={tab}
          class="zylem-split-tab"
          type="button"
          aria-label={`Expand ${props.title}`}
          aria-controls={id}
          onClick={toggle}
        >
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </Show>
      <div class="zylem-split-main">{props.children}</div>
    </div>
  );
}
