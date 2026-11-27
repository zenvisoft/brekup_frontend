import React from 'react';
import { PhaseTagProps } from '../../types';

export const PhaseTag: React.FC<PhaseTagProps> = ({ phase }) => {
  const styles = {
    1: { label: 'PHASE 1 · MVP LIVE', bg: '#E5F52D', color: '#252525' },
    2: { label: 'PHASE 2 · ENGAGEMENT', bg: '#FF873D', color: '#252525' },
    3: { label: 'PHASE 3 · ROADMAP', bg: '#1769E8', color: '#FFFFFF' },
  }[phase];

  return (
    <span
      style={{ backgroundColor: styles.bg, color: styles.color }}
      className="inline-block px-3 py-0.5 rounded-full border border-white/80 font-extrabold text-[10px] uppercase tracking-wider shadow-2xs"
    >
      {styles.label}
    </span>
  );
};

export default PhaseTag;
