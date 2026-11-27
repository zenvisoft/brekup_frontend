import React from 'react';
import { MemeVaultPageProps } from '../types';
import { StickerBadge } from '../components/common/StickerBadge';
import { HandDrawnSparkle } from '../components/common/HandDrawnSparkle';
import { PhaseTag } from '../components/common/PhaseTag';
import { InfoButton } from '../components/common/InfoButton';

export const MemeVaultPage: React.FC<MemeVaultPageProps> = ({ memes, setMemes, memeFilter, setMemeFilter, onBackToDial, showToast }) => {
  const visibleMemes = memeFilter === 'All' ? memes : memes.filter((m) => m.mood === memeFilter);
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-36 sm:pb-28">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase">
              Meme Vault
            </h1>
            <PhaseTag phase={2} />
            <InfoButton
              title="Meme Vault"
              content="Steal mood-matched memes to share with your Rolodex connections."
            />
          </div>
        </div>
        <button
          type="button"
          onClick={onBackToDial}
          className="px-4 py-2 rounded-full bg-[#252525] text-[#E5F52D] text-xs font-extrabold shadow-md cursor-pointer active:scale-95 transition-all"
        >
          ← Vibe Dial
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {['All', 'Low Battery', 'Casual Chill', 'Chaotic Energy'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setMemeFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border backdrop-blur-md shrink-0 cursor-pointer ${
              memeFilter === cat ? 'bg-[#E5F52D] border-white shadow-xs' : 'bg-white/70 border-white'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {visibleMemes.map((meme) => (
          <div
            key={meme.id}
            className="glass-surface rounded-[30px] p-5 flex flex-col justify-between min-h-[190px]"
          >
            <div>
              <span
                style={{
                  backgroundColor: meme.accent,
                  color: meme.accent === '#FFFFFF' ? '#252525' : '#FFFFFF',
                }}
                className="inline-block px-2.5 py-0.5 rounded-full border border-[#252525]/10 text-[10px] font-extrabold uppercase mb-2 shadow-2xs"
              >
                {meme.mood}
              </span>
              <h3 className="text-lg font-extrabold text-[#252525] mb-1">{meme.title}</h3>
              <p className="text-xs sm:text-sm font-medium text-[#252525]/80">{meme.caption}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setMemes((prev) =>
                  prev.map((m) => (m.id === meme.id ? { ...m, stolen: !m.stolen } : m))
                );
                showToast(meme.stolen ? 'Removed from Vault' : 'Meme Stolen to your Vault!');
              }}
              className={`mt-4 self-start px-4 py-2 rounded-full border border-white text-xs font-extrabold shadow-xs cursor-pointer ${
                meme.stolen
                  ? 'bg-gradient-to-r from-[#1769E8] to-[#FF5C55] text-white'
                  : 'bg-gradient-to-r from-[#E5F52D] to-[#FF873D] text-[#252525]'
              }`}
            >
              {meme.stolen ? '✓ In Your Vault' : 'Steal Meme ⚡'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// PAGE 8: SAFETY, TRUST & ROADMAP PAGE
// ============================================================================

export default MemeVaultPage;
