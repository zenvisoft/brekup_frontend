import React, { useState } from 'react';
import { AppScreen, VibeMode } from './types';
import { DinerHeader } from './components/DinerHeader';
import { OnboardingStepper } from './components/OnboardingStepper';
import { DinerFooter } from './components/DinerFooter';
import { ScreenInvite } from './components/ScreenInvite';
import { ScreenVerifyPhone } from './components/ScreenVerifyPhone';
import { ScreenSafetyCheck } from './components/ScreenSafetyCheck';
import { ScreenYourVibe } from './components/ScreenYourVibe';
import { ScreenLounge } from './components/ScreenLounge';
import { ScreenMatching } from './components/ScreenMatching';
import { ScreenCall } from './components/ScreenCall';
import { ScreenKeepInTouch } from './components/ScreenKeepInTouch';
import { ScreenRolodexVault } from './components/ScreenRolodexVault';
import { ScreenBreakupCertificate } from './components/ScreenBreakupCertificate';

export const App: React.FC = () => {
  const [screen, setScreen] = useState<AppScreen>('invite');
  const [selectedVibe, setSelectedVibe] = useState<VibeMode>('casual-chill');
  const [autoBlur, setAutoBlur] = useState<boolean>(true);

  const handleNavigate = (newScreen: AppScreen) => {
    setScreen(newScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-[100dvh] bg-[#FAF8F5] text-[#141413] flex flex-col font-sans selection:bg-[#141413] selection:text-white relative">
      
      {/* Subtle warm ambient lighting */}
      <div className="fixed top-0 left-1/4 w-96 h-96 bg-[#F3EFE6] rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-96 h-96 bg-[#EFE9DD] rounded-full blur-[140px] pointer-events-none" />

      {/* Main Fluid Responsive Viewport */}
      <div className="flex-1 flex flex-col w-full min-h-[100dvh]">
        
        {/* GLOBAL DINER HEADER */}
        <DinerHeader
          currentScreen={screen}
          onNavigate={handleNavigate}
          score={240}
        />

        {/* MAIN VIEWPORT FOR NATURAL APP JOURNEY */}
        <main className="flex-1 flex flex-col justify-start md:justify-center py-2 sm:py-6">
          
          {/* SCREEN 1: YOUR INVITE */}
          {screen === 'invite' && (
            <ScreenInvite
              onContinue={() => handleNavigate('verify-phone')}
              onNavigateTab={(tab) => handleNavigate(tab as AppScreen)}
            />
          )}

          {/* SCREEN 2: VERIFY PHONE */}
          {screen === 'verify-phone' && (
            <ScreenVerifyPhone
              onBack={() => handleNavigate('invite')}
              onContinue={() => handleNavigate('safety-check')}
              onNavigateTab={(tab) => handleNavigate(tab as AppScreen)}
            />
          )}

          {/* SCREEN 3: SAFETY CHECK */}
          {screen === 'safety-check' && (
            <ScreenSafetyCheck
              onContinue={() => handleNavigate('lounge')}
              onNavigateTab={(tab) => handleNavigate(tab as AppScreen)}
            />
          )}

          {/* SCREEN 4: THE VIBE DIAL & LOUNGE */}
          {screen === 'lounge' && (
            <ScreenLounge
              onStartMatching={() => handleNavigate('matching')}
              selectedVibe={selectedVibe}
              onVibeChange={setSelectedVibe}
              autoBlur={autoBlur}
              onToggleAutoBlur={() => setAutoBlur(!autoBlur)}
              onNavigateTab={(tab) => handleNavigate(tab as AppScreen)}
            />
          )}

          {/* SCREEN 6: FINDING YOUR TABLE */}
          {screen === 'matching' && (
            <ScreenMatching
              onMatchFound={() => handleNavigate('call')}
              onCancel={() => handleNavigate('lounge')}
            />
          )}

          {/* SCREEN 7 & 8: LIVE CALL + CANVAS + SAFETY MODAL */}
          {screen === 'call' && (
            <ScreenCall
              onCallEnded={() => handleNavigate('keep-in-touch')}
              onInstantSkip={() => handleNavigate('lounge')}
              onStealToVault={() => handleNavigate('rolodex-vault')}
            />
          )}

          {/* SCREEN 9: 05 SECONDS KEEP IN TOUCH */}
          {screen === 'keep-in-touch' && (
            <ScreenKeepInTouch
              onMutualSpark={() => handleNavigate('rolodex-vault')}
              onBreakup={() => handleNavigate('breakup-certificate')}
            />
          )}

          {/* SCREEN 10: PLATONIC ROLODEX & VAULT */}
          {screen === 'rolodex-vault' && (
            <ScreenRolodexVault
              onBackToLounge={() => handleNavigate('lounge')}
            />
          )}

          {/* SCREEN 11: THE BREAKUP CERTIFICATE */}
          {screen === 'breakup-certificate' && (
            <ScreenBreakupCertificate
              onFindAnotherTable={() => handleNavigate('matching')}
              onGoToVault={() => handleNavigate('rolodex-vault')}
            />
          )}

        </main>

        {/* GLOBAL DINER FOOTER */}
        <DinerFooter />

      </div>

    </div>
  );
};
