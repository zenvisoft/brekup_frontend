import React, { useState, useEffect } from 'react';
import { Coffee, X, Sparkles } from 'lucide-react';
import { sound } from '../utils/audio';

interface ScreenMatchingProps {
  onMatchFound: () => void;
  onCancel: () => void;
}

export const ScreenMatching: React.FC<ScreenMatchingProps> = ({
  onMatchFound,
  onCancel
}) => {
  const [secondsRemaining, setSecondsRemaining] = useState(4);

  useEffect(() => {
    sound.playTick(440);

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          sound.playMutualSpark();
          onMatchFound();
          return 0;
        }
        sound.playTick(480 + (4 - prev) * 50);
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onMatchFound]);

  return (
    <div className="w-full max-w-xl mx-auto px-4 sm:px-8 py-8 sm:py-16 flex flex-col items-center justify-center text-center animate-fade-in select-none">
      
      {/* Top Matching Pill */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-[#E5E0D5] text-[#141413] text-xs font-semibold mb-6 sm:mb-8 shadow-xs">
        <Coffee className="w-3.5 h-3.5 text-[#0E6245]" />
        <span className="font-mono text-[10px] sm:text-[11px] tracking-wider uppercase font-bold text-[#0E6245]">
          CASUAL CHILL · MATCHING NOW
        </span>
      </div>

      {/* Orbital Concentric Rings */}
      <div className="relative w-52 h-52 xs:w-60 xs:h-60 sm:w-68 sm:h-68 flex items-center justify-center mb-6 sm:mb-8">
        
        {/* Outer orbital rings */}
        <div className="absolute inset-0 rounded-full border border-[#E5E0D5]" />
        <div className="absolute inset-4 sm:inset-6 rounded-full border border-dashed border-stone-300 animate-orbit-spin" />
        <div className="absolute inset-8 sm:inset-12 rounded-full border border-[#E5E0D5]" />

        {/* Orbiting Radar Blip */}
        <div className="absolute inset-4 sm:inset-6 rounded-full animate-orbit-spin pointer-events-none">
          <div className="w-3 h-3 rounded-full bg-[#10B981] shadow-[0_0_10px_#10B981] -translate-x-1.5" />
        </div>

        {/* Orbiting Badge */}
        <div className="absolute top-6 right-0 sm:top-10 sm:right-2 w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-white border border-[#E5E0D5] flex items-center justify-center text-[#141413] shadow-md z-20">
          <Sparkles className="w-4 h-4 text-[#C25E00]" />
        </div>

        {/* Center User Monogram Avatar */}
        <div className="relative w-22 h-22 sm:w-28 sm:h-28 rounded-full border-2 border-[#141413] bg-[#141413] text-white flex flex-col items-center justify-center shadow-xl z-10">
          <span className="font-display font-black text-2xl sm:text-3xl tracking-tight text-white">AL</span>
          <span className="text-[9px] font-mono font-bold text-[#34D399] tracking-wider uppercase mt-0.5">YOU · 24</span>
        </div>
      </div>

      {/* Headings */}
      <div className="space-y-1.5 max-w-sm mb-6 sm:mb-8">
        <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-[#141413] tracking-tight">
          Finding your table...
        </h2>
        <p className="text-xs sm:text-sm text-[#78716C]">
          Table ready in <span className="font-mono font-bold text-[#141413]">{secondsRemaining}s</span>.
        </p>
      </div>

      {/* Cancel Button */}
      <button
        onClick={onCancel}
        className="diner-btn-secondary inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold cursor-pointer active:scale-95"
      >
        <X className="w-3.5 h-3.5" />
        <span>Cancel</span>
      </button>

    </div>
  );
};
