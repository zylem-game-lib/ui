/** Arrow navigation for one row of choices or a rectangular grid. */
export function radioKey(
  event: KeyboardEvent & { currentTarget: HTMLButtonElement },
  columns?: number
) {
  if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
  const button = event.currentTarget;
  const group = button.parentElement;
  if (!group) return;
  const choices = Array.from(
    group.querySelectorAll<HTMLButtonElement>('button[role="radio"]:not([disabled])')
  );
  const index = choices.indexOf(button);
  if (index < 0) return;

  const width = columns ?? choices.length;
  const row = Math.floor(index / width) * width;
  let next: number;
  switch (event.key) {
    case 'Home':
      next = 0;
      break;
    case 'End':
      next = choices.length - 1;
      break;
    case 'ArrowLeft':
      next = row + ((index + width - 1) % width);
      break;
    case 'ArrowRight':
      next = row + ((index + 1) % width);
      break;
    case 'ArrowUp':
      next = (index + choices.length - (columns ?? 1)) % choices.length;
      break;
    case 'ArrowDown':
      next = (index + (columns ?? 1)) % choices.length;
      break;
    default:
      return;
  }
  event.preventDefault();
  event.stopPropagation();
  const choice = choices[next];
  if (!choice) return;
  choice.focus();
  choice.click();
}
