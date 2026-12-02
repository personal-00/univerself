import { ERAS } from '../data/eras';

/** 時代の進行バー。現代以降は白紙の点線になる */
export function EraProgress({ current }: { current: number }) {
  return (
    <ol className="progress" aria-label="時代の進行">
      {ERAS.map((e, i) => (
        <li
          key={e.id}
          className={`progress__dot ${i < current ? 'is-past' : ''} ${i === current ? 'is-now' : ''} ${e.isPresent || e.isFuture ? 'is-blank' : ''}`}
          title={e.title}
        />
      ))}
    </ol>
  );
}
