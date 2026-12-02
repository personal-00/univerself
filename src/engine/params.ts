/** 世界のパラメータ（すべて 0–100） */
export interface Params {
  /** 技術・秩序 */
  tech: number;
  /** 自然・身体性 */
  nature: number;
  /** 生命の躍動 */
  vitality: number;
  /** 幸福・平穏 */
  peace: number;
  /** 人口・生命 */
  population: number;
  /** 脳化度（管理社会化の度合い）。技術・秩序とルールの管理度から上昇する */
  brain: number;
  /** 今ここの実感（ミクロの暮らしの手触り） */
  presence: number;
}

export type ParamKey = keyof Params;
export type Effects = Partial<Params>;

export const PARAM_KEYS: ParamKey[] = ['tech', 'nature', 'vitality', 'peace', 'population', 'brain', 'presence'];

export const PARAM_META: Record<ParamKey, { label: string; short: string; color: string }> = {
  tech: { label: '技術・秩序', short: '技術', color: '#7cc4ff' },
  nature: { label: '自然・身体性', short: '自然', color: '#7be0a0' },
  vitality: { label: '生命の躍動', short: '躍動', color: '#ff7a8a' },
  peace: { label: '幸福・平穏', short: '幸福', color: '#ffd36e' },
  population: { label: '人口・生命', short: '生命', color: '#c9a7ff' },
  brain: { label: '脳化度', short: '脳化', color: '#b8c2d6' },
  presence: { label: '今ここの実感', short: '実感', color: '#ffb38a' },
};

export const INITIAL_PARAMS: Params = {
  tech: 8,
  nature: 70,
  vitality: 50,
  peace: 50,
  population: 10,
  brain: 4,
  presence: 30,
};

export const clamp = (v: number, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, v));

export function clampParams(p: Params): Params {
  const out = { ...p };
  for (const k of PARAM_KEYS) out[k] = Math.round(clamp(out[k]) * 10) / 10;
  return out;
}

/** 効果の全体倍率（14時代を通して値が張り付かないように） */
export const EFFECT_SCALE = 0.75;

/** 上限・下限に近づくほど変化が鈍る（伸びきった社会はそれ以上伸びにくい） */
function softDelta(current: number, delta: number): number {
  if (delta > 0) return delta * Math.min(1, (100 - current) / 45);
  return delta * Math.min(1, current / 45);
}

export function addEffects(p: Params, e: Effects, scale = 1): Params {
  const out = { ...p };
  for (const k of PARAM_KEYS) {
    if (e[k] === undefined) continue;
    out[k] += softDelta(out[k], (e[k] as number) * scale * EFFECT_SCALE);
  }
  return out;
}

export function diff(a: Params, b: Params): Effects {
  const out: Effects = {};
  for (const k of PARAM_KEYS) {
    const d = Math.round((b[k] - a[k]) * 10) / 10;
    if (d !== 0) out[k] = d;
  }
  return out;
}

/** 決定論的乱数（共有URLから同じ世界を再現するため） */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hashString(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
