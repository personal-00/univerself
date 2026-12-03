import { motion } from 'framer-motion';
import { useEffect, useRef } from 'react';
import type { VoidPoint } from '../../store/gameStore';
import { Mandala } from '../sophon/Mandala';

const DURATION = 2400;

/**
 * 色即是空 × 引きのカメラ。
 * 回路が光の粒子に解け → カメラが後ろへ大きく引いて空間が極小の点になり → 巨大な次の次元が開く。
 */
export function VoidDissolve({ points }: { points: VoidPoint[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth, h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cx = w / 2, cy = h / 2;
    const parts = points.map((p) => {
      const a = Math.random() * Math.PI * 2;
      const sp = 0.2 + Math.random() * 1.4;
      return { x: p.x, y: p.y, c: p.c, vx: Math.cos(a) * sp + (p.x - cx) * 0.002, vy: Math.sin(a) * sp + (p.y - cy) * 0.002, r: 0.6 + Math.random() * 1.4, tw: Math.random() * 6 };
    });
    const start = performance.now();
    let raf = 0;
    const easeIn = (t: number) => t * t * t;

    const frame = (now: number) => {
      const t = (now - start) / DURATION;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = 'lighter';
      // 0.12〜0.55: カメラが引く（全体が中心へ縮む）
      const zt = Math.min(1, Math.max(0, (t - 0.12) / 0.43));
      const s = 1 - easeIn(zt) * 0.985;
      const fade = t < 0.5 ? 1 : Math.max(0, 1 - (t - 0.5) / 0.12);
      for (const p of parts) {
        // 解ける：線から離れ、漂い出す
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.985;
        p.vy *= 0.985;
        const x = cx + (p.x - cx) * s;
        const y = cy + (p.y - cy) * s;
        const tw = 0.55 + 0.45 * Math.sin(now / 90 + p.tw);
        ctx.globalAlpha = fade * tw * (t < 0.05 ? t / 0.05 : 1);
        ctx.fillStyle = p.c;
        const r = p.r * (0.5 + s * 0.5) * 1.6;
        ctx.fillRect(x - r / 2, y - r / 2, r, r);
      }
      // 極小の光点：今の空間のなれの果て。やがて星の一つになる
      if (t > 0.35 && t < 0.75) {
        const k = t < 0.55 ? (t - 0.35) / 0.2 : 1 - (t - 0.55) / 0.2;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 26);
        g.addColorStop(0, `rgba(255,255,255,${0.95 * k})`);
        g.addColorStop(0.2, `rgba(220,210,255,${0.5 * k})`);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.globalAlpha = 1;
        ctx.fillStyle = g;
        ctx.fillRect(cx - 30, cy - 30, 60, 60);
      }
      ctx.globalCompositeOperation = 'source-over';
      if (t < 1) raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [points]);

  return (
    <div className="fx fx--void">
      <canvas ref={ref} className="void__canvas" />
      {/* 巨大な次の次元：曼荼羅が手前へ押し寄せて抜けていく */}
      <motion.div
        className="void__mandala"
        initial={{ scale: 0.05, opacity: 0, rotate: -30 }}
        animate={{ scale: [0.05, 0.6, 5], opacity: [0, 0.7, 0], rotate: [-30, 0, 25] }}
        transition={{ delay: 1.15, duration: 1.3, times: [0, 0.35, 1], ease: 'easeOut' }}
      >
        <Mandala petals={16} />
      </motion.div>
      <motion.div
        className="void__ring"
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1, 7], opacity: [0, 0.6, 0] }}
        transition={{ delay: 1.25, duration: 1.2, times: [0, 0.3, 1], ease: 'easeOut' }}
      />
    </div>
  );
}
