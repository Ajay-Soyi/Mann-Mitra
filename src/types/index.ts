export type AppRoute =
  | 'home'
  | 'talk'
  | 'circles'
  | 'steps'
  | 'skills'
  | 'journey'
  | 'support'
  | 'settings';

export type Language = 'en' | 'hi';

export type MoodType = 'great' | 'okay' | 'low' | 'stressed' | 'overwhelmed';

export type ConversationIntention = 'listen' | 'understand' | 'think' | 'next_step';

export interface ChatMessage {
  id: string;
  sender: 'user' | 'mitra';
  text: string;
  timestamp: string;
  isSafetyNotice?: boolean;
}

export type CircleCategory =
  | 'academic'
  | 'career'
  | 'confidence'
  | 'loneliness'
  | 'growth';

export interface CircleMessage {
  id: string;
  authorName: string;
  isCurrentUser: boolean;
  isDemoParticipant: boolean;
  text: string;
  timestamp: string;
}

export interface Circle {
  id: string;
  name: string;
  category: CircleCategory;
  description: string;
  maxCapacity: number; // Always 10-15
  baseMemberCount: number;
  weeklyActivity: string;
  weeklyPrompt: string;
  guidelines: string[];
  demoMembers: string[];
  demoMessages: CircleMessage[];
}

export type StepCategory = 'Mind' | 'Body' | 'Connection' | 'Personal Growth';

export interface DailyStep {
  id: string;
  title: string;
  description: string;
  category: StepCategory;
  estimatedTime: string;
  coinsReward: number;
}

export interface Reflection {
  id: string;
  text: string;
  createdAt: string;
  updatedAt?: string;
  isPrivate: true;
}

export interface JourneyEntry {
  id: string;
  type: 'step' | 'reflection' | 'circle' | 'milestone' | 'levelup';
  title: string;
  description: string;
  timestamp: string;
  coins?: number;
  xp?: number;
}

export interface SupportListing {
  id: string;
  type: 'individual' | 'group' | 'educational';
  title: string;
  providerName: string;
  role: string;
  format: string;
  schedule: string;
  description: string;
  languages: string[];
}

export interface UserProfile {
  hasEntered: boolean;
  displayName: string;
  language: Language;
  spokenRepliesEnabled: boolean;
}

export interface PersistedAppState {
  profile: UserProfile;
  currentMood: {
    mood: MoodType | null;
    updatedAt: string | null;
  };
  chat: {
    intention: ConversationIntention | null;
    messages: ChatMessage[];
  };
  joinedCircleIds: string[];
  userCircleMessages: Record<string, CircleMessage[]>;
  reportedMessageIds: string[];
  completedStepIds: string[];
  mitraCoins: number;
  reflections: Reflection[];
  journeyEntries: JourneyEntry[];
  activityDates: string[];
  dailyXpDate: string;
  dailyXpEarned: number;
  lastSeenLevel: number;
}

