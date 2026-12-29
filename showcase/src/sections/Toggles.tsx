import { createSignal } from 'solid-js';
import { Checkbox, Slider, SliderField, Switch } from '../../../src/components';

export function Toggles() {
  const [speed, setSpeed] = createSignal(125);
  const [volume, setVolume] = createSignal(0.75);
  const [size, setSize] = createSignal(4);

  return (
    <div class="section" id="toggles">
      <h2>Checkbox / Switch / Slider / SliderField</h2>
      <div class="demo-container">
        <div
          style={{
            display: 'flex',
            'flex-direction': 'column',
            gap: 'var(--zylem-spacing-md)',
            'max-width': '360px',
          }}
        >
          <Checkbox label="Show grid" defaultChecked />
          <Checkbox label="Snap to grid" />
          <Checkbox label="Physics debug (disabled)" disabled />
          <Switch label="Toggle on" defaultChecked />
          <Switch label="Toggle off" />
          <Slider
            label="Speed"
            value={speed()}
            onChange={setSpeed}
            minValue={0}
            maxValue={500}
            step={5}
            showValue
          />
          <Slider
            label="Volume"
            value={volume()}
            onChange={setVolume}
            minValue={0}
            maxValue={1}
            step={0.01}
            showValue
          />
          <SliderField
            label="Size"
            value={size()}
            onChange={(next) => setSize(Math.min(8, Math.max(1, Math.round(next))))}
            minValue={1}
            maxValue={8}
            unit="px"
            preview={
              <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
                <circle cx="20" cy="20" r={size() * 2} fill="var(--zylem-color-primary)" />
              </svg>
            }
          />
        </div>
      </div>
    </div>
  );
}
