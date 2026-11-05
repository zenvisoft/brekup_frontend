import React, { useState } from 'react';
import { Shuffle, Share2, Download, Lock, Check, Archive, ExternalLink } from 'lucide-react';
import { sound } from '../utils/audio';

interface ScreenBreakupCertificateProps {
  onFindAnotherTable: () => void;
  onGoToVault: () => void;
}

export const ScreenBreakupCertificate: React.FC<ScreenBreakupCertificateProps> = ({
  onFindAnotherTable,
  onGoToVault
}) => {
  const [copied, setCopied] = useState(false);

  const handleShare = () => {
    sound.playMutualSpark();
    if (navigator.clipboard) {
      navigator.clipboard.writeText("We officially broke up after 3 minutes on brekup.com. Reason: Is pineapple on pizza a dealbreaker? (Alex: YES vs Maya: NO)");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleDownload = () => {
    sound.playStealCoin();
    alert("Breakup Certificate exported for Instagram Stories (1080x1920)!");
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 animate-fade-in select-none">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center">
        
        {/* LEFT COLUMN: THE PAPER DINER BILL BREAKUP RECEIPT */}
        <div className="lg:col-span-6 flex justify-center">
          <div className="w-full max-w-sm rounded-3xl bg-white text-[#141413] p-5 sm:p-7 shadow-xl shadow-stone-200/60 border border-[#E5E0D5] relative space-y-4">
            
            {/* Top Stamp */}
            <div className="flex items-center justify-between text-xs font-bold border-b border-dashed border-stone-200 pb-3">
              <span className="font-display font-extrabold text-sm tracking-tight text-[#141413]">
                brekup<span className="text-[#C25E00]">.com</span>
              </span>
              <span className="text-[10px] font-mono tracking-wider text-[#78716C] uppercase font-bold">
                DINER ARCHIVE
              </span>
            </div>

            {/* Central Stamp */}
            <div className="flex justify-center relative pt-1">
              <div className="w-12 h-12 rounded-full bg-[#141413] text-white flex items-center justify-center font-display font-black text-xl shadow-md">
                ✦
              </div>
            </div>

            {/* Heading on Paper */}
            <div className="text-center space-y-1">
              <span className="text-[9px] font-mono tracking-widest uppercase text-[#78716C] font-bold block">
                IMMORTALIZED SOUVENIR
              </span>
              <h2 className="text-2xl font-display font-extrabold text-[#141413] tracking-tight">
                Breakup Certificate
              </h2>
            </div>

            {/* Parties: Alex x Maya */}
            <div className="py-2 border-y border-dashed border-stone-200 flex items-center justify-center gap-4 font-display font-extrabold text-lg text-[#141413]">
              <span>Alex</span>
              <span className="text-[#C25E00] text-sm font-bold">×</span>
              <span>Maya</span>
            </div>

            {/* Tonight's Question */}
            <div className="text-center space-y-1.5">
              <span className="text-[9px] font-mono tracking-wider uppercase text-[#78716C] font-bold block">
                THE DEBATE
              </span>
              <h4 className="font-display font-bold text-sm text-[#141413]">
                Is pineapple on pizza a dealbreaker?
              </h4>

              {/* Vote Badges */}
              <div className="flex items-center justify-center gap-2 pt-1">
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E5E0D5] text-[#141413] text-[11px] font-mono font-bold">
                  ALEX · YES
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-[#FAF8F5] border border-[#E5E0D5] text-[#141413] text-[11px] font-mono font-bold">
                  MAYA · NO
                </span>
              </div>
            </div>

            {/* 3 Stats Columns */}
            <div className="grid grid-cols-3 gap-2 py-2.5 border-t border-dashed border-stone-200 text-center">
              <div>
                <span className="font-display font-extrabold text-base text-[#141413] block">180s</span>
                <span className="text-[8px] font-mono uppercase text-[#78716C] font-bold">CALL</span>
              </div>
              <div>
                <span className="font-display font-extrabold text-base text-[#141413] block">2</span>
                <span className="text-[8px] font-mono uppercase text-[#78716C] font-bold">NOTES</span>
              </div>
              <div>
                <span className="font-display font-extrabold text-base text-[#141413] block">1</span>
                <span className="text-[8px] font-mono uppercase text-[#78716C] font-bold">MEME</span>
              </div>
            </div>

            {/* Simulated Barcode */}
            <div className="pt-2 flex flex-col items-center gap-1 border-t border-stone-200">
              <div className="h-5 w-40 flex items-center justify-between opacity-70">
                {Array.from({ length: 28 }).map((_, i) => (
                  <div
                    key={i}
                    className={`h-full bg-[#141413] ${i % 3 === 0 ? 'w-1' : i % 5 === 0 ? 'w-1.5' : 'w-0.5'}`}
                  />
                ))}
              </div>
              <span className="text-[8px] font-mono text-[#78716C]">BK-9024-ARCHIVE</span>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: ACTION PANEL */}
        <div className="lg:col-span-6 max-w-md mx-auto w-full space-y-4">
          
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EDF7F2] border border-[#10B981]/30 text-[#0E6245] text-[11px] font-semibold">
            <Check className="w-3.5 h-3.5" />
            <span>Call complete · Clean exit</span>
          </div>

          <div className="space-y-1">
            <h1 className="fluid-h1 font-display font-extrabold text-[#141413] tracking-tight leading-tight">
              Good chat.<br />Next table?
            </h1>
            <p className="text-[#57534E] text-xs sm:text-sm leading-relaxed">
              A 3-minute souvenir. Choices remain 100% private.
            </p>
          </div>

          {/* Privacy Box */}
          <div className="p-3.5 rounded-xl bg-white border border-[#E5E0D5] flex items-center gap-2.5 text-xs text-[#57534E] shadow-xs">
            <Lock className="w-4 h-4 text-[#0E6245] shrink-0" />
            <span>Individual choices stay private. No contact info shared.</span>
          </div>

          {/* Actions */}
          <div className="space-y-2.5 pt-1">
            <button
              onClick={() => {
                sound.playMutualSpark();
                onFindAnotherTable();
              }}
              className="diner-btn-primary w-full py-4 px-6 flex items-center justify-center gap-2 text-sm sm:text-base cursor-pointer active:scale-95 transition-all"
            >
              <Shuffle className="w-4 h-4 stroke-[2.5]" />
              <span>Find Another Table</span>
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleShare}
                className="diner-btn-secondary py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <Share2 className="w-3.5 h-3.5 text-[#141413]" />
                <span>{copied ? 'Copied!' : 'Share'}</span>
              </button>

              <button
                onClick={handleDownload}
                className="diner-btn-secondary py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <Download className="w-3.5 h-3.5 text-[#141413]" />
                <span>Story Graphic</span>
              </button>
            </div>
          </div>

          <div className="pt-2 border-t border-[#E5E0D5]">
            <button
              onClick={onGoToVault}
              className="flex items-center gap-1.5 text-xs text-[#78716C] hover:text-[#141413] transition-colors cursor-pointer"
            >
              <Archive className="w-3.5 h-3.5 text-[#141413]" />
              <span>View souvenir in Vault</span>
              <ExternalLink className="w-3 h-3 text-[#78716C]" />
            </button>
          </div>

        </div>

      </div>
    </div>
  );
};
