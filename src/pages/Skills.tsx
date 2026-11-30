import React from 'react';
import {
  Trophy,
  Lock,
  CheckCircle2,
  GitBranch,
  Award,
  Shield,
} from 'lucide-react';
import { PlayerStatus, RANK_TIERS } from '../utils/leveling';
import { Card } from '../components/common/Card';
import { ProgressBar } from '../components/common/ProgressBar';

interface SkillsProps {
  playerStatus: PlayerStatus;
}

export const Skills: React.FC<SkillsProps> = ({ playerStatus }) => {
  const unlockedCount = playerStatus.achievements.filter((a) => a.unlocked).length;
  const nextLocked = playerStatus.achievements.find((a) => !a.unlocked);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight flex items-center gap-2.5">
          <Trophy className="w-6 h-6 text-amber-400" />
          <span>Achievements &amp; Skill Tree</span>
        </h1>
        <p className="text-sm text-slate-300 mt-1">
          Your milestones and unlockable personal growth paths.
        </p>
      </div>

      {/* Achievements Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white">Achievements</h2>
          <span className="text-xs font-semibold text-amber-300">
            {unlockedCount} / {playerStatus.achievements.length} Unlocked
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {playerStatus.achievements.map((ach) => (
            <Card
              key={ach.id}
              className={`text-center flex flex-col justify-between ${
                ach.unlocked ? 'border-blue-500/45 bg-[#142038]' : 'opacity-85'
              }`}
            >
              <div>
                <div
                  className={`w-12 h-12 mx-auto rounded-2xl flex items-center justify-center mb-3 ${
                    ach.unlocked
                      ? 'bg-amber-400/15 text-amber-300 border border-amber-400/35'
                      : 'bg-[#0D1528] text-slate-400 border border-[#1E2D4A]'
                  }`}
                >
                  {ach.unlocked ? (
                    <Award className="w-6 h-6" />
                  ) : (
                    <Lock className="w-5 h-5" />
                  )}
                </div>
                <h3 className="text-sm font-bold text-white">{ach.title}</h3>
                <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                  {ach.description}
                </p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-[#1E2D4A] text-xs font-medium">
                {ach.unlocked ? (
                  <span className="text-emerald-300 inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Unlocked
                  </span>
                ) : (
                  <span className="text-slate-400">
                    {ach.requirementText} ({ach.progress}/{ach.target})
                  </span>
                )}
              </div>
            </Card>
          ))}
        </div>

        {nextLocked && (
          <Card className="bg-gradient-to-r from-[#1A2442] to-[#111A2E] border-amber-400/30">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="text-sm font-bold text-white">
                Next Achievement: {nextLocked.title}
              </div>
              <span className="text-xs font-semibold text-amber-300">
                {nextLocked.progress} / {nextLocked.target}
              </span>
            </div>
            <ProgressBar
              value={nextLocked.progress}
              max={nextLocked.target}
              accent="amber"
            />
          </Card>
        )}
      </div>

      {/* Skill Tree */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-cyan-400" />
            <span>Skill Tree</span>
          </h2>
          <span className="text-xs text-slate-400">
            Unlock paths through daily actions
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {playerStatus.skillTree.map((node) => {
            const isUnlocked = node.status === 'unlocked';
            const isInProgress = node.status === 'in_progress';
            return (
              <Card
                key={node.id}
                className={
                  isUnlocked
                    ? 'border-blue-500/50 bg-[#14223E]'
                    : isInProgress
                    ? 'border-[#2A3F6E]'
                    : 'opacity-85'
                }
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="text-base font-bold text-white">
                      {node.name}
                    </h3>
                    <span className="text-xs text-cyan-300">
                      {node.bonusLabel}
                    </span>
                  </div>
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-lg ${
                      isUnlocked
                        ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/35'
                        : isInProgress
                        ? 'bg-blue-600/20 text-cyan-300 border border-blue-500/35'
                        : 'bg-[#0D1528] text-slate-400 border border-[#1E2D4A]'
                    }`}
                  >
                    {isUnlocked
                      ? 'Unlocked'
                      : isInProgress
                      ? 'In Progress'
                      : 'Locked'}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-3">
                  {node.description}
                </p>

                <ProgressBar
                  value={node.progress}
                  max={node.target}
                  accent={isUnlocked ? 'emerald' : 'blue'}
                />
                <div className="flex items-center justify-between text-xs text-slate-400 mt-2">
                  <span>{node.requirementText}</span>
                  <span className="text-white font-semibold">
                    {node.progress}/{node.target}
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Rank Progression */}
      <Card>
        <div className="flex items-center justify-between gap-2 mb-3">
          <h2 className="text-sm font-bold text-white flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span>Rank Progression</span>
          </h2>
          <span className="text-xs font-semibold text-cyan-300">
            Current: {playerStatus.rankMeta.label}
          </span>
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {[...RANK_TIERS].reverse().map((tier) => {
            const reached = playerStatus.level >= tier.minLevel;
            const current = playerStatus.rankMeta.rank === tier.rank;
            return (
              <div
                key={tier.rank}
                className={`rounded-xl p-2.5 border text-center ${
                  current
                    ? 'bg-blue-600/25 border-blue-400'
                    : reached
                    ? 'bg-[#16223B] border-emerald-500/35'
                    : 'bg-[#0D1528] border-[#1E2D4A] opacity-65'
                }`}
              >
                <div className="text-xs font-bold text-white">{tier.label}</div>
                <div className="text-[11px] text-slate-300 mt-0.5 truncate">
                  {tier.title}
                </div>
                <div className="text-[10px] text-cyan-300 mt-1">
                  Lv. {tier.minLevel}+
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
