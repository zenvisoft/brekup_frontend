import React from 'react';
import { Coffee, Moon, Zap, Shuffle, Check, Shield } from 'lucide-react';
import { VibeMode } from '../types';
import { sound } from '../utils/audio';
import { OnboardingStepper } from './OnboardingStepper';

interface ScreenLoungeProps {
  onStartMatching: () => void;
  selectedVibe: VibeMode;
  onVibeChange: (vibe: VibeMode) => void;
  autoBlur: boolean;
  onToggleAutoBlur: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const ScreenLounge: React.FC<ScreenLoungeProps> = ({
  onStartMatching,
  selectedVibe,
  onVibeChange,
  autoBlur,
  onToggleAutoBlur,
  onNavigateTab
}) => {
  const vibes: {
    id: VibeMode;
    label: string;
    tagline: string;
    desc: string;
    icon: React.FC<{ className?: string }>;
    accentBg: string;
    accentColor: string;
  }[] = [
    {
      id: 'low-battery',
      label: 'Low Battery',
      tagline: 'Quiet listening',
      desc: 'Social battery at 15%. Slow-paced, gentle conversation.',
      icon: Moon,
      accentBg: '#F5F3FF',
      accentColor: '#7C3AED'
    },
    {
      id: 'casual-chill',
      label: 'Casual Chill',
      tagline: 'Easy laughs',
      desc: 'Zero agenda. Low-stakes takes, warm company.',
      icon: Coffee,
      accentBg: '#EDF7F2',
      accentColor: '#0E6245'
    },
    {
      id: 'chaotic-energy',
      label: 'Chaotic Energy',
      tagline: 'Unhinged debates',
      desc: '3 AM hyperfixation. Fast hot takes, zero filter.',
      icon: Zap,
      accentBg: '#FFF1F2',
      accentColor: '#E11D48'
    }
  ];

  const handleSelectVibe = (vibe: VibeMode) => {
    sound.playDialClick();
    onVibeChange(vibe);
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-2 sm:py-6 animate-fade-in select-none space-y-6 sm:space-y-8">
      
      {/* 1. TOP ONBOARDING STEPPER */}
      <OnboardingStepper
        currentScreen="lounge"
        onNavigate={(s) => onNavigateTab && onNavigateTab(s)}
      />

      {/* 2. TOP STATUS BAR */}
      <div className="flex items-center justify-between text-xs">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded-full bg-[#EAE5DC] text-[#44403C] text-[10px] font-bold font-mono">
            ⚡ LIVE DINER
          </span>
          <span className="text-[#78716C] font-mono text-[11px]">
            Table 04 · 128 Strangers Seated
          </span>
        </div>
        <div className="text-[#78716C] text-xs">
          Welcome, <strong className="text-[#141413]">Alex</strong>
        </div>
      </div>

      {/* 3. HEADLINE */}
      <div className="space-y-1 text-center sm:text-left">
        <h1 className="fluid-h1 font-display font-extrabold text-[#141413] tracking-tight leading-tight">
          Find your table.
        </h1>
        <p className="text-[#57534E] text-xs sm:text-sm max-w-lg">
          Pick your conversation frequency. We will match you face-to-face for exactly 180 seconds.
        </p>
      </div>

      {/* 4. 3 CLEAN VIBE CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
        {vibes.map((v) => {
          const Icon = v.icon;
          const isSelected = selectedVibe === v.id;

          return (
            <div
              key={v.id}
              onClick={() => handleSelectVibe(v.id)}
              className={`p-4 sm:p-5 rounded-2xl cursor-pointer transition-all border text-left flex flex-col justify-between gap-3 shadow-xs ${
                isSelected
                  ? 'bg-white border-[#141413] ring-2 ring-[#141413]/10 shadow-md scale-[1.01]'
                  : 'bg-white/80 border-[#E5E0D5] hover:border-stone-300 hover:bg-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <div 
                  className="w-10 h-10 rounded-xl flex items-center justify-center border"
                  style={{ backgroundColor: v.accentBg, color: v.accentColor, borderColor: `${v.accentColor}30` }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                {isSelected && (
                  <span className="flex items-center gap-1 text-[10px] font-mono font-bold text-[#0E6245] bg-[#EDF7F2] border border-[#10B981]/30 px-2 py-0.5 rounded-full">
                    <Check className="w-3 h-3" /> TUNED
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-display font-bold text-sm sm:text-base text-[#141413]">
                  {v.label}
                </h3>
                <span className="text-[11px] font-medium text-[#78716C] block mt-0.5">
                  {v.tagline}
                </span>
                <p className="text-[11px] text-[#57534E] mt-1 leading-relaxed">
                  {v.desc}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* 5. PRIMARY BUTTON */}
      <div className="pt-2 max-w-md mx-auto sm:mx-0">
        <button
          onClick={() => {
            sound.playMutualSpark();
            onStartMatching();
          }}
          className="diner-btn-primary w-full py-4 px-6 flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer group active:scale-[0.99]"
        >
          <Shuffle className="w-4 h-4 group-hover:rotate-180 transition-transform duration-500 stroke-[2.5]" />
          <span>Start Matching</span>
        </button>
        <p className="text-[11px] text-[#78716C] font-mono text-center sm:text-left mt-2">
          Estimated wait: 12 seconds · Strictly platonic
        </p>
      </div>

      {/* 6. PRIVACY FOOTER */}
      <div className="pt-3 border-t border-[#E5E0D5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#57534E]">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-[#0E6245]" />
          <span>Face blur active for first 10 seconds of call</span>
        </div>
        <button
          onClick={() => {
            sound.playDialClick();
            onToggleAutoBlur();
          }}
          className="text-xs text-[#141413] font-bold hover:underline cursor-pointer"
        >
          {autoBlur ? 'Auto-blur: ON' : 'Auto-blur: OFF'}
        </button>
      </div>

    </div>
  );
};
