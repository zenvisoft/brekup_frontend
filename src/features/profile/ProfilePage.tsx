/**
 * Profile: your corner of the lounge. Built from the PRD:
 *  - Member pass: verified selfie (only you see it here), username, vibe, verification, invited by (2.1, 2.3, D6).
 *  - Breakup record: calls, certificates, debates, memes stolen (6.3, 4.4).
 *  - Standing: trust score and capture strikes (2.2 inviter accountability, 5.5 strike system).
 *  - Invites: limited, single-use, expiring codes; share the invite card (2.2, 6.1).
 *  - Matching: languages (the only profile field matching uses) and today's matches (D2, 7).
 *  - Linked profiles: the public socials linked for verification (onboarding S7); connect or detach.
 *  - Meme Vault capacity, and what Brekup.com Plus will add (7).
 * Full names, photos and social handles are never shown to other members; the username carries the first name.
 * The search screen's pointer-following glow sits behind the page.
 *
 * Luxury theme: a black-and-champagne member card, hairline panels, Playfair italic figures.
 */
import React, { useEffect, useState } from 'react';
import type { LucideIcon } from 'lucide-react';
import { Avatar } from '../../components/common/Avatar';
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
import { Accent, Button, Eyebrow, TextLink } from '../onboarding/components/lux';
import { LANGUAGE_OPTIONS } from '../../constants/onboardingOptions';
import { showError } from '../../components/common/ErrorToast';
import { http, messageOf } from '../../services/api';
import { useSession } from '../../services/session';
import { VAULT_CAPACITY } from '../vault/vaultStore';
import { FluidGlow } from '../call/FluidGlow';
import { LinkedAccounts, type LinkedProfiles } from './LinkedAccounts';


interface Stats {
  memberSince: number;
  invitedBy: string | null;
  vibe: string;
  calls: number;
  certificates: number;
  debatesAgreed: number;
  debatesTotal: number;
  rolodex: number;
  vault: number;
  trust: number;
  strikes: number;
  inviteDays: number;
  linkedProfiles: LinkedProfiles;
}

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
  onSignOut: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({ displayName, profile, onNavigate, onLanguagesChange, onSignOut }) => {
  const handle = profile.alias;
  const [copied, setCopied] = useState<string | null>(null);
  const [addingLang, setAddingLang] = useState(false);
  const { me } = useSession();
  const [stats, setStats] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);
  const load = () => {
    setFailed(false);
    http.get<Stats>('/me/stats').then(setStats).catch((e) => {
      setFailed(true);
      showError(messageOf(e), { title: 'Couldn’t load your profile', action: { label: 'Try again', run: load } });
    });
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(load, []);
  const vaultCount = stats?.vault ?? 0;
  const linked = stats?.linkedProfiles ?? {};
  const linkedCount = Object.keys(linked).length;
  const handleNo = handle.match(/-([A-Z]{4})$/)?.[1];
  const handleName = handle.replace(/-[A-Z]{4}$/, '');
  const invitesLeft = profile.inviteCodes.filter((c) => !c.used).length;
  const agreeRate = stats?.debatesTotal ? Math.round((stats.debatesAgreed / stats.debatesTotal) * 100) : null;

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(null), 1800);
    return () => window.clearTimeout(id);
  }, [copied]);

  const inviteLink = (code: string) => `${window.location.origin}/?invite=${code}`;
  const inviteText = (code: string) => `You’ve been invited to Brekup.com by ${handle}. Use code ${code} at ${inviteLink(code)}`;

  const copy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(code);
    } catch {
      /* clipboard blocked */
    }
  };

  const share = async (code: string) => {
    try {
      if (navigator.share) await navigator.share({ title: 'You’ve been invited to Brekup.com', text: inviteText(code) });
      else {
        await navigator.clipboard.writeText(inviteText(code));
        setCopied(code);
      }
    } catch {
      /* share sheet dismissed */
    }
  };

  const toggleLanguage = (lang: string) => {
    const has = profile.languages.includes(lang);
    if (has && profile.languages.length === 1) return; // keep at least one
    onLanguagesChange(has ? profile.languages.filter((l) => l !== lang) : [...profile.languages, lang]);
  };

  const enter = (i: number) => ({ animation: `luxProfIn 800ms cubic-bezier(0.22,1,0.36,1) ${i * 80}ms both` });
  const firstName = displayName?.trim().split(/\s+/)[0];
  if (!stats)
    return (
      <p className="py-24 text-center font-lux-label text-[12px] text-lux-taupe">
        {failed ? <TextLink onClick={load}>Load my profile</TextLink> : 'Fetching your pass…'}
      </p>
    );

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
        {/* ── Hero: intro + member card ─────────────────────────── */}
        <div className="grid items-center gap-12 lg:items-start lg:grid-cols-[minmax(0,1fr)_minmax(0,540px)] lg:gap-16">
          {/* Intro */}
          <div style={enter(1)}>
            <Eyebrow>
              <EyeOff size={12} strokeWidth={1.5} /> Only you can see this page
            </Eyebrow>
            <h1 className="mt-5 lux-title">
              {firstName ? `Hey ${firstName},` : 'Hey you,'}
              <br />
              <Accent>
                serial <span className="whitespace-nowrap">breaker-upper.</span>
              </Accent>
            </h1>
            <p className="mt-6 max-w-md text-[15px] leading-relaxed text-lux-taupe">
              {stats.certificates} breakups, zero regrets. Matches only ever see <span className="text-lux-ivory">{handle}</span>, your vibe and your language.
              Never your full name, your photo or your socials, and your face only when you reveal it.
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

              {/* Your Google photo, or initials. The selfie check does not keep a photo. */}
              <div className="relative m-3 aspect-[4/3] shrink-0 overflow-hidden sm:aspect-auto sm:w-[38%]">
                <div className="absolute inset-0 grid place-items-center bg-lux-oxblood">
                  <Avatar src={me?.picture} name={displayName} className="text-6xl" />
                </div>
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
                    <Zap size={11} strokeWidth={1.5} /> {stats.vibe}
                  </span>
                </div>

                <dl className="text-sm">
                  {[
                    ['Name', displayName || '—'],
                    ['Since', new Date(stats.memberSince).toLocaleDateString('en', { month: 'long', year: 'numeric' })],
                    ['Vouched by', stats.invitedBy ?? 'Brekup.com'],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-baseline justify-between gap-4 border-t border-lux-line-soft py-2.5">
                      <dt className="shrink-0 font-lux-label text-[11px] text-lux-taupe">{k}</dt>
                      <dd className="truncate font-lux-display italic text-lux-ivory">{v}</dd>
                    </div>
                  ))}
                  <div className="flex items-baseline justify-between gap-4 border-t border-lux-line-soft pt-2.5">
                    <dt className="font-lux-label text-[11px] text-lux-taupe">Checks</dt>
                    <dd className="flex items-center gap-1.5 font-lux-label text-[11px] text-lux-ivory">
                      <ShieldCheck size={13} strokeWidth={1.5} className="text-lux-champagne" /> 18+ · Selfie · {me?.method === 'google' ? 'Google' : 'Phone'}
                    </dd>
                  </div>
                </dl>
              </div>
            </div>
          </div>
        </div>

        {/* ── Breakup record + standing ─────────────────────────── */}
        <div className="grid gap-6 md:grid-cols-3">
          <div style={enter(2)} className="md:col-span-2">
            <Panel title="Breakup record" icon={Ticket} className="h-full">
              <div className="grid grid-cols-2 gap-y-6 sm:grid-cols-4 sm:divide-x sm:divide-lux-line-soft">
                <Stat value={stats.calls} label="Calls" quip="3 minutes each, tops" />
                <Stat value={stats.certificates} label="Certificates" quip="All amicable" />
                <Stat value={agreeRate === null ? '–' : `${agreeRate}%`} label="Debates agreed" quip={agreeRate === null ? 'No arguments yet' : agreeRate < 50 ? 'Contrarian, noted' : 'Suspiciously agreeable'} />
                <Stat value={vaultCount} label="Memes stolen" quip={vaultCount ? 'Light-fingered' : 'Innocent. For now.'} />
              </div>
              <p className="mt-6 border-t border-lux-line-soft pt-4 text-[13px] text-lux-taupe">
                <span className="text-lux-ivory">{stats.rolodex === 1 ? '1 person' : `${stats.rolodex} people`}</span> made it into your Rolodex. The rest got a certificate.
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
                      strokeDasharray={`${(stats.trust / 100) * 276.5} 276.5`}
                    />
                  </svg>
                  <div className="absolute inset-0 grid place-items-center text-center">
                    <div>
                      <div className="font-lux-display text-[1.9rem] italic leading-none text-lux-ivory">{stats.trust}</div>
                      <div className="mt-1 font-lux-label text-[11px] text-lux-taupe">Trust</div>
                    </div>
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="font-lux-display text-[1.3rem] italic text-lux-champagne">{stats.trust >= 50 ? 'Good standing' : 'On thin ice'}</div>
                  <p className="mt-1 text-[13px] leading-snug text-lux-taupe">Be kind, don’t record, and vouch for good people. It keeps your score up.</p>
                </div>
              </div>

              <div className="mt-6 border-t border-lux-line-soft pt-4">
                <div className="flex items-center justify-between">
                  <span className="font-lux-label text-[12px] text-lux-ivory">Capture strikes</span>
                  <span className="font-lux-label text-[12px] text-lux-taupe">{stats.strikes} of 3</span>
                </div>
                <div className="mt-3 flex gap-3">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className={`h-3 w-3 rotate-45 border ${i < stats.strikes ? 'border-lux-garnet-light bg-lux-garnet' : 'border-lux-line'}`} />
                  ))}
                </div>
                <p className="mt-3 text-[12px] italic text-lux-taupe">{stats.strikes ? 'Three strikes and it’s over.' : 'Clean record. Screenshots are not a personality.'}</p>
              </div>
            </Panel>
          </div>
        </div>

        {/* ── Invites + matching ─────────────────────────────────── */}
        <div className="grid gap-6 md:grid-cols-3">
          <div style={enter(4)} className="md:col-span-2">
            <Panel title="Invites" icon={Ticket} className="h-full" action={<Count value={invitesLeft} suffix="left" />}>
              <p className="-mt-1 mb-5 text-[13px] leading-relaxed text-lux-taupe">
                Each code works once and expires after {stats.inviteDays} days. If someone you invite gets banned, your trust score takes the hit. Choose wisely.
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
            <LinkedAccounts value={linked} onChange={(linkedProfiles) => setStats({ ...stats, linkedProfiles })} />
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
                <h2 className="font-lux-display text-[1.7rem] italic leading-none text-lux-ivory">Brekup.com Plus</h2>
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
          {me?.email && <span className="ml-auto normal-case tracking-normal">Signed in as <span className="text-lux-ivory">{me.email}</span> · only you see this</span>}
          <button type="button" onClick={onSignOut} className={`${me?.email ? '' : 'ml-auto '}flex items-center gap-1.5 transition-colors hover:text-lux-ivory`}>
            <LogOut size={14} strokeWidth={1.5} /> Sign out
          </button>
        </div>
      </div>
    </div>
  );
};
