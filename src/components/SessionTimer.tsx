import { formatCountdown } from '../lib/format';

export function SessionTimer({ label, remainingMs, progress }: { label: string; remainingMs: number; progress: number }) {
  const low = remainingMs > 0 && remainingMs <= 5000;
  return (
    <div className={`timer${low ? ' timer--low' : ''}`} role="timer" aria-label="Time remaining">
      <span className="timer__mode">
        <span className="timer__dot" />
        {label}
      </span>
      <span className="timer__value">{formatCountdown(remainingMs)}</span>
      <span className="timer__bar" aria-hidden="true">
        <span style={{ transform: `scaleX(${1 - progress})` }} />
      </span>
    </div>
  );
}
