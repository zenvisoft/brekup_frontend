import React from 'react';
import { StickerBadgeProps } from '../../types';

export const StickerBadge: React.FC<StickerBadgeProps> = ({
  children,
  bg = 'rgba(255,255,255,0.88)',
  color = '#252525',
  rotate = -2,
  className = '',
}) => (
  <span
    style={{
      backgroundColor: bg,
      color,
      transform: `rotate(${rotate}deg)`,
    }}
    className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-white/95 font-extrabold text-[11px] uppercase tracking-wider shadow-[0_8px_20px_-6px_rgba(37,37,37,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl select-none transition-transform duration-300 hover:scale-105 ${className}`}
  >
    {children}
  </span>
);

export default StickerBadge;
