// Keep the CSS clock running between gestures. Only the delay changes as
// the user drags, expressed in logo slots so it wraps in both directions.
export function enableClientDrag(row: HTMLUListElement) {
  let pointer: number | null = null;
  let startX = 0, startY = 0, width = 0, startShift = 0, shift = 0;
  let dragging = false, frame = 0, ignoreClickUntil = 0;

  const paint = () => {
    row.style.setProperty('--drag-shift', String(shift));
    frame = 0;
  };

  const finish = () => {
    if (pointer === null) return;
    if (frame) {
      cancelAnimationFrame(frame);
      paint();
    }
    if (dragging) ignoreClickUntil = performance.now() + 600;
    pointer = null;
    dragging = false;
    row.classList.remove('holding');
  };

  const start = (event: PointerEvent) => {
    if (!event.isPrimary || event.button !== 0 || pointer !== null) return;
    ignoreClickUntil = 0;
    const item = row.firstElementChild;
    if (!item || getComputedStyle(item).animationName !== 'client-drift') return;
    width = item.getBoundingClientRect().width;
    if (!width) return;
    pointer = event.pointerId;
    startX = event.clientX;
    startY = event.clientY;
    startShift = shift;
    row.classList.toggle('touch-input', event.pointerType !== 'mouse');
    row.classList.add('holding');
    // Capturing the original target keeps a stationary tap on its link.
    if (event.target instanceof Element) event.target.setPointerCapture(pointer);
  };

  const move = (event: PointerEvent) => {
    if (pointer !== event.pointerId) {
      if (event.pointerType === 'mouse' && row.classList.contains('touch-input')) row.classList.remove('touch-input');
      return;
    }
    const dx = event.clientX - startX, dy = event.clientY - startY;
    if (!dragging) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 7) return;
      dragging = true;
      if (Math.abs(dy) >= Math.abs(dx)) return finish();
    }
    const count = row.children.length;
    shift = ((startShift - dx / width) % count + count) % count;
    if (!frame) frame = requestAnimationFrame(paint);
  };

  const end = (event: PointerEvent) => {
    if (event.pointerId !== pointer) return;
    if (event.type === 'pointerup') move(event);
    finish();
  };
  const handleClick = (event: MouseEvent) => {
    if (event.detail !== 0 && performance.now() < ignoreClickUntil) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  row.addEventListener('pointerdown', start);
  row.addEventListener('pointermove', move);
  row.addEventListener('pointerup', end);
  row.addEventListener('pointercancel', end);
  row.addEventListener('lostpointercapture', end);
  row.addEventListener('click', handleClick, true);
  window.addEventListener('blur', finish);
  return () => {
    finish();
    row.removeEventListener('pointerdown', start);
    row.removeEventListener('pointermove', move);
    row.removeEventListener('pointerup', end);
    row.removeEventListener('pointercancel', end);
    row.removeEventListener('lostpointercapture', end);
    row.removeEventListener('click', handleClick, true);
    window.removeEventListener('blur', finish);
  };
}
