import React, { useState, useRef, useEffect } from 'react';
import { X } from 'lucide-react';

export interface InfoButtonProps {
  content: React.ReactNode;
  title?: string;
  className?: string;
  position?: 'top' | 'bottom' | 'auto';
}

export const InfoButton: React.FC<InfoButtonProps> = ({
  content,
  title = 'Information',
  className = '',
  position = 'bottom',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Close when clicking outside or pressing Escape
  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent | TouchEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('touchstart', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('touchstart', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className={`relative inline-flex items-center align-middle ${className}`}>
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((prev) => !prev);
        }}
        aria-label={title}
        title={title}
        className={`w-4.5 h-4.5 sm:w-5 sm:h-5 rounded-full inline-flex items-center justify-center transition-all cursor-pointer select-none active:scale-90 shrink-0 ${
          open
            ? 'bg-[#1769E8] text-white shadow-xs'
            : 'bg-black/5 hover:bg-[#1769E8]/15 text-[#252525]/55 hover:text-[#1769E8] border border-black/5'
        }`}
      >
        <span className="font-editorial-serif italic font-semibold text-xs leading-none">i</span>
      </button>

      {open && (
        <div
          role="tooltip"
          onClick={(e) => e.stopPropagation()}
          className={`absolute z-50 w-64 sm:w-72 p-3 sm:p-3.5 rounded-2xl glass-surface border border-white/95 shadow-[0_12px_32px_rgba(37,37,37,0.18)] text-left backdrop-blur-2xl animate-fade-in ${
            position === 'top'
              ? 'bottom-full mb-2 left-1/2 -translate-x-1/2'
              : 'top-full mt-2 left-1/2 -translate-x-1/2 sm:left-0 sm:translate-x-0'
          }`}
        >
          <div className="flex items-center justify-between gap-2 mb-1.5 pb-1 border-b border-black/5">
            <span className="text-[10px] font-black uppercase tracking-wider text-[#1769E8]">
              {title}
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1 rounded-full hover:bg-black/5 text-[#252525]/60 hover:text-[#252525] transition-colors cursor-pointer"
              aria-label="Close information"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
          <div className="text-xs font-medium text-[#252525]/85 leading-relaxed">
            {content}
          </div>
        </div>
      )}
    </div>
  );
};

export default InfoButton;
