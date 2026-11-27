import { DIFFICULTIES, MODES } from '../config';
import { cueAudio } from '../lib/audio';
import type { TrainingSettings } from '../types';
import { AudioSettings } from './AudioSettings';
import { BrandMark } from './BrandMark';
import { DifficultySelector } from './DifficultySelector';
import { DurationSelector } from './DurationSelector';
import { PlayIcon } from './Icons';
import { ModeSelector } from './ModeSelector';
import { SettingsSection } from './SettingsSection';

interface SetupScreenProps {
  settings: TrainingSettings;
  onChange: (settings: TrainingSettings) => void;
  onStart: () => void;
}

export function SetupScreen({ settings, onChange, onStart }: SetupScreenProps) {
  const update = <K extends keyof TrainingSettings>(key: K, value: TrainingSettings[K]) => onChange({ ...settings, [key]: value });
  const approxCues = Math.round(settings.durationSec / (DIFFICULTIES[settings.difficulty].baseMs / 1000));

  return (
    <div className="setup">
      <div className="setup__scroll">
        <header className="setup__header">
          <BrandMark />
          <h1 className="setup__title">Football Cognitive Training</h1>
          <p className="status-pill">
            <span className="status-pill__dot" />
            Reaction &amp; awareness training
          </p>
          <p className="setup__lede">
            Prop your phone up in front of you. React to every cue while keeping the ball under control.
          </p>
        </header>

        <SettingsSection index="01" title="Training mode">
          <ModeSelector value={settings.mode} onChange={(v) => update('mode', v)} />
        </SettingsSection>

        <SettingsSection index="02" title="Duration">
          <DurationSelector value={settings.durationSec} onChange={(v) => update('durationSec', v)} />
        </SettingsSection>

        <SettingsSection index="03" title="Cue frequency" aside="Randomised timing">
          <DifficultySelector value={settings.difficulty} onChange={(v) => update('difficulty', v)} />
        </SettingsSection>

        <SettingsSection index="04" title="Audio">
          <AudioSettings
            enabled={settings.audioEnabled}
            style={settings.audioStyle}
            voiceAvailable={cueAudio.speechAvailable}
            onToggle={(v) => update('audioEnabled', v)}
            onStyleChange={(v) => update('audioStyle', v)}
          />
        </SettingsSection>
      </div>

      <footer className="setup__footer">
        <p className="setup__summary">
          <strong>{MODES[settings.mode].label}</strong>
          <span>{settings.durationSec}s</span>
          <span>{DIFFICULTIES[settings.difficulty].label}</span>
          <span>≈ {approxCues} cues</span>
        </p>
        <button type="button" className="btn btn--primary btn--xl" onClick={onStart}>
          <PlayIcon size={22} />
          Start training
        </button>
      </footer>
    </div>
  );
}
