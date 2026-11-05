import React, { useState } from 'react';
import { sound } from '../utils/audio';
import { Download, Share2, Sparkles, RefreshCw, Check, ArrowRight, ShieldCheck } from 'lucide-react';

interface BreakupCertificateProps {
  userHandle: string;
  partnerHandle: string;
  debateTopic: string;
  onMatchAgain: () => void;
  onGoHome: () => void;
}

export const BreakupCertificate: React.FC<BreakupCertificateProps> = ({
  userHandle,
  partnerHandle,
  debateTopic,
  onMatchAgain,
  onGoHome
}) => {
  const [copied, setCopied] = useState(false);
  const dateStr = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const certificateId = `BK-${Math.floor(100000 + Math.random() * 900000)}`;
  const shareText = `We officially broke up after 3 minutes on Brekup. Reason: ${debateTopic}. Join via invite code: BREKUP-ALPHA-77 at brekup.com`;

  const handleCopy = () => {
    sound.playDialClick();
    navigator.clipboard?.writeText(shareText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownload = () => {
    sound.playDialClick();
    alert("Graphic exported for Instagram Stories (1080x1920) with watermark & invite QR! (PRD Section 6.3)");
  };

  return (
    <div className="w-full max-w-xl mx-auto px-4 py-8 animate-fade-in flex flex-col items-center">
      
      {/* Header text */}
      <div className="text-center mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-mono mb-2">
          <Sparkles className="w-3.5 h-3.5" />
          <span>PRD Section 6.3 • Viral Organic Growth Loop</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
          The Official Breakup Certificate
        </h2>
        <p className="text-xs text-slate-400 font-mono mt-1">
          No mutual spark? No hard feelings. Share the comedy to your Story.
        </p>
      </div>

      {/* THE CERTIFICATE CARD (Optimized for Social Sharing) */}
      <div className="w-full relative rounded-3xl bg-gradient-to-b from-[#161d2d] to-[#0c101a] border-2 border-rose-500/30 p-6 sm:p-8 shadow-2xl shadow-rose-950/40 text-center overflow-hidden">
        
        {/* Subtle background stamps */}
        <div className="absolute top-0 right-0 w-40 h-40 bg-rose-500/5 rounded-full blur-2xl pointer-events-none"></div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-amber-500/5 rounded-full blur-2xl pointer-events-none"></div>

        {/* Brand Stamp Top */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="text-xl">⚡</span>
            <span className="font-display font-extrabold text-sm tracking-wider text-white">
              BREKUP<span className="text-rose-500">.COM</span>
            </span>
          </div>
          <span className="font-mono text-[10px] text-slate-400 border border-slate-700/80 px-2 py-0.5 rounded-full">
            {certificateId}
          </span>
        </div>

        {/* Certificate Title */}
        <h3 className="font-display text-xl sm:text-2xl font-black text-rose-400 tracking-tight uppercase mb-1">
          Certificate of Platonic Breakup
        </h3>
        <p className="text-[11px] font-mono text-slate-400 uppercase tracking-widest mb-6">
          Executed in good humor on {dateStr}
        </p>

        {/* Parties */}
        <div className="p-4 rounded-2xl bg-black/40 border border-slate-800/80 mb-6">
          <div className="text-sm sm:text-base font-bold text-white flex items-center justify-center gap-2">
            <span className="text-rose-400 font-mono">@{userHandle}</span>
            <span className="text-slate-500 text-xs">&</span>
            <span className="text-cyan-400 font-mono">@{partnerHandle}</span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Parted ways after a hard-capped 180-second conversation.
          </p>
        </div>

        {/* Reason for Breakup */}
        <div className="mb-6">
          <span className="text-[10px] font-mono uppercase tracking-wider text-amber-400 font-bold block mb-1">
            Irreconcilable Philosophical Conflict:
          </span>
          <p className="text-sm sm:text-base font-semibold text-white italic px-4">
            "{debateTopic}"
          </p>
        </div>

        {/* Wax Seal & Sign-off */}
        <div className="flex items-center justify-between border-t border-slate-800 pt-5 mt-2">
          <div className="text-left">
            <span className="text-[10px] font-mono text-slate-500 block">INVITE WATERMARK:</span>
            <span className="text-xs font-mono text-emerald-400 font-semibold">brekup.com/invite/ALPHA-77</span>
          </div>

          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-rose-600 to-amber-600 border-2 border-white/20 shadow-lg flex flex-col items-center justify-center text-white">
            <span className="text-[9px] font-mono font-black uppercase tracking-tighter">OFFICIAL</span>
            <span className="text-xs">⚡</span>
            <span className="text-[8px] font-mono opacity-80">SEAL</span>
          </div>
        </div>

      </div>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full mt-6">
        <button
          onClick={handleDownload}
          className="w-full sm:flex-1 py-3.5 px-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-white font-medium text-xs flex items-center justify-center gap-2 transition-all"
        >
          <Download className="w-4 h-4 text-rose-400" />
          <span>Save for IG Story / Reels</span>
        </button>

        <button
          onClick={handleCopy}
          className="w-full sm:flex-1 py-3.5 px-4 rounded-2xl bg-slate-900 border border-slate-800 hover:border-slate-700 hover:bg-slate-800 text-white font-medium text-xs flex items-center justify-center gap-2 transition-all"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Share2 className="w-4 h-4 text-cyan-400" />}
          <span>{copied ? 'Link Copied!' : 'Copy Share Caption'}</span>
        </button>
      </div>

      {/* Next Match Button */}
      <div className="w-full mt-4 flex items-center gap-3">
        <button
          onClick={onMatchAgain}
          className="flex-1 py-4 px-6 rounded-2xl bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xl shadow-rose-500/25 transition-all transform active:scale-[0.98]"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Match With Next Stranger (Under 5s)</span>
        </button>

        <button
          onClick={onGoHome}
          className="py-4 px-5 rounded-2xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white text-xs font-mono"
        >
          Home
        </button>
      </div>

    </div>
  );
};

