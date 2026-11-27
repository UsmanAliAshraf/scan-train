import { useEffect, useRef } from 'react';
import { formatElapsed } from '../lib/format';
import { FlagIcon, PlayIcon } from './Icons';

interface PauseOverlayProps {
  variant: 'paused' | 'confirm-end';
  elapsedMs: number;
  plannedMs: number;
  onResume: () => void;
  onEnd: () => void;
}

export function PauseOverlay({ variant, elapsedMs, plannedMs, onResume, onEnd }: PauseOverlayProps) {
  const primaryRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    primaryRef.current?.focus();
  }, [variant]);
  const confirming = variant === 'confirm-end';

  return (
    <div className="overlay" role="dialog" aria-modal="true" aria-labelledby="overlay-title">
      <div className="overlay__panel">
        <span className="overlay__kicker">{confirming ? 'Session paused' : 'Timer stopped'}</span>
        <h2 id="overlay-title" className="overlay__title">
          {confirming ? 'End session?' : 'Paused'}
        </h2>
        <p className="overlay__meta">
          <strong>{formatElapsed(elapsedMs)}</strong> of {formatElapsed(plannedMs)} trained
        </p>
        <div className="overlay__actions">
          <button ref={primaryRef} type="button" className="btn btn--primary btn--xl" onClick={onResume}>
            <PlayIcon size={22} />
            {confirming ? 'Keep training' : 'Resume'}
          </button>
          <button type="button" className={`btn btn--xl ${confirming ? 'btn--danger' : 'btn--ghost'}`} onClick={onEnd}>
            <FlagIcon size={20} />
            End session
          </button>
        </div>
      </div>
    </div>
  );
}
