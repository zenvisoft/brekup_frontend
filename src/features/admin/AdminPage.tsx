/**
 * Admin console at /admin: decide applications, handle safety reports, add debates, issue invite codes.
 * Asks for the backend's ADMIN_KEY, which stays in this tab only (sessionStorage) and is checked by the
 * backend on every request.
 */
import React, { useCallback, useEffect, useState } from 'react';
import { Avatar } from '../../components/common/Avatar';
import { http, messageOf } from '../../services/api';
import { BACKEND } from '../../services/backend';
import type { DebatePrompt } from '../../types';

interface Overview { approved: number; pending: number; waitlisted: number; suspended: number; openReports: number; online: number; calls: number }
interface Application {
  id: string; handle: string; displayName: string; picture: string | null; status: string; reason: string; languages: string[]; interests: string[];
  inviteCode: string | null; submittedAt: number; linkedProfiles: { platform: string; handle: string }[]; hasIdDocument: boolean;
}
interface Report {
  id: string; memberId: string; handle: string; memberStatus: string; reason: string; context: string;
  evidence: { by: string; kind: string; text: string; at: number }[] | null; priority: boolean; createdAt: number;
}

const KEY = 'brk.adminKey';
const card = 'bg-white/75 backdrop-blur-2xl rounded-[28px] border border-white/95 shadow-[0_16px_36px_-10px_rgba(37,37,37,0.12)] p-4 sm:p-5';
const pill = 'px-4 py-2 rounded-full border border-white text-xs font-extrabold cursor-pointer';
const input = 'flex-1 min-w-0 px-4 py-2.5 rounded-2xl bg-white/80 border border-white text-sm font-semibold text-[#252525]';
const when = (t: number) => new Date(t).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' });

const readKey = () => {
  try {
    return sessionStorage.getItem(KEY) ?? '';
  } catch {
    return '';
  }
};
const keepKey = (k: string) => {
  try {
    if (k) sessionStorage.setItem(KEY, k);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* private mode: just ask again next time */
  }
};

export const AdminPage: React.FC<{ showToast: (msg: string) => void }> = ({ showToast }) => {
  const [key, setKey] = useState(readKey);
  const [draftKey, setDraftKey] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<'applications' | 'reports' | 'debates' | 'invites'>('applications');
  const [overview, setOverview] = useState<Overview | null>(null);
  const [apps, setApps] = useState<Application[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [debates, setDebates] = useState<DebatePrompt[]>([]);
  const [question, setQuestion] = useState('');
  const [codes, setCodes] = useState<string[]>([]);
  const [count, setCount] = useState('5');
  const [banning, setBanning] = useState<Report | null>(null);

  const headers = { 'x-admin-key': key };
  const load = useCallback(async (k: string) => {
    const h = { 'x-admin-key': k };
    try {
      const [o, a, r, d] = await Promise.all([
        http.get<Overview>('/admin/overview', h),
        http.get<Application[]>('/admin/applications', h),
        http.get<Report[]>('/admin/reports', h),
        http.get<DebatePrompt[]>('/admin/debates', h),
      ]);
      setOverview(o);
      setApps(a);
      setReports(r);
      setDebates(d);
      setError(null);
      setKey(k);
      keepKey(k);
    } catch (e) {
      setError(messageOf(e));
      if ((e as { status?: number }).status === 401) {
        setKey('');
        keepKey('');
      }
    }
  }, []);
  useEffect(() => {
    if (key) load(key);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const act = async (path: string, body: unknown, done: string) => {
    try {
      await http.post(`/admin${path}`, body, headers);
      showToast(done);
    } catch (e) {
      showToast(messageOf(e));
    }
    load(key);
  };

  // The image needs the admin key, so it can't be a plain link.
  const viewId = async (id: string, side: 'front' | 'back') => {
    const tabRef = window.open('', '_blank');
    const res = await fetch(`${BACKEND}/api/admin/applications/${id}/id-document/${side}`, { headers });
    if (!res.ok || !tabRef) {
      tabRef?.close();
      return showToast('No image for that side.');
    }
    tabRef.location.href = URL.createObjectURL(await res.blob());
  };

  const shell = 'min-h-dvh bg-[#F7F1E5] font-body text-[#252525]';

  if (!key || !overview) {
    return (
      <div className={`${shell} grid place-items-center px-4`}>
        <form
          className={`${card} w-full max-w-sm space-y-4`}
          onSubmit={(e) => {
            e.preventDefault();
            if (draftKey.trim()) load(draftKey.trim());
          }}
        >
          <h1 className="text-lg font-extrabold">Brekup.com admin</h1>
          <label className="block text-xs font-bold">
            Admin key
            <input type="password" autoFocus autoComplete="off" value={draftKey} onChange={(e) => setDraftKey(e.target.value)} className={`${input} mt-1.5 w-full`} />
          </label>
          {error && <p role="alert" className="text-xs font-bold text-[#c4342d]">{error}</p>}
          <button type="submit" className={`${pill} w-full bg-[#1769E8] text-white`}>Open console</button>
        </form>
      </div>
    );
  }

  const TABS = [
    ['applications', `Applications (${apps.length})`],
    ['reports', `Reports (${reports.length})`],
    ['debates', 'Debates'],
    ['invites', 'Invite codes'],
  ] as const;

  return (
    <div className={shell}>
      <div className="mx-auto max-w-5xl px-4 pb-24 pt-8 sm:px-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-extrabold uppercase sm:text-2xl">Brekup.com moderation</h1>
          <div className="flex flex-wrap gap-1.5">
            {TABS.map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTab(id)} aria-pressed={tab === id} className={`${pill} ${tab === id ? 'bg-[#1769E8] text-white' : 'bg-white/75'}`}>
                {label}
              </button>
            ))}
            <button type="button" onClick={() => load(key)} className={`${pill} bg-white/75`}>Refresh</button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            ['Approved members', overview.approved],
            ['Waiting for review', overview.pending],
            ['Waitlist', overview.waitlisted],
            ['Suspended', overview.suspended],
            ['Online now', overview.online],
            ['Calls so far', overview.calls],
            ['Open reports', overview.openReports],
          ].map(([label, n]) => (
            <div key={label} className="glass-surface rounded-2xl p-4">
              <span className="block text-xs font-bold text-[#252525]/70">{label}</span>
              <span className="text-xl font-extrabold">{n}</span>
            </div>
          ))}
        </div>

        {tab === 'applications' && (
          <div className="space-y-3">
            {apps.length === 0 && <p className="text-sm font-semibold">Nobody is waiting.</p>}
            {apps.map((a) => (
              <div key={a.id} className={`${card} flex flex-col justify-between gap-4 sm:flex-row sm:items-center`}>
                <div className="flex min-w-0 gap-4">
                <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-lux-oxblood">
                  <Avatar src={a.picture} name={a.displayName} className="text-[18px]" />
                </span>
                <div className="min-w-0 space-y-1 text-xs font-semibold">
                  <p className="text-base font-extrabold">
                    {a.displayName} <span className="text-xs font-semibold text-[#252525]/70">({a.handle})</span>
                  </p>
                  <p>{a.status} · {a.reason} · applied {when(a.submittedAt)}</p>
                  <p>Languages: {a.languages.join(', ')} · Interests: {a.interests.join(', ')}</p>
                  <p>Invite: {a.inviteCode ?? 'none'}{a.linkedProfiles.map((l) => ` · ${l.platform}: ${l.handle}`)}</p>
                  {a.hasIdDocument && (
                    <p className="flex gap-3 text-[#1769E8]">
                      <button type="button" onClick={() => viewId(a.id, 'front')} className="underline">ID front</button>
                      <button type="button" onClick={() => viewId(a.id, 'back')} className="underline">ID back</button>
                    </p>
                  )}
                </div>
                </div>
                <div className="flex shrink-0 flex-wrap gap-2">
                  <button type="button" onClick={() => act(`/applications/${a.id}/decision`, { decision: 'approved' }, `Approved ${a.displayName}.`)} className={`${pill} bg-[#E5F52D]`}>Approve</button>
                  {a.status !== 'waitlisted' && <button type="button" onClick={() => act(`/applications/${a.id}/decision`, { decision: 'waitlisted' }, `Moved ${a.displayName} to the waitlist.`)} className={`${pill} bg-white`}>Waitlist</button>}
                  {a.status !== 'id-required' && <button type="button" onClick={() => act(`/applications/${a.id}/decision`, { decision: 'id-required' }, `Asked ${a.displayName} for ID.`)} className={`${pill} bg-white`}>Ask for ID</button>}
                  <button type="button" onClick={() => act(`/applications/${a.id}/decision`, { decision: 'rejected' }, `Rejected ${a.displayName}.`)} className={`${pill} bg-[#252525] text-white`}>Reject</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'reports' && (
          <div className="space-y-3">
            <p className="text-xs font-semibold">Two reports from different people suspend a member straight away. You decide whether it becomes a ban.</p>
            {reports.length === 0 && <p className="text-sm font-semibold">No open reports.</p>}
            {reports.map((r) => (
              <div key={r.id} className={`${card} space-y-2 text-xs font-semibold`}>
                <p className="text-base font-extrabold">
                  {r.handle} <span className="text-xs">· {r.memberStatus}</span>
                  {r.priority && <span className="ml-2 rounded-full bg-[#c4342d] px-2.5 py-0.5 text-xs text-white">Review first</span>}
                </p>
                <p>{r.reason} · {when(r.createdAt)}</p>
                {r.context && <p>“{r.context}”</p>}
                {r.evidence?.map((e, i) => <p key={i} className="pl-3 text-[#252525]/75">{e.by === 'reported' ? r.handle : 'Reporter'}: {e.text}</p>)}
                <div className="flex flex-wrap gap-2 pt-1">
                  {r.memberStatus === 'suspended' ? (
                    <button type="button" onClick={() => act(`/members/${r.memberId}/reinstate`, {}, `${r.handle} is back in.`)} className={`${pill} bg-[#E5F52D]`}>Reinstate</button>
                  ) : (
                    <button type="button" onClick={() => act(`/reports/${r.id}/dismiss`, {}, 'Report dismissed.')} className={`${pill} bg-white`}>Dismiss</button>
                  )}
                  <button type="button" onClick={() => setBanning(r)} className={`${pill} bg-[#252525] text-white`}>Ban…</button>
                </div>
              </div>
            ))}
          </div>
        )}

        {tab === 'debates' && (
          <div className={`${card} space-y-4`}>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (question.trim().length < 8) return;
                act('/debates', { question }, 'Debate added. New calls will use it.');
                setQuestion('');
              }}
            >
              <input value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={140} aria-label="New debate question" placeholder="A yes or no question" className={input} />
              <button type="submit" className={`${pill} bg-[#1769E8] text-white`}>Add</button>
            </form>
            <ul className="space-y-2">
              {debates.map((d) => (
                <li key={d.id} className="flex justify-between gap-3 rounded-2xl border border-white bg-white/65 p-3.5 text-xs font-bold">
                  <span>{d.question}</span>
                  <span className="shrink-0 text-[#252525]/70">{d.category}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === 'invites' && (
          <div className={`${card} space-y-4`}>
            <form
              className="flex items-end gap-2"
              onSubmit={async (e) => {
                e.preventDefault();
                try {
                  const res = await http.post<{ codes: string[] }>('/admin/invites', { count: Number(count) }, headers);
                  setCodes(res.codes);
                } catch (err) {
                  showToast(messageOf(err));
                }
              }}
            >
              <label className="text-xs font-bold">
                How many codes
                <input type="number" min={1} max={500} value={count} onChange={(e) => setCount(e.target.value)} className={`${input} mt-1.5 block w-32`} />
              </label>
              <button type="submit" className={`${pill} bg-[#1769E8] text-white`}>Create</button>
            </form>
            <p className="text-xs font-semibold">Each code works once and expires after 14 days.</p>
            {codes.length > 0 && <pre className="select-all whitespace-pre-wrap rounded-2xl bg-white/80 p-4 text-sm font-bold">{codes.join('\n')}</pre>}
          </div>
        )}
      </div>

      {banning && (
        <div role="dialog" aria-modal="true" aria-label="Confirm ban" className="fixed inset-0 z-50 grid place-items-center bg-[#181B24]/65 p-4">
          <div className="w-full max-w-sm rounded-[28px] bg-white p-6">
            <h2 className="text-lg font-extrabold">Ban {banning.handle} for good?</h2>
            <p className="mt-2 text-sm">They lose access on this number and device, and whoever invited them loses trust. This can’t be undone here.</p>
            <div className="mt-5 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setBanning(null)} className={`${pill} border-[#252525]/20 bg-white`}>Cancel</button>
              <button
                type="button"
                onClick={() => {
                  act(`/members/${banning.memberId}/ban`, {}, `${banning.handle} is banned.`);
                  setBanning(null);
                }}
                className={`${pill} bg-[#c4342d] text-white`}
              >
                Ban
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
