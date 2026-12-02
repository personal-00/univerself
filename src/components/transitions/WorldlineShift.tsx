import { motion } from 'framer-motion';

/** 世界線シフト：画面全体が別次元へずれていく */
export function WorldlineShift({ label }: { label?: string }) {
  const bands = Array.from({ length: 14 }, (_, i) => i);
  return (
    <motion.div className="fx fx--shift" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 1.2, duration: 0.5 }}>
      {bands.map((i) => (
        <motion.span
          key={i}
          className="fx__band"
          style={{ top: `${(i / bands.length) * 100}%`, height: `${100 / bands.length + 0.5}%` }}
          initial={{ x: i % 2 ? '-110%' : '110%', skewX: i % 2 ? 25 : -25 }}
          animate={{ x: [i % 2 ? '-110%' : '110%', '0%', i % 2 ? '110%' : '-110%'] }}
          transition={{ duration: 1.3, times: [0, 0.45, 1], delay: i * 0.025, ease: 'easeInOut' }}
        />
      ))}
      <motion.div className="fx__shifttext" initial={{ opacity: 0, letterSpacing: '1.2em' }} animate={{ opacity: [0, 1, 1, 0], letterSpacing: ['1.2em', '0.3em', '0.3em', '0.6em'] }} transition={{ duration: 1.6, times: [0, 0.3, 0.7, 1] }}>
        <span data-text="WORLDLINE SHIFT">WORLDLINE SHIFT</span>
        {label && <small>{label} へ分岐</small>}
      </motion.div>
    </motion.div>
  );
}
