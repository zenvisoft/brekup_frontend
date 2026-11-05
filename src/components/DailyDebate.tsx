import React, { useState } from 'react';
import { DebatePrompt } from '../types';
import { sound } from '../utils/audio';
import { Sparkles, RefreshCw, ThumbsUp, ThumbsDown } from 'lucide-react';

interface DailyDebateProps {
  currentPrompt: DebatePrompt;
  onNextPrompt: () => void;
  partnerHandle: string;
}

export const DailyDebate: React.FC<DailyDebateProps> = ({
  currentPrompt,
  onNextPrompt,
  partnerHandle
}) => {
  const [myVote, setMyVote] = useState<'YES' | 'NO' | null>(null);
  const [partnerVote, setPartnerVote] = useState<'YES' | 'NO'>('NO');

  const handleVote = (vote: 'YES' | 'NO') => {
    sound.playDialClick();
    setMyVote(vote);
    // Partner automatically votes opposite or takes a stance for lively debate!
    setPartnerVote(vote === 'YES' ? 'NO' : 'YES');
  };

  const totalVotes = currentPrompt.initialYesVotes + currentPrompt.initialNoVotes + (myVote ? 1 : 0);
  const currentYesPercent = Math.round(
    ((currentPrompt.initialYesVotes + (myVote === 'YES' ? 1 : 0)) / totalVotes) * 100
  );
  const currentNoPercent = 100 - currentYesPercent;

  return (
    <div className="w-full glass-panel-glow rounded-3xl p-3.5 sm:p-5 border border-rose-500/30 text-center relative overflow-hidden transition-all">
      
      {/* Category & Badge */}
      <div className="flex items-center justify-between gap-2 mb-2 px-1">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
          <span className="text-[10px] font-mono uppercase tracking-wider text-rose-400 font-bold">
            The Daily Breakup Debate • {currentPrompt.category}
          </span>
        </div>

        <button
          onClick={() => {
            sound.playDialClick();
            setMyVote(null);
            onNextPrompt();
          }}
          className="flex items-center gap-1 text-[11px] font-mono text-slate-400 hover:text-white px-2 py-0.5 rounded-lg bg-slate-900/60 border border-slate-800 transition-colors"
          title="Roll next debate topic"
        >
          <RefreshCw className="w-3 h-3" />
          <span className="hidden sm:inline">Next Debate</span>
        </button>
      </div>

      {/* The Provocative Question */}
      <h3 className="text-base sm:text-lg md:text-xl font-display font-extrabold text-white mb-3 px-2 leading-snug">
        "{currentPrompt.question}"
      </h3>

      {/* Voting Buttons */}
      <div className="grid grid-cols-2 gap-3 mb-3">
        {/* YES BUTTON (Red/Coral) */}
        <button
          onClick={() => handleVote('YES')}
          className={`py-2.5 px-4 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-center justify-center transition-all ${
            myVote === 'YES'
              ? 'bg-rose-500 text-white border-rose-400 ring-2 ring-rose-400/40 shadow-lg shadow-rose-500/30 scale-[1.02]'
              : 'bg-rose-950/30 border-rose-900/60 text-rose-300 hover:bg-rose-900/40 hover:border-rose-700'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <ThumbsUp className="w-4 h-4" />
            <span>YES ({currentPrompt.yesLabel})</span>
          </div>
          {myVote && (
            <span className="text-[10px] font-mono font-normal opacity-90 mt-0.5">
              {currentYesPercent}% of Diners {myVote === 'YES' && '• You'}
            </span>
          )}
        </button>

        {/* NO BUTTON (Cyan/Blue) */}
        <button
          onClick={() => handleVote('NO')}
          className={`py-2.5 px-4 rounded-2xl border font-bold text-xs sm:text-sm flex flex-col items-center justify-center transition-all ${
            myVote === 'NO'
              ? 'bg-cyan-500 text-slate-950 border-cyan-300 ring-2 ring-cyan-400/40 shadow-lg shadow-cyan-500/30 scale-[1.02]'
              : 'bg-cyan-950/30 border-cyan-900/60 text-cyan-300 hover:bg-cyan-900/40 hover:border-cyan-700'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <ThumbsDown className="w-4 h-4" />
            <span>NO ({currentPrompt.noLabel})</span>
          </div>
          {myVote && (
            <span className="text-[10px] font-mono font-normal opacity-90 mt-0.5">
              {currentNoPercent}% of Diners {myVote === 'NO' && '• You'}
            </span>
          )}
        </button>
      </div>

      {/* Live Votes Status */}
      {myVote ? (
        <div className="flex items-center justify-between text-[11px] font-mono px-2 py-1 rounded-xl bg-slate-900/80 border border-slate-800 text-slate-300">
          <span className="text-rose-400">
            You: <strong>{myVote}</strong>
          </span>
          <span className="text-slate-500">vs</span>
          <span className="text-cyan-400">
            {partnerHandle}: <strong>{partnerVote}</strong> (Disagrees! Defend your side!)
          </span>
        </div>
      ) : (
        <p className="text-[11px] text-slate-400 font-mono italic">
          Tap your stance to start the argument. Small talk is banned!
        </p>
      )}

    </div>
  );
};

