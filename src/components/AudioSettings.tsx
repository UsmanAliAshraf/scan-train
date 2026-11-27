import type { AudioStyle } from '../types';
import { ChoiceGroup } from './ChoiceGroup';
import { SoundOffIcon, SoundOnIcon } from './Icons';

interface AudioSettingsProps {
  enabled: boolean;
  style: AudioStyle;
  voiceAvailable: boolean;
  onToggle: (enabled: boolean) => void;
  onStyleChange: (style: AudioStyle) => void;
}

const STYLES: AudioStyle[] = ['tone', 'voice'];

export function AudioSettings({ enabled, style, voiceAvailable, onToggle, onStyleChange }: AudioSettingsProps) {
  return (
    <div className={`audio${enabled ? ' is-on' : ''}`}>
      <button type="button" role="switch" aria-checked={enabled} className="audio__switch" onClick={() => onToggle(!enabled)}>
        <span className="audio__icon">{enabled ? <SoundOnIcon /> : <SoundOffIcon />}</span>
        <span className="audio__text">
          <span className="audio__title">Audio {enabled ? 'on' : 'off'}</span>
          <span className="audio__desc">{enabled ? 'Each cue also plays a sound' : 'Visual cues only'}</span>
        </span>
        <span className="switch" aria-hidden="true">
          <span className="switch__thumb" />
        </span>
      </button>

      {enabled && voiceAvailable && (
        <ChoiceGroup
          label="Audio style"
          value={style}
          options={STYLES}
          onChange={onStyleChange}
          className="choices--segment"
          optionClassName="choice--segment"
          renderOption={(s) => (
            <>
              <span className="choice__title">{s === 'tone' ? 'Tone' : 'Voice'}</span>
              <span className="choice__hint">{s === 'tone' ? 'Distinct pitch per cue' : 'Spoken cue'}</span>
            </>
          )}
        />
      )}
    </div>
  );
}
