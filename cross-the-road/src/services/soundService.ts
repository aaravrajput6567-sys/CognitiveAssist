/**
 * Gentle Web Audio arcade chimes for Cross The Road (zero harsh buzzer sounds).
 */
class SoundService {
  private muted: boolean = false;
  private ctx: AudioContext | null = null;

  setMuted(val: boolean) {
    this.muted = val;
  }

  isMuted(): boolean {
    return this.muted;
  }

  private getContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtor();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private playTone(freq: number, durationSec: number, gainLevel = 0.08, type: OscillatorType = 'sine') {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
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

  playHop() {
    this.playTone(440, 0.08, 0.06, 'triangle');
  }

  playSoftSplash() {
    this.playTone(260, 0.16, 0.05, 'sine');
  }

  playGoalFanfare() {
    this.playTone(523.25, 0.12, 0.07, 'triangle');
    setTimeout(() => this.playTone(659.25, 0.12, 0.07, 'triangle'), 90);
    setTimeout(() => this.playTone(783.99, 0.22, 0.08, 'triangle'), 180);
  }
}

export const soundService = new SoundService();
