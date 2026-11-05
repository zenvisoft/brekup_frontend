import React, { useState } from 'react';
import { RolodexContact } from '../types';
import { sound } from '../utils/audio';
import { BookUser, Send, Sparkles, MessageSquare, HeartHandshake, ShieldCheck, ArrowLeft } from 'lucide-react';

interface PlatonicRolodexProps {
  contacts: RolodexContact[];
  onBack: () => void;
  onSendNote: (contactId: string, note: string) => void;
}

export const PlatonicRolodex: React.FC<PlatonicRolodexProps> = ({
  contacts,
  onBack,
  onSendNote
}) => {
  const [selectedContact, setSelectedContact] = useState<RolodexContact | null>(
    contacts[0] || null
  );
  const [newNote, setNewNote] = useState('');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNote.trim() || !selectedContact) return;
    sound.playMutualSpark();
    onSendNote(selectedContact.id, newNote.trim());
    setNewNote('');
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-8 animate-fade-in">
      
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
          <span className="text-xs font-mono px-2.5 py-1 rounded-full bg-rose-500/15 border border-rose-500/30 text-rose-400 font-bold">
            PRD D6 • Ghost-Free Friending
          </span>
        </div>
      </div>

      <div className="text-center mb-8">
        <div className="w-12 h-12 rounded-2xl bg-rose-500/15 border border-rose-500/30 flex items-center justify-center mx-auto mb-3 text-rose-400">
          <BookUser className="w-6 h-6" />
        </div>
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
          The Platonic Rolodex
        </h2>
        <p className="text-xs text-slate-400 max-w-lg mx-auto font-mono">
          Only anonymous notes and meme drops. Zero social media handles exchanged. Real platonic connection without the performance anxiety of Instagram or WhatsApp.
        </p>
      </div>

      {contacts.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center border border-slate-800">
          <HeartHandshake className="w-12 h-12 text-slate-600 mx-auto mb-3" />
          <h4 className="text-base font-bold text-slate-300 mb-1">Your Rolodex is Waiting</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4 font-mono">
            When both you and your match tap "Keep in Touch" during the 5-second climax, they appear right here.
          </p>
          <button
            onClick={onBack}
            className="px-5 py-2.5 rounded-2xl bg-rose-500 hover:bg-rose-400 text-white font-bold text-xs shadow-lg shadow-rose-500/20"
          >
            Start a 3-Minute Call
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Rolodex Cards Index Column */}
          <div className="space-y-3 md:col-span-1">
            <span className="text-xs font-mono uppercase tracking-wider text-slate-400 px-1 block">
              Platonic Sparks ({contacts.length})
            </span>
            {contacts.map((contact) => {
              const isSelected = selectedContact?.id === contact.id;
              return (
                <div
                  key={contact.id}
                  onClick={() => {
                    sound.playDialClick();
                    setSelectedContact(contact);
                  }}
                  className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-rose-500/15 border-rose-500/60 shadow-lg shadow-rose-500/15'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono font-bold text-white">
                      @{contact.handle}
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-800 text-slate-400">
                      {contact.sparkDate}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                    <span>Vibe: {contact.vibe}</span>
                    <span>• {contact.memesShared} Memes</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Active Contact Rolodex Card Details */}
          {selectedContact && (
            <div className="glass-panel p-6 rounded-3xl border border-slate-800 md:col-span-2 flex flex-col justify-between">
              
              <div>
                {/* Header Profile */}
                <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-rose-500 to-amber-500 flex items-center justify-center font-bold text-lg text-white font-mono shadow-md">
                      {selectedContact.handle[0]}
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-white flex items-center gap-2">
                        @{selectedContact.handle}
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                      </h3>
                      <p className="text-xs text-slate-400 font-mono">
                        Mutual spark connected on {selectedContact.sparkDate}
                      </p>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                    {selectedContact.trustScore}% Trust Score
                  </span>
                </div>

                {/* Bond Origin: Shared Debate */}
                <div className="p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 mb-5">
                  <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1">
                    Bonded Over 3-Minute Debate:
                  </span>
                  <p className="text-xs text-slate-200 font-medium italic">
                    "{selectedContact.debateTopic}"
                  </p>
                </div>

                {/* Anonymous Notes Stream */}
                <div className="mb-5">
                  <span className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2 block">
                    Anonymous Notes ({selectedContact.notes.length})
                  </span>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {selectedContact.notes.map((note: string, i: number) => (
                      <div key={i} className="p-3 rounded-xl bg-black/40 border border-slate-800/80 text-xs text-slate-300">
                        "{note}"
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Drop an Anonymous Note form */}
              <form onSubmit={handleSend} className="pt-3 border-t border-slate-800">
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={newNote}
                    onChange={(e) => setNewNote(e.target.value)}
                    placeholder={`Drop an anonymous note to @${selectedContact.handle}...`}
                    className="flex-1 px-4 py-2.5 rounded-xl bg-black/50 border border-slate-700 text-xs text-white placeholder-slate-500 focus:border-rose-500 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="p-2.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-white font-medium transition-all shadow-md shadow-rose-500/20"
                    title="Send anonymous note"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
                <span className="text-[10px] font-mono text-slate-500 mt-1 block">
                  Ghost-Free Rule: No links or external handles allowed. Filtered by Sightengine safety AI.
                </span>
              </form>

            </div>
          )}

        </div>
      )}

    </div>
  );
};

