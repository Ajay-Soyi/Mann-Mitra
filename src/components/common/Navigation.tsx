import React from 'react';
import {
  Home,
  MessageCircleHeart,
  Users,
  Flag,
  TrendingUp,
  HeartHandshake,
  Settings,
  Trophy,
} from 'lucide-react';
import { AppRoute } from '../../types';
import { PlayerStatus } from '../../utils/leveling';
import { Logo } from './Logo';

interface NavigationProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  mitraCoins: number;
  playerStatus: PlayerStatus;
}

const MOBILE_TABS: { id: AppRoute; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'talk', label: 'Talk', icon: MessageCircleHeart },
  { id: 'steps', label: 'Quests', icon: Flag },
  { id: 'skills', label: 'Badges', icon: Trophy },
  { id: 'journey', label: 'Journey', icon: TrendingUp },
];

const DESKTOP_TABS: { id: AppRoute; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'talk', label: 'Talk', icon: MessageCircleHeart },
  { id: 'steps', label: 'Quests', icon: Flag },
  { id: 'journey', label: 'Journey', icon: TrendingUp },
  { id: 'skills', label: 'Achievements', icon: Trophy },
  { id: 'circles', label: 'Circles', icon: Users },
  { id: 'support', label: 'Support', icon: HeartHandshake },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export const BottomNavigation: React.FC<{
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
}> = ({ currentRoute, onNavigate }) => {
  return (
    <nav
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#0D1420] border-t border-[#334155] safe-pb"
      aria-label="Primary mobile navigation"
    >
      <div className="grid grid-cols-5 max-w-lg mx-auto">
        {MOBILE_TABS.map((tab) => {
          const Icon = tab.icon;
          const active = currentRoute === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onNavigate(tab.id)}
              className={`flex flex-col items-center justify-center py-2 px-1 min-h-[56px] transition-colors ${
                active
                  ? 'text-[#38BDF8] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
              aria-current={active ? 'page' : undefined}
            >
              <div
                className={`p-1.5 rounded-xl transition-colors ${
                  active ? 'bg-[#1C293A] text-[#38BDF8]' : ''
                }`}
              >
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-[11px] mt-0.5 leading-tight">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export const DesktopSidebar: React.FC<NavigationProps> = ({
  currentRoute,
  onNavigate,
  playerStatus,
}) => {
  return (
    <aside className="hidden md:flex md:flex-col md:w-64 md:shrink-0 md:sticky md:top-0 md:h-screen bg-[#0D1420] border-r border-[#334155] p-5 justify-between overflow-y-auto">
      <div>
        <button
          onClick={() => onNavigate('home')}
          className="flex items-center gap-3 mb-7 text-left w-full group"
        >
          <Logo size={38} />
          <div>
            <div className="font-bold text-[#F8FAFC] text-lg leading-tight group-hover:text-[#38BDF8] transition-colors">
              MannMitra
            </div>
            <div className="text-xs text-[#94A3B8]">
              Lv. {playerStatus.level} • {playerStatus.rankMeta.label}
            </div>
          </div>
        </button>

        <nav className="space-y-1.5" aria-label="Desktop navigation">
          {DESKTOP_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = currentRoute === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => onNavigate(tab.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm transition-colors ${
                  active
                    ? 'bg-[#1C293A] text-[#38BDF8] border border-[#38BDF8]/40 font-semibold'
                    : 'text-[#CBD5E1] hover:bg-[#161F2E] hover:text-[#F8FAFC] border border-transparent'
                }`}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 pt-4 border-t border-[#334155]">
        <div className="rounded-xl p-3.5 bg-[#161F2E] border border-[#334155]">
          <p className="text-xs font-semibold text-[#F8FAFC] leading-relaxed">
            You&apos;re doing great! Keep going!
          </p>
          <p className="text-[11px] text-[#CBD5E1] mt-1">
            {playerStatus.currentLevelXp} / {playerStatus.nextLevelXp} XP to Lv. {playerStatus.level + 1}
          </p>
        </div>
        <p className="text-[11px] text-[#94A3B8] leading-relaxed">
          Saved locally in your browser. Not a medical or emergency service.
        </p>
      </div>
    </aside>
  );
};
