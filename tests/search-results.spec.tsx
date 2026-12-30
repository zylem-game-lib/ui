import { fireEvent, render } from '@solidjs/testing-library';
import { expect, it, vi } from 'vitest';
import { SearchResults } from '../src/components/SearchResults/SearchResults';

it('renders multiple ranges safely and follows arrow keys between file groups', () => {
  const first = {
    line: 2,
    text: 'const <b> = hot',
    ranges: [
      [6, 9],
      [12, 15],
    ],
  } as const;
  const last = { line: 51, text: 'hot', ranges: [[0, 3]] } as const;
  const groups = [
    { label: 'one.ts', matches: [first] },
    { label: 'empty', matches: [] },
    { label: 'two.ts', matches: [last] },
  ];
  const select = vi.fn();
  const { getAllByRole, queryByText } = render(() => (
    <SearchResults groups={groups} onSelect={select} />
  ));
  const rows = getAllByRole('button');
  expect(queryByText('empty')).toBeNull();
  expect([...rows[0].querySelectorAll('mark')].map((m) => m.textContent)).toEqual(['<b>', 'hot']);
  rows[0].focus();
  fireEvent.keyDown(rows[0], { key: 'ArrowDown' });
  expect(document.activeElement).toBe(rows[1]);
  fireEvent.click(rows[1]);
  expect(select).toHaveBeenCalledWith(groups[2], last);
  fireEvent.keyDown(rows[1], { key: 'Home' });
  expect(document.activeElement).toBe(rows[0]);
});

it('lets the search input regain focus at either end of the results', () => {
  const onBoundary = vi.fn();
  const { getByRole } = render(() => (
    <SearchResults
      groups={[{ label: 'one.ts', matches: [{ line: 1, text: 'found' }] }]}
      onSelect={vi.fn()}
      onBoundary={onBoundary}
    />
  ));
  const row = getByRole('button');
  fireEvent.keyDown(row, { key: 'ArrowUp' });
  fireEvent.keyDown(row, { key: 'ArrowDown' });
  expect(onBoundary.mock.calls).toEqual([['start'], ['end']]);
});
