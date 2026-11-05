import React, { useState } from 'react';
import { Bookmark, Coffee, Archive, Send, ArrowRight, ShieldCheck } from 'lucide-react';
import { sound } from '../utils/audio';

interface ScreenRolodexVaultProps {
  onBackToLounge: () => void;
}

export const ScreenRolodexVault: React.FC<ScreenRolodexVaultProps> = ({ onBackToLounge }) => {
  const [activeTab, setActiveTab] = useState<'rolodex' | 'vault'>('rolodex');
  const [noteText, setNoteText] = useState('Another excellent terrible take.');
  const [sentNotes, setSentNotes] = useState<string[]>([]);

  const handleSendNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    sound.playMutualSpark();
    setSentNotes([...sentNotes, noteText]);
    alert("Note delivered to Maya's Platonic Rolodex!");
  };

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6 animate-fade-in select-none">
      
      {/* Top Banner: You and Maya Saved Each Other */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E0D5] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#EDF7F2] border border-[#10B981]/30 flex items-center justify-center text-[#0E6245] shrink-0">
            <Bookmark className="w-5 h-5 fill-current" />
          </div>
          <div>
            <h4 className="text-base sm:text-lg font-bold text-[#141413]">
              You and Maya saved each other.
            </h4>
            <p className="text-xs text-[#78716C]">
              Mutual connection recorded in each other's Platonic Rolodex.
            </p>
          </div>
        </div>

        <div className="px-3.5 py-1.5 rounded-full bg-[#EDF7F2] border border-[#10B981]/30 text-[#0E6245] text-xs font-mono font-bold tracking-wider uppercase shrink-0">
          ✦ MUTUAL SPARK
        </div>
      </div>

      {/* Main Grid: Sidebar + Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* SIDEBAR */}
        <div className="lg:col-span-3 space-y-4">
          
          <div className="flex lg:flex-col gap-1.5 p-1.5 rounded-2xl bg-white border border-[#E5E0D5] shadow-xs">
            <button
              onClick={onBackToLounge}
              className="flex-1 lg:w-full flex items-center justify-center lg:justify-start gap-2 px-3 py-2.5 rounded-xl text-xs font-semibold text-[#57534E] hover:text-[#141413] hover:bg-[#FAF8F5] transition-colors cursor-pointer"
            >
              <Coffee className="w-4 h-4 text-[#141413]" />
              <span>The Lounge</span>
            </button>

            <button
              onClick={() => setActiveTab('rolodex')}
              className={`flex-1 lg:w-full flex items-center justify-center lg:justify-start gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'rolodex'
                  ? 'bg-[#141413] text-white shadow-xs'
                  : 'text-[#57534E] hover:text-[#141413] hover:bg-[#FAF8F5]'
              }`}
            >
              <Bookmark className="w-4 h-4" />
              <span>Rolodex</span>
            </button>

            <button
              onClick={() => setActiveTab('vault')}
              className={`flex-1 lg:w-full flex items-center justify-center lg:justify-start gap-2 px-3 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'vault'
                  ? 'bg-[#141413] text-white shadow-xs'
                  : 'text-[#57534E] hover:text-[#141413] hover:bg-[#FAF8F5]'
              }`}
            >
              <Archive className="w-4 h-4 text-[#78716C]" />
              <span>Vault</span>
            </button>
          </div>

          <div className="hidden sm:block p-4 rounded-2xl bg-white border border-[#E5E0D5] space-y-1.5 shadow-xs">
            <div className="w-7 h-7 rounded-lg bg-[#FAF8F5] text-[#0E6245] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <h5 className="text-xs font-bold text-[#141413]">Not another inbox.</h5>
            <p className="text-[11px] text-[#78716C] leading-relaxed">
              Memes and short notes only. Zero DM spam, zero pressure.
            </p>
          </div>
        </div>

        {/* RIGHT MAIN CONTENT */}
        <div className="lg:col-span-9 space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-[#141413] tracking-tight">
                Good company, collected.
              </h2>
              <p className="text-xs text-[#78716C]">
                People on one side. Souvenirs on the other.
              </p>
            </div>

            <button
              onClick={onBackToLounge}
              className="diner-btn-secondary flex items-center gap-1.5 px-4 py-2 text-xs font-bold cursor-pointer self-start sm:self-auto"
            >
              <span>Back to Lounge</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* TWO COLUMNS */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            
            {/* COLUMN 1: PLATONIC ROLODEX CARD */}
            <div className={`md:col-span-6 space-y-3 ${activeTab === 'vault' ? 'hidden md:block' : 'block'}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#141413]">Platonic Rolodex</span>
                <span className="text-[#0E6245] font-mono text-[11px] font-bold">1 connection</span>
              </div>

              {/* Maya Rolodex Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E0D5] space-y-3.5 shadow-xs">
                
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full border border-stone-300 bg-[#141413] text-white flex items-center justify-center font-display font-extrabold text-base shrink-0 shadow-xs">
                    MY
                  </div>
                  <div>
                    <h4 className="text-base font-extrabold text-[#141413]">Maya, 23</h4>
                    <span className="text-xs text-[#78716C] block">Austin, TX · 18+ verified</span>
                  </div>
                </div>

                <p className="text-xs text-[#57534E]">
                  "Opposite pizza takes. Same kind of weird."
                </p>

                {/* Debate summary pill */}
                <div className="p-2.5 rounded-xl bg-[#FAF8F5] border border-[#E5E0D5] flex items-center justify-between text-xs font-mono">
                  <span className="text-[#141413] font-bold">Alex: YES</span>
                  <span className="text-[#78716C]">🍕 Debate</span>
                  <span className="text-[#0E6245] font-bold">Maya: NO</span>
                </div>

                {/* Send a meme & Send a note buttons */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={() => alert("Meme sent directly to Maya's Vault!")}
                    className="py-2.5 px-3 rounded-xl diner-btn-primary text-xs font-bold cursor-pointer transition-all"
                  >
                    Send meme
                  </button>

                  <button
                    onClick={() => document.getElementById('note-input')?.focus()}
                    className="py-2.5 px-3 rounded-xl diner-btn-secondary text-xs font-bold cursor-pointer"
                  >
                    Send note
                  </button>
                </div>

                {/* Preset Note Input Box */}
                <form onSubmit={handleSendNote} className="space-y-1 pt-1">
                  <div className="relative">
                    <input
                      id="note-input"
                      type="text"
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      className="diner-input w-full pl-3 pr-10 py-2.5 text-xs focus:outline-none"
                      placeholder="Type a note..."
                    />
                    <button
                      type="submit"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#141413] cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </form>

              </div>
            </div>

            {/* COLUMN 2: VAULT & MEMES */}
            <div className={`md:col-span-6 space-y-3 ${activeTab === 'rolodex' ? 'hidden md:block' : 'block'}`}>
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#141413]">Your Vault</span>
                <span className="text-[#78716C] font-mono text-[11px]">1 souvenir</span>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#E5E0D5] space-y-3.5 shadow-xs">
                <div className="rounded-xl overflow-hidden border border-[#E5E0D5] bg-[#FAF8F5] p-6 flex flex-col items-center justify-center text-center relative space-y-2">
                  <span className="text-5xl">🍕</span>
                  <div>
                    <span className="font-display font-bold text-xs text-[#141413] uppercase block">
                      The Great Pineapple Incident
                    </span>
                    <span className="text-[10px] text-[#78716C] font-mono">
                      Souvenir from Table 04 · Alex vs Maya
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#78716C]">Stolen from Table 04</span>
                  <span className="font-mono text-[10px] text-[#0E6245] font-bold">SAVED</span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
