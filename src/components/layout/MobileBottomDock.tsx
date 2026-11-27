import React from 'react';
import { Sparkles, Zap, Users, BookOpen, Sliders } from 'lucide-react';
import { ActiveView, MemberSubView, MobileBottomDockProps } from '../../types';

interface DockTab {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  targetView: ActiveView;
  targetSubView?: MemberSubView;
}

export const MobileBottomDock: React.FC<MobileBottomDockProps> = ({
  activeView,
  memberSubView,
  setActiveView,
  setMemberSubView,
  isLoggedIn = false,
}) => {
  // Hide bottom dock during live 180s call to avoid accidental exits
  if (activeView === 'member' && memberSubView === 'call') return null;

  // When logged in: 4 clean, spacious tabs (Join is omitted)
  // When logged out: 3 clean tabs (Join, Rules, Admin)
  const loggedInTabs: DockTab[] = [
    {
      id: 'tab-dial',
      label: 'Vibe Dial',
      icon: Zap,
      targetView: 'member',
      targetSubView: 'dashboard',
    },
    {
      id: 'tab-rolodex',
      label: 'Rolodex',
      icon: Users,
      targetView: 'member',
      targetSubView: 'rolodex',
    },
    {
      id: 'tab-memes',
      label: 'Memes',
      icon: Sparkles,
      targetView: 'member',
      targetSubView: 'memes',
    },
    {
      id: 'tab-rules',
      label: 'Rules',
      icon: BookOpen,
      targetView: 'how-it-works',
    },
  ];

  const loggedOutTabs: DockTab[] = [
    {
      id: 'tab-join',
      label: 'Join',
      icon: Sparkles,
      targetView: 'onboarding-entry',
    },
    {
      id: 'tab-rules',
      label: 'Rules',
      icon: BookOpen,
      targetView: 'how-it-works',
    },
    {
      id: 'tab-admin',
      label: 'Admin',
      icon: Sliders,
      targetView: 'admin',
    },
  ];

  const currentTabs = isLoggedIn ? loggedInTabs : loggedOutTabs;

  return (
    <nav className="md:hidden fixed bottom-[max(0.75rem,env(safe-area-inset-bottom))] inset-x-3.5 z-40 glass-surface rounded-[28px] p-1.5 shadow-[0_16px_40px_rgba(37,37,37,0.12)] border border-white/95">
      <div
        className="grid gap-1"
        style={{
          gridTemplateColumns: `repeat(${currentTabs.length}, minmax(0, 1fr))`,
        }}
      >
        {currentTabs.map((tab) => {
          const Icon = tab.icon;

          // Compute active state based on activeView & memberSubView
          let isActive = false;
          if (tab.targetSubView) {
            isActive = activeView === tab.targetView && memberSubView === tab.targetSubView;
          } else {
            isActive = activeView === tab.targetView;
          }

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setActiveView(tab.targetView);
                if (tab.targetSubView) {
                  setMemberSubView(tab.targetSubView);
                }
              }}
              className={`min-h-[50px] py-1.5 px-2 rounded-2xl flex flex-col items-center justify-center gap-1 text-[11px] font-extrabold transition-all active:scale-95 cursor-pointer relative ${
                isActive
                  ? 'bg-[#E5F52D] text-[#252525] shadow-sm'
                  : 'text-[#252525]/60 hover:text-[#252525] hover:bg-white/40'
              }`}
            >
              <Icon className={`w-4.5 h-4.5 ${isActive ? 'stroke-[2.5]' : 'stroke-2'}`} />
              <span className="leading-none tracking-tight">{tab.label}</span>
              {isActive && (
                <span className="absolute bottom-1 w-1 h-1 rounded-full bg-[#252525]" />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};

export default MobileBottomDock;
