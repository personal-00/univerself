import { ERAS } from '../data/eras';
import { POLICY_MAP } from '../data/policies';
import {
  INITIAL_PARAMS, addEffects, clamp, clampParams, diff, hashString, mulberry32,
  type Effects, type Params,
} from './params';
import type { ChoiceKind, LifeLog } from './types';
import { generateLifeLogs } from './lifeLog';

/** 脳化度がこの値を超えると、自然・身体性と生命の躍動が削られ始める */
export const BRAIN_THRESHOLD = 60;
/** この値を超えると「秩序は完璧だが無気力」— 幸福も下がる（逆U字） */
export const BRAIN_APATHY = 80;

export const KIND_BASE: Record<ChoiceKind, Effects> = {
  canon: { tech: 7, peace: 2, population: 5, brain: 3, nature: -2 },
  alt: { nature: 5, peace: 4, vitality: 3, tech: 1, presence: 4 },
  accel: { tech: 14, brain: 11, nature: -8, population: 6, vitality: -3, presence: -3 },
  heresy: { vitality: 12, nature: 6, tech: -4, peace: -2, brain: -6, presence: 5 },
};

export interface EraEvent {
  type: 'explosion' | 'apathy' | 'brain-erosion' | 'presence-recovery';
  text: string;
}

export interface EraSnapshot {
  eraIndex: number;
  choiceIndex: number;
  kind: ChoiceKind;
  before: Params;
  afterChoice: Params;
  /** ポリシーを確定した後（未確定なら undefined） */
  after?: Params;
  policies?: string[];
  logs?: LifeLog[];
  events: EraEvent[];
}

export interface RunInput {
  seed: number;
  choices: number[];
  policies: string[][];
}

/**
 * 脳化社会のジレンマ：管理・合理化が進むほど、自然と生命力が静かに削られる。
 * ルールで完璧に管理しすぎると、幸福すら失われる。
 */
export function applyBrainization(p: Params, events?: EraEvent[]): Params {
  const out = { ...p };
  const over = Math.max(0, out.brain - BRAIN_THRESHOLD);
  if (over > 0) {
    out.nature -= over * 0.12;
    out.vitality -= over * 0.18;
    out.presence -= over * 0.1;
    if (events && over > 8) events.push({ type: 'brain-erosion', text: '整いすぎた世界で、身体の感覚が少しずつ薄れていく。' });
  } else if (out.brain >= 25) {
    // 適度な秩序は平穏をもたらす
    out.peace += 1;
  }
  if (out.brain > BRAIN_APATHY) {
    out.peace -= (out.brain - BRAIN_APATHY) * 0.35;
    if (events) events.push({ type: 'apathy', text: '秩序は完璧。けれど誰も、明日を楽しみにしていない。' });
  }
  return out;
}

export function applyChoice(p: Params, kind: ChoiceKind, effects: Effects | undefined, rng: () => number, events: EraEvent[]): Params {
  const e: Effects = { ...KIND_BASE[kind], ...(effects ?? {}) };
  let out = { ...p };
  if (kind === 'heresy') {
    // 生命の爆発：期待値は控えめ、分散は大きい。予定調和を壊す選択
    const swing = 0.3 + rng() * 1.7;
    out = addEffects(out, e, swing);
    out.peace += (rng() - 0.5) * 16;
    if (out.vitality > 55 && rng() < 0.35) {
      out.vitality += 14;
      out.peace -= 8;
      out.tech += (rng() - 0.3) * 14;
      events.push({ type: 'explosion', text: '予定調和が砕け、誰も見たことのない何かが芽吹いた。' });
    }
  } else {
    out = addEffects(out, e);
  }
  // 技術の伸びは、そのまま脳化（合理化）を押し上げる
  const techGain = Math.max(0, out.tech - p.tech);
  out.brain += techGain * 0.2;
  // 人口・生命は、技術・平穏・自然に支えられる
  out.population += (out.tech + out.peace + out.nature) / 75 - 1.2;
  return clampParams(applyBrainization(out, events));
}

export function applyPolicies(p: Params, ids: string[], events: EraEvent[]): Params {
  let out = { ...p };
  let presenceCount = 0;
  for (const id of ids) {
    const pol = POLICY_MAP[id];
    if (!pol) continue;
    out = addEffects(out, pol.effects);
    if (pol.tag === 'presence') presenceCount++;
  }
  // 「今ここ」を大切にするルール：数値の発展は小さいが、幸福と躍動を下支えする
  if (presenceCount > 0) {
    const pull = 0.18 * presenceCount;
    let recovered = false;
    for (const k of ['peace', 'vitality'] as const) {
      if (out[k] < 60) {
        out[k] += (60 - out[k]) * pull;
        recovered = true;
      }
    }
    if (recovered) events.push({ type: 'presence-recovery', text: '数字にならない豊かさが、暮らしの底を支えている。' });
  }
  return clampParams(applyBrainization(out));
}

export function eraRng(seed: number, eraIndex: number, salt: string) {
  return mulberry32(seed ^ hashString(`${eraIndex}:${salt}`));
}

/** 選択履歴から世界を決定論的に再構築する */
export function replay(input: RunInput): EraSnapshot[] {
  const snaps: EraSnapshot[] = [];
  let p = { ...INITIAL_PARAMS };
  input.choices.forEach((ci, i) => {
    const era = ERAS[i];
    if (!era) return;
    const choice = era.choices[ci];
    const events: EraEvent[] = [];
    const before = p;
    const afterChoice = applyChoice(p, choice.kind, choice.effects, eraRng(input.seed, i, 'choice'), events);
    const snap: EraSnapshot = { eraIndex: i, choiceIndex: ci, kind: choice.kind, before, afterChoice, events };
    p = afterChoice;
    const pols = input.policies[i];
    if (pols) {
      const after = applyPolicies(p, pols, events);
      snap.after = after;
      snap.policies = pols;
      snap.logs = generateLifeLogs(era, after, pols, choice.kind, eraRng(input.seed, i, 'log'));
      p = after;
    }
    snaps.push(snap);
  });
  return snaps;
}

export function currentParams(snaps: EraSnapshot[]): Params {
  const last = snaps[snaps.length - 1];
  if (!last) return { ...INITIAL_PARAMS };
  return last.after ?? last.afterChoice;
}

export function countKinds(snaps: EraSnapshot[]): Record<ChoiceKind, number> {
  const c: Record<ChoiceKind, number> = { canon: 0, alt: 0, accel: 0, heresy: 0 };
  snaps.forEach((s) => c[s.kind]++);
  return c;
}

/** 生命の爆発：異端を恐れず選び続け、躍動を保った者だけに開く転換点 */
export function isExplosionUnlocked(snaps: EraSnapshot[]): boolean {
  const c = countKinds(snaps);
  return c.heresy >= 3 && currentParams(snaps).vitality >= 60;
}

export function isParallel(snaps: EraSnapshot[]): boolean {
  return snaps.some((s) => s.kind === 'accel' || s.kind === 'heresy');
}

export function worldlineId(choices: number[]): string {
  const h = hashString(choices.join(''));
  return h.toString(16).toUpperCase().padStart(8, '0').slice(0, 6);
}

export { clamp, diff };
