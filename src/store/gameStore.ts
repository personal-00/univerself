import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { ERAS } from '../data/eras';
import { replay, worldlineId, isParallel, type RunInput } from '../engine/simulate';
import { determineEnding, earnedBadges } from '../engine/report';
import { encodeWorld } from '../engine/share';

export type Screen = 'title' | 'game' | 'timeline' | 'codex' | 'shared';
export type Phase = 'macro' | 'micro' | 'report';
export type Transition = 'fade' | 'depth' | 'shift' | 'descend' | 'ascend';

export interface Run extends RunInput {
  eraIndex: number;
  phase: Phase;
  startedAt: number;
}

export interface CodexEntry {
  id: string;
  endingId: string;
  endingName: string;
  code: string;
  parallel: boolean;
  date: number;
}

interface GameState {
  screen: Screen;
  run: Run | null;
  /** 史実年表：正史を選んで埋めた時代 */
  canonFilled: string[];
  /** 別視点を選んで記録した時代 */
  altFilled: string[];
  codex: CodexEntry[];
  badges: string[];
  /** 演出用（永続化しない） */
  transition: Transition;
  fx: { type: 'depth' | 'shift'; key: number; label?: string } | null;
  shared: RunInput | null;

  newRun: () => void;
  choose: (choiceIndex: number) => void;
  commitPolicies: (ids: string[]) => void;
  nextEra: () => void;
  goto: (screen: Screen) => void;
  openShared: (run: RunInput | null) => void;
  clearFx: () => void;
  resetAll: () => void;
}

const uniq = (arr: string[]) => Array.from(new Set(arr));

export const useGame = create<GameState>()(
  persist(
    (set, get) => ({
      screen: 'title',
      run: null,
      canonFilled: [],
      altFilled: [],
      codex: [],
      badges: [],
      transition: 'fade',
      fx: null,
      shared: null,

      newRun: () =>
        set({
          screen: 'game',
          transition: 'depth',
          fx: { type: 'depth', key: Date.now() },
          run: {
            seed: Math.floor(Math.random() * 2 ** 31),
            choices: [],
            policies: [],
            eraIndex: 0,
            phase: 'macro',
            startedAt: Date.now(),
          },
        }),

      choose: (ci) => {
        const run = get().run;
        if (!run || run.phase !== 'macro') return;
        const era = ERAS[run.eraIndex];
        const kind = era.choices[ci].kind;
        const choices = run.choices.slice(0, run.eraIndex);
        choices[run.eraIndex] = ci;
        const parallel = kind === 'accel' || kind === 'heresy';
        set((s) => ({
          run: { ...run, choices, policies: run.policies.slice(0, run.eraIndex), phase: 'micro' },
          transition: parallel ? 'shift' : 'descend',
          fx: parallel
            ? { type: 'shift', key: Date.now(), label: `世界線 Δ-${worldlineId(choices)}` }
            : null,
          canonFilled: kind === 'canon' && !era.isPresent ? uniq([...s.canonFilled, era.id]) : s.canonFilled,
          altFilled: kind === 'alt' && !era.isPresent ? uniq([...s.altFilled, era.id]) : s.altFilled,
        }));
      },

      commitPolicies: (ids) => {
        const run = get().run;
        if (!run) return;
        const policies = run.policies.slice(0, run.eraIndex);
        policies[run.eraIndex] = ids;
        set({ run: { ...run, policies } });
      },

      nextEra: () => {
        const run = get().run;
        if (!run) return;
        if (run.eraIndex >= ERAS.length - 1) {
          const snaps = replay(run);
          const ending = determineEnding(snaps);
          const entry: CodexEntry = {
            id: worldlineId(run.choices),
            endingId: ending.id,
            endingName: ending.name,
            code: encodeWorld(run),
            parallel: isParallel(snaps),
            date: Date.now(),
          };
          set((s) => ({
            run: { ...run, phase: 'report' },
            transition: 'ascend',
            codex: [entry, ...s.codex.filter((c) => c.id !== entry.id)].slice(0, 60),
            badges: uniq([...s.badges, ...earnedBadges(snaps)]),
          }));
          return;
        }
        set({
          run: { ...run, eraIndex: run.eraIndex + 1, phase: 'macro' },
          transition: 'depth',
          fx: { type: 'depth', key: Date.now() },
        });
      },

      goto: (screen) => set({ screen, transition: 'fade' }),
      openShared: (shared) => set({ shared, screen: shared ? 'shared' : 'title', transition: 'fade' }),
      clearFx: () => set({ fx: null }),
      resetAll: () => set({ run: null, canonFilled: [], altFilled: [], codex: [], badges: [], screen: 'title' }),
    }),
    {
      name: 'univerself:v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        screen: s.screen === 'shared' ? 'title' : s.screen,
        run: s.run,
        canonFilled: s.canonFilled,
        altFilled: s.altFilled,
        codex: s.codex,
        badges: s.badges,
      }),
    },
  ),
);
