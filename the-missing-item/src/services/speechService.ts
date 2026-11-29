type CaptionListener = (caption: string | null) => void;

class SpeechService {
  private enabled = true;
  private listeners = new Set<CaptionListener>();

  setEnabled(value: boolean) {
    this.enabled = value;
    if (!value) {
      this.stop();
    }
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  subscribeCaptions(listener: CaptionListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emitCaption(text: string | null) {
    this.listeners.forEach((fn) => fn(text));
  }

  stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.emitCaption(null);
  }

  speak(
    text: string,
    options?: { pitch?: number; rate?: number; npcIndex?: number; speakerLabel?: string }
  ) {
    const caption = options?.speakerLabel ? `${options.speakerLabel}: ${text}` : text;
    this.emitCaption(caption);

    if (!this.enabled) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = options?.pitch ?? 1.0;
    utterance.rate = options?.rate ?? 0.9;

    const voices = window.speechSynthesis.getVoices();
    const englishVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
    if (englishVoices.length > 0 && typeof options?.npcIndex === 'number') {
      utterance.voice = englishVoices[options.npcIndex % englishVoices.length]!;
    }

    utterance.onend = () => {
      this.emitCaption(null);
    };

    window.speechSynthesis.speak(utterance);
  }
}

export const speechService = new SpeechService();
