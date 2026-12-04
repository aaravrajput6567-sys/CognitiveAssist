export interface CaptionPayload {
  speaker: string;
  text: string;
}

type CaptionListener = (caption: CaptionPayload | null) => void;

class SpeechService {
  private enabled: boolean = false;
  private listeners: Set<CaptionListener> = new Set();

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
    return () => this.listeners.delete(listener);
  }

  private emitCaption(caption: CaptionPayload | null) {
    this.listeners.forEach((fn) => fn(caption));
  }

  stop() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.emitCaption(null);
  }

  /**
   * Reads story narration or prompts aloud using a warm storyteller voice profile.
   * Emits live accessible captions alongside audio.
   */
  speak(text: string, speakerLabel = 'Dadi Asha') {
    this.emitCaption({ speaker: speakerLabel, text });

    if (!this.enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.pitch = 1.05;
      utterance.rate = 0.89;

      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        const indianVoice = voices.find(
          (v) => v.lang.toLowerCase().includes('en-in') || v.name.toLowerCase().includes('india')
        );
        const preferred =
          indianVoice ?? voices.find((v) => v.lang.toLowerCase().startsWith('en')) ?? voices[0];
        if (preferred) utterance.voice = preferred;
      }

      window.speechSynthesis.speak(utterance);
    } catch {
      // Speech API optional fallback
    }
  }
}

export const speechService = new SpeechService();
