import { MathUtils } from 'three';

export const smooth = MathUtils.smoothstep;
export const cast = ['kingfisher', 'otter', 'cuttlefish'] as const;
export const stops = [
  '[data-stop="igeo"]',
  '[data-stop="vuatho"]',
  '#projects',
  '#skills',
  '#contact',
];
export type Sample = { item: number; action: string; phase: number };

// Use layout coordinates, ignoring the entrance transforms on the timeline cards.
export function pageTop(el: HTMLElement) {
  let y = 0;
  for (let node: HTMLElement | null = el; node; node = node.offsetParent as HTMLElement | null)
    y += node.offsetTop;
  return y;
}

export function measureStops() {
  const max = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const offset = innerHeight * (innerWidth < 1024 ? 0.57 : 0.53);
  const starts = stops.map((selector) => {
    const node = document.querySelector<HTMLElement>(selector);
    return node ? Math.max(1, pageTop(node) - offset) : max;
  });
  starts[4] = Math.min(starts[4], max - Math.min(440, innerHeight * 0.6));
  return [...starts, max];
}

export function journeyAt(y: number, starts: number[]) {
  let index = -1;
  while (index < 4 && y >= starts[index + 1]) index++;
  const t =
    index < 0
      ? 0
      : MathUtils.clamp((y - starts[index]) / Math.max(1, starts[index + 1] - starts[index]), 0, 1);
  return { index, t };
}

// Draw and Stow have eased Blender keys already. Scrub them linearly.
export function sampleAt(index: number, t: number): Sample {
  if (index === 0 && t < 0.15) return { item: 2, action: 'Stow', phase: t / 0.15 };
  if (index === 4) return { item: 2, action: 'Wave', phase: t };
  if (index === 3) return { item: 2, action: 'Idle', phase: t };
  if (index < 2 && t > 0.91) return { item: index, action: 'Stow', phase: (t - 0.91) / (1 - 0.91) };
  const start = index === 0 ? 0.15 : 0;
  if (t < 0.31) return { item: index, action: 'Draw', phase: (t - start) / (0.31 - start) };
  return { item: index, action: ['Inspect', 'Offer', 'Spin'][index], phase: smooth(t, 0.31, 0.65) };
}
