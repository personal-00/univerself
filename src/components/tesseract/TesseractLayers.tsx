import { animate, motion, useMotionValue, useReducedMotion, useSpring, useTransform } from 'framer-motion';
import { useEffect } from 'react';
import { ERAS } from '../../data/eras';

interface Props {
  /** 現在の時代（タイトル画面などでは -1） */
  eraIndex: number;
  mono?: boolean;
  /** 値が変わるたびに「引きのカメラ」で層全体が奥へ畳まれ、また開く */
  collapseKey?: number;
}

const GAP = 300;
const PAST_MAX = 6;
const FUTURE_MAX = 3;

/**
 * テッセラクト風の時間の層。
 * いまのUIの背後に、通過した「過去の層」と、まだ来ない「未来の気配」がZ軸の奥へ重なり、
 * それらを極細の時間軸が貫く。マウスの位置で視差が生まれる。
 */
export function TesseractLayers({ eraIndex, mono, collapseKey }: Props) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 40, damping: 18 });
  const sy = useSpring(my, { stiffness: 40, damping: 18 });
  const rotateY = useTransform(sx, (v) => v * 7);
  const rotateX = useTransform(sy, (v) => -v * 5);
  const x = useTransform(sx, (v) => v * -18);
  const y = useTransform(sy, (v) => v * -12);
  const scale = useMotionValue(1);
  const opacity = useMotionValue(1);

  // 視差：マウスがあれば追従、なければゆっくり自動で漂う
  useEffect(() => {
    if (reduce) return;
    let last = 0;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      last = performance.now();
      mx.set((e.clientX / window.innerWidth) * 2 - 1);
      my.set((e.clientY / window.innerHeight) * 2 - 1);
    };
    const drift = (t: number) => {
      if (t - last > 2500) {
        mx.set(Math.sin(t / 5200) * 0.55);
        my.set(Math.cos(t / 6700) * 0.4);
      }
      raf = requestAnimationFrame(drift);
    };
    window.addEventListener('pointermove', onMove);
    raf = requestAnimationFrame(drift);
    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [reduce, mx, my]);

  // 色即是空：層ごと極小の点へ畳まれ、次の次元で巨大に開く
  useEffect(() => {
    if (!collapseKey || reduce) return;
    const a = animate(scale, [1, 0.04, 2.6, 1], { duration: 2.3, times: [0, 0.5, 0.56, 1], ease: ['easeIn', 'linear', 'easeOut'] });
    const b = animate(opacity, [1, 0, 0, 1], { duration: 2.3, times: [0, 0.48, 0.58, 1] });
    return () => { a.stop(); b.stop(); };
  }, [collapseKey, reduce, scale, opacity]);

  const past = eraIndex > 0 ? ERAS.slice(Math.max(0, eraIndex - PAST_MAX), eraIndex).reverse() : [];
  const future = eraIndex >= 0 ? ERAS.slice(eraIndex + 1, eraIndex + 1 + FUTURE_MAX) : [];
  const depth = GAP * (PAST_MAX + 1);
  const here = eraIndex >= 0 ? ERAS[eraIndex] : null;

  return (
    <div className={`tesseract ${mono ? 'is-mono' : ''}`} aria-hidden="true">
      <motion.div className="tesseract__space" style={{ rotateX, rotateY, x, y, scale, opacity }}>
        {/* 時間軸：層の四隅と中心を Z 方向に貫く光の線 */}
        {['tl', 'tr', 'br', 'bl', 'c'].map((p) => (
          <span key={p} className={`tesseract__axis tesseract__axis--${p}`} style={{ width: depth }} />
        ))}

        {here && (
          <div className="tesseract__layer is-now" style={{ transform: 'translateZ(-60px)', ['--acc' as string]: here.accent }}>
            <span className="tesseract__label">NOW ・ {here.title}</span>
          </div>
        )}

        {past.map((e, k) => (
          <motion.div
            key={e.id}
            className="tesseract__layer is-past"
            initial={{ opacity: 0 }}
            animate={{ opacity: Math.max(0.12, 0.75 - k * 0.11) }}
            transition={{ duration: 1.2, delay: 0.3 }}
            style={{ transform: `translateZ(${-GAP * (k + 1)}px)`, ['--acc' as string]: e.accent }}
          >
            <span className="tesseract__label">{e.epoch} ・ {e.title}</span>
            <span className="tesseract__corner" />
          </motion.div>
        ))}

        {future.map((e, k) => (
          <motion.div
            key={e.id}
            className={`tesseract__layer is-future ${e.isPresent || e.isFuture ? 'is-blank' : ''}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: Math.max(0.1, 0.4 - k * 0.1) }}
            transition={{ duration: 1.4, delay: 0.6 }}
            style={{ transform: `translate3d(${(k + 1) * 4}vw, ${-(k + 1) * 3.5}vh, ${-GAP * (k + 1.5)}px)` }}
          >
            <span className="tesseract__label">未来の気配 ・ ？</span>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
}
