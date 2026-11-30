import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Brain,
  HeartPulse,
  Users,
  Sprout,
  Flag,
  Star,
} from 'lucide-react';
import { DAILY_STEPS_DATA } from '../data/activities';
import { DailyStep, StepCategory } from '../types';
import { getQuestDifficultyRank } from '../utils/leveling';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { ProgressBar } from '../components/common/ProgressBar';

interface DailyStepsProps {
  completedStepIds: string[];
  mitraCoins: number;
  onCompleteStep: (step: DailyStep) => void;
}

type QuestTab = 'All' | 'Daily' | 'Mind' | 'Courage' | 'Connection' | 'Special';

const QUEST_TABS: QuestTab[] = [
  'All',
  'Daily',
  'Mind',
  'Courage',
  'Connection',
  'Special',
];

const CATEGORY_META: Record<
  StepCategory,
  { icon: typeof Brain; iconBg: string; iconColor: string }
> = {
  Mind: {
    icon: Brain,
    iconBg: 'bg-blue-500/15',
    iconColor: 'text-cyan-300',
  },
  Body: {
    icon: HeartPulse,
    iconBg: 'bg-emerald-500/15',
    iconColor: 'text-emerald-300',
  },
  Connection: {
    icon: Users,
    iconBg: 'bg-violet-500/15',
    iconColor: 'text-violet-300',
  },
  'Personal Growth': {
    icon: Sprout,
    iconBg: 'bg-amber-500/15',
    iconColor: 'text-amber-300',
  },
};

function matchesTab(step: DailyStep, tab: QuestTab): boolean {
  switch (tab) {
    case 'All':
      return true;
    case 'Daily':
      return step.category === 'Body' || step.coinsReward <= 10;
    case 'Mind':
      return step.category === 'Mind';
    case 'Courage':
      return step.category === 'Personal Growth';
    case 'Connection':
      return step.category === 'Connection';
    case 'Special':
      return step.coinsReward >= 15;
  }
}

export const DailySteps: React.FC<DailyStepsProps> = ({
  completedStepIds,
  onCompleteStep,
}) => {
  const [selectedTab, setSelectedTab] = useState<QuestTab>('All');
  const filteredSteps = DAILY_STEPS_DATA.filter((s) => matchesTab(s, selectedTab));

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <Flag className="w-6 h-6 text-cyan-400" />
            <span>Daily Quests</span>
          </h1>
          <p className="text-sm text-slate-300 mt-1">
            Complete quests to earn XP and grow stronger—no penalties for missed days.
          </p>
        </div>
      </div>

      {/* Progress Card */}
      <Card>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-sm font-semibold text-white">
            Quest Progress
          </span>
          <span className="text-xs font-semibold text-cyan-300">
            {completedStepIds.length} / {DAILY_STEPS_DATA.length} Completed
          </span>
        </div>
        <ProgressBar
          value={completedStepIds.length}
          max={DAILY_STEPS_DATA.length}
          accent="blue"
        />
      </Card>

      {/* Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {QUEST_TABS.map((tab) => {
          const active = selectedTab === tab;
          return (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors min-h-[38px] ${
                active
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#111A2E] border border-[#1E2D4A] text-slate-300 hover:text-white hover:border-blue-500/40'
              }`}
            >
              {tab}
            </button>
          );
        })}
      </div>

      {/* Clean Quest List (inspired by reference) */}
      <div className="space-y-3">
        {filteredSteps.map((step) => {
          const isCompleted = completedStepIds.includes(step.id);
          const meta = CATEGORY_META[step.category];
          const Icon = meta.icon;
          const rankInfo = getQuestDifficultyRank(step.coinsReward);
          const xpReward = step.coinsReward * 10 + 25;

          return (
            <Card
              key={step.id}
              className={`p-4 transition-colors ${
                isCompleted ? 'border-emerald-500/40 bg-[#0F2127]' : ''
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl ${meta.iconBg} ${meta.iconColor} flex items-center justify-center shrink-0`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h2 className="text-base font-semibold text-white">
                        {step.title}
                      </h2>
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-[#192540] text-slate-300 border border-[#283B63]">
                        {rankInfo.label}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">
                      {step.description}
                    </p>
                    <div className="flex items-center gap-3 mt-2 text-xs text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {step.estimatedTime}
                      </span>
                      <span>• {step.category}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1E2D4A]">
                  <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-300">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    +{xpReward} XP
                  </span>

                  {isCompleted ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-300 bg-emerald-500/15 border border-emerald-500/35 px-3.5 py-2 rounded-xl">
                      <CheckCircle2 className="w-4 h-4" />
                      Completed
                    </span>
                  ) : (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => onCompleteStep(step)}
                    >
                      Start
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
