import { describe, expect, it } from 'vitest';
import { ERAS } from '../data/eras';
import { INITIAL_PARAMS } from './params';
import { applyBrainization, applyPolicies, currentParams, isExplosionUnlocked, replay } from './simulate';
import { decodeWorld, encodeWorld } from './share';
import { determineEnding, earnedBadges } from './report';

const all = (k: number) => ERAS.map(() => k);

describe('脳化社会のトレードオフ', () => {
  it('脳化度が閾値を超えると自然・躍動が下がる', () => {
    const base = { ...INITIAL_PARAMS, brain: 50 };
    const high = { ...INITIAL_PARAMS, brain: 90 };
    const a = applyBrainization(base);
    const b = applyBrainization(high);
    expect(b.nature).toBeLessThan(a.nature);
    expect(b.vitality).toBeLessThan(a.vitality);
  });
  it('幸福は逆U字：適度な秩序で上がり、過剰な管理で下がる', () => {
    const low = applyBrainization({ ...INITIAL_PARAMS, brain: 5 }).peace;
    const mid = applyBrainization({ ...INITIAL_PARAMS, brain: 40 }).peace;
    const over = applyBrainization({ ...INITIAL_PARAMS, brain: 98 }).peace;
    expect(mid).toBeGreaterThan(low);
    expect(over).toBeLessThan(low);
  });
  it('管理系ルールを重ねると脳化度が上がり、躍動が下がる', () => {
    const p = { ...INITIAL_PARAMS, brain: 55, vitality: 60 };
    const after = applyPolicies(p, ['h-surveil', 'h-schedule', 'h-optimize'], []);
    expect(after.brain).toBeGreaterThan(75);
    expect(after.vitality).toBeLessThan(p.vitality);
  });
  it('今ここ系ルールは低い幸福と躍動を下支えする', () => {
    const p = { ...INITIAL_PARAMS, peace: 20, vitality: 20 };
    const after = applyPolicies(p, ['h-sabbath', 'h-festival'], []);
    expect(after.peace).toBeGreaterThan(30);
    expect(after.vitality).toBeGreaterThan(30);
  });
});

describe('リプレイとエンディング', () => {
  const pols = ERAS.map((e) => (e.group === 'human' ? ['h-research', 'h-trade'] : e.group === 'life' ? ['l-spread', 'l-herd'] : ['c-fusion', 'c-gravity']));
  it('同じ入力からは同じ世界が再現される', () => {
    const a = replay({ seed: 42, choices: all(3), policies: pols });
    const b = replay({ seed: 42, choices: all(3), policies: pols });
    expect(a).toEqual(b);
  });
  it('正史ルートは「史実の延長線」系、加速ルートは脳化系エンディング', () => {
    const canon = replay({ seed: 1, choices: all(0), policies: pols });
    expect(['canon', 'brain-paradise', 'managed']).toContain(determineEnding(canon).id);
    expect(earnedBadges(canon)).toContain('canon-keeper');
    const accel = replay({ seed: 1, choices: all(2), policies: pols });
    expect(currentParams(accel).brain).toBeGreaterThanOrEqual(80);
    expect(['managed', 'brain-paradise']).toContain(determineEnding(accel).id);
  });
  it('異端を選び続けた世界だけが生命の爆発に到達しうる', () => {
    const presence = ERAS.map((e) => (e.group === 'human' ? ['h-festival', 'h-anarchy-art'] : e.group === 'life' ? ['l-mutation', 'l-rest'] : ['c-flux', 'c-light']));
    let found = false;
    for (let seed = 0; seed < 40 && !found; seed++) {
      const s = replay({ seed, choices: all(3), policies: presence });
      if (determineEnding(s).id === 'explosion') found = true;
    }
    expect(found).toBe(true);
    const safe = replay({ seed: 3, choices: all(0), policies: pols });
    expect(isExplosionUnlocked(safe)).toBe(false);
  });
});

describe('共有URL', () => {
  it('エンコード→デコードで往復一致する', () => {
    const run = { seed: 123456, choices: [0, 1, 2, 3, 0, 1], policies: [['c-flux', 'c-light'], ['c-fusion', 'c-dark', 'c-gravity'], [], ['l-rest', 'l-herd']] };
    expect(decodeWorld(encodeWorld(run))).toEqual(run);
  });
  it('壊れたコードは null', () => {
    expect(decodeWorld('garbage!!')).toBeNull();
  });
});
