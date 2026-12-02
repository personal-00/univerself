import { motion } from 'framer-motion';
import { useMemo } from 'react';

/** 時代を超えて奥へ突き進む、光の筋 */
export function DepthWarp({ color }: { color: string }) {
  const streaks = useMemo(
    () => Array.from({ length: 70 }, (_, i) => ({ a: (i / 70) * 360 + Math.random() * 5, d: Math.random() * 0.3, l: 30 + Math.random() * 40 })),
    [],
  );
  return (
    <motion.div className="fx fx--depth" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 0.9, duration: 0.6 }}>
      {streaks.map((s, i) => (
        <motion.span
          key={i}
          className="fx__streak"
          style={{ rotate: s.a, background: `linear-gradient(90deg, transparent, ${color})`, width: `${s.l}vmax` }}
          initial={{ scaleX: 0, x: 0, opacity: 0 }}
          animate={{ scaleX: [0, 1, 0.2], x: ['0vmax', '10vmax', '60vmax'], opacity: [0, 1, 0] }}
          transition={{ duration: 1.1, delay: s.d, ease: 'easeIn' }}
        />
      ))}
      <motion.div className="fx__core" initial={{ scale: 0, opacity: 0.9 }} animate={{ scale: 8, opacity: 0 }} transition={{ duration: 1.2, ease: 'easeOut' }} />
    </motion.div>
  );
}
