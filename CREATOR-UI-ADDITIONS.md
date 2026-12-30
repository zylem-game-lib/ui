# Proposed additions to @zylem/ui

Creator already uses `@zylem/ui` for most chrome. What remains should be combined into library work in three buckets: adopt APIs that already exist, add reusable interaction and look, and keep domain editors in Creator while they consume those primitives.

Layout-only spacing is out of scope. Custom here means interaction and look.

## Already in the library (Creator should adopt)

These are not new library work. The components exist; Creator currently rebuilds them or skips them.

| Creator surface | Switch to |
|---|---|
| Pixel palette `SwatchGrid` markup (`zylem-swatch`, `zylem-add-tile`) | `Swatch`, `AddTile`, `ColorPalette` once the palette can render a virtualized grid. Until then, still render `Swatch` / `AddTile` instead of the class names. |
| Custom pixel tools (`ToolbarButton` + `zylem-tool-btn`) | `ToolButton` after it accepts a custom icon. Built-in tools already use `ToolButton`. |
| Game swatch hover (`span.zylem-tooltip`) | `Tooltip` |
| Director `DropdownMenu` with `triggerClass="zylem-button"` | Keep `DropdownMenu`. Give the trigger the default `Button` look so Creator can drop the class. |
| Group labels and form errors as `zylem-field-label` / `zylem-field-error` | `TextField` / `NumberField` / `Select` `label` and `error`. Checkbox groups need a small `Field` wrapper. |
| `window.confirm` on Art close, sprite-sheet expand, Game stage leave, HUD layout leave | `ConfirmDialog` |
| Director inspector scene / camera / keyframe rows | `SidebarItem` |
| Director shortcut legend | `Kbd` |
| Export job log `<pre>` | `Console` `readOnly` |
| Agent review Play/Pause and frame chips | `PlaybackControls` + `FrameStrip` / `FrameThumb` |
| Agent review color counts | `Swatch` + `ColorPalette` |
| Asset explorer filter `TextField` | `SearchInput` |
| Page blueprint grid painted again on `body` in `kit.css` | `.zylem-hyperglass-root` already draws the same radial glow and 24px grid |
| Game `ToolIcon` SVGs, Code search-code SVG, file-tree duplicate/delete SVGs | `createZylemIcon` / `@zylem/ui/icons` |
| Native color well in New Geometry | `TextField type="color"` today; still needs `ColorField` because the native control is unthemed |
| Labeled choice lists | `ItemPicker` (unused in Creator). Code search is a different widget. |

`Card` is the right tile for project and catalog cards. Compact explorer thumbs, stage tiles, and the tile picker are a different density and need `ThumbTile`.

## Proposed new or extended components

### High priority

**`Button` as a link** — extend `Button`

Mode switcher, Load, Settings, Sign in, and export Download are router or download anchors restyled as ghost buttons (`.zc-menubtn`). `Button` always renders `<button>`. Add `as?: 'button' | 'a'`, `href`, and `download`. Used on every project screen.

**`DropdownMenu` trigger look** — extend `DropdownMenu`

The Kobalte trigger has no default class. Creator paints it with `zylem-button`. Optional `triggerVariant` / `triggerSize` matching `Button`.

**`SegmentedControl`** — new

Several screens join `Button on={…}` into one exclusive control and restyle the joined corners: Art explorer All / 2D / 3D, pixel palette Image / Selected, tile preview Repeat / Paint, New Geometry shape picker. Distinct from `Tabs` (those own a content panel) and from `CameraToggle`.

**`ColorField`** — new

The library has `Swatch` and `ColorPalette` but no color editor. Creator uses the native color well in Game params, Music track color, Pixel add-color, and New Geometry. Keep `Swatch` as the chip; `ColorField` is the editable control (hex + well, later a wheel).

**`FilePicker`** — new

Art, Music, and the sprite-sheet importer hide `<input type="file">` and click it from a `Button`. A `Button` or `AddTile` that owns the hidden input and reports `File` / `File[]`.

**`ThumbTile` + `ThumbGrid`** — new

One compact selectable tile: square media, optional caption, dirty dot, tooltip, pressed state, optional split preview. Replaces Art explorer thumbs, asset-library modal thumbs, Game stage tiles, and tile-picker cells. Compose with `Tooltip`, `AddTile`, `Badge`. Tile-picker virtualization can stay in Creator at first.

**`ColorPalette` grid + virtualization** — extend `ColorPalette`

Library `ColorPalette` is a wrapping row. Pixel needs a scrolling grid of hundreds or thousands of image colors, with keyboard arrows, transparent lead, and add. Add `layout="grid"` and optional virtualization, still using `Swatch` and `AddTile`. Pixel cannot adopt the library palette until this exists.

**`ToolButton` custom tools** — extend `ToolButton`

`ArtTool` is a closed union of eight tools. Polygon, contour, blur, and jumble copy the `ToolButton` markup. Let `tool` be a built-in id or `{ id, label, icon, shortcut }`.

**`Accordion` / `ToolboxGrid` header actions** — extend

Game Workbench sections are custom disclosures with a settings gear. Add `actions` on `AccordionItemConfig` and `headerActions` on `ToolboxGrid`.

**`SplitPane`** — new

Every mode uses the same left rail: drag-resize, collapse via `TitleBar`, and a glass edge tab to expand. `Panel` + `TitleBar` cover collapse, not resize or the collapsed tab. The library owns the handle, min/max, and edge tab.

### Medium priority

**`SidebarItem` actions + tree guides** — extend `SidebarItem`

Code file rows put Duplicate / Delete beside `SidebarItem` and draw indent guides. Add `actions` and optional `depth`.

**`DragGrid` + `DropOverlay`** — new

Game swatches are draggable tiles with a drop insertion mark, plus a full-stage overlay because the preview iframe swallows drag events. Library `Swatch` is a color chip, not this tile. `DragGrid` owns HTML5 drag, drop index, and keyboard reorder. `DropOverlay` is a positioned layer for any iframe or canvas that cannot receive drops.

**`Viewport`** — new

Pixel canvas, palette comparison, sprite-sheet slicer, tile grid setup, and tile repeat/paint preview all reimplement wheel zoom around the cursor, pan, fit-to-view, and a checker or dark well. A framed host that owns zoom, pan, and optional checker. Pixel tools, slice handles, and tile paint stay in Creator.

**`CompareView`** — new, built on `Viewport`

Before/after with a draggable split, shared zoom/pan, and an optional diff overlay. Palette reduction and agent review both need this.

**`OverlayCanvas`** — new

Director dolly paths, Director dialog arrange, HUD layout, sprite-sheet slice handles, tileset grid lines, and palette comparison all draw selectable handles on top of a preview. A layer sized to a host, with pan/zoom mapping, hit targets, and selection chrome. Domain drawing stays in Creator.

**`Snippet`** — new, next to `Console`

`Console` is a terminal textarea. Creator also shows copyable code and inspection JSON in `<pre>` / `<details>`. Monospace block, optional copy, optional disclosure.

**`SearchResults`** — new, or `ItemPicker` with `renderItem`

Code search is a grouped file list of line hits with match highlighting and arrow-key movement. `ItemPicker` cannot render snippets.

**`Field` group label** — small extend

Checkbox groups still use a bare `zylem-field-label` span. A tiny `Field` with `label` / `error` wrapping arbitrary children.

### Low priority

**`AnchorGrid`** — HUD placement as a 3×3 radio of screen anchors, like `CameraToggle`. One Game surface, but small and self-contained.

**`Minimap`** — presentational overview strip with a viewport rect and click-to-scroll. CodeMirror token colors stay in Creator.

**`GraphCanvas`** — pan/zoom board, node slot, link layer. Stages modal is the only consumer today.

**`AudioPreview`** — play/pause, optional waveform, time, so Music explorer can drop native `<audio controls>`.

**`LoadingOverlay`** — HyperGlass replacement for the preview iframe’s Courier / cream loading veil. The iframe cannot import Solid easily; a CSS class in `@zylem/ui/styles.css` may be the right delivery.

**Cel matrix chrome** — keep the sprite layer × frame matrix in Creator. Add `CelMatrix` only if a second consumer appears.

**Workspace inset well** — if the dark inset body stays, add `Panel` `inset` rather than leaving the look in `kit.css`.

**Recency coloring** — optional `Badge` tone or `Card` description helper. Date formatting stays in Creator.

## Primitives for Creator-owned editors

These editors stay in Creator. The library should still supply the chrome they sit in.

| Creator-owned editor | Keep in Creator | Library primitives |
|---|---|---|
| Pixel canvas | Drawing, tools, document | `PixelGrid`, `Viewport`, `ToolButton`, `ColorPalette`, `ColorField`, `SliderField` |
| Sprite timeline cel matrix | Layer × frame editing | `PlaybackControls`, `FrameActions`, `SidebarItem`, later `ThumbTile` |
| Sprite sheet slicer | Slice math, asset split | `Dialog`, `FilePicker`, `Viewport`, `OverlayCanvas` |
| Tile editor | Atlas layout, paint sample | `ThumbGrid` / `ThumbTile`, `Viewport`, `SegmentedControl`, `PixelGrid` |
| 3D model orbit | Three.js scene, GLTF | `PlaybackControls`, `TimelineTrack`, `Toast` |
| CodeMirror + Icy Dark | Editor, language service, theme | `Tabs`, `Sidebar`, `SearchInput`, `ConfirmDialog`, `Minimap`, `SearchResults` |
| Game iframe / `<zylem-game>` | Session, bridge, focus gate | `Console`, `Badge`, `DropOverlay`, `LoadingOverlay` |
| HUD layout editor | HUD document parse/write | `Dialog`, `OverlayCanvas`, `AnchorGrid`, `ConfirmDialog` |
| Director dolly / dialog overlays | Cutscene projection math | `OverlayCanvas`, `Viewport` mapping |
| Music song window | Clip/note editing, shortcuts | Existing timeline widgets plus `ColorField` |
| Agent review dialog | Proposal apply / undo | `Dialog`, `CompareView`, `PlaybackControls`, `Snippet` |
| Login / reset / 404 card | Brand, planet art, 404 numeral | `Panel`, `Button`, `TextField` — keep `AuthCard` in Creator |
| Stage graph | Stage file semantics | `Dialog`, later `GraphCanvas` |

## Suggested order of work

**Pass 0 — Creator adopts what already exists.** `ConfirmDialog`, `Tooltip`, `Kbd`, `SidebarItem`, `Console` for export logs, `SearchInput` in the Art explorer, `PlaybackControls` in agent review, `createZylemIcon` for leftover SVGs, drop the duplicate page-grid CSS, stop painting `DropdownMenu` triggers with `zylem-button`.

**Pass 1 — Small extensions of existing exports.** `Button` as link, default `DropdownMenu` trigger look, `ToolButton` custom icons, `ColorPalette` grid, `Accordion` / `ToolboxGrid` header actions, `Field` group label.

**Pass 2 — New controls used in several modes.** `SegmentedControl`, `ColorField`, `FilePicker`, `ThumbTile` / `ThumbGrid`, `SplitPane`.

**Pass 3 — Editor hosts.** `Viewport`, `CompareView`, `OverlayCanvas`, `DragGrid` / `DropOverlay`, `Snippet`, `SearchResults`, `SidebarItem` actions.

**Pass 4 — One-off but clean controls.** `AnchorGrid`, `Minimap`, `GraphCanvas`, `AudioPreview`, preview `LoadingOverlay`, optional recency tone and workspace inset.

Each library addition should land with a showcase section, a test, and an `api:extract` update.

## Keep in Creator

- Full pixel editor, sprite document model, and tool implementations
- CodeMirror, Icy Dark, TypeScript service, and the minimap token painter
- Three.js model viewer and GLTF loading
- Game preview iframe, `<zylem-game>`, stage session, and swatch apply protocol
- HUD module parse/write, cutscene dolly projection, dialog layout document
- Song document editing and window-level shortcuts
- Login, password reset, and 404 branding
- Project recency date formatting
- File-input policy (accept lists, upload APIs); only the picker chrome moves
- Layout-only spacing in mode stylesheets

The library should own the repeated interaction and HyperGlass look. Creator should own the documents those editors change.
