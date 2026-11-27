import { COUNTDOWN_MS, CUE_POOLS, DIFFICULTIES } from '../config';
import type { ActiveCue, CueDefinition, SessionResult, SessionSnapshot, TrainingSettings } from '../types';
import { firstCueDelay, nextCueInterval, pickCue, type Rng } from './random';

/** No new cue is presented this close to the end; it would vanish before it registers. */
const END_GUARD_MS = 400;

export interface SessionEngineEvents {
  onCountdownTick?: (value: number) => void;
  onGo?: () => void;
  onCue?: (cue: CueDefinition) => void;
  onComplete?: (result: SessionResult) => void;
}

export interface SessionEngineOptions {
  now?: () => number;
  rng?: Rng;
}

/**
 * Framework-agnostic training session.
 *
 * Time is derived from timestamps, never from counting ticks, so the clock stays
 * accurate even when frames or timers are delayed. A single "clock" covers the
 * 3-2-1 countdown followed by the session itself. Pausing freezes the clock, and
 * cues are scheduled against session time, so a paused session can never emit a
 * cue and resuming continues exactly where it stopped.
 *
 * The engine owns no timers: the host calls `update()` (e.g. every animation frame).
 */
export class SessionEngine {
  private readonly durationMs: number;
  private readonly baseIntervalMs: number;
  private readonly pool: CueDefinition[];
  private readonly now: () => number;
  private readonly rng: Rng;

  private phase: 'idle' | 'running' | 'paused' | 'finished' = 'idle';
  private accumulatedMs = 0;
  private runStartedAt = 0;
  private lastCountdownValue = -1;
  private goFired = false;
  private nextCueAt: number;
  private cue: ActiveCue | null = null;
  private cueCount = 0;
  private cueTally: Record<string, number> = {};
  private result: SessionResult | null = null;

  constructor(
    private readonly settings: TrainingSettings,
    private readonly events: SessionEngineEvents = {},
    options: SessionEngineOptions = {},
  ) {
    this.durationMs = settings.durationSec * 1000;
    this.baseIntervalMs = DIFFICULTIES[settings.difficulty].baseMs;
    this.pool = CUE_POOLS[settings.mode];
    this.now = options.now ?? (() => performance.now());
    this.rng = options.rng ?? Math.random;
    this.nextCueAt = firstCueDelay(this.rng);
  }

  start(): void {
    if (this.phase !== 'idle') return;
    this.phase = 'running';
    this.runStartedAt = this.now();
  }

  pause(): void {
    if (this.phase !== 'running') return;
    this.update();
    if (this.phase !== 'running') return; // the update may have completed the session
    this.accumulatedMs += this.now() - this.runStartedAt;
    this.phase = 'paused';
  }

  resume(): void {
    if (this.phase !== 'paused') return;
    this.runStartedAt = this.now();
    this.phase = 'running';
  }

  /** Ends the session early and returns the result (idempotent). */
  stop(): SessionResult {
    if (this.phase === 'running') this.update();
    if (this.result) return this.result;
    if (this.phase === 'running') this.accumulatedMs += this.now() - this.runStartedAt;
    return this.finish(false);
  }

  get isFinished(): boolean {
    return this.phase === 'finished';
  }

  /** Advances the session: countdown ticks, due cues, and automatic completion. */
  update(): void {
    if (this.phase !== 'running') return;
    const clock = this.clockMs();

    if (clock < COUNTDOWN_MS) {
      const value = Math.ceil((COUNTDOWN_MS - clock) / 1000);
      if (value !== this.lastCountdownValue) {
        this.lastCountdownValue = value;
        this.events.onCountdownTick?.(value);
      }
      return;
    }

    if (!this.goFired) {
      this.goFired = true;
      this.events.onGo?.();
    }

    const elapsed = clock - COUNTDOWN_MS;
    if (elapsed >= this.durationMs) {
      this.accumulatedMs = COUNTDOWN_MS + this.durationMs;
      this.finish(true);
      return;
    }

    // Emit at most one cue per update; if updates were delayed, skip ahead rather than burst.
    if (elapsed >= this.nextCueAt && elapsed < this.durationMs - END_GUARD_MS) {
      this.emitCue();
      this.nextCueAt = elapsed + nextCueInterval(this.baseIntervalMs, this.rng);
    }
  }

  snapshot(): SessionSnapshot {
    const clock = this.clockMs();
    const inCountdown = clock < COUNTDOWN_MS;
    const elapsedMs = Math.min(this.durationMs, Math.max(0, clock - COUNTDOWN_MS));
    return {
      phase:
        this.phase === 'finished' ? 'finished' : this.phase === 'paused' ? 'paused' : inCountdown ? 'countdown' : 'running',
      pausedInCountdown: this.phase === 'paused' && inCountdown,
      countdownValue: inCountdown ? Math.ceil((COUNTDOWN_MS - clock) / 1000) : 0,
      elapsedMs,
      remainingMs: this.durationMs - elapsedMs,
      progress: elapsedMs / this.durationMs,
      cueCount: this.cueCount,
      cue: this.cue,
    };
  }

  private clockMs(): number {
    return this.phase === 'running' ? this.accumulatedMs + (this.now() - this.runStartedAt) : this.accumulatedMs;
  }

  private emitCue(): void {
    const def = pickCue(this.pool, this.cue?.def.id ?? null, this.rng);
    this.cueCount += 1;
    this.cueTally[def.id] = (this.cueTally[def.id] ?? 0) + 1;
    this.cue = { def, seq: this.cueCount };
    this.events.onCue?.(def);
  }

  private finish(completed: boolean): SessionResult {
    this.phase = 'finished';
    const trainedMs = Math.min(this.durationMs, Math.max(0, this.accumulatedMs - COUNTDOWN_MS));
    this.result = {
      settings: this.settings,
      plannedMs: this.durationMs,
      trainedMs,
      cueCount: this.cueCount,
      completed,
      cueTally: { ...this.cueTally },
    };
    this.events.onComplete?.(this.result);
    return this.result;
  }
}
