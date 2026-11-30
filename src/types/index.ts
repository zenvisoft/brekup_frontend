import React from 'react';

// ============================================================================
// CORE DOMAIN TYPES
// ============================================================================

export type VibeZone = 'Low Battery' | 'Casual Chill' | 'Chaotic Energy';

export interface VibeDetails {
  zone: VibeZone;
  emoji: string;
  color: string;
  glow: string;
  textColor: string;
  tagline: string;
  subtags: string[];
}

export interface DebatePrompt {
  id: string;
  question: string;
  category: string;
}

export interface RolodexContact {
  id: string;
  alias: string;
  avatarSeed: string;
  badgeColor: string;
  vibeZone: VibeZone | string;
  metDate: string;
  promptTopic: string;
  note: string;
}

export interface Meme {
  id: string;
  mood: VibeZone | string;
  title: string;
  caption: string;
  accent: string;
  stolen: boolean;
}

export interface AdminApp {
  id: string;
  handle: string;
  age: number;
  liveness: string;
  inviteCode: string;
  languages: string[];
  promptAnswer: string;
  status: 'Pending' | 'Approved' | 'Rejected' | string;
}

export interface AdminReport {
  id: string;
  reportedAlias: string;
  reportedMemberId: string;
  reason: string;
  autoAction: string;
  evidenceStatus: string;
}

export interface InviteCodeItem {
  code: string;
  used: boolean;
  usedBy?: string;
}

export interface MemberProfile {
  alias: string;
  languages: string[];
  dailyTokensRemaining: number;
  dailyTokensMax: number;
  inviteCodes: InviteCodeItem[];
}

export interface PeerProfile {
  alias: string;
  vibeZone: VibeZone | string;
  language: string;
  sessionWatermark: string;
}

export type ActiveView = 'onboarding-entry' | 'home' | 'call' | 'vault' | 'rolodex' | 'profile' | 'member' | 'how-it-works' | 'admin';

export type MemberSubView =
  | 'dashboard'
  | 'matching'
  | 'call'
  | 'spark-decision'
  | 'spark-success'
  | 'certificate'
  | 'rolodex'
  | 'memes';

export type SparkOutcomeMode = 'spark-decision' | 'spark-success' | 'certificate' | string;

export type SparkChoice = 'yes' | 'no' | null;

// ============================================================================
// COMPONENT PROPS
// ============================================================================

export interface StickerBadgeProps {
  children: React.ReactNode;
  bg?: string;
  color?: string;
  rotate?: number;
  className?: string;
}

export interface HandDrawnSparkleProps {
  className?: string;
}

export interface PhaseTagProps {
  phase: 1 | 2 | 3 | number;
}

export interface ToastProps {
  message: string;
}

export interface EditorialPosterCardProps {
  entryStep: number;
}

export interface TopHeaderProps {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  setEntryStep: (step: number | ((prev: number) => number)) => void;
  setMemberSubView: (subView: MemberSubView) => void;
  isLoggedIn?: boolean;
  memberProfile?: MemberProfile;
  onExit?: () => void;
  onOpenExitGate?: () => void;
}

export interface ExitGateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  memberProfile: MemberProfile;
  rolodexCount: number;
  vibeValue: number;
}

export interface MobileBottomDockProps {
  activeView: ActiveView;
  memberSubView: MemberSubView;
  setActiveView: (view: ActiveView) => void;
  setMemberSubView: (subView: MemberSubView) => void;
  isLoggedIn?: boolean;
}

export interface VibeDialProps {
  value: number;
  onChange: (val: number) => void;
  selectedSubtag: string;
  onSelectSubtag: (tag: string) => void;
}

export interface LandingOnboardingPageProps {
  entryStep: number;
  setEntryStep: React.Dispatch<React.SetStateAction<number>>;
  inviteCodeInput: string;
  setInviteCodeInput: (val: string) => void;
  phoneInput: string;
  setPhoneInput: (val: string) => void;
  otpDigits: string[];
  setOtpDigits: React.Dispatch<React.SetStateAction<string[]>>;
  otpRefs: React.MutableRefObject<(HTMLInputElement | null)[]>;
  handleOtpChange: (index: number, val: string) => void;
  handleOtpKeyDown: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  is18PlusChecked: boolean;
  setIs18PlusChecked: (val: boolean) => void;
  consentChecked: boolean;
  setConsentChecked: (val: boolean) => void;
  livenessVerified: boolean;
  setLivenessVerified: (val: boolean) => void;
  selectedLangs: string[];
  setSelectedLangs: React.Dispatch<React.SetStateAction<string[]>>;
  promptAnswer: string;
  setPromptAnswer: (val: string) => void;
  onCompleteOnboarding: () => void;
  onNavigateRules: () => void;
  showToast: (msg: string) => void;
}

export interface VibeDashboardPageProps {
  showWelcomeConfetti: boolean;
  setShowWelcomeConfetti: (val: boolean) => void;
  memberProfile: MemberProfile;
  rolodex: RolodexContact[];
  vibeValue: number;
  setVibeValue: (val: number) => void;
  selectedSubtag: string;
  setSelectedSubtag: (tag: string) => void;
  startMatching: () => void;
  setMemberSubView: (subView: MemberSubView) => void;
  copiedCode: string;
  setCopiedCode: (code: string) => void;
  memes: Meme[];
  setMemes: React.Dispatch<React.SetStateAction<Meme[]>>;
  showToast: (msg: string) => void;
}

export interface MatchingQueuePageProps {
  vibeValue: number;
  matchElapsed: number;
  matchWindowLabel: string;
  matchFailed: boolean;
  languages: string[];
  onCancel: () => void;
  onRetry: () => void;
}

export interface AgoraLiveCallPageProps {
  currentPeer: PeerProfile;
  callSecondsLeft: number;
  remoteBlurred: boolean;
  isMuted: boolean;
  setIsMuted: React.Dispatch<React.SetStateAction<boolean>>;
  isCamOff: boolean;
  setIsCamOff: React.Dispatch<React.SetStateAction<boolean>>;
  currentDebate: DebatePrompt;
  onCycleDebate: () => void;
  activeReaction: string | null;
  onTriggerReaction: (emoji: string) => void;
  tabHiddenWarning: boolean;
  setTabHiddenWarning: (val: boolean) => void;
  onEndCallToDecision: () => void;
  onSkipCall: () => void;
  reportModalOpen: boolean;
  setReportModalOpen: (open: boolean) => void;
  reportReason: string;
  setReportReason: (reason: string) => void;
  onSubmitReport: () => void;
}

export interface SparkOutcomePageProps {
  mode: SparkOutcomeMode;
  decisionSecondsLeft: number;
  currentPeer: PeerProfile;
  simulatedPeerChoice: 'yes' | 'no';
  setSimulatedPeerChoice: React.Dispatch<React.SetStateAction<'yes' | 'no'>>;
  onChooseSpark: (choice: 'yes' | 'no') => void;
  memberProfile: MemberProfile;
  currentDebate: DebatePrompt;
  onOpenRolodex: () => void;
  onBackToDial: () => void;
  showToast: (msg: string) => void;
}

export interface RolodexPageProps {
  rolodex: RolodexContact[];
  setRolodex: React.Dispatch<React.SetStateAction<RolodexContact[]>>;
  editingNoteId: string | null;
  setEditingNoteId: (id: string | null) => void;
  noteDraft: string;
  setNoteDraft: (draft: string) => void;
  onBackToDial: () => void;
  showToast: (msg: string) => void;
}

export interface MemeVaultPageProps {
  memes: Meme[];
  setMemes: React.Dispatch<React.SetStateAction<Meme[]>>;
  memeFilter: string;
  setMemeFilter: (filter: string) => void;
  onBackToDial: () => void;
  showToast: (msg: string) => void;
}

export interface AdminConsolePageProps {
  adminTab: 'overview' | 'applications' | 'reports' | 'prompts' | string;
  setAdminTab: (tab: any) => void;
  adminApps: AdminApp[];
  setAdminApps: React.Dispatch<React.SetStateAction<AdminApp[]>>;
  adminReports: AdminReport[];
  adminPrompts: DebatePrompt[];
  setAdminPrompts: React.Dispatch<React.SetStateAction<DebatePrompt[]>>;
  newPromptText: string;
  setNewPromptText: (text: string) => void;
  banConfirmTarget: AdminReport | null;
  setBanConfirmTarget: (target: AdminReport | null) => void;
  showToast: (msg: string) => void;
}
