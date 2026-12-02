import type { Effects } from './params';

export type ChoiceKind = 'canon' | 'alt' | 'accel' | 'heresy';
export type EraGroup = 'cosmos' | 'life' | 'human';

export interface Choice {
  kind: ChoiceKind;
  title: string;
  text: string;
  /** 選んだ結果、あなたの世界で起きたこと */
  outcome: string;
  effects?: Effects;
}

export interface Era {
  id: string;
  group: EraGroup;
  epoch: string;
  title: string;
  subtitle: string;
  /** プレイヤーがこの時代で「誰」なのか */
  role: string;
  /** 画像未配置時のフォールバック背景 */
  gradient: string;
  accent: string;
  archive: { background: string; whatHappened: string; whyImportant: string } | null;
  /** 実際の歴史ではどうなったか（レポート用） */
  canonOutcome: string;
  /** ミクロ視点：暮らしの情景 */
  scene: string;
  voices: string[];
  speakers: string[];
  choices: [Choice, Choice, Choice, Choice];
  isPresent?: boolean;
  isFuture?: boolean;
}

export interface Policy {
  id: string;
  name: string;
  desc: string;
  group: EraGroup | 'any';
  tag: 'control' | 'presence' | 'growth' | 'nature' | 'chaos';
  effects: Effects;
  voice: string;
  icon: string;
}

export interface LifeLog {
  speaker: string;
  text: string;
  mood: 'calm' | 'tense' | 'joy' | 'void' | 'wild';
}
