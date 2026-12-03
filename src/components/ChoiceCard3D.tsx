import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'framer-motion';
import type { PointerEvent } from 'react';
import type { Choice, ChoiceKind } from '../engine/types';
import { SophonFrame } from './sophon/SophonFrame';

export const KIND_LABEL: Record<ChoiceKind, { no: string; name: string; tone: string }> = {
  canon: { no: '①', name: '正史ルート', tone: '史実の王道' },
  alt: { no: '②', name: '史実の別視点', tone: '少数派の声' },
  accel: { no: '③', name: 'パラレル（加速IF）', tone: '秩序・管理' },
  heresy: { no: '④', name: 'パラレル（異端IF）', tone: '生命の爆発・混沌' },
};

interface Props {
  choice: Choice;
  index: number;
  /** 現代編：正史ラベルと色分けを失う */
  unknown?: boolean;
  hint?: string;
  highlight?: boolean;
  onSelect: () => void;
}

/** ホバー/タッチで立体的に傾き、光が反射する選択オブジェクト */
export function ChoiceCard3D({ choice, index, unknown, hint, highlight, onSelect }: Props) {
  const mx = useMotionValue(0.5);
  const my = useMotionValue(0.5);
  const sx = useSpring(mx, { stiffness: 180, damping: 18 });
  const sy = useSpring(my, { stiffness: 180, damping: 18 });
  const rotateY = useTransform(sx, [0, 1], [-14, 14]);
  const rotateX = useTransform(sy, [0, 1], [12, -12]);
  const gx = useTransform(sx, (v) => `${v * 100}%`);
  const gy = useTransform(sy, (v) => `${v * 100}%`);
  const glare = useMotionTemplate`radial-gradient(circle at ${gx} ${gy}, rgba(255,255,255,0.35), rgba(255,255,255,0) 55%)`;

  const move = (e: PointerEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width);
    my.set((e.clientY - r.top) / r.height);
  };
  const leave = () => { mx.set(0.5); my.set(0.5); };
  const label = KIND_LABEL[choice.kind];

  return (
    <motion.div
      className="choice-wrap"
      initial={{ opacity: 0, y: 24, z: -120 }}
      animate={{ opacity: 1, y: 0, z: 0 }}
      transition={{ delay: 0.35 + index * 0.1, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
    >
      <motion.button
        type="button"
        className={`choice choice--${unknown ? 'unknown' : choice.kind} ${highlight ? 'is-highlight' : ''}`}
        style={{ rotateX, rotateY, transformPerspective: 900 }}
        onPointerMove={move}
        onPointerLeave={leave}
        onPointerCancel={leave}
        whileTap={{ scale: 0.97 }}
        onClick={onSelect}
      >
        <span className="choice__deco" aria-hidden="true" />
        <span className="choice__body has-sophon">
          <SophonFrame tone={unknown ? 'mono' : choice.kind} seed={choice.title} delay={0.3 + index * 0.12} />
          <span className="choice__label">
            {unknown ? (
              <><b>？</b>ラベルなし</>
            ) : (
              <><b>{label.no}</b>{label.name}<em>{label.tone}</em></>
            )}
          </span>
          <span className="choice__title">{choice.title}</span>
          <span className="choice__text">{choice.text}</span>
          {hint && <span className="choice__hint">{hint}</span>}
        </span>
        <motion.span className="choice__glare" style={{ background: glare }} aria-hidden="true" />
      </motion.button>
    </motion.div>
  );
}
