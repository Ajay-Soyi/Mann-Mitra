import { DAILY_STEPS_DATA } from '../data/activities';
import { MoodType } from '../types';

export type HunterRank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S';

export interface RankMeta {
  rank: HunterRank;
  label: string;
  title: string;
  minLevel: number;
  badgeClass: string;
  glowClass: string;
}

export interface AttributeStat {
  id: 'mind' | 'courage' | 'discipline' | 'connection' | 'resilience';
  label: string;
  value: number;
  maxForBar: number;
  description: string;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  requirementText: string;
  unlocked: boolean;
  progress: number;
  target: number;
  rarity: 'common' | 'rare' | 'epic';
}

export interface SkillNode {
  id: string;
  name: string;
  description: string;
  status: 'locked' | 'in_progress' | 'unlocked';
  progress: number;
  target: number;
  requirementText: string;
  bonusLabel: string;
}

export interface PlayerStatus {
  level: number;
  totalXp: number;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPct: number;
  rankMeta: RankMeta;
  nextRankMeta: RankMeta | null;
  levelsToNextRank: number;
  attributes: AttributeStat[];
  achievements: AchievementItem[];
  skillTree: SkillNode[];
  unlockedTitle: string;
  consistentDays: number;
  currentStreak: number;
}

export const RANK_TIERS: RankMeta[] = [
  {
    rank: 'S',
    label: 'S-RANK',
    title: 'The Awakened',
    minLevel: 14,
    badgeClass: 'bg-amber-400/20 text-amber-200 border-amber-400/50',
    glowClass: 'shadow-[0_0_22px_rgba(251,191,36,0.28)]',
  },
  {
    rank: 'A',
    label: 'A-RANK',
    title: 'The Resilient',
    minLevel: 10,
    badgeClass: 'bg-purple-500/20 text-purple-200 border-purple-400/50',
    glowClass: 'shadow-[0_0_20px_rgba(168,85,247,0.25)]',
  },
  {
    rank: 'B',
    label: 'B-RANK',
    title: 'The Challenger',
    minLevel: 7,
    badgeClass: 'bg-violet-500/20 text-violet-200 border-violet-400/50',
    glowClass: 'shadow-[0_0_16px_rgba(139,92,246,0.22)]',
  },
  {
    rank: 'C',
    label: 'C-RANK',
    title: 'The Explorer',
    minLevel: 4,
    badgeClass: 'bg-sky-500/20 text-sky-200 border-sky-400/50',
    glowClass: 'shadow-[0_0_16px_rgba(56,189,248,0.22)]',
  },
  {
    rank: 'D',
    label: 'D-RANK',
    title: 'The Initiate',
    minLevel: 2,
    badgeClass: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50',
    glowClass: 'shadow-[0_0_14px_rgba(52,211,153,0.18)]',
  },
  {
    rank: 'E',
    label: 'E-RANK',
    title: 'The Beginner',
    minLevel: 1,
    badgeClass: 'bg-slate-500/25 text-sky-200 border-sky-400/35',
    glowClass: 'shadow-[0_0_12px_rgba(56,189,248,0.14)]',
  },
];

export function getRankForLevel(level: number): RankMeta {
  return (
    RANK_TIERS.find((t) => level >= t.minLevel) ??
    RANK_TIERS[RANK_TIERS.length - 1]
  );
}

export function getNextRankMeta(level: number): {
  nextRank: RankMeta | null;
  levelsNeeded: number;
} {
  const current = getRankForLevel(level);
  const idx = RANK_TIERS.findIndex((t) => t.rank === current.rank);
  if (idx <= 0) {
    return { nextRank: null, levelsNeeded: 0 };
  }
  const nextRank = RANK_TIERS[idx - 1];
  return {
    nextRank,
    levelsNeeded: Math.max(0, nextRank.minLevel - level),
  };
}

export function getQuestDifficultyRank(coinsReward: number): {
  label: string;
  className: string;
} {
  if (coinsReward >= 20) {
    return {
      label: 'B-RANK',
      className: 'bg-violet-500/15 text-violet-300 border border-violet-400/35',
    };
  }
  if (coinsReward >= 15) {
    return {
      label: 'C-RANK',
      className: 'bg-sky-500/15 text-sky-300 border border-sky-400/35',
    };
  }
  if (coinsReward >= 10) {
    return {
      label: 'D-RANK',
      className: 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35',
    };
  }
  return {
    label: 'E-RANK',
    className: 'bg-slate-500/20 text-slate-300 border border-slate-400/30',
  };
}

export function computeStreakFromDates(dates: string[]): number {
  if (!dates.length) return 0;
  const unique = Array.from(new Set(dates)).sort().reverse();
  let streak = 1;
  for (let i = 0; i < unique.length - 1; i++) {
    const curr = new Date(`${unique[i]}T00:00:00`);
    const prev = new Date(`${unique[i + 1]}T00:00:00`);
    const diffDays = Math.round((curr.getTime() - prev.getTime()) / 86400000);
    if (diffDays === 1) {
      streak += 1;
    } else {
      break;
    }
  }
  return streak;
}

export function getPlayerStatus(params: {
  mitraCoins: number;
  completedStepIds: string[];
  joinedCircleIds: string[];
  reflectionsCount?: number;
  chatMessagesCount?: number;
  currentMood?: MoodType | null;
  activityDates?: string[];
}): PlayerStatus {
  const {
    mitraCoins,
    completedStepIds,
    joinedCircleIds,
    reflectionsCount = 0,
    chatMessagesCount = 0,
    currentMood = null,
    activityDates = [],
  } = params;

  const totalXp =
    mitraCoins * 10 +
    completedStepIds.length * 25 +
    joinedCircleIds.length * 30 +
    reflectionsCount * 20 +
    (currentMood ? 15 : 0);

  let level = 1;
  let remainingXp = totalXp;
  let nextLevelXp = 100;

  while (remainingXp >= nextLevelXp) {
    remainingXp -= nextLevelXp;
    level += 1;
    nextLevelXp = 100 + (level - 1) * 50;
  }

  const progressPct = Math.min(
    100,
    Math.round((remainingXp / nextLevelXp) * 100)
  );

  const completedSteps = DAILY_STEPS_DATA.filter((s) =>
    completedStepIds.includes(s.id)
  );
  const mindCount = completedSteps.filter((s) => s.category === 'Mind').length;
  const bodyCount = completedSteps.filter((s) => s.category === 'Body').length;
  const connCount = completedSteps.filter((s) => s.category === 'Connection').length;
  const growthCount = completedSteps.filter((s) => s.category === 'Personal Growth').length;

  const attributes: AttributeStat[] = [
    {
      id: 'mind',
      label: 'Mind',
      value: 10 + mindCount * 5 + reflectionsCount * 4,
      maxForBar: 50,
      description: 'Reflection & emotional awareness',
    },
    {
      id: 'courage',
      label: 'Courage',
      value: 10 + growthCount * 6 + (chatMessagesCount > 0 ? 3 : 0),
      maxForBar: 50,
      description: 'Taking small steps beyond comfort',
    },
    {
      id: 'discipline',
      label: 'Discipline',
      value: 10 + completedStepIds.length * 3,
      maxForBar: 50,
      description: 'Completing meaningful daily actions',
    },
    {
      id: 'connection',
      label: 'Connection',
      value: 10 + connCount * 5 + joinedCircleIds.length * 6,
      maxForBar: 50,
      description: 'Building healthy human bonds',
    },
    {
      id: 'resilience',
      label: 'Resilience',
      value: 10 + bodyCount * 5 + (currentMood ? 3 : 0) + reflectionsCount * 2,
      maxForBar: 50,
      description: 'Showing up gently after hard days',
    },
  ];

  const consistentDays = Math.max(
    new Set(activityDates).size,
    completedStepIds.length > 0 || currentMood ? 1 : 0
  );
  const currentStreak = Math.max(
    computeStreakFromDates(activityDates),
    completedStepIds.length > 0 || currentMood ? 1 : 0
  );

  const achievements: AchievementItem[] = [
    {
      id: 'first-step',
      title: 'First Step',
      description: 'Completed your very first personal quest.',
      requirementText: 'Complete 1 quest',
      unlocked: completedStepIds.length >= 1,
      progress: Math.min(1, completedStepIds.length),
      target: 1,
      rarity: 'common',
    },
    {
      id: 'self-awareness',
      title: 'Self-Awareness',
      description: 'Recorded personal reflections in your Memory Vault.',
      requirementText: 'Save 1 private reflection',
      unlocked: reflectionsCount >= 1,
      progress: Math.min(1, reflectionsCount),
      target: 1,
      rarity: 'common',
    },
    {
      id: 'connection-ally',
      title: 'Connection',
      description: 'Joined a Mitra Guild or completed a connection quest.',
      requirementText: 'Join 1 circle or 1 connection quest',
      unlocked: joinedCircleIds.length >= 1 || connCount >= 1,
      progress: Math.min(1, joinedCircleIds.length + connCount),
      target: 1,
      rarity: 'rare',
    },
    {
      id: 'consistency',
      title: 'Consistency',
      description: 'Kept showing up across multiple quests at your own pace.',
      requirementText: 'Complete 3 quests',
      unlocked: completedStepIds.length >= 3,
      progress: Math.min(3, completedStepIds.length),
      target: 3,
      rarity: 'rare',
    },
    {
      id: 'courage-spark',
      title: 'Brave Action',
      description: 'Took on a Courage / Personal Growth quest.',
      requirementText: 'Complete 1 Personal Growth quest',
      unlocked: growthCount >= 1,
      progress: Math.min(1, growthCount),
      target: 1,
      rarity: 'rare',
    },
    {
      id: 'explorer-rank',
      title: 'Path of the Explorer',
      description: 'Reached Level 4 (C-Rank) through steady daily steps.',
      requirementText: 'Reach Level 4',
      unlocked: level >= 4,
      progress: Math.min(4, level),
      target: 4,
      rarity: 'epic',
    },
  ];

  const makeNode = (
    id: string,
    name: string,
    description: string,
    progress: number,
    target: number,
    requirementText: string,
    bonusLabel: string
  ): SkillNode => ({
    id,
    name,
    description,
    progress: Math.min(target, progress),
    target,
    status: progress >= target ? 'unlocked' : progress > 0 ? 'in_progress' : 'locked',
    requirementText,
    bonusLabel,
  });

  const skillTree: SkillNode[] = [
    makeNode(
      'skill-awareness',
      'Self-Awareness',
      'Notice and untangle thoughts without harsh self-judgment.',
      mindCount + reflectionsCount,
      2,
      'Complete 2 Mind quests or reflections',
      '+Mind Affinity'
    ),
    makeNode(
      'skill-confidence',
      'Confidence',
      'Take small, realistic actions even when something feels intimidating.',
      growthCount,
      2,
      'Complete 2 Personal Growth quests',
      '+Courage Affinity'
    ),
    makeNode(
      'skill-discipline',
      'Discipline',
      'Build gentle momentum by clearing daily missions at your own pace.',
      completedStepIds.length,
      4,
      'Complete 4 quests total',
      '+Discipline Affinity'
    ),
    makeNode(
      'skill-communication',
      'Communication',
      'Reach out to trusted people and participate in supportive guilds.',
      joinedCircleIds.length + connCount,
      2,
      'Join 1 Guild & clear 1 Connection quest',
      '+Connection Affinity'
    ),
    makeNode(
      'skill-resilience',
      'Emotional Resilience',
      'Ground your body and mind to recover calmly after tough days.',
      bodyCount + (currentMood ? 1 : 0),
      3,
      'Check in & complete 2 Body quests',
      '+Resilience Affinity'
    ),
  ];

  const rankMeta = getRankForLevel(level);
  const { nextRank, levelsNeeded } = getNextRankMeta(level);

  let unlockedTitle = rankMeta.title;
  if (achievements.find((a) => a.id === 'explorer-rank')?.unlocked) {
    unlockedTitle = 'C-Rank Explorer';
  } else if (achievements.find((a) => a.id === 'consistency')?.unlocked) {
    unlockedTitle = 'Steady Pathfinder';
  } else if (achievements.find((a) => a.id === 'first-step')?.unlocked) {
    unlockedTitle = 'Awakened Seeker';
  }

  return {
    level,
    totalXp,
    currentLevelXp: remainingXp,
    nextLevelXp,
    progressPct,
    rankMeta,
    nextRankMeta: nextRank,
    levelsToNextRank: levelsNeeded,
    attributes,
    achievements,
    skillTree,
    unlockedTitle,
    consistentDays,
    currentStreak,
  };
}
