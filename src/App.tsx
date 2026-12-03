import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { useMemo } from 'react';
import { ERAS } from './data/eras';
import { EraBackground } from './components/EraBackground';
import { ParticleCanvas } from './components/ParticleCanvas';
import { ReportView } from './components/ReportView';
import { FxOverlay } from './components/transitions/FxOverlay';
import { sampleSophonPoints } from './components/transitions/sampleSophon';
import { TesseractLayers } from './components/tesseract/TesseractLayers';
import { SpaceBackground } from './components/space/SpaceBackground';
import { space } from './components/space/spaceBus';
import { stageVariants } from './components/transitions/variants';
import { INITIAL_PARAMS } from './engine/params';
import { currentParams, isExplosionUnlocked, replay } from './engine/simulate';
import { Codex } from './screens/Codex';
import { EraMacro } from './screens/EraMacro';
import { LifeMicro } from './screens/LifeMicro';
import { SharedView } from './screens/SharedView';
import { Timeline } from './screens/Timeline';
import { Title } from './screens/Title';
import { useGame } from './store/gameStore';

const TITLE_BG = 'radial-gradient(circle at 50% 50%, #2b1f5c 0%, #120c2e 35%, #05030d 75%)';

export default function App() {
  const g = useGame();
  const { screen, run, shared, transition, fx } = g;
  const reduce = useReducedMotion();
  // 色即是空：粒子へ解けている最中（次の時代のステージが現れるまで）
  const dissolving = fx?.type === 'void' && run?.phase === 'micro';
  const onNext = () => {
    space.surge();
    g.dissolveToNext(reduce ? [] : sampleSophonPoints(document.querySelector('.stage')), !!reduce);
  };
  const lastEra = ERAS.length - 1;
  // 選んだ瞬間、3D空間は次の時代のテーマカラーへワープする
  const onChoose = (i: number) => {
    if (!run) return;
    space.warp(ERAS[Math.min(run.eraIndex + 1, lastEra)].id);
    g.choose(i);
  };

  const snaps = useMemo(() => (run ? replay(run) : []), [run]);
  const sharedSnaps = useMemo(() => (shared ? replay(shared) : []), [shared]);
  const activeSnaps = screen === 'shared' ? sharedSnaps : screen === 'game' ? snaps : [];
  const params = activeSnaps.length ? currentParams(activeSnaps) : INITIAL_PARAMS;

  const inGame = screen === 'game' && run;
  const bgEra =
    screen === 'shared' ? ERAS[Math.max(0, sharedSnaps.length - 1)]
    : inGame ? ERAS[Math.min(run.eraIndex, ERAS.length - 1)]
    : null;
  const mono = !!(inGame && bgEra?.isPresent && run.phase === 'macro');
  // 3D空間の色：俯瞰ではその時代、選んだ後は次の時代の色
  const spaceTheme =
    screen === 'shared' ? ERAS[Math.max(0, sharedSnaps.length - 1)].id
    : inGame ? ERAS[run.phase === 'macro' ? run.eraIndex : Math.min(run.eraIndex + 1, lastEra)].id
    : 'title';

  let key: string = screen;
  let content: React.ReactNode = null;
  if (screen === 'title') content = <Title />;
  else if (screen === 'timeline') content = <Timeline />;
  else if (screen === 'codex') content = <Codex />;
  else if (screen === 'shared' && shared) content = <SharedView run={shared} />;
  else if (inGame) {
    key = `${run.eraIndex}-${run.phase}`;
    if (run.phase === 'macro') {
      content = <EraMacro eraIndex={run.eraIndex} params={params} explosion={isExplosionUnlocked(snaps)} onChoose={onChoose} />;
    } else if (run.phase === 'micro' && snaps[run.eraIndex]) {
      content = <LifeMicro snap={snaps[run.eraIndex]} onCommit={g.commitPolicies} onNext={onNext} />;
    } else {
      content = (
        <div className="shared">
          <ReportView run={run} snaps={snaps} />
          <div className="report__actions">
            <button className="btn btn--primary" onClick={g.newRun}>別の世界線を生きる</button>
            <button className="btn btn--ghost" onClick={() => g.goto('codex')}>パラレル図鑑</button>
            <button className="btn btn--ghost" onClick={() => g.goto('timeline')}>史実年表</button>
          </div>
        </div>
      );
    }
  } else content = <Title />;

  return (
    <MotionConfig reducedMotion="user">
      <div className={`app ${mono ? 'is-mono' : ''} ${inGame && run.phase === 'micro' ? 'is-micro' : ''}`}>
        <EraBackground id={bgEra?.id ?? 'title'} gradient={bgEra?.gradient ?? TITLE_BG} mono={mono} />
        <SpaceBackground
          themeId={spaceTheme}
          order={screen === 'title' ? 0.05 : params.brain / 100}
          chaos={screen === 'title' ? 0.55 : params.vitality / 100}
          fallback={
            <ParticleCanvas
              order={screen === 'title' ? 0.05 : params.brain / 100}
              chaos={screen === 'title' ? 0.55 : params.vitality / 100}
              color={bgEra?.accent ?? '#c9b8ff'}
              mono={mono}
            />
          }
        />
        <TesseractLayers
          eraIndex={inGame ? run.eraIndex : screen === 'shared' ? sharedSnaps.length - 1 : -1}
          mono={mono}
          collapseKey={fx?.type === 'void' ? fx.key : undefined}
        />
        {inGame && run.phase !== 'report' && (
          <button className="home-btn" onClick={() => g.goto('title')} aria-label="タイトルへ">UNIVERSELF</button>
        )}
        <main className="viewport">
          <AnimatePresence mode="wait" custom={transition} initial={false}>
            <motion.div
              key={key}
              className={`stage ${dissolving ? 'is-dissolving' : ''}`}
              custom={transition}
              variants={stageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              onAnimationStart={(def) => { if (def === 'animate') window.scrollTo({ top: 0 }); }}
            >
              {content}
            </motion.div>
          </AnimatePresence>
        </main>
        <FxOverlay color={bgEra?.accent ?? '#ffffff'} />
      </div>
    </MotionConfig>
  );
}
