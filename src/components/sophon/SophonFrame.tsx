import { motion, useReducedMotion } from 'framer-motion';
import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Mandala } from './Mandala';
import { bracketPath, framePath, makeCircuit } from './circuit';

export type SophonTone = 'canon' | 'alt' | 'accel' | 'heresy' | 'neutral' | 'mono' | 'warm';

interface Props {
  tone?: SophonTone;
  /** 回路の形を決める文字列（同じ seed なら同じ回路） */
  seed: string;
  /** 展開を始めるまでの秒数 */
  delay?: number;
  mandala?: boolean;
  /** 回路の密度 */
  density?: number;
}

const ease = [0.22, 1, 0.36, 1] as const;

/**
 * ソフォン（智子）風の枠。親要素（position:relative）の背面に重ねて使う。
 * 1) 極細の光の線が平面に描かれ → 2) 半透明のパネルが三次元へ展開する。
 */
export function SophonFrame({ tone = 'neutral', seed, delay = 0, mandala = true, density = 1 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const [size, setSize] = useState<{ w: number; h: number } | null>(null);
  const reduce = useReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
      setSize((s) => (s && Math.abs(s.w - w) < 2 && Math.abs(s.h - h) < 2 ? s : { w, h }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const geo = useMemo(() => {
    if (!size || size.w < 20 || size.h < 20) return null;
    const { w, h } = size;
    const d = tone === 'accel' ? density * 1.8 : density;
    return { w, h, frame: framePath(w, h), brackets: bracketPath(w, h), circuit: makeCircuit(seed, w, h, d) };
  }, [size, seed, tone, density]);

  const draw = (i: number) => ({
    initial: reduce ? false : { pathLength: 0, opacity: 0 },
    animate: { pathLength: 1, opacity: 1 },
    transition: { delay: delay + i * 0.025, duration: 0.55, ease },
  });

  return (
    <span ref={ref} className={`sophon sophon--${tone}`} aria-hidden="true">
      <motion.span
        className="sophon__plate"
        initial={reduce ? false : { rotateX: 86, scaleY: 0.03, opacity: 0 }}
        animate={{ rotateX: 0, scaleY: 1, opacity: 1 }}
        transition={{ delay: delay + 0.42, duration: 0.65, ease }}
      />
      {geo && (
        <svg className="sophon__lines" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w} ${geo.h}`}>
          <motion.path className="sophon__frame" d={geo.frame} {...draw(0)} />
          <motion.path className="sophon__bracket" d={geo.brackets} {...draw(1)} />
          <path className="sophon__runner" d={geo.frame} pathLength={1} />
          <motion.path className="sophon__ticks" d={geo.circuit.ticks} {...draw(2)} />
          {geo.circuit.traces.map((t, i) => (
            <motion.path key={i} className="sophon__trace" d={t} {...draw(3 + i)} />
          ))}
          {geo.circuit.nodes.map(([x, y], i) => (
            <motion.circle
              key={`n${i}`}
              className="sophon__node"
              cx={x}
              cy={y}
              r={1.6}
              style={{ animationDelay: `${(i * 0.37) % 3}s` }}
              initial={reduce ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: delay + 0.45 + i * 0.02 }}
            />
          ))}
        </svg>
      )}
      {mandala && (
        <motion.span
          className="sophon__mandala"
          initial={reduce ? false : { opacity: 0, rotate: -90, scale: 0.4 }}
          animate={{ opacity: 1, rotate: 0, scale: 1 }}
          transition={{ delay: delay + 0.2, duration: 1, ease }}
        >
          <Mandala />
        </motion.span>
      )}
    </span>
  );
}
