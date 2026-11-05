import React, { useState, useRef, useEffect } from 'react';
import { 
  Lock, Key, Calendar, ShieldAlert, CheckCircle2, 
  Camera, RefreshCw, Smartphone, Sparkles, ArrowRight,
  Flame, Eye, AlertTriangle, ShieldCheck
} from 'lucide-react';
import { sound } from '../utils/audio';

interface VettingFlowProps {
  onApproved: () => void;
}

type Step = 'invite' | 'consent' | 'auth' | 'selfie' | 'scoring' | 'tutorial';

export const VettingFlow: React.FC<VettingFlowProps> = ({ onApproved }) => {
  const [step, setStep] = useState<Step>('invite');
  const [inviteCode, setInviteCode] = useState('BREKUP-ALPHA-77');
  const [codeError, setCodeError] = useState('');
  
  // Consent
  const [dob, setDob] = useState('2001-08-14');
  const [consent18, setConsent18] = useState(true);
  const [underAgeBlocked, setUnderAgeBlocked] = useState(false);

  // Profile & Liveness
  const [displayName, setDisplayName] = useState('Neon_Voyager');
  const [language, setLanguage] = useState('English');
  const [cameraActive, setCameraActive] = useState(false);
  const [livenessScanning, setLivenessScanning] = useState(false);
  const [livenessPassed, setLivenessPassed] = useState(false);
  const [capturedPhoto, setCapturedPhoto] = useState<string | null>(null);

  // Scoring
  const [scoringProgress, setScoringProgress] = useState(0);
  const [scoreDetails, setScoreDetails] = useState({
    faceUniqueness: 99.4,
    deviceRisk: '0.0% (Clean Hardware)',
    inviteChainQuality: 'Top 5% Tier-1',
    cohortBalance: 'Healthy Regional Liquidity'
  });

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Start real webcam if available
  const startCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({ 
          video: { width: { ideal: 640 }, height: { ideal: 640 }, facingMode: 'user' }, 
          audio: false 
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
        setCameraActive(true);
      }
    } catch {
      // User may not have granted camera or in non-https; graceful fallback supported
      setCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopCamera();
  }, []);

  // Handle Invite Check
  const handleVerifyCode = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteCode.trim() || inviteCode.trim().length < 4) {
      setCodeError('Enter a valid 16-character invite code or link token');
      sound.playBreakupSlide();
      return;
    }
    sound.playDialClick();
    setCodeError('');
    setStep('consent');
  };

  // Handle Age Check (PRD: ACC-2 - under 18 hard blocked)
  const handleConsentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dob) return;
    const birthYear = new Date(dob).getFullYear();
    const currentYear = new Date().getFullYear();
    const age = currentYear - birthYear;

    if (age < 18) {
      setUnderAgeBlocked(true);
      sound.playBreakupSlide();
      return;
    }

    if (!consent18) return;

    sound.playDialClick();
    setStep('auth');
  };

  // Handle Auth
  const handleAuth = (provider: 'google' | 'apple' | 'phone') => {
    sound.playDialClick();
    setStep('selfie');
    setTimeout(() => {
      startCamera();
    }, 200);
  };

  // Handle Liveness Selfie
  const handleStartLiveness = () => {
    setLivenessScanning(true);
    sound.playTick(440);

    // Simulate 3-point biometric liveness check
    setTimeout(() => sound.playTick(550), 800);
    setTimeout(() => sound.playTick(660), 1600);
    setTimeout(() => {
      setLivenessScanning(false);
      setLivenessPassed(true);
      sound.playShutter();
      setCapturedPhoto('https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80');
      stopCamera();
    }, 2400);
  };

  // Handle Algorithmic Review Scoring Engine
  const handleRunScoring = () => {
    setStep('scoring');
    sound.playDialClick();
    setScoringProgress(0);

    const interval = setInterval(() => {
      setScoringProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          sound.playMutualSpark();
          setTimeout(() => {
            setStep('tutorial');
          }, 800);
          return 100;
        }
        sound.playTick(200 + prev * 5);
        return prev + 15;
      });
    }, 250);
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-8">
      
      {/* Progress tracker */}
      <div className="flex items-center justify-between mb-8 px-2">
        {(['invite', 'consent', 'auth', 'selfie', 'scoring', 'tutorial'] as Step[]).map((s, idx) => {
          const stepNames = ['Invite', '18+', 'Verify', 'Liveness', 'Scoring', 'Rules'];
          const isPassed = ['invite', 'consent', 'auth', 'selfie', 'scoring', 'tutorial'].indexOf(step) > idx;
          const isCurrent = step === s;
          return (
            <div key={s} className="flex flex-col items-center">
              <div 
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-bold transition-all ${
                  isPassed 
                    ? 'bg-emerald-500 text-black shadow-md shadow-emerald-500/20' 
                    : isCurrent 
                      ? 'bg-rose-500 text-white ring-4 ring-rose-500/20 shadow-lg shadow-rose-500/30' 
                      : 'bg-slate-800 text-slate-500 border border-slate-700'
                }`}
              >
                {isPassed ? '✓' : idx + 1}
              </div>
              <span className={`text-[10px] mt-1 font-mono tracking-tight ${isCurrent ? 'text-rose-400 font-semibold' : 'text-slate-500'}`}>
                {stepNames[idx]}
              </span>
            </div>
          );
        })}
      </div>

      {/* STEP 1: INVITE CODE GATE */}
      {step === 'invite' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-brekup-border animate-fade-in relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl pointer-events-none"></div>

          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500/20 to-pink-500/10 border border-rose-500/30 flex items-center justify-center mb-5 text-rose-400">
            <Key className="w-6 h-6" />
          </div>

          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">
              PRD REQ: ACC-1
            </span>
            <span className="text-xs text-slate-400">Invite-Only Access Gate</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
            Enter your invite code
          </h2>
          <p className="text-sm text-slate-400 mb-6 leading-relaxed">
            Brekup is a curated, platonic community. No public sign-ups are allowed. You must hold an active invitation token from an existing approved member.
          </p>

          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-2">
                Single-Use Invite Code / Token
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                  placeholder="e.g. BREKUP-ALPHA-77"
                  className="w-full px-4 py-3.5 rounded-2xl bg-black/40 border border-slate-700/80 focus:border-rose-500 focus:ring-2 focus:ring-rose-500/20 text-white font-mono tracking-wider text-base uppercase transition-all"
                  autoFocus
                />
                <span className="absolute right-3.5 top-3.5 text-xs font-mono text-emerald-400 flex items-center gap-1">
                  <CheckCircle2 className="w-4 h-4" /> Valid
                </span>
              </div>
              {codeError && <p className="text-xs text-rose-400 mt-2">{codeError}</p>}
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-rose-500/25 transition-all transform active:scale-[0.98]"
              >
                <span>Verify Token & Continue</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>

          <div className="mt-6 pt-5 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-500">
            <span>Don't have a code?</span>
            <button 
              onClick={() => alert("Waitlist registered! You'll be notified when your cohort opens.")}
              className="text-rose-400 hover:underline font-medium"
            >
              Request Waitlist Position →
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: 18+ CONSENT & AGE GATE */}
      {step === 'consent' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-brekup-border animate-fade-in relative overflow-hidden">
          
          {underAgeBlocked ? (
            <div className="text-center py-6">
              <div className="w-16 h-16 rounded-3xl bg-red-500/20 border border-red-500/40 flex items-center justify-center mx-auto mb-4 text-red-400">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Age Restriction: Under 18 Blocked</h3>
              <p className="text-sm text-slate-400 mb-6 max-w-md mx-auto">
                Per Section 2.1 & Requirement ACC-2, Brekup is strictly an 18+ platform. Minors are barred to safeguard community safety. Your device has been flagged.
              </p>
              <button
                onClick={() => { setUnderAgeBlocked(false); setDob('2001-08-14'); }}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-300"
              >
                Reset Demo DOB
              </button>
            </div>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center mb-5 text-amber-400">
                <Calendar className="w-6 h-6" />
              </div>

              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  PRD REQ: ACC-2
                </span>
                <span className="text-xs text-slate-400">Mandatory 18+ Declaration</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
                Age verification & consent
              </h2>
              <p className="text-sm text-slate-400 mb-6">
                Under-18 accounts are strictly prohibited. Timestamp and consent version are logged in the cryptographic trust record.
              </p>

              <form onSubmit={handleConsentSubmit} className="space-y-5">
                <div>
                  <label className="block text-xs font-mono text-slate-300 uppercase tracking-wider mb-2">
                    Date of Birth (Must be 18+)
                  </label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3.5 rounded-2xl bg-black/40 border border-slate-700 text-white font-mono text-base focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
                    required
                  />
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 space-y-3">
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={consent18}
                      onChange={(e) => setConsent18(e.target.checked)}
                      className="mt-1 w-4 h-4 rounded text-rose-500 bg-black border-slate-700 focus:ring-rose-500"
                    />
                    <span className="text-xs text-slate-300 leading-snug">
                      I solemnly affirm that I am at least <strong>18 years of age</strong> and legally capable of entering this platform.
                    </span>
                  </label>

                  <div className="text-[11px] text-slate-500 border-t border-slate-800/80 pt-2 flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Protected by edge-based AI age estimation & India DPDP Act compliance.</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!consent18}
                  className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 disabled:opacity-50 text-slate-950 font-bold flex items-center justify-center gap-2 shadow-lg shadow-amber-500/20 transition-all"
                >
                  <span>Confirm Legal Age & Proceed</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </>
          )}

        </div>
      )}

      {/* STEP 3: IDENTITY AUTHENTICATION */}
      {step === 'auth' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-brekup-border animate-fade-in relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/15 border border-cyan-500/30 flex items-center justify-center mb-5 text-cyan-400">
            <Smartphone className="w-6 h-6" />
          </div>

          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-400 border border-cyan-500/30">
              PRD REQ: ACC-3
            </span>
            <span className="text-xs text-slate-400">Hardware & Phone Anti-Bot Check</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
            Verify identity
          </h2>
          <p className="text-sm text-slate-400 mb-6">
            Exactly <strong>one account per phone & per device</strong>. Virtual VOIP numbers and emulators are permanently banned to keep Russian roulette bots out.
          </p>

          <div className="space-y-3">
            <button
              onClick={() => handleAuth('phone')}
              className="w-full py-3.5 px-5 rounded-2xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/60 hover:bg-slate-800/80 text-white font-medium flex items-center justify-between transition-all group"
            >
              <div className="flex items-center gap-3">
                <Smartphone className="w-5 h-5 text-cyan-400" />
                <span className="text-sm">Instant Phone OTP Verification (+1 / +91)</span>
              </div>
              <span className="text-xs font-mono text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">Select →</span>
            </button>

            <button
              onClick={() => handleAuth('google')}
              className="w-full py-3.5 px-5 rounded-2xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/60 hover:bg-slate-800/80 text-white font-medium flex items-center justify-between transition-all group"
            >
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-white text-black font-bold flex items-center justify-center text-xs">G</div>
                <span className="text-sm">Sign in with Google</span>
              </div>
              <span className="text-xs font-mono text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">Select →</span>
            </button>

            <button
              onClick={() => handleAuth('apple')}
              className="w-full py-3.5 px-5 rounded-2xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-400/60 hover:bg-slate-800/80 text-white font-medium flex items-center justify-between transition-all group"
            >
              <div className="flex items-center gap-3">
                <span className="text-base"></span>
                <span className="text-sm">Sign in with Apple</span>
              </div>
              <span className="text-xs font-mono text-cyan-400 opacity-0 group-hover:opacity-100 transition-opacity">Select →</span>
            </button>
          </div>

          <div className="mt-6 p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center gap-2 text-xs text-slate-400">
            <Lock className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Hardware Fingerprint: <span className="font-mono text-slate-200">MAC-HW-8820B1 (Clean)</span></span>
          </div>
        </div>
      )}

      {/* STEP 4: LIVENESS SELFIE CHECK */}
      {step === 'selfie' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-brekup-border animate-fade-in relative overflow-hidden">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center mb-5 text-purple-400">
            <Camera className="w-6 h-6" />
          </div>

          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-purple-500/15 text-purple-400 border border-purple-500/30">
              PRD REQ: ACC-4
            </span>
            <span className="text-xs text-slate-400">Selfie Liveness & Duplication Check</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
            Biometric liveness check
          </h2>
          <p className="text-sm text-slate-400 mb-5">
            Confirms you are a unique, real human. No duplicate or fake accounts.
          </p>

          {/* Profile fields */}
          <div className="grid grid-cols-2 gap-3 mb-5">
            <div>
              <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">Display Handle</label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-slate-700 text-white font-mono text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">Language</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-slate-700 text-white font-mono text-xs"
              >
                <option>English</option>
                <option>Hindi</option>
                <option>Spanish</option>
                <option>French</option>
                <option>German</option>
              </select>
            </div>
          </div>

          {/* Camera / Liveness Viewport */}
          <div className="relative w-full aspect-video rounded-2xl bg-black/80 border border-slate-700 overflow-hidden flex items-center justify-center mb-5">
            {cameraActive ? (
              <video 
                ref={videoRef} 
                className="w-full h-full object-cover transform scale-x-[-1]" 
                playsInline 
                muted 
              />
            ) : capturedPhoto ? (
              <img src={capturedPhoto} alt="Selfie" className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-6">
                <div className="w-16 h-16 rounded-full border-2 border-dashed border-purple-500/50 flex items-center justify-center mx-auto mb-3 text-purple-400">
                  <Eye className="w-8 h-8" />
                </div>
                <p className="text-xs text-slate-400 font-mono">Camera Ready for Face Scan</p>
                <p className="text-[11px] text-slate-600 mt-1">Real-time local facial mesh processing</p>
              </div>
            )}

            {/* Oval Face Guide Overlay */}
            <div className={`absolute inset-0 pointer-events-none flex items-center justify-center transition-all ${livenessScanning ? 'scale-105' : 'scale-100'}`}>
              <div className={`w-44 h-56 rounded-[50%] border-2 border-dashed transition-all flex items-center justify-center ${
                livenessPassed 
                  ? 'border-emerald-400 bg-emerald-500/10' 
                  : livenessScanning 
                    ? 'border-cyan-400 animate-pulse bg-cyan-500/10' 
                    : 'border-slate-500/60'
              }`}>
                {livenessScanning && (
                  <div className="absolute top-4 text-center px-2 py-0.5 rounded bg-cyan-500 text-black font-mono text-[10px] font-bold">
                    SCANNING BIOMETRICS...
                  </div>
                )}
                {livenessPassed && (
                  <div className="text-center">
                    <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
                    <span className="text-xs font-mono text-emerald-300 font-bold block mt-1">Liveness: 99.4%</span>
                  </div>
                )}
              </div>
            </div>

            {/* Scanlines Effect */}
            <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent pointer-events-none opacity-50"></div>
          </div>

          {!livenessPassed ? (
            <button
              onClick={handleStartLiveness}
              disabled={livenessScanning}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 transition-all"
            >
              {livenessScanning ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Scanning Face Mesh (Blink once)...</span>
                </>
              ) : (
                <>
                  <Camera className="w-4 h-4" />
                  <span>Capture & Run Liveness Test</span>
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleRunScoring}
              className="w-full py-3.5 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-black font-bold flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 transition-all"
            >
              <span>Submit to Algorithmic Vetting Engine</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          <p className="text-[11px] text-slate-500 text-center mt-3">
            Encrypted client-side. Video and selfie data are never sold or shared.
          </p>
        </div>
      )}

      {/* STEP 5: ALGORITHMIC SCORING ENGINE */}
      {step === 'scoring' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-brekup-border animate-fade-in text-center relative overflow-hidden">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-rose-500/20 via-pink-500/20 to-cyan-500/20 border border-slate-700 flex items-center justify-center mx-auto mb-5 relative">
            <Sparkles className="w-10 h-10 text-rose-400 animate-spin" style={{ animationDuration: '6s' }} />
            <div className="absolute inset-0 rounded-full border-2 border-rose-500 border-t-transparent animate-spin"></div>
          </div>

          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-rose-500/15 text-rose-400 border border-rose-500/30">
              PRD REQ: ACC-5
            </span>
            <span className="text-xs text-slate-400">Section 2.3 Scoring Matrix</span>
          </div>

          <h2 className="text-2xl font-display font-bold text-white mb-2">
            Evaluating Application...
          </h2>
          <p className="text-xs text-slate-400 max-w-sm mx-auto mb-6">
            Scoring multi-dimensional trust signals: bot likelihood, face uniqueness, inviter tree reputation, and cohort supply-demand balance.
          </p>

          {/* Progress bar */}
          <div className="w-full bg-slate-900 rounded-full h-3 mb-6 p-0.5 border border-slate-800 overflow-hidden">
            <div 
              className="bg-gradient-to-r from-rose-500 via-pink-500 to-emerald-400 h-full rounded-full transition-all duration-300"
              style={{ width: `${scoringProgress}%` }}
            ></div>
          </div>

          {/* Real-time telemetry signals */}
          <div className="grid grid-cols-2 gap-2 text-left text-xs font-mono bg-slate-950/80 p-4 rounded-2xl border border-slate-800 mb-4">
            <div className="p-2 rounded bg-slate-900/50">
              <span className="text-slate-500 block text-[10px]">Liveness & Face:</span>
              <span className="text-emerald-400 font-bold">{scoreDetails.faceUniqueness}% Verified</span>
            </div>
            <div className="p-2 rounded bg-slate-900/50">
              <span className="text-slate-500 block text-[10px]">Device Risk:</span>
              <span className="text-cyan-400 font-bold">{scoreDetails.deviceRisk}</span>
            </div>
            <div className="p-2 rounded bg-slate-900/50">
              <span className="text-slate-500 block text-[10px]">Invite Chain:</span>
              <span className="text-amber-400 font-bold">{scoreDetails.inviteChainQuality}</span>
            </div>
            <div className="p-2 rounded bg-slate-900/50">
              <span className="text-slate-500 block text-[10px]">Cohort Balance:</span>
              <span className="text-emerald-400 font-bold">{scoreDetails.cohortBalance}</span>
            </div>
          </div>

          <div className="text-xs font-mono text-slate-400">
            {scoringProgress < 100 ? 'Running neural checks...' : 'Application Approved!'}
          </div>
        </div>
      )}

      {/* STEP 6: 60-SECOND ONBOARDING TUTORIAL & COMMUNITY RULES */}
      {step === 'tutorial' && (
        <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-emerald-500/30 animate-fade-in relative overflow-hidden">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
              STATUS: APPROVED
            </span>
            <span className="text-xs text-slate-400">Welcome to Cohort #104</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
            The Rules of the Diner
          </h2>
          <p className="text-sm text-slate-300 mb-6">
            Under 60 seconds to your first match. Here is what keeps Brekup sacred:
          </p>

          <div className="space-y-3 mb-6">
            <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center font-bold shrink-0 text-sm">
                1
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Strictly Platonic & Anti-Awkward</h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  No pickup lines or creepy small talk. Every call starts with a polarizing debate prompt to break the ice instantly.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold shrink-0 text-sm">
                2
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">The 3-Minute Hard Fuse</h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  Calls strictly end at 180 seconds. No awkward goodbyes. At zero, screen cuts to a silent 5-second Keep in Touch window.
                </p>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center font-bold shrink-0 text-sm">
                3
              </div>
              <div>
                <h4 className="text-sm font-semibold text-white">Zero Screen Capture & Mutual Consent</h4>
                <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                  Recording is blocked and watermarked. Two inappropriate reports result in an immediate hardware ban and inviter penalty.
                </p>
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              sound.playMutualSpark();
              onApproved();
            }}
            className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-extrabold text-base flex items-center justify-center gap-2 shadow-xl shadow-emerald-500/25 transition-all transform active:scale-[0.98]"
          >
            <span>Enter the Diner (Take Me to 3-Tap Home)</span>
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      )}

    </div>
  );
};

