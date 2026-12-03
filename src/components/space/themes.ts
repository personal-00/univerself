/** 時代ごとの3D空間のテーマカラー（a = 幾何学・粒子、b = 光のリング） */
export interface SpaceTheme { a: string; b: string }

export const SPACE_THEMES: Record<string, SpaceTheme> = {
  title: { a: '#b9a7ff', b: '#e8dcff' },
  'big-bang': { a: '#fff4d6', b: '#e8c77a' }, // 白金
  stars: { a: '#9fc4ff', b: '#ffffff' },
  earth: { a: '#ff9a5a', b: '#7fc8ff' },
  'life-origin': { a: '#4fe0c8', b: '#9bffe6' }, // 青緑
  cambrian: { a: '#3ad6ff', b: '#a6fff0' },
  dinosaurs: { a: '#e9a24a', b: '#ffdca0' },
  humans: { a: '#ffb070', b: '#ffe2b0' },
  agriculture: { a: '#e8d27a', b: '#b8e08a' },
  civilization: { a: '#e0b060', b: '#fff0c8' },
  science: { a: '#a8d0ff', b: '#f5e1a4' },
  industrial: { a: '#c9cfd6', b: '#ff8a4a' },
  twentieth: { a: '#ff7a6a', b: '#f0f0ff' },
  present: { a: '#e6e6e6', b: '#a8a8a8' }, // 無彩色
  future: { a: '#b48cff', b: '#ffd27a' }, // 紫金
};

export const themeOf = (id: string): SpaceTheme => SPACE_THEMES[id] ?? SPACE_THEMES.title;
