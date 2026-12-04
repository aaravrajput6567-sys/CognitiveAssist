/**
 * Gentle Web Audio chimes for Symbol Race (no harsh buzzers).
 */
class SoundService {
  private muted: boolean = false;
  private ctx: AudioContext | null = null;

  setMuted(val: boolean) {
    this.muted = val;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!this.ctx) this.ctx = new AudioCtor();
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }

  private playTone(freq: number, durationSec: number, gainLevel = 0.07) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(gainLevel, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + durationSec);
    } catch {
      // Ignore audio block errors
    }
  }

  playCorrect() {
    this.playTone(659.25, 0.09, 0.07);
  }

  playHoldClear() {
    this.playTone(523.25, 0.08, 0.06);
    setTimeout(() => this.playTone(783.99, 0.12, 0.07), 70);
  }

  playSoftNudge() {
    this.playTone(280, 0.14, 0.05);
  }
}

export const soundService = new SoundService();
