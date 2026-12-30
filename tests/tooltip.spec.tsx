import { render, screen, waitFor } from '@solidjs/testing-library';
import { expect, it } from 'vitest';
import { Tooltip } from '../src/components/Tooltip/Tooltip';

it('shows the tooltip when a wrapped action gets focus and closes it on blur', async () => {
  render(() => (
    <Tooltip content="Load project">
      <a href="/projects" aria-label="Load" />
    </Tooltip>
  ));
  const link = screen.getByRole('link', { name: 'Load' });
  link.focus();
  const tooltip = await screen.findByRole('tooltip');
  expect(tooltip.textContent).toBe('Load project');
  expect(tooltip.hasAttribute('data-expanded')).toBe(true);
  link.blur();
  // Kobalte may keep the closed element mounted for its exit animation.
  await waitFor(() => expect(tooltip.hasAttribute('data-expanded')).toBe(false));
});
