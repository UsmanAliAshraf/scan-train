import type { CueDefinition, Difficulty, DurationSec, TrainingMode, TrainingSettings } from './types';

export const COUNTDOWN_MS = 3000;

export const DURATIONS: { value: DurationSec; label: string; hint: string }[] = [
  { value: 30, label: '30', hint: 'Warm-up' },
  { value: 60, label: '60', hint: 'Standard' },
  { value: 90, label: '90', hint: 'Endurance' },
];

export const DIFFICULTIES: Record<Difficulty, { label: string; baseMs: number; hint: string }> = {
  fast: { label: 'Fast', baseMs: 2000, hint: '~2s' },
  moderate: { label: 'Moderate', baseMs: 3000, hint: '~3s' },
  relaxed: { label: 'Relaxed', baseMs: 5000, hint: '~5s' },
};

export const DIFFICULTY_ORDER: Difficulty[] = ['fast', 'moderate', 'relaxed'];

export const MODES: Record<TrainingMode, { label: string; description: string }> = {
  color: { label: 'Colour', description: 'React to red, blue, green or yellow' },
  number: { label: 'Number', description: 'Read a random number from 1 to 9' },
  direction: { label: 'Direction', description: 'Follow up, down, left or right' },
};

export const MODE_ORDER: TrainingMode[] = ['color', 'number', 'direction'];

const COLOR_CUES: CueDefinition[] = [
  { id: 'red', mode: 'color', label: 'RED', spoken: 'Red', toneHz: 392, color: '#FF2D2D', ink: '#FFFFFF' },
  { id: 'blue', mode: 'color', label: 'BLUE', spoken: 'Blue', toneHz: 494, color: '#1F6BFF', ink: '#FFFFFF' },
  { id: 'green', mode: 'color', label: 'GREEN', spoken: 'Green', toneHz: 587, color: '#00C46A', ink: '#04140B' },
  { id: 'yellow', mode: 'color', label: 'YELLOW', spoken: 'Yellow', toneHz: 740, color: '#FFD60A', ink: '#1A1600' },
];

// Pentatonic pitches so the number tones sound musical rather than random.
const NUMBER_PITCHES = [330, 392, 440, 523, 587, 659, 784, 880, 988];
const NUMBER_WORDS = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const NUMBER_CUES: CueDefinition[] = NUMBER_PITCHES.map((hz, i) => ({
  id: `n${i + 1}`,
  mode: 'number',
  label: String(i + 1),
  spoken: NUMBER_WORDS[i],
  toneHz: hz,
}));

const DIRECTION_CUES: CueDefinition[] = [
  { id: 'up', mode: 'direction', label: 'UP', spoken: 'Up', toneHz: 784, rotation: 0 },
  { id: 'right', mode: 'direction', label: 'RIGHT', spoken: 'Right', toneHz: 587, rotation: 90 },
  { id: 'down', mode: 'direction', label: 'DOWN', spoken: 'Down', toneHz: 392, rotation: 180 },
  { id: 'left', mode: 'direction', label: 'LEFT', spoken: 'Left', toneHz: 494, rotation: 270 },
];

export const CUE_POOLS: Record<TrainingMode, CueDefinition[]> = {
  color: COLOR_CUES,
  number: NUMBER_CUES,
  direction: DIRECTION_CUES,
};

export const DEFAULT_SETTINGS: TrainingSettings = {
  durationSec: 60,
  difficulty: 'moderate',
  mode: 'color',
  audioEnabled: false,
  audioStyle: 'tone',
};
