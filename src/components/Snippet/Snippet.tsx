import { createSignal, Show } from 'solid-js';
import { Button } from '../Button/Button';

export interface SnippetProps {
  value: string;
  /** Supplying a summary wraps the block in a native disclosure. */
  summary?: string;
  defaultOpen?: boolean;
  copyable?: boolean;
  class?: string;
}

/** Literal code or inspection text. No HTML parsing or syntax highlighting. */
export function Snippet(props: SnippetProps) {
  const [result, setResult] = createSignal<{ text: string; message: string }>();
  async function copy() {
    const text = props.value;
    try {
      await navigator.clipboard.writeText(text);
      setResult({ text, message: 'Copied' });
    } catch {
      setResult({ text, message: 'Could not copy. Select the text to copy it manually.' });
    }
  }
  const content = (
    <div class="zylem-snippet-body">
      <pre class="zylem-scroll">
        <code>{props.value}</code>
      </pre>
      <Show when={props.copyable}>
        <div class="zylem-snippet-actions">
          <span role="status">{result()?.text === props.value ? result()?.message : ''}</span>
          <Button size="sm" onClick={copy}>
            Copy
          </Button>
        </div>
      </Show>
    </div>
  );
  return (
    <div class={props.class ? `zylem-snippet ${props.class}` : 'zylem-snippet'}>
      <Show when={props.summary} fallback={content}>
        <details open={props.defaultOpen}>
          <summary>{props.summary}</summary>
          {content}
        </details>
      </Show>
    </div>
  );
}
