import { type JSX, Show, splitProps } from 'solid-js';
import { Tooltip } from '../Tooltip/Tooltip';

export interface ThumbGridProps extends JSX.HTMLAttributes<HTMLDivElement> {
  /** Fixed number of columns. By default the grid fits as many 72px tiles as it can. */
  columns?: number;
  /** ThumbTile and AddTile children. */
  children: JSX.Element;
}

/** Compact asset grid. Native element props let hosts add virtual scrolling and keyboard shortcuts. */
export function ThumbGrid(props: ThumbGridProps) {
  const [local, rest] = splitProps(props, ['children', 'class', 'columns', 'style']);
  const style = () => {
    if (!local.columns) return local.style;
    const columns = `repeat(${Math.max(1, Math.floor(local.columns))}, minmax(0, 1fr))`;
    return typeof local.style === 'string'
      ? `${local.style}; grid-template-columns: ${columns}`
      : { ...local.style, 'grid-template-columns': columns };
  };
  return (
    <div
      role="group"
      class={local.class ? `zylem-thumb-grid ${local.class}` : 'zylem-thumb-grid'}
      style={style()}
      {...rest}
    >
      {local.children}
    </div>
  );
}

export interface ThumbTileProps extends JSX.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Accessible name, including when the caption is hidden. */
  label: string;
  selected?: boolean;
  dirty?: boolean;
  caption?: JSX.Element;
  tooltip?: JSX.Element;
  /** Optional corner content such as a Badge with a frame count. */
  badge?: JSX.Element;
  /** Divide the square into cells for up to four child previews. */
  split?: boolean;
  /** Media such as images, canvases, or a fallback glyph. */
  children?: JSX.Element;
}

/** A selectable square media preview with an optional caption below it. */
export function ThumbTile(props: ThumbTileProps) {
  const [local, rest] = splitProps(props, [
    'label',
    'selected',
    'dirty',
    'caption',
    'tooltip',
    'badge',
    'split',
    'class',
    'children',
  ]);
  const button = (
    <button
      type="button"
      class={local.class ? `zylem-thumb-tile ${local.class}` : 'zylem-thumb-tile'}
      aria-label={local.label}
      aria-pressed={local.selected ?? false}
      aria-description={local.dirty ? 'Unsaved changes' : undefined}
      {...rest}
    >
      <span class="zylem-thumb-media" aria-hidden="true" data-split={local.split ? '' : undefined}>
        {local.children}
      </span>
      <Show when={local.dirty}>
        <span class="zylem-thumb-dirty" aria-hidden="true" />
      </Show>
      <Show when={local.badge}>
        <span class="zylem-thumb-badge">{local.badge}</span>
      </Show>
      <Show when={local.caption}>
        <span class="zylem-thumb-caption">{local.caption}</span>
      </Show>
    </button>
  );
  return (
    <Show when={local.tooltip} fallback={button}>
      <Tooltip content={local.tooltip}>{button}</Tooltip>
    </Show>
  );
}
