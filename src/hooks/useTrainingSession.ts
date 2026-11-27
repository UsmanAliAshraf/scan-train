import { useCallback, useEffect, useRef, useState } from 'react';
import { cueAudio } from '../lib/audio';
import { SessionEngine } from '../lib/sessionEngine';
import type { AudioStyle, SessionResult, SessionSnapshot, TrainingSettings } from '../types';

interface AudioPrefs {
  enabled: boolean;
  style: AudioStyle;
}

function sameSnapshot(a: SessionSnapshot, b: SessionSnapshot): boolean {
  return (
    a.phase === b.phase &&
    a.elapsedMs === b.elapsedMs &&
    a.countdownValue === b.countdownValue &&
    a.cueCount === b.cueCount &&
    a.pausedInCountdown === b.pausedInCountdown
  );
}

/**
 * Runs a SessionEngine on a single requestAnimationFrame loop and exposes its
 * state to React. One engine and one loop per mounted session, so timers can
 * never be duplicated; unmounting tears everything down.
 */
export function useTrainingSession(
  settings: TrainingSettings,
  audio: AudioPrefs,
  onComplete: (result: SessionResult) => void,
) {
  const engineRef = useRef<SessionEngine | null>(null);
  const audioRef = useRef(audio);
  audioRef.current = audio;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [snapshot, setSnapshot] = useState<SessionSnapshot>(() => new SessionEngine(settings).snapshot());

  useEffect(() => {
    const sound = (fn: () => void) => {
      if (audioRef.current.enabled) fn();
    };
    const engine = new SessionEngine(settings, {
      onCountdownTick: () => sound(() => cueAudio.countdownTick()),
      onGo: () => sound(() => cueAudio.go()),
      onCue: (cue) => sound(() => cueAudio.playCue(cue, audioRef.current.style)),
      onComplete: (result) => {
        if (result.completed) sound(() => cueAudio.finish());
        // Defer so the parent's state update never happens mid-render or mid-loop.
        queueMicrotask(() => onCompleteRef.current(result));
      },
    });
    engineRef.current = engine;
    engine.start();

    let frame = 0;
    const loop = () => {
      engine.update();
      const next = engine.snapshot();
      setSnapshot((prev) => (sameSnapshot(prev, next) ? prev : next));
      if (!engine.isFinished) frame = requestAnimationFrame(loop);
    };
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      cueAudio.stop();
      engineRef.current = null;
    };
  }, [settings]);

  const pause = useCallback(() => {
    engineRef.current?.pause();
    cueAudio.stop();
    if (engineRef.current) setSnapshot(engineRef.current.snapshot());
  }, []);

  const resume = useCallback(() => {
    engineRef.current?.resume();
    if (engineRef.current) setSnapshot(engineRef.current.snapshot());
  }, []);

  /** Ends the session early; the result arrives through onComplete. */
  const stop = useCallback(() => {
    cueAudio.stop();
    engineRef.current?.stop();
  }, []);

  return { snapshot, pause, resume, stop };
}
