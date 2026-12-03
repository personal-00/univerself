import { motion } from 'framer-motion';
import { useState } from 'react';
import { ERAS } from '../data/eras';
import { buildReportRows, determineEnding, earnedBadges, presenceScore } from '../engine/report';
import { currentParams, worldlineId, type EraSnapshot, type RunInput } from '../engine/simulate';
import { shareUrl } from '../engine/share';
import { Badge } from './Badge';
import { KIND_LABEL } from './ChoiceCard3D';
import { ParamChart } from './ParamChart';
import { ParamHUD } from './ParamHUD';
import { SophonFrame } from './sophon/SophonFrame';

export function ReportView({ run, snaps, readonly }: { run: RunInput; snaps: EraSnapshot[]; readonly?: boolean }) {
  const ending = determineEnding(snaps);
  const rows = buildReportRows(snaps);
  const badges = earnedBadges(snaps);
  const [copied, setCopied] = useState(false);
  const url = shareUrl(run);

  const share = async () => {
    const text = `UNIVERSELF｜私の世界線「${ending.name}」`;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'UNIVERSELF', text, url });
        return;
      }
    } catch { /* キャンセル時はコピーへ */ }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('このURLをコピーしてください', url);
    }
  };

  return (
    <div className="report">
      <motion.header className="report__hero" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <span className="report__kicker">{readonly ? '共有された世界線' : '振り返りレポート'} ── 世界線 Δ-{worldlineId(run.choices)}</span>
        <h2 className="report__ending">{ending.name}</h2>
        <p className="report__endingtext">{ending.text}</p>
        <div className="report__score has-sophon">
          <SophonFrame seed="score" tone="warm" delay={0.4} />
          <span>今ここの実感スコア</span>
          <b>{presenceScore(snaps)}</b>
          <small>数値的な発展とは別に、住民が「今を生きている」と感じられた度合い</small>
        </div>
      </motion.header>

      <ParamHUD params={currentParams(snaps)} />
      <ParamChart snaps={snaps} />

      <section className="compare">
        <h3>史実 × あなたの世界</h3>
        <div className="compare__head"><span>時代</span><span>実際の歴史では</span><span>あなたの世界では</span></div>
        {rows.map((r, i) => (
          <motion.div
            key={i}
            className={`compare__row compare__row--${r.kind} has-sophon`}
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <SophonFrame seed={`row${i}`} tone={r.kind} mandala={false} density={0.5} />
            <span className="compare__era"><small>{r.epoch}</small>{r.eraTitle}</span>
            <span className="compare__canon">{r.canon}</span>
            <span className="compare__yours">
              <em>{KIND_LABEL[r.kind].name}</em>
              {r.yours}
            </span>
          </motion.div>
        ))}
        {snaps.length < ERAS.length && <p className="compare__note">この世界線は {ERAS[snaps.length]?.title ?? ''} の手前で止まっています。</p>}
      </section>

      <section className="report__badges">
        <h3>獲得バッジ</h3>
        <div className="badge-grid">{badges.map((b) => <Badge key={b} id={b} />)}</div>
      </section>

      <div className="report__share">
        <button className="btn btn--primary" onClick={share}>{copied ? 'リンクをコピーしました' : 'この世界をシェアする'}</button>
        <input className="report__url" readOnly value={url} onFocus={(e) => e.currentTarget.select()} aria-label="共有URL" />
      </div>
    </div>
  );
}
