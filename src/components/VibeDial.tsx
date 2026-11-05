import React, { useRef, useState, useEffect } from 'react';
import { VibeType, VibeConfig } from '../types';
import { sound } from '../utils/audio';
import { BatteryCharging, Coffee, Zap } from 'lucide-react';

interface VibeDialProps {
  currentVibe: VibeType;
  onChange: (vibe: VibeType) => void;
}

export const VIBE_CONFIGS: Record<VibeType, VibeConfig> = {
  'low-battery': {
    id: 'low-battery',
    label: 'Low Battery',
    angle: -45,
    tagline: 'Quiet, soft-spoken, listening mode. Social battery at 15%.',
    color: 'from-amber-500 to-orange-500',
    accentHex: '#F59E0B',
    glowClass: 'shadow-amber-500/30'
  },
  'casual-chill': {
    id: 'casual-chill',
    label: 'Casual Chill',
    angle: 0,
    tagline: 'Balanced, late-night diner conversation. Easy-going vibes.',
    color: 'from-emerald-400 to-teal-500',
    accentHex: '#10B981',
    glowClass: 'shadow-emerald-500/30'
  },
  'chaotic-energy': {
    id: 'chaotic-energy',
    label: 'Chaotic Energy',
    angle: 45,
    tagline: 'Unhinged, fast-paced debates, loud laughs, 3 AM hyperfixation.',
    color: 'from-rose-500 to-purple-600',
    accentHex: '#FF3366',
    glowClass: 'shadow-rose-500/40'
  }
};

export const VibeDial: React.FC<VibeDialProps> = ({ currentVibe, onChange }) => {
  const dialRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const activeConfig = VIBE_CONFIGS[currentVibe];

  const selectVibe = (vibe: VibeType) => {
    if (vibe !== currentVibe) {
      sound.playDialClick();
      onChange(vibe);
    }
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    setIsDragging(true);
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging || !dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const dx = e.clientX - centerX;
    const dy = e.clientY - centerY;
    const rawDeg = (Math.atan2(dy, dx) * 180) / Math.PI;

    // Map -90 to +90 to the 3 detents
    if (rawDeg < -20) {
      selectVibe('low-battery');
    } else if (rawDeg > 20) {
      selectVibe('chaotic-energy');
    } else {
      selectVibe('casual-chill');
    }
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    setIsDragging(false);
    try {
      (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    } catch {}
  };

  // Keyboard navigation (ArrowLeft / ArrowRight)
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      if (currentVibe === 'chaotic-energy') selectVibe('casual-chill');
      else if (currentVibe === 'casual-chill') selectVibe('low-battery');
    } else if (e.key === 'ArrowRight') {
      if (currentVibe === 'low-battery') selectVibe('casual-chill');
      else if (currentVibe === 'casual-chill') selectVibe('chaotic-energy');
    }
  };

  return (
    <div className="flex flex-col items-center select-none">
      
      {/* Detent Labels & Badges Above Dial */}
      <div className="grid grid-cols-3 gap-2 w-full max-w-md mb-4 text-center">
        
        {/* Low Battery Detent */}
        <button
          onClick={() => selectVibe('low-battery')}
          className={`px-3 py-2 rounded-2xl border transition-all duration-300 flex flex-col items-center ${
            currentVibe === 'low-battery'
              ? 'bg-amber-500/15 border-amber-500/60 shadow-lg shadow-amber-500/20 text-amber-300'
              : 'bg-slate-900/40 border-slate-800/80 text-slate-500 hover:text-slate-300'
          }`}
        >
          <BatteryCharging className="w-4 h-4 mb-1" />
          <span className="text-xs font-mono font-bold tracking-tight">Low Battery</span>
          <span className="text-[10px] text-slate-400 opacity-80">15% Energy</span>
        </button>

        {/* Casual Chill Detent */}
        <button
          onClick={() => selectVibe('casual-chill')}
          className={`px-3 py-2 rounded-2xl border transition-all duration-300 flex flex-col items-center ${
            currentVibe === 'casual-chill'
              ? 'bg-emerald-500/15 border-emerald-500/60 shadow-lg shadow-emerald-500/20 text-emerald-300'
              : 'bg-slate-900/40 border-slate-800/80 text-slate-500 hover:text-slate-300'
          }`}
        >
          <Coffee className="w-4 h-4 mb-1" />
          <span className="text-xs font-mono font-bold tracking-tight">Casual Chill</span>
          <span className="text-[10px] text-slate-400 opacity-80">Diner Mode</span>
        </button>

        {/* Chaotic Energy Detent */}
        <button
          onClick={() => selectVibe('chaotic-energy')}
          className={`px-3 py-2 rounded-2xl border transition-all duration-300 flex flex-col items-center ${
            currentVibe === 'chaotic-energy'
              ? 'bg-rose-500/15 border-rose-500/60 shadow-lg shadow-rose-500/20 text-rose-300'
              : 'bg-slate-900/40 border-slate-800/80 text-slate-500 hover:text-slate-300'
          }`}
        >
          <Zap className="w-4 h-4 mb-1" />
          <span className="text-xs font-mono font-bold tracking-tight">Chaotic</span>
          <span className="text-[10px] text-slate-400 opacity-80">Hyperfixated</span>
        </button>
      </div>

      {/* SKEUOMORPHIC PHYSICAL ROTARY DIAL */}
      <div 
        ref={dialRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="relative w-56 h-56 sm:w-64 sm:h-64 rounded-full flex items-center justify-center cursor-grab active:cursor-grabbing focus:outline-none focus:ring-4 focus:ring-rose-500/20 transition-transform active:scale-[0.99] touch-none"
      >
        {/* Outer Circular Track with Tick Notches */}
        <div className="absolute inset-0 rounded-full dial-track border border-slate-800 flex items-center justify-center p-3">
          
          {/* Tick marks around perimeter */}
          {Array.from({ length: 24 }).map((_, i) => {
            const rot = i * 15 - 90;
            const isDetent = rot === -45 || rot === 0 || rot === 45;
            return (
              <div 
                key={i}
                className="absolute w-full h-full pointer-events-none flex justify-center"
                style={{ transform: `rotate(${rot}deg)` }}
              >
                <div 
                  className={`w-0.5 rounded-full transition-colors ${
                    isDetent 
                      ? 'h-3.5 bg-slate-300 font-bold' 
                      : 'h-2 bg-slate-700/60'
                  }`}
                />
              </div>
            );
          })}

          {/* LED Detent Light indicators */}
          <div 
            className={`absolute top-2 left-10 w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              currentVibe === 'low-battery' ? 'bg-amber-400 shadow-[0_0_12px_#F59E0B]' : 'bg-slate-800'
            }`} 
          />
          <div 
            className={`absolute top-1 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              currentVibe === 'casual-chill' ? 'bg-emerald-400 shadow-[0_0_12px_#10B981]' : 'bg-slate-800'
            }`} 
          />
          <div 
            className={`absolute top-2 right-10 w-2.5 h-2.5 rounded-full transition-all duration-300 ${
              currentVibe === 'chaotic-energy' ? 'bg-rose-400 shadow-[0_0_12px_#FF3366]' : 'bg-slate-800'
            }`} 
          />
        </div>

        {/* The Heavy Brushed Knurled Knob that Rotates */}
        <div 
          className="relative w-40 h-40 sm:w-44 sm:h-44 rounded-full dial-knob border border-slate-700 flex items-center justify-center transition-transform duration-300 cubic-bezier(0.34, 1.56, 0.64, 1)"
          style={{ transform: `rotate(${activeConfig.angle}deg)` }}
        >
          {/* Knurling Texture Ring */}
          <div className="absolute inset-1.5 rounded-full border border-dashed border-slate-600/40 pointer-events-none"></div>

          {/* Glowing Rotary Laser Indicator Needle */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-2 h-7 rounded-full bg-white shadow-[0_0_10px_#ffffff] transition-all">
            <div 
              className="w-full h-full rounded-full" 
              style={{ backgroundColor: activeConfig.accentHex }}
            />
          </div>

          {/* Center Cap with subtle brand logo */}
          <div className="w-16 h-16 rounded-full bg-[#0a0d14] border border-slate-700 shadow-inner flex items-center justify-center">
            <span className="font-mono text-[10px] uppercase font-bold text-slate-400 tracking-wider">
              VIBE
            </span>
          </div>
        </div>

      </div>

      {/* Dynamic Vibe Description Bar */}
      <div className="mt-5 text-center max-w-sm px-4">
        <p className="text-xs text-slate-400 font-mono">
          <span className="text-white font-semibold">Frequency Locked:</span> {activeConfig.tagline}
        </p>
      </div>

    </div>
  );
};

