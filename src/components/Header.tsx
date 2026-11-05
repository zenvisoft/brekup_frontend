import React from 'react';
import { ShieldCheck, Flame, BookUser, Layers, Sparkles, UserCheck, KeyRound } from 'lucide-react';
import { ViewState, UserSession } from '../types';

interface HeaderProps {
  currentView: ViewState;
  setView: (view: ViewState) => void;
  user: UserSession;
  rolodexCount: number;
  vaultCount: number;
  onOpenSafety: () => void;
  onToggleApplicantMode: () => void;
  isApplicantMode: boolean;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setView,
  user,
  rolodexCount,
  vaultCount,
  onOpenSafety,
  onToggleApplicantMode,
  isApplicantMode
}) => {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-brekup-border/60 bg-[#080B11]/90 backdrop-blur-xl">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Brand Logo */}
        <div 
          onClick={() => {
            if (currentView !== 'call' && currentView !== 'matching' && currentView !== 'keep-in-touch') {
              setView(user.approved ? 'home' : 'vetting');
            }
          }}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-rose-500 via-pink-600 to-amber-500 p-0.5 shadow-lg shadow-rose-500/20 group-hover:shadow-rose-500/40 transition-all duration-300">
            <div className="w-full h-full bg-[#0a0e17] rounded-[10px] flex items-center justify-center">
              <span className="text-xl">⚡</span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-xl tracking-tight text-white group-hover:text-rose-400 transition-colors">
                brekup<span className="text-rose-500">.com</span>
              </span>
              <span className="px-1.5 py-0.5 text-[10px] font-mono font-semibold bg-rose-500/15 text-rose-400 rounded border border-rose-500/30">
                18+ INVITE
              </span>
            </div>
            <p className="text-[11px] text-slate-400 hidden sm:block">
              The Anti-Loneliness Engine
            </p>
          </div>
        </div>

        {/* Live Diner Activity Pill */}
        <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-800 text-xs">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="text-slate-300 font-mono text-[11px]">
            <strong className="text-emerald-400 font-bold">1,842</strong> diners online
          </span>
          <span className="text-slate-600">|</span>
          <span className="text-slate-400 text-[11px]">Avg Match: <span className="text-white font-medium">3.4s</span></span>
        </div>

        {/* Right Action Icons & Profile Info */}
        <div className="flex items-center gap-2 sm:gap-3">
          
          {/* Quick Switcher for Testing (Applicant vs Member) */}
          <button
            onClick={onToggleApplicantMode}
            title="Toggle between First-Time Vetting flow and Approved 3-Tap Member flow"
            className={`flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-lg font-medium transition-all border ${
              isApplicantMode 
                ? 'bg-amber-500/10 border-amber-500/40 text-amber-300' 
                : 'bg-slate-800/60 border-slate-700/60 text-slate-300 hover:bg-slate-700/60'
            }`}
          >
            {isApplicantMode ? <KeyRound className="w-3.5 h-3.5 text-amber-400" /> : <UserCheck className="w-3.5 h-3.5 text-emerald-400" />}
            <span className="hidden sm:inline font-mono text-[11px]">
              {isApplicantMode ? 'Gate/Vetting Flow' : 'Member 3-Tap'}
            </span>
          </button>

          {user.approved && !isApplicantMode && (
            <>
              {/* Platonic Rolodex */}
              <button
                onClick={() => setView('rolodex')}
                className={`relative p-2 rounded-xl border transition-all ${
                  currentView === 'rolodex' 
                    ? 'bg-rose-500/15 border-rose-500/50 text-rose-400' 
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
                title="Platonic Rolodex (Anonymous Ghost-Free Friends)"
              >
                <BookUser className="w-4 h-4" />
                {rolodexCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.2 bg-rose-500 text-white text-[10px] font-bold rounded-full border border-black">
                    {rolodexCount}
                  </span>
                )}
              </button>

              {/* Meme Vault */}
              <button
                onClick={() => setView('vault')}
                className={`relative p-2 rounded-xl border transition-all ${
                  currentView === 'vault' 
                    ? 'bg-purple-500/15 border-purple-500/50 text-purple-400' 
                    : 'bg-slate-900/60 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
                title="Meme Vault (Harvested Memes)"
              >
                <Layers className="w-4 h-4" />
                {vaultCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 py-0.2 bg-purple-500 text-white text-[10px] font-bold rounded-full border border-black">
                    {vaultCount}
                  </span>
                )}
              </button>

              {/* Invites Remaining */}
              <div 
                className="hidden sm:flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono"
                title="Invites Remaining. Earn more through good standing!"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span className="text-slate-400">Invites:</span>
                <span className="text-amber-400 font-bold">{user.invitesCount}</span>
              </div>
            </>
          )}

          {/* Trust & Safety Shield */}
          <button
            onClick={onOpenSafety}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs transition-colors"
            title="Trust & Safety Framework (AI Auto-Blur, Hardware Bans, Dynamic Watermark)"
          >
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-[11px] hidden sm:inline text-emerald-400 font-semibold">
              {user.trustScore}% Trust
            </span>
          </button>
        </div>

      </div>
    </header>
  );
};

