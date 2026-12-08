/**
 * Linked profiles: the public social profiles a member linked for verification (onboarding S7: Instagram,
 * LinkedIn or X). Only reviewers ever see them; matches never do. Each one can be connected (handle +
 * consent, same as onboarding) or detached (with an inline "are you sure").
 *
 * Rendered inside the Profile page's Panel.
 */
import React, { useState } from 'react';
import { Check, Instagram, Link2, Linkedin, Unlink, X as Close } from 'lucide-react';
import type { PublicProfilePlatform } from '../onboarding/types';
import { Checkbox, TextInput } from '../onboarding/components/ui';

const PINK = 'var(--brk-cherry-500)';
const INK = 'var(--brk-bg-ink)';
const CREAM = '#FFF6E8';

/** The X logo (lucide has no current one). */
const XLogo: React.FC<{ size?: number | string }> = ({ size = 18 }) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="currentColor" aria-hidden="true">
    <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.77L17.75 3Zm-1.08 16.2h1.7L7.4 4.73H5.58L16.67 19.2Z" />
  </svg>
);

const PLATFORMS: { id: PublicProfilePlatform; label: string; placeholder: string; icon: React.ElementType<{ size?: number | string }> }[] = [
  { id: 'instagram', label: 'Instagram', placeholder: '@yourhandle', icon: Instagram },
  { id: 'linkedin', label: 'LinkedIn', placeholder: 'linkedin.com/in/you', icon: Linkedin },
  { id: 'x', label: 'X', placeholder: '@yourhandle', icon: XLogo },
];

export type LinkedProfiles = Partial<Record<PublicProfilePlatform, string>>;

const smallBtn = 'flex h-9 items-center justify-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition-colors';

const AccountTile: React.FC<{
  platform: (typeof PLATFORMS)[number];
  handle?: string;
  onLink: (handle: string) => void;
  onDetach: () => void;
}> = ({ platform, handle, onLink, onDetach }) => {
  const [mode, setMode] = useState<'idle' | 'connecting' | 'confirming'>('idle');
  const [draft, setDraft] = useState('');
  const [consent, setConsent] = useState(false);
  const Icon = platform.icon;
  const linked = Boolean(handle);
  const canLink = draft.trim().length > 1 && consent;

  const reset = () => {
    setMode('idle');
    setDraft('');
    setConsent(false);
  };

  return (
    <li
      className="flex flex-col rounded-2xl border p-4"
      style={{ borderColor: linked ? 'rgba(255,255,255,0.18)' : 'rgba(255,255,255,0.1)', background: linked ? 'rgba(255,255,255,0.05)' : 'transparent' }}
    >
      <div className="flex items-center gap-3">
        <span
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border-2"
          style={linked ? { borderColor: INK, background: PINK, color: '#fff', boxShadow: `3px 3px 0 0 ${INK}` } : { borderColor: 'rgba(255,255,255,0.15)', color: 'var(--brk-text-smoke, #aaa)' }}
        >
          <Icon size={19} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-display text-[15px] font-extrabold leading-tight">{platform.label}</div>
          <div className={`truncate text-[13px] ${linked ? 'text-brk-text-cream' : 'text-brk-text-smoke'}`}>{linked ? handle : 'Not linked'}</div>
        </div>
        {linked && (
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white/[0.08] px-2 py-1 text-[11px] font-bold text-brk-text-smoke">
            <Check size={12} strokeWidth={3} style={{ color: PINK }} /> Linked
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="mt-4 flex flex-1 flex-col justify-end">
        {mode === 'connecting' ? (
          <form
            className="flex flex-col gap-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (!canLink) return;
              onLink(draft.trim());
              reset();
            }}
          >
            <TextInput
              autoFocus
              value={draft}
              placeholder={platform.placeholder}
              aria-label={`${platform.label} profile`}
              autoCapitalize="off"
              spellCheck={false}
              onChange={(e) => setDraft(e.target.value)}
              className="!h-11 !rounded-xl !text-[14px]"
            />
            <Checkbox id={`consent-${platform.id}`} checked={consent} onChange={setConsent}>
              <span className="text-[12px]">Brekup may view this public profile only to verify me. Nothing is posted.</span>
            </Checkbox>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!canLink}
                className={`${smallBtn} brk-neo-btn flex-1 border-2 font-black disabled:cursor-not-allowed disabled:opacity-40`}
                style={{ borderColor: INK, background: CREAM, color: INK }}
              >
                <Link2 size={14} /> Link it
              </button>
              <button type="button" onClick={reset} className={`${smallBtn} border border-white/15 hover:bg-white/10`} aria-label="Cancel">
                <Close size={14} />
              </button>
            </div>
          </form>
        ) : mode === 'confirming' ? (
          <div className="flex flex-col gap-2.5" role="alert">
            <p className="text-[12px] leading-snug text-brk-text-smoke">
              Detach {platform.label}? Reviewers won’t see it any more. Your membership stays put.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onDetach();
                  reset();
                }}
                className={`${smallBtn} flex-1 text-white hover:opacity-90`}
                style={{ background: PINK }}
              >
                <Unlink size={14} /> Detach
              </button>
              <button type="button" onClick={reset} className={`${smallBtn} flex-1 border border-white/15 hover:bg-white/10`}>
                Keep it
              </button>
            </div>
          </div>
        ) : linked ? (
          <button type="button" onClick={() => setMode('confirming')} className={`${smallBtn} border border-white/15 hover:bg-white/10`}>
            <Unlink size={14} /> Detach
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setMode('connecting')}
            className={`${smallBtn} brk-neo-btn border-2 font-black`}
            style={{ borderColor: INK, background: CREAM, color: INK }}
          >
            <Link2 size={14} /> Connect
          </button>
        )}
      </div>
    </li>
  );
};

export const LinkedAccounts: React.FC<{ value: LinkedProfiles; onChange: (next: LinkedProfiles) => void }> = ({ value, onChange }) => (
  <ul className="grid gap-3 sm:grid-cols-3">
    {PLATFORMS.map((p) => (
      <AccountTile
        key={p.id}
        platform={p}
        handle={value[p.id]}
        // TODO(backend): POST /me/linked-profiles and DELETE /me/linked-profiles/:platform
        onLink={(handle) => onChange({ ...value, [p.id]: handle })}
        onDetach={() => {
          const next = { ...value };
          delete next[p.id];
          onChange(next);
        }}
      />
    ))}
  </ul>
);
