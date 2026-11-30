/**
 * DEV-ONLY panel: pick what the mocked backend returns and jump to any screen,
 * so every branch of the onboarding flow can be reviewed without a backend.
 * Not rendered in production builds.
 */
import React, { useState } from 'react';
import { Settings2, X } from 'lucide-react';
import type { OnboardingStep } from '../types';
import { getMockScenario, MockScenario, setMockScenario } from '../../../services/onboarding/mockScenario';

const IS_DEV = Boolean((import.meta as unknown as { env?: { DEV?: boolean } }).env?.DEV);

const STEPS: { id: OnboardingStep; label: string }[] = [
  { id: 'splash', label: 'S1 Splash' },
  { id: 'get-started', label: 'Step 1 Get started (S2–S4)' },
  { id: 'basic-profile', label: 'S5 Basic profile' },
  { id: 'selfie-liveness', label: 'S6 Selfie + liveness' },
  { id: 'link-public-profile', label: 'S7 Public profile' },
  { id: 'review-submit', label: 'S8 Review & submit' },
  { id: 'under-review', label: 'Under review (queue)' },
  { id: 'human-review', label: 'Human review' },
  { id: 'id-verification', label: 'ID verification' },
  { id: 'waitlist', label: 'S9 Waitlist' },
  { id: 'rejected', label: 'S10 Rejected' },
  { id: 'welcome', label: 'S11 Welcome' },
  { id: 'community-rules', label: 'S12 Community rules' },
  { id: 'vibe-dial-tutorial', label: 'S13 Vibe dial tutorial' },
  { id: 'blocked-underage', label: 'Blocked · under 18' },
  { id: 'blocked', label: 'Blocked · banned / duplicate' },
  { id: 'existing-account', label: 'Existing account' },
];

const OPTIONS: { key: keyof MockScenario; label: string; values: string[] }[] = [
  { key: 'invite', label: 'Invite code', values: ['valid', 'invalid', 'used', 'expired'] },
  { key: 'identity', label: 'Identity check', values: ['new', 'existing-member', 'banned-device'] },
  { key: 'providerDob', label: 'Google birthday', values: ['shared', 'not-shared'] },
  { key: 'liveness', label: 'Liveness', values: ['pass', 'retry', 'duplicate-face'] },
  { key: 'decision', label: 'Scoring decision', values: ['approved', 'waitlisted', 'rejected', 'id-required', 'human-review'] },
];

export const DevScenarioPanel: React.FC<{ currentStep: OnboardingStep; onJump: (s: OnboardingStep) => void }> = ({
  currentStep,
  onJump,
}) => {
  const [open, setOpen] = useState(false);
  const [scenario, setScenario] = useState(getMockScenario());
  if (!IS_DEV) return null;

  const set = (k: keyof MockScenario, v: string) => setScenario(setMockScenario({ [k]: v } as Partial<MockScenario>));

  return (
    <div className="fixed bottom-4 right-4 z-50 font-mono text-xs">
      {open ? (
        <div className="w-72 rounded-2xl border border-brk-amber-700 bg-brk-neutral-900 p-4 text-brk-text-cream shadow-2xl">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-bold uppercase tracking-widest text-brk-amber-400">Dev · mock backend</span>
            <button onClick={() => setOpen(false)} aria-label="Close dev panel" className="text-brk-text-smoke hover:text-brk-text-cream">
              <X size={16} />
            </button>
          </div>
          <label className="mb-3 flex flex-col gap-1">
            <span className="text-brk-text-smoke">Jump to screen</span>
            <select
              value={currentStep}
              onChange={(e) => onJump(e.target.value as OnboardingStep)}
              className="rounded-lg border border-brk-line-chrome bg-brk-bg-ink p-2"
            >
              {STEPS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
          {OPTIONS.map((o) => (
            <label key={o.key} className="mb-2 flex items-center justify-between gap-2">
              <span className="text-brk-text-smoke">{o.label}</span>
              <select
                value={scenario[o.key] as string}
                onChange={(e) => set(o.key, e.target.value)}
                className="rounded-lg border border-brk-line-chrome bg-brk-bg-ink p-1.5"
              >
                {o.values.map((v) => (
                  <option key={v}>{v}</option>
                ))}
              </select>
            </label>
          ))}
          <p className="mt-3 text-[10px] leading-relaxed text-brk-text-ash">OTP 000000 = wrong code. Hidden in production builds.</p>
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full border border-brk-amber-700 bg-brk-neutral-900 px-3 py-2 text-brk-amber-400 shadow-xl"
        >
          <Settings2 size={14} /> DEV
        </button>
      )}
    </div>
  );
};
