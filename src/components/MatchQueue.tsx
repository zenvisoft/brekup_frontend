import React, { useEffect, useState } from 'react';
import { VibeType, MoodType } from '../types';
import { sound } from '../utils/audio';
import { VIBE_CONFIGS } from './VibeDial';
import { Radio, ShieldCheck, Zap, X } from 'lucide-react';

interface MatchQueueProps {
  vibe: VibeType;
  mood: MoodType;
  onMatchFound: () => void;
  onCancel: () => void;
}

export const MatchQueue: React.FC<MatchQueueProps> = ({
  vibe,
  mood,
  onMatchFound,
  onCancel
}) => {
  const [elapsed, setElapsed] = useState(0);
  const [statusLog, setStatusLog] = useState('Pinging active regional cohorts...');
  const vibeConfig = VIBE_CONFIGS[vibe];

  useEffect(() => {
    // Sound radar sweep
    sound.playTick(520);

    const timer = setInterval(() => {
      setElapsed((prev) => {
        const next = prev + 1;
        if (next === 1) {
          setStatusLog('Filtering by Vibe (' + vibeConfig.label + ') & Intent...');
          sound.playTick(580);
        } else if (next === 2) {
          setStatusLog('Checking edge-moderation certificates & hardware trust...');
          sound.playTick(660);
        } else if (next === 3) {
          setStatusLog('Diner found! Initializing WebRTC STUN/TURN handshake...');
          sound.playTick(780);
        } else if (next >= 4) {
          clearInterval(timer);
          sound.playMutualSpark();
          setTimeout(() => {
            onMatchFound();
          }, 400);
        }
        return next;
      });
    }, 900);

    return () => clearInterval(timer);
  }, [vibe, mood, onMatchFound, vibeConfig.label]);

  return (
    <div className="w-full max-w-lg mx-auto px-4 py-12 flex flex-col items-center justify-center text-center animate-fade-in">
      
      {/* Radar Scanner Centerpiece */}
      <div className="relative w-64 h-64 flex items-center justify-center mb-8">
        
        {/* Pulsing Concentric Rings */}
        <div className="absolute inset-0 rounded-full border border-rose-500/20 animate-ping" style={{ animationDuration: '3s' }}></div>
        <div className="absolute inset-4 rounded-full border border-rose-500/30"></div>
        <div className="absolute inset-12 rounded-full border border-slate-700/60"></div>
        <div className="absolute inset-20 rounded-full border border-dashed border-rose-500/40 animate-spin" style={{ animationDuration: '14s' }}></div>

        {/* Radar Sweep Line */}
        <div className="absolute inset-0 rounded-full overflow-hidden pointer-events-none">
          <div className="w-full h-full animate-radar-sweep bg-gradient-to-tr from-rose-500/20 via-transparent to-transparent origin-center"></div>
        </div>

        {/* Center Target Indicator */}
        <div className="relative w-20 h-20 rounded-3xl bg-[#0d1422] border-2 border-rose-500 shadow-xl shadow-rose-500/30 flex flex-col items-center justify-center">
          <Zap className="w-8 h-8 text-rose-400 animate-bounce" />
          <span className="text-[10px] font-mono font-bold text-white mt-1">
            {elapsed}s / 5s
          </span>
        </div>

        {/* Blips */}
        <div className="absolute top-12 left-10 w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></div>
        <div className="absolute bottom-14 right-12 w-2 h-2 rounded-full bg-cyan-400 animate-pulse delay-200"></div>
      </div>

      {/* Target Criteria Badges */}
      <div className="flex items-center gap-2 mb-4">
        <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-rose-500/15 text-rose-400 border border-rose-500/40 flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5 animate-pulse" />
          Vibe: {vibeConfig.label}
        </span>
        <span className="px-3 py-1 rounded-full text-xs font-mono font-semibold bg-slate-800 text-slate-300 border border-slate-700">
          Intent: {mood.toUpperCase()}
        </span>
        <span className="px-2 py-1 rounded-full text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
          <ShieldCheck className="w-3.5 h-3.5" /> 18+
        </span>
      </div>

      <h3 className="text-xl sm:text-2xl font-display font-bold text-white mb-2">
        Matching You With a Fellow Stranger...
      </h3>
      <p className="text-xs font-mono text-slate-400 mb-8 max-w-sm h-6">
        {statusLog}
      </p>

      {/* Cancel button */}
      <button
        onClick={() => {
          sound.playBreakupSlide();
          onCancel();
        }}
        className="px-5 py-2.5 rounded-full bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors"
      >
        <X className="w-4 h-4" />
        <span>Cancel Queue</span>
      </button>

    </div>
  );
};

