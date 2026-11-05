import React, { useState } from 'react';
import { ArrowRight, Sparkles, Coffee, Brain, Compass, BookOpen, Smile, Film, Utensils, Flame, Clock } from 'lucide-react';
import { sound } from '../utils/audio';

interface ScreenYourVibeProps {
  onContinue: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const ScreenYourVibe: React.FC<ScreenYourVibeProps> = ({
  onContinue
}) => {
  const [q1, setQ1] = useState<string>('Good company');
  const [q2, setQ2] = useState<string>('A hot take');
  const [q3, setQ3] = useState<string>('Food debates');

  const handleSelect = (setter: React.Dispatch<React.SetStateAction<string>>, val: string) => {
    sound.playFunkyPop();
    setter(val);
  };

  const countPicked = (q1 ? 1 : 0) + (q2 ? 1 : 0) + (q3 ? 1 : 0);

  const q1Options = [
    { label: 'A brain break', icon: Brain },
    { label: 'New perspectives', icon: Compass },
    { label: 'Good company', icon: Coffee }
  ];

  const q2Options = [
    { label: 'A hot take', icon: Flame },
    { label: 'A tiny story', icon: BookOpen },
    { label: 'A weird meme', icon: Smile }
  ];

  const q3Options = [
    { label: 'Pop culture', icon: Film },
    { label: 'Food debates', icon: Utensils },
    { label: "Life's oddities", icon: Sparkles }
  ];

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-8 animate-fade-in select-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        
        {/* LEFT COLUMN: ALEX PROFILE SUMMARY & LIVE PASS */}
        <div className="lg:col-span-5 space-y-4">
          
          {/* Verified Badges Pill */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EDF7F2] border border-[#10B981]/40 text-[#0E6245] text-xs font-semibold shadow-xs">
            <span>✓ Verified 18+</span>
            <span>·</span>
            <span>Seat ready</span>
          </div>

          <div className="flex items-center gap-3.5">
            <div className="relative w-16 h-16 sm:w-20 sm:h-20 rounded-full border-2 border-[#141413] bg-[#141413] text-white flex items-center justify-center font-display font-extrabold text-xl sm:text-2xl shadow-md shrink-0">
              AL
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[#141413]">Alex, 24</h2>
              <span className="text-xs text-[#78716C] font-medium">Brooklyn, NY</span>
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="text-2xl xs:text-3xl sm:text-4xl font-display font-extrabold text-[#141413] tracking-tight leading-tight">
              Your vibe tonight.
            </h1>
            <p className="text-[#57534E] text-xs sm:text-sm leading-relaxed">
              3 fast picks to seat you at the right table.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#78716C] font-mono">
            <Clock className="w-4 h-4 text-[#C25E00]" />
            <span>Takes 15 seconds</span>
          </div>
        </div>

        {/* RIGHT COLUMN: 3 INTERACTIVE CONVERSATION QUESTIONS (Reduced Words) */}
        <div className="lg:col-span-7 max-w-md mx-auto w-full space-y-3 sm:space-y-4">
          
          {/* Question 01 */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs space-y-2.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono text-[#141413] font-bold text-xs px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E5E0D5]">01</span>
              <h3 className="font-bold text-[#141413] text-xs sm:text-sm">What brings you in?</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {q1Options.map((opt) => {
                const Icon = opt.icon;
                const selected = q1 === opt.label;
                return (
                  <button
                    key={opt.label}
                    onClick={() => handleSelect(setQ1, opt.label)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                      selected
                        ? 'bg-[#141413] text-white shadow-sm'
                        : 'bg-[#FAF8F5] border border-[#E5E0D5] text-[#57534E] hover:text-[#141413] hover:border-stone-300'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${selected ? 'text-white' : 'text-[#78716C]'}`} />
                    <span className="text-center text-[11px] leading-tight">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question 02 */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs space-y-2.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono text-[#C25E00] font-bold text-xs px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E5E0D5]">02</span>
              <h3 className="font-bold text-[#141413] text-xs sm:text-sm">Ideal icebreaker?</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {q2Options.map((opt) => {
                const Icon = opt.icon;
                const selected = q2 === opt.label;
                return (
                  <button
                    key={opt.label}
                    onClick={() => handleSelect(setQ2, opt.label)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                      selected
                        ? 'bg-[#141413] text-white shadow-sm'
                        : 'bg-[#FAF8F5] border border-[#E5E0D5] text-[#57534E] hover:text-[#141413] hover:border-stone-300'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${selected ? 'text-[#F59E0B]' : 'text-[#78716C]'}`} />
                    <span className="text-center text-[11px] leading-tight">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question 03 */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs space-y-2.5">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono text-[#0E6245] font-bold text-xs px-2 py-0.5 rounded bg-[#FAF8F5] border border-[#E5E0D5]">03</span>
              <h3 className="font-bold text-[#141413] text-xs sm:text-sm">Side dish topic?</h3>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {q3Options.map((opt) => {
                const Icon = opt.icon;
                const selected = q3 === opt.label;
                return (
                  <button
                    key={opt.label}
                    onClick={() => handleSelect(setQ3, opt.label)}
                    className={`py-2.5 px-2 rounded-xl text-xs font-semibold transition-all flex flex-col items-center justify-center gap-1 cursor-pointer active:scale-95 ${
                      selected
                        ? 'bg-[#141413] text-white shadow-sm'
                        : 'bg-[#FAF8F5] border border-[#E5E0D5] text-[#57534E] hover:text-[#141413] hover:border-stone-300'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${selected ? 'text-[#34D399]' : 'text-[#78716C]'}`} />
                    <span className="text-center text-[11px] leading-tight">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="flex items-center justify-between pt-2">
            <span className="text-xs text-[#78716C] font-mono">
              {countPicked} of 3 picked
            </span>
            <button
              onClick={() => {
                sound.playMutualSpark();
                onContinue();
              }}
              className="py-3 px-5 rounded-xl bg-[#141413] hover:bg-[#2A2826] text-white font-bold text-sm flex items-center gap-2 shadow-md cursor-pointer group active:scale-[0.98] transition-all"
            >
              <span>Enter Lounge</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
