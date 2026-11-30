import React, { useRef, useState } from 'react';
import {
  Coins,
  CheckCircle2,
  Users,
  Lock,
  Mic,
  MicOff,
  Pencil,
  Trash2,
  Compass,
  Sparkles,
  BookOpen,
  Zap,
  ArrowUpCircle,
} from 'lucide-react';
import { JourneyEntry, Language, Reflection } from '../types';
import {
  BrowserSpeechRecognition,
  createSpeechRecognizer,
  ensureMicrophoneAccess,
  isSpeechRecognitionSupported,
} from '../services/speech';
import { PlayerStatus } from '../utils/leveling';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';
import { ProgressBar } from '../components/common/ProgressBar';

interface JourneyProps {
  language: Language;
  completedStepsCount: number;
  mitraCoins: number;
  joinedCirclesCount: number;
  playerStatus: PlayerStatus;
  reflections: Reflection[];
  journeyEntries: JourneyEntry[];
  onAddReflection: (text: string) => void;
  onEditReflection: (id: string, text: string) => void;
  onDeleteReflection: (id: string) => void;
}

export const Journey: React.FC<JourneyProps> = ({
  language,
  completedStepsCount,
  mitraCoins,
  joinedCirclesCount,
  playerStatus,
  reflections,
  journeyEntries,
  onAddReflection,
  onEditReflection,
  onDeleteReflection,
}) => {
  const [reflectionText, setReflectionText] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);

  const recognizerRef = useRef<BrowserSpeechRecognition | null>(null);
  const baseReflectionRef = useRef<string>('');
  const speechSupported = isSpeechRecognitionSupported();

  const handleSaveReflection = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = reflectionText.trim();
    if (!trimmed) return;
    if (isListening) {
      recognizerRef.current?.stop();
      setIsListening(false);
    }
    onAddReflection(trimmed);
    setReflectionText('');
    setVoiceError(null);
  };

  const handleToggleMic = async () => {
    setVoiceError(null);
    if (!speechSupported) {
      setVoiceError(
        'Voice input is not supported in this browser. You can type your reflection below.'
      );
      return;
    }

    if (isListening) {
      recognizerRef.current?.stop();
      setIsListening(false);
      return;
    }

    if (recognizerRef.current !== null) {
      return;
    }

    const access = await ensureMicrophoneAccess();
    if (!access.ok) {
      setVoiceError(
        access.error ??
          'Microphone permission is required for voice input. You can type instead.'
      );
      return;
    }

    baseReflectionRef.current = reflectionText.trim();

    const recognizer = createSpeechRecognizer({
      language,
      onStart: () => setIsListening(true),
      onTranscript: (text) => {
        if (!text) return;
        const prefix = baseReflectionRef.current;
        setReflectionText(prefix ? `${prefix} ${text}` : text);
      },
      onError: (err) => {
        setVoiceError(err);
        recognizerRef.current = null;
        setIsListening(false);
      },
      onEnd: () => {
        recognizerRef.current = null;
        setIsListening(false);
      },
    });

    if (!recognizer) return;
    try {
      recognizerRef.current = recognizer;
      recognizer.start();
    } catch {
      recognizerRef.current = null;
      setIsListening(false);
      setVoiceError('Could not start voice input. Please type instead.');
    }
  };

  const handleSaveEdit = (id: string) => {
    const trimmed = editingText.trim();
    if (!trimmed) return;
    onEditReflection(id, trimmed);
    setEditingId(null);
    setEditingText('');
  };

  const getEntryIcon = (type: JourneyEntry['type']) => {
    switch (type) {
      case 'step':
        return CheckCircle2;
      case 'reflection':
        return BookOpen;
      case 'circle':
        return Users;
      case 'levelup':
        return ArrowUpCircle;
      case 'milestone':
        return Sparkles;
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
          Your Journey
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Every quest, level-up, reflection, and connection recorded along your path.
        </p>
      </div>

      {/* Level & Rank Banner */}
      <div className="system-panel-accent rounded-2xl p-4 sm:p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2.5">
            <span className="text-lg font-mono font-bold text-white">
              LV. {playerStatus.level}
            </span>
            <span
              className={`text-[11px] font-mono font-bold px-2 py-0.5 rounded border ${playerStatus.rankMeta.badgeClass}`}
            >
              {playerStatus.rankMeta.label}
            </span>
          </div>
          <span className="text-xs font-mono text-sky-200 inline-flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-sky-300" />
            {playerStatus.totalXp} TOTAL XP
          </span>
        </div>
        <ProgressBar
          value={playerStatus.currentLevelXp}
          max={playerStatus.nextLevelXp}
          label={`Next Level (${playerStatus.currentLevelXp}/${playerStatus.nextLevelXp} XP)`}
        />
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-3.5">
          <div className="text-[11px] font-mono text-mitra-muted">QUESTS CLEARED</div>
          <div className="text-xl font-bold font-mono text-emerald-300 mt-1">
            {completedStepsCount}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] font-mono text-mitra-muted flex items-center gap-1">
            <Coins className="w-3.5 h-3.5 text-amber-300" />
            MITRA COINS
          </div>
          <div className="text-xl font-bold font-mono text-amber-300 mt-1">
            {mitraCoins}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] font-mono text-mitra-muted">GUILDS JOINED</div>
          <div className="text-xl font-bold font-mono text-violet-300 mt-1">
            {joinedCirclesCount}
          </div>
        </Card>
        <Card className="p-3.5">
          <div className="text-[11px] font-mono text-mitra-muted">REFLECTIONS</div>
          <div className="text-xl font-bold font-mono text-sky-300 mt-1">
            {reflections.length}
          </div>
        </Card>
      </div>

      {/* Private Reflection Form */}
      <Card>
        <div className="flex items-center justify-between gap-2 mb-2">
          <h2 className="text-base font-semibold text-mitra-text">
            Private Memory Vault
          </h2>
          <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-200">
            <Lock className="w-3 h-3" />
            Private (+70 XP)
          </span>
        </div>
        <p className="text-xs sm:text-sm text-mitra-muted mb-3">
          What is something you want to remember about today?
        </p>

        <form onSubmit={handleSaveReflection} className="space-y-3">
          <textarea
            rows={3}
            value={reflectionText}
            onChange={(e) => setReflectionText(e.target.value)}
            placeholder="Write a few honest lines for yourself…"
            className="w-full px-3.5 py-2.5 rounded-xl border border-sky-400/25 bg-[#080E1C] text-sm text-mitra-text placeholder:text-mitra-muted focus:outline-none focus:ring-2 focus:ring-sky-400/45"
          />

          {voiceError && (
            <div className="text-xs text-violet-200 bg-violet-950/70 border border-violet-400/30 px-3 py-2 rounded-xl">
              {voiceError}
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={handleToggleMic}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-colors min-h-[40px] ${
                isListening
                  ? 'bg-red-500/20 text-red-200 border border-red-400/40'
                  : 'bg-sky-950/70 text-sky-200 border border-sky-400/30 hover:bg-sky-900/60'
              }`}
            >
              {isListening ? (
                <>
                  <MicOff className="w-4 h-4" />
                  <span>Stop listening</span>
                </>
              ) : (
                <>
                  <Mic className="w-4 h-4" />
                  <span>Speak reflection</span>
                </>
              )}
            </button>

            <Button
              type="submit"
              variant="primary"
              size="sm"
              disabled={!reflectionText.trim()}
            >
              Save Private Reflection
            </Button>
          </div>
        </form>
      </Card>

      {/* Saved Private Reflections */}
      {reflections.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-base font-semibold text-mitra-text">
            Your Private Reflections
          </h2>
          {reflections.map((item) => (
            <Card key={item.id}>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold px-2 py-0.5 rounded-full bg-sky-500/15 border border-sky-400/30 text-sky-200">
                  <Lock className="w-3 h-3" />
                  Private
                </span>
                <span className="text-xs text-mitra-muted">
                  {item.createdAt}
                  {item.updatedAt ? ` (edited)` : ''}
                </span>
              </div>

              {editingId === item.id ? (
                <div className="space-y-2">
                  <textarea
                    rows={3}
                    value={editingText}
                    onChange={(e) => setEditingText(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-sky-400/30 bg-[#080E1C] text-sm text-mitra-text focus:outline-none focus:ring-2 focus:ring-sky-400/45"
                  />
                  <div className="flex justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingId(null)}
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleSaveEdit(item.id)}
                    >
                      Save
                    </Button>
                  </div>
                </div>
              ) : (
                <>
                  <p className="text-sm text-mitra-text leading-relaxed whitespace-pre-wrap">
                    {item.text}
                  </p>
                  <div className="flex justify-end gap-3 mt-3 pt-2 border-t border-sky-400/15">
                    <button
                      onClick={() => {
                        setEditingId(item.id);
                        setEditingText(item.text);
                      }}
                      className="inline-flex items-center gap-1 text-xs text-mitra-muted hover:text-sky-300"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={() => onDeleteReflection(item.id)}
                      className="inline-flex items-center gap-1 text-xs text-red-400 hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Visual Vertical Progression Timeline */}
      <div className="space-y-3">
        <h2 className="text-base font-semibold text-mitra-text">
          Milestone Timeline
        </h2>
        {journeyEntries.length === 0 ? (
          <EmptyState
            icon={Compass}
            title="Your progression timeline awaits"
            description="Complete a Daily Quest, join a Mitra Guild, or save a private reflection to record milestones here."
          />
        ) : (
          <div className="relative pl-6 space-y-3 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-px before:bg-sky-400/30">
            {journeyEntries.map((entry) => {
              const Icon = getEntryIcon(entry.type);
              const isLevelUp = entry.type === 'levelup';
              return (
                <div key={entry.id} className="relative">
                  <span
                    className={`absolute -left-6 top-4 w-5 h-5 rounded-full border flex items-center justify-center ${
                      isLevelUp
                        ? 'bg-violet-500/30 border-violet-300 text-violet-200 shadow-[0_0_12px_rgba(168,85,247,0.45)]'
                        : 'bg-[#0D1526] border-sky-400/50 text-sky-300'
                    }`}
                  >
                    <Icon className="w-3 h-3" />
                  </span>

                  <Card
                    className={`p-3.5 ${
                      isLevelUp ? 'border-violet-400/45 bg-violet-950/25' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-semibold text-mitra-text truncate">
                        {entry.title}
                      </h3>
                      <div className="flex items-center gap-2 shrink-0">
                        {entry.xp && (
                          <span className="text-[11px] font-mono font-semibold text-sky-300">
                            +{entry.xp} XP
                          </span>
                        )}
                        {entry.coins && (
                          <span className="text-[11px] font-mono font-semibold text-amber-300">
                            +{entry.coins}c
                          </span>
                        )}
                      </div>
                    </div>
                    <p className="text-xs text-mitra-muted mt-0.5">
                      {entry.description}
                    </p>
                    <div className="text-[11px] font-mono text-mitra-muted mt-1">
                      {entry.timestamp}
                    </div>
                  </Card>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
