import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  Zap,
  Shield,
  Users,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Flag,
  SkipForward,
  Clock,
  Lock,
  Copy,
  X,
  ArrowRight,
  ArrowLeft,
  Camera,
  EyeOff,
  ShieldAlert,
  BookOpen,
  Sliders,
  Signal,
  SwitchCamera,
  MessageSquareText,
  ChevronDown,
  ChevronUp,
  Share2,
  Download,
  Award,
  Send,
  Check,
  PhoneOff,
} from 'lucide-react';

// --- BESPOKE EDITORIAL FONT & GLASS SYSTEM ---
const GlobalEditorialStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap');

    .font-display {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
      letter-spacing: -0.025em;
    }
    .font-editorial-serif {
      font-family: 'Instrument Serif', Georgia, serif;
      letter-spacing: -0.01em;
    }
    .font-body {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif;
    }
    .glass-surface {
      background: linear-gradient(155deg, rgba(255, 255, 255, 0.90) 0%, rgba(255, 255, 255, 0.68) 100%);
      backdrop-filter: blur(28px) saturate(135%);
      -webkit-backdrop-filter: blur(28px) saturate(135%);
      border: 1px solid rgba(255, 255, 255, 0.96);
      box-shadow:
        0 24px 48px -14px rgba(37, 37, 37, 0.11),
        0 8px 20px -6px rgba(23, 105, 232, 0.06),
        inset 0 2px 1.5px 0 rgba(255, 255, 255, 1),
        inset 0 -1px 1px 0 rgba(37, 37, 37, 0.03);
    }
    .glass-pill {
      background: linear-gradient(180deg, rgba(255, 255, 255, 0.94) 0%, rgba(255, 255, 255, 0.78) 100%);
      backdrop-filter: blur(16px);
      -webkit-backdrop-filter: blur(16px);
      border: 1px solid rgba(255, 255, 255, 0.98);
      box-shadow: 0 6px 16px -4px rgba(37, 37, 37, 0.07), inset 0 1px 0 rgba(255, 255, 255, 1);
    }
    .glass-input {
      background: rgba(255, 255, 255, 0.88);
      border: 1px solid rgba(37, 37, 37, 0.12);
      box-shadow: inset 0 2px 5px rgba(37, 37, 37, 0.04), 0 1px 0 rgba(255, 255, 255, 0.9);
    }
    .shiny-primary-btn {
      background: linear-gradient(125deg, #1769E8 0%, #3484FF 45%, #FF873D 100%);
      border: 1px solid rgba(255, 255, 255, 0.65);
      box-shadow:
        0 14px 28px -8px rgba(23, 105, 232, 0.38),
        0 6px 16px -4px rgba(255, 135, 61, 0.28),
        inset 0 1.5px 1.5px rgba(255, 255, 255, 0.8);
    }
    .shiny-ink-btn {
      background: linear-gradient(125deg, #252525 0%, #1769E8 55%, #FF5C55 100%);
      border: 1px solid rgba(255, 255, 255, 0.45);
      box-shadow:
        0 14px 28px -8px rgba(37, 37, 37, 0.34),
        0 6px 16px -4px rgba(255, 92, 85, 0.24),
        inset 0 1.5px 1px rgba(255, 255, 255, 0.45);
    }
    .shiny-lime-btn {
      background: linear-gradient(125deg, #E5F52D 0%, #B8F52D 50%, #FF873D 100%);
      border: 1px solid rgba(255, 255, 255, 0.85);
      box-shadow:
        0 14px 28px -8px rgba(229, 245, 45, 0.55),
        0 6px 16px -4px rgba(255, 135, 61, 0.25),
        inset 0 1.5px 1.5px rgba(255, 255, 255, 0.9);
    }
    .shiny-pill-btn {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(229, 245, 45, 0.22) 50%, rgba(23, 105, 232, 0.16) 100%);
      border: 1px solid rgba(255, 255, 255, 0.98);
      box-shadow: 0 8px 18px -5px rgba(37, 37, 37, 0.1), inset 0 1px 0 rgba(255, 255, 255, 1);
    }
    .agora-dark-glass {
      background: rgba(18, 21, 29, 0.72);
      backdrop-filter: blur(22px) saturate(160%);
      -webkit-backdrop-filter: blur(22px) saturate(160%);
      border: 1px solid rgba(255, 255, 255, 0.16);
      box-shadow: 0 14px 34px rgba(0, 0, 0, 0.35);
    }
    .film-grain {
      background-image: radial-gradient(rgba(37, 37, 37, 0.045) 1px, transparent 0);
      background-size: 18px 18px;
    }
    @keyframes eqPulse {
      0%, 100% { transform: scaleY(0.35); }
      50% { transform: scaleY(1); }
    }
    .animate-eq-1 { animation: eqPulse 0.75s ease-in-out infinite; }
    .animate-eq-2 { animation: eqPulse 0.55s ease-in-out 0.15s infinite; }
    .animate-eq-3 { animation: eqPulse 0.85s ease-in-out 0.3s infinite; }
    .certificate-foil {
      background:
        radial-gradient(circle at 12% 14%, rgba(229, 245, 45, 0.38), transparent 44%),
        radial-gradient(circle at 88% 18%, rgba(255, 135, 61, 0.34), transparent 46%),
        radial-gradient(circle at 82% 86%, rgba(23, 105, 232, 0.34), transparent 50%),
        linear-gradient(155deg, rgba(255, 255, 255, 0.96) 0%, rgba(247, 241, 229, 0.92) 100%);
      box-shadow:
        0 32px 70px -16px rgba(37, 37, 37, 0.25),
        0 0 0 1px rgba(255, 255, 255, 1),
        inset 0 2px 4px rgba(255, 255, 255, 1);
    }
  `}</style>
);

// --- BRAND & MOOD HELPERS ---
const getVibeDetails = (val) => {
  if (val <= 33) {
    return {
      zone: 'Low Battery',
      emoji: '🪫',
      color: '#1769E8',
      glow: 'rgba(23, 105, 232, 0.24)',
      textColor: '#FFFFFF',
      tagline: 'Quiet company, late-night tea, zero small-talk pressure.',
      subtags: ['Late-Night Tea', 'Lo-Fi Brainrot', 'Quiet Company', 'Overthinking'],
    };
  }
  if (val <= 66) {
    return {
      zone: 'Casual Chill',
      emoji: '✌️',
      color: '#E5F52D',
      glow: 'rgba(229, 245, 45, 0.34)',
      textColor: '#252525',
      tagline: 'Easy banter, hot takes, and spontaneous curiosity.',
      subtags: ['Shower Thoughts', 'Music Swap', 'Coffee Break', 'Storytime'],
    };
  }
  return {
    zone: 'Chaotic Energy',
    emoji: '🔥',
    color: '#FF873D',
    glow: 'rgba(255, 135, 61, 0.28)',
    textColor: '#252525',
    tagline: 'Unhinged debates, rapid-fire laughs, pure main-character energy.',
    subtags: ['Hot Takes', 'Conspiracy Hour', 'Fast Talker', 'Pure Chaos'],
  };
};

const DEBATE_PROMPTS = [
  {
    id: 'dp-1',
    question: 'Is cereal technically a cold soup, or is society lying to itself?',
    category: 'Absurd Food Law',
  },
  {
    id: 'dp-2',
    question: 'Would you rather fight one horse-sized duck or 100 duck-sized horses?',
    category: 'Classic Chaos',
  },
  {
    id: 'dp-3',
    question: 'Should replying "k" in a group chat carry a 24-hour timeout?',
    category: 'Internet Etiquette',
  },
  {
    id: 'dp-4',
    question: 'If animals could talk, which species would be the rudest?',
    category: 'Wildcard',
  },
];

const INITIAL_ROLODEX = [
  {
    id: 'rol-1',
    alias: 'Neon Mango #412',
    avatarSeed: 'NM',
    badgeColor: '#E5F52D',
    vibeZone: 'Chaotic Energy',
    metDate: 'Nov 18, 2026',
    promptTopic: 'Is cereal technically a cold soup?',
    note: 'Defended cold soup theory for 180s straight. Great energy!',
  },
  {
    id: 'rol-2',
    alias: 'Midnight Chai #109',
    avatarSeed: 'MC',
    badgeColor: '#1769E8',
    vibeZone: 'Low Battery',
    metDate: 'Nov 15, 2026',
    promptTopic: 'Best rainy-day comfort movie?',
    note: 'Recommended 3 indie films. Super chill vibe.',
  },
];

const INITIAL_MEMES = [
  {
    id: 'm-1',
    mood: 'Low Battery',
    title: 'Social Battery at 4%',
    caption: 'Me entering a 180s call knowing I have a hard exit at 0:00.',
    accent: '#1769E8',
    stolen: true,
  },
  {
    id: 'm-2',
    mood: 'Chaotic Energy',
    title: 'Debate Mode Activated',
    caption: 'When the prompt asks if hotdogs are tacos and you have 2 minutes left.',
    accent: '#FF873D',
    stolen: false,
  },
  {
    id: 'm-3',
    mood: 'Casual Chill',
    title: 'Zero Small Talk',
    caption: 'Skipping "what do you do for work" straight to ranking snacks.',
    accent: '#E5F52D',
    stolen: false,
  },
  {
    id: 'm-4',
    mood: 'Chaotic Energy',
    title: '5-Second Decision Sweat',
    caption: 'Trying to hit Keep in Touch before the 5-second fuse vanishes.',
    accent: '#FF5C55',
    stolen: true,
  },
];

const INITIAL_APPS = [
  {
    id: 'APP-901',
    handle: 'kavya_writes',
    age: 23,
    liveness: 'Verified Selfie',
    inviteCode: 'LATE-NIGHT-24',
    languages: ['English', 'Hindi'],
    promptAnswer: 'I can rank every biscuit in India in under 90 seconds.',
    status: 'Pending',
  },
  {
    id: 'APP-902',
    handle: 'rohan_frames',
    age: 26,
    liveness: 'Verified Selfie',
    inviteCode: 'WAITLIST',
    languages: ['English'],
    promptAnswer: 'Ask me about street photography at 2 AM.',
    status: 'Pending',
  },
];

const INITIAL_REPORTS = [
  {
    id: 'REP-44',
    reportedAlias: 'Turbo Ghost #88',
    reportedMemberId: 'USR-772',
    reason: 'Two distinct approved-member reports within 24h',
    autoAction: 'Auto-Suspended · Awaiting Human Review',
    evidenceStatus: '2 Blurred Safety Frames Attached (Consent Logged)',
  },
];

// ============================================================================
// SHARED UI ATOMS & NAVIGATION COMPONENTS
// ============================================================================

const StickerBadge = ({
  children,
  bg = 'rgba(255,255,255,0.88)',
  color = '#252525',
  rotate = -2,
  className = '',
}) => (
  <span
    style={{
      backgroundColor: bg,
      color,
      transform: `rotate(${rotate}deg)`,
    }}
    className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full border border-white/95 font-extrabold text-[11px] uppercase tracking-wider shadow-[0_8px_20px_-6px_rgba(37,37,37,0.14),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl select-none transition-transform duration-300 hover:scale-105 ${className}`}
  >
    {children}
  </span>
);

const HandDrawnSparkle = ({ className = 'w-4 h-4 text-[#1769E8]' }) => (
  <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M12 1C12.4 7.2 16.8 11.6 23 12C16.8 12.4 12.4 16.8 12 23C11.6 16.8 7.2 12.4 1 12C7.2 11.6 11.6 7.2 12 1Z" />
  </svg>
);

const PhaseTag = ({ phase }) => {
  const styles = {
    1: { label: 'PHASE 1 · LIVE', bg: '#E5F52D', color: '#252525' },
    2: { label: 'PHASE 2 · ENGAGEMENT', bg: '#FF873D', color: '#252525' },
    3: { label: 'PHASE 3 · ROADMAP', bg: '#1769E8', color: '#FFFFFF' },
  }[phase];

  return (
    <span
      style={{ backgroundColor: styles.bg, color: styles.color }}
      className="inline-block px-3 py-0.5 rounded-full border border-white/80 font-extrabold text-[10px] uppercase tracking-wider shadow-2xs"
    >
      {styles.label}
    </span>
  );
};

const TopHeader = ({ activeView, setActiveView, setEntryStep, setMemberSubView }) => (
  <header className="sticky top-0 z-40 bg-[#F7F1E5]/82 backdrop-blur-2xl border-b border-white/90 shadow-[0_2px_16px_rgba(37,37,37,0.04)] pt-[env(safe-area-inset-top)]">
    <div className="max-w-5xl mx-auto px-3.5 sm:px-6 h-14 flex items-center justify-between gap-2">
      <button
        type="button"
        onClick={() => {
          setActiveView('onboarding-entry');
          setEntryStep(1);
        }}
        className="flex items-center gap-2 cursor-pointer group shrink-0"
        aria-label="Brekup.com Home"
      >
        {/* Crisp Geometric Heart Emblem */}
        <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-[#FF5C55] via-[#FF873D] to-[#1769E8] border border-white/90 shadow-[0_6px_16px_rgba(255,92,85,0.28)] flex items-center justify-center transition-transform duration-300 group-hover:rotate-[-4deg] group-hover:scale-105">
          <svg
            viewBox="0 0 24 24"
            className="w-5 h-5 text-white drop-shadow-2xs"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 20.5C12 20.5 3.5 14.8 3.5 8.6C3.5 5.8 5.7 3.7 8.4 3.7C10.1 3.7 11.4 4.5 12 5.6C12.6 4.5 13.9 3.7 15.6 3.7C18.3 3.7 20.5 5.8 20.5 8.6C20.5 14.8 12 20.5 12 20.5Z" />
          </svg>
          <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#E5F52D] border border-[#252525]/20" />
        </div>

        <div className="flex items-baseline">
          <span className="font-display font-extrabold text-[19px] sm:text-xl tracking-tight text-[#252525]">
            brekup
          </span>
          <span className="font-display font-extrabold text-[15px] sm:text-base tracking-tight text-[#1769E8]">
            .com
          </span>
        </div>
      </button>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveView('member');
            setMemberSubView('dashboard');
          }}
          className="px-3 sm:px-4 py-1.5 sm:py-2 rounded-full shiny-pill-btn text-[11px] sm:text-xs font-bold text-[#252525] hover:brightness-105 active:scale-95 transition-all cursor-pointer whitespace-nowrap"
        >
          <span className="hidden sm:inline">Already in? </span>
          <span className="font-extrabold text-[#1769E8]">Log in</span>
        </button>
      </div>
    </div>
  </header>
);

const MobileBottomDock = ({ activeView, memberSubView, setActiveView, setMemberSubView }) => {
  if (activeView === 'member' && memberSubView === 'call') return null;

  const tabs = [
    { id: 'onboarding-entry', label: 'Join', icon: Sparkles },
    { id: 'member', label: 'Vibe Dial', icon: Zap },
    { id: 'rolodex-shortcut', label: 'Rolodex', icon: Users },
    { id: 'how-it-works', label: 'Rules', icon: BookOpen },
    { id: 'admin', label: 'Admin', icon: Sliders },
  ];

  return (
    <nav className="md:hidden fixed bottom-[max(0.65rem,env(safe-area-inset-bottom))] inset-x-2.5 z-40 glass-surface rounded-[26px] p-1">
      <div className="grid grid-cols-5 gap-0.5">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive =
            (tab.id === 'rolodex-shortcut' &&
              activeView === 'member' &&
              memberSubView === 'rolodex') ||
            (tab.id === 'member' &&
              activeView === 'member' &&
              memberSubView !== 'rolodex') ||
            activeView === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                if (tab.id === 'rolodex-shortcut') {
                  setActiveView('member');
                  setMemberSubView('rolodex');
                } else {
                  setActiveView(tab.id);
                  if (tab.id === 'member') setMemberSubView('dashboard');
                }
              }}
              className={`min-h-[46px] py-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold transition-all active:scale-95 cursor-pointer ${isActive
                ? 'bg-[#E5F52D] text-[#252525] shadow-sm'
                : 'text-[#252525]/65 hover:text-[#252525]'
                }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-full px-0.5">{tab.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};

// ============================================================================
// PAGE 1: PUBLIC LANDING & 4-STEP INVITE ONBOARDING PAGE
// ============================================================================

const EditorialPosterCard = ({ entryStep }) => {
  const posterPhotos = {
    1: {
      url: 'https://images.pexels.com/photos/3184423/pexels-photo-3184423.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Two friends laughing candidly during a spontaneous hangout',
      location: 'MUMBAI · 11:42 PM',
    },
    2: {
      url: 'https://images.pexels.com/photos/3755761/pexels-photo-3755761.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Candid smiling portrait in warm evening light',
      location: 'BENGALURU · VERIFIED',
    },
    3: {
      url: 'https://images.pexels.com/photos/2422293/pexels-photo-2422293.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Friends sharing laughs together outdoors',
      location: 'DELHI · 18+ REAL',
    },
    4: {
      url: 'https://images.pexels.com/photos/1587009/pexels-photo-1587009.jpeg?auto=compress&cs=tinysrgb&w=900',
      alt: 'Candid joyful moment with bright street energy',
      location: 'HYDERABAD · LIVE',
    },
  };

  const currentPhoto = posterPhotos[entryStep] || posterPhotos[1];

  return (
    <div className="relative w-full aspect-[4/3] sm:aspect-[4/3] lg:h-[560px] lg:aspect-auto rounded-[30px] sm:rounded-[36px] p-2 sm:p-2.5 glass-surface select-none">
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -top-3 left-1/2 -translate-x-1/2 w-24 h-6 rounded-md bg-white/55 backdrop-blur-md border border-white/80 shadow-xs -rotate-2 z-20"
      />

      <div className="relative h-full w-full rounded-[24px] sm:rounded-[28px] overflow-hidden flex flex-col justify-between p-3.5 sm:p-6 bg-[#1F2430]">
        <img
          src={currentPhoto.url}
          alt={currentPhoto.alt}
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
          className="absolute inset-0 w-full h-full object-cover object-[50%_22%] contrast-[1.04] saturate-[1.08] transition-transform duration-700 hover:scale-[1.02]"
        />

        <div
          style={{
            background:
              'linear-gradient(180deg, rgba(18,20,28,0.34) 0%, rgba(18,20,28,0.06) 42%, rgba(18,20,28,0.84) 100%)',
          }}
          className="absolute inset-0 pointer-events-none"
        />

        <div className="relative z-10 flex items-start justify-between gap-2">
          <div className="flex flex-col items-start gap-1.5">
            <StickerBadge
              bg={entryStep === 2 ? '#FF5C55' : '#E5F52D'}
              color={entryStep === 2 ? '#FFFFFF' : '#252525'}
              rotate={-3}
              className="text-xs px-3.5 py-1.5"
            >
              {entryStep === 2 ? 'ALMOST IN' : '18+ ONLY'}
            </StickerBadge>
            <span className="px-2.5 py-0.5 rounded-full bg-black/35 backdrop-blur-md border border-white/25 text-[9px] font-bold tracking-widest text-white/85 uppercase">
              {currentPhoto.location}
            </span>
          </div>

          {entryStep === 2 ? (
            <div className="bg-white/92 backdrop-blur-2xl rounded-2xl border border-white shadow-[0_14px_28px_rgba(0,0,0,0.22)] px-3 py-2 rotate-1 max-w-[190px] sm:max-w-[225px]">
              <div className="flex items-center gap-1.5 text-[9px] font-extrabold uppercase tracking-wider text-[#252525]/60">
                <span className="w-2 h-2 rounded-full bg-[#FF5C55] animate-pulse" />
                <span>MESSAGES • NOW</span>
              </div>
              <p className="text-[11px] sm:text-xs font-extrabold text-[#252525] mt-0.5 leading-tight">
                Your Brekup code is <span className="text-[#1769E8]">846 916</span>
              </p>
            </div>
          ) : (
            <div className="w-14 h-14 sm:w-18 sm:h-18 rounded-full bg-[#E5F52D] border-2 border-white shadow-[0_12px_28px_rgba(0,0,0,0.24)] flex flex-col items-center justify-center rotate-12 shrink-0">
              <span className="font-display font-extrabold text-sm sm:text-xl leading-none text-[#252525]">
                180
              </span>
              <span className="font-extrabold text-[8px] uppercase tracking-wider text-[#252525] mt-0.5">
                SECONDS
              </span>
            </div>
          )}
        </div>

        <div className="relative z-10 space-y-2 mt-auto">
          <div className="flex flex-col items-start gap-1">
            <div className="bg-[#252525]/92 backdrop-blur-xl text-white px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-xl sm:rounded-2xl border border-white/20 shadow-lg -rotate-2">
              <span className="font-display font-extrabold text-base sm:text-2xl uppercase leading-none">
                {entryStep === 2 ? 'REAL PEOPLE' : 'STRANGERS.'}
              </span>
            </div>
            <div
              style={{
                backgroundColor: entryStep === 2 ? '#E5F52D' : '#FF873D',
                color: '#252525',
              }}
              className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-xl sm:rounded-2xl border border-white shadow-lg rotate-1"
            >
              <span className="font-display font-extrabold text-base sm:text-2xl uppercase leading-none">
                {entryStep === 2 ? 'ONLY.' : 'NOT FOR LONG.'}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-1 sm:gap-1.5 pt-0.5">
            {(entryStep === 2
              ? ['NO BOTS', 'NO CATFISH', 'NO BULL']
              : ['180S CHATS', '100% VERIFIED', '0 SWIPES']
            ).map((chip) => (
              <span
                key={chip}
                className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full bg-white/90 backdrop-blur-md text-[#252525] border border-white text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shadow-xs"
              >
                {chip}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

const LandingOnboardingPage = ({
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
      <div className="max-w-6xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-8 pb-28 relative z-10">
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
                <>
                  <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#252525] uppercase leading-tight">
                    GOOD COMPANY.
                    <span className="flex items-center gap-2 font-editorial-serif italic font-normal lowercase text-[#1769E8] text-2xl sm:text-3xl mt-0.5">
                      by invitation. <HandDrawnSparkle className="w-4 h-4 text-[#1769E8]" />
                    </span>
                  </h1>
                  <p className="mt-2 text-xs sm:text-sm font-medium text-[#252525]/75 max-w-md leading-relaxed">
                    Live video chats with verified strangers, 180 seconds at a time. Strictly platonic.
                  </p>
                </>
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
                <>
                  <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#252525] uppercase leading-tight">
                    18+ & REAL FACE.
                    <span className="flex items-center gap-2 font-editorial-serif italic font-normal lowercase text-[#1769E8] text-2xl sm:text-3xl mt-0.5">
                      keep it human. <HandDrawnSparkle className="w-4 h-4 text-[#1769E8]" />
                    </span>
                  </h1>
                  <p className="mt-2 text-xs sm:text-sm font-medium text-[#252525]/75">
                    Quick liveness check & consent ledger. No fake profiles, no raw video stored.
                  </p>
                </>
              )}

              {entryStep === 4 && (
                <>
                  <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-[#252525] uppercase leading-tight">
                    VIBE CHECK.
                    <span className="flex items-center gap-2 font-editorial-serif italic font-normal lowercase text-[#1769E8] text-2xl sm:text-3xl mt-0.5">
                      almost ready. <HandDrawnSparkle className="w-4 h-4 text-[#1769E8]" />
                    </span>
                  </h1>
                  <p className="mt-2 text-xs sm:text-sm font-medium text-[#252525]/75">
                    Pick your launch languages and drop one fun conversation starter for manual review.
                  </p>
                </>
              )}
            </div>

            <div className="relative glass-surface rounded-[28px] sm:rounded-[34px] p-4 sm:p-7">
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
                    <button
                      type="button"
                      onClick={() => setEntryStep(1)}
                      className="text-[#1769E8] underline font-bold cursor-pointer"
                    >
                      Edit
                    </button>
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
                    <span>Your number stays private. We only use it to keep Brekup safe.</span>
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
                    Enter Brekup Playground <Sparkles className="w-4 h-4 text-white" />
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

const VibeDial = ({ value, onChange, selectedSubtag, onSelectSubtag }) => {
  const dialRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const info = getVibeDetails(value);

  const updateFromPointer = (clientX, clientY) => {
    if (!dialRef.current) return;
    const rect = dialRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const rad = Math.atan2(clientY - cy, clientX - cx);
    let deg = (rad * 180) / Math.PI + 90;
    if (deg < 0) deg += 360;
    let normalized = (deg - 225 + 360) % 360;
    if (normalized > 270) {
      normalized = normalized > 315 ? 0 : 270;
    }
    const nextVal = Math.round((normalized / 270) * 100);
    onChange(Math.max(0, Math.min(100, nextVal)));
  };

  useEffect(() => {
    if (!dragging) return;
    const onMove = (e) => {
      const point = e.touches ? e.touches[0] : e;
      if (point) updateFromPointer(point.clientX, point.clientY);
    };
    const onUp = () => setDragging(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, [dragging]);

  const knobAngle = -135 + (value / 100) * 270;
  const ticks = Array.from({ length: 28 }, (_, i) => -135 + (i / 27) * 270);

  return (
    <div className="flex flex-col items-center">
      <div
        ref={dialRef}
        onMouseDown={(e) => {
          setDragging(true);
          updateFromPointer(e.clientX, e.clientY);
        }}
        onTouchStart={(e) => {
          setDragging(true);
          if (e.touches[0]) updateFromPointer(e.touches[0].clientX, e.touches[0].clientY);
        }}
        style={{
          boxShadow: `0 28px 56px -14px ${info.glow}, inset 0 2px 3px rgba(255,255,255,0.95)`,
        }}
        className="relative w-56 h-56 xs:w-64 xs:h-64 sm:w-72 sm:h-72 rounded-full bg-white/55 backdrop-blur-2xl border border-white/90 flex items-center justify-center select-none cursor-grab active:cursor-grabbing touch-none transition-shadow duration-500"
      >
        {ticks.map((angle, idx) => {
          const tickVal = Math.round((idx / 27) * 100);
          const isLit = tickVal <= value;
          return (
            <div
              key={angle}
              style={{ transform: `rotate(${angle}deg)` }}
              className="absolute inset-2.5 pointer-events-none"
            >
              <span
                className={`block mx-auto w-[2px] rounded-full transition-colors ${idx % 9 === 0 ? 'h-2.5' : 'h-1.5'
                  } ${isLit ? 'bg-[#252525]' : 'bg-[#252525]/20'}`}
              />
            </div>
          );
        })}

        <div
          style={{
            background: `conic-gradient(from 225deg, #1769E8 0deg 90deg, #E5F52D 90deg 180deg, #FF873D 180deg 270deg, rgba(37,37,37,0.08) 270deg 360deg)`,
          }}
          className="absolute inset-5 sm:inset-6 rounded-full p-[3px] shadow-inner opacity-95"
        />

        <div className="relative w-36 h-36 sm:w-44 sm:h-44 rounded-full bg-white/95 backdrop-blur-2xl border border-white shadow-[0_14px_34px_rgba(37,37,37,0.12),inset_0_2px_4px_rgba(255,255,255,1)] flex flex-col items-center justify-center text-center p-2.5 sm:p-3 z-10">
          <span className="text-xl sm:text-2xl leading-none mb-0.5">{info.emoji}</span>
          <button
            type="button"
            onMouseDown={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              const randomVibe = Math.floor(Math.random() * 101);
              onChange(randomVibe);
            }}
            title="Tap to randomize Vibe Energy"
            className="group flex flex-col items-center justify-center cursor-pointer active:scale-95 transition-transform"
          >
            <span className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight text-[#252525] leading-none group-hover:text-[#1769E8] transition-colors">
              {value}
            </span>
            <span className="text-[9px] font-extrabold uppercase tracking-[0.18em] text-[#252525]/45 mt-1">
              ENERGY · TAP🎲
            </span>
          </button>
          <span
            style={{ backgroundColor: info.color, color: info.textColor }}
            className="mt-1.5 sm:mt-2 px-2.5 sm:px-3 py-0.5 rounded-full border border-[#252525]/12 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shadow-2xs"
          >
            {info.zone}
          </span>
        </div>

        <div
          style={{ transform: `rotate(${knobAngle}deg)` }}
          className="absolute inset-3 pointer-events-none z-20 transition-transform duration-75"
        >
          <div className="w-8 h-8 rounded-full bg-[#252525] border-2 border-white mx-auto -mt-1.5 shadow-[0_6px_14px_rgba(0,0,0,0.3)] flex items-center justify-center">
            <span className="w-2 h-2 rounded-full bg-white" />
          </div>
        </div>
      </div>

      <div className="w-full max-w-sm mt-7 space-y-4">
        <input
          type="range"
          min={0}
          max={100}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          aria-label="Vibe Dial Energy Level"
          className="w-full accent-[#1769E8] cursor-pointer"
        />
        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
          {[
            { label: '🪫 Low', full: '🪫 Low (0–33)', val: 18 },
            { label: '✌️ Chill', full: '✌️ Chill (34–66)', val: 50 },
            { label: '🔥 Chaos', full: '🔥 Chaos (67–100)', val: 85 },
          ].map((preset) => {
            const isSelected =
              (preset.val <= 33 && value <= 33) ||
              (preset.val > 33 && preset.val <= 66 && value > 33 && value <= 66) ||
              (preset.val > 66 && value > 66);
            return (
              <button
                key={preset.label}
                type="button"
                onClick={() => onChange(preset.val)}
                className={`py-2.5 px-1.5 sm:px-2 rounded-2xl text-[11px] sm:text-xs font-extrabold border transition-all cursor-pointer backdrop-blur-md ${isSelected
                  ? 'bg-[#252525] text-white border-[#252525] shadow-[0_10px_20px_-6px_rgba(37,37,37,0.3)] scale-[1.02]'
                  : 'glass-pill text-[#252525] hover:bg-white'
                  }`}
              >
                <span className="sm:hidden">{preset.label}</span>
                <span className="hidden sm:inline">{preset.full}</span>
              </button>
            );
          })}
        </div>

        <p className="text-center text-xs sm:text-sm font-semibold text-[#252525]/80">
          “{info.tagline}”
        </p>

        <div className="flex flex-wrap justify-center gap-1.5 pt-1">
          {info.subtags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => onSelectSubtag(selectedSubtag === tag ? '' : tag)}
              className={`px-3 py-1 rounded-full text-[11px] font-bold border backdrop-blur-md transition-all cursor-pointer ${selectedSubtag === tag
                ? 'bg-[#1769E8] text-white border-white shadow-xs'
                : 'glass-pill text-[#252525]/75 hover:bg-white'
                }`}
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

const VibeDashboardPage = ({
  showWelcomeConfetti,
  setShowWelcomeConfetti,
  memberProfile,
  rolodex,
  vibeValue,
  setVibeValue,
  selectedSubtag,
  setSelectedSubtag,
  startMatching,
  setMemberSubView,
  copiedCode,
  setCopiedCode,
  memes,
  setMemes,
  showToast,
}) => {
  const [sharedMemeId, setSharedMemeId] = useState(null);
  const currentVibe = getVibeDetails(vibeValue);
  const moodMatchedMemes = memes.filter((m) => m.mood === currentVibe.zone);
  const displayMemes = moodMatchedMemes.length > 0 ? moodMatchedMemes : memes.slice(0, 2);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-28">
      {showWelcomeConfetti && (
        <div className="mb-4 p-4 rounded-3xl glass-surface flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#1769E8] shrink-0" />
            <p className="text-xs sm:text-sm font-extrabold text-[#252525]">
              You’re in! Dial your energy below and tap “Find My Vibe” for your first 180-second match.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowWelcomeConfetti(false)}
            className="p-1.5 rounded-full bg-white/90 border border-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1769E8]">
            APPROVED 18+ MEMBER · {memberProfile.languages.join(' / ')}
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#252525] tracking-tight">
            Hey, {memberProfile.alias} 👋
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMemberSubView('rolodex')}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-[#E5F52D] to-[#FF873D] text-[#252525] border border-white text-xs font-extrabold shadow-sm hover:brightness-105 transition-all cursor-pointer"
          >
            Rolodex ({rolodex.length})
          </button>
          <button
            type="button"
            onClick={() => setMemberSubView('memes')}
            className="px-4 py-2 rounded-full bg-gradient-to-r from-[#1769E8] to-[#FF5C55] text-white border border-white text-xs font-extrabold shadow-sm hover:brightness-105 transition-all cursor-pointer"
          >
            Memes ({memes.length})
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 glass-surface rounded-[36px] p-5 sm:p-8">
          <div className="flex items-center justify-between mb-5">
            <StickerBadge bg="#E5F52D" color="#252525" rotate={-2}>
              SIGNATURE VIBE DIAL
            </StickerBadge>
            <span className="px-3 py-1 rounded-full glass-pill text-xs font-extrabold text-[#252525]/80">
              {memberProfile.dailyTokensRemaining}/{memberProfile.dailyTokensMax} Daily Tries
            </span>
          </div>

          <VibeDial
            value={vibeValue}
            onChange={setVibeValue}
            selectedSubtag={selectedSubtag}
            onSelectSubtag={setSelectedSubtag}
          />

          <button
            type="button"
            onClick={startMatching}
            className="mt-7 w-full py-3.5 rounded-full shiny-lime-btn text-[#252525] font-extrabold text-sm sm:text-base hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            Find My Vibe (180s Call) <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {/* Live Vibe Meme Drop & Instant Share Card */}
          <div className="glass-surface rounded-[30px] p-5 sm:p-6">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2">
                <h2 className="font-extrabold text-lg text-[#252525]">Vibe Meme Drop</h2>
                <span
                  style={{ backgroundColor: currentVibe.color, color: currentVibe.textColor }}
                  className="px-2.5 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider border border-white/80"
                >
                  {currentVibe.zone}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMemberSubView('memes')}
                className="text-xs font-extrabold text-[#1769E8] underline cursor-pointer"
              >
                Full Vault
              </button>
            </div>
            <p className="text-xs font-semibold text-[#252525]/70 mb-3.5">
              Memes synced to your dial ({vibeValue}/100). Send to Rolodex sparks or share to Stories.
            </p>

            <div className="space-y-2.5">
              {displayMemes.map((meme) => {
                const isJustShared = sharedMemeId === meme.id;
                return (
                  <div
                    key={meme.id}
                    className="p-3.5 rounded-2xl bg-white/65 backdrop-blur-md border border-white/95 shadow-xs space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-extrabold text-sm text-[#252525] block">
                          {meme.title}
                        </span>
                        <p className="text-[11px] font-semibold text-[#252525]/75 mt-0.5 leading-snug">
                          “{meme.caption}”
                        </p>
                      </div>
                      <span
                        style={{ backgroundColor: meme.accent }}
                        className="w-3 h-3 rounded-full border border-white shrink-0 mt-1"
                      />
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          setMemes((prev) =>
                            prev.map((m) => (m.id === meme.id ? { ...m, stolen: true } : m))
                          );
                          const targetSpark = rolodex[0]?.alias || 'your Rolodex';
                          setSharedMemeId(meme.id);
                          setTimeout(() => setSharedMemeId(null), 2200);
                          showToast(`Sent "${meme.title}" to ${targetSpark}!`);
                        }}
                        className="flex-1 py-2 px-3 rounded-full bg-[#252525] text-[#E5F52D] text-[11px] font-extrabold flex items-center justify-center gap-1.5 hover:brightness-110 transition-all cursor-pointer"
                      >
                        {isJustShared ? (
                          <>
                            <Check className="w-3.5 h-3.5" /> Sent to Spark
                          </>
                        ) : (
                          <>
                            <Send className="w-3 h-3" /> Send to Spark
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (navigator?.clipboard?.writeText) {
                            navigator.clipboard.writeText(
                              `${meme.title}: "${meme.caption}" — dialed at ${vibeValue}/100 on brekup.com`
                            );
                          }
                          showToast('Meme card copied for Instagram / WhatsApp Story!');
                        }}
                        className="py-2 px-3.5 rounded-full shiny-pill-btn text-[#252525] text-[11px] font-extrabold flex items-center gap-1 hover:brightness-105 transition-all cursor-pointer"
                      >
                        <Share2 className="w-3 h-3 text-[#1769E8]" /> Share
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="glass-surface rounded-[30px] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-2">
              <h2 className="font-extrabold text-lg text-[#252525]">Your Invite Passes</h2>
              <span className="px-2.5 py-0.5 rounded-full glass-pill text-[10px] font-extrabold text-[#1769E8]">
                3 / MEMBER +1/MO
              </span>
            </div>
            <p className="text-xs font-semibold text-[#252525]/70 mb-3.5">
              Single-use passes for friends you trust. Monthly +1 refill in good standing.
            </p>

            <div className="space-y-2.5">
              {memberProfile.inviteCodes.map((inv) => (
                <div
                  key={inv.code}
                  className={`px-4 py-3 rounded-2xl border border-white/85 bg-white/48 backdrop-blur-md flex items-center justify-between ${inv.used ? 'opacity-55' : 'shadow-xs'
                    }`}
                >
                  <div>
                    <span className="font-extrabold text-sm tracking-wider text-[#252525]">
                      {inv.code}
                    </span>
                    <span className="block text-[10px] font-semibold text-[#252525]/65">
                      {inv.used ? `Claimed by ${inv.usedBy}` : 'Available · Single-use'}
                    </span>
                  </div>
                  {!inv.used && (
                    <button
                      type="button"
                      onClick={() => {
                        setCopiedCode(inv.code);
                        showToast(`Copied invite code ${inv.code}!`);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#1769E8] to-[#FF873D] text-white border border-white text-xs font-extrabold flex items-center gap-1 cursor-pointer shadow-xs"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedCode === inv.code ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="glass-surface rounded-[30px] p-5 sm:p-6">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-extrabold text-lg text-[#252525]">Recent Sparks</h2>
              <button
                type="button"
                onClick={() => setMemberSubView('rolodex')}
                className="text-xs font-extrabold text-[#1769E8] underline cursor-pointer"
              >
                View All
              </button>
            </div>
            <div className="space-y-2.5">
              {rolodex.slice(0, 2).map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white/45 backdrop-blur-md border border-white/85 flex items-center justify-between gap-2"
                >
                  <div>
                    <span className="font-extrabold text-sm text-[#252525] block">{item.alias}</span>
                    <span className="text-[11px] font-semibold text-[#252525]/70 line-clamp-1">
                      {item.note}
                    </span>
                  </div>
                  <span
                    style={{
                      backgroundColor: item.badgeColor,
                      color: item.badgeColor === '#1769E8' ? '#FFFFFF' : '#252525',
                    }}
                    className="px-2.5 py-0.5 rounded-full border border-white text-[10px] font-extrabold shrink-0 shadow-xs"
                  >
                    {item.vibeZone}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ============================================================================
// PAGE 3: MATCHING QUEUE PAGE (15S MAX, WIDENS EVERY 3S)
// ============================================================================

const MatchingQueuePage = ({
  vibeValue,
  matchElapsed,
  matchWindowLabel,
  matchFailed,
  languages,
  onCancel,
  onRetry,
}) => {
  const currentVibe = getVibeDetails(vibeValue);
  return (
    <div className="min-h-[calc(100dvh-4rem)] flex flex-col items-center justify-center px-4 py-8 text-center">
      <div className="w-full max-w-md bg-white/75 backdrop-blur-2xl rounded-[32px] border border-white/95 shadow-[0_28px_60px_-14px_rgba(23,105,232,0.25),inset_0_1px_1px_rgba(255,255,255,1)] p-6 sm:p-8 relative">
        <StickerBadge bg={currentVibe.color} color={currentVibe.textColor} rotate={-3} className="mb-4">
          {currentVibe.emoji} {currentVibe.zone} · {vibeValue}/100
        </StickerBadge>

        {!matchFailed ? (
          <>
            <div className="relative w-24 h-24 mx-auto my-4 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-[#E5F52D] animate-ping opacity-40" />
              <div className="relative w-20 h-20 rounded-full bg-[#1769E8] border-2 border-white flex items-center justify-center text-white font-extrabold text-xl shadow-[0_12px_28px_rgba(23,105,232,0.45)]">
                {15 - matchElapsed}s
              </div>
            </div>

            <h2 className="text-xl sm:text-2xl font-extrabold text-[#252525] tracking-tight">
              Finding your kind of chaos...
            </h2>
            <p className="mt-2 text-xs sm:text-sm font-bold text-[#1769E8]">{matchWindowLabel}</p>
            <p className="mt-1 text-[11px] font-medium text-[#252525]/60">
              Matched by Vibe + Language ({languages.join(' / ')}) only. No gender or location filters.
            </p>

            <button
              type="button"
              onClick={onCancel}
              className="mt-6 w-full py-3.5 rounded-full bg-white/80 backdrop-blur-md text-[#252525] font-extrabold text-sm border border-white hover:bg-[#FF5C55] hover:text-white transition-all cursor-pointer shadow-sm"
            >
              Cancel Queue (0 Tokens Used)
            </button>
          </>
        ) : (
          <>
            <h2 className="text-xl font-extrabold text-[#252525]">
              Nobody in that exact pocket right now
            </h2>
            <p className="mt-2 text-xs font-medium text-[#252525]/70">
              No token was deducted. Nudge your Vibe Dial or try again.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onRetry}
                className="py-3 rounded-full bg-[#1769E8] text-white font-extrabold text-sm shadow-md cursor-pointer"
              >
                Try Again
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="py-3 rounded-full bg-[#E5F52D] text-[#252525] font-extrabold text-sm shadow-md cursor-pointer"
              >
                Switch Vibe
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ============================================================================
// PAGE 4: AGORA-INSPIRED LIVE 180-SECOND VIDEO CALL PAGE
// ============================================================================

const AgoraLiveCallPage = ({
  currentPeer,
  callSecondsLeft,
  remoteBlurred,
  isMuted,
  setIsMuted,
  isCamOff,
  setIsCamOff,
  currentDebate,
  onCycleDebate,
  activeReaction,
  onTriggerReaction,
  tabHiddenWarning,
  setTabHiddenWarning,
  onEndCallToDecision,
  onSkipCall,
  reportModalOpen,
  setReportModalOpen,
  reportReason,
  setReportReason,
  onSubmitReport,
}) => {
  const [promptCollapsed, setPromptCollapsed] = useState(false);
  const [frontCamera, setFrontCamera] = useState(true);
  const urgent = callSecondsLeft <= 20;

  const formatTimer = (sec) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  return (
    <div className="min-h-[calc(100dvh-3.5rem)] max-w-5xl mx-auto px-2 sm:px-6 py-2 sm:py-4 flex flex-col">
      {/* Full-Viewport Agora-Style 1:1 Video Canvas */}
      <div className="relative flex-1 min-h-[calc(100dvh-4.75rem)] sm:min-h-[600px] rounded-[26px] sm:rounded-[30px] bg-[#0F1219] border border-white/25 shadow-[0_28px_70px_-12px_rgba(15,18,25,0.65)] overflow-hidden flex flex-col justify-between">
        {/* Remote Video Stream Simulation (Full-Bleed Candid Video Frame) */}
        <div
          className={`absolute inset-0 transition-all duration-700 ${remoteBlurred ? 'blur-xl scale-105' : 'blur-0 scale-100'
            }`}
        >
          <img
            src="https://images.pexels.com/photos/3762800/pexels-photo-3762800.jpeg?auto=compress&cs=tinysrgb&w=1200"
            alt="Remote video stream participant"
            onError={(e) => {
              e.currentTarget.style.display = 'none';
            }}
            className="w-full h-full object-cover object-[50%_20%]"
          />
          {/* Subtle Agora-style top & bottom cinema gradient for control legibility */}
          <div
            style={{
              background:
                'linear-gradient(180deg, rgba(11,14,20,0.68) 0%, rgba(11,14,20,0.05) 35%, rgba(11,14,20,0.12) 65%, rgba(11,14,20,0.86) 100%)',
            }}
            className="absolute inset-0"
          />
        </div>

        {/* TOP AGORA HUD: Remote Participant Pill, Network Telemetry & 180s Fuse */}
        <div className="relative z-20 p-2.5 sm:p-5 flex items-start justify-between gap-1.5 sm:gap-2">
          {/* Left: Peer Identity + Live Voice Equalizer + Network Quality */}
          <div className="flex flex-col gap-1 min-w-0">
            <div className="agora-dark-glass px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-2xl flex items-center gap-2 text-white max-w-full">
              {/* Live Audio Equalizer Bars */}
              <div className="flex items-end gap-0.5 h-3.5 px-0.5 shrink-0">
                <span className="w-1 h-3.5 rounded-full bg-[#E5F52D] animate-eq-1" />
                <span className="w-1 h-3.5 rounded-full bg-[#E5F52D] animate-eq-2" />
                <span className="w-1 h-3.5 rounded-full bg-[#E5F52D] animate-eq-3" />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-xs sm:text-sm leading-none truncate">
                    {currentPeer.alias}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-white/15 text-[9px] font-bold uppercase text-[#E5F52D] shrink-0">
                    {currentPeer.language}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1 text-[10px] font-semibold text-white/70 truncate">
                  <span className="inline-flex items-center gap-1 text-emerald-400 shrink-0">
                    <Signal className="w-3 h-3" /> HD · 22ms
                  </span>
                  <span className="hidden xs:inline">•</span>
                  <span className="hidden xs:inline truncate">{currentPeer.vibeZone}</span>
                </div>
              </div>
            </div>

            {/* Subtle Anti-Capture Watermark */}
            <span className="px-2 py-0.5 rounded-full bg-black/30 backdrop-blur-md text-[8px] sm:text-[9px] font-bold uppercase tracking-widest text-white/50 self-start truncate max-w-[200px] sm:max-w-none">
              {currentPeer.sessionWatermark}
            </span>
          </div>

          {/* Right: Fixed 180-Second Fuse Timer + PiP Self-View */}
          <div className="flex flex-col items-end gap-2 shrink-0">
            <div
              className={`px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full border font-extrabold text-xs sm:text-sm tracking-wider flex items-center gap-1.5 shadow-lg ${urgent
                ? 'bg-[#FF5C55] text-white border-white animate-pulse'
                : 'bg-[#E5F52D] text-[#252525] border-white'
                }`}
            >
              <Clock className="w-3.5 h-3.5" />
              <span>{formatTimer(callSecondsLeft)}</span>
            </div>

            {/* Agora-Style Floating Self-View PiP Card */}
            <div className="relative w-20 h-28 sm:w-32 sm:h-44 rounded-2xl overflow-hidden bg-[#1D2230] border-2 border-white/70 shadow-[0_14px_30px_rgba(0,0,0,0.45)] flex items-center justify-center">
              {!isCamOff ? (
                <img
                  src="https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=500"
                  alt="Your local camera preview"
                  className={`w-full h-full object-cover ${frontCamera ? 'scale-x-[-1]' : ''}`}
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-white/70 p-2 text-center">
                  <VideoOff className="w-5 h-5 mb-1" />
                  <span className="text-[10px] font-bold">Camera Off</span>
                </div>
              )}

              {/* PiP Footer Overlay */}
              <div className="absolute bottom-1.5 inset-x-1.5 px-2 py-0.5 rounded-lg bg-black/55 backdrop-blur-md flex items-center justify-between text-[9px] font-extrabold text-white">
                <span>YOU</span>
                {isMuted ? (
                  <MicOff className="w-2.5 h-2.5 text-[#FF5C55]" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Initial 2-Second Safety Blur Gate */}
        {remoteBlurred && (
          <div className="absolute inset-0 bg-[#0F1219]/70 backdrop-blur-md flex items-center justify-center p-4 z-30">
            <div className="bg-white/90 backdrop-blur-2xl rounded-3xl border border-white px-5 py-4 text-center max-w-xs shadow-2xl">
              <Shield className="w-6 h-6 text-[#1769E8] mx-auto mb-1" />
              <p className="text-xs font-extrabold text-[#252525]">
                Safety Blur Active — Verifying face & safe environment...
              </p>
            </div>
          </div>
        )}

        {/* Tab-Hidden Capture Deterrent Alert */}
        {tabHiddenWarning && (
          <div className="absolute top-20 inset-x-4 z-30 bg-[#FF5C55]/95 backdrop-blur-xl text-white p-3 rounded-2xl border border-white/50 flex items-center justify-between gap-2 text-xs font-extrabold shadow-lg">
            <span>Video paused while tab was hidden (Web Capture Deterrent).</span>
            <button
              type="button"
              onClick={() => setTabHiddenWarning(false)}
              className="px-3 py-1 rounded-full bg-[#252525] text-white cursor-pointer"
            >
              Resume
            </button>
          </div>
        )}

        {/* Floating Reaction Burst */}
        {activeReaction && (
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center z-20">
            <span className="text-6xl sm:text-7xl animate-bounce drop-shadow-2xl">
              {activeReaction}
            </span>
          </div>
        )}

        {/* BOTTOM AGORA DOCK: Collapsible Debate Topic + Reaction Bar + Action Controls */}
        <div className="relative z-20 p-2.5 sm:p-5 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2">
          {/* Collapsible Debate Prompt Pill */}
          <div className="agora-dark-glass rounded-2xl p-2.5 sm:px-4 sm:py-3 text-white max-w-xl mx-auto">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded-full bg-[#1769E8] text-white text-[9px] font-extrabold uppercase">
                  Debate Prompt
                </span>
                <span className="text-[10px] font-semibold text-white/70">
                  {currentDebate.category}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onCycleDebate}
                  className="text-[11px] font-extrabold text-white/90 hover:underline cursor-pointer"
                >
                  Shuffle
                </button>
                <button
                  type="button"
                  onClick={() => setPromptCollapsed(!promptCollapsed)}
                  className="p-1 rounded-full bg-white/10 hover:bg-white/20 cursor-pointer"
                  aria-label="Toggle debate prompt"
                >
                  {promptCollapsed ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
            </div>
            {!promptCollapsed && (
              <p className="mt-1.5 text-xs sm:text-sm font-bold text-white leading-snug">
                “{currentDebate.question}”
              </p>
            )}
          </div>

          {/* Quick Live Reaction Strip */}
          <div className="flex items-center justify-center gap-2">
            {['🔥', '😂', '🤯', '👏', '💀'].map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => onTriggerReaction(emoji)}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-full agora-dark-glass text-base hover:scale-110 active:scale-95 transition-transform cursor-pointer flex items-center justify-center"
              >
                {emoji}
              </button>
            ))}
          </div>

          {/* Primary Agora Circular Control Bar */}
          <div className="agora-dark-glass rounded-full px-2 sm:px-3 py-1.5 sm:py-2 max-w-lg mx-auto flex items-center justify-between gap-1 sm:gap-2">
            {/* Mute */}
            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              title={isMuted ? 'Unmute Mic' : 'Mute Mic'}
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${isMuted
                ? 'bg-[#FF5C55] text-white'
                : 'bg-white/15 text-white hover:bg-white/25'
                }`}
            >
              {isMuted ? <MicOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Mic className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            {/* Camera Toggle */}
            <button
              type="button"
              onClick={() => setIsCamOff(!isCamOff)}
              title={isCamOff ? 'Turn Camera On' : 'Turn Camera Off'}
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${isCamOff
                ? 'bg-[#FF5C55] text-white'
                : 'bg-white/15 text-white hover:bg-white/25'
                }`}
            >
              {isCamOff ? <VideoOff className="w-4 h-4 sm:w-5 sm:h-5" /> : <Video className="w-4 h-4 sm:w-5 sm:h-5" />}
            </button>

            {/* Flip Camera */}
            <button
              type="button"
              onClick={() => setFrontCamera(!frontCamera)}
              title="Switch Camera"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center transition-all cursor-pointer shrink-0"
            >
              <SwitchCamera className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Classic Google Meet-Style Red Pill Hang Up Button */}
            <button
              type="button"
              onClick={onEndCallToDecision}
              aria-label="Leave call"
              title="Leave call"
              className="h-10 sm:h-12 px-5 sm:px-6 rounded-full bg-[#EA4335] hover:bg-[#D93025] text-white flex items-center justify-center hover:scale-105 active:scale-95 transition-all cursor-pointer shadow-[0_6px_18px_rgba(234,67,53,0.45)] shrink-0"
            >
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-5 h-5 sm:w-6 sm:h-6"
                aria-hidden="true"
              >
                <path d="M12 9c-1.6 0-3.15.25-4.6.72v3.1c0 .39-.23.74-.56.9-.98.49-1.87 1.12-2.66 1.85-.18.18-.43.28-.7.28-.28 0-.53-.11-.71-.29L.29 13.08c-.18-.17-.29-.42-.29-.7 0-.28.11-.53.29-.71C3.34 8.78 7.46 7 12 7s8.66 1.78 11.71 4.67c.18.18.29.43.29.71 0 .28-.11.53-.29.71l-2.48 2.48c-.18.18-.43.29-.71.29-.27 0-.52-.11-.7-.28-.79-.74-1.69-1.36-2.67-1.85-.33-.16-.56-.5-.56-.9v-3.1C15.15 9.25 13.6 9 12 9z" />
              </svg>
            </button>

            {/* Skip Next Stranger */}
            <button
              type="button"
              onClick={onSkipCall}
              title="Skip Call"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/15 text-white hover:bg-white/25 flex items-center justify-center transition-all cursor-pointer shrink-0"
            >
              <SkipForward className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Safety Report */}
            <button
              type="button"
              onClick={() => setReportModalOpen(true)}
              title="Report & End Call"
              className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-white/15 text-white/85 hover:bg-white/25 hover:text-[#FF5C55] flex items-center justify-center transition-all cursor-pointer shrink-0"
            >
              <Flag className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {reportModalOpen && (
        <div className="fixed inset-0 z-50 bg-[#181B24]/65 backdrop-blur-md flex items-end sm:items-center justify-center p-4">
          <div className="w-full max-w-md bg-white/90 backdrop-blur-2xl rounded-[32px] border border-white p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <span className="font-extrabold text-base sm:text-lg text-[#252525] flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#FF5C55]" /> Report {currentPeer.alias}
              </span>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                className="p-1.5 rounded-full bg-white border border-white/80 shadow-xs cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs font-semibold text-[#252525]/75 mb-3">
              Reporting immediately ends the call. Two distinct member reports trigger automatic account suspension and human review.
            </p>
            <div className="space-y-2 mb-4">
              {[
                'Inappropriate behavior or explicit content',
                'Harassment, hate speech, or threats',
                'Underage suspicion (<18)',
                'Spam or off-platform solicitation',
              ].map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setReportReason(reason)}
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-extrabold border cursor-pointer transition-all ${reportReason === reason
                    ? 'bg-[#E5F52D] border-white shadow-xs'
                    : 'bg-white/65 border-white/80'
                    }`}
                >
                  {reason}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={onSubmitReport}
              className="w-full py-3.5 rounded-full bg-[#FF5C55] text-white font-extrabold text-sm shadow-lg cursor-pointer"
            >
              Submit Report & End Call
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// PAGE 5: POST-CALL 5S SILENT DECISION, MUTUAL SPARK & BREAKUP CERTIFICATE
// ============================================================================

const SparkOutcomePage = ({
  mode,
  decisionSecondsLeft,
  currentPeer,
  simulatedPeerChoice,
  setSimulatedPeerChoice,
  onChooseSpark,
  memberProfile,
  currentDebate,
  onOpenRolodex,
  onBackToDial,
  showToast,
}) => {
  const [certSkin, setCertSkin] = useState('foil');
  const [certShared, setCertShared] = useState(false);

  if (mode === 'spark-decision') {
    return (
      <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md bg-white/78 backdrop-blur-2xl rounded-[32px] border border-white/95 shadow-[0_28px_60px_-14px_rgba(37,37,37,0.2),inset_0_1px_1px_rgba(255,255,255,1)] p-6 sm:p-8 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-[#FF5C55] text-white border-2 border-white flex items-center justify-center font-extrabold text-xl shadow-[0_10px_24px_rgba(255,92,85,0.45)] mb-4">
            {decisionSecondsLeft}s
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase tracking-tight">
            Keep in Touch?
          </h2>
          <p className="mt-2 text-xs sm:text-sm font-medium text-[#252525]/75">
            Silent 5-second vote. Choices stay secret unless both say yes. No response counts as No.
          </p>

          <div className="mt-4 p-3 rounded-2xl bg-white/70 backdrop-blur-md border border-white flex items-center justify-between text-[11px] font-bold">
            <span>Prototype Simulator ({currentPeer.alias}):</span>
            <button
              type="button"
              onClick={() => setSimulatedPeerChoice((p) => (p === 'yes' ? 'no' : 'yes'))}
              className="px-3 py-1 rounded-full bg-[#252525] text-[#E5F52D] font-extrabold cursor-pointer"
            >
              Peer votes: {simulatedPeerChoice.toUpperCase()}
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => onChooseSpark('no')}
              className="py-4 rounded-2xl bg-gradient-to-r from-white to-[#FF5C55]/25 text-[#252525] font-extrabold text-base border border-white hover:bg-[#FF5C55] hover:text-white transition-all cursor-pointer shadow-sm"
            >
              Pass 👋
            </button>
            <button
              type="button"
              onClick={() => onChooseSpark('yes')}
              className="py-4 rounded-2xl shiny-lime-btn text-[#252525] font-extrabold text-base hover:-translate-y-0.5 transition-all cursor-pointer"
            >
              Keep in Touch ✨
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'spark-success') {
    return (
      <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md glass-surface rounded-[32px] p-6 sm:p-8 text-center">
          <StickerBadge bg="#E5F52D" color="#252525" rotate={-2} className="mb-3">
            MUTUAL PLATONIC SPARK ⚡
          </StickerBadge>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase leading-tight">
            You Both Said Yes!
          </h2>
          <p className="mt-3 text-xs sm:text-sm font-semibold text-[#252525]/80">
            <span className="underline">{currentPeer.alias}</span> has been added to your Platonic Rolodex. No free-form DMs — just memory notes & curated vibes.
          </p>

          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={onOpenRolodex}
              className="w-full py-3.5 rounded-full shiny-primary-btn text-white font-extrabold text-sm cursor-pointer"
            >
              Open Platonic Rolodex →
            </button>
            <button
              type="button"
              onClick={onBackToDial}
              className="w-full py-3 rounded-full glass-pill text-[#252525] font-extrabold text-xs cursor-pointer"
            >
              Back to Vibe Dial
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] flex flex-col items-center justify-center px-4 py-6 pb-28">
      {/* Collectible Skin Switcher for Social Stories */}
      <div className="flex items-center gap-2 mb-3.5">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#252525]/60">
          Story Card Finish:
        </span>
        {[
          { id: 'foil', label: '✨ Cream Foil' },
          { id: 'noir', label: '🖤 Midnight VIP' },
          { id: 'lime', label: '⚡ Acid Pop' },
        ].map((theme) => (
          <button
            key={theme.id}
            type="button"
            onClick={() => setCertSkin(theme.id)}
            className={`px-3 py-1 rounded-full text-[11px] font-extrabold border transition-all cursor-pointer ${certSkin === theme.id
              ? 'bg-[#252525] text-[#E5F52D] border-[#252525] shadow-xs'
              : 'glass-pill text-[#252525]'
              }`}
          >
            {theme.label}
          </button>
        ))}
      </div>

      {/* Fancy Collectible Social Media Breakup Certificate */}
      <div
        className={`w-full max-w-md rounded-[36px] p-3 relative overflow-hidden transition-all duration-500 ${certSkin === 'noir'
          ? 'bg-gradient-to-br from-[#161923] via-[#1F2536] to-[#12141C] text-white border border-white/25 shadow-[0_32px_70px_-14px_rgba(15,18,25,0.65)]'
          : certSkin === 'lime'
            ? 'bg-gradient-to-br from-[#E5F52D] via-[#F4FF7A] to-[#FF873D] text-[#252525] border-2 border-white shadow-[0_32px_70px_-14px_rgba(255,135,61,0.45)]'
            : 'certificate-foil text-[#252525]'
          }`}
      >
        {/* Inner Ornamental Guilloche Frame */}
        <div
          className={`rounded-[28px] p-5 sm:p-7 relative overflow-hidden border ${certSkin === 'noir'
            ? 'border-white/20 bg-white/[0.03]'
            : 'border-[#252525]/15 bg-white/35 backdrop-blur-md'
            }`}
        >
          {/* Decorative Corner Stamps */}
          <div className="flex items-center justify-between gap-2 mb-5">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-[#FF5C55] via-[#FF873D] to-[#1769E8] flex items-center justify-center text-white shadow-xs">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <span className="block text-[9px] font-extrabold uppercase tracking-[0.2em] opacity-65">
                  BREKUP.COM ARCHIVE
                </span>
                <span className="block text-[11px] font-extrabold tracking-tight">
                  NO. BRK-2026-180S
                </span>
              </div>
            </div>

            <StickerBadge
              bg={certSkin === 'noir' ? '#E5F52D' : '#252525'}
              color={certSkin === 'noir' ? '#252525' : '#E5F52D'}
              rotate={3}
            >
              180S COMPLETED
            </StickerBadge>
          </div>

          {/* Editorial Title */}
          <div className="text-center my-4">
            <span className="inline-block px-3 py-0.5 rounded-full bg-[#1769E8] text-white text-[9px] font-extrabold uppercase tracking-[0.22em] mb-2">
              CERTIFICATE OF CLEAN CLOSURE
            </span>
            <h2 className="font-editorial-serif italic text-4xl sm:text-5xl leading-[0.95] tracking-tight">
              Three Glorious Minutes.
            </h2>
            <p className="font-display font-extrabold text-xs sm:text-sm uppercase tracking-[0.18em] mt-1.5 opacity-80">
              ZERO REGRETS · 100% PLATONIC
            </p>
          </div>

          {/* Monogram Seal & Dual Participants */}
          <div
            className={`my-5 p-4 rounded-2xl border relative ${certSkin === 'noir'
              ? 'bg-white/10 border-white/15'
              : 'bg-white/80 border-white shadow-xs'
              }`}
          >
            <div className="flex items-center justify-between gap-2 text-center">
              <div className="flex-1 min-w-0">
                <span className="block text-[9px] font-extrabold uppercase tracking-wider opacity-60">
                  HUMAN 01
                </span>
                <span className="block font-extrabold text-xs sm:text-sm truncate mt-0.5">
                  {memberProfile.alias}
                </span>
              </div>

              <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#FF5C55] via-[#FF873D] to-[#E5F52D] text-[#252525] border-2 border-white flex items-center justify-center font-extrabold text-xs shrink-0 shadow-sm">
                ×
              </div>

              <div className="flex-1 min-w-0">
                <span className="block text-[9px] font-extrabold uppercase tracking-wider opacity-60">
                  HUMAN 02
                </span>
                <span className="block font-extrabold text-xs sm:text-sm truncate mt-0.5">
                  {currentPeer.alias}
                </span>
              </div>
            </div>

            <div
              className={`mt-3 pt-3 border-t text-center ${certSkin === 'noir' ? 'border-white/15' : 'border-[#252525]/10'
                }`}
            >
              <span className="block text-[9px] font-extrabold uppercase tracking-widest opacity-60">
                SURVIVED DEBATE TOPIC
              </span>
              <p className="text-xs font-extrabold mt-0.5 leading-snug">
                “{currentDebate.question}”
              </p>
            </div>
          </div>

          {/* Authentic Seal & Timestamp Footer */}
          <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider opacity-75 pt-1">
            <span>NOV 21, 2026 · HYDERABAD</span>
            <span className="flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-[#FF873D]" /> VERIFIED EPHEMERAL
            </span>
          </div>
        </div>
      </div>

      {/* Share & Next Actions */}
      <div className="w-full max-w-md mt-4 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={() => {
            setCertShared(true);
            if (navigator?.clipboard?.writeText) {
              navigator.clipboard.writeText(
                `Official Brekup.com Certificate: ${memberProfile.alias} × ${currentPeer.alias} survived 180s debating "${currentDebate.question}" — Zero Regrets.`
              );
            }
            showToast('Story Card copied & ready to share on Instagram / X / WhatsApp!');
          }}
          className="py-3.5 px-4 rounded-full shiny-primary-btn text-white font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:brightness-110 transition-all cursor-pointer"
        >
          {certShared ? (
            <>
              <Check className="w-4 h-4" /> Ready for Story!
            </>
          ) : (
            <>
              <Share2 className="w-4 h-4" /> Share to Story
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onBackToDial}
          className="py-3.5 px-4 rounded-full shiny-lime-btn text-[#252525] font-extrabold text-xs sm:text-sm flex items-center justify-center gap-1.5 hover:-translate-y-0.5 transition-all cursor-pointer"
        >
          Spin Vibe Again <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

// ============================================================================
// PAGE 6: PLATONIC ROLODEX PAGE
// ============================================================================

const RolodexPage = ({
  rolodex,
  setRolodex,
  editingNoteId,
  setEditingNoteId,
  noteDraft,
  setNoteDraft,
  onBackToDial,
  showToast,
}) => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-28">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase tracking-tight">
          Platonic Rolodex
        </h1>
        <p className="text-xs sm:text-sm font-medium text-[#252525]/75">
          Mutual Sparks only. No free-form DMs — save personal memory notes & share memes.
        </p>
      </div>
      <button
        type="button"
        onClick={onBackToDial}
        className="px-4 py-2 rounded-full bg-[#252525] text-[#E5F52D] text-xs font-extrabold shadow-md cursor-pointer"
      >
        ← Back to Dial
      </button>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      {rolodex.map((person) => (
        <div
          key={person.id}
          className="bg-white/75 backdrop-blur-2xl rounded-[30px] border border-white/95 shadow-[0_18px_40px_-12px_rgba(37,37,37,0.14),inset_0_1px_1px_rgba(255,255,255,1)] p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-3">
                <div
                  style={{ backgroundColor: person.badgeColor }}
                  className="w-11 h-11 rounded-2xl border border-white shadow-sm flex items-center justify-center font-extrabold text-sm text-[#252525]"
                >
                  {person.avatarSeed}
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-[#252525] leading-tight">
                    {person.alias}
                  </h3>
                  <span className="text-[11px] font-semibold text-[#252525]/65">
                    {person.vibeZone} · {person.metDate}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] font-extrabold text-[#1769E8] mb-2">
              Topic: “{person.promptTopic}”
            </p>

            {editingNoteId === person.id ? (
              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white/85 border border-white text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() => {
                    setRolodex((prev) =>
                      prev.map((r) => (r.id === person.id ? { ...r, note: noteDraft } : r))
                    );
                    setEditingNoteId(null);
                    showToast('Memory note saved!');
                  }}
                  className="px-3.5 py-1 rounded-full bg-[#E5F52D] text-xs font-extrabold cursor-pointer shadow-xs"
                >
                  Save Note
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-white/65 backdrop-blur-md border border-white text-xs font-semibold text-[#252525]">
                {person.note}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#252525]/10 flex items-center justify-between text-xs font-extrabold">
            <button
              type="button"
              onClick={() => {
                setEditingNoteId(person.id);
                setNoteDraft(person.note);
              }}
              className="text-[#1769E8] underline cursor-pointer"
            >
              Edit Note
            </button>
            <button
              type="button"
              onClick={() => {
                setRolodex((prev) => prev.filter((r) => r.id !== person.id));
                showToast(`Removed ${person.alias} from Rolodex.`);
              }}
              className="text-[#FF5C55] cursor-pointer"
            >
              Remove / Block
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ============================================================================
// PAGE 7: PHASE 2 MEME VAULT PAGE
// ============================================================================

const MemeVaultPage = ({ memes, setMemes, memeFilter, setMemeFilter, onBackToDial, showToast }) => {
  const visibleMemes = memeFilter === 'All' ? memes : memes.filter((m) => m.mood === memeFilter);
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-28">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase">
              Meme Vault
            </h1>
            <PhaseTag phase={2} />
          </div>
          <p className="text-xs font-medium text-[#252525]/75">
            Steal mood-matched memes to share with your Rolodex connections.
          </p>
        </div>
        <button
          type="button"
          onClick={onBackToDial}
          className="px-4 py-2 rounded-full bg-[#252525] text-[#E5F52D] text-xs font-extrabold shadow-md cursor-pointer"
        >
          ← Vibe Dial
        </button>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {['All', 'Low Battery', 'Casual Chill', 'Chaotic Energy'].map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setMemeFilter(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border backdrop-blur-md shrink-0 cursor-pointer ${memeFilter === cat ? 'bg-[#E5F52D] border-white shadow-xs' : 'bg-white/70 border-white'
              }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        {visibleMemes.map((meme) => (
          <div
            key={meme.id}
            className="glass-surface rounded-[30px] p-5 flex flex-col justify-between min-h-[190px]"
          >
            <div>
              <span
                style={{
                  backgroundColor: meme.accent,
                  color: meme.accent === '#FFFFFF' ? '#252525' : '#FFFFFF',
                }}
                className="inline-block px-2.5 py-0.5 rounded-full border border-[#252525]/10 text-[10px] font-extrabold uppercase mb-2 shadow-2xs"
              >
                {meme.mood}
              </span>
              <h3 className="text-lg font-extrabold text-[#252525] mb-1">{meme.title}</h3>
              <p className="text-xs sm:text-sm font-medium text-[#252525]/80">{meme.caption}</p>
            </div>

            <button
              type="button"
              onClick={() => {
                setMemes((prev) =>
                  prev.map((m) => (m.id === meme.id ? { ...m, stolen: !m.stolen } : m))
                );
                showToast(meme.stolen ? 'Removed from Vault' : 'Meme Stolen to your Vault!');
              }}
              className={`mt-4 self-start px-4 py-2 rounded-full border border-white text-xs font-extrabold shadow-xs cursor-pointer ${meme.stolen
                ? 'bg-gradient-to-r from-[#1769E8] to-[#FF5C55] text-white'
                : 'bg-gradient-to-r from-[#E5F52D] to-[#FF873D] text-[#252525]'
                }`}
            >
              {meme.stolen ? '✓ In Your Vault' : 'Steal Meme ⚡'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// ============================================================================
// PAGE 8: SAFETY, TRUST & ROADMAP PAGE
// ============================================================================

const SafetyRoadmapPage = () => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-28 space-y-6">
    <div>
      <StickerBadge bg="#E5F52D" rotate={-2} className="mb-2">
        SAFETY & FRD v1.0 ARCHITECTURE
      </StickerBadge>
      <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase tracking-tight">
        Built for Safe, Strictly Platonic Spontaneity
      </h1>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      {[
        {
          title: '18+ Manual Vetting & Liveness',
          desc: 'Phase 1 requires invite codes or waitlist approval, phone uniqueness, 18+ consent ledger, and live selfie verification.',
        },
        {
          title: 'Two-Report Instant Suspension',
          desc: 'Two distinct approved-member reports trigger immediate automatic suspension and human moderation review. Permanent bans require explicit admin confirmation.',
        },
        {
          title: 'Honest Web Capture Deterrents',
          desc: 'Initial safety blur, dynamic session watermarks, and tab-hidden video pause deter capture—without falsely claiming OS-level recording prevention.',
        },
        {
          title: 'Zero Raw Video Retention',
          desc: '1:1 WebRTC calls are never recorded by default. Evidence is strictly limited to blurred safety frames when a report is submitted with consent.',
        },
      ].map((box) => (
        <div
          key={box.title}
          className="bg-white/75 backdrop-blur-2xl rounded-[28px] border border-white/95 shadow-[0_16px_36px_-10px_rgba(37,37,37,0.12),inset_0_1px_1px_rgba(255,255,255,1)] p-5"
        >
          <h3 className="font-extrabold text-base sm:text-lg text-[#252525] mb-1.5">{box.title}</h3>
          <p className="text-xs sm:text-sm font-medium text-[#252525]/75 leading-relaxed">
            {box.desc}
          </p>
        </div>
      ))}
    </div>

    <div className="bg-white/75 backdrop-blur-2xl rounded-[28px] border border-white/95 shadow-[0_20px_45px_-12px_rgba(37,37,37,0.14),inset_0_1px_1px_rgba(255,255,255,1)] p-5 sm:p-6">
      <h2 className="text-lg sm:text-xl font-extrabold text-[#252525] uppercase mb-4">
        Product Roadmap Phases
      </h2>
      <div className="grid sm:grid-cols-3 gap-3 text-xs">
        <div className="p-4 rounded-2xl bg-white/80 backdrop-blur-md border border-white">
          <PhaseTag phase={1} />
          <ul className="mt-2.5 space-y-1 font-semibold text-[#252525]">
            <li>• Invite-only & 18+ manual review</li>
            <li>• Vibe Dial (0–100) + EN/HI match</li>
            <li>• Fixed 180s call & Debate prompt</li>
            <li>• 5s Mutual Spark & Certificate</li>
          </ul>
        </div>
        <div className="p-4 rounded-2xl bg-white/75 backdrop-blur-md border border-white">
          <PhaseTag phase={2} />
          <ul className="mt-2.5 space-y-1 font-semibold text-[#252525]">
            <li>• Meme Dashboard, Steal & Vault</li>
            <li>• 8s silence Icebreakers (max 2)</li>
            <li>• Rolodex notes & meme push</li>
            <li>• Edge blur & vetting score</li>
          </ul>
        </div>
        <div className="p-4 rounded-2xl bg-white/65 backdrop-blur-md border border-white">
          <PhaseTag phase={3} />
          <ul className="mt-2.5 space-y-1 font-semibold text-[#252525]">
            <li>• Premium mood packs</li>
            <li>• Match token refills</li>
            <li>• Certificate social sharing</li>
            <li>• Courtroom export</li>
          </ul>
        </div>
      </div>
    </div>
  </div>
);

// ============================================================================
// PAGE 9: ADMIN & MODERATION CONSOLE PAGE
// ============================================================================

const AdminConsolePage = ({
  adminTab,
  setAdminTab,
  adminApps,
  setAdminApps,
  adminReports,
  adminPrompts,
  setAdminPrompts,
  newPromptText,
  setNewPromptText,
  banConfirmTarget,
  setBanConfirmTarget,
  showToast,
}) => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-28">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div>
        <StickerBadge bg="#252525" color="#E5F52D" rotate={-1} className="mb-1">
          ADMIN & TRUST OPERATIONS
        </StickerBadge>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#252525] uppercase">
          Brekup Moderation Console
        </h1>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'overview', label: 'Queue & Metrics' },
          { id: 'reports', label: `Reports (${adminReports.length})` },
          { id: 'prompts', label: 'Debate Prompts' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAdminTab(tab.id)}
            className={`px-3.5 py-2 rounded-full text-xs font-extrabold border backdrop-blur-md cursor-pointer ${adminTab === tab.id
              ? 'bg-[#1769E8] text-white border-white shadow-sm'
              : 'bg-white/75 text-[#252525] border-white'
              }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {[
        { label: 'Approved 18+', val: '1,428', accent: '#1769E8' },
        {
          label: 'Pending Review',
          val: adminApps.filter((a) => a.status === 'Pending').length,
          accent: '#252525',
        },
        { label: 'Auto-Suspended', val: '2', accent: '#FF5C55' },
        { label: 'Avg Match Time', val: '4.2s', accent: '#1769E8' },
      ].map((kpi) => (
        <div
          key={kpi.label}
          className="p-4 rounded-2xl glass-surface"
        >
          <span className="block text-[10px] font-extrabold uppercase text-[#252525]/60">{kpi.label}</span>
          <span style={{ color: kpi.accent }} className="text-xl font-extrabold">{kpi.val}</span>
        </div>
      ))}
    </div>

    {adminTab === 'overview' && (
      <div className="space-y-3">
        <h2 className="font-extrabold text-lg text-[#252525]">Phase 1 Manual Application Queue</h2>
        {adminApps.map((app) => (
          <div
            key={app.id}
            className="bg-white/75 backdrop-blur-2xl rounded-[28px] border border-white/95 shadow-[0_16px_36px_-10px_rgba(37,37,37,0.12)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-extrabold text-base text-[#252525]">@{app.handle}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/80 border border-white text-[10px] font-extrabold">
                  Age {app.age} · {app.liveness}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border border-white ${app.status === 'Approved'
                    ? 'bg-[#E5F52D]'
                    : app.status === 'Waitlisted'
                      ? 'bg-[#FF873D]'
                      : 'bg-white'
                    }`}
                >
                  {app.status}
                </span>
              </div>
              <p className="text-xs font-semibold text-[#252525]/80">“{app.promptAnswer}”</p>
              <span className="block text-[11px] font-semibold text-[#1769E8]">
                Invite: {app.inviteCode} · Languages: {app.languages.join(', ')}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAdminApps((prev) =>
                    prev.map((a) => (a.id === app.id ? { ...a, status: 'Approved' } : a))
                  );
                  showToast(`Approved @${app.handle} + issued 3 invite codes.`);
                }}
                className="px-4 py-2 rounded-full bg-[#E5F52D] border border-white text-xs font-extrabold shadow-xs cursor-pointer"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdminApps((prev) =>
                    prev.map((a) => (a.id === app.id ? { ...a, status: 'Waitlisted' } : a))
                  );
                  showToast(`Moved @${app.handle} to Waitlist.`);
                }}
                className="px-4 py-2 rounded-full bg-white/80 border border-white text-xs font-extrabold cursor-pointer"
              >
                Waitlist
              </button>
            </div>
          </div>
        ))}
      </div>
    )}

    {adminTab === 'reports' && (
      <div className="space-y-3">
        <h2 className="font-extrabold text-lg text-[#252525]">
          Safety Reports & Two-Report Suspension Queue
        </h2>
        {adminReports.map((rep) => (
          <div
            key={rep.id}
            className="bg-white/75 backdrop-blur-2xl rounded-[28px] border border-white/95 shadow-[0_16px_36px_-10px_rgba(37,37,37,0.12)] p-5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-base text-[#252525]">
                {rep.reportedAlias} ({rep.reportedMemberId})
              </span>
              <span className="px-3 py-0.5 rounded-full bg-[#FF5C55] text-white border border-white text-[10px] font-extrabold">
                {rep.autoAction}
              </span>
            </div>
            <p className="text-xs font-semibold text-[#252525]">Reason: {rep.reason}</p>
            <p className="text-[11px] font-semibold text-[#252525]/70">{rep.evidenceStatus}</p>
            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => showToast(`Suspension lifted for ${rep.reportedAlias}. Logged.`)}
                className="px-3.5 py-1.5 rounded-full bg-[#E5F52D] border border-white text-xs font-extrabold cursor-pointer"
              >
                Reinstate Member
              </button>
              <button
                type="button"
                onClick={() => setBanConfirmTarget(rep)}
                className="px-3.5 py-1.5 rounded-full bg-[#252525] text-white text-xs font-extrabold cursor-pointer"
              >
                Permanent Ban…
              </button>
            </div>
          </div>
        ))}

        {banConfirmTarget && (
          <div className="fixed inset-0 z-50 bg-[#181B24]/65 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white/90 backdrop-blur-2xl rounded-[32px] border border-white p-6 max-w-sm w-full shadow-2xl">
              <h3 className="font-extrabold text-lg text-[#252525]">Confirm Permanent Ban?</h3>
              <p className="mt-2 text-xs font-semibold text-[#252525]/80">
                FRD Safety Rule: Permanent bans for <strong>{banConfirmTarget.reportedAlias}</strong> require explicit admin confirmation and are written to the immutable audit log.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setBanConfirmTarget(null)}
                  className="py-2.5 rounded-full bg-white border border-white text-xs font-extrabold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    showToast(`Permanent ban confirmed for ${banConfirmTarget.reportedAlias}.`);
                    setBanConfirmTarget(null);
                  }}
                  className="py-2.5 rounded-full bg-[#FF5C55] text-white text-xs font-extrabold cursor-pointer"
                >
                  Confirm Ban
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )}

    {adminTab === 'prompts' && (
      <div className="bg-white/75 backdrop-blur-2xl rounded-[30px] border border-white/95 shadow-[0_16px_36px_-10px_rgba(37,37,37,0.12)] p-5 space-y-4">
        <h2 className="font-extrabold text-lg text-[#252525]">Phase 1 Debate Prompt Bank</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={newPromptText}
            onChange={(e) => setNewPromptText(e.target.value)}
            placeholder="Add a playful 3-minute debate question..."
            className="flex-1 px-4 py-2.5 rounded-2xl bg-white/80 border border-white text-xs font-semibold"
          />
          <button
            type="button"
            onClick={() => {
              if (!newPromptText.trim()) return;
              setAdminPrompts((prev) => [
                {
                  id: `dp-${Date.now()}`,
                  question: newPromptText.trim(),
                  category: 'Community Hot Take',
                },
                ...prev,
              ]);
              setNewPromptText('');
              showToast('Debate prompt published to live pool.');
            }}
            className="px-4 py-2.5 rounded-2xl bg-[#1769E8] text-white font-extrabold text-xs shadow-sm cursor-pointer"
          >
            Add
          </button>
        </div>
        <div className="space-y-2">
          {adminPrompts.map((p) => (
            <div
              key={p.id}
              className="p-3.5 rounded-2xl bg-white/65 border border-white flex items-center justify-between gap-2 text-xs font-extrabold"
            >
              <span>“{p.question}”</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-white text-[10px] shrink-0 shadow-xs">
                {p.category}
              </span>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

// ============================================================================
// ROOT APPLICATION SHELL & ORCHESTRATOR
// ============================================================================

export default function App() {
  const [activeView, setActiveView] = useState('onboarding-entry');
  const [memberSubView, setMemberSubView] = useState('dashboard');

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
  const [simulatedPeerChoice, setSimulatedPeerChoice] = useState('yes');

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
  const [banConfirmTarget, setBanConfirmTarget] = useState(null);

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
        />

        <main>
          {activeView === 'onboarding-entry' && (
            <LandingOnboardingPage
              entryStep={entryStep}
              setEntryStep={setEntryStep}
              inviteCodeInput={inviteCodeInput}
              setInviteCodeInput={setInviteCodeInput}
              phoneInput={phoneInput}
              setPhoneInput={setPhoneInput}
              otpDigits={otpDigits}
              setOtpDigits={setOtpDigits}
              otpRefs={otpRefs}
              handleOtpChange={handleOtpChange}
              handleOtpKeyDown={handleOtpKeyDown}
              is18PlusChecked={is18PlusChecked}
              setIs18PlusChecked={setIs18PlusChecked}
              consentChecked={consentChecked}
              setConsentChecked={setConsentChecked}
              livenessVerified={livenessVerified}
              setLivenessVerified={setLivenessVerified}
              selectedLangs={selectedLangs}
              setSelectedLangs={setSelectedLangs}
              promptAnswer={promptAnswer}
              setPromptAnswer={setPromptAnswer}
              onCompleteOnboarding={() => {
                setMemberStatus('approved');
                setMemberProfile((p) => ({ ...p, languages: selectedLangs }));
                setActiveView('member');
                setMemberSubView('dashboard');
                setShowWelcomeConfetti(true);
                setTimeout(() => setShowWelcomeConfetti(false), 3000);
                showToast('Welcome to Brekup! Spin your Vibe Dial to match.');
              }}
              onNavigateRules={() => setActiveView('how-it-works')}
              showToast={showToast}
            />
          )}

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
        />
      </div>

      {toastMsg && (
        <div className="fixed bottom-22 md:bottom-6 inset-x-4 sm:inset-x-auto sm:right-6 z-50 bg-[#252525]/92 backdrop-blur-2xl text-[#E5F52D] px-4 py-3 rounded-2xl border border-white/25 shadow-[0_14px_32px_rgba(0,0,0,0.28)] text-xs sm:text-sm font-extrabold text-center sm:text-left">
          {toastMsg}
        </div>
      )}
    </div>
  );
}