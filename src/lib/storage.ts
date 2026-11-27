import { DEFAULT_SETTINGS, DIFFICULTIES, MODES } from '../config';
import type { TrainingSettings } from '../types';

const KEY = 'scan-train:settings:v1';

/** Remembers the player's last settings. Storage can be unavailable (private mode, iframes), so failures are ignored. */
export function loadSettings(): TrainingSettings {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return sanitizeSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(raw) });
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: TrainingSettings): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(settings));
  } catch {
    /* ignore */
  }
}

/** Validates settings, falling back to defaults for anything unexpected. */
export function sanitizeSettings(s: Partial<TrainingSettings>): TrainingSettings {
  return {
    durationSec: s.durationSec === 30 || s.durationSec === 60 || s.durationSec === 90 ? s.durationSec : DEFAULT_SETTINGS.durationSec,
    difficulty: s.difficulty && s.difficulty in DIFFICULTIES ? s.difficulty : DEFAULT_SETTINGS.difficulty,
    mode: s.mode && s.mode in MODES ? s.mode : DEFAULT_SETTINGS.mode,
    // Off unless the player explicitly turned it on. Playback only ever starts from the START tap.
    audioEnabled: s.audioEnabled === true,
    audioStyle: s.audioStyle === 'voice' ? 'voice' : 'tone',
  };
}
