import { ERAS } from '../data/eras';
import { useGame } from '../store/gameStore';

/** 史実年表：正史を選んだ時代のアーカイブが埋まっていく */
export function Timeline() {
  const { canonFilled, altFilled, goto } = useGame();
  return (
    <div className="book">
      <header className="book__head">
        <button className="btn btn--ghost" onClick={() => goto('title')}>← 戻る</button>
        <h2>史実年表</h2>
        <p>正史ルートを選んだ時代の記録が埋まります。② 別視点を選ぶと、その時代の「もう一つの声」の印がつきます。</p>
      </header>
      <ol className="timeline">
        {ERAS.map((e) => {
          const filled = canonFilled.includes(e.id);
          const alt = altFilled.includes(e.id);
          const blank = e.isPresent || e.isFuture;
          return (
            <li key={e.id} className={`tl ${filled ? 'is-filled' : ''} ${blank ? 'is-blank' : ''}`}>
              <span className="tl__dot" />
              <div className="tl__body">
                <span className="tl__epoch">{e.epoch}</span>
                <h3>{e.title} {alt && <em className="tl__alt">別視点の記録あり</em>}</h3>
                {blank ? (
                  <p className="tl__blank">{e.isPresent ? '── 白紙。まだ誰も答えを知らない。' : '── まだ書かれていない。'}</p>
                ) : filled && e.archive ? (
                  <p>{e.archive.whatHappened}</p>
                ) : (
                  <p className="tl__locked">？？？ ── この時代で正史を選ぶと記録されます</p>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
