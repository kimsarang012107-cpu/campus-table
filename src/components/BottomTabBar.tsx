import { Home, MapPin, CalendarCheck, MessageSquare, User } from 'lucide-react';

export type MainTab = 'home' | 'map' | 'my-parties' | 'chat' | 'profile';

interface BottomTabBarProps {
  activeTab: MainTab;
  onSelectTab: (tab: MainTab) => void;
  unreadChatCount?: number;
}

const TABS: { id: MainTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: '홈', icon: Home },
  { id: 'map', label: '캠퍼스맵', icon: MapPin },
  { id: 'my-parties', label: '내 모임', icon: CalendarCheck },
  { id: 'chat', label: '채팅', icon: MessageSquare },
  { id: 'profile', label: '마이', icon: User },
];

export function BottomTabBar({
  activeTab,
  onSelectTab,
  unreadChatCount = 0,
}: BottomTabBarProps) {
  return (
    <nav
      aria-label="하단 내비게이션"
      className="shrink-0 bg-white border-t border-slate-100 px-2 pt-1.5 pb-2 z-30"
    >
      <div className="grid grid-cols-5 items-center">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectTab(tab.id)}
              className={`relative min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors cursor-pointer ${
                isActive ? 'text-[#4F46E5]' : 'text-[#9CA3AF] hover:text-[#4B5563]'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-[21px] h-[21px] ${
                    isActive ? 'stroke-[2.3] fill-[#4F46E5]/15' : 'stroke-[1.9]'
                  }`}
                />
                {tab.id === 'chat' && unreadChatCount > 0 && (
                  <span className="absolute -top-1 -right-2 min-w-[15px] h-[15px] px-1 rounded-full bg-[#F95B33] text-white text-[9px] font-bold flex items-center justify-center tabular-nums">
                    {unreadChatCount}
                  </span>
                )}
              </div>
              <span
                className={`text-[10.5px] leading-tight whitespace-nowrap ${
                  isActive ? 'font-bold text-[#4F46E5]' : 'font-medium text-[#6B7280]'
                }`}
              >
                {tab.label}
              </span>
            </button>
          );
        })}
      </div>
      {/* Home indicator bar */}
      <div className="mt-1.5 flex justify-center">
        <div className="w-28 h-1 rounded-full bg-slate-300/90" />
      </div>
    </nav>
  );
}
