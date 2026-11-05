import React, { useState, useEffect, useRef } from 'react';
import { 
  Mic, MicOff, Video, VideoOff, SwitchCamera, PhoneOff, Flag, 
  FastForward, Sparkles, X, ChevronDown, ChevronUp
} from 'lucide-react';
import { sound } from '../utils/audio';

interface ScreenCallProps {
  onCallEnded: () => void;
  onInstantSkip: () => void;
  onStealToVault?: () => void;
}

interface Stranger {
  id: string;
  name: string;
  age: number;
  city: string;
  vibe: string;
  table: string;
  feedUrl: string;
  question: string;
}

const STRANGERS: Stranger[] = [
  {
    id: 's1',
    name: 'Maya',
    age: 23,
    city: 'Austin, TX',
    vibe: 'Casual Chill',
    table: '04',
    feedUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=1400&q=85',
    question: 'Is pineapple on pizza grounds for an immediate breakup?'
  },
  {
    id: 's2',
    name: 'Leo',
    age: 25,
    city: 'Chicago, IL',
    vibe: 'Chaotic Energy',
    table: '07',
    feedUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=1400&q=85',
    question: 'Is cereal technically cold breakfast soup?'
  },
  {
    id: 's3',
    name: 'Elena',
    age: 22,
    city: 'Seattle, WA',
    vibe: 'Casual Chill',
    table: '12',
    feedUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=1400&q=85',
    question: 'If ghosts exist, why do they never wear modern sweatpants?'
  },
  {
    id: 's4',
    name: 'Julian',
    age: 26,
    city: 'Toronto, ON',
    vibe: 'Low Battery',
    table: '09',
    feedUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=1400&q=85',
    question: 'What is the absolute worst movie you watched from start to finish?'
  },
  {
    id: 's5',
    name: 'Aria',
    age: 24,
    city: 'Brooklyn, NY',
    vibe: 'Chaotic Energy',
    table: '03',
    feedUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=1400&q=85',
    question: 'What corporate buzzword needs to be banned from human speech forever?'
  }
];

export const ScreenCall: React.FC<ScreenCallProps> = ({
  onCallEnded,
  onInstantSkip,
}) => {
  const [strangerIndex, setStrangerIndex] = useState(0);
  const [isConnectingNext, setIsConnectingNext] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(180);

  // Call Controls
  const [isMicMuted, setIsMicMuted] = useState(false);
  const [isVideoMuted, setIsVideoMuted] = useState(false);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [swappedFeeds, setSwappedFeeds] = useState(false);
  const [showPrompt, setShowPrompt] = useState(true);
  const [showSafetyModal, setShowSafetyModal] = useState(false);

  // Real Webcam
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const [hasCamera, setHasCamera] = useState(false);

  const currentStranger = STRANGERS[strangerIndex];

  const startCamera = async (mode: 'user' | 'environment') => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 720 }, height: { ideal: 720 }, facingMode: mode },
          audio: false
        });
        if (localVideoRef.current) {
          localVideoRef.current.srcObject = stream;
          localVideoRef.current.play();
        }
        setHasCamera(true);
      }
    } catch {
      setHasCamera(false);
    }
  };

  useEffect(() => {
    startCamera(facingMode);

    const timer = setInterval(() => {
      setSecondsLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          onCallEnded();
          return 0;
        }
        if (prev <= 10) {
          sound.playTick(420 + (11 - prev) * 35);
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      if (localVideoRef.current && localVideoRef.current.srcObject) {
        (localVideoRef.current.srcObject as MediaStream).getTracks().forEach(t => t.stop());
      }
    };
  }, [onCallEnded]);

  const toggleCameraFacing = () => {
    sound.playDialClick();
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    startCamera(next);
  };

  const formatTimer = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleConnectNextStranger = () => {
    sound.playMutualSpark();
    setIsConnectingNext(true);

    setTimeout(() => {
      setStrangerIndex(prev => (prev + 1) % STRANGERS.length);
      setSecondsLeft(180);
      setIsConnectingNext(false);
    }, 400);
  };

  const isUrgent = secondsLeft <= 30;
  const progressPercent = ((180 - secondsLeft) / 180) * 100;

  return (
    <div className="fixed inset-0 z-50 bg-[#FAF8F5] text-[#141413] overflow-hidden select-none flex flex-col justify-between">
      
      {/* 1. TOP PROGRESS BAR */}
      <div className="absolute top-0 left-0 right-0 h-1.5 bg-black/10 z-40">
        <div 
          className={`h-full transition-all duration-1000 ${
            isUrgent ? 'bg-red-500 shadow-sm' : 'bg-[#10B981]'
          }`}
          style={{ width: `${100 - progressPercent}%` }}
        />
      </div>

      {/* 2. VIDEO CANVAS */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#FAF8F5]">
        <div className="relative w-full h-full">
          {!swappedFeeds ? (
            <img 
              src={currentStranger.feedUrl}
              alt={currentStranger.name}
              className={`w-full h-full object-cover transition-opacity duration-300 ${
                isConnectingNext ? 'opacity-30 blur-sm' : 'opacity-100 blur-0'
              }`}
            />
          ) : (
            hasCamera && !isVideoMuted ? (
              <video 
                ref={localVideoRef}
                className="w-full h-full object-cover transform scale-x-[-1]"
                playsInline
                muted
              />
            ) : (
              <div className="w-full h-full bg-[#FAF8F5] flex items-center justify-center font-display font-extrabold text-2xl text-[#141413]">
                YOU
              </div>
            )
          )}

          {/* Gentle light ambient vignettes */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/35 pointer-events-none" />

          {/* Smooth Warm Connecting Transition Overlay */}
          {isConnectingNext && (
            <div className="absolute inset-0 z-30 bg-white/70 backdrop-blur-md flex flex-col items-center justify-center animate-fade-in pointer-events-none">
              <div className="w-10 h-10 rounded-full border-2 border-[#141413] border-t-transparent animate-spin mb-3" />
              <span className="font-display font-bold text-sm text-[#141413]">Connecting to next table...</span>
              <span className="text-xs text-[#78716C] font-mono mt-0.5">Staying in live diner session</span>
            </div>
          )}
        </div>
      </div>

      {/* 3. PICTURE-IN-PICTURE (PiP) USER VIDEO */}
      <div 
        onClick={() => setSwappedFeeds(!swappedFeeds)}
        className="absolute top-4 sm:top-6 right-4 sm:right-6 w-24 h-32 sm:w-32 sm:h-44 rounded-2xl overflow-hidden border-2 border-white shadow-2xl z-30 cursor-pointer transition-all hover:scale-105 active:scale-95 bg-white group"
        title="Tap to swap video feeds"
      >
        {!swappedFeeds ? (
          hasCamera && !isVideoMuted ? (
            <video 
              ref={localVideoRef}
              className="w-full h-full object-cover transform scale-x-[-1]"
              playsInline
              muted
            />
          ) : (
            <div className="w-full h-full bg-[#F5F2EB] flex items-center justify-center font-bold text-xs text-[#78716C]">
              YOU
            </div>
          )
        ) : (
          <img 
            src={currentStranger.feedUrl}
            alt={currentStranger.name}
            className="w-full h-full object-cover"
          />
        )}

        {/* Small "You" Badge */}
        <div className="absolute bottom-1.5 left-1.5 flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur-md text-[9px] font-bold text-[#141413] shadow-xs">
          <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
          <span>{swappedFeeds ? currentStranger.name : 'You'}</span>
        </div>

        {/* Flip camera button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleCameraFacing();
          }}
          className="absolute top-1.5 right-1.5 p-1 rounded-full bg-white/80 text-[#141413] opacity-0 group-hover:opacity-100 transition-opacity shadow-xs"
          title="Flip camera"
        >
          <SwitchCamera className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* 4. CLEAN TOP BAR */}
      <div className="relative z-30 px-4 sm:px-6 pt-4 flex items-center justify-between gap-3 max-w-5xl mx-auto w-full">
        
        {/* Stranger Info Pill */}
        <div className="flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/95 backdrop-blur-xl border border-[#E5E0D5] text-[#141413] shadow-lg">
          <div className="relative">
            <div className="w-7 h-7 rounded-full overflow-hidden border border-[#10B981]">
              <img 
                src={currentStranger.feedUrl} 
                alt={currentStranger.name} 
                className="w-full h-full object-cover" 
              />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 w-2 h-2 rounded-full bg-[#10B981] border-2 border-white" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display font-extrabold text-[#141413] text-xs sm:text-sm">
                {currentStranger.name}, {currentStranger.age}
              </span>
              <span className="text-[10px] text-[#0E6245] font-mono font-bold bg-[#EDF7F2] px-1.5 py-0.2 rounded-full">
                Table {currentStranger.table}
              </span>
            </div>
            <span className="text-[10px] text-[#78716C] font-mono hidden xs:inline">
              {currentStranger.city} · {currentStranger.vibe}
            </span>
          </div>
        </div>

        {/* Right Section: Timer & Safety */}
        <div className="flex items-center gap-2">
          {/* Countdown Timer */}
          <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-xl border shadow-lg font-mono text-xs sm:text-sm font-bold transition-all ${
            isUrgent 
              ? 'border-red-400 text-red-600 animate-pulse' 
              : 'border-[#E5E0D5] text-[#141413]'
          }`}>
            <span>⏱</span>
            <span>{formatTimer(secondsLeft)}</span>
          </div>

          {/* Safety Flag */}
          <button
            onClick={() => setShowSafetyModal(true)}
            className="p-2 rounded-full bg-white/95 backdrop-blur-xl border border-[#E5E0D5] text-[#78716C] hover:text-[#141413] shadow-lg transition-colors cursor-pointer"
            title="Report & Safety"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>
        </div>

      </div>

      {/* 5. GENTLE ICEBREAKER TOPIC */}
      <div className="relative z-30 px-4 sm:px-6 w-full max-w-md mx-auto mb-2">
        {showPrompt ? (
          <div className="rounded-2xl bg-white/95 backdrop-blur-xl border border-[#E5E0D5] p-3 shadow-xl transition-all space-y-1 text-center">
            <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#C25E00]">
              <div className="flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-[#F59E0B]" />
                <span>HOT TAKE TOPIC</span>
              </div>
              <button
                onClick={() => setShowPrompt(false)}
                className="text-[#78716C] hover:text-[#141413] p-0.5 cursor-pointer"
                title="Hide topic"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
            </div>
            <p className="text-xs sm:text-sm font-display font-bold text-[#141413] leading-snug">
              "{currentStranger.question}"
            </p>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              onClick={() => setShowPrompt(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/90 backdrop-blur-xl border border-[#E5E0D5] text-[11px] font-medium text-[#141413] shadow-md cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-[#F59E0B]" />
              <span>Show Topic</span>
              <ChevronUp className="w-3 h-3 text-[#78716C]" />
            </button>
          </div>
        )}
      </div>

      {/* 6. CLEAN, LIGHT BOTTOM CONTROLS DOCK */}
      <div className="relative z-30 px-4 pb-6 pt-1 flex justify-center">
        <div className="flex items-center gap-3 sm:gap-4 p-2 sm:p-2.5 rounded-full bg-white/95 backdrop-blur-2xl border border-[#E5E0D5] shadow-2xl">
          
          {/* 1. Mic Toggle */}
          <button
            onClick={() => setIsMicMuted(!isMicMuted)}
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
              isMicMuted 
                ? 'bg-rose-600 text-white shadow-md' 
                : 'bg-[#FAF8F5] hover:bg-stone-200 text-[#141413] border border-[#E5E0D5]'
            }`}
            title={isMicMuted ? 'Unmute Mic' : 'Mute Mic'}
          >
            {isMicMuted ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5 text-[#141413]" />}
          </button>

          {/* 2. Camera Toggle */}
          <button
            onClick={() => setIsVideoMuted(!isVideoMuted)}
            className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all cursor-pointer active:scale-90 ${
              isVideoMuted 
                ? 'bg-rose-600 text-white shadow-md' 
                : 'bg-[#FAF8F5] hover:bg-stone-200 text-[#141413] border border-[#E5E0D5]'
            }`}
            title={isVideoMuted ? 'Turn Camera On' : 'Turn Camera Off'}
          >
            {isVideoMuted ? <VideoOff className="w-5 h-5" /> : <Video className="w-5 h-5 text-[#141413]" />}
          </button>

          {/* 3. NEXT BUTTON: Connects to next stranger */}
          <button
            onClick={handleConnectNextStranger}
            className="h-11 sm:h-12 px-5 sm:px-6 rounded-full bg-[#141413] hover:bg-black text-white font-bold text-xs sm:text-sm flex items-center gap-2 transition-all cursor-pointer active:scale-95 shadow-lg"
            title="Next table (Switches stranger immediately without disconnecting)"
          >
            <FastForward className="w-4 h-4 fill-current text-[#10B981]" />
            <span>Next Stranger</span>
          </button>

          {/* 4. End Call: Hangs up */}
          <button
            onClick={() => {
              sound.playBreakupSlide();
              onCallEnded();
            }}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-rose-600 hover:bg-rose-500 text-white flex items-center justify-center transition-all cursor-pointer active:scale-90 shadow-md"
            title="End Call"
          >
            <PhoneOff className="w-5 h-5" />
          </button>

        </div>
      </div>

      {/* 7. SAFETY MODAL */}
      {showSafetyModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="p-6 rounded-2xl bg-white border border-[#E5E0D5] shadow-2xl max-w-sm w-full space-y-4">
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-rose-600 font-bold text-sm">
                <Flag className="w-4 h-4" />
                <span>Report & Leave Table</span>
              </div>
              <button onClick={() => setShowSafetyModal(false)} className="text-[#78716C] hover:text-[#141413] p-1 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-[#57534E] leading-relaxed">
              If this patron violates house rules (harassment, non-platonic behavior, or inappropriate content), leave immediately. They will be reviewed by safety moderation.
            </p>

            <div className="space-y-2 pt-2">
              <button
                onClick={() => {
                  alert("Report received. Disconnecting and blocking user.");
                  setShowSafetyModal(false);
                  onInstantSkip();
                }}
                className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer"
              >
                Report & Disconnect Now
              </button>

              <button
                onClick={() => setShowSafetyModal(false)}
                className="w-full py-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D5] text-[#57534E] text-xs font-semibold hover:text-[#141413] transition-colors cursor-pointer"
              >
                Cancel
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
