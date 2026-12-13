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
 *
 * Luxury theme: a black-and-champagne member card, hairline panels, Playfair italic figures.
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
import { Accent, Button, Eyebrow } from '../onboarding/components/lux';
import { readVault, VAULT_CAPACITY } from '../vault/vaultStore';
import { FluidGlow } from '../call/FluidGlow';
import { LinkedAccounts, type LinkedProfiles } from './LinkedAccounts';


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

/** Hairline panel on a smoky surface. */
const Panel: React.FC<{ title: string; icon: LucideIcon; action?: React.ReactNode; className?: string; children: React.ReactNode }> = ({
  title,
  icon: Icon,
  action,
  className = '',
  children,
}) => (
  <section className={`border border-lux-line-soft bg-[color-mix(in_srgb,var(--lux-surface)_70%,transparent)] p-6 backdrop-blur-sm sm:p-7 ${className}`}>
    <header className="mb-5 flex items-center gap-3 border-b border-lux-line-soft pb-4">
      <Icon size={17} strokeWidth={1.5} className="text-lux-champagne" />
      <h2 className="font-lux-label text-[13px] text-lux-ivory">{title}</h2>
      {action && <div className="ml-auto">{action}</div>}
    </header>
    {children}
  </section>
);

/** One figure in the breakup record: big italic number, spaced label, a wry line. */
const Stat: React.FC<{ value: React.ReactNode; label: string; quip: string }> = ({ value, label, quip }) => (
  <div className="px-4 py-1 first:pl-0">
    <div className="font-lux-display text-[2.6rem] italic leading-none tabular-nums text-lux-ivory">{value}</div>
    <div className="mt-3 font-lux-label text-[12px] text-lux-champagne">{label}</div>
    <div className="mt-1 text-[12px] italic text-lux-taupe">{quip}</div>
  </div>
);

/** Small count tag for panel headers, e.g. "2 left". */
const Count: React.FC<{ value: React.ReactNode; suffix: string }> = ({ value, suffix }) => (
  <span className="font-lux-label text-[12px] text-lux-taupe">
    <span className="font-lux-display text-[15px] normal-case italic tracking-normal text-lux-champagne">{value}</span> {suffix}
  </span>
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

  const enter = (i: number) => ({ animation: `luxProfIn 800ms cubic-bezier(0.22,1,0.36,1) ${i * 80}ms both` });
  const firstName = displayName?.trim().split(/\s+/)[0];

  return (
    <div className="flex flex-col gap-6">
      <style>{`
        @keyframes luxProfIn { from { opacity: 0; transform: translateY(16px) } to { opacity: 1; transform: none } }
        @keyframes luxPassIn { from { opacity: 0; transform: translateY(24px) } to { opacity: 1; transform: none } }
        @media (prefers-reduced-motion: reduce) { .lux-prof * { animation: none !important } }
      `}</style>

      {/* The pointer-following glow from the call search screen, behind everything */}
      <FluidGlow color="var(--lux-garnet)" lux />

      <div className="lux-prof relative flex flex-col gap-6">
        {/* ── Hero: member card + intro ─────────────────────────── */}
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,540px)_minmax(0,1fr)] lg:gap-16">
          {/* Member card: landscape, photo on the left, a few facts on the right */}
          <div className="relative mx-auto w-full max-w-[540px]">
            <div
              className="relative flex flex-col overflow-hidden border border-lux-champagne bg-lux-onyx p-2 shadow-[0_50px_90px_-30px_rgba(0,0,0,0.95)] sm:flex-row"
              style={{
                background: 'radial-gradient(90% 70% at 100% 0%, color-mix(in srgb, var(--lux-oxblood) 90%, transparent), transparent 70%), var(--lux-onyx)',
                animation: 'luxPassIn 900ms cubic-bezier(0.22,1,0.36,1) both',
              }}
            >
              {/* Inner hairline */}
              <span aria-hidden="true" className="pointer-events-none absolute inset-2 border border-lux-line" />

              {/* Photo: your verified selfie. Only you see it here; matches see it only after you both verify. */}
              <div className="relative m-3 aspect-[4/3] shrink-0 overflow-hidden sm:aspect-auto sm:w-[38%]">
                {photoOk ? (
                  <img
                    src={MOCK.photo}
                    alt="Your verified selfie"
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ filter: 'saturate(0.65) contrast(1.05)' }}
                    onError={() => setPhotoOk(false)}
                  />
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-lux-oxblood font-lux-display text-6xl italic text-lux-champagne">{initials(handle)}</div>
                )}
                <div className="pointer-events-none absolute inset-1.5 border border-lux-line" />
                <span className="absolute bottom-3 left-3 inline-flex items-center gap-1.5 border border-lux-champagne bg-[color-mix(in_srgb,var(--lux-onyx)_70%,transparent)] px-2 py-1 font-lux-label text-[11px] text-lux-champagne backdrop-blur-sm">
                  <BadgeCheck size={12} strokeWidth={1.5} /> Verified
                </span>
              </div>

              {/* Details */}
              <div className="relative flex min-w-0 flex-1 flex-col justify-between gap-7 px-5 pb-6 pt-4 sm:py-6 sm:pl-3 sm:pr-7">
                <div className="flex items-center justify-between font-lux-label text-[11px] text-lux-taupe">
                  <span>brekup.com</span>
                  <span className="text-lux-champagne">Member</span>
                </div>

                <div>
                  <div className="font-lux-display text-[2.1rem] italic leading-[0.95] text-lux-ivory">{handleName}</div>
                  {handleNo && <div className="mt-2 font-lux-label text-[14px] tracking-[0.3em] text-lux-champagne">{handleNo}</div>}
                  <span className="mt-4 inline-flex items-center gap-1.5 bg-lux-garnet px-2.5 py-1 font-lux-label text-[11px] text-lux-ivory">
                    <Zap size={11} strokeWidth={1.5} /> {MOCK.vibe}
                  </span>
                </div>

                <dl className="text-sm">
                  {[
                    ['Since', MOCK.memberSince],
                    ['Vouched by', MOCK.invitedBy],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-4 border-t border-lux-line-soft py-2.5">
                      <dt className="shrink-0 font-lux-label text-[11px] text-lux-taupe">{k}</dt>
                      <dd className="truncate font-lux-display italic text-lux-ivory">{v}</dd>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between gap-4 border-t border-lux-line-soft pt-2.5">
                    <dt className="font-lux-label text-[11px] text-lux-taupe">Checks</dt>
                    <dd className="flex items-center gap-1.5 font-lux-label text-[11px] text-lux-ivory">
                      <ShieldCheck size={13} strokeWidth={1.5} className="text-lux-champagne" /> 18+ · Selfie · Phone
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>

          {/* Intro */}
          <div style={enter(1)}>
            <Eyebrow>
              <EyeOff size={12} strokeWidth={1.5} /> Only you can see this page
            </Eyebrow>
            <h1 className="mt-6 font-lux-display text-[2.6rem] uppercase leading-[0.94] tracking-[-0.04em] sm:text-[3.6rem]">
              {firstName ? `Hey ${firstName},` : 'Hey you,'}
              <br />
              <Accent>
                serial <span className="whitespace-nowrap">breaker-upper.</span>
              </Accent>
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-lux-taupe">
              {MOCK.certificates} breakups, zero regrets. Matches only ever see <span className="text-lux-ivory">{handle}</span>, your vibe and your language.
              Never your name, your socials or your face before it’s verified.
            </p>
            {/* Two equal halves on one line */}
            <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
              <Button onClick={() => onNavigate('home')} icon={<Sparkles size={17} strokeWidth={1.5} />} arrow={false} className="!px-4">
                Find a table
              </Button>
              <Button variant="secondary" onClick={() => onNavigate('vault')} icon={<Archive size={17} strokeWidth={1.5} />} arrow={false} className="!px-4">
                Meme Vault
              </Button>
            </div>
          </div>
        </div>

        {/* ── Breakup record + standing ─────────────────────────── */}
        <div className="grid gap-6 md:grid-cols-3">
          <div style={enter(2)} className="md:col-span-2">
            <Panel title="Breakup record" icon={Ticket} className="h-full">
              <div className="grid grid-cols-2 gap-y-6 sm:grid-cols-4 sm:divide-x sm:divide-lux-line-soft">
                <Stat value={MOCK.calls} label="Calls" quip="3 minutes each, tops" />
                <Stat value={MOCK.certificates} label="Certificates" quip="All amicable" />
                <Stat value={`${agreeRate}%`} label="Debates agreed" quip={agreeRate < 50 ? 'Contrarian, noted' : 'Suspiciously agreeable'} />
                <Stat value={vaultCount} label="Memes stolen" quip={vaultCount ? 'Light-fingered' : 'Innocent. For now.'} />
              </div>
              <p className="mt-6 border-t border-lux-line-soft pt-4 text-[13px] text-lux-taupe">
                <span className="text-lux-ivory">{MOCK.rolodex} people</span> made it into your Rolodex. The rest got a certificate.
              </p>
            </Panel>
          </div>

          <div style={enter(3)}>
            <Panel title="Standing" icon={ShieldCheck} className="h-full">
              <div className="flex items-center gap-5">
                {/* Trust ring */}
                <div className="relative h-24 w-24 shrink-0">
                  <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                    <circle cx="50" cy="50" r="44" fill="none" stroke="var(--lux-line-soft)" strokeWidth="1" />
                    <circle
                      cx="50"
                      cy="50"
                      r="44"
                      fill="none"
                      stroke="var(--lux-champagne)"
                      strokeWidth="2"
                      strokeDasharray={`${(MOCK.trust / 100) * 276.5} 276.5`}
                    />
                  </svg>
                  <div className="absolute inset-0 grid place-items-center text-center">
                    <div>
                      <div className="font-lux-display text-[1.9rem] italic leading-none text-lux-ivory">{MOCK.trust}</div>
                      <div className="mt-1 font-lux-label text-[11px] text-lux-taupe">Trust</div>
                    </div>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="font-lux-display text-[1.3rem] italic text-lux-champagne">Good standing</div>
                  <p className="mt-1 text-[13px] leading-snug text-lux-taupe">Be kind, don’t record, and vouch for good people. It keeps your score up.</p>
                </div>
              </div>

              <div className="mt-6 border-t border-lux-line-soft pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-lux-label text-[12px] text-lux-ivory">Capture strikes</span>
                  <span className="font-lux-label text-[12px] text-lux-taupe">{MOCK.strikes} of 3</span>
                </div>
                <div className="mt-3 flex gap-3">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={`h-3 w-3 rotate-45 border ${i < MOCK.strikes ? 'border-lux-garnet-light bg-lux-garnet' : 'border-lux-line'}`} />
                  ))}
                </div>
                <p className="mt-3 text-[12px] italic text-lux-taupe">Clean record. Screenshots are not a personality.</p>
              </div>
            </Panel>
          </div>
        </div>

        {/* ── Invites + matching ─────────────────────────────────── */}
        <div className="grid gap-6 md:grid-cols-3">
          <div style={enter(4)} className="md:col-span-2">
            <Panel title="Invites" icon={Ticket} className="h-full" action={<Count value={invitesLeft} suffix="left" />}>
              <p className="-mt-1 mb-5 text-[13px] leading-relaxed text-lux-taupe">
                Each code works once and expires after {MOCK.inviteDays} days. If someone you invite gets banned, your trust score takes the hit. Choose wisely.
              </p>
              <ul className="border-t border-lux-line-soft">
                {profile.inviteCodes.map((c) => (
                  <li key={c.code} className="flex flex-wrap items-center gap-3 border-b border-lux-line-soft py-3.5">
                    <span
                      className={`font-lux-label text-[15px] tracking-[0.28em] ${c.used ? 'text-lux-taupe line-through decoration-lux-taupe' : 'text-lux-ivory'}`}
                    >
                      {c.code}
                    </span>
                    {c.used ? (
                      <span className="ml-auto text-[12px] text-lux-taupe">
                        Used by <span className="font-lux-display italic text-lux-ivory">{c.usedBy}</span>
                      </span>
                    ) : (
                      <span className="ml-auto flex gap-2">
                        <button
                          type="button"
                          onClick={() => copy(c.code)}
                          aria-label={`Copy ${c.code}`}
                          className="flex h-9 items-center gap-1.5 border border-lux-line px-3 font-lux-label text-[12px] text-lux-ivory transition-colors duration-300 hover:border-lux-champagne hover:text-lux-champagne"
                        >
                          {copied === c.code ? <Check size={13} strokeWidth={1.5} /> : <Copy size={13} strokeWidth={1.5} />}
                          {copied === c.code ? 'Copied' : 'Copy'}
                        </button>
                        <button
                          type="button"
                          onClick={() => share(c.code)}
                          className="flex h-9 items-center gap-1.5 bg-lux-garnet px-3 font-lux-label text-[12px] text-lux-ivory transition-colors duration-300 hover:bg-lux-garnet-hover"
                        >
                          <Share2 size={13} strokeWidth={1.5} /> Send invite
                        </button>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
              <p className="mt-4 text-[12px] italic text-lux-taupe">Earn more invites by being good company.</p>
            </Panel>
          </div>

          <div style={enter(5)}>
            <Panel title="Matching" icon={Gauge} className="h-full">
              <div className="flex items-center justify-between">
                <span className="font-lux-label text-[12px] text-lux-ivory">Matches today</span>
                <Count value={profile.dailyTokensRemaining} suffix={`/ ${profile.dailyTokensMax} left`} />
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {Array.from({ length: profile.dailyTokensMax }, (_, i) => (
                  <span
                    key={i}
                    className={`h-3 w-3 rotate-45 border ${i < profile.dailyTokensRemaining ? 'border-lux-champagne bg-lux-champagne' : 'border-lux-line'}`}
                  />
                ))}
              </div>
              <p className="mt-3 text-[12px] italic text-lux-taupe">Refills at midnight.</p>

              <div className="mt-6 flex items-center gap-2 border-t border-lux-line-soft pt-4 font-lux-label text-[12px] text-lux-ivory">
                <Languages size={14} strokeWidth={1.5} className="text-lux-champagne" /> Languages you match in
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {profile.languages.map((l) => (
                  <span key={l} className="inline-flex items-center gap-1 border border-lux-line py-1 pl-3 pr-1 text-[13px] text-lux-ivory">
                    {l}
                    <button
                      type="button"
                      onClick={() => toggleLanguage(l)}
                      disabled={profile.languages.length === 1}
                      aria-label={`Remove ${l}`}
                      className="grid h-5 w-5 place-items-center text-lux-taupe transition-colors hover:text-lux-champagne disabled:opacity-30"
                    >
                      <X size={12} strokeWidth={1.5} />
                    </button>
                  </span>
                ))}
                <button
                  type="button"
                  onClick={() => setAddingLang((a) => !a)}
                  aria-expanded={addingLang}
                  className="inline-flex items-center gap-1 border border-dashed border-lux-line px-3 py-1 font-lux-label text-[12px] text-lux-taupe transition-colors hover:border-lux-champagne hover:text-lux-champagne"
                >
                  <Plus size={12} strokeWidth={1.5} /> Add
                </button>
              </div>
              {addingLang && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {LANGUAGE_OPTIONS.filter((l) => !profile.languages.includes(l)).map((l) => (
                    <button
                      key={l}
                      type="button"
                      onClick={() => toggleLanguage(l)}
                      className="border border-lux-line-soft px-3 py-1 text-[13px] text-lux-taupe transition-colors hover:border-lux-champagne hover:text-lux-ivory"
                    >
                      {l}
                    </button>
                  ))}
                </div>
              )}
              <p className="mt-4 text-[12px] italic text-lux-taupe">We match on vibe, mood and language. Nothing else.</p>
            </Panel>
          </div>
        </div>

        {/* ── Linked profiles ─────────────────────────────────────── */}
        <div style={enter(6)}>
          <Panel title="Linked profiles" icon={Link2} action={<Count value={linkedCount} suffix="of 3 linked" />}>
            <p className="-mt-1 mb-5 text-[13px] leading-relaxed text-lux-taupe">
              Only our reviewers see these, to check you’re a real human. Matches never do. Linking more can speed up a review; detaching never costs you your
              membership.
            </p>
            <LinkedAccounts value={linked} onChange={setLinked} />
          </Panel>
        </div>

        {/* ── Vault + Plus ───────────────────────────────────────── */}
        <div className="grid gap-6 md:grid-cols-3">
          <div style={enter(7)}>
            <Panel
              title="Meme Vault"
              icon={Archive}
              className="h-full"
              action={
                <button
                  type="button"
                  onClick={() => onNavigate('vault')}
                  className="flex items-center gap-1 font-lux-label text-[12px] text-lux-champagne transition-colors hover:text-lux-champagne-soft"
                >
                  Open <ArrowUpRight size={13} strokeWidth={1.5} />
                </button>
              }
            >
              <div className="font-lux-display text-[2.8rem] italic leading-none text-lux-ivory">
                {vaultCount}
                <span className="ml-1 font-lux-label text-[13px] not-italic text-lux-taupe">/ {VAULT_CAPACITY}</span>
              </div>
              <div className="mt-5 h-px bg-lux-line-soft">
                <div className="h-px bg-lux-champagne" style={{ width: `${Math.max(2, (vaultCount / VAULT_CAPACITY) * 100)}%` }} />
              </div>
              <p className="mt-4 text-[13px] text-lux-taupe">
                {vaultCount ? 'Stolen fair and square. Steal more on your next call.' : 'Empty. Tap Steal on a meme someone shows you.'}
              </p>
            </Panel>
          </div>

          <div style={enter(8)} className="md:col-span-2">
            <section
              className="relative h-full border border-lux-champagne p-6 sm:p-7"
              style={{ background: 'radial-gradient(80% 90% at 100% 0%, color-mix(in srgb, var(--lux-garnet) 30%, transparent), transparent 70%), var(--lux-oxblood)' }}
            >
              <span aria-hidden="true" className="pointer-events-none absolute inset-2 border border-lux-line" />
              <div className="relative flex flex-wrap items-center gap-3">
                <Crown size={20} strokeWidth={1.25} className="text-lux-champagne" />
                <h2 className="font-lux-display text-[1.7rem] italic leading-none text-lux-ivory">Brekup Plus</h2>
                <span className="border border-lux-champagne px-2 py-0.5 font-lux-label text-[11px] text-lux-champagne">Coming soon</span>
              </div>
              <p className="relative mt-3 text-[13px] text-lux-taupe">Core matching stays free, forever. Plus is for the regulars.</p>
              <ul className="relative mt-5 grid gap-x-6 sm:grid-cols-2">
                {[
                  ['Premium moods', 'Late Night Deep Thoughts, Gaming Duo Search'],
                  ['No daily cap', 'Match as much as your social battery allows'],
                  ['Custom pass borders', 'Make your member pass a little extra'],
                  ['Bigger Vault', 'Room for your entire meme heist'],
                ].map(([t, d]) => (
                  <li key={t} className="flex gap-3 border-t border-lux-line py-3.5">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rotate-45 bg-lux-champagne" />
                    <div>
                      <div className="font-lux-label text-[12px] text-lux-ivory">{t}</div>
                      <div className="mt-0.5 text-[12px] text-lux-taupe">{d}</div>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          </div>
        </div>

        {/* ── Account ────────────────────────────────────────────── */}
        <div style={enter(9)} className="flex flex-wrap items-center gap-x-7 gap-y-2 border-t border-lux-line pt-6 font-lux-label text-[12px] text-lux-taupe">
          {/* TODO: wire these once the pages exist */}
          {['House rules', 'Privacy', 'Help'].map((l) => (
            <button key={l} type="button" className="transition-colors hover:text-lux-ivory">
              {l}
            </button>
          ))}
          <button type="button" className="ml-auto flex items-center gap-1.5 transition-colors hover:text-lux-ivory">
            <LogOut size={14} strokeWidth={1.5} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
};