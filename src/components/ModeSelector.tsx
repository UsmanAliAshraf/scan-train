import { CUE_POOLS, MODES, MODE_ORDER } from '../config';
import type { TrainingMode } from '../types';
import { ChoiceGroup } from './ChoiceGroup';
import { CueArrow } from './Icons';

function ModePreview({ mode }: { mode: TrainingMode }) {
  if (mode === 'color') {
    return (
      <span className="mode-preview mode-preview--color">
        {CUE_POOLS.color.map((c) => (
          <span key={c.id} style={{ background: c.color }} />
        ))}
      </span>
    );
  }
  if (mode === 'number') return <span className="mode-preview mode-preview--number">7</span>;
  return (
    <span className="mode-preview mode-preview--direction">
      <CueArrow rotation={90} />
    </span>
  );
}

export function ModeSelector({ value, onChange }: { value: TrainingMode; onChange: (m: TrainingMode) => void }) {
  return (
    <ChoiceGroup
      label="Training mode"
      value={value}
      options={MODE_ORDER}
      onChange={onChange}
      className="choices--modes"
      optionClassName="choice--mode"
      renderOption={(mode) => (
        <>
          <ModePreview mode={mode} />
          <span className="choice__text">
            <span className="choice__title">{MODES[mode].label}</span>
            <span className="choice__desc">{MODES[mode].description}</span>
          </span>
          <span className="choice__radio" aria-hidden="true" />
        </>
      )}
    />
  );
}
