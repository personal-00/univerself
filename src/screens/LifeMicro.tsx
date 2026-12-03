import { motion } from 'framer-motion';
import { ERAS } from '../data/eras';
import { KIND_LABEL } from '../components/ChoiceCard3D';
import { LifeFeed } from '../components/LifeFeed';
import { ParamHUD } from '../components/ParamHUD';
import { PolicyDeck } from '../components/PolicyDeck';
import { diff } from '../engine/params';
import { SophonFrame } from '../components/sophon/SophonFrame';
import type { EraSnapshot } from '../engine/simulate';

interface Props {
  snap: EraSnapshot;
  onCommit: (ids: string[]) => void;
  onNext: () => void;
}

/** 暮らし（ミクロ）：一人の住民の「今この瞬間」へ降りていく */
export function LifeMicro({ snap, onCommit, onNext }: Props) {
  const era = ERAS[snap.eraIndex];
  const choice = era.choices[snap.choiceIndex];
  const committed = !!snap.after;
  const params = snap.after ?? snap.afterChoice;
  const last = snap.eraIndex === ERAS.length - 1;
  return (
    <div className="micro">
      <div className="micro__top">
        <span className="micro__where">暮らしフェーズ ｜ {era.epoch} ・ {era.title}</span>
        <ParamHUD params={params} compact />
      </div>
      <motion.section className="micro__scene" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 1 }}>
        <p className="micro__scenetext">{era.scene}</p>
        <div className={`outcome outcome--${snap.kind} has-sophon`}>
          <SophonFrame seed={choice.title} tone={snap.kind} delay={0.5} />
          <span className="outcome__label">
            {era.isPresent ? 'あなたが選んだのは ── ' : ''}
            {KIND_LABEL[snap.kind].no} {KIND_LABEL[snap.kind].name}「{choice.title}」
          </span>
          <p>{choice.outcome}</p>
          {snap.events.filter((e) => e.type === 'explosion').map((e, i) => (
            <p key={i} className="outcome__event">✺ {e.text}</p>
          ))}
        </div>
      </motion.section>
      {!committed ? (
        <PolicyDeck group={era.group} onCommit={onCommit} />
      ) : (
        <>
          <LifeFeed logs={snap.logs ?? []} events={snap.events.filter((e) => e.type !== 'explosion')} delta={diff(snap.before, params)} />
          <motion.div className="micro__next" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 2.6 }}>
            <button className="btn btn--primary btn--big" onClick={onNext}>
              {last ? 'この世界線を振り返る' : `次の時代へ ── ${ERAS[snap.eraIndex + 1].title}`}
            </button>
          </motion.div>
        </>
      )}
    </div>
  );
}
