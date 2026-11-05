import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, Smartphone, Clock, Users, Flame, Lock } from 'lucide-react';
import { sound } from '../utils/audio';
import { OnboardingStepper } from './OnboardingStepper';

interface ScreenVerifyPhoneProps {
  onBack: () => void;
  onContinue: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const ScreenVerifyPhone: React.FC<ScreenVerifyPhoneProps> = ({
  onBack,
  onContinue,
  onNavigateTab
}) => {
  const [digits, setDigits] = useState(['8', '4', '2', '9', '1', '6']);

  const handleDigitChange = (index: number, val: string) => {
    if (val.length > 1) val = val[val.length - 1];
    const newDigits = [...digits];
    newDigits[index] = val;
    setDigits(newDigits);
    sound.playDialClick();

    if (val && index < 5) {
      const nextInput = document.getElementById(`digit-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handleVerify = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playMutualSpark();
    onContinue();
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-2 sm:py-6 animate-fade-in select-none space-y-6 sm:space-y-8">
      
      {/* 1. TOP ONBOARDING STEPPER */}
      <OnboardingStepper
        currentScreen="verify-phone"
        onNavigate={(s) => onNavigateTab && onNavigateTab(s)}
      />

      {/* 2. MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        
        {/* LEFT COLUMN: THE PHYSICAL DINER VIP TICKET CARD */}
        <div className="lg:col-span-6 relative rounded-[28px] overflow-hidden bg-white border border-[#E5E0D5] shadow-xl shadow-stone-200/60 group shimmer-foil min-h-[420px] sm:min-h-[480px] lg:h-[530px] flex flex-col justify-between p-5 sm:p-6">
          
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"
            alt="The Late-Night Diner"
            className="absolute inset-0 w-full h-full object-cover contrast-[1.08] brightness-[0.96] transition-transform duration-700 group-hover:scale-105 z-0"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-white/95 via-white/30 to-white/60 z-0" />

          {/* Perforated Notches */}
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#FAF8F5] border border-[#E5E0D5] z-20" />
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#FAF8F5] border border-[#E5E0D5] z-20" />

          {/* Top Live Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#E5E0D5] text-[#141413] text-xs font-semibold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <span className="font-mono text-[10px] sm:text-xs tracking-wider uppercase font-bold">128 AT TABLES</span>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDF7F2] border border-[#10B981]/30 text-[#0E6245] text-xs font-mono font-bold">
              <span>SMS SENT</span>
            </div>
          </div>

          {/* Center Graphic: SMS Pin Badge */}
          <div className="relative z-10 my-auto py-4 flex items-center justify-center">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-white border border-[#E5E0D5] flex flex-col items-center justify-center text-center p-3 shadow-lg">
              <Smartphone className="w-8 h-8 text-[#141413] mb-1" />
              <span className="text-[9px] font-mono tracking-widest text-[#0E6245] uppercase font-bold">DEVICE CHECK</span>
            </div>
          </div>

          {/* Bottom Content */}
          <div className="relative z-10 space-y-3">
            <div>
              <h3 className="text-xl sm:text-2xl font-display font-extrabold text-[#141413] tracking-tight leading-tight">
                Strangers. Not for long.
              </h3>
              <p className="text-xs text-[#57534E] mt-0.5 font-medium">
                The internet's late-night diner.
              </p>
            </div>

            {/* 3 Metric Badges */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t border-stone-200/80 text-left">
              <div className="p-2 sm:p-2.5 rounded-xl bg-white/95 border border-[#E5E0D5] shadow-xs">
                <div className="flex items-center gap-1 text-[#141413] mb-0.5">
                  <Clock className="w-3.5 h-3.5 text-[#C25E00]" />
                  <span className="font-display font-extrabold text-xs sm:text-sm text-[#141413]">180s</span>
                </div>
                <span className="text-[9px] sm:text-[10px] text-[#78716C] block font-mono">Strict timer</span>
              </div>

              <div className="p-2 sm:p-2.5 rounded-xl bg-white/95 border border-[#E5E0D5] shadow-xs">
                <div className="flex items-center gap-1 text-[#141413] mb-0.5">
                  <Users className="w-3.5 h-3.5 text-[#0E6245]" />
                  <span className="font-display font-extrabold text-xs sm:text-sm text-[#141413]">100%</span>
                </div>
                <span className="text-[9px] sm:text-[10px] text-[#78716C] block font-mono">Platonic</span>
              </div>

              <div className="p-2 sm:p-2.5 rounded-xl bg-white/95 border border-[#E5E0D5] shadow-xs">
                <div className="flex items-center gap-1 text-[#141413] mb-0.5">
                  <Flame className="w-3.5 h-3.5 text-[#B45309]" />
                  <span className="font-display font-extrabold text-xs sm:text-sm text-[#141413]">0</span>
                </div>
                <span className="text-[9px] sm:text-[10px] text-[#78716C] block font-mono">Pressure</span>
              </div>
            </div>

            {/* Ticket Stub */}
            <div className="pt-2 flex items-center justify-between border-t border-dashed border-stone-300">
              <div className="flex items-center gap-1 opacity-70">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-3 bg-[#141413] ${i % 3 === 0 ? 'w-1' : i % 2 === 0 ? 'w-0.5' : 'w-[1.5px]'}`}
                  />
                ))}
              </div>
              <span className="font-mono text-[9px] text-[#78716C] tracking-wider font-bold">SMS-2026</span>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SMS FORM */}
        <div className="lg:col-span-6 space-y-4 sm:space-y-5">
          
          {/* Back button */}
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#141413]" />
            <span>Edit phone number</span>
          </button>

          {/* Heading */}
          <div className="space-y-1">
            <h1 className="fluid-h1 font-display font-extrabold text-[#141413] tracking-tight leading-[1.1]">
              Enter your code.
            </h1>
            <p className="text-[#57534E] text-xs sm:text-sm leading-relaxed max-w-md">
              Sent to <strong className="text-[#141413] font-mono">+1 (415) 555-0148</strong>.
            </p>
          </div>

          {/* 6 Digit PIN form */}
          <form onSubmit={handleVerify} className="space-y-4 pt-1">
            <div className="grid grid-cols-6 gap-2 sm:gap-3">
              {digits.map((digit, i) => (
                <input
                  key={i}
                  id={`digit-${i}`}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={(e) => handleDigitChange(i, e.target.value)}
                  className="diner-input w-full aspect-square text-center font-display font-bold text-xl sm:text-2xl"
                />
              ))}
            </div>

            {/* Primary Action Button: Pitch Black */}
            <button
              type="submit"
              className="diner-btn-primary w-full py-3.5 sm:py-4 px-6 flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer group"
            >
              <span>Verify & Continue</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
            </button>

            {/* Resend & Privacy */}
            <div className="flex items-center justify-between text-xs text-[#78716C] pt-0.5">
              <span>Didn't receive it?</span>
              <span className="font-mono text-[#141413] font-bold">Resend in 00:24</span>
            </div>

            <div className="p-3.5 rounded-xl bg-white border border-[#E5E0D5] flex items-center gap-2.5 text-xs text-[#57534E] shadow-xs">
              <Lock className="w-4 h-4 text-[#0E6245] shrink-0" />
              <span>Private & encrypted. Never visible to other diner members.</span>
            </div>
          </form>

        </div>

      </div>

    </div>
  );
};
