import { DURATIONS } from '../config';
import type { DurationSec } from '../types';
import { ChoiceGroup } from './ChoiceGroup';

const VALUES = DURATIONS.map((d) => d.value);

export function DurationSelector({ value, onChange }: { value: DurationSec; onChange: (d: DurationSec) => void }) {
  return (
    <ChoiceGroup
      label="Session duration"
      value={value}
      options={VALUES}
      onChange={onChange}
      className="choices--row"
      optionClassName="choice--stat"
      renderOption={(v) => {
        const d = DURATIONS.find((x) => x.value === v)!;
        return (
          <>
            <span className="choice__big">
              {d.label}
              <small>SEC</small>
            </span>
            <span className="choice__hint">{d.hint}</span>
          </>
        );
      }}
    />
  );
}
