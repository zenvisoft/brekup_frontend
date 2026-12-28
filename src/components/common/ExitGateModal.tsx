import React, { useEffect } from 'react';
import { DoorOpen, ArrowRight, ShieldCheck, Sparkles, X } from 'lucide-react';
import { ExitGateModalProps } from '../../types';
import { StickerBadge } from './StickerBadge';
import { getVibeDetails } from '../../utils/vibeHelpers';

export const ExitGateModal: React.FC<ExitGateModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  memberProfile,
  rolodexCount,
  vibeValue,
}) => {
  const currentVibe = getVibeDetails(vibeValue);

  // Close on Escape key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xl animate-fade-in">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="exit-gate-title"
        className="relative w-full max-w-md bg-[#F7F1E5] rounded-[36px] border-2 border-white/90 shadow-[0_32px_70px_-16px_rgba(0,0,0,0.35)] p-6 sm:p-8 overflow-hidden"
      >
        {/* Ambient Top Emergency Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-48 h-32 rounded-full bg-[#FF5C55]/25 blur-3xl"
        />

        {/* Close Cross Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-full bg-white/80 hover:bg-white text-[#252525]/60 hover:text-[#252525] border border-white cursor-pointer active:scale-95 transition-all z-10"
          aria-label="Stay in playground"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Top Turnstile Gate Badge */}
        <div className="flex items-center gap-2 mb-4">
          <StickerBadge bg="#FF5C55" color="#FFFFFF" rotate={-2}>
            TURNSTILE · Exit
          </StickerBadge>
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#252525]/60">
            0:00 HARD Exit
          </span>
        </div>

        {/* Illuminated Gate Icon Header */}
        <div className="flex items-center gap-3.5 mb-5">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#FF5C55] via-[#FF873D] to-[#252525] border border-white flex items-center justify-center shadow-[0_10px_24px_rgba(255,92,85,0.3)] shrink-0">
            <DoorOpen className="w-7 h-7 text-white stroke-[2.2] animate-pulse" />
          </div>
          <div>
            <h2
              id="exit-gate-title"
              className="font-display text-xl sm:text-2xl font-extrabold text-[#252525] uppercase tracking-tight leading-tight"
            >
              Step Through the Exit Gate?
            </h2>
            <p className="text-xs text-[#252525]/75 font-medium mt-0.5">
              Hard exits are built into Brekup.com by design. Zero pressure, zero lingering.
            </p>
          </div>
        </div>

        {/* Session Stash Receipt Card */}
        <div className="p-4 rounded-2xl bg-white/80 border border-white/90 shadow-2xs mb-6 space-y-2.5">
          <div className="flex items-center justify-between text-xs pb-2 border-b border-black/5">
            <span className="text-[#252525]/60 font-semibold">Active Member</span>
            <span className="font-extrabold text-[#252525]">{memberProfile.alias}</span>
          </div>
          <div className="flex items-center justify-between text-xs pb-2 border-b border-black/5">
            <span className="text-[#252525]/60 font-semibold">Current Vibe</span>
            <span className="font-extrabold text-[#252525] flex items-center gap-1">
              <span>{currentVibe.emoji}</span> {currentVibe.zone} ({vibeValue}/100)
            </span>
          </div>
          <div className="flex items-center justify-between text-xs pb-2 border-b border-black/5">
            <span className="text-[#252525]/60 font-semibold">Remaining Daily Tries</span>
            <span className="font-extrabold text-[#1769E8]">
              {memberProfile.dailyTokensRemaining} of {memberProfile.dailyTokensMax} tokens safe
            </span>
          </div>
          <div className="flex items-center justify-between text-xs">
            <span className="text-[#252525]/60 font-semibold">Rolodex Sparks</span>
            <span className="font-extrabold text-[#252525] flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-[#FF873D]" /> {rolodexCount} saved
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 mb-6 text-[11px] font-medium text-[#252525]/70 bg-[#1769E8]/8 p-2.5 rounded-xl border border-[#1769E8]/15">
          <ShieldCheck className="w-4 h-4 text-[#1769E8] shrink-0" />
          <span>Your mutual spark notes & meme vault stay saved for your next login.</span>
        </div>

        {/* Action Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className="w-full py-3.5 rounded-full shiny-ink-btn text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all cursor-pointer shadow-lg"
          >
            <DoorOpen className="w-4 h-4 text-white" />
            <span>Push Gate & Exit Playground</span>
            <ArrowRight className="w-4 h-4 text-white" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-3 rounded-full bg-white/70 hover:bg-white text-[#252525] font-extrabold text-xs sm:text-sm border border-white transition-all cursor-pointer active:scale-98"
          >
            Stay in Playground
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExitGateModal;
