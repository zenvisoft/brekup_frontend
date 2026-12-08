/**
 * Profile: your corner of the lounge. Built from the PRD:
 *  - Member pass: verified selfie (only you see it here), anonymous handle, vibe, verification, invited by (2.1, 2.3, D6).
 *  - Breakup record: calls, certificates, debates, memes stolen (6.3, 4.4).
 *  - Standing: trust score and capture strikes (2.2 inviter accountability, 5.5 strike system).
 *  - Invites: limited, single-use, expiring codes; share the invite card (2.2, 6.1).
 *  - Matching: languages (the only profile field matching uses) and today's matches (D2, 7).
 *  - Linked profiles: the public socials linked for verification (onboarding S7); connect or detach.
 *  - Meme Vault capacity, and what Brekup Plus will add (7).
 * Real names, faces and social handles are never shown to other members.
 * The search screen's pointer-following glow sits behind the page.
 */
import React, { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import {
  Archive,
  ArrowUpRight,
  BadgeCheck,
  Check,
  Copy,
  Crown,
  EyeOff,
  Gauge,
  Languages,
  Link2,
  LogOut,
  Phone,
  Plus,
  Share2,
  ShieldCheck,
  Sparkles,
  Ticket,
  X,
  Zap,
} from 'lucide-react';
import type { MemberProfile } from '../../types';
import type { AppPage } from '../shell/TopNav';
import { NEO_CSS } from '../call/neo';
import { Button } from '../onboarding/components/ui';
import { readVault, VAULT_CAPACITY } from '../vault/vaultStore';
import { FluidGlow } from '../call/FluidGlow';
import { LinkedAccounts, type LinkedProfiles } from './LinkedAccounts';

const PINK = 'var(--brk-cherry-500)';
const COBALT = 'var(--brk-cobalt-400)';
const INK = 'var(--brk-bg-ink)';
const CREAM = '#FFF6E8';

const LANGUAGE_OPTIONS = ['English', 'Hindi', 'Spanish', 'French', 'German', 'Portuguese', 'Tamil', 'Bengali', 'Japanese'];

// TODO(backend): GET /me/stats, /me/standing and the membership record.
const MOCK = {
  memberSince: 'October 2026',
  invitedBy: 'Neon Walrus #88',
  vibe: 'Chaotic energy',
  calls: 37,
  certificates: 29,
  debatesAgreed: 41,
  debatesTotal: 96,
  rolodex: 6,
  trust: 92,
  strikes: 0,
  inviteDays: 14,
  // TODO(backend): the member’s verified selfie URL. Placeholder portrait from pravatar.cc.
  photo: 'https://i.pravatar.cc/600?img=32',
};

const initials = (handle: string) =>
  handle
    .replace(/#\d+/, '')
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

/** Dark glass panel, same family as the call's Playground. */
const Panel: React.FC<{ title: string; icon: LucideIcon; action?: React.ReactNode; className?: string; children: React.ReactNode }> = ({
  title,
  icon: Icon,
  action,
  className = '',
  children,
}) => (
  <section
    className={`rounded-[28px] border border-white/10 p-5 sm:p-6 ${className}`}
    style={{ background: 'linear-gradient(160deg, rgba(255,255,255,0.07), rgba(255,255,255,0.02) 45%, color-mix(in oklab, var(--brk-cobalt-500) 8%, transparent))' }}
  >
    <header className="mb-4 flex items-center gap-2.5">
      <Icon size={18} className="text-brk-text-smoke" />
      <h2 className="font-display text-lg font-extrabold tracking-tight">{title}</h2>
      {action && <div className="ml-auto">{action}</div>}
    </header>
    {children}
  </section>
);

/** Cream neobrutal stat tile. */
const Stat: React.FC<{ value: React.ReactNode; label: string; quip: string; pop: string }> = ({ value, label, quip, pop }) => (
  <div
    className="brk-neo rounded-2xl border-[3px] p-3.5"
    style={{ borderColor: INK, background: CREAM, color: INK, ['--pop' as string]: pop } as React.CSSProperties}
  >
    <div className="font-display text-[2rem] font-black leading-none tabular-nums">{value}</div>
    <div className="mt-1.5 text-[11px] font-extrabold uppercase tracking-wide">{label}</div>
    <div className="mt-0.5 text-[11px] font-semibold italic opacity-60">{quip}</div>
  </div>
);

export interface ProfilePageProps {
  displayName?: string;
  profile: MemberProfile;
  onNavigate: (page: AppPage) => void;
  onLanguagesChange: (languages: string[]) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ displayName, profile, onNavigate, onLanguagesChange }) => {
  const handle = profile.alias;
  const [copied, setCopied] = useState<string | null>(null);
  const [addingLang, setAddingLang] = useState(false);
  const [vaultCount] = useState(() => readVault().length);
  const [photoOk, setPhotoOk] = useState(true);
  // TODO(backend): GET /me/linked-profiles (seeded from what was linked at onboarding).
  const [linked, setLinked] = useState<LinkedProfiles>({ instagram: '@solar.tangerine' });
  const linkedCount = Object.keys(linked).length;
  const handleNo = handle.match(/#\d+$/)?.[0];
  const handleName = handle.replace(/\s*#\d+$/, '');
  const invitesLeft = profile.inviteCodes.filter((c) => !c.used).length;
  const agreeRate = Math.round((MOCK.debatesAgreed / MOCK.debatesTotal) * 100);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(null), 1800);
    return () => window.clearTimeout(id);
  }, [copied]);

  const inviteText = (code: string) => `You’ve been invited to Brekup by ${handle}. Use code ${code} at brekup.com`;

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
    } catch {
      /* clipboard blocked */
    }
  };

  // TODO(backend): share the invite link, not just the code (PRD 6.1).
  const share = async (code: string) => {
    try {
      if (navigator.share) await navigator.share({ title: 'You’ve been invited to Brekup', text: inviteText(code) });
      else {
        await navigator.clipboard.writeText(inviteText(code));
        setCopied(code);
      }
    } catch {
      /* share sheet dismissed */
    }
  };

  // TODO(backend): PUT /me/languages
  const toggleLanguage = (lang: string) => {
    const has = profile.languages.includes(lang);
    if (has && profile.languages.length === 1) return; // keep at least one
    onLanguagesChange(has ? profile.languages.filter((l) => l !== lang) : [...profile.languages, lang]);
  };

  const enter = (i: number) => ({ animation: `brkProfIn 600ms cubic-bezier(0.22,1,0.36,1) ${i * 70}ms both` });

  return (
    <div className="flex flex-col gap-5">
      <style>{`
        ${NEO_CSS}
        @keyframes brkProfIn { from { opacity: 0; transform: translateY(14px) } to { opacity: 1; transform: none } }
        @keyframes brkPassIn { from { opacity: 0; transform: translateY(20px) rotate(-7deg) } to { opacity: 1; transform: rotate(-2deg) } }
        @media (prefers-reduced-motion: reduce) { .brk-prof * { animation: none !important } }
      `}</style>

      {/* The pointer-following glow from the call search screen, behind everything */}
      <FluidGlow color={PINK} />

      <div className="brk-prof relative flex flex-col gap-5">
        {/* ── Hero: member pass + intro ─────────────────────────── */}
        <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,520px)_minmax(0,1fr)] lg:gap-12">
          {/* Member pass: landscape, photo on the left, a few facts on the right */}
          <div className="relative mx-auto w-full max-w-[520px] pb-3 pr-3">
            <div
              className="relative flex flex-col overflow-hidden rounded-[30px] border-[3px] sm:flex-row"
              style={{
                borderColor: INK,
                background: CREAM,
                color: INK,
                boxShadow: `12px 12px 0 0 ${PINK}`,
                animation: 'brkPassIn 700ms cubic-bezier(0.22,1,0.36,1) both',
                transform: 'rotate(-1.5deg)',
              }}
            >
              {/* Photo: your verified selfie. Only you see it here; matches see it only after you both verify. */}
              <div className="relative aspect-[4/3] shrink-0 border-b-[3px] sm:aspect-auto sm:w-[40%] sm:border-b-0 sm:border-r-[3px]" style={{ borderColor: INK }}>
                {photoOk ? (
                  <img
                    src={MOCK.photo}
                    alt="Your verified selfie"
                    className="absolute inset-0 h-full w-full object-cover"
                    onError={() => setPhotoOk(false)}
                  />
                ) : (
                  <div
                    className="absolute inset-0 grid place-items-center font-display text-6xl font-black text-white"
                    style={{ background: `linear-gradient(135deg, ${PINK}, ${COBALT})` }}
                  >
                    {initials(handle)}
                  </div>
                )}
                <span
                  className="absolute bottom-4 left-4 inline-flex -rotate-3 items-center gap-1.5 rounded-full border-2 px-3 py-1 text-[11px] font-black uppercase tracking-wide text-white"
                  style={{ borderColor: INK, background: 'var(--brk-cobalt-500)', boxShadow: `3px 3px 0 0 ${INK}` }}
                >
                  <BadgeCheck size={13} strokeWidth={3} /> Verified
                </span>
              </div>

              {/* Details */}
              <div className="flex min-w-0 flex-1 flex-col justify-between gap-7 p-6 sm:p-7">
                <div className="flex items-center justify-between text-[11px] font-extrabold uppercase tracking-wider opacity-60">
                  <span>brekup.com</span>
                  <span>Member pass</span>
                </div>

                <div>
                  <div className="font-display text-[1.9rem] font-black leading-[0.95] tracking-tight">{handleName}</div>
                  {handleNo && (
                    <div className="mt-1.5 font-display text-[1.4rem] font-black leading-none" style={{ color: PINK }}>
                      {handleNo}
                    </div>
                  )}
                  <span
                    className="mt-4 inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1 text-[11px] font-black uppercase text-white"
                    style={{ borderColor: INK, background: PINK }}
                  >
                    <Zap size={12} strokeWidth={3} /> {MOCK.vibe}
                  </span>
                </div>

                <dl className="space-y-3 text-sm">
                  <div className="flex items-baseline justify-between gap-4 border-t-2 border-dashed pt-3" style={{ borderColor: INK }}>
                    <dt className="text-[11px] font-extrabold uppercase tracking-wide opacity-60">Since</dt>
                    <dd className="font-display font-black">{MOCK.memberSince}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="shrink-0 text-[11px] font-extrabold uppercase tracking-wide opacity-60">Vouched by</dt>
                    <dd className="truncate font-display font-black">{MOCK.invitedBy}</dd>
                  </div>
                  <div className="flex items-baseline justify-between gap-4">
                    <dt className="text-[11px] font-extrabold uppercase tracking-wide opacity-60">Checks</dt>
                    <dd className="flex items-center gap-1 font-display font-black">
                      <ShieldCheck size={14} strokeWidth={2.5} style={{ color: 'var(--brk-cobalt-500)' }} /> 18+ · Selfie · Phone
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* Intro */}
          <div style={enter(1)}>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-xs text-brk-text-smoke">
              <EyeOff size={13} /> Only you can see this page
            </span>
            <h1 className="mt-4 font-display text-[2.4rem] font-extrabold leading-[1.02] tracking-tight sm:text-[3.1rem]">
              {displayName ? `Hey ${displayName.trim().split(/\s+/)[0]},` : 'Hey you,'}
              <br />
              <span style={{ color: PINK }}>
                serial <span className="whitespace-nowrap">breaker-upper.</span>
              </span>
            </h1>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-brk-text-smoke">
              {MOCK.certificates} breakups, zero regrets. Matches only ever see <b className="text-brk-text-cream">{handle}</b>, your vibe and your
              language. Never your name, your socials or your face before it’s verified.
            </p>
            {/* Same buttons as the lounge: shared primary, and the shared (rounded) secondary */}
            <div className="mt-6 flex flex-wrap gap-3">
              <Button onClick={() => onNavigate('home')} icon={<Sparkles size={18} />} arrow={false} className="!w-auto">
                Find a table
              </Button>
              <Button variant="secondary" onClick={() => onNavigate('vault')} icon={<Archive size={18} />} arrow={false} className="!w-auto">
                Meme Vault
              </Button>
            </div>
          </div>
        </div>

        {/* ── Breakup record + standing ─────────────────────────── */}
        <div className="grid gap-5 md:grid-cols-3">
          <div style={enter(2)} className="md:col-span-2">
            <Panel title="Breakup record" icon={Ticket} className="h-full">
              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-4">
                <Stat value={MOCK.calls} label="Calls" quip="3 minutes each, tops" pop={PINK} />
                <Stat value={MOCK.certificates} label="Certificates" quip="All amicable" pop={COBALT} />
                <Stat value={`${agreeRate}%`} label="Debates agreed" quip={agreeRate < 50 ? 'Contrarian, noted' : 'Suspiciously agreeable'} pop={PINK} />
                <Stat value={vaultCount} label="Memes stolen" quip={vaultCount ? 'Light-fingered' : 'Innocent. For now.'} pop={COBALT} />
              </div>
              <p className="mt-4 text-[13px] text-brk-text-smoke">
                <b className="text-brk-text-cream">{MOCK.rolodex} people</b> made it into your Rolodex. The rest got a certificate.
              </p>
            </Panel>
          </div>

          <div style={enter(3)}>
            <Panel title="Standing" icon={ShieldCheck} className="h-full">
              <div className="flex items-center gap-4">
                {/* Trust ring */}
                <div className="relative h-24 w-24 shrink-0">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="10" />
                    <circle
                      cx="50"
                      cy="50"
                      r="42"
                      fill="none"
                      stroke={PINK}
                      strokeWidth="10"
                      strokeLinecap="round"
                      strokeDasharray={`${(MOCK.trust / 100) * 263.9} 263.9`}
                    />
                  </svg>
                  <div className="absolute inset-0 grid place-items-center text-center">
                    <div>
                      <div className="font-display text-2xl font-black leading-none">{MOCK.trust}</div>
                      <div className="text-[9px] font-bold uppercase tracking-wide text-brk-text-smoke">Trust</div>
                    </div>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="font-display text-base font-extrabold">Good standing</div>
                  <p className="mt-0.5 text-xs leading-snug text-brk-text-smoke">Be kind, don’t record, and vouch for good people. It keeps your score up.</p>
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-white/10 bg-black/20 p-3">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span>Capture strikes</span>
                  <span className="text-brk-text-smoke">{MOCK.strikes} of 3</span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-1.5">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="h-2 rounded-full" style={{ background: i < MOCK.strikes ? PINK : 'rgba(255,255,255,0.12)' }} />
                  ))}
                </div>
                <p className="mt-2 text-[11px] text-brk-text-smoke">Clean record. Screenshots are not a personality.</p>
              </div>
            </Panel>
          </div>
        </div>

        {/* ── Invites + matching ─────────────────────────────────── */}
        <div className="grid gap-5 md:grid-cols-3">
          <div style={enter(4)} className="md:col-span-2">
            <Panel
              title="Invites"
              icon={Ticket}
              className="h-full"
              action={
                <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-bold">
                  <span style={{ color: PINK }}>{invitesLeft}</span> left
                </span>
              }
            >
              <p className="-mt-1 mb-4 text-[13px] text-brk-text-smoke">
                Each code works once and expires after {MOCK.inviteDays} days. If someone you invite gets banned, your trust score takes the hit. Choose
                wisely.
              </p>
              <ul className="flex flex-col gap-2.5">
                {profile.inviteCodes.map((c) => (
                  <li
                    key={c.code}
                    className="flex flex-wrap items-center gap-3 rounded-2xl border px-3.5 py-3"
                    style={{
                      borderColor: c.used ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.15)',
                      background: c.used ? 'transparent' : 'rgba(255,255,255,0.04)',
                    }}
                  >
                    <span
                      className={`font-mono text-[15px] font-bold tracking-wider ${c.used ? 'text-brk-text-smoke line-through decoration-2' : ''}`}
                    >
                      {c.code}
                    </span>
                    {c.used ? (
                      <span className="ml-auto text-xs text-brk-text-smoke">
                        Used by <b className="text-brk-text-cream">{c.usedBy}</b>
                      </span>
                    ) : (
                      <span className="ml-auto flex gap-2">
                        <button
                          type="button"
                          onClick={() => copy(c.code)}
                          aria-label={`Copy ${c.code}`}
                          className="flex h-9 items-center gap-1.5 rounded-xl border border-white/15 px-3 text-xs font-bold transition-colors hover:bg-white/10"
                        >
                          {copied === c.code ? <Check size={14} /> : <Copy size={14} />}
                          {copied === c.code ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => share(c.code)}
                          className="brk-neo-btn flex h-9 items-center gap-1.5 rounded-xl border-2 px-3 text-xs font-black"
                          style={{ borderColor: INK, background: CREAM, color: INK }}
                        >
                          <Share2 size={14} /> Send invite
                        </button>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-[11px] text-white/45">Earn more invites by being good company.</p>
            </Panel>
          </div>

          <div style={enter(5)}>
            <Panel title="Matching" icon={Gauge} className="h-full">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Matches today</span>
                <span>
                  <span style={{ color: PINK }}>{profile.dailyTokensRemaining}</span>
                  <span className="text-brk-text-smoke"> / {profile.dailyTokensMax} left</span>
                </span>
              </div>
              <div className="mt-2 flex gap-1">
                {Array.from({ length: profile.dailyTokensMax }, (_, i) => (
                  <span
                    key={i}
                    className="h-6 flex-1 rounded-md border"
                    style={{
                      background: i < profile.dailyTokensRemaining ? PINK : 'transparent',
                      borderColor: i < profile.dailyTokensRemaining ? 'transparent' : 'rgba(255,255,255,0.15)',
                    }}
                  />
                ))}
              </div>
              <p className="mt-2 text-[11px] text-brk-text-smoke">Refills at midnight.</p>

              <div className="mt-5 flex items-center gap-2 text-xs font-bold">
                <Languages size={14} className="text-brk-text-smoke" /> Languages you match in
              </div>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {profile.languages.map((l) => (
                  <span key={l} className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/[0.07] py-1 pl-3 pr-1 text-xs font-semibold">
                    {l}
                    <button
                      type="button"
                      onClick={() => toggleLanguage(l)}
                      disabled={profile.languages.length === 1}
                      aria-label={`Remove ${l}`}
                      className="grid h-5 w-5 place-items-center rounded-full text-brk-text-smoke transition-colors hover:bg-white/15 hover:text-brk-text-cream disabled:opacity-30"
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setAddingLang((a) => !a)}
                  aria-expanded={addingLang}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-white/25 px-3 py-1 text-xs font-semibold text-brk-text-smoke transition-colors hover:text-brk-text-cream"
                >
                  <Plus size={12} /> Add
                </button>
              </div>
              {addingLang && (
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {LANGUAGE_OPTIONS.filter((l) => !profile.languages.includes(l)).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => toggleLanguage(l)}
                      className="rounded-full border border-white/10 px-3 py-1 text-xs text-brk-text-smoke transition-colors hover:border-white/30 hover:text-brk-text-cream"
                    >
                      {l}
                    </button>
                  ))}
                </div>
              )}
              <p className="mt-3 text-[11px] text-white/45">We match on vibe, mood and language. Nothing else.</p>
            </Panel>
          </div>
        </div>

        {/* ── Linked profiles ─────────────────────────────────────── */}
        <div style={enter(6)}>
          <Panel
            title="Linked profiles"
            icon={Link2}
            action={
              <span className="rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 text-xs font-bold">
                <span style={{ color: PINK }}>{linkedCount}</span> of 3 linked
              </span>
            }
          >
            <p className="-mt-1 mb-4 text-[13px] text-brk-text-smoke">
              Only our reviewers see these, to check you’re a real human. Matches never do. Linking more can speed up a review; detaching never costs you
              your membership.
            </p>
            <LinkedAccounts value={linked} onChange={setLinked} />
          </Panel>
        </div>

        {/* ── Vault + Plus ───────────────────────────────────────── */}
        <div className="grid gap-5 md:grid-cols-3">
          <div style={enter(7)}>
            <Panel
              title="Meme Vault"
              icon={Archive}
              className="h-full"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('vault')}
                  className="flex items-center gap-1 text-xs font-bold transition-opacity hover:opacity-80"
                  style={{ color: PINK }}
                >
                  Open <ArrowUpRight size={13} />
                </button>
              }
            >
              <div className="font-display text-[2.2rem] font-black leading-none">
                {vaultCount}
                <span className="text-base text-brk-text-smoke"> / {VAULT_CAPACITY}</span>
              </div>
              <div className="mt-3 h-2.5 overflow-hidden rounded-full bg-white/10">
                <div className="h-full rounded-full" style={{ width: `${Math.max(2, (vaultCount / VAULT_CAPACITY) * 100)}%`, background: PINK }} />
              </div>
              <p className="mt-3 text-[13px] text-brk-text-smoke">
                {vaultCount ? 'Stolen fair and square. Steal more on your next call.' : 'Empty. Tap Steal on a meme someone shows you.'}
              </p>
            </Panel>
          </div>

          <div style={enter(8)} className="md:col-span-2">
            <section
              className="relative h-full overflow-hidden rounded-[28px] border-[3px] p-5 sm:p-6"
              style={{ borderColor: INK, background: CREAM, color: INK, boxShadow: `8px 8px 0 0 ${COBALT}` }}
            >
              <div className="flex flex-wrap items-center gap-2.5">
                <Crown size={20} />
                <h2 className="font-display text-xl font-black tracking-tight">Brekup Plus</h2>
                <span className="rotate-2 rounded-md border-2 px-1.5 py-0.5 text-[10px] font-black uppercase text-white" style={{ borderColor: INK, background: PINK }}>
                  Coming soon
                </span>
              </div>
              <p className="mt-1.5 text-[13px] font-semibold opacity-70">Core matching stays free, forever. Plus is for the regulars.</p>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {[
                  ['Premium moods', 'Late Night Deep Thoughts, Gaming Duo Search'],
                  ['No daily cap', 'Match as much as your social battery allows'],
                  ['Custom pass borders', 'Make your member pass a little extra'],
                  ['Bigger Vault', 'Room for your entire meme heist'],
                ].map(([t, d]) => (
                  <li key={t} className="rounded-2xl border-2 bg-white px-3.5 py-2.5" style={{ borderColor: INK }}>
                    <div className="font-display text-sm font-black">{t}</div>
                    <div className="text-[12px] font-semibold opacity-60">{d}</div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* ── Account ────────────────────────────────────────────── */}
        <div style={enter(9)} className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-white/10 pt-5 text-[13px] text-brk-text-smoke">
          {/* TODO: wire these once the pages exist */}
          {['House rules', 'Privacy', 'Help'].map((l) => (
            <button key={l} type="button" className="transition-colors hover:text-brk-text-cream">
              {l}
            </button>
          ))}
          <button type="button" className="ml-auto flex items-center gap-1.5 transition-colors hover:text-brk-text-cream">
            <LogOut size={14} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
