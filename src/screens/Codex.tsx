import { BADGES } from '../engine/report';
import { decodeWorld } from '../engine/share';
import { Badge } from '../components/Badge';
import { useGame } from '../store/gameStore';

/** パラレル図鑑：到達した世界線とバッジのコレクション */
export function Codex() {
  const { codex, badges, goto, openShared } = useGame();
  return (
    <div className="book">
      <header className="book__head">
        <button className="btn btn--ghost" onClick={() => goto('title')}>← 戻る</button>
        <h2>パラレル図鑑</h2>
        <p>あなたが到達した世界線の記録。開くと、その世界の振り返りレポートを読み返せます。</p>
      </header>
      {codex.length === 0 ? (
        <p className="empty">まだ世界線の記録がありません。旅を最後まで終えると、ここに刻まれます。</p>
      ) : (
        <div className="codex">
          {codex.map((c) => (
            <button key={c.id + c.date} className={`codex__item ${c.parallel ? 'is-parallel' : 'is-canon'}`} onClick={() => openShared(decodeWorld(c.code))}>
              <span className="codex__id">Δ-{c.id}</span>
              <b>{c.endingName}</b>
              <small>{c.parallel ? 'パラレルワールド' : '正史世界'} ・ {new Date(c.date).toLocaleDateString('ja-JP')}</small>
            </button>
          ))}
        </div>
      )}
      <h3 className="book__sub">バッジ</h3>
      <div className="badge-grid">
        {Object.keys(BADGES).map((id) => <Badge key={id} id={id} locked={!badges.includes(id)} />)}
      </div>
    </div>
  );
}
