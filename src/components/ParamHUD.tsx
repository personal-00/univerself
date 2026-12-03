import { motion } from 'framer-motion';
import { PARAM_META, type ParamKey, type Params } from '../engine/params';
import { BRAIN_THRESHOLD } from '../engine/simulate';
import { SophonFrame } from './sophon/SophonFrame';

const KEYS: ParamKey[] = ['tech', 'nature', 'vitality', 'peace', 'population', 'presence'];

export function ParamHUD({ params, compact }: { params: Params; compact?: boolean }) {
  const warn = params.brain > BRAIN_THRESHOLD;
  return (
    <div className={`hud has-sophon ${compact ? 'is-compact' : ''}`}>
      <SophonFrame seed="hud" tone={warn ? 'heresy' : 'neutral'} mandala={false} density={0.5} />
      {KEYS.map((k) => (
        <Meter key={k} k={k} value={params[k]} />
      ))}
      <div className={`hud__brain ${warn ? 'is-warn' : ''}`} title="脳化度：ルールと合理化による管理社会化の度合い。60を超えると自然・身体性と生命の躍動が削られ、80を超えると幸福も下がる。">
        <span className="hud__label">脳化度</span>
        <div className="hud__brainbar">
          <motion.div className="hud__brainfill" animate={{ width: `${params.brain}%` }} transition={{ duration: 0.9 }} />
          <span className="hud__threshold" style={{ left: `${BRAIN_THRESHOLD}%` }} />
        </div>
        <span className="hud__val">{Math.round(params.brain)}</span>
      </div>
    </div>
  );
}

function Meter({ k, value }: { k: ParamKey; value: number }) {
  const m = PARAM_META[k];
  return (
    <div className="hud__meter" title={m.label}>
      <span className="hud__label">{m.short}</span>
      <div className="hud__bar">
        <motion.div className="hud__fill" style={{ background: m.color }} animate={{ width: `${value}%` }} transition={{ duration: 0.9 }} />
      </div>
      <span className="hud__val">{Math.round(value)}</span>
    </div>
  );
}
