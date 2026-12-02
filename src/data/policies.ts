import type { EraGroup, Policy } from '../engine/types';

/**
 * ポリシーカード（独自ルール）。tag:
 *  control  … 秩序・管理（脳化度↑、効率↑、自然・躍動↓）
 *  presence … 今ここ（数値の伸びは小さいが、幸福と躍動を下支え）
 *  growth   … 発展
 *  nature   … 自然・身体性
 *  chaos    … 予定調和の破壊（リスクと躍動）
 */
export const POLICIES: Policy[] = [
  // ---- 宇宙の法則 ----
  { id: 'c-gravity', group: 'cosmos', tag: 'control', icon: '◎', name: '重力の規律', desc: 'すべてを中心へ引き寄せ、秩序だった構造をつくる。', effects: { tech: 6, brain: 8, vitality: -3 }, voice: 'みんな同じ中心を回っている。迷う余地はない。' },
  { id: 'c-flux', group: 'cosmos', tag: 'chaos', icon: '≈', name: 'ゆらぎの許容', desc: '偶然のムラを消さずに残す。', effects: { vitality: 8, peace: -3, brain: -4 }, voice: '小さな偏りが、思いがけない渦を生んだ。' },
  { id: 'c-light', group: 'cosmos', tag: 'presence', icon: '☼', name: '光の今', desc: '遠くへ届くことより、いまここを照らすことを優先する。', effects: { presence: 8, peace: 3 }, voice: 'この光はいま、ここにしかない。' },
  { id: 'c-fusion', group: 'cosmos', tag: 'growth', icon: '✹', name: '元素の鍛造', desc: '核融合でより重く複雑な元素をつくる。', effects: { tech: 7, population: 4 }, voice: '炭素ができた。いつか誰かの体になるかもしれない。' },
  { id: 'c-dark', group: 'cosmos', tag: 'nature', icon: '◐', name: '闇との共存', desc: '見えないダークマターの流れに逆らわない。', effects: { nature: 7, peace: 2, brain: -3 }, voice: '見えない流れに身をまかせると、不思議と落ち着く。' },
  // ---- 生命のルール ----
  { id: 'l-herd', group: 'life', tag: 'control', icon: '▦', name: '群れの統制', desc: '全員が同じ方向に動き、はぐれ者を許さない。', effects: { peace: 4, brain: 9, vitality: -4 }, voice: '群れの真ん中にいれば安全だ。考える必要もない。' },
  { id: 'l-mutation', group: 'life', tag: 'chaos', icon: '✶', name: '変異の祝福', desc: '突然変異を排除せず、むしろ歓迎する。', effects: { vitality: 10, peace: -4, population: -2 }, voice: '変わった子が生まれた。案外、こいつが生き残るかもしれない。' },
  { id: 'l-symbiosis', group: 'life', tag: 'nature', icon: '❀', name: '共生の掟', desc: '他の種と資源を分け合う。', effects: { nature: 8, peace: 4 }, voice: '小さな虫たちが背中を掃除してくれる。お礼に、少し餌を分ける。' },
  { id: 'l-rest', group: 'life', tag: 'presence', icon: '☾', name: '日だまりの休息', desc: '餌を探すより、休むことを大切にする。', effects: { presence: 9, peace: 3, population: -1 }, voice: '日だまりで眠る。今日はそれでいい。' },
  { id: 'l-spread', group: 'life', tag: 'growth', icon: '⇶', name: '縄張りの拡大', desc: '新しい土地へ、どんどん広がる。', effects: { population: 8, tech: 3, nature: -4 }, voice: '新しい谷を見つけた。ここも私たちの場所だ。' },
  // ---- 人間社会のルール ----
  { id: 'h-surveil', group: 'human', tag: 'control', icon: '◉', name: '全員の見守り制度', desc: '住民の行動を記録し、犯罪を未然に防ぐ。', effects: { peace: 6, brain: 14, presence: -6, vitality: -4 }, voice: 'どこにいても見守られている。安心だけど、独り言も言えない。' },
  { id: 'h-schedule', group: 'human', tag: 'control', icon: '⌚', name: '標準時間割', desc: '起床から就寝まで、社会全体の時間割を統一する。', effects: { tech: 6, brain: 12, presence: -5 }, voice: '7時起床、8時出発、12時昼食。今日も時間割どおり。' },
  { id: 'h-optimize', group: 'human', tag: 'control', icon: '⚙', name: '最適化評議会', desc: '計算で導いた「最適解」を社会の方針とする。', effects: { tech: 8, peace: 3, brain: 15, nature: -4 }, voice: '会議はなくなった。答えはもう計算されている。' },
  { id: 'h-sabbath', group: 'human', tag: 'presence', icon: '☕', name: '安息日', desc: '週に一度、何も生産しない日をつくる。', effects: { presence: 10, peace: 4, tech: -2 }, voice: '今日は安息日。何もしない一日が、やけに長く豊かに感じる。' },
  { id: 'h-festival', group: 'human', tag: 'presence', icon: '🏮', name: '季節の祭り', desc: '季節の変わり目ごとに、皆で祝う。', effects: { presence: 8, vitality: 6, peace: 2 }, voice: '祭りの太鼓が鳴っている。去年の喧嘩相手とも、今夜は肩を組んだ。' },
  { id: 'h-craft', group: 'human', tag: 'presence', icon: '✋', name: '手仕事の保護', desc: '機械化せず、手でつくる仕事を守る。', effects: { presence: 9, nature: 3, tech: -3 }, voice: '器を削る手の感触。これは誰にも代われない。' },
  { id: 'h-commons', group: 'human', tag: 'nature', icon: '🌳', name: '森のコモンズ', desc: '森と川を共有財とし、誰も独占できない。', effects: { nature: 10, peace: 3, tech: -2 }, voice: '森は誰のものでもない。だから、みんなで手入れする。' },
  { id: 'h-barefoot', group: 'human', tag: 'nature', icon: '👣', name: '裸足の日', desc: '月に一度、靴を脱いで土の上を歩く。', effects: { nature: 6, presence: 6, brain: -5 }, voice: '久しぶりに裸足で土を踏んだ。足の裏が、世界を思い出した。' },
  { id: 'h-research', group: 'human', tag: 'growth', icon: '⚗', name: '研究への投資', desc: '知識と技術の探求に資源を集中させる。', effects: { tech: 10, population: 2, brain: 4 }, voice: '新しい発見のニュースが、今週もまた届いた。' },
  { id: 'h-trade', group: 'human', tag: 'growth', icon: '⇄', name: '自由交易', desc: '遠くの土地とも、自由にものと知識を交換する。', effects: { tech: 6, population: 5, peace: 2, nature: -3 }, voice: '市場に、見たこともない果物が並んでいた。' },
  { id: 'h-welfare', group: 'human', tag: 'growth', icon: '♡', name: '分かち合いの制度', desc: '富を再分配し、誰も取り残さない。', effects: { peace: 8, population: 3, tech: 1 }, voice: '病気で働けなかった月も、なんとか暮らせた。' },
  { id: 'h-wildcard', group: 'human', tag: 'chaos', icon: '🎲', name: '抽選議会', desc: '政治家を選挙でなくくじ引きで選ぶ。', effects: { vitality: 8, peace: -2, brain: -8 }, voice: '隣のパン屋のおじさんが、今年の議員になった。' },
  { id: 'h-anarchy-art', group: 'human', tag: 'chaos', icon: '✺', name: '予定調和禁止令', desc: '前例どおりの計画を禁じ、毎年何かを壊して作り直す。', effects: { vitality: 12, peace: -5, tech: 2, brain: -6 }, voice: '去年の広場がもうない。今年は巨大な迷路になっていた。' },
  { id: 'h-nomad', group: 'human', tag: 'chaos', icon: '⛺', name: '移動の自由', desc: '定住を義務づけず、誰でも好きな土地へ移れる。', effects: { vitality: 7, nature: 4, population: -2, brain: -4 }, voice: '次の春には、海の見える町に移ろうと思う。' },
];

export const POLICY_MAP: Record<string, Policy> = Object.fromEntries(POLICIES.map((p) => [p.id, p]));

export function policiesFor(group: EraGroup): Policy[] {
  return POLICIES.filter((p) => p.group === group || p.group === 'any');
}

export const MIN_POLICIES = 2;
export const MAX_POLICIES = 3;
