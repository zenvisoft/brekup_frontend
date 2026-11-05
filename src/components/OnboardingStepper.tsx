import React from 'react';
import { Ticket, Smartphone, Shield, Sparkles } from 'lucide-react';
import { AppScreen } from '../types';
import { sound } from '../utils/audio';

interface OnboardingStepperProps {
  currentScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
}

export const OnboardingStepper: React.FC<OnboardingStepperProps> = ({
  currentScreen,
  onNavigate
}) => {
  const steps: { id: AppScreen; num: string; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'invite', num: '01', label: 'Invite', icon: Ticket },
    { id: 'verify-phone', num: '02', label: 'Phone', icon: Smartphone },
    { id: 'safety-check', num: '03', label: 'Safety', icon: Shield },
    { id: 'lounge', num: '04', label: 'Vibe', icon: Sparkles },
  ];

  const handleStepClick = (stepId: AppScreen) => {
    sound.playDialClick();
    onNavigate(stepId);
  };

  return (
    <div className="w-full max-w-xl mx-auto py-2 sm:py-3 select-none">
      <div className="relative flex items-center justify-between">
        
        {/* Subtle Horizontal Connecting Line */}
        <div className="absolute top-4 sm:top-5 left-6 right-6 h-[1.5px] bg-[#E5E0D5] z-0" />

        {steps.map((step) => {
          const Icon = step.icon;
          const isCurrent = step.id === currentScreen;

          return (
            <button
              key={step.id}
              onClick={() => handleStepClick(step.id)}
              className="relative z-10 flex flex-col items-center group cursor-pointer focus:outline-none transition-all active:scale-95"
            >
              {/* Squircle Node */}
              <div
                className={`w-9 h-9 sm:w-10 sm:h-10 rounded-xl flex items-center justify-center transition-all ${
                  isCurrent
                    ? 'bg-[#141413] text-white shadow-md shadow-stone-900/20 scale-105'
                    : 'bg-white border border-[#E5E0D5] text-[#78716C] group-hover:border-[#141413] group-hover:text-[#141413] shadow-xs'
                }`}
              >
                <Icon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </div>

              {/* Step Label */}
              <div className="mt-1.5 flex items-center gap-1 text-[11px] sm:text-xs">
                <span
                  className={`font-mono font-bold transition-colors ${
                    isCurrent ? 'text-[#141413]' : 'text-[#78716C] group-hover:text-[#141413]'
                  }`}
                >
                  {step.num}
                </span>
                <span
                  className={`transition-colors font-medium ${
                    isCurrent ? 'text-[#141413] font-bold' : 'text-[#78716C] group-hover:text-[#141413]'
                  }`}
                >
                  {step.label}
                </span>
              </div>
            </button>
          );
        })}

      </div>
    </div>
  );
};
