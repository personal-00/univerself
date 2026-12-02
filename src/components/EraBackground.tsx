import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';

const EXTS = ['webp', 'png', 'jpg'];

/**
 * 時代の背景。public/images/eras/{id}.(webp|png|jpg) があれば表示し、
 * なければ CSS グラデーションのみで成立する。
 */
export function EraBackground({ id, gradient, mono }: { id: string; gradient: string; mono?: boolean }) {
  return (
    <div className={`era-bg ${mono ? 'is-mono' : ''}`} aria-hidden="true">
      <AnimatePresence mode="sync">
        <motion.div
          key={id}
          className="era-bg__layer"
          initial={{ opacity: 0, scale: 1.08 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.96 }}
          transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
          style={{ background: gradient }}
        >
          <EraImage id={id} />
        </motion.div>
      </AnimatePresence>
      <div className="era-bg__vignette" />
    </div>
  );
}

function EraImage({ id }: { id: string }) {
  const [i, setI] = useState(0);
  const [loaded, setLoaded] = useState(false);
  if (i >= EXTS.length) return null;
  return (
    <img
      key={`${id}-${i}`}
      className="era-bg__img"
      src={`/images/eras/${id}.${EXTS[i]}`}
      alt=""
      style={{ opacity: loaded ? 1 : 0 }}
      onLoad={() => setLoaded(true)}
      onError={() => setI((n) => n + 1)}
    />
  );
}
