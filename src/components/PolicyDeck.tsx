import { motion } from 'framer-motion';
import { useState } from 'react';
import { MAX_POLICIES, MIN_POLICIES, policiesFor } from '../data/policies';
import { PARAM_META, type ParamKey } from '../engine/params';
import type { EraGroup, Policy } from '../engine/types';
import { SophonFrame, type SophonTone } from './sophon/SophonFrame';

const TAG_TONE: Record<Policy['tag'], SophonTone> = { control: 'accel', presence: 'warm', growth: 'neutral', nature: 'alt', chaos: 'heresy' };

const TAG_LABEL = { control: '秩序・管理', presence: '今ここ', growth: '発展', nature: '自然・身体', chaos: '予定調和の破壊' } as const;
const GROUP_TITLE: Record<EraGroup, string> = { cosmos: '宇宙の法則を選ぶ', life: '生態のルールを選ぶ', human: '社会のルール（ポリシー）を選ぶ' };

export function PolicyDeck({ group, onCommit }: { group: EraGroup; onCommit: (ids: string[]) => void }) {
  const [sel, setSel] = useState<string[]>([]);
  const list = policiesFor(group);
  const toggle = (id: string) =>
    setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : s.length >= MAX_POLICIES ? s : [...s, id]));
  const controlCount = list.filter((p) => sel.includes(p.id) && p.tag === 'control').length;

  return (
    <section className="deck">
      <header className="deck__head">
        <h3>{GROUP_TITLE[group]}</h3>
        <p>
          {MIN_POLICIES}〜{MAX_POLICIES}枚を組み合わせて、この世界の暮らしのルールを決めましょう。
          {controlCount >= 2 && <span className="deck__warn">管理を重ねるほど秩序は上がり、自然と生命力は静かに失われていきます。</span>}
        </p>
      </header>
      <div className="deck__grid">
        {list.map((p, i) => {
          const on = sel.includes(p.id);
          return (
            <motion.button
              type="button"
              key={p.id}
              className={`policy policy--${p.tag} has-sophon ${on ? 'is-on' : ''}`}
              onClick={() => toggle(p.id)}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: on ? -6 : 0 }}
              transition={{ delay: i * 0.04, type: 'spring', stiffness: 220, damping: 20 }}
              whileHover={{ y: -4 }}
              aria-pressed={on}
            >
              <SophonFrame seed={p.id} tone={TAG_TONE[p.tag]} delay={i * 0.04} mandala={p.tag === 'presence'} density={0.6} />
              <span className="policy__icon">{p.icon}</span>
              <span className="policy__tag">{TAG_LABEL[p.tag]}</span>
              <span className="policy__name">{p.name}</span>
              <span className="policy__desc">{p.desc}</span>
              <span className="policy__fx">
                {(Object.entries(p.effects) as [ParamKey, number][]).map(([k, v]) => (
                  <span key={k} className={v > 0 ? 'up' : 'down'}>
                    {PARAM_META[k].short}{v > 0 ? '↑' : '↓'}
                  </span>
                ))}
              </span>
            </motion.button>
          );
        })}
      </div>
      <div className="deck__foot">
        <span>{sel.length} / {MAX_POLICIES} 枚</span>
        <button className="btn btn--primary" disabled={sel.length < MIN_POLICIES} onClick={() => onCommit(sel)}>
          このルールで暮らしてみる
        </button>
      </div>
    </section>
  );
}
