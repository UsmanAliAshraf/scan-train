import { useRef, type KeyboardEvent, type ReactNode } from 'react';

interface ChoiceGroupProps<T extends string | number> {
  label: string;
  value: T;
  options: readonly T[];
  onChange: (value: T) => void;
  renderOption: (value: T, selected: boolean) => ReactNode;
  className?: string;
  optionClassName?: string;
}

/**
 * Accessible single-select group (ARIA radiogroup) rendered as tappable cards.
 * Arrow keys move the selection, matching native radio behaviour.
 */
export function ChoiceGroup<T extends string | number>({
  label,
  value,
  options,
  onChange,
  renderOption,
  className = '',
  optionClassName = '',
}: ChoiceGroupProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const delta = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
    if (!delta) return;
    e.preventDefault();
    const next = (index + delta + options.length) % options.length;
    onChange(options[next]);
    refs.current[next]?.focus();
  };

  return (
    <div role="radiogroup" aria-label={label} className={`choices ${className}`}>
      {options.map((opt, i) => {
        const selected = opt === value;
        return (
          <button
            key={String(opt)}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            className={`choice ${optionClassName}${selected ? ' is-selected' : ''}`}
            onClick={() => onChange(opt)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {renderOption(opt, selected)}
          </button>
        );
      })}
    </div>
  );
}
