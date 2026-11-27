import type { CueDefinition } from '../types';

export type Rng = () => number;

/** Variation applied around the baseline interval (±40%). */
const INTERVAL_SPREAD = 0.4;
/** Never fire cues closer together than this, whatever the difficulty. */
const MIN_INTERVAL_MS = 1000;

/**
 * Next gap between cues: the difficulty baseline with ±40% random variation,
 * clamped to sensible bounds so cues are never frantic or stall.
 * Fast (2s) → 1.2–2.8s, Moderate (3s) → 1.8–4.2s, Relaxed (5s) → 3.0–7.0s.
 */
export function nextCueInterval(baseMs: number, rng: Rng = Math.random): number {
  const factor = 1 - INTERVAL_SPREAD + rng() * INTERVAL_SPREAD * 2;
  const min = Math.max(MIN_INTERVAL_MS, baseMs * (1 - INTERVAL_SPREAD));
  const max = baseMs * (1 + INTERVAL_SPREAD);
  return Math.min(max, Math.max(min, baseMs * factor));
}

/** Delay before the first cue after "GO": short so the player engages straight away. */
export function firstCueDelay(rng: Rng = Math.random): number {
  return 700 + rng() * 600;
}

/** Picks a random cue, avoiding an immediate repeat of the previous cue when possible. */
export function pickCue(pool: CueDefinition[], previousId: string | null, rng: Rng = Math.random): CueDefinition {
  const candidates = pool.length > 1 && previousId ? pool.filter((c) => c.id !== previousId) : pool;
  return candidates[Math.floor(rng() * candidates.length)] ?? pool[0];
}
