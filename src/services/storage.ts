import { PersistedAppState } from '../types';

const STORAGE_KEY = 'mannmitra_prototype_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_APP_STATE: PersistedAppState = {
  profile: {
    hasEntered: false,
    displayName: 'Mitra Member',
    language: 'en',
    spokenRepliesEnabled: true,
  },
  currentMood: {
    mood: null,
    updatedAt: null,
  },
  chat: {
    intention: null,
    messages: [],
  },
  joinedCircleIds: [],
  userCircleMessages: {},
  reportedMessageIds: [],
  completedStepIds: [],
  mitraCoins: 0,
  reflections: [],
  journeyEntries: [],
  activityDates: [],
  dailyXpDate: getTodayKey(),
  dailyXpEarned: 0,
  lastSeenLevel: 1,
};

export function loadAppState(): PersistedAppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return DEFAULT_APP_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<PersistedAppState>;
    const today = getTodayKey();
    const storedDailyDate =
      typeof parsed.dailyXpDate === 'string' ? parsed.dailyXpDate : today;

    return {
      profile: {
        ...DEFAULT_APP_STATE.profile,
        ...(parsed.profile ?? {}),
      },
      currentMood: {
        ...DEFAULT_APP_STATE.currentMood,
        ...(parsed.currentMood ?? {}),
      },
      chat: {
        intention: parsed.chat?.intention ?? null,
        messages: Array.isArray(parsed.chat?.messages) ? parsed.chat.messages : [],
      },
      joinedCircleIds: Array.isArray(parsed.joinedCircleIds)
        ? parsed.joinedCircleIds
        : [],
      userCircleMessages:
        parsed.userCircleMessages && typeof parsed.userCircleMessages === 'object'
          ? parsed.userCircleMessages
          : {},
      reportedMessageIds: Array.isArray(parsed.reportedMessageIds)
        ? parsed.reportedMessageIds
        : [],
      completedStepIds: Array.isArray(parsed.completedStepIds)
        ? parsed.completedStepIds
        : [],
      mitraCoins: typeof parsed.mitraCoins === 'number' ? parsed.mitraCoins : 0,
      reflections: Array.isArray(parsed.reflections) ? parsed.reflections : [],
      journeyEntries: Array.isArray(parsed.journeyEntries)
        ? parsed.journeyEntries
        : [],
      activityDates: Array.isArray(parsed.activityDates)
        ? parsed.activityDates
        : [],
      dailyXpDate: today,
      dailyXpEarned:
        storedDailyDate === today && typeof parsed.dailyXpEarned === 'number'
          ? parsed.dailyXpEarned
          : 0,
      lastSeenLevel:
        typeof parsed.lastSeenLevel === 'number' ? parsed.lastSeenLevel : 1,
    };
  } catch (error) {
    console.warn('Failed to parse MannMitra localStorage state, using defaults:', error);
    return DEFAULT_APP_STATE;
  }
}

export function saveAppState(state: PersistedAppState): boolean {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (error) {
    console.error('Failed to save MannMitra localStorage state:', error);
    return false;
  }
}

export function resetAppState(): PersistedAppState {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear MannMitra localStorage state:', error);
  }
  return {
    ...DEFAULT_APP_STATE,
    dailyXpDate: getTodayKey(),
    profile: {
      ...DEFAULT_APP_STATE.profile,
      hasEntered: true,
    },
  };
}
