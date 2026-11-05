import React from 'react';
import { MoodType } from '../types';
import { sound } from '../utils/audio';
import { Flame, Meh, MessageSquareDashed, Laugh, Moon, Gamepad2, Crown } from 'lucide-react';

interface MoodSelectorProps {
  currentMood: MoodType;
  onChange: (mood: MoodType) => void;
}

interface MoodOption {
  id: MoodType;
  label: string;
  icon: React.ReactNode;
  subtitle: string;
  isPremium?: boolean;
}

export const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'hyped',
    label: 'Hyped',
    icon: <Flame className="w-4 h-4 text-orange-400" />,
    subtitle: 'High spirits & win celebrations'
  },
  {
    id: 'bored',
    label: 'Bored',
    icon: <Meh className="w-4 h-4 text-cyan-400" />,
    subtitle: 'Save me from doomscrolling'
  },
  {
    id: 'vent',
    label: 'Need to Vent',
    icon: <MessageSquareDashed className="w-4 h-4 text-rose-400" />,
    subtitle: 'Safe, anonymous catharsis'
  },
  {
    id: 'memes',
    label: 'Send Memes',
    icon: <Laugh className="w-4 h-4 text-amber-400" />,
    subtitle: 'Laughter only, zero seriousness'
  },
  // Premium Moods preview (PRD Section 4.1 & 7)
  {
    id: 'late-night',
    label: 'Late Night Thoughts',
    icon: <Moon className="w-4 h-4 text-purple-300" />,
    subtitle: 'Existential 3 AM theories',
    isPremium: true
  },
  {
    id: 'gaming',
    label: 'Gaming Duo Search',
    icon: <Gamepad2 className="w-4 h-4 text-emerald-400" />,
    subtitle: 'Find coop party squadmate',
    isPremium: true
  }
];

export const MoodSelector: React.FC<MoodSelectorProps> = ({ currentMood, onChange }) => {
  const handleSelect = (option: MoodOption) => {
    sound.playDialClick();
    onChange(option.id);
  };

  return (
    <div className="w-full max-w-xl mx-auto">
      <div className="flex items-center justify-between mb-3 px-1">
        <label className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-400">
          Step 2: Select Intent (Mood Chip)
        </label>
        <span className="text-[11px] text-slate-500 font-mono">
          Matching Key: Vibe + Mood
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
        {MOOD_OPTIONS.map((opt) => {
          const isSelected = currentMood === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => handleSelect(opt)}
              className={`p-3 rounded-2xl border text-left transition-all duration-200 relative group overflow-hidden ${
                isSelected
                  ? 'bg-rose-500/15 border-rose-500/80 shadow-lg shadow-rose-500/20 ring-1 ring-rose-500/50'
                  : 'bg-slate-900/60 border-slate-800/80 hover:border-slate-700 hover:bg-slate-800/50'
              }`}
            >
              {opt.isPremium && (
                <div className="absolute top-2 right-2 flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-[9px] font-mono text-amber-300 font-bold">
                  <Crown className="w-2.5 h-2.5 text-amber-400" />
                  <span>VIP</span>
                </div>
              )}

              <div className="flex items-center gap-2 mb-1.5">
                <div className={`p-1.5 rounded-xl ${isSelected ? 'bg-rose-500/20' : 'bg-slate-800/80'}`}>
                  {opt.icon}
                </div>
                <span className={`text-xs font-semibold ${isSelected ? 'text-white' : 'text-slate-300'}`}>
                  {opt.label}
                </span>
              </div>

              <p className="text-[10px] text-slate-500 line-clamp-1">
                {opt.subtitle}
              </p>

              {isSelected && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-rose-500"></div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

