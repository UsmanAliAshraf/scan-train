import { PauseIcon, PlayIcon, StopIcon } from './Icons';

interface TrainingControlsProps {
  paused: boolean;
  onPause: () => void;
  onResume: () => void;
  onRequestEnd: () => void;
}

export function TrainingControls({ paused, onPause, onResume, onRequestEnd }: TrainingControlsProps) {
  return (
    <div className="controls">
      <button
        type="button"
        className="ctrl ctrl--main"
        onClick={paused ? onResume : onPause}
        aria-label={paused ? 'Resume session' : 'Pause session'}
      >
        {paused ? <PlayIcon size={26} /> : <PauseIcon size={26} />}
        <span>{paused ? 'Resume' : 'Pause'}</span>
      </button>
      <button type="button" className="ctrl ctrl--end" onClick={onRequestEnd} aria-label="End session">
        <StopIcon size={22} />
        <span>End</span>
      </button>
    </div>
  );
}
