import React, { useState } from 'react';
import { sound } from '../utils/audio';
import { Video, Sparkles, Download, Share2, Shield, X, Smile } from 'lucide-react';

interface CourtroomExportModalProps {
  onClose: () => void;
  debateTopic: string;
  userHandle: string;
  partnerHandle: string;
}

export const CourtroomExportModal: React.FC<CourtroomExportModalProps> = ({
  onClose,
  debateTopic,
  userHandle,
  partnerHandle
}) => {
  const [arMaskEnabled, setArMaskEnabled] = useState(true);

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="glass-panel p-6 rounded-3xl border border-slate-700 max-w-lg w-full relative">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 mb-2">
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-pink-500/15 border border-pink-500/30 text-pink-400 font-bold">
            PRD Section 6.2 & Decision D4
          </span>
          <span className="text-xs text-slate-400">Viral TikTok/Reels Loop</span>
        </div>

        <h3 className="text-xl font-bold text-white mb-1">
          TikTok Courtroom Exporter
        </h3>
        <p className="text-xs text-slate-400 mb-5 leading-relaxed font-mono">
          Export your 3-minute debate as a vertical split-screen video. Per safety rules, the other person's face is auto-anonymized with an AR mask.
        </p>

        {/* 9:16 Preview Box */}
        <div className="w-56 mx-auto aspect-[9/16] rounded-2xl bg-black border-2 border-slate-700 overflow-hidden relative shadow-2xl flex flex-col justify-between p-3 mb-5">
          
          {/* Top Half: User A */}
          <div className="relative h-[48%] rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center">
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80" 
              alt="You" 
              className="w-full h-full object-cover"
            />
            <span className="absolute bottom-1 left-2 text-[9px] font-mono bg-black/70 px-1.5 py-0.5 rounded text-white">
              @{userHandle} (YES)
            </span>
          </div>

          {/* Center Debate Caption Banner */}
          <div className="my-1 py-1 px-2 rounded-lg bg-rose-600 text-center text-[9px] font-bold text-white shadow-md">
            "{debateTopic}"
          </div>

          {/* Bottom Half: User B with AR Mask */}
          <div className="relative h-[48%] rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center">
            <img 
              src="https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80" 
              alt="Partner" 
              className={`w-full h-full object-cover ${arMaskEnabled ? 'blur-sm' : ''}`}
            />
            {arMaskEnabled && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30">
                <Smile className="w-10 h-10 text-amber-300 animate-bounce" />
                <span className="text-[8px] font-mono text-amber-200 mt-1 bg-black/60 px-1.5 py-0.5 rounded">
                  AR Privacy Mask On
                </span>
              </div>
            )}
            <span className="absolute bottom-1 left-2 text-[9px] font-mono bg-black/70 px-1.5 py-0.5 rounded text-white">
              @{partnerHandle} (NO)
            </span>
          </div>

          {/* Watermark Bottom */}
          <div className="absolute bottom-1 right-2 text-[8px] font-mono text-white/70">
            brekup.com ⚡
          </div>
        </div>

        {/* Mask toggle */}
        <div className="flex items-center justify-between p-3 rounded-xl bg-slate-900 border border-slate-800 mb-5">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-slate-300 font-mono">Auto-Anonymize Partner Face</span>
          </div>
          <button
            onClick={() => setArMaskEnabled(!arMaskEnabled)}
            className={`w-10 h-5 rounded-full transition-colors relative ${arMaskEnabled ? 'bg-emerald-500' : 'bg-slate-700'}`}
          >
            <div className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${arMaskEnabled ? 'left-5' : 'left-0.5'}`} />
          </button>
        </div>

        <button
          onClick={() => {
            sound.playStealCoin();
            alert("Exporting 1080x1920 MP4 with caption: 'We broke up after 3 minutes over " + debateTopic + ". Play on brekup.com'");
            onClose();
          }}
          className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-pink-500 via-rose-500 to-amber-500 hover:opacity-95 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg shadow-rose-500/25"
        >
          <Download className="w-4 h-4" />
          <span>Export 9:16 Video for TikTok & Reels</span>
        </button>

      </div>
    </div>
  );
};

