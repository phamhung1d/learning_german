export interface GermanVoiceStatus {
  supported: boolean;
  hasGermanVoice: boolean;
  voiceName: string | null;
  voiceLang: string | null;
  availableGermanVoices: SpeechSynthesisVoice[];
}

class SpeechService {
  private currentRate = 0.95;
  private cachedVoices: SpeechSynthesisVoice[] = [];
  private listeners: Array<(status: GermanVoiceStatus) => void> = [];
  private isSequencePlaying = false;
  private sequenceAbort = false;

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.loadVoices();
      window.speechSynthesis.onvoiceschanged = () => {
        this.loadVoices();
        this.notifyListeners();
      };
    }
  }

  private loadVoices() {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    this.cachedVoices = window.speechSynthesis.getVoices() || [];
  }

  public getStatus(): GermanVoiceStatus {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return {
        supported: false,
        hasGermanVoice: false,
        voiceName: null,
        voiceLang: null,
        availableGermanVoices: [],
      };
    }

    if (this.cachedVoices.length === 0) {
      this.loadVoices();
    }

    const germanVoices = this.cachedVoices.filter((v) =>
      v.lang.toLowerCase().startsWith('de')
    );

    // Prioritize de-DE Google/Microsoft natural voices
    const preferred =
      germanVoices.find(
        (v) =>
          v.lang.toLowerCase() === 'de-de' &&
          (v.name.includes('Natural') || v.name.includes('Google') || v.name.includes('Stefan') || v.name.includes('Katja') || v.name.includes('Hedda'))
      ) ||
      germanVoices.find((v) => v.lang.toLowerCase() === 'de-de') ||
      germanVoices[0] ||
      null;

    return {
      supported: true,
      hasGermanVoice: germanVoices.length > 0,
      voiceName: preferred ? preferred.name : null,
      voiceLang: preferred ? preferred.lang : null,
      availableGermanVoices: germanVoices,
    };
  }

  public subscribe(listener: (status: GermanVoiceStatus) => void): () => void {
    this.listeners.push(listener);
    listener(this.getStatus());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notifyListeners() {
    const status = this.getStatus();
    this.listeners.forEach((l) => l(status));
  }

  public setRate(rate: number) {
    this.currentRate = Math.max(0.5, Math.min(1.5, rate));
  }

  public getRate(): number {
    return this.currentRate;
  }

  public stop() {
    this.sequenceAbort = true;
    this.isSequencePlaying = false;
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public pause() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
    }
  }

  public resume() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
    }
  }

  public speak(
    text: string,
    options?: {
      rate?: number;
      pitch?: number;
      onStart?: () => void;
      onEnd?: () => void;
      onError?: (reason: string) => void;
    }
  ): boolean {
    const status = this.getStatus();
    if (!status.supported) {
      options?.onError?.('Trình duyệt không hỗ trợ Web Speech API.');
      return false;
    }

    this.stop();
    this.sequenceAbort = false;

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    utterance.rate = options?.rate ?? this.currentRate;
    utterance.pitch = options?.pitch ?? 1.0;

    if (status.availableGermanVoices.length > 0) {
      const voice =
        status.availableGermanVoices.find((v) => v.name === status.voiceName) ||
        status.availableGermanVoices[0];
      utterance.voice = voice;
    }

    utterance.onstart = () => options?.onStart?.();
    utterance.onend = () => options?.onEnd?.();
    utterance.onerror = (event) => {
      if (event.error !== 'interrupted' && event.error !== 'canceled') {
        options?.onError?.(`Không thể phát âm thanh (${event.error}).`);
      } else {
        options?.onEnd?.();
      }
    };

    window.speechSynthesis.speak(utterance);
    return true;
  }

  public async speakSegments(
    segments: { speaker?: string; textDe: string }[],
    options?: {
      rate?: number;
      onSegmentChange?: (index: number) => void;
      onFinish?: () => void;
      onError?: (msg: string) => void;
    }
  ): Promise<void> {
    const status = this.getStatus();
    if (!status.supported) {
      options?.onError?.('Trình duyệt của bạn không hỗ trợ phát giọng nói.');
      return;
    }

    this.stop();
    this.sequenceAbort = false;
    this.isSequencePlaying = true;

    const voices = status.availableGermanVoices;

    for (let i = 0; i < segments.length; i++) {
      if (this.sequenceAbort) break;
      options?.onSegmentChange?.(i);

      const seg = segments[i];
      await new Promise<void>((resolve) => {
        const utterance = new SpeechSynthesisUtterance(seg.textDe);
        utterance.lang = 'de-DE';
        utterance.rate = options?.rate ?? this.currentRate;

        // Slightly vary voice or pitch between speakers in dialogues
        if (voices.length > 1 && seg.speaker) {
          const speakerIdx = seg.speaker.charCodeAt(0) % voices.length;
          utterance.voice = voices[speakerIdx];
        } else if (voices.length === 1) {
          utterance.voice = voices[0];
          if (seg.speaker) {
            utterance.pitch = seg.speaker.charCodeAt(0) % 2 === 0 ? 1.06 : 0.94;
          }
        }

        utterance.onend = () => resolve();
        utterance.onerror = () => resolve();
        window.speechSynthesis.speak(utterance);
      });

      if (!this.sequenceAbort && i < segments.length - 1) {
        await new Promise((r) => setTimeout(r, 380));
      }
    }

    this.isSequencePlaying = false;
    if (!this.sequenceAbort) {
      options?.onFinish?.();
    }
  }

  public getIsPlaying(): boolean {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
    return window.speechSynthesis.speaking || this.isSequencePlaying;
  }
}

export const speechService = new SpeechService();
