const MUTE_KEY = 'dragonwood_muted';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted: boolean;

  constructor() {
    try {
      this.muted = localStorage.getItem(MUTE_KEY) === '1';
    } catch {
      this.muted = false;
    }
  }

  isMuted(): boolean {
    return this.muted;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    try {
      localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
    } catch {
      // ignore storage errors
    }
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainVal = 0.08,
    delay = 0,
    freqEnd?: number
  ): void {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (freqEnd !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(freqEnd, now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainVal, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCardClick(): void {
    this.tone(420, 0.06, 'triangle', 0.06, 0, 560);
  }

  playCardDraw(): void {
    this.tone(280, 0.09, 'sine', 0.05, 0, 520);
  }

  playDiceRoll(): void {
    for (let i = 0; i < 4; i += 1) {
      this.tone(180 + Math.random() * 240, 0.055, 'square', 0.035, i * 0.06);
    }
  }

  playCaptureSuccess(): void {
    this.tone(523.25, 0.18, 'triangle', 0.09, 0);
    this.tone(659.25, 0.18, 'triangle', 0.09, 0.08);
    this.tone(783.99, 0.28, 'triangle', 0.1, 0.16);
  }

  playDragonSlain(): void {
    this.tone(261.63, 0.28, 'sawtooth', 0.06, 0);
    this.tone(392.0, 0.28, 'triangle', 0.08, 0.1);
    this.tone(523.25, 0.35, 'triangle', 0.09, 0.22);
    this.tone(659.25, 0.45, 'triangle', 0.09, 0.34);
    this.tone(783.99, 0.65, 'triangle', 0.11, 0.46);
  }

  playCaptureFail(): void {
    this.tone(260, 0.22, 'sawtooth', 0.05, 0, 175);
    this.tone(195, 0.32, 'triangle', 0.07, 0.14, 130);
  }

  playLuckyLadybug(): void {
    this.tone(659.25, 0.12, 'sine', 0.08, 0);
    this.tone(880, 0.14, 'sine', 0.08, 0.08);
    this.tone(1174.66, 0.25, 'sine', 0.09, 0.16);
  }

  playEventHorn(): void {
    this.tone(220, 0.32, 'sawtooth', 0.05, 0, 293.66);
    this.tone(293.66, 0.42, 'triangle', 0.08, 0.12);
  }
}

export const sound = new SoundEngine();
