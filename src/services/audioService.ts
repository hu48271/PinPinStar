/**
 * Kid-friendly audio service:
 * 1. Web Speech API for clear, gentle Chinese pronunciation (auto-selects best zh-CN voice).
 * 2. Web Audio API for soft, zero-dependency synthesized chimes & xylophone key sounds.
 */

class AudioService {
  private audioCtx: AudioContext | null = null;
  private cachedChineseVoice: SpeechSynthesisVoice | null = null;

  private getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.audioCtx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) {
        this.audioCtx = new Ctx();
      }
    }
    if (this.audioCtx && this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  private pickChineseVoice(): SpeechSynthesisVoice | null {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return null;
    }
    const voices = window.speechSynthesis.getVoices();
    if (!voices.length) return this.cachedChineseVoice;

    // Prefer high-quality natural Windows Chinese voices (Xiaoxiao / Huihui / Yaoyao)
    const zhVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('zh'));
    const preferred =
      zhVoices.find((v) => /xiaoxiao|xiaoyi|huihui|yaoyao/i.test(v.name)) ||
      zhVoices.find((v) => v.lang.toLowerCase() === 'zh-cn') ||
      zhVoices[0] ||
      null;

    this.cachedChineseVoice = preferred;
    return preferred;
  }

  public speak(text: string, enabled: boolean, rate = 0.85): void {
    if (!enabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'zh-CN';
      utter.rate = Math.max(0.6, Math.min(1.2, rate));
      utter.pitch = 1.08;
      const voice = this.pickChineseVoice();
      if (voice) {
        utter.voice = voice;
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // Ignore TTS errors on unsupported environments
    }
  }

  public stopSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.16,
    delay = 0
  ): void {
    const ctx = this.getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  /** Crisp xylophone tap when a single letter is typed right */
  public playKeyCorrect(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(587.33, 0.11, 'triangle', 0.16); // D5
  }

  /** Gentle soft 'boop' when wrong key is pressed (never harsh) */
  public playKeyWrong(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(240, 0.13, 'sine', 0.12);
  }

  /** Happy two-note chime when an entire character/syllable is completed */
  public playItemComplete(enabled: boolean): void {
    if (!enabled) return;
    this.playTone(523.25, 0.13, 'triangle', 0.16, 0); // C5
    this.playTone(659.25, 0.14, 'triangle', 0.16, 0.08); // E5
    this.playTone(783.99, 0.22, 'triangle', 0.18, 0.16); // G5
  }

  /** Celebratory arpeggio when finishing a whole level */
  public playLevelComplete(enabled: boolean): void {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      this.playTone(freq, 0.24, 'triangle', 0.18, idx * 0.1);
    });
  }
}

export const audioService = new AudioService();
