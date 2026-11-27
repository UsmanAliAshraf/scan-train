import { CUE_POOLS, DIFFICULTIES, MODES } from '../config';
import { formatElapsed } from '../lib/format';
import type { CueDefinition, SessionResult } from '../types';
import { BrandMark } from './BrandMark';
import { CheckIcon, CueArrow, FlagIcon, RepeatIcon, SlidersIcon } from './Icons';

interface SessionSummaryProps {
  result: SessionResult;
  onTrainAgain: () => void;
  onChangeSettings: () => void;
}

function CueSwatch({ def }: { def: CueDefinition }) {
  if (def.mode === 'color') return <span className="swatch" style={{ background: def.color }} />;
  if (def.mode === 'direction')
    return (
      <span className="swatch swatch--glyph">
        <CueArrow rotation={def.rotation} />
      </span>
    );
  return <span className="swatch swatch--glyph swatch--num">{def.label}</span>;
}

export function SessionSummary({ result, onTrainAgain, onChangeSettings }: SessionSummaryProps) {
  const { settings, plannedMs, trainedMs, cueCount, completed, cueTally } = result;
  const pct = Math.round((trainedMs / plannedMs) * 100);
  const difficulty = DIFFICULTIES[settings.difficulty];
  const pool = CUE_POOLS[settings.mode];
  const maxTally = Math.max(1, ...pool.map((c) => cueTally[c.id] ?? 0));
  const cueRate = cueCount > 1 ? (trainedMs / 1000 / cueCount).toFixed(1) : null;

  return (
    <div className="summary">
      <div className="summary__inner">
        <BrandMark compact />

        <header className="summary__header">
          <span className={`summary__badge${completed ? '' : ' summary__badge--early'}`}>
            {completed ? <CheckIcon size={30} /> : <FlagIcon size={26} />}
          </span>
          <h1 className="summary__title">{completed ? 'Session complete' : 'Session ended'}</h1>
          <p className="summary__sub">{completed ? 'Full session finished. Good work.' : 'Ended early. Here is what you trained.'}</p>
        </header>

        <div className="stats">
          <div className="stat stat--hero">
            <span className="stat__label">Time trained</span>
            <span className="stat__value">{formatElapsed(trainedMs)}</span>
            <span className="meter" aria-hidden="true">
              <span style={{ transform: `scaleX(${trainedMs / plannedMs})` }} />
            </span>
            <span className="stat__foot">
              {pct}% of {formatElapsed(plannedMs)} planned
            </span>
          </div>
          <div className="stat stat--hero">
            <span className="stat__label">Cues displayed</span>
            <span className="stat__value">{cueCount}</span>
            <span className="stat__foot stat__foot--push">{cueRate ? `One every ${cueRate}s on average` : cueCount === 1 ? 'Single cue shown' : 'No cues were shown'}</span>
          </div>
        </div>

        <dl className="details">
          <div>
            <dt>Mode</dt>
            <dd>{MODES[settings.mode].label}</dd>
          </div>
          <div>
            <dt>Cue frequency</dt>
            <dd>
              {difficulty.label} <span>{difficulty.hint}</span>
            </dd>
          </div>
          <div>
            <dt>Planned duration</dt>
            <dd>{settings.durationSec}s</dd>
          </div>
          <div>
            <dt>Audio</dt>
            <dd>{settings.audioEnabled ? (settings.audioStyle === 'voice' ? 'Voice' : 'Tone') : 'Off'}</dd>
          </div>
        </dl>

        {cueCount > 0 && (
          <section className="breakdown" aria-label="Cue breakdown">
            <h2 className="breakdown__title">Cue breakdown</h2>
            <ul>
              {pool.map((def) => {
                const n = cueTally[def.id] ?? 0;
                return (
                  <li key={def.id}>
                    <CueSwatch def={def} />
                    <span className="breakdown__name">{def.mode === 'number' ? `Number ${def.label}` : def.spoken}</span>
                    <span className="breakdown__bar">
                      <span style={{ transform: `scaleX(${n / maxTally})` }} />
                    </span>
                    <span className="breakdown__n">{n}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        <div className="summary__actions">
          <button type="button" className="btn btn--primary btn--xl" onClick={onTrainAgain}>
            <RepeatIcon size={22} />
            Train again
          </button>
          <button type="button" className="btn btn--ghost btn--xl" onClick={onChangeSettings}>
            <SlidersIcon size={22} />
            Change settings
          </button>
        </div>
      </div>
    </div>
  );
}
