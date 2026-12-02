import { useEffect, useRef } from 'react';

interface Props {
  /** 0–1：脳化度。高いほど粒子は格子点に整列する */
  order: number;
  /** 0–1：生命の躍動。高いほど有機的に舞う */
  chaos: number;
  color: string;
  /** 現代編：色を失う */
  mono?: boolean;
}

interface P { x: number; y: number; vx: number; vy: number; hx: number; hy: number; r: number; ph: number }

/**
 * 背景のダイナミック・パーティクル層。
 * 脳化度（order）と生命の躍動（chaos）を、粒子の振る舞いとして可視化する。
 */
export function ParticleCanvas({ order, chaos, color, mono }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef({ order, chaos, color, mono });
  target.current = { order, chaos, color, mono };

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, raf = 0, t = 0;
    let parts: P[] = [];
    const cur = { order: target.current.order, chaos: target.current.chaos };

    const layout = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = reduce ? 50 : w < 640 ? 90 : 170;
      const cols = Math.ceil(Math.sqrt((count * w) / h));
      const rows = Math.ceil(count / cols);
      const gx = w / cols, gy = h / rows;
      parts = Array.from({ length: count }, (_, i) => {
        const hx = (i % cols) * gx + gx / 2;
        const hy = Math.floor(i / cols) * gy + gy / 2;
        const old = parts[i];
        return {
          x: old?.x ?? Math.random() * w,
          y: old?.y ?? Math.random() * h,
          vx: 0, vy: 0, hx, hy,
          r: 0.6 + Math.random() * 1.8,
          ph: Math.random() * Math.PI * 2,
        };
      });
    };

    const step = () => {
      const tg = target.current;
      cur.order += (tg.order - cur.order) * 0.02;
      cur.chaos += (tg.chaos - cur.chaos) * 0.02;
      const order = cur.order, chaos = cur.chaos;
      t += reduce ? 0.002 : 0.006;
      ctx.clearRect(0, 0, w, h);
      const col = tg.mono ? '#d8d8d8' : tg.color;

      // 脳化度が高いと、うっすら格子線が浮かび上がる
      if (order > 0.45) {
        ctx.strokeStyle = col;
        ctx.globalAlpha = (order - 0.45) * 0.18;
        ctx.lineWidth = 0.5;
        const g = 64;
        ctx.beginPath();
        for (let x = 0; x < w; x += g) { ctx.moveTo(x, 0); ctx.lineTo(x, h); }
        for (let y = 0; y < h; y += g) { ctx.moveTo(0, y); ctx.lineTo(w, y); }
        ctx.stroke();
      }

      const flowSpeed = 0.25 + chaos * 1.6;
      for (const p of parts) {
        // 有機的な流れ（ノイズ風の流れ場）
        const a = Math.sin(p.x * 0.0035 + t * 1.3 + p.ph) * Math.cos(p.y * 0.004 - t) * Math.PI * (1 + chaos * 2);
        const fx = Math.cos(a) * flowSpeed;
        const fy = Math.sin(a) * flowSpeed;
        // 格子点への吸引（脳化）
        const sx = (p.hx - p.x) * 0.02;
        const sy = (p.hy - p.y) * 0.02;
        const k = Math.pow(order, 1.4);
        p.vx = p.vx * 0.9 + (fx * (1 - k) + sx * k * 3) * 0.12;
        p.vy = p.vy * 0.9 + (fy * (1 - k) + sy * k * 3) * 0.12;
        // 生命の爆発：ときどき跳ねる
        if (chaos > 0.7 && Math.random() < 0.002 * chaos) { p.vx += (Math.random() - 0.5) * 6; p.vy += (Math.random() - 0.5) * 6; }
        p.x += p.vx; p.y += p.vy;
        if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
        if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;

        const pulse = 0.5 + 0.5 * Math.sin(t * 4 + p.ph);
        ctx.globalAlpha = 0.25 + pulse * (0.25 + chaos * 0.35) * (1 - k * 0.4);
        ctx.fillStyle = col;
        ctx.beginPath();
        if (k > 0.6) {
          const s = p.r * 1.6;
          ctx.rect(p.x - s / 2, p.y - s / 2, s, s);
        } else {
          ctx.arc(p.x, p.y, p.r * (1 + chaos * pulse * 0.8), 0, Math.PI * 2);
        }
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(step);
    };

    const onVis = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden) raf = requestAnimationFrame(step);
    };
    layout();
    raf = requestAnimationFrame(step);
    window.addEventListener('resize', layout);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', layout);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return <canvas ref={canvasRef} className="particles" aria-hidden="true" />;
}
