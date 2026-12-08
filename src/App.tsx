import React, { useState, useEffect, useRef } from 'react';
import {
  ActiveView,
  MemberSubView,
  SparkChoice,
  MemberProfile,
  PeerProfile,
  AdminReport,
} from './types';
import { GlobalEditorialStyles } from './styles/GlobalEditorialStyles';
import { TopHeader } from './components/layout/TopHeader';
import { MobileBottomDock } from './components/layout/MobileBottomDock';
import { Toast } from './components/common/Toast';
import { ExitGateModal } from './components/common/ExitGateModal';
import { OnboardingFlow } from './features/onboarding/OnboardingFlow';
import { HomePage } from './features/home/HomePage';
import { AppShell } from './features/shell/AppShell';
import { AppPage, PAGE_PATHS } from './features/shell/TopNav';
import { VaultPage } from './features/vault/VaultPage';
import { RolodexPage as NewRolodexPage } from './features/rolodex/RolodexPage';
import { ProfilePage } from './features/profile/ProfilePage';
import { CallPage } from './features/call/CallPage';
import { VibeDashboardPage } from './pages/VibeDashboardPage';
import { MatchingQueuePage } from './pages/MatchingQueuePage';
import { AgoraLiveCallPage } from './pages/AgoraLiveCallPage';
import { SparkOutcomePage } from './pages/SparkOutcomePage';
import { RolodexPage } from './pages/RolodexPage';
import { MemeVaultPage } from './pages/MemeVaultPage';
import { SafetyRoadmapPage } from './pages/SafetyRoadmapPage';
import { AdminConsolePage } from './pages/AdminConsolePage';
import {
  DEBATE_PROMPTS,
  INITIAL_ROLODEX,
  INITIAL_MEMES,
  INITIAL_APPS,
  INITIAL_REPORTS,
} from './constants/mockData';

/** Screens that have their own URL. Others keep whatever path is current. */
const PATH_FOR_VIEW: Partial<Record<ActiveView, string>> = {
  'onboarding-entry': '/',
  call: '/call',
  ...PAGE_PATHS,
};
const APP_PAGES = Object.keys(PAGE_PATHS) as AppPage[];
const isAppPage = (v: ActiveView): v is AppPage => (APP_PAGES as string[]).includes(v);
const VIEW_FOR_PATH: Record<string, ActiveView> = Object.fromEntries(
  Object.entries(PATH_FOR_VIEW).map(([view, path]) => [path, view as ActiveView])
);

export default function App() {
  // The URL decides the first screen, so a reload on /home stays on Home.
  // TODO(backend): on /home, check the session (GET /me) and send signed-out users back to "/".
  const [activeView, setActiveView] = useState<ActiveView>(() => VIEW_FOR_PATH[window.location.pathname] ?? 'onboarding-entry');

  // Keep the address bar in sync with the screen (pushState → Back/Forward work).
  useEffect(() => {
    const path = PATH_FOR_VIEW[activeView];
    if (path && window.location.pathname !== path) {
      window.history.pushState(null, '', path + window.location.search);
    }
  }, [activeView]);
  useEffect(() => {
    const onPop = () => setActiveView(VIEW_FOR_PATH[window.location.pathname] ?? 'onboarding-entry');
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);
  const [memberSubView, setMemberSubView] = useState<MemberSubView>('dashboard');

  // Onboarding / Invite Entry State
  const [entryStep, setEntryStep] = useState(1);
  const [inviteCodeInput, setInviteCodeInput] = useState('LATE-NIGHT-24');
  const [phoneInput, setPhoneInput] = useState('+91 98765 43210');
  const [otpDigits, setOtpDigits] = useState(['8', '4', '6', '9', '', '']);
  const otpRefs = useRef([]);
  const [is18PlusChecked, setIs18PlusChecked] = useState(true);
  const [consentChecked, setConsentChecked] = useState(true);
  const [livenessVerified, setLivenessVerified] = useState(true);
  const [selectedLangs, setSelectedLangs] = useState(['English', 'Hindi']);
  const [promptAnswer, setPromptAnswer] = useState(
    'I can debate whether pineapple belongs on pizza with courtroom-level passion.'
  );
  const [showWelcomeConfetti, setShowWelcomeConfetti] = useState(false);

  // Member Profile & Vibe Dial State
  const [memberStatus, setMemberStatus] = useState('approved');
  // Shown in the nav avatar. TODO(backend): load from GET /me so it survives a reload.
  const [displayName, setDisplayName] = useState('');
  // Knob value the member started matching with (Home → Call).
  const [matchVibe, setMatchVibe] = useState(50);
  const [memberProfile, setMemberProfile] = useState({
    alias: 'Solar Tangerine #207',
    languages: ['English', 'Hindi'],
    dailyTokensRemaining: 8,
    dailyTokensMax: 10,
    inviteCodes: [
      { code: 'BRK-882-LIME', used: false },
      { code: 'BRK-419-BLUE', used: false },
      { code: 'BRK-104-PLAY', used: true, usedBy: 'Aarav K.' },
    ],
  });
  const [vibeValue, setVibeValue] = useState(74);
  const [selectedSubtag, setSelectedSubtag] = useState('Hot Takes');
  const [copiedCode, setCopiedCode] = useState('');

  // Matching Queue State
  const [matchElapsed, setMatchElapsed] = useState(0);
  const [matchWindowLabel, setMatchWindowLabel] = useState('Exact Vibe Zone');
  const [matchFailed, setMatchFailed] = useState(false);

  // Live 180-Second Video Call State
  const [callSecondsLeft, setCallSecondsLeft] = useState(180);
  const [remoteBlurred, setRemoteBlurred] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isCamOff, setIsCamOff] = useState(false);
  const [currentDebate, setCurrentDebate] = useState(DEBATE_PROMPTS[0]);
  const [activeReaction, setActiveReaction] = useState(null);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState('Inappropriate behavior or explicit content');
  const [tabHiddenWarning, setTabHiddenWarning] = useState(false);

  const [currentPeer] = useState({
    alias: 'Electric Kiwi #519',
    vibeZone: 'Chaotic Energy',
    language: 'English',
    sessionWatermark: 'BREKUP · SESSION #8942 · NO CAPTURE',
  });

  // 5-Second Silent Keep in Touch State
  const [decisionSecondsLeft, setDecisionSecondsLeft] = useState(5);
  const [mySparkChoice, setMySparkChoice] = useState(null);
  const [simulatedPeerChoice, setSimulatedPeerChoice] = useState<'yes' | 'no'>('yes');

  // Rolodex & Phase 2 Meme Vault State
  const [rolodex, setRolodex] = useState(INITIAL_ROLODEX);
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [memes, setMemes] = useState(INITIAL_MEMES);
  const [memeFilter, setMemeFilter] = useState('All');

  // Admin Console State
  const [adminTab, setAdminTab] = useState('overview');
  const [adminApps, setAdminApps] = useState(INITIAL_APPS);
  const [adminReports] = useState(INITIAL_REPORTS);
  const [adminPrompts, setAdminPrompts] = useState(DEBATE_PROMPTS);
  const [newPromptText, setNewPromptText] = useState('');
  const [banConfirmTarget, setBanConfirmTarget] = useState<AdminReport | null>(null);

  // Exit Gate Modal State
  const [exitGateOpen, setExitGateOpen] = useState(false);

  // Toast State
  const [toastMsg, setToastMsg] = useState('');
  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3400);
  };

  // Matching Queue Effect
  useEffect(() => {
    if (activeView !== 'member' || memberSubView !== 'matching' || matchFailed) return;
    const interval = setInterval(() => {
      setMatchElapsed((prev) => {
        const next = prev + 1;
        if (next >= 3 && next < 6) {
          setMatchWindowLabel('Widening window ±1 vibe zone (3s)...');
        } else if (next >= 6) {
          clearInterval(interval);
          setCallSecondsLeft(180);
          setRemoteBlurred(true);
          setCurrentDebate(
            DEBATE_PROMPTS[Math.floor(Math.random() * DEBATE_PROMPTS.length)]
          );
          setMemberSubView('call');
          setTimeout(() => setRemoteBlurred(false), 2000);
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeView, memberSubView, matchFailed]);

  // 180s Call Countdown Effect
  useEffect(() => {
    if (activeView !== 'member' || memberSubView !== 'call') return;
    const interval = setInterval(() => {
      setCallSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          triggerEndOfCallDecision();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeView, memberSubView]);

  // Tab Visibility Deterrent Effect
  useEffect(() => {
    const handleVis = () => {
      if (document.hidden && activeView === 'member' && memberSubView === 'call') {
        setTabHiddenWarning(true);
      }
    };
    document.addEventListener('visibilitychange', handleVis);
    return () => document.removeEventListener('visibilitychange', handleVis);
  }, [activeView, memberSubView]);

  // 5s Keep in Touch Effect
  useEffect(() => {
    if (activeView !== 'member' || memberSubView !== 'spark-decision') return;
    const interval = setInterval(() => {
      setDecisionSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          finalizeSparkOutcome(mySparkChoice || 'no');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activeView, memberSubView, mySparkChoice, simulatedPeerChoice]);

  const startMatching = () => {
    if (memberStatus !== 'approved') {
      showToast('Only approved 18+ members can enter the matching queue.');
      return;
    }
    if (memberProfile.dailyTokensRemaining <= 0) {
      showToast('Daily 10 match tokens used. Resets at 00:00 UTC.');
      return;
    }
    setMatchElapsed(0);
    setMatchWindowLabel('Scanning exact vibe zone & overlapping language...');
    setMatchFailed(false);
    setMemberSubView('matching');
  };

  const triggerEndOfCallDecision = () => {
    setMemberProfile((prev) => ({
      ...prev,
      dailyTokensRemaining: Math.max(0, prev.dailyTokensRemaining - 1),
    }));
    setDecisionSecondsLeft(5);
    setMySparkChoice(null);
    setMemberSubView('spark-decision');
  };

  const finalizeSparkOutcome = (choice) => {
    if (choice === 'yes' && simulatedPeerChoice === 'yes') {
      setRolodex((prev) => [
        {
          id: `rol-${Date.now()}`,
          alias: currentPeer.alias,
          avatarSeed: 'EK',
          badgeColor: '#E5F52D',
          vibeZone: currentPeer.vibeZone,
          metDate: 'Today · 180s Call',
          promptTopic: currentDebate.question,
          note: 'Mutual Spark! Add a personal memory note here.',
        },
        ...prev,
      ]);
      setMemberSubView('spark-success');
    } else {
      setMemberSubView('certificate');
    }
  };

  const handleSkipCall = () => {
    setMemberProfile((prev) => ({
      ...prev,
      dailyTokensRemaining: Math.max(0, prev.dailyTokensRemaining - 1),
    }));
    showToast('Call skipped (1 daily token used). No Breakup Certificate generated.');
    setMemberSubView('dashboard');
  };

  const handleSubmitReport = () => {
    setReportModalOpen(false);
    setMemberProfile((prev) => ({
      ...prev,
      dailyTokensRemaining: Math.max(0, prev.dailyTokensRemaining - 1),
    }));
    showToast(
      'Report logged with blurred safety frame. Two distinct reports trigger instant suspension.'
    );
    setMemberSubView('dashboard');
  };

  const handleOtpChange = (index, val) => {
    const clean = val.replace(/\D/g, '').slice(-1);
    const updated = [...otpDigits];
    updated[index] = clean;
    setOtpDigits(updated);
    if (clean && index < 5 && otpRefs.current[index + 1]) {
      otpRefs.current[index + 1].focus();
    }
  };

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0 && otpRefs.current[index - 1]) {
      otpRefs.current[index - 1].focus();
    }
  };

  const isLoggedIn = memberStatus === 'approved' && activeView !== 'onboarding-entry';

  const handleExit = () => {
    setMemberStatus('pending');
    setActiveView('onboarding-entry');
    setEntryStep(1);
    showToast('You pushed through the Exit Gate. See you next vibe session!');
  };

  // New onboarding flow (S1–S13, redesigned). Replaces LandingOnboardingPage.
  if (activeView === 'onboarding-entry') {
    return (
      <>
        <GlobalEditorialStyles />
        <OnboardingFlow
          onComplete={({ displayName: name, languages }) => {
            setDisplayName(name);
            setMemberStatus('approved');
            setMemberProfile((p) => ({ ...p, languages }));
            setActiveView('home');
          }}
          onSignIn={() => {
            // TODO(backend): real sign-in; for now jump straight to Home.
            setMemberStatus('approved');
            setActiveView('home');
          }}
          onOpenLink={(link) => {
            // TODO: Terms / Privacy / Guidelines / Support pages are not designed yet.
            showToast(`${link[0].toUpperCase()}${link.slice(1)} page coming soon.`);
          }}
        />
        <Toast message={toastMsg} />
      </>
    );
  }

  // Call / matching: full-screen, no nav.
  if (activeView === 'call') {
    return (
      <>
        <GlobalEditorialStyles />
        <CallPage vibe={matchVibe} onLeave={() => setActiveView('home')} />
        <Toast message={toastMsg} />
      </>
    );
  }

  // Redesigned signed-in pages: floating nav + page. Placeholders for now.
  if (isAppPage(activeView)) {
    return (
      <>
        <GlobalEditorialStyles />
        <AppShell current={activeView} onNavigate={setActiveView} displayName={displayName} bleed={activeView === 'home'}>
          {activeView === 'home' && (
            <HomePage
              displayName={displayName}
              initialVibe={matchVibe}
              onStartMatching={(vibe) => {
                setMatchVibe(vibe);
                setActiveView('call');
              }}
            />
          )}
          {activeView === 'vault' && <VaultPage onNavigate={setActiveView} />}
          {activeView === 'rolodex' && <NewRolodexPage onNavigate={setActiveView} />}
          {activeView === 'profile' && <ProfilePage
              displayName={displayName}
              profile={memberProfile}
              onNavigate={setActiveView}
              onLanguagesChange={(languages) => setMemberProfile((p) => ({ ...p, languages }))}
            />}
        </AppShell>
        <Toast message={toastMsg} />
      </>
    );
  }

  return (
    <div className="relative min-h-dvh bg-[#F7F1E5] film-grain text-[#252525] font-body selection:bg-[#E5F52D] selection:text-[#252525] overflow-x-hidden">
      <GlobalEditorialStyles />

      {/* Luminous Ambient Brand Mesh Blooms so Glass Transparency Shines Through */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 overflow-hidden z-0">
        <div className="absolute -top-24 -left-20 w-[26rem] h-[26rem] rounded-full bg-[#1769E8]/14 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-[24rem] h-[24rem] rounded-full bg-[#E5F52D]/24 blur-3xl" />
        <div className="absolute bottom-12 left-1/4 w-[24rem] h-[24rem] rounded-full bg-[#FF873D]/14 blur-3xl" />
      </div>

      <div className="relative z-10">
        <TopHeader
          activeView={activeView}
          setActiveView={setActiveView}
          setEntryStep={setEntryStep}
          setMemberSubView={setMemberSubView}
          isLoggedIn={isLoggedIn}
          memberProfile={memberProfile}
          onExit={handleExit}
          onOpenExitGate={() => setExitGateOpen(true)}
        />

        <main>
          {activeView === 'member' && memberSubView === 'dashboard' && (
            <VibeDashboardPage
              showWelcomeConfetti={showWelcomeConfetti}
              setShowWelcomeConfetti={setShowWelcomeConfetti}
              memberProfile={memberProfile}
              rolodex={rolodex}
              vibeValue={vibeValue}
              setVibeValue={setVibeValue}
              selectedSubtag={selectedSubtag}
              setSelectedSubtag={setSelectedSubtag}
              startMatching={startMatching}
              setMemberSubView={setMemberSubView}
              copiedCode={copiedCode}
              setCopiedCode={setCopiedCode}
              memes={memes}
              setMemes={setMemes}
              showToast={showToast}
            />
          )}

          {activeView === 'member' && memberSubView === 'matching' && (
            <MatchingQueuePage
              vibeValue={vibeValue}
              matchElapsed={matchElapsed}
              matchWindowLabel={matchWindowLabel}
              matchFailed={matchFailed}
              languages={memberProfile.languages}
              onCancel={() => setMemberSubView('dashboard')}
              onRetry={startMatching}
            />
          )}

          {activeView === 'member' && memberSubView === 'call' && (
            <AgoraLiveCallPage
              currentPeer={currentPeer}
              callSecondsLeft={callSecondsLeft}
              remoteBlurred={remoteBlurred}
              isMuted={isMuted}
              setIsMuted={setIsMuted}
              isCamOff={isCamOff}
              setIsCamOff={setIsCamOff}
              currentDebate={currentDebate}
              onCycleDebate={() => {
                const nextIdx =
                  (DEBATE_PROMPTS.findIndex((p) => p.id === currentDebate.id) + 1) %
                  DEBATE_PROMPTS.length;
                setCurrentDebate(DEBATE_PROMPTS[nextIdx]);
              }}
              activeReaction={activeReaction}
              onTriggerReaction={(emoji) => {
                setActiveReaction(emoji);
                setTimeout(() => setActiveReaction(null), 1100);
              }}
              tabHiddenWarning={tabHiddenWarning}
              setTabHiddenWarning={setTabHiddenWarning}
              onEndCallToDecision={triggerEndOfCallDecision}
              onSkipCall={handleSkipCall}
              reportModalOpen={reportModalOpen}
              setReportModalOpen={setReportModalOpen}
              reportReason={reportReason}
              setReportReason={setReportReason}
              onSubmitReport={handleSubmitReport}
            />
          )}

          {activeView === 'member' &&
            (memberSubView === 'spark-decision' ||
              memberSubView === 'spark-success' ||
              memberSubView === 'certificate') && (
              <SparkOutcomePage
                mode={memberSubView}
                decisionSecondsLeft={decisionSecondsLeft}
                currentPeer={currentPeer}
                simulatedPeerChoice={simulatedPeerChoice}
                setSimulatedPeerChoice={setSimulatedPeerChoice}
                onChooseSpark={(choice) => {
                  setMySparkChoice(choice);
                  finalizeSparkOutcome(choice);
                }}
                memberProfile={memberProfile}
                currentDebate={currentDebate}
                onOpenRolodex={() => setMemberSubView('rolodex')}
                onBackToDial={() => setMemberSubView('dashboard')}
                showToast={showToast}
              />
            )}

          {activeView === 'member' && memberSubView === 'rolodex' && (
            <RolodexPage
              rolodex={rolodex}
              setRolodex={setRolodex}
              editingNoteId={editingNoteId}
              setEditingNoteId={setEditingNoteId}
              noteDraft={noteDraft}
              setNoteDraft={setNoteDraft}
              onBackToDial={() => setMemberSubView('dashboard')}
              showToast={showToast}
            />
          )}

          {activeView === 'member' && memberSubView === 'memes' && (
            <MemeVaultPage
              memes={memes}
              setMemes={setMemes}
              memeFilter={memeFilter}
              setMemeFilter={setMemeFilter}
              onBackToDial={() => setMemberSubView('dashboard')}
              showToast={showToast}
            />
          )}

          {activeView === 'how-it-works' && <SafetyRoadmapPage />}

          {activeView === 'admin' && (
            <AdminConsolePage
              adminTab={adminTab}
              setAdminTab={setAdminTab}
              adminApps={adminApps}
              setAdminApps={setAdminApps}
              adminReports={adminReports}
              adminPrompts={adminPrompts}
              setAdminPrompts={setAdminPrompts}
              newPromptText={newPromptText}
              setNewPromptText={setNewPromptText}
              banConfirmTarget={banConfirmTarget}
              setBanConfirmTarget={setBanConfirmTarget}
              showToast={showToast}
            />
          )}
        </main>

        <MobileBottomDock
          activeView={activeView}
          memberSubView={memberSubView}
          setActiveView={setActiveView}
          setMemberSubView={setMemberSubView}
          isLoggedIn={isLoggedIn}
        />
      </div>

      {/* Turnstile Exit Gate Modal */}
      <ExitGateModal
        isOpen={exitGateOpen}
        onClose={() => setExitGateOpen(false)}
        onConfirm={() => {
          setExitGateOpen(false);
          handleExit();
        }}
        memberProfile={memberProfile}
        rolodexCount={rolodex.length}
        vibeValue={vibeValue}
      />

      <Toast message={toastMsg} />
    </div>
  );
}
