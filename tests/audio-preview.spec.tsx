import { fireEvent, render } from '@solidjs/testing-library';
import { createSignal } from 'solid-js';
import { afterEach, expect, it, vi } from 'vitest';
import { AudioPreview } from '../src/components/AudioPreview/AudioPreview';

afterEach(() => vi.restoreAllMocks());

it('follows the media element for play, pause and time, and resets on source changes', () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, 'play').mockResolvedValue(undefined);
  const pause = vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(() => {});
  const [src, setSrc] = createSignal('effect.wav');
  const { container, getByRole, getByText } = render(() => (
    <AudioPreview src={src()} label="Wind" peaks={[0, 1, 0.5]} />
  ));
  const media = container.querySelector('audio')!;
  fireEvent.click(getByRole('button', { name: 'Play' }));
  expect(play).toHaveBeenCalled();
  fireEvent.play(media);
  Object.defineProperty(media, 'duration', { value: 65 });
  fireEvent.loadedMetadata(media);
  media.currentTime = 12;
  fireEvent.timeUpdate(media);
  expect(getByText('0:12 / 1:05')).toBeTruthy();
  expect(container.querySelector('canvas')).toBeTruthy();
  fireEvent.click(getByRole('button', { name: 'Pause' }));
  expect(pause).toHaveBeenCalled();
  setSrc('water.wav');
  expect(getByRole('button', { name: 'Play' })).toBeTruthy();
  expect(getByText('0:00 / –:––')).toBeTruthy();
});
