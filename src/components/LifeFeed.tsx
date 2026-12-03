import { motion } from 'framer-motion';
import type { LifeLog } from '../engine/types';
import type { EraEvent } from '../engine/simulate';
import { PARAM_META, type Effects, type ParamKey } from '../engine/params';
import { SophonFrame, type SophonTone } from './sophon/SophonFrame';

const MOOD_TONE: Record<LifeLog['mood'], SophonTone> = { calm: 'warm', joy: 'canon', tense: 'heresy', void: 'mono', wild: 'heresy' };

export function LifeFeed({ logs, events, delta }: { logs: LifeLog[]; events: EraEvent[]; delta: Effects }) {
  return (
    <section className="feed">
      <h3 className="feed__title">暮らしのログ <small>── いま、この瞬間の声</small></h3>
      <ul className="feed__list">
        {logs.map((l, i) => (
          <motion.li
            key={i}
            className={`log log--${l.mood} has-sophon`}
            initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ delay: 0.2 + i * 0.35, duration: 0.6 }}
          >
            <SophonFrame seed={`${l.speaker}${i}`} tone={MOOD_TONE[l.mood]} delay={0.1 + i * 0.35} mandala={false} density={0.5} />
            <span className="log__avatar">{l.speaker.slice(0, 1)}</span>
            <div>
              <span className="log__who">{l.speaker}</span>
              <p className="log__text">{l.text}</p>
            </div>
          </motion.li>
        ))}
      </ul>
      {events.length > 0 && (
        <motion.ul className="feed__events" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 + logs.length * 0.35 }}>
          {events.map((e, i) => (
            <li key={i} className={`event event--${e.type}`}>{e.text}</li>
          ))}
        </motion.ul>
      )}
      <motion.div className="feed__delta" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 + logs.length * 0.35 }}>
        {(Object.entries(delta) as [ParamKey, number][]).map(([k, v]) => (
          <span key={k} className={v > 0 ? 'up' : 'down'} style={{ borderColor: PARAM_META[k].color }}>
            {PARAM_META[k].short} {v > 0 ? '+' : ''}{Math.round(v)}
          </span>
        ))}
      </motion.div>
    </section>
  );
}
