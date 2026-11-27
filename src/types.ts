export type TrainingMode = 'color' | 'number' | 'direction';
export type Difficulty = 'fast' | 'moderate' | 'relaxed';
export type DurationSec = 30 | 60 | 90;
export type AudioStyle = 'tone' | 'voice';

export interface TrainingSettings {
  durationSec: DurationSec;
  difficulty: Difficulty;
  mode: TrainingMode;
  audioEnabled: boolean;
  audioStyle: AudioStyle;
}

/** A single possible stimulus within a mode. */
export interface CueDefinition {
  id: string;
  mode: TrainingMode;
  /** Short on-screen label, e.g. "RED", "7", "LEFT". */
  label: string;
  /** Text used for spoken cues. */
  spoken: string;
  /** Tone frequency used for beep cues, so each cue has a distinct pitch. */
  toneHz: number;
  /** Colour mode only. */
  color?: string;
  /** Text colour that stays legible on top of `color`. */
  ink?: string;
  /** Direction mode only: arrow rotation in degrees (0 = up). */
  rotation?: number;
}

/** A cue that has been presented; `seq` changes on every presentation. */
export interface ActiveCue {
  def: CueDefinition;
  seq: number;
}

export type SessionPhase = 'countdown' | 'running' | 'paused' | 'finished';

export interface SessionSnapshot {
  phase: SessionPhase;
  /** True if the session was paused before the countdown had finished. */
  pausedInCountdown: boolean;
  /** 3, 2, 1 during the countdown; 0 afterwards. */
  countdownValue: number;
  elapsedMs: number;
  remainingMs: number;
  /** 0..1 progress through the planned session. */
  progress: number;
  cueCount: number;
  cue: ActiveCue | null;
}

export interface SessionResult {
  settings: TrainingSettings;
  plannedMs: number;
  trainedMs: number;
  cueCount: number;
  completed: boolean;
  /** Times each cue id was presented. */
  cueTally: Record<string, number>;
}
