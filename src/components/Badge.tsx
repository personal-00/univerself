import { useState } from 'react';
import { BADGES } from '../engine/report';

/** public/images/badges/{id}.webp があれば画像、なければCSSエンブレム */
export function Badge({ id, locked }: { id: string; locked?: boolean }) {
  const [failed, setFailed] = useState(false);
  const b = BADGES[id];
  if (!b) return null;
  return (
    <div className={`badge ${locked ? 'is-locked' : ''}`} title={b.desc}>
      <div className="badge__emblem">
        {!failed && !locked ? (
          <img src={`/images/badges/${id}.webp`} alt="" onError={() => setFailed(true)} />
        ) : (
          <span>{locked ? '?' : b.icon}</span>
        )}
      </div>
      <div className="badge__name">{locked ? '？？？' : b.name}</div>
      <div className="badge__desc">{b.desc}</div>
    </div>
  );
}
