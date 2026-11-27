import React, { useRef, useState, useEffect } from 'react';
import { VibeDialProps } from '../../types';
import { getVibeDetails } from '../../utils/vibeHelpers';

export const VibeDial: React.FC<VibeDialProps> = ({ value, onChange, selectedSubtag, onSelectSubtag }) => {
  const dialRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const info = getVibeDetails(value);

  const updateFromPointer = (clientX: number, clientY: number) => {
    if (!dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(clientY - cy, clientX - cx);
    let deg = (rad * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    let normalized = (deg - 225 + 360) % 360;
    if (normalized > 270) {
      normalized = normalized > 315 ? 0 : 270;
    }
    const nextVal = Math.round((normalized / 270) * 100);
    onChange(Math.max(0, Math.min(100, nextVal)));
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e: MouseEvent | TouchEvent) => {
      const point = 'touches' in e && e.touches.length > 0 ? e.touches[0] : (e as MouseEvent);
      if (point) updateFromPointer(point.clientX, point.clientY);
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [dragging]);

  const knobAngle = -135 + (value / 100) * 270;
  const ticks = Array.from({ length: 28 }, (_, i) => -135 + (i / 27) * 270);

  return (
    <div className="flex flex-col items-center w-full">
      {/* Radial Dial Wheel */}
      <div
        ref={dialRef}
        onMouseDown={(e) => {
          setDragging(true);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onTouchStart={(e) => {
          setDragging(true);
          if (e.touches[0]) updateFromPointer(e.touches[0].clientX, e.touches[0].clientY);
        }}
        style={{
          boxShadow: `0 28px 56px -14px ${info.glow}, inset 0 2px 3px rgba(255,255,255,0.95)`,
        }}
        className="relative w-64 h-64 sm:w-76 sm:h-76 rounded-full bg-white/65 backdrop-blur-2xl border border-white/95 flex items-center justify-center select-none cursor-grab active:cursor-grabbing touch-none transition-shadow duration-500 shadow-xl"
      >
        {ticks.map((angle, idx) => {
          const tickVal = Math.round((idx / 27) * 100);
          const isLit = tickVal <= value;
          return (
            <div
              key={angle}
              style={{ transform: `rotate(${angle}deg)` }}
              className="absolute inset-3 pointer-events-none"
            >
              <span
                className={`block mx-auto w-[2px] rounded-full transition-colors ${
                  idx % 9 === 0 ? 'h-3 sm:h-3.5' : 'h-1.5 sm:h-2'
                } ${isLit ? 'bg-[#252525]' : 'bg-[#252525]/20'}`}
              />
            </div>
          );
        })}

        {/* Dynamic Conic Glow Ring */}
        <div
          style={{
            background: `conic-gradient(from 225deg, #1769E8 0deg 90deg, #E5F52D 90deg 180deg, #FF873D 180deg 270deg, rgba(37,37,37,0.08) 270deg 360deg)`,
          }}
          className="absolute inset-5 sm:inset-6 rounded-full p-[3px] shadow-inner opacity-95"
        />

        {/* Center Display Orb */}
        <div className="relative w-40 h-40 sm:w-48 sm:h-48 rounded-full bg-white/95 backdrop-blur-2xl border border-white shadow-[0_16px_36px_rgba(37,37,37,0.12),inset_0_2px_4px_rgba(255,255,255,1)] flex flex-col items-center justify-center text-center p-3 sm:p-4 z-10">
          <span className="text-2xl sm:text-3xl leading-none mb-1">{info.emoji}</span>
          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              const randomVibe = Math.floor(Math.random() * 101);
              onChange(randomVibe);
            }}
            title="Tap to randomize Vibe Energy"
            className="group flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform"
          >
            <span className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#252525] leading-none group-hover:text-[#1769E8] transition-colors">
              {value}
            </span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#252525]/50 mt-1">
              ENERGY · TAP 🎲
            </span>
          </button>
          <span
            style={{ backgroundColor: info.color, color: info.textColor }}
            className="mt-2 px-3 py-0.5 rounded-full border border-[#252525]/12 text-[10px] sm:text-xs font-extrabold uppercase tracking-wider shadow-2xs"
          >
            {info.zone}
          </span>
        </div>

        {/* Rotating Outer Pointer Knob */}
        <div
          style={{ transform: `rotate(${knobAngle}deg)` }}
          className="absolute inset-3.5 pointer-events-none z-20 transition-transform duration-75"
        >
          <div className="w-8 h-8 rounded-full bg-[#252525] border-2 border-white mx-auto -mt-2 shadow-[0_6px_14px_rgba(0,0,0,0.35)] flex items-center justify-center">
            <span className="w-2.5 h-2.5 rounded-full bg-white" />
          </div>
        </div>
      </div>

      {/* Preset Buttons & Tagline */}
      <div className="w-full max-w-sm mt-6 sm:mt-7 space-y-3.5">
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Vibe Dial Energy Level"
          className="w-full accent-[#1769E8] cursor-pointer h-2 bg-black/10 rounded-lg appearance-none"
        />
        <div className="grid grid-cols-3 gap-2">
          {[
            { label: '🪫 Low', full: '🪫 Low (0–33)', val: 18 },
            { label: '✌️ Chill', full: '✌️ Chill (34–66)', val: 50 },
            { label: '🔥 Chaos', full: '🔥 Chaos (67–100)', val: 85 },
          ].map((preset) => {
            const isSelected =
              (preset.val <= 33 && value <= 33) ||
              (preset.val > 33 && preset.val <= 66 && value > 33 && value <= 66) ||
              (preset.val > 66 && value > 66);
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChange(preset.val)}
                className={`py-2.5 px-2 rounded-2xl text-xs font-extrabold border transition-all cursor-pointer backdrop-blur-md active:scale-95 ${
                  isSelected
                    ? 'bg-[#252525] text-white border-[#252525] shadow-md scale-[1.02]'
                    : 'glass-pill text-[#252525] hover:bg-white'
                }`}
              >
                <span className="sm:hidden">{preset.label}</span>
                <span className="hidden sm:inline">{preset.full}</span>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs sm:text-sm font-semibold text-[#252525]/85 italic px-2">
          “{info.tagline}”
        </p>

        {/* Subtags */}
        <div className="flex flex-wrap justify-center gap-1.5 pt-1">
          {info.subtags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectSubtag(selectedSubtag === tag ? '' : tag)}
              className={`px-3 py-1 rounded-full text-xs font-bold border backdrop-blur-md transition-all cursor-pointer active:scale-95 ${
                selectedSubtag === tag
                  ? 'bg-[#1769E8] text-white border-white shadow-xs'
                  : 'glass-pill text-[#252525]/75 hover:bg-white'
              }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export default VibeDial;
