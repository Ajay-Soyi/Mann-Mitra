import { Language } from '../types';

export type VoiceStatus = 'ready' | 'listening' | 'processing' | 'unsupported';

interface SpeechRecognitionAlternative {
  transcript: string;
}

interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex?: number;
  results: ArrayLike<SpeechRecognitionResult>;
}

interface SpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

export interface BrowserSpeechRecognition extends EventTarget {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

type SpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

const FATAL_SPEECH_ERRORS = new Set([
  'not-allowed',
  'service-not-allowed',
  'audio-capture',
  'network',
  'language-not-supported',
]);

function getSpeechRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSecureVoiceContext(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.isSecureContext ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  );
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function mapSpeechError(errorCode: string): string {
  switch (errorCode) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Microphone access was denied. Please allow microphone permission in your browser settings, or type your message below.';
    case 'audio-capture':
      return 'No microphone was detected or it is busy in another app. Check your microphone and try again.';
    case 'no-speech':
      return 'No speech was detected. Please speak clearly into your microphone or type your message.';
    case 'network':
      return "Speech recognition couldn't reach the browser's speech service (common offline or in privacy-focused browsers like Brave). You can type your message instead.";
    case 'language-not-supported':
      return 'Speech recognition for the selected language is not supported in this browser. Try switching language or typing your message.';
    default:
      return 'Voice input encountered an issue in this browser. Your existing text is preserved—you can continue typing or try again.';
  }
}

export function joinTranscriptParts(...parts: string[]): string {
  return parts
    .map((p) => p.trim())
    .filter(Boolean)
    .join(' ')
    .replace(/\s+([,.!?;:])/g, '$1')
    .trim();
}

/**
 * Requests microphone permission via MediaDevices when available and
 * immediately releases the stream so SpeechRecognition can use the mic.
 */
export async function ensureMicrophoneAccess(): Promise<{
  ok: boolean;
  error?: string;
}> {
  if (!isSecureVoiceContext()) {
    return {
      ok: false,
      error:
        'Voice input requires a secure context (HTTPS or localhost). You can type your message instead.',
    };
  }

  if (
    typeof navigator === 'undefined' ||
    !navigator.mediaDevices ||
    typeof navigator.mediaDevices.getUserMedia !== 'function'
  ) {
    return { ok: true };
  }

  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach((track) => track.stop());
    return { ok: true };
  } catch (err) {
    const name = err instanceof DOMException ? err.name : '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return {
        ok: false,
        error:
          'Microphone permission was denied. Please allow microphone access in your browser, or type your message below.',
      };
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return {
        ok: false,
        error:
          'No microphone was found on this device. You can type your message below.',
      };
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return {
        ok: false,
        error:
          'Your microphone is currently in use by another application. Close it or type your message below.',
      };
    }
    return { ok: true };
  }
}

export interface ContinuousSpeechOptions {
  language: Language;
  initialText?: string;
  onStatusChange: (status: VoiceStatus) => void;
  onTranscriptUpdate: (fullText: string, hasInterim: boolean) => void;
  onError: (message: string) => void;
}

/**
 * Manages a continuous, pause-tolerant Web Speech API session.
 * Automatically restarts recognition if the browser ends it during a natural
 * thinking pause, while preserving all accumulated final transcripts without
 * duplicating words.
 */
export class ContinuousSpeechSession {
  private language: Language;
  private initialText: string;
  private accumulatedText = '';
  private sessionFinalText = '';
  private sessionInterimText = '';
  private recognition: BrowserSpeechRecognition | null = null;
  private isStopping = false;
  private isDestroyed = false;
  private restartTimer: number | null = null;
  private consecutiveRestartFailures = 0;

  private onStatusChange: (status: VoiceStatus) => void;
  private onTranscriptUpdate: (fullText: string, hasInterim: boolean) => void;
  private onError: (message: string) => void;

  constructor(options: ContinuousSpeechOptions) {
    this.language = options.language;
    this.initialText = (options.initialText ?? '').trim();
    this.onStatusChange = options.onStatusChange;
    this.onTranscriptUpdate = options.onTranscriptUpdate;
    this.onError = options.onError;
  }

  public getLanguage(): Language {
    return this.language;
  }

  public updateBaseText(text: string): void {
    // Allows syncing if user manually edits while paused/restarting
    this.initialText = text.trim();
    this.accumulatedText = '';
    this.sessionFinalText = '';
    this.sessionInterimText = '';
  }

  public start(): boolean {
    if (this.isDestroyed) return false;
    if (this.recognition) return true; // Prevent duplicate instances

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      this.onStatusChange('unsupported');
      this.onError(
        'Voice input is not supported in this browser. You can type your message below.'
      );
      return false;
    }

    this.isStopping = false;
    return this.spawnRecognition(Ctor);
  }

  private spawnRecognition(Ctor: SpeechRecognitionConstructor): boolean {
    if (this.isDestroyed || this.isStopping) return false;

    const rec = new Ctor();
    rec.lang = this.language === 'hi' ? 'hi-IN' : 'en-IN';
    rec.continuous = true;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    rec.onstart = () => {
      if (this.isDestroyed) return;
      this.consecutiveRestartFailures = 0;
      this.onStatusChange('listening');
    };

    rec.onresult = (event: SpeechRecognitionEvent) => {
      if (this.isDestroyed) return;
      const finals: string[] = [];
      const interims: string[] = [];

      for (let i = 0; i < event.results.length; i += 1) {
        const res = event.results[i];
        const piece = res[0]?.transcript?.trim();
        if (!piece) continue;
        if (res.isFinal) {
          finals.push(piece);
        } else {
          interims.push(piece);
        }
      }

      this.sessionFinalText = joinTranscriptParts(...finals);
      this.sessionInterimText = joinTranscriptParts(...interims);

      const full = joinTranscriptParts(
        this.initialText,
        this.accumulatedText,
        this.sessionFinalText,
        this.sessionInterimText
      );
      this.onTranscriptUpdate(full, this.sessionInterimText.length > 0);
    };

    rec.onerror = (event: SpeechRecognitionErrorEvent) => {
      if (this.isDestroyed) return;
      if (event.error === 'aborted') {
        return;
      }

      // During natural pauses (3-5s+), browsers often emit 'no-speech' before onend.
      // Do NOT treat 'no-speech' as fatal while the user intends to keep speaking.
      if (event.error === 'no-speech' && !this.isStopping) {
        return;
      }

      if (FATAL_SPEECH_ERRORS.has(event.error)) {
        this.isStopping = true;
        this.commitSessionTranscript(false);
        this.onError(mapSpeechError(event.error));
      }
    };

    rec.onend = () => {
      this.recognition = null;
      if (this.isDestroyed) return;

      // Commit finalized words (and if user manually stopped, keep trailing interim too)
      this.commitSessionTranscript(this.isStopping);

      if (this.isStopping) {
        this.onStatusChange('ready');
        return;
      }

      // Unexpected termination (e.g. silence timeout or browser 60s cap):
      // Seamlessly restart while preserving accumulated transcript.
      this.restartTimer = window.setTimeout(() => {
        this.restartTimer = null;
        if (this.isDestroyed || this.isStopping) return;
        const NextCtor = getSpeechRecognitionCtor();
        if (!NextCtor) {
          this.onStatusChange('unsupported');
          return;
        }
        const ok = this.spawnRecognition(NextCtor);
        if (!ok) {
          this.consecutiveRestartFailures += 1;
          if (this.consecutiveRestartFailures >= 2) {
            this.isStopping = true;
            this.onStatusChange('ready');
            this.onError(
              'Voice listening paused unexpectedly and could not restart. Your transcript is preserved below.'
            );
          }
        }
      }, 140);
    };

    try {
      this.recognition = rec;
      rec.start();
      return true;
    } catch {
      this.recognition = null;
      return false;
    }
  }

  private commitSessionTranscript(includeInterim: boolean): void {
    const toCommit = includeInterim
      ? joinTranscriptParts(this.sessionFinalText, this.sessionInterimText)
      : this.sessionFinalText;

    if (toCommit) {
      this.accumulatedText = joinTranscriptParts(this.accumulatedText, toCommit);
    }
    this.sessionFinalText = '';
    this.sessionInterimText = '';

    const full = joinTranscriptParts(this.initialText, this.accumulatedText);
    this.onTranscriptUpdate(full, false);
  }

  public stop(): void {
    if (this.isDestroyed || this.isStopping) return;
    this.isStopping = true;
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    this.onStatusChange('processing');
    if (this.recognition) {
      try {
        this.recognition.stop();
      } catch {
        this.recognition = null;
        this.commitSessionTranscript(true);
        this.onStatusChange('ready');
      }
    } else {
      this.commitSessionTranscript(true);
      this.onStatusChange('ready');
    }
  }

  public discard(): void {
    this.isStopping = true;
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
    this.accumulatedText = '';
    this.sessionFinalText = '';
    this.sessionInterimText = '';
    this.onTranscriptUpdate(this.initialText, false);
    this.onStatusChange('ready');
  }

  public destroy(): void {
    this.isDestroyed = true;
    this.isStopping = true;
    if (this.restartTimer !== null) {
      window.clearTimeout(this.restartTimer);
      this.restartTimer = null;
    }
    if (this.recognition) {
      try {
        this.recognition.abort();
      } catch {
        // ignore
      }
      this.recognition = null;
    }
  }
}

/**
 * Legacy single-shot helper kept for Journey.tsx private reflections.
 */
export function createSpeechRecognizer(options: {
  language: Language;
  onStart?: () => void;
  onProcessing?: () => void;
  onTranscript: (text: string, isFinal: boolean) => void;
  onError: (message: string) => void;
  onEnd: () => void;
}): BrowserSpeechRecognition | null {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) return null;

  const recognition = new Ctor();
  recognition.lang = options.language === 'hi' ? 'hi-IN' : 'en-IN';
  recognition.interimResults = true;
  recognition.continuous = true;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => {
    options.onStart?.();
  };

  recognition.onspeechend = () => {
    options.onProcessing?.();
  };

  recognition.onresult = (event: SpeechRecognitionEvent) => {
    const parts: string[] = [];
    let hasFinal = false;
    for (let i = 0; i < event.results.length; i += 1) {
      const result = event.results[i];
      const text = result[0]?.transcript?.trim();
      if (text) {
        parts.push(text);
      }
      if (result.isFinal) {
        hasFinal = true;
      }
    }
    options.onTranscript(joinTranscriptParts(...parts), hasFinal);
  };

  recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
    if (event.error === 'aborted') {
      return;
    }
    options.onError(mapSpeechError(event.error));
  };

  recognition.onend = () => {
    options.onEnd();
  };

  return recognition;
}

export function speakText(options: {
  text: string;
  language: Language;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
}): boolean {
  if (!isSpeechSynthesisSupported()) {
    options.onError?.();
    return false;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(options.text);
    const targetLang = options.language === 'hi' ? 'hi-IN' : 'en-IN';
    utterance.lang = targetLang;
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const exactMatch = voices.find((v) =>
        v.lang.toLowerCase().startsWith(options.language === 'hi' ? 'hi' : 'en-in')
      );
      const fallbackMatch = voices.find((v) =>
        v.lang.toLowerCase().startsWith(options.language === 'hi' ? 'hi' : 'en')
      );
      if (exactMatch) {
        utterance.voice = exactMatch;
      } else if (fallbackMatch) {
        utterance.voice = fallbackMatch;
      }
    }

    utterance.onstart = () => options.onStart?.();
    utterance.onend = () => options.onEnd?.();
    utterance.onerror = () => options.onError?.();

    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    options.onError?.();
    return false;
  }
}

export function stopSpeaking(): void {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}
