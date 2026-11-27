import React from 'react';
import { MatchingQueuePageProps } from '../types';
import { StickerBadge } from '../components/common/StickerBadge';
import { HandDrawnSparkle } from '../components/common/HandDrawnSparkle';
import { InfoButton } from '../components/common/InfoButton';
import { getVibeDetails } from '../utils/vibeHelpers';

export const MatchingQueuePage: React.FC<MatchingQueuePageProps> = ({
  vibeValue,
  matchElapsed,
  matchWindowLabel,
  matchFailed,
  languages,
  onCancel,
  onRetry,
}) => {
  const currentVibe = getVibeDetails(vibeValue);
  return (
    <div className="min-h-[calc(100dvh-4rem)] flex flex-col items-center justify-center px-4 py-8 text-center">
      <div className="w-full max-w-md bg-white/75 backdrop-blur-2xl rounded-[32px] border border-white/95 shadow-[0_28px_60px_-14px_rgba(23,105,232,0.25),inset_0_1px_1px_rgba(255,255,255,1)] p-6 sm:p-8 relative">
        <StickerBadge bg={currentVibe.color} color={currentVibe.textColor} rotate={-3} className="mb-4">
          {currentVibe.emoji} {currentVibe.zone} · {vibeValue}/100
        </StickerBadge>

        {!matchFailed ? (
          <>
            <div className="relative w-24 h-24 mx-auto my-4 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-[#E5F52D] animate-ping opacity-40" />
              <div className="relative w-20 h-20 rounded-full bg-[#1769E8] border-2 border-white flex items-center justify-center text-white font-extrabold text-xl shadow-[0_12px_28px_rgba(23,105,232,0.45)]">
                {15 - matchElapsed}s
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-[#252525] tracking-tight">
              Finding your kind of chaos...
            </h2>
            <div className="mt-2 flex items-center justify-center gap-1.5">
              <span className="text-xs sm:text-sm font-bold text-[#1769E8]">{matchWindowLabel}</span>
              <InfoButton
                title="Matching Criteria"
                content={`Matched strictly by Vibe Zone + Language (${languages.join(' / ')}). No gender or location filters.`}
              />
            </div>

            <button
              type="button"
              onClick={onCancel}
              className="mt-6 w-full py-3.5 rounded-full bg-white/80 backdrop-blur-md text-[#252525] font-extrabold text-sm border border-white hover:bg-[#FF5C55] hover:text-white transition-all cursor-pointer shadow-sm"
            >
              Cancel Queue (0 Tokens Used)
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-extrabold text-[#252525]">
              Nobody in that exact pocket right now
            </h2>
            <p className="mt-2 text-xs font-medium text-[#252525]/70">
              No token was deducted. Nudge your Vibe Dial or try again.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onRetry}
                className="py-3 rounded-full bg-[#1769E8] text-white font-extrabold text-sm shadow-md cursor-pointer"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="py-3 rounded-full bg-[#E5F52D] text-[#252525] font-extrabold text-sm shadow-md cursor-pointer"
              >
                Switch Vibe
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// PAGE 4: AGORA-INSPIRED LIVE 180-SECOND VIDEO CALL PAGE
// ============================================================================

export default MatchingQueuePage;
