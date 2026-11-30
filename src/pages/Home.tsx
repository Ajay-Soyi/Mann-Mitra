import React from 'react';
import {
  MessageCircleHeart,
  Users,
  HeartHandshake,
  Settings,
  ArrowRight,
  Sparkles,
  Brain,
  Flame,
  Heart,
  Target,
  Star,
  Calendar,
  Shield,
} from 'lucide-react';
import { AppRoute, MoodType } from '../types';
import { CIRCLES_DATA } from '../data/circles';
import { DAILY_STEPS_DATA } from '../data/activities';
import { PlayerStatus } from '../utils/leveling';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';

interface HomeProps {
  displayName: string;
  currentMood: MoodType | null;
  onSelectMood: (mood: MoodType) => void;
  completedStepIds: string[];
  mitraCoins: number;
  joinedCircleIds: string[];
  reflectionsCount: number;
  dailyXpEarned: number;
  playerStatus: PlayerStatus;
  onNavigate: (route: AppRoute) => void;
  onOpenCircle: (circleId: string) => void;
}

const MOOD_OPTIONS: {
  id: MoodType;
  label: string;
  emoji: string;
  acknowledgement: string;
}[] = [
  {
    id: 'great',
    label: 'Great',
    emoji: '😊',
    acknowledgement: 'Glad today feels light. Notice what is working well for you.',
  },
  {
    id: 'okay',
    label: 'Okay',
    emoji: '🙂',
    acknowledgement: 'Steady days count too. Take things at your own pace.',
  },
  {
    id: 'low',
    label: 'Low',
    emoji: '😔',
    acknowledgement: 'Thank you for checking in. Be gentle with yourself today.',
  },
  {
    id: 'stressed',
    label: 'Stressed',
    emoji: '😣',
    acknowledgement: 'That sounds tense. Even a small pause or venting can help.',
  },
  {
    id: 'overwhelmed',
    label: 'Overwhelmed',
    emoji: '🫠',
    acknowledgement: 'When things feel like too much, one tiny step is enough.',
  },
];

const ATTRIBUTE_META: Record<
  'mind' | 'courage' | 'discipline' | 'connection' | 'resilience',
  {
    icon: typeof Brain;
    iconBg: string;
    iconColor: string;
    accent: 'blue' | 'emerald' | 'violet' | 'amber' | 'cyan';
  }
> = {
  mind: {
    icon: Brain,
    iconBg: 'bg-blue-500/15',
    iconColor: 'text-cyan-300',
    accent: 'blue',
  },
  courage: {
    icon: Shield,
    iconBg: 'bg-emerald-500/15',
    iconColor: 'text-emerald-300',
    accent: 'emerald',
  },
  discipline: {
    icon: Target,
    iconBg: 'bg-violet-500/15',
    iconColor: 'text-violet-300',
    accent: 'violet',
  },
  connection: {
    icon: Users,
    iconBg: 'bg-amber-500/15',
    iconColor: 'text-amber-300',
    accent: 'amber',
  },
  resilience: {
    icon: Heart,
    iconBg: 'bg-cyan-500/15',
    iconColor: 'text-cyan-300',
    accent: 'cyan',
  },
};

export const Home: React.FC<HomeProps> = ({
  displayName,
  currentMood,
  onSelectMood,
  completedStepIds,
  joinedCircleIds,
  dailyXpEarned,
  playerStatus,
  onNavigate,
  onOpenCircle,
}) => {
  const selectedMoodObj = MOOD_OPTIONS.find((m) => m.id === currentMood);
  const featuredCircles = CIRCLES_DATA.slice(0, 3);
  const completedCount = completedStepIds.length;
  const totalSteps = DAILY_STEPS_DATA.length;

  return (
    <div className="space-y-5">
      {/* Top Hero Banner (inspired by reference) */}
      <div className="rounded-2xl bg-gradient-to-br from-[#1A2B55] via-[#152244] to-[#111A2E] border border-[#2A3F6E] p-5 sm:p-6 shadow-card">
        <div className="flex items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-md">
            <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Welcome back, {displayName}!
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">
              Every small step brings you closer to a stronger, calmer you.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Clean Rank Crest */}
            <div className="px-3.5 py-2 rounded-2xl bg-[#0D1528] border border-amber-400/40 text-center">
              <div className="text-[11px] font-semibold text-amber-300">
                Lv. {playerStatus.level}
              </div>
              <div className="text-xl font-bold text-white leading-tight">
                {playerStatus.rankMeta.rank}
              </div>
              <div className="text-[10px] text-slate-300">Rank</div>
            </div>
            <button
              onClick={() => onNavigate('settings')}
              className="w-10 h-10 rounded-xl bg-[#0D1528] border border-[#243760] flex items-center justify-center text-slate-200 hover:bg-[#19284A] transition-colors"
              aria-label="Open settings and profile"
              title="Profile & Settings"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* XP Bar Row */}
        <div className="mt-5 space-y-2">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <span className="font-semibold text-white">
              XP {playerStatus.currentLevelXp} / {playerStatus.nextLevelXp}
            </span>
            <span className="text-emerald-300 font-semibold">
              +{dailyXpEarned} XP Today
            </span>
          </div>
          <ProgressBar
            value={playerStatus.currentLevelXp}
            max={playerStatus.nextLevelXp}
            accent="blue"
          />
          {playerStatus.nextRankMeta && (
            <p className="text-xs text-slate-300">
              {playerStatus.rankMeta.title} • Next rank:{' '}
              <span className="text-cyan-300 font-medium">
                {playerStatus.nextRankMeta.label} ({playerStatus.nextRankMeta.title})
              </span>{' '}
              in {playerStatus.levelsToNextRank} level{playerStatus.levelsToNextRank === 1 ? '' : 's'}
            </p>
          )}
        </div>
      </div>

      {/* Your Attributes (5 clean solid dark-blue cards) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-white">Your Attributes</h2>
          <span className="text-xs text-slate-400">Motivational growth stats</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {playerStatus.attributes.map((attr) => {
            const meta = ATTRIBUTE_META[attr.id];
            const Icon = meta.icon;
            const pct = Math.min(100, Math.round((attr.value / attr.maxForBar) * 100));
            return (
              <Card key={attr.id} className="p-3.5 text-center flex flex-col justify-between">
                <div>
                  <div
                    className={`w-9 h-9 mx-auto rounded-xl ${meta.iconBg} ${meta.iconColor} flex items-center justify-center mb-2`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="text-xs font-medium text-slate-300">
                    {attr.label}
                  </div>
                  <div className="text-xl font-bold text-white mt-0.5 mb-2">
                    {pct}%
                  </div>
                </div>
                <ProgressBar
                  value={attr.value}
                  max={attr.maxForBar}
                  accent={meta.accent}
                />
              </Card>
            );
          })}
        </div>
      </div>

      {/* Today's Progress + Primary CTA */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <h2 className="text-sm font-bold text-white flex items-center gap-2">
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span>Today&apos;s Progress</span>
            </h2>
            <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm">
              <div>
                <div className="font-bold text-white text-base">
                  {completedCount} / {totalSteps}
                </div>
                <div className="text-xs text-slate-400">Quests Completed</div>
              </div>
              <div>
                <div className="font-bold text-white text-base inline-flex items-center gap-1">
                  <Flame className="w-4 h-4 text-amber-400" />
                  {playerStatus.currentStreak} Day{playerStatus.currentStreak === 1 ? '' : 's'}
                </div>
                <div className="text-xs text-slate-400">Active Streak</div>
              </div>
              <div>
                <div className="font-bold text-amber-300 text-base inline-flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-400" />
                  +{dailyXpEarned} XP
                </div>
                <div className="text-xs text-slate-400">Earned Today</div>
              </div>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => onNavigate('steps')}
            className="shrink-0"
          >
            <span>Continue Your Journey</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      {/* Daily Check-in */}
      <Card>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-white">
            How are you feeling today?
          </h2>
          <span className="text-xs font-medium text-cyan-300">
            {currentMood ? 'Checked in (+15 XP)' : '+15 XP'}
          </span>
        </div>
        <div className="grid grid-cols-5 gap-2">
          {MOOD_OPTIONS.map((option) => {
            const active = currentMood === option.id;
            return (
              <button
                key={option.id}
                onClick={() => onSelectMood(option.id)}
                className={`flex flex-col items-center justify-center py-2.5 px-1 rounded-xl border transition-colors min-h-[64px] ${
                  active
                    ? 'bg-blue-600/25 border-blue-400 text-white'
                    : 'bg-[#0D1528] border-[#1E2D4A] hover:border-blue-500/40 text-slate-200'
                }`}
                aria-pressed={active}
              >
                <span className="text-xl sm:text-2xl leading-none mb-1.5">
                  {option.emoji}
                </span>
                <span className="text-[11px] sm:text-xs font-medium truncate max-w-full">
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
        {selectedMoodObj && (
          <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-[#16223B] border border-[#243760] text-xs sm:text-sm text-slate-200 flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-300 shrink-0" />
            <span>{selectedMoodObj.acknowledgement}</span>
          </div>
        )}
      </Card>

      {/* Talk to Mitra Banner */}
      <Card className="bg-gradient-to-r from-[#162447] to-[#111A2E] border-[#2A3F6E]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300">
              <MessageCircleHeart className="w-4 h-4" />
              <span>Voice &amp; Text AI Companion</span>
            </div>
            <h2 className="text-lg font-bold text-white">
              Need someone to listen?
            </h2>
            <p className="text-sm text-slate-300">
              Talk with Mitra freely at your own pace—available in English &amp; Hindi.
            </p>
          </div>
          <Button
            variant="primary"
            size="md"
            onClick={() => onNavigate('talk')}
            className="shrink-0"
          >
            <span>Talk to Mitra</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </Card>

      {/* Peer Circles */}
      <Card>
        <div className="flex items-center justify-between gap-2 mb-3">
          <div>
            <h2 className="text-base font-bold text-white">Mitra Circles</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Small, supportive peer communities—no leaderboards or pressure.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('circles')}
          >
            View all
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {featuredCircles.map((circle) => {
            const isJoined = joinedCircleIds.includes(circle.id);
            const count = circle.baseMemberCount + (isJoined ? 1 : 0);
            return (
              <button
                key={circle.id}
                onClick={() => onOpenCircle(circle.id)}
                className="text-left p-3.5 rounded-xl bg-[#0D1528] hover:bg-[#16223B] border border-[#1E2D4A] hover:border-blue-500/40 transition-colors"
              >
                <div className="text-sm font-semibold text-white line-clamp-1">
                  {circle.name}
                </div>
                <div className="text-xs text-slate-400 mt-1">
                  {count}/{circle.maxCapacity} members
                  {isJoined ? ' • Joined' : ''}
                </div>
              </button>
            );
          })}
        </div>
      </Card>

      {/* Real-world Professional Support */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-300 flex items-center justify-center shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Professional Support
              </h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Explore illustrative support options and verified Indian helplines anytime.
              </p>
            </div>
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="shrink-0"
            onClick={() => onNavigate('support')}
          >
            Explore Support
          </Button>
        </div>
      </Card>
    </div>
  );
};
