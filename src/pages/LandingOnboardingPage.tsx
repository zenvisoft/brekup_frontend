import React from 'react';
import {
  Sparkles,
  Lock,
  ArrowRight,
  ArrowLeft,
  Camera,
  Send,
  Check,
} from 'lucide-react';
import { LandingOnboardingPageProps } from '../types';
import { StickerBadge } from '../components/common/StickerBadge';
import { HandDrawnSparkle } from '../components/common/HandDrawnSparkle';
import { PhaseTag } from '../components/common/PhaseTag';
import { InfoButton } from '../components/common/InfoButton';
import { EditorialPosterCard } from '../components/common/EditorialPosterCard';

export const LandingOnboardingPage: React.FC<LandingOnboardingPageProps> = ({
  entryStep,
  setEntryStep,
  inviteCodeInput,
  setInviteCodeInput,
  phoneInput,
  setPhoneInput,
  otpDigits,
  setOtpDigits,
  otpRefs,
  handleOtpChange,
  handleOtpKeyDown,
  is18PlusChecked,
  setIs18PlusChecked,
  consentChecked,
  setConsentChecked,
  livenessVerified,
  setLivenessVerified,
  selectedLangs,
  setSelectedLangs,
  promptAnswer,
  setPromptAnswer,
  onCompleteOnboarding,
  onNavigateRules,
  showToast,
}) => {
  const totalSteps = 4;

  return (
    <div className="relative overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 sm:pt-8 pb-36 sm:pb-28 relative z-10">
        <div className="grid lg:grid-cols-12 gap-5 lg:gap-11 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <EditorialPosterCard entryStep={entryStep} />
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                {entryStep > 1 && (
                  <button
                    type="button"
                    onClick={() => setEntryStep((s) => Math.max(1, s - 1))}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full glass-pill text-xs font-extrabold text-[#252525] hover:bg-white cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" /> Back
                  </button>
                )}
                <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-widest text-[#252525]/65">
                  STEP {entryStep} OF {totalSteps}
                </span>
              </div>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4].map((step) => (
                  <span
                    key={step}
                    className={`h-1.5 sm:h-2 rounded-full transition-all ${step === entryStep
                      ? 'w-6 sm:w-8 bg-[#1769E8] shadow-xs'
                      : step < entryStep
                        ? 'w-3 sm:w-4 bg-[#252525]'
                        : 'w-3 sm:w-4 bg-[#252525]/15'
                      }`}
                  />
                ))}
              </div>
            </div>

            <div className="mb-5">
              {entryStep === 1 && (
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#252525] uppercase leading-tight">
                  GOOD COMPANY.
                  <span className="flex items-center gap-2 font-editorial-serif italic font-normal lowercase text-[#1769E8] text-2xl sm:text-3xl mt-0.5">
                    by invitation.
                  </span>
                </h1>
              )}

              {entryStep === 2 && (
                <>
                  <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#252525] uppercase leading-tight">
                    ONE TINY CODE.
                    <span className="flex items-center gap-2 font-editorial-serif italic font-normal lowercase text-[#1769E8] text-2xl sm:text-3xl mt-0.5">
                      then you're in. <HandDrawnSparkle className="w-4 h-4 text-[#1769E8]" />
                    </span>
                  </h1>
                </>
              )}

              {entryStep === 3 && (
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#252525] uppercase leading-tight">
                  18+ & REAL FACE.
                  <span className="flex items-center gap-2 font-editorial-serif italic font-normal lowercase text-[#1769E8] text-2xl sm:text-3xl mt-0.5">
                    keep it human. <HandDrawnSparkle className="w-4 h-4 text-[#1769E8]" />
                    <InfoButton
                      title="Safety & Verification"
                      content="Quick liveness check & consent ledger. No fake profiles, no raw video stored."
                    />
                  </span>
                </h1>
              )}

              {entryStep === 4 && (
                <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#252525] uppercase leading-tight">
                  VIBE CHECK.
                  <span className="flex items-center gap-2 font-editorial-serif italic font-normal lowercase text-[#1769E8] text-2xl sm:text-3xl mt-0.5">
                    almost ready. <HandDrawnSparkle className="w-4 h-4 text-[#1769E8]" />
                    <InfoButton
                      title="Launch Setup"
                      content="Pick your launch languages and drop one fun conversation starter for manual review."
                    />
                  </span>
                </h1>
              )}
            </div>

            <div className="relative glass-surface rounded-[28px] sm:rounded-[34px] p-5 sm:p-7 shadow-xl">
              <div className="absolute -top-3 right-4 sm:right-6">
                <StickerBadge
                  bg={
                    entryStep === 1
                      ? '#FF873D'
                      : entryStep === 2
                        ? '#E5F52D'
                        : entryStep === 3
                          ? '#1769E8'
                          : '#FF5C55'
                  }
                  color={entryStep === 3 || entryStep === 4 ? '#FFFFFF' : '#252525'}
                  rotate={2}
                >
                  {entryStep === 1 && 'TAKES 30 SEC'}
                  {entryStep === 2 && 'CHECK YOUR SMS'}
                  {entryStep === 3 && '18+ VERIFIED'}
                  {entryStep === 4 && 'PHASE 1 VETTING'}
                </StickerBadge>
              </div>

              {entryStep === 1 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-extrabold text-[#252525] mb-1.5">
                      Invite code
                    </label>
                    <input
                      type="text"
                      value={inviteCodeInput}
                      onChange={(e) => setInviteCodeInput(e.target.value.toUpperCase())}
                      placeholder="LATE-NIGHT-24"
                      className="w-full px-4 py-3.5 rounded-2xl glass-input font-extrabold text-base tracking-wider text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#1769E8]"
                    />
                    <div className="mt-1.5 text-right text-xs font-semibold text-[#252525]/70">
                      No code?{' '}
                      <button
                        type="button"
                        onClick={() => {
                          setInviteCodeInput('');
                          setEntryStep(2);
                          showToast('Waitlist path selected — verify phone first.');
                        }}
                        className="text-[#1769E8] font-extrabold underline cursor-pointer"
                      >
                        Join the waitlist
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#252525] mb-1.5">
                      Phone number
                    </label>
                    <input
                      type="tel"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="w-full px-4 py-3.5 rounded-2xl glass-input font-extrabold text-base text-[#252525] focus:outline-none focus:ring-2 focus:ring-[#1769E8]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => setEntryStep(2)}
                    className="w-full py-4 rounded-full shiny-primary-btn text-white font-extrabold text-base hover:brightness-110 hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Send my code <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="relative flex items-center justify-center py-1">
                    <div className="border-t border-[#252525]/12 w-full" />
                    <span className="px-3 text-xs font-semibold text-[#252525]/50">or</span>
                    <div className="border-t border-[#252525]/12 w-full" />
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setEntryStep(3);
                      showToast('Google OAuth verified — complete 18+ liveness check.');
                    }}
                    className="w-full py-3.5 rounded-full shiny-pill-btn text-[#252525] font-extrabold text-sm hover:brightness-105 transition-all flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>
                </div>
              )}

              {entryStep === 2 && (
                <div className="space-y-4">
                  <label className="block text-xs font-extrabold text-[#252525]">Enter code</label>
                  <div className="grid grid-cols-6 gap-1.5 sm:gap-3">
                    {otpDigits.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => (otpRefs.current[idx] = el)}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className={`h-12 sm:h-14 text-center font-display text-lg sm:text-2xl font-extrabold rounded-xl sm:rounded-2xl border backdrop-blur-xl transition-all focus:outline-none ${digit
                          ? 'bg-white/75 border-white shadow-[0_8px_20px_-6px_rgba(37,37,37,0.18)]'
                          : 'bg-white/40 border-[#1769E8]/60 ring-2 ring-[#1769E8]/25'
                          }`}
                      />
                    ))}
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-[#252525]/70">
                    <span>Didn't get it? Resend in 0:24</span>
                    <span className="inline-flex items-center gap-1">
                      Wrong number?{' '}
                      <button
                        type="button"
                        onClick={() => setEntryStep(1)}
                        className="text-[#1769E8] underline font-bold cursor-pointer hover:text-[#1769E8]/80 transition-colors"
                      >
                        Edit
                      </button>
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setEntryStep(3)}
                    className="w-full py-4 rounded-full shiny-primary-btn text-white font-extrabold text-base hover:brightness-110 hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Verify & continue <ArrowRight className="w-4 h-4" />
                  </button>

                  <div className="p-3.5 rounded-2xl bg-white/45 backdrop-blur-md border border-white/85 flex items-center gap-2.5 text-xs font-semibold text-[#252525]/80">
                    <Lock className="w-4 h-4 shrink-0 text-[#1769E8]" />
                    <span>Your number stays private. We only use it to keep Brekup.com safe.</span>
                  </div>
                </div>
              )}

              {entryStep === 3 && (
                <div className="space-y-4">
                  <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/48 backdrop-blur-md border border-white/85 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={is18PlusChecked}
                      onChange={(e) => setIs18PlusChecked(e.target.checked)}
                      className="mt-0.5 w-5 h-5 accent-[#1769E8]"
                    />
                    <span className="text-xs sm:text-sm font-bold text-[#252525]">
                      I confirm I am 18+ years old and agree to strictly platonic, respectful conversations.
                    </span>
                  </label>

                  <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white/48 backdrop-blur-md border border-white/85 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consentChecked}
                      onChange={(e) => setConsentChecked(e.target.checked)}
                      className="mt-0.5 w-5 h-5 accent-[#1769E8]"
                    />
                    <span className="text-xs sm:text-sm font-bold text-[#252525]">
                      I accept the Safety & Consent Ledger (on-device safety checks, blurred evidence only upon report).
                    </span>
                  </label>

                  <div className="p-4 rounded-2xl border border-white/85 bg-white/45 backdrop-blur-md flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-white/80 border border-white shadow-xs flex items-center justify-center shrink-0">
                        <Camera className="w-5 h-5 text-[#1769E8]" />
                      </div>
                      <div>
                        <span className="block text-sm font-extrabold text-[#252525]">
                          Live Selfie Liveness
                        </span>
                        <span className="block text-xs font-semibold text-[#252525]/70">
                          {livenessVerified ? 'Verified! Never shown publicly.' : '1-second blink check'}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setLivenessVerified(true);
                        showToast('Liveness verified! 100% real human.');
                      }}
                      className={`px-4 py-2 rounded-full text-xs font-extrabold border border-white shadow-xs cursor-pointer ${livenessVerified ? 'bg-[#252525] text-white' : 'bg-[#1769E8] text-white'
                        }`}
                    >
                      {livenessVerified ? 'Verified ✓' : 'Verify Now'}
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={!is18PlusChecked || !consentChecked}
                    onClick={() => setEntryStep(4)}
                    className="w-full py-4 rounded-full shiny-primary-btn disabled:opacity-40 text-white font-extrabold text-base transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Continue to Vibe Check <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}

              {entryStep === 4 && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-extrabold text-[#252525] mb-1.5">
                      Launch Languages (Phase 1)
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      {['English', 'Hindi'].map((lang) => {
                        const active = selectedLangs.includes(lang);
                        return (
                          <button
                            key={lang}
                            type="button"
                            onClick={() =>
                              setSelectedLangs((prev) =>
                                prev.includes(lang)
                                  ? prev.length > 1
                                    ? prev.filter((l) => l !== lang)
                                    : prev
                                  : [...prev, lang]
                              )
                            }
                            className={`py-3 rounded-2xl font-extrabold text-sm border transition-all cursor-pointer ${active
                              ? 'bg-[#1769E8] text-white border-[#1769E8] shadow-sm'
                              : 'bg-white/80 text-[#252525]/70 border-white'
                              }`}
                          >
                            {active ? '✓ ' : ''}
                            {lang}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-extrabold text-[#252525] mb-1.5">
                      Your 3-minute conversation superpower
                    </label>
                    <textarea
                      rows={2}
                      value={promptAnswer}
                      onChange={(e) => setPromptAnswer(e.target.value)}
                      className="w-full p-3.5 rounded-2xl glass-input text-xs sm:text-sm font-semibold text-[#252525] focus:outline-none"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={onCompleteOnboarding}
                    className="w-full py-4 rounded-full shiny-ink-btn text-white font-extrabold text-base hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    Enter Brekup.com Playground <Sparkles className="w-4 h-4 text-white" />
                  </button>
                </div>
              )}
            </div>

            <p className="mt-3.5 text-xs font-semibold text-[#252525]/60">
              We never show your number to anyone. By continuing you agree to our{' '}
              <button
                type="button"
                onClick={onNavigateRules}
                className="underline font-extrabold text-[#252525] cursor-pointer"
              >
                Terms
              </button>{' '}
              and{' '}
              <button
                type="button"
                onClick={onNavigateRules}
                className="underline font-extrabold text-[#252525] cursor-pointer"
              >
                Privacy Policy
              </button>
              .
            </p>
          </div>
        </div>

        <div className="mt-12 sm:mt-16">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#252525] uppercase">
              Three Minutes. Zero Pressure.
            </h2>
            <PhaseTag phase={1} />
          </div>

          <div className="grid sm:grid-cols-3 gap-4">
            {[
              {
                step: '01',
                title: 'Spin the Vibe Dial',
                desc: 'Slide from 0 (Low Battery) to 100 (Chaotic Energy). Matched strictly by mood + language.',
                pill: '#1769E8',
                pillText: '#FFFFFF',
              },
              {
                step: '02',
                title: '180-Second Live Call',
                desc: 'Face-to-face chat with an optional absurd debate prompt. No extensions when the fuse hits 0:00.',
                pill: '#E5F52D',
                pillText: '#252525',
              },
              {
                step: '03',
                title: 'Spark or Certificate',
                desc: '5-second silent Keep in Touch. Mutual yes unlocks the Platonic Rolodex; otherwise get a Breakup Certificate.',
                pill: '#FF873D',
                pillText: '#252525',
              },
            ].map((card) => (
              <div
                key={card.step}
                className="glass-surface rounded-[28px] p-5 flex flex-col justify-between transition-transform duration-300 hover:-translate-y-1"
              >
                <div>
                  <span
                    style={{ backgroundColor: card.pill, color: card.pillText }}
                    className="inline-block px-3 py-0.5 rounded-full border border-[#252525]/10 font-extrabold text-[11px] mb-3 shadow-2xs"
                  >
                    STEP {card.step}
                  </span>
                  <h3 className="font-display text-base sm:text-lg font-extrabold mb-1.5">{card.title}</h3>
                  <p className="text-xs sm:text-sm font-medium opacity-80 leading-relaxed">{card.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PAGE 2: MEMBER VIBE DIAL DASHBOARD PAGE
// ============================================================================

export default LandingOnboardingPage;
