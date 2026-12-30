import Pause from 'lucide-solid/icons/pause';
import Play from 'lucide-solid/icons/play';
import { createSignal, onCleanup, Show } from 'solid-js';
import { Slider } from '../Slider/Slider';
import { describeSeconds, formatClock, sliderKeyValue } from '../TimelineLanes/lanes-math';
import { ToolbarButton } from '../ToolbarButton/ToolbarButton';
import { Waveform } from '../Waveform/Waveform';

export interface AudioPreviewProps {
  src: string;
  label?: string;
  /** Supply precomputed peaks to use a waveform instead of a seek slider. */
  peaks?: ArrayLike<number> | undefined;
  preload?: 'none' | 'metadata' | 'auto';
  class?: string;
}

/** A compact audio player. The caller owns the source URL and any waveform data. */
export function AudioPreview(props: AudioPreviewProps) {
  return (
    <div
      class={props.class ? `zylem-audio-preview ${props.class}` : 'zylem-audio-preview'}
      role="group"
      aria-label={props.label ?? 'Audio preview'}
    >
      <Show when={props.src} keyed>
        {(src) => <Player {...props} src={src} />}
      </Show>
    </div>
  );
}

function Player(props: AudioPreviewProps) {
  let audio!: HTMLAudioElement;
  const [playing, setPlaying] = createSignal(false);
  const [error, setError] = createSignal(false);
  const [time, setTime] = createSignal(0);
  const [duration, setDuration] = createSignal(0);
  const updateDuration = () => setDuration(Number.isFinite(audio.duration) ? audio.duration : 0);
  const seek = (value: number) => {
    if (duration()) audio.currentTime = value;
  };
  async function toggle() {
    if (playing()) return audio.pause();
    setError(false);
    try {
      await audio.play();
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return;
      setPlaying(false);
      setError(true);
    }
  }
  onCleanup(() => audio.pause());

  return (
    <>
      <audio
        ref={audio}
        preload={props.preload ?? 'metadata'}
        src={props.src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setPlaying(false)}
        onError={() => {
          setPlaying(false);
          setError(true);
        }}
        onLoadedMetadata={updateDuration}
        onDurationChange={updateDuration}
        onTimeUpdate={() => setTime(audio.currentTime)}
      />
      <ToolbarButton label={playing() ? 'Pause' : 'Play'} selected={playing()} onClick={toggle}>
        {playing() ? <Pause class="zylem-icon" /> : <Play class="zylem-icon" />}
      </ToolbarButton>
      <Show
        when={props.peaks}
        fallback={
          <Slider
            aria-label="Seek"
            value={time()}
            maxValue={duration() || 1}
            step={0.01}
            onChange={seek}
            disabled={!duration()}
          />
        }
      >
        <div
          class="zylem-audio-preview-wave"
          role="slider"
          aria-label="Seek"
          aria-valuemin={0}
          aria-valuemax={duration()}
          aria-valuenow={time()}
          aria-valuetext={describeSeconds(time())}
          aria-disabled={!duration()}
          tabIndex={duration() ? 0 : -1}
          onKeyDown={(event) => {
            const next = sliderKeyValue(event, {
              value: time(),
              min: 0,
              max: duration(),
              step: duration() / 100,
            });
            if (next === null) return;
            event.preventDefault();
            event.stopPropagation();
            seek(next);
          }}
        >
          <Waveform
            height={32}
            peaks={props.peaks ?? []}
            duration={duration()}
            playhead={time()}
            onSeek={seek}
            disabled={!duration()}
          />
        </div>
      </Show>
      <Show when={!error()} fallback={<span role="alert">Cannot play audio</span>}>
        <span class="zylem-audio-preview-time">
          {formatClock(Math.floor(time()))} /{' '}
          {duration() ? formatClock(Math.floor(duration())) : '–:––'}
        </span>
      </Show>
    </>
  );
}
