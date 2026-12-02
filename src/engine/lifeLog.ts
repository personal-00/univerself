import { POLICY_MAP } from '../data/policies';
import type { Params } from './params';
import type { ChoiceKind, Era, LifeLog } from './types';

type Band = { test: (p: Params) => boolean; mood: LifeLog['mood']; lines: Record<Era['group'], string[]> };

/** パラメータの状態が、暮らしの手触りとして滲み出る */
const BANDS: Band[] = [
  {
    test: (p) => p.brain >= 75,
    mood: 'void',
    lines: {
      cosmos: ['すべての粒子が同じ軌道を回っている。美しいが、何も起きない。'],
      life: ['群れの動きは完璧に揃っている。はぐれる個体は、もういない。'],
      human: ['予定表どおりに一日が終わった。何を感じたかは、思い出せない。', '効率は過去最高。なのに、窓の外の季節に気づかなかった。'],
    },
  },
  {
    test: (p) => p.nature <= 30,
    mood: 'tense',
    lines: {
      cosmos: ['冷たく、乾いた空間がどこまでも続いている。'],
      life: ['餌場が減った。仲間の数も、少しずつ。'],
      human: ['土に触ったのはいつだったろう。靴の裏しか地面を知らない。', '川の匂いがしない街で、子どもが「森」を検索していた。'],
    },
  },
  {
    test: (p) => p.vitality >= 70,
    mood: 'wild',
    lines: {
      cosmos: ['どこもかしこも沸き立っている。次に何が生まれるか、誰にも分からない。'],
      life: ['新しい形の生き物が、昨日も今日も現れる。世界が実験場みたいだ。'],
      human: ['広場で誰かが歌い出し、気づけば街中が踊っていた。理由は誰も知らない。', '失敗した。でも、こんなに生きている感じがしたのは初めてだ。'],
    },
  },
  {
    test: (p) => p.peace >= 70,
    mood: 'joy',
    lines: {
      cosmos: ['穏やかな光が、ゆっくりと満ちていく。'],
      life: ['日だまりで、群れがまどろんでいる。'],
      human: ['夕飯の匂いが路地に満ちている。今日も無事に終わった。', '隣の家の笑い声が、壁越しに聞こえてくる。'],
    },
  },
  {
    test: (p) => p.peace <= 30,
    mood: 'tense',
    lines: {
      cosmos: ['衝突と崩壊が、あちこちで続いている。'],
      life: ['捕食者の影が近い。眠るときも片目を開けている。'],
      human: ['夜道が怖い。誰を信じていいのか分からない。', 'ニュースを見るのをやめた。明日のことは考えないようにしている。'],
    },
  },
  {
    test: (p) => p.presence >= 65,
    mood: 'calm',
    lines: {
      cosmos: ['いまこの瞬間の光だけが、確かにここにある。'],
      life: ['風が毛並みを撫でる。それだけで十分だった。'],
      human: ['湯気の立つお茶を両手で包む。この温かさは、どこにも記録されない。', '何もしない午後。雲が形を変えるのを、ただ見ていた。'],
    },
  },
  {
    test: (p) => p.tech >= 70 && p.brain < 75,
    mood: 'joy',
    lines: {
      cosmos: ['構造が次々と組み上がっていく。宇宙が設計図を描いているようだ。'],
      life: ['新しい器官を手に入れた。見える世界が一気に広がる。'],
      human: ['新しい道具のおかげで、昨日できなかったことが今日できる。', '遠く離れた友と、今夜も顔を見て話せた。'],
    },
  },
];

const KIND_LINES: Record<ChoiceKind, string> = {
  canon: 'みんなが進む道を、私も歩いている。',
  alt: '少数派だと笑われても、私はこっち側に立つ。',
  accel: '変化が速すぎて、昨日の常識がもう古い。',
  heresy: '誰も見たことのない方へ、世界が舵を切った。',
};

function pick<T>(arr: T[], rng: () => number): T {
  return arr[Math.floor(rng() * arr.length)];
}

export function generateLifeLogs(era: Era, p: Params, policyIds: string[], kind: ChoiceKind, rng: () => number): LifeLog[] {
  const logs: LifeLog[] = [];
  const speakers = [...era.speakers];
  const who = () => {
    if (speakers.length === 0) return pick(era.speakers, rng);
    return speakers.splice(Math.floor(rng() * speakers.length), 1)[0];
  };
  const voices = [...era.voices];
  const v1 = voices.splice(Math.floor(rng() * voices.length), 1)[0];
  logs.push({ speaker: who(), text: v1, mood: 'calm' });

  for (const id of policyIds) {
    const pol = POLICY_MAP[id];
    if (!pol) continue;
    const mood: LifeLog['mood'] = pol.tag === 'control' ? 'void' : pol.tag === 'chaos' ? 'wild' : pol.tag === 'presence' ? 'calm' : 'joy';
    logs.push({ speaker: who(), text: pol.voice, mood });
  }

  const bands = BANDS.filter((b) => b.test(p));
  bands.slice(0, 2).forEach((b) => logs.push({ speaker: who(), text: pick(b.lines[era.group], rng), mood: b.mood }));

  if (era.group === 'human') logs.push({ speaker: who(), text: KIND_LINES[kind], mood: kind === 'heresy' ? 'wild' : 'calm' });
  if (voices.length) logs.push({ speaker: who(), text: pick(voices, rng), mood: 'calm' });
  return logs.slice(0, 6);
}
