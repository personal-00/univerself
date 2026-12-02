import { motion } from 'framer-motion';
import { ERAS } from '../data/eras';
import { ArchivePanel } from '../components/ArchivePanel';
import { ChoiceCard3D } from '../components/ChoiceCard3D';
import { ParamHUD } from '../components/ParamHUD';
import { EraProgress } from '../components/EraProgress';
import type { Params } from '../engine/params';

interface Props {
  eraIndex: number;
  params: Params;
  explosion: boolean;
  onChoose: (i: number) => void;
}

/** 俯瞰（マクロ）：歴史の流れを見下ろし、当事者として選ぶ */
export function EraMacro({ eraIndex, params, explosion, onChoose }: Props) {
  const era = ERAS[eraIndex];
  const present = !!era.isPresent;
  return (
    <div className={`macro ${present ? 'is-present' : ''}`}>
      <div className="macro__top">
        <EraProgress current={eraIndex} />
        <ParamHUD params={params} compact />
      </div>
      <header className="macro__head">
        <motion.span className="macro__epoch" initial={{ opacity: 0, letterSpacing: '1em' }} animate={{ opacity: 1, letterSpacing: '0.3em' }} transition={{ duration: 1.2 }}>
          {era.epoch}
        </motion.span>
        <h2 className="macro__title">{era.title}</h2>
        <p className="macro__subtitle">{era.subtitle}</p>
        <p className="macro__role">{era.role}</p>
      </header>
      <ArchivePanel era={era} />
      <h3 className="macro__ask">{present ? 'あなたは、どうする？ ── 正解はまだ、誰も知らない' : 'この時代の当事者として、あなたはどう動く？'}</h3>
      <div className="choices">
        {era.choices.map((c, i) => (
          <ChoiceCard3D
            key={`${era.id}-${i}`}
            choice={c}
            index={i}
            unknown={present}
            highlight={era.isFuture && c.kind === 'heresy' && explosion}
            hint={
              era.isFuture && c.kind === 'heresy'
                ? explosion
                  ? '解放：異端を恐れず生命を燃やしてきたあなたにだけ、この扉は開いている。'
                  : '封印中：無難な道だけでは、この扉の向こうへは届かない（異端IFを3回以上・躍動60以上）。'
                : undefined
            }
            onSelect={() => onChoose(i)}
          />
        ))}
      </div>
    </div>
  );
}
