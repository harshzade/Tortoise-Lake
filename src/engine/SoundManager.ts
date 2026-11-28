import { AudioSettings } from '../types/game';

export type SoundEffect =
  | 'click'
  | 'extract'
  | 'siftSwap'
  | 'splash'
  | 'hint'
  | 'error'
  | 'victory'
  | 'gameOver';

class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientOscA: OscillatorNode | null = null;
  private ambientOscB: OscillatorNode | null = null;
  private ambientStarted = false;

  private settings: AudioSettings = {
    master: 80,
    sfx: 85,
    ambient: 35,
    muted: false,
  };

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyGains();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateSettings(next: Partial<AudioSettings>): AudioSettings {
    this.settings = { ...this.settings, ...next };
    this.applyGains();
    return this.getSettings();
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  private applyGains(): void {
    if (!this.ctx || !this.masterGain || !this.sfxGain || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const masterVal = this.settings.muted ? 0 : this.settings.master / 100;
    const sfxVal = this.settings.sfx / 100;
    const ambientVal = (this.settings.ambient / 100) * 0.08;

    this.masterGain.gain.setTargetAtTime(masterVal, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(sfxVal, now, 0.03);
    this.ambientGain.gain.setTargetAtTime(ambientVal, now, 0.08);
  }

  public startAmbient(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain || this.ambientStarted) return;
    this.ambientStarted = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 240;

    this.ambientOscA = ctx.createOscillator();
    this.ambientOscA.type = 'sine';
    this.ambientOscA.frequency.value = 65.41; // C2 calm pond hum

    this.ambientOscB = ctx.createOscillator();
    this.ambientOscB.type = 'triangle';
    this.ambientOscB.frequency.value = 98.0; // G2 fifth

    this.ambientOscA.connect(filter);
    this.ambientOscB.connect(filter);
    filter.connect(this.ambientGain);

    this.ambientOscA.start();
    this.ambientOscB.start();
  }

  public play(effect: SoundEffect): void {
    if (this.settings.muted || this.settings.master === 0 || this.settings.sfx === 0) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;

    switch (effect) {
      case 'click': {
        this.tone(ctx, 520, 680, 0.06, 'triangle', 0.14, now);
        break;
      }
      case 'splash': {
        this.tone(ctx, 320, 140, 0.16, 'sine', 0.18, now);
        this.tone(ctx, 480, 740, 0.12, 'sine', 0.1, now + 0.05);
        break;
      }
      case 'extract': {
        this.tone(ctx, 440, 660, 0.1, 'triangle', 0.2, now);
        this.tone(ctx, 660, 880, 0.14, 'sine', 0.2, now + 0.07);
        this.tone(ctx, 880, 1174, 0.18, 'sine', 0.16, now + 0.15);
        break;
      }
      case 'siftSwap': {
        this.tone(ctx, 392, 523.25, 0.09, 'sine', 0.16, now);
        this.tone(ctx, 523.25, 659.25, 0.09, 'sine', 0.14, now + 0.06);
        break;
      }
      case 'hint': {
        this.tone(ctx, 587.33, 880, 0.14, 'sine', 0.18, now);
        this.tone(ctx, 880, 1174.66, 0.18, 'triangle', 0.12, now + 0.09);
        break;
      }
      case 'error': {
        this.tone(ctx, 210, 135, 0.16, 'sawtooth', 0.16, now);
        this.tone(ctx, 165, 110, 0.2, 'sawtooth', 0.14, now + 0.12);
        break;
      }
      case 'victory': {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, idx) => {
          this.tone(ctx, freq, freq * 1.01, 0.22, 'triangle', 0.2, now + idx * 0.1);
        });
        break;
      }
      case 'gameOver': {
        const notes = [329.63, 293.66, 246.94, 196.0];
        notes.forEach((freq, idx) => {
          this.tone(ctx, freq, freq * 0.97, 0.24, 'sawtooth', 0.14, now + idx * 0.14);
        });
        break;
      }
    }
  }

  private tone(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType,
    peakGain: number,
    startTime: number
  ): void {
    if (!this.sfxGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(peakGain, startTime + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }
}

export const soundManager = new SoundManager();
