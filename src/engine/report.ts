import { ERAS } from '../data/eras';
import { countKinds, currentParams, isExplosionUnlocked, type EraSnapshot } from './simulate';

export interface Ending {
  id: string;
  name: string;
  text: string;
}

export function determineEnding(snaps: EraSnapshot[]): Ending {
  const p = currentParams(snaps);
  const c = countKinds(snaps);
  if (isExplosionUnlocked(snaps) && snaps.length >= ERAS.length && snaps[snaps.length - 1].kind === 'heresy') {
    return { id: 'explosion', name: '生命爆発の世界線', text: '予定調和を何度も壊し、矛盾を抱えたまま未知へ跳び続けた。この世界は不安定で、危うく、そして誰よりも生きている。' };
  }
  if (p.brain >= 80) {
    return p.nature < 35
      ? { id: 'managed', name: '完全管理都市', text: 'すべてが合理化され、計画どおりに動く世界。秩序は完璧だが、土の匂いと生命の手触りは記憶の中にしかない。' }
      : { id: 'brain-paradise', name: '脳化の楽園', text: '高度な秩序と技術が人々を守っている。ただ、その快適さの外側に、何かを置き忘れてきた気配がある。' };
  }
  if (c.canon >= ERAS.length - 3) {
    return { id: 'canon', name: '史実の延長線', text: 'あなたは実際の歴史をなぞり、その重みを一つひとつ確かめてきた。この先の未来は、私たちの現実と地続きだ。' };
  }
  if (p.nature >= 65 && p.peace >= 55) {
    return { id: 'symbiosis', name: '共生の里', text: '速さより巡りを、効率より手触りを選んだ世界。技術は控えめだが、人々は季節とともに生きている。' };
  }
  if (p.presence >= 65) {
    return { id: 'presence', name: '今ここの世界', text: '大きな物語より、一日一日の実感を大切にした世界。歴史の教科書には載らないが、確かに豊かだ。' };
  }
  return { id: 'flux', name: '揺らぎの世界線', text: '秩序と混沌、進歩と回帰のあいだで揺れ続けた世界。どこにも定まらないことが、この世界の個性になった。' };
}

export interface ReportRow {
  eraTitle: string;
  epoch: string;
  canon: string;
  yours: string;
  kind: EraSnapshot['kind'];
}

export function buildReportRows(snaps: EraSnapshot[]): ReportRow[] {
  return snaps.map((s) => {
    const era = ERAS[s.eraIndex];
    return { eraTitle: era.title, epoch: era.epoch, canon: era.canonOutcome, yours: era.choices[s.choiceIndex].outcome, kind: s.kind };
  });
}

/** 実感スコア：数値的な発展とは別に「今を生きる手触り」を評価する */
export function presenceScore(snaps: EraSnapshot[]): number {
  const p = currentParams(snaps);
  return Math.round(p.presence * 0.5 + p.peace * 0.2 + p.vitality * 0.2 + (100 - p.brain) * 0.1);
}

export const BADGES: Record<string, { name: string; desc: string; icon: string }> = {
  'first-step': { name: 'はじまりの観測者', desc: '宇宙の旅を最後まで歩いた', icon: '✦' },
  'canon-keeper': { name: '正史の継承者', desc: 'すべての時代で史実を選んだ', icon: '📜' },
  'other-voice': { name: '別視点の証人', desc: '史実の別視点を3回以上選んだ', icon: '🕯' },
  'parallel': { name: '世界線の旅人', desc: 'パラレルワールドに到達した', icon: '⟁' },
  'explosion': { name: '生命の爆発', desc: '予定調和を壊し、未知へ跳び続けた', icon: '✺' },
  'brain-paradise': { name: '脳化の頂点', desc: '脳化度が80を超えた世界を作った', icon: '◈' },
  'here-now': { name: '今ここに生きる', desc: '実感スコア70以上で旅を終えた', icon: '☼' },
  'gaia': { name: 'ガイアの友', desc: '自然・身体性を70以上に保った', icon: '❀' },
};

export function earnedBadges(snaps: EraSnapshot[]): string[] {
  const c = countKinds(snaps);
  const p = currentParams(snaps);
  const out = ['first-step'];
  if (c.canon === snaps.length) out.push('canon-keeper');
  if (c.alt >= 3) out.push('other-voice');
  if (c.accel + c.heresy > 0) out.push('parallel');
  if (determineEnding(snaps).id === 'explosion') out.push('explosion');
  if (p.brain >= 80) out.push('brain-paradise');
  if (presenceScore(snaps) >= 70) out.push('here-now');
  if (p.nature >= 70) out.push('gaia');
  return out;
}
