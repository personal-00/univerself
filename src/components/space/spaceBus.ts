import type { SpaceController } from './createSpace';
import { themeOf } from './themes';

let ctrl: SpaceController | null = null;

/** 3D空間への命令窓口（空間がまだ読み込み中なら何もしない） */
export const space = {
  attach(c: SpaceController) { ctrl = c; },
  detach(c: SpaceController) { if (ctrl === c) ctrl = null; },
  warp(themeId: string) { ctrl?.warp(themeOf(themeId)); },
  surge() { ctrl?.surge(); },
};
