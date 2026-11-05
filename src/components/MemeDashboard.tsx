import React, { useState } from 'react';
import { MemeItem, VibeType } from '../types';
import { CURATED_MEMES } from '../data/memes';
import { sound } from '../utils/audio';
import confetti from 'canvas-confetti';
import { Flame, Send, Sparkles, Download, Layers, ShieldCheck, HeartHandshake } from 'lucide-react';

interface MemeDashboardProps {
  vibe: VibeType;
  partnerHandle: string;
  onStealMeme: (meme: MemeItem) => void;
  pushedMeme: MemeItem | null;
  setPushedMeme: (meme: MemeItem | null) => void;
}

export const MemeDashboard: React.FC<MemeDashboardProps> = ({
  vibe,
  partnerHandle,
  onStealMeme,
  pushedMeme,
  setPushedMeme
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [stolenSet, setStolenSet] = useState<Set<string>>(new Set());

  // Filter memes by current vibe + general memes
  const filteredMemes = CURATED_MEMES.filter(m => m.vibe === vibe);

  const handlePushToScreen = (meme: MemeItem) => {
    sound.playDialClick();
    setPushedMeme(meme);
  };

  const handleSteal = (meme: MemeItem) => {
    sound.playStealCoin();
    confetti({
      particleCount: 35,
      spread: 60,
      origin: { y: 0.7 }
    });
    setStolenSet(prev => new Set(prev).add(meme.id));
    onStealMeme(meme);
  };

  return (
    <div className="w-full">
      
      {/* Pushed Meme Spotlight Banner (When an item is pushed on screen) */}
      {pushedMeme && (
        <div className="mb-3 p-3 rounded-2xl bg-gradient-to-r from-purple-900/60 to-rose-900/60 border border-purple-500/50 backdrop-blur-md animate-scale-up flex flex-col sm:flex-row items-center justify-between gap-3 shadow-2xl">
          <div className="flex items-center gap-3 w-full sm:w-auto">
            <img 
              src={pushedMeme.imageUrl} 
              alt={pushedMeme.title} 
              className="w-14 h-14 rounded-xl object-cover border border-purple-400/40 shrink-0" 
            />
            <div className="text-left">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 font-bold border border-purple-500/40">
                  LIVE PUSH FROM {partnerHandle}
                </span>
                <span className="text-[10px] text-amber-300 font-mono">✦ {pushedMeme.rarity}</span>
              </div>
              <h4 className="text-xs font-bold text-white mt-0.5">{pushedMeme.title}</h4>
              <p className="text-[11px] text-slate-300 italic line-clamp-1">{pushedMeme.caption}</p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={() => handleSteal(pushedMeme)}
              disabled={stolenSet.has(pushedMeme.id)}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-bold text-xs flex items-center gap-1.5 shadow-lg shadow-amber-500/25 transition-all transform active:scale-95 disabled:opacity-50"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{stolenSet.has(pushedMeme.id) ? 'Harvested in Vault!' : 'STEAL MEME!'}</span>
            </button>

            <button
              onClick={() => setPushedMeme(null)}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-white/10 text-xs"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Synchronized Meme Dashboard Drawer Toggle */}
      <div className="flex items-center justify-between mb-2">
        <button
          onClick={() => {
            sound.playDialClick();
            setIsOpen(!isOpen);
          }}
          className="flex items-center gap-2 text-xs font-mono font-bold text-slate-300 hover:text-white px-3 py-1.5 rounded-xl bg-slate-900/80 border border-slate-800 hover:border-slate-700 transition-all"
        >
          <Layers className="w-3.5 h-3.5 text-rose-400" />
          <span>{isOpen ? 'Minimize Meme Dashboard' : 'Open Shared Meme Canvas'}</span>
          <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/20 text-rose-400">
            {filteredMemes.length} fresh
          </span>
        </button>

        <span className="text-[10px] font-mono text-slate-500 hidden sm:inline">
          PRD Section 4.4: Tap Steal to expand permanent profile vault
        </span>
      </div>

      {/* Expanded Shared Tray */}
      {isOpen && (
        <div className="glass-panel p-4 rounded-3xl border border-slate-800 animate-fade-in max-h-64 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {filteredMemes.map((m) => {
              const isStolen = stolenSet.has(m.id);
              return (
                <div 
                  key={m.id}
                  className="rounded-2xl bg-slate-900/90 border border-slate-800/90 p-2.5 flex flex-col justify-between hover:border-rose-500/40 transition-all group"
                >
                  <div>
                    <div className="relative aspect-video rounded-xl overflow-hidden mb-2">
                      <img 
                        src={m.imageUrl} 
                        alt={m.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" 
                      />
                      <span className="absolute top-1.5 right-1.5 text-[9px] font-mono px-1.5 py-0.5 rounded bg-black/70 text-amber-300 border border-amber-400/30">
                        {m.rarity}
                      </span>
                    </div>
                    <h5 className="text-xs font-bold text-white line-clamp-1">{m.title}</h5>
                    <p className="text-[10px] text-slate-400 mt-0.5 line-clamp-2">{m.caption}</p>
                  </div>

                  <div className="flex items-center gap-2 mt-3 pt-2 border-t border-slate-800/80">
                    <button
                      onClick={() => handlePushToScreen(m)}
                      className="flex-1 py-1 px-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white font-mono text-[10px] flex items-center justify-center gap-1 transition-colors"
                      title="Push to both video screens"
                    >
                      <Send className="w-2.5 h-2.5 text-rose-400" />
                      <span>Push Live</span>
                    </button>

                    <button
                      onClick={() => handleSteal(m)}
                      disabled={isStolen}
                      className={`py-1 px-2 rounded-lg font-mono text-[10px] font-bold flex items-center justify-center gap-1 transition-all ${
                        isStolen
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-sm'
                      }`}
                      title="Steal to your permanent Meme Vault"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      <span>{isStolen ? 'Saved' : 'Steal'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

    </div>
  );
};

