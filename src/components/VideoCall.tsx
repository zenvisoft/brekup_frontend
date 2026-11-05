import React, { useState, useEffect, useRef } from 'react';
import { VibeType, MoodType, DebatePrompt, MemeItem } from '../types';
import { DEBATE_PROMPTS } from '../data/debates';
import { MOOD_ICEBREAKERS } from '../data/icebreakers';
import { sound } from '../utils/audio';
import { DailyDebate } from './DailyDebate';
import { MemeDashboard } from './MemeDashboard';
import { 
  Mic, MicOff, Video, VideoOff, Flag, FastForward, 
  ShieldCheck, ShieldAlert, Sparkles, Volume2, 
  HelpCircle, AlertTriangle, Eye, Lock
} from 'lucide-react';

interface VideoCallProps {
  vibe: VibeType;
  mood: MoodType;
  onCallEnded: () => void; // Called when 180s expires -> transitions to Keep in Touch
  onInstantSkip: () => void;
  onStealMeme: (meme: MemeItem) => void;
  userHandle: string;
}

export const VideoCall: React.FC<VideoCallProps> = ({
  vibe,
  mood,
  onCallEnded,
  onInstantSkip,
  onStealMeme,
  userHandle
}) => {
  // 180s fuse timer (starts at 180 seconds)
  const [secondsLeft, setSecondsLeft] = useState(180);
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);

  // AI Auto-Blur state (PRD 5.1 / SAF-1)
  const [faceScanProgress, setFaceScanProgress] = useState(0);
  const [isBlurLifted, setIsBlurLifted] = useState(false);

  // Daily Debate prompt index
  const [promptIdx, setPromptIdx] = useState(0);

  // Pushed Meme across users
  const [pushedMeme, setPushedMeme] = useState<MemeItem | null>(null);

  // Silence Icebreaker alert
  const [activeIcebreaker, setActiveIcebreaker] = useState<string | null>(null);

  // Report Modal
  const [showReportModal, setShowReportModal] = useState(false);

  // Real webcam hookup
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Anonymous partner details
  const partnerHandle = 'Cyber_Nomad_94';
  const currentPrompt = DEBATE_PROMPTS[promptIdx % DEBATE_PROMPTS.length];

  // Initialize webcam
  useEffect(() => {
    let localStream: MediaStream | null = null;
    async function initCamera() {
      try {
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          localStream = await navigator.mediaDevices.getUserMedia({
            video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' },
            audio: false
          });
          streamRef.current = localStream;
          if (localVideoRef.current) {
            localVideoRef.current.srcObject = localStream;
            localVideoRef.current.play();
          }
        }
      } catch {
        // Fallback gracefully if camera permission denied
      }
    }
    initCamera();

    return () => {
      if (localStream) {
        localStream.getTracks().forEach(t => t.stop());
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
      }
    };
  }, []);

  // Simulate AI Auto-Blur Face Detection scan
  useEffect(() => {
    const scanInterval = setInterval(() => {
      setFaceScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(scanInterval);
          setIsBlurLifted(true);
          sound.playTick(600);
          return 100;
        }
        return prev + 25;
      });
    }, 400);

    return () => clearInterval(scanInterval);
  }, []);

  // 180s Hard Fuse countdown
  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          sound.playTick(880);
          onCallEnded();
          return 0;
        }

        // Ticking audio at urgent final 15 seconds
        if (prev <= 15) {
          sound.playTick(300 + (16 - prev) * 20);
        }

        // Trigger silence icebreaker around 150s if no icebreaker yet
        if (prev === 150) {
          const pool = MOOD_ICEBREAKERS[mood] || MOOD_ICEBREAKERS.bored;
          setActiveIcebreaker(pool[Math.floor(Math.random() * pool.length)]);
        }

        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [onCallEnded, mood]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleNextDebate = () => {
    setPromptIdx(prev => prev + 1);
  };

  const handleSkip = () => {
    sound.playBreakupSlide();
    onInstantSkip();
  };

  const handleReportAndBan = () => {
    sound.playBreakupSlide();
    alert("Report logged to Moderation Dashboard (PRD SAF-8). Device ID flagged. 2 strikes will execute hardware ban.");
    setShowReportModal(false);
    onInstantSkip();
  };

  const progressPercent = ((180 - secondsLeft) / 180) * 100;
  const isUrgent = secondsLeft <= 15;

  return (
    <div className="w-full max-w-5xl mx-auto px-2 sm:px-4 py-3 flex flex-col gap-3 min-h-[calc(100vh-5rem)] justify-between">
      
      {/* TOP STATUS BAR (Wireframe PRD Section 4.7) */}
      <div className="flex items-center justify-between px-3 py-2 rounded-2xl bg-slate-900/80 border border-slate-800">
        
        {/* Dynamic Translucent Watermark info (PRD Section 5.5 / SAF-5) */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[11px] font-mono">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>P2P WebRTC Direct</span>
          </div>
          <span className="hidden sm:inline text-[11px] font-mono text-slate-500">
            Encrypted • No server recording
          </span>
        </div>

        {/* 180s Fuse Timer */}
        <div className="flex items-center gap-3">
          <div className="flex flex-col items-center">
            <div className={`flex items-center gap-1.5 font-mono font-bold text-base sm:text-lg transition-all ${
              isUrgent ? 'text-rose-500 animate-pulse scale-110' : 'text-white'
            }`}>
              <span>⏱ {formatTime(secondsLeft)}</span>
              <span className="text-[10px] text-slate-400 font-normal">/ 03:00</span>
            </div>
          </div>
        </div>

        {/* Skip / Report Button (PRD CAL-2 / SAF-2) */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleSkip}
            className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-mono text-slate-200 flex items-center gap-1.5 transition-colors"
            title="Skip to next match instantly"
          >
            <FastForward className="w-3.5 h-3.5 text-cyan-400" />
            <span>Skip</span>
          </button>

          <button
            onClick={() => setShowReportModal(true)}
            className="p-1.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-400 transition-colors"
            title="Report misconduct (Hardware Ban Enforcement)"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* Burning Fuse Progress Line */}
      <div className="w-full bg-slate-950 rounded-full h-1.5 overflow-hidden border border-slate-800/60">
        <div 
          className={`h-full transition-all duration-1000 ${
            isUrgent 
              ? 'bg-rose-500 shadow-[0_0_12px_#FF3366]' 
              : 'bg-gradient-to-r from-cyan-500 via-amber-400 to-rose-500'
          }`}
          style={{ width: `${100 - progressPercent}%` }}
        />
      </div>

      {/* DUAL VIDEO BUBBLE SPLIT SCREEN (PRD 4.7 Wireframe) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 relative">
        
        {/* USER A: LOCAL VIDEO (YOU) */}
        <div className="relative aspect-video rounded-3xl bg-slate-950 border border-slate-800 overflow-hidden shadow-2xl flex items-center justify-center group">
          
          {/* Live webcam or fallback */}
          {!isVideoOff ? (
            <video 
              ref={localVideoRef}
              className="w-full h-full object-cover transform scale-x-[-1]"
              playsInline
              muted
            />
          ) : (
            <div className="text-center text-slate-500 font-mono text-xs">
              <VideoOff className="w-8 h-8 mx-auto mb-1 text-slate-600" />
              Camera Muted
            </div>
          )}

          {/* AI Auto-Blur Frosting Overlay until face confirmed (PRD 5.1) */}
          {!isBlurLifted && (
            <div className="absolute inset-0 backdrop-blur-xl bg-black/60 flex flex-col items-center justify-center p-4 transition-all duration-700">
              <Eye className="w-8 h-8 text-cyan-400 animate-pulse mb-2" />
              <span className="text-xs font-mono text-cyan-300 font-bold">
                AI Auto-Blur Active
              </span>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                Client-side TensorFlow.js scanning face mesh ({faceScanProgress}%)...
              </span>
            </div>
          )}

          {/* User A Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-xs font-mono text-white">
            <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
            <span>You ({userHandle})</span>
          </div>

          <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-rose-500/20 backdrop-blur-md border border-rose-500/40 text-[10px] font-mono text-rose-300">
            {vibe.toUpperCase()}
          </div>

          {/* Quick Media Controls */}
          <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
            <button
              onClick={() => setIsMicMuted(!isMicMuted)}
              className={`p-2 rounded-xl backdrop-blur-md border transition-all ${
                isMicMuted ? 'bg-rose-500/80 border-rose-400 text-white' : 'bg-black/60 border-white/10 text-white hover:bg-black/80'
              }`}
            >
              {isMicMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setIsVideoOff(!isVideoOff)}
              className={`p-2 rounded-xl backdrop-blur-md border transition-all ${
                isVideoOff ? 'bg-rose-500/80 border-rose-400 text-white' : 'bg-black/60 border-white/10 text-white hover:bg-black/80'
              }`}
            >
              {isVideoOff ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* USER B: REMOTE MATCH (STRANGER) */}
        <div className="relative aspect-video rounded-3xl bg-slate-950 border border-slate-800 overflow-hidden shadow-2xl flex items-center justify-center group">
          
          {/* Simulated Live Video of Stranger */}
          <img 
            src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=800&q=80"
            alt={partnerHandle}
            className={`w-full h-full object-cover transition-all duration-700 ${!isBlurLifted ? 'blur-2xl scale-110' : 'blur-0 scale-100'}`}
          />

          {/* AI Auto-Blur on Remote Video */}
          {!isBlurLifted && (
            <div className="absolute inset-0 backdrop-blur-xl bg-black/60 flex flex-col items-center justify-center p-4">
              <Lock className="w-8 h-8 text-emerald-400 animate-bounce mb-2" />
              <span className="text-xs font-mono text-emerald-300 font-bold">
                Verifying Human Face...
              </span>
              <span className="text-[10px] text-slate-400 font-mono mt-0.5">
                Protecting against inappropriate video
              </span>
            </div>
          )}

          {/* DYNAMIC SCREEN-RECORDING WATERMARK (PRD Section 5.5 / SAF-5) */}
          <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
            <div className="text-[11px] font-mono text-white/20 select-none transform -rotate-12 tracking-widest uppercase">
              BREKUP-ID#7829-SAFE • NO RECORDING
            </div>
          </div>

          {/* Partner Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-white/10 text-xs font-mono text-white">
            <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
            <span>{partnerHandle}</span>
            <span className="text-[10px] text-emerald-400 font-bold">✓ 100% Trust</span>
          </div>

          <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-cyan-500/20 backdrop-blur-md border border-cyan-500/40 text-[10px] font-mono text-cyan-300">
            {vibe.toUpperCase()}
          </div>

          {/* Simulated Audio Waveform Bar (Diner stranger talking) */}
          <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-xl bg-black/70 backdrop-blur-md border border-white/10">
            <Volume2 className="w-3.5 h-3.5 text-cyan-400" />
            <div className="flex items-center gap-0.5 h-3">
              <span className="w-1 bg-cyan-400 rounded-full animate-pulse h-2"></span>
              <span className="w-1 bg-cyan-400 rounded-full animate-pulse h-3 delay-75"></span>
              <span className="w-1 bg-cyan-400 rounded-full animate-pulse h-1 delay-150"></span>
            </div>
          </div>
        </div>

      </div>

      {/* SILENCE DETECTION ICEBREAKER POPUP (PRD 4.5 / ICE-1) */}
      {activeIcebreaker && (
        <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/40 backdrop-blur-md flex items-center justify-between gap-3 animate-fade-in">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 rounded-xl bg-amber-500/20 text-amber-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-mono uppercase text-amber-400 font-bold block">
                Silence Detected • {mood.toUpperCase()} Icebreaker
              </span>
              <p className="text-xs text-white font-medium">{activeIcebreaker}</p>
            </div>
          </div>
          <button
            onClick={() => setActiveIcebreaker(null)}
            className="text-xs text-slate-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/10"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* THE DAILY BREAKUP DEBATE (PRD Section 4.2 & 4.7 Wireframe) */}
      <DailyDebate
        currentPrompt={currentPrompt}
        onNextPrompt={handleNextDebate}
        partnerHandle={partnerHandle}
      />

      {/* INTERACTIVE MEME DASHBOARD DRAWER (PRD Section 4.3 & 4.4) */}
      <MemeDashboard
        vibe={vibe}
        partnerHandle={partnerHandle}
        onStealMeme={onStealMeme}
        pushedMeme={pushedMeme}
        setPushedMeme={setPushedMeme}
      />

      {/* REPORT & BAN MODAL (PRD SAF-2) */}
      {showReportModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="glass-panel p-6 rounded-3xl border border-rose-500/50 max-w-md w-full animate-scale-up">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center mb-4">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white mb-1">Report Misconduct</h3>
            <p className="text-xs text-slate-400 mb-4 leading-relaxed">
              Brekup maintains zero tolerance for harassment, explicit displays, or non-platonic violations. Two reports result in an <strong>instant hardware device ban</strong> and a penalty on their inviter's trust score.
            </p>

            <div className="space-y-2 mb-4">
              {['Explicit Content / Nudity', 'Harassment or Threats', 'Suspected Minor (Under 18)', 'Screen Recording Attempt'].map((reason) => (
                <button
                  key={reason}
                  onClick={handleReportAndBan}
                  className="w-full text-left px-3 py-2.5 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-rose-500 hover:bg-rose-500/10 text-xs text-slate-200 transition-all font-medium"
                >
                  {reason}
                </button>
              ))}
            </div>

            <button
              onClick={() => setShowReportModal(false)}
              className="w-full py-2.5 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono hover:bg-slate-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

    </div>
  );
};

