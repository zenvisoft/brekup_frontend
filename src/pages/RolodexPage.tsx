import React from 'react';
import { RolodexPageProps } from '../types';
import { StickerBadge } from '../components/common/StickerBadge';
import { HandDrawnSparkle } from '../components/common/HandDrawnSparkle';
import { PhaseTag } from '../components/common/PhaseTag';
import { InfoButton } from '../components/common/InfoButton';

export const RolodexPage: React.FC<RolodexPageProps> = ({
  rolodex,
  setRolodex,
  editingNoteId,
  setEditingNoteId,
  noteDraft,
  setNoteDraft,
  onBackToDial,
  showToast,
}) => (
  <div className="max-w-4xl mx-auto px-4 sm:px-6 pt-6 pb-36 sm:pb-28">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
      <div className="flex items-center gap-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#252525] uppercase tracking-tight">
          Platonic Rolodex
        </h1>
        <InfoButton
          title="About Rolodex"
          content="Mutual Sparks only. No free-form DMs — save personal memory notes & share memes."
        />
      </div>
      <button
        type="button"
        onClick={onBackToDial}
        className="px-4 py-2 rounded-full bg-[#252525] text-[#E5F52D] text-xs font-extrabold shadow-md cursor-pointer active:scale-95 transition-all"
      >
        ← Back to Dial
      </button>
    </div>

    <div className="grid sm:grid-cols-2 gap-4">
      {rolodex.map((person) => (
        <div
          key={person.id}
          className="bg-white/75 backdrop-blur-2xl rounded-[30px] border border-white/95 shadow-[0_18px_40px_-12px_rgba(37,37,37,0.14),inset_0_1px_1px_rgba(255,255,255,1)] p-5 flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-3">
                <div
                  style={{ backgroundColor: person.badgeColor }}
                  className="w-11 h-11 rounded-2xl border border-white shadow-sm flex items-center justify-center font-extrabold text-sm text-[#252525]"
                >
                  {person.avatarSeed}
                </div>
                <div>
                  <h3 className="font-extrabold text-lg text-[#252525] leading-tight">
                    {person.alias}
                  </h3>
                  <span className="text-[11px] font-semibold text-[#252525]/65">
                    {person.vibeZone} · {person.metDate}
                  </span>
                </div>
              </div>
            </div>

            <p className="text-[11px] font-extrabold text-[#1769E8] mb-2">
              Topic: “{person.promptTopic}”
            </p>

            {editingNoteId === person.id ? (
              <div className="space-y-2">
                <textarea
                  rows={2}
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-white/85 border border-white text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() => {
                    setRolodex((prev) =>
                      prev.map((r) => (r.id === person.id ? { ...r, note: noteDraft } : r))
                    );
                    setEditingNoteId(null);
                    showToast('Memory note saved!');
                  }}
                  className="px-3.5 py-1 rounded-full bg-[#E5F52D] text-xs font-extrabold cursor-pointer shadow-xs"
                >
                  Save Note
                </button>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-white/65 backdrop-blur-md border border-white text-xs font-semibold text-[#252525]">
                {person.note}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-[#252525]/10 flex items-center justify-between text-xs font-extrabold">
            <button
              type="button"
              onClick={() => {
                setEditingNoteId(person.id);
                setNoteDraft(person.note);
              }}
              className="text-[#1769E8] underline cursor-pointer"
            >
              Edit Note
            </button>
            <button
              type="button"
              onClick={() => {
                setRolodex((prev) => prev.filter((r) => r.id !== person.id));
                showToast(`Removed ${person.alias} from Rolodex.`);
              }}
              className="text-[#FF5C55] cursor-pointer"
            >
              Remove / Block
            </button>
          </div>
        </div>
      ))}
    </div>
  </div>
);

// ============================================================================
// PAGE 7: PHASE 2 MEME VAULT PAGE
// ============================================================================

export default RolodexPage;
