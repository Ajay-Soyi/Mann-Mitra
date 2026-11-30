import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  RotateCcw,
  Trash2,
  Sparkles,
  AlertCircle,
  Lock,
} from 'lucide-react';
import {
  ChatMessage,
  ConversationIntention,
  Language,
} from '../types';
import {
  INTENTION_OPTIONS,
  fetchBackendAIStatus,
  generateCompanionReply,
} from '../services/demoCompanion';
import type { RetryCallbacks } from '../services/demoCompanion';
import {
  ContinuousSpeechSession,
  VoiceStatus,
  ensureMicrophoneAccess,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  speakText,
  stopSpeaking,
} from '../services/speech';
import { Button } from '../components/common/Button';

interface TalkProps {
  language: Language;
  onChangeLanguage: (language: Language) => void;
  spokenRepliesEnabled: boolean;
  onToggleSpokenReplies: () => void;
  intention: ConversationIntention | null;
  messages: ChatMessage[];
  onSelectIntention: (
    intention: ConversationIntention,
    introMessage: ChatMessage
  ) => void;
  onAddMessage: (msg: ChatMessage) => void;
  onClearChat: () => void;
  onNewConversation: () => void;
  onBack: () => void;
}

export const Talk: React.FC<TalkProps> = ({
  language,
  onChangeLanguage,
  spokenRepliesEnabled,
  onToggleSpokenReplies,
  intention,
  messages,
  onSelectIntention,
  onAddMessage,
  onClearChat,
  onNewConversation,
  onBack,
}) => {
  const speechInputSupported = isSpeechRecognitionSupported();
  const speechOutputSupported = isSpeechSynthesisSupported();

  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState<VoiceStatus>(
    speechInputSupported ? 'ready' : 'unsupported'
  );
  const [voiceNotice, setVoiceNotice] = useState<string | null>(
    speechInputSupported
      ? null
      : 'Voice input is not supported in this browser. You can type your message below.'
  );
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [hasInterimSpeech, setHasInterimSpeech] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [lastFailedText, setLastFailedText] = useState<string | null>(null);
  const [retryingInfo, setRetryingInfo] = useState<{
    attempt: number;
    total: number;
  } | null>(null);
  const [groqConfigured, setGroqConfigured] = useState<boolean>(false);
  const aiConfigured = groqConfigured;

  const speechSessionRef = useRef<ContinuousSpeechSession | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const isRequestInFlightRef = useRef(false);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }, [inputText]);

  useEffect(() => {
    let active = true;
    fetchBackendAIStatus().then((status) => {
      if (active) setGroqConfigured(status.groqConfigured);
    });
    return () => {
      active = false;
      speechSessionRef.current?.destroy();
      speechSessionRef.current = null;
      stopSpeaking();
    };
  }, []);

  const formatTime = () =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const handleChooseIntention = (opt: (typeof INTENTION_OPTIONS)[number]) => {
    const introText = language === 'hi' ? opt.introHi : opt.introEn;
    const introMsg: ChatMessage = {
      id: `mitra-${Date.now()}`,
      sender: 'mitra',
      text: introText,
      timestamp: formatTime(),
    };
    onSelectIntention(opt.id, introMsg);

    if (spokenRepliesEnabled && speechOutputSupported) {
      speakText({
        text: introText,
        language,
        onStart: () => setSpeakingMsgId(introMsg.id),
        onEnd: () => setSpeakingMsgId(null),
        onError: () => setSpeakingMsgId(null),
      });
    }
  };

  const requestCompanionReply = async (
    textToSend: string,
    priorHistory: ChatMessage[]
  ) => {
    if (isRequestInFlightRef.current) return;
    isRequestInFlightRef.current = true;
    setIsTyping(true);
    setAiError(null);
    setLastFailedText(null);
    setRetryingInfo(null);

    const callbacks: RetryCallbacks = {
      onRetrying: (attempt, _delayMs, totalAttempts) => {
        setRetryingInfo({ attempt, total: totalAttempts });
      },
    };

    try {
      const reply = await generateCompanionReply(
        textToSend,
        {
          intention,
          language,
          history: priorHistory,
        },
        callbacks
      );

      setRetryingInfo(null);

      if (reply.error) {
        setAiError(reply.error);
        setLastFailedText(textToSend);
        setIsTyping(false);
        return;
      }

      const mitraMsg: ChatMessage = {
        id: `mitra-${Date.now() + 1}`,
        sender: 'mitra',
        text: reply.text,
        timestamp: formatTime(),
        isSafetyNotice: reply.isSafetyNotice,
      };

      setIsTyping(false);
      onAddMessage(mitraMsg);

      if (spokenRepliesEnabled && speechOutputSupported) {
        speakText({
          text: reply.text,
          language,
          onStart: () => setSpeakingMsgId(mitraMsg.id),
          onEnd: () => setSpeakingMsgId(null),
          onError: () => setSpeakingMsgId(null),
        });
      }
    } finally {
      isRequestInFlightRef.current = false;
      setRetryingInfo(null);
    }
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed || isTyping || isRequestInFlightRef.current) return;

    if (voiceStatus === 'listening' || voiceStatus === 'processing') {
      speechSessionRef.current?.destroy();
      speechSessionRef.current = null;
      setHasInterimSpeech(false);
      setVoiceStatus(speechInputSupported ? 'ready' : 'unsupported');
    }

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
      timestamp: formatTime(),
    };

    const priorHistory = [...messages];
    onAddMessage(userMsg);
    setInputText('');
    setVoiceNotice(null);

    await requestCompanionReply(trimmed, priorHistory);
  };

  const handleRetryAI = async () => {
    if (!lastFailedText || isTyping) return;
    const lastMsg = messages[messages.length - 1];
    const priorHistory =
      lastMsg?.sender === 'user' && lastMsg.text === lastFailedText
        ? messages.slice(0, -1)
        : messages;
    await requestCompanionReply(lastFailedText, priorHistory);
  };

  const startContinuousListening = async (
    targetLanguage: Language,
    seedText: string
  ) => {
    setVoiceNotice(null);
    setVoiceStatus('processing');

    const access = await ensureMicrophoneAccess();
    if (!access.ok) {
      setVoiceStatus('ready');
      setVoiceNotice(
        access.error ??
          'Microphone permission is required for voice input. You can type your message instead.'
      );
      return;
    }

    const session = new ContinuousSpeechSession({
      language: targetLanguage,
      initialText: seedText,
      onStatusChange: (status) => {
        setVoiceStatus(status);
        if (status === 'ready' || status === 'unsupported') {
          setHasInterimSpeech(false);
          if (speechSessionRef.current === session) {
            speechSessionRef.current = null;
          }
        }
      },
      onTranscriptUpdate: (fullText, hasInterim) => {
        setInputText(fullText);
        setHasInterimSpeech(hasInterim);
      },
      onError: (errMsg) => {
        setVoiceNotice(errMsg);
      },
    });

    speechSessionRef.current = session;
    const started = session.start();
    if (!started) {
      speechSessionRef.current = null;
      setVoiceStatus(speechInputSupported ? 'ready' : 'unsupported');
    }
  };

  const handleToggleMic = async () => {
    if (!speechInputSupported) {
      setVoiceStatus('unsupported');
      setVoiceNotice(
        'Voice input is not supported in this browser. You can type your message below.'
      );
      return;
    }

    // Stop active session cleanly, keeping full transcript editable
    if (voiceStatus === 'listening' && speechSessionRef.current) {
      speechSessionRef.current.stop();
      return;
    }

    // Prevent duplicate sessions while stopping/processing
    if (voiceStatus === 'processing' || speechSessionRef.current !== null) {
      return;
    }

    await startContinuousListening(language, inputText);
  };

  const handleDiscardRecording = () => {
    if (speechSessionRef.current) {
      speechSessionRef.current.discard();
      speechSessionRef.current = null;
    }
    setHasInterimSpeech(false);
    setVoiceNotice(null);
  };

  const handleSwitchLanguage = async (nextLang: Language) => {
    if (nextLang === language) return;
    const wasListening = voiceStatus === 'listening';
    if (speechSessionRef.current) {
      speechSessionRef.current.destroy();
      speechSessionRef.current = null;
      setHasInterimSpeech(false);
      setVoiceStatus(speechInputSupported ? 'ready' : 'unsupported');
    }
    onChangeLanguage(nextLang);
    if (wasListening && speechInputSupported) {
      await startContinuousListening(nextLang, inputText);
    }
  };

  const handleToggleSpeakMessage = (msg: ChatMessage) => {
    if (!speechOutputSupported) {
      setVoiceNotice('Spoken playback is not supported in this browser.');
      return;
    }

    if (speakingMsgId === msg.id) {
      stopSpeaking();
      setSpeakingMsgId(null);
      return;
    }

    speakText({
      text: msg.text,
      language,
      onStart: () => setSpeakingMsgId(msg.id),
      onEnd: () => setSpeakingMsgId(null),
      onError: () => setSpeakingMsgId(null),
    });
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] md:h-[calc(100vh-4rem)] max-h-[820px]">
      {/* Header */}
      <div className="system-panel rounded-2xl p-3.5 sm:p-4 mb-3 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="p-2 rounded-xl hover:bg-sky-900/50 text-sky-200 transition-colors shrink-0"
              aria-label="Back to Home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-sky-400/35 via-cyan-400/20 to-violet-500/35 border border-sky-400/60 text-sky-200 flex items-center justify-center font-mono font-bold shadow-[0_0_16px_rgba(56,189,248,0.35)] shrink-0">
              <Sparkles className="w-4 h-4 text-sky-300" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-base font-bold text-mitra-text leading-tight">
                  Mitra
                </h1>
                <span
                  className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full border ${
                    aiConfigured
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/35'
                      : 'bg-violet-500/15 text-violet-300 border-violet-400/35'
                  }`}
                >
                  {groqConfigured ? 'Groq AI' : 'Demo Mode (No API Key)'}
                </span>
              </div>
              <p className="text-xs text-slate-300 truncate flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 inline-block" />
                <span>Online • Your AI Companion</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <div
              className="inline-flex rounded-xl border border-mitra-border bg-mitra-cream p-0.5 text-[11px] font-semibold"
              role="group"
              aria-label="Conversation language"
            >
              <button
                type="button"
                onClick={() => void handleSwitchLanguage('en')}
                className={`px-2 py-1 rounded-lg transition-colors ${
                  language === 'en'
                    ? 'bg-mitra-primary text-white'
                    : 'text-mitra-muted hover:text-mitra-text'
                }`}
              >
                EN
              </button>
              <button
                type="button"
                onClick={() => void handleSwitchLanguage('hi')}
                className={`px-2 py-1 rounded-lg transition-colors ${
                  language === 'hi'
                    ? 'bg-mitra-primary text-white'
                    : 'text-mitra-muted hover:text-mitra-text'
                }`}
              >
                हिं
              </button>
            </div>

            <button
              onClick={() => {
                if (speakingMsgId) {
                  stopSpeaking();
                  setSpeakingMsgId(null);
                }
                onToggleSpokenReplies();
              }}
              className={`p-2 rounded-xl border text-xs transition-colors ${
                spokenRepliesEnabled
                  ? 'bg-mitra-lavender border-mitra-primary/30 text-mitra-dark'
                  : 'bg-mitra-cream border-mitra-border text-mitra-muted'
              }`}
              title={
                spokenRepliesEnabled
                  ? 'Spoken replies ON (click to mute)'
                  : 'Spoken replies OFF (click to enable)'
              }
              aria-label="Toggle spoken replies"
            >
              {spokenRepliesEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4" />
              )}
            </button>

            {intention && (
              <>
                <button
                  onClick={() => {
                    stopSpeaking();
                    setSpeakingMsgId(null);
                    onClearChat();
                  }}
                  className="p-2 rounded-xl border border-mitra-border bg-mitra-cream text-mitra-muted hover:text-mitra-text transition-colors"
                  title="Clear messages"
                  aria-label="Clear messages"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => {
                    stopSpeaking();
                    setSpeakingMsgId(null);
                    onNewConversation();
                  }}
                  className="p-2 rounded-xl border border-mitra-border bg-mitra-cream text-mitra-muted hover:text-mitra-text transition-colors"
                  title="Start new conversation"
                  aria-label="Start new conversation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* Visible Disclaimer + Privacy Note */}
        <div className="mt-3 pt-2.5 border-t border-mitra-border flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 text-[11px] text-mitra-muted">
          <span className="inline-flex items-center gap-1.5">
            <AlertCircle className="w-3.5 h-3.5 text-mitra-primary shrink-0" />
            Mitra is an AI companion for reflection and everyday support. It is
            not a therapist or emergency service.
          </span>
          <span className="inline-flex items-center gap-1 text-mitra-dark font-medium shrink-0">
            <Lock className="w-3 h-3" />
            Private to this browser
          </span>
        </div>
      </div>

      {/* Main Chat / Intention Area */}
      <div className="flex-1 overflow-y-auto rounded-2xl system-panel p-4 space-y-4">
        {!intention ? (
          <div className="py-4 max-w-lg mx-auto space-y-4">
            <div className="text-center space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-mitra-lavender text-mitra-dark text-xs font-medium">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Language: {language === 'hi' ? 'हिन्दी' : 'English'}</span>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-mitra-text">
                What would you like from this conversation?
              </h2>
              <p className="text-xs sm:text-sm text-mitra-muted">
                Choose what fits best right now. You can switch anytime.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {INTENTION_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleChooseIntention(opt)}
                  className="text-left p-4 rounded-2xl border border-mitra-border bg-mitra-cream/60 hover:bg-mitra-lavender/60 hover:border-mitra-primary/40 transition-all"
                >
                  <div className="font-semibold text-sm sm:text-base text-mitra-text">
                    {opt.title}
                  </div>
                  <div className="text-xs text-mitra-muted mt-0.5">
                    {opt.subtitle}
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.length === 0 ? (
              <div className="text-center py-8 text-sm text-mitra-muted">
                Chat cleared. Share whatever is on your mind whenever you are
                ready.
              </div>
            ) : (
              messages.map((msg) => {
                const isUser = msg.sender === 'user';
                const isPlaying = speakingMsgId === msg.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                        isUser
                          ? 'bg-blue-600 text-white rounded-br-sm'
                          : msg.isSafetyNotice
                          ? 'bg-red-950/80 border border-red-500/40 text-red-100 rounded-bl-sm'
                          : 'bg-[#182542] border border-[#243760] text-slate-100 rounded-bl-sm'
                      }`}
                    >
                      <p className="whitespace-pre-wrap">{msg.text}</p>
                      <div
                        className={`flex items-center justify-between gap-3 mt-1.5 text-[10px] ${
                          isUser ? 'text-white/75' : 'text-mitra-muted'
                        }`}
                      >
                        <span>{msg.timestamp}</span>
                        {!isUser && (
                          <button
                            onClick={() => handleToggleSpeakMessage(msg)}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-sky-950/80 border border-sky-400/25 text-sky-200 hover:bg-sky-900 transition-colors"
                            aria-label={
                              isPlaying ? 'Stop speaking' : 'Listen to reply'
                            }
                          >
                            {isPlaying ? (
                              <>
                                <VolumeX className="w-3 h-3" />
                                <span>Stop</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" />
                                <span>Listen</span>
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-mitra-lavender/70 text-mitra-dark rounded-2xl rounded-bl-sm px-4 py-3 text-xs flex items-center gap-2">
                  {retryingInfo ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5 animate-spin text-mitra-primary shrink-0" />
                      <span>
                        Mitra is reconnecting... (attempt {retryingInfo.attempt}/{retryingInfo.total})
                      </span>
                    </>
                  ) : (
                    <>
                      <span className="w-2 h-2 rounded-full bg-mitra-primary animate-bounce" />
                      <span
                        className="w-2 h-2 rounded-full bg-mitra-primary animate-bounce"
                        style={{ animationDelay: '0.15s' }}
                      />
                      <span
                        className="w-2 h-2 rounded-full bg-mitra-primary animate-bounce"
                        style={{ animationDelay: '0.3s' }}
                      />
                    </>
                  )}
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Voice / Input Area */}
      {intention && (
        <div className="mt-3 shrink-0 space-y-2">
          {voiceStatus === 'listening' && (
            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl bg-mitra-lavender text-mitra-dark text-xs font-medium">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex items-center gap-1 h-4 shrink-0">
                  <span className="w-1 h-4 bg-mitra-primary rounded-full animate-wave-1" />
                  <span className="w-1 h-4 bg-mitra-primary rounded-full animate-wave-2" />
                  <span className="w-1 h-4 bg-mitra-primary rounded-full animate-wave-3" />
                  <span className="w-1 h-4 bg-mitra-primary rounded-full animate-wave-4" />
                </div>
                <span className="truncate">
                  Listening ({language === 'hi' ? 'हिन्दी' : 'English'})
                  {hasInterimSpeech
                    ? ' • Transcribing…'
                    : ' • Pause anytime, press Stop when done'}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDiscardRecording}
                  className="px-2 py-1 rounded-lg text-[#CBD5E1] hover:text-red-300 hover:bg-[#223249] transition-colors"
                >
                  Discard
                </button>
                <button
                  type="button"
                  onClick={handleToggleMic}
                  className="px-2.5 py-1 rounded-lg bg-[#0284C7] text-[#F8FAFC] font-semibold hover:bg-[#0EA5E9] transition-colors"
                >
                  Stop
                </button>
              </div>
            </div>
          )}

          {voiceStatus === 'processing' && (
            <div className="px-3.5 py-2 rounded-xl bg-mitra-lavender/70 text-mitra-dark text-xs font-medium">
              Processing speech… you can edit the text before sending.
            </div>
          )}

          {aiError && (
            <div className="px-3.5 py-2 rounded-xl bg-red-950/70 border border-red-500/40 text-red-200 text-xs flex items-center justify-between gap-2">
              <span>{aiError}</span>
              {lastFailedText && (
                <button
                  type="button"
                  onClick={handleRetryAI}
                  className="font-semibold underline shrink-0 text-[#38BDF8]"
                >
                  Retry
                </button>
              )}
            </div>
          )}

          {voiceNotice && (
            <div className="px-3.5 py-2 rounded-xl bg-mitra-peach/70 text-mitra-peachText text-xs">
              {voiceNotice}
            </div>
          )}

          <div className="flex items-center justify-between px-1 text-[11px] text-mitra-muted">
            <span>
              Mic status:{' '}
              <strong className="text-mitra-dark">
                {voiceStatus === 'listening'
                  ? 'Listening'
                  : voiceStatus === 'processing'
                  ? 'Processing'
                  : voiceStatus === 'unsupported'
                  ? 'Unavailable'
                  : 'Ready'}
              </strong>
            </span>
            <span>Edit transcription before sending</span>
          </div>

          <form
            onSubmit={handleSend}
            className="flex items-end gap-2 system-panel p-2 rounded-2xl"
          >
            <button
              type="button"
              onClick={handleToggleMic}
              disabled={voiceStatus === 'processing'}
              className={`p-2.5 rounded-xl transition-colors shrink-0 min-h-[44px] min-w-[44px] flex items-center justify-center ${
                voiceStatus === 'listening'
                  ? 'bg-red-950/80 border border-red-500/40 text-red-200'
                  : voiceStatus === 'processing'
                  ? 'bg-[#1C293A] text-[#94A3B8] cursor-wait'
                  : speechInputSupported
                  ? 'bg-[#1C293A] border border-[#334155] text-[#38BDF8] hover:bg-[#223249]'
                  : 'bg-[#161F2E] text-[#64748B]'
              }`}
              title={
                speechInputSupported
                  ? voiceStatus === 'listening'
                    ? 'Stop voice input'
                    : voiceStatus === 'processing'
                    ? 'Processing voice input'
                    : 'Start voice input'
                  : 'Voice input unavailable in this browser'
              }
              aria-label={
                voiceStatus === 'listening'
                  ? 'Stop voice input'
                  : 'Start voice input'
              }
            >
              {voiceStatus === 'listening' ? (
                <MicOff className="w-5 h-5" />
              ) : (
                <Mic className="w-5 h-5" />
              )}
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={inputText}
              onChange={(e) => {
                setInputText(e.target.value);
                if (speechSessionRef.current && voiceStatus !== 'listening') {
                  speechSessionRef.current.updateBaseText(e.target.value);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  void handleSend();
                }
              }}
              placeholder={
                language === 'hi'
                  ? 'यहाँ लिखें या बोलने के लिए माइक दबाएँ…'
                  : 'Type what is on your mind, or tap the mic…'
              }
              className="flex-1 resize-none bg-transparent px-2 py-2.5 text-sm text-mitra-text placeholder:text-mitra-muted focus:outline-none max-h-40 overflow-y-auto"
            />

            <Button
              type="submit"
              variant="primary"
              size="md"
              disabled={!inputText.trim() || isTyping}
              className="shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
};
