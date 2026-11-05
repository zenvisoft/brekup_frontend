import React, { useState } from 'react';
import { Shield, ExternalLink, Bookmark, Archive, LogOut, Menu, X } from 'lucide-react';
import { AppScreen } from '../types';
import { sound } from '../utils/audio';

interface DinerHeaderProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  subTitle?: string;
  score?: number;
}

export const DinerHeader: React.FC<DinerHeaderProps> = ({
  currentScreen,
  onNavigate,
  subTitle,
  score = 240
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isOnboarding = ['invite', 'verify-phone', 'safety-check', 'your-vibe', 'lounge'].includes(currentScreen);
  const isCall = currentScreen === 'call';

  const getContextSubtitle = () => {
    if (subTitle) return subTitle;
    switch (currentScreen) {
      case 'invite': return 'Private Beta';
      case 'verify-phone': return 'Verify';
      case 'safety-check': return 'Safety';
      case 'your-vibe': return 'Vibe';
      case 'lounge': return 'The Lounge';
      case 'matching': return 'Finding table';
      case 'call': return 'Table 04';
      case 'keep-in-touch': return 'Orbit';
      case 'rolodex-vault': return 'Rolodex';
      case 'breakup-certificate': return 'Archive';
      default: return 'The Lounge';
    }
  };

  const navigateTo = (screen: AppScreen) => {
    sound.playDialClick();
    onNavigate(screen);
    setMobileMenuOpen(false);
  };

  return (
    <header className="w-full border-b border-[#E8E4DC] bg-[#FAF8F5]/90 backdrop-blur-xl px-4 sm:px-6 md:px-8 py-3 flex items-center justify-between text-xs sticky top-0 z-40 select-none">
      
      {/* Brand & Context */}
      <div 
        onClick={() => navigateTo('invite')}
        className="flex items-center gap-2.5 cursor-pointer group"
      >
        {/* Animated Sound Wave Logo in Classy Charcoal */}
        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#141413] border border-[#2E2C29] flex items-center justify-center gap-[2px] px-1 text-white shadow-xs transition-all group-hover:scale-105">
          <span className="sound-wave-bar h-2 text-white/60" />
          <span className="sound-wave-bar h-3.5 text-white/90" />
          <span className="sound-wave-bar h-5 text-white" />
          <span className="sound-wave-bar h-3.5 text-white/90" />
          <span className="sound-wave-bar h-2 text-white/60" />
        </div>

        <div className="flex items-center gap-2">
          <span className="font-display font-extrabold text-[#141413] tracking-tight text-sm sm:text-base">
            brekup<span className="text-[#C25E00]">.com</span>
          </span>
          <span className="text-[#D8D2C7] hidden xs:inline">/</span>
          <span className="text-[#78716C] font-medium text-[11px] sm:text-xs hidden xs:inline">
            {getContextSubtitle()}
          </span>
        </div>
      </div>

      {/* Center Pillar Badge (Desktop) */}
      <div className="hidden lg:flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E8E4DC] text-[#78716C] text-xs font-medium shadow-xs">
        <Shield className="w-3.5 h-3.5 text-[#0E6245]" />
        <span>
          {isCall ? 'Encrypted · 1-on-1' : 'Invite-only · 18+ · Strictly platonic'}
        </span>
      </div>

      {/* Right Navigation Elements */}
      <div className="flex items-center gap-2 sm:gap-3">
        {isOnboarding ? (
          <div className="flex items-center gap-2.5">
            <button 
              onClick={() => alert("Brekup Concierge: Reach our diner team anytime at support@brekup.com")}
              className="flex items-center gap-1.5 text-[#78716C] hover:text-[#141413] transition-colors text-xs px-2.5 py-1 rounded-lg cursor-pointer"
            >
              <span>Need a hand?</span>
              <ExternalLink className="w-3 h-3 text-[#78716C]" />
            </button>
          </div>
        ) : isCall ? (
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#E8E4DC] text-[#141413] font-bold text-xs shadow-xs">
              <span className="text-[#C25E00]">✦</span>
              <span>180s Session</span>
            </div>
            <button
              onClick={() => navigateTo('lounge')}
              className="flex items-center gap-1 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-700 hover:bg-rose-100 transition-colors text-xs font-semibold cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Leave</span>
            </button>
          </div>
        ) : (
          <>
            {/* Desktop Quick Nav */}
            <div className="hidden md:flex items-center gap-2">
              <button
                onClick={() => navigateTo('rolodex-vault')}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  currentScreen === 'rolodex-vault' 
                    ? 'bg-[#141413] text-white font-medium shadow-xs' 
                    : 'text-[#78716C] hover:text-[#141413] hover:bg-white border border-transparent hover:border-[#E8E4DC]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5 text-[#C25E00]" />
                <span>Rolodex</span>
              </button>
              
              <button
                onClick={() => navigateTo('breakup-certificate')}
                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  currentScreen === 'breakup-certificate' 
                    ? 'bg-[#141413] text-white font-medium shadow-xs' 
                    : 'text-[#78716C] hover:text-[#141413] hover:bg-white border border-transparent hover:border-[#E8E4DC]'
                }`}
              >
                <Archive className="w-3.5 h-3.5 text-[#78716C]" />
                <span>Archive</span>
              </button>
            </div>

            {/* Reputation Score Pill */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E8E4DC] text-xs font-mono font-medium text-[#78716C] shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#10B981]" />
              <span>Rep: {score}</span>
            </div>

            {/* Mobile Menu Toggle */}
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="sm:hidden p-2 rounded-lg bg-white border border-[#E8E4DC] text-[#141413] cursor-pointer shadow-xs"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </>
        )}
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && !isOnboarding && (
        <div className="absolute top-full left-0 right-0 bg-[#FAF8F5] border-b border-[#E8E4DC] p-4 flex flex-col gap-2 sm:hidden z-50 animate-fade-in shadow-lg">
          <button
            onClick={() => navigateTo('lounge')}
            className="w-full py-2.5 px-3 rounded-xl bg-white border border-[#E8E4DC] text-left text-xs font-semibold text-[#141413] flex items-center justify-between shadow-xs"
          >
            <span>The Lounge</span>
            <span className="text-[#0E6245]">● Live</span>
          </button>
          <button
            onClick={() => navigateTo('rolodex-vault')}
            className="w-full py-2.5 px-3 rounded-xl bg-white border border-[#E8E4DC] text-left text-xs font-semibold text-[#141413] flex items-center justify-between shadow-xs"
          >
            <span>Platonic Rolodex</span>
            <Bookmark className="w-3.5 h-3.5 text-[#C25E00]" />
          </button>
          <button
            onClick={() => navigateTo('breakup-certificate')}
            className="w-full py-2.5 px-3 rounded-xl bg-white border border-[#E8E4DC] text-left text-xs font-semibold text-[#141413] flex items-center justify-between shadow-xs"
          >
            <span>Archives & Certificates</span>
            <Archive className="w-3.5 h-3.5 text-[#78716C]" />
          </button>
        </div>
      )}

    </header>
  );
};
