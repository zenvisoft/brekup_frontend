import React, { useState, useEffect } from 'react';
import { Bookmark, Lock, VideoOff } from 'lucide-react';
import { sound } from '../utils/audio';

interface ScreenKeepInTouchProps {
  onMutualSpark: () => void;
  onBreakup: () => void;
}

export const ScreenKeepInTouch: React.FC<ScreenKeepInTouchProps> = ({
  onMutualSpark,
  onBreakup
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(5);
  const [selectedChoice, setSelectedChoice] = useState<'keep' | 'pass' | null>(null);

  useEffect(() => {
    sound.playTick(240);

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (selectedChoice === 'keep') {
            sound.playMutualSpark();
            onMutualSpark();
          } else {
            sound.playBreakupSlide();
            onBreakup();
          }
          return 0;
        }
        sound.playTick(260 + (6 - prev) * 40);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [selectedChoice, onMutualSpark, onBreakup]);

  const handleKeep = () => {
    sound.playDialClick();
    setSelectedChoice('keep');
  };

  const handleMoveOn = () => {
    sound.playBreakupSlide();
    setSelectedChoice('pass');
    onBreakup();
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 sm:px-8 py-8 sm:py-14 flex flex-col items-center justify-center text-center animate-fade-in select-none">
      
      {/* Top Complete Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#141413] text-xs font-semibold mb-6 sm:mb-8 shadow-xs">
        <VideoOff className="w-3.5 h-3.5 text-[#0E6245]" />
        <span className="font-mono text-[10px] sm:text-[11px] tracking-wider uppercase text-[#0E6245] font-bold">
          03:00 COMPLETE · CALL CONCLUDED
        </span>
      </div>

      {/* Center Counter */}
      <div className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-full border-2 border-[#141413] flex flex-col items-center justify-center mb-6 sm:mb-8 bg-white shadow-md">
        <span className="font-display font-black text-4xl sm:text-5xl text-[#141413] tracking-tight">
          0{secondsRemaining}
        </span>
        <span className="text-[9px] font-mono tracking-widest text-[#78716C] uppercase font-bold mt-0.5">
          SECONDS
        </span>
      </div>

      {/* Headings */}
      <div className="space-y-1.5 mb-6 sm:mb-8 max-w-md">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#141413] tracking-tight leading-tight">
          Same table,<br />another time?
        </h2>
        <p className="text-[#57534E] text-xs sm:text-sm leading-relaxed">
          Mutual opt-in only. Kept in each other's Platonic Rolodex if both agree.
        </p>
      </div>

      {/* Action Buttons */}
      <div className="w-full max-w-sm space-y-3 mb-6">
        <button
          onClick={handleKeep}
          className={`w-full py-4 px-6 rounded-xl flex items-center justify-center gap-2 text-sm sm:text-base font-bold transition-all cursor-pointer ${
            selectedChoice === 'keep'
              ? 'bg-[#0E6245] text-white shadow-lg shadow-[#0E6245]/20 scale-102'
              : 'diner-btn-primary shadow-md active:scale-95'
          }`}
        >
          <Bookmark className="w-4 h-4 fill-current" />
          <span>{selectedChoice === 'keep' ? 'Choice recorded!' : 'Stay in Touch (Mutual Spark)'}</span>
        </button>

        <button
          onClick={handleMoveOn}
          className="w-full py-3 px-6 rounded-xl diner-btn-secondary text-xs font-semibold cursor-pointer active:scale-95"
        >
          Move on — great conversation!
        </button>
      </div>

      {/* Lock Guarantee Note */}
      <div className="flex items-center gap-2 text-[#78716C] text-xs font-mono">
        <Lock className="w-3.5 h-3.5 text-[#0E6245]" />
        <span>Strictly platonic · No notifications sent if unmutual</span>
      </div>

    </div>
  );
};
