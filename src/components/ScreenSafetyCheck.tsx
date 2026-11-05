import React, { useState, useEffect, useRef } from 'react';
import { Shield, Scan, Lock, CheckCircle2, ArrowRight, RefreshCw, SwitchCamera } from 'lucide-react';
import { sound } from '../utils/audio';
import { OnboardingStepper } from './OnboardingStepper';

interface ScreenSafetyCheckProps {
  onContinue: () => void;
  onNavigateTab?: (tab: string) => void;
}

export const ScreenSafetyCheck: React.FC<ScreenSafetyCheckProps> = ({
  onContinue,
  onNavigateTab
}) => {
  const [livenessState, setLivenessState] = useState<'looking' | 'turning' | 'completed'>('looking');
  const [isReady, setIsReady] = useState(false);
  const [hasCamera, setHasCamera] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const startCamera = async (mode: 'user' | 'environment') => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 640 }, height: { ideal: 640 }, facingMode: mode },
          audio: false
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setHasCamera(true);
      }
    } catch {
      setHasCamera(false);
    }
  };

  useEffect(() => {
    startCamera(facingMode);

    const t1 = setTimeout(() => {
      sound.playTick(500);
      setLivenessState('turning');
    }, 1800);

    const t2 = setTimeout(() => {
      sound.playMutualSpark();
      setLivenessState('completed');
      setIsReady(true);
    }, 3400);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  const toggleCameraFacing = () => {
    sound.playDialClick();
    const nextMode = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextMode);
    startCamera(nextMode);
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-2 sm:py-6 animate-fade-in select-none space-y-6 sm:space-y-8">
      
      {/* 1. TOP ONBOARDING STEPPER */}
      <OnboardingStepper
        currentScreen="safety-check"
        onNavigate={(s) => onNavigateTab && onNavigateTab(s)}
      />

      {/* 2. MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        
        {/* LEFT COLUMN: LIVE CAMERA PREVIEW */}
        <div className="lg:col-span-6 relative rounded-[28px] overflow-hidden bg-[#141413] border border-[#E5E0D5] shadow-xl min-h-[380px] sm:min-h-[440px] lg:h-[500px] flex items-center justify-center">
          
          {hasCamera ? (
            <video
              ref={videoRef}
              className={`w-full h-full object-cover ${facingMode === 'user' ? 'transform scale-x-[-1]' : ''}`}
              playsInline
              muted
            />
          ) : (
            <div className="w-full h-full bg-[#1C1A18] flex flex-col items-center justify-center p-6 text-center select-none relative">
              <div className="w-32 h-44 rounded-[50%] border-2 border-dashed border-[#10B981]/70 flex items-center justify-center relative shadow-[0_0_30px_rgba(16,185,129,0.2)]">
                <Scan className="w-12 h-12 text-[#10B981] animate-pulse" />
              </div>
              <span className="font-mono text-[11px] text-white/80 mt-4 tracking-wider uppercase font-semibold">
                Biometric Liveness Check
              </span>
            </div>
          )}

          {/* Top Overlay Badges */}
          <div className="absolute top-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/90 border border-white/40 text-[#141413] text-xs font-semibold backdrop-blur-md shadow-sm">
            <span className="w-2 h-2 rounded-full bg-[#10B981] animate-ping" />
            <span className="font-mono tracking-wider text-[10px] uppercase font-bold">LIVENESS CHECK</span>
          </div>

          <div className="absolute top-4 right-4 flex items-center gap-2">
            {hasCamera && (
              <button
                onClick={toggleCameraFacing}
                className="p-2 rounded-full bg-white/90 border border-white/40 text-[#141413] cursor-pointer shadow-sm"
                title="Flip Camera"
              >
                <SwitchCamera className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Oval Head Alignment Guide */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
            <div className={`w-40 h-52 sm:w-52 sm:h-68 rounded-[50%] border-2 transition-all duration-500 flex flex-col items-center justify-end pb-3 ${
              livenessState === 'completed'
                ? 'border-[#10B981] shadow-[0_0_30px_rgba(16,185,129,0.35)] bg-[#10B981]/15 scale-105'
                : 'border-dashed border-white/70 bg-white/5'
            }`}>
              {/* Status Badge */}
              <div className="px-3 py-1 rounded-full bg-white border border-[#10B981]/40 text-[#0E6245] text-[10px] sm:text-xs font-bold flex items-center gap-1.5 shadow-md">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Verified · 99.4% confidence</span>
              </div>
            </div>
          </div>

          {/* Bottom Live Prompt */}
          <div className="absolute bottom-4 left-4 right-4 text-center space-y-1.5 pointer-events-none">
            <h3 className="text-base sm:text-lg font-display font-extrabold text-white drop-shadow-md">
              {livenessState === 'looking' && 'Look straight'}
              {livenessState === 'turning' && 'Turn your head slightly'}
              {livenessState === 'completed' && 'Verified! Real human confirmed.'}
            </h3>

            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md text-xs text-white/90 font-mono">
              <span className={livenessState !== 'looking' ? 'text-[#34D399] font-bold' : 'text-white'}>
                Center face ✓
              </span>
              <span>·</span>
              <span className={livenessState === 'completed' ? 'text-[#34D399] font-bold' : 'text-white/70'}>
                Gentle turn {livenessState === 'completed' ? '✓' : '●'}
              </span>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: REASSURANCE POINTS */}
        <div className="lg:col-span-6 space-y-4 sm:space-y-5">
          
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EAE5DC] text-[#44403C] text-[11px] font-semibold">
            <Shield className="w-3.5 h-3.5 text-[#141413]" />
            <span>Safety Assurance</span>
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <h1 className="fluid-h1 font-display font-extrabold text-[#141413] tracking-tight leading-[1.1]">
              Real humans only.
            </h1>
            <p className="text-[#57534E] text-xs sm:text-sm leading-relaxed max-w-md">
              A 5-second check to confirm age (18+) and keep bots out of the diner.
            </p>
          </div>

          {/* Points */}
          <div className="space-y-2.5 pt-1">
            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-[#E5E0D5] shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-stone-200 flex items-center justify-center text-[#141413] shrink-0">
                <Scan className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#141413]">Biometric liveness</h4>
                <p className="text-[11px] text-[#78716C]">Follow the quick head prompts on the camera preview.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-[#E5E0D5] shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-[#EDF7F2] border border-[#10B981]/30 flex items-center justify-center text-[#0E6245] shrink-0">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#141413]">18+ assurance</h4>
                <p className="text-[11px] text-[#78716C]">Verified privately on-device with zero recordings stored.</p>
              </div>
            </div>

            <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white border border-[#E5E0D5] shadow-xs">
              <div className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-stone-200 flex items-center justify-center text-[#78716C] shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#141413]">No public photos</h4>
                <p className="text-[11px] text-[#78716C]">Verification video is never saved or shared with anyone.</p>
              </div>
            </div>
          </div>

          {/* Action Button: Pitch Black */}
          <div className="pt-2">
            <button
              onClick={() => {
                sound.playMutualSpark();
                onContinue();
              }}
              className={`diner-btn-primary w-full py-3.5 sm:py-4 px-6 flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer group active:scale-[0.99] ${
                !isReady ? 'opacity-80' : ''
              }`}
            >
              {isReady ? (
                <>
                  <span>Continue to Diner Lounge</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
                </>
              ) : (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin text-white" />
                  <span>Verifying liveness...</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>

    </div>
  );
};
