import { AnimatePresence } from 'framer-motion';
import { useEffect } from 'react';
import { useGame } from '../../store/gameStore';
import { DepthWarp } from './DepthWarp';
import { WorldlineShift } from './WorldlineShift';

export function FxOverlay({ color }: { color: string }) {
  const fx = useGame((s) => s.fx);
  const clearFx = useGame((s) => s.clearFx);
  useEffect(() => {
    if (!fx) return;
    const id = setTimeout(clearFx, 1900);
    return () => clearTimeout(id);
  }, [fx, clearFx]);
  return (
    <AnimatePresence>
      {fx?.type === 'depth' && <DepthWarp key={fx.key} color={color} />}
      {fx?.type === 'shift' && <WorldlineShift key={fx.key} label={fx.label} />}
    </AnimatePresence>
  );
}
