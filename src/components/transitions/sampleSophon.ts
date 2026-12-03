import type { VoidPoint } from '../../store/gameStore';

const MAX_POINTS = 1400;

/** 画面上のソフォン枠から、粒子に変える点を拾う（枠線上＋内側に少し） */
export function sampleSophonPoints(root: Element | null): VoidPoint[] {
  if (!root) return [];
  const els = Array.from(root.querySelectorAll<HTMLElement>('.sophon'));
  const vh = window.innerHeight, vw = window.innerWidth;
  const raw: VoidPoint[] = [];
  for (const el of els) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh || r.width < 4) continue;
    const c = getComputedStyle(el).getPropertyValue('--sophon').trim() || '#cfe0ff';
    const per = 2 * (r.width + r.height);
    const step = 7;
    for (let d = 0; d < per; d += step) {
      let x: number, y: number;
      if (d < r.width) { x = r.left + d; y = r.top; }
      else if (d < r.width + r.height) { x = r.right; y = r.top + d - r.width; }
      else if (d < 2 * r.width + r.height) { x = r.right - (d - r.width - r.height); y = r.bottom; }
      else { x = r.left; y = r.bottom - (d - 2 * r.width - r.height); }
      if (y >= -20 && y <= vh + 20 && x >= -20 && x <= vw + 20) raw.push({ x, y, c });
    }
    // 回路が走っていた内側にも、まばらに
    const inner = Math.min(40, Math.round((r.width * r.height) / 4000));
    for (let i = 0; i < inner; i++) {
      const y = r.top + Math.random() * r.height;
      if (y >= 0 && y <= vh) raw.push({ x: r.left + Math.random() * r.width, y, c });
    }
  }
  if (raw.length <= MAX_POINTS) return raw;
  const stride = raw.length / MAX_POINTS;
  return Array.from({ length: MAX_POINTS }, (_, i) => raw[Math.floor(i * stride)]);
}
