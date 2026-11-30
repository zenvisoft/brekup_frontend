/** S6 · Live Selfie + Liveness Check (+ "Fail, retry" loop) */
import React from 'react';
import { AlertCircle, Camera, CheckCircle2, Lock } from 'lucide-react';
import { Banner, BottomActions, Button, ScreenTitle, StepHeader } from '../components/ui';

export type LivenessPhase = 'intro' | 'capturing' | 'checking' | 'retry' | 'passed';

export interface SelfieLivenessScreenProps {
  phase: LivenessPhase;
  /** Current on-screen challenge while capturing, e.g. "Turn your head left". */
  challenge?: string;
  onStart: () => void;
  onBack: () => void;
  step: number;
  totalSteps: number;
}

export const SelfieLivenessScreen: React.FC<SelfieLivenessScreenProps> = ({
  phase,
  challenge,
  onStart,
  onBack,
  step,
  totalSteps,
}) => {
  const busy = phase === 'capturing' || phase === 'checking';
  const ring =
    phase === 'retry'
      ? 'border-brk-cherry-500'
      : phase === 'passed'
      ? 'border-brk-lime-300'
      : busy
      ? 'border-brk-cobalt-400 animate-pulse'
      : 'border-brk-line-chrome';

  return (
    <>
      <StepHeader onBack={busy ? undefined : onBack} step={step} totalSteps={totalSteps} />
      <ScreenTitle
        eyebrow="Live selfie"
        title="Quick face check"
        subtitle="Confirms you're a real person and haven't been banned before. Your selfie is never shown to matches."
      />

      {/* Camera viewport. TODO(backend): replace with the liveness SDK's camera component. */}
      <div className="relative mx-auto aspect-[3/4] h-[min(36dvh,22rem)] overflow-hidden rounded-[2.5rem] bg-brk-bg-booth">
        <div className={`absolute inset-6 rounded-[50%] border-[3px] border-dashed transition-colors ${ring}`} />
        <div className="absolute inset-0 grid place-items-center text-brk-text-ash">
          {phase === 'passed' ? (
            <CheckCircle2 size={56} className="text-brk-lime-300" />
          ) : (
            <Camera size={40} aria-hidden="true" />
          )}
        </div>
        {(phase === 'capturing' || phase === 'checking') && (
          <div className="absolute inset-x-0 bottom-0 bg-brk-bg-vinyl p-4 text-center font-display text-sm font-bold" aria-live="polite">
            {phase === 'capturing' ? challenge ?? 'Look straight at the camera' : 'Checking…'}
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-col gap-3">
        {phase === 'retry' && (
          <Banner tone="error" icon={<AlertCircle size={18} />}>
            We couldn't confirm that one. Find good light, remove sunglasses or masks, and keep your face inside the oval.
          </Banner>
        )}
        {phase === 'intro' && (
          <ul className="flex flex-col gap-2 text-sm text-brk-text-smoke">
            <li>• Good light, face fully visible</li>
            <li>• Follow the on-screen prompts</li>
            <li>• Takes about 10 seconds</li>
          </ul>
        )}
      </div>

      <BottomActions>
        <p className="flex items-center justify-center gap-1.5 text-xs text-brk-text-ash">
          <Lock size={12} /> Encrypted and only used for verification.
        </p>
        <Button onClick={onStart} loading={busy} disabled={busy || phase === 'passed'}>
          {phase === 'retry' ? 'Try again' : busy ? 'Hold still' : 'Start camera'}
        </Button>
      </BottomActions>
    </>
  );
};
