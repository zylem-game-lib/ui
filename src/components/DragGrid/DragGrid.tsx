import { type Accessor, createSignal, For, type JSX, onCleanup } from 'solid-js';

export interface DragGridProps<T> {
  label: string;
  items: readonly T[];
  itemLabel: (item: T) => string;
  children: (item: T, index: Accessor<number>) => JSX.Element;
  /** Tile count per row for layout and vertical movement. Defaults to three. */
  columns?: number;
  /** Both arguments are zero-based. Insert at `to` after removing `from`. */
  onReorder: (from: number, to: number) => void;
  /** Add an application-specific payload for external drop targets. */
  onDragStart?: (item: T, event: DragEvent) => void;
  onDragEnd?: () => void;
  class?: string;
}

/** Reorder a controlled list using drag and drop or Alt + arrow keys. */
export function DragGrid<T>(props: DragGridProps<T>) {
  const columns = () => Math.max(1, Math.floor(props.columns ?? 3));
  let grid!: HTMLDivElement;
  const [source, setSource] = createSignal<Accessor<number>>();
  const [insertion, setInsertion] = createSignal<number>();

  function finish() {
    if (!source()) return;
    setSource(undefined);
    setInsertion(undefined);
    props.onDragEnd?.();
  }

  function start(event: DragEvent, item: T, index: Accessor<number>) {
    if (event.dataTransfer) {
      event.dataTransfer.effectAllowed = 'copyMove';
      event.dataTransfer.setData('text/plain', props.itemLabel(item));
    }
    setSource(() => index);
    props.onDragStart?.(item, event);
    if (event.defaultPrevented) finish();
  }

  function dragOver(event: DragEvent) {
    if (!source()) return;
    event.preventDefault();
    if (event.dataTransfer) event.dataTransfer.dropEffect = 'move';
    // Include the gaps between tiles and the space after the last row.
    const before = Array.from(grid.children).findIndex((tile) => {
      const rect = tile.getBoundingClientRect();
      return (
        event.clientY < rect.top ||
        (event.clientY <= rect.bottom && event.clientX < rect.left + rect.width / 2)
      );
    });
    setInsertion(before < 0 ? props.items.length : before);
  }

  function drop(event: DragEvent) {
    const from = source()?.();
    const slot = insertion();
    if (from === undefined || slot === undefined) return;
    event.preventDefault();
    finish();
    const to = slot > from ? slot - 1 : slot;
    if (from !== to && to < props.items.length) props.onReorder(from, to);
  }

  function reorderByKey(event: KeyboardEvent, index: number) {
    if (!event.altKey) return;
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -columns(),
      ArrowDown: columns(),
    };
    const delta = offsets[event.key];
    if (!delta) return;
    event.preventDefault();
    event.stopPropagation();
    const to = index + delta;
    if (to < 0 || to >= props.items.length) return;
    props.onReorder(index, to);
    (grid.children[to] as HTMLElement)?.focus();
  }

  return (
    <div
      ref={grid}
      role="group"
      aria-label={props.label}
      onDragOver={dragOver}
      onDragLeave={(event) => {
        if (!grid.contains(event.relatedTarget as Node | null)) setInsertion(undefined);
      }}
      onDrop={drop}
      class={props.class ? `zylem-drag-grid ${props.class}` : 'zylem-drag-grid'}
      style={{ 'grid-template-columns': `repeat(${columns()}, minmax(0, 1fr))` }}
    >
      <For each={props.items}>
        {(item, index) => {
          onCleanup(() => {
            if (source() === index) finish();
          });
          return (
            <div
              class="zylem-drag-item"
              role="group"
              draggable={true}
              data-dragging={source() === index ? '' : undefined}
              data-before={insertion() === index() ? '' : undefined}
              data-after={
                insertion() === props.items.length && index() === props.items.length - 1
                  ? ''
                  : undefined
              }
              onDragStart={(event) => start(event, item, index)}
              onDragEnd={finish}
              tabIndex={0}
              aria-label={props.itemLabel(item)}
              aria-keyshortcuts="Alt+ArrowLeft Alt+ArrowRight Alt+ArrowUp Alt+ArrowDown"
              onKeyDown={(event) => reorderByKey(event, index())}
            >
              {props.children(item, index)}
            </div>
          );
        }}
      </For>
    </div>
  );
}
