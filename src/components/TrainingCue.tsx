import type { ActiveCue, SessionSnapshot, TrainingMode } from '../types';
import { CueArrow } from './Icons';

interface TrainingCueProps {
  mode: TrainingMode;
  snapshot: SessionSnapshot;
}

/** The stimulus area: countdown, then the current cue rendered as large as the viewport allows. */
export function TrainingCue({ mode, snapshot }: TrainingCueProps) {
  const { cue, countdownValue, phase, pausedInCountdown } = snapshot;
  const inCountdown = phase === 'countdown' || pausedInCountdown;

  if (inCountdown) {
    return (
      <div className="stage">
        <div className="countdown" key={countdownValue}>
          <span className="countdown__label">Get ready</span>
          <span className="countdown__value">{countdownValue}</span>
        </div>
      </div>
    );
  }

  if (!cue) {
    return (
      <div className="stage">
        <span className="stage__go">GO</span>
      </div>
    );
  }

  return (
    <div className="stage" aria-live="assertive" aria-atomic="true">
      <CueVisual key={cue.seq} mode={mode} cue={cue} />
    </div>
  );
}

function CueVisual({ mode, cue }: { mode: TrainingMode; cue: ActiveCue }) {
  const { def } = cue;
  if (mode === 'color') {
    return (
      <span className="cue cue--color" style={{ color: def.ink }}>
        {def.label}
      </span>
    );
  }
  if (mode === 'number') {
    return (
      <span className="cue cue--number" aria-label={def.spoken}>
        {def.label}
      </span>
    );
  }
  return (
    <span className="cue cue--direction" role="img" aria-label={def.label}>
      <CueArrow rotation={def.rotation} className="cue__arrow" />
    </span>
  );
}
