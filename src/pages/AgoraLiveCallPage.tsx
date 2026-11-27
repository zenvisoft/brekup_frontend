import React, { useState } from 'react';
import {
  Shield,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Flag,
  SkipForward,
  Clock,
  X,
  Camera,
  ShieldAlert,
  Signal,
  SwitchCamera,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { AgoraLiveCallPageProps } from '../types';
import { StickerBadge } from '../components/common/StickerBadge';
import { HandDrawnSparkle } from '../components/common/HandDrawnSparkle';
import { getVibeDetails } from '../utils/vibeHelpers';

export const AgoraLiveCallPage: React.FC<AgoraLiveCallPageProps> = ({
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
          className={`absolute inset-0 transition-all duration-700 ${
            remoteBlurred ? 'blur-xl scale-105' : 'blur-0 scale-100'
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
              className={`px-3 sm:px-3.5 py-1 sm:py-1.5 rounded-full border font-extrabold text-xs sm:text-sm tracking-wider flex items-center gap-1.5 shadow-lg ${
                urgent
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
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                isMuted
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
              className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                isCamOff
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
                  className={`w-full text-left px-3.5 py-2.5 rounded-2xl text-xs font-extrabold border cursor-pointer transition-all ${
                    reportReason === reason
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

export default AgoraLiveCallPage;
