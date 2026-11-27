import React, { useState } from 'react';
import {
  Sparkles,
  X,
  ArrowRight,
  Share2,
  Award,
  Check,
} from 'lucide-react';
import { SparkOutcomePageProps } from '../types';
import { StickerBadge } from '../components/common/StickerBadge';
import { HandDrawnSparkle } from '../components/common/HandDrawnSparkle';
import { PhaseTag } from '../components/common/PhaseTag';
import { InfoButton } from '../components/common/InfoButton';

export const SparkOutcomePage: React.FC<SparkOutcomePageProps> = ({
  mode,
  decisionSecondsLeft,
  currentPeer,
  simulatedPeerChoice,
  setSimulatedPeerChoice,
  onChooseSpark,
  memberProfile,
  currentDebate,
  onOpenRolodex,
  onBackToDial,
  showToast,
}) => {
  const [certSkin, setCertSkin] = useState('foil');
  const [certShared, setCertShared] = useState(false);

  if (mode === 'spark-decision') {
    return (
      <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white/78 backdrop-blur-2xl rounded-[32px] border border-white/95 shadow-[0_28px_60px_-14px_rgba(37,37,37,0.2),inset_0_1px_1px_rgba(255,255,255,1)] p-6 sm:p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#FF5C55] text-white border-2 border-white flex items-center justify-center font-extrabold text-xl shadow-[0_10px_24px_rgba(255,92,85,0.45)] mb-4">
            {decisionSecondsLeft}s
          </div>

          <div className="flex items-center justify-center gap-2 mb-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase tracking-tight">
              Keep in Touch?
            </h2>
            <InfoButton
              title="Silent Vote"
              content="Silent 5-second vote. Choices stay secret unless both say yes. No response counts as No."
            />
          </div>

          <div className="mt-4 p-3 rounded-2xl bg-white/70 backdrop-blur-md border border-white flex items-center justify-between text-[11px] font-bold">
            <span>Prototype Simulator ({currentPeer.alias}):</span>
            <button
              type="button"
              onClick={() => setSimulatedPeerChoice((p) => (p === 'yes' ? 'no' : 'yes'))}
              className="px-3 py-1 rounded-full bg-[#252525] text-[#E5F52D] font-extrabold cursor-pointer"
            >
              Peer votes: {simulatedPeerChoice.toUpperCase()}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChooseSpark('no')}
              className="py-4 rounded-2xl bg-gradient-to-r from-white to-[#FF5C55]/25 text-[#252525] font-extrabold text-base border border-white hover:bg-[#FF5C55] hover:text-white transition-all cursor-pointer shadow-sm"
            >
              Pass 👋
            </button>
            <button
              type="button"
              onClick={() => onChooseSpark('yes')}
              className="py-4 rounded-2xl shiny-lime-btn text-[#252525] font-extrabold text-base hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              Keep in Touch ✨
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'spark-success') {
    return (
      <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md glass-surface rounded-[32px] p-6 sm:p-8 text-center">
          <StickerBadge bg="#E5F52D" color="#252525" rotate={-2} className="mb-3">
            MUTUAL PLATONIC SPARK ⚡
          </StickerBadge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase leading-tight">
            You Both Said Yes!
          </h2>
          <p className="mt-3 text-xs sm:text-sm font-semibold text-[#252525]/80">
            <span className="underline">{currentPeer.alias}</span> has been added to your Platonic Rolodex. No free-form DMs — just memory notes & curated vibes.
          </p>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={onOpenRolodex}
              className="w-full py-3.5 rounded-full shiny-primary-btn text-white font-extrabold text-sm cursor-pointer"
            >
              Open Platonic Rolodex →
            </button>
            <button
              type="button"
              onClick={onBackToDial}
              className="w-full py-3 rounded-full glass-pill text-[#252525] font-extrabold text-xs cursor-pointer"
            >
              Back to Vibe Dial
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] flex flex-col items-center justify-center px-4 py-6 pb-36 sm:pb-28">
      {/* Collectible Skin Switcher for Social Stories */}
      <div className="flex items-center gap-2 mb-3.5">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#252525]/60">
          Story Card Finish:
        </span>
        {[
          { id: 'foil', label: '✨ Cream Foil' },
          { id: 'noir', label: '🖤 Midnight VIP' },
          { id: 'lime', label: '⚡ Acid Pop' },
        ].map((theme) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => setCertSkin(theme.id)}
            className={`px-3 py-1 rounded-full text-[11px] font-extrabold border transition-all cursor-pointer ${
              certSkin === theme.id
                ? 'bg-[#252525] text-[#E5F52D] border-[#252525] shadow-xs'
                : 'glass-pill text-[#252525]'
            }`}
          >
            {theme.label}
          </button>
        ))}
      </div>

      {/* Fancy Collectible Social Media Breakup Certificate */}
      <div
        className={`w-full max-w-md rounded-[36px] p-3 relative overflow-hidden transition-all duration-500 ${
          certSkin === 'noir'
            ? 'bg-gradient-to-br from-[#161923] via-[#1F2536] to-[#12141C] text-white border border-white/25 shadow-[0_32px_70px_-14px_rgba(15,18,25,0.65)]'
            : certSkin === 'lime'
            ? 'bg-gradient-to-br from-[#E5F52D] via-[#F4FF7A] to-[#FF873D] text-[#252525] border-2 border-white shadow-[0_32px_70px_-14px_rgba(255,135,61,0.45)]'
            : 'certificate-foil text-[#252525]'
        }`}
      >
        {/* Inner Ornamental Guilloche Frame */}
        <div
          className={`rounded-[28px] p-5 sm:p-7 relative overflow-hidden border ${
            certSkin === 'noir'
              ? 'border-white/20 bg-white/[0.03]'
              : 'border-[#252525]/15 bg-white/35 backdrop-blur-md'
          }`}
        >
          {/* Decorative Corner Stamps */}
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FF5C55] via-[#FF873D] to-[#1769E8] flex items-center justify-center text-white shadow-xs">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em] opacity-65">
                  BREKUP.COM ARCHIVE
                </span>
                <span className="block text-[11px] font-extrabold tracking-tight">
                  NO. BRK-2026-180S
                </span>
              </div>
            </div>

            <StickerBadge
              bg={certSkin === 'noir' ? '#E5F52D' : '#252525'}
              color={certSkin === 'noir' ? '#252525' : '#E5F52D'}
              rotate={3}
            >
              180S COMPLETED
            </StickerBadge>
          </div>

          {/* Editorial Title */}
          <div className="text-center my-4">
            <span className="inline-block px-3 py-0.5 rounded-full bg-[#1769E8] text-white text-[9px] font-extrabold uppercase tracking-[0.22em] mb-2">
              CERTIFICATE OF CLEAN CLOSURE
            </span>
            <h2 className="font-editorial-serif italic text-4xl sm:text-5xl leading-[0.95] tracking-tight">
              Three Glorious Minutes.
            </h2>
            <p className="font-display font-extrabold text-xs sm:text-sm uppercase tracking-[0.18em] mt-1.5 opacity-80">
              ZERO REGRETS · 100% PLATONIC
            </p>
          </div>

          {/* Monogram Seal & Dual Participants */}
          <div
            className={`my-5 p-4 rounded-2xl border relative ${
              certSkin === 'noir'
                ? 'bg-white/10 border-white/15'
                : 'bg-white/80 border-white shadow-xs'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-center">
              <div className="flex-1 min-w-0">
                <span className="block text-[9px] font-extrabold uppercase tracking-wider opacity-60">
                  HUMAN 01
                </span>
                <span className="block font-extrabold text-xs sm:text-sm truncate mt-0.5">
                  {memberProfile.alias}
                </span>
              </div>

              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FF5C55] via-[#FF873D] to-[#E5F52D] text-[#252525] border-2 border-white flex items-center justify-center font-extrabold text-xs shrink-0 shadow-sm">
                ×
              </div>

              <div className="flex-1 min-w-0">
                <span className="block text-[9px] font-extrabold uppercase tracking-wider opacity-60">
                  HUMAN 02
                </span>
                <span className="block font-extrabold text-xs sm:text-sm truncate mt-0.5">
                  {currentPeer.alias}
                </span>
              </div>
            </div>

            <div
              className={`mt-3 pt-3 border-t text-center ${
                certSkin === 'noir' ? 'border-white/15' : 'border-[#252525]/10'
              }`}
            >
              <span className="block text-[9px] font-extrabold uppercase tracking-widest opacity-60">
                SURVIVED DEBATE TOPIC
              </span>
              <p className="text-xs font-extrabold mt-0.5 leading-snug">
                “{currentDebate.question}”
              </p>
            </div>
          </div>

          {/* Authentic Seal & Timestamp Footer */}
          <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider opacity-75 pt-1">
            <span>NOV 21, 2026 · HYDERABAD</span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#FF873D]" /> VERIFIED EPHEMERAL
            </span>
          </div>
        </div>
      </div>

      {/* Share & Next Actions */}
      <div className="w-full max-w-md mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setCertShared(true);
            if (navigator?.clipboard?.writeText) {
              navigator.clipboard.writeText(
                `Official Brekup.com Certificate: ${memberProfile.alias} × ${currentPeer.alias} survived 180s debating "${currentDebate.question}" — Zero Regrets.`
              );
            }
            showToast('Story Card copied & ready to share on Instagram / X / WhatsApp!');
          }}
          className="py-3.5 px-4 rounded-full shiny-primary-btn text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:brightness-110 transition-all cursor-pointer"
        >
          {certShared ? (
            <>
              <Check className="w-4 h-4" /> Ready for Story!
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4" /> Share to Story
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onBackToDial}
          className="py-3.5 px-4 rounded-full shiny-lime-btn text-[#252525] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          Spin Vibe Again <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// PAGE 6: PLATONIC ROLODEX PAGE
// ============================================================================

export default SparkOutcomePage;
