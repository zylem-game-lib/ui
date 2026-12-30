import { createSignal, For, onCleanup } from 'solid-js';
import {
  Badge,
  Button,
  type FilePickerApi,
  ColorField,
  ColorPalette,
  createZylemIcon,
  type CustomArtTool,
  FilePicker,
  ThumbGrid,
  ThumbTile,
  ToolButton,
  ToolGroup,
  TRANSPARENT,
} from '../../../src/components';
import empty from '../demos/templates/empty.svg';
import platformer from '../demos/templates/platformer.svg';
import space from '../demos/templates/space.svg';

const polygon: CustomArtTool = {
  id: 'polygon',
  label: 'Polygon',
  shortcut: 'P',
  icon: createZylemIcon('Polygon', [
    ['path', { d: 'M3 8 10 3 21 9 15 21 5 17Z' }],
    ['circle', { cx: '10', cy: '3', r: '1.5' }],
    ['circle', { cx: '15', cy: '21', r: '1.5' }],
  ]),
};

// A long sequence of hue ramps for exercising off-screen navigation.
const colors = Array.from({ length: 2048 }, (_, index) => {
  const angle = (index * Math.PI) / 8;
  const light = 0.95 - index / 2500;
  const channels = [0, 1, 2].map((channel) => {
    const value = light * (166 + 89 * Math.cos(angle - (channel * 2 * Math.PI) / 3));
    return Math.round(value).toString(16).padStart(2, '0');
  });
  return '#' + channels.join('');
});

function AssetGallery() {
  const [assets, setAssets] = createSignal([
    { label: 'Highlands', previews: [platformer] },
    { label: 'Orbit', previews: [space] },
    { label: 'Sandbox', previews: [empty] },
    { label: 'Scenes', previews: [platformer, space, empty] },
  ]);
  const [selected, setSelected] = createSignal(assets()[0]);
  let picker!: FilePickerApi;
  const urls: string[] = [];
  onCleanup(() => {
    for (const url of urls) URL.revokeObjectURL(url);
  });
  const add = (files: File[]) => {
    const imported = files.map((file) => {
      const url = URL.createObjectURL(file);
      urls.push(url);
      return { label: file.name, previews: [url] };
    });
    setAssets([...assets(), ...imported]);
    setSelected(imported[0]);
  };
  return (
    <div class="demo-container" style={{ 'max-width': '640px' }}>
      <ThumbGrid columns={5} aria-label="Scene previews">
        <For each={assets()}>
          {(asset, index) => (
            <ThumbTile
              label={asset.label}
              caption={asset.label}
              tooltip={index() === 1 ? 'Orbit · Unsaved changes' : asset.label}
              dirty={index() === 1}
              split={asset.previews.length > 1}
              badge={asset.previews.length > 1 && <Badge>{asset.previews.length}</Badge>}
              selected={selected() === asset}
              onClick={() => setSelected(asset)}
            >
              <For each={asset.previews}>{(src) => <img src={src} alt="" />}</For>
            </ThumbTile>
          )}
        </For>
        <FilePicker
          as="tile"
          tileVariant="fill"
          label="Add images"
          multiple
          accept="image/*"
          onPick={add}
        />
      </ThumbGrid>
      <div class="demo-row" style={{ 'align-items': 'center', margin: '16px 0 0' }}>
        <Button onClick={() => picker.open()}>Add one image</Button>
        <FilePicker
          as="hidden"
          apiRef={(api) => { picker = api; }}
          label="Add one image"
          accept="image/*"
          onPick={(file) => add([file])}
        />
        <span class="code-label">Selected {selected().label}</span>
      </div>
    </div>
  );
}

export function AssetControls() {
  const [tool, setTool] = createSignal('polygon');
  const [brush, setBrush] = createSignal('#61a6e8');
  const [saved, setSaved] = createSignal<string[]>([]);
  const select = (color: string) => setBrush(color);
  const save = () => {
    if (brush() !== TRANSPARENT) {
      setSaved([brush(), ...saved().filter((color) => color !== brush())]);
    }
  };
  return (
    <div class="section" id="asset-controls">
      <h2>Asset Controls</h2>
      <h3>Thumbnail grid and file pickers</h3>
      <p class="code-label">
        Choose one image with the button or several with the tile. Previews stay local.
      </p>
      <AssetGallery />

      <h3>Custom tools and color field</h3>
      <div class="demo-row" style={{ 'align-items': 'flex-end' }}>
        <ToolGroup label="Tools">
          <ToolButton
            tool="pencil"
            selected={tool() === 'pencil'}
            onClick={() => setTool('pencil')}
          />
          <ToolButton
            tool={polygon}
            selected={tool() === polygon.id}
            onClick={() => setTool(polygon.id)}
          />
        </ToolGroup>
        <ColorField
          label="Brush color"
          value={brush() === TRANSPARENT ? '#00000000' : brush()}
          onChange={select}
        />
      </div>
      <h3>Virtualized palette</h3>
      <p class="code-label">
        Arrow keys move through 2,048 colors. Press Enter to select one. Home reaches the add tile,
        which saves the brush color below.
      </p>
      <div class="demo-container" style={{ 'max-width': '540px' }}>
        <ColorPalette
          layout="grid"
          virtualized
          colors={colors}
          onSelect={select}
          value={brush()}
          onAdd={save}
        />
      </div>
      <div style={{ 'margin-top': '16px' }}>
        <ToolGroup label="Saved">
          <ColorPalette colors={saved()} onSelect={select} value={brush()} onAdd={save} />
        </ToolGroup>
      </div>
    </div>
  );
}
