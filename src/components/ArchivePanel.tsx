import { AnimatePresence, motion } from 'framer-motion';
import { useState } from 'react';
import type { Era } from '../engine/types';
import { SophonFrame } from './sophon/SophonFrame';

const TABS = [
  { k: 'background', label: '背景' },
  { k: 'whatHappened', label: '何が起きたか' },
  { k: 'whyImportant', label: 'なぜ重要か' },
] as const;

export function ArchivePanel({ era }: { era: Era }) {
  const [tab, setTab] = useState<(typeof TABS)[number]['k']>('background');
  if (!era.archive) return <BlankArchive />;
  return (
    <section className="archive has-sophon">
      <SophonFrame seed={`archive-${era.id}`} tone="neutral" />
      <header className="archive__head">
        <span className="archive__kicker">{era.isFuture ? '未来予測アーカイブ' : '史実アーカイブ'}</span>
        <div className="archive__tabs" role="tablist">
          {TABS.map((t) => (
            <button key={t.k} role="tab" aria-selected={tab === t.k} className={tab === t.k ? 'is-on' : ''} onClick={() => setTab(t.k)}>
              {t.label}
            </button>
          ))}
        </div>
      </header>
      <AnimatePresence mode="wait">
        <motion.p
          key={tab}
          className="archive__text"
          initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
          transition={{ duration: 0.3 }}
        >
          {era.archive[tab]}
        </motion.p>
      </AnimatePresence>
    </section>
  );
}

/** 現代編：年表のガイドが白紙になる */
function BlankArchive() {
  return (
    <motion.section className="archive archive--blank" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1.2 }}>
      <motion.div className="archive__paper" initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 1.4, ease: [0.22, 1, 0.36, 1] }} />
      <div className="archive__blanktext">
        <span className="archive__kicker">史実アーカイブ ── 記録なし</span>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.2, duration: 1.4 }}>
          ここから先の年表は、白紙です。
          <br />
          「現在」には、まだ誰も答えを知らない。
          <br />
          どれが正史になるのかも、あなたの選択しだいです。
        </motion.p>
      </div>
    </motion.section>
  );
}
