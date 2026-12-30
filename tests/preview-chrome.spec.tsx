import { render } from '@solidjs/testing-library';
import { expect, it } from 'vitest';
import { Badge } from '../src/components/Badge/Badge';
import { LoadingOverlay } from '../src/components/LoadingOverlay/LoadingOverlay';
import { Panel } from '../src/components/Panel/Panel';

it('announces the loading message using the same class as a plain HTML preview', () => {
  const { getByRole } = render(() => <LoadingOverlay>Starting preview…</LoadingOverlay>);
  const status = getByRole('status');
  expect(status.classList.contains('zylem-loading-overlay')).toBe(true);
  expect(status.textContent).toBe('Starting preview…');
});

it('puts recency on the host-provided label and the inset on the panel body', () => {
  const { getByText } = render(() => (
    <Panel title="Preview" inset flush>
      <Badge recency="week">Changed Tuesday</Badge>
    </Panel>
  ));
  const badge = getByText('Changed Tuesday');
  expect(badge.getAttribute('data-recency')).toBe('week');
  expect(badge.closest('.zylem-panel-body--inset')).toBeTruthy();
  expect(getByText('Preview').closest('.zylem-panel-body--inset')).toBeNull();
});
