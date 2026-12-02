import { motion } from 'framer-motion';
import { ERAS } from '../data/eras';
import { useGame } from '../store/gameStore';

const KINDS = [
  { c: 'canon', t: '① 正史ルート', d: '実際の歴史をなぞり、史実年表を埋める' },
  { c: 'alt', t: '② 史実の別視点', d: '当時実際にあった反対運動や少数派の声' },
  { c: 'accel', t: '③ パラレル（加速IF）', d: '技術と管理を極端に推し進める' },
  { c: 'heresy', t: '④ パラレル（異端IF）', d: '予定調和を壊し、未知へ跳ぶ' },
];

export function Title() {
  const { run, newRun, goto, canonFilled, codex } = useGame();
  const canContinue = run && run.phase !== 'report';
  return (
    <div className="title">
      <motion.p className="title__epoch" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3, duration: 1.5 }}>
        138億年前 ─────── 現在 ─────── ？
      </motion.p>
      <motion.h1 className="title__logo" initial={{ opacity: 0, scale: 0.6, filter: 'blur(20px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}>
        UNIVERSELF
      </motion.h1>
      <motion.p className="title__tag" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8, duration: 1 }}>
        宇宙の誕生から未来まで。史実を学び、選び、<br className="sp" />もうひとつの世界を生きる。
      </motion.p>
      <motion.div className="title__actions" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.2 }}>
        {canContinue && (
          <button className="btn btn--primary" onClick={() => goto('game')}>
            つづきから <small>{ERAS[run!.eraIndex].title}</small>
          </button>
        )}
        <button className={`btn ${canContinue ? '' : 'btn--primary'}`} onClick={() => { if (!canContinue || confirm('進行中の旅を破棄して、ビッグバンから始めますか？')) newRun(); }}>
          {canContinue ? 'はじめから' : 'ビッグバンから始める'}
        </button>
        <div className="title__sub">
          <button className="btn btn--ghost" onClick={() => goto('timeline')}>史実年表 <small>{canonFilled.length}/{ERAS.length - 2}</small></button>
          <button className="btn btn--ghost" onClick={() => goto('codex')}>パラレル図鑑 <small>{codex.length}</small></button>
        </div>
      </motion.div>
      <motion.ul className="title__kinds" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.6, duration: 1 }}>
        {KINDS.map((k) => (
          <li key={k.c} className={`kind kind--${k.c}`}><b>{k.t}</b><span>{k.d}</span></li>
        ))}
      </motion.ul>
    </div>
  );
}
