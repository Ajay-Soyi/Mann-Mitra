import { useEffect, useRef, useState } from 'react';
import { HeartHandshake, Settings as SettingsIcon, Users } from 'lucide-react';
import {
  AppRoute,
  ChatMessage,
  ConversationIntention,
  DailyStep,
  MoodType,
  PersistedAppState,
  UserProfile,
} from './types';
import {
  getTodayKey,
  loadAppState,
  resetAppState,
  saveAppState,
} from './services/storage';
import { getPlayerStatus, getRankForLevel, RankMeta } from './utils/leveling';
import {
  BottomNavigation,
  DesktopSidebar,
} from './components/common/Navigation';
import {
  LevelUpModal,
  SystemNotification,
  SystemNotificationToast,
} from './components/common/SystemOverlay';
import { Logo } from './components/common/Logo';
import { Welcome } from './pages/Welcome';
import { Home } from './pages/Home';
import { Talk } from './pages/Talk';
import { Circles } from './pages/Circles';
import { DailySteps } from './pages/DailySteps';
import { Skills } from './pages/Skills';
import { Journey } from './pages/Journey';
import { ProfessionalSupport } from './pages/ProfessionalSupport';
import { Settings } from './pages/Settings';

function formatNow(): string {
  return new Date().toLocaleString([], {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

function recordTodayActivity(prev: PersistedAppState, xpGained: number) {
  const today = getTodayKey();
  const activityDates = prev.activityDates.includes(today)
    ? prev.activityDates
    : [...prev.activityDates, today];
  const dailyXpEarned =
    prev.dailyXpDate === today ? prev.dailyXpEarned + xpGained : xpGained;
  return {
    activityDates,
    dailyXpDate: today,
    dailyXpEarned,
  };
}

export function App() {
  const [state, setState] = useState<PersistedAppState>(() => loadAppState());
  const [currentRoute, setCurrentRoute] = useState<AppRoute>('home');
  const [selectedCircleId, setSelectedCircleId] = useState<string | null>(null);
  const [systemNotification, setSystemNotification] =
    useState<SystemNotification | null>(null);
  const [levelUpState, setLevelUpState] = useState<{
    newLevel: number;
    rankMeta: RankMeta;
    rankedUp: boolean;
  } | null>(null);

  const notifTimerRef = useRef<number | null>(null);

  const playerStatus = getPlayerStatus({
    mitraCoins: state.mitraCoins,
    completedStepIds: state.completedStepIds,
    joinedCircleIds: state.joinedCircleIds,
    reflectionsCount: state.reflections.length,
    chatMessagesCount: state.chat.messages.length,
    currentMood: state.currentMood.mood,
    activityDates: state.activityDates,
  });

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  // Detect real level-up / rank-up and trigger modal + journey entry
  useEffect(() => {
    if (!state.profile.hasEntered) return;
    if (playerStatus.level > state.lastSeenLevel) {
      const oldRank = getRankForLevel(state.lastSeenLevel);
      const newRank = playerStatus.rankMeta;
      const rankedUp = oldRank.rank !== newRank.rank;

      setLevelUpState({
        newLevel: playerStatus.level,
        rankMeta: newRank,
        rankedUp,
      });

      setState((prev) => ({
        ...prev,
        lastSeenLevel: playerStatus.level,
        journeyEntries: [
          {
            id: `journey-lv-${Date.now()}`,
            type: 'levelup',
            title: rankedUp
              ? `Promoted to ${newRank.label} (${newRank.title})`
              : `Reached Level ${playerStatus.level}`,
            description: 'Consistent daily progress unlocked a new milestone.',
            timestamp: formatNow(),
          },
          ...prev.journeyEntries,
        ],
      }));
    }
  }, [playerStatus.level, playerStatus.rankMeta, state.lastSeenLevel, state.profile.hasEntered]);

  const showSystemNotification = (notif: Omit<SystemNotification, 'id'>) => {
    if (notifTimerRef.current) {
      window.clearTimeout(notifTimerRef.current);
    }
    setSystemNotification({ ...notif, id: `notif-${Date.now()}` });
    notifTimerRef.current = window.setTimeout(() => {
      setSystemNotification(null);
    }, 4500);
  };

  const handleNavigate = (route: AppRoute) => {
    setCurrentRoute(route);
    if (route !== 'circles') {
      setSelectedCircleId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!state.profile.hasEntered) {
    return (
      <Welcome
        onEnter={() =>
          setState((prev) => ({
            ...prev,
            profile: { ...prev.profile, hasEntered: true },
          }))
        }
      />
    );
  }

  const handleSelectMood = (mood: MoodType) => {
    const firstCheckIn = state.currentMood.mood === null;
    setState((prev) => ({
      ...prev,
      currentMood: {
        mood,
        updatedAt: formatNow(),
      },
      ...recordTodayActivity(prev, firstCheckIn ? 15 : 0),
    }));
    if (firstCheckIn) {
      showSystemNotification({
        title: '[ SYSTEM // CONDITION SCANNED ]',
        message: 'Daily condition logged. Thank you for checking in with yourself.',
        xpGain: 15,
        tone: 'cyan',
      });
    }
  };

  const handleUpdateProfile = (updates: Partial<UserProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
  };

  const handleSelectIntention = (
    intention: ConversationIntention,
    introMessage: ChatMessage
  ) => {
    setState((prev) => ({
      ...prev,
      chat: {
        intention,
        messages: [introMessage],
      },
    }));
  };

  const handleAddChatMessage = (msg: ChatMessage) => {
    setState((prev) => ({
      ...prev,
      chat: {
        ...prev.chat,
        messages: [...prev.chat.messages, msg],
      },
    }));
  };

  const handleClearChat = () => {
    setState((prev) => ({
      ...prev,
      chat: {
        ...prev.chat,
        messages: [],
      },
    }));
  };

  const handleNewConversation = () => {
    setState((prev) => ({
      ...prev,
      chat: {
        intention: null,
        messages: [],
      },
    }));
  };

  const handleJoinCircle = (circleId: string, circleName: string) => {
    if (state.joinedCircleIds.includes(circleId)) return;
    const xpGain = 80;
    setState((prev) => {
      if (prev.joinedCircleIds.includes(circleId)) return prev;
      return {
        ...prev,
        joinedCircleIds: [...prev.joinedCircleIds, circleId],
        mitraCoins: prev.mitraCoins + 5,
        ...recordTodayActivity(prev, xpGain),
        journeyEntries: [
          {
            id: `journey-circle-${Date.now()}`,
            type: 'circle',
            title: `Joined Guild: ${circleName}`,
            description: 'Connected with a small peer support circle.',
            timestamp: formatNow(),
            coins: 5,
            xp: xpGain,
          },
          ...prev.journeyEntries,
        ],
      };
    });
    showSystemNotification({
      title: '[ SYSTEM // GUILD JOINED ]',
      message: `You joined ${circleName}.`,
      xpGain,
      tone: 'violet',
    });
  };

  const handleLeaveCircle = (circleId: string) => {
    setState((prev) => ({
      ...prev,
      joinedCircleIds: prev.joinedCircleIds.filter((id) => id !== circleId),
    }));
  };

  const handlePostCircleMessage = (circleId: string, text: string) => {
    const newMsg = {
      id: `user-circle-${Date.now()}`,
      authorName: state.profile.displayName,
      isCurrentUser: true,
      isDemoParticipant: false,
      text,
      timestamp: formatNow(),
    };
    setState((prev) => ({
      ...prev,
      userCircleMessages: {
        ...prev.userCircleMessages,
        [circleId]: [...(prev.userCircleMessages[circleId] ?? []), newMsg],
      },
    }));
  };

  const handleDeleteCircleMessage = (circleId: string, messageId: string) => {
    setState((prev) => ({
      ...prev,
      userCircleMessages: {
        ...prev.userCircleMessages,
        [circleId]: (prev.userCircleMessages[circleId] ?? []).filter(
          (m) => m.id !== messageId
        ),
      },
    }));
  };

  const handleReportMessage = (messageId: string) => {
    setState((prev) => {
      if (prev.reportedMessageIds.includes(messageId)) return prev;
      return {
        ...prev,
        reportedMessageIds: [...prev.reportedMessageIds, messageId],
      };
    });
  };

  const handleCompleteStep = (step: DailyStep) => {
    if (state.completedStepIds.includes(step.id)) return;
    const xpGain = step.coinsReward * 10 + 25;
    setState((prev) => {
      if (prev.completedStepIds.includes(step.id)) return prev;
      return {
        ...prev,
        completedStepIds: [...prev.completedStepIds, step.id],
        mitraCoins: prev.mitraCoins + step.coinsReward,
        ...recordTodayActivity(prev, xpGain),
        journeyEntries: [
          {
            id: `journey-step-${Date.now()}`,
            type: 'step',
            title: step.title,
            description: `Cleared ${step.category} quest (${step.estimatedTime}).`,
            timestamp: formatNow(),
            coins: step.coinsReward,
            xp: xpGain,
          },
          ...prev.journeyEntries,
        ],
      };
    });
    showSystemNotification({
      title: '[ SYSTEM // QUEST CLEARED ]',
      message: `${step.title} completed (+${step.coinsReward} Mitra Coins).`,
      xpGain,
      tone: 'emerald',
    });
  };

  const handleAddReflection = (text: string) => {
    const now = formatNow();
    const xpGain = 70;
    setState((prev) => ({
      ...prev,
      mitraCoins: prev.mitraCoins + 5,
      ...recordTodayActivity(prev, xpGain),
      reflections: [
        {
          id: `refl-${Date.now()}`,
          text,
          createdAt: now,
          isPrivate: true,
        },
        ...prev.reflections,
      ],
      journeyEntries: [
        {
          id: `journey-refl-${Date.now()}`,
          type: 'reflection',
          title: 'Added a private reflection',
          description: 'Took a quiet moment to record a personal thought.',
          timestamp: now,
          coins: 5,
          xp: xpGain,
        },
        ...prev.journeyEntries,
      ],
    }));
    showSystemNotification({
      title: '[ SYSTEM // MEMORY LOGGED ]',
      message: 'Private reflection saved to your vault.',
      xpGain,
      tone: 'cyan',
    });
  };

  const handleEditReflection = (id: string, text: string) => {
    setState((prev) => ({
      ...prev,
      reflections: prev.reflections.map((r) =>
        r.id === id ? { ...r, text, updatedAt: formatNow() } : r
      ),
    }));
  };

  const handleDeleteReflection = (id: string) => {
    setState((prev) => ({
      ...prev,
      reflections: prev.reflections.filter((r) => r.id !== id),
    }));
  };

  const handleResetAllData = () => {
    const fresh = resetAppState();
    setState(fresh);
    setSelectedCircleId(null);
    setCurrentRoute('home');
  };

  return (
    <div className="min-h-screen bg-mitra-cream text-mitra-text flex flex-col md:flex-row">
      <SystemNotificationToast
        notification={systemNotification}
        onDismiss={() => setSystemNotification(null)}
      />
      <LevelUpModal
        levelUp={levelUpState}
        onClose={() => setLevelUpState(null)}
      />

      {/* Desktop Sidebar */}
      <DesktopSidebar
        currentRoute={currentRoute}
        onNavigate={handleNavigate}
        mitraCoins={state.mitraCoins}
        playerStatus={playerStatus}
      />

      {/* Mobile Top Bar */}
      <header className="md:hidden sticky top-0 z-30 bg-[#0D1420] border-b border-[#334155] px-4 py-2.5 flex items-center justify-between safe-pt">
        <button
          onClick={() => handleNavigate('home')}
          className="flex items-center gap-2"
        >
          <Logo size={30} />
          <span className="font-bold text-base text-mitra-text">MannMitra</span>
          <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-sky-500/20 text-sky-300 border border-sky-400/35">
            LV.{playerStatus.level}
          </span>
        </button>

        <div className="flex items-center gap-1">
          <button
            onClick={() => handleNavigate('circles')}
            className={`p-2 rounded-xl transition-colors ${
              currentRoute === 'circles'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
                : 'text-mitra-muted hover:bg-sky-950/60'
            }`}
            aria-label="Mitra Guilds"
            title="Mitra Guilds"
          >
            <Users className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleNavigate('support')}
            className={`px-2 py-1.5 rounded-xl text-xs font-medium inline-flex items-center gap-1 transition-colors ${
              currentRoute === 'support'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
                : 'text-mitra-muted hover:bg-sky-950/60'
            }`}
            aria-label="Professional Support"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>Support</span>
          </button>
          <button
            onClick={() => handleNavigate('settings')}
            className={`p-2 rounded-xl transition-colors ${
              currentRoute === 'settings'
                ? 'bg-sky-500/20 text-sky-200 border border-sky-400/35'
                : 'text-mitra-muted hover:bg-sky-950/60'
            }`}
            aria-label="Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-3xl mx-auto px-4 py-5 pb-24 md:py-8 md:px-8 md:pb-10">
        {currentRoute === 'home' && (
          <Home
            displayName={state.profile.displayName}
            currentMood={state.currentMood.mood}
            onSelectMood={handleSelectMood}
            completedStepIds={state.completedStepIds}
            mitraCoins={state.mitraCoins}
            joinedCircleIds={state.joinedCircleIds}
            reflectionsCount={state.reflections.length}
            dailyXpEarned={state.dailyXpEarned}
            playerStatus={playerStatus}
            onNavigate={handleNavigate}
            onOpenCircle={(circleId) => {
              setSelectedCircleId(circleId);
              setCurrentRoute('circles');
            }}
          />
        )}

        {currentRoute === 'talk' && (
          <Talk
            language={state.profile.language}
            onChangeLanguage={(language) => handleUpdateProfile({ language })}
            spokenRepliesEnabled={state.profile.spokenRepliesEnabled}
            onToggleSpokenReplies={() =>
              handleUpdateProfile({
                spokenRepliesEnabled: !state.profile.spokenRepliesEnabled,
              })
            }
            intention={state.chat.intention}
            messages={state.chat.messages}
            onSelectIntention={handleSelectIntention}
            onAddMessage={handleAddChatMessage}
            onClearChat={handleClearChat}
            onNewConversation={handleNewConversation}
            onBack={() => handleNavigate('home')}
          />
        )}

        {currentRoute === 'circles' && (
          <Circles
            displayName={state.profile.displayName}
            selectedCircleId={selectedCircleId}
            onSelectCircle={setSelectedCircleId}
            joinedCircleIds={state.joinedCircleIds}
            userCircleMessages={state.userCircleMessages}
            reportedMessageIds={state.reportedMessageIds}
            onJoinCircle={handleJoinCircle}
            onLeaveCircle={handleLeaveCircle}
            onPostMessage={handlePostCircleMessage}
            onDeleteMessage={handleDeleteCircleMessage}
            onReportMessage={handleReportMessage}
          />
        )}

        {currentRoute === 'steps' && (
          <DailySteps
            completedStepIds={state.completedStepIds}
            mitraCoins={state.mitraCoins}
            onCompleteStep={handleCompleteStep}
          />
        )}

        {currentRoute === 'skills' && <Skills playerStatus={playerStatus} />}

        {currentRoute === 'journey' && (
          <Journey
            language={state.profile.language}
            completedStepsCount={state.completedStepIds.length}
            mitraCoins={state.mitraCoins}
            joinedCirclesCount={state.joinedCircleIds.length}
            playerStatus={playerStatus}
            reflections={state.reflections}
            journeyEntries={state.journeyEntries}
            onAddReflection={handleAddReflection}
            onEditReflection={handleEditReflection}
            onDeleteReflection={handleDeleteReflection}
          />
        )}

        {currentRoute === 'support' && <ProfessionalSupport />}

        {currentRoute === 'settings' && (
          <Settings
            profile={state.profile}
            onUpdateProfile={handleUpdateProfile}
            onResetAllData={handleResetAllData}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNavigation
        currentRoute={currentRoute}
        onNavigate={handleNavigate}
      />
    </div>
  );
}

export default App;
