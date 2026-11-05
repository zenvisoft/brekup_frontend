import React, { useState } from 'react';
import { Ticket, ArrowRight, Globe, CheckCircle2, Clock, Users, Flame } from 'lucide-react';
import { sound } from '../utils/audio';
import { OnboardingStepper } from './OnboardingStepper';

interface ScreenInviteProps {
  onContinue: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const ScreenInvite: React.FC<ScreenInviteProps> = ({ onContinue, onNavigateTab }) => {
  const [inviteCode, setInviteCode] = useState('LATE-NIGHT-8');
  const [phoneNumber, setPhoneNumber] = useState('(415) 555-0148');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sound.playMutualSpark();
    onContinue();
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-2 sm:py-6 animate-fade-in select-none space-y-6 sm:space-y-8">
      
      {/* 1. TOP ONBOARDING STEPPER */}
      <OnboardingStepper
        currentScreen="invite"
        onNavigate={(s) => onNavigateTab && onNavigateTab(s)}
      />

      {/* 2. MAIN GRID: PHYSICAL DINER TICKET & ADMISSION FORM */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        
        {/* LEFT COLUMN: THE PHYSICAL DINER VIP TICKET CARD */}
        <div className="lg:col-span-6 relative rounded-[28px] overflow-hidden bg-white border border-[#E5E0D5] shadow-xl shadow-stone-200/60 group shimmer-foil min-h-[420px] sm:min-h-[480px] lg:h-[530px] flex flex-col justify-between p-5 sm:p-6">
          
          {/* Authentic Warm Cafe Photograph */}
          <img
            src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80"
            alt="The Late-Night Diner"
            className="absolute inset-0 w-full h-full object-cover contrast-[1.08] brightness-[0.96] transition-transform duration-700 group-hover:scale-105 z-0"
          />

          {/* Soft Warm Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-white/95 via-white/30 to-white/60 z-0" />

          {/* Perforated Notches on Left and Right edges */}
          <div className="absolute -left-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#FAF8F5] border border-[#E5E0D5] z-20" />
          <div className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-[#FAF8F5] border border-[#E5E0D5] z-20" />

          {/* Top Live Bar */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#E5E0D5] text-[#141413] text-xs font-semibold shadow-xs">
              <span className="w-2 h-2 rounded-full bg-[#10B981] animate-pulse" />
              <span className="font-mono text-[10px] sm:text-xs tracking-wider uppercase font-bold">128 AT TABLES</span>
            </div>

            {/* Audio spectrum bars */}
            <div className="flex items-end gap-1 px-3 py-2 rounded-full bg-white/90 backdrop-blur-md border border-[#E5E0D5] h-7 shadow-xs">
              <span className="w-1 bg-[#141413] rounded-full wave-bar-1" />
              <span className="w-1 bg-[#44403C] rounded-full wave-bar-2" />
              <span className="w-1 bg-[#78716C] rounded-full wave-bar-3" />
              <span className="w-1 bg-[#44403C] rounded-full wave-bar-4" />
              <span className="w-1 bg-[#141413] rounded-full wave-bar-5" />
            </div>
          </div>

          {/* Center Graphic: VIP Pass Stamp */}
          <div className="relative z-10 my-auto py-4 flex items-center justify-center">
            <div className="w-22 h-22 sm:w-26 sm:h-26 rounded-full border border-stone-300 flex items-center justify-center relative bg-white/40 backdrop-blur-xs">
              <div className="absolute inset-0 rounded-full border border-dashed border-[#141413]/30 animate-spin" style={{ animationDuration: '24s' }} />
              <div className="w-18 h-18 sm:w-20 sm:h-20 rounded-full bg-white border border-[#E5E0D5] flex flex-col items-center justify-center text-center p-2 shadow-md">
                <Ticket className="w-5 h-5 text-[#141413] mb-0.5" />
                <span className="text-[9px] font-mono tracking-widest text-[#78716C] uppercase font-bold">VIP PASS</span>
              </div>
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

            {/* Ticket Barcode Stub */}
            <div className="pt-2 flex items-center justify-between border-t border-dashed border-stone-300">
              <div className="flex items-center gap-1 opacity-70">
                {Array.from({ length: 24 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-3 bg-[#141413] ${i % 3 === 0 ? 'w-1' : i % 2 === 0 ? 'w-0.5' : 'w-[1.5px]'}`}
                  />
                ))}
              </div>
              <span className="font-mono text-[9px] text-[#78716C] tracking-wider font-bold">BK-2026</span>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: ADMISSION FORM */}
        <div className="lg:col-span-6 space-y-4 sm:space-y-5">
          
          {/* Private Beta Pill */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAE5DC] text-[#44403C] text-[11px] font-semibold">
            <Ticket className="w-3.5 h-3.5 text-[#78716C]" />
            <span>Private Beta</span>
          </div>

          {/* Title */}
          <div className="space-y-1">
            <h1 className="fluid-h1 font-display font-extrabold text-[#141413] tracking-tight leading-[1.1]">
              Good company.<br />
              By invitation.
            </h1>
            <p className="text-[#57534E] text-xs sm:text-sm leading-relaxed max-w-md">
              3-minute platonic audio-video conversations.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-3.5 pt-1">
            
            {/* Input 1: Invite Code */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs font-semibold text-[#141413]">
                <label>Invite code</label>
                <div className="flex items-center gap-1 text-[#0E6245] text-[11px] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Valid</span>
                </div>
              </div>
              <input
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                className="diner-input w-full px-4 py-3 sm:py-3.5 font-mono text-sm sm:text-base font-bold text-[#141413] tracking-wider uppercase"
                placeholder="LATE-NIGHT-8"
                required
              />
            </div>

            {/* Input 2: Phone Number */}
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#141413]">
                Phone number
              </label>
              <div className="relative flex items-center">
                <div className="absolute left-3.5 flex items-center gap-1.5 text-xs text-[#78716C] font-mono font-medium">
                  <span>🇺🇸</span>
                  <span className="font-bold text-[#141413]">+1</span>
                </div>
                <input
                  type="tel"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="diner-input w-full pl-16 pr-4 py-3 sm:py-3.5 text-sm sm:text-base text-[#141413] font-medium"
                  placeholder="(415) 555-0148"
                  required
                />
              </div>
            </div>

            {/* Primary Action Button: Solid Pitch Black */}
            <div className="pt-1">
              <button
                type="submit"
                className="diner-btn-primary w-full py-3.5 sm:py-4 px-6 flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer group"
              >
                <span>Get verification code</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex items-center justify-center py-1">
              <div className="w-full border-t border-[#E5E0D5]" />
              <span className="absolute bg-[#FAF8F5] px-3 text-[11px] font-mono text-[#78716C]">or</span>
            </div>

            {/* Google Sign In: Clean White Button with Border */}
            <button
              type="button"
              onClick={onContinue}
              className="diner-btn-secondary w-full py-3 sm:py-3.5 px-6 flex items-center justify-center gap-2.5 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              <Globe className="w-4 h-4 text-[#78716C]" />
              <span>Continue with Google</span>
            </button>
          </form>

          {/* Footer Disclaimer */}
          <p className="text-[11px] text-[#78716C] text-center sm:text-left pt-1">
            Invite required · 18+ · Strictly platonic
          </p>

        </div>

      </div>

    </div>
  );
};
