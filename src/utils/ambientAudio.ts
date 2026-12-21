/**
 * Procedural Web Audio API ambient fantasy soundscape for DREAM DIARY.
 * Strictly opt-in (starts muted) with zero external audio file dependencies.
 */

const PENTATONIC_FREQS = [
  587.33, // D5
  659.25, // E5
  739.99, // F#5
  880.0,  // A5
  987.77, // B5
  1174.66, // D6
  1318.51, // E6
  1479.98, // F#6
];

class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private chimeTimer: number | null = null;
  private enabled = false;
  private lastHoverAt = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);
      this.masterGain.connect(this.ctx.destination);
      this.startMidnightPad();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private startMidnightPad() {
    if (!this.ctx || !this.masterGain || this.padOscs.length > 0) return;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(420, this.ctx.currentTime);
    filter.Q.setValueAtTime(0.8, this.ctx.currentTime);

    const padGain = this.ctx.createGain();
    padGain.gain.setValueAtTime(0.055, this.ctx.currentTime);

    filter.connect(padGain);
    padGain.connect(this.masterGain);

    // Gentle Dmaj9 drone chord at very low volume
    const chord = [146.83, 220.0, 293.66, 369.99];
    for (let i = 0; i < chord.length; i++) {
      const osc = this.ctx.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(chord[i], this.ctx.currentTime);
      osc.detune.setValueAtTime((i - 1.5) * 4.5, this.ctx.currentTime);

      const voiceGain = this.ctx.createGain();
      voiceGain.gain.setValueAtTime(i < 2 ? 0.32 : 0.16, this.ctx.currentTime);

      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      this.padOscs.push(osc);
    }
  }

  private playSingleChime(freq: number, volume = 0.08, duration = 2.8, delaySec = 0) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime + delaySec;

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    const overEnv = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'sine';
    overtone.frequency.setValueAtTime(freq * 2.0, now);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(volume, now + 0.045);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    overEnv.gain.setValueAtTime(0.0001, now);
    overEnv.gain.exponentialRampToValueAtTime(volume * 0.24, now + 0.025);
    overEnv.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    osc.connect(env);
    overtone.connect(overEnv);
    env.connect(this.masterGain);
    overEnv.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.08);
    overtone.stop(now + duration * 0.55);
  }

  private scheduleAmbientChimes() {
    if (this.chimeTimer !== null) {
      window.clearTimeout(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (!this.enabled) return;

    const nextWait = 2600 + Math.random() * 3400;
    this.chimeTimer = window.setTimeout(() => {
      if (!this.enabled) return;
      const idx = Math.floor(Math.random() * PENTATONIC_FREQS.length);
      this.playSingleChime(PENTATONIC_FREQS[idx], 0.065, 3.4, 0);
      if (Math.random() > 0.52) {
        const idx2 = (idx + 2) % PENTATONIC_FREQS.length;
        this.playSingleChime(PENTATONIC_FREQS[idx2], 0.04, 3.0, 0.34);
      }
      this.scheduleAmbientChimes();
    }, nextWait);
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (next) {
      const ctx = this.ensureContext();
      if (!ctx || !this.masterGain) {
        this.enabled = false;
        return false;
      }
      const now = ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.exponentialRampToValueAtTime(0.55, now + 0.7);
      // Play a welcoming crystalline arpeggio
      this.playFlourish('open');
      this.scheduleAmbientChimes();
    } else {
      if (this.chimeTimer !== null) {
        window.clearTimeout(this.chimeTimer);
        this.chimeTimer = null;
      }
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
        this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);
      }
    }
    return this.enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public playFlourish(kind: 'open' | 'enter' | 'hover') {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    if (kind === 'hover') {
      const nowMs = performance.now();
      if (nowMs - this.lastHoverAt < 260) return;
      this.lastHoverAt = nowMs;
      const freq = PENTATONIC_FREQS[Math.floor(Math.random() * 5) + 2];
      this.playSingleChime(freq, 0.032, 1.35, 0);
      return;
    }
    if (kind === 'open') {
      const notes = [587.33, 739.99, 880.0, 1174.66];
      notes.forEach((f, i) => this.playSingleChime(f, 0.06, 2.8, i * 0.13));
      return;
    }
    if (kind === 'enter') {
      const notes = [587.33, 659.25, 880.0, 1174.66, 1479.98];
      notes.forEach((f, i) => this.playSingleChime(f, 0.075, 3.4, i * 0.095));
    }
  }
}

export const ambientAudio = new AmbientAudioEngine();
