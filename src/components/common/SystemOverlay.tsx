import React from 'react';
import { Sparkles, Shield, ArrowUpCircle, X } from 'lucide-react';
import { RankMeta } from '../../utils/leveling';
import { Button } from './Button';

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  xpGain?: number;
  tone?: 'cyan' | 'emerald' | 'violet';
}

export const SystemNotificationToast: React.FC<{
  notification: SystemNotification | null;
  onDismiss: () => void;
}> = ({ notification, onDismiss }) => {
  if (!notification) return null;

  const toneClasses =
    notification.tone === 'emerald'
      ? 'border-emerald-400/50 bg-[#0A1D1B]/95 text-emerald-100 shadow-[0_0_24px_rgba(52,211,153,0.28)]'
      : notification.tone === 'violet'
      ? 'border-violet-400/50 bg-[#17112B]/95 text-violet-100 shadow-[0_0_24px_rgba(139,92,246,0.3)]'
      : 'border-sky-400/50 bg-[#0A1529]/95 text-sky-100 shadow-[0_0_24px_rgba(56,189,248,0.28)]';

  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed top-4 right-4 z-50 max-w-sm w-[calc(100%-2rem)] rounded-2xl border p-4 backdrop-blur-md transition-all ${toneClasses}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5 min-w-0">
          <Sparkles className="w-4 h-4 text-sky-300 shrink-0 mt-0.5" />
          <div className="min-w-0">
            <div className="text-[10px] font-mono font-bold tracking-widest uppercase text-sky-300">
              {notification.title}
            </div>
            <p className="text-xs sm:text-sm font-medium mt-0.5 leading-snug">
              {notification.message}
            </p>
            {typeof notification.xpGain === 'number' && notification.xpGain > 0 && (
              <span className="inline-block mt-1.5 text-[11px] font-mono font-bold px-2 py-0.5 rounded bg-sky-500/20 text-sky-200 border border-sky-400/35">
                +{notification.xpGain} XP
              </span>
            )}
          </div>
        </div>
        <button
          onClick={onDismiss}
          className="p-1 rounded-lg text-mitra-muted hover:text-white transition-colors shrink-0"
          aria-label="Dismiss notification"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export const LevelUpModal: React.FC<{
  levelUp: {
    newLevel: number;
    rankMeta: RankMeta;
    rankedUp: boolean;
  } | null;
  onClose: () => void;
}> = ({ levelUp, onClose }) => {
  if (!levelUp) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="levelup-title"
    >
      <div className="system-panel-accent rounded-3xl max-w-md w-full p-6 text-center space-y-4">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/45 text-sky-200 text-[11px] font-mono font-bold tracking-widest">
          <Shield className="w-3.5 h-3.5" />
          <span>{levelUp.rankedUp ? '[ SYSTEM // RANK UP! ]' : '[ SYSTEM // LEVEL UP! ]'}</span>
        </div>

        <div className="w-20 h-20 mx-auto rounded-2xl bg-sky-500/20 border border-sky-400/50 flex flex-col items-center justify-center shadow-[0_0_30px_rgba(56,189,248,0.4)]">
          <ArrowUpCircle className="w-6 h-6 text-sky-300 mb-0.5" />
          <span className="text-2xl font-mono font-bold text-white leading-none">
            {levelUp.newLevel}
          </span>
        </div>

        <div>
          <h2 id="levelup-title" className="text-2xl font-bold text-white">
            Level {levelUp.newLevel} Reached!
          </h2>
          <div className="mt-2 inline-flex items-center gap-2">
            <span
              className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded border ${levelUp.rankMeta.badgeClass}`}
            >
              {levelUp.rankMeta.label}
            </span>
            <span className="text-sm font-medium text-sky-200">
              {levelUp.rankMeta.title}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-sky-100/80 mt-3 leading-relaxed">
            Every small step you take builds real momentum. Your worth is never
            measured by a number—this just celebrates you showing up.
          </p>
        </div>

        <Button variant="primary" fullWidth onClick={onClose}>
          Continue Your Journey
        </Button>
      </div>
    </div>
  );
};

