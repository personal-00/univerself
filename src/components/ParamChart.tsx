import { ERAS } from '../data/eras';
import { INITIAL_PARAMS, PARAM_META, type ParamKey } from '../engine/params';
import type { EraSnapshot } from '../engine/simulate';
import { SophonFrame } from './sophon/SophonFrame';

const KEYS: ParamKey[] = ['tech', 'nature', 'vitality', 'peace', 'brain'];

/** パラメータ推移（時代ごと） */
export function ParamChart({ snaps }: { snaps: EraSnapshot[] }) {
  const W = 640, H = 220, P = 28;
  const series = [INITIAL_PARAMS, ...snaps.map((s) => s.after ?? s.afterChoice)];
  const x = (i: number) => P + (i / Math.max(1, ERAS.length)) * (W - P * 2);
  const y = (v: number) => H - P - (v / 100) * (H - P * 2);
  return (
    <figure className="chart has-sophon">
      <SophonFrame seed="chart" tone="neutral" delay={0.2} />
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label="パラメータ推移">
        {[0, 50, 100].map((v) => (
          <g key={v}>
            <line x1={P} x2={W - P} y1={y(v)} y2={y(v)} className="chart__grid" />
            <text x={4} y={y(v) + 4} className="chart__tick">{v}</text>
          </g>
        ))}
        {KEYS.map((k) => (
          <polyline
            key={k}
            fill="none"
            stroke={PARAM_META[k].color}
            strokeWidth={k === 'brain' ? 1.5 : 2.2}
            strokeDasharray={k === 'brain' ? '4 4' : undefined}
            strokeLinejoin="round"
            points={series.map((p, i) => `${x(i)},${y(p[k])}`).join(' ')}
          />
        ))}
      </svg>
      <figcaption className="chart__legend">
        {KEYS.map((k) => (
          <span key={k}><i style={{ background: PARAM_META[k].color }} />{PARAM_META[k].label}</span>
        ))}
      </figcaption>
    </figure>
  );
}
