# @zylem/ui

Design tokens, global styles, and Solid components for Zylem, built with
[vanilla-extract](https://vanilla-extract.style/) and [Kobalte](https://kobalte.dev/).

## Usage

```ts
// Typed design tokens and atomic utilities
import { vars, sprinkles } from '@zylem/ui';

// CSS bundle (import once at app entry)
import '@zylem/ui/styles.css';

// Solid components (compiled by the consuming app's bundler)
import { Button } from '@zylem/ui/components';

// Camera icons (Lucide-shaped originals: currentColor stroke, 24×24)
import { Perspective, GameCamera } from '@zylem/ui/icons';

// Custom genre and behavior icons (64×64, currentColor)
import { GenrePlatform, BehaviorWallKick, GENRE_ICONS, BEHAVIOR_ICONS } from '@zylem/ui/icons';
```

## Development

Requires Node `v22.12.0` (see `.nvmrc`) and [pnpm](https://pnpm.io/).

```bash
pnpm install

# Build the library (tsup) into dist/
pnpm build

# Watch mode
pnpm dev

# Run the showcase app at http://localhost:1234
pnpm showcase

# Lint
pnpm lint
```

## Showcase

The `showcase/` directory contains a Vite + Solid app demonstrating every
token group and component (colors, typography, buttons, panels, toolbar,
accordion, and more). It compiles the vanilla-extract sources live, so edits
to any `*.css.ts` file hot-reload without a library build.

The Icons page (`#icons`) has a searchable, paginated table of custom genre and
behavior icons, every camera/view glyph, Dock, and the Lucide icons imported by
the repo. It supports category filters, 24–64 px previews, and selectable import
snippets. Names, catalog IDs, and behavior API aliases are searchable.

## Creator controls

Import the controls from `@zylem/ui/components` and load `@zylem/ui/styles.css`
once. These interactive examples run with `pnpm showcase`.

| Showcase page | What to try |
| --- | --- |
| [Inspector Controls](showcase/src/sections/InspectorControls.tsx) · `#inspector-controls` | Choose a HUD anchor and a label style, validate grouped fields, use independent header and tree actions, and download the result. |
| [Asset Controls](showcase/src/sections/AssetControls.tsx) · `#asset-controls` | Pick files, select thumbnails, add a custom tool, edit hex colors and navigate a virtualized palette. |
| [Workspace](showcase/src/sections/Workspace.tsx) · `#workspace` | Resize or collapse a rail, reorder filters with Alt + arrows, drop one on a scene and preview local audio. |
| [Code Tools](showcase/src/sections/CodeTools.tsx) · `#code-tools` | Browse grouped matches, scroll with a minimap and copy the selected line as JSON. |
| [Editor Views](showcase/src/sections/EditorViews.tsx) · `#editor-views` | Zoom around the pointer, edit handles, compare layers and pan a graph. |

`Button` renders a native button by default. For links use
`<Button as="a" href={url} download="project.zip">Download</Button>`.
`ButtonProps` is now a union. Wrappers specific to the button element can use
`Extract<ButtonProps, { as?: 'button' }>`. Pass text or an icon to
`DropdownMenu.trigger` since the menu creates its own button. Use
`triggerVariant` and `triggerSize` for standard styling, or `triggerClass` to
replace the default class.

`ColorPalette` keeps the wrapping row by default. Use `layout="grid"` and
`virtualized` for large sets. Arrow keys move focus, Home and End jump to the
first and last entries, and Enter or Space selects a color. The grid puts the
optional add tile first. Omit `onSelect` for read-only grid samples.

Give `Viewport` a host with a defined height. Its `width` and `height` describe
the source document. Use `useViewport().fromClient(event)` inside the view to
map pointer coordinates into the document. Use `pan="middle"` to reserve the
primary pointer for drawing. The host supplies any diff, graph links, artwork
and edits to the document.

For iframe previews, mount `DropOverlay` in the positioned parent when a drag
starts. A preview that only imports CSS can use the loading veil directly.

```html
<div class="zylem-loading-overlay" role="status">Loading scene…</div>
```

## Wizard dialogs

Open **Overlays → New project** in the showcase to try the
[project wizard](showcase/src/demos/ProjectWizardDemo.tsx). The demo previews
your selections locally.

`WizardDialog` takes an ordered list of steps with unique IDs. Each view runs
inside a form, so Enter in a single-line field and the primary button both
respect native validation and the step's reactive `canAdvance` check.

```tsx
import { createSignal } from 'solid-js';
import { Button, TextField, WizardDialog, type WizardStep } from '@zylem/ui/components';

function ProjectWizard(props: { onCreate: (name: string) => void }) {
  const [open, setOpen] = createSignal(false);
  const [name, setName] = createSignal('');
  const steps: WizardStep[] = [
    {
      id: 'details',
      label: 'Details',
      canAdvance: () => Boolean(name().trim()),
      view: () => <TextField label="Project name" value={name()} onChange={setName} autofocus />,
    },
    { id: 'review', label: 'Review', view: () => <p>Create “{name().trim()}”?</p> },
  ];

  return (
    <>
      <Button onClick={() => setOpen(true)}>New project</Button>
      <WizardDialog
        title="New project"
        open={open()}
        onOpenChange={setOpen}
        steps={steps}
        finishLabel="Create project"
        onFinish={() => {
          props.onCreate(name().trim());
          setOpen(false);
        }}
      />
    </>
  );
}
```

Only the active view is mounted. Keep draft values in the parent so Back and
the completed step buttons preserve edits. Reopening starts at the first step.
For asynchronous saves, set `busy` while the request runs and close the dialog
on success. Clear `busy` on failure so the user can edit and retry.

## Custom icons

`src/icons/custom/svg/` contains the 108 genre/subgenre and 256 behavior/helper
SVGs. Named Solid components are exported from `@zylem/ui/icons` with `Genre`
and `Behavior` prefixes to avoid collisions. They default to 64 px and a
3-unit stroke, accept the same size/color/accessibility props as the existing
camera icons, and inherit `currentColor`.

```tsx
<GenrePlatform size={64} color="#61a6e8" />
<BehaviorWallKick size={32} aria-hidden="false" aria-label="Wall kick" />
```

Use `GENRE_ICONS` and `BEHAVIOR_ICONS` when building pickers. Entries include
`id`, `key`, `label`, `exportName`, `description`, `aliases`, and `Icon`.
`genreGraphIds`, `repositoryGenreIds`, `behaviorIds`, `apiAliases`, and
`mechanicIds` retain the source ID mappings. Icons are visual assets; having
an icon does not imply an implemented genre behavior pack. See
[`src/icons/custom/README.md`](src/icons/custom/README.md) for provenance and
regeneration details.

```sh
# Regenerate Solid components/catalog and the imported Lucide inventory
pnpm icons:generate

# Verify generated outputs match the SVGs, metadata and source imports
pnpm icons:check
```
