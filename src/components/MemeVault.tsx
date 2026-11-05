import React, { useState } from 'react';
import { MemeItem } from '../types';
import { sound } from '../utils/audio';
import { Layers, Sparkles, Download, ArrowLeft, PlusCircle, ShieldCheck } from 'lucide-react';

interface MemeVaultProps {
  stolenMemes: MemeItem[];
  onBack: () => void;
  maxCapacity?: number;
}

export const MemeVault: React.FC<MemeVaultProps> = ({
  stolenMemes,
  onBack,
  maxCapacity = 10
}) => {
  const [filterRarity, setFilterRarity] = useState<string>('all');

  const filtered = stolenMemes.filter(m => 
    filterRarity === 'all' ? true : m.rarity.toLowerCase() === filterRarity.toLowerCase()
  );

  const capacityPercent = Math.min(100, Math.round((stolenMemes.length / maxCapacity) * 100));

  return (
    <div className="w-full max-w-5xl mx-auto px-4 py-8 animate-fade-in">
      
      {/* Top Header */}
      <div className="flex items-center justify-between mb-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-400 font-bold">
            PRD Section 4.4 • In-App Social Currency
          </span>
        </div>
      </div>

      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center mx-auto mb-3 text-purple-400">
          <Layers className="w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
          The Meme Vault
        </h2>
        <p className="text-xs text-slate-400 max-w-lg mx-auto font-mono">
          Your permanent archive of stolen memes harvested from fellow strangers during 3-minute calls.
        </p>
      </div>

      {/* Storage Capacity Bar (PRD Section 7: Vault expansion upgrade) */}
      <div className="glass-panel p-4 rounded-3xl border border-slate-800 mb-8 max-w-xl mx-auto">
        <div className="flex items-center justify-between text-xs font-mono mb-2">
          <span className="text-slate-400">Vault Capacity:</span>
          <span className="text-white font-bold">
            {stolenMemes.length} / {maxCapacity} Slots ({capacityPercent}%)
          </span>
        </div>
        <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800">
          <div 
            className="h-full bg-gradient-to-r from-purple-500 via-pink-500 to-amber-400 rounded-full transition-all duration-500"
            style={{ width: `${capacityPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-800/80 text-[11px] font-mono text-slate-500">
          <span>Free Tier Tier-1 Vault</span>
          <button 
            onClick={() => alert("Vault expansion unlocked via VIP tier or +5 invites! (PRD Section 7)")}
            className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Expand to 50 Slots</span>
          </button>
        </div>
      </div>

      {/* Rarity Filter Chips */}
      <div className="flex items-center justify-center gap-2 mb-6">
        {['all', 'legendary', 'rare', 'common'].map((r) => (
          <button
            key={r}
            onClick={() => {
              sound.playDialClick();
              setFilterRarity(r);
            }}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono capitalize transition-all ${
              filterRarity === r
                ? 'bg-purple-500 text-white font-bold shadow-md shadow-purple-500/30'
                : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      {/* Memes Grid */}
      {filtered.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center border border-slate-800 max-w-md mx-auto">
          <p className="text-xs text-slate-400 font-mono mb-4">
            No memes saved in this filter yet. During live calls, tap "STEAL!" to harvest your match's best memes.
          </p>
          <button
            onClick={onBack}
            className="px-5 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs"
          >
            Jump Into A Call
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {filtered.map((meme) => (
            <div 
              key={meme.id}
              className="rounded-3xl glass-panel p-3.5 border border-slate-800 hover:border-purple-500/50 transition-all group overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-video rounded-2xl overflow-hidden mb-3 bg-black">
                  <img 
                    src={meme.imageUrl} 
                    alt={meme.title} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className={`absolute top-2 right-2 text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border backdrop-blur-md ${
                    meme.rarity === 'Legendary' 
                      ? 'bg-amber-500/30 text-amber-300 border-amber-400/40' 
                      : meme.rarity === 'Rare'
                        ? 'bg-purple-500/30 text-purple-300 border-purple-400/40'
                        : 'bg-slate-800/80 text-slate-300 border-slate-600'
                  }`}>
                    ✦ {meme.rarity}
                  </span>
                </div>

                <h4 className="text-sm font-bold text-white mb-1">{meme.title}</h4>
                <p className="text-xs text-slate-300 italic mb-2 line-clamp-2">{meme.caption}</p>
              </div>

              <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-[11px] font-mono text-slate-400">
                <span>{meme.stealsCount.toLocaleString()} Steals</span>
                <span className="text-emerald-400">Vaulted</span>
              </div>
            </div>
          ))}
        </div>
      )}

    </div>
  );
};

