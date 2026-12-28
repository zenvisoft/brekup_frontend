import React, { useState } from 'react';
import {
  Sparkles,
  Copy,
  X,
  ArrowRight,
  Share2,
  Send,
  Check,
} from 'lucide-react';
import { VibeDashboardPageProps } from '../types';
import { StickerBadge } from '../components/common/StickerBadge';
import { HandDrawnSparkle } from '../components/common/HandDrawnSparkle';
import { PhaseTag } from '../components/common/PhaseTag';
import { InfoButton } from '../components/common/InfoButton';
import { VibeDial } from '../components/vibe/VibeDial';
import { getVibeDetails } from '../utils/vibeHelpers';

export const VibeDashboardPage: React.FC<VibeDashboardPageProps> = ({
  showWelcomeConfetti,
  setShowWelcomeConfetti,
  memberProfile,
  rolodex,
  vibeValue,
  setVibeValue,
  selectedSubtag,
  setSelectedSubtag,
  startMatching,
  setMemberSubView,
  copiedCode,
  setCopiedCode,
  memes,
  setMemes,
  showToast,
}) => {
  const [sharedMemeId, setSharedMemeId] = useState<string | null>(null);
  const currentVibe = getVibeDetails(vibeValue);
  const moodMatchedMemes = memes.filter((m) => m.mood === currentVibe.zone);
  const displayMemes = moodMatchedMemes.length > 0 ? moodMatchedMemes : memes.slice(0, 2);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-4 sm:pt-7 pb-36 sm:pb-28">
      {/* Welcome Confetti Card */}
      {showWelcomeConfetti && (
        <div className="mb-5 p-4 sm:p-5 rounded-3xl glass-surface flex items-center justify-between gap-3 animate-fade-in shadow-md">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-[#1769E8]/10 flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5 text-[#1769E8]" />
            </div>
            <p className="text-xs sm:text-sm font-extrabold text-[#252525] leading-snug">
              You’re in! Dial your energy below and tap “Find My Vibe” for your first 180-second match.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowWelcomeConfetti(false)}
            className="p-2 rounded-full bg-white/90 border border-white hover:bg-white cursor-pointer active:scale-95 transition-transform shrink-0"
            aria-label="Dismiss banner"
          >
            <X className="w-4 h-4 text-[#252525]" />
          </button>
        </div>
      )}

      {/* Member Top Bar: Responsive on Mobile */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#1769E8]/10 text-[11px] font-extrabold uppercase tracking-wider text-[#1769E8] mb-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#1769E8]" />
            APPROVED 18+ MEMBER · {memberProfile.languages.join(' / ')}
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#252525] tracking-tight">
            Hey, {memberProfile.alias} 👋
          </h1>
        </div>

        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMemberSubView('rolodex')}
            className="px-4 py-2.5 rounded-full bg-gradient-to-r from-[#E5F52D] to-[#FF873D] text-[#252525] border border-white/80 text-xs font-extrabold shadow-xs hover:brightness-105 active:scale-95 transition-all cursor-pointer text-center"
          >
            Rolodex ({rolodex.length})
          </button>
          <button
            type="button"
            onClick={() => setMemberSubView('memes')}
            className="px-4 py-2.5 rounded-full bg-gradient-to-r from-[#1769E8] to-[#FF5C55] text-white border border-white/80 text-xs font-extrabold shadow-xs hover:brightness-105 active:scale-95 transition-all cursor-pointer text-center"
          >
            Memes ({memes.length})
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Main Vibe Dial Hero Card */}
        <div className="lg:col-span-7 glass-surface rounded-[32px] sm:rounded-[38px] p-5 sm:p-8 shadow-xl">
          <div className="flex items-center justify-between gap-2 mb-6">
            <div className="flex items-center gap-2">
              <StickerBadge bg="#E5F52D" color="#252525" rotate={-2}>
                SIGNATURE VIBE DIAL
              </StickerBadge>
              <InfoButton
                title="Vibe Dial Guide"
                content="Spin the dial or select a preset to tune your energy (0-100). The matching engine pairs you with peers in your vibe zone."
              />
            </div>
            <span className="px-3.5 py-1.5 rounded-full glass-pill text-xs font-extrabold text-[#252525]/85 shadow-2xs">
              {memberProfile.dailyTokensRemaining}/{memberProfile.dailyTokensMax} Daily Tries
            </span>
          </div>

          <VibeDial
            value={vibeValue}
            onChange={setVibeValue}
            selectedSubtag={selectedSubtag}
            onSelectSubtag={setSelectedSubtag}
          />

          <button
            type="button"
            onClick={startMatching}
            className="mt-7 w-full py-4 rounded-full shiny-lime-btn text-[#252525] font-extrabold text-sm sm:text-base hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 cursor-pointer shadow-lg"
          >
            Find My Vibe (180s Call) <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>

        {/* Right Column: Vibe Meme Drop & Invite Codes */}
        <div className="lg:col-span-5 space-y-5">
          {/* Live Vibe Meme Drop & Instant Share Card */}
          <div className="glass-surface rounded-[30px] p-5 sm:p-6 shadow-md">
            <div className="flex items-center justify-between gap-2 mb-4">
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-lg text-[#252525]">Vibe Meme Drop</h2>
                <PhaseTag phase={2} />
                <InfoButton
                  title="Vibe Meme Drop"
                  content={
                    <>
                      Curated memes matched to your current <span className="font-bold text-[#252525]">{currentVibe.zone}</span> mood. Steal to your private stash or share instantly.
                    </>
                  }
                />
              </div>
              <button
                type="button"
                onClick={() => setMemberSubView('memes')}
                className="text-xs font-extrabold text-[#1769E8] hover:underline cursor-pointer shrink-0"
              >
                View all ({memes.length}) →
              </button>
            </div>

            <div className="space-y-3">
              {displayMemes.map((m) => (
                <div
                  key={m.id}
                  style={{ borderLeftColor: m.accent }}
                  className="p-3.5 rounded-2xl bg-white/80 border border-white/90 border-l-4 shadow-xs"
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="font-display font-bold text-xs sm:text-sm text-[#252525]">
                      {m.title}
                    </span>
                    <span
                      style={{ backgroundColor: `${m.accent}22`, color: m.accent }}
                      className="px-2 py-0.5 rounded-full text-[10px] font-extrabold"
                    >
                      {m.mood}
                    </span>
                  </div>
                  <p className="text-xs text-[#252525]/80 italic mb-2.5 font-editorial-serif">
                    “{m.caption}”
                  </p>
                  <div className="flex items-center justify-between pt-1 border-t border-black/5">
                    <button
                      type="button"
                      onClick={() => {
                        setMemes((prev) =>
                          prev.map((item) =>
                            item.id === m.id ? { ...item, stolen: !item.stolen } : item
                          )
                        );
                        showToast(m.stolen ? 'Meme returned to vault!' : 'Meme stolen to your stash!');
                      }}
                      className={`text-[11px] font-extrabold px-3 py-1 rounded-full cursor-pointer transition-colors active:scale-95 ${
                        m.stolen
                          ? 'bg-[#1769E8] text-white'
                          : 'bg-black/5 hover:bg-black/10 text-[#252525]'
                      }`}
                    >
                      {m.stolen ? '✓ Stolen' : 'Steal Meme'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSharedMemeId(m.id);
                        navigator.clipboard?.writeText(
                          `"${m.caption}" - Shared from Brekup.com Vibe Playground`
                        );
                        showToast('Meme copied to clipboard!');
                        setTimeout(() => setSharedMemeId(null), 2000);
                      }}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#1769E8] hover:underline cursor-pointer"
                    >
                      {sharedMemeId === m.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" /> Copied!
                        </>
                      ) : (
                        <>
                          <Share2 className="w-3.5 h-3.5" /> Share
                        </>
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Golden Invite Passes */}
          <div className="glass-surface rounded-[30px] p-5 sm:p-6 shadow-md">
            <div className="flex items-center justify-between mb-3.5">
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-lg text-[#252525]">Your 3 Golden Passes</h2>
                <InfoButton
                  title="Vouch Rules"
                  content="You are responsible for who you invite. Inappropriate behavior by your vouch forfeits your membership."
                />
              </div>
              <span className="text-[11px] font-extrabold text-[#1769E8] uppercase tracking-wider">
                Vouched invites
              </span>
            </div>
            <div className="space-y-2.5">
              {memberProfile.inviteCodes.map((inv) => (
                <div
                  key={inv.code}
                  className={`p-3.5 rounded-2xl border flex items-center justify-between gap-2 ${
                    inv.used
                      ? 'bg-black/5 border-black/5 text-[#252525]/50'
                      : 'bg-white/80 border-white/90 text-[#252525] shadow-xs'
                  }`}
                >
                  <div>
                    <span className="font-display font-extrabold text-sm tracking-wider">
                      {inv.code}
                    </span>
                    <span className="block text-[10px] font-bold text-[#252525]/60 mt-0.5">
                      {inv.used ? `Used by ${inv.usedBy}` : 'Available · 18+ Platonic vouch'}
                    </span>
                  </div>
                  {!inv.used && (
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(inv.code);
                        setCopiedCode(inv.code);
                        showToast(`Copied invite pass ${inv.code}`);
                        setTimeout(() => setCopiedCode(''), 2200);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#252525] text-white hover:bg-[#1769E8] text-xs font-extrabold cursor-pointer transition-colors active:scale-95 shrink-0"
                    >
                      {copiedCode === inv.code ? '✓ Copied' : 'Copy'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VibeDashboardPage;
