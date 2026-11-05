import React, { useState, useEffect } from 'react';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import { Heart, Sparkles, X, UserPlus, BookUser } from 'lucide-react';

interface KeepInTouchClimaxProps {
  partnerHandle: string;
  onMutualSpark: () => void;
  onBreakup: () => void;
}

export const KeepInTouchClimax: React.FC<KeepInTouchClimaxProps> = ({
  partnerHandle,
  onMutualSpark,
  onBreakup
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(5);
  const [userTappedKeepInTouch, setUserTappedKeepInTouch] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);

  useEffect(() => {
    // Heartbeat audio on load
    sound.playTick(180);

    const timer = setInterval(() => {
      setSecondsRemaining(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          evaluateOutcome();
          return 0;
        }
        sound.playTick(200 + (6 - prev) * 40);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [userTappedKeepInTouch]);

  const handleTap = () => {
    if (!userTappedKeepInTouch) {
      sound.playDialClick();
      setUserTappedKeepInTouch(true);
    }
  };

  const evaluateOutcome = () => {
    setIsRevealing(true);

    // If user tapped Keep In Touch, 75% chance of Mutual Spark in demo mode!
    const partnerAlsoTapped = userTappedKeepInTouch && Math.random() > 0.25;

    if (partnerAlsoTapped) {
      sound.playMutualSpark();
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.6 }
      });
      setTimeout(() => {
        onMutualSpark();
      }, 1500);
    } else {
      sound.playBreakupSlide();
      setTimeout(() => {
        onBreakup();
      }, 1500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#05070c] text-white flex flex-col items-center justify-center p-4 animate-fade-in select-none">
      
      {/* 5-Second Circular Heartbeat Counter */}
      <div className="relative w-36 h-36 flex items-center justify-center mb-8">
        <div className="absolute inset-0 rounded-full border-2 border-rose-500/20 animate-ping"></div>
        <div className="absolute inset-2 rounded-full border border-rose-500/40"></div>

        <div className="text-center">
          <span className="font-mono text-5xl font-black text-rose-500 block tracking-tight">
            0:0{secondsRemaining}
          </span>
          <span className="text-[10px] font-mono uppercase tracking-widest text-slate-400">
            CONFIDENTIAL
          </span>
        </div>
      </div>

      <div className="text-center max-w-md mx-auto mb-8">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
          Keep in Touch with {partnerHandle}?
        </h2>
        <p className="text-xs text-slate-400 leading-relaxed font-mono">
          PRD Section 4.6: Both users have 5 seconds to silently tap. If mutual, you're added to each other's Platonic Rolodex (ghost-free anonymous notes & meme drops only).
        </p>
      </div>

      {/* Choice Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-sm">
        
        {/* KEEP IN TOUCH BUTTON */}
        <button
          onClick={handleTap}
          disabled={userTappedKeepInTouch || isRevealing}
          className={`w-full py-4 px-6 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all transform active:scale-95 ${
            userTappedKeepInTouch
              ? 'bg-rose-500 text-white shadow-xl shadow-rose-500/40 ring-4 ring-rose-500/30'
              : 'bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white shadow-lg shadow-rose-500/20'
          }`}
        >
          <Heart className={`w-5 h-5 ${userTappedKeepInTouch ? 'fill-white animate-bounce' : ''}`} />
          <span>{userTappedKeepInTouch ? 'Silent Vote Cast! Waiting...' : 'Keep in Touch (Platonic)'}</span>
        </button>

        {/* PASS / LET GO BUTTON */}
        <button
          onClick={() => {
            sound.playBreakupSlide();
            onBreakup();
          }}
          disabled={isRevealing}
          className="w-full sm:w-auto py-3 px-5 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-mono text-slate-400 hover:text-white transition-colors"
        >
          <span>Let It Go (Breakup)</span>
        </button>

      </div>

      {isRevealing && (
        <div className="mt-8 text-center text-xs font-mono text-rose-400 animate-pulse">
          Computing Mutual Spark Consensus...
        </div>
      )}

    </div>
  );
};

