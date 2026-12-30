/** Keep the gesture on its own element, even when crossing an embedded preview. */
export function captureDrag(
  event: PointerEvent,
  move: (event: PointerEvent) => void,
  finish?: (cancelled: boolean, event: PointerEvent) => void
) {
  const target = event.currentTarget as HTMLElement;
  const id = event.pointerId;
  event.preventDefault();
  target.focus({ preventScroll: true });
  target.setPointerCapture?.(id);
  const drag = (next: PointerEvent) => {
    if (next.pointerId === id) move(next);
  };
  const end = (next: PointerEvent) => {
    if (next.pointerId !== id) return;
    target.removeEventListener('pointermove', drag);
    target.removeEventListener('pointerup', end);
    target.removeEventListener('pointercancel', end);
    target.removeEventListener('lostpointercapture', end);
    finish?.(next.type !== 'pointerup', next);
  };
  target.addEventListener('pointermove', drag);
  target.addEventListener('pointerup', end);
  target.addEventListener('pointercancel', end);
  target.addEventListener('lostpointercapture', end);
}
