import type { Variants } from 'framer-motion';
import type { Transition } from '../../store/gameStore';

const ease = [0.22, 1, 0.36, 1] as const;
const F = (blur: number, hue = 0) => `blur(${blur}px) hue-rotate(${hue}deg)`;

/**
 * 画面遷移のバリアント。AnimatePresence の custom に Transition を渡す。
 *  depth   … Z軸方向へ空間を突き進む（時代が進む）
 *  shift   … 別次元へスライド・歪曲する（世界線シフト）
 *  descend … 俯瞰から地上へ降りてピントが合う（マクロ→ミクロ）
 *  ascend  … 地上から俯瞰へ戻る
 */
export const stageVariants: Variants = {
  initial: (t: Transition) => {
    switch (t) {
      case 'depth': return { opacity: 0, scale: 0.3, z: -800, rotateX: 8, filter: F(10) };
      case 'shift': return { opacity: 0, x: '55%', skewX: -18, rotateY: -40, scale: 0.9, filter: F(8, 140) };
      case 'descend': return { opacity: 0, scale: 1.35, y: '6%', filter: F(18) };
      case 'ascend': return { opacity: 0, scale: 0.75, y: '-6%', filter: F(14) };
      // 巨大な次の次元が現れる
      case 'void': return { opacity: 0, scale: 1.9, filter: F(0) };
      default: return { opacity: 0, filter: F(0) };
    }
  },
  animate: {
    opacity: 1, scale: 1, z: 0, x: 0, y: 0, skewX: 0, rotateX: 0, rotateY: 0, filter: F(0),
    transition: { duration: 1, ease },
  },
  exit: (t: Transition) => {
    switch (t) {
      case 'depth': return { opacity: 0, scale: 2.6, z: 600, filter: F(12), transition: { duration: 0.6, ease: 'easeIn' } };
      case 'shift': return { opacity: 0, x: '-55%', skewX: 18, rotateY: 40, scale: 0.9, filter: F(10, -120), transition: { duration: 0.6, ease: 'easeIn' } };
      case 'descend': return { opacity: 0, scale: 1.8, y: '-12%', filter: F(16), transition: { duration: 0.55, ease: 'easeIn' } };
      case 'ascend': return { opacity: 0, scale: 0.6, y: '10%', filter: F(12), transition: { duration: 0.5, ease: 'easeIn' } };
      // カメラが後ろへ大きく引き、今の空間が極小の点になる
      case 'void': return { opacity: [1, 0.9, 0], scale: 0.02, transition: { duration: 0.85, ease: [0.55, 0, 0.9, 0.4] } };
      default: return { opacity: 0, transition: { duration: 0.3 } };
    }
  },
};
