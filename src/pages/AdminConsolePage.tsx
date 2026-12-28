import React from 'react';
import { AdminConsolePageProps } from '../types';
import { StickerBadge } from '../components/common/StickerBadge';
import { PhaseTag } from '../components/common/PhaseTag';

export const AdminConsolePage: React.FC<AdminConsolePageProps> = ({
  adminTab,
  setAdminTab,
  adminApps,
  setAdminApps,
  adminReports,
  adminPrompts,
  setAdminPrompts,
  newPromptText,
  setNewPromptText,
  banConfirmTarget,
  setBanConfirmTarget,
  showToast,
}) => (
  <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 pb-36 sm:pb-28">
    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div>
        <StickerBadge bg="#252525" color="#E5F52D" rotate={-1} className="mb-1">
          ADMIN & TRUST OPERATIONS
        </StickerBadge>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#252525] uppercase">
          Brekup.com Moderation Console
        </h1>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'overview', label: 'Queue & Metrics' },
          { id: 'reports', label: `Reports (${adminReports.length})` },
          { id: 'prompts', label: 'Debate Prompts' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setAdminTab(tab.id)}
            className={`px-3.5 py-2 rounded-full text-xs font-extrabold border backdrop-blur-md cursor-pointer ${
              adminTab === tab.id
                ? 'bg-[#1769E8] text-white border-white shadow-sm'
                : 'bg-white/75 text-[#252525] border-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>
    </div>

    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
      {[
        { label: 'Approved 18+', val: '1,428', accent: '#1769E8' },
        {
          label: 'Pending Review',
          val: adminApps.filter((a) => a.status === 'Pending').length,
          accent: '#252525',
        },
        { label: 'Auto-Suspended', val: '2', accent: '#FF5C55' },
        { label: 'Avg Match Time', val: '4.2s', accent: '#1769E8' },
      ].map((kpi) => (
        <div
          key={kpi.label}
          className="p-4 rounded-2xl glass-surface"
        >
          <span className="block text-[10px] font-extrabold uppercase text-[#252525]/60">{kpi.label}</span>
          <span style={{ color: kpi.accent }} className="text-xl font-extrabold">{kpi.val}</span>
        </div>
      ))}
    </div>

    {adminTab === 'overview' && (
      <div className="space-y-3">
        <h2 className="font-extrabold text-lg text-[#252525]">Phase 1 Manual Application Queue</h2>
        {adminApps.map((app) => (
          <div
            key={app.id}
            className="bg-white/75 backdrop-blur-2xl rounded-[28px] border border-white/95 shadow-[0_16px_36px_-10px_rgba(37,37,37,0.12)] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-extrabold text-base text-[#252525]">@{app.handle}</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/80 border border-white text-[10px] font-extrabold">
                  Age {app.age} · {app.liveness}
                </span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border border-white ${
                    app.status === 'Approved'
                      ? 'bg-[#E5F52D]'
                      : app.status === 'Waitlisted'
                      ? 'bg-[#FF873D]'
                      : 'bg-white'
                  }`}
                >
                  {app.status}
                </span>
              </div>
              <p className="text-xs font-semibold text-[#252525]/80">“{app.promptAnswer}”</p>
              <span className="block text-[11px] font-semibold text-[#1769E8]">
                Invite: {app.inviteCode} · Languages: {app.languages.join(', ')}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setAdminApps((prev) =>
                    prev.map((a) => (a.id === app.id ? { ...a, status: 'Approved' } : a))
                  );
                  showToast(`Approved @${app.handle} + issued 3 invite codes.`);
                }}
                className="px-4 py-2 rounded-full bg-[#E5F52D] border border-white text-xs font-extrabold shadow-xs cursor-pointer"
              >
                Approve
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdminApps((prev) =>
                    prev.map((a) => (a.id === app.id ? { ...a, status: 'Waitlisted' } : a))
                  );
                  showToast(`Moved @${app.handle} to Waitlist.`);
                }}
                className="px-4 py-2 rounded-full bg-white/80 border border-white text-xs font-extrabold cursor-pointer"
              >
                Waitlist
              </button>
            </div>
          </div>
        ))}
      </div>
    )}

    {adminTab === 'reports' && (
      <div className="space-y-3">
        <h2 className="font-extrabold text-lg text-[#252525]">
          Safety Reports & Two-Report Suspension Queue
        </h2>
        {adminReports.map((rep) => (
          <div
            key={rep.id}
            className="bg-white/75 backdrop-blur-2xl rounded-[28px] border border-white/95 shadow-[0_16px_36px_-10px_rgba(37,37,37,0.12)] p-5 space-y-2"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-base text-[#252525]">
                {rep.reportedAlias} ({rep.reportedMemberId})
              </span>
              <span className="px-3 py-0.5 rounded-full bg-[#FF5C55] text-white border border-white text-[10px] font-extrabold">
                {rep.autoAction}
              </span>
            </div>
            <p className="text-xs font-semibold text-[#252525]">Reason: {rep.reason}</p>
            <p className="text-[11px] font-semibold text-[#252525]/70">{rep.evidenceStatus}</p>
            <div className="pt-2 flex gap-2">
              <button
                type="button"
                onClick={() => showToast(`Suspension lifted for ${rep.reportedAlias}. Logged.`)}
                className="px-3.5 py-1.5 rounded-full bg-[#E5F52D] border border-white text-xs font-extrabold cursor-pointer"
              >
                Reinstate Member
              </button>
              <button
                type="button"
                onClick={() => setBanConfirmTarget(rep)}
                className="px-3.5 py-1.5 rounded-full bg-[#252525] text-white text-xs font-extrabold cursor-pointer"
              >
                Permanent Ban…
              </button>
            </div>
          </div>
        ))}

        {banConfirmTarget && (
          <div className="fixed inset-0 z-50 bg-[#181B24]/65 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white/90 backdrop-blur-2xl rounded-[32px] border border-white p-6 max-w-sm w-full shadow-2xl">
              <h3 className="font-extrabold text-lg text-[#252525]">Confirm Permanent Ban?</h3>
              <p className="mt-2 text-xs font-semibold text-[#252525]/80">
                FRD Safety Rule: Permanent bans for <strong>{banConfirmTarget.reportedAlias}</strong> require explicit admin confirmation and are written to the immutable audit log.
              </p>
              <div className="mt-5 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setBanConfirmTarget(null)}
                  className="py-2.5 rounded-full bg-white border border-white text-xs font-extrabold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    showToast(`Permanent ban confirmed for ${banConfirmTarget.reportedAlias}.`);
                    setBanConfirmTarget(null);
                  }}
                  className="py-2.5 rounded-full bg-[#FF5C55] text-white text-xs font-extrabold cursor-pointer"
                >
                  Confirm Ban
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    )}

    {adminTab === 'prompts' && (
      <div className="bg-white/75 backdrop-blur-2xl rounded-[30px] border border-white/95 shadow-[0_16px_36px_-10px_rgba(37,37,37,0.12)] p-5 space-y-4">
        <h2 className="font-extrabold text-lg text-[#252525]">Phase 1 Debate Prompt Bank</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={newPromptText}
            onChange={(e) => setNewPromptText(e.target.value)}
            placeholder="Add a playful 3-minute debate question..."
            className="flex-1 px-4 py-2.5 rounded-2xl bg-white/80 border border-white text-xs font-semibold"
          />
          <button
            type="button"
            onClick={() => {
              if (!newPromptText.trim()) return;
              setAdminPrompts((prev) => [
                {
                  id: `dp-${Date.now()}`,
                  question: newPromptText.trim(),
                  category: 'Community Hot Take',
                },
                ...prev,
              ]);
              setNewPromptText('');
              showToast('Debate prompt published to live pool.');
            }}
            className="px-4 py-2.5 rounded-2xl bg-[#1769E8] text-white font-extrabold text-xs shadow-sm cursor-pointer"
          >
            Add
          </button>
        </div>
        <div className="space-y-2">
          {adminPrompts.map((p) => (
            <div
              key={p.id}
              className="p-3.5 rounded-2xl bg-white/65 border border-white flex items-center justify-between gap-2 text-xs font-extrabold"
            >
              <span>“{p.question}”</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white border border-white text-[10px] shrink-0 shadow-xs">
                {p.category}
              </span>
            </div>
          ))}
        </div>
      </div>
    )}
  </div>
);

// ============================================================================
// ROOT APPLICATION SHELL & ORCHESTRATOR
// ============================================================================

export default AdminConsolePage;
