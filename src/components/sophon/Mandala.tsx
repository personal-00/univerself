import { memo } from 'react';

/** 幾何学回路と曼荼羅を掛け合わせた、極細線のシンボル */
export const Mandala = memo(function Mandala({ className, petals = 12 }: { className?: string; petals?: number }) {
  const rays = Array.from({ length: petals * 2 }, (_, i) => (i / (petals * 2)) * Math.PI * 2);
  const poly = (n: number, r: number, rot = 0) =>
    Array.from({ length: n }, (_, i) => {
      const a = rot + (i / n) * Math.PI * 2 - Math.PI / 2;
      return `${(Math.cos(a) * r).toFixed(2)},${(Math.sin(a) * r).toFixed(2)}`;
    }).join(' ');
  return (
    <svg className={className} viewBox="-50 -50 100 100" aria-hidden="true">
      <g fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke">
        {[48, 41, 30, 19, 8].map((r) => (
          <circle key={r} r={r} strokeWidth={r === 41 ? 0.35 : 0.5} vectorEffect="non-scaling-stroke" />
        ))}
        {rays.map((a, i) => (
          <line
            key={i}
            x1={Math.cos(a) * (i % 2 ? 30 : 19)}
            y1={Math.sin(a) * (i % 2 ? 30 : 19)}
            x2={Math.cos(a) * (i % 2 ? 41 : 48)}
            y2={Math.sin(a) * (i % 2 ? 41 : 48)}
            strokeWidth={0.4}
            vectorEffect="non-scaling-stroke"
          />
        ))}
        <polygon points={poly(3, 30)} strokeWidth={0.5} vectorEffect="non-scaling-stroke" />
        <polygon points={poly(3, 30, Math.PI)} strokeWidth={0.5} vectorEffect="non-scaling-stroke" />
        <polygon points={poly(8, 19, Math.PI / 8)} strokeWidth={0.4} vectorEffect="non-scaling-stroke" />
        {rays.filter((_, i) => i % 2 === 0).map((a, i) => (
          <circle key={`p${i}`} cx={Math.cos(a) * 44.5} cy={Math.sin(a) * 44.5} r={1.2} strokeWidth={0.4} vectorEffect="non-scaling-stroke" />
        ))}
      </g>
    </svg>
  );
});
