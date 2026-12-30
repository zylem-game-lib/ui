import { createEffect, createMemo, createSignal, For, on, onCleanup, onMount, Show } from 'solid-js';
import { AddTile } from '../AddTile/AddTile';

/** Sentinel colour for the eraser / transparent swatch. */
export const TRANSPARENT = 'transparent';

export interface SwatchProps {
  /** Any CSS colour, or `'transparent'` for the checkered swatch. */
  color: string;
  selected?: boolean;
  onClick?: (event: MouseEvent) => void;
  /** For grids that manage a single tab stop across tiles and swatches. */
  tabIndex?: number;
  onFocus?: (event: FocusEvent) => void;
  /** Render a color sample without button behavior. */
  readOnly?: boolean;
  /** Accessible name; defaults to the colour string. */
  label?: string;
  disabled?: boolean;
  class?: string;
}

/** One palette colour: a small glass-edged square, ringed when selected. */
export function Swatch(props: SwatchProps) {
  const transparent = () => props.color === TRANSPARENT;
  const label = () => props.label ?? (transparent() ? 'Transparent' : props.color);
  const style = () => ({ '--zylem-swatch-color': props.color });
  const className = () => props.class ? `zylem-swatch ${props.class}` : 'zylem-swatch';
  return (
    <Show
      when={!props.readOnly}
      fallback={
        <span
          role="img"
          class={className()}
          style={style()}
          data-transparent={transparent() ? '' : undefined}
          data-selected={props.selected ? '' : undefined}
          aria-label={label()}
          title={label()}
        />
      }
    >
      <button
        type="button"
        class={className()}
        style={style()}
        data-transparent={transparent() ? '' : undefined}
        data-selected={props.selected ? '' : undefined}
        aria-pressed={props.selected ? 'true' : 'false'}
        aria-label={label()}
        title={label()}
        disabled={props.disabled}
        tabIndex={props.tabIndex}
        onFocus={props.onFocus}
        onClick={props.onClick}
      />
    </Show>
  );
}

export interface ColorPaletteProps {
  colors: readonly string[];
  /** Currently selected colour (compare with `colors` entries or `'transparent'`). */
  value?: string;
  onSelect?: (color: string) => void;
  /** The add tile ends the row or starts the grid, keeping it accessible for large palettes. */
  onAdd?: () => void;
  /** Lead with the transparent swatch. Defaults to true. */
  includeTransparent?: boolean;
  /** The grid scrolls and uses arrow keys. Without onSelect its swatches are read-only. */
  layout?: 'row' | 'grid';
  /** Mount only visible rows plus one extra row above and below the grid. */
  virtualized?: boolean;
  /** Height of the scrolling grid in pixels or CSS units. Defaults to six rows. */
  height?: number | string;
  /** Reset grid scroll and keyboard position when switching documents or color sources. */
  resetKey?: string | number;
  'aria-label'?: string;
  class?: string;
}

/** A wrapping row or a scrolling grid with optional transparency and add tiles. */
export function ColorPalette(props: ColorPaletteProps) {
  return (
    <Show when={props.layout === 'grid'} fallback={<PaletteRow {...props} />}>
      <PaletteGrid {...props} />
    </Show>
  );
}

function PaletteRow(props: ColorPaletteProps) {
  return (
    <div
      role="group"
      aria-label={props['aria-label'] ?? 'Palette'}
      class={props.class ? `zylem-palette ${props.class}` : 'zylem-palette'}
    >
      <Show when={props.includeTransparent ?? true}>
        <Swatch
          color={TRANSPARENT}
          selected={props.value === TRANSPARENT}
          onClick={() => props.onSelect?.(TRANSPARENT)}
        />
      </Show>
      <For each={props.colors}>
        {(color) => (
          <Swatch
            color={color}
            selected={props.value === color}
            onClick={() => props.onSelect?.(color)}
          />
        )}
      </For>
      <Show when={props.onAdd}>
        <AddTile label="Add color" onClick={() => props.onAdd?.()} />
      </Show>
    </div>
  );
}

// Each 26px swatch has 3px for its selection ring on all four sides.
const STEP = 32;
const DEFAULT_HEIGHT = STEP * 6;

function PaletteGrid(props: ColorPaletteProps) {
  let viewport!: HTMLDivElement;
  const [columns, setColumns] = createSignal(1);
  const [height, setHeight] = createSignal(typeof props.height === 'number' ? props.height : DEFAULT_HEIGHT);
  const [scroll, setScroll] = createSignal(0);
  const [focus, setFocus] = createSignal(0);
  const leading = () => Number(Boolean(props.onAdd)) + Number(props.includeTransparent ?? true);
  const count = () => props.colors.length + leading();
  const totalHeight = () => Math.ceil(count() / columns()) * STEP;
  const firstRow = createMemo(() => props.virtualized ? Math.max(0, Math.floor(scroll() / STEP) - 1) : 0);
  const end = createMemo(() => props.virtualized
    ? Math.min(count(), (Math.ceil((scroll() + height()) / STEP) + 1) * columns())
    : count());
  const visible = createMemo(() => {
    const first = firstRow() * columns();
    return Array.from({ length: end() - first }, (_, i) => first + i);
  });
  const tabStop = createMemo(() => {
    if (!props.onSelect) return 0;
    if (focus() >= firstRow() * columns() && focus() < end()) return focus();
    return Math.min(count() - 1, Math.floor(scroll() / STEP) * columns());
  });

  onMount(() => {
    const observer = new ResizeObserver((entries) => {
      const entry = entries[0];
      if (!entry) return;
      setColumns(Math.max(1, Math.floor(entry.contentRect.width / STEP)));
      setHeight(entry.contentRect.height);
    });
    observer.observe(viewport);
    onCleanup(() => observer.disconnect());
  });

  createEffect(on(() => props.resetKey, () => {
    viewport.scrollTop = 0;
    setScroll(0);
    setFocus(0);
  }, { defer: true }));

  createEffect(() => {
    const max = Math.max(0, totalHeight() - height());
    if (scroll() > max) {
      viewport.scrollTop = max;
      setScroll(max);
    }
  });

  function focusTabStop() {
    viewport.querySelector<HTMLButtonElement>('[tabindex="0"]')?.focus({ preventScroll: true });
  }

  function scrollGrid() {
    // A wheel or scrollbar can remove the focused row. Keep keyboard users
    // inside the palette without taking focus from other editor controls.
    const focused = props.virtualized && viewport.querySelector('button:focus');
    setScroll(viewport.scrollTop);
    if (focused && !viewport.contains(focused)) focusTabStop();
  }

  function navigate(event: KeyboardEvent) {
    if (!props.onSelect || !count()) return;
    let next = tabStop();
    switch (event.key) {
      case 'ArrowRight': next++; break;
      case 'ArrowLeft': next--; break;
      case 'ArrowDown': next += columns(); break;
      case 'ArrowUp': next -= columns(); break;
      case 'Home': next = 0; break;
      case 'End': next = count() - 1; break;
      default: return;
    }
    event.preventDefault();
    event.stopPropagation();
    next = Math.max(0, Math.min(next, count() - 1));
    const y = Math.floor(next / columns()) * STEP;
    if (y < viewport.scrollTop) viewport.scrollTop = y;
    else if (y + STEP > viewport.scrollTop + height()) viewport.scrollTop = y + STEP - height();
    setScroll(viewport.scrollTop);
    setFocus(next);
    focusTabStop();
  }

  return (
    <div
      ref={viewport}
      role="group"
      aria-label={props['aria-label'] ?? 'Palette'}
      class={`zylem-palette zylem-palette-grid zylem-scroll ${props.class ?? ''}`}
      style={{ height: typeof props.height === 'string' ? props.height : `${props.height ?? DEFAULT_HEIGHT}px` }}
      tabIndex={props.onSelect ? undefined : 0}
      onScroll={scrollGrid}
      onKeyDown={navigate}
    >
      <div style={{ height: `${totalHeight()}px`, position: 'relative' }}>
        <div
          class="zylem-palette-rows"
          style={{
            top: `${firstRow() * STEP}px`,
            'grid-template-columns': `repeat(${columns()}, minmax(0, 1fr))`,
            'grid-auto-rows': `${STEP}px`,
          }}
        >
          <For each={visible()}>
            {(index) => {
              const color = () => index < leading() ? TRANSPARENT : (props.colors[index - leading()] ?? TRANSPARENT);
              const tabIndex = () => index === tabStop() ? 0 : -1;
              const onFocus = () => setFocus(index);
              return (
                <Show
                  when={index === 0 && props.onAdd}
                  fallback={
                    <Swatch
                      color={color()}
                      selected={props.value === color()}
                      readOnly={!props.onSelect}
                      tabIndex={tabIndex()}
                      onFocus={onFocus}
                      onClick={() => props.onSelect?.(color())}
                    />
                  }
                >
                  <AddTile
                    label="Add color"
                    tabIndex={tabIndex()}
                    onFocus={onFocus}
                    onClick={() => props.onAdd?.()}
                  />
                </Show>
              );
            }}
          </For>
        </div>
      </div>
    </div>
  );
}
