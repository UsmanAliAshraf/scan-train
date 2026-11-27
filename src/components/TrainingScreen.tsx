import { useCallback, useEffect, useState } from 'react';
import { MODES } from '../config';
import { useTrainingSession } from '../hooks/useTrainingSession';
import { cueAudio } from '../lib/audio';
import { enterFullscreen, exitFullscreen, isFullscreen, isFullscreenSupported, onFullscreenChange } from '../lib/fullscreen';
import { acquireWakeLock, releaseWakeLock } from '../lib/wakeLock';
import type { SessionResult, TrainingSettings } from '../types';
import { ExitFullscreenIcon, FullscreenIcon, SoundOffIcon, SoundOnIcon } from './Icons';
import { PauseOverlay } from './PauseOverlay';
import { SessionTimer } from './SessionTimer';
import { TrainingControls } from './TrainingControls';
import { TrainingCue } from './TrainingCue';

interface TrainingScreenProps {
  settings: TrainingSettings;
  onAudioChange: (enabled: boolean) => void;
  onComplete: (result: SessionResult) => void;
}

type Overlay = 'none' | 'paused' | 'confirm-end';

export function TrainingScreen({ settings, onAudioChange, onComplete }: TrainingScreenProps) {
  const [audioOn, setAudioOn] = useState(settings.audioEnabled);
  const [overlay, setOverlay] = useState<Overlay>('none');
  const [fullscreen, setFullscreen] = useState(isFullscreen);
  const fsSupported = isFullscreenSupported();

  const { snapshot, pause, resume, stop } = useTrainingSession(settings, { enabled: audioOn, style: settings.audioStyle }, onComplete);
  const { phase } = snapshot;
  const active = phase === 'countdown' || phase === 'running';

  const openOverlay = useCallback(
    (kind: Exclude<Overlay, 'none'>) => {
      pause();
      setOverlay(kind);
    },
    [pause],
  );

  const handleResume = useCallback(() => {
    setOverlay('none');
    resume();
  }, [resume]);

  // Keep the screen awake only while the session is actually running.
  useEffect(() => {
    if (active) void acquireWakeLock();
    else void releaseWakeLock();
  }, [active]);
  useEffect(
    () => () => {
      void releaseWakeLock();
    },
    [],
  );

  // Backgrounding the tab pauses training: timers are throttled there and cues would go unseen.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') openOverlay('paused');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [openOverlay]);

  useEffect(() => onFullscreenChange(() => setFullscreen(isFullscreen())), []);

  // Desktop shortcuts: Space toggles pause, Escape asks to end.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.repeat || phase === 'finished') return;
      if (e.code === 'Space') {
        e.preventDefault();
        if (overlay === 'none') openOverlay('paused');
        else handleResume();
      } else if (e.key === 'Escape') {
        if (overlay === 'confirm-end') handleResume();
        else openOverlay('confirm-end');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [overlay, phase, openOverlay, handleResume]);

  const toggleAudio = () => {
    const next = !audioOn;
    if (next) cueAudio.unlock(); // this tap is the user gesture browsers require
    else cueAudio.stop();
    setAudioOn(next);
    onAudioChange(next);
  };

  const toggleFullscreen = () => void (fullscreen ? exitFullscreen() : enterFullscreen());

  const cueColor = settings.mode === 'color' && snapshot.cue && !snapshot.pausedInCountdown ? snapshot.cue.def.color : undefined;

  return (
    <div
      className={`training training--${settings.mode}${cueColor ? ' has-color' : ''}`}
      style={cueColor ? { backgroundColor: cueColor } : undefined}
    >
      {cueColor && <span key={snapshot.cue?.seq} className="training__flash" aria-hidden="true" />}

      <header className="training__bar">
        <div className="training__tools training__tools--start">
          <button
            type="button"
            className={`icon-btn${audioOn ? ' is-on' : ''}`}
            onClick={toggleAudio}
            aria-pressed={audioOn}
            aria-label={audioOn ? 'Turn audio off' : 'Turn audio on'}
          >
            {audioOn ? <SoundOnIcon /> : <SoundOffIcon />}
          </button>
        </div>
        <SessionTimer label={`${MODES[settings.mode].label} mode`} remainingMs={snapshot.remainingMs} progress={snapshot.progress} />
        <div className="training__tools">
          {fsSupported && (
            <button
              type="button"
              className="icon-btn"
              onClick={toggleFullscreen}
              aria-label={fullscreen ? 'Exit full screen' : 'Enter full screen'}
            >
              {fullscreen ? <ExitFullscreenIcon /> : <FullscreenIcon />}
            </button>
          )}
        </div>
      </header>

      <main className="training__stage">
        <TrainingCue mode={settings.mode} snapshot={snapshot} />
      </main>

      <footer className="training__footer">
        <TrainingControls
          paused={phase === 'paused'}
          onPause={() => openOverlay('paused')}
          onResume={handleResume}
          onRequestEnd={() => openOverlay('confirm-end')}
        />
      </footer>

      {overlay !== 'none' && phase === 'paused' && (
        <PauseOverlay
          variant={overlay}
          elapsedMs={snapshot.elapsedMs}
          plannedMs={settings.durationSec * 1000}
          onResume={handleResume}
          onEnd={stop}
        />
      )}
    </div>
  );
}
