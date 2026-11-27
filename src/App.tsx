import { useCallback, useEffect, useState } from 'react';
import { SessionSummary } from './components/SessionSummary';
import { SetupScreen } from './components/SetupScreen';
import { TrainingScreen } from './components/TrainingScreen';
import { cueAudio } from './lib/audio';
import { enterFullscreen, exitFullscreen } from './lib/fullscreen';
import { loadSettings, sanitizeSettings, saveSettings } from './lib/storage';
import { acquireWakeLock, releaseWakeLock } from './lib/wakeLock';
import type { SessionResult, TrainingSettings } from './types';

type Screen =
  | { name: 'setup' }
  | { name: 'training'; settings: TrainingSettings; runId: number }
  | { name: 'summary'; result: SessionResult };

/** Phones and tablets go full screen on start where the browser allows it. */
const prefersFullscreen = () => typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;

export default function App() {
  const [settings, setSettings] = useState<TrainingSettings>(loadSettings);
  const [screen, setScreen] = useState<Screen>({ name: 'setup' });

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);
  // Each screen starts at the top rather than inheriting the previous screen's scroll.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  /** Called directly from a tap, so audio unlock, wake lock and fullscreen all have a user gesture. */
  const startTraining = useCallback(() => {
    const valid = sanitizeSettings(settings);
    if (valid.audioEnabled) cueAudio.unlock();
    void acquireWakeLock();
    if (prefersFullscreen()) void enterFullscreen();
    setScreen((prev) => (prev.name === 'training' ? prev : { name: 'training', settings: valid, runId: Date.now() }));
  }, [settings]);

  const finishTraining = useCallback((result: SessionResult) => {
    cueAudio.stop();
    void releaseWakeLock();
    void exitFullscreen();
    // Ignore a late completion if the user already left the training screen.
    setScreen((prev) => (prev.name === 'training' ? { name: 'summary', result } : prev));
  }, []);

  const setAudio = useCallback((audioEnabled: boolean) => setSettings((s) => ({ ...s, audioEnabled })), []);

  let content;
  switch (screen.name) {
    case 'setup':
      content = <SetupScreen settings={settings} onChange={setSettings} onStart={startTraining} />;
      break;
    case 'training':
      content = (
        <TrainingScreen key={screen.runId} settings={screen.settings} onAudioChange={setAudio} onComplete={finishTraining} />
      );
      break;
    case 'summary':
      content = (
        <SessionSummary
          result={screen.result}
          onTrainAgain={startTraining}
          onChangeSettings={() => setScreen({ name: 'setup' })}
        />
      );
      break;
  }

  return (
    <div className="app" key={screen.name === 'training' ? `t${screen.runId}` : screen.name}>
      {content}
    </div>
  );
}
