import { useMemo } from 'react';
import { ReportView } from '../components/ReportView';
import { replay, type RunInput } from '../engine/simulate';
import { useGame } from '../store/gameStore';

export function SharedView({ run }: { run: RunInput }) {
  const { newRun, goto } = useGame();
  const snaps = useMemo(() => replay(run), [run]);
  const leave = () => {
    window.history.replaceState(null, '', window.location.pathname);
  };
  return (
    <div className="shared">
      <ReportView run={run} snaps={snaps} readonly />
      <div className="report__actions">
        <button className="btn btn--primary" onClick={() => { leave(); newRun(); }}>自分の宇宙を始める</button>
        <button className="btn btn--ghost" onClick={() => { leave(); goto('title'); }}>タイトルへ</button>
      </div>
    </div>
  );
}
