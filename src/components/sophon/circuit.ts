import { hashString, mulberry32 } from '../../engine/params';

export const CHAMFER = 10;

/** 面取りした外枠 */
export function framePath(w: number, h: number, c = CHAMFER): string {
  return `M${c},0 H${w - c} L${w},${c} V${h - c} L${w - c},${h} H${c} L0,${h - c} V${c} Z`;
}

/** 四隅のブラケット（外枠の少し内側） */
export function bracketPath(w: number, h: number, inset = 5, len = 14): string {
  const i = inset;
  return [
    `M${i},${i + len} V${i + 3} L${i + 3},${i} H${i + len}`,
    `M${w - i - len},${i} H${w - i - 3} L${w - i},${i + 3} V${i + len}`,
    `M${w - i},${h - i - len} V${h - i - 3} L${w - i - 3},${h - i} H${w - i - len}`,
    `M${i + len},${h - i} H${i + 3} L${i},${h - i - 3} V${h - i - len}`,
  ].join(' ');
}

export interface Circuit {
  traces: string[];
  nodes: [number, number][];
  ticks: string;
}

/**
 * 辺から内側へ伸びる直交トレース（基板の配線のような線）を、seed から決定論的に生成する。
 * density が高いほど本数が増える（加速IFは密な回路になる）。
 */
export function makeCircuit(seed: string, w: number, h: number, density = 1): Circuit {
  const rng = mulberry32(hashString(seed));
  const traces: string[] = [];
  const nodes: [number, number][] = [];
  const n = Math.round((4 + Math.min(10, (w + h) / 90)) * density);
  const reach = Math.min(w, h) * 0.32;
  for (let k = 0; k < n; k++) {
    const edge = Math.floor(rng() * 4);
    const t = 0.12 + rng() * 0.76;
    let x = 0, y = 0, dx = 0, dy = 0;
    if (edge === 0) { x = t * w; y = 0; dy = 1; }
    else if (edge === 1) { x = w; y = t * h; dx = -1; }
    else if (edge === 2) { x = t * w; y = h; dy = -1; }
    else { x = 0; y = t * h; dx = 1; }
    const a = 6 + rng() * reach * 0.5;
    const x1 = x + dx * a, y1 = y + dy * a;
    // 45°の折れ曲がり → 辺と平行に進む
    const side = rng() < 0.5 ? -1 : 1;
    const d = 4 + rng() * 8;
    const x2 = x1 + (dy !== 0 ? side * d : dx * d);
    const y2 = y1 + (dx !== 0 ? side * d : dy * d);
    const run = 8 + rng() * reach;
    const x3 = dy !== 0 ? x2 + side * run : x2;
    const y3 = dx !== 0 ? y2 + side * run : y2;
    const cx = Math.max(4, Math.min(w - 4, x3));
    const cy = Math.max(4, Math.min(h - 4, y3));
    traces.push(`M${x.toFixed(1)},${y.toFixed(1)} L${x1.toFixed(1)},${y1.toFixed(1)} L${x2.toFixed(1)},${y2.toFixed(1)} L${cx.toFixed(1)},${cy.toFixed(1)}`);
    nodes.push([cx, cy]);
    if (rng() < 0.4) nodes.push([x1, y1]);
  }
  // 辺に沿った目盛り
  const ticks: string[] = [];
  const step = 22;
  for (let x = CHAMFER + 12; x < w - CHAMFER - 12; x += step) {
    if (rng() < 0.55) ticks.push(`M${x},0 v${rng() < 0.2 ? 5 : 2.5}`, `M${x},${h} v${rng() < 0.2 ? -5 : -2.5}`);
  }
  return { traces, nodes, ticks: ticks.join(' ') };
}
