import React from 'react';
import { HandDrawnSparkleProps } from '../../types';

export const HandDrawnSparkle: React.FC<HandDrawnSparkleProps> = ({ className = 'w-4 h-4 text-[#1769E8]' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 1C12.4 7.2 16.8 11.6 23 12C16.8 12.4 12.4 16.8 12 23C11.6 16.8 7.2 12.4 1 12C7.2 11.6 11.6 7.2 12 1Z" />
  </svg>
);

export default HandDrawnSparkle;
