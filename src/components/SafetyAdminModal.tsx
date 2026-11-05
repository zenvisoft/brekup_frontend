import React from 'react';
import { ShieldCheck, ShieldAlert, Lock, Smartphone, UserX, AlertTriangle, Eye, X } from 'lucide-react';
import { sound } from '../utils/audio';

interface SafetyAdminModalProps {
  onClose: () => void;
  trustScore: number;
  strikes: number;
  deviceId: string;
}

export const SafetyAdminModal: React.FC<SafetyAdminModalProps> = ({
  onClose,
  trustScore,
  strikes,
  deviceId
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
      <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-slate-700 max-w-xl w-full max-h-[90vh] overflow-y-auto relative">
        
        {/* Close Button */}
        <button
          onClick={() => {
            sound.playDialClick();
            onClose();
          }}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-white">Trust & Safety Engine</h3>
            <p className="text-xs text-slate-400 font-mono">
              PRD Section 5: Zero-Tolerance Proactive Architecture
            </p>
          </div>
        </div>

        {/* Live Device Security Card */}
        <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 mb-6 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Hardware Fingerprint:</span>
            <span className="text-cyan-400 font-bold">{deviceId}</span>
          </div>

          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Inviter Trust Link:</span>
            <span className="text-emerald-400 font-bold">100% (Clean Tree)</span>
          </div>

          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Screen Recording Strikes:</span>
            <span className={`font-bold ${strikes > 0 ? 'text-rose-400' : 'text-slate-200'}`}>
              {strikes} / 3 Strikes
            </span>
          </div>

          <div className="w-full bg-slate-900 rounded-full h-2 overflow-hidden border border-slate-800">
            <div 
              className="bg-emerald-400 h-full rounded-full" 
              style={{ width: `${trustScore}%` }}
            />
          </div>
        </div>

        {/* 4 Pillars of Brekup Safety */}
        <div className="space-y-3 mb-6">
          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
            <Eye className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-xs font-bold text-white">1. Client-Side AI Auto-Blur (SAF-1)</h5>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Calls begin frosted. Only when local TensorFlow.js confirms a real human face is present does the blur lift. Video never hits cloud moderation servers unencrypted.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
            <Smartphone className="w-5 h-5 text-rose-400 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-xs font-bold text-white">2. Two-Strike Hardware Device Ban (SAF-2)</h5>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Two reports for bad behavior trigger an immediate permanent device ban. Additionally, the inviter's trust score is docked, protecting cohort quality.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
            <Lock className="w-5 h-5 text-purple-400 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-xs font-bold text-white">3. Anti-Capture Deterrents (SAF-5)</h5>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Dynamic subtle watermarking stamps every frame with the viewer's anonymous token. Any leaked screenshot is immediately traceable.
              </p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-900/60 border border-slate-800 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <h5 className="text-xs font-bold text-white">4. Legal & Privacy Compliance</h5>
              <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                Compliant with India DPDP Act 2023. Zero video archiving on servers. Ephemeral peer-to-peer WebRTC connections only.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={onClose}
          className="w-full py-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-xs font-mono text-white transition-colors"
        >
          Close Safety Dashboard
        </button>

      </div>
    </div>
  );
};

