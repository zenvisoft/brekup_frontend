/**
 * Linked profiles: the public social profiles a member linked for verification (onboarding S7: Instagram,
 * LinkedIn or X). Only reviewers ever see them; matches never do. Each one can be connected (handle +
 * consent, same as onboarding) or detached (with an inline "are you sure").
 *
 * Rendered inside the Profile page's Panel. Luxury theme: hairline tiles, garnet / champagne actions.
 */
import React, { useState } from 'react';
import { http, messageOf } from '../../services/api';
import { Check, Instagram, Link2, Linkedin, Unlink, X as Close } from 'lucide-react';
import type { PublicProfilePlatform } from '../onboarding/types';
import { Checkbox, TextInput } from '../onboarding/components/lux';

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

const smallBtn = 'flex h-10 items-center justify-center gap-2 px-3.5 font-lux-label text-[12px] transition-colors duration-300';
const outlineBtn = `${smallBtn} border border-lux-line text-lux-ivory hover:border-lux-champagne hover:text-lux-champagne`;
const solidBtn = `${smallBtn} bg-lux-garnet text-lux-ivory hover:bg-lux-garnet-hover disabled:cursor-not-allowed disabled:bg-transparent disabled:text-lux-taupe disabled:ring-1 disabled:ring-inset disabled:ring-lux-line-soft`;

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
    <li className={`relative flex flex-col border p-5 transition-colors duration-300 ${linked ? 'border-lux-line bg-lux-oxblood' : 'border-lux-line-soft'}`}>
      <div className="flex items-center gap-3.5">
        <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full border ${linked ? 'border-lux-champagne text-lux-champagne' : 'border-lux-line-soft text-lux-taupe'}`}>
          <Icon size={18} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="font-lux-label text-[12px] text-lux-ivory">{platform.label}</div>
          <div className={`mt-0.5 truncate ${linked ? 'font-lux-display text-[15px] italic text-lux-champagne' : 'text-[13px] text-lux-taupe'}`}>{linked ? handle : 'Not linked'}</div>
        </div>
        {linked && (
          <span className="inline-flex shrink-0 items-center gap-1 font-lux-label text-[11px] text-lux-champagne">
            <Check size={12} strokeWidth={1.5} /> Linked
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="mt-5 flex flex-1 flex-col justify-end">
        {mode === 'connecting' ? (
          <form
            className="flex flex-col gap-4"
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
              className="!h-10 !text-[14px]"
            />
            <Checkbox id={`consent-${platform.id}`} checked={consent} onChange={setConsent}>
              <span className="text-[12px]">Brekup.com may view this public profile only to verify me. Nothing is posted.</span>
            </Checkbox>
            <div className="flex gap-2">
              <button type="submit" disabled={!canLink} className={`${solidBtn} flex-1`}>
                <Link2 size={14} strokeWidth={1.5} /> Link it
              </button>
              <button type="button" onClick={reset} className={outlineBtn} aria-label="Cancel">
                <Close size={14} strokeWidth={1.5} />
              </button>
            </div>
          </form>
        ) : mode === 'confirming' ? (
          <div className="flex flex-col gap-3" role="alert">
            <p className="text-[12px] leading-relaxed text-lux-taupe">Detach {platform.label}? Reviewers won’t see it any more. Your membership stays put.</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  onDetach();
                  reset();
                }}
                className={`${solidBtn} flex-1`}
              >
                <Unlink size={14} strokeWidth={1.5} /> Detach
              </button>
              <button type="button" onClick={reset} className={`${outlineBtn} flex-1`}>
                Keep it
              </button>
            </div>
          </div>
        ) : linked ? (
          <button type="button" onClick={() => setMode('confirming')} className={outlineBtn}>
            <Unlink size={14} strokeWidth={1.5} /> Detach
          </button>
        ) : (
          <button type="button" onClick={() => setMode('connecting')} className={outlineBtn}>
            <Link2 size={14} strokeWidth={1.5} /> Connect
          </button>
        )}
      </div>
    </li>
  );
};
export const LinkedAccounts: React.FC<{ value: LinkedProfiles; onChange: (next: LinkedProfiles) => void }> = ({ value, onChange }) => {
  const [error, setError] = useState<string | null>(null);
  const save = (call: Promise<LinkedProfiles>) => {
    setError(null);
    call.then(onChange).catch((e) => setError(messageOf(e)));
  };
  return (
  <>
  {error && <p role="alert" className="mb-3 text-[13px] text-lux-garnet-light">{error}</p>}
  <ul className="grid gap-3 sm:grid-cols-3">
    {PLATFORMS.map((p) => (
      <AccountTile
        key={p.id}
        platform={p}
        handle={value[p.id]}
        onLink={(handle) => save(http.post('/me/linked-profiles', { platform: p.id, handle, consent: true }))}
        onDetach={() => save(http.del(`/me/linked-profiles/${p.id}`))}
      />
    ))}
  </ul>
  </>
  );
};
