import type { AudioStyle, CueDefinition } from '../types';

type WebkitWindow = Window & { webkitAudioContext?: typeof AudioContext };

/**
 * Cue audio built on native browser APIs only (Web Audio tones + Speech Synthesis),
 * so nothing is downloaded. Every call is defensive: audio failures never throw
 * into the training session.
 */
class CueAudio {
  private ctx: AudioContext | null = null;
  private voice: SpeechSynthesisVoice | null = null;

  /**
   * Must be called from a user gesture (tap/click). Creates or resumes the audio
   * context and primes speech synthesis, which iOS Safari requires.
   */
  unlock(): void {
    try {
      if (!this.ctx) {
        const Ctor = window.AudioContext ?? (window as WebkitWindow).webkitAudioContext;
        if (Ctor) this.ctx = new Ctor();
      }
      if (this.ctx?.state === 'suspended') void this.ctx.resume().catch(() => {});
      // A near-silent blip inside the gesture fully unlocks output on iOS.
      this.tone(440, 0.02, 0.0001);
    } catch {
      this.ctx = null;
    }
    try {
      if (this.speechAvailable) {
        this.pickVoice();
        const primer = new SpeechSynthesisUtterance(' ');
        primer.volume = 0;
        window.speechSynthesis.speak(primer);
      }
    } catch {
      /* speech is optional */
    }
  }

  get speechAvailable(): boolean {
    return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
  }

  playCue(cue: CueDefinition, style: AudioStyle): void {
    if (style === 'voice' && this.speak(cue.spoken)) return;
    this.tone(cue.toneHz, 0.16, 0.35);
  }

  countdownTick(): void {
    this.tone(660, 0.09, 0.25);
  }

  go(): void {
    this.tone(1046, 0.22, 0.32);
  }

  finish(): void {
    this.tone(784, 0.14, 0.3);
    this.tone(1046, 0.3, 0.3, 0.16);
  }

  /** Stops any speech in progress. */
  stop(): void {
    try {
      if (this.speechAvailable) window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }

  private speak(text: string): boolean {
    if (!this.speechAvailable) return false;
    try {
      const synth = window.speechSynthesis;
      synth.cancel(); // never let spoken cues queue up behind each other
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.15;
      u.pitch = 1;
      u.volume = 1;
      u.lang = 'en-GB';
      if (this.voice) u.voice = this.voice;
      synth.speak(u);
      return true;
    } catch {
      return false;
    }
  }

  private pickVoice(): void {
    try {
      const voices = window.speechSynthesis.getVoices();
      this.voice = voices.find((v) => v.lang.startsWith('en') && v.localService) ?? voices.find((v) => v.lang.startsWith('en')) ?? null;
    } catch {
      this.voice = null;
    }
  }

  private tone(freq: number, durationSec: number, peak: number, delaySec = 0): void {
    const ctx = this.ctx;
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') void ctx.resume().catch(() => {});
      const t0 = ctx.currentTime + delaySec;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      // Short attack and exponential release avoid clicks.
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
      osc.connect(gain).connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + durationSec + 0.02);
    } catch {
      /* ignore */
    }
  }
}

export const cueAudio = new CueAudio();
