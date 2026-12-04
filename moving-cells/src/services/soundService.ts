class SoundService {
  private ctx: AudioContext | null = null;
  private muted = false;

  setMuted(val: boolean) {
    this.muted = val;
  }

  private getCtx(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private tone(freq: number, dur: number, delay = 0, vol = 0.08) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);
    gain.gain.setValueAtTime(0.0001, ctx.currentTime + delay);
    gain.gain.linearRampToValueAtTime(vol, ctx.currentTime + delay + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(ctx.currentTime + delay);
    osc.stop(ctx.currentTime + delay + dur + 0.02);
  }

  playFound(stepIndex = 0) {
    const base = 523.25 * Math.pow(1.122, stepIndex % 5);
    this.tone(base, 0.14, 0, 0.09);
  }

  playRoundWin() {
    this.tone(523.25, 0.15, 0, 0.08);
    this.tone(659.25, 0.16, 0.1, 0.08);
    this.tone(783.99, 0.24, 0.2, 0.09);
  }

  playMoveStep() {
    this.tone(330, 0.08, 0, 0.035);
  }

  playSoftNudge() {
    this.tone(246.94, 0.14, 0, 0.05);
  }
}

export const soundService = new SoundService();
