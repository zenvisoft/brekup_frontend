import React from 'react';
import { DoorOpen } from 'lucide-react';
import { TopHeaderProps } from '../../types';

export const TopHeader: React.FC<TopHeaderProps> = ({
  activeView,
  setActiveView,
  setEntryStep,
  setMemberSubView,
  isLoggedIn = false,
  memberProfile,
  onExit,
  onOpenExitGate,
}) => (
  <header className="sticky top-0 z-40 bg-[#F7F1E5]/90 backdrop-blur-2xl border-b border-white/90 shadow-[0_2px_16px_rgba(37,37,37,0.04)] pt-[env(safe-area-inset-top)]">
    <div className="max-w-5xl mx-auto px-4 sm:px-6 h-15 sm:h-16 flex items-center justify-between gap-3">
      <button
        type="button"
        onClick={() => {
          if (isLoggedIn) {
            setActiveView('member');
            setMemberSubView('dashboard');
          } else {
            setActiveView('onboarding-entry');
            setEntryStep(1);
          }
        }}
        className="flex items-center gap-2.5 cursor-pointer group shrink-0"
        aria-label="Brekup.com Home"
      >
        {/* Crisp Geometric Heart Emblem */}
        <div className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-br from-[#FF5C55] via-[#FF873D] to-[#1769E8] border border-white/90 shadow-[0_6px_16px_rgba(255,92,85,0.28)] flex items-center justify-center transition-transform duration-300 group-hover:rotate-[-4deg] group-hover:scale-105 shrink-0">
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 text-white drop-shadow-2xs"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 20.5C12 20.5 3.5 14.8 3.5 8.6C3.5 5.8 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.5 12 5.6C12.6 4.5 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.8 20.5 8.6C20.5 14.8 12 20.5 12 20.5Z" />
          </svg>
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#E5F52D] border border-[#252525]/20 shadow-xs" />
        </div>

        <div className="flex items-baseline">
          <span className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-[#252525]">
            brekup.com
          </span>
          <span className="font-display font-extrabold text-base sm:text-lg tracking-tight text-[#1769E8]">
            .com
          </span>
        </div>
      </button>

      {/* Right Action: Log In button when logged out, Profile chip + Exit Gate when logged in */}
      <div className="flex items-center gap-2">
        {!isLoggedIn ? (
          <button
            type="button"
            onClick={() => {
              setActiveView('member');
              setMemberSubView('dashboard');
            }}
            className="px-3.5 sm:px-4 py-2 rounded-full shiny-pill-btn text-xs font-bold text-[#252525] hover:brightness-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap shadow-xs"
          >
            <span className="hidden sm:inline">Already in? </span>
            <span className="font-extrabold text-[#1769E8]">Log in</span>
          </button>
        ) : (
          <div className="flex items-center gap-2">
            {/* Authenticated Member Chip */}
            <button
              type="button"
              onClick={() => {
                setActiveView('member');
                setMemberSubView('dashboard');
              }}
              className="flex items-center gap-2 px-3 py-1.5 sm:py-2 rounded-full glass-pill hover:bg-white/95 active:scale-95 transition-all cursor-pointer border border-white/90 shadow-2xs"
              title="Go to Vibe Dashboard"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#10B981] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#10B981]" />
              </span>
              <span className="font-display font-extrabold text-xs text-[#252525] truncate max-w-[105px] sm:max-w-none">
                {memberProfile?.alias || 'Solar Tangerine #207'}
              </span>
              <span className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded-md bg-[#E5F52D]/85 text-[10px] font-black text-[#252525]">
                {memberProfile?.dailyTokensRemaining ?? 8} left
              </span>
            </button>

            {/* Bespoke Turnstile Exit Gate Trigger */}
            {(onOpenExitGate || onExit) && (
              <button
                type="button"
                onClick={onOpenExitGate || onExit}
                className="group flex items-center gap-1.5 px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full bg-white/85 hover:bg-[#FF5C55]/10 border border-[#252525]/15 hover:border-[#FF5C55]/40 text-[#252525] hover:text-[#FF5C55] shadow-xs active:scale-95 transition-all cursor-pointer select-none"
                title="Step through Exit Gate"
                aria-label="Exit Gate"
              >
                <div className="relative flex items-center justify-center">
                  <DoorOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#FF5C55] group-hover:scale-110 group-hover:rotate-[-6deg] transition-transform shrink-0" />
                  <span className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-[#FF5C55] group-hover:animate-ping" />
                </div>
                <span className="font-display font-extrabold text-[11px] sm:text-xs tracking-wider uppercase">
                  Exit
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  </header>
);

export default TopHeader;
