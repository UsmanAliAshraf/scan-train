import { DIFFICULTIES, DIFFICULTY_ORDER } from '../config';
import type { Difficulty } from '../types';
import { ChoiceGroup } from './ChoiceGroup';

/** Tempo bars: more bars = faster cue rate. */
const TEMPO: Record<Difficulty, number> = { fast: 3, moderate: 2, relaxed: 1 };

export function DifficultySelector({ value, onChange }: { value: Difficulty; onChange: (d: Difficulty) => void }) {
  return (
    <ChoiceGroup
      label="Cue frequency"
      value={value}
      options={DIFFICULTY_ORDER}
      onChange={onChange}
      className="choices--row"
      optionClassName="choice--stat"
      renderOption={(d) => (
        <>
          <span className="tempo" aria-hidden="true">
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < TEMPO[d] ? 'on' : ''} />
            ))}
          </span>
          <span className="choice__big choice__big--sm">{DIFFICULTIES[d].hint}</span>
          <span className="choice__hint">{DIFFICULTIES[d].label}</span>
        </>
      )}
    />
  );
}
