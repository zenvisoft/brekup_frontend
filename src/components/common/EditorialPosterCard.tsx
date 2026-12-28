import React from 'react';
import { EditorialPosterCardProps } from '../../types';
import { StickerBadge } from './StickerBadge';
import { HandDrawnSparkle } from './HandDrawnSparkle';

export const EditorialPosterCard: React.FC<EditorialPosterCardProps> = ({ entryStep }) => {
  const posterPhotos = {
    1: {
      url: 'https://images.pexels.com/photos/3184423/pexels-photo-3184423.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Two friends laughing candidly during a spontaneous hangout',
      location: 'MUMBAI · 11:42 PM',
    },
    2: {
      url: 'https://images.pexels.com/photos/3755761/pexels-photo-3755761.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Candid smiling portrait in warm evening light',
      location: 'BENGALURU · VERIFIED',
    },
    3: {
      url: 'https://images.pexels.com/photos/2422293/pexels-photo-2422293.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Friends sharing laughs together outdoors',
      location: 'DELHI · 18+ REAL',
    },
    4: {
      url: 'https://images.pexels.com/photos/1587009/pexels-photo-1587009.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Candid joyful moment with bright street energy',
      location: 'HYDERABAD · LIVE',
    },
  };

  const currentPhoto = posterPhotos[entryStep] || posterPhotos[1];

  return (
    <div className="relative w-full aspect-[4/3] sm:aspect-[4/3] lg:h-[560px] lg:aspect-auto rounded-[30px] sm:rounded-[36px] p-2 sm:p-2.5 glass-surface select-none">
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 rounded-md bg-white/55 backdrop-blur-md border border-white/80 shadow-xs -rotate-2 z-20"
      />

      <div className="relative h-full w-full rounded-[24px] sm:rounded-[28px] overflow-hidden flex flex-col justify-between p-3.5 sm:p-6 bg-[#1F2430]">
        <img
          src={currentPhoto.url}
          alt={currentPhoto.alt}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="absolute inset-0 w-full h-full object-cover object-[50%_22%] contrast-[1.04] saturate-[1.08] transition-transform duration-700 hover:scale-[1.02]"
        />

        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(18,20,28,0.34) 0%, rgba(18,20,28,0.06) 42%, rgba(18,20,28,0.84) 100%)',
          }}
          className="absolute inset-0 pointer-events-none"
        />

        <div className="relative z-10 flex items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-1.5">
            <StickerBadge
              bg={entryStep === 2 ? '#FF5C55' : '#E5F52D'}
              color={entryStep === 2 ? '#FFFFFF' : '#252525'}
              rotate={-3}
              className="text-xs px-3.5 py-1.5"
            >
              {entryStep === 2 ? 'ALMOST IN' : '18+ ONLY'}
            </StickerBadge>
            <span className="px-2.5 py-0.5 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-[9px] font-bold tracking-widest text-white/85 uppercase">
              {currentPhoto.location}
            </span>
          </div>

          {entryStep === 2 ? (
            <div className="bg-white/92 backdrop-blur-2xl rounded-2xl border border-white shadow-[0_14px_28px_rgba(0,0,0,0.22)] px-3 py-2 rotate-1 max-w-[190px] sm:max-w-[225px]">
              <div className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wider text-[#252525]/60">
                <span className="w-2 h-2 rounded-full bg-[#FF5C55] animate-pulse" />
                <span>MESSAGES • NOW</span>
              </div>
              <p className="text-[11px] sm:text-xs font-extrabold text-[#252525] mt-0.5 leading-tight">
                Your Brekup.com code is <span className="text-[#1769E8]">846 916</span>
              </p>
            </div>
          ) : (
            <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full bg-[#E5F52D] border-2 border-white shadow-[0_12px_28px_rgba(0,0,0,0.24)] flex flex-col items-center justify-center rotate-12 shrink-0">
              <span className="font-display font-extrabold text-sm sm:text-xl leading-none text-[#252525]">
                180
              </span>
              <span className="font-extrabold text-[8px] uppercase tracking-wider text-[#252525] mt-0.5">
                SECONDS
              </span>
            </div>
          )}
        </div>

        <div className="relative z-10 space-y-2 mt-auto">
          <div className="flex flex-col items-start gap-1">
            <div className="bg-[#252525]/92 backdrop-blur-xl text-white px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-xl sm:rounded-2xl border border-white/20 shadow-lg -rotate-2">
              <span className="font-display font-extrabold text-base sm:text-2xl uppercase leading-none">
                {entryStep === 2 ? 'REAL PEOPLE' : 'STRANGERS.'}
              </span>
            </div>
            <div
              style={{
                backgroundColor: entryStep === 2 ? '#E5F52D' : '#FF873D',
                color: '#252525',
              }}
              className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-xl sm:rounded-2xl border border-white shadow-lg rotate-1"
            >
              <span className="font-display font-extrabold text-base sm:text-2xl uppercase leading-none">
                {entryStep === 2 ? 'ONLY.' : 'NOT FOR LONG.'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-0.5">
            {(entryStep === 2
              ? ['NO BOTS', 'NO CATFISH', 'NO BULL']
              : ['180S CHATS', '100% VERIFIED', '0 SWIPES']
            ).map((chip) => (
              <span
                key={chip}
                className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/90 backdrop-blur-md text-[#252525] border border-white text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shadow-xs"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default EditorialPosterCard;
