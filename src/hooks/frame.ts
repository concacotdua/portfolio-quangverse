// One browser callback for Lenis, both renderers and DOM overlays.
// One-shot callbacks registered during a frame belong to the next frame.
type Tick = (now: number) => void;
let next = 0,
  frame = 0;
const queue = new Map<number, Tick>();
let scroll: Tick | undefined;
function schedule() {
  if (!frame && !document.hidden && (scroll || queue.size)) frame = requestAnimationFrame(flush);
}
function flush(now: number) {
  frame = 0;
  const pending = [...queue.keys()];
  scroll?.(now);
  for (const id of pending) {
    const tick = queue.get(id);
    queue.delete(id);
    tick?.(now);
  }
  schedule();
}
export function setScrollClock(tick?: Tick) {
  scroll = tick;
  schedule();
}
export function requestFrame(tick: Tick) {
  queue.set(++next, tick);
  schedule();
  return next;
}
export function cancelFrame(id: number) {
  queue.delete(id);
}
function visibility() {
  if (document.hidden) {
    cancelAnimationFrame(frame);
    frame = 0;
  } else schedule();
}
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', visibility);
